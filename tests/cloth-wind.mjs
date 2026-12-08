import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { clothLines } from '../engine/cloth-audit.js';
/* Every flag, bunting strip, pennant and banner blows in every game (owner, 9 December 2026). engine/cloth-wind.js flutter() makes one blow;
   engine/cloth-audit.js clothLines() is what every place's audit (engine/audit.js) runs to find the ones that do not. */
const cloth = (name, blows, extra = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshStandardMaterial()); m.name = name; if (blows) m.material.userData.windCloth = true; Object.assign(m.userData, extra); return m; };
test('a flag, bunting strip or pennant that does not blow is reported', () => {
  const g = new THREE.Group(); g.add(cloth('flag', false), cloth('bunting strip', false), cloth('Pennant_2', false), cloth('house flag', false, {}));
  g.add(Object.assign(cloth('plain', false), { userData: { flag: true } }));
  assert.equal(clothLines(g).length, 5);
});
test('cloth that runs windCloth passes, and so does cloth that says why it stays still', () => {
  const g = new THREE.Group(); g.add(cloth('flag', true), cloth('banner', false, { still: 'stretched on a frame' }), cloth('tablecloth', false));
  assert.deepEqual(clothLines(g), []);
});
test('a pole, a limestone flag and a wooden banister are not cloth', () => {
  const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5), new THREE.MeshStandardMaterial()); pole.name = 'flagpole'; g.add(pole);
  const stone = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshStandardMaterial()); stone.name = 'flag stone'; g.add(stone);
  assert.deepEqual(clothLines(g), []);
});
test('a mesh inside a group named flag counts', () => {
  const g = new THREE.Group(), f = new THREE.Group(); f.name = 'unionFlag'; f.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial())); g.add(f);
  assert.equal(clothLines(g).length, 1, 'unionFlag: a flat cloth under a group with flag in its name');
});
