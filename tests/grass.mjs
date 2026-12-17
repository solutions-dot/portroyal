import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import * as THREE from 'three';
import { grassField, grassOnGround, groundStep, grassAt, GRASS } from '../engine/grass.js';
import { muddy } from '../engine/mud.js';
import { groundTex } from '../engine/ground.js';
/* One grass for every game (owner, 16 December 2026, rule 10): engine/grass.js. Blades in clumps on the graphics card, wind from the shared breeze,
   a ring round the camera, one draw call a field; footsteps sound like grass where it grows. No game keeps its own crossed-card tufts. */
test('grassField makes one drawn mesh of instanced clumps, kept out of batching and the audits', () => {
  const s = new THREE.Scene(), m = grassField(s, [-10, -10, 10, 10], 800, { clear: [[-2, -2, 2, 2]] }); m.removeFromParent(); s.add(m);
  assert.equal(m.parent, s); assert.ok(m.geometry.isInstancedBufferGeometry); assert.ok(m.geometry.instanceCount > 100);
  assert.ok(m.userData.grass && m.userData.veg && m.userData.noBatch && m.userData.noAudit); assert.equal(m.frustumCulled, false);
  assert.equal(typeof m.onBeforeRender, 'function'); assert.equal(typeof m.material.userData.vertexHook, 'function', 'engine/flicker.js draws the blades where they are');
  assert.ok(m.geometry.instanceCount <= GRASS.cap + GRASS.farCap); m.removeFromParent();
});
test('a small field pays only for itself: its ring is no wider than the field', () => {
  const s = new THREE.Scene(), big = grassField(s, [-60, -60, 60, 60], 3000), strip = grassField(s, [-60, -2, 60, 2], 3000);
  assert.ok(strip.geometry.instanceCount < big.geometry.instanceCount / 2, `strip ${strip.geometry.instanceCount}, field ${big.geometry.instanceCount}`); big.removeFromParent(); strip.removeFromParent();
});
test('footsteps: grass where it grows, the game\'s own sound elsewhere, floors never changed', () => {
  const s = new THREE.Scene(), g = new THREE.Group(); g.position.set(100, 0, 0); s.add(g);
  grassField(g, [-10, -10, 10, 10], 800, { clear: [[-2, -2, 2, 2]], h: 0.5 }); s.updateMatrixWorld(true);
  assert.equal(groundStep('sand', 105, 5), 'grass'); assert.equal(groundStep(undefined, 105, 5), 'grass');
  assert.equal(groundStep('sand', 100, 0), 'sand', 'a cleared patch is bare');
  assert.equal(groundStep('sand', 5, 5), 'sand', 'outside the field');
  assert.equal(groundStep('wood', 105, 5), 'wood', 'a floor stays a floor'); assert.equal(groundStep('water', 105, 5), 'water');
  assert.ok(Math.abs(grassAt(105, 5) - 0.5) < 1e-6);
  g.visible = false; assert.equal(groundStep('dirt', 105, 5), 'dirt', 'a place that is not shown');
});
const SRC = readdirSync('games').filter((d) => existsSync(`games/${d}/src`)).flatMap((d) => readdirSync(`games/${d}/src`).filter((f) => f.endsWith('.js')).map((f) => `games/${d}/src/${f}`));
test('no game keeps its own grass tufts (crossed cards with the tuft picture)', () => {
  const bad = [];
  for (const f of SRC) { const s = readFileSync(f, 'utf8');
    if (/map:\s*T\.tuft\(\)|["']m-tuft["']|_tuftGeo/.test(s)) bad.push(f + ': builds grass from the tuft picture');
    if (/function\s+(grassField|tufts)\s*\(/.test(s) && !s.includes('engine/grass.js')) bad.push(f + ': a grass builder of its own'); }
  assert.deepEqual(bad, [], 'use grassField from engine/grass.js (rule 10)');
});
test('every game with grass passes its footsteps through groundStep, and the template has both', () => {
  const t = readFileSync('games/_template/src/main.js', 'utf8'); assert.ok(t.includes('grassOnGround(') && t.includes('groundStep('), 'the template places grass with grassOnGround (the standard way: it finds the grass ground) and steps through groundStep');
  const games = new Set(SRC.filter((f) => /grassField\(|grassOnGround\(|tufts\(/.test(readFileSync(f, 'utf8'))).map((f) => f.split('/')[1]));
  for (const g of games) { const m = `games/${g}/src/main.js`; if (!existsSync(m)) continue; const s = readFileSync(m, 'utf8'); if (!s.includes('stepSound(')) continue; assert.ok(s.includes('groundStep('), g + ': footsteps do not know about the grass'); }
});
test('muddy() puts mud in rutted dirt roads only, on a copy of the material, kept out of batching', () => {
  const g = new THREE.Group(), road = new THREE.MeshStandardMaterial({ map: groundTex('dirt', [1, 6], null, { ruts: true }) });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(3, 30), road), b = new THREE.Mesh(new THREE.PlaneGeometry(3, 30), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [2, 2], [150, 120, 80]) }));
  const c = new THREE.Mesh(new THREE.PlaneGeometry(3, 30), road); g.add(a, b);
  muddy(g, 1, { puddles: 0.4 });
  assert.notEqual(a.material, road, 'a copy: the dry road elsewhere stays dry'); assert.equal(c.material, road);
  assert.equal(a.material.customProgramCacheKey(), 'mud-ruts'); assert.ok(a.userData.noBatch);
  assert.notEqual(b.material.customProgramCacheKey && b.material.customProgramCacheKey(), 'mud-ruts', 'dirt with no ruts is left alone');
});

test('grassOnGround grows grass only where grass ground is the top surface, at its height, and moves nothing', () => {
  const s = new THREE.Scene(), place = new THREE.Group(); s.add(place);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: groundTex('grass', [4, 4]) }));
  const hill = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: groundTex('grass', [4, 4]) })); hill.position.set(30, 2, 0);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x998877 })); path.position.y = 0.01;
  const hut = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), new THREE.MeshStandardMaterial()); hut.position.set(8, 1.5, 8);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3 })); shadow.position.set(-8, 0.02, -8);
  const tree = new THREE.Group(); tree.userData.veg = true; tree.add(new THREE.Mesh(new THREE.SphereGeometry(2), new THREE.MeshStandardMaterial())); tree.position.set(-8, 3, 8);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.85, depthWrite: false })); yard.position.set(8, 0.015, -8);
  place.add(yard);
  place.visible = false;   /* games build a place hidden */
  place.add(lawn, hill, path, hut, shadow, tree); const before = place.children.map((o) => o.position.toArray().join());
  const m = grassOnGround(place, { h: 0.4 }); assert.ok(m && m.userData.grass); place.visible = true;
  assert.deepEqual(place.children.filter((o) => o !== m).map((o) => o.position.toArray().join()), before, 'nothing in the place moved');
  assert.ok(grassAt(-8, 0) > 0, 'on the lawn'); assert.equal(grassAt(0, 5), 0, 'not on the path'); assert.equal(grassAt(8, 8), 0, 'not under the hut');
  assert.ok(grassAt(-8, -8) > 0, 'a see-through shadow does not hide the ground'); assert.equal(grassAt(8, -8), 0, 'a dirt yard laid at 85% covers it'); assert.ok(grassAt(-8, 8) > 0, 'grass grows under a tree');
  assert.ok(grassAt(30, 0) > 0, 'on the raised ground'); assert.ok(m.material.onBeforeCompile && m.geometry.boundingBox.max.y > 2, 'the field reaches the raised ground');
  const bare = new THREE.Group(); s.add(bare); bare.add(new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial()));
  assert.equal(grassOnGround(bare), null, 'a place with no grass ground gets none');
  m.removeFromParent();
});

test('the grass ground near the camera is shaded while blades are drawn, by one shared patch to its own material', async () => {
  const { shadeUnder, UNDER } = await import('../engine/grass.js');
  const m = new THREE.MeshStandardMaterial(); shadeUnder(m); shadeUnder(m);
  assert.ok(m.userData.underGrass && UNDER.shade > 0.4 && UNDER.shade < 1);
  const sh = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <map_fragment>' };
  m.onBeforeCompile(sh); assert.ok(/uUgOn/.test(sh.fragmentShader) && /vUgW/.test(sh.vertexShader), 'only while grass is drawn, by distance from the camera');
  assert.ok(/under-grass/.test(m.customProgramCacheKey()));
});
test('grass is never taken for a moving piece to draw as copies (engine/copies.js), so it is never hidden', async () => {
  const { movingPieces } = await import('../engine/copies.js');
  const s = new THREE.Scene(), m = grassField(s, [-5, -5, 5, 5], 200, {}), cart = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)); cart.userData.noBatch = true; s.add(cart);
  const got = movingPieces(s); assert.ok(got.includes(cart) && !got.includes(m));
});
