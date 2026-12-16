/* engine/plain-audit.js: finds large flat, plain surfaces (owner, 14 December 2026, The Shark Papers' brig: "flat plain surfaces dont help with the
   realism of the game.. that should be in our audit as well"). A ship's side, a wall, a floor or a roof drawn in one flat colour reads as a
   toy, however good its shape; every big surface needs a texture: planks, plaster, stone, thatch, cloth.
   engine/audit.js adds these lines to every place's report (snapMeshes), so each game's ?test=audit fails until each is textured.
   A mesh is reported when all of these hold:
   - it is lit (a standard, Lambert, Phong or physical material) and opaque: unlit glows, fog cards, flames, the sky and see-through glass are left out;
   - its material has no picture (map) and no shader of its own (onBeforeCompile, a ShaderMaterial: the sea, ground made in a shader);
     colours painted on its corners (vertex colours) do not count: a hull in three flat bands of paint is still plain;
   - it is big enough to read as a surface from where a person walks: at least 2.5 m one way and 1.2 m the other, across its two largest sides,
     measured in its own frame (a rope or spar at a slant is not a surface), and made of broad triangles, not many small pieces (fruit, pebbles);
   - it is not a person (skinned), not far scenery (userData.far), and does not say why it is plain: userData.plain = 'a short reason' (on its material too)
     on the mesh or a parent (a whitewashed wall seen only far off, a painted sign board, a modern plain surface that really is plain).
   - it is not metal (metalness over 0.5: it reads by its sheen) and not water (userData.water on it or a parent);
   - it is still plain when the audit runs: engine/surfaces.js (called by engine/batch.js) dresses most big plain surfaces itself, in two tiers, so
     only what it leaves (a level ground sheet, a window, a place that is never batched, a colour or shape it cannot place) is reported.
   Fix one with engine/building-tex.js (buildingMat: brick, plaster, stone, wood, clapboard, carvel planking ...) or the game's own texture. */
import * as THREE from 'three';
import { leafable } from './flora.js';
import { bigPlain, ownSides, saysPlain } from './surfaces.js';

const LIT = (m) => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshPhysicalMaterial);
const pictured = (m) => !!(m.map || (m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) || m.isShaderMaterial || m.userData?.textured);   /* a picture, or a shader that draws its own grain */
const shiny = (m) => (m.metalness || 0) > 0.5;   /* polished or painted metal reads by its sheen and reflections, not by a picture */
/* plainCandidates(root): every mesh that is plain now, with its report line. engine/audit.js takes them when the place is built (snapMeshes,
   before engine/batch.js merges and engine/surfaces.js dresses), and reports only those still plain when the audit runs (plainNow), so a
   surface the shared dresser gives a picture is not a fault */
export function plainCandidates(root) {
  const out = [], b = new THREE.Box3();
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return;
    const mats = [].concat(o.material);
    if (!mats.every(LIT) || mats.some((m) => m.transparent && m.opacity < 0.95) || mats.some(pictured) || mats.some(shiny)) return;
    for (let q = o; q; q = q.parent) if (q.userData && q.userData.water) return;   /* water reads by its waves and reflections (engine/sea.js, engine/water.js) */
    if (saysPlain(o) || leafable(o) || o.userData.surfaced || o.userData.batched) return;   /* a mesh engine/batch.js merged: its pieces were each judged by the dresser before merging */   /* a tree crown that engine/flora.js turns into leaf cards is not a plain surface */
    if (!bigPlain(o)) return;
    const d = ownSides(o); b.setFromObject(o); const c = b.getCenter(new THREE.Vector3()), m = mats[0];
    out.push({ o, line: `plain surface: ${o.name || o.parent?.name || o.geometry.type} ${d[0].toFixed(1)} by ${d[1].toFixed(1)} m at (${c.x.toFixed(1)}, ${c.y.toFixed(1)}, ${c.z.toFixed(1)}), ${m.color ? '#' + m.color.getHexString() : ''} with no texture (give it one from engine/building-tex.js, or say why in userData.plain)` });
  });
  return out;
}
export const plainNow = (cands) => (cands || []).filter((c) => !c.o.userData.surfaced && ![].concat(c.o.material).some((m) => m && m.map)).map((c) => c.line);
export const plainLines = (root) => plainNow(plainCandidates(root));
