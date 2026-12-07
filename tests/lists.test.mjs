import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, read } from './helpers.mjs';

const postLinks = (html) =>
  [...html.matchAll(/<a[^>]+class="[^"]*post-link[^"]*"[^>]+href="([^"]+)"/g)].map((m) => m[1]);

test('start page lists the 4 main posts, newest first', () => {
  const links = postLinks(read('index.html'));
  assert.deepEqual(links, [
    `${BASE}/2025/01/how-i-structure-my-files-on-my-computer-and-my-life/`,
    `${BASE}/2023/10/a-beginners-guide-to-project-management/`,
    `${BASE}/2023/08/okr-objectives-and-key-results/`,
    `${BASE}/2021/03/my-personal-work-task-management/`,
  ]);
  assert.ok(!read('index.html').includes('undefined'));
});

test('archive lists 84 posts grouped by year', () => {
  const html = read('archive/index.html');
  assert.equal(postLinks(html).length, 84);
  const years = [...html.matchAll(/<h2[^>]*>(\d{4})<\/h2>/g)].map((m) => m[1]);
  assert.equal(years[0], '2017');
  assert.equal(years.at(-1), '2010');
  assert.ok(!html.includes('undefined'));
});
