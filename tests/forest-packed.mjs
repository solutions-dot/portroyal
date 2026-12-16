/* engine/forest.js packs a whole forest on a phone (16 December 2026, the phone performance pass): one draw per plant part and detail level, filled each
   frame with only the plants in view, each at the level its distance asks for. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { packedForest } from '../engine/forest.js';

function forest() {
  const parent = new THREE.Group(), geo = new THREE.BoxGeometry(1, 1, 1), mat = new THREE.MeshStandardMaterial();
  const levels = [{ dist: 0, parts: [{ geo, mat, name: 'near' }] }, { dist: 40, parts: [{ geo, mat, name: 'far' }] }];
  const spots = [{ x: 0, y: 0, z: -10 }, { x: 0, y: 0, z: -80 }, { x: 0, y: 0, z: 20 }];   /* near and ahead, far and ahead, behind the camera */
  const F = packedForest(parent, levels, spots, { name: 'test', shadow: false, place: (p, m) => m.makeTranslation(p.x, p.y, p.z) });
  const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 500); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return { F, cam, parent };
}
const draw = (F, cam, frame) => { const r = { info: { render: { frame } } }; const ims = []; F.root.traverse((o) => { if (o.isInstancedMesh) ims.push(o); }); for (const im of ims) im.onBeforeRender(r, null, cam); return ims; };

test('a packed forest is one mesh per part and level, never one per plant', () => {
  const { F } = forest(); let n = 0; F.root.traverse((o) => { if (o.isInstancedMesh) n++; }); assert.equal(n, 2);
});
test('each frame draws only the plants in view, near ones in full and far ones at the far level', () => {
  const { F, cam } = forest(); const [near, far] = draw(F, cam, 1);
  assert.equal(near.count, 1, 'one near plant ahead'); assert.equal(far.count, 1, 'one far plant ahead; the plant behind the camera is left out');
  const m = new THREE.Matrix4(); near.getMatrixAt(0, m); assert.equal(m.elements[14], -10, 'the near level holds the near plant');
  far.getMatrixAt(0, m); assert.equal(m.elements[14], -80, 'the far level holds the far plant');
});
test('a level with no plant in view keeps a plant of no size, so it is asked again next frame', () => {
  const { F, cam } = forest(); cam.rotation.y = Math.PI; cam.updateMatrixWorld(); const [near, far] = draw(F, cam, 1);
  assert.equal(near.count, 1, 'the near plant behind is now in view'); assert.equal(far.count, 1, 'the far level keeps its empty place');
  const m = new THREE.Matrix4(); far.getMatrixAt(0, m); assert.equal(m.elements[0], 0, 'a plant of no size');
});
