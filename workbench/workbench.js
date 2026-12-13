const form = document.getElementById('content-form');
const saveButton = document.getElementById('save-button');
const publishButton = document.getElementById('publish-button');
const confirmPublish = document.getElementById('confirm-publish');
const publishDialog = document.getElementById('publish-dialog');
const saveState = document.getElementById('save-state');
const preview = document.getElementById('site-preview');
const toast = document.getElementById('toast');
const DRAFT_KEY = 'garrylee-workbench-draft';
let isDirty = false;
let content = null;
let toastTimer = null;

function value(id, nextValue) {
  const input = document.getElementById(id);
  if (nextValue !== undefined) input.value = nextValue ?? '';
  return input.value;
}

function lines(raw) {
  return raw.split('\n').map((item) => item.trim()).filter(Boolean);
}

function objectLines(object) {
  return Object.entries(object || {}).map(([key, item]) => `${key}=${item ?? ''}`).join('\n');
}

function parseKeyValue(raw) {
  return lines(raw).reduce((result, entry) => {
    const separator = entry.indexOf('=');
    if (separator < 1) return result;
    result[entry.slice(0, separator).trim()] = entry.slice(separator + 1).trim();
    return result;
  }, {});
}

function educationLines(items) {
  return (Array.isArray(items) ? items : []).map((item) => {
    if (typeof item === 'string') return item;
    const parts = [item.period, item.institution, item.degree, item.details, item.advisor, item.advisorUrl]
      .map((value) => value || '');
    while (parts.at(-1) === '') parts.pop();
    return parts.join(' || ');
  });
}

function parseEducation(raw, fallback = []) {
  return lines(raw).map((entry, index) => {
    const modernFormat = entry.includes('||');
    const parts = modernFormat ? entry.split(/\s*\|\|\s*/) : entry.split(/\s*[|｜]\s*/);
    const previous = fallback[index] || {};
    if (parts.length < 2) {
      return {
        period: previous.period || '',
        institution: previous.institution || entry,
        degree: previous.degree || '',
        details: previous.details || '',
        advisor: previous.advisor || '',
        advisorUrl: previous.advisorUrl || ''
      };
    }
    return {
      period: parts[0] || previous.period || '',
      institution: parts[1] || previous.institution || '',
      degree: parts[2] || previous.degree || '',
      details: modernFormat ? (parts[3] || '') : (parts.slice(3).join('｜') || previous.details || ''),
      advisor: modernFormat ? (parts[4] || '') : (previous.advisor || ''),
      advisorUrl: modernFormat ? (parts[5] || '') : (previous.advisorUrl || '')
    };
  });
}

// 章节开关的字段顺序与 site.json 的 sections 保持一致
const SECTION_FIELDS = ['about', 'research', 'publications', 'news', 'education', 'contributions', 'workstation'];

const defaultNote = {
  text: '科研经历与成果将在适合公开时持续更新，这里先呈现研究方向、教育经历与工作方法',
  textEn: 'Research experience and results will be added when appropriate for public release, while this page focuses on my interests, education, and working methods'
};

const defaultSidebar = {
  affiliation: '中国科学技术大学',
  affiliationEn: 'University of Science and Technology of China',
  lab: 'KMAX',
  labEn: 'KMAX',
  fieldLabel: '方向',
  fieldLabelEn: 'Field',
  locationLabel: '地点',
  locationLabelEn: 'Based in',
  location: '中国 · 合肥',
  locationEn: 'Hefei, China',
  educationLabel: '教育经历',
  educationLabelEn: 'Education',
  workRole: '独立合作',
  workRoleEn: 'Independent Work',
  workAffiliation: '独立开发与技术服务',
  workAffiliationEn: 'Independent development and technical services',
  availability: '可接受线上与线下合作',
  availabilityEn: 'Available for online and local work',
  responseLabel: '沟通语言',
  responseLabelEn: 'Language',
  responseValue: '中文优先 / English available',
  responseValueEn: 'Chinese preferred / English available',
  deliveryLabel: '工作方式',
  deliveryLabelEn: 'Delivery',
  deliveryValue: '阶段确认 · 可预览 · 可复核',
  deliveryValueEn: 'Milestones · Previews · Verifiable results',
  githubLabel: 'Jair0824',
  githubLabelEn: 'Jair0824',
  researchgateLabel: 'ResearchGate',
  researchgateLabelEn: 'ResearchGate',
  resumeLabel: '个人简历',
  resumeLabelEn: 'Curriculum Vitae',
  servicesLabel: '服务',
  servicesLabelEn: 'Services',
  backLabel: '返回研究',
  backLabelEn: 'Back to research'
};

const defaultIcons = {
  email: 'assets/icons/mail.svg',
  github: 'assets/icons/github.svg',
  researchgate: 'assets/icons/researchgate.svg',
  services: 'assets/icons/briefcase-business.svg',
  resume: 'assets/icons/file-text.svg',
  back: 'assets/icons/arrow-left.svg',
  arrow: '→',
  external: '↗',
  educationEmblem: 'assets/ustc-emblem.jpg'
};

function notify(message, isError = false) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4200);
}

function setDirty(dirty) {
  isDirty = dirty;
  saveState.textContent = dirty ? '有未保存更改' : '所有更改已保存';
  saveState.classList.toggle('is-dirty', dirty);
}

function fillRepeatItem(element, item) {
  element.querySelectorAll('[data-field]').forEach((input) => {
    const key = input.dataset.field;
    input.value = Array.isArray(item[key]) ? item[key].join(', ') : (item[key] ?? '');
  });
}

function fillPublication(element, item) {
  fillRepeatItem(element, item);
  element.querySelectorAll('[data-link]').forEach((input) => {
    input.value = item.links?.[input.dataset.link] || '';
  });
}

function addRepeatItem(kind, item, fill = fillRepeatItem) {
  const template = document.getElementById(`${kind}-template`);
  const container = document.getElementById(`${kind}-editor`);
  container.querySelector('.empty-repeater')?.remove();
  const element = template.content.firstElementChild.cloneNode(true);
  fill(element, item);
  element.querySelector('.remove-item').addEventListener('click', () => {
    element.remove();
    renderEmptyRepeater(kind);
    setDirty(true);
  });
  container.append(element);
}

function renderEmptyRepeater(kind) {
  const container = document.getElementById(`${kind}-editor`);
  if (container.querySelector(`.${kind}-item`)) return;
  const empty = document.createElement('p');
  empty.className = 'empty-repeater';
  empty.textContent = container.dataset.emptyLabel || '暂无内容，可直接保存';
  container.append(empty);
}

function renderEditor(data) {
  value('profile-name', data.profile.name);
  value('profile-mark', data.profile.mark);
  value('profile-avatar', data.profile.avatar);
  value('profile-eyebrow', data.profile.eyebrow);
  value('profile-eyebrow-en', data.profile.eyebrowEn);
  value('profile-headline', data.profile.headline);
  value('profile-headline-en', data.profile.headlineEn);
  value('profile-introduction', data.profile.introduction);
  value('profile-introduction-en', data.profile.introductionEn);
  const sidebar = Object.fromEntries(Object.entries(defaultSidebar).map(([key, fallback]) => {
    const configured = data.sidebar?.[key];
    return [key, typeof configured === 'string' && configured.trim() ? configured : fallback];
  }));
  Object.entries(sidebar).forEach(([key, nextValue]) => {
    value(`sidebar-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, nextValue);
  });
  value('ui-copy-zh', objectLines(data.ui?.zh));
  value('ui-copy-en', objectLines(data.ui?.en));
  const icons = Object.fromEntries(Object.entries(defaultIcons).map(([key, fallback]) => {
    const configured = data.icons?.[key];
    return [key, typeof configured === 'string' && configured.trim() ? configured : fallback];
  }));
  Object.entries(icons).forEach(([key, nextValue]) => value(`icon-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, nextValue));
  value('meta-title', data.meta.siteTitle);
  value('meta-title-en', data.meta.siteTitleEn);
  value('meta-description', data.meta.description);
  value('meta-description-en', data.meta.descriptionEn);
  value('meta-goatcounter', data.meta.goatcounter);
  value('meta-accent', data.meta.accent);
  document.getElementById('visual-motion').checked = data.visual?.motionEnabled !== false;
  value('visual-density', data.visual?.particleDensity ?? 180);
  value('visual-speed', data.visual?.flowSpeed ?? 0.85);
  value('visual-primary', data.visual?.primaryColor ?? '#e84c3d');
  value('visual-secondary', data.visual?.secondaryColor ?? '#46a99a');
  value('density-output', value('visual-density'));
  value('speed-output', Number(value('visual-speed')).toFixed(2));
  document.getElementById('github-contributions-enabled').checked = data.githubContributions?.enabled !== false;
  value('github-contributions-username', data.githubContributions?.username ?? 'Jair0824');
  SECTION_FIELDS.forEach((id) => {
    const input = document.getElementById(`section-${id}`);
    if (input) input.checked = data.sections?.[id]?.enabled !== false;
  });
  value('focus-list', (data.focus || []).join('\n'));
  value('focus-list-en', (data.focusEn || []).join('\n'));
  value('focus-details', (data.focusDetails || []).join('\n'));
  value('focus-details-en', (data.focusDetailsEn || []).join('\n'));
  value('credential-list', educationLines(data.education?.length ? data.education : data.credentials).join('\n'));
  value('credential-list-en', educationLines(data.educationEn?.length ? data.educationEn : data.credentialsEn).join('\n'));
  const note = data.note && typeof data.note === 'object' ? data.note : defaultNote;
  value('note-copy', note.text);
  value('note-copy-en', note.textEn);
  value('contact-email', data.contact.email);
  value('contact-wechat', data.contact.wechat);
  value('contact-github', data.contact.github);
  value('contact-researchgate', data.contact.researchgate);
  value('contact-resume', data.contact.resume);
  value('footer-text', data.footer);
  value('footer-text-en', data.footerEn);

  document.getElementById('project-editor').replaceChildren();
  (data.projects || []).forEach((project) => addRepeatItem('project', project));
  renderEmptyRepeater('project');
  document.getElementById('service-editor').replaceChildren();
  (data.services || []).forEach((service) => addRepeatItem('service', service));
  renderEmptyRepeater('service');

  document.getElementById('publications-enabled').checked = data.publications?.enabled !== false;
  document.getElementById('publication-editor').replaceChildren();
  (data.publications?.items || []).forEach((publication) => addRepeatItem('publication', publication, fillPublication));
  renderEmptyRepeater('publication');

  document.getElementById('news-enabled').checked = data.news?.enabled !== false;
  document.getElementById('news-editor').replaceChildren();
  (data.news?.items || []).forEach((entry) => addRepeatItem('news', entry));
  renderEmptyRepeater('news');

  setDirty(false);
}

function collectItemFields(element) {
  const item = {};
  element.querySelectorAll('[data-field]').forEach((input) => {
    item[input.dataset.field] = ['tags', 'tagsEn'].includes(input.dataset.field)
      ? input.value.split(',').map((tag) => tag.trim()).filter(Boolean)
      : input.value.trim();
  });
  return item;
}

function collectRepeater(kind) {
  return [...document.querySelectorAll(`#${kind}-editor .${kind}-item`)].map((element) => collectItemFields(element));
}

function collectPublications() {
  return [...document.querySelectorAll('#publication-editor .publication-item')].map((element) => {
    const item = collectItemFields(element);
    const links = {};
    element.querySelectorAll('[data-link]').forEach((input) => {
      const value = input.value.trim();
      if (value) links[input.dataset.link] = value;
    });
    if (Object.keys(links).length) item.links = links;
    return item;
  });
}

function collectContent() {
  return {
    ...content,
    meta: {
      ...content.meta,
      siteTitle: value('meta-title').trim(),
      siteTitleEn: value('meta-title-en').trim(),
      description: value('meta-description').trim(),
      descriptionEn: value('meta-description-en').trim(),
      goatcounter: value('meta-goatcounter').trim(),
      accent: value('meta-accent')
    },
    visual: {
      motionEnabled: document.getElementById('visual-motion').checked,
      particleDensity: Number(value('visual-density')),
      flowSpeed: Number(value('visual-speed')),
      primaryColor: value('visual-primary'),
      secondaryColor: value('visual-secondary')
    },
    githubContributions: {
      ...content.githubContributions,
      enabled: document.getElementById('github-contributions-enabled').checked,
      username: value('github-contributions-username').trim()
    },
    sections: Object.fromEntries(SECTION_FIELDS.map((id) => {
      const input = document.getElementById(`section-${id}`);
      return [id, { enabled: input ? input.checked : true }];
    })),
    profile: {
      ...content.profile,
      name: value('profile-name').trim(),
      avatar: value('profile-avatar').trim(),
      mark: value('profile-mark').trim(),
      eyebrow: value('profile-eyebrow').trim(),
      eyebrowEn: value('profile-eyebrow-en').trim(),
      headline: value('profile-headline').trim(),
      headlineEn: value('profile-headline-en').trim(),
      introduction: value('profile-introduction').trim(),
      introductionEn: value('profile-introduction-en').trim()
    },
    sidebar: {
      affiliation: value('sidebar-affiliation').trim(),
      affiliationEn: value('sidebar-affiliation-en').trim(),
      lab: value('sidebar-lab').trim(),
      labEn: value('sidebar-lab-en').trim(),
      fieldLabel: value('sidebar-field-label').trim(),
      fieldLabelEn: value('sidebar-field-label-en').trim(),
      locationLabel: value('sidebar-location-label').trim(),
      locationLabelEn: value('sidebar-location-label-en').trim(),
      location: value('sidebar-location').trim(),
      locationEn: value('sidebar-location-en').trim(),
      educationLabel: value('sidebar-education-label').trim(),
      educationLabelEn: value('sidebar-education-label-en').trim(),
      workRole: value('sidebar-work-role').trim(),
      workRoleEn: value('sidebar-work-role-en').trim(),
      workAffiliation: value('sidebar-work-affiliation').trim(),
      workAffiliationEn: value('sidebar-work-affiliation-en').trim(),
      availability: value('sidebar-availability').trim(),
      availabilityEn: value('sidebar-availability-en').trim(),
      responseLabel: value('sidebar-response-label').trim(),
      responseLabelEn: value('sidebar-response-label-en').trim(),
      responseValue: value('sidebar-response-value').trim(),
      responseValueEn: value('sidebar-response-value-en').trim(),
      deliveryLabel: value('sidebar-delivery-label').trim(),
      deliveryLabelEn: value('sidebar-delivery-label-en').trim(),
      deliveryValue: value('sidebar-delivery-value').trim(),
      deliveryValueEn: value('sidebar-delivery-value-en').trim(),
      githubLabel: value('sidebar-github-label').trim(),
      githubLabelEn: value('sidebar-github-label-en').trim(),
      researchgateLabel: value('sidebar-researchgate-label').trim(),
      researchgateLabelEn: value('sidebar-researchgate-label-en').trim(),
      resumeLabel: value('sidebar-resume-label').trim(),
      resumeLabelEn: value('sidebar-resume-label-en').trim(),
      servicesLabel: value('sidebar-services-label').trim(),
      servicesLabelEn: value('sidebar-services-label-en').trim(),
      backLabel: value('sidebar-back-label').trim(),
      backLabelEn: value('sidebar-back-label-en').trim()
    },
    ui: {
      zh: parseKeyValue(value('ui-copy-zh')),
      en: parseKeyValue(value('ui-copy-en'))
    },
    icons: {
      email: value('icon-email').trim(),
      github: value('icon-github').trim(),
      researchgate: value('icon-researchgate').trim(),
      services: value('icon-services').trim(),
      resume: value('icon-resume').trim(),
      back: value('icon-back').trim(),
      arrow: value('icon-arrow').trim(),
      external: value('icon-external').trim(),
      educationEmblem: value('icon-education-emblem').trim()
    },
    focus: lines(value('focus-list')),
    focusEn: lines(value('focus-list-en')),
    focusDetails: lines(value('focus-details')),
    focusDetailsEn: lines(value('focus-details-en')),
    education: parseEducation(value('credential-list'), content.education),
    educationEn: parseEducation(value('credential-list-en'), content.educationEn),
    note: {
      text: value('note-copy').trim(),
      textEn: value('note-copy-en').trim()
    },
    projects: collectRepeater('project'),
    services: collectRepeater('service'),
    publications: {
      enabled: document.getElementById('publications-enabled').checked,
      items: collectPublications()
    },
    news: {
      enabled: document.getElementById('news-enabled').checked,
      items: collectRepeater('news')
    },
    contact: {
      ...content.contact,
      email: value('contact-email').trim(),
      wechat: value('contact-wechat').trim(),
      github: value('contact-github').trim(),
      researchgate: value('contact-researchgate').trim(),
      resume: value('contact-resume').trim()
    },
    footer: value('footer-text').trim(),
    footerEn: value('footer-text-en').trim()
  };
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `请求失败：${response.status}`);
  return result;
}

async function save({ reloadPreview = true } = {}) {
  if (!form.reportValidity()) throw new Error('请先补全必填内容');
  content = collectContent();
  saveButton.disabled = true;
  saveState.textContent = '正在保存...';
  try {
    await request('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(content)
    });
    setDirty(false);
    if (reloadPreview) preview.src = `/?preview=${Date.now()}`;
    notify('内容已保存，预览已更新');
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
  } finally {
    saveButton.disabled = false;
  }
}

async function publish() {
  confirmPublish.disabled = true;
  publishButton.disabled = true;
  try {
    await save({ reloadPreview: false });
    const message = value('commit-message').trim() || 'Update personal website';
    const result = await request('/api/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    publishDialog.close();
    notify(result.message || '已经推送到 GitHub');
  } catch (error) {
    notify(error.message, true);
  } finally {
    confirmPublish.disabled = false;
    publishButton.disabled = false;
  }
}

function restoreDraft() {
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch {}
  if (!draft) return;
  if (JSON.stringify(draft) === JSON.stringify(content)) { localStorage.removeItem(DRAFT_KEY); return; }
  if (confirm('检测到上次未保存的草稿，是否恢复？')) {
    content = draft;
    renderEditor(content);
    notify('已恢复未保存的草稿');
  }
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
}

function flatten(value, prefix, out) {
  if (Array.isArray(value)) { value.forEach((item, i) => flatten(item, `${prefix}[${i}]`, out)); return out; }
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, v]) => flatten(v, prefix ? `${prefix}.${key}` : key, out));
    return out;
  }
  out.push([prefix, String(value ?? '')]);
  return out;
}

function diffSummary(a, b) {
  const mapA = new Map(flatten(a, '', []));
  const mapB = new Map(flatten(b, '', []));
  const changed = [];
  for (const [key, value] of mapA) if (mapB.get(key) !== value) changed.push(key);
  for (const key of mapB.keys()) if (!mapA.has(key)) changed.push(key);
  return changed;
}
async function initialize() {
  try {
    content = await request('/api/content');
    renderEditor(content);
    restoreDraft();
    renderEditor(content);
  } catch (error) {
    saveState.textContent = '读取失败';
    notify(error.message, true);
  }
}

let draftTimer = 0;
form.addEventListener('input', () => {
  setDirty(true);
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(collectContent())); } catch {}
  }, 1500);
});
saveButton.addEventListener('click', () => save().catch((error) => notify(error.message, true)));
publishButton.addEventListener('click', () => {
  try {
    const changes = diffSummary(content, collectContent());
    const target = document.getElementById('publish-diff');
    if (target) target.textContent = changes.length ? `本次改动：${changes.slice(0, 8).join('、')}${changes.length > 8 ? ' 等' : ''}` : '内容无改动';
  } catch {}
  publishDialog.showModal();
});
confirmPublish.addEventListener('click', publish);
document.getElementById('add-service').addEventListener('click', () => {
  addRepeatItem('service', { title: '', titleEn: '', description: '', descriptionEn: '' });
  setDirty(true);
});
document.getElementById('add-publication').addEventListener('click', () => {
  addRepeatItem('publication', {
    title: '', authors: '', highlight: '', venue: '', year: '',
    venueType: 'journal', tags: [], citation: '', links: {}
  }, fillPublication);
  setDirty(true);
});
document.getElementById('add-news').addEventListener('click', () => {
  addRepeatItem('news', { date: '', text: '', textEn: '', url: '' });
  setDirty(true);
});
document.getElementById('add-project').addEventListener('click', () => {
  addRepeatItem('project', {
    title: '', titleEn: '', status: '', statusEn: '', summary: '', summaryEn: '',
    url: 'https://', linkLabel: '访问项目', linkLabelEn: 'Visit project', tags: [], tagsEn: [],
    visualLabel: '', visualLabelEn: '', visualMeta: '', visualMetaEn: '', visualTitle: '', visualTitleEn: ''
  });
  setDirty(true);
});
document.getElementById('visual-density').addEventListener('input', (event) => value('density-output', event.target.value));
document.getElementById('visual-speed').addEventListener('input', (event) => value('speed-output', Number(event.target.value).toFixed(2)));
document.querySelectorAll('[data-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-preview]').forEach((item) => item.classList.toggle('is-active', item === button));
    const mobile = button.dataset.preview === 'mobile';
    document.getElementById('preview-stage').classList.toggle('is-mobile', mobile);
    document.getElementById('preview-label').textContent = mobile ? '手机预览' : '桌面预览';
  });
});

initialize();
window.addEventListener('beforeunload', (event) => {
    if (!isDirty) return;
    event.preventDefault();
    event.returnValue = '';
  });
