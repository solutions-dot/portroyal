/* engine/lookshot.js `cast`: the person a look scene names does the thing (docs/CAST_MOTION.md, "Actions are really done"), then settles. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLookShot } from '../engine/lookshot.js';

const rig = () => {
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100); let f = 50;
  const LS = createLookShot({ camera, fov: () => 50, setFov: (v) => { f = v; }, home: () => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion() }) });
  return LS;
};
const ctl = (ships) => { const log = []; return { log, get: (c) => (ships.includes(c) ? {} : null), play: (c, once) => log.push(c ? (once ? 'once ' : '') + c : 'rest'), rest() { log.push('rest'); } }; };
const run = (LS, s) => { for (let i = 0; i < s * 30; i++) LS.tick(1 / 30); };

test('a cast person does the thing when the action starts, another on their line, and both settle when the camera is back', async () => {
  const LS = rig(), gran = ctl(['PickUp']), boy = ctl(['Point']), body = { userData: { anim: boy } };
  const done = LS.play({ view: { p: [0, 1, 2], look: [0, 1, 0] }, lines: ['Grandmother lifts the cloth.', 'The boy points.'], cast: [{ body: gran, clip: 'PickUp', once: true }, { body, clip: 'Point', line: 1 }, { body: gran, clip: 'Fly' }] });
  run(LS, 1.2); assert.deepEqual(gran.log, ['once PickUp'], 'the cast clip starts with the action; a clip the game lacks is skipped'); assert.deepEqual(boy.log, []);
  run(LS, 6); await done; assert.deepEqual(boy.log, ['Point'], 'the second person acts when their line shows');
  const back = LS.back(); run(LS, 2); await back; assert.equal(gran.log.at(-1), 'rest'); assert.equal(boy.log.at(-1), 'rest', 'both settle on their idle');
});

test('a cancelled look puts the cast back too', () => {
  const LS = rig(), gran = ctl(['PickUp']); LS.play({ view: { p: [0, 1, 2], look: [0, 1, 0] }, lines: ['x'], cast: [{ body: gran, clip: 'PickUp' }] }); run(LS, 1.2); LS.cancel();
  assert.deepEqual(gran.log, ['PickUp', 'rest']);
});

/* owner, 29 November 2026: the zemi look "seems to be spinning me around". A look eased back to wherever the player faced before it; now the player is
   turned to face the thing they looked at, so the camera comes straight back. */
test('after a look the player faces the thing they looked at', async () => {
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100); let got = null;
  const LS = createLookShot({ camera, fov: () => 50, setFov: () => {}, level: (face) => { got = face; }, home: () => ({ pos: new THREE.Vector3(0, 1.6, 0), quat: new THREE.Quaternion() }) });
  const done = LS.play({ view: { p: [3, 1.4, -3], look: [5, 0.5, -5] }, lines: [] }); run(LS, 4); await done;
  const back = LS.back(); run(LS, 2); await back;
  assert.ok(got && Math.abs(got.yaw - Math.atan2(-5, 5)) < 1e-9, 'yaw toward (5, -5) from (0, 0): ' + (got && got.yaw));
});

test('a view with span keeps that width on a tall screen, and a view without it keeps its own lens', async () => {
  const { lensOf } = await import('../engine/lookshot.js');
  assert.equal(lensOf({ fov: 40 }, 0.5625), 40, 'no span: the lens is the view\'s own');
  assert.equal(lensOf({ fov: 56, span: 62 }, 16 / 9), 56, 'wide screen: the view already holds the span');
  const tall = lensOf({ fov: 40, span: 50 }, 0.5625), h = 2 * Math.atan(Math.tan((tall * Math.PI) / 360) * 0.5625) * 180 / Math.PI;
  assert.ok(Math.abs(h - 50) < 0.01, 'tall screen: the lens opens until the width is 50 degrees');
  assert.equal(lensOf({ fov: 40, span: 120 }, 0.5625), 80, 'never wider than 80 degrees');
});
