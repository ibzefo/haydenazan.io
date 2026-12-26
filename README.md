# Hayden Azan — personal website prototypes

Three original, responsive directions for a personal product portfolio:

- **Editorial**: warm ivory and sage, large serif typography, and a balanced introduction to work and personality.
- **Field notes**: blush and sand, a journal masthead, photography, and a personal editorial rhythm.
- **Studio**: powder blue and ink, oversized sans serif typography, side navigation, and a direct focus on projects.

## Preview

Requires Node.js 18 or newer. No application dependencies or build step.

```sh
npm run dev
```

Open **http://localhost:4173**. Use the top toolbar to switch designs, or open a direction directly:

- http://localhost:4173/?design=editorial
- http://localhost:4173/?design=journal
- http://localhost:4173/?design=studio

Compare describes the three directions. Projects open keyboard-accessible dialogs. The résumé, LinkedIn, and email links work. The writing section is reserved for future posts.

## Content and structure

`data.js` contains the shared biography, experience, projects, skills, and communities. Facts come from the résumé supplied by Hayden. The LinkedIn URL is linked directly; its profile contents were not imported. `assets/hayden-azan-resume.pdf` is a local copy of the supplied résumé.

Each design has a module and stylesheet under `prototypes/`. `app.js` handles switching, deep links, history, project dialogs, and section reveals. `styles.css` contains preview controls and common accessibility styles.

Product visuals are labeled concept illustrations, not screenshots of the actual products. Landscape images are mood photography, not photographs of Hayden’s travels. Personal interests, authentic photographs, additional social profiles, project repositories, and future writing can be added when available.

## Validation

```sh
npm run check
```

This checks JavaScript syntax. Browser checks cover desktop and mobile layouts, project dialogs, keyboard navigation, résumé links, and the comparison switcher. Motion respects the operating system’s reduced-motion preference.

## Hosting

These static files can be hosted on GitHub Pages without a build step. `server.js` is only for development. Nothing has been published. The toolbar is intentional during design review; remove it and select the chosen design in `app.js` when preparing a final site.

## Photography

Local mood photography downloaded from Unsplash:

- Alpine lake: https://images.unsplash.com/photo-1470770841072-f978cf4d019e
- Forest: https://images.unsplash.com/photo-1441974231531-c6227db76b6e

Fonts use system Arial/Helvetica and Georgia. No remote fonts or analytics.
