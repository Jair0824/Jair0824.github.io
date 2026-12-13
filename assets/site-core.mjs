// 渲染核心：浏览器（由 site.js 经 window 调用）与构建期预渲染（Node + 最小 DOM shim）共用。
// 文案唯一来源是调用方传入的 data（content/site.json）。

let siteData = null;
let currentLanguage = 'en';
let renderPage = 'academic';

function setRenderContext(data, lang, page) {
  siteData = data;
  currentLanguage = lang === 'zh' ? 'zh' : 'en';
  renderPage = page === 'work' ? 'work' : 'academic';
}

function activeCopy() {
  // 文案唯一来源：content/site.json 的 ui.*（构建期校验中英键一致，默认语言在构建期写进 HTML）
  return siteData?.ui?.[currentLanguage] || {};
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

function applyRenderContent(data) {
  renderAvatar(data);

  renderSidebar(data);
  if (renderPage === 'academic') renderAcademic(data);
  else renderWorkstation(data);
  renderContact(data);
}


if (typeof window !== 'undefined') {
  Object.assign(window, { setRenderContext, applyRenderContent, activeCopy, applyInterfaceLanguage });
}

export { setRenderContext, applyRenderContent, activeCopy, localized, localizedArray, citationText };
