# axel.krottler.com

Axel Krottler's blog, built with [Astro](https://astro.build) and published on GitHub Pages.

- `npm install`, then `npm run dev` for a local preview.
- `npm test` builds the site (with the review base path) and runs the checks in `tests/`.
- New posts: see [docs/writing-a-post.md](docs/writing-a-post.md).
- Design and decisions: [docs/design.md](docs/design.md). Old WordPress addresses: [docs/redirects.md](docs/redirects.md).

Until the switch the site is reviewed at https://naks.se/axel.krottler.com/ (`ASTRO_BASE` in the deploy workflow). At the switch: add `public/CNAME` with `axel.krottler.com` and remove `ASTRO_BASE`.

Fonts: Gambetta (ITF Free Font License) and Inter (SIL Open Font License).
