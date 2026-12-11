// 一次性迁移 v2：身份统一 + ui 单一来源 + interfaceCopy 退役（用后即删）
import { readFileSync, writeFileSync } from 'node:fs';

// ---- 1. site.json：身份 + ogImage（上一轮已完成，幂等重跑）----
const site = JSON.parse(readFileSync('content/site.json', 'utf8'));
site.profile.name = 'Jiarui Li';
site.meta.siteTitle = 'Jiarui Li';
site.meta.siteTitleEn = 'Jiarui Li | Plasma Physics & Diagnostics';
site.meta.ogImage = 'assets/og.jpg';
site.ui.zh.workPageTitle = 'Jiarui Li | 独立合作';
site.ui.en.workPageTitle = 'Jiarui Li | Independent Work';

// ---- 2. 提取 interfaceCopy ----
const siteJs = readFileSync('assets/site.js', 'utf8');
const icStart = siteJs.indexOf('const interfaceCopy = {');
const icEnd = siteJs.indexOf('};', icStart);
if (icStart < 0 || icEnd < 0) { console.error('interfaceCopy 定位失败'); process.exit(1); }
const objText = siteJs.slice(icStart + 'const interfaceCopy = '.length, icEnd + 1);
const interfaceCopy = new Function('return (' + objText + ');')();

// ---- 3. ui 合并（跳过空串）----
let added = 0;
for (const lang of ['zh', 'en']) {
  site.ui[lang] = site.ui[lang] || {};
  for (const [key, value] of Object.entries(interfaceCopy[lang] || {})) {
    if (site.ui[lang][key] === undefined && typeof value === 'string' && value.trim()) {
      site.ui[lang][key] = value;
      added += 1;
    }
  }
}

// ---- 4. 覆盖审计 ----
const keys = new Set();
for (const f of ['index.html', 'work.html']) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/\bdata-i18n(?:-aria)?="([^"]+)"/g)) keys.add(m[1]);
}
const missing = [...keys].filter((k) => !site.ui.zh[k] || !site.ui.en[k]);
if (missing.length) {
  console.error('ui 缺键：', missing);
  process.exit(1);
}
writeFileSync('content/site.json', JSON.stringify(site, null, 2) + '\n');
console.log('site.json 完成 | ui 合并新增键:', added, '| data-i18n 键覆盖:', keys.size, '全部命中');

// ---- 5. site.js：删 interfaceCopy 块 + activeCopy 改为 ui 单一来源 ----
let js = siteJs;
const blockStart = js.indexOf('const interfaceCopy = {');
const dataStart = js.indexOf('let siteData');
if (blockStart < 0 || dataStart < 0 || dataStart < blockStart) {
  console.error('interfaceCopy 块定位失败', blockStart, dataStart);
  process.exit(1);
}
js = js.slice(0, blockStart) + js.slice(dataStart);

const acFuncStart = js.indexOf('function activeCopy() {');
if (acFuncStart < 0) { console.error('activeCopy 定位失败'); process.exit(1); }
const retAnchor = js.indexOf('  return copy;', acFuncStart);
const acFuncEnd = js.indexOf('}', retAnchor) + 1;
js = js.slice(0, acFuncStart) + [
  'function activeCopy() {',
  '  // 文案唯一来源：content/site.json 的 ui.*（构建期校验中英键一致，默认语言在构建期写进 HTML）',
  '  return siteData?.ui?.[currentLanguage] || {};',
  '}'
].join('\r\n') + js.slice(acFuncEnd);

writeFileSync('assets/site.js', js, 'utf8');
console.log('site.js 完成 | interfaceCopy 残留:', (js.match(/interfaceCopy/g) || []).length);

// ---- 6. styles.css：次要文字对比度 3.3:1 → 4.9:1 ----
const cssFile = 'assets/styles.css';
let css = readFileSync(cssFile, 'utf8');
if (!css.includes('--muted: #8a86a3;')) { console.error('muted 色未找到'); process.exit(1); }
css = css.split('--muted: #8a86a3;').join('--muted: #6e6a8c;');
writeFileSync(cssFile, css, 'utf8');
console.log('styles.css 完成（--muted 对比度 4.9:1）');

// ---- 7. 身份统一：HTML/README/工作台/Schema ----
for (const f of ['index.html', 'work.html', 'README.md', 'workbench/index.html', 'content/site.schema.json']) {
  let t = readFileSync(f, 'utf8');
  const n = (t.match(/GarryLee/g) || []).length;
  t = t.split('GarryLee').join('Jiarui Li');
  writeFileSync(f, t, 'utf8');
  console.log(`${f}: 替换 ${n} 处`);
}

// ---- 8. index.html noscript 改英文 ----
let idx = readFileSync('index.html', 'utf8');
idx = idx.replace('此页面需要启用 JavaScript 以读取网站内容', 'This page requires JavaScript to display its content.');
writeFileSync('index.html', idx, 'utf8');
console.log('index.html noscript 已改英文');
