/* Every game's end screen shows pictures, not only icons (owner, 14 December 2026: "all games should have pictures (standardise!)"). Each item
   on the shared end screen (engine/recap.js addRecap) is a { icon, label, page, img } object; this checks every game lists at least two, that
   each one names a picture (img: 'recap/<name>.jpg'), and that the picture is in the game's site folder. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

test('every end-screen item has a picture, and the picture is there', () => {
  const games = readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/src/main.js`));
  assert.ok(games.length >= 20, 'the games are found');
  for (const g of games) {
    const src = readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    const items = src.match(/\{\s*icon:\s*['"][^}]*?\blabel:[^}]*?\bpage:[^}]*\}/g) || [];
    assert.ok(items.length >= 2, `${g}: no end-screen items found (engine/recap.js addRecap)`);
    for (const it of items) {
      const img = it.match(/\bimg:\s*['"]([^'"]+)['"]/);
      const label = (it.match(/\blabel:\s*['"]([^'"]+)['"]/) || [])[1];
      assert.ok(img, `${g}: the end-screen item "${label}" has no picture (add img: 'recap/<name>.jpg')`);
      assert.ok(existsSync(`games/${g}/site/${img[1]}`), `${g}: the picture ${img[1]} for "${label}" is missing`);
    }
  }
});
