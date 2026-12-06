/* engine/skin.js: skin that reads clearly in every light, one way for every game (owner rule 9: "Skin must read clearly in every light"; faces were
   coming out too dark, at night, indoors, in haze and by firelight). Before this each game lightened skin with its own SKIN_LIGHT, and only Kendal
   (and Port Royal) added a fill so the side away from the light was not black; Nanny Town's faces at night measured 20 of the 55 the face check needs.

     lightSkin(material, { skin, light, pale })   once, when a body's Skin material is made: colour = skin x light (1.55, as Kendal and Marcus Garvey),
                                                  plus a warm glow of its own (emissive, SKIN_TONE) so the shadowed side keeps a face
   The glow follows the scene's light by itself: strong at night and in dim light, faint in full sun (the same curve Kendal used, read from the scene's
   hemisphere and sun lights twice a second), so no game wires it to its time of day. A pale (painted, plaster) figure keeps its own colour. */
import * as THREE from 'three';

export const SKIN_LIGHT = 1.55, SKIN_TONE = 0x96664a;
/* how much glow for the light there is: 0.1 in full daylight, up to 0.55 at night */
export const skinFill = (hemi, sun) => 0.1 + 0.45 * Math.max(0, Math.min(1, (3.0 - (hemi + sun * 0.5)) / 2.1));
const MATS = new Set();
let timer = 0;
function sceneOf(m) { let o = m && m.userData && m.userData.skinOwner; while (o && o.parent) o = o.parent; return o && o.isScene ? o : null; }
function tick() {
  let scene = null; for (const m of MATS) { scene = sceneOf(m); if (scene) break; } if (!scene) return;
  let hemi = 0, sun = 0; scene.traverse((o) => { if (!o.visible) return; if (o.isHemisphereLight) hemi = Math.max(hemi, o.intensity); else if (o.isDirectionalLight) sun = Math.max(sun, o.intensity); });
  const k = skinFill(hemi, sun); for (const m of MATS) m.emissiveIntensity = k;
}
/* Skin never washes out to white (owner, 6 December 2026, Kendal at night: "everyone looks white", "everyone looks light skinned, the lighting / skin colouring is off").
   Skin is lightened 1.55 times so it reads in the dark, but under a strong near light (the coach's ceiling lamps, the lamps and torches at the crash site) the
   red channel went past full, then the green, and a brown face came out pale cream. capSkin lets the lit skin grow only so bright, and scales all three colours
   together when it does, so it stays the same brown: brighter, never paler. Below KNEE nothing changes (shadowed faces keep all their light); above it the
   brightest channel eases toward CAP (linear light; 0.62 is about 205 of 255 on screen). One shader for every skin material (customProgramCacheKey). */
export const SKIN_KNEE = 0.4, SKIN_CAP = 0.62;
const CAP_GLSL = `{ float skMx = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
  if (skMx > ${SKIN_KNEE.toFixed(3)}) { float skR = ${(SKIN_CAP - SKIN_KNEE).toFixed(3)}; float skNew = ${SKIN_KNEE.toFixed(3)} + skR * (1.0 - exp(-(skMx - ${SKIN_KNEE.toFixed(3)}) / skR)); outgoingLight *= skNew / skMx; } }
#include <opaque_fragment>`;
export function capSkin(material) {
  if (!material || material.userData.skinCap) return material; material.userData.skinCap = true;
  if (typeof location !== 'undefined' && /[?&]noskincap/.test(location.search)) return material;   /* ?noskincap: without it, to compare */
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', CAP_GLSL); };
  const key = material.customProgramCacheKey ? material.customProgramCacheKey.bind(material) : () => '';
  material.customProgramCacheKey = () => key() + '|skincap'; material.needsUpdate = true; return material;
}
/* material: a body's Skin material (already its own clone); owner: the mesh that wears it (so the glow can find the scene) */
export function lightSkin(material, { skin = 1, light = SKIN_LIGHT, pale = false, owner = null } = {}) {
  if (!material) return material;
  if (pale) { material.color.setScalar(skin); return material; }
  material.color.setScalar(skin * light); capSkin(material);
  if ('emissive' in material) { material.emissive = new THREE.Color(SKIN_TONE).multiplyScalar(Math.min(1.1, skin)); material.emissiveIntensity = 0.3; material.userData.skinOwner = owner; MATS.add(material); }
  if (!timer && typeof setInterval !== 'undefined') { timer = setInterval(tick, 500); setTimeout(tick, 50); }
  return material;
}
export const skinMaterials = () => MATS;   /* for the checks */
