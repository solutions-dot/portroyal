// Pack the real prop models for Mr Brown, 1970 (each CC BY: shared/sources/mr-brown/LICENSE.md) into games/_mr-brown/site/models/mb_<name>.js.
// Each is turned (yaw, degrees, about y), scaled so its longest side (or its height) is the real size, stood on y = 0 and centred on x and z; an optional cut removes
// everything below a height (the museum's display stump under the vulture); triangles are simplified to a budget, pictures shrunk to 512 pixels, then meshopt-compressed.
// Sources are downloaded from Sketchfab (uid in LICENSE.md) into build/mb-src/<name>.glb; they are large and are not kept in the repository.
// Run: node tools/mrbrown/pack_props.mjs [name ...]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, join, weld, simplify, prune, dedup, textureCompress, meshopt, transformMesh, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
/* size: metres, along `along` ('x', 'y' or 'z' of the source after turning, the longest side by default). cutFrac: remove triangles whose middle is below this share of the model's height. */
export const PROPS = {
  vulture: { yaw: -90, size: 0.62, along: 'y', cutFrac: 0.45, stump: true, tris: 18000 },   /* faces +z */
  coffin: { yaw: 0, size: 1.95, along: 'x', tris: 1500 },
  radio: { yaw: 0, size: 0.44, along: 'x', tris: 2500 },   /* its face looks toward +z */
  bike: { yaw: 180, size: 1.75, along: 'z', tris: 3500 },   /* its front is +z */
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const only = process.argv.slice(2);
for (const [name, C] of Object.entries(PROPS)) {
  if (only.length && !only.includes(name)) continue;
  const doc = await io.read(`build/mb-src/${name}.glb`), root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose(); for (const c of root.listCameras()) c.dispose();
  for (const m of root.listMaterials()) { m.setMetallicFactor(Math.min(m.getMetallicFactor(), 0.35)); }
  await doc.transform(flatten(), dedup());
  const scene = root.getDefaultScene() || root.listScenes()[0]; let b = getBounds(scene);
  /* the museum's display stump is pale cream and the bird is dark: drop the triangles whose picture colour is pale and not red (the red head and pink legs stay) */
  if (C.stump) { await doc.transform(join({ keepNamed: false }), weld());
    const tex = root.listTextures()[0], img = sharp(Buffer.from(tex.getImage())), { data, info } = await img.raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    const at = (u, v) => { const x = Math.max(0, Math.min(info.width - 1, Math.floor(u * info.width))), y = Math.max(0, Math.min(info.height - 1, Math.floor(v * info.height))), o = (y * info.width + x) * 4; return [data[o], data[o + 1], data[o + 2]]; };
    let removed = 0, total = 0;
    for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const uv = p.getAttribute('TEXCOORD_0'), idx = p.getIndices(), pos = p.getAttribute('POSITION'); const a = idx.getArray(), keep = [];
      const ymin = b.min[1], ymax = b.max[1];
      for (let i = 0; i < a.length; i += 3) { total++; let u = 0, v = 0, y = 0; for (let k = 0; k < 3; k++) { const e = uv.getElement(a[i + k], [0, 0]); u += e[0] / 3; v += e[1] / 3; y += pos.getElement(a[i + k], [0, 0, 0])[1] / 3; }
        const [r, g, bl] = at(u, v), mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), sat = mx ? (mx - mn) / mx : 0, lum = (r + g + bl) / 3, lowZone = y < ymin + (ymax - ymin) * 0.62;
        const pale = (lum > 125 && sat < 0.42 && !(r > g * 1.35 && r > bl * 1.35 && sat > 0.3)) || (r > bl * 1.28 && g > bl * 1.06 && lum > 60 && !(r > g * 1.4));   /* cream stump, or its brown shadowed parts (feathers are purple-grey, the head red, the legs pink) */   /* not the red head or the pink feet */
        if (lowZone && pale) { removed++; continue; } keep.push(a[i], a[i + 1], a[i + 2]); }
      idx.setArray(new (a.constructor)(keep)); }
    console.log(name, 'stump triangles removed:', removed, 'of', total); await doc.transform(prune()); b = getBounds(root.getDefaultScene() || root.listScenes()[0]); }
  const yaw = C.yaw * Math.PI / 180, co = Math.cos(yaw), si = Math.sin(yaw), ax = { x: 0, y: 1, z: 2 }[C.along];
  const ext = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
  /* a cut changes the height, so cut first (in the source's own units), then measure */
  if (C.cutFrac) { const y0 = b.min[1] + (b.max[1] - b.min[1]) * C.cutFrac; await doc.transform(join({ keepNamed: false }), weld());
    for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { const pos = p.getAttribute('POSITION'), idx = p.getIndices(); if (!idx) continue; const a = idx.getArray(), keep = [];
      for (let i = 0; i < a.length; i += 3) { const yy = (pos.getY ? 0 : 0, [a[i], a[i + 1], a[i + 2]].map((v) => pos.getElement(v, [0, 0, 0])[1])); if ((yy[0] + yy[1] + yy[2]) / 3 >= y0) keep.push(a[i], a[i + 1], a[i + 2]); }
      idx.setArray(new (a.constructor)(keep)); }
    await doc.transform(prune()); b = getBounds(root.getDefaultScene() || root.listScenes()[0]); }
  const ext2 = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]], k = C.size / ext2[ax];
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2;
  const M = [co * k, 0, -si * k, 0, 0, k, 0, 0, si * k, 0, co * k, 0, 0, 0, 0, 1], T = [-(co * cx + si * cz) * k, -b.min[1] * k, -(-si * cx + co * cz) * k];
  for (const node of root.listNodes()) { const src = node.getMesh(); if (!src) continue; const mesh = doc.createMesh(src.getName()); for (const p of src.listPrimitives()) mesh.addPrimitive(p.clone()); node.setMesh(mesh);
    const wm = node.getWorldMatrix(); transformMesh(mesh, mul(translate(T), mul(M, wm))); node.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); const par = node.getParentNode(); if (par) par.removeChild(node), root.listScenes()[0].addChild(node); }
  await doc.transform(prune(), join({ keepNamed: false }), weld());
  let tris = count(root); if (tris > C.tris * 1.1) { await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: C.tris / tris, error: 0.02 }), prune()); tris = count(root); }
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), prune({ keepLeaves: false }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  b = getBounds(root.getDefaultScene() || root.listScenes()[0]);
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync(`games/_mr-brown/site/models/mb_${name}.js`, `(window.__models=window.__models||{})["mb_${name}"]="${Buffer.from(bytes).toString('base64')}";`);
  fs.mkdirSync('build/mb-out', { recursive: true }); fs.writeFileSync(`build/mb-out/mb_${name}.glb`, bytes);
  console.log(name, bytes.length, 'bytes,', tris, 'triangles, size', b.max.map((v, i) => (v - b.min[i]).toFixed(3)).join(' x '));
}
function count(root) { let n = 0; for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) n += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3; return n; }
function translate(t) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]; }
function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k2 = 0; k2 < 4; k2++) s += a[k2 * 4 + r] * b[c * 4 + k2]; o[c * 4 + r] = s; } return o; }
