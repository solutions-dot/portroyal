/* engine/plain-audit.js: finds large flat, plain surfaces (owner, 14 December 2026, The Shark Papers' brig: "flat plain surfaces dont help with the
   realism of the game.. that should be in our audit as well"). A ship's side, a wall, a floor or a roof drawn in one flat colour reads as a
   toy, however good its shape; every big surface needs a texture: planks, plaster, stone, thatch, cloth.
   engine/audit.js adds these lines to every place's report (snapMeshes), so each game's ?test=audit fails until each is textured.
   A mesh is reported when all of these hold:
   - it is lit (a standard, Lambert, Phong or physical material) and opaque: unlit glows, fog cards, flames, the sky and see-through glass are left out;
   - its material has no picture (map) and no shader of its own (onBeforeCompile, a ShaderMaterial: the sea, ground made in a shader);
     colours painted on its corners (vertex colours) do not count: a hull in three flat bands of paint is still plain;
   - it is big enough to read as a surface from where a person walks: at least 2.5 m one way and 1.2 m the other, across its two largest sides,
     measured in its own frame (a rope or spar at a slant is not a surface);
   - it is not a person (skinned), not far scenery (userData.far), and does not say why it is plain: userData.plain = 'a short reason'
     on the mesh or a parent (a whitewashed wall seen only far off, a painted sign board, a modern plain surface that really is plain).
   Fix one with engine/building-tex.js (buildingMat: brick, plaster, stone, wood, clapboard, carvel planking ...) or the game's own texture. */
import * as THREE from 'three';
import { leafable } from './flora.js';

const LIT = (m) => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshPhysicalMaterial);
const pictured = (m) => !!(m.map || (m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) || m.isShaderMaterial || m.userData?.textured);   /* a picture, or a shader that draws its own grain */
const plainWhy = (o, root) => { for (let a = o; a && a !== root.parent; a = a.parent) if (a.userData && (a.userData.plain || a.userData.far)) return true; return false; };

const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _k = new THREE.Vector3();
export function plainLines(root, { min = 2.5, side = 1.2 } = {}) {
  const out = [], b = new THREE.Box3(), s = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return;
    const mats = [].concat(o.material);
    if (!mats.every(LIT) || mats.some((m) => m.transparent && m.opacity < 0.95) || mats.some(pictured)) return;
    if (plainWhy(o, root) || leafable(o)) return;   /* a tree crown that engine/flora.js turns into leaf cards is not a plain surface */
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const gb = o.geometry.boundingBox; if (!gb || !isFinite(gb.min.x)) return;
    o.updateWorldMatrix(true, false); o.matrixWorld.decompose(_p, _q, _k);   /* measured in the shape's own frame, scaled: a thin rope or spar set at a slant is still thin */
    gb.getSize(s); const d = [Math.abs(s.x * _k.x), Math.abs(s.y * _k.y), Math.abs(s.z * _k.z)].sort((p, q) => q - p);
    b.copy(gb).applyMatrix4(o.matrixWorld);
    if (d[0] < min || d[1] < side) return;
    const c = b.getCenter(new THREE.Vector3()), m = mats[0];
    out.push(`plain surface: ${o.name || o.parent?.name || o.geometry.type} ${d[0].toFixed(1)} by ${d[1].toFixed(1)} m at (${c.x.toFixed(1)}, ${c.y.toFixed(1)}, ${c.z.toFixed(1)}), ${m.color ? '#' + m.color.getHexString() : ''} with no texture (give it one from engine/building-tex.js, or say why in userData.plain)`);
  });
  return out;
}
