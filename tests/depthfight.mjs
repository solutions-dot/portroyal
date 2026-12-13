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
