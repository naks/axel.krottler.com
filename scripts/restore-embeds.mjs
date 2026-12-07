// One-off: the archived markdown lost WordPress embeds (YouTube, Vimeo, SoundCloud, Spotify).
// This adds them back as plain links at the top of each post, from the WP JSON.
// Run once: node scripts/restore-embeds.mjs <krottler-arkiv/axel.krottler.com>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { decodeEntities } from './wp.mjs';

export function embedLink(rawSrc, rawTitle) {
  const src = decodeEntities(rawSrc);
  const title = decodeEntities(rawTitle || '').trim();
  const u = new URL(src);
  let href = src, provider = u.hostname, fallback = 'Video';
  if (u.hostname.endsWith('youtube.com')) {
    href = `https://www.youtube.com/watch?v=${u.pathname.split('/').pop()}`; provider = 'YouTube';
  } else if (u.hostname === 'player.vimeo.com') {
    href = `https://vimeo.com/${u.pathname.split('/').pop()}`; provider = 'Vimeo';
  } else if (u.hostname === 'w.soundcloud.com') {
    href = `https://w.soundcloud.com/player/?url=${encodeURIComponent(u.searchParams.get('url'))}`; provider = 'SoundCloud'; fallback = 'Listen';
  } else if (u.hostname === 'embed.spotify.com') {
    const [, type, id] = (u.searchParams.get('uri') || '').split(':');
    href = `https://open.spotify.com/${type}/${id}`; provider = 'Spotify'; fallback = 'Listen';
  }
  return `[${title || fallback}](${href}) (${provider})`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const src = process.argv[2];
  const wp = JSON.parse(readFileSync(join(src, 'json/posts.json'), 'utf8'));
  const byLink = new Map(wp.map((p) => [p.link, p]));
  const dir = new URL('../src/content/posts/', import.meta.url).pathname;
  let n = 0;
  for (const f of readdirSync(dir)) {
    const text = readFileSync(dir + f, 'utf8');
    const old = text.match(/^oldUrl:\s*"([^"]+)"/m)?.[1];
    const post = old && byLink.get(old);
    if (!post) continue;
    const links = [...post.content.rendered.matchAll(/<iframe[^>]*>/g)].map((m) => {
      const s = m[0].match(/src="([^"]+)"/)?.[1];
      const t = m[0].match(/title="([^"]*)"/)?.[1];
      return s ? embedLink(s, t) : null;
    }).filter(Boolean)
      .filter((l) => !text.includes(l.match(/\]\(([^)]+)\)/)[1]));
    if (!links.length) continue;
    const [, fm, body] = text.match(/^(---\n[\s\S]*?\n---\n)([\s\S]*)$/);
    writeFileSync(dir + f, fm + links.join('\n\n') + '\n\n' + body.trimStart());
    n++;
  }
  console.log(`Restored embeds in ${n} posts.`);
}
