const escape = (value) => String(value ?? '').replace(/[&<>\"]/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[character]));

const projectArtwork = (id) => id === 'tradeproof' ? `
  <div class="ed-art ed-art-trade" aria-hidden="true">
    <div class="ed-product-window">
      <div class="ed-product-top"><b>tradeproof<span>®</span></b><span>Learn &nbsp; / &nbsp; Practice &nbsp; / &nbsp; Grow</span></div>
      <div class="ed-product-content"><div><span class="ed-product-label">YOUR NEXT CHAPTER</span><strong>Good work.<br>Proven skills.</strong><span class="ed-product-cta">Find your next opportunity ↗</span></div><div class="ed-progress-circle"><span>✓</span><small>Ready for<br>what’s next.</small></div></div>
      <div class="ed-product-bottom"><span>01 &nbsp; Build confidence</span><span>02 &nbsp; Show your skills</span></div>
    </div>
    <span class="ed-art-caption">CONCEPT ILLUSTRATION</span>
  </div>` : `
  <div class="ed-art ed-art-traint" aria-hidden="true">
    <div class="ed-training-copy"><span>traint<span class="ed-small-star">✳</span></span><strong>A little practice.<br>A better conversation.</strong><div class="ed-soundwave">${[20,35,53,30,65,83,45,60,35,70,48,25,18].map(height => `<i style="--wave:${height}px"></i>`).join('')}</div></div>
    <div class="ed-training-phone"><div class="ed-phone-speaker"></div><span>YOUR DAILY PRACTICE</span><div class="ed-phone-orb">✳</div><strong>Let’s talk it through.</strong><p>A customer needs your help.<br>What would you say?</p><div class="ed-phone-button">Start a conversation ↗</div></div>
    <span class="ed-art-caption">CONCEPT ILLUSTRATION</span>
  </div>`;

export function render(data) {
  const {person, projects, experience, skills, communities} = data;
  return `
  <header class="ed-header ed-wrap" id="top">
    <a class="ed-wordmark" href="#top" aria-label="${escape(person.name)} home">ha<span>↗</span></a>
    <nav class="ed-nav" aria-label="Main navigation"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#about">About</a><a class="ed-nav-contact" href="#contact">Say hello <span>↗</span></a></nav>
  </header>
  <main>
    <section class="ed-hero ed-wrap" aria-labelledby="ed-name">
      <div class="ed-hero-copy">
        <p class="ed-eyebrow ed-enter">PRODUCT THINKING. HUMAN CURIOSITY.</p>
        <h1 class="ed-enter" id="ed-name">Hayden <em>Azan.</em></h1>
        <p class="ed-hero-statement ed-enter">Building useful things.<br>Learning as I go.</p>
        <p class="ed-hero-description ed-enter">${escape(person.intro)}</p>
        <a class="ed-primary-link ed-enter" href="#work">Explore my work <span aria-hidden="true">↓</span></a>
      </div>
      <figure class="ed-hero-photo ed-enter">
        <div class="ed-photo-mat"><img src="assets/alpine-lake.jpg" alt="A quiet alpine lake reflecting mountains and a small wooden cabin" width="700" height="860" fetchpriority="high"><span class="ed-photo-mark" aria-hidden="true">✳</span></div>
        <figcaption><span>A little room for perspective.</span><span>01 / A MOMENT OF QUIET</span></figcaption>
      </figure>
      <div class="ed-hero-footnote"><span>Management Engineering · University of Waterloo</span><span>PRODUCT &nbsp; / &nbsp; STRATEGY &nbsp; / &nbsp; PEOPLE</span></div>
    </section>

    <section class="ed-work ed-wrap ed-section" id="work" aria-labelledby="ed-work-title">
      <div class="ed-section-top reveal"><div><p class="ed-eyebrow">01 / SELECTED WORK</p><h2 id="ed-work-title">From an idea<br>to something <em>real.</em></h2></div><p>A couple of things I’ve built with good people, a short deadline, and a question worth exploring.</p></div>
      <div class="ed-projects">${projects.map((project,index) => `
        <article class="ed-project reveal">
          <button type="button" class="ed-project-art-button" data-project="${escape(project.id)}" aria-label="Read about ${escape(project.title)}">${projectArtwork(project.id)}</button>
          <div class="ed-project-heading"><span class="ed-project-number">0${index+1}</span><h3><button type="button" data-project="${escape(project.id)}">${escape(project.title)} <span aria-hidden="true">↗</span></button></h3></div>
          <p class="ed-project-description">${escape(project.description)}</p>
          <p class="ed-project-award"><span aria-hidden="true">✳</span> ${escape(project.award)}</p>
        </article>`).join('')}</div>
    </section>

    <section class="ed-experience ed-wrap ed-section" id="experience" aria-labelledby="ed-experience-title">
      <div class="ed-experience-intro reveal"><p class="ed-eyebrow">02 / THE JOURNEY SO FAR</p><h2 id="ed-experience-title">Good work.<br><em>Better lessons.</em></h2><p>Learning how to bring people, problems, and possibilities together.</p><a class="ed-text-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">The full résumé <span aria-hidden="true">↗</span></a></div>
      <div class="ed-timeline">${experience.map(job => `<article class="ed-job reveal"><div class="ed-job-header"><h3>${escape(job.company)}</h3><span>${escape(job.period)}</span></div><p class="ed-job-role">${escape(job.role)}</p><p class="ed-job-description">${escape(job.description)}</p></article>`).join('')}</div>
    </section>

    <section class="ed-about" id="about" aria-labelledby="ed-about-title"><div class="ed-about-inner ed-wrap">
      <div class="ed-about-heading reveal"><p class="ed-eyebrow">03 / A LITTLE MORE HUMAN</p><h2 id="ed-about-title">More than<br><em>a résumé.</em></h2><span class="ed-about-asterisk" aria-hidden="true">✳</span></div>
      <div class="ed-about-copy reveal"><p class="ed-about-lead">The best part of building something is the people you build it with.</p><p>At Waterloo, that’s meant finding communities where ideas get questioned, shared, and put into practice. I’m studying Management Engineering, with an expected graduation in 2028.</p><div class="ed-community-list"><span class="ed-eyebrow">WHERE I GET INVOLVED</span>${communities.map(community => `<span>${escape(community)}</span>`).join('')}</div></div>
    </div></section>

    <section class="ed-skills ed-wrap ed-section" id="skills" aria-labelledby="ed-skills-title"><div class="ed-section-top reveal"><div><p class="ed-eyebrow">04 / WHAT I BRING</p><h2 id="ed-skills-title">A practical <em>toolkit.</em></h2></div><p>Research to understand the problem. Data to ask better questions. Prototypes to make ideas tangible.</p></div><div class="ed-skill-columns">${skills.map(group => `<div class="ed-skill-group reveal"><h3>${escape(group.title)}</h3><p>${group.items.map(escape).join(' <span>·</span> ')}</p></div>`).join('')}</div></section>

    <section class="ed-notes ed-wrap reveal" id="notes" aria-labelledby="ed-notes-title"><div><p class="ed-eyebrow">A SPACE FOR THOUGHTS</p><h2 id="ed-notes-title">Notes in the <em>making.</em></h2></div><p>A future home for things I’m learning about products, people, and everything in between.<span class="ed-coming-soon">No posts yet. Stay curious.</span></p></section>

    <footer class="ed-footer" id="contact"><div class="ed-wrap"><p class="ed-eyebrow">HAVE SOMETHING IN MIND?</p><a class="ed-footer-headline" href="mailto:${escape(person.email)}">Let’s make<br><em>something matter.</em><span aria-hidden="true">↗</span></a><div class="ed-footer-links"><a href="mailto:${escape(person.email)}">Email <span aria-hidden="true">↗</span></a><a href="${escape(person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé <span aria-hidden="true">↗</span></a></div><div class="ed-footer-bottom"><span>© ${new Date().getFullYear()} ${escape(person.name)}</span><span>A work in progress. Like all good things.</span><a href="#top">Back to top ↑</a></div></div></footer>
  </main>`;
}
