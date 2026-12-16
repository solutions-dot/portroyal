/* engine/depthfight.js: two faces in one plane are found at any angle (owner, 13 December 2026: "check your model or scene for z-fighting"). */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { findFights, settleFights } from '../engine/depthfight.js';

const mat = () => new THREE.MeshBasicMaterial();
function rugOnFloor({ turn = 0, lift = 0, tilt = 0 } = {}) {
  const root = new THREE.Group(), g = new THREE.Group(); g.rotation.set(tilt, turn, 0); root.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), mat()); floor.rotation.x = -Math.PI / 2; floor.name = 'floor'; g.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), mat()); rug.rotation.x = -Math.PI / 2; rug.position.y = lift; rug.name = 'rug'; g.add(rug);
  return root;
}
test('a rug laid on a floor square to the axes fights', () => { assert.equal(findFights(rugOnFloor()).length, 1); });
test('a rug and floor turned at an angle still fight (they were missed before)', () => {
  assert.equal(findFights(rugOnFloor({ turn: 0.6 })).length, 1);
  assert.equal(findFights(rugOnFloor({ turn: 0.4, tilt: 0.35 })).length, 1);   /* a patch on a sloped roof */
});
test('a rug 3 cm above the floor does not fight', () => { assert.equal(findFights(rugOnFloor({ turn: 0.6, lift: 0.03 })).length, 0); });
test('settling a turned pair lifts the rug and leaves nothing fighting', () => {
  const root = rugOnFloor({ turn: 0.6 }); assert.ok(settleFights(root) >= 1); assert.equal(findFights(root).length, 0);
  let rug; root.traverse((o) => { if (o.name === 'rug') rug = o; }); assert.ok(rug.material.polygonOffset);
});
test('two walls back to back (facing opposite ways) are not a fight', () => {
  const root = new THREE.Group();
  const a = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat()), b = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat()); b.rotation.y = Math.PI;
  root.add(a, b); root.rotation.y = 0.7; assert.equal(findFights(root).length, 0);
});
/* a flight of steps of one material, each a little taller than the last and overlapping it, used to climb one offset step per step (Eventide's stair,
   16 December 2026: 14 steps, 14 materials, 14 draws). Faces cut from one material are two-coloured now: the whole flight needs one step. */
test('a flight of steps of one material needs only one offset step', () => {
  const root = new THREE.Group(), m = new THREE.MeshStandardMaterial();
  for (let i = 0; i < 14; i++) { const h = (i + 1) * 0.2, b = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, 0.31), m); b.position.set(0, h / 2, i * 0.3); root.add(b); }
  settleFights(root); assert.equal(findFights(root).length, 0, 'nothing fights');
  const steps = new Set(); root.traverse((o) => { if (o.isMesh) steps.add(o.material.polygonOffset ? o.material.polygonOffsetUnits : 0); });
  assert.ok(steps.size <= 2, `at most two steps of offset (found ${[...steps].join(', ')})`);
});
test('a poster of another material still sits over the wall it is on', () => {
  const root = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial()); wall.name = 'wall'; root.add(wall);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial()); poster.name = 'poster'; root.add(poster);
  settleFights(root); assert.ok(poster.material.polygonOffset && !wall.material.polygonOffset, 'the smaller one, the poster, is lifted');
});
