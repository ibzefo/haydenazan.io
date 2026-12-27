import { data } from './data.js';

const TABS = [
  { id: 'home', label: 'HOME', title: 'Hayden Azan' },
  { id: 'work', label: 'WORK', title: 'Hayden Azan — Work' },
  { id: 'projects', label: 'PROJECTS', title: 'Hayden Azan — Projects' },
  { id: 'about', label: 'ABOUT', title: 'Hayden Azan — About' },
  { id: 'blog', label: 'BLOG', title: 'Hayden Azan — Blog' },
];

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const THEMES = [
  { id: 'putty', label: 'QT-30 PUTTY', themeColor: '#e6e2d8' },
  { id: 'black', label: 'QT-30 BLACK', themeColor: '#0f0f11' },
  { id: 'blue', label: 'QT-30 BLUE', themeColor: '#d6e2ec' },
];
const THEME_STORAGE_KEY = 'twemco-theme';

const TIMEZONES = [
  { id: 'local', label: 'LOCAL TIME', code: 'AUTO', tz: null },
  { id: 'hkg', label: 'HONG KONG', code: 'HKG', tz: 'Asia/Hong_Kong' },
  { id: 'pt', label: 'SAN FRAN', code: 'PT', tz: 'America/Los_Angeles' },
];
const TZ_STORAGE_KEY = 'twemco-tz';
const CLOCK_TILE_KEYS = ['hh', 'mm', 'day', 'mon', 'dd'];
const DINO_QUIPS = ['honk', 'try hk time', 'check the blog', 'go waterloo', 'boop', 'qt-30'];

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const tzFormatters = new Map();
const flapTimers = new WeakMap();

const site = document.querySelector('#site');
const dialog = document.querySelector('#detail-dialog');
const dialogKicker = document.querySelector('#dialog-kicker');
const dialogContent = document.querySelector('#dialog-content');
const liveStatus = document.querySelector('#live-status');
const toastPill = document.querySelector('#toast-pill');

let activeTab = 'home';
let activePostSlug = null;
let lastDialogTrigger = null;
let backdropPointerDown = false;
let clockRefs = null;
let clockTickTimer = null;
let toastTimer = null;
let copyCueTimer = null;
let activeTheme = 'putty';
let activeTz = 'local';
let dinoController = null;

function getThemeMeta(themeId) {
  return THEMES.find(theme => theme.id === themeId) || THEMES[0];
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.some(theme => theme.id === saved) ? saved : 'putty';
  } catch {
    return 'putty';
  }
}

function getTzMeta(tzId) {
  return TIMEZONES.find(tz => tz.id === tzId) || TIMEZONES[0];
}

function getSavedTimezone() {
  try {
    const saved = localStorage.getItem(TZ_STORAGE_KEY);
    return TIMEZONES.some(tz => tz.id === saved) ? saved : 'local';
  } catch {
    return 'local';
  }
}

function getTzFormatter(tzMeta) {
  if (tzFormatters.has(tzMeta.id)) {
    return tzFormatters.get(tzMeta.id);
  }
  const options = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    hourCycle: 'h23',
  };
  if (tzMeta.tz) {
    options.timeZone = tzMeta.tz;
  }
  const formatter = new Intl.DateTimeFormat('en-US', options);
  tzFormatters.set(tzMeta.id, formatter);
  return formatter;
}

function getClockParts(now, tzMeta) {
  try {
    const parts = {};
    for (const part of getTzFormatter(tzMeta).formatToParts(now)) {
      if (part.type !== 'literal') {
        parts[part.type] = part.value;
      }
    }
    const hhRaw = pad2(parts.hour ?? '00');
    const hh = hhRaw === '24' ? '00' : hhRaw;
    const hour24 = Number.parseInt(hh, 10) || 0;
    return {
      hh,
      mm: pad2(parts.minute ?? '00'),
      day: String(parts.weekday ?? DAYS[now.getDay()]).toUpperCase().slice(0, 3),
      mon: String(parts.month ?? MONTHS[now.getMonth()]).toUpperCase().slice(0, 3),
      dd: pad2(parts.day ?? now.getDate()),
      sec: Number.parseInt(parts.second ?? now.getSeconds(), 10) || 0,
      meridiem: hour24 < 12 ? 'am' : 'pm',
    };
  } catch {
    const hour24 = now.getHours();
    return {
      hh: pad2(hour24),
      mm: pad2(now.getMinutes()),
      day: DAYS[now.getDay()],
      mon: MONTHS[now.getMonth()],
      dd: pad2(now.getDate()),
      sec: now.getSeconds(),
      meridiem: hour24 < 12 ? 'am' : 'pm',
    };
  }
}

function applyTheme(themeId, { persist = false, announce = false, cascade = false } = {}) {
  const theme = getThemeMeta(themeId);
  activeTheme = theme.id;
  document.documentElement.dataset.theme = theme.id;

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', theme.themeColor);
  }

  site.querySelectorAll('[data-theme-choice]').forEach(btn => {
    btn.setAttribute('aria-checked', String(btn.dataset.themeChoice === theme.id));
  });

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  if (announce && liveStatus) {
    liveStatus.textContent = `Theme changed to ${theme.label}.`;
  }

  if (cascade) {
    updateClock({ animate: true, forceCascade: true });
    dinoController?.celebrate();
  }
}

function applyTimezone(tzId, { persist = false, announce = false, cascade = false } = {}) {
  const tz = getTzMeta(tzId);
  activeTz = tz.id;

  site.querySelectorAll('[data-tz-choice]').forEach(btn => {
    btn.setAttribute('aria-checked', String(btn.dataset.tzChoice === tz.id));
  });

  const tzTag = site.querySelector('[data-clock-tz-tag]');
  if (tzTag) {
    const isLocal = tz.id === 'local';
    tzTag.hidden = isLocal;
    tzTag.textContent = isLocal ? '' : tz.code;
  }

  if (persist) {
    try {
      localStorage.setItem(TZ_STORAGE_KEY, tz.id);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  if (announce && liveStatus) {
    liveStatus.textContent = `Time zone changed to ${tz.label}.`;
  }

  if (cascade) {
    updateClock({ animate: true, forceCascade: true });
  }
}

function setClockInfoOpen(open, { dismiss = false } = {}) {
  const control = site.querySelector('[data-clock-info-control]');
  const toggle = control?.querySelector('[data-clock-info]');
  if (!control || !toggle) return;

  control.classList.toggle('is-open', open);
  if (open) {
    control.classList.remove('is-dismissed');
  } else if (dismiss) {
    control.classList.add('is-dismissed');
  }
  toggle.setAttribute('aria-expanded', String(open));
}

function setThemeMenuOpen(open, { dismiss = false, focusOption = false } = {}) {
  const control = site.querySelector('[data-theme-control]');
  const toggle = site.querySelector('[data-theme-toggle]');
  if (!control || !toggle) return;

  control.classList.toggle('is-open', open);
  if (open) {
    control.classList.remove('is-dismissed');
  } else if (dismiss) {
    control.classList.add('is-dismissed');
  }
  toggle.setAttribute('aria-expanded', String(open));

  if (open && focusOption) {
    const activeOption = control.querySelector('[data-theme-choice][aria-checked="true"]')
      || control.querySelector('[data-theme-choice], [data-tz-choice]');
    if (activeOption) activeOption.focus();
  }
}

function showToast(label) {
  if (!toastPill) return;
  toastPill.innerHTML = `<span class="toast-pip" aria-hidden="true"></span><span>${escapeHtml(label)}</span>`;
  toastPill.classList.add('is-visible');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastPill.classList.remove('is-visible');
    toastTimer = null;
  }, 2200);
}

async function copyEmail(triggerEl) {
  const email = data.person.email;
  if (!email) return;

  let copied = false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const textarea = document.createElement('textarea');
    textarea.value = email;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      textarea.remove();
    }
  }

  if (!copied) return;

  showToast('COPIED · EMAIL');
  if (triggerEl) {
    const cue = triggerEl.querySelector('[data-copy-cue]');
    triggerEl.classList.add('is-copied');
    if (cue) cue.textContent = 'COPIED ✓';
    if (copyCueTimer !== null) clearTimeout(copyCueTimer);
    copyCueTimer = setTimeout(() => {
      if (triggerEl.isConnected) {
        triggerEl.classList.remove('is-copied');
        const currentCue = triggerEl.querySelector('[data-copy-cue]');
        if (currentCue) currentCue.textContent = 'COPY';
      }
      copyCueTimer = null;
    }, 2200);
  }

  if (liveStatus) {
    liveStatus.textContent = 'Email address copied to clipboard.';
  }
}

function renderMetricsHtml(metrics) {
  if (!Array.isArray(metrics) || !metrics.length) return '';
  return `
    <div class="dialog-metrics">
      ${metrics.map(([val, label]) => `
        <div class="dialog-metric">
          <span class="dialog-metric-value">${escapeHtml(val)}</span>
          <span class="dialog-metric-label">${escapeHtml(label)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeHref(href) {
  const raw = String(href ?? '').trim();
  if (!raw) return '#';
  if (/^(https?:|mailto:)/i.test(raw) || !/^[a-z][a-z0-9+.-]*:/i.test(raw)) {
    return raw;
  }
  return '#';
}

function pad2(count) {
  return String(count).padStart(2, '0');
}

function getTabMeta(tabId) {
  return TABS.find(tab => tab.id === tabId) || TABS[0];
}

function findPost(slug) {
  if (!slug) return null;
  return data.writing.find(post => post.slug === slug && !post.url && Array.isArray(post.body) && post.body.length) || null;
}

function getDistinctSentences(primary, secondary) {
  const splitSentences = text => String(text ?? '')
    .split(/(?<=[.!?])\s+/)
    .map(sentence => sentence.trim())
    .filter(Boolean);
  const normalize = sentence => sentence.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const seen = new Set(splitSentences(primary).map(normalize));
  return splitSentences(secondary).filter(sentence => !seen.has(normalize(sentence)));
}

function renderRow({
  logo = '',
  logoFull = false,
  title,
  subtitle = '',
  badge = '',
  badgeMuted = false,
  description = '',
  meta = '',
  interactive = 'none',
  attrs = '',
  href = '',
  external = false,
}) {
  const logoHtml = logo
    ? `<span class="row-logo${logoFull ? ' row-logo-full' : ''}" aria-hidden="true"><img src="${escapeHtml(safeHref(logo))}" alt="" width="30" height="30" loading="eager"></span>`
    : '';
  const badgeHtml = badge
    ? `<span class="${badgeMuted ? 'row-badge-muted' : 'row-badge'}">${escapeHtml(badge)}</span>`
    : '';
  const subtitleHtml = subtitle ? `<span class="row-subtitle">${escapeHtml(subtitle)}</span>` : '';
  const descHtml = description ? `<span class="row-desc">${escapeHtml(description)}</span>` : '';
  const metaHtml = meta ? `<span class="row-meta">${escapeHtml(meta)}</span>` : '';
  const logoClass = logo ? ' has-logo' : '';

  const inner = `
    ${logoHtml}
    <span class="row-main">
      <span class="row-title-line">
        <span class="row-title">${escapeHtml(title)}</span>
        ${badgeHtml}
      </span>
      ${subtitleHtml}
      ${descHtml}
    </span>
    ${metaHtml}
  `;

  let wrapped;
  if (href) {
    const extAttrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    wrapped = `<a class="row-link${logoClass}" href="${escapeHtml(safeHref(href))}"${extAttrs}${attrs ? ` ${attrs}` : ''}>${inner}</a>`;
  } else if (interactive === 'button') {
    wrapped = `<button type="button" class="row-button${logoClass}"${attrs ? ` ${attrs}` : ''}>${inner}</button>`;
  } else {
    wrapped = `<div class="row-inner${logoClass}"${attrs ? ` ${attrs}` : ''}>${inner}</div>`;
  }

  return `<li class="row-item">${wrapped}</li>`;
}

function renderSection({
  title,
  actionHtml = '',
  leadHtml = '',
  rowsHtml = '',
  listClass = 'row-list',
}) {
  return `
    <section class="content-section">
      <div class="section-head">
        <h2 class="section-label">${escapeHtml(title)}</h2>
        ${actionHtml}
      </div>
      ${leadHtml}
      ${rowsHtml ? `<ul class="${escapeHtml(listClass)}">${rowsHtml}</ul>` : ''}
    </section>
  `;
}

function renderPrimaryLinks(className = 'key-btn') {
  return data.person.primaryLinks.map(link => {
    const extAttrs = link.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a class="${escapeHtml(className)}" href="${escapeHtml(safeHref(link.href))}"${extAttrs}>${escapeHtml(link.label)} <span aria-hidden="true">↗</span></a>`;
  }).join('');
}

function renderFooterLinks() {
  return data.person.primaryLinks.map(link => {
    const extAttrs = link.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeHref(link.href))}"${extAttrs}>${escapeHtml(link.label)}</a>`;
  }).join('');
}

function renderExperienceRow(exp) {
  return renderRow({
    interactive: 'button',
    attrs: `data-experience="${escapeHtml(exp.id)}"`,
    logo: exp.logo || '',
    title: `${exp.company} · ${exp.role}`,
    subtitle: exp.employmentType || '',
    description: exp.concise || exp.shortDescription,
    meta: `${exp.meta} ↗`,
  });
}

function renderProjectRow(project) {
  return renderRow({
    interactive: 'button',
    attrs: `data-project="${escapeHtml(project.id)}"`,
    title: project.title,
    badge: project.badge,
    description: project.description,
    meta: `${project.meta} ↗`,
  });
}

function renderHomeTab() {
  const { person } = data;
  const avail = person.availability;
  const availParts = avail?.active
    ? [
        avail.role ? `Open to ${avail.role}` : 'Open to opportunities',
        avail.terms || '',
        avail.duration || '',
      ].filter(Boolean)
    : [];

  const availabilityHtml = availParts.length
    ? `
      <div class="home-availability" role="status">
        <span class="home-avail-text">${escapeHtml(availParts.join(' · '))}</span>
      </div>
    `
    : '';

  return `
    <section class="page-home" aria-label="${escapeHtml(person.name)}">
      <p class="home-kicker">${escapeHtml(person.homeKicker)}</p>
      <div class="home-name-row">
        <span class="status-dot" aria-hidden="true"></span>
        <h1 class="home-name">${escapeHtml(person.name)}</h1>
      </div>
      <div class="home-summary">
        ${person.homeTagline ? `<p class="home-tagline">${escapeHtml(person.homeTagline)}</p>` : ''}
        ${availabilityHtml}
      </div>
      <nav class="home-links" aria-label="Social links and résumé">${renderPrimaryLinks('key-btn key-btn-lg')}</nav>
      ${person.emailDisplay ? `<button type="button" class="home-email-btn" data-copy-email aria-label="Copy email address ${escapeHtml(person.email)}"><span>${escapeHtml(person.emailDisplay)}</span><span class="home-email-cue" data-copy-cue aria-hidden="true">COPY</span></button>` : ''}
    </section>
  `;
}

function renderWorkTab() {
  const experienceHtml = renderSection({
    title: 'EXPERIENCE',
    rowsHtml: data.experience.map(renderExperienceRow).join(''),
  });

  return `<div class="page-stage page-work"><h1 class="sr-only">${escapeHtml(getTabMeta('work').title)}</h1>${experienceHtml}</div>`;
}

function renderProjectsTab() {
  const { projects, skills } = data;

  const projectsHtml = renderSection({
    title: 'PROJECTS',
    rowsHtml: projects.map(renderProjectRow).join(''),
  });

  const skillsHtml = renderSection({
    title: 'SKILLS',
    listClass: 'row-list skills-grid',
    rowsHtml: skills.map(group => renderRow({
      title: group.title,
      description: group.items.join(' · '),
    })).join(''),
  });

  return `<div class="page-stage page-projects"><h1 class="sr-only">${escapeHtml(getTabMeta('projects').title)}</h1>${projectsHtml}${skillsHtml}</div>`;
}

function renderAboutTab() {
  const { person, communities, certifications } = data;
  const { education } = person;

  const profileHtml = renderSection({
    title: 'PROFILE',
    leadHtml: `<div class="prose-block"><p>${escapeHtml(person.aboutLead)}</p></div>`,
    rowsHtml: renderRow({
      title: education.school,
      description: education.degree,
      meta: education.period.toUpperCase(),
    }),
  });

  const nowHtml = Array.isArray(person.now) && person.now.length
    ? `
      <section class="content-section">
        <div class="section-head">
          <h2 class="section-label">NOW</h2>
        </div>
        <ul class="now-list">
          ${person.now.map(item => `
            <li class="now-row">
              <span class="now-key">${escapeHtml(item.key)}</span>
              <span class="now-val">${escapeHtml(item.value)}</span>
            </li>
          `).join('')}
        </ul>
      </section>
    `
    : '';

  const hasPersonalNote = Boolean(person.personalNote?.trim());
  const activeSocials = (person.additionalSocials || []).filter(item => item.href?.trim());
  const moreRows = [
    hasPersonalNote
      ? renderRow({
          title: 'Personal notes',
          badge: 'NOTES',
          description: person.personalNote.trim(),
        })
      : '',
    ...activeSocials.map(item => renderRow({
      href: item.href,
      external: true,
      title: item.label,
      badge: 'LINK',
      description: item.note || item.href,
      meta: 'OPEN ↗',
    })),
  ].join('');

  const moreHtml = moreRows
    ? renderSection({
        title: 'MORE',
        listClass: 'row-list row-list-compact',
        rowsHtml: moreRows,
      })
    : '';

  const communitiesHtml = renderSection({
    title: 'COMMUNITIES',
    listClass: 'row-list row-list-compact',
    rowsHtml: communities.map(item => renderRow({
      logo: item.logo || '',
      logoFull: Boolean(item.logoFull),
      title: item.name,
      badge: item.badge || '',
      meta: item.date || '',
    })).join(''),
  });

  const certificationsHtml = renderSection({
    title: 'CERTIFICATIONS',
    listClass: 'row-list row-list-compact',
    rowsHtml: certifications.map(cert => renderRow({
      title: cert.name,
      meta: cert.date || '',
    })).join(''),
  });

  return `
    <div class="page-stage page-about split-grid">
      <h1 class="sr-only">${escapeHtml(getTabMeta('about').title)}</h1>
      <div class="split-col">${profileHtml}${nowHtml}${moreHtml}</div>
      <div class="split-col">${communitiesHtml}${certificationsHtml}</div>
    </div>
  `;
}

function renderPostReader(post) {
  const paragraphs = (post.body || []).map(p => `<p>${escapeHtml(p)}</p>`).join('');
  const metaText = [post.badge, post.date, post.readTime].filter(Boolean).join(' · ');
  return `
    <article class="post-reader">
      <div class="post-back">
        <button type="button" class="section-action" data-back-to-writing>← BACK TO WRITING</button>
      </div>
      <header class="post-header">
        <h2 class="post-title">${escapeHtml(post.title)}</h2>
        ${metaText ? `<p class="post-meta">${escapeHtml(metaText)}</p>` : ''}
      </header>
      <div class="prose-block">
        ${post.summary ? `<p>${escapeHtml(post.summary)}</p>` : ''}
        ${paragraphs}
      </div>
    </article>
  `;
}

function renderBlogTab() {
  const { person, writing } = data;
  const activePost = findPost(activePostSlug);
  const substackAction = person.substack
    ? `<a class="section-action" href="${escapeHtml(safeHref(person.substack))}" target="_blank" rel="noopener noreferrer">SUBSTACK <span aria-hidden="true">↗</span></a>`
    : '';

  const content = activePost
    ? renderPostReader(activePost)
    : !writing.length
      ? renderSection({
          title: 'WRITING',
          actionHtml: substackAction,
          rowsHtml: renderRow({
            href: person.substack || '',
            external: Boolean(person.substack),
            title: 'Read essays on Substack',
            description: 'Notes on product work, writing, and what I’m learning are published on Substack.',
            meta: person.substack ? 'OPEN ↗' : '',
          }),
        })
      : renderSection({
          title: 'WRITING',
          actionHtml: substackAction,
          rowsHtml: writing.map(post => {
            const metaParts = [post.date, post.readTime].filter(Boolean);
            const meta = metaParts.length ? `${metaParts.join(' · ')} ↗` : 'READ ↗';
            if (post.url) {
              return renderRow({
                href: post.url,
                external: true,
                title: post.title,
                badge: post.badge || '',
                description: post.summary || '',
                meta,
              });
            }
            return renderRow({
              interactive: 'button',
              attrs: `data-post="${escapeHtml(post.slug)}"`,
              title: post.title,
              badge: post.badge || '',
              description: post.summary || '',
              meta,
            });
          }).join(''),
        });

  return `<div class="page-stage page-blog"><h1 class="sr-only">${escapeHtml(getTabMeta('blog').title)}</h1>${content}</div>`;
}

function renderShell() {
  const { person } = data;
  site.classList.add('instrument-panel');

  const tabsHtml = TABS.map(tab => `
    <button
      type="button"
      id="tab-${tab.id}"
      class="tab-btn"
      role="tab"
      data-tab="${tab.id}"
      aria-selected="false"
      aria-controls="panel-content"
      tabindex="-1"
    >${tab.label}</button>
  `).join('');

  const themeOptionsHtml = THEMES.map(theme => `
    <button
      type="button"
      class="theme-option"
      role="menuitemradio"
      aria-checked="${String(theme.id === activeTheme)}"
      data-theme-choice="${theme.id}"
    >
      <span class="theme-swatch theme-swatch-${theme.id}" aria-hidden="true"></span>
      <span>${theme.label}</span>
      <span class="theme-check" aria-hidden="true"></span>
    </button>
  `).join('');

  const tzOptionsHtml = TIMEZONES.map(tz => `
    <button
      type="button"
      class="tz-option"
      role="menuitemradio"
      aria-checked="${String(tz.id === activeTz)}"
      data-tz-choice="${tz.id}"
    >
      <span>${tz.label}</span>
      <span class="tz-code">${tz.code}</span>
      <span class="theme-check" aria-hidden="true"></span>
    </button>
  `).join('');

  site.innerHTML = `
    <header class="header-plate">
      <div class="header-left" data-header-left></div>
      <nav class="header-tabs" role="tablist" aria-label="Pages">${tabsHtml}</nav>
      <div class="header-right">
        <div class="clock-info-control" data-clock-info-control>
          <button
            type="button"
            class="clock-info-btn"
            data-clock-info
            aria-expanded="false"
            aria-controls="clock-info-popover"
            aria-label="About this Twemco QT-30 clock UI"
          >i</button>
          <div id="clock-info-popover" class="clock-info-popover" role="region" aria-label="About this Twemco QT-30 UI">
            <div class="info-pop-media">
              <img src="assets/twemco-qt30.jpg" alt="Light-blue Twemco QT-30 quartz flip clock from Hong Kong" loading="lazy" decoding="async" width="240" height="180">
            </div>
            <p class="info-pop-kicker">TWEMCO QT-30 · HONG KONG</p>
            <p class="info-pop-text">This UI was inspired by my Twemco QT-30 flip clock from Hong Kong.</p>
          </div>
        </div>
        <span class="clock-tz-tag" data-clock-tz-tag hidden></span>
        <div class="clock-theme-control" data-theme-control>
          <button
            type="button"
            class="clock-bezel clock-trigger"
            data-theme-toggle
            aria-haspopup="menu"
            aria-expanded="false"
            aria-controls="clock-theme-menu"
            aria-label="Local time — change Twemco theme or time zone"
            title="Hover or click to switch Twemco theme or time zone"
          >
            <span class="flap-tile flap-clock flap-hour" data-clock="hh"><span class="flap-meridiem" data-clock-meridiem aria-hidden="true"></span><span class="flap-readout">--</span></span><span class="clock-sep" data-clock="sep" aria-hidden="true">:</span><span class="flap-tile flap-clock" data-clock="mm"><span class="flap-readout">--</span></span><span class="clock-divider" aria-hidden="true"></span><span class="flap-tile flap-clock flap-day" data-clock="day"><span class="flap-readout">---</span></span><span class="flap-tile flap-clock flap-mon" data-clock="mon"><span class="flap-readout">---</span></span><span class="flap-tile flap-clock" data-clock="dd"><span class="flap-readout">--</span></span>
          </button>
          <div id="clock-theme-menu" class="theme-menu" role="menu" aria-label="Twemco clock themes and time zones">
            <span class="theme-menu-label">TWEMCO THEME</span>
            ${themeOptionsHtml}
            <div class="theme-menu-divider" role="separator"></div>
            <span class="theme-menu-label">TIME ZONE</span>
            ${tzOptionsHtml}
          </div>
        </div>
      </div>
    </header>
    <div id="panel-content" class="panel-content" role="tabpanel" aria-labelledby="tab-home" tabindex="-1"></div>
    <footer class="footer-plate">
      <span>${escapeHtml(person.handle)}</span>
      <nav class="footer-links" data-footer-links aria-label="Quick links">${renderFooterLinks()}</nav>
      <span>${escapeHtml(person.footerLocation)}</span>
    </footer>
  `;

  clockRefs = {
    trigger: site.querySelector('[data-theme-toggle]'),
    hh: site.querySelector('[data-clock="hh"]'),
    meridiem: site.querySelector('[data-clock-meridiem]'),
    sep: site.querySelector('[data-clock="sep"]'),
    mm: site.querySelector('[data-clock="mm"]'),
    day: site.querySelector('[data-clock="day"]'),
    mon: site.querySelector('[data-clock="mon"]'),
    dd: site.querySelector('[data-clock="dd"]'),
  };
}

function clearFlapTimers(tileEl) {
  const timers = flapTimers.get(tileEl);
  if (!timers) return;
  if (timers.start !== null) clearTimeout(timers.start);
  if (timers.cleanup !== null) clearTimeout(timers.cleanup);
  flapTimers.delete(tileEl);
}

function removeFlapLeaves(tileEl) {
  tileEl.querySelectorAll('.flap-leaf').forEach(leaf => leaf.remove());
  tileEl.classList.remove('is-flipping');
}

function makeFlapLeaf(className, text) {
  const leaf = document.createElement('span');
  leaf.className = `flap-leaf ${className}`;
  leaf.setAttribute('aria-hidden', 'true');
  const inner = document.createElement('span');
  inner.className = 'flap-leaf-inner';
  inner.textContent = text;
  leaf.appendChild(inner);
  return leaf;
}

function flipTile(tileEl, nextVal, { animate = true, delayMs = 0, force = false } = {}) {
  if (!tileEl) return;
  const readout = tileEl.querySelector('.flap-readout');
  const prevVal = tileEl.dataset.value || readout?.textContent || '';

  clearFlapTimers(tileEl);
  tileEl.dataset.value = nextVal;

  const isPlaceholder = !prevVal || prevVal === '--' || prevVal === '---';
  if (!animate || isPlaceholder || (!force && prevVal === nextVal) || reducedMotionQuery.matches) {
    removeFlapLeaves(tileEl);
    if (readout && readout.textContent !== nextVal) {
      readout.textContent = nextVal;
    }
    return;
  }

  const runFlip = () => {
    removeFlapLeaves(tileEl);
    if (readout) {
      readout.textContent = nextVal;
    }
    tileEl.append(
      makeFlapLeaf('flap-top-static', nextVal),
      makeFlapLeaf('flap-bottom-static', prevVal),
      makeFlapLeaf('flap-top-fold', prevVal),
      makeFlapLeaf('flap-bottom-fold', nextVal),
    );
    tileEl.classList.add('is-flipping');

    const cleanup = setTimeout(() => {
      removeFlapLeaves(tileEl);
      flapTimers.delete(tileEl);
    }, 320);

    flapTimers.set(tileEl, { start: null, cleanup });
  };

  if (delayMs > 0) {
    const start = setTimeout(runFlip, delayMs);
    flapTimers.set(tileEl, { start, cleanup: null });
  } else {
    runFlip();
  }
}

function updateClock({ animate = true, forceCascade = false } = {}) {
  if (!clockRefs) return;
  const tz = getTzMeta(activeTz);
  const parts = getClockParts(new Date(), tz);

  CLOCK_TILE_KEYS.forEach((key, index) => {
    flipTile(clockRefs[key], parts[key], {
      animate,
      delayMs: forceCascade ? index * 45 : 0,
      force: forceCascade,
    });
  });

  if (clockRefs.meridiem && clockRefs.meridiem.textContent !== parts.meridiem) {
    clockRefs.meridiem.textContent = parts.meridiem;
  }
  if (clockRefs.sep) {
    clockRefs.sep.classList.toggle('is-dim', parts.sec % 2 === 1);
  }
  if (clockRefs.trigger) {
    const tzLabel = tz.id === 'local' ? 'Local time' : `${tz.label} (${tz.code})`;
    const label = `${tzLabel} ${parts.hh}:${parts.mm}, ${parts.day} ${parts.mon} ${parts.dd} — change Twemco theme or time zone`;
    if (clockRefs.trigger.getAttribute('aria-label') !== label) {
      clockRefs.trigger.setAttribute('aria-label', label);
    }
  }
}

function scheduleClockTick() {
  if (clockTickTimer !== null) clearTimeout(clockTickTimer);
  const delay = 1000 - (Date.now() % 1000) + 5;
  clockTickTimer = setTimeout(() => {
    updateClock({ animate: true });
    scheduleClockTick();
  }, delay);
}

function syncUrl(tabId, postSlug, replace = false) {
  const url = new URL(location.href);
  if (tabId === 'home' && !postSlug) {
    url.searchParams.delete('tab');
  } else {
    url.searchParams.set('tab', tabId);
  }
  if (tabId === 'blog' && postSlug) {
    url.searchParams.set('post', postSlug);
  } else {
    url.searchParams.delete('post');
  }
  url.hash = '';
  const state = { tab: tabId, post: postSlug };
  if (replace) {
    history.replaceState(state, '', url);
  } else {
    history.pushState(state, '', url);
  }
}

function setActiveTab(tabId, { postSlug = null, updateHistory = false, focusPanel = false, announce = true } = {}) {
  const tab = getTabMeta(tabId);
  activeTab = tab.id;
  activePostSlug = tab.id === 'blog' ? (findPost(postSlug)?.slug || null) : null;

  site.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
    const selected = btn.dataset.tab === activeTab;
    btn.setAttribute('aria-selected', String(selected));
    btn.tabIndex = selected ? 0 : -1;
  });

  const isHome = activeTab === 'home';
  const headerLeft = site.querySelector('[data-header-left]');
  if (headerLeft) {
    const nextMode = isHome ? 'home' : 'inner';
    if (headerLeft.dataset.mode !== nextMode) {
      headerLeft.dataset.mode = nextMode;
      headerLeft.innerHTML = isHome
        ? ''
        : `<span class="header-brand"><span class="status-dot" aria-hidden="true"></span><span class="header-brand-name">${escapeHtml(data.person.name)}</span></span>`;
    }
  }

  const footerLinks = site.querySelector('[data-footer-links]');
  if (footerLinks) {
    footerLinks.hidden = isHome;
  }

  const panel = site.querySelector('#panel-content');
  if (panel) {
    panel.setAttribute('aria-labelledby', `tab-${tab.id}`);
    if (activeTab === 'home') panel.innerHTML = renderHomeTab();
    else if (activeTab === 'work') panel.innerHTML = renderWorkTab();
    else if (activeTab === 'projects') panel.innerHTML = renderProjectsTab();
    else if (activeTab === 'about') panel.innerHTML = renderAboutTab();
    else panel.innerHTML = renderBlogTab();
  }

  const activePost = activeTab === 'blog' ? findPost(activePostSlug) : null;
  document.title = activePost ? `Hayden Azan — ${activePost.title}` : tab.title;

  if (updateHistory) {
    syncUrl(activeTab, activePostSlug);
  }

  if (announce && liveStatus) {
    liveStatus.textContent = activePost
      ? `Showing blog post: ${activePost.title}.`
      : `Showing ${tab.label.toLowerCase()} page.`;
  }

  if (focusPanel && panel) {
    panel.focus({ preventScroll: true });
  }
}

function openExperienceDialog(expId, trigger) {
  const exp = data.experience.find(item => item.id === expId);
  if (!exp || !dialog || !dialogContent) return;

  lastDialogTrigger = trigger || document.activeElement;
  if (dialogKicker) {
    dialogKicker.textContent = [exp.employmentType, exp.period, exp.location].filter(Boolean).join(' · ');
  }

  const rawHighlights = Array.isArray(exp.additionalHighlights) && exp.additionalHighlights.length
    ? exp.additionalHighlights.join(' ')
    : exp.shortDescription;
  const highlights = getDistinctSentences(exp.description, rawHighlights);
  const toolsHtml = Array.isArray(exp.tools) && exp.tools.length
    ? `<p class="dialog-tools">${escapeHtml(exp.tools.join(' · '))}</p>`
    : '';

  dialogContent.innerHTML = `
    <h2 id="dialog-title" class="dialog-title">${escapeHtml(`${exp.company} — ${exp.role}`)}</h2>
    ${renderMetricsHtml(exp.metrics)}
    <p class="dialog-lede">${escapeHtml(exp.description)}</p>
    ${highlights.map(item => `<p>${escapeHtml(item)}</p>`).join('')}
    ${toolsHtml}
  `;

  dialog.showModal();
  dialog.scrollTop = 0;
}

function openProjectDialog(projectId, trigger) {
  const project = data.projects.find(item => item.id === projectId);
  if (!project || !dialog || !dialogContent) return;

  lastDialogTrigger = trigger || document.activeElement;
  if (dialogKicker) {
    dialogKicker.textContent = project.award;
  }

  const actionLinks = [
    project.live ? { label: 'LIVE', href: project.live, external: true } : null,
    project.github ? { label: 'GITHUB', href: project.github, external: true } : null,
    project.devpost ? { label: 'DEVPOST', href: project.devpost, external: true } : null,
  ].filter(Boolean);

  const actionsHtml = actionLinks.length
    ? `<div class="dialog-actions">${actionLinks.map(link => {
        const extAttrs = link.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a class="key-btn" href="${escapeHtml(safeHref(link.href))}"${extAttrs}>${escapeHtml(link.label)} <span aria-hidden="true">↗</span></a>`;
      }).join('')}</div>`
    : '';

  const mediaHtml = project.image?.trim()
    ? `<div class="dialog-media"><img src="${escapeHtml(safeHref(project.image))}" alt="${escapeHtml(project.title)} preview" loading="lazy" decoding="async"></div>`
    : '';

  dialogContent.innerHTML = `
    <h2 id="dialog-title" class="dialog-title">${escapeHtml(project.title)}</h2>
    ${renderMetricsHtml(project.metrics)}
    ${mediaHtml}
    <p class="dialog-lede">${escapeHtml(project.summary)}</p>
    <h3 class="dialog-section-label">What I built</h3>
    <p>${escapeHtml(project.technicalSummary)}</p>
    <h3 class="dialog-section-label">Results</h3>
    <ul class="dialog-outcomes">
      ${project.outcomes.map(([heading, detail]) => `
        <li><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(detail)}</span></li>
      `).join('')}
    </ul>
    <h3 class="dialog-section-label">Reflection</h3>
    <p>${escapeHtml(project.reflection)}</p>
    <p class="dialog-tools">${escapeHtml(project.tools.join(' · '))}</p>
    ${actionsHtml}
  `;

  dialog.showModal();
  dialog.scrollTop = 0;
}

function renderFromLocation() {
  const params = new URLSearchParams(location.search);
  const requestedPost = params.get('post');
  const requestedTab = requestedPost && findPost(requestedPost)
    ? 'blog'
    : (params.get('tab') || 'home').toLowerCase();
  setActiveTab(requestedTab, { postSlug: requestedPost, updateHistory: false, announce: false });
}

site.addEventListener('click', event => {
  const clockInfoBtn = event.target.closest('[data-clock-info]');
  if (clockInfoBtn) {
    const infoControl = site.querySelector('[data-clock-info-control]');
    const isOpen = infoControl?.classList.contains('is-open');
    setThemeMenuOpen(false);
    setClockInfoOpen(!isOpen, { dismiss: isOpen });
    return;
  }

  const themeToggle = event.target.closest('[data-theme-toggle]');
  if (themeToggle) {
    const control = site.querySelector('[data-theme-control]');
    const isOpen = control?.classList.contains('is-open');
    setClockInfoOpen(false);
    setThemeMenuOpen(!isOpen, { dismiss: isOpen, focusOption: !isOpen && event.detail === 0 });
    return;
  }

  const themeChoice = event.target.closest('[data-theme-choice]');
  if (themeChoice) {
    applyTheme(themeChoice.dataset.themeChoice, { persist: true, announce: true, cascade: true });
    setThemeMenuOpen(false, { dismiss: true });
    if (event.detail === 0) {
      site.querySelector('[data-theme-toggle]')?.focus();
    }
    return;
  }

  const tzChoice = event.target.closest('[data-tz-choice]');
  if (tzChoice) {
    applyTimezone(tzChoice.dataset.tzChoice, { persist: true, announce: true, cascade: true });
    setThemeMenuOpen(false, { dismiss: true });
    if (event.detail === 0) {
      site.querySelector('[data-theme-toggle]')?.focus();
    }
    return;
  }

  const copyBtn = event.target.closest('[data-copy-email]');
  if (copyBtn) {
    copyEmail(copyBtn);
    return;
  }

  const tabBtn = event.target.closest('.tab-btn[data-tab]');
  if (tabBtn) {
    setActiveTab(tabBtn.dataset.tab, { updateHistory: true });
    return;
  }

  const postBtn = event.target.closest('[data-post]');
  if (postBtn) {
    setActiveTab('blog', { postSlug: postBtn.dataset.post, updateHistory: true, focusPanel: true });
    return;
  }

  const backBtn = event.target.closest('[data-back-to-writing]');
  if (backBtn) {
    setActiveTab('blog', { postSlug: null, updateHistory: true, focusPanel: true });
    return;
  }

  const expBtn = event.target.closest('[data-experience]');
  if (expBtn) {
    openExperienceDialog(expBtn.dataset.experience, expBtn);
    return;
  }

  const projectBtn = event.target.closest('[data-project]');
  if (projectBtn) {
    openProjectDialog(projectBtn.dataset.project, projectBtn);
  }
});

site.addEventListener('keydown', event => {
  const infoControl = event.target.closest('[data-clock-info-control]');
  if (infoControl && event.key === 'Escape') {
    const wasOpen = infoControl.classList.contains('is-open');
    setClockInfoOpen(false, { dismiss: true });
    if (wasOpen) {
      event.preventDefault();
      infoControl.querySelector('[data-clock-info]')?.focus();
    }
    return;
  }

  const themeControl = event.target.closest('[data-theme-control]');
  if (themeControl) {
    const toggle = themeControl.querySelector('[data-theme-toggle]');
    const options = Array.from(themeControl.querySelectorAll('[data-theme-choice], [data-tz-choice]'));
    const currentOption = event.target.closest('[data-theme-choice], [data-tz-choice]');

    if (event.key === 'Escape') {
      const wasOpen = themeControl.classList.contains('is-open');
      setThemeMenuOpen(false, { dismiss: true });
      if (wasOpen || currentOption) {
        toggle?.focus();
      }
      return;
    }

    if (event.target === toggle && event.key === 'ArrowDown') {
      event.preventDefault();
      setThemeMenuOpen(true, { focusOption: true });
      return;
    }

    if (currentOption && options.length) {
      const idx = options.indexOf(currentOption);
      let nextIdx = null;
      if (event.key === 'ArrowDown') nextIdx = (idx + 1) % options.length;
      else if (event.key === 'ArrowUp') nextIdx = (idx - 1 + options.length) % options.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = options.length - 1;

      if (nextIdx !== null) {
        event.preventDefault();
        options[nextIdx].focus();
        return;
      }
    }
  }

  const tabBtn = event.target.closest('[role="tab"]');
  if (!tabBtn) return;

  const tabs = Array.from(site.querySelectorAll('.tab-btn[role="tab"]'));
  const idx = tabs.indexOf(tabBtn);
  if (idx === -1) return;

  let nextIdx = null;
  if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = tabs.length - 1;

  if (nextIdx !== null) {
    event.preventDefault();
    const target = tabs[nextIdx];
    target.focus();
    setActiveTab(target.dataset.tab, { updateHistory: true });
  }
});

if (dialog) {
  dialog.addEventListener('pointerdown', event => {
    backdropPointerDown = event.target === dialog;
  });

  dialog.addEventListener('click', event => {
    if (event.target.closest('.dialog-close')) {
      backdropPointerDown = false;
      dialog.close();
      return;
    }
    if (backdropPointerDown && event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) dialog.close();
    }
    backdropPointerDown = false;
  });

  dialog.addEventListener('close', () => {
    backdropPointerDown = false;
    if (lastDialogTrigger && lastDialogTrigger.isConnected) {
      lastDialogTrigger.focus({ preventScroll: true });
    }
    lastDialogTrigger = null;
  });
}

document.addEventListener('click', event => {
  const control = site.querySelector('[data-theme-control]');
  if (control?.classList.contains('is-open') && !control.contains(event.target)) {
    setThemeMenuOpen(false);
  }
  const infoControl = site.querySelector('[data-clock-info-control]');
  if (infoControl?.classList.contains('is-open') && !infoControl.contains(event.target)) {
    setClockInfoOpen(false);
  }
});

window.addEventListener('popstate', renderFromLocation);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    updateClock({ animate: false });
    scheduleClockTick();
  }
});

activeTheme = getSavedTheme();
activeTz = getSavedTimezone();
renderShell();
applyTheme(activeTheme);
applyTimezone(activeTz);
const themeControlEl = site.querySelector('[data-theme-control]');
if (themeControlEl) {
  themeControlEl.addEventListener('pointerleave', () => {
    themeControlEl.classList.remove('is-dismissed');
  });
  themeControlEl.addEventListener('focusout', event => {
    if (!themeControlEl.contains(event.relatedTarget) && themeControlEl.classList.contains('is-open')) {
      setThemeMenuOpen(false);
    }
  });
}
const infoControlEl = site.querySelector('[data-clock-info-control]');
if (infoControlEl) {
  infoControlEl.addEventListener('pointerleave', () => {
    infoControlEl.classList.remove('is-dismissed');
  });
  infoControlEl.addEventListener('focusout', event => {
    if (!infoControlEl.contains(event.relatedTarget) && infoControlEl.classList.contains('is-open')) {
      setClockInfoOpen(false);
    }
  });
}
function initDino() {
  const walker = document.querySelector('.dino-walker');
  const sprite = document.querySelector('.dino-sprite');
  const bubble = document.querySelector('.dino-bubble');
  if (!walker || !sprite) return { celebrate() {} };

  let quipIndex = 0;
  let bubbleTimer = null;

  function showBubble() {
    if (!bubble) return;
    bubble.textContent = DINO_QUIPS[quipIndex % DINO_QUIPS.length];
    quipIndex += 1;
    bubble.classList.add('is-visible');
    if (bubbleTimer !== null) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.remove('is-visible');
      bubbleTimer = null;
    }, 1800);
  }

  let triggerHop = () => {};
  let pauseAndBoop = () => {};

  sprite.addEventListener('click', () => {
    showBubble();
    if (!reducedMotionQuery.matches) {
      pauseAndBoop();
    }
  });

  if (reducedMotionQuery.matches) {
    return { celebrate() {} };
  }

  const DINO_W = 38;
  const MARGIN = 18;
  const GRAVITY = 880;

  const rand = (min, max) => min + Math.random() * (max - min);
  const bounds = () => {
    const maxX = Math.max(MARGIN, window.innerWidth - DINO_W - MARGIN);
    return { minX: MARGIN, maxX };
  };

  const { minX, maxX } = bounds();
  let x = Math.min(maxX, Math.max(minX, window.innerWidth * 0.18));
  let y = 0; // height above ground (>= 0)
  let vy = 0;
  let dir = 1; // 1 = right, -1 = left
  let mode = 'walk'; // 'walk' | 'idle'
  let speed = rand(38, 56);
  let targetX = Math.min(maxX, x + rand(140, 360));
  let timer = rand(2.4, 5.2);
  let nextHopCooldown = rand(2.2, 5.5);
  let pendingFollowupHops = 0;
  let lookTimer = 0;
  let rafId = null;
  let lastTs = 0;

  triggerHop = (strength = rand(205, 255)) => {
    if (y > 0.5) return;
    vy = strength;
    y = 0.6;
  };

  pauseAndBoop = () => {
    mode = 'idle';
    speed = 0;
    timer = Math.max(timer, 1.1);
    lookTimer = 0;
    triggerHop(235);
    pendingFollowupHops = 1;
  };

  function pickWalk(forceDir = null) {
    const b = bounds();
    mode = 'walk';
    if (forceDir !== null) {
      dir = forceDir;
    } else if (x <= b.minX + 36) {
      dir = 1;
    } else if (x >= b.maxX - 36) {
      dir = -1;
    } else {
      dir = Math.random() < 0.65 ? dir : -dir;
    }

    // Occasional brisk trot vs calm stroll
    const brisk = Math.random() < 0.25;
    speed = brisk ? rand(66, 86) : rand(34, 54);
    walker.style.setProperty('--dino-step', brisk ? '0.28s' : '0.44s');

    const dist = rand(90, Math.min(460, Math.max(140, (b.maxX - b.minX) * 0.55)));
    targetX = Math.max(b.minX, Math.min(b.maxX, x + dir * dist));
    timer = rand(2.2, 6.2);
  }

  function pickIdle() {
    mode = 'idle';
    speed = 0;
    timer = rand(1.1, 3.2);
    lookTimer = Math.random() < 0.5 ? rand(0.5, 1.4) : 0;

    // Sometimes does a playful little hop (or double-hop!) when pausing
    if (Math.random() < 0.45 && y === 0) {
      triggerHop(rand(190, 235));
      pendingFollowupHops = Math.random() < 0.35 ? 1 : 0;
    }
  }

  function render() {
    const airborne = y > 0.5;
    walker.classList.toggle('is-jumping', airborne);
    walker.classList.toggle('is-walking', !airborne && mode === 'walk' && speed > 0);
    walker.style.transform = `translate3d(${x.toFixed(1)}px, ${(-y).toFixed(1)}px, 0)`;
    sprite.style.transform = `scaleX(${dir})`;
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const b = bounds();
    if (x < b.minX) x = b.minX;
    if (x > b.maxX) x = b.maxX;

    // Vertical hop physics
    if (y > 0 || vy > 0) {
      y += vy * dt;
      vy -= GRAVITY * dt;
      if (y <= 0) {
        y = 0;
        vy = 0;
        if (pendingFollowupHops > 0) {
          pendingFollowupHops -= 1;
          triggerHop(rand(175, 215));
        }
      }
    }

    timer -= dt;
    nextHopCooldown -= dt;

    if (mode === 'walk') {
      // Carry slightly forward during mid-walk hops too
      const moveSpeed = y > 0 ? speed * 1.15 : speed;
      x += dir * moveSpeed * dt;

      if (x <= b.minX) {
        x = b.minX;
        if (Math.random() < 0.55) pickIdle();
        else pickWalk(1);
      } else if (x >= b.maxX) {
        x = b.maxX;
        if (Math.random() < 0.55) pickIdle();
        else pickWalk(-1);
      } else {
        const reachedTarget = (dir === 1 && x >= targetX) || (dir === -1 && x <= targetX);
        if (reachedTarget || timer <= 0) {
          if (Math.random() < 0.65) pickIdle();
          else pickWalk();
        } else if (nextHopCooldown <= 0 && y === 0) {
          // Spontaneous playful hop while strolling
          triggerHop(rand(195, 245));
          nextHopCooldown = rand(3.5, 8.0);
        }
      }
    } else {
      // Idle pause: occasionally glance the other way
      if (lookTimer > 0) {
        lookTimer -= dt;
        if (lookTimer <= 0 && y === 0) {
          dir = -dir;
        }
      }
      if (timer <= 0 && y === 0) {
        pickWalk();
      }
    }

    render();
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId !== null || document.hidden || reducedMotionQuery.matches) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  render();
  start();

  return {
    celebrate() {
      if (!reducedMotionQuery.matches) {
        triggerHop(220);
      }
    },
  };
}

updateClock({ animate: false });
scheduleClockTick();
renderFromLocation();
dinoController = initDino();
