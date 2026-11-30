# Mani Prakash Reddy: portfolio

Source for [mani.is-a.dev](https://mani.is-a.dev): a React single-page portfolio with a blog and project case studies, deployed to GitHub Pages.

**Stack:** React 19, React Router 7, Vite, Tailwind CSS v4, Three.js / react-three-fiber (animated background and the 3D skills menu), GSAP and Framer Motion.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm run build` | `vite build`, then `scripts/prerender.mjs` (see *SEO* below) |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (vendored `src/blocks/**` only warns) |
| `npm run covers` | Regenerate blog thumbnails / share images (needs Chrome + ImageMagick) |

## Content lives in `public/data/`

Nothing is hard-coded in components, so most updates are JSON or Markdown edits.

| File | Purpose |
| --- | --- |
| `personal.json` | Name, bio, contact links, hero stats |
| `experience.json` | Roles. `highlights` support `**bold**` |
| `education.json` | Education, certifications, publications |
| `skills.json` | Skill groups (Home page) and the 3D menu items |
| `projects/index.json` | Project cards. Set `hasWriteup: true` and add `projects/<id>.md` for a case-study page; `featured: true` shows it on Home |
| `blogs/index.json` + `blogs/<slug>.md` | Blog posts |

### Add a blog post

1. Add the entry to `blogs/index.json` (`slug`, `title`, `excerpt`, `date`, `published` as `YYYY-MM-DD`, `readTime`, `tags`) and write `blogs/<slug>.md`.
2. Run `npm run covers <slug>` to generate `images/blogs/<slug>-cover.jpg` and `-og.jpg`, then add both paths as `coverImage` and `ogImage` in the index. Add an artwork function for the slug in `scripts/generate-covers.mjs` (otherwise a generic motif is used).
3. `npm run build`: the sitemap, RSS feed and prerendered page update automatically.

## Accessibility and keyboard shortcuts

- **Shortcuts:** `?` opens the help dialog. `g` then `h` / `s` / `p` / `b` / `c` / `r` goes to Home / Skills / Projects / Blogs / Contact / Resume. `m` reduces or restores motion, `t` scrolls to top. On Blogs `/` focuses search; on a post `j` / `k` jump between sections and `[` / `]` go to the newer / older post; on Skills `l` switches between the 3D menu and a plain list. Shortcuts pause while typing in a field. Add page shortcuts with `useShortcuts()` (`src/lib/shortcuts.js`); they appear in the help dialog automatically.
- **Motion:** follows the OS "reduce motion" setting, and the footer button / `m` overrides it (`src/lib/motion.js`). It pauses the WebGL background, click sparks, count-ups, particle effects and text scramble.
- **Screen readers and keyboard:** skip link, focus moves to `<main>` and the new page title is announced after each navigation, `aria-current` on the active nav item, labelled landmarks, sr-only "(opens in a new tab)" on external links, tabbed code blocks with arrow-key support, focus-trapped dialogs that restore focus, and a text alternative for every chart, diagram and the 3D skills menu.
- **Checking it:** run an axe-core scan against `npm run preview`; at the time of writing all main pages report 0 WCAG 2.x A/AA violations.

## Blog dates

Each post has `published` (ISO date, shown as `date`) and optionally `updated`. Date a post **after** the latest source it cites (spec release, paper, announcement), and set `updated` when you revise it later. `updated` feeds the "Updated" label, the JSON-LD `dateModified` and the sitemap `lastmod`.

## Writing posts: markdown extras

Posts are plain Markdown (`public/data/blogs/<slug>.md`) rendered by `src/components/MarkdownRenderer.jsx`, with a few extras. All of them degrade to readable static HTML in the prerendered pages.

| Syntax | Result |
| --- | --- |
| `` ```mermaid title="Caption" `` | Themed diagram card: lazy-rendered, fullscreen and zoom, view-source toggle, error fallback |
| `` ```chart `` + JSON | Animated bar chart. Fields: `title`, `subtitle`, `scale` (`linear` or `log`), `max`, `data[{label,value,display}]`, `source`, `sourceUrl`, `note` |
| `` ```tabs `` with `--- python` / `--- typescript` separator lines | One snippet in several languages as tabs. The first section is the default (**keep Python first**); the reader's choice is remembered across blocks |
| `` ```widget name `` | Interactive widget: `rrf-playground`, `rag-decision`, `voice-latency`, `mcp-token-calculator` (see `src/components/blog/`) |
| `> [!SUMMARY]`, `[!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!EXPERIENCE]` | Styled callout. Put the content on the following `>` lines |
| Markdown tables | Responsive, scrollable table |
| `[text](/blogs/other-post)` | In-app link (client-side navigation) |

**Code convention:** examples are Python. Add a second language as a tab only where it genuinely helps (for example the real Cloudflare API is JavaScript).

To add a widget, create a component in `src/components/blog/` and register it in `WidgetBlock.jsx`.

## SEO

The site is a client-side SPA, which crawlers handle poorly, so the build adds three layers:

1. **Per-page metadata at runtime** (`src/seo/useSeo.js`): title, description, canonical, Open Graph, Twitter cards and JSON-LD update on every route change.
2. **Prerendered HTML** (`scripts/prerender.mjs`): after `vite build`, every route gets its own `dist/<route>/index.html` with correct `<head>` tags and real readable content inside `#root` (React replaces it on load). Search engines, link previews and AI crawlers see it without running JavaScript.
3. **Generated `sitemap.xml`, `rss.xml`** and a static `robots.txt`.

Metadata for each page is defined once in `src/seo/meta.js` and used by both the runtime and the prerenderer; structured data builders are in `src/seo/schema.js` (Person, WebSite, BlogPosting, Blog, BreadcrumbList, CollectionPage). The canonical domain is `SITE_URL` in `src/seo/site.js`; keep it in sync with `CNAME`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (install, `npm run build`, publish `dist/` to GitHub Pages). Unknown URLs fall back to `public/404.html`, which redirects into the SPA.
