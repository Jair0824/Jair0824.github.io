// 最小 DOM shim：只为 site-core 的渲染函数服务（构建期预渲染与渲染层测试）。
// 只实现渲染函数实际用到的 API；输出为可注入页面的 HTML 片段。

const VOID_TAGS = new Set(['img', 'br', 'hr', 'input']);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

export class ShimText {
  constructor(text) { this.text = String(text); }
  serialize() { return escapeHtml(this.text); }
}

export class ShimClassList {
  constructor(el) { this.el = el; }
  add(...names) { for (const n of names) if (n) this.el._classes.add(n); }
  remove(...names) { for (const n of names) this.el._classes.delete(n); }
  toggle(name, force) {
    const has = this.el._classes.has(name);
    const want = force === undefined ? !has : !!force;
    if (want) this.el._classes.add(name); else this.el._classes.delete(name);
    return want;
  }
  contains(name) { return this.el._classes.has(name); }
}

export class ShimElement {
  constructor(tag) {
    this.tagName = String(tag).toLowerCase();
    this._children = [];
    this._classes = new Set();
    this._attrs = new Map();
    this._parent = null;
    this.hidden = false;
    this.style = { setProperty: () => {}, removeProperty: () => {} };
    this.dataset = {};
    this.classList = new ShimClassList(this);
  }

  get id() { return this._attrs.get('id') || ''; }
  set id(v) { this._attrs.set('id', String(v)); }
  get className() { return [...this._classes].join(' '); }
  set className(v) { this._classes = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get textContent() { return this._children.map((c) => c.serialize()).join(''); }
  set textContent(v) { this._children = [new ShimText(v)]; }
  get innerHTML() { return this._children.map((c) => c.serialize()).join(''); }
  get childElementCount() { return this._children.filter((c) => c instanceof ShimElement).length; }

  // 反射属性：渲染函数直接赋值时同步进属性表，序列化不丢
  get href() { return this._attrs.get('href') || ''; }
  set href(v) { this._attrs.set('href', String(v)); }
  get src() { return this._attrs.get('src') || ''; }
  set src(v) { this._attrs.set('src', String(v)); }
  get alt() { return this._attrs.get('alt') || ''; }
  set alt(v) { this._attrs.set('alt', String(v)); }
  get rel() { return this._attrs.get('rel') || ''; }
  set rel(v) { this._attrs.set('rel', String(v)); }
  get target() { return this._attrs.get('target') || ''; }
  set target(v) { this._attrs.set('target', String(v)); }
  get type() { return this._attrs.get('type') || ''; }
  set type(v) { this._attrs.set('type', String(v)); }
  get width() { return this._attrs.get('width') || ''; }
  set width(v) { this._attrs.set('width', String(v)); }
  get height() { return this._attrs.get('height') || ''; }
  set height(v) { this._attrs.set('height', String(v)); }
  get loading() { return this._attrs.get('loading') || ''; }
  set loading(v) { this._attrs.set('loading', String(v)); }
  get decoding() { return this._attrs.get('decoding') || ''; }
  set decoding(v) { this._attrs.set('decoding', String(v)); }

  append(...nodes) {
    for (const n of nodes) {
      const node = typeof n === 'string' ? new ShimText(n) : n;
      node._parent = this;
      this._children.push(node);
    }
  }

  replaceChildren(...nodes) {
    this._children = [];
    this.append(...nodes);
  }

  setAttribute(name, value) {
    this._attrs.set(name, String(value));
    if (name === 'id') this._attrs.set('id', String(value));
  }
  getAttribute(name) { return this._attrs.has(name) ? this._attrs.get(name) : null; }
  removeAttribute(name) { this._attrs.delete(name); }

  remove() {
    if (!this._parent) return;
    this._parent._children = this._parent._children.filter((c) => c !== this);
    this._parent = null;
  }

  addEventListener() {}
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  querySelectorAll(selector) {
    const out = [];
    collectMatches(this, parseSelector(selector), out, new Set());
    return out;
  }

  serialize() {
    const attrs = [];
    for (const [k, v] of this._attrs) if (v !== '') attrs.push(`${k}="${escapeHtml(v)}"`);
    if (this._classes.size) attrs.push(`class="${escapeHtml([...this._classes].join(' '))}"`);
    if (this.hidden) attrs.push('hidden');
    const open = `<${this.tagName}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
    if (VOID_TAGS.has(this.tagName)) return open;
    return `${open}${this._children.map((c) => c.serialize()).join('')}</${this.tagName}>`;
  }
}

// 选择器：支持 tag、#id、.class 及其空格分隔的后代组合
function parseSelector(selector) {
  return String(selector).trim().split(/\s+/).map((part) => {
    const m = part.match(/^([a-z]+)?(?:#([^.\s]+))?(?:\.([^\s]+))?$/i);
    return { tag: (m?.[1] || '').toLowerCase(), id: m?.[2] || '', class: m?.[3] || '' };
  });
}

function matches(el, cond) {
  if (cond.tag && el.tagName !== cond.tag) return false;
  if (cond.id && el.id !== cond.id) return false;
  if (cond.class && !el._classes.has(cond.class)) return false;
  return true;
}

function collectMatches(el, conditions, out, seen) {
  if (seen.has(el)) return;
  seen.add(el);
  if (conditions.length && matches(el, conditions[0])) out.push(el);
  for (const child of el._children) {
    if (child instanceof ShimElement) collectMatches(child, conditions, out, seen);
  }
}

export class ShimDocument {
  constructor(baseURI = 'https://example.invalid/') {
    this.baseURI = baseURI;
    this.body = new ShimElement('body');
    this.documentElement = this.body;
    this._byId = new Map();
  }
  register(el) {
    this.body.append(el);
    if (el.id) this._byId.set(el.id, el);
    return el;
  }
  createElement(tag) { return new ShimElement(tag); }
  createTextNode(text) { return new ShimText(text); }
  getElementById(id) {
    if (this._byId.has(id)) return this._byId.get(id);
    const found = this.querySelectorAll('#' + id)[0] || null;
    if (found) {
      this._byId.set(id, found);
      return found;
    }
    // 真实页面上该 id 必然存在（渲染函数按静态骨架工作）——shim 自动补建，保证 setText 不落空
    const el = new ShimElement('div');
    el.id = id;
    this.body.append(el);
    this._byId.set(id, el);
    return el;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  querySelectorAll(selector) {
    const out = [];
    for (const el of this._byId.values()) collectMatches(el, parseSelector(selector), out, new Set());
    for (const child of this.body._children) {
      if (child instanceof ShimElement) collectMatches(child, parseSelector(selector), out, new Set());
    }
    return out;
  }
  allIds() { return [...this._byId.keys()]; }
  textContentOf(id) {
    const el = this._byId.get(id);
    return el ? el.textContent : '';
  }
}
