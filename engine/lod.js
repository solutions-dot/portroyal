/* engine/lod.js: less detail far away, the same picture (7 December 2026).
   An iPhone 12 froze in Port Royal with about 700,000 triangles a frame: every house and every person was drawn at full detail however far off.
   Far away, a person a few pixels tall or a house across the harbour cannot show its small shapes, so they are drawn from fewer triangles.
   - lowGeometry(geo, opts): a copy of a mesh's shape from fewer triangles, made with meshoptimizer's simplifier (the same library the models are packed with).
     It only chooses which of the existing points to join, so colours, texture positions and bone weights stay exactly as they were. The simplifier stops
     before any edge moves more than `error` (a share of the mesh's size), so a small detail that would show is kept. Cached per shape: people of one body
     share one low copy. The new geometry shares the original's point buffers (nothing is sent to the graphics chip twice), only its triangle list is new.
   - farBodies: joined bodies (engine/joinbody.js registers them) switch to their low copy past FAR metres and back inside NEAR. lodTick(camera) runs once a
     frame from engine/perf.js, which wraps every game's draw, so every game gets it. At most one low copy is made per frame, the first time a body is far.
   - copies.js uses lowGeometry for many copies of one model (houses).
   Off with ?nolod (dev, to compare). LOD_STATS (window.__lod) counts what was made and drawn low. See docs/ENGINE.md, "engine/lod.js". */
import * as THREE from 'three';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';

export const LOD_ON = !(typeof location !== 'undefined' && /[?&]nolod\b/.test(location.search));
export const LOD_STATS = { made: 0, ms: 0, trisHi: 0, trisLo: 0, bodies: 0, bodiesLow: 0 };
if (typeof window !== 'undefined') window.__lod = LOD_STATS;
let ready = false; export const lodReady = MeshoptSimplifier.ready.then(() => { ready = MeshoptSimplifier.supported !== false; });

const LOW = new WeakMap();   /* original geometry -> its low copy (or null when it could not be made smaller) */
/* every point's position as plain numbers (a packed model keeps them as small whole numbers with a scale; the shape is the same either way) */
function floatPositions(geo) { const p = geo.attributes.position, n = p.count, out = new Float32Array(n * 3); for (let i = 0; i < n; i++) { out[i * 3] = p.getX(i); out[i * 3 + 1] = p.getY(i); out[i * 3 + 2] = p.getZ(i); } return out; }
/* the low copy: ratio is the share of triangles to aim for, error how far (as a share of the mesh's size) any edge may move. Returns null when not worth it. */
export function lowGeometry(geo, { ratio = 0.3, error = 0.01, minTris = 300, share = true } = {}) {
  if (LOW.has(geo)) return LOW.get(geo);
  if (!ready || !LOD_ON || !geo.index || !geo.attributes.position || geo.groups.length > 1) return null;   /* not yet ready: asked again later */
  const t0 = performance.now(), idx = geo.index, start = geo.drawRange.start || 0, count = Math.min(idx.count - start, geo.drawRange.count);
  if (count / 3 < minTris) { LOW.set(geo, null); return null; }
  const src = new Uint32Array(count); for (let i = 0; i < count; i++) src[i] = idx.getX(start + i);
  const target = Math.max(3, Math.floor(count * ratio / 3) * 3), [lo] = MeshoptSimplifier.simplify(src, floatPositions(geo), 3, target, error, ['ErrorClamped']);
  if (lo.length > count * 0.8) { LOW.set(geo, null); LOD_STATS.ms += performance.now() - t0; return null; }   /* the shape has little to spare: keep it whole */
  let g;
  if (share) { g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); for (const k in geo.morphAttributes) g.morphAttributes[k] = geo.morphAttributes[k]; g.morphTargetsRelative = geo.morphTargetsRelative; }
  else g = geo.clone();
  g.setIndex(new THREE.BufferAttribute(geo.attributes.position.count > 65535 ? lo : Uint16Array.from(lo), 1));
  if (geo.boundingBox) g.boundingBox = geo.boundingBox.clone(); if (geo.boundingSphere) g.boundingSphere = geo.boundingSphere.clone();
  g.userData = { ...geo.userData, lowOf: geo.uuid }; g.name = (geo.name || 'shape') + '_low';
  LOW.set(geo, g); LOD_STATS.made++; LOD_STATS.trisHi += count / 3; LOD_STATS.trisLo += lo.length / 3; LOD_STATS.ms += performance.now() - t0;
  return g;
}

/* ---------- bodies far away ---------- */
const NEAR = 14, FAR = 17;   /* metres: low copy past FAR, full detail again inside NEAR (the gap stops a body flickering between the two) */
const BODIES = new Set(); const _v = new THREE.Vector3(), _c = new THREE.Vector3();
/* engine/joinbody.js hands over each joined mesh it makes */
export function farBody(mesh) { if (LOD_ON && mesh && mesh.geometry && mesh.geometry.index) { mesh.userData.lodHi = mesh.geometry; BODIES.add(mesh); } }
let lastFrame = -1;
export function lodTick(camera, frame) {
  if (!LOD_ON || !camera || frame === lastFrame) return; lastFrame = frame;
  camera.getWorldPosition(_c); let budget = 1, low = 0;
  for (const m of BODIES) {
    if (!m.parent) { if (m.userData.lodHi) m.geometry = m.userData.lodHi; BODIES.delete(m); continue; }   /* unjoined or removed: put its own shape back and forget it */
    const hi = m.userData.lodHi; if (!hi) continue;
    if (m.geometry !== hi && m.geometry.userData.lowOf !== hi.uuid) { m.userData.lodHi = m.geometry; continue; }   /* the body was given a new shape: follow it */
    const d = _v.setFromMatrixPosition(m.matrixWorld).distanceTo(_c), isLow = m.geometry !== hi;
    if (!isLow && d > FAR) { let lo = LOW.get(hi); if (lo === undefined && budget > 0) { budget--; lo = lowGeometry(hi, { ratio: 0.3, error: 0.012 }); } if (lo) m.geometry = lo; }
    else if (isLow && d < NEAR) m.geometry = hi;
    if (m.geometry !== hi) low++;
  }
  LOD_STATS.bodies = BODIES.size; LOD_STATS.bodiesLow = low;
}
