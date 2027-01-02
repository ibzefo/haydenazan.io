# Hayden Azan — Personal Site (`ibzefo.github.io`)

A static, dependency-free personal portfolio inspired by the **Twemco QT-30 Putty** tabletop flip-clock. Built with plain HTML, CSS, and vanilla ES modules—no build step or runtime dependencies required.

## Structure

- `index.html` — Page shell, Open Graph / Twitter Card metadata, `modulepreload` hints, `#site` mount point, Triceratops track & speech bubble, `#toast-pill`, accessible `#detail-dialog`, and `#live-status` region.
- `styles.css` — Twemco QT-30 CSS custom property themes (`putty`, `black`, `blue`), centered fullscreen hardware surface, top-bar navigation, 3D split-flap tile typography, tactile key buttons, and responsive inner-page grids.
- `data.js` — Portfolio content (home metadata, `footerLocation`, availability, bio, experience, projects, skills, communities, certifications, `person.activities` for What I’ve Been Up To, and optional inline writing entries).
- `posts.js` — Auto-synced Substack essays module (`substackPosts`) maintained by `scripts/sync-substack.mjs`.
- `app.js` — Vanilla ES module rendering the header plate (`HOME`, `WORK`, `PROJECTS`, `ABOUT`, `BLOG` tabs + live 3D split-flap clock with Twemco theme switcher), centered Home view, inner pages synced with URL search params, role/project detail modals, click-to-copy email toast, and boopable Triceratops Easter egg.
- `scripts/sync-substack.mjs` — Zero-dependency Node 20+ RSS sync script that pulls `https://haydenazan.substack.com/feed` into `posts.js` (fail-soft on fetch/parse issues unless `--strict` is passed).
- `.github/workflows/sync-substack.yml` — Scheduled daily GitHub Action (plus manual `workflow_dispatch`) that commits updated `posts.js` when new essays appear.
- `server.js` — Minimal Node.js static file server for local development.
- `assets/` — Resume (`hayden-azan-resume.pdf`), `favicon.svg`, `apple-touch-icon.png`, `og-card.png`, `twemco-qt30.jpg` (4:3, 640×480), and organization logos under `assets/logos/`.

## Local Development

Requires Node.js 20+.

```sh
npm run dev
```

Open **http://localhost:4173**. Direct page links are supported via `?tab=home`, `?tab=work`, `?tab=projects`, `?tab=about`, and `?tab=blog` (and `?tab=blog&post=<slug>` for inline posts).

## Writing and publishing

Press Enter to move from title to subtitle to body. In the body, Ctrl or ⌘ with B, I or K formats bold, italic or a link. Enter continues a list, and Enter on an empty item ends it. Use the corners icon on the bottom toolbar to enter focus mode and Esc to leave. The **…** menu holds post settings, draft transfers and Substack cross-posting.

1. Run `npm run dev` and open [the writing desk](http://localhost:4173/write.html) or choose **Blog → + Write** locally. Use the same browser and address to recover drafts. The menu switches between drafts and saved articles. **Download draft** makes a portable JSON backup.
2. Write a title, optional subtitle and body. Use the formatting toolbar or Markdown. Preview the body before saving. Headings, bold, italics, quotes, lists, code, HTTP(S) links and HTTPS images are supported. Raw HTML is displayed as text.
3. **Post settings** lets you customize the slug before the first save. The display date controls sorting only. **Save to site** writes to `articles.json` in the checkout. Review the local page with **View saved post**. Edits keep the same URL.
4. After the initial editor deployment, run `npm run publish:blog` on main. Review the titles and confirm to commit and push all changes to `articles.json` only. Browser drafts stay private to that browser profile. If the daily sync has advanced main, review `git status` and run `git pull --ff-only` before retrying. If a push fails after committing, review the local commit and sync through Git.

For the first deployment, include the reader changes and empty `articles.json` in the normal site deployment. The editor files live in the Git-ignored `.local-editor/` directory. Keep a private backup of this directory since a fresh clone will not include it. Only the loopback server maps these files to `/write.html` and its supporting assets. Keep draft exports outside the repository. Saving to the site puts the full article in `articles.json`, which becomes public when pushed.

### Cross-posting separately

Open a saved article in the writing desk and choose **Cross-post to Substack**. Check that the original link is live, open the dashboard and create an article. Copy and paste the title, optional subtitle and formatted body separately. The body includes a link back to the website. Check images, formatting, audience and email settings in Substack before publishing. No Substack credentials are stored by the website.

Paste the published article link into **Post settings**, save and republish the site to associate the two versions. The reader favors the site original over synced entries with the linked path. Without an explicit link, it matches by slug or title. The RSS job only writes `posts.js`.

## Pages

- **HOME** — Centered focal plate with Hayden Azan’s credentials (`Current PM @ Datadog · Ex-PM at BitGo & Microsoft`), availability indicator, tactile buttons for `LinkedIn`, `GitHub`, and `Résumé`, and click-to-copy email address with a toast pill.
- **WORK** — Clean list of experience entries (`Datadog`, `BitGo`, `Microsoft`, `Jobby Inc.`) with date metadata; clicking any row opens a concise detail dialog with summary copy and tools.
- **PROJECTS** — Single-click project rows (`muser`, `TradeProof`, `traint`, `BloomBuddy`) opening detail dialogs with project-specific links (`LIVE ↗`, `GITHUB ↗`, `DEVPOST ↗`), paired with a 3-column skills grid.
- **ABOUT** — Responsive split layout featuring profile & Waterloo education, What I’ve Been Up To activities, communities, certifications, and an optional `MORE` section (hidden automatically when empty).
- **BLOG** — The list combines site articles with Substack entries. Readers can open essays at shareable `?tab=blog&post=<slug>` links and subscribe through [Substack](https://haydenazan.substack.com/subscribe) from either the list or an article. Synced essays link back to their originals. Entries without a body open directly on Substack.

## Twemco Flip Clock & Themes

The main site defaults to QT-30 Blue unless the visitor has saved another color.

The top-right recessed bezel renders a live **3D split-flap clock** that automatically uses the device time zone. Hover over or click the clock to switch between 3 Twemco QT-30 colorways (`QT-30 PUTTY`, `QT-30 BLACK`, and `QT-30 BLUE`); the selected theme is saved in `localStorage` (`twemco-theme`) and applied before first paint.

## Easter Egg

A tiny pixel **Triceratops** patrols the bottom rail. Click or tap to **boop** it for a hop and a quip displayed in its un-mirrored speech bubble.

## Syncing Substack Posts

```sh
npm run sync:blog
```

Fetches `https://haydenazan.substack.com/feed` and updates `posts.js` only if new or modified entries are found. The sync converts public RSS bodies to Markdown, retaining paragraphs, Substack CDN images and basic formatting while dropping embedded forms. The site can only display what the public feed includes. If the feed is unreachable or blocked, the script logs a warning and leaves `posts.js` untouched (pass `--strict` to exit non-zero on failure).

`.github/workflows/sync-substack.yml` runs this daily at `09:17 UTC` (note: GitHub pauses scheduled crons after 60 days of repository inactivity; re-enable in the Actions tab or trigger manually via `workflow_dispatch`).

## Validation

```sh
npm run check
```

Checks syntax and runs tests for Markdown, local saves and cross-post matching.

## Updating Content in `data.js`

- **Availability**: Edit `data.person.availability` (`active`, `role`, `terms`, `duration`), or set `active: false` to hide it.
- **Footer location**: Edit `data.person.footerLocation`.
- **Manual / inline writing**: Add entries to `data.writing` (newest first) with a `url` field for external essays, or a `body` array of paragraphs for an inline post reader. Synced Substack posts live in `posts.js`.
- **Communities & certifications**: Fill in optional `date` strings (e.g. `'2024 – PRESENT'`) to display dates on the right side of rows.
- **Personal notes & extra socials**: Populate `data.person.personalNote` or add an `href` inside `data.person.additionalSocials` to reveal the `MORE` section in `ABOUT`.

## Hosting

Static files can be deployed directly to GitHub Pages without a build step (`server.js` is only for local preview).
