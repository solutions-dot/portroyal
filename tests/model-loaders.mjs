/* a model loader a game imports is also called (owner, 29 November 2026: "the donkey is invisible in edinburgh castle game ... but his backpack is").
   The startup work on 28 November removed the Mad Master game's `await loadBeasts(['mule', 'cow'])` and left the import: every mule was built with an
   empty body, so only its bags and harness showed, and no check noticed. A game that imports one of these and never calls it fails here. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const LOADERS = ['loadBeasts', 'loadMule', 'loadDog', 'loadCars', 'loadFlora'];
test('every model loader a game imports is called', () => {
  const bad = [];
  for (const g of readdirSync('games').filter((d) => !d.startsWith('_'))) {
    let dir; try { dir = readdirSync(`games/${g}/src`); } catch { continue; }
    for (const f of dir.filter((x) => x.endsWith('.js'))) {
      const src = readFileSync(`games/${g}/src/${f}`, 'utf8');
      for (const fn of LOADERS) {
        const imp = new RegExp(`import\\s*\\{[^}]*\\b${fn}\\b[^}]*\\}\\s*from`).test(src);
        if (imp && !new RegExp(`\\b${fn}\\s*\\(`).test(src)) bad.push(`${g}/src/${f} imports ${fn} but never calls it, so what it loads is never there`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
