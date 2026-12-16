// Pack "Russian ship of the line Poltava (1712)" by LakoGibibi (Sketchfab 9e69e653436d4108a9242e24fc7f21af, CC BY 4.0) as the Navy ship at her
// moorings in Pirates of Negril (owner, 15 December 2026: "Use Poltava 1712"). node tools/pirates-negril/pack_poltava.mjs <poltava.glb> <triangles>
// What changes: her set sails and grey pennants go (a ship at her moorings has her sails furled: the game lays a furled sail along each yard and
// flies her own flags, which blow, rule 22); the ratline sheets go (solid dark triangles with no see-through, the game's shrouds stand for them); the
// blue of her upper works and stern is painted black, for the Admiralty's yellow-and-black order of 1715; the textures drop to half size and the
// shape is slimmed for phones. The furl lines (where each sail's head lay on its yard) are measured here and printed for the game.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, meshopt, dedup, weld, simplify, flatten, join, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
const [src, trisS] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
await doc.transform(flatten());
const root = doc.getRoot();
const SAILS = ['mat_1', 'mat_2'], DROP = ['mat_0', 'mat_1', 'mat_2', 'mat_3', 'mat_4'];
const furls = [];
for (const node of root.listNodes()) {
  const m = node.getMesh(); if (!m) continue;
  const name = m.listPrimitives()[0].getMaterial()?.getName();
  if (SAILS.includes(name)) {
    /* each square sail: its head is its highest row of corners, lying along the yard (across the ship, z); split two sails sharing a mesh by height */
    const P = m.listPrimitives()[0].getAttribute('POSITION'), M = node.getWorldMatrix(), v = [0, 0, 0], pts = [];
    for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); const x = M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], y = M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], z = M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]; pts.push([x, y, z]); }
    const ymax = Math.max(...pts.map((p) => p[1])), head = pts.filter((p) => p[1] > ymax - 0.6);
    const z0 = Math.min(...head.map((p) => p[2])), z1 = Math.max(...head.map((p) => p[2])), x = head.reduce((a, p) => a + p[0], 0) / head.length;
    if (z1 - z0 > 2) furls.push([+x.toFixed(2), +ymax.toFixed(2), +z0.toFixed(2), +z1.toFixed(2)]);
  }
  if (DROP.includes(name)) node.dispose();
}
/* blue paint to black, keeping the gilt and the light strakes */
for (const t of root.listTextures()) {
  const { data, info } = await sharp(Buffer.from(t.getImage())).raw().toBuffer({ resolveWithObject: true });
  let n = 0;
  for (let k = 0; k < data.length; k += info.channels) { const r = data[k], g = data[k + 1], b = data[k + 2];
    if (b > r + 30 && b > g + 10) { const l = Math.round(14 + 0.18 * (r + g + b) / 3); data[k] = l; data[k + 1] = l; data[k + 2] = Math.round(l * 1.05); n++; } }
  if (n) t.setImage(await sharp(data, { raw: info }).png().toBuffer());
}
await doc.transform(prune(), dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 1, error: 0.0004, lockBorder: true }));
let tris = 0; for (const m of root.listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
const want = +trisS || 60000;
if (tris > want) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: want / tris, error: 0.004, lockBorder: true }));
tris = 0; for (const m of root.listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
await doc.transform(join({ keepNamed: false }), textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [512, 512], quality: 80 }), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const bin = await io.writeBinary(doc);
fs.writeFileSync('games/pirates-negril/site/models/poltava.js', `(window.__models=window.__models||{})["poltava"]="${Buffer.from(bin).toString('base64')}";`);
console.log('triangles', tris, Math.round(bin.length / 1024), 'KB');
console.log('FURLS', JSON.stringify(furls));
