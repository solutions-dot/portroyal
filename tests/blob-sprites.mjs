/* the soft shadow under each person and fire sprites are drawn through the shared engine pieces (16 December 2026, phone performance pass) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const games = readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/src`));
test('no game makes its own shadow patch under people (engine/blob.js draws them all in one call)', () => {
  for (const g of games) for (const f of readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js'))) {
    const s = readFileSync(`games/${g}/src/${f}`, 'utf8');
    assert.ok(!/BLOB_MAT\s*=\s*new THREE\.MeshBasicMaterial/.test(s), `${g}/${f} builds its own blob shadow: use blobUnder from engine/blob.js`);
  }
});
test('the shared fire draws its flames and smoke through engine/spritebatch.js', () => {
  assert.match(readFileSync('engine/blaze.js', 'utf8'), /spriteBatch\(\[\.\.\.fl, \.\.\.sm\]/);
});
