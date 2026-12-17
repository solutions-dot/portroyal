/* engine/copies.js: many copies of a few models drawn together, with less detail far away (7 December 2026).
   Port Royal's street is about thirty copies of six house models, each copy eight pieces, so the town alone cost some 250 draw calls a frame, all at full
   detail even across the harbour. engine/batch.js cannot merge them: in the earthquake every house sinks and tilts on its own.
   drawCopies(roots, parent) draws every piece of every copy through one THREE.BatchedMesh per material (a handful of draw calls for the whole town):
   - each copy and its pieces stay in the scene as they were, so the game moves, hides and shows them as before (sinking, the yard, the camp), the audits read
     them, and anything added to a copy (a sign) is drawn as before. The pieces are only kept off the camera (layers mask 0), as engine/joinbody.js does.
   - every frame each piece's place and visibility are copied into the batch, so the batch follows whatever the game does to the copy.
   - past FAR metres a piece is drawn from its low copy (engine/lod.js lowGeometry), and from its full shape again inside NEAR.
   - see-through pieces, skinned or shape-keyed ones and pieces with several materials are left as they are.
   It suits any set of things the game builds again and again, not only copies of one model: the pier's barrels, crates and sacks (each its own group, so
   engine/batch.js could only merge inside one of them) draw as one call per material too. A piece the batch merged and later split back (batch.js) simply
   draws as itself again.
   It waits for the simplifier (a fraction of a second at load); until then the copies draw as they always did. Returns { batches, records } for checks.
   ?nocopies (dev) leaves the copies alone, to compare. See docs/ENGINE.md, "engine/copies.js". */
import * as THREE from 'three';
import { lowGeometry, lodReady, LOD_ON } from './lod.js';

export const COPIES_STATS = { batches: 0, pieces: 0, low: 0, ms: 0 };
if (typeof window !== 'undefined') window.__copies = COPIES_STATS;
const OFF = typeof location !== 'undefined' && /[?&]nocopies\b/.test(location.search);
const NAMES = ['position', 'normal', 'uv', 'color'], SIZE = { position: 3, normal: 3, uv: 2, color: 4 }, FILL = { position: [0, 0, 0], normal: [0, 1, 0], uv: [0, 0], color: [1, 1, 1, 1] };

/* a geometry with plain number attributes of fixed sizes, so every shape in one batch matches (packed models keep small whole numbers with a scale) */
function plain(geo, names) {
  const n = geo.attributes.position.count, g = new THREE.BufferGeometry();
  for (const k of names) {
    const src = geo.attributes[k], s = SIZE[k], out = new Float32Array(n * s);
    for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) out[i * s + c] = src ? (c < src.itemSize ? src.getComponent(i, c) : 1) : FILL[k][c];
    g.setAttribute(k, new THREE.BufferAttribute(out, s));
  }
  const idx = geo.index, start = geo.drawRange.start || 0, cnt = Math.min((idx ? idx.count : n) - start, geo.drawRange.count), ia = new Uint32Array(cnt);
  for (let i = 0; i < cnt; i++) ia[i] = idx ? idx.getX(start + i) : start + i;   /* a shape without a triangle list gets one, point by point */
  g.setIndex(new THREE.BufferAttribute(ia, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
/* the low copy with only the points it uses (a batch copies every point of each shape it holds) */
function compact(lo) {
  const idx = lo.index.array, map = new Map(), keep = [];
  const ni = new Uint32Array(idx.length); for (let i = 0; i < idx.length; i++) { let j = map.get(idx[i]); if (j === undefined) { j = keep.length; map.set(idx[i], j); keep.push(idx[i]); } ni[i] = j; }
  const g = new THREE.BufferGeometry();
  for (const k in lo.attributes) { const a = lo.attributes[k], s = a.itemSize, out = new Float32Array(keep.length * s); for (let i = 0; i < keep.length; i++) for (let c = 0; c < s; c++) out[i * s + c] = a.array[keep[i] * s + c]; g.setAttribute(k, new THREE.BufferAttribute(out, s)); }
  g.setIndex(new THREE.BufferAttribute(ni, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
/* materials that look the same share a batch: each house model brings its own copy of Iron, Interior and Linen, all alike (26 batches became about 11).
   A material with its own shader code is never shared. The batch draws with the first of them, so a game that later changes one copy alone should mark its
   pieces userData.noCopies. */
const TEXK = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'envMap', 'lightMap'], NUMK = ['roughness', 'metalness', 'emissiveIntensity', 'opacity', 'alphaTest', 'side', 'vertexColors', 'flatShading', 'fog', 'toneMapped', 'envMapIntensity', 'depthWrite', 'depthTest', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits'];
function lookKey(m) { if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || m.isShaderMaterial) return m.uuid; let s = m.type; for (const k of TEXK) s += '|' + (m[k] ? m[k].uuid : ''); for (const k of NUMK) s += '|' + m[k];
  for (const k of ['color', 'emissive', 'specular']) if (m[k]) s += '|' + m[k].getHexString(); if (m.normalScale) s += '|' + m.normalScale.x + ',' + m.normalScale.y; return s; }
const eligible = (o) => o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && !Array.isArray(o.material) && o.material && !o.material.transparent && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count
  && !Object.keys(o.geometry.morphAttributes || {}).length && o.layers.mask !== 0 && !o.userData.noCopies;

/* movingPieces(root): the outermost things inside root marked userData.noBatch (kept out of a merge because they move: dial needles, levers, a tiller).
   Handed to drawCopies, they still move, each on its own, but draw as one call per material (Air Jamaica's flight deck, 15 December 2026: 32 needles and
   the throttles were 50 draw calls). A piece whose material the game changes (a light that goes green) is marked userData.noCopies and stays as it is. */
export function movingPieces(root) {
  const out = [];
  const walk = (o) => { for (const c of o.children) { if (c.userData.grass) continue;   /* grass blades are drawn by their own shader (engine/grass.js), never as copies: taking them hid every blade in Melissa's village (17 December 2026) */
    if (c.userData.noBatch && !c.userData.noCopies && !c.userData.copies) out.push(c); else walk(c); } };
  if (root) walk(root);
  return out;
}

/* renderer and camera (optional, recommended): the batches' shaders are compiled in the background first (renderer.compileAsync), and the copies switch over
   only then, so the change never stalls a frame (a batch needs its own version of each material's shader) */
export function drawCopies(roots, parent, { near = 30, far = 34, ratio = 0.35, error = 0.01, renderer = null, camera = null } = {}) {
  const out = { batches: [], records: [] };
  if (OFF || !roots.length) return out;
  const later = (fn) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200));   /* in a spare moment: never in the way of the title screen or the first frames */
  lodReady.then(() => later(() => { try { build(roots, parent, out, { near, far, ratio, error, renderer, camera }); } catch (e) { console.warn('copies', e); } })).catch((e) => console.warn('copies', e));
  return out;
}

function build(roots, parent, out, o) {
  const t0 = performance.now(), groups = new Map();
  for (const r of roots) r.traverse((m) => { if (!eligible(m)) return; const k = lookKey(m.material) + '|' + m.castShadow + '|' + m.receiveShadow; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); });
  for (const list of groups.values()) {
    const geos = [...new Set(list.map((m) => m.geometry))], names = NAMES.filter((k) => k === 'position' || geos.some((g) => g.attributes[k]));
    const shapes = new Map(); let nv = 0, ni = 0;
    for (const g of geos) {
      const hi = plain(g, names), low = LOD_ON ? lowGeometry(hi, { ratio: o.ratio, error: o.error, share: true }) : null, lo = low ? compact(low) : null;
      shapes.set(g, { hi, lo }); nv += hi.attributes.position.count + (lo ? lo.attributes.position.count : 0); ni += hi.index.count + (lo ? lo.index.count : 0);
    }
    const ref = list[0], bm = new THREE.BatchedMesh(list.length, nv, ni, ref.material);
    bm.name = 'copies_' + (ref.material.name || 'mat'); bm.castShadow = ref.castShadow; bm.receiveShadow = ref.receiveShadow; bm.frustumCulled = false; bm.userData.noBatch = true; bm.userData.copies = true;
    for (const s of shapes.values()) { s.hiId = bm.addGeometry(s.hi); s.loId = s.lo ? bm.addGeometry(s.lo) : -1; }
    const recs = [];
    for (const m of list) {
      const s = shapes.get(m.geometry); m.updateWorldMatrix(true, false);
      const id = bm.addInstance(s.hiId); bm.setMatrixAt(id, m.matrixWorld);
      recs.push({ m, id, s: { hiId: s.hiId, loId: s.loId }, mw: m.matrixWorld.elements.slice(), vis: true, low: false, r: s.hi.boundingSphere.radius, c: s.hi.boundingSphere.center.clone() });   /* only the ids: the plain copies are let go once the batch holds them */
    }
    const own = bm.onBeforeRender, _v = new THREE.Vector3(), _c = new THREE.Vector3();
    bm.onBeforeRender = function (renderer, scene, camera, ...rest) {
      camera.getWorldPosition(_c);
      for (const r of recs) {
        let vis = true, p = r.m; while (p) { if (!p.visible) { vis = false; break; } if (!p.parent && !p.isScene) vis = false; p = p.parent; }
        if (vis !== r.vis) { r.vis = vis; bm.setVisibleAt(r.id, vis); }
        if (!vis) continue;
        const e = r.m.matrixWorld.elements; let moved = false; for (let i = 0; i < 16; i++) if (e[i] !== r.mw[i]) { moved = true; break; }
        if (moved) { for (let i = 0; i < 16; i++) r.mw[i] = e[i]; bm.setMatrixAt(r.id, r.m.matrixWorld); }
        if (r.s.loId >= 0) { const d = _v.copy(r.c).applyMatrix4(r.m.matrixWorld).distanceTo(_c), want = r.low ? d > o.near : d > o.far; if (want !== r.low) { r.low = want; bm.setGeometryIdAt(r.id, want ? r.s.loId : r.s.hiId); COPIES_STATS.low += want ? 1 : -1; } }
      }
      return own.call(this, renderer, scene, camera, ...rest);
    };
    { const bb = new THREE.Box3(), bs = new THREE.Sphere(); for (const sh of shapes.values()) for (const id of [sh.hiId, sh.loId]) if (id >= 0) { bm.getBoundingBoxAt(id, bb); bm.getBoundingSphereAt(id, bs); } }   /* every shape's bounds now, while the points are here: the batch works them out lazily, and the low ones are first needed later */
    bm.raycast = () => {};   /* nothing aims at the batch: a check or a click that needs the houses reads the copies' own pieces */
    shapes.clear();
    /* memory: the batch's points are only needed until they reach the graphics chip (nothing here changes them afterwards), so its own copy is dropped then.
       Phones reload the page when memory runs short, and players see that as a crash. */
    if (o.renderer && o.renderer.domElement) for (const k in bm.geometry.attributes) bm.geometry.attributes[k].onUpload(function () { this.array = new this.array.constructor(0); });   /* only with a renderer to watch: a lost graphics context hands drawing back to the copies (below), since the batch could not upload its points again */
    out.batches.push(bm); out.records.push(...recs);
  }
  COPIES_STATS.ms += performance.now() - t0;
  /* switch over: the batches go in and the copies' own pieces go off the camera in the same moment */
  const go = () => { for (const bm of out.batches) parent.add(bm); for (const r of out.records) { r.m.userData._cpmask = r.m.layers.mask; r.m.layers.mask = 0; r.m.userData.drawnByCopies = true; }   /* off the camera; kept for the game and every check */
    COPIES_STATS.batches += out.batches.length; COPIES_STATS.pieces += out.records.length;
    if (o.renderer && o.renderer.domElement) o.renderer.domElement.addEventListener('webglcontextlost', () => {   /* the batches gave their points away once uploaded: the copies' own pieces draw again, and the batches go */
      for (const bm of out.batches) { if (bm.parent) bm.parent.remove(bm); bm.dispose(); }
      for (const r of out.records) { r.m.layers.mask = r.m.userData._cpmask ?? 1; delete r.m.userData._cpmask; r.m.userData.drawnByCopies = false; }
      COPIES_STATS.batches -= out.batches.length; COPIES_STATS.pieces -= out.records.length; out.batches.length = 0; out.records.length = 0;
    }, { once: true }); };
  if (o.renderer && o.camera && o.renderer.compileAsync) { const g = new THREE.Group(); for (const bm of out.batches) g.add(bm); o.renderer.compileAsync(g, o.camera, parent).then(() => { for (const bm of out.batches) g.remove(bm); go(); }, () => { for (const bm of out.batches) g.remove(bm); go(); }); }
  else go();
}
