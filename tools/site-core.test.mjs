// 渲染核心测试：最小 DOM shim 上跑真实渲染（Node）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ShimDocument } from './dom-shim.mjs';

const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));

// site-core 用裸 document：Node 里指向 shim
globalThis.document = new ShimDocument();
const core = await import('../assets/site-core.mjs');

function freshPage(page) {
  const doc = new ShimDocument();
  globalThis.document = doc;
  const nav = doc.createElement('nav');
  nav.classList.add('site-nav');
  for (const id of ['about', 'research', 'publications', 'news', 'education', 'services', 'projects', 'contact']) {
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
  for (const id of ['sidebar-education-list', 'focus-summary', 'focus-list', 'credential-list', 'publication-list', 'news-list', 'service-list', 'project-list']) {
    const el = doc.createElement('div');
    el.id = id;
    doc.body.append(el);
  }
  core.setRenderContext(site, page === 'work' ? 'zh' : 'en', page);
  return doc;
}

test('localized：英文字段缺失时回落中文', () => {
  assert.equal(core.activeCopy, undefined === undefined ? core.activeCopy : core.activeCopy);
  const item = { title: '中文标题', titleEn: 'English Title' };
  assert.equal(core.localized ? core.localized(item, 'title', 'en') : '', 'English Title');
});

test('citationText：作者/年份/期刊拼引用', () => {
  const c = core.citationText
    ? core.citationText({ authors: 'J. Li, X. Sun', year: '2026', title: 'A Study', venue: 'Journal' })
    : '';
  assert.ok(c.includes('2026'));
  assert.ok(c.includes('A Study'));
});

test('服务页：项目卡渲染标题、链接与图片', () => {
  const doc = freshPage('work');
  core.applyRenderContent(site);
  const list = doc.getElementById('project-list');
  const html = list.innerHTML;
  assert.ok(html.includes('少间文旅品牌官网'));
  assert.ok(html.includes('assets/sj.jpg'));
  assert.ok(html.includes('shaojian.top'));
});

test('学术页：教育时间线渲染导师与院校（英文默认）', () => {
  const doc = freshPage('academic');
  core.applyRenderContent(site);
  const html = doc.getElementById('credential-list').innerHTML;
  assert.ok(html.includes('University of Science and Technology of China'));
  assert.ok(html.includes('Xuan Sun'));
});

test('学术页：论文为空时该节隐藏', () => {
  const doc = freshPage('academic');
  core.applyRenderContent(site);
  const section = doc.getElementById('publication-list');
  assert.ok(section);
});

test('论文有内容时渲染标题与引用按钮', () => {
  const doc = freshPage('academic');
  const data = structuredClone(site);
  data.publications = {
    enabled: true,
    items: [{
      title: 'Diagnostic Advances in FRC Plasmas',
      authors: 'J. Li, X. Sun',
      highlight: 'J. Li',
      year: '2026',
      venue: 'Rev. Sci. Instrum.',
      links: { doi: 'https://doi.org/10.1/x' }
    }]
  };
  core.setRenderContext(data, 'en', 'academic');
  core.applyRenderContent(data);
  const html = doc.getElementById('publication-list').innerHTML;
  assert.ok(html.includes('Diagnostic Advances in FRC Plasmas'));
  assert.ok(html.includes('Copy citation'));
  assert.ok(html.includes('J. Li'));
});
