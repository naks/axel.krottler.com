// One-off import: node scripts/import-wp.mjs <krottler-arkiv/axel.krottler.com>
import { readFileSync, readdirSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { decodeEntities, postPath, isArchived, cleanBody, preferOriginal, detectLang } from './wp.mjs';

const src = process.argv[2];
if (!src) throw new Error('Usage: node scripts/import-wp.mjs <path to krottler-arkiv/axel.krottler.com>');

const root = new URL('../', import.meta.url).pathname;
const uploads = join(src, 'filer/krottler.com/axel/wp-content/uploads');
const outPosts = join(root, 'src/content/posts');
const outImages = join(root, 'src/assets/posts');

// Summaries for the main posts (shown on the start page). Proposed by Claude, to be approved by Axel.
const SUMMARIES = {
  'how-i-structure-my-files-on-my-computer-and-my-life':
    'The PARA method applied to Google Drive: projects, areas, resources and an archive, and why it holds up outside the computer too.',
  'a-beginners-guide-to-project-management':
    'Planning, steering and closing a project, in the fewest words possible.',
  'okr-objectives-and-key-results':
    'What OKRs are, where they come from and how to write ones that actually decide what to focus on.',
  'my-personal-work-task-management':
    'From email, chat and meetings to one list, and inbox zero every day.',
};

const wp = JSON.parse(readFileSync(join(src, 'json/posts.json'), 'utf8'));
const byLink = new Map(wp.map((p) => [p.link, p]));

const yaml = (s) => JSON.stringify(s); // JSON strings are valid YAML scalars
let count = 0;
const copied = new Set();

for (const file of readdirSync(join(src, 'inlagg')).filter((f) => f.endsWith('.md'))) {
  const raw = readFileSync(join(src, 'inlagg', file), 'utf8');
  const [, fm, md] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const original = fm.match(/^original:\s*(.+)$/m)[1].trim();
  const post = byLink.get(original);
  if (!post) throw new Error(`No WordPress post for ${original}`);

  const title = decodeEntities(post.title.rendered).trim();
  const date = new Date(post.date);
  const archived = isArchived(date);
  const { body, images } = cleanBody(md, title, (p) => preferOriginal(p, (q) => existsSync(join(uploads, q))));

  for (const img of images) {
    const from = join(uploads, img);
    if (!existsSync(from)) throw new Error(`Missing image ${img} in ${file}`);
    mkdirSync(dirname(join(outImages, img)), { recursive: true });
    copyFileSync(from, join(outImages, img));
    copied.add(img);
  }

  const lines = [
    '---',
    `title: ${yaml(title)}`,
    `date: ${post.date}`,
    SUMMARIES[post.slug] ? `summary: ${yaml(SUMMARIES[post.slug])}` : null,
    `archived: ${archived}`,
    `lang: ${detectLang(title + ' ' + body)}`,
    `wpSlug: ${yaml(post.slug)}`,
    `oldUrl: ${yaml(original)}`,
    '---',
    '',
  ].filter((l) => l !== null);

  const name = `${postPath(date, post.slug).slice(1, 8).replace('/', '-')}-${post.slug}.md`;
  writeFileSync(join(outPosts, name), lines.join('\n') + body);
  count++;
}

console.log(`Imported ${count} posts, copied ${copied.size} images.`);
