import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { embedLink } from '../scripts/restore-embeds.mjs';

test('embedLink maps players to normal pages', () => {
  assert.equal(embedLink('https://www.youtube.com/embed/3mLqWhTPqVI?feature=oembed', 'The Volvo XC60: Walkaround'),
    '[The Volvo XC60: Walkaround](https://www.youtube.com/watch?v=3mLqWhTPqVI) (YouTube)');
  assert.equal(embedLink('https://player.vimeo.com/video/123?title=0', ''), '[Video](https://vimeo.com/123) (Vimeo)');
  assert.equal(embedLink('https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F99&amp;auto_play=false', 'X'),
    '[X](https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F99) (SoundCloud)');
  assert.equal(embedLink('https://embed.spotify.com/?uri=spotify:album:abc', ''), '[Listen](https://open.spotify.com/album/abc) (Spotify)');
});

test('no post body is empty', () => {
  const dir = new URL('../src/content/posts/', import.meta.url).pathname;
  const empty = readdirSync(dir).filter((f) => {
    const body = readFileSync(dir + f, 'utf8').split(/^---$/m).slice(2).join('---');
    return body.trim().length === 0;
  });
  assert.deepEqual(empty, []);
});
