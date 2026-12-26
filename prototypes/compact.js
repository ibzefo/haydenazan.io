const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const sections = [['overview', 'Overview'], ['projects', 'Projects'], ['experience', 'Experience'], ['skills', 'Skills'], ['about', 'About'], ['writing', 'Writing']];
const route = (section, text, className = '') => `<a class="${className}" href="?design=compact&amp;section=${section}" data-section-choice="${section}">${text}</a>`;
const projectDetails = {
  tradeproof: { technical: 'Built a platform with OpenAI Codex to train, evaluate, and connect skilled workers with jobs.', stack: ['OpenAI Codex'], result: '3 paying customers at $50 each in 48 hours. YC Track Winner at TreeHacks.' },
  traint: { technical: 'Integrated Genesys, Voiceflow, and Groq APIs into an AI training game for customer service teams.', stack: ['Genesys', 'Voiceflow', 'Groq'], result: '1st place at Hack the North, among 840 competitors.' },
};

function projectRow(project) {
  const details = projectDetails[project.id] || {};
  return `<article class="cp-project-row"><div><h3>${escape(project.title)}</h3><p>${escape(project.technicalSummary || details.technical || project.description)}</p><span class="cp-project-result">${escape(project.award)}</span></div><button type="button" class="cp-link" data-project="${escape(project.id)}" aria-label="Read about ${escape(project.title)}">Read more <span aria-hidden="true">↗</span></button></article>`;
}

function overview(data) {
  return `<section class="cp-intro" aria-labelledby="cp-title"><h1 id="cp-title">${escape(data.person.name)}</h1><p class="cp-lead">${escape(data.person.plainIntro || 'Management Engineering student at Waterloo, with product experience at Microsoft and BitGo. I work across customer research, data analysis, and product development.')}</p><div class="cp-intro-links">${route('experience', 'View experience', 'cp-link')}<a class="cp-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé <span aria-hidden="true">↗</span></a></div></section><section class="cp-overview-section" aria-labelledby="cp-projects-title"><div class="cp-section-heading"><h2 id="cp-projects-title">Selected projects</h2>${route('projects', 'All projects →', 'cp-small-link')}</div><div class="cp-project-list">${data.projects.map(projectRow).join('')}</div></section><section class="cp-overview-section" aria-labelledby="cp-recent-title"><div class="cp-section-heading"><h2 id="cp-recent-title">Recent experience</h2>${route('experience', 'Full experience →', 'cp-small-link')}</div><div class="cp-recent-list">${data.experience.slice(0, 2).map(job => `<div class="cp-recent-row"><span class="cp-recent-company">${escape(job.company)}</span><span>${escape(job.role)}</span><span class="cp-date">${escape(job.period)}</span></div>`).join('')}</div></section>`;
}

function projects(data) {
  return `<div class="cp-page-heading"><h1 id="cp-title">Projects</h1><p>Products I’ve built, the technology behind them, and what happened next.</p></div><div class="cp-project-detail-list">${data.projects.map(project => { const details = projectDetails[project.id] || {}; return `<article class="cp-project-detail"><div class="cp-detail-heading"><h2>${escape(project.title)}</h2><span class="cp-project-award">${escape(project.award)}</span></div><p class="cp-description">${escape(project.description)}</p><dl class="cp-project-facts"><div><dt>Technical work</dt><dd>${escape(project.technicalSummary || details.technical || project.summary)}</dd></div><div><dt>Stack</dt><dd>${(project.stack || details.stack || project.tools).map(escape).join(' · ')}</dd></div><div><dt>Result</dt><dd>${escape(project.result || details.result || project.award)}</dd></div></dl><button class="cp-link" type="button" data-project="${escape(project.id)}">Project details <span aria-hidden="true">↗</span></button></article>`; }).join('')}</div>`;
}

function experience(data) {
  return `<div class="cp-page-heading"><h1 id="cp-title">Experience</h1><p>Product management, customer research, and data-informed decisions.</p></div><div class="cp-experience-list">${data.experience.map(job => `<article class="cp-job"><div class="cp-detail-heading"><div><h2>${escape(job.role)}</h2><p class="cp-job-company">${escape(job.company)} <span>· ${escape(job.location)}</span></p></div><span class="cp-date">${escape(job.period)}</span></div><p class="cp-description">${escape(job.shortDescription || job.description)}</p>${job.tools?.length ? `<p class="cp-tools">${job.tools.map(escape).join(' · ')}</p>` : ''}</article>`).join('')}</div><a class="cp-link cp-resume-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Read the full résumé <span aria-hidden="true">↗</span></a>`;
}

function skills() {
  const groups = [
    ['Languages', ['Python', 'SQL', 'R', 'Java', 'HTML', 'C', 'VBA']],
    ['Data & analytics', ['Tableau', 'Power BI', 'Looker', 'Knime']],
    ['Product', ['Customer interviews', 'Product strategy', 'Prototyping', 'Go-to-market', 'A/B testing']],
    ['Tools', ['Figma', 'Codex', 'GitHub', 'VS Code', 'Jira', 'Confluence', 'HubSpot', 'Zapier']],
  ];
  return `<div class="cp-page-heading"><h1 id="cp-title">Skills</h1><p>A technical foundation, applied to product work.</p></div><div class="cp-skills-list">${groups.map(([title, items]) => `<section class="cp-skill-row"><h2>${title}</h2><p>${items.join(' · ')}</p></section>`).join('')}</div><section class="cp-evidence" aria-labelledby="cp-evidence-heading"><h2 id="cp-evidence-heading">In practice</h2><ul><li>Used SQL, R, and Tableau at Microsoft to define product performance metrics for 1,000+ stakeholders.</li><li>Integrated Genesys, Voiceflow, and Groq APIs for traint.</li><li>Used Figma to communicate referral flows and payout mechanics at BitGo.</li></ul></section>`;
}

function about(data) {
  return `<div class="cp-page-heading"><h1 id="cp-title">About</h1><p>I’m Hayden, a Management Engineering student interested in product roles that combine customer understanding and technical work.</p></div><section class="cp-about-section"><h2>Education</h2><p class="cp-education-title">University of Waterloo</p><p class="cp-description">Bachelor of Applied Science, Management Engineering</p><p class="cp-date">September 2023 – April 2028</p></section><section class="cp-about-section"><h2>Beyond coursework</h2><p class="cp-description">Communities I’ve been involved with at Waterloo.</p><ul class="cp-community-list">${data.communities.map(community => `<li>${escape(community)}</li>`).join('')}</ul></section><section class="cp-about-section"><h2>Get in touch</h2><p class="cp-description">For product opportunities or a conversation about my work, you can reach me by <a href="mailto:${escape(data.person.email)}">email</a> or on <a href="${escape(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p></section>`;
}

function writing() {
  return `<div class="cp-page-heading"><h1 id="cp-title">Writing</h1><p>Notes on product, technology, and what I’m learning.</p></div><div class="cp-writing-empty"><h2>No posts yet.</h2><p>I’ll share new writing here when it’s ready.</p></div>`;
}

export function render(data, section = 'overview') {
  const views = { overview, projects, experience, skills, about, writing };
  const active = Object.hasOwn(views, section) ? section : 'overview';
  return `<div class="cp-shell"><header class="cp-header"><a class="cp-brand" href="?design=compact&amp;section=overview" data-section-choice="overview">${escape(data.person.name)}<span>Product management</span></a><a class="cp-header-contact" href="mailto:${escape(data.person.email)}">Contact <span aria-hidden="true">↗</span></a></header><nav class="cp-nav" aria-label="Portfolio sections">${sections.map(([key, label]) => `<a href="?design=compact&amp;section=${key}" data-section-choice="${key}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav><main class="cp-main" aria-labelledby="cp-title">${views[active](data)}</main><footer class="cp-footer"><span>${escape(data.person.name)}</span><div><a href="mailto:${escape(data.person.email)}">Email</a><a href="${escape(data.person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé <span aria-hidden="true">↗</span></a></div></footer></div>`;
}
