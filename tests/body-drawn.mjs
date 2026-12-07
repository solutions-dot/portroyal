/* A skinned body is always drawn (engine/anim.js drawWholeBody, 7 December 2026). Run with npm test (tests/regressions.mjs imports this file).
   Three takes a skinned mesh's culling bounds once, in the pose it had then, so a body culled by them vanished close to the camera and only the face drew
   (Windrush "grandma goes invisible", Morant Bay's Gran with only a head). animate() now turns culling off for every skinned mesh of a person, in every game:
   this checks that. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { animate } from '../engine/anim.js';

test('animate() leaves every skinned mesh of a person undisturbed by culling', () => {
  const bone = new THREE.Bone(), sk = new THREE.Skeleton([bone]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const body = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial()), face = new THREE.SkinnedMesh(geo.clone(), new THREE.MeshBasicMaterial());
  for (const s of [body, face]) { s.add(bone); s.bind(sk); s.frustumCulled = true; }
  const root = new THREE.Group(); root.add(body, face);
  try { animate(root, 'Idle'); } catch { /* no clip library here: the culling step runs first */ }
  assert.equal(body.frustumCulled, false, 'the body must always be drawn');
  assert.equal(face.frustumCulled, false, 'the face must always be drawn');
});

test('the shared fix is in engine/anim.js and animate() calls it', () => {
  const src = readFileSync('engine/anim.js', 'utf8');
  assert.match(src, /function drawWholeBody\(m\)[^\n]*isSkinnedMesh[^\n]*frustumCulled = false/, 'anim.js keeps the shared fix');
  assert.match(src, /export function animate\([^\n]*drawWholeBody\(m\)/, 'animate() calls it');
});
