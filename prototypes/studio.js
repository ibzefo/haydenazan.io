const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function projectArt(project, index) {
  if (index === 0) return `
    <span class="st-art-top"><span class="st-art-brand">tradeproof<span>↗</span></span><span class="st-art-label">A NEW WAY TO SHOW YOUR SKILLS</span></span>
    <span class="st-trade-scene">
      <span class="st-art-headline">Real skills.<br>Real opportunity.</span>
      <span class="st-passport">
        <span class="st-passport-top"><span class="st-passport-mark">tp.</span><span>SKILL PASSPORT<br><small>Built through practice.</small></span></span>
        <span class="st-passport-title">Show what<br>you can do.</span>
        <span class="st-passport-line"><span>Practical assessment</span><b>✓</b></span>
        <span class="st-passport-line"><span>Verified skills</span><b>✓</b></span>
        <span class="st-passport-line"><span>Your next opportunity</span><b>↗</b></span>
        <span class="st-passport-bottom">ONE STEP CLOSER.</span>
      </span>
    </span>
    <span class="st-art-bottom"><span>From potential to proof.</span><span>Concept illustration</span></span>`;
  return `
    <span class="st-art-top"><span class="st-art-brand">traint<span>✳</span></span><span class="st-art-label">LEARN BY DOING</span></span>
    <span class="st-training-scene">
      <span class="st-art-headline">A little practice.<br>A lot more confidence.</span>
      <span class="st-training-ui">
        <span class="st-training-label"><span class="st-pulse"></span> YOUR NEXT SCENARIO</span>
        <span class="st-training-title">Let’s talk<br>it through.</span>
        <span class="st-wave">${[15, 30, 19, 42, 60, 38, 72, 46, 24, 51, 34, 17].map(height => `<i style="--wave-height:${height}px"></i>`).join('')}</span>
        <span class="st-training-button">Begin a practice conversation <span>↗</span></span>
      </span>
    </span>
    <span class="st-art-bottom"><span>Better conversations start here.</span><span>Concept illustration</span></span>`;
}

export function render(data) {
  const { person, projects, experience, skills, communities } = data;
  return `
    <div class="st-shell">
      <header class="st-rail">
        <a class="st-monogram" href="#top" aria-label="Hayden Azan, back to top">ha<span>↗</span></a>
        <div class="st-rail-intro">A personal collection<br>of work & other things.</div>
        <nav class="st-nav" aria-label="Main navigation">
          <a href="#work"><span>01</span>Work</a>
          <a href="#experience"><span>02</span>Experience</a>
          <a href="#about"><span>03</span>About</a>
          <a href="#notes"><span>04</span>Notes</a>
        </nav>
        <div class="st-rail-bottom">
          <a href="${escape(person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span>↗</span></a>
          <a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé <span>↗</span></a>
          <a class="st-rail-contact" href="#contact">Say hello <span>↗</span></a>
          <span class="st-rail-small">Curiosity is a good place<br>to start.</span>
        </div>
      </header>

      <div class="st-main-wrap">
        <main>
          <section id="top" class="st-hero" aria-labelledby="st-name">
            <div class="st-hero-meta"><span>PRODUCT · PEOPLE · POSSIBILITY</span><span>HELLO, I’M</span></div>
            <h1 id="st-name" aria-label="${escape(person.name)}">Hayden<br>Azan<span class="st-period">.</span></h1>
            <div class="st-hero-bottom">
              <div><h2>Product thinking.<br>A human point of view.</h2><p>${escape(person.intro)}</p></div>
              <a class="st-round-link" href="#work" aria-label="Explore selected work"><span>↓</span><small>TAKE A LOOK</small></a>
            </div>
            <div class="st-hero-caption"><span>Management Engineering @ Waterloo</span><span>Always asking a better question.</span></div>
          </section>

          <section id="work" class="st-section st-work" aria-labelledby="st-work-title">
            <div class="st-section-heading reveal"><div><span class="st-overline">01 / SELECTED WORK</span><h2 id="st-work-title">Ideas, made real.</h2></div><span class="st-margin-note">Built with a team.<br>Made for people.</span></div>
            <div class="st-projects">
              ${projects.map((project, index) => `<article class="st-project reveal">
                <button class="st-project-art st-project-art-${index}" data-project="${escape(project.id)}" aria-label="Read about ${escape(project.title)}">${projectArt(project, index)}</button>
                <div class="st-project-info"><div><span class="st-project-kicker">${escape(project.award)}</span><h3><button data-project="${escape(project.id)}">${escape(project.title)} <span aria-hidden="true">↗</span></button></h3><p>${escape(project.description)}</p></div><div class="st-project-tags">${project.tags.map(tag => `<span>${escape(tag)}</span>`).join('')}</div></div>
              </article>`).join('')}
            </div>
          </section>

          <section id="experience" class="st-section st-experience" aria-labelledby="st-experience-title">
            <div class="st-section-heading reveal"><div><span class="st-overline">02 / EXPERIENCE</span><h2 id="st-experience-title">Learning by building.</h2></div><a class="st-inline-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">The full résumé <span>↗</span></a></div>
            <div class="st-timeline">${experience.map(job => `<article class="st-job reveal"><div class="st-job-company"><h3>${escape(job.company)}</h3><span>${escape(job.period)}</span></div><div class="st-job-detail"><h4>${escape(job.role)}</h4><p>${escape(job.description)}</p></div></article>`).join('')}</div>
          </section>

          <section id="about" class="st-section st-about" aria-labelledby="st-about-title">
            <div class="st-section-heading reveal"><div><span class="st-overline">03 / THE PERSON BEHIND THE WORK</span><h2 id="st-about-title">Still a student.<br>Always a learner.</h2></div></div>
            <div class="st-about-grid reveal"><div class="st-about-photo"><img src="assets/forest.jpg" loading="lazy" alt="Sunlight finding its way through a quiet green forest"><span>A little room to think.</span></div><div class="st-about-text"><p class="st-about-lead">I’m studying Management Engineering at the University of Waterloo, connecting how systems work with what people need.</p><p>My experience spans product management, product marketing, and strategy. The thread running through it: listening closely, finding the useful question, and working with others to bring an idea to life.</p><div class="st-community"><h3>Outside the job description</h3><ul>${communities.map(community => `<li>${escape(community)}</li>`).join('')}</ul></div></div></div>
            <div class="st-skills reveal" id="skills"><h3>A few tools of the trade</h3><div class="st-skill-columns">${skills.map(group => `<div><h4>${escape(group.title)}</h4><p>${group.items.map(escape).join(' · ')}</p></div>`).join('')}</div></div>
          </section>

          <section id="notes" class="st-notes reveal" aria-labelledby="st-notes-title"><span class="st-overline">04 / OPEN NOTEBOOK</span><div><h2 id="st-notes-title">Notes in the making<span>↗</span></h2><p>A future home for thoughts on products, lessons from building, and the questions in between. Nothing published just yet.</p></div></section>
        </main>

        <footer id="contact" class="st-footer">
          <div class="st-footer-top reveal"><span class="st-overline">HAVE SOMETHING IN MIND?</span><a class="st-hello" href="mailto:${escape(person.email)}">Let’s talk<span>↗</span></a><p>About a product, an opportunity, or a good question.</p></div>
          <div class="st-footer-links"><a href="mailto:${escape(person.email)}">${escape(person.email)}</a><a href="${escape(person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé ↗</a><a href="#top">Back to top ↑</a></div>
          <div class="st-colophon"><span>${escape(person.name)}</span><span>A work in progress, in the best way.</span></div>
        </footer>
      </div>
    </div>`;
}
