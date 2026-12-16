/* engine/skin.js: skin that reads clearly in every light, one way for every game (owner rule 9: "Skin must read clearly in every light"; faces were
   coming out too dark, at night, indoors, in haze and by firelight). Before this each game lightened skin with its own SKIN_LIGHT, and only Kendal
   (and Port Royal) added a fill so the side away from the light was not black; Nanny Town's faces at night measured 20 of the 55 the face check needs.

     lightSkin(material, { skin, light, pale })   once, when a body's Skin material is made: colour = skin x light (1.55, as Kendal and Marcus Garvey),
                                                  plus a warm glow of its own (emissive, SKIN_TONE) so the shadowed side keeps a face
   The glow follows the scene's light by itself: strong at night and in dim light, faint in full sun (the same curve Kendal used, read from the scene's
   hemisphere and sun lights twice a second), so no game wires it to its time of day. A pale (painted, plaster) figure keeps its own colour. */
import * as THREE from 'three';

export const SKIN_LIGHT = 1.55, SKIN_TONE = 0x96664a;
/* how dark it is, 0 in full daylight to 1 at night, from the scene's hemisphere and sun light */
export const skinDark = (hemi, sun) => Math.max(0, Math.min(1, (3.0 - (hemi + sun * 0.5)) / 2.1));
/* how much glow for the light there is: 0.1 in full daylight, up to 0.35 at night. It was 0.55 at night until 6 December 2026: with it every face glowed far
   brighter than the dark around it, and the owner saw "everyone looks white" in Kendal's night coach and at the crash site. 0.35 still gives a face turned
   away from every lamp about 60 of the 55 brightness the face check needs. */
export const skinFill = (hemi, sun) => 0.1 + 0.25 * skinDark(hemi, sun);
const MATS = new Set();
/* the mesh that wears each skin material. Kept here, not in material.userData: material.clone() copies userData through JSON, and a whole body there
   made Port Royal's load stop when it cloned a skin material (15 December 2026) */
const OWNER = new WeakMap();
let timer = 0;
function sceneOf(m) { let o = m && OWNER.get(m); while (o && o.parent) o = o.parent; return o && o.isScene ? o : null; }
function tick() {
  let scene = null; for (const m of MATS) { scene = sceneOf(m); if (scene) break; } if (!scene) return;
  let hemi = 0, sun = 0; scene.traverse((o) => { if (!o.visible) return; if (o.isHemisphereLight) hemi = Math.max(hemi, o.intensity); else if (o.isDirectionalLight) sun = Math.max(sun, o.intensity); });
  applySkinLight(hemi, sun);
}
/* set the glow and the cap for the light there is now (a game may call it as soon as its time of day changes; the engine also does it twice a second) */
/* a place drawn darker on purpose (a lower tone-mapping exposure, as Port Royal's camp after the quake) tells the engine how much darker, so faces keep
   the same glow there: skinExposure(1.3 / 0.98) while it lasts, skinExposure(1) after (15 December 2026) */
let EXPO = 1;
export function skinExposure(k = 1) { EXPO = Math.max(0.5, Math.min(2, k)); }
export function applySkinLight(hemi, sun) { const k = Math.min(0.5, skinFill(hemi, sun) * EXPO), d = skinDark(hemi, sun); for (const m of MATS) m.emissiveIntensity = k; CAP_U.value.set(SKIN_KNEE - 0.12 * d, SKIN_CAP - 0.17 * d); }
/* Skin never washes out to white (owner, 6 December 2026, Kendal at night: "everyone looks white", "everyone looks light skinned, the lighting / skin colouring is off").
   Skin is lightened 1.55 times so it reads in the dark, but under a strong near light (the coach's ceiling lamps, the lamps and torches at the crash site) the
   red channel went past full, then the green, and a brown face came out pale cream. capSkin lets the lit skin grow only so bright, and scales all three colours
   together when it does, so it stays the same brown: brighter, never paler. Below KNEE nothing changes (shadowed faces keep all their light); above it the
   brightest channel eases toward CAP (linear light; 0.62 is about 205 of 255 on screen). One shader for every skin material (customProgramCacheKey).
   At night the cap is lower (knee 0.28, cap 0.45: about 180 of 255), so a lamp-lit face is a warm brown in the dark, not the brightest thing in the picture. */
export const SKIN_KNEE = 0.4, SKIN_CAP = 0.62;
const CAP_U = { value: new THREE.Vector2(SKIN_KNEE, SKIN_CAP) };   /* one uniform shared by every skin material: x the knee, y the cap */
const CAP_GLSL = `{ float skMx = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
  if (skMx > skinCap.x) { float skR = skinCap.y - skinCap.x; float skNew = skinCap.x + skR * (1.0 - exp(-(skMx - skinCap.x) / skR)); outgoingLight *= skNew / skMx; } }
#include <opaque_fragment>`;
export function capSkin(material) {
  if (!material || material.userData.skinCap) return material; material.userData.skinCap = true;
  if (typeof location !== 'undefined' && /[?&]noskincap/.test(location.search)) return material;   /* ?noskincap: without it, to compare */
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => { if (prev) prev.call(material, sh, r);   /* with the material: the engine's own hook (engine/look.js) reads it to give skin its look (15 December 2026: called without it, every capped skin in the games lost the new skin, eyes and talk light) */
    sh.uniforms.skinCap = CAP_U; sh.fragmentShader = 'uniform vec2 skinCap;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', CAP_GLSL); };
  const key = material.customProgramCacheKey ? material.customProgramCacheKey.bind(material) : () => '';
  material.customProgramCacheKey = () => key() + '|skincap'; material.needsUpdate = true; return material;
}
/* material: a body's Skin material (already its own clone); owner: the mesh that wears it (so the glow can find the scene) */
/* an unloaded place's skin materials stop being lit twice a second (engine/preload.js unload) */
export function forgetSkin(objs) { for (const m of [...MATS]) if (OWNER.has(m) && objs.has(OWNER.get(m))) MATS.delete(m); }
export function lightSkin(material, { skin = 1, light = SKIN_LIGHT, pale = false, owner = null } = {}) {
  if (!material) return material;
  if (pale) { material.color.setScalar(skin); return material; }
  material.color.setScalar(skin * light); capSkin(material);
  if ('emissive' in material) { material.emissive = new THREE.Color(SKIN_TONE).multiplyScalar(Math.min(1.1, skin)); material.emissiveIntensity = 0.3; if (owner) OWNER.set(material, owner); MATS.add(material); }
  if (!timer && typeof setInterval !== 'undefined') { timer = setInterval(tick, 500); setTimeout(tick, 50); }
  return material;
}
export const skinMaterials = () => MATS;   /* for the checks */
/* a copy of a body in other colours (a crowd or camp copy): every mesh gets its own material, the clothes take the tint, and the skin keeps its own colour
   and goes through lightSkin (a tinted skin turned faces grey-brown and lost the glow; Port Royal's full check, 15 December 2026) */
export function tintClothes(root, rgb, opts = {}) {
  root.traverse((o) => { if (!o.isMesh) return; o.material = o.material.clone();
    if (o.material.name === 'Skin') lightSkin(o.material, { ...opts, owner: o }); else o.material.color.setRGB(...rgb); });
  return root;
}
