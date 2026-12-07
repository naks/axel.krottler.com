import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, read, exists } from './helpers.mjs';

test('now, about, archive and 404 exist', () => {
  for (const p of ['now/index.html', 'about/index.html', 'archive/index.html', '404.html']) assert.ok(exists(p), p);
});

test('rss has the 4 main posts with absolute review URLs', () => {
  const xml = read('rss.xml');
  const items = xml.match(/<item>/g) ?? [];
  assert.equal(items.length, 4);
  assert.ok(xml.includes(`<link>https://naks.se${BASE}/</link>`));
  assert.ok(xml.includes(`https://naks.se${BASE}/2025/01/how-i-structure-my-files-on-my-computer-and-my-life/`));
});

test('sitemap exists', () => assert.ok(exists('sitemap-index.xml')));

test('titles follow "Title · Axel Krottler"', () => {
  assert.match(read('now/index.html'), /<title>Now · Axel Krottler<\/title>/);
});

test('no phone number on about', () => {
  assert.doesNotMatch(read('about/index.html'), /\+46|070\d/);
});
