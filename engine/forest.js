/* engine/forest.js: many copies of a plant drawn cheaply, for every game (30 November 2026; Nanny Town's town had about 230 trees at 3,700 triangles each,
   drawn as five instanced meshes that were never culled, so every tree, behind you or not, counted against the 450,000-triangle budget: 1.2 million).

     instanceForest(parent, levels, spots, { cell, name, shadow, place })
       levels: [{ dist: 0, parts: [{ geo, mat, name }] }, { dist: 60, parts: [...] }]   the full plant near, a lighter one (fewer leaf cards) from dist on
       spots:  [{ x, y, z, ... }]   place(p, M4, color) sets each copy's matrix (world space) and colour
   The spots are split into square patches (cell metres). Each patch is a THREE.LOD holding one instanced mesh per part and level, with its own bounds,
   so a patch out of view is not drawn at all, and a far patch draws its light plant. Three.js picks the level by distance as it draws: no game code
   per frame. Returns { root, meshes } (meshes: the near level's, for the place audit, which reads names). */
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _o = new THREE.Matrix4(), _c = new THREE.Color();
export function instanceForest(parent, levels, spots, { cell = 40, name = '', shadow = true, place } = {}) {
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
