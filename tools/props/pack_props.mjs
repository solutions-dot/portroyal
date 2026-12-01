// Pack the construction props for Tivoli's moving day (shared/sources/construction/*.glb, each CC BY 4.0: see shared/sources/construction/LICENSE.md)
// into shared/models/prop_<key>.js, the same way tools/vehicles/pack_cars.mjs packs the cars: turned so the long side runs along +x, scaled to the real
// length, stood on y = 0 and centred; plain-coloured materials merged into one "trim" material with a colour at each point; triangles simplified to a budget;
// pictures shrunk to 512 pixels (and muted where `mute` is set, so a photo-scanned bag does not read as modern branded packaging); meshopt-compressed.
// Run: node tools/props/pack_props.mjs [key ...]      engine/propmodels.js loads the results.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, join, weld, simplify, prune, dedup, textureCompress, meshopt, transformMesh, getBounds, metalRough } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
/* L: the real length in metres of the longest side on the ground. yaw: extra degrees to turn. tris: the triangle budget. mute: picture saturation (0 to 1). */
export const PROPS = {
  dozer: { L: 5.2, yaw: 0, tris: 9000 },      /* a crawler bulldozer with its blade (a 1960s machine of this kind was about 5 m long) */
  mixer: { L: 1.7, yaw: 0, tris: 5000 },      /* an old drum concrete mixer on a wheeled stand */
  handcart: { L: 2.3, yaw: 0, tris: 1700 },   /* a wooden two-wheeled handcart */
  barrow: { L: 1.45, yaw: 0, tris: 1700 },    /* a wooden wheelbarrow */
  bags: { L: 1.3, yaw: 0, tris: 1900, mute: 0.25 },   /* a heap of cement bags */
  sand: { L: 3.2, yaw: 0, tris: 1500 },       /* a sand pile */
  heli: { L: 12.9, yaw: 180, tris: 3000, fromEmissive: true, cover: [[140, 690, 345, 775, '#333422'], [450, 712, 498, 760, '#333422'], [332, 922, 384, 968, '#333422'], [486, 904, 626, 992, '#333422'], [632, 944, 692, 988, '#333422']] },   /* a Bell 412 utility helicopter (the Jamaica Defence Force Air Wing flew Bell 412s), fuselage and tail only, 12.9 m; the model's Canadian Forces marks are painted over; its rotors are added in code (engine/helicopter.js) */
  ship: { L: 110, yaw: 0, tris: 2500, cover: [[470, 92, 665, 155, '#1f2c46'], [430, 365, 665, 420, '#1f2c46'], [500, 785, 568, 820, '#f2f2f2'], [785, 872, 848, 906, '#f2f2f2']] },   /* a general cargo ship at anchor (Tivoli's waterfront); cover: a shipping line's name painted out of its picture, in 1024 px [x0, y0, x1, y1, colour] */
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const only = process.argv.slice(2);
for (const [key, C] of Object.entries(PROPS)) {
  if (only.length && !only.includes(key)) continue;
  const doc = await io.read(`shared/sources/construction/${key}.glb`), root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose(); for (const c of root.listCameras()) c.dispose();
  await doc.transform(metalRough());   /* an older specular-glossiness material keeps its colour picture (the mixer's red drum came out white) */
  if (C.fromEmissive) for (const m of root.listMaterials()) { const e = m.getEmissiveTexture(); if (e) { m.setBaseColorTexture(e).setBaseColorFactor([1, 1, 1, 1]).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]); } }   /* a model whose colours are in its emissive picture (the Bell 412) */
  for (const m of root.listMaterials()) { m.setMetallicFactor(Math.min(m.getMetallicFactor(), m.getBaseColorTexture() ? 0 : 0.5)); if (m.getAlphaMode() === 'BLEND' && !m.getBaseColorTexture()) m.setAlphaMode('OPAQUE'); m.setNormalTexture(null); m.setOcclusionTexture(null); m.setMetallicRoughnessTexture(null); m.setEmissiveTexture(null); m.setEmissiveFactor([0, 0, 0]); }
  if (C.cover) { const t = root.listTextures()[0], meta = await sharp(Buffer.from(t.getImage())).metadata(), k = meta.width / 1024;
    const rects = C.cover.map(([x0, y0, x1, y1, c]) => ({ input: { create: { width: Math.round((x1 - x0) * k), height: Math.round((y1 - y0) * k), channels: 3, background: c } }, left: Math.round(x0 * k), top: Math.round(y0 * k) }));
    t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).composite(rects).png().toBuffer())).setMimeType('image/png'); }
  if (C.mute !== undefined) for (const t of root.listTextures()) { const out = await sharp(Buffer.from(t.getImage())).modulate({ saturation: C.mute }).png().toBuffer(); t.setImage(new Uint8Array(out)).setMimeType('image/png'); }
  await doc.transform(flatten(), dedup());
  const trim = doc.createMaterial('trim').setRoughnessFactor(0.75).setMetallicFactor(0.05);
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const m = p.getMaterial(); if (!m || m.getBaseColorTexture()) continue;
    const c = m.getBaseColorFactor(), n = p.getAttribute('POSITION').getCount(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; }
    p.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(a)); p.setMaterial(trim); for (const sem of p.listSemantics()) if (sem.startsWith('TEXCOORD')) p.setAttribute(sem, null); }
  const scene = root.getDefaultScene() || root.listScenes()[0];
  for (const node of root.listNodes()) { const src = node.getMesh(); if (!src) continue; const mesh = doc.createMesh(src.getName()); for (const p of src.listPrimitives()) mesh.addPrimitive(p.clone()); node.setMesh(mesh); transformMesh(mesh, node.getWorldMatrix()); node.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); const par = node.getParentNode(); if (par) { par.removeChild(node); scene.addChild(node); } }
  let b = getBounds(scene); const sx = b.max[0] - b.min[0], sz = b.max[2] - b.min[2], longZ = sz > sx, yaw = (C.yaw + (longZ ? 90 : 0)) * Math.PI / 180, k = C.L / Math.max(sx, sz);
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, co = Math.cos(yaw), si = Math.sin(yaw);
  const M = [co * k, 0, -si * k, 0, 0, k, 0, 0, si * k, 0, co * k, 0, -(co * cx + si * cz) * k, -b.min[1] * k, -(-si * cx + co * cz) * k, 1];
  for (const mesh of root.listMeshes()) transformMesh(mesh, M);
  await doc.transform(prune(), join({ keepNamed: false }), weld());
  let tris = count(root); if (tris > C.tris * 1.1) { await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: C.tris / tris, error: 0.05 }), prune()); tris = count(root); }
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 80 }), prune({ keepLeaves: false }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  b = getBounds(root.getDefaultScene() || root.listScenes()[0]);
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync(`shared/models/prop_${key}.js`, `(window.__models=window.__models||{})["prop_${key}"]="${Buffer.from(bytes).toString('base64')}";`);
  console.log(key, bytes.length, 'bytes,', tris, 'triangles,', root.listMaterials().map((m) => m.getName() || '?').join('/'), 'size', b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join(' x '));
}
function count(root) { let n = 0; for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) n += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3; return n | 0; }
