/* engine/batch.js: a part kept apart (userData.noBatch) that hangs from a mesh the merge folds in must stay, in the same place (15 December 2026:
   Air Jamaica's dial needles hung from the instrument panel, and when the panel was merged they were removed with it). */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0);
const { batchStill } = await import('../engine/batch.js');

test('a kept-apart child of a merged mesh survives the merge where it was', () => {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial();
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); panel.position.set(1, 2, 3); panel.rotation.y = 0.7; g.add(panel);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); wall.position.x = 3; g.add(wall);
  const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.05), new THREE.MeshBasicMaterial()); needle.position.z = 0.004; needle.userData.noBatch = true; panel.add(needle);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), mat); panel.add(knob);   /* a still child: merged with the rest */
  g.updateMatrixWorld(true); const at = needle.getWorldPosition(new THREE.Vector3());
  batchStill(g); g.updateMatrixWorld(true);
  let found = false, panelLeft = false; g.traverse((o) => { if (o === needle) found = true; if (o === panel) panelLeft = true; });
  assert.ok(found, 'the needle is still in the place');
  assert.ok(!panelLeft, 'the panel itself was merged');
  assert.ok(needle.getWorldPosition(new THREE.Vector3()).distanceTo(at) < 1e-6, 'in the same place');
});
