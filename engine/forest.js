/* engine/forest.js: many copies of a plant drawn cheaply, for every game (30 November 2026; Nanny Town's town had about 230 trees at 3,700 triangles each,
   drawn as five instanced meshes that were never culled, so every tree, behind you or not, counted against the 450,000-triangle budget: 1.2 million).

     instanceForest(parent, levels, spots, { cell, name, shadow, place })
       levels: [{ dist: 0, parts: [{ geo, mat, name }] }, { dist: 60, parts: [...] }]   the full plant near, a lighter one (fewer leaf cards) from dist on
       spots:  [{ x, y, z, ... }]   place(p, M4, color) sets each copy's matrix (world space) and colour
   The spots are split into square patches (cell metres). Each patch is a THREE.LOD holding one instanced mesh per part and level, with its own bounds,
   so a patch out of view is not drawn at all, and a far patch draws its light plant. Three.js picks the level by distance as it draws: no game code
   per frame. Returns { root, meshes } (meshes: the near level's, for the place audit, which reads names). */
import * as THREE from 'three';
import { isPhone } from './perf.js';

const _m = new THREE.Matrix4(), _o = new THREE.Matrix4(), _c = new THREE.Color();
/* on a phone (no sun shadows to cast) a whole forest is one instanced mesh per part and level, and each frame the plants in view are packed into it,
   each at its own level by its own distance: the same plants, the same cut-off, but one draw where a patch of 40 m was one draw each (Nanny Town's
   hills: about 80 draws of bark and leaves, 16 December 2026). A desktop keeps the patches, so plants out of view still throw their shadows in.
   The checks (?test) keep the patches too, so the audit reads every plant as before. */
const PACK = () => isPhone() && !(typeof location !== 'undefined' && /[?&](test|nopack)\b/.test(location.search));
const _f = new THREE.Frustum(), _pm = new THREE.Matrix4(), _cp = new THREE.Vector3(), _s = new THREE.Sphere();
export function packedForest(parent, levels, spots, { name, shadow, place }) {
  const root = new THREE.Group(); root.name = (name || 'forest') + ' packed'; root.userData.noBatch = true; parent.add(root);
  const n = spots.length, mats = new Float32Array(n * 16), cols = new Float32Array(n * 3), pos = new Float32Array(n * 3), rad = new Float32Array(n); let tinted = false;
  const radOf = Math.max(0.5, ...levels.flatMap((lv) => lv.parts.filter((p) => p && p.geo).map((p) => { if (!p.geo.boundingSphere) p.geo.computeBoundingSphere(); return p.geo.boundingSphere.center.length() + p.geo.boundingSphere.radius; })));
  spots.forEach((p, i) => { _c.set(0xffffff); place(p, _m, _c); _m.toArray(mats, i * 16); cols[i * 3] = _c.r; cols[i * 3 + 1] = _c.g; cols[i * 3 + 2] = _c.b; if (_c.getHex() !== 0xffffff) tinted = true;
    pos[i * 3] = _m.elements[12]; pos[i * 3 + 1] = _m.elements[13]; pos[i * 3 + 2] = _m.elements[14]; rad[i] = radOf * _m.getMaxScaleOnAxis(); });
  const dist = levels.map((lv) => lv.dist || 0), lists = levels.map(() => new Uint32Array(n)), counts = levels.map(() => 0), meshes = [], all = [];
  let frame = -1;
  const sort = (renderer, camera) => {   /* once a frame, whichever mesh is drawn first: the plants in view, each in the list of its level */
    const f = renderer.info.render.frame; if (f === frame) return; frame = f;
    root.updateWorldMatrix(true, false); const W = root.matrixWorld; _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _f.setFromProjectionMatrix(_pm); camera.getWorldPosition(_cp);
    for (let l = 0; l < counts.length; l++) counts[l] = 0;
    for (let i = 0; i < n; i++) {
      _s.center.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(W); _s.radius = rad[i]; if (!_f.intersectsSphere(_s)) continue;
      const d = _s.center.distanceTo(_cp); let l = 0; for (let k = 1; k < dist.length; k++) if (d >= dist[k]) l = k;
      lists[l][counts[l]++] = i;
    }
  };
  levels.forEach((lv, li) => {
    for (const part of lv.parts) {
      if (!part || !part.geo) continue;
      const im = new THREE.InstancedMesh(part.geo, part.mat, n); im.name = part.name || name; im.userData.noBatch = true; im.castShadow = shadow; im.receiveShadow = false; im.frustumCulled = false;
      if (tinted) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      im.count = 0;
      im.onBeforeRender = (renderer, scene, camera) => {
        sort(renderer, camera); const L = lists[li], c = counts[li], A = im.instanceMatrix.array, C = im.instanceColor && im.instanceColor.array;
        for (let j = 0; j < c; j++) { const i = L[j]; A.set(mats.subarray(i * 16, i * 16 + 16), j * 16); if (C) C.set(cols.subarray(i * 3, i * 3 + 3), j * 3); }
        im.count = c; im.instanceMatrix.needsUpdate = true; if (C) im.instanceColor.needsUpdate = true;
      };
      root.add(im); all.push(im); if (li === 0) meshes.push(im);
    }
  });
  /* a mesh drawn with no copies is never asked again, so each keeps at least one (a plant of no size) until the frame sorts it */
  for (const im of all) { const prev = im.onBeforeRender; im.onBeforeRender = (r, sc, cam, ...rest) => { prev(r, sc, cam, ...rest); if (!im.count) { im.setMatrixAt(0, _z); im.count = 1; im.instanceMatrix.needsUpdate = true; } }; im.setMatrixAt(0, _z); im.count = 1; }
  return { root, meshes, packed: true };
}
const _z = new THREE.Matrix4().makeScale(0, 0, 0);
export function instanceForest(parent, levels, spots, { cell = 40, name = '', shadow = true, place } = {}) {
  if (PACK() && spots.length) return packedForest(parent, levels, spots, { name, shadow, place });
  const root = new THREE.Group(); root.name = (name || 'forest') + ' patches'; root.userData.noBatch = true; parent.add(root);
  const cells = new Map(); for (const p of spots) { const k = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell); (cells.get(k) || cells.set(k, []).get(k)).push(p); }
  const meshes = [];
  for (const list of cells.values()) {
    const cx = list.reduce((s, p) => s + p.x, 0) / list.length, cz = list.reduce((s, p) => s + p.z, 0) / list.length, cy = list.reduce((s, p) => s + p.y, 0) / list.length;
    const lod = new THREE.LOD(); lod.position.set(cx, cy, cz); lod.userData.noBatch = true; root.add(lod); _o.makeTranslation(-cx, -cy, -cz);
    levels.forEach((lv, li) => {
      const g = new THREE.Group(); g.userData.noBatch = true;
      for (const part of lv.parts) {
        if (!part || !part.geo) continue;
        const im = new THREE.InstancedMesh(part.geo, part.mat, list.length); im.name = part.name || name; im.userData.noBatch = true; im.castShadow = shadow; im.receiveShadow = false;
        list.forEach((p, i) => { _c.set(0xffffff); place(p, _m, _c); im.setMatrixAt(i, _m.premultiply(_o)); if (im.instanceColor || _c.getHex() !== 0xffffff) im.setColorAt(i, _c); });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.frustumCulled = true;
        g.add(im); if (li === 0) meshes.push(im);
      }
      lod.addLevel(g, lv.dist || 0);
    });
  }
  return { root, meshes };
}
