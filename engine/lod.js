/* engine/lod.js: less detail far away, the same picture (7 December 2026).
   An iPhone 12 froze in Port Royal with about 700,000 triangles a frame: every house and every person was drawn at full detail however far off.
   Far away, a person a few pixels tall or a house across the harbour cannot show its small shapes, so they are drawn from fewer triangles.
   - lowGeometry(geo, opts): a copy of a mesh's shape from fewer triangles, made with meshoptimizer's simplifier (the same library the models are packed with).
     It only chooses which of the existing points to join, so colours, texture positions and bone weights stay exactly as they were. The simplifier stops
     before any edge moves more than `error` (a share of the mesh's size), so a small detail that would show is kept. Cached per shape: people of one body
     share one low copy. The new geometry shares the original's point buffers (nothing is sent to the graphics chip twice), only its triangle list is new.
   - farBodies: joined bodies, and the pieces left out of the join (the skin, the face; engine/joinbody.js registers both) switch to their low copy past FAR metres and back inside NEAR. lodTick(camera) runs once a
     frame from engine/perf.js, which wraps every game's draw, so every game gets it. New low copies are made the first time a body is far, only as many as fit in 3 ms of a frame.
   - copies.js uses lowGeometry for many copies of one model (houses).
   Off with ?nolod (dev, to compare). LOD_STATS (window.__lod) counts what was made and drawn low. See docs/ENGINE.md, "engine/lod.js". */
import * as THREE from 'three';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';

export const LOD_ON = !(typeof location !== 'undefined' && /[?&]nolod\b/.test(location.search));
export const LOD_STATS = { made: 0, ms: 0, trisHi: 0, trisLo: 0, bodies: 0, bodiesLow: 0, whole: 0, wholeTris: 0, far: 0 };
if (typeof window !== 'undefined') window.__lod = LOD_STATS;
let ready = false; export const lodReady = MeshoptSimplifier.ready.then(() => { ready = MeshoptSimplifier.supported !== false; });

const LOW = new WeakMap(), IDX_LOW = new WeakMap();   /* points of a shape -> its simplified triangle lists, by step */   /* original geometry -> its low copy (or null when it could not be made smaller) */
/* every point's position as plain numbers (a packed model keeps them as small whole numbers with a scale; the shape is the same either way) */
function floatPositions(geo) { const p = geo.attributes.position, n = p.count, out = new Float32Array(n * 3); for (let i = 0; i < n; i++) { out[i * 3] = p.getX(i); out[i * 3 + 1] = p.getY(i); out[i * 3 + 2] = p.getZ(i); } return out; }
/* the low copy: ratio is the share of triangles to aim for, error how far (as a share of the mesh's size) any edge may move. Returns null when not worth it. */
export function lowGeometry(geo, { ratio = 0.3, error = 0.01, minTris = 300, share = true, cache = LOW, tier = 1 } = {}) {
  const LOW = cache; if (LOW.has(geo)) return LOW.get(geo);
  if (!ready || !LOD_ON || !geo.index || !geo.attributes.position || geo.groups.length > 1) return null;   /* not yet ready: asked again later */
  const t0 = performance.now(), idx = geo.index, start = geo.drawRange.start || 0, count = Math.min(idx.count - start, geo.drawRange.count);
  if (count / 3 < minTris) { LOW.set(geo, null); return null; }
  /* shapes that share their points and triangle list (one body in many colours, engine/joinbody.js) share one simplified list: made once, not per colour */
  const sameKey = geo.attributes.position, done = !start && count === idx.count ? (IDX_LOW.get(sameKey) || {})[tier] : undefined;
  let lo;
  if (done !== undefined) lo = done;
  else { const src = new Uint32Array(count); for (let i = 0; i < count; i++) src[i] = idx.getX(start + i);
  const target = Math.max(3, Math.floor(count * ratio / 3) * 3); [lo] = MeshoptSimplifier.simplify(src, floatPositions(geo), 3, target, error, ['ErrorClamped']);
  if (!start && count === idx.count) { const e = IDX_LOW.get(sameKey) || {}; e[tier] = lo; IDX_LOW.set(sameKey, e); } }
  if (lo.length > count * 0.8) { LOD_STATS.whole++; LOD_STATS.wholeTris += count / 3; LOW.set(geo, null); LOD_STATS.ms += performance.now() - t0; return null; }   /* the shape has little to spare: keep it whole */
  let g;
  if (share) { g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); for (const k in geo.morphAttributes) g.morphAttributes[k] = geo.morphAttributes[k]; g.morphTargetsRelative = geo.morphTargetsRelative; }
  else g = geo.clone();
  g.setIndex(new THREE.BufferAttribute(geo.attributes.position.count > 65535 ? lo : Uint16Array.from(lo), 1));
  if (geo.boundingBox) g.boundingBox = geo.boundingBox.clone(); if (geo.boundingSphere) g.boundingSphere = geo.boundingSphere.clone();
  g.userData = { ...geo.userData, lowOf: geo.uuid, tier }; g.name = (geo.name || 'shape') + (tier === 2 ? '_far' : '_low');
  LOW.set(geo, g); LOD_STATS.made++; LOD_STATS.trisHi += count / 3; LOD_STATS.trisLo += lo.length / 3; LOD_STATS.ms += performance.now() - t0;
  return g;
}

/* ---------- bodies far away ---------- */
const NEAR = 14, FAR = 17, NEAR2 = 30, FAR2 = 34, LOW2 = new WeakMap();   /* a second, lighter step past FAR2 (16 December 2026: Sangster's funeral crowd drew a million triangles); at 34 m on a phone one pixel is about 11 cm, and this shape keeps within about 5 cm */   /* metres: low copy past FAR, full detail again inside NEAR (the gap stops a body flickering between the two) */
const BODIES = new Set(), HI = new WeakMap(); const _v = new THREE.Vector3(), _c = new THREE.Vector3();   /* HI: each piece's own shape, kept here and not in userData (three.js copies userData as JSON when a body is cloned, which turned the shape into a plain object) */
/* every piece of a body back to its own shape, before engine/joinbody.js joins it again (the joined shape is made from the pieces' shapes) */
export function fullShapes(root) { root.traverse((o) => { const h = HI.get(o); if (h && o.geometry !== h) o.geometry = h; }); }
export const hasFar = (o) => HI.has(o);
export const farMeshes = () => BODIES;   /* for engine/standin.js: every body piece the switch knows */
/* engine/joinbody.js hands over each joined mesh it makes, and each piece it leaves as it is (a body's skin and its face, which has the talking shapes) */
/* a person's eyes (MakeHuman's "Human.low-poly", see-through, a few centimetres wide) are left out past FAR2 and come back inside NEAR2: at 34 m an eye is a
   fifth of a pixel on a phone and about one on a wide screen, yet each was a draw of its own (Sangster's funeral: 91 people, 91 draws for their eyes,
   16 December 2026). Kept off the camera by its layers, as a joined piece is, so the game and the checks see it as before. */
const EYE = /^(Human\.low-poly|Eyes?)$/, EYES = new Set();
export function farBody(mesh) { if (!LOD_ON || !mesh || !mesh.geometry) return; if (mesh.material && !Array.isArray(mesh.material) && EYE.test(mesh.material.name || '')) { EYES.add(mesh); return; } if (mesh.geometry.index && !HI.has(mesh)) { HI.set(mesh, mesh.geometry); BODIES.add(mesh); } }
/* an unloaded place's pieces leave the list (engine/preload.js unload) */
export function forgetLOD(objs) { for (const m of [...BODIES]) if (objs.has(m)) BODIES.delete(m); for (const m of [...EYES]) if (objs.has(m)) EYES.delete(m); }
let lastFrame = -1;
export function lodTick(camera, frame) {
  if (!LOD_ON || !camera || frame === lastFrame) return; lastFrame = frame;
  camera.getWorldPosition(_c); let low = 0, far = 0; const t0 = performance.now();
  for (const m of BODIES) {
    if (!m.parent) { const h0 = HI.get(m); if (h0) m.geometry = h0; BODIES.delete(m); continue; }   /* unjoined or removed: put its own shape back and forget it */
    const hi = HI.get(m); if (!hi) continue;
    if (m.layers.mask === 0) { if (m.geometry !== hi) m.geometry = hi; continue; }   /* a piece joined into its body's one mesh (engine/joinbody.js) is off the camera: it keeps its own shape */
    if (m.geometry !== hi && m.geometry.userData.lowOf !== hi.uuid) { HI.set(m, m.geometry); continue; }   /* the body was given a new shape: follow it */
    const d = _v.setFromMatrixPosition(m.matrixWorld).distanceTo(_c), tier = m.geometry === hi ? 0 : (m.geometry.userData.tier || 1);
    const want = d < NEAR ? 0 : d > FAR2 ? 2 : tier === 2 && d > NEAR2 ? 2 : d > FAR ? 1 : tier === 0 ? 0 : 1;   /* a gap at each step stops a body flickering between two */
    if (want !== tier) {
      if (want === 0) m.geometry = hi;
      else {
        const take = (w) => { const C = w === 2 ? LOW2 : LOW; let lo = C.get(hi); if (lo === undefined && performance.now() - t0 < 3) lo = w === 2 ? lowGeometry(hi, { ratio: 0.12, error: 0.03, cache: LOW2, tier: 2 }) : lowGeometry(hi, { ratio: 0.3, error: 0.012 }); return lo; };   /* new copies only while this frame has spent under 3 ms on them */
        const lo = take(want) || (want === 2 && tier === 0 ? take(1) : null); if (lo) m.geometry = lo;
      }
    }
    if (m.geometry !== hi) low++; if (d > FAR) far++;
  }
  let eyesOut = 0;
  for (const m of EYES) {
    if (!m.parent) { EYES.delete(m); continue; }
    const out = m.userData._emask !== undefined, d = _v.setFromMatrixPosition(m.matrixWorld).distanceTo(_c);
    if (!out && d > FAR2 && m.layers.mask !== 0) { m.userData._emask = m.layers.mask; m.layers.mask = 0; }
    else if (out && d < NEAR2) { m.layers.mask = m.userData._emask; delete m.userData._emask; }
    if (m.userData._emask !== undefined) eyesOut++;
  }
  LOD_STATS.bodies = BODIES.size; LOD_STATS.bodiesLow = low; LOD_STATS.far = far; LOD_STATS.eyesOut = eyesOut;
}
