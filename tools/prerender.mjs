// 构建期预渲染：用最小 DOM shim 跑 site-core 的渲染函数，
// 把列表/时间线/头像等运行时内容写死进页面 HTML。
// 无 JS 访客与爬虫由此获得完整正文；浏览器加载后 JS 会用相同数据重建，结果一致。
import { ShimDocument } from './dom-shim.mjs';

// 各页面由渲染函数填充的容器 id
const CONTAINERS = {
  academic: ['sidebar-education-list', 'focus-summary', 'focus-list', 'credential-list', 'publication-list', 'news-list'],
  work: ['sidebar-education-list', 'service-list', 'project-list']
};

// 导航锚点（setSectionVisibility 需要按 href 找到导航项）
const NAV_IDS = {
  academic: ['about', 'research', 'publications', 'news', 'education'],
  work: ['services', 'projects', 'contact']
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}
function buildShell(page) {
  const doc = new ShimDocument();
  const nav = doc.createElement('nav');
  nav.classList.add('site-nav');
  for (const id of NAV_IDS[page]) {
    const a = doc.createElement('a');
    a.setAttribute('href', '#' + id);
    nav.append(a);
  }
  doc.body.append(nav);

  const visual = doc.createElement('div');
  visual.classList.add('profile-visual');
  const canvas = doc.createElement('canvas');
  canvas.id = 'plasma-portrait';
  visual.append(canvas);
  doc.body.append(visual);

  const note = doc.createElement('div');
  note.classList.add('editorial-note');
  doc.body.append(note);

  for (const id of CONTAINERS[page]) {
    const el = doc.createElement('div');
    el.id = id;
    doc.body.append(el);
  }
  return doc;
}

function injectContainer(html, id, content) {
  if (!content) return html;
  const re = new RegExp(`(<[^>]*id="${id}"[^>]*>)(</(?:div|ul)>)`);
  if (!re.test(html)) return html;
  return html.replace(re, (m, open, close) => open + content + close);
}

function injectAvatar(html, avatarSrc) {
  if (!avatarSrc) return html;
  const re = /(<canvas id="plasma-portrait"[^>]*>\s*<\/canvas>)(\s*<\/div>)/;
  if (!re.test(html)) return html;
  return html.replace(re, (m, open, close) =>
    `${open}<img class="profile-photo" src="${avatarSrc}" alt="" decoding="async">${close}`);
}

// 数据驱动文本：按 id 把渲染后的最终文案写回静态兜底（消除陈旧兜底的闪烁）
function injectTextById(html, id, text) {
  if (!text.trim()) return html;
  const re = new RegExp(`(<[^>]*id="${id}"[^>]*>)([^<]*)(</)`);
  if (!re.test(html)) return html;
  return html.replace(re, (m, open, oldText, close) => `${open}${escapeHtml(text)}${close}`);
}
function injectNote(html, noteHtml) {
  if (!noteHtml) return html;
  const tag = '<div class="editorial-note" id="editorial-note" hidden></div>';
  if (!html.includes(tag)) return html;
  return html.replace(tag, `<div class="editorial-note" id="editorial-note">${noteHtml}</div>`);
}

/**
 * 预渲染：跑一遍渲染核心，把容器内容写进页面 HTML。
 * page: 'academic' | 'work'。语言跟随各页默认（学术页英文、服务页中文）。
 */
export async function prerenderPage(html, data, page) {
  const doc = buildShell(page);
  const previousDocument = globalThis.document;
  globalThis.document = doc;

  try {
    const core = await import('../assets/site-core.mjs');
    core.setRenderContext(data, page === 'work' ? 'zh' : 'en', page);
    core.applyRenderContent(data);

    let output = html;
    for (const id of CONTAINERS[page]) {
      const el = doc.getElementById(id);
      output = injectContainer(output, id, el ? el.innerHTML : '');
    }
    const note = doc.body.querySelector('.editorial-note');
    if (note) output = injectNote(output, note.innerHTML);
    const avatar = data?.profile?.avatar || '';
    output = injectAvatar(output, avatar);
    // 数据驱动文本：跳过容器/画布/笔记（各自单独处理），其余 id 全部用渲染后的最终文案回填
    const skipIds = new Set([...CONTAINERS[page], 'plasma-portrait', 'editorial-note']);
    for (const id of doc.allIds()) {
      if (skipIds.has(id)) continue;
      output = injectTextById(output, id, doc.textContentOf(id));
    }
    return output;
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
}
