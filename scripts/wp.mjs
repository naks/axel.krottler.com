// Pure helpers for turning the WordPress archive into Astro markdown.

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…' };

export function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

const pad = (n) => String(n).padStart(2, '0');

/** '/YYYY/MM/slug/' from the post's local date and WordPress slug. */
export function postPath(date, slug) {
  return `/${date.getFullYear()}/${pad(date.getMonth() + 1)}/${slug}/`;
}

/** Posts before 2018 go to the archive. */
export function isArchived(date) {
  return date.getFullYear() < 2018;
}

const UPLOADS = '../filer/krottler.com/axel/wp-content/uploads/';

/**
 * Remove the duplicated title heading, unwrap image links, turn iframes into
 * links and point images at src/assets/posts/. `resolve` maps an uploads path
 * (e.g. '2025/01/x-1024x662.png') to the file that will actually be copied.
 */
export function cleanBody(md, title, resolve) {
  const images = [];
  let body = md.replace(/^\s*#\s+(.*)\n+/, (m, h) => (decodeEntities(h.trim()) === title ? '' : m));
  body = body.replace(/<iframe[^>]*src="([^"]+)"[^>]*>\s*<\/iframe>/g, '[Video]($1)');
  body = body.replace(/<iframe[^>]*src="([^"]+)"[^>]*\/?>/g, '[Video]($1)');
  // [![alt](img)](link) -> ![alt](img)
  body = body.replace(/\[(!\[[^\]]*\]\([^)]*\))\]\([^)]*\)/g, '$1');
  body = body.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (m, alt, src) => {
    if (!src.startsWith(UPLOADS)) return m;
    const file = resolve(src.slice(UPLOADS.length));
    images.push(file);
    return `![${alt}](../../assets/posts/${file})`;
  });
  // Any other link into the old uploads folder: keep the text, drop the link.
  body = body.replace(/\[([^\]]*)\]\(\.\.\/filer\/[^)]*\)/g, '$1');
  return { body: body.trim() + '\n', images };
}

/** Prefer the full-size upload over a WordPress '-WxH' copy when we have it. */
export function preferOriginal(path, exists) {
  const original = path.replace(/-\d+x\d+(\.\w+)$/, '$1');
  return original !== path && exists(original) ? original : path;
}

export function detectLang(text) {
  return /[åäö]|\b(och|är|att|det|för|med|som|inte|till|på|av|ett|en|har|nya|ny|från|om|vid|genom|uppdaterad|släppt)\b/i.test(text) ? 'sv' : 'en';
}
