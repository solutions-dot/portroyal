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

/* walls cut from one picture, each tiled to its own size, merge into one draw and sample as before (16 December 2026: Eventide's 41 plaster walls) */
test('pieces of one picture tiled apart merge into one mesh with the tiling baked in', () => {
  const g = new THREE.Group(), base = new THREE.Texture(); base.wrapS = base.wrapT = THREE.RepeatWrapping;
  const uvs = [];
  for (let i = 0; i < 3; i++) { const t = base.clone(); t.repeat.set(i + 1, 1); const m = new THREE.MeshStandardMaterial({ map: t, color: i === 2 ? 0xff0000 : 0xffffff });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); w.position.x = i * 2; g.add(w); t.updateMatrix(); uvs.push(t.matrix.clone()); }
  batchStill(g);
  const meshes = []; g.traverse((o) => { if (o.isMesh) meshes.push(o); });
  assert.equal(meshes.length, 1, 'one mesh for the three walls');
  const m = meshes[0], map = m.material.map;
  assert.equal(map.repeat.x, 1, 'drawn with an untiled copy'); assert.equal(map.source, base.source, 'of the same picture');
  const uv = m.geometry.attributes.uv, xs = []; for (let i = 0; i < uv.count; i++) xs.push(uv.getX(i));
  assert.ok(Math.max(...xs) > 2.9, 'the widest tiling is baked into its uv (u reaches 3)');
});
