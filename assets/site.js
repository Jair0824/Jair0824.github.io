const CONTENT_PATH = 'content/site.json';
const pageType = document.body?.dataset.page === 'workstation' ? 'work' : 'academic';
// 语言偏好跨页共享：旧版本按页面分了两个 key，读取时兼容，写入只用一个
const LANGUAGE_KEY = 'garrylee-language';
const LEGACY_LANGUAGE_KEY = `garrylee-language-${pageType}`;
const DEFAULT_LANGUAGE = pageType === 'academic' ? 'en' : 'zh';

const interfaceCopy = {
  zh: {
    skip: '跳到正文',
    homepageLabel: '',
    brandTag: 'Research & Practice',
    navLabel: '主要导航',
    languageLabel: '语言切换',
    navAbout: '关于',
    navResearch: '研究兴趣',
    navEducation: '学术概览',
    navWorkstation: '服务',
    navServices: '服务',
    navPublications: '论文',
    navNews: '动态',
    profileLabel: '个人信息',
    plasmaVisualLabel: '等离子体动态视觉',
    labValue: 'KMAX',
    educationLabel: '教育经历',
    educationMasters: '硕士研究生 · 能源动力',
    educationBachelor: '本科 · 空间科学与技术',
    mastersPeriod: '2026.09 — 至今',
    bachelorPeriod: '2022.09 — 2026.06',
    researchgateLabel: 'ResearchGate',
    resumeLabel: '个人简历',
    advisorLabel: '导师',
    ustc: '中国科学技术大学',
    fieldLabel: '方向',
    locationLabel: '地点',
    location: '中国 · 合肥',
    emailLabel: '邮箱',
    wechatLabel: '微信',
    academicEyebrow: 'ACADEMIC PROFILE · 学术主页',
    aboutTitle: '关于我',
    aboutSecond: '这个网站用于记录我的研究兴趣、阶段性工作与长期积累，适合公开的项目、笔记与工具会在这里持续补充',
    viewResearch: '查看研究方向',
    enterWorkstation: '进入服务',
    currentFocus: '当前关注',
    identityTitle: '身份',
    identityCopy: '独立开发者 · 科研与实际应用的交叉实践',
    researchKicker: 'RESEARCH INTERESTS',
    researchTitle: '研究兴趣',
    researchIntro: '从物理机制出发，关注理论、诊断、计算与数据表达之间的联系',
    publicationsKicker: 'PUBLICATIONS',
    publicationsTitle: '论文与成果',
    publicationsIntro: '已发表与在投的工作，按时间倒序排列',
    citeLabel: '复制引用',
    citedLabel: '已复制',
    paperLinkLabel: '论文',
    pdfLinkLabel: 'PDF',
    codeLinkLabel: '代码',
    doiLinkLabel: 'DOI',
    dataLinkLabel: '数据',
    newsKicker: 'NEWS',
    newsTitle: '近期动态',
    newsIntro: '研究进展、学术活动与阶段性记录',
    overviewKicker: 'ACADEMIC OVERVIEW',
    overviewTitle: '学术概览',
    overviewIntro: '这里整理教育经历与研究训练，后续将逐步补充成熟的项目与成果',
    contributionsKicker: 'GITHUB ACTIVITY',
    contributionsTitle: 'GitHub 贡献',
    contributionsIntro: '公开代码与项目维护记录',
    contributionsLink: '查看 GitHub 主页',
    contributionsAlt: '{username} 的 GitHub 贡献记录',
    noteTitle: '关于公开内容',
    noteCopy: '科研经历与成果将在适合公开时持续更新，这里先呈现研究方向、教育经历与工作方法',
    beyondResearch: 'BEYOND RESEARCH · 研究之外',
    workstationEntryTitle: '独立合作',
    workstationEntryCopy: '我也承接数据分析、网站制作与物理辅导等独立工作，相关能力、案例和合作方式集中放在服务页面',
    openWorkstation: '查看服务',
    contactMe: '联系我',
    academicHome: '研究',
    servicesNav: '服务',
    projectsNav: '案例',
    contactNav: '联系',
    workEyebrow: 'INDEPENDENT WORK · 独立合作',
    workIdentityCopy: '独立开发与技术服务',
    workHeadline: '物理/系统/运营/实践',
    workIntroduction: '这是我的独立工作入口，我利用科研训练、代码能力与 Agent 协作，为个人和小型团队完成数据分析、网站制作与物理辅导',
    viewServices: '查看可做的工作',
    discussProject: '沟通一个项目',
    availableStatus: '可接受线上与线下合作',
    responseLabel: '沟通语言',
    responseValue: '中文优先 / English available',
    deliveryLabel: '工作方式',
    deliveryValue: '阶段确认 · 可预览 · 可复核',
    workPageTitle: 'GarryLee | 独立合作',
    toolsLabel: '开发协作',
    toolsValue: 'Agent 协作工作流',
    servicesKicker: 'WHAT I CAN DO',
    servicesTitle: '可承接的工作',
    servicesIntro: '物理/系统/运营/实践',
    projectsKicker: 'SELECTED PROJECT',
    projectsTitle: '已完成案例',
    contactKicker: 'START A CONVERSATION',
    backAcademic: '返回研究'
  },
  en: {
    skip: 'Skip to content',
    homepageLabel: '',
    brandTag: 'Research & Practice',
    navLabel: 'Primary navigation',
    languageLabel: 'Language switcher',
    navAbout: 'About',
    navResearch: 'Research',
    navEducation: 'Overview',
    navWorkstation: 'Services',
    navServices: 'Services',
    navPublications: 'Papers',
    navNews: 'News',
    profileLabel: 'Profile information',
    plasmaVisualLabel: 'Animated plasma field',
    labValue: 'KMAX',
    educationLabel: 'Education',
    educationMasters: 'M.Eng. · Energy and Power Engineering',
    educationBachelor: 'B.S. · Space Science and Technology',
    mastersPeriod: 'Sep. 2026 — Present',
    bachelorPeriod: 'Sep. 2022 — Jun. 2026',
    researchgateLabel: 'ResearchGate',
    resumeLabel: 'Curriculum Vitae',
    advisorLabel: 'Supervised by',
    ustc: 'University of Science and Technology of China',
    fieldLabel: 'Field',
    locationLabel: 'Based in',
    location: 'Hefei, China',
    emailLabel: 'Email',
    wechatLabel: 'WeChat',
    academicEyebrow: 'ACADEMIC PROFILE',
    aboutTitle: 'About Me',
    aboutSecond: 'This site records my research interests, work in progress, and long-term practice, with suitable projects, notes, and tools added over time',
    viewResearch: 'View research interests',
    enterWorkstation: 'View services',
    currentFocus: 'Current interests',
    identityTitle: 'Roles',
    identityCopy: 'Independent developer · Research and practical applications',
    researchKicker: 'RESEARCH INTERESTS',
    researchTitle: 'Research Interests',
    researchIntro: 'Starting from physical mechanisms, I am interested in the links between theory, diagnostics, computation, and data representation',
    publicationsKicker: 'PUBLICATIONS',
    publicationsTitle: 'Publications',
    publicationsIntro: 'Published and ongoing work, most recent first',
    citeLabel: 'Copy citation',
    citedLabel: 'Copied',
    paperLinkLabel: 'Paper',
    pdfLinkLabel: 'PDF',
    codeLinkLabel: 'Code',
    doiLinkLabel: 'DOI',
    dataLinkLabel: 'Data',
    newsKicker: 'NEWS',
    newsTitle: 'Recent News',
    newsIntro: 'Research progress, academic events, and short updates',
    overviewKicker: 'ACADEMIC OVERVIEW',
    overviewTitle: 'Academic Overview',
    overviewIntro: 'This page brings together my education and research training, with mature projects and results added over time',
    contributionsKicker: 'GITHUB ACTIVITY',
    contributionsTitle: 'GitHub Contributions',
    contributionsIntro: 'Public coding and project maintenance activity',
    contributionsLink: 'View GitHub profile',
    contributionsAlt: 'GitHub contribution history for {username}',
    noteTitle: 'About public materials',
    noteCopy: 'Research experience and results will be added when appropriate for public release, while this page focuses on my interests, education, and working methods',
    beyondResearch: 'BEYOND RESEARCH',
    workstationEntryTitle: 'Independent Work',
    workstationEntryCopy: 'I also take on independent work in data analysis, website development, and physics tutoring, with capabilities, cases, and collaboration details collected on the services page',
    openWorkstation: 'View services',
    contactMe: 'Contact',
    academicHome: 'Research',
    servicesNav: 'Services',
    projectsNav: 'Case Study',
    contactNav: 'Contact',
    workEyebrow: 'INDEPENDENT WORK',
    workIdentityCopy: 'Independent development and technical services',
    workHeadline: 'Physics / Systems / Operations / Practice',
    workIntroduction: 'This is my independent work portal, combining research training, coding, and agent workflows to help individuals and small teams with data analysis, website development, and physics tutoring',
    viewServices: 'View services',
    discussProject: 'Discuss a project',
    availableStatus: 'Available for online and local work',
    responseLabel: 'Language',
    responseValue: 'Chinese preferred / English available',
    deliveryLabel: 'Delivery',
    deliveryValue: 'Milestones · Previews · Verifiable results',
    workPageTitle: 'GarryLee | Independent Work',
    toolsLabel: 'Workflow',
    toolsValue: 'Agent-assisted workflow',
    servicesKicker: 'WHAT I CAN DO',
    servicesTitle: 'Services',
    servicesIntro: 'Physics / Systems / Operations / Practice',
    projectsKicker: 'SELECTED PROJECT',
    projectsTitle: 'Completed Work',
    contactKicker: 'START A CONVERSATION',
    backAcademic: 'Back to research'
  }
};

let siteData = null;
let currentLanguage = readLanguage();

function activeCopy() {
  // content/site.json 里留空的字段沿用内置文案，否则一次误清空就会让页面出现空段落
  const copy = { ...interfaceCopy[currentLanguage] };
  const configured = siteData?.ui?.[currentLanguage];
  if (configured) {
    Object.entries(configured).forEach(([key, value]) => {
      if (typeof value === 'string' && value.trim()) copy[key] = value;
    });
  }
  return copy;
}

function readLanguage() {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY) || localStorage.getItem(LEGACY_LANGUAGE_KEY);
    return stored === 'en' || stored === 'zh' ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function writeLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // The language still changes for this page when storage is unavailable.
  }
}

function localized(item, key, language = currentLanguage) {
  if (language === 'en') return item?.[`${key}En`] || item?.[key] || '';
  return item?.[key] || '';
}

function localizedArray(data, key, language = currentLanguage) {
  const fallback = Array.isArray(data?.[key]) ? data[key] : [];
  if (language !== 'en') return fallback;
  const translated = data?.[`${key}En`];
  return Array.isArray(translated) && translated.length ? translated : fallback;
}

function sidebarText(data, key, fallbackKey, literalFallback = '') {
  const configured = data.sidebar;
  const localizedKey = currentLanguage === 'en' ? `${key}En` : key;
  if (configured && Object.prototype.hasOwnProperty.call(configured, localizedKey)) {
    const value = String(configured[localizedKey] ?? '').trim();
    if (value) return value;
  }
  return fallbackKey ? (activeCopy()[fallbackKey] || '') : literalFallback;
}

function iconText(data, key, fallback) {
  if (data.icons && Object.prototype.hasOwnProperty.call(data.icons, key)) {
    const value = String(data.icons[key] ?? '').trim();
    if (value) return value;
  }
  return fallback;
}

function renderSidebarIcon(data, id, key, fallback) {
  const element = document.getElementById(id);
  if (!element) return;
  const value = iconText(data, key, fallback);
  const isAsset = /^(?:https?:\/\/|\/|\.\.?\/|assets\/).+\.(?:svg|png|webp)(?:[?#].*)?$/i.test(value);
  element.classList.toggle('sidebar-icon--asset', isAsset);
  element.style.removeProperty('--sidebar-icon-source');
  element.textContent = isAsset ? '' : value;
  if (isAsset) {
    const source = new URL(value, document.baseURI).href;
    element.style.setProperty('--sidebar-icon-source', `url(${JSON.stringify(source)})`);
  }
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value || '';
}

function make(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function renderSidebar(data) {
  setText('brand-name', data.profile.name);
  setText('sidebar-affiliation', sidebarText(data, 'affiliation', 'ustc'));
  setText('sidebar-lab', sidebarText(data, 'lab', 'labValue'));
  setText('sidebar-field-label', sidebarText(data, 'fieldLabel', 'fieldLabel'));
  setText('sidebar-location-label', sidebarText(data, 'locationLabel', 'locationLabel'));
  setText('sidebar-location', sidebarText(data, 'location', 'location'));
  setText('sidebar-education-title', sidebarText(data, 'educationLabel', 'educationLabel'));

  const educationList = document.getElementById('sidebar-education-list');
  if (educationList) {
    const education = currentLanguage === 'en' && Array.isArray(data.educationEn) && data.educationEn.length
      ? data.educationEn
      : (Array.isArray(data.education) ? data.education : []);
    educationList.replaceChildren(...education.map((item) => {
      const row = make('div', 'sidebar-education-item');
      const emblem = make('img', 'education-emblem');
      emblem.src = iconText(data, 'educationEmblem', 'assets/ustc-emblem.jpg');
      emblem.alt = '';
      emblem.width = 24;
      emblem.height = 24;
      const copy = make('div');
      copy.append(
        make('strong', '', localized(item, 'institution')),
        make('p', '', localized(item, 'degree')),
        make('time', '', localized(item, 'period'))
      );
      row.append(emblem, copy);
      return row;
    }));
  }

  setText('work-profile-name', data.profile.name);
  setText('work-sidebar-role', sidebarText(data, 'workRole', 'workstationEntryTitle'));
  setText('work-sidebar-affiliation', sidebarText(data, 'workAffiliation', 'workIdentityCopy'));
  setText('work-sidebar-lab', sidebarText(data, 'lab', 'labValue'));
  setText('work-availability', sidebarText(data, 'availability', 'availableStatus'));
  setText('work-response-label', sidebarText(data, 'responseLabel', 'responseLabel'));
  setText('work-response-value', sidebarText(data, 'responseValue', 'responseValue'));
  setText('work-delivery-label', sidebarText(data, 'deliveryLabel', 'deliveryLabel'));
  setText('work-delivery-value', sidebarText(data, 'deliveryValue', 'deliveryValue'));
  setText('work-tools-label', activeCopy().toolsLabel);
  setText('work-tools-value', activeCopy().toolsValue);

  setText('github-label', sidebarText(data, 'githubLabel', null, 'GitHub'));
  setText('work-github-label', sidebarText(data, 'githubLabel', null, 'GitHub'));
  setText('researchgate-label', sidebarText(data, 'researchgateLabel', 'researchgateLabel'));
  setText('work-researchgate-label', sidebarText(data, 'researchgateLabel', 'researchgateLabel'));
  setText('resume-label', sidebarText(data, 'resumeLabel', 'resumeLabel'));
  setText('work-resume-label', sidebarText(data, 'resumeLabel', 'resumeLabel'));
  setText('services-label', sidebarText(data, 'servicesLabel', 'navServices'));
  setText('back-label', sidebarText(data, 'backLabel', 'backAcademic'));
  renderSidebarIcon(data, 'email-icon', 'email', '✉');
  renderSidebarIcon(data, 'work-email-icon', 'email', '✉');
  renderSidebarIcon(data, 'github-icon', 'github', '◇');
  renderSidebarIcon(data, 'work-github-icon', 'github', '◇');
  renderSidebarIcon(data, 'researchgate-icon', 'researchgate', '▥');
  renderSidebarIcon(data, 'work-researchgate-icon', 'researchgate', '▥');
  renderSidebarIcon(data, 'resume-icon', 'resume', 'CV');
  renderSidebarIcon(data, 'work-resume-icon', 'resume', 'CV');
  renderSidebarIcon(data, 'services-icon', 'services', '↗');
  renderSidebarIcon(data, 'back-icon', 'back', '←');
  setText('about-services-icon', iconText(data, 'arrow', '→'));
  setText('work-discuss-icon', iconText(data, 'arrow', '→'));
}

function applyInterfaceLanguage() {
  const copy = activeCopy();
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = copy[element.dataset.i18n];
    if (value !== undefined) element.textContent = value;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    const value = copy[element.dataset.i18nAria];
    if (value !== undefined) element.setAttribute('aria-label', value);
  });
  document.querySelectorAll('[data-lang-option]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.langOption === currentLanguage));
  });
}

function renderContributions(data) {
  const section = document.getElementById('contributions');
  if (!section) return;

  let username = String(data.githubContributions?.username || '').trim();
  if (!username) {
    try {
      username = new URL(data.contact?.github || '').pathname.split('/').filter(Boolean)[0] || '';
    } catch {
      username = '';
    }
  }

  const visible = sectionEnabled(data, 'contributions')
    && data.githubContributions?.enabled !== false
    && Boolean(username);
  section.hidden = !visible;
  if (!visible) return;

  const profileUrl = `https://github.com/${encodeURIComponent(username)}`;
  ['contributions-profile-link', 'contributions-text-link'].forEach((id) => {
    const link = document.getElementById(id);
    if (link) link.href = profileUrl;
  });
  setText('contributions-username', `@${username}`);

  const chart = document.getElementById('contributions-chart');
  if (chart) {
    chart.alt = String(activeCopy().contributionsAlt || '').replaceAll('{username}', username);
  }
}

const PUBLICATION_LINKS = [
  ['paper', 'paperLinkLabel', 'Paper'],
  ['pdf', 'pdfLinkLabel', 'PDF'],
  ['code', 'codeLinkLabel', 'Code'],
  ['doi', 'doiLinkLabel', 'DOI'],
  ['data', 'dataLinkLabel', 'Data']
];

function sectionItems(section) {
  if (!section || section.enabled === false) return [];
  return Array.isArray(section.items) ? section.items.filter((item) => item && typeof item === 'object') : [];
}

/**
 * 章节开关：site.json 的 sections.<id>.enabled === false 时整节与导航项一起消失。
 * 未配置的章节默认可见，因此老内容不需要迁移。
 */
function sectionEnabled(data, id) {
  const flag = data?.sections?.[id];
  return !(flag && flag.enabled === false);
}

function setSectionVisibility(id, visible) {
  const section = document.getElementById(id);
  if (section) section.hidden = !visible;
  const link = document.querySelector(`.site-nav a[href="#${id}"]`);
  if (link) link.hidden = !visible;
}

/**
 * 学术页里"没有内容就不该出现"的章节统一在这里收口。
 * publications / news / contributions 由各自的 enabled + 内容判断，不在这里重复处理。
 */
function applySectionSwitches(data, hasEducation) {
  setSectionVisibility('about', sectionEnabled(data, 'about'));
  setSectionVisibility('research', sectionEnabled(data, 'research'));
  setSectionVisibility('education', sectionEnabled(data, 'education') && hasEducation);
  setSectionVisibility('workstation', sectionEnabled(data, 'workstation'));
}

function citationText(publication) {
  const custom = String(publication.citation || '').trim();
  if (custom) return custom;
  const authors = String(publication.authors || '').trim();
  const year = String(publication.year || '').trim();
  const title = String(publication.title || '').trim();
  const venue = String(publication.venue || '').trim();
  if (!title) return '';
  const sentence = (value) => (/[.!?]$/.test(value) ? value : `${value}.`);
  const parts = [];
  if (authors) parts.push(sentence(authors));
  if (year) parts.push(`(${year}).`);
  parts.push(sentence(title));
  if (venue) parts.push(sentence(venue));
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

async function copyPlainText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('复制失败');
}

function buildAuthorLine(authors, highlight) {
  const line = make('p', 'publication-authors');
  const self = String(highlight || '').trim();
  authors.split(/\s*,\s*/).filter(Boolean).forEach((name, index) => {
    if (index) line.append(', ');
    line.append(self && name === self
      ? make('strong', 'publication-self', name)
      : document.createTextNode(name));
  });
  return line;
}

function buildPublicationActions(publication, copy) {
  const container = make('div', 'publication-actions');
  const links = publication.links && typeof publication.links === 'object' ? publication.links : {};
  PUBLICATION_LINKS.forEach(([key, labelKey, fallback]) => {
    const url = String(links[key] || '').trim();
    if (!url) return;
    const anchor = make('a', `publication-action publication-action--${key}`, copy[labelKey] || fallback);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
    container.append(anchor);
  });

  const citation = citationText(publication);
  if (citation) {
    const button = make('button', 'publication-action publication-cite', copy.citeLabel || 'Cite');
    button.type = 'button';
    button.addEventListener('click', async () => {
      try {
        await copyPlainText(citation);
        button.textContent = copy.citedLabel || 'Copied';
        button.classList.add('is-copied');
        setTimeout(() => {
          button.textContent = copy.citeLabel || 'Cite';
          button.classList.remove('is-copied');
        }, 1600);
      } catch {
        button.textContent = copy.citeLabel || 'Cite';
      }
    });
    container.append(button);
  }

  return container.childElementCount ? container : null;
}

function buildPublication(publication, copy) {
  const item = make('article', 'publication-item');
  const meta = make('div', 'publication-meta');
  const venue = String(publication.venue || '').trim();
  const year = String(publication.year || '').trim();
  const venueType = String(publication.venueType || '').trim();
  if (venue) meta.append(make('span', 'publication-venue', venue));
  if (year) meta.append(make('span', 'publication-year', year));
  if (venueType) item.dataset.venueType = venueType;

  const body = make('div', 'publication-body');
  const title = String(publication.title || '').trim();
  const heading = make('h3', 'publication-title');
  const primary = String(
    publication.links?.paper || publication.links?.pdf || publication.links?.doi || ''
  ).trim();
  if (primary) {
    const anchor = make('a', '', title);
    anchor.href = primary;
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
    heading.append(anchor);
  } else {
    heading.textContent = title;
  }
  body.append(heading);

  const authors = String(publication.authors || '').trim();
  if (authors) body.append(buildAuthorLine(authors, publication.highlight));

  const tags = Array.isArray(publication.tags) ? publication.tags.filter(Boolean) : [];
  if (tags.length) {
    const tagList = make('div', 'publication-tags');
    tags.forEach((tag) => tagList.append(make('span', '', String(tag))));
    body.append(tagList);
  }

  const actions = buildPublicationActions(publication, copy);
  if (actions) body.append(actions);

  item.append(meta, body);
  return item;
}

function renderPublications(data) {
  const items = sectionEnabled(data, 'publications') ? sectionItems(data.publications) : [];
  setSectionVisibility('publications', items.length > 0);
  const list = document.getElementById('publication-list');
  if (!list) return;
  const copy = activeCopy();
  list.replaceChildren(...items.map((publication) => buildPublication(publication, copy)));
}

function renderNews(data) {
  const items = sectionEnabled(data, 'news') ? sectionItems(data.news) : [];
  setSectionVisibility('news', items.length > 0);
  const list = document.getElementById('news-list');
  if (!list) return;
  list.replaceChildren(...items.map((entry) => {
    const item = make('article', 'news-item');
    item.append(make('time', 'news-date', String(entry.date || '').trim()));
    const body = make('div', 'news-copy');
    const text = localized(entry, 'text');
    const url = String(entry.url || '').trim();
    if (url) {
      const anchor = make('a', 'news-link', text);
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      body.append(anchor);
    } else {
      body.append(make('p', '', text));
    }
    item.append(body);
    return item;
  }));
}

function renderAcademic(data) {
  setText('profile-name', data.profile.name);
  setText('profile-field', localized(data.profile, 'eyebrow'));
  setText('profile-headline', localized(data.profile, 'headline'));
  setText('profile-introduction', localized(data.profile, 'introduction'));

  const focus = localizedArray(data, 'focus');
  const focusDetails = localizedArray(data, 'focusDetails');
  const summary = document.getElementById('focus-summary');
  summary.replaceChildren(...focus.slice(0, 3).map((item) => make('li', '', item)));

  const list = document.getElementById('focus-list');
  list.replaceChildren(...focus.map((item, index) => {
    const article = make('article', 'interest-item');
    article.append(make('h3', '', item));
    article.append(make('p', '', focusDetails[index] || ''));
    return article;
  }));

  const education = currentLanguage === 'en' && Array.isArray(data.educationEn) && data.educationEn.length
    ? data.educationEn
    : (Array.isArray(data.education) ? data.education : []);
  const credentialsList = document.getElementById('credential-list');
  credentialsList.replaceChildren(...education.map((item) => {
    const row = make('article', 'timeline-item');
    // 左侧年份标尺（Anleeno Experience 的做法）：从时间段里取四位年份，中英文都适用
    const year = (String(localized(item, 'period')).match(/\d{4}/) || [''])[0];
    row.append(make('span', 'timeline-year', year));

    const content = make('div', 'timeline-content');
    const emblem = make('img', 'timeline-logo');
    emblem.src = iconText(data, 'educationEmblem', 'assets/ustc-emblem.jpg');
    emblem.alt = '';
    emblem.loading = 'lazy';
    emblem.width = 44;
    emblem.height = 44;

    const main = make('div', 'timeline-main');
    const header = make('div', 'timeline-header');
    const org = make('div', 'timeline-org');
    org.append(make('h3', '', localized(item, 'institution')));
    const degree = localized(item, 'degree');
    if (degree) org.append(make('p', 'timeline-degree', degree));

    const aside = make('div', 'timeline-aside');
    aside.append(make('time', 'timeline-period', localized(item, 'period')));
    const advisor = String(item.advisor || '').trim();
    if (advisor) {
      const advisorLine = make('p', 'timeline-advisor');
      advisorLine.append(`${activeCopy().advisorLabel || 'Advisor'} · `);
      if (item.advisorUrl) {
        const advisorLink = make('a', '', advisor);
        advisorLink.href = item.advisorUrl;
        advisorLink.target = '_blank';
        advisorLink.rel = 'noreferrer';
        advisorLine.append(advisorLink);
      } else {
        advisorLine.append(advisor);
      }
      aside.append(advisorLine);
    }
    header.append(org, aside);

    // 明细列表：按全角分隔符拆成一条条（与 Anleeno 的 exp-details 结构一致）
    const details = make('ul', 'timeline-details');
    String(localized(item, 'details') || '').split('｜')
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => details.append(make('li', '', part)));

    main.append(header, details);
    content.append(emblem, main);
    row.append(content);
    return row;
  }));

  renderPublications(data);
  renderNews(data);
  renderContributions(data);
  applySectionSwitches(data, education.length > 0);

  const note = document.querySelector('.editorial-note');
  const configuredNote = data.note && typeof data.note === 'object';
  const fallbackNote = activeCopy().noteCopy;
  const noteText = configuredNote
    ? (currentLanguage === 'en' ? data.note.textEn : data.note.text)
    : fallbackNote;
  if (note) {
    const normalizedNote = String(noteText || '').trim();
    if (!normalizedNote) {
      note.remove();
      return;
    }
    note.hidden = false;
    note.replaceChildren();
    const label = make('span', '', activeCopy().noteTitle || 'NOTE');
    label.setAttribute('aria-hidden', 'true');
    note.append(label, make('p', '', normalizedNote));
  }
}

function renderWorkstation(data) {
  const serviceList = document.getElementById('service-list');
  serviceList.replaceChildren(...(Array.isArray(data.services) ? data.services : []).map((service) => {
    const article = make('article', 'service-card');
    article.append(make('h3', '', localized(service, 'title')));
    article.append(make('p', '', localized(service, 'description')));
    return article;
  }));

  const projectList = document.getElementById('project-list');
  projectList.replaceChildren(...(Array.isArray(data.projects) ? data.projects : []).map((project) => {
    // 卡片结构参考 Anleeno 的 Selected Projects：媒体框 + 分类标签 + 标题 + 描述 + 动作
    const article = make('article', 'project-card');
    const media = make('div', 'project-media');
    const image = String(project.image || '').trim();
    if (image) {
      // 背景垫一层同图高斯模糊（Anleeno 的做法），实图按原比例居中，不裁切
      const backdrop = make('img', 'project-image-backdrop');
      backdrop.src = image;
      backdrop.alt = '';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.loading = 'lazy';
      backdrop.decoding = 'async';
      const img = make('img', 'project-image');
      img.src = image;
      img.alt = localized(project, 'title');
      img.loading = 'lazy';
      img.decoding = 'async';
      media.append(backdrop, img);
    } else {
      // 没有配图时回落到内置的伪截图视觉
      const preview = make('div', 'project-preview');
      preview.setAttribute('aria-label', localized(project, 'title'));
      const top = make('div', 'project-preview-top');
      top.append(make('span', '', localized(project, 'visualLabel')), make('span', '', localized(project, 'visualMeta')));
      const center = make('div', 'project-preview-center');
      center.append(make('strong', '', localized(project, 'visualTitle')));
      const bottom = make('div', 'project-preview-bottom');
      let host = '';
      try {
        host = new URL(project.url).hostname.toUpperCase();
      } catch {
        // 网址写错时只让这一行留空，不要中断整页渲染
        host = String(project.url || '');
      }
      bottom.append(make('span', '', host));
      preview.append(top, center, bottom);
      media.append(preview);
    }

    const body = make('div', 'project-body');
    const status = localized(project, 'status');
    if (status) body.append(make('p', 'project-status', status));
    body.append(make('h3', '', localized(project, 'title')));
    body.append(make('p', 'project-summary', localized(project, 'summary')));
    const tags = make('div', 'tag-list');
    const selectedTags = currentLanguage === 'en' && Array.isArray(project.tagsEn) && project.tagsEn.length ? project.tagsEn : project.tags;
    (Array.isArray(selectedTags) ? selectedTags : []).forEach((tag) => tags.append(make('span', '', tag)));
    if (tags.childElementCount) body.append(tags);
    const link = make('a', 'project-link', `${localized(project, 'linkLabel')} ${iconText(data, 'external', '↗')}`);
    link.href = project.url;
    link.target = '_blank';
    link.rel = 'noreferrer';
    body.append(link);

    article.append(media, body);
    return article;
  }));
}

function renderContact(data) {
  ['email-link', 'work-email-link'].forEach((id) => {
    const link = document.getElementById(id);
    if (!link) return;
    link.href = `mailto:${data.contact.email}`;
    const strong = link.querySelector('strong');
    if (strong) strong.textContent = data.contact.email;
  });

  const contactEmailLink = document.getElementById('contact-email-link');
  if (contactEmailLink) contactEmailLink.href = `mailto:${data.contact.email}`;
  setText('contact-email-value', data.contact.email);

  const footerEmailLink = document.getElementById('footer-email-link');
  if (footerEmailLink) footerEmailLink.href = `mailto:${data.contact.email}`;

  ['github-link', 'work-github-link'].forEach((id) => {
    const link = document.getElementById(id);
    if (!link) return;
    link.href = data.contact.github;
    const strong = link.querySelector('strong');
    const configuredLabel = data.sidebar && Object.prototype.hasOwnProperty.call(
      data.sidebar,
      currentLanguage === 'en' ? 'githubLabelEn' : 'githubLabel'
    );
    if (strong) {
      strong.textContent = configuredLabel
        ? sidebarText(data, 'githubLabel', null, '')
        : data.contact.github.split('/').filter(Boolean).pop();
    }
  });

  ['researchgate-link', 'work-researchgate-link'].forEach((id) => {
    const link = document.getElementById(id);
    if (!link || !data.contact?.researchgate) return;
    link.href = data.contact.researchgate;
  });

  ['resume-link', 'work-resume-link'].forEach((id) => {
    const link = document.getElementById(id);
    if (!link) return;
    const resume = String(data.contact?.resume || '').trim();
    link.hidden = !resume;
    if (resume) link.href = resume;
  });

  setText('wechat-value', data.contact.wechat);
  setText('contact-icon', iconText(data, 'external', '↗'));
  setText('footer-copyright', `© ${new Date().getFullYear()} ${data.profile.name}`);
  setText('footer-text', localized(data, 'footer'));
}

/**
 * 头像：site.json 的 profile.avatar 配了图片就在圆形容器里显示照片，
 * 否则保留等离子体球面动画。学术页与服务页共用同一个容器结构。
 */
function renderAvatar(data) {
  const source = String(data.profile?.avatar || '').trim();
  document.querySelectorAll('.profile-visual').forEach((holder) => {
    const canvas = holder.querySelector('#plasma-portrait');
    let photo = holder.querySelector('img.profile-photo');
    holder.classList.toggle('has-avatar', Boolean(source));
    if (!source) {
      photo?.remove();
      if (canvas) canvas.hidden = false;
      return;
    }
    if (canvas) canvas.hidden = true;
    if (!photo) {
      photo = make('img', 'profile-photo');
      holder.append(photo);
    }
    photo.src = source;
    photo.alt = '';
    photo.decoding = 'async';
    holder.setAttribute('aria-label', String(data.profile?.name || ''));
  });
  return Boolean(source);
}

function renderSite(data) {
  applyInterfaceLanguage();
  renderAvatar(data);
  const title = currentLanguage === 'en' ? data.meta.siteTitleEn : data.meta.siteTitle;
  const description = currentLanguage === 'en' ? data.meta.descriptionEn : data.meta.description;
  document.title = document.body.dataset.page === 'workstation'
    ? (activeCopy().workPageTitle || (currentLanguage === 'en' ? 'GarryLee | Independent Work' : 'GarryLee | 独立合作'))
    : title;
  document.querySelector('meta[name="description"]').setAttribute('content', description);
  document.documentElement.style.setProperty('--accent', data.meta.accent || '#5b4a9e');

  renderSidebar(data);
  if (document.body.dataset.page === 'academic') renderAcademic(data);
  else renderWorkstation(data);
  renderContact(data);
}

function setLanguage(language) {
  currentLanguage = language === 'en' ? 'en' : 'zh';
  writeLanguage(currentLanguage);
  if (siteData) renderSite(siteData);
}

function colorToRgb(hex, fallback) {
  const normalized = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return fallback;
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16));
}

/**
 * 流场配色只有一个来源：site.json 的 visual.primaryColor / secondaryColor。
 * 另两种色调由这两个颜色混合而来，避免在 JS 里再硬编码一份调色板。
 */
function auroraPalette(config) {
  const primary = colorToRgb(config?.primaryColor, [123, 104, 200]);
  const secondary = colorToRgb(config?.secondaryColor, [91, 74, 158]);
  const blend = (from, to, ratio) => from.map((value, index) => Math.round(value + (to[index] - value) * ratio));
  return [
    primary,
    secondary,
    blend(primary, secondary, 0.62),
    blend(secondary, [255, 255, 255], 0.3)
  ];
}

function initializeProfileOrb(config) {
  const canvas = document.getElementById('plasma-portrait');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionEnabled = config.motionEnabled !== false && !reducedMotion;
  // 球面配色跟随 site.json，不再与首页流场各存一份
  const palette = auroraPalette(config);
  const primary = palette[0];
  const secondary = palette[1];
  const particles = Array.from({ length: 84 }, (_, index) => ({
    longitude: (index * 2.399963) % (Math.PI * 2),
    latitude: Math.acos(1 - (2 * (index + 0.5)) / 84),
    size: 0.65 + (index % 5) * 0.16,
    color: index % 4 === 0 ? secondary : primary
  }));
  let size = 0;
  let frameId = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    size = Math.max(1, Math.round(Math.min(bounds.width, bounds.height)));
    canvas.width = Math.round(size * scale);
    canvas.height = Math.round(size * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw(time) {
    const center = size / 2;
    const radius = size * 0.405;
    const phase = time * 0.00018;
    context.clearRect(0, 0, size, size);
    context.fillStyle = '#f8fafc';
    context.beginPath();
    context.arc(center, center, size * 0.49, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.arc(center, center, radius * 1.06, 0, Math.PI * 2);
    context.clip();

    for (let band = -4; band <= 4; band += 1) {
      const vertical = band / 5;
      const ringWidth = radius * Math.sqrt(Math.max(0.08, 1 - vertical * vertical));
      context.strokeStyle = band % 2 === 0
        ? `rgba(${primary.join(', ')}, 0.46)`
        : `rgba(${secondary.join(', ')}, 0.32)`;
      context.lineWidth = band === 0 ? 1.05 : 0.65;
      context.beginPath();
      for (let step = 0; step <= 72; step += 1) {
        const angle = (step / 72) * Math.PI * 2;
        const wobble = Math.sin(angle * 3 + phase * 5 + band) * radius * 0.018;
        const x = center + Math.cos(angle) * ringWidth;
        const y = center + vertical * radius * 0.82 + Math.sin(angle) * radius * 0.12 + wobble;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.stroke();
    }

    particles
      .map((particle) => {
        const longitude = particle.longitude + phase;
        const sinLatitude = Math.sin(particle.latitude);
        const x = sinLatitude * Math.cos(longitude);
        const y = Math.cos(particle.latitude);
        const z = sinLatitude * Math.sin(longitude);
        return { ...particle, x, y, z };
      })
      .sort((a, b) => a.z - b.z)
      .forEach((particle) => {
        const perspective = 0.78 + (particle.z + 1) * 0.11;
        const x = center + particle.x * radius * perspective;
        const y = center + particle.y * radius * 0.88;
        const alpha = 0.34 + (particle.z + 1) * 0.2;
        context.fillStyle = `rgba(${particle.color.join(', ')}, ${alpha})`;
        context.beginPath();
        context.arc(x, y, particle.size * perspective, 0, Math.PI * 2);
        context.fill();
      });

    context.restore();
    context.strokeStyle = `rgba(${primary.join(', ')}, 0.64)`;
    context.lineWidth = 0.7;
    context.beginPath();
    context.arc(center, center, radius * 1.06, 0, Math.PI * 2);
    context.stroke();
  }

  function tick(time) {
    draw(time);
    frameId = requestAnimationFrame(tick);
  }

  resize();
  if (motionEnabled) frameId = requestAnimationFrame(tick);
  else draw(0);

  new ResizeObserver(() => {
    cancelAnimationFrame(frameId);
    resize();
    draw(performance.now());
    if (motionEnabled && !document.hidden) frameId = requestAnimationFrame(tick);
  }).observe(canvas.parentElement);
}

function initializePlasmaBackground(config) {
  const canvas = document.getElementById('plasma-background');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionEnabled = config.motionEnabled !== false && !reducedMotion;
  const palette = auroraPalette(config);
  const primary = palette[0];
  const secondary = palette[1];
  const density = Math.max(50, Math.min(240, Number(config.particleDensity) || 180));
  const speedFactor = Math.max(0.2, Math.min(1.2, Number(config.flowSpeed) || 0.55));
  let width = 0;
  let height = 0;
  let particles = [];
  let frameId = 0;
  let lastTime = performance.now();
  const pointer = { x: -9999, y: -9999, target: 0, current: 0 };
  const tmpA = [0, 0];
  const tmpB = [0, 0];

  // —— KMAX 式磁镜 FRC 磁场模型 ——
  // 真空轴向均匀场 + 三个轴对称电流环，每个环在截面里 = 一对镜像反平行电流丝：
  //   中央一对：FRC 的环向等离子体电流（在轴上产生反向场与 O 点）
  //   两端各一对：磁镜线圈（轴两端场强翘起，开放场线在镜喉收缩）
  // 场强由电流丝解析叠加；轴向零点（X 点）数值求出——磁镜场会把它们推得稍靠外。
  const coils = [];
  const geom = { cx: 0, cy: 0, a: 0, L: 0, nulls: [] };
  const b0 = 1;

  function placeField(w, h) {
    coils.length = 0;
    geom.cx = w * 0.66;
    geom.cy = h * 0.46;
    geom.a = Math.min(w, h) * 0.17;
    // FRC 环向电流：调强度使轴上零点（无镜场时）恰在 |dx| = a
    const hFrc = geom.a * 0.62;
    const kFrc = (b0 * (geom.a * geom.a + hFrc * hFrc)) / (2 * hFrc);
    coils.push({ px: geom.cx, py: geom.cy, h: hFrc, k: kFrc, sign: 1 });
    // 两端磁镜线圈：镜比约 2.5，绕向使轴上场加强；两端对称，尽量都留在画面里
    const span = Math.max(geom.a * 1.9, Math.min(w * 0.3, geom.cx - 40, w - geom.cx - 40));
    geom.L = span;
    const rc = geom.a * 1.2;
    [geom.cx - span, geom.cx + span].forEach((px) => {
      coils.push({ px, py: geom.cy, h: rc, k: 0.75 * b0 * rc, sign: -1 });
    });
  }

  function fieldAt(x, y, out) {
    out[0] = b0;
    out[1] = 0;
    coils.forEach((coil) => {
      const dyL = y - (coil.py - coil.h);
      const dyR = y - (coil.py + coil.h);
      const dx = x - coil.px;
      const r2L = dx * dx + dyL * dyL + 900;
      const r2R = dx * dx + dyR * dyR + 900;
      out[0] += coil.sign * (-(coil.k * dyL) / r2L + (coil.k * dyR) / r2R);
      out[1] += coil.sign * ((coil.k * dx) / r2L - (coil.k * dx) / r2R);
    });
  }

  // 轴向场强 Bx(x, r=0)：磁镜贡献为正（加强），FRC 环电流贡献为负（反向）
  function axisBx(x) {
    let bx = b0;
    coils.forEach((coil) => {
      const r2 = (x - coil.px) * (x - coil.px) + coil.h * coil.h + 900;
      bx -= (coil.sign * 2 * coil.k * coil.h) / r2;
    });
    return bx;
  }

  // 求轴向零点（X 点）：扫描变号区间后二分
  function findAxisNulls() {
    geom.nulls = [];
    const step = 4;
    const x0 = Math.max(0, geom.cx - geom.L - geom.a);
    const x1 = Math.min(width, geom.cx + geom.L + geom.a);
    let prev = axisBx(x0);
    for (let x = x0 + step; x <= x1; x += step) {
      const cur = axisBx(x);
      if ((prev < 0) !== (cur < 0)) {
        let lo = x - step;
        let hi = x;
        for (let i = 0; i < 22; i += 1) {
          const mid = (lo + hi) / 2;
          if (axisBx(lo) * axisBx(mid) <= 0) hi = mid;
          else lo = mid;
        }
        const nx = (lo + hi) / 2;
        if (geom.nulls.length === 0 || Math.abs(nx - geom.nulls[geom.nulls.length - 1]) > 20) {
          geom.nulls.push(nx);
        }
      }
      prev = cur;
    }
  }

  // 磁力线画在离屏层：只在尺寸/参数变化时重新积分，每帧只做一次贴图
  const staticLayer = document.createElement('canvas');
  const staticCtx = staticLayer.getContext('2d');

  // 从种子点沿磁场方向积分磁力线（RK2 中点法）
  function integrate(sx, sy, direction, maxSteps) {
    let x = sx;
    let y = sy;
    const pts = [x, y];
    const step = 7;
    for (let i = 0; i < maxSteps; i += 1) {
      fieldAt(x, y, tmpA);
      let m = Math.hypot(tmpA[0], tmpA[1]) || 1e-6;
      const midX = x + (tmpA[0] / m) * step * 0.5 * direction;
      const midY = y + (tmpA[1] / m) * step * 0.5 * direction;
      fieldAt(midX, midY, tmpB);
      m = Math.hypot(tmpB[0], tmpB[1]) || 1e-6;
      x += (tmpB[0] / m) * step * direction;
      y += (tmpB[1] / m) * step * direction;
      pts.push(x, y);
      if (x < -80 || x > width + 80 || y < -80 || y > height + 80) break;
      const backX = x - sx;
      const backY = y - sy;
      if (i > 24 && backX * backX + backY * backY < 49) break;
    }
    return pts;
  }

  function renderStaticLayer() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    staticLayer.width = Math.round(width * scale);
    staticLayer.height = Math.round(height * scale);
    staticCtx.setTransform(scale, 0, 0, scale, 0, 0);
    staticCtx.clearRect(0, 0, width, height);
    staticCtx.lineWidth = 1;
    staticCtx.lineJoin = 'round';

    // 芯内闭合磁面：围绕 O 点的嵌套磁面（Solov'ev 平衡的典型形状）
    for (let i = 0; i < 5; i += 1) {
      const t = 0.22 + i * 0.15;
      staticCtx.strokeStyle = `rgba(${primary.join(', ')}, ${0.26 - i * 0.035})`;
      staticCtx.beginPath();
      staticCtx.ellipse(geom.cx, geom.cy, geom.a * t, geom.a * t * 0.78, 0, 0, Math.PI * 2);
      staticCtx.stroke();
    }

    // 分隔面（虚线）：穿过两个 X 点的闭合边界
    staticCtx.strokeStyle = `rgba(${primary.join(', ')}, 0.3)`;
    staticCtx.setLineDash([6, 6]);
    staticCtx.beginPath();
    staticCtx.ellipse(geom.cx, geom.cy, geom.a, geom.a * 0.78, 0, 0, Math.PI * 2);
    staticCtx.stroke();
    staticCtx.setLineDash([]);

    // 芯外开放磁力线：真空场 + 电流环的合成场，从种子点数值积分
    const seeds = [];
    const rows = 9;
    for (let i = 0; i < rows; i += 1) seeds.push([-40, (height / (rows + 1)) * (i + 1)]);
    seeds.push([geom.cx, geom.cy - geom.a * 1.4], [geom.cx, geom.cy + geom.a * 1.4]);
    seeds.forEach((seed, index) => {
      const color = index % 2 === 0 ? primary : secondary;
      staticCtx.strokeStyle = `rgba(${color.join(', ')}, ${index % 2 === 0 ? 0.16 : 0.1})`;
      const pts = integrate(seed[0], seed[1], 1, 900);
      staticCtx.beginPath();
      staticCtx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) staticCtx.lineTo(pts[i], pts[i + 1]);
      staticCtx.stroke();
    });

    // 几何轴（点划）与磁零点：X 点由数值求出，O 点居中
    staticCtx.strokeStyle = `rgba(${secondary.join(', ')}, 0.18)`;
    staticCtx.setLineDash([2, 7]);
    staticCtx.beginPath();
    staticCtx.moveTo(0, geom.cy);
    staticCtx.lineTo(width, geom.cy);
    staticCtx.stroke();
    staticCtx.setLineDash([]);

    staticCtx.strokeStyle = `rgba(${primary.join(', ')}, 0.5)`;
    staticCtx.lineWidth = 1.2;
    geom.nulls.forEach((nx) => {
      staticCtx.beginPath();
      staticCtx.moveTo(nx - 4, geom.cy - 4);
      staticCtx.lineTo(nx + 4, geom.cy + 4);
      staticCtx.moveTo(nx + 4, geom.cy - 4);
      staticCtx.lineTo(nx - 4, geom.cy + 4);
      staticCtx.stroke();
    });
    staticCtx.fillStyle = `rgba(${primary.join(', ')}, 0.6)`;
    staticCtx.beginPath();
    staticCtx.arc(geom.cx, geom.cy, 2.4, 0, Math.PI * 2);
    staticCtx.fill();

    // 磁镜线圈截面记号：⊙ 电流出纸面，⊗ 电流入纸面（两端各一对）
    coils.forEach((coil) => {
      if (coil.sign >= 0) return;
      staticCtx.strokeStyle = `rgba(${primary.join(', ')}, 0.45)`;
      const symbol = (x, y, outward) => {
        staticCtx.beginPath();
        staticCtx.arc(x, y, 3.5, 0, Math.PI * 2);
        staticCtx.stroke();
        if (outward) {
          staticCtx.fillStyle = `rgba(${primary.join(', ')}, 0.45)`;
          staticCtx.beginPath();
          staticCtx.arc(x, y, 1.1, 0, Math.PI * 2);
          staticCtx.fill();
        } else {
          staticCtx.beginPath();
          staticCtx.moveTo(x - 2, y - 2);
          staticCtx.lineTo(x + 2, y + 2);
          staticCtx.moveTo(x + 2, y - 2);
          staticCtx.lineTo(x - 2, y + 2);
          staticCtx.stroke();
        }
      };
      symbol(coil.px, coil.py - coil.h, false);
      symbol(coil.px, coil.py + coil.h, true);
    });
  }

  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.target = 1;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.target = 0;
  }, { passive: true });

  function resetParticle(particle) {
    particle.x = Math.random() * width;
    particle.y = Math.random() * height;
    particle.life = 6000 + Math.random() * 14000;
    particle.size = 0.6 + Math.random() * 0.9;
    particle.vpar = 0.6 + Math.random() * 0.7;
    particle.vx = 0;
    particle.vy = 0;
    const roll = Math.random();
    particle.color = roll < 0.55 ? primary : roll < 0.85 ? secondary : palette[3];
    particle.alpha = 0.16 + Math.random() * 0.22;
  }

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    placeField(width, height);
    findAxisNulls();
    renderStaticLayer();
    const count = Math.round(density * (width < 700 ? 0.55 : 1));
    particles = Array.from({ length: count }, () => {
      const particle = {};
      resetParticle(particle);
      return particle;
    });
  }

  function drawParticles(time, delta, move) {
    pointer.current += (pointer.target - pointer.current) * 0.08;
    const dt = Math.min(34, delta) / 16.7;
    particles.forEach((particle) => {
      if (move) {
        fieldAt(particle.x, particle.y, tmpA);
        let bx = tmpA[0];
        let by = tmpA[1];
        // 指针 = 局部磁扰动：带电粒子绕行偏转（垂直于径向），而非被直接推开
        const pdx = particle.x - pointer.x;
        const pdy = particle.y - pointer.y;
        const pr2 = pdx * pdx + pdy * pdy;
        if (pointer.current > 0.01 && pr2 < 40000 && pr2 > 1) {
          const fall = pointer.current / (1 + pr2 / 8100);
          const pr = Math.sqrt(pr2);
          bx += (-pdy / pr) * fall * 0.6;
          by += (pdx / pr) * fall * 0.6;
        }
        const rho = Math.hypot(particle.x - geom.cx, particle.y - geom.cy) || 1;
        let vx;
        let vy;
        if (rho < geom.a * 0.96) {
          // O 区：闭合磁面上的转子旋转——FRC 芯部实验里真实存在的旋转模式，越靠外越慢
          const omega = 0.01 * speedFactor * (1.25 - (rho / geom.a) * 0.55);
          vx = (-(particle.y - geom.cy) / rho) * omega * rho;
          vy = ((particle.x - geom.cx) / rho) * omega * rho;
        } else {
          // 芯外：沿磁场方向漂移，速度随场强变化，X 点附近自然减速
          const m = Math.hypot(bx, by) || 1e-6;
          const v = Math.min(1.6, 0.25 + m * 0.9) * particle.vpar * speedFactor;
          vx = (bx / m) * v;
          vy = (by / m) * v;
        }
        particle.x += vx * dt;
        particle.y += vy * dt;
        particle.life -= delta;
        if (particle.life <= 0 || particle.x < -30 || particle.x > width + 30 || particle.y < -30 || particle.y > height + 30) {
          resetParticle(particle);
        }
        particle.vx = vx;
        particle.vy = vy;
      }
      context.fillStyle = `rgba(${particle.color.join(', ')}, ${particle.alpha})`;
      context.strokeStyle = `rgba(${particle.color.join(', ')}, ${particle.alpha * 0.6})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(particle.x - particle.vx * 5, particle.y - particle.vy * 5);
      context.lineTo(particle.x, particle.y);
      context.stroke();
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
  }

  function draw(time, move = true) {
    const delta = Math.min(34, time - lastTime || 16);
    lastTime = time;
    context.clearRect(0, 0, width, height);
    context.drawImage(staticLayer, 0, 0, width, height);
    drawParticles(time, delta, move);
  }

  function tick(time) {
    draw(time, true);
    frameId = requestAnimationFrame(tick);
  }

  resize();
  if (motionEnabled) frameId = requestAnimationFrame(tick);
  else draw(0, false);

  window.addEventListener('resize', () => {
    cancelAnimationFrame(frameId);
    resize();
    draw(performance.now(), false);
    if (motionEnabled && !document.hidden) frameId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frameId);
    if (!document.hidden && motionEnabled) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  });
}

/**
 * 滚动渐现：只做"点亮"，不藏内容——
 * 只有在 JS 正常、且用户没有关闭动效时才加 has-reveal，任何一步失败内容都直接可见。
 */
function initializeRevealMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  const blocks = [...document.querySelectorAll('.content-block')];
  if (!blocks.length) return;
  document.body.classList.add('has-reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  blocks.forEach((block) => observer.observe(block));
}

function initializeNavigation() {
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')].filter((link) => !link.hidden);
  if (!links.length) return;
  const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.2, 0.6] });

  sections.forEach((section) => observer.observe(section));
  links[0].classList.add('is-active');
  links[0].setAttribute('aria-current', 'location');
}

async function loadSite() {
  try {
    const response = await fetch(`${CONTENT_PATH}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    siteData = await response.json();
    renderSite(siteData);
    initializePlasmaBackground(siteData.visual || {});
    if (!String(siteData.profile?.avatar || '').trim()) {
      initializeProfileOrb(siteData.visual || {});
    }
    initializeNavigation();
    initializeRevealMotion();
  } catch (error) {
    console.error(error);
    document.body.classList.add('content-error');
  }
}

document.querySelectorAll('[data-lang-option]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.langOption));
});

loadSite();
