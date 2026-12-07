import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readingTime } from '../src/lib/reading-time.mjs';
import { read, exists, htmlFiles } from './helpers.mjs';

test('readingTime rounds up at 220 words a minute', () => {
  assert.equal(readingTime(Array(743).fill('w').join(' ')), 4);
  assert.equal(readingTime('ten words only here'), 1);
});

test('post pages exist at the old URL form', () => {
  assert.ok(exists('2025/01/how-i-structure-my-files-on-my-computer-and-my-life/index.html'));
  assert.ok(exists('2016/02/973/index.html'));
  assert.ok(exists('2013/03/650/index.html'));
});

test('no iframes anywhere', () => {
  for (const f of htmlFiles()) assert.ok(!readFileSync(f, 'utf8').includes('<iframe'), f);
});

test('swedish archive post sets lang and archive note', () => {
  const html = read('2016/02/973/index.html');
  assert.match(html, /<html lang="sv"/);
  assert.match(html, /From the archive, written in 2016/);
  assert.match(html, /<title>Audis Super Bowl-reklam · Axel Krottler<\/title>/);
});

test('main post shows meta line and optimised images', () => {
  const html = read('2025/01/how-i-structure-my-files-on-my-computer-and-my-life/index.html');
  assert.match(html, /2 January 2025 · 4 min read/);
  assert.match(html, /<img[^>]+src="\/axel\.krottler\.com\/_astro\/[^"]+\.webp"/);
});
