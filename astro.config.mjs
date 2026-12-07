// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// ASTRO_BASE is set while the site is reviewed at naks.se/axel.krottler.com/.
// Leave it empty once axel.krottler.com points here.
const base = process.env.ASTRO_BASE || '/';
const site = process.env.ASTRO_BASE ? 'https://naks.se' : 'https://axel.krottler.com';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
