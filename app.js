import { data } from './data.js';
import { render as editorial } from './prototypes/editorial.js';
import { render as journal } from './prototypes/journal.js';
import { render as studio } from './prototypes/studio.js';
import { render as sidebar } from './prototypes/sidebar.js';
import { render as compact } from './prototypes/compact.js';
import { render as projects } from './prototypes/projects.js';

const designs = {
  sidebar: { render: sidebar, name: 'Sidebar', color: '#f4f7f9' },
  compact: { render: compact, name: 'Compact', color: '#fafaf8' },
  projects: { render: projects, name: 'Wide', color: '#f6f8fa' },
  editorial: { render: editorial, name: 'Editorial', color: '#f6f5ef' },
  journal: { render: journal, name: 'Field notes', color: '#f6efe8' },
  studio: { render: studio, name: 'Studio', color: '#edf2f6' },
};
const site = document.querySelector('#site');
const dialog = document.querySelector('#detail-dialog');
const dialogContent = document.querySelector('#dialog-content');
let observer;
let currentDesign;
let currentSection = 'overview';
const sectionNames = { overview: 'Overview', projects: 'Projects', experience: 'Experience', skills: 'Skills', about: 'About', writing: 'Writing' };

function renderDesign(name, { updateHistory = false, scroll = false, section = currentSection, focus = false } = {}) {
  if (!designs[name]) name = 'sidebar';
  if (!sectionNames[section]) section = 'overview';
  observer?.disconnect();
  currentDesign = name;
  currentSection = section;
  document.body.classList.remove('motion-ready');
  document.body.dataset.design = name;
  site.innerHTML = designs[name].render(data, section);
  const main = site.querySelector('main');
  if (main) {
    main.id = 'main-content';
    main.tabIndex = -1;
  }
  document.title = `Hayden Azan — ${sectionNames[section]} · ${designs[name].name}`;
  document.querySelector('meta[name="theme-color"]').content = designs[name].color;
  document.querySelectorAll('[data-design-choice]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.designChoice === name));
  });
  if (updateHistory) {
    const url = new URL(location.href);
    url.searchParams.set('design', name);
    url.searchParams.set('section', section);
    url.hash = '';
    history.pushState({ design: name, section }, '', url);
  }
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus) main?.focus({ preventScroll: true });
  document.querySelector('#design-announcement').textContent = `${sectionNames[section]}, ${designs[name].name} design.`;
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('motion-ready');
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    site.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  }
}

function openDialog(html, comparison = false) {
  dialog.classList.toggle('compare-dialog', comparison);
  dialogContent.innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}

function openProject(id) {
  const project = data.projects.find(item => item.id === id);
  if (!project) return;
  openDialog(`
    <p class="eyebrow">${project.award}</p>
    <h2 id="dialog-title">${project.title}</h2>
    <p class="dialog-lede">${project.description}</p>
    <h3>What I built</h3>
    <p>${project.technicalSummary}</p>
    <h3>Results</h3>
    <div class="case-outcomes">${project.outcomes.map(([title, description]) => `<div><strong>${title}</strong><p>${description}</p></div>`).join('')}</div>
    <h3>Tools</h3>
    <p class="case-tools">${project.stack.join(' · ')}</p>
    <a class="text-link" href="mailto:${data.person.email}">Contact me about this project <span aria-hidden="true">↗</span></a>
  `);
}

function openCompare() {
  openDialog(`
    <h2 id="dialog-title">Compare layouts</h2>
    <p class="dialog-lede">Three simpler versions. Each has separate tabs for projects, experience, skills, about, and writing.</p>
    <div class="compare-grid">
      <button class="compare-option" data-select-design="sidebar"><span class="compare-cover new-sidebar"><span>01</span><strong>Sidebar</strong></span><span class="compare-description">A fixed side menu and a focused main column. Closest to the original Studio.</span><span class="dialog-open-direction">View layout <span>↗</span></span></button>
      <button class="compare-option" data-select-design="compact"><span class="compare-cover new-compact"><span>02</span><strong>Compact</strong></span><span class="compare-description">A narrow page with navigation at the top. Short, straightforward, and easy to scan.</span><span class="dialog-open-direction">View layout <span>↗</span></span></button>
      <button class="compare-option" data-select-design="projects"><span class="compare-cover new-projects"><span>03</span><strong>Wide</strong></span><span class="compare-description">A wider layout with projects side by side. Technical work appears early.</span><span class="dialog-open-direction">View layout <span>↗</span></span></button>
    </div>
    <p class="compare-note">Switching layouts keeps the section you’re viewing.</p>
  `, true);
}

document.addEventListener('click', event => {
  const choice = event.target.closest('[data-design-choice], [data-select-design]');
  if (choice) {
    event.preventDefault();
    const name = choice.dataset.designChoice || choice.dataset.selectDesign;
    if (dialog.open) dialog.close();
    renderDesign(name, { updateHistory: true, scroll: true });
    document.querySelector(`[data-design-choice="${name}"]`)?.focus({ preventScroll: true });
    return;
  }
  const sectionLink = event.target.closest('[data-section-choice]');
  if (sectionLink && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    renderDesign(currentDesign, { section: sectionLink.dataset.sectionChoice, updateHistory: true, scroll: true, focus: true });
    return;
  }
  const project = event.target.closest('[data-project]');
  if (project) { event.preventDefault(); openProject(project.dataset.project); }
  if (event.target.closest('[data-compare]')) openCompare();
  if (event.target.closest('.dialog-close')) dialog.close();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
function renderFromLocation() {
  const params = new URLSearchParams(location.search);
  renderDesign(params.get('design'), { section: params.get('section') || 'overview' });
}
window.addEventListener('popstate', renderFromLocation);
renderFromLocation();
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
