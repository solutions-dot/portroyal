/* after a look the view comes back level (owner, 29 November 2026: "the look feature that focuses the camera.. needs to ensure it defaults to the standard
   camera position after the task is complete.. there are instances via xamyca where it still looks down after a task") */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createLookAssist } from '../engine/lookassist.js';

test('the look assist levels the view it tilted once nothing is in reach', () => {
  const A = createLookAssist({ delay: 0 }), S = { x: 0, z: 1.4, yaw: 0, pitch: 0 };
  for (let i = 0; i < 200; i++) A.tick(S, { x: 0, y: 0.1, z: 0 }, 1 / 30, 5000 + i * 33, { eye: 1.4 });   /* a cassava on the ground in front */
  assert.ok(S.pitch < -0.2, 'it tilted down toward the thing');
  for (let i = 0; i < 300; i++) A.tick(S, null, 1 / 30, 20000 + i * 33);   /* the task is done */
  assert.equal(S.pitch, 0);
});
test('a view the player chose is left alone', () => {
  const A = createLookAssist({ delay: 0 }), S = { x: 0, z: 3, yaw: 0, pitch: -0.4 };
  A.touch(1000); for (let i = 0; i < 100; i++) A.tick(S, null, 1 / 30, 3000 + i * 33);
  assert.equal(S.pitch, -0.4);
});
test('every game tells its look scene how to level the view', () => {
  const bad = [];
  for (const g of readdirSync('games').filter((d) => !d.startsWith('_'))) {
    let src; try { src = readFileSync(`games/${g}/src/main.js`, 'utf8'); } catch { continue; }
    const m = src.match(/(createLookShot|makeLooks)\(\{/); if (!m) continue;
    if (!/level:\s*\(\s*\w*\s*\)\s*=>/.test(src.slice(m.index, m.index + 3000))) bad.push(`${g}: ${m[1]} has no level()`);
  }
  assert.deepEqual(bad, []);
});
