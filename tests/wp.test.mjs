import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeEntities, postPath, isArchived, cleanBody, detectLang, preferOriginal,
} from '../scripts/wp.mjs';

test('decodeEntities', () => {
  assert.equal(decodeEntities('OKR &#8211; Objectives'), 'OKR – Objectives');
  assert.equal(decodeEntities('Beginner&#8217;s &amp; more'), 'Beginner’s & more');
  assert.equal(decodeEntities('Färgfestivalen 2013'), 'Färgfestivalen 2013');
});

test('postPath keeps numeric slugs', () => {
  assert.equal(postPath(new Date('2016-02-06T11:44:27'), '973'), '/2016/02/973/');
  assert.equal(postPath(new Date('2025-01-02T17:00:51'), 'how-i'), '/2025/01/how-i/');
});

test('isArchived splits at 2018', () => {
  assert.equal(isArchived(new Date('2017-06-29')), true);
  assert.equal(isArchived(new Date('2021-03-31')), false);
});

test('cleanBody strips the title heading and rewrites images', () => {
  const md = '# Title\n\nText\n\n[![a](../filer/krottler.com/axel/wp-content/uploads/2025/01/x-1024x662.png)](../filer/krottler.com/axel/wp-content/uploads/2025/01/x.png)\n\n![](../filer/krottler.com/axel/wp-content/uploads/2011/07/y.jpeg "y")\n';
  const { body, images } = cleanBody(md, 'Title', (p) => p);
  assert.ok(!body.includes('# Title'));
  assert.ok(body.includes('![a](../../assets/posts/2025/01/x-1024x662.png)'));
  assert.ok(!body.includes('](../filer'));
  assert.ok(!body.includes('[!['));
  assert.deepEqual(images, ['2025/01/x-1024x662.png', '2011/07/y.jpeg']);
});

test('cleanBody turns iframes into links', () => {
  const { body } = cleanBody('<iframe src="https://www.youtube.com/embed/x"></iframe>', 'T', (p) => p);
  assert.ok(body.includes('[Video](https://www.youtube.com/embed/x)'));
  assert.ok(!body.includes('<iframe'));
});

test('preferOriginal picks the unsized file when it exists', () => {
  const have = new Set(['2025/01/x.png']);
  assert.equal(preferOriginal('2025/01/x-1024x662.png', (p) => have.has(p)), '2025/01/x.png');
  assert.equal(preferOriginal('2023/08/OKR-1024x526.png', () => false), '2023/08/OKR-1024x526.png');
});

test('detectLang', () => {
  assert.equal(detectLang('Super Bowl-reklamer är de bästa och här är en'), 'sv');
  assert.equal(detectLang('In this blog post I will talk about OKR'), 'en');
  assert.equal(detectLang('Bill Gates sparar till en Lamborghini'), 'sv');
  assert.equal(detectLang('Twitters startsida uppdaterad'), 'sv');
});
