/* engine/standin.js (16 December 2026): on a phone a far person is drawn as a small figure in their own colours, all figures in one draw, and the
   real person comes back as they come closer, with a gap so nobody flickers. The real body is only kept off the camera. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
globalThis.innerWidth = 390; globalThis.innerHeight = 844;   /* a phone */
const { farBody } = await import('../engine/lod.js');
const { standInTick, STANDIN_STATS } = await import('../engine/standin.js');

function person(z) {
  const root = new THREE.Group(), hips = new THREE.Bone(); hips.name = 'mixamorigHips'; root.add(hips); const skel = new THREE.Skeleton([hips]);
  const skinned = (geo, mat) => { const n = geo.attributes.position.count; geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); const w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 1; geo.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); const m = new THREE.SkinnedMesh(geo, mat); m.bind(skel); root.add(m); return m; };
  const base = new THREE.BoxGeometry(0.4, 1.7, 0.2, 1, 8, 1); base.translate(0, 0.85, 0);
  const col = new Float32Array(base.attributes.position.count * 3); for (let i = 0; i < base.attributes.position.count; i++) { const y = base.attributes.position.getY(i); col.set(y > 0.9 ? [0.8, 0.1, 0.1] : [0.1, 0.1, 0.8], i * 3); }
  base.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const body = skinned(base, new THREE.MeshStandardMaterial({ name: 'Crowd', vertexColors: true }));
  const fg = new THREE.BoxGeometry(0.15, 0.2, 0.15); fg.translate(0, 1.6, 0.05); fg.morphAttributes.position = [new THREE.BufferAttribute(new Float32Array(fg.attributes.position.count * 3), 3)];
  skinned(fg, new THREE.MeshStandardMaterial({ name: 'Face', color: 0x9a6a4a }));
  root.position.z = -z; farBody(body); return { root, body };
}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 0.5, 0.1, 500); scene.add(cam);
const near = person(20), far = person(60); scene.add(near.root, far.root); scene.updateMatrixWorld(true);
let frame = 0; const tick = () => { scene.updateMatrixWorld(true); standInTick(scene, cam, ++frame); };
const figures = () => { let m = null; scene.traverse((o) => { if (o.userData.standIns) m = o; }); return m; };

test('a far person is drawn as a stand-in, a near one as themselves', () => {
  tick();
  assert.equal(far.body.layers.mask, 0, 'the far body is off the camera'); assert.notEqual(near.body.layers.mask, 0, 'the near body is drawn');
  const F = figures(); assert.ok(F, 'the stand-ins mesh is in the scene'); assert.equal(F.count, 1, 'one figure'); assert.equal(STANDIN_STATS.standing, 1);
});
test('the figure wears the person\'s colours: the face gives the skin, the painted clothes the top and bottom', () => {
  const A = figures().geometry.attributes, c = [...A.iC0.array.slice(0, 4), ...A.iC1.array.slice(0, 4), ...A.iC2.array.slice(0, 4)];
  const skin = new THREE.Color(0x9a6a4a); assert.ok(Math.abs(c[0] - skin.r) < 0.02 && Math.abs(c[2] - skin.b) < 0.02, 'skin from the face');
  assert.ok(c[3] > 0.7 && c[5] < 0.2, 'a red top'); assert.ok(c[8] > 0.7 && c[6] < 0.2, 'blue below');
});
test('in the gap between the two distances nobody changes; closer, the real person comes back', () => {
  far.root.position.z = -40; tick(); assert.equal(far.body.layers.mask, 0, 'still a stand-in at 40 m (back only inside 38 m)');
  far.root.position.z = -30; tick(); assert.notEqual(far.body.layers.mask, 0, 'the real body is back at 30 m'); assert.equal(figures().count, 0, 'no figure left');
  far.root.position.z = -40; tick(); assert.notEqual(far.body.layers.mask, 0, 'and stays real at 40 m (a stand-in only past 42 m)');
});
test('the eyes of a person past 16 m are not drawn, and come back inside 14 m, even if something else turns them on', () => {
  const p = person(10), eg = new THREE.BoxGeometry(0.06, 0.02, 0.02); eg.translate(0, 1.62, 0.1);
  const eyes = new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ name: 'Human.low-poly', transparent: true })); eyes.name = 'Eyes'; p.root.add(eyes); scene.add(p.root);
  tick(); assert.notEqual(eyes.layers.mask, 0, 'eyes drawn at 10 m');
  p.root.position.z = -18; tick(); assert.equal(eyes.layers.mask, 0, 'off at 18 m');
  eyes.layers.mask = 1; tick(); assert.equal(eyes.layers.mask, 0, 'kept off when another step puts them back');
  p.root.position.z = -15; tick(); assert.equal(eyes.layers.mask, 0, 'still off in the gap');
  p.root.position.z = -12; tick(); assert.notEqual(eyes.layers.mask, 0, 'back at 12 m');
  scene.remove(p.root); tick();
});
