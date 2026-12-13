/* engine/lens-check.js: is the camera looking through something? (owner, 23 November 2026, Morant Bay: "The camera cuts through buildings as
   well", and a camera scene framed through a wall of banana leaves). For any game's camera scenes and look moments (rule 10).
     lensBlocked(camera, scene, { near: 1.2 })   -> { share, what }: the share of nine rays across the middle of the view that hit something
                                                    solid within `near` metres of the lens, and the name of the nearest thing hit
     targetHidden(from, to, scene)              -> the name of the first solid thing between two points (a camera and what it looks at), or null
   People (skinned meshes), glows, skies, water and anything marked userData.noAudit are not counted: a person in the foreground is framing,
   a leaf or a roof filling the lens is a fault. */
import * as THREE from 'three';

const ray = new THREE.Raycaster(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const solid = (o, scene = null) => {
  if (!o.isMesh || o.isSkinnedMesh || !o.visible) return false;
  if (o.isBatchedMesh) return false;   /* the one-draw batch of a town's houses (engine/copies.js): nothing can hit it (its raycast is empty and its points are freed once drawn), and asking for its bounds made three.js report "Computed radius is NaN" once for each batch at the first talk (found by Watch mode, 13 December 2026) */
  let top = o;
  for (let p = o; p; p = p.parent) { if (!p.visible || p.userData.noAudit) return false; top = p; }
  if (scene && top !== scene) return false;   /* taken out of the scene since a kept list was made (sceneSolids) */
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  return !(!m || m.isMeshBasicMaterial || m.isSpriteMaterial || m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.6) || o.userData.water);
};
/* the nearest name, and where the thing is, so a hit inside a whole place's group still says which mesh it is */
const nameOf = (o) => {
  let n = null; for (let p = o; p && !n; p = p.parent) if (p.name && !/^(Scene|Group|Object3D)$/.test(p.name)) n = p.name;
  if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  const c = _s2.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld).center;
  const m = Array.isArray(o.material) ? o.material[0] : o.material, col = m?.color ? '#' + m.color.getHexString() : '';
  return (o.name || n || o.geometry?.type || 'a mesh') + (o.name && n && o.name !== n ? ' in ' + n : '') + ' (' + o.geometry.type + ' ' + col + ', centre ' + c.toArray().map((v) => v.toFixed(1)).join(',') + ')';
};
/* Gather the current visible scenery so replacing a mesh does not leave stale
   ray targets. Callers sweeping several rays can reuse this list for one probe. */
const _s = new THREE.Sphere(), _s2 = new THREE.Sphere();
export function solids(scene) {
  const list = [];
  scene.traverseVisible(o => { if (o.isMesh && !o.isSkinnedMesh) list.push(o); });
  return list;
}
/* the same list, kept for a short while: the talk camera, the ceiling check and the automatic Looks ask for it many times a second, and walking
   the whole scene each time was a large part of a talk's cost (12 December 2026, "the camera performance does feel off on desktop"). A place
   built or swapped shows up within `ttl` ms; firstHit still skips anything hidden since. */
const kept = new WeakMap();
export function sceneSolids(scene, ttl = 1000) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let k = kept.get(scene);
  if (!k || now - k.at > ttl) kept.set(scene, k = { at: now, list: solids(scene) });
  return k.list;
}
export function firstHit(from, dir, far, scene, candidates = null) {
  ray.set(from, dir); ray.far = far; ray.near = 0.02;
  const near = [];
  for (const o of candidates || solids(scene)) {
    if (!solid(o, candidates ? scene : null)) continue;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    _s.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    if (_s.distanceToPoint(from) > far) continue;
    if (ray.ray.distanceSqToPoint(_s.center) > _s.radius * _s.radius) continue;
    near.push(o);
  }
  let best = null;
  const rest = [];
  for (const o of near) {
    const g = gridOf(o);
    if (!g) { rest.push(o); continue; }
    const h = gridHit(o, g, from, ray.far);
    if (h && (!best || h.distance < best.distance)) best = h;
  }
  for (const h of ray.intersectObjects(rest, false)) if (!best || h.distance < best.distance) best = h;
  return best;
}

/* A big still mesh (a hillside, a quay, the ground) is cut into a grid of cells once, so a short ray tests only the triangles near it, not all forty
   thousand (12 December 2026: one talk-camera probe took about 67 ms in Xaymaca, nearly all of it in the ground). The grid lies across the mesh's two
   widest sides. The answer is the same as three.js's own raycast: the same faces, the same back-face rule. Smaller, moving, morphing or instanced
   meshes use three.js as before. */
const BIG = 2000, grids = new WeakMap(), _inv = new THREE.Matrix4(), _lr = new THREE.Ray(), _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3(), _hp = new THREE.Vector3(), _e0 = new THREE.Vector3(), _e1 = new THREE.Vector3();
function gridOf(o) {
  const geo = o.geometry;
  if (o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || !geo?.attributes?.position || geo.morphAttributes?.position?.length) return null;
  const pos = geo.attributes.position, count = geo.index ? geo.index.count : pos.count;
  if (count / 3 < BIG) return null;
  let g = grids.get(geo);
  if (g && g.version === pos.version + (geo.index ? geo.index.version * 1e6 : 0)) return g;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox, size = bb.getSize(new THREE.Vector3()).toArray(), axes = [0, 1, 2].sort((i, j) => size[j] - size[i]).slice(0, 2);
  const tris = count / 3, n = Math.max(4, Math.min(128, Math.round(Math.sqrt(tris / 6))));
  const lo = [bb.min.getComponent(axes[0]), bb.min.getComponent(axes[1])], span = [Math.max(1e-6, size[axes[0]]), Math.max(1e-6, size[axes[1]])];
  const cellOf = (v, k) => Math.max(0, Math.min(n - 1, Math.floor((v - lo[k]) / span[k] * n)));
  const buckets = Array.from({ length: n * n }, () => []);
  const idx = (i) => (geo.index ? geo.index.getX(i) : i), tri = [0, 0, 0];
  for (let t = 0; t < tris; t++) {
    let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
    for (let k = 0; k < 3; k++) { const vi = tri[k] = idx(t * 3 + k), u = pos.getComponent(vi, axes[0]), w = pos.getComponent(vi, axes[1]); if (u < u0) u0 = u; if (u > u1) u1 = u; if (w < w0) w0 = w; if (w > w1) w1 = w; }
    for (let a = cellOf(u0, 0); a <= cellOf(u1, 0); a++) for (let c = cellOf(w0, 1); c <= cellOf(w1, 1); c++) buckets[a * n + c].push(t);
  }
  g = { version: pos.version + (geo.index ? geo.index.version * 1e6 : 0), axes, n, lo, span, cellOf, buckets: buckets.map((b) => Int32Array.from(b)), stamp: new Uint32Array(tris), mark: 0, idx };
  grids.set(geo, g);
  return g;
}
function gridHit(o, g, from, far) {
  const geo = o.geometry, pos = geo.attributes.position, mats = Array.isArray(o.material) ? o.material : [o.material];
  const cull = !mats.some((m) => m && m.side !== THREE.FrontSide);   /* three.js culls back faces only for a front-sided material */
  const start = geo.drawRange.start, end = Math.min(geo.index ? geo.index.count : pos.count, start + geo.drawRange.count);
  _inv.copy(o.matrixWorld).invert();
  _lr.copy(ray.ray).applyMatrix4(_inv);
  _e0.copy(ray.ray.origin).addScaledVector(ray.ray.direction, ray.near).applyMatrix4(_inv);
  _e1.copy(ray.ray.origin).addScaledVector(ray.ray.direction, far).applyMatrix4(_inv);
  const [x, y] = g.axes;
  const a0 = g.cellOf(Math.min(_e0.getComponent(x), _e1.getComponent(x)), 0), a1 = g.cellOf(Math.max(_e0.getComponent(x), _e1.getComponent(x)), 0);
  const c0 = g.cellOf(Math.min(_e0.getComponent(y), _e1.getComponent(y)), 1), c1 = g.cellOf(Math.max(_e0.getComponent(y), _e1.getComponent(y)), 1);
  if (++g.mark > 4e9) { g.stamp.fill(0); g.mark = 1; }
  let best = null;
  for (let a = a0; a <= a1; a++) for (let c = c0; c <= c1; c++) for (const t of g.buckets[a * g.n + c]) {
    if (g.stamp[t] === g.mark) continue; g.stamp[t] = g.mark;
    if (t * 3 < start || t * 3 + 2 >= end) continue;
    _ta.fromBufferAttribute(pos, g.idx(t * 3)); _tb.fromBufferAttribute(pos, g.idx(t * 3 + 1)); _tc.fromBufferAttribute(pos, g.idx(t * 3 + 2));
    if (!_lr.intersectTriangle(_ta, _tb, _tc, cull, _hp)) continue;
    const point = _hp.clone().applyMatrix4(o.matrixWorld), distance = point.distanceTo(from);
    if (distance < ray.near || distance > far) continue;
    if (!best || distance < best.distance) best = { distance, point, object: o, faceIndex: t };
  }
  return best;
}
export function lensBlocked(camera, scene, { near = 1.2, spread = 0.16 } = {}) {
  camera.updateMatrixWorld(true); camera.getWorldQuaternion(_q);
  let hits = 0, best = null;
  for (const yx of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    _e.set(yx[1] * spread, yx[0] * spread, 0, 'YXZ');
    _d.set(0, 0, -1).applyEuler(_e).applyQuaternion(_q).normalize();
    const h = firstHit(camera.getWorldPosition(new THREE.Vector3()), _d.clone(), near, scene);
    if (h) { hits++; if (!best || h.distance < best.distance) best = h; }
  }
  return { share: hits / 9, what: best ? nameOf(best.object) : null, at: best ? best.distance : null };
}
/* a mesh whose box (grown by 1.5 m) holds the target is the thing looked at (a building filmed from outside), not something in front of it */
const _bx = new THREE.Box3();
export function targetHidden(from, to, scene) {
  const f = new THREE.Vector3(...from), t = new THREE.Vector3(...to), d = t.clone().sub(f), L = d.length();
  ray.set(f, d.normalize()); ray.near = 0.02; ray.far = Math.min(L * 0.9, L - 0.3);   /* the last 30 cm is the thing itself (a box looked at from a metre away) */
  const cand = solids(scene).filter((o) => solid(o) && !_bx.setFromObject(o).expandByScalar(1.5).containsPoint(t));
  const h = ray.intersectObjects(cand, false)[0];
  return h ? nameOf(h.object) + ' at ' + h.distance.toFixed(1) + ' m' : null;
}
