/* The story on a table (engine/ar.js, a prototype, 14 December 2026). These tests hold the pure parts: the address, the rig that maps the room to
   the world, the box that cuts the world, the camera picture's fit, the phone's turn, and that AR reaches every game through draw() and Watch
   mode, never through a game's own copy (CLAUDE.md rule 10). Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { arQuery, rigMatrix, boxPlanes, tableScale, coverFit, phoneTurn, TABLE, AR, arHolding, orbitStart, shakeOffset } from '../engine/ar.js';

test('the address asks for AR, and the film cut never has it', () => {
  for (const off of ['', '?watch', '?watch=film', '?arx=1', '?test=audit']) assert.equal(arQuery(off), null, `"${off}" is not AR`);
  assert.deepEqual(arQuery('?watch&ar'), { mode: 'auto', watch: true });
  assert.deepEqual(arQuery('?ar'), { mode: 'auto', watch: false }, 'a plain ?ar is sent on to Watch mode');
  for (const m of ['xr', 'window', 'preview']) assert.equal(arQuery('?watch&ar=' + m).mode, m);
  assert.equal(arQuery('?watch&ar=XR').mode, 'xr');
  assert.equal(arQuery('?watch&ar=nonsense').mode, 'auto');
  assert.equal(arQuery('?watch=film&ar'), null, 'the film is the plain story');
  assert.equal(AR.asked, null, 'outside a browser nothing is asked'); assert.equal(arHolding(), false, 'and Watch mode never waits');
});

test('the model fills the table, and zoom makes it bigger', () => {
  assert.ok(Math.abs(tableScale(22) * TABLE - 44) < 1e-9, 'a box 44 m across fills the table');
  assert.ok(tableScale(22, 2) < tableScale(22), 'zoom 2 shows the world bigger (fewer world metres for each table metre)');
  assert.ok(Number.isFinite(tableScale(22, 0)), 'zoom 0 never divides by nothing');
});

test('the walk-round view starts further back on a screen held upright', () => {
  assert.equal(orbitStart(1.6).dist, 0.85);
  assert.ok(orbitStart(0.46).dist > 1.2 && orbitStart(0.2).dist <= 1.6, 'a phone held upright stands back, but not out of the room');
});

test('the rig puts the story on the table spot, scaled and turned', () => {
  const focus = [38, 0.5, -3], anchor = [0.2, -0.4, -0.6], s = tableScale(22), M = rigMatrix(focus, anchor, s, 0.7);
  const w = new THREE.Vector3(...anchor).applyMatrix4(M);
  assert.ok(w.distanceTo(new THREE.Vector3(...focus)) < 1e-9, 'the table spot is the story spot');
  const step = new THREE.Vector3(anchor[0] + 0.1, anchor[1], anchor[2]).applyMatrix4(M);
  assert.ok(Math.abs(step.distanceTo(w) - 0.1 * s) < 1e-6, '10 cm on the table is 10 cm times the scale in the world');
  const up = new THREE.Vector3(anchor[0], anchor[1] + 0.1, anchor[2]).applyMatrix4(M);
  assert.ok(Math.abs(up.y - w.y - 0.1 * s) < 1e-6 && Math.abs(up.x - w.x) < 1e-9, 'up on the table is up in the world: the turn is round the upright only');
});

test('the box keeps what is inside it and cuts what is outside', () => {
  const focus = [10, 0, -5], P = boxPlanes(focus, 6, 2.5), keep = (x, y, z) => P.every((p) => p.distanceToPoint(new THREE.Vector3(x, y, z)) >= 0);
  assert.equal(P.length, 5, 'four walls and a roof cut');
  assert.ok(keep(10, 1, -5) && keep(15.9, 0, -10.9), 'inside, and just inside a corner');
  for (const p of [[16.1, 0, -5], [3.9, 0, -5], [10, 0, 1.1], [10, 0, -11.1], [10, 2.6, -5]]) assert.ok(!keep(...p), `cut: ${p}`);
  assert.equal(boxPlanes(focus, 6, null).length, 4, 'no roof cut outdoors');
});

test('the camera picture fills the screen and is never stretched', () => {
  const wide = coverFit(16 / 9, 9 / 19.5); assert.ok(wide.repeat[0] < 1 && wide.repeat[1] === 1, 'a wide picture on a tall phone: its sides are cut');
  assert.ok(Math.abs(wide.offset[0] - (1 - wide.repeat[0]) / 2) < 1e-12, 'and the middle is kept');
  const tall = coverFit(3 / 4, 16 / 9); assert.ok(tall.repeat[1] < 1 && tall.repeat[0] === 1, 'a tall picture on a wide screen: top and bottom are cut');
  assert.deepEqual(coverFit(0, 1), { repeat: [1, 1], offset: [0, 0] }, 'no picture yet: the whole of it');
});

test("the phone's tilt turns the view the usual way", () => {
  const f = (a, b, g, sc = 0) => new THREE.Vector3(0, 0, -1).applyQuaternion(phoneTurn(a, b, g, sc));
  const flat = f(0, 0, 0); assert.ok(flat.y < -0.99, 'a phone lying flat looks at the floor');
  const upright = f(0, 90, 0); assert.ok(Math.abs(upright.y) < 1e-6 && upright.z < -0.99, 'held upright it looks straight ahead');
  const turned = f(90, 90, 0); assert.ok(turned.x < -0.99, 'turned to the left it looks left');
});

test('AR reaches every game through the engine, not a game of its own', () => {
  const look = readFileSync('engine/look.js', 'utf8'), watch = readFileSync('engine/watch.js', 'utf8'), sky = readFileSync('engine/sky.js', 'utf8');
  assert.match(look, /if \(AR\.on\) return arDraw\(/, 'draw() hands the picture to engine/ar.js');
  assert.match(watch, /hooks\.ready\(\) \|\| arHolding\(\)/, 'Watch mode waits for the AR card');
  assert.match(watch, /searchParams\.delete\('ar'\)/, 'Play it yourself leaves AR behind (?ar would bring Watch mode back)');
  const ar = readFileSync('engine/ar.js', 'utf8');
  assert.match(ar, /!AR\.ready && !AR\.declined/, 'Watch mode waits until the chosen way has started, not only for the tap');
  assert.ok(ar.indexOf("session.addEventListener('end'") < ar.indexOf('requestReferenceSpace'), 'the session is tidied away even if it fails while starting');
  assert.match(sky, /userData\.sky = true/, 'the one sky is marked, so the table leaves it out');
  assert.match(readFileSync('games/_template/src/main.js', 'utf8'), /\bdraw\(renderer, scene, camera\)/, 'a new game draws through draw(), so it has AR from the start');
  for (const g of ['port-royal']) assert.doesNotMatch(readFileSync(`games/${g}/src/main.js`, 'utf8'), /immersive-ar|requestSession|clippingPlanes/, `${g} has no AR code of its own`);
});

test('play on the table: a tap on the town goes to the game, through the engine', () => {
  assert.deepEqual(arQuery('?ar'), { mode: 'auto', watch: false }, 'a plain ?ar plays, it is not sent to Watch mode');
  const ar = readFileSync('engine/ar.js', 'utf8'), pr = readFileSync('games/port-royal/src/main.js', 'utf8'), marks = readFileSync('engine/marks.js', 'utf8');
  assert.doesNotMatch(ar, /'&watch'/, 'no redirect to Watch mode');
  assert.match(ar, /HOOKS\.tap\(e\.clientX, e\.clientY, pickCam\(\)\)/, 'a tap is handed to the game with the table camera');
  assert.match(ar, /HOOKS\.tap && HOOKS\.started && HOOKS\.started\(\)/, 'the card waits until the game can play on the table and has started');
  assert.match(ar, /card\.hidden = true;/, 'the card starts hidden');
  assert.match(marks, /!WATCHING && !AR\.on && !!needed/, 'no talk bubble over a tiny head on the table');
  assert.match(pr, /tap: \(cx, cy, cam\) =>/, 'Port Royal plays on the table');
  assert.match(pr, /pickPerson\(cam, list, cx, cy\)/, 'and picks people with the camera it is given');
  assert.doesNotMatch(pr, /immersive-ar|requestSession|clippingPlanes|stopImmediatePropagation/, 'and has no AR code of its own');
});

test('the earthquake shakes the model by millimetres, and not at all when still', () => {
  for (let t = 0; t < 20; t += 0.013) {
    const o = shakeOffset(t, 1);
    assert.ok(Math.abs(o.x) <= 0.004 + 1e-9 && Math.abs(o.z) <= 0.004 + 1e-9 && Math.abs(o.y) <= 0.0015 + 1e-9, 'at most 4 mm sideways on the table');
    assert.ok(Math.abs(o.rx) <= 0.014 + 1e-9 && Math.abs(o.rz) <= 0.014 + 1e-9, 'and under a degree of tilt');
  }
  const z = shakeOffset(3.3, 0); assert.ok(Object.values(z).every((v) => v === 0), 'no shake, no movement');
  const big = shakeOffset(5, 9), one = shakeOffset(5, 1); assert.deepEqual(big, one, 'never more than a full shake');
});

test('the earthquake on the table: shake, buzz and the town before, through the engine', () => {
  const ar = readFileSync('engine/ar.js', 'utf8'), pr = readFileSync('games/port-royal/src/main.js', 'utf8');
  assert.match(ar, /'shake', 'lost'\]/, 'arSetup takes shake and lost');
  assert.match(ar, /navigator\.vibrate\(0\)/, 'the buzz is stopped when the shaking stops');
  assert.match(ar, /buzz\(0, 0\);\n  toolbar\(false\)/, 'and when real AR stops');
  assert.match(ar, /L\.before\(\);[\s\S]*finally \{[\s\S]*L\.after\(\)/, 'the town before is put back as it is now, even if drawing fails');
  assert.match(pr, /shake: \(\) => Q\.on \? Q\.shake \* \(sceneIsCalm\(\) \? 0 : reduceMotion \? 0\.15 : 1\)/, 'Port Royal gives the same shake the screen uses, small for reduced motion');
  assert.match(pr, /before: \(\) => sinkTown\(0, 0\), after: \(\) => sinkTown\(0, 1\)/, 'and the street as it stood and as it is now');
  assert.match(pr, /lost: \(\) => \(Q\.ruin/, 'only once the town has gone under');
});

test("the game's sea height reaches the table", () => {
  const ar = readFileSync('engine/ar.js', 'utf8');
  assert.match(ar, /function storyAt[\s\S]{0,400}sea: f && typeof f\.sea === 'number'/, 'storyAt keeps sea, so the water block shows at the cut edge');
});
