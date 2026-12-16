/* engine/joinbody.js joins a body's face pieces that carry the same shape keys (16 December 2026, the phone performance pass): the joined face must keep
   every piece's mouth and blink shapes over its own points, follow the face's settings each frame, and leave the teeth apart. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { joinBody, splitBody } from '../engine/joinbody.js';

function body() {
  const root = new THREE.Bone(); root.name = 'mixamorigHips'; const skel = new THREE.Skeleton([root]), m = new THREE.Group(); m.add(root);
  const mat = new THREE.MeshStandardMaterial({ name: 'Face' });
  const piece = (name, dy, material = mat) => {
    const g = new THREE.BoxGeometry(0.1, 0.1, 0.1); g.clearGroups(); g.translate(0, dy, 0); const n = g.attributes.position.count;
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4));
    const w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    const jaw = new Float32Array(n * 3), blink = new Float32Array(n * 3); for (let i = 0; i < n; i++) { jaw[i * 3 + 1] = -0.02 - dy; blink[i * 3 + 2] = 0.01; }
    g.morphAttributes.position = [new THREE.BufferAttribute(jaw, 3), new THREE.BufferAttribute(blink, 3)]; g.morphTargetsRelative = true;
    const sm = new THREE.SkinnedMesh(g, material); sm.name = name; sm.bind(skel); sm.updateMorphTargets();
    sm.morphTargetDictionary = { JawOpen: 0, Blink: 1 }; sm.morphTargetInfluences = [0, 0]; m.add(sm); return sm;
  };
  return { m, a: piece('Face_1', 0), b: piece('Face_2', 0.3), teeth: piece('Teeth', 0.1, new THREE.MeshStandardMaterial({ name: 'Teeth' })) };
}
const joined = (m) => { let j = null; m.traverse((o) => { if (o.userData.morphFrom) j = o; }); return j; };

test('two face pieces with the same shape keys are drawn as one, with every shape kept', () => {
  const f = body(); joinBody(f.m); const j = joined(f.m);
  assert.ok(j, 'a joined face was made');
  assert.equal(f.a.layers.mask, 0, 'the first piece is off the camera'); assert.equal(f.b.layers.mask, 0, 'the second piece is off the camera');
  assert.notEqual(f.teeth.layers.mask, 0, 'the teeth stay apart: they are shown and hidden on every syllable');
  const jaw = j.geometry.morphAttributes.position[0], n = f.a.geometry.attributes.position.count;
  assert.equal(j.geometry.attributes.position.count, 2 * n, 'both pieces are in the joined face');
  for (let i = 0; i < 2 * n; i++) { const want = i < n ? -0.02 : -0.32; assert.ok(Math.abs(jaw.getY(i) - want) < 1e-6, 'point ' + i + ' keeps its own piece\'s jaw shape'); }
  splitBody(f.m);
});
test('the joined face follows the mouth the face code sets on the first piece', () => {
  const f = body(); joinBody(f.m); const j = joined(f.m);
  f.a.morphTargetInfluences[0] = 0.7; f.a.morphTargetInfluences[1] = 1; j.onBeforeRender();
  assert.deepEqual(j.morphTargetInfluences, [0.7, 1]);
  splitBody(f.m);
  assert.notEqual(f.a.layers.mask, 0, 'split: the pieces are drawn again');
});

/* clothes whose roughness differs by under 0.05 join (a coat trim at 0.91 on a coat at 0.90: Selassie's airport, 16 December 2026); skin keeps its exact material */
test('clothes a hair apart in roughness join; skin does not join the clothes', () => {
  const root = new THREE.Bone(); root.name = 'mixamorigHips'; const skel = new THREE.Skeleton([root]), m = new THREE.Group(); m.add(root);
  const piece = (name, mat) => { const g = new THREE.BoxGeometry(0.1, 0.1, 0.1); g.clearGroups(); const n = g.attributes.position.count;
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); const w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    const sm = new THREE.SkinnedMesh(g, mat); sm.name = name; sm.bind(skel); m.add(sm); return sm; };
  const coat = piece('Coat', new THREE.MeshStandardMaterial({ name: 'Coat', color: 0x333333, roughness: 0.9 }));
  const trim = piece('Trim', new THREE.MeshStandardMaterial({ name: 'Tailoring', color: 0xffffff, roughness: 0.91 }));
  const skin = piece('Skin', new THREE.MeshStandardMaterial({ name: 'Skin', color: 0x9a6a4a, roughness: 0.91 }));
  joinBody(m);
  assert.equal(coat.layers.mask, 0, 'the coat is drawn in the joined mesh'); assert.equal(trim.layers.mask, 0, 'and so is the trim');
  assert.notEqual(skin.layers.mask, 0, 'the skin at 0.91 stays apart: its roughness is not rounded'); splitBody(m);
});
