import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE, read, htmlFiles, rootRefs } from './helpers.mjs';

test('start page has name and base-prefixed nav', () => {
  const html = read('index.html');
  assert.match(html, /Axel Krottler/);
  assert.ok(html.includes(`href="${BASE}/now/"`));
  assert.ok(html.includes(`href="${BASE}/about/"`));
});

test('every root-relative href/src starts with the base', () => {
  const bad = [];
  for (const f of htmlFiles()) {
    for (const ref of rootRefs(readFileSync(f, 'utf8'))) {
      if (!ref.startsWith(`${BASE}/`)) bad.push(`${f}: ${ref}`);
    }
  }
  assert.deepEqual(bad, []);
});
