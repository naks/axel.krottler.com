import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const BASE = '/axel.krottler.com';
export const DIST = new URL('../dist/', import.meta.url).pathname;

export function read(rel) {
  return readFileSync(join(DIST, rel), 'utf8');
}
export function exists(rel) {
  return existsSync(join(DIST, rel));
}
export function htmlFiles(dir = DIST) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}
export function rootRefs(html) {
  return [...html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
}
