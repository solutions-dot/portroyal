/* every picture a game's end screen asks for (recap/<name>.jpg in its content) is a file in its site folder (audit, 6 December 2026:
   The Pirates of Negril asked for three that were not there, so its end screen showed broken pictures and the page logged three 404s) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

test('recap pictures: every recap/ image a game names exists in its site folder', () => {
  const missing = [];
  for (const g of readdirSync('games').filter((x) => !x.startsWith('_') && existsSync(`games/${x}/src`))) {
    for (const f of readdirSync(`games/${g}/src`).filter((x) => x.endsWith('.js'))) {
      for (const m of readFileSync(`games/${g}/src/${f}`, 'utf8').matchAll(/recap\/[A-Za-z0-9_-]+\.(?:jpg|png|webp)/g)) {
        if (!existsSync(`games/${g}/site/${m[0]}`)) missing.push(`${g}: ${m[0]}`);
      }
    }
  }
  assert.deepEqual([...new Set(missing)], [], 'end-screen pictures with no file');
});
