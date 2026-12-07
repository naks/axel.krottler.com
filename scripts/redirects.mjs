// Builds the list of old krottler.com/axel/ URLs and where they now live.
// Run: node scripts/redirects.mjs > docs/redirects.md
import { readdirSync, readFileSync } from 'node:fs';

const NEW = 'https://axel.krottler.com';

/** @param {string[]} files markdown sources of src/content/posts */
export function buildRedirects(files) {
  const posts = files
    .map((s) => s.match(/^oldUrl:\s*"([^"]+)"/m)?.[1])
    .filter(Boolean)
    .map((old) => {
      const path = new URL(old).pathname; // /axel/2016/02/973/
      return { from: path, to: NEW + path.replace(/^\/axel/, '') };
    })
    .sort((a, b) => a.from.localeCompare(b.from));
  return [
    { from: '/axel/', to: `${NEW}/` },
    { from: '/axel/blog/', to: `${NEW}/` },
    { from: '/axel/now/', to: `${NEW}/now/` },
    { from: '/axel/contact/', to: `${NEW}/about/` },
    { from: '/axel/feed/', to: `${NEW}/rss.xml` },
    ...posts,
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = new URL('../src/content/posts/', import.meta.url).pathname;
  const list = buildRedirects(readdirSync(dir).map((f) => readFileSync(dir + f, 'utf8')));
  console.log('# Old krottler.com/axel/ addresses\n');
  console.log('Every old address maps to the same path on axel.krottler.com without `/axel`, so one rule covers the posts:');
  console.log('`krottler.com/axel/<rest>` → `https://axel.krottler.com/<rest>`. The exceptions are the first five rows.');
  console.log('Anything else under /axel/ (categories, tags, `?p=` links) should go to `https://axel.krottler.com/`.\n');
  console.log('| Old path on krottler.com | New address |\n|---|---|');
  for (const r of list) console.log(`| \`${r.from}\` | ${r.to} |`);
}
