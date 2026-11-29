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
