# axel.krottler.com Astro-blogg: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Astro site for axel.krottler.com that looks like sketch A, holds the 88 migrated WordPress posts plus new markdown posts, and keeps every old post URL working.

**Architecture:** Empty Astro project, posts as a content collection of markdown files, one base layout with header and footer, static routes per post at `/YYYY/MM/slug/`. A one-off import script turns the WordPress archive into markdown. Deployed by GitHub Actions to GitHub Pages; `base` comes from an env var so the preview at `naks.se/axel.krottler.com/` and the final domain share one build.

**Tech Stack:** Astro (latest stable), Node 22, @astrojs/rss, @astrojs/sitemap, node:test for tests, withastro/action for deploy.

**Spec:** `2026-12-07-blogg-design.md` (same folder; copied to `docs/` in the repo).

## Global Constraints

- Colors: paper #F7F5EF, paper-raised #EFECE3, ink #1A1A1A, muted #666666, hairline #D9D6CC, sage #A4B39B, forest #263B32. No colored text; links are ink and underlined (offset 4px, 1px).
- Fonts: Gambetta (headings, 500/600, italic for quotes), Inter (body), self-hosted woff2 from the design system's `project/fonts/`.
- Text column max 680px; body 18px/30px on posts, 17px/28px on lists.
- Copy rules: sentence case, no em dashes, no emoji, no exclamation marks.
- No client-side JS framework, no analytics, no cookie banner, no phone number.
- Old URL form kept: `/YYYY/MM/slug/` with slug and date exactly as in WP-JSON.
- `ASTRO_BASE` env var: `/axel.krottler.com` during review, empty after cutover. Every internal link and asset must go through it.
- No secrets in the repo. Content from `naks/krottler-arkiv` (private) is copied in; the archive repo itself is never made public.

## Review Focus

1. Base path: a link or image written as `/...` breaks on the preview. Test: every `href`/`src` starting with `/` in `dist/**/*.html` starts with the base.
2. HTML entities and Swedish characters in titles (`&#8217;`, `&#8211;`, `å ä ö`). Test: no `&#` in any frontmatter title; `Färgfestivalen 2013` renders as-is.
3. Numeric slugs (`973`, `650`, `640`). Test: `/2016/02/973/index.html` exists.
4. Old embeds (YouTube, Spotify iframes) in archive posts. Test: no `<iframe` in `dist`; the embed becomes a plain link.
5. A post with no images and no summary. Test: listing still renders with the summary line omitted, not "undefined".

---

### Task 1: Project skeleton, base layout, deploy

**Files:**
- Create: `package.json`, `astro.config.mjs`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/lib/url.ts`, `public/fonts/*.woff2`, `public/favicon.svg`, `src/pages/index.astro` (placeholder), `.github/workflows/deploy.yml`, `tests/build.test.mjs`, `docs/design.md` (copy of spec)

**Interfaces:**
- Produces: `url(path: string): string` in `src/lib/url.ts` (prefixes `import.meta.env.BASE_URL`, one slash); `<Base title description lang>` layout with slot, header nav Writing/Now/About, footer LinkedIn (linkedin.com/in/krottler), X (twitter.com/axelkrottler), Email (mailto:axel@krottler.com), archive link.

- [ ] Step 1: Test `tests/build.test.mjs`: after `ASTRO_BASE=/axel.krottler.com npm run build`, `dist/index.html` contains `Axel Krottler`, links `/axel.krottler.com/now/` and `/axel.krottler.com/about/`, and every root-relative `href`/`src` in `dist/**/*.html` starts with `/axel.krottler.com/` (Review Focus 1).
- [ ] Step 2: Run `npm test`. Expected: FAIL (no build).
- [ ] Step 3: Scaffold; `astro.config.mjs` sets `site: 'https://naks.se'` when `ASTRO_BASE` is set else `'https://axel.krottler.com'`, `base: process.env.ASTRO_BASE || '/'`, `trailingSlash: 'always'`. Global CSS holds the tokens as custom properties and `@font-face`. Favicon: "AK" in Gambetta, ink on paper.
- [ ] Step 4: Workflow: build on push to `main` with `ASTRO_BASE=/axel.krottler.com` via withastro/action, deploy with actions/deploy-pages.
- [ ] Step 5: `npm test` passes. Commit `feat: astro skeleton, base layout and pages deploy`.

### Task 2: Content collection and WordPress import

**Files:**
- Create: `src/content.config.ts`, `scripts/import-wp.mjs`, `scripts/wp.mjs`, `tests/wp.test.mjs`, `src/content/posts/*.md` (generated), `src/assets/posts/**` and `public/archive-media/**` (copied images)

**Interfaces:**
- Produces: collection `posts` with schema `{ title: string, date: Date, summary?: string, archived: boolean, lang?: 'en'|'sv', wpSlug: string }`; file name `YYYY-MM-<wpSlug>.md`.
- In `scripts/wp.mjs`: `decodeEntities(s: string): string`, `postPath(date: Date, slug: string): string` → `"/2025/01/slug/"`, `isArchived(date: Date): boolean` (true before 2018-01-01), `toMarkdown(html: string): string` (iframes become `[Video](src)` links; image URLs rewritten to local paths).

- [ ] Step 1: Tests: `decodeEntities('OKR &#8211; Objectives')` → `'OKR – Objectives'`; `postPath(new Date('2016-02-06'), '973')` → `'/2016/02/973/'`; `isArchived(new Date('2017-06-29'))` true, `new Date('2021-03-31')` false; `toMarkdown('<iframe src="https://www.youtube.com/embed/x">')` contains `[Video](https://www.youtube.com/embed/x)` and no `<iframe`.
- [ ] Step 2: Run, expect FAIL.
- [ ] Step 3: Implement `scripts/wp.mjs`; `import-wp.mjs <path-to-krottler-arkiv/axel.krottler.com>` reads `json/` posts, writes markdown, copies only referenced images (largest existing size; OKR-2048x1051.png falls back to the next size). Main-post images go to `src/assets/posts/` for Astro image optimisation; archive images to `public/archive-media/`. Summary for the 4 main posts drafted from the excerpt, shown to Axel later.
- [ ] Step 4: Run import; check 88 files, 4 with `archived: false`, no `&#` in any title (Review Focus 2). Tests pass. Commit `feat: import wordpress posts`.

### Task 3: Post pages

**Files:**
- Create: `src/pages/[year]/[month]/[slug].astro`, `src/layouts/Post.astro`, `src/lib/posts.ts`, `tests/posts.test.mjs`

**Interfaces:**
- Consumes: `posts` collection, `url()`, `<Base>`.
- Produces in `src/lib/posts.ts`: `readingTime(markdown: string): number` (words / 220, rounded up, min 1); `getMain()` and `getArchived()` returning posts sorted by date desc; `hrefFor(post): string`.

- [ ] Step 1: Tests: `readingTime` of 743 words → 4, of 10 words → 1; after build, `dist/2025/01/how-i-structure-my-files-on-my-computer-and-my-life/index.html` and `dist/2016/02/973/index.html` exist (Review Focus 3); no `<iframe` anywhere in `dist` (Review Focus 4); `<html lang="sv">` on a Swedish archive post.
- [ ] Step 2: Run, expect FAIL.
- [ ] Step 3: Implement per sketch `Post.dc.html`: meta line date · N min read, h1 Gambetta 48/54, lead paragraph 21/33, h2 30/36 600, blockquote Gambetta italic 26/36 between hairlines, figcaption muted 14/20, footer nav to older post and "All writing". Archive posts get a muted note "From the archive, written in YYYY." above the title.
- [ ] Step 4: Tests pass. Commit `feat: post pages`.

### Task 4: Start page and archive

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/pages/archive.astro`, `tests/lists.test.mjs`

- [ ] Step 1: Tests: `dist/index.html` lists exactly 4 post links in date order (2025, 2023-10, 2023-08, 2021); a post without summary renders no "undefined" (Review Focus 5); `dist/archive/index.html` has 84 post links and year headings 2017 down to 2010.
- [ ] Step 2: Run, expect FAIL.
- [ ] Step 3: Implement per sketch `Main.dc.html`: eyebrow, h1 Gambetta 56/60, intro 20/32 (copy from the sketch, marked for Axel's approval), list items with date · read time, title Gambetta 28/34 600, summary muted, hairline between; archive line below the list.
- [ ] Step 4: Tests pass. Commit `feat: start page and archive`.

### Task 5: Now, About, 404, RSS, sitemap, metadata

**Files:**
- Create: `src/pages/now.md` or `.astro`, `src/pages/about.astro`, `src/pages/404.astro`, `src/pages/rss.xml.ts`, `tests/pages.test.mjs`
- Modify: `astro.config.mjs` (sitemap integration), `src/layouts/Base.astro` (meta description, `<title>` as "Title · Axel Krottler", RSS link)

- [ ] Step 1: Tests: `dist/now/`, `dist/about/`, `dist/404.html` exist; `dist/rss.xml` has 4 `<item>` with absolute links starting with the site + base; sitemap index exists; post `<title>` ends with ` · Axel Krottler`; About contains no phone number (`/\+46|070/` absent).
- [ ] Step 2: Run, expect FAIL.
- [ ] Step 3: Now from archived `sidor/` content; About from today's About, trimmed, marked for approval.
- [ ] Step 4: Tests pass. Commit `feat: now, about, 404, rss and sitemap`.

### Task 6: Redirect list and writing guide

**Files:**
- Create: `scripts/redirects.mjs`, `docs/redirects.md`, `docs/writing-a-post.md`, `tests/redirects.test.mjs`

**Interfaces:**
- Produces: `buildRedirects(posts): Array<{from: string, to: string}>` covering every post (`/axel/YYYY/MM/slug/` → `https://axel.krottler.com/YYYY/MM/slug/`) plus `/axel/`, `/axel/blog/`, `/axel/now/`, `/axel/contact/`, `/axel/feed/`.

- [ ] Step 1: Test: 88 + 5 entries; `/axel/contact/` → `/about/`; `/axel/feed/` → `/rss.xml`; every post `to` exists as a built page.
- [ ] Step 2: Run, expect FAIL. Step 3: implement, write `docs/redirects.md` from it. Step 4: pass.
- [ ] Step 5: `docs/writing-a-post.md`: file name, frontmatter fields, image folder. Commit `docs: redirects and writing guide`. Send `docs/redirects.md` to the krottler.com thread.

## Cutover (not part of this plan's build; done 14–15 dec after Axel's go)

Add `public/CNAME` with `axel.krottler.com`, drop `ASTRO_BASE` in the workflow, DNS `axel CNAME naks.github.io` in Cloudflare per the switch checklist.
