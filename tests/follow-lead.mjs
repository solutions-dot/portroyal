/* A leader whose path runs through where you stand walks round you, a little each frame: never through you, never a jump (Windrush, 30 November 2026;
   review of PR 213: Iris's path with the player still at (-0.5, -0.7) made her jump 1.8 m in one frame) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lead, tick } from '../engine/follow.js';

test('a leader goes round a player who stands on the path, without jumping', () => {
  const path = [[-3.7, -0.4], [-1.5, -0.7], [0.45, -0.7], [2.35, -0.7], [2.55, 0.6], [2.5, 3.6], [2.5, 6.6]];
  const n = { x: -3.7, z: -0.4, m: { position: { x: -3.7, z: -0.4 }, rotation: { y: 0 }, scale: { y: 1 }, userData: {} } };
  lead(n, path, { walk: 0.85, side: 0, run: false, wait: 50, resume: 40 });
  const W = { px: -0.5, pz: -0.7, walls: [], others: [] };
  let px = n.x, pz = n.z, maxStep = 0, minGap = 9, passed = false;
  for (let i = 0; i < 60 * 30; i++) {
    tick(n, 1 / 60, W);
    maxStep = Math.max(maxStep, Math.hypot(n.x - px, n.z - pz)); px = n.x; pz = n.z;
    minGap = Math.min(minGap, Math.hypot(n.x - W.px, n.z - W.pz));
    if (n.x > 1.5) passed = true;
  }
  assert.ok(passed, 'the leader got past the player (x ' + n.x.toFixed(2) + ')');
  assert.ok(maxStep < 0.12, 'largest step in one frame ' + maxStep.toFixed(3) + ' m');
  assert.ok(minGap > 0.8, 'closest to the player ' + minGap.toFixed(2) + ' m');
});
