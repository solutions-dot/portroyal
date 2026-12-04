// Pack the real car models (shared/sources/vehicles/*.glb, each CC BY: see shared/sources/vehicles/LICENSE.md) into shared/models/car_<key>.js.
// Each is turned to face +x, scaled to the real car's length, stood on y = 0 and centred; its plain-coloured materials are merged into one
// material named "trim" with a colour at each point (so a car is three or four draws, not twenty), its paint stays a material named "paint" so a game can colour it,
// its glass stays apart; triangles are simplified to a budget and pictures shrunk to 512 pixels; then meshopt-compressed.
// Run: node tools/vehicles/pack_cars.mjs [key ...]      engine/carmodels.js loads the results.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, join, weld, simplify, prune, dedup, textureCompress, meshopt, transformMesh, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
/* file: the source. L: the real length in metres. yaw: degrees to turn the source so its nose points along +x. paint: the names of the body-colour
   materials. glass: the names of the glass materials. tris: the triangle budget. drop: materials to throw away (a showroom floor). */
export const CARS = {
  anglia: { file: 'ford-anglia-105e', L: 3.9, yaw: 180, paint: ['Blue'], glass: ['WINDOW'], tris: 19000 },
  mini: { file: 'mini-cooper-mk1', L: 3.05, yaw: 180, paint: [], glass: [], tris: 11000 },
  lada: { file: 'vaz-2101', L: 4.07, yaw: 180, paint: [], glass: [], tris: 1500 },
  hiace: { file: 'toyota-hiace-2004', L: 4.84, yaw: 180, paint: [], glass: [], tris: 1500 },
  corolla: { file: 'toyota-corolla-e140', L: 4.54, yaw: 180, paint: ['Material'], glass: [], tris: 9000 },
  buick: { file: 'american-sedan-buick-1950', L: 5.3, yaw: 0, paint: ['paint_black', 'paint_red_dark', 'van_paint_2'], glass: ['Glass', 'headlight_glass', 'tail_light'], tris: 14000 },
  packard: { file: 'american-sedan-packard-1955', L: 5.4, yaw: 0, paint: ['body'], glass: ['glass', 'headlight', 'tail_light'], tris: 14000 },
  austin1100: { file: 'austin-morris-1100', L: 3.55, yaw: 0, paint: [], glass: [], tris: 14000 },
  roverp4: { file: 'rover-p4-1960', L: 4.7, yaw: 0, paint: [], glass: [], tris: 9000 },
  hiacevan: { file: 'toyota-hiace-2013', L: 4.7, yaw: 0, paint: ['base'], glass: ['window'], tris: 9000 },
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const only = process.argv.slice(2);
for (const [key, C] of Object.entries(CARS)) {
  if (only.length && !only.includes(key)) continue;
  const doc = await io.read(`shared/sources/vehicles/${C.file}.glb`), root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose(); for (const c of root.listCameras()) c.dispose();
  for (const m of root.listMaterials()) { const n = m.getName();
    if (C.paint.includes(n)) { m.setName('paint'); m.setBaseColorFactor([1, 1, 1, 1]); m.setRoughnessFactor(0.45); m.setMetallicFactor(0.1); }   /* white takes any colour */
    else if (C.glass.includes(n)) { m.setName('glass'); m.setAlphaMode('OPAQUE'); m.setBaseColorFactor([0.02, 0.03, 0.04, 1]); m.setRoughnessFactor(0.15); m.setMetallicFactor(0.4); m.setDoubleSided(false); }
    else { m.setMetallicFactor(Math.min(m.getMetallicFactor(), m.getBaseColorTexture() ? 0 : 0.6)); if (m.getAlphaMode() === 'BLEND' && !m.getBaseColorTexture()) m.setAlphaMode('OPAQUE'); m.setNormalTexture(null); m.setOcclusionTexture(null); m.setMetallicRoughnessTexture(null); m.setEmissiveTexture(null); m.setEmissiveFactor([0, 0, 0]); } }
  await doc.transform(flatten(), dedup());
  /* every other plain-coloured material becomes one material, "trim", with the colour written at each point */
  const trim = doc.createMaterial('trim').setRoughnessFactor(0.6).setMetallicFactor(0.1);
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const m = p.getMaterial(); if (!m || m.getBaseColorTexture() || m.getName() === 'paint' || m.getName() === 'glass') continue;
    const c = m.getBaseColorFactor(), n = p.getAttribute('POSITION').getCount(), a = new Float32Array(n * 3), dull = 1 - 0.25 * m.getMetallicFactor(), own = p.getAttribute('COLOR_0'), e = [0, 0, 0, 1];   /* a model that already has a colour at each point (the Rover P4's tyres, chrome and lamps) keeps it, times the material's */
    for (let i = 0; i < n; i++) { if (own) own.getElement(i, e); else e[0] = e[1] = e[2] = 1; a[i * 3] = c[0] * dull * e[0]; a[i * 3 + 1] = c[1] * dull * e[1]; a[i * 3 + 2] = c[2] * dull * e[2]; }
    p.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(a)); p.setMaterial(trim); for (const sem of p.listSemantics()) if (sem.startsWith('TEXCOORD')) p.setAttribute(sem, null); }
  /* into place: turn, scale to the real length, stand on the ground, centre */
  const scene = root.getDefaultScene() || root.listScenes()[0]; let b = getBounds(scene); const sx = b.max[0] - b.min[0], sz = b.max[2] - b.min[2], longZ = sz > sx, yaw = (C.yaw + (longZ ? 90 : 0)) * Math.PI / 180, k = C.L / Math.max(sx, sz);
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, co = Math.cos(yaw), si = Math.sin(yaw);
  const M = [co * k, 0, -si * k, 0, 0, k, 0, 0, si * k, 0, co * k, 0, 0, 0, 0, 1];   /* column-major: a turn about y, scaled */
  const T = [-(co * cx + si * cz) * k, -b.min[1] * k, -(-si * cx + co * cz) * k];
  for (const node of root.listNodes()) { const src = node.getMesh(); if (!src) continue; const mesh = doc.createMesh(src.getName()); for (const p of src.listPrimitives()) mesh.addPrimitive(p.clone()); node.setMesh(mesh);   /* a wheel's mesh is shared by four nodes: each gets its own copy before it is moved */
    const wm = node.getWorldMatrix(); const out = mul(translate(T), mul(M, wm)); transformMesh(mesh, out); node.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); let p = node.getParentNode(); if (p) { p.removeChild(node); scene.addChild(node); } }
  await doc.transform(prune(), join({ keepNamed: false }), weld());
  let tris = count(root); for (let pass = 0; pass < (C.err ? 4 : 1) && tris > C.tris * 1.1; pass++) { await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: C.tris / tris, error: C.err || 0.06, lockBorder: !C.err }), prune()); tris = count(root); }
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 80 }), prune({ keepLeaves: false }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  b = getBounds(root.getDefaultScene() || root.listScenes()[0]);
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync(`shared/models/car_${key}.js`, `(window.__models=window.__models||{})["car_${key}"]="${Buffer.from(bytes).toString('base64')}";`);
  console.log(key, bytes.length, 'bytes,', tris, 'triangles,', root.listMaterials().map((m) => m.getName() || '?').join('/'), 'size', b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join(' x '));
}
function count(root) { let n = 0; for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) n += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3; return n | 0; }
function translate(t) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]; }
function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k2 = 0; k2 < 4; k2++) s += a[k2 * 4 + r] * b[c * 4 + k2]; o[c * 4 + r] = s; } return o; }
