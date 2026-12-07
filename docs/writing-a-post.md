# Writing a post

Axel sends the text; Claude (or anyone) turns it into a post like this.

1. Create `src/content/posts/YYYY-MM-<slug>.md`. The URL becomes `/YYYY/MM/<slug>/`, from `date` and `wpSlug`.
2. Frontmatter:

   ```yaml
   ---
   title: "How I plan a year"
   date: 2026-12-20T10:00:00
   summary: "One line shown on the start page and in RSS."
   archived: false
   lang: en          # or sv
   wpSlug: "how-i-plan-a-year"
   ---
   ```

3. The first paragraph is shown larger as the lead. Use `##` for sections and `>` for the one quote.
4. Images go in `src/assets/posts/YYYY/MM/` and are referenced as `![Alt text](../../assets/posts/YYYY/MM/file.png)`. Always write alt text. A plain paragraph right after an image is styled as its caption.
5. Copy rules from the design system: sentence case headings, no em dashes, no emoji, no exclamation marks.
6. `npm test` builds the site and checks it. Push to `main` to publish.

`scripts/import-wp.mjs` was a one-off import from WordPress. Do not re-run it: it would overwrite edits (such as alt text) made since.
