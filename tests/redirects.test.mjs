import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { buildRedirects } from '../scripts/redirects.mjs';

const dir = new URL('../src/content/posts/', import.meta.url).pathname;
const posts = readdirSync(dir).map((f) => readFileSync(dir + f, 'utf8'));

test('one redirect per post plus five pages', () => {
  const r = buildRedirects(posts);
  assert.equal(r.length, 88 + 5);
  const map = Object.fromEntries(r.map((x) => [x.from, x.to]));
  assert.equal(map['/axel/contact/'], 'https://axel.krottler.com/about/');
  assert.equal(map['/axel/feed/'], 'https://axel.krottler.com/rss.xml');
  assert.equal(map['/axel/2016/02/973/'], 'https://axel.krottler.com/2016/02/973/');
});
