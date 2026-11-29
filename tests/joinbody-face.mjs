/* engine/joinbody.js with a talking face (29 November 2026): the teeth shown and hidden on every syllable must not make the body vanish. Before the fix the
   joiner rebuilt the body on each change, gave up after six, and left every body piece hidden: only the face was drawn. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { joinBody, joinTick, splitBody } from '../engine/joinbody.js';

function body() {
  const root = new THREE.Bone(); root.name = 'mixamorigHips'; const skel = new THREE.Skeleton([root]), m = new THREE.Group(); m.add(root);
  const piece = (name, morph) => { const g = new THREE.BoxGeometry(0.2, 0.2, 0.2); const n = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Float32Array(n * 4).map((_, i) => (i % 4 ? 0 : 1)), 4));
    if (morph) { g.morphAttributes.position = [g.attributes.position.clone()]; } const mat = new THREE.MeshStandardMaterial({ name: 'Crowd' }); const sm = new THREE.SkinnedMesh(g, mat); sm.name = name; sm.bind(skel); m.add(sm); return sm; };
  return { m, shirt: piece('Crowd_1'), legs: piece('Crowd_2'), teeth: piece('Teeth', true) };
}
const drawn = (m) => { let n = 0; m.traverse((o) => { if (o.isMesh && o.visible && o.layers.mask !== 0) n++; }); return n; };

test('the teeth shown and hidden many times: the body stays drawn', () => {
  const b = body(); joinBody(b.m); const before = drawn(b.m);
  for (let i = 0; i < 20; i++) { b.teeth.visible = i % 2 === 0; joinTick(b.m); }
  assert.ok(drawn(b.m) >= before - 1, 'body pieces still drawn: ' + drawn(b.m));
  assert.ok(!b.m.userData.noJoin, 'the joiner did not give up on the body');
});
test('a body the joiner gives up on is drawn as its pieces again', () => {
  const b = body(); joinBody(b.m); b.m.userData.noJoin = true; joinTick(b.m);
  for (const p of [b.shirt, b.legs]) assert.notEqual(p.layers.mask, 0, p.name + ' is back on the camera');
  splitBody(b.m);
});
