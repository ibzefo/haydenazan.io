const escape = (value = '') => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const sections = ['overview', 'projects', 'experience', 'skills', 'about', 'writing'];
const title = value => value[0].toUpperCase() + value.slice(1);
const sectionLink = (section, label, className = 'sb-inline-link') => `<a class="${className}" href="?design=sidebar&amp;section=${section}" data-section-choice="${section}">${label}<span aria-hidden="true">→</span></a>`;
const stack = project => (project.stack || project.tools || []).map(escape).join(' · ');
const result = project => project.result || project.outcomes.map(([heading]) => heading).join(' · ');

function overview(data) {
  return `<div class="sb-introduction"><p class="sb-role-label">Product management &amp; engineering</p><h1>${escape(data.person.name)}</h1><p class="sb-intro">${escape(data.person.plainIntro || 'I’m a Management Engineering student at the University of Waterloo, with product experience at Microsoft and BitGo.')}</p><div class="sb-intro-links"><a class="sb-primary-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">View résumé <span aria-hidden="true">↗</span></a><a class="sb-contact-link" href="mailto:${escape(data.person.email)}">Get in touch <span aria-hidden="true">↗</span></a></div></div>
    <section class="sb-overview-section" aria-labelledby="sb-selected-title"><div class="sb-section-header"><h2 id="sb-selected-title">Selected projects</h2>${sectionLink('projects', 'All projects')}</div><div class="sb-project-list">${data.projects.map(project => `<button class="sb-project-summary" type="button" data-project="${escape(project.id)}"><span class="sb-project-summary-main"><span class="sb-project-summary-title">${escape(project.title)}</span><span class="sb-project-summary-description">${escape(project.description)}</span><span class="sb-project-summary-stack">${stack(project)}</span></span><span class="sb-project-summary-aside"><span>${escape(project.award)}</span><span aria-hidden="true">↗</span></span></button>`).join('')}</div></section>
    <section class="sb-overview-section sb-overview-experience" aria-labelledby="sb-recent-title"><div class="sb-section-header"><h2 id="sb-recent-title">Experience</h2>${sectionLink('experience', 'Full experience')}</div><div class="sb-recent-list">${data.experience.slice(0,2).map(job => `<div class="sb-recent-row"><div><h3>${escape(job.company)}</h3><p>${escape(job.role)}</p></div><span>${escape(job.period)}</span></div>`).join('')}</div></section>`;
}

function projects(data) {
  return `<div class="sb-page-heading"><h1>Projects</h1><p>Products built at hackathons, with customer feedback and working integrations.</p></div><div class="sb-project-details">${data.projects.map(project => `<article class="sb-project-detail"><div class="sb-project-title-line"><h2>${escape(project.title)}</h2><span>${escape(project.award)}</span></div><p class="sb-description">${escape(project.technicalSummary || project.summary)}</p><dl class="sb-project-facts"><div><dt>Built with</dt><dd>${stack(project)}</dd></div><div><dt>Result</dt><dd>${escape(result(project))}</dd></div></dl><button class="sb-detail-button" type="button" data-project="${escape(project.id)}">Project details <span aria-hidden="true">↗</span></button></article>`).join('')}</div>`;
}

function experience(data) {
  return `<div class="sb-page-heading"><h1>Experience</h1><p>Product management, customer research, and data-informed delivery.</p></div><div class="sb-career-list">${data.experience.map(job => `<article class="sb-job"><div class="sb-job-top"><div><h2>${escape(job.company)}</h2><p class="sb-job-role">${escape(job.role)}</p></div><div class="sb-job-meta"><span>${escape(job.period)}</span><span>${escape(job.location)}</span></div></div><p class="sb-description">${escape(job.shortDescription || job.description)}</p>${job.tools?.length ? `<p class="sb-job-tools">${job.tools.map(escape).join(' · ')}</p>` : ''}</article>`).join('')}</div><a class="sb-inline-link sb-resume-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">View full résumé <span aria-hidden="true">↗</span></a>`;
}

function skills(data) {
  return `<div class="sb-page-heading"><h1>Skills</h1><p>The methods, languages, and tools I use across product work.</p></div><div class="sb-skills-grid">${data.skills.map(group => `<section class="sb-skill-group"><h2>${escape(group.title)}</h2><ul>${group.items.map(item => `<li>${escape(item)}</li>`).join('')}</ul></section>`).join('')}</div><p class="sb-skills-context">For examples of these skills in practice, see ${sectionLink('projects', 'projects', 'sb-paragraph-link')} and ${sectionLink('experience', 'experience', 'sb-paragraph-link')}.</p>`;
}

function about(data) {
  return `<div class="sb-page-heading"><h1>About</h1><p>I’m Hayden, a Management Engineering student interested in product roles that combine customer understanding and technical work.</p></div><section class="sb-about-section"><h2>Education</h2><h3>University of Waterloo</h3><p>Bachelor of Applied Science, Management Engineering</p><p class="sb-muted">September 2023 – April 2028 · Expected graduation</p></section><section class="sb-about-section"><h2>Outside the classroom</h2><ul class="sb-community-list">${data.communities.map(community => `<li>${escape(community)}</li>`).join('')}</ul></section><section class="sb-about-section"><h2>Connect</h2><div class="sb-about-links"><a href="mailto:${escape(data.person.email)}">${escape(data.person.email)}</a><a href="${escape(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a></div></section>`;
}

function writing() {
  return `<div class="sb-page-heading"><h1>Writing</h1><p>Notes on product work, engineering, and what I’m learning.</p></div><div class="sb-writing-empty"><h2>No posts yet.</h2><p>I’ll share writing here when it’s ready.</p></div>`;
}

export function render(data, section = 'overview') {
  if (!sections.includes(section)) section = 'overview';
  const views = { overview, projects, experience, skills, about, writing };
  return `<div class="sb-shell"><header class="sb-sidebar" id="top"><a class="sb-brand" href="?design=sidebar&amp;section=overview" data-section-choice="overview">${escape(data.person.name)}<span>Product &amp; engineering</span></a><nav class="sb-navigation" aria-label="Main navigation">${sections.map(key => `<a href="?design=sidebar&amp;section=${key}" data-section-choice="${key}"${key === section ? ' aria-current="page"' : ''}>${title(key)}</a>`).join('')}</nav><div class="sb-sidebar-contact"><a href="${escape(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="mailto:${escape(data.person.email)}">Email <span aria-hidden="true">↗</span></a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé <span aria-hidden="true">↗</span></a></div></header><div class="sb-content-column"><main class="sb-main sb-view-${section}">${views[section](data)}</main><footer class="sb-footer"><span>${escape(data.person.name)}</span><a href="mailto:${escape(data.person.email)}">${escape(data.person.email)}</a></footer></div></div>`;
}
