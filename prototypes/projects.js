const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const sections = ['overview', 'projects', 'experience', 'skills', 'about', 'writing'];
const label = value => value.charAt(0).toUpperCase() + value.slice(1);
const route = (section, text, className = '') => `<a class="${className}" href="?design=projects&section=${section}" data-section-choice="${section}">${text}</a>`;
const stack = project => project.stack || (project.id === 'tradeproof' ? ['OpenAI Codex'] : ['Genesys', 'Voiceflow', 'Groq']);
const projectResult = project => project.result || (project.id === 'tradeproof' ? '3 paying customers in 48 hours.' : '1st place at Hack the North.');

function projectSummary(project) {
  return `<article class="pf-project-summary">
    <p class="pf-award">${esc(project.award)}</p>
    <h3><button data-project="${esc(project.id)}">${esc(project.title)}<span aria-hidden="true">↗</span></button></h3>
    <p>${esc(project.technicalSummary || project.description)}</p>
    <p class="pf-stack">${stack(project).map(esc).join(' · ')}</p>
    <p class="pf-result">${esc(projectResult(project))}</p>
    <button class="pf-text-button" data-project="${esc(project.id)}">Project details <span aria-hidden="true">→</span></button>
  </article>`;
}

function overview(data) {
  return `<section class="pf-intro">
    <p class="pf-position">Product management & engineering</p>
    <h1>${esc(data.person.name)}</h1>
    <p class="pf-intro-text">${esc(data.person.plainIntro || 'Management Engineering student at the University of Waterloo, with product experience at Microsoft and BitGo. I research customer needs, build prototypes, and use data to guide product decisions.')}</p>
    <a class="pf-primary-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">View résumé <span aria-hidden="true">↗</span></a>
  </section>
  <section class="pf-overview-work" aria-labelledby="pf-selected-title">
    <div class="pf-section-heading"><h2 id="pf-selected-title">Selected projects</h2>${route('projects', 'All projects <span aria-hidden="true">→</span>', 'pf-link')}</div>
    <div class="pf-project-columns">${data.projects.map(projectSummary).join('')}</div>
  </section>
  <section class="pf-overview-experience" aria-labelledby="pf-recent-title">
    <div class="pf-section-heading"><h2 id="pf-recent-title">Recent experience</h2>${route('experience', 'Full experience <span aria-hidden="true">→</span>', 'pf-link')}</div>
    <div class="pf-brief-roles">${data.experience.slice(0, 2).map(role => `<article><div><h3>${esc(role.company)}</h3><p>${esc(role.role)}</p></div><p>${esc(role.shortDescription || role.description)}</p></article>`).join('')}</div>
  </section>`;
}

function projects(data) {
  return `<div class="pf-page-heading"><h1>Projects</h1><p>Two team projects that combine customer research and technical development.</p></div>
    <div class="pf-project-details">${data.projects.map(project => `<article class="pf-project-detail">
      <div class="pf-project-detail-heading"><div><p class="pf-award">${esc(project.award)}</p><h2>${esc(project.title)}</h2></div><button class="pf-text-button" data-project="${esc(project.id)}">Project details <span aria-hidden="true">↗</span></button></div>
      <p class="pf-project-description">${esc(project.summary)}</p>
      <div class="pf-project-evidence"><div><h3>Technical work</h3><p>${esc(project.technicalSummary || (project.id === 'tradeproof' ? 'Built a platform to train, evaluate, and connect skilled workers with jobs using OpenAI Codex.' : 'Integrated Genesys, Voiceflow, and Groq APIs into an AI training game for customer service teams.'))}</p><p class="pf-stack">${stack(project).map(esc).join(' · ')}</p></div><div><h3>Results</h3><ul>${project.outcomes.map(([title, description]) => `<li><strong>${esc(title)}</strong><span>${esc(description)}</span></li>`).join('')}</ul></div></div>
    </article>`).join('')}</div>`;
}

function experience(data) {
  return `<div class="pf-page-heading pf-heading-with-link"><div><h1>Experience</h1><p>Product management, product marketing, and business systems.</p></div><a class="pf-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">View résumé <span aria-hidden="true">↗</span></a></div>
    <div class="pf-career">${data.experience.map(role => `<article class="pf-role"><div class="pf-role-company"><h2>${esc(role.company)}</h2><p>${esc(role.period)}</p><p>${esc(role.location)}</p></div><div class="pf-role-details"><h3>${esc(role.role)}</h3><p>${esc(role.description)}</p>${role.tools?.length ? `<p class="pf-role-tools">Tools: ${role.tools.map(esc).join(', ')}</p>` : ''}</div></article>`).join('')}</div>`;
}

function skills() {
  const groups = [
    { title: 'Programming', description: 'Languages from my engineering coursework and projects.', items: ['Python', 'SQL', 'R', 'Java', 'C', 'VBA', 'HTML'] },
    { title: 'Data analysis', description: 'Tools for analyzing data and reporting product performance.', items: ['Tableau', 'Power BI', 'Looker', 'KNIME'] },
    { title: 'Prototyping & development', description: 'Tools for designing, building, and working with code.', items: ['Figma', 'OpenAI Codex', 'GitHub', 'VS Code'] },
    { title: 'Product work', description: 'Methods I have used across projects and professional roles.', items: ['Customer interviews', 'Product requirements', 'Prototyping', 'Product metrics', 'A/B testing'] },
    { title: 'Team & business tools', description: 'Tools for planning work, documenting decisions, and automating processes.', items: ['Jira', 'Confluence', 'HubSpot', 'Zapier'] },
    { title: 'API integrations', description: 'APIs used in the traint project.', items: ['Genesys', 'Voiceflow', 'Groq'] },
  ];
  return `<div class="pf-page-heading"><h1>Skills</h1><p>Technical skills and product methods from my work, projects, and engineering education.</p></div><div class="pf-skill-grid">${groups.map(group => `<section class="pf-skill-group"><h2>${group.title}</h2><p>${group.description}</p><ul>${group.items.map(item => `<li>${item}</li>`).join('')}</ul></section>`).join('')}</div>`;
}

function about(data) {
  return `<div class="pf-page-heading"><h1>About</h1><p>I’m Hayden, a Management Engineering student at the University of Waterloo.</p></div>
    <div class="pf-about-layout"><section class="pf-about-block"><h2>Education</h2><p class="pf-education-name">University of Waterloo</p><p>Bachelor of Applied Science, Management Engineering</p><p>September 2023 – April 2028</p></section>
    <section class="pf-about-block"><h2>Beyond work</h2><p>I’m involved in communities across data science, entrepreneurship, consulting, and product.</p><ul class="pf-community-list">${data.communities.map(community => `<li>${esc(community)}</li>`).join('')}</ul></section>
    <section class="pf-about-block pf-about-contact"><h2>Get in touch</h2><p>For product opportunities or questions about my work.</p><a class="pf-link" href="mailto:${esc(data.person.email)}">${esc(data.person.email)} <span aria-hidden="true">↗</span></a></section></div>`;
}

function writing() {
  return `<div class="pf-page-heading"><h1>Writing</h1><p>A place for notes on product work and things I’m learning.</p></div><section class="pf-empty-writing"><h2>No posts yet.</h2><p>I’ll add writing here when there’s something ready to share.</p></section>`;
}

export function render(data, section = 'overview') {
  const active = sections.includes(section) ? section : 'overview';
  const views = { overview, projects, experience, skills, about, writing };
  return `<div class="pf-shell">
    <header class="pf-header"><div class="pf-masthead">${route('overview', esc(data.person.name), 'pf-name')}<div class="pf-header-links"><a href="${esc(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="mailto:${esc(data.person.email)}">Email <span aria-hidden="true">↗</span></a></div></div>
      <nav class="pf-nav" aria-label="Portfolio sections">${sections.map(key => `<a href="?design=projects&section=${key}" data-section-choice="${key}"${key === active ? ' aria-current="page"' : ''}>${label(key)}</a>`).join('')}</nav>
    </header>
    <main class="pf-content" tabindex="-1">${views[active](data)}</main>
    <footer class="pf-footer"><span>${esc(data.person.name)} · Product management & engineering</span><div><a href="${esc(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé</a><a href="mailto:${esc(data.person.email)}">Email</a></div></footer>
  </div>`;
}
