/* games/tivoli/src/bake.js: merge everything static in a built place into one mesh per material, and map textures by WORLD position (a material with
   userData.tile = metres per repeat), so a wall never stretches whatever its size. Used by street.js and backowall.js. */
import { dressSurfaces } from '../../../engine/surfaces.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { settleFights } from '../../../engine/depthfight.js';
import { lookKey } from '../../../engine/batch.js';

export function bake(g, noShadow = []) {
  dressSurfaces(g);   /* big plain surfaces get the engine's pictures first (engine/surfaces.js), as engine/batch.js does for the other games */
  settleFights(g);   /* surfaces in one plane settled first, so nothing flickers (engine/depthfight.js, as engine/batch.js does for the other games) */
  const buckets = new Map(), keep = []; g.updateMatrixWorld(true);
  const live = []; g.traverse((o) => { if (o.userData.liveSwap) live.push(o); });   /* a car whose real model arrives later (engine/carmodels.js) stays a group of its own */
  const inLive = (o) => { for (let a = o; a; a = a.parent) if (a.userData.liveSwap) return true; return false; };
  g.traverse((o) => {
    if (!o.isMesh || inLive(o)) return; if (o.userData.floraPart || o.userData.hills || o.material.vertexColors || o.name === 'vehicleGlass') { keep.push(o); return; }   /* trees, hills and the engine's cars (engine/flora.js, engine/hills.js, engine/cars.js) keep their own shapes, colours and pictures */
    let ge = o.geometry.clone(); ge.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(ge.attributes)) if (!['position', 'normal', 'uv'].includes(k)) ge.deleteAttribute(k);
    if (ge.index) ge = ge.toNonIndexed(); const m = o.material;
    if (m.userData.tile) { const p = ge.attributes.position, n = ge.attributes.normal, uv = new Float32Array(p.count * 2), t = m.userData.tile;
      for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        if (ax >= ay && ax >= az) { uv[i * 2] = p.getZ(i) / t; uv[i * 2 + 1] = p.getY(i) / t; } else if (ay >= az) { uv[i * 2] = p.getX(i) / t; uv[i * 2 + 1] = p.getZ(i) / t; } else { uv[i * 2] = p.getX(i) / t; uv[i * 2 + 1] = p.getY(i) / t; } }
      ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    const key = lookKey(m) + '|t' + (m.userData.tile || 0);   /* materials alike in every setting merge: settleFights had made a copy for each face it lifted, and a bucket per copy left hundreds of meshes (7 December 2026) */
    (buckets.get(key) || buckets.set(key, { m, gs: [] }).get(key)).gs.push(ge);
  });
  const out = new THREE.Group();
  const noShadowKeys = new Set(noShadow.map((m) => lookKey(m, false)));   /* a copy made by settleFights still counts as the ground it was made from */
  for (const { m, gs } of buckets.values()) { const me = new THREE.Mesh(mergeGeometries(gs), m); me.castShadow = !noShadow.includes(m) && !noShadowKeys.has(lookKey(m, false)); me.receiveShadow = true; out.add(me); }
  for (const o of [...keep, ...live]) { out.attach(o); o.updateMatrixWorld(true); }
  return out;
}
