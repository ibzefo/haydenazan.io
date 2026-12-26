const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function projectArtwork(id) {
  if (id === 'tradeproof') return `<div class="jn-art jn-art-trade" aria-hidden="true"><div class="jn-trade-window"><div class="jn-window-top"><strong>tradeproof<span>®</span></strong><span>Built for the hands-on.</span></div><div class="jn-trade-copy">Your skills.<br><em>Your next chapter.</em></div><div class="jn-trade-bottom"><span class="jn-trade-check">✓</span><div><b>Skills that speak for themselves.</b><small>Train. Show what you know. Find your fit.</small></div><span>↗</span></div></div><span class="jn-art-caption">CONCEPT ILLUSTRATION</span></div>`;
  return `<div class="jn-art jn-art-traint" aria-hidden="true"><div class="jn-traint-window"><div class="jn-window-top"><strong>traint<span>✳</span></strong><span>A little better, every day.</span></div><div class="jn-traint-orbit"><span>hello!</span><span>let’s try that again.</span><span>you’ve got this.</span></div><div class="jn-traint-copy">Practice makes<br><em>more human.</em></div><div class="jn-traint-line"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><span class="jn-art-caption">CONCEPT ILLUSTRATION</span></div>`;
}

export function render(data) {
  const { person, projects, experience, skills, communities } = data;
  return `
  <header class="jn-header jn-wrap">
    <a class="jn-wordmark" href="#" aria-label="${escape(person.name)} home">${escape(person.name)}<span>✳</span></a>
    <nav class="jn-nav" aria-label="Main navigation"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#about">About</a><a href="#notes">Notes</a></nav>
    <a class="jn-hello" href="#contact">Say hello <span>↗</span></a>
  </header>
  <main>
    <section class="jn-hero jn-wrap" aria-labelledby="jn-title">
      <p class="jn-kicker jn-intro-animate">PRODUCT, PEOPLE & A LITTLE CURIOSITY</p>
      <h1 id="jn-title" class="jn-intro-animate">${escape(person.name)}<span>.</span></h1>
      <p class="jn-hero-hand jn-intro-animate">Building things. Connecting dots. Still learning.</p>
      <p class="jn-hero-bio jn-intro-animate">I’m a product person studying Management Engineering at Waterloo.<br class="jn-desktop-break"> I like understanding people, asking better questions, and making useful things.</p>
      <a href="#work" class="jn-down jn-intro-animate">A few things I’ve been working on <span>↓</span></a>
    </section>
    <figure class="jn-landscape jn-wrap">
      <div class="jn-landscape-image"><img src="assets/alpine-lake.jpg" alt="A quiet alpine lake reflecting mountains and a small wooden cabin" fetchpriority="high" width="1500" height="1000"><span class="jn-image-note">Room to think.</span></div>
      <figcaption><span>A SMALL CORNER OF THE INTERNET</span><span>Work, ideas, and the space in between.</span></figcaption>
    </figure>
    <section id="work" class="jn-work jn-wrap jn-section" aria-labelledby="jn-work-heading">
      <div class="jn-section-top reveal"><div><p class="jn-kicker">01 / THINGS I’VE BUILT</p><h2 id="jn-work-heading">From “what if”<br>to <em>something real.</em></h2></div><p>Small teams, ambitious ideas,<br>and a lot learned along the way.</p></div>
      ${projects.map((project, index) => `<article class="jn-project ${index % 2 ? 'jn-project-reverse' : ''} reveal"><div class="jn-project-art">${projectArtwork(project.id)}</div><div class="jn-project-copy"><p class="jn-kicker">${escape(project.award)}</p><h3>${escape(project.title)}</h3><p>${escape(project.description)}</p><ul class="jn-tags" aria-label="Project skills">${project.tags.map(tag => `<li>${escape(tag)}</li>`).join('')}</ul><button class="jn-story-link" type="button" data-project="${escape(project.id)}">The story behind it <span>↗</span></button></div></article>`).join('')}
    </section>
    <section id="experience" class="jn-experience jn-section" aria-labelledby="jn-experience-heading"><div class="jn-wrap">
      <div class="jn-section-top reveal"><div><p class="jn-kicker">02 / ALONG THE WAY</p><h2 id="jn-experience-heading">A few chapters<br><em>so far.</em></h2></div><a class="jn-story-link" href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">The full résumé <span>↗</span></a></div>
      <div class="jn-timeline">${experience.map(job => `<article class="jn-job reveal"><p class="jn-job-date">${escape(job.period)}</p><div class="jn-job-title"><h3>${escape(job.company)}</h3><p>${escape(job.role)}</p></div><p class="jn-job-description">${escape(job.description)}</p></article>`).join('')}</div>
    </div></section>
    <section id="about" class="jn-about jn-wrap jn-section" aria-labelledby="jn-about-heading">
      <figure class="jn-about-image reveal"><img src="assets/forest.jpg" alt="Sunlight finding its way through a green forest" loading="lazy" width="1100" height="733"><figcaption>A little perspective goes a long way.</figcaption></figure>
      <div class="jn-about-copy reveal"><p class="jn-kicker">03 / BEYOND THE JOB TITLE</p><h2 id="jn-about-heading">More than<br><em>a résumé.</em></h2><p>Product brings together the things I keep coming back to: understanding people, making sense of messy problems, and building something that helps.</p><p>At Waterloo, that curiosity extends beyond the classroom. These are some of the communities I’ve been part of.</p><ul class="jn-communities">${communities.map(community => `<li><span>↗</span>${escape(community)}</li>`).join('')}</ul><p class="jn-education">Management Engineering · University of Waterloo<br><span>2023–2028</span></p></div>
    </section>
    <section id="skills" class="jn-skills jn-wrap" aria-labelledby="jn-skills-heading"><div class="jn-skills-title reveal"><p class="jn-kicker">A FEW TOOLS OF THE TRADE</p><h2 id="jn-skills-heading">What I bring<br><em>to the table.</em></h2></div><div class="jn-skill-groups">${skills.map(group => `<div class="jn-skill-group reveal"><h3>${escape(group.title)}</h3><p>${group.items.map(escape).join(' · ')}</p></div>`).join('')}</div></section>
    <section id="notes" class="jn-notes jn-wrap jn-section" aria-labelledby="jn-notes-heading"><div class="jn-notes-inner reveal"><span class="jn-notes-mark" aria-hidden="true">✳</span><p class="jn-kicker">AN OPEN NOTEBOOK</p><h2 id="jn-notes-heading">Notes in <em>the making.</em></h2><p>A future home for thoughts on products, work, and what I’m learning.<br>No posts yet. A little space for what comes next.</p></div></section>
  </main>
  <footer id="contact" class="jn-footer"><div class="jn-wrap"><div class="jn-footer-main"><div><p class="jn-kicker">GOOD CONVERSATIONS START SOMEWHERE</p><h2>Let’s compare<br><em>notes.</em></h2></div><div class="jn-contact"><a href="mailto:${escape(person.email)}">${escape(person.email)} <span>↗</span></a><p>Have a product opportunity or an interesting idea?<br>I’d love to hear about it.</p><div class="jn-socials"><a href="${escape(person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="assets/hayden-azan-resume.pdf" target="_blank" rel="noopener">Résumé ↗</a></div></div></div><div class="jn-footer-bottom"><span>© ${new Date().getFullYear()} ${escape(person.name)}</span><a href="#">Back to the beginning ↑</a></div></div></footer>`;
}
