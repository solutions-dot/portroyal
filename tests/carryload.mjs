/* engine/carryload.js: a carried load is put down and taken up with the bend, never switched on or off in mid-air (owner, 28 November 2026).
   Real three.js objects: a person with hands that go down and forward and come back up like the PickUp clip, a basket carried on the head. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Bone, Mesh, BoxGeometry, Vector3 } from 'three';
import { carryLoad } from '../engine/carryload.js';
import { createAmbient, ambientCheck } from '../engine/ambient.js';

const HEAD_Y = 1.6, PB = 0.5;
const wp = (o) => o.getWorldPosition(new Vector3());
function basket() { const g = new Group(); g.add(new Mesh(new BoxGeometry(0.4, 0.3, 0.4).translate(0, 0.15, 0))); return g; }   /* origin at the base, like hamper() */

/* a person standing on the ground at (x, z) in a place group, carrying a basket on the head as hold() makes it: bone > wrap (scaled) > basket */
function carrier(x = 0, z = 0, ry = 0) {
  const host = new Group(), m = new Group(), hips = new Bone(), spine = new Bone(), neck = new Bone(), head = new Bone(), L = new Bone(), R = new Bone();
  hips.name = 'mixamorigHips'; head.name = 'mixamorigHead'; L.name = 'mixamorigLeftHand'; R.name = 'mixamorigRightHand';
  m.add(hips); hips.add(spine); spine.add(neck); neck.add(head); m.add(L); m.add(R); head.position.y = HEAD_Y; m.position.set(x, 0, z); m.rotation.y = ry; m.userData.ground = 0; host.add(m);
  const wrap = new Group(), obj = basket(); head.add(wrap); wrap.position.set(0, 0.06, 0.02); wrap.scale.setScalar(0.9); wrap.add(obj); obj.position.set(0, 0.01, 0);
  const n = { id: 'c', x, z, m, ctl: null };
  /* the hands at p of the bend: up at the sides, down and forward at the bottom (PB), up again; the head dips with them */
  const pose = (p) => { const d = p <= PB ? p / PB : Math.max(0, 1 - (p - PB) / (1 - PB)), y = 1.0 - 0.85 * d, f = 0.2 + 0.45 * d;
    for (const [b, sx] of [[L, -0.12], [R, 0.12]]) b.position.set(sx, y, f); head.position.set(0, HEAD_Y - 0.9 * d, 0.5 * d); m.updateMatrixWorld(true); };
  return { host, m, n, obj, pose, hands: () => wp(L).add(wp(R)).multiplyScalar(0.5) };
}
/* all the objects in the place that show a load right now: the carried one and any copy on the ground */
const shown = (c) => [c.obj, ...c.host.children.filter((o) => o !== c.m)].filter((o) => o.visible);
const at = (o) => wp(o);

/* one bend, frame by frame, as engine/ambient.js drives it: start, then land once at the bottom, step every frame, end. Returns what was seen. */
function bend(c, rig, carryingAfter, N = 240) {
  const log = []; rig.hand.start(c.n, carryingAfter); let landed = false;
  for (let i = 0; i <= N; i++) { const p = (i / N) * 0.95; c.pose(p);
    if (!landed && p >= PB) { const before = shown(c); log.push({ swap: true, before: before.map(at), count: before.length }); rig.hand.land(c.n, carryingAfter); landed = true; const after = shown(c); log[log.length - 1].after = after.map(at); log[log.length - 1].afterCount = after.length; }
    rig.hand.step(c.n, p, PB); const s = shown(c); log.push({ p, count: s.length, pos: s.length ? at(s[0]) : null, hands: c.hands() }); }
  rig.hand.end(c.n); return log;
}
const frames = (log) => log.filter((l) => !l.swap);
const maxStep = (log) => { let w = 0; const f = frames(log); for (let i = 1; i < f.length; i++) w = Math.max(w, f[i].pos.distanceTo(f[i - 1].pos)); return w; };

test('put down: the load goes down with the hands, lands on the ground and stays there', () => {
  const c = carrier(), rig = carryLoad({ obj: c.obj, make: basket }); rig.show(c.n, true); c.pose(0);
  const start = at(c.obj), log = bend(c, rig, false);
  assert.ok(start.y > 1.5, 'it starts up on the head: ' + start.y);
  assert.ok(frames(log).every((l) => l.count === 1), 'one object shows the load in every frame (never none, never two)');
  const sw = log.find((l) => l.swap); assert.equal(sw.count, 1); assert.equal(sw.afterCount, 1);
  assert.ok(sw.before[0].distanceTo(sw.after[0]) < 0.02, 'the copy takes over in the very place the load reached: ' + sw.before[0].distanceTo(sw.after[0]));
  assert.ok(maxStep(log) < 0.06, 'the load never jumps (largest step in one frame: ' + maxStep(log).toFixed(3) + ' m)');
  const bottom = frames(log).filter((l) => l.p <= PB).pop(), expect = bottom.hands.clone(); expect.y -= 0.15 * 0.9;
  assert.ok(bottom.pos.distanceTo(expect) < 0.2, 'at the bottom of the bend the load is in the hands, not in the air: ' + bottom.pos.distanceTo(expect).toFixed(2));
  assert.equal(c.obj.visible, false); assert.ok(c.obj.position.equals(c.obj.position.clone().set(0, 0.01, 0)), 'the carried load is back where the game put it, ready for the next time');
  const pile = rig.pile(); assert.equal(pile.length, 1); assert.equal(pile[0].visible, true, 'the load stays on the ground');
  const g = at(pile[0]); assert.ok(Math.abs(g.y) < 0.01, 'on the ground, not in it or over it: ' + g.y); assert.ok(g.z > 0.4 && g.z < 1.0, 'ahead of the feet, where the hands reach: ' + g.z);
  assert.ok(Math.abs(pile[0].getWorldScale(new Vector3()).x - 0.9) < 1e-6, 'a copy is the size of the load that was carried');
  for (let i = 0; i < 30; i++) c.pose(0); assert.equal(pile[0].visible, true);
});

test('take up: the load stands on the ground, rises between the hands and ends exactly where the game first held it', () => {
  const c = carrier(), rig = carryLoad({ obj: c.obj, make: basket }); rig.show(c.n, true); c.pose(0);
  const carried = at(c.obj); rig.show(c.n, false);
  const log = bend(c, rig, true);
  assert.ok(frames(log).every((l) => l.count === 1), 'one object shows the load in every frame');
  assert.ok(maxStep(log) < 0.06, 'the load never jumps (largest step ' + maxStep(log).toFixed(3) + ' m)');
  const first = frames(log)[0].pos; assert.ok(Math.abs(first.y) < 0.01 && first.z > 0.4, 'it waits on the ground ahead of them: ' + first.toArray().map((v) => v.toFixed(2)));
  const bottom = frames(log).filter((l) => l.p <= PB).pop(); assert.equal(bottom.count, 1);
  assert.equal(c.obj.visible, true); const now = at(c.obj); c.pose(0); assert.ok(at(c.obj).distanceTo(carried) < 1e-6, 'the carried load is back on the head exactly: ' + at(c.obj).distanceTo(carried));
  assert.equal(shown(c).length, 1, 'and the ground copy is put away');
});

test('the pile has six places; a seventh load takes the oldest, and nothing is lost on the way', () => {
  const c = carrier(), rig = carryLoad({ obj: c.obj, make: basket }); rig.show(c.n, true);
  for (let i = 0; i < 9; i++) { c.pose(0); rig.show(c.n, true); bend(c, rig, false); }
  const pile = rig.pile(); assert.equal(pile.length, 6); assert.ok(pile.every((g) => g.visible), 'six loads lie on the ground');
  assert.equal(c.host.children.filter((o) => o !== c.m).length, 6, 'no copy is left hidden or lost');
  const spots = new Set(pile.map((g) => at(g).toArray().map((v) => v.toFixed(2)).join())); assert.equal(spots.size, 6, 'each in its own place');
});

test('a person with no hands (a stand-in body) still puts the load down, straight down', () => {
  const c = carrier(); c.m.remove(c.m.getObjectByName('mixamorigLeftHand')); c.m.remove(c.m.getObjectByName('mixamorigRightHand'));
  const rig = carryLoad({ obj: c.obj, make: basket }); rig.show(c.n, true); const log = bend(c, rig, false);
  assert.ok(frames(log).every((l) => l.count === 1)); assert.equal(rig.pile().length, 1); assert.ok(Math.abs(at(rig.pile()[0]).y) < 0.01);
});

test('rig.put places a load at once, for a person with no bend clip', () => {
  const c = carrier(), rig = carryLoad({ obj: c.obj, make: basket }); rig.show(c.n, true); rig.show(c.n, false); rig.put(c.n);
  assert.equal(rig.pile().length, 1); assert.equal(shown(c).length, 1); assert.equal(c.obj.visible, false);
});

/* ---- the engine runs the hooks in the right order for a real errand (the fake bodies of tests/ambient.mjs, with a PickUp clip) ---- */
const DUR = { Idle: 16.6, Walk: 1.03, WalkM: 1.03, CarryHeadWalk: 1.1, CarryHeadIdle: 8, PickUp: 9.6, LookAround: 6.3, HeadTurn: 2.5 };
function fakeBody() {
  const m = new Group(), hips = new Bone(), spine = new Bone(), neck = new Bone(), head = new Bone(); hips.name = 'mixamorigHips'; spine.name = 'mixamorigSpine'; neck.name = 'mixamorigNeck'; head.name = 'mixamorigHead';
  hips.position.y = 0.9; m.add(hips); hips.add(spine); spine.add(neck); neck.add(head); const acts = {}, mk = (name) => ({ name, time: 0, timeScale: 1, getClip: () => ({ name, duration: DUR[name] || 4 }) });
  const ctl = { played: [], mx: { update() {} }, tick() {}, get(n) { return DUR[n] ? acts[n] || (acts[n] = mk(n)) : null; }, play(n, once) { const a = n ? this.get(n) : this.base; if (!a || a === this.cur) return; a.time = 0; this.cur = a; this.played.push(n); }, pace(v) { this.cur.timeScale = v * this.cur.getClip().duration / 1.3; } };
  ctl.base = ctl.get('Idle'); ctl.cur = ctl.base; m.userData.anim = ctl; return m;
}
test('engine/ambient.js starts, lands and ends the hand once at each end of a carrier\'s trip, and steps it only during the bend', () => {
  const life = createAmbient({ bounds: { x0: 0, z0: 0, x1: 30, z1: 10 }, walls: [], blocked: () => false, keepOff: [], seed: 3, stride: () => 1.3 });
  const calls = [], m = fakeBody(); m.position.set(2, 0, 5); const n = { id: 'w', x: 2, z: 5, m, ctl: m.userData.anim };
  const hand = { start: (_, c) => calls.push('start:' + c), land: (_, c) => calls.push('land:' + c), step: (_, p, pb) => { calls.push('step'); assert.ok(p >= 0 && p <= 1 && pb > 0 && pb < 1, 'p ' + p + ' pb ' + pb); }, end: () => calls.push('end') };
  life.add(n, { kind: 'work', between: [[2, 5], [20, 5]], walk: 'CarryHeadWalk', idle: 'CarryHeadIdle', back: 'Walk', wait: [1, 2], hand, show: () => calls.push('show') });
  for (let f = 0; f < 60 * 80; f++) { life.tick(1 / 60, { px: 1e3, pz: 1e3 }); if (calls.filter((c) => c === 'end').length >= 2) break; }
  const seq = calls.filter((c) => c !== 'step' && c !== 'show').join(' ');
  assert.match(seq, /^start:false land:false end start:true land:true end/, 'put down at the far end, then take up at the near end: ' + seq);
  const between = calls.join(' ').split(/start:\w+/).slice(1); assert.ok(between.every((s) => /^( step)+ land:\w+( step)+ end/.test(s) || /land/.test(s)), 'steps come between start and end: ' + calls.join(' ').slice(0, 200));
});

test('the ambient check reports a carrier whose load is only switched on and off, and passes one that has a hand', () => {
  const run = (spec) => { const life = createAmbient({ bounds: { x0: 0, z0: 0, x1: 30, z1: 10 }, walls: [], blocked: () => false, keepOff: [], seed: 3, stride: () => 1.3 }); const m = fakeBody(); m.position.set(2, 0, 5);
    life.add({ id: 'w', x: 2, z: 5, m, ctl: m.userData.anim }, { kind: 'work', between: [[2, 5], [20, 5]], walk: 'Walk', idle: 'Idle', ...spec }); return ambientCheck(life, { seconds: 1, start: [25, 2] }).lines.join('\n'); };
  assert.match(run({ show: () => {} }), /vanishes at the bottom of the bend/);
  assert.doesNotMatch(run({ show: () => {}, hand: { start() {}, step() {}, land() {}, end() {} } }), /vanishes/);
});
