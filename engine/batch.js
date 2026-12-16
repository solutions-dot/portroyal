/* engine/batch.js: still scenery drawn in as few pieces as its look allows (18 November 2026). Moved here from seven games' own gfx.js
   (bog-walk, eventide, kendal, melissa, nanny, selassie, windrush), which each carried the same copy.
   batchStatic(root) merges every still mesh under root into one mesh per material. Things that move, or are switched on and off one by one,
   are marked userData.noBatch = true and are left alone, with everything inside them.
   New: meshes whose materials differ only in colour (a game makes a new material for each wall, post and plank) are merged too, each piece's
   colour baked into the points of one mesh (the same picture, a fraction of the draw calls). Such a group is watched every frame: if the game
   later changes one of its materials (a window lit at night, a fade, a material made see-through), that group splits back into one mesh per
   material on the spot, and those keep the game's own materials, so they follow every later change as before. Turn the colour step off with
   batchStatic(root, { bake: false }) or ?nobake (dev). */
import { settleFights } from './depthfight.js';
import { dressSurfaces } from './surfaces.js';
import { leafify } from './flora.js';
import { smoothRocks } from './rocks.js';
import { givesLight } from './lightkind.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const BAKE = !(typeof location !== 'undefined' && /[?&]nobake\b/.test(location.search));
export const BATCH_STATS = { meshes: 0, merged: 0, groups: 0, splits: 0 };
if (typeof __DEV__ !== 'undefined' && __DEV__ && typeof window !== 'undefined') window.__BATCH_STATS = BATCH_STATS;   /* dev: what the merge did, for tools/review */
const TEX = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'displacementMap', 'lightMap', 'envMap', 'specularMap', 'gradientMap', 'matcap', 'clearcoatMap', 'clearcoatNormalMap'];
const NUM = ['roughness', 'metalness', 'emissiveIntensity', 'opacity', 'alphaTest', 'side', 'blending', 'envMapIntensity', 'shininess', 'reflectivity', 'clearcoat', 'clearcoatRoughness', 'sheen', 'transmission', 'ior', 'polygonOffsetFactor', 'polygonOffsetUnits', 'bumpScale', 'aoMapIntensity', 'lightMapIntensity', 'normalMapType'];
const BOOL = ['transparent', 'flatShading', 'fog', 'toneMapped', 'depthTest', 'depthWrite', 'colorWrite', 'polygonOffset', 'wireframe', 'visible', 'premultipliedAlpha', 'alphaToCoverage', 'dithering', 'vertexColors'];
/* everything about a material except its colour; null when it must keep its own mesh (a custom shader) */
function look(m) {
  if (!m.color || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || m.isShaderMaterial) return null;
  let s = m.type; for (const k of TEX) s += '|' + (m[k] ? m[k].uuid : ''); for (const k of NUM) if (m[k] !== undefined) s += '|' + m[k]; for (const k of BOOL) if (m[k] !== undefined) s += m[k] ? 1 : 0;
  if (m.emissive) s += '|e' + m.emissive.getHexString(); if (m.specular) s += '|s' + m.specular.getHexString(); if (m.normalScale) s += '|n' + m.normalScale.x + ',' + m.normalScale.y;
  return s;
}
/* a texture by its picture and how it is sampled, not by its copy: walls cut from one picture each carry their own copy, tiled to their size, so they never
   merged (Eventide's ward: 41 walls of one plaster picture, 41 draws, 16 December 2026). The tiling is baked into each piece's uv (bakeUv), which samples
   exactly as before, whatever the wrap. */
const SAMPLER = ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'colorSpace', 'flipY', 'channel', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'format', 'type'];
const texPic = (t) => { if (!t || !t.source || t.isVideoTexture || t.isCubeTexture || t.isRenderTargetTexture || t.isDataArrayTexture || t.userData.ownCopy) return null; let s = t.source.uuid; for (const k of SAMPLER) s += ',' + t[k]; return s; };
/* the one tiling every map of a material shares, or null (maps tiled apart, or a texture that will not travel) */
function uvMatrix(m) { let mx = null; for (const k of TEX) { const t = m[k]; if (!t || k === 'envMap') continue; if (texPic(t) === null) return null; if (t.matrixAutoUpdate) t.updateMatrix();
  if (!mx) mx = t.matrix.clone(); else if (!mx.equals(t.matrix)) return null; } return mx; }
function lookByPicture(m) {
  if (!m.color || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || m.isShaderMaterial || !uvMatrix(m)) return null;
  let s = 'pic:' + m.type; for (const k of TEX) s += '|' + (m[k] ? (k === 'envMap' ? m[k].uuid : texPic(m[k])) : ''); for (const k of NUM) if (m[k] !== undefined) s += '|' + m[k]; for (const k of BOOL) if (m[k] !== undefined) s += m[k] ? 1 : 0;
  if (m.emissive) s += '|e' + m.emissive.getHexString(); if (m.specular) s += '|s' + m.specular.getHexString(); if (m.normalScale) s += '|n' + m.normalScale.x + ',' + m.normalScale.y;
  return s;
}
const UNTILED = new Map();   /* one untiled copy of each picture, shared by every merged mesh that draws it */
function untiled(t) { const k = texPic(t); let u = UNTILED.get(k); if (!u) { u = t.clone(); u.offset.set(0, 0); u.repeat.set(1, 1); u.rotation = 0; u.center.set(0, 0); u.matrixAutoUpdate = true; u.updateMatrix(); u.userData = { ...t.userData, untiled: true }; UNTILED.set(k, u); } return u; }
const tiling = (m) => { const v = []; for (const k of TEX) { const t = m[k]; if (t && k !== 'envMap') v.push(t.offset.x, t.offset.y, t.repeat.x, t.repeat.y, t.rotation, t.center.x, t.center.y); } return v; };
function bakeUv(g, mx) { const uv = g.attributes.uv; if (!uv) return; const e = mx.elements, a = uv.array; for (let i = 0; i < a.length; i += 2) { const x = a[i], y = a[i + 1]; a[i] = e[0] * x + e[3] * y + e[6]; a[i + 1] = e[1] * x + e[4] * y + e[7]; } uv.needsUpdate = true; }
/* lookKey(m, withOffset): a fingerprint of a material in every setting, its colour too: two materials with one key draw the same picture, so a game may merge the
   meshes that carry them (Tivoli's bake.js). settleFights copies a material for every face it lifts, so a place had hundreds of materials that were all alike;
   withOffset false leaves out the polygon offset, to find what a copy was made from. A custom shader keeps its own key (its identity). */
export function lookKey(m, withOffset = true) {
  const l = look(m); if (l === null) return 'own:' + m.uuid; if (withOffset) return l + '|c' + m.color.getHexString();
  let s = m.type; for (const k of TEX) s += '|' + (m[k] ? m[k].uuid : ''); for (const k of NUM) if (m[k] !== undefined && !/^polygonOffset/.test(k)) s += '|' + m[k]; for (const k of BOOL) if (m[k] !== undefined && k !== 'polygonOffset') s += m[k] ? 1 : 0;
  if (m.emissive) s += '|e' + m.emissive.getHexString(); if (m.specular) s += '|s' + m.specular.getHexString(); if (m.normalScale) s += '|n' + m.normalScale.x + ',' + m.normalScale.y; return s + '|c' + m.color.getHexString();
}
/* what a watched material is now: if any of it changes, its group splits */
/* what a watched material is now, as plain values compared in place every frame (no strings: building one per material per frame cost Windrush
   70 ms in 6 s, and its garbage): colour, emissive, the numbers and switches look() reads, and the textures by reference. If any changes, its group splits. */
const state = (m) => { const v = [m.color.r, m.color.g, m.color.b, m.emissive ? m.emissive.r : 0, m.emissive ? m.emissive.g : 0, m.emissive ? m.emissive.b : 0];
  for (const k of NUM) v.push(m[k]); for (const k of BOOL) v.push(m[k]); for (const k of TEX) v.push(m[k]); return v; };
function same(m, v) { if (m.color.r !== v[0] || m.color.g !== v[1] || m.color.b !== v[2]) return false; const e = m.emissive; if ((e ? e.r : 0) !== v[3] || (e ? e.g : 0) !== v[4] || (e ? e.b : 0) !== v[5]) return false;
  let i = 6; for (const k of NUM) if (m[k] !== v[i++]) return false; for (const k of BOOL) if (m[k] !== v[i++]) return false; for (const k of TEX) if (m[k] !== v[i++]) return false; return true; }

/* a mirrored piece (a scale of -1, as Kendal's curved track) turns its triangles inside out when its matrix is baked in: each triangle's last two corners
   swap so its front faces out again. Mirrored pieces were left out of the merge, and Kendal's rescue night drew its 70 track boxes one by one (16 December 2026). */
function flipWinding(g) {
  for (const a of Object.values(g.attributes)) { const n = a.itemSize, arr = a.array;
    for (let t = 0; t + 2 < a.count; t += 3) for (let k = 0; k < n; k++) { const i1 = (t + 1) * n + k, i2 = (t + 2) * n + k, x = arr[i1]; arr[i1] = arr[i2]; arr[i2] = x; } a.needsUpdate = true; }
}
export function batchStatic(root, { bake = BAKE, lines = false, lights = false, prop = false } = {}) {   /* lights: still lamps that share one material are merged into one mesh that keeps that material, so the glow still finds them (15 December 2026); only for a place that never hides one lamp on its own */   /* lines: still plain lines (THREE.Line: wires, cables) of one material join into one LineSegments too (8 December 2026); only for a place that never changes a line it built */
  if (!prop) {   /* a held thing (mergeProp) keeps its look exactly: these change scenery, not props */
  smoothRocks(root);   /* twelve-sided grey stones become lumpy rounded ones (engine/rocks.js) */
  leafify(root);   /* every faceted green ball of leaves becomes a clump of real leaves (engine/flora.js) */
  dressSurfaces(root);   /* big plain walls, floors and houses get real surface pictures first (engine/surfaces.js) */
  }
  settleFights(root);   /* surfaces in one plane are settled first, so nothing flickers (engine/depthfight.js) */
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), rel = new THREE.Matrix4(), buckets = new Map(), lineBuckets = new Map(), dead = [], keep = ['position', 'normal', 'uv', 'color'];
  (function walk(o, skip) {
    if (o.userData.noBatch || skip) skip = true;
    if (!skip && o.isMesh && givesLight(o, Array.isArray(o.material) ? o.material[0] : o.material)) {
      /* a lamp lit by its own material (not only by a mark on the mesh) can join the other lamps of that material: the merged mesh keeps the material, so it is still a light */
      if (lights && !Array.isArray(o.material) && givesLight(null, o.material) && !o.isSkinnedMesh && !o.isInstancedMesh && o.visible && o.geometry.attributes.position && o.geometry.attributes.normal) {
        rel.multiplyMatrices(inv, o.matrixWorld); if (rel.determinant() > 0) {
          const g = o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k); else plain(g, k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
          g.applyMatrix4(rel); const ni = g.index ? g.toNonIndexed() : g; const key = 'light:' + o.material.uuid + (ni.attributes.color ? 'c' : ''); let b = buckets.get(key); if (!b) buckets.set(key, (b = { mat: o.material, geos: [], light: true })); b.geos.push(ni); dead.push(o);
        }
      }
      for (const c of [...o.children]) walk(c, skip); return;
    }   /* a light stays whole, so the glow can find it (engine/lightkind.js) */
    if (!skip && o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.visible && o.geometry.attributes.position && o.geometry.attributes.normal) {
      rel.multiplyMatrices(inv, o.matrixWorld); const det = rel.determinant(); if (det !== 0) {
        const g = o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k); else plain(g, k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        g.applyMatrix4(rel); const ni = g.index ? g.toNonIndexed() : g; if (det < 0) flipWinding(ni); const key = o.material.uuid + (ni.attributes.color ? 'c' : ''); let b = buckets.get(key); if (!b) buckets.set(key, (b = { mat: o.material, geos: [] })); b.geos.push(ni); dead.push(o);
      }
    }
    if (lines && !skip && o.isLine && !o.isLineSegments && !o.isLineLoop && o.visible && !Array.isArray(o.material) && o.material.isLineBasicMaterial && !o.material.transparent && o.geometry.attributes.position) {
      rel.multiplyMatrices(inv, o.matrixWorld); const pa = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pa.count, v = new THREE.Vector3(), seg = [];
      const at = (i) => v.fromBufferAttribute(pa, idx ? idx.getX(i) : i).applyMatrix4(rel);
      for (let i = 0; i < n - 1; i++) { at(i); seg.push(v.x, v.y, v.z); at(i + 1); seg.push(v.x, v.y, v.z); }
      if (seg.length) { const key = 'line:' + o.material.uuid; let b = lineBuckets.get(key); if (!b) lineBuckets.set(key, (b = { mat: o.material, pts: [] })); for (const x of seg) b.pts.push(x); dead.push(o); }
    }
    for (const c of [...o.children]) walk(c, skip);
  })(root, false);
  /* a merged mesh can carry children of its own (dial needles on a panel, a handle on a door): they move up to its parent, in the same place, before
     it goes. Removed with it, they vanished, kept-apart parts and all (Air Jamaica's flight deck lost every needle, 15 December 2026) */
  for (const o of dead) { const par = o.parent; for (const c of [...o.children]) if (!dead.includes(c)) par.attach(c); par.remove(o); }
  for (const b of lineBuckets.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pts, 3)); const l = new THREE.LineSegments(g, b.mat); l.name = 'lines'; l.userData.batched = true; l.matrixAutoUpdate = false; root.add(l); }
  /* one mesh per material, as before; then materials that differ only in colour share one mesh */
  /* pieces of one material whose point data differ (a uv of another size, normals of another kind) used to make mergeGeometries give back nothing, and the
     whole material vanished from the place (found 13 December 2026; no game hits it yet, it guards new models). They are joined
     by kind now, and a piece that still will not join is kept on its own. */
  const sig = (g) => Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize + (g.attributes[k].normalized ? 'n' : '')).join();
  const parts = [];
  for (const b of buckets.values()) {
    const kinds = new Map(); for (const g of b.geos) { const k = sig(g); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(g); }
    if (kinds.size > 1) BATCH_STATS.split = (BATCH_STATS.split || 0) + 1;   /* a material whose pieces were of more than one kind (the merge used to drop it all) */
    for (const geos of kinds.values()) { const g = mergeGeometries(geos, false); if (g) parts.push({ mat: b.mat, g, light: b.light }); else for (const one of geos) parts.push({ mat: b.mat, g: one, light: b.light }); }
  }
  const looks = new Map(); for (const p of parts) { const k = bake && !p.light ? (lookByPicture(p.mat) || look(p.mat)) : null; const key = k === null ? p.mat.uuid + ':' + parts.indexOf(p) : k + (p.g.attributes.color && p.mat.vertexColors ? 'v' : '') ; if (!looks.has(key)) looks.set(key, []); looks.get(key).push(p); }
  let made = 0;
  for (const group of looks.values()) {
    if (group.length === 1 || !bake) { for (const p of group) addMesh(root, p.g, p.mat); made += group.length; continue; }
    made++; joinColours(root, group);
  }
  BATCH_STATS.meshes += dead.length; BATCH_STATS.merged += made;
  return { merged: made, removed: dead.length };
}
/* a packed model keeps its points as small whole numbers (quantized, often interleaved); moving them in place broke them (Port Royal: a house vanished). Plain numbers first, the same values. */
function plain(g, k) { const a = g.attributes[k]; if (!a.isInterleavedBufferAttribute && a.array instanceof Float32Array && !a.normalized) return;
  const n = a.count, s = a.itemSize, f = new Float32Array(n * s); for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) f[i * s + c] = a.getComponent(i, c); g.setAttribute(k, new THREE.BufferAttribute(f, s)); }
/* batchStill(root, keep): batchStatic for a group of scenery, the way Port Royal and Garvey use it. The things in keep (that the game moves,
   shows, hides or recolours later) and everything see-through (still sorted one by one, as before) stay apart; a lone mesh is never batched. */
export function batchStill(root, keep = [], opts = {}) { if (!root || root.isMesh) return null; for (const o of keep) if (o) o.userData.noBatch = true;
  root.traverse((o) => { if (o.isMesh && [].concat(o.material).some((m) => m && m.transparent)) o.userData.noBatch = true; }); return batchStatic(root, opts); }
/* batchPlay(root, keep, opts): what a place does with its still scenery, the same in every game (14 December 2026). In play: every hidden mesh and
   everything in keep stays apart, the rest is merged (batchStill). In a test view (?test=...) or with ?nobatch nothing is merged, so the audits
   still see each part, but the big plain surfaces still get their pictures (dressSurfaces), so the audits see the surfaces players see (Mr Brown
   reported 108 bare surfaces that were dressed in play). */
export function batchPlay(root, keep = [], opts = {}) {
  if (typeof location !== 'undefined' && /[?&](test|nobatch)\b/.test(location.search)) { dressSurfaces(root); return null; }
  root.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; });
  return batchStill(root, keep, opts);
}
/* mergeProp(obj): a thing someone holds or carries is drawn as one piece per material, not as its 10 or 20 parts (Kendal's rescue night drew
   about 300 lantern parts; 16 December 2026). It follows the hand as before, since the merged pieces are its own children. Parts that move on
   their own stay apart: any part named in a userData of the thing (a flame, a lid, a needle), any named part, anything see-through, and
   anything marked noBatch. A lamp keeps its own glow (batchStatic keeps lights whole). In a test view (?test=, ?nobatch) nothing is merged,
   so the held and place audits still see each part. */
const PROP_TESTVIEW = typeof location !== 'undefined' && /[?&](test|nobatch)\b/.test(location.search);
export function mergeProp(obj) {
  if (!obj || obj.isMesh || obj.userData.noMerge || obj.userData.merged) return obj;
  if (PROP_TESTVIEW) return obj;
  const refs = new Set();
  obj.traverse((o) => { for (const v of Object.values(o.userData || {})) { if (v && v.isObject3D) refs.add(v); else if (Array.isArray(v)) for (const x of v) if (x && x.isObject3D) refs.add(x); } });
  obj.traverse((o) => { if (o !== obj && (refs.has(o) || o.name)) o.userData.noBatch = true; });
  const nb = obj.userData.noBatch; obj.userData.noBatch = false;   /* its own mark keeps it apart from the place, not its parts from each other */
  batchStill(obj, [], { prop: true }); obj.userData.noBatch = nb; obj.userData.merged = true; return obj;
}
function addMesh(root, g, mat) { const m = new THREE.Mesh(g, mat); m.userData.batched = true; m.matrixAutoUpdate = false; root.add(m); return m; }
/* several materials alike but for colour: one mesh, colours in its points, watched */
function joinColours(root, group) {
  const geos = [], parts = []; let v = 0; const c = new THREE.Color();
  const copies = TEX.some((k) => k !== 'envMap' && group.some((p) => p.mat[k] !== group[0].mat[k]));   /* pieces of one picture in copies tiled apart: bake each tiling into its uv */
  for (const p of group) { const g = p.g, n = g.attributes.position.count, col = new Float32Array(n * 3), vc = p.mat.vertexColors && g.attributes.color, mc = p.mat.color;
    for (let i = 0; i < n; i++) { if (vc) c.fromBufferAttribute(vc, i); else c.setRGB(1, 1, 1); col[i * 3] = c.r * mc.r; col[i * 3 + 1] = c.g * mc.g; col[i * 3 + 2] = c.b * mc.b; }
    if (g.attributes.color) g.deleteAttribute('color'); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); geos.push(g);
    let mx = null; if (copies) { mx = uvMatrix(p.mat); bakeUv(g, mx); }
    parts.push({ mat: p.mat, v0: v, n, vc: !!vc, baked: mc.clone(), snap: state(p.mat), uvm: mx, tile: copies ? tiling(p.mat) : null }); v += n; }
  const g = mergeGeometries(geos, false); if (!g) return;
  for (const x of geos) x.dispose();
  const mat = group[0].mat.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true; mat.name = (group[0].mat.name || 'batch') + '_colours';
  if (copies) { for (const k of TEX) if (mat[k] && k !== 'envMap') mat[k] = untiled(mat[k]); BATCH_STATS.tiled = (BATCH_STATS.tiled || 0) + group.length; }
  const mesh = addMesh(root, g, mat); BATCH_STATS.groups++;
  WATCHED.push({ root, mesh, parts }); if (!ticking) { ticking = true; requestAnimationFrame(tick); }
}
/* one material's points back out of a joined mesh, with its own vertex colours again (the baked colour divided out) */
function partOf(g, p) {
  const out = new THREE.BufferGeometry(), a = p.v0, n = p.n;
  for (const k of ['position', 'normal', 'uv']) { const at = g.attributes[k]; if (at) out.setAttribute(k, new THREE.BufferAttribute(at.array.slice(a * at.itemSize, (a + n) * at.itemSize), at.itemSize)); }
  if (p.uvm && out.attributes.uv) bakeUv(out, p.uvm.clone().invert());
  if (p.vc) { const src = g.attributes.color.array, col = new Float32Array(n * 3), b = p.baked; for (let i = 0; i < n; i++) { const k = (a + i) * 3; col[i * 3] = b.r ? src[k] / b.r : 1; col[i * 3 + 1] = b.g ? src[k + 1] / b.g : 1; col[i * 3 + 2] = b.b ? src[k + 2] / b.b : 1; } out.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  return out;
}
const sameTiling = (m, v) => { let i = 0; for (const k of TEX) { const t = m[k]; if (t && k !== 'envMap') { if (t.offset.x !== v[i] || t.offset.y !== v[i + 1] || t.repeat.x !== v[i + 2] || t.repeat.y !== v[i + 3] || t.rotation !== v[i + 4] || t.center.x !== v[i + 5] || t.center.y !== v[i + 6]) return false; i += 7; } } return true; };
const WATCHED = []; let ticking = false;
/* a place the game unloads (engine/preload.js unload) leaves the watch list: each entry holds its place, so an unloaded place could never be freed (7 December 2026) */
export function forgetBatched(objs) { for (let i = WATCHED.length - 1; i >= 0; i--) if (objs.has(WATCHED[i].mesh) || objs.has(WATCHED[i].root)) WATCHED.splice(i, 1); }
function tick() {
  requestAnimationFrame(tick);
  for (let i = WATCHED.length - 1; i >= 0; i--) { const w = WATCHED[i]; let moved = false; for (const p of w.parts) if (!same(p.mat, p.snap) || (p.tile && !sameTiling(p.mat, p.tile))) { moved = true; break; } if (!moved) continue;
    WATCHED.splice(i, 1); BATCH_STATS.splits++;   /* the game changed a material: back to one mesh per material, each with the game's own */
    const at = w.mesh.parent || w.root; for (const p of w.parts) { const m = addMesh(at, partOf(w.mesh.geometry, p), p.mat); m.visible = w.mesh.visible; } at.remove(w.mesh); w.mesh.geometry.dispose(); w.mesh.material.dispose(); }
}
if (typeof window !== 'undefined') window.__batch = BATCH_STATS;
