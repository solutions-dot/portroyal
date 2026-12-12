/* A leader whose path runs through where you stand walks round you, a little each frame: never through you, never a jump (Windrush, 30 November 2026;
   review of PR 213: Iris's path with the player still at (-0.5, -0.7) made her jump 1.8 m in one frame) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { follow, lead, tick, guidedSpeed, goTo } from '../engine/follow.js';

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

for (const fps of [20, 60, 144]) test('sprinting behind a walking guide, stopping and resuming at ' + fps + ' fps', () => {
  const n = { x: 2, z: 0, m: { position: {}, rotation: { y: 0 }, scale: { y: 1 }, userData: {} } };
  lead(n, [[0, 0], [30, 0]], { side: 0, run: false, keepAhead: true, maxSpeed: 1.05, ahead: 2.1 });
  const p = { x: 0, z: 0 };
  for (let i = 0; i < fps * 20; i++) {
    if (i < fps * 5 || i > fps * 8) p.x += guidedSpeed([n], p, 1, 0, 3.6) / fps;
    tick(n, 1 / fps, { px: p.x, pz: 0 });
    assert.ok(n.x - p.x > 1.3);
  }
  assert.ok(p.x > 15);
  assert.equal(guidedSpeed([n], p, -1, 0, 3.6), 3.6);
  assert.equal(guidedSpeed([n], p, 0, 1, 3.6), 3.6);
});

test('a guide waits when the player backtracks and releases pace at the story stop', () => {
  const n = { x: 6, z: 0, m: { position: {}, rotation: { y: 0 }, scale: { y: 1 }, userData: {} } };
  lead(n, [[0, 0], [30, 0]], { side: 0, max: 8 });
  for (let i = 0; i < 120; i++) tick(n, 1 / 60, { px: 0, pz: 0 });
  assert.equal(n.x, 6);
  for (let i = 0; i < 180; i++) tick(n, 1 / 60, { px: 5, pz: 0 });
  assert.equal(guidedSpeed([n], { x: 7, z: 0 }, 1, 0, 3.6), 3.6);
});

test('a room guide leaving a close conversation continues to the next room', () => {
  const n = { x: .85, z: 0, m: { position: {}, rotation: { y: 0 }, scale: { y: 1 }, userData: {} } };
  goTo(n, 8, 0, { guide: true, speed: 1.25 });
  const p = { x: 0, z: 0 };
  for (let i = 0; i < 450 && n.fol; i++) {
    p.x += guidedSpeed([n], p, 1, 0, 3.6) / 60;
    tick(n, 1 / 60, { px: p.x, pz: 0 });
    assert.ok(n.x > p.x + .8);
  }
  assert.equal(n.x, 8);
  assert.equal(n.fol, null);
});

for (const path of [null, [[0, 0], [80, 0]]]) {
  test('sprint pickup and stop ' + (path ? 'on a trail' : 'in open ground'), () => {
    const clips = [];
    const n = { x: 0, z: 0, m: { position: {}, rotation: { y: 0 }, scale: { y: 1 }, userData: {} },
      ctl: { play: name => clips.push(name), pace() {}, get: name => name === 'RunSprint' ? {} : null } };
    follow(n, { path, gap: 2, side: 0 });
    const w = { px: 2, pz: 0, walls: [], others: [] };
    tick(n, .05, w);
    for (let i = 0; i < 60; i++) {
      w.px += .18;
      tick(n, .05, w);
      if (i === 8) assert.equal(n.clip, 'RunSprint');
    }
    assert.ok(w.px - n.x < 3.5);
    for (let i = 0; i < 60; i++) tick(n, .05, w);
    assert.ok(!n.running && w.px - n.x >= 1.4);
    assert.equal(clips.filter(c => c === 'RunSprint').length, 1);
  });
}
