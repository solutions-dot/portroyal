// Pack the scan of the model of Le Soleil Royal (Deutsches Schifffahrtsmuseum, CC BY, Sketchfab 5d385b1deb1d4c37b9293c71ccc18633) for
// Kemp's Hill. node tools/kemps-hill/pack_soleil.mjs <scan.glb> <out-name or .glb path> <triangles>
// The scan is 2.5 million triangles cut into thousands of small texture patches, and no simplifier can fold across those patch edges without
// smearing the paint. So the paint is moved onto the corners first: each corner takes the colour of the texture under it (the scan has more
// corners than the texture has pixels, so nothing is lost), the corners that sit in one place are joined, and then the hull is simplified
// with its colours weighed, keeping the painted bands, ports and carving where they were.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, meshopt, join, flatten, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
const [src, out, trisS] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
await doc.transform(dedup(), flatten(), join({ keepNamed: false }));

/* what of the scan the game keeps (model units, y up, bow toward -x; measured on side and top views): everything below the middle of the white
   strake at the waterline goes (the open frames below it and the stand), and so do the broken masts, their tops and the old rigging, which our own
   rig replaces, and the old bowsprit. The carved head and stern, the decks, the guns, the rails and the painted sides all stay. */
const WATER = 0.30, MASTS = [-0.73, 0.015, 0.52], MAST_R = 0.04;
const deckAt = (x) => x > 0.11 ? 0.69 : x > -0.42 ? 0.575 : 0.615;
const dropTri = (a, b, c) => {
  const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3, z = (a[2] + b[2] + c[2]) / 3;
  if (Math.min(a[1], b[1], c[1]) < WATER) return true;
  if (y > 0.80 && x > -1.02 && x < 0.74) return true;                                             /* the mast tops and the old rigging round them */
  if (y > deckAt(x) + 0.012 && MASTS.some((mx) => Math.hypot(x - mx, z) < MAST_R)) return true;    /* the broken masts above the deck */
  if (x < -1.02 && y > 0.64) return true;                                                         /* the old bowsprit */
  return false;
};

const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const tex = prim.getMaterial().getBaseColorTexture();
const { data: px, info } = await sharp(Buffer.from(tex.getImage())).raw().toBuffer({ resolveWithObject: true });
const P = prim.getAttribute('POSITION').getArray(), U = prim.getAttribute('TEXCOORD_0').getArray(), I = prim.getIndices().getArray();
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };   /* sRGB texture to linear vertex colour */
const sample = (u, v) => { const x = Math.min(info.width - 1, Math.max(0, Math.floor((u - Math.floor(u)) * info.width))), y = Math.min(info.height - 1, Math.max(0, Math.floor((v - Math.floor(v)) * info.height)));
  const k = (y * info.width + x) * info.channels; return [px[k], px[k + 1], px[k + 2]]; };

/* join the corners that sit in one place (to 0.2 mm), averaging their colours */
const Q = 1 / 0.0002, map = new Map(), remap = new Uint32Array(P.length / 3), pos = [], col = [], cnt = [];
for (let i = 0; i < P.length / 3; i++) {
  const key = Math.round(P[i * 3] * Q) + ',' + Math.round(P[i * 3 + 1] * Q) + ',' + Math.round(P[i * 3 + 2] * Q);
  let j = map.get(key); const c = sample(U[i * 2], U[i * 2 + 1]);
  if (j === undefined) { j = pos.length / 3; map.set(key, j); pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); col.push(0, 0, 0); cnt.push(0); }
  col[j * 3] += c[0]; col[j * 3 + 1] += c[1]; col[j * 3 + 2] += c[2]; cnt[j]++; remap[i] = j;
}
const idx = [], a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], g = (k, o) => { o[0] = pos[k * 3]; o[1] = pos[k * 3 + 1]; o[2] = pos[k * 3 + 2]; return o; };
for (let t = 0; t < I.length; t += 3) {
  const i0 = remap[I[t]], i1 = remap[I[t + 1]], i2 = remap[I[t + 2]];
  if (i0 === i1 || i1 === i2 || i0 === i2) continue;
  if (dropTri(g(i0, a), g(i1, b), g(i2, c))) continue;
  idx.push(i0, i1, i2);
}
const nV = pos.length / 3, C = new Float32Array(nV * 3);
for (let j = 0; j < nV; j++) for (let k = 0; k < 3; k++) C[j * 3 + k] = lin(col[j * 3 + k] / cnt[j]);
const target = Math.floor(+trisS) * 3;
const [outI, err] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(idx), new Float32Array(pos), 3, C, 3, [1, 1, 1], null, target, 0.05, []);
console.log('kept', idx.length / 3, 'triangles, simplified to', outI.length / 3, 'error', err.toFixed(4));

/* compact the used corners and write the new primitive: positions, colours, no texture */
const used = new Int32Array(nV).fill(-1), P2 = [], C2 = [], I2 = new Uint32Array(outI.length);
for (let k = 0; k < outI.length; k++) { let j = used[outI[k]]; if (j < 0) { j = used[outI[k]] = P2.length / 3; P2.push(pos[outI[k] * 3], pos[outI[k] * 3 + 1], pos[outI[k] * 3 + 2]); C2.push(C[outI[k] * 3], C[outI[k] * 3 + 1], C[outI[k] * 3 + 2]); } I2[k] = j; }
const buf = doc.getRoot().listBuffers()[0];
for (const s of prim.listSemantics()) prim.setAttribute(s, null);
prim.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(P2)).setBuffer(buf));
prim.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(new Float32Array(C2)).setBuffer(buf));
prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(I2).setBuffer(buf));
const mat = prim.getMaterial(); mat.setBaseColorTexture(null).setRoughnessFactor(0.85).setMetallicFactor(0).setDoubleSided(true);
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const bin = await io.writeBinary(doc);
if (out.endsWith('.glb')) fs.writeFileSync(out, bin);
else fs.writeFileSync(`games/kemps-hill/site/models/${out}.js`, `(window.__models=window.__models||{})["${out}"]="${Buffer.from(bin).toString('base64')}";`);
console.log(out, I2.length / 3, 'triangles', P2.length / 3, 'corners', Math.round(bin.length / 1024), 'KB');
