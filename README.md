# Hayden Azan — Personal Site (`ibzefo.github.io`)

A static, dependency-free personal portfolio inspired by the **Twemco QT-30 Putty** tabletop flip-clock. Built with plain HTML, CSS, and vanilla ES modules—no build step or runtime dependencies required.

## Structure

- `index.html` — Page shell, `#site` mount point, accessible `#detail-dialog`, and `#live-status` region.
- `styles.css` — Twemco QT-30 CSS custom property themes (`putty`, `black`, `blue`), centered fullscreen hardware surface, top-bar navigation, flip-tile typography, tactile key buttons, and responsive inner-page grids.
- `data.js` — All portfolio content (home metadata, footer city, bio, experience, projects, skills, communities, certifications, Substack link, and writing entries).
- `app.js` — Vanilla ES module rendering the header plate (`HOME`, `WORK`, `PROJECTS`, `ABOUT`, `BLOG` tabs + live local clock with hover/click Twemco theme switcher), centered Home view, inner pages synced with URL search params, and role/project detail modals.
- `server.js` — Minimal Node.js static file server for local development.
- `assets/hayden-azan-resume.pdf` — Local copy of Hayden’s résumé.

## Local Development

Requires Node.js 18+.

```sh
npm run dev
```

Open **http://localhost:4173**. Direct page links are supported via `?tab=home`, `?tab=work`, `?tab=projects`, `?tab=about`, and `?tab=blog` (and `?tab=blog&post=<slug>` for inline posts).

## Pages

- **HOME** — Centered focal plate with Hayden Azan’s credentials, availability indicator, and tactile buttons for `LinkedIn`, `GitHub`, `Résumé`, and `Email`.
- **WORK** — Clean list of experience entries (`BitGo`, `Microsoft`, `Jobby Inc.`) with location metadata; clicking any row opens a concise detail dialog with summary copy and tools.
- **PROJECTS** — Single-click project rows (`muser`, `TradeProof`, `traint`, `BloomBuddy`) opening detail dialogs with project-specific links (`LIVE ↗`, `GITHUB ↗`, `DEVPOST ↗`), paired with a 3-column skills grid.
- **ABOUT** — Responsive split layout featuring profile & Waterloo education, communities, certifications, and an optional `MORE` section (hidden automatically when empty).
- **BLOG** — Live Substack writing list linking directly to Hayden’s published essays with a canonical `SUBSTACK ↗` header link (`https://substack.com/@haydenazan`). Also supports optional inline posts via `body` in `data.js`.

## Twemco Clock Themes

Hover over or click the live flip clock in the top-right corner to switch between 3 Twemco QT-30 colorways (`QT-30 PUTTY`, `QT-30 BLACK`, and `QT-30 BLUE`). The selected theme is saved in `localStorage` (`twemco-theme`) and applied before first paint.

## Validation

```sh
npm run check
```

Runs `node --check` on `app.js`, `data.js`, and `server.js`.

## Updating Content in `data.js`

- **Availability**: Edit `data.person.availability` (`active`, `badge`, `role`, `terms`, `duration`), or set `active: false` to hide it.
- **Footer city**: Edit `data.person.footerCity` (the current year is appended automatically).
- **Writing**: Add entries to `data.writing` (newest first) with a `url` field for external Substack essays, or a `body` array of paragraphs for an inline post reader.
- **Communities & certifications**: Fill in optional `date` strings (e.g. `'2024 – PRESENT'`) to display dates on the right side of rows.
- **Personal notes & extra socials**: Populate `data.person.personalNote` or add an `href` inside `data.person.additionalSocials` to reveal the `MORE` section in `ABOUT`.

## Hosting

Static files can be deployed directly to GitHub Pages without a build step (`server.js` is only for local preview).
