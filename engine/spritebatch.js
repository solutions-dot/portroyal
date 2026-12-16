/* engine/spritebatch.js: many flame, smoke and dust sprites drawn in one call each kind (16 December 2026).
   A fire is dozens of THREE.Sprite, each its own draw: Eventide's burning ward was 44 flames and 16 smoke puffs, 60 draws a frame. spriteBatch(sprites)
   leaves every sprite where it is, so the game moves, grows, fades, recolours, shows and hides it exactly as before, and the audits still read it; the
   sprites are only kept off the camera (layers mask 0, as engine/joinbody.js does), and one instanced mesh per kind (same picture, same blending) draws
   them all, copying each one's place, size, turn, colour and opacity every frame, facing the camera as a sprite does.
     spriteBatch([...flames, ...smoke]);   // returns the batches, for checks
   Smoke drawn with ordinary blending is sorted far to near each frame, as three.js sorts sprites, so the puffs still lie over one another in the right
   order. Sprites with a size fixed on screen (sizeAttenuation false) are left as they are. ?nospritebatch (dev) leaves every sprite alone, to compare. */
import * as THREE from 'three';

const OFF = typeof location !== 'undefined' && /[?&]nospritebatch\b/.test(location.search);
const QUAD = new THREE.PlaneGeometry(1, 1);
const INV = new THREE.Matrix4(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), QZ = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), P = new THREE.Vector3(), S = new THREE.Vector3(), WS = new THREE.Vector3(), C = new THREE.Color(), CP = new THREE.Vector3();

const keyOf = (m) => [m.map ? m.map.uuid : '-', m.blending, m.depthWrite ? 1 : 0, m.depthTest ? 1 : 0, m.fog ? 1 : 0, m.transparent ? 1 : 0, m.alphaTest || 0, m.toneMapped ? 1 : 0].join('|');
const shown = (o) => { for (let a = o; a; a = a.parent) { if (!a.visible) return false; if (a.isScene) return true; } return false; };

function batchFor(list, parent) {
  const m0 = list[0].material, cap = list.length;
  const mat = new THREE.MeshBasicMaterial({ map: m0.map, transparent: m0.transparent, depthWrite: m0.depthWrite, depthTest: m0.depthTest, blending: m0.blending, fog: m0.fog, alphaTest: m0.alphaTest, toneMapped: m0.toneMapped });   /* one side: the quad always faces the camera (both sides of a see-through thing cost two draws) */
  mat.userData.noGrain = true;
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
  mat.onBeforeCompile = (sh) => {   /* each sprite's own opacity, one number per copy */
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float sbAlpha;\nvarying float vSbAlpha;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSbAlpha = sbAlpha;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSbAlpha;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vSbAlpha;');
  };
  mat.customProgramCacheKey = function () { return THREE.Material.prototype.customProgramCacheKey.call(this) + '|spritebatch'; };
  const geo = QUAD.clone(); geo.setAttribute('sbAlpha', alpha);
  const im = new THREE.InstancedMesh(geo, mat, cap); im.name = 'sprite batch'; im.frustumCulled = false; im.count = 0;
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
  im.userData.noBatch = true; im.userData.noCopies = true; im.userData.spriteBatch = true; im.raycast = () => {};   /* never in the way of a tap */
  im.renderOrder = Math.max(...list.map((s) => s.renderOrder || 0));
  const sorted = m0.blending === THREE.NormalBlending && m0.transparent, order = [];
  im.onBeforeRender = (r, sc, cam) => {
    cam.getWorldQuaternion(Q); cam.getWorldPosition(CP); order.length = 0; INV.copy(im.matrixWorld).invert();   /* the copies are placed in the world, then brought into the batch's own frame */
    for (const s of list) if (shown(s)) { s.getWorldPosition(P); order.push([s, sorted ? CP.distanceToSquared(P) : 0, P.x, P.y, P.z]); }
    if (sorted) order.sort((a, b) => b[1] - a[1]);   /* far first, as three.js draws see-through things */
    let n = 0;
    for (const [s, , x, y, z] of order) {
      const m = s.material; s.parent.getWorldScale(WS); S.set(s.scale.x * WS.x, s.scale.y * WS.y, 1);
      QZ.setFromAxisAngle(Z, m.rotation || 0); M4.compose(P.set(x, y, z), QZ.premultiply(Q), S);
      if (s.center.x !== 0.5 || s.center.y !== 0.5) { const ox = (0.5 - s.center.x) * S.x, oy = (0.5 - s.center.y) * S.y; const off = new THREE.Vector3(ox, oy, 0).applyQuaternion(QZ); M4.setPosition(x + off.x, y + off.y, z + off.z); }
      M4.premultiply(INV); im.setMatrixAt(n, M4); C.copy(m.color); im.setColorAt(n, C); alpha.array[n] = m.opacity; n++;
    }
    if (!n) { M4.makeScale(0, 0, 0); im.setMatrixAt(0, M4); alpha.array[0] = 0; n = 1; }   /* nothing shown: one of no size, so the batch is still asked next frame */
    im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; alpha.needsUpdate = true;
  };
  im.setMatrixAt(0, M4.makeScale(0, 0, 0)); im.count = 1;
  parent.add(im); return im;
}

/* spriteBatch(sprites, parent): draws the sprites through one instanced mesh per kind, added to parent (the sprites' common place by default) */
export function spriteBatch(sprites, parent = null) {
  const out = []; if (OFF) return out;
  const kinds = new Map();
  for (const s of sprites) { if (!s || !s.isSprite || !s.material || s.material.sizeAttenuation === false || s.userData.noSpriteBatch) continue; const k = keyOf(s.material) + '|' + (s.parent ? s.parent.uuid : ''); (kinds.get(k) || kinds.set(k, []).get(k)).push(s); }
  for (const list of kinds.values()) {
    if (list.length < 2) continue;   /* one sprite alone draws as itself */
    const at = parent || list[0].parent; if (!at) continue;
    out.push(batchFor(list, at)); for (const s of list) { s.userData.spriteBatched = true; s.layers.mask = 0; }
  }
  return out;
}
