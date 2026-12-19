import { drawConversation, talkShotOf } from './composition.js';
/* engine/look.js: light from the sky and soft shading in corners, for every game (owner, 24 November 2026: "Lets do 1 and 2 for now graphics upgrade").
     draw(renderer, scene, camera)   in place of renderer.render(scene, camera) for the game's main picture (engine/cine.js renderFramed calls it)
     LOOK                            what is on: LOOK.sky, LOOK.ao (and why AO went off, LOOK.aoOff)

   1. Light from the sky. Every game lights its places with a HemisphereLight (a sky colour from above, a ground colour from below) and a sun. Here part of the
      hemisphere's light (SKY_SHARE) comes instead from a real sky round the scene, made from the same two colours with a soft glow toward the sun. It reaches
      each surface by the way it faces, so a wall turned toward the sun side of the sky is warmer than one turned away, and cloth, wood and skin pick up a
      faint sheen from the sky. The amount of light is the same as before: the hemisphere gives irradiance colour x strength, a sky gives pi x radiance x
      strength, so the sky's strength is the share / pi. The game's own lighting code is untouched: the sky is rebuilt from the lights whenever they change
      (time of day, indoors, night), and the hemisphere is turned down by the share only while the picture is drawn. A game's own scene.environment (six games
      had a faint gradient) is folded in and put back after each frame.
   2. Soft shading in corners (ambient occlusion): where a surface is closed in by another (under a chin, inside a collar, where a wall meets the floor, under
      a table), less sky light reaches it and it is drawn a little darker. three.js's GTAOPass, on computers and tablets; phones skip it (it draws the whole
      scene twice). Glows, sprites, see-through effects and anything marked userData.noAO are left out of it, the sun's shadow map is not drawn twice, and
      the picture keeps its anti-aliasing. If frames get slow (engine/perf.js starts drawing fewer pixels), AO switches off before the picture gets coarser.
   ?nosky and ?noao turn each off, ?ao turns AO on on a phone, ?aoview shows the shading alone, to compare. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { isPhone, PERF } from './perf.js';
import { AU } from './audio.js';   /* every game draws through draw(): the camera is also the listener for sounds with a place (engine/audio.js placeAt, engine/sfx.js) */
import { contactShadows } from './contact.js';
import { givesLight } from './lightkind.js';
import './hands.js';   /* every body's skin learns where its nails, palms and finger creases are (drawn by addSkin below) */
import './hair-edge.js';   /* every head of hair learns where it ends (the hairline, drawn by addHair below) */

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const SKY_SHARE = 0.6;
const PHONE = typeof window !== 'undefined' && isPhone();   /* the engine is also loaded by Node tests (engine/batch.js imports this through surfaces.js), where there is no screen */
export const LOOK = { sky: !Q.has('nosky'), ao: !Q.has('noao') && (Q.has('ao') || !PHONE), glow: !Q.has('noglow') && (Q.has('glow') || !PHONE), grading: !Q.has('nograde'), post: !Q.has('nopost'), grade: null, aoOff: '' };
const ST = new WeakMap();
const CAM = Q.has('cam') ? [...Q.get('cam').split(','), ...(Q.get('at') || '0,0,0').split(',')].map(Number) : null;
if (typeof window !== 'undefined') window.__LOOK = LOOK;   /* for a check or a test view */

/* ---------- 1. the sky ---------- */
const W = 64, H = 32;
function skyData(sky, ground, sunDir, sunCol, glow) {
  const d = new Uint16Array(W * H * 4), v = new THREE.Vector3(), hf = THREE.DataUtils.toHalfFloat;   /* half floats: some phones cannot filter full-float textures smoothly */
  for (let y = 0; y < H; y++) {
    const lat = Math.PI * ((y + 0.5) / H - 0.5), up = Math.sin(lat), cl = Math.cos(lat);   /* three's equirectangular layout, as a data texture holds it (no flip): row 0 looks straight down */
    for (let x = 0; x < W; x++) {
      const ph = 2 * Math.PI * ((x + 0.5) / W - 0.5);
      v.set(Math.cos(ph) * cl, up, Math.sin(ph) * cl);
      const t = Math.min(1, Math.max(0, (up + 0.12) / 0.24)), k = t * t * (3 - 2 * t);   /* sky above the horizon, ground below, softly joined: lit by it, a surface facing up gets the sky colour, one facing down the ground colour and one facing sideways half of each, as under the hemisphere light (a slower blend washed ceilings out with sky colour) */
      const g = glow * Math.pow(Math.max(0, v.dot(sunDir)), 4);
      const i = (y * W + x) * 4;
      d[i] = hf(ground.r + (sky.r - ground.r) * k + sunCol.r * g);
      d[i + 1] = hf(ground.g + (sky.g - ground.g) * k + sunCol.g * g);
      d[i + 2] = hf(ground.b + (sky.b - ground.b) * k + sunCol.b * g);
      d[i + 3] = hf(1);
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
const onStage = (o, scene) => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === scene) return true; } return false; };
function lightsOf(scene, st) {
  /* looked up again every half second, and at once when a light we use is taken away or hidden (a new place, a chapter, indoors): with a two-second wait the
     old place's sky lit the new place for a moment */
  if (st.scene === scene && st.seen > 0 && (!st.hemi || onStage(st.hemi, scene)) && (!st.sun || onStage(st.sun, scene))) { st.seen--; return; }
  st.scene = scene; st.seen = 30; st.hemi = null; st.sun = null;
  scene.traverseVisible((o) => {   /* only lights that are really on: a hidden place's own lights are left out */
    if (o.isHemisphereLight && (!st.hemi || o.intensity > st.hemi.intensity)) st.hemi = o;
    if (o.isDirectionalLight && (!st.sun || o.intensity > st.sun.intensity)) st.sun = o;
  });
}
const r2 = (x) => Math.round(x * 50) / 50;
function sky(renderer, scene, st) {
  lightsOf(scene, st);
  const h = st.hemi; if (!h || h.intensity <= 0) return null;
  const sun = st.sun, sd = new THREE.Vector3(0, 1, 0), sc = new THREE.Color(0, 0, 0);
  let glow = 0;
  if (sun && sun.intensity > 0) {
    sd.copy(sun.position); if (sun.target) sd.sub(sun.target.position); if (sd.lengthSq() < 1e-6) sd.set(0, 1, 0); sd.normalize();
    sc.copy(sun.color); glow = Math.min(0.5, 0.18 * sun.intensity / h.intensity);
  }
  const sig = [h.color.r, h.color.g, h.color.b, h.groundColor.r, h.groundColor.g, h.groundColor.b, sd.x, sd.y, sd.z, sc.r, sc.g, sc.b, glow].map(r2).join(',');
  const now = performance.now();
  if (sig !== st.sig && (!st.env || now - st.at > 250)) {
    st.pmrem = st.pmrem || new THREE.PMREMGenerator(renderer);
    const t = skyData(h.color, h.groundColor, sd, sc, glow), rt = st.pmrem.fromEquirectangular(t); t.dispose();
    if (st.envRT) st.envRT.dispose();
    st.envRT = rt; st.env = rt.texture; st.sig = sig; st.at = now;
  }
  return st.env ? h : null;
}

/* ---------- 2. soft shading in corners ---------- */
class SoftCorners extends GTAOPass {
  render(renderer, w, r, dt, mask) {
    const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;   /* the sun's shadow map was drawn by the picture itself, just before */
    super.render(renderer, w, r, dt, mask); renderer.shadowMap.autoUpdate = au;
  }
  _overrideVisibility() {
    const cache = this._visibilityCache;
    this.scene.traverse((o) => {
      if (!o.visible) return;
      let skip = o.isPoints || o.isLine || o.isLine2 || o.isSprite || o.userData.noAO;
      if (!skip && o.isMesh) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        skip = !m || m.blending === THREE.AdditiveBlending || m.colorWrite === false || (m.transparent && (m.depthWrite === false || m.opacity < 0.6)) || m.side === THREE.BackSide;
        /* a cut-out (leaves, grass tufts, fretwork, gate bars: alphaTest with a picture) is left out too. This pass draws every mesh as its whole shape, so a
           card of leaves counted as a solid square, and where cards crowd in a crown it shaded whole squares dark: the "square trees" came back at dusk
           (seen at the quarters in the Mad Master game, 28 November 2026) */
        if (!skip && m.alphaTest > 0 && m.map) skip = true;
      }
      if (skip) { o.visible = false; cache.push(o); }
    });
  }
}
/* the sky's sheen is kept to 40 per cent: in full, rough ground seen low reflected the night sky's blue and turned grey-green, and lamplight pools went cold
   (Bog Walk at night). The diffuse sky light is untouched. ?fullsheen for the whole. */
if (!Q.has('fullsheen')) {
  const c = THREE.ShaderChunk.envmap_physical_pars_fragment, a = 'return envMapColor.rgb * envMapIntensity;';
  if (c.includes(a)) THREE.ShaderChunk.envmap_physical_pars_fragment = c.replace(a, 'return envMapColor.rgb * envMapIntensity * 0.4;');
}

/* ---------- 4. haze toward the sun ---------- */
/* fog in every built-in material turns brighter and warmer toward the sun, as real haze does: flat fog read as a grey wall. The two uniforms are shared by
   every material through a default onBeforeCompile (a material with its own keeps it, and gets plain fog, as before). */
const HAZE = { fogSunDir: { value: new THREE.Vector3(0, 1, 0) }, fogSunColor: { value: new THREE.Color(0, 0, 0) } };
if (!Q.has('nohaze')) {
  THREE.ShaderChunk.fog_pars_fragment = THREE.ShaderChunk.fog_pars_fragment.replace('#ifdef USE_FOG', '#ifdef USE_FOG\n\tuniform vec3 fogSunDir;\n\tuniform vec3 fogSunColor;\n\tvarying vec3 vFogWorldDir;');
  THREE.ShaderChunk.fog_pars_vertex = THREE.ShaderChunk.fog_pars_vertex.replace('#ifdef USE_FOG', '#ifdef USE_FOG\n\tvarying vec3 vFogWorldDir;');
  THREE.ShaderChunk.fog_vertex = THREE.ShaderChunk.fog_vertex.replace('#ifdef USE_FOG', '#ifdef USE_FOG\n\tvFogWorldDir = transpose( mat3( viewMatrix ) ) * mvPosition.xyz;');
  THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
    'float sunAmt = pow( max( dot( normalize( vFogWorldDir ), fogSunDir ), 0.0 ), 6.0 );\n\tvec3 hazeColor = fogColor + fogSunColor * ( 0.08 + 0.35 * sunAmt );\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, hazeColor, fogFactor );');
  const prev = THREE.Material.prototype.onBeforeCompile;
  THREE.Material.prototype.onBeforeCompile = function (shader, r) { if (shader.uniforms && 'fogColor' in shader.uniforms) Object.assign(shader.uniforms, HAZE); if (prev) prev.call(this, shader, r); };
}
/* The extra pass is drawn exactly as the screen would be: each material tone maps and turns its colour into display colour itself (three does both only when
   drawing straight to the screen), into a target marked as display colour, and the last pass hands the picture to the screen unchanged. So see-through layers
   (light pools, moss and grass patches, glass, smoke) blend as they always did, and materials drawn without tone mapping (the gold guide arrow) keep their
   colours. (Blended in linear colour first, Bog Walk's night ground turned grey-green and the guide arrow came out duller.) */
const TONEFN = { [THREE.ACESFilmicToneMapping]: 'ACESFilmicToneMapping', [THREE.AgXToneMapping]: 'AgXToneMapping', [THREE.ReinhardToneMapping]: 'ReinhardToneMapping', [THREE.CineonToneMapping]: 'OptimizedCineonToneMapping', [THREE.NeutralToneMapping]: 'NeutralToneMapping' };
function toneInPass(mat, shader, r) {
  const t = r && r.getRenderTarget(), fs = shader.fragmentShader;
  if (!t || !t.__look || !fs.includes('#include <colorspace_fragment>')) return;
  const fn = TONEFN[r.toneMapping], tone = fn && mat.toneMapped !== false && fs.includes('#include <tonemapping_fragment>');
  let out = fs;
  if (tone) {
    const pars = fs.includes('vec3 ' + fn) ? '' : THREE.ShaderChunk.tonemapping_pars_fragment;   /* three leaves the curves out when it does not tone map */
    out = out.replace('void main() {', pars + '\nvoid main() {').replace('#include <tonemapping_fragment>', '#include <tonemapping_fragment>\n\tgl_FragColor.rgb = ' + fn + '( gl_FragColor.rgb );');
  }
  /* and display colour, just where the screen path makes it (before fog, as three does) */
  shader.fragmentShader = out.replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n\tgl_FragColor = sRGBTransferOETF( gl_FragColor );');
}
/* the sea (engine/sea.js) has its own shader hook, so it calls this for the haze toward the sun (or it showed plain fog beside the hazed land) and the tone mapping above */
export function lookHaze(shader, r, mat) { if (shader.__lookHaze) return; shader.__lookHaze = shader.__look = true; if (shader.uniforms && 'fogColor' in shader.uniforms) Object.assign(shader.uniforms, HAZE); if (mat) toneInPass(mat, shader, r); }
{ const p2 = THREE.Material.prototype.onBeforeCompile; THREE.Material.prototype.onBeforeCompile = function (shader, r) { p2.call(this, shader, r); const k = clothKind(this); if (this.transparent && EYEM.test(this.name || '')) this.forceSinglePass = true;   /* the eyes: see-through on both sides, so three.js drew each eye twice (its back faces, then its front), two draws per person for something a few millimetres wide (16 December 2026). One pass looks the same. */ if (k) addCloth(shader, k, this); else if (grainOK(this)) addGrain(shader); if (this.isMeshStandardMaterial) addTalkLight(shader); toneInPass(this, shader, r); }; }
/* every material gets the haze and the extra pass's colour, even one with a shader hook of its own (14 December 2026). The extra pass needs each material to
   tone map and turn its colour into display colour itself (toneInPass above); a material given its own onBeforeCompile replaced the default hook, so on
   computers it was drawn in linear colour: dark and over-strong (Mr Brown's washing came out brown whatever its colour; the same held for every own hook
   that did not call lookHaze). Now any hook a material is given is wrapped: it runs, then the haze and the colour step run once (a hook that already
   called lookHaze or the default is not done twice). The wrapper reports the hook's own source, so three.js still tells different hooks apart. */
{ const DEF0 = THREE.Material.prototype.onBeforeCompile;
  let def = function (shader, r) { if (shader.__look) return; shader.__look = true; DEF0.call(this, shader, r); };
  const wrap = (f) => {
    if (typeof f !== 'function' || f.__lookWrap) return f;
    const w = function (shader, r) { f.call(this, shader, r); if (!shader.__look) { shader.__look = true; lookHaze(shader, r, this); } };
    w.__lookWrap = true; w.toString = () => f.toString(); return w;
  };
  const own = (m, f) => { let w = wrap(f); Object.defineProperty(m, 'onBeforeCompile', { configurable: true, enumerable: true, get: () => w, set: (g) => { w = wrap(g); } }); };
  Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', { configurable: true,
    get() { return def; },
    set(f) { if (this === THREE.Material.prototype) def = f; else own(this, f); } });
}

/* ---------- 10. film light in a talk ---------- */
/* while a talk is on, the people in it are lit as a film lights its actors (owner, 15 December 2026, a trial): a big soft light from above and to one side
   of the camera, so a face has a lit side and a softer side instead of the flat light of the place, and a faint light from behind and above that draws a thin
   bright edge round the head, hair and shoulders so they stand out from what is behind them. Only bodies take it (skinned meshes: walls and furniture do
   not light up), and only near the speaker's head (within about a metre), so the person talking and anyone beside them. How strong follows the place's own
   sky light (dim at night, as a lamp-lit face would be), and it eases in and out with the talk. No light is added to the scene, so no shader is rebuilt when a
   talk starts. ?notalklight to compare. */
const TALK_U = { talkKey: { value: new THREE.Vector4() }, talkHead: { value: new THREE.Vector4() }, talkCol: { value: new THREE.Color(1, 0.95, 0.88) } };
const TALK = { k: 0, head: new THREE.Vector3(), has: false };
function addTalkLight(shader) {
  if (Q.has('notalklight') || OLD || !shader.fragmentShader.includes('#include <lights_fragment_end>')) return;
  Object.assign(shader.uniforms, TALK_U);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n#ifdef USE_SKINNING\nuniform vec4 talkKey, talkHead; uniform vec3 talkCol;\n#endif')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	#ifdef USE_SKINNING
	if (talkKey.w > 0.001) { vec3 tP = -vViewPosition; float tF = 1.0 - smoothstep(0.45, 1.25, distance(tP, talkHead.xyz));
	  if (tF > 0.0) { vec3 tL = normalize(talkKey.xyz - tP), tV = normalize(vViewPosition);
	    float tD = max(0.0, (dot(normal, tL) + 0.3) / 1.3);      /* a big light wraps a little round the face */
	    vec3 tR = normalize(vec3(0.45, 0.65, -0.62));      /* the light behind them, in the camera's frame */
	    float tE = pow(1.0 - clamp(abs(dot(normal, tV)), 0.0, 1.0), 2.5) * max(0.0, dot(normal, tR));
	    reflectedLight.directDiffuse += talkCol * tF * (diffuseColor.rgb * tD * talkKey.w + (diffuseColor.rgb * 0.7 + 0.06) * tE * talkHead.w); } }
	#endif`);
}
function talkLight(camera, st, dt) {
  const shot = talkShotOf(camera), on = !!(shot && shot.head && shot.T && shot.T.on && !shot.T.held);
  if (on) { TALK.head.copy(shot.head); TALK.has = true; }
  TALK.k += ((on ? 1 : 0) - TALK.k) * Math.min(1, dt * 2.2);
  if (!TALK.has || TALK.k < 0.002) { TALK_U.talkKey.value.w = 0; TALK_U.talkHead.value.w = 0; return; }
  const hemi = st.hemi, sun = st.sun, lum = (l) => (l ? l.intensity * (0.2126 * l.color.r + 0.7152 * l.color.g + 0.0722 * l.color.b) : 0);
  lightTalk(camera, TALK.head, Math.min(1.1, Math.max(0.12, 0.42 * lum(hemi) + 0.08 * lum(sun))) * TALK.k);      /* the place's own light: a talk at night stays a night scene */
}
/* the film light on whoever's head is at `head`, seen from `camera`, at strength `level` (0 off); talks set it each frame, a review tool may call it itself */
export function lightTalk(camera, head, level) {
  if (!head || !(level > 0.001)) { TALK_U.talkKey.value.w = 0; TALK_U.talkHead.value.w = 0; return; }
  camera.updateMatrixWorld(); const v = camera.matrixWorldInverse, r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const key = camera.position.clone().addScaledVector(r, 0.75).add(new THREE.Vector3(0, 0.6, 0)).applyMatrix4(v);
  TALK_U.talkKey.value.set(key.x, key.y, key.z, level);
  const hd = head.clone().applyMatrix4(v); TALK_U.talkHead.value.set(hd.x, hd.y - 0.12, hd.z, 0.9 * level);
}
/* ---------- 7. cloth with a weave ---------- */
/* clothes read as cloth, not plastic: a fine weave and a little unevenness of colour, drawn by the shader from each point's place on the body at rest (the
   clothes have no texture coordinates), so it stays on the cloth as it bends. Wool (coats, jackets, waistcoats, breeches, caps): a diagonal twill and a
   heathered colour; linen and cotton (shirts, skirts, aprons, neckcloths, wraps): a plain weave. The weave fades away where it is finer than a pixel, so it
   shows in close-ups and talk scenes and never shimmers far off. Matched by material name, on the full bodies only (the phone and crowd copies share one
   material). ?noweave to compare. */
const WOOL = /^(Coat|Jacket|Waistcoat|Breeches|Cap|Cardigan|Vest|Facings|Lapels|Tam)$/, LINEN = /^(Shirt|Skirt|Apron|Bands|Wrap|Collar|Scarf|Sock|Pocket|ArmBand|Bonnet)$/;
/* hair reads as hair, not a painted cap (owner, 29 November 2026: "can the hair have a bit more definition as well"): the same way the cloth gets its weave,
   the hair (and a moustache or beard) gets fine strands and clumps, as small bumps that catch the light and a little unevenness of colour, a touch longer
   down the head than across. It fades where it is finer than a pixel. Full bodies only, like the weave. ?nohair to compare. */
const HAIR = /^(Hair|HairLong|Moustache|Beard|Bun|Puffs|Locs|Brows)/;
/* skin reads as skin, not painted plastic (owner, 15 December 2026: "lets try this", real skin and better eyes): the bodies keep no texture coordinates on the
   skin, so as with the weave the detail is drawn from each point's place on the body at rest. Small changes of colour (a little warmer here, a little deeper
   there) that average out to the body's own colour, so rule 9's range is kept; fine lines and pores as tiny bumps, only where they are a few pixels across;
   a sheen that varies a little from point to point; and the light that passes into skin and comes out again: a soft warm band where the light turns to
   shadow, and thin edges (ears, the nose) that glow a little with the light behind them. The eyes (MakeHuman's "Human.low-poly", the only textured part)
   were as matte as the skin; they are wet now, with the sky shining in them and a small catchlight. ?noskinlook to compare. */
const OLD = Q.has('oldlook');   /* every part of the 15 December 2026 trial off at once: the skin, eyes, hands, folds, sheen, hair shine and talk light, to compare */
const SKINM = /^Skin$/, EYEM = /^(Human\.low-poly|Eyes?)$/;
const clothKind = (m) => (!m || !m.isMeshStandardMaterial ? 0 : SKINM.test(m.name) ? (Q.has('noskinlook') || OLD ? 0 : 4) : EYEM.test(m.name) ? (Q.has('noskinlook') || OLD ? 0 : 5) : HAIR.test(m.name) ? (Q.has('nohair') ? 0 : 3) : Q.has('noweave') ? 0 : WOOL.test(m.name) ? 1 : LINEN.test(m.name) ? 2 : 0);
const CLOTH_GLSL = `
varying vec3 vClothPos;
float cHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(cHash(i), cHash(i + vec3(1,0,0)), f.x), mix(cHash(i + vec3(0,1,0)), cHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(cHash(i + vec3(0,0,1)), cHash(i + vec3(1,0,1)), f.x), mix(cHash(i + vec3(0,1,1)), cHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float cWeave(vec3 p, float kind) {      /* thread height, 0..1 */
  float u = (p.x + p.z), v = p.y;
  if (kind < 1.5) { float per = 0.0026; float d = (u + v) / per; return 0.5 + 0.5 * sin(d * 6.2831) * (0.75 + 0.25 * sin(v / per * 3.1416)); }
  float per = 0.0018; return 0.5 + 0.25 * (sin(u / per * 6.2831) + sin(v / per * 6.2831));
}
vec3 cBump(vec3 pos, vec3 n, float h) {
  vec3 dpx = dFdx(pos), dpy = dFdy(pos); float dhx = dFdx(h), dhy = dFdy(h);
  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det) * (dhx * r1 + dhy * r2); return normalize(abs(det) * n - g);
}`;
const HAIRSHINE = !Q.has('nohairshine') && !OLD;
/* each kind of hair has its own light (docs/HAIR.md; engine/hair-kinds.json, from the recipes; set on the material as the body loads, engine/loader.js):
   j how much the strands' direction wanders (coils turn every way, so their shine breaks into small glints and never runs in one long band, as the cosmetic
   science papers measure: low luster from poor fibre alignment), p1/e1 the white shine and how tight, p2/e2 the warm shine in the hair's own colour,
   sky the soft shine from the sky, edge the soft outline, glint the small sparks of light on coils, lump how much the locks and clumps show (combed,
   oiled hair lies smooth). "soft" is a body no recipe names. Judged by eye on Kofi, Abba, Mr Sangster, a woman with an afro and a girl with puffs
   (15 December 2026): a stronger white shine read as grey hair on black hair, and brighter glints as silver specks. Then the afros, puffs and plaits
   (the owner: "the afros and other recent styles"): own 1 lights the tops of the coils and their glints in the hair's own warm colour, not a grey that
   turned dark brown hair grey; fuzz how wide the broken outline is (the very edge of the hair, seen nearly side on, is left out in small fixed spots, so
   an afro or a puff has the soft outline of coils, not the hard rim of a shell, and the flat faces of a puff do not show); cut how much of the hairline
   is broken up (engine/hair-edge.js finds where the shell ends), spot how big those spots are (coils: a few millimetres, as a coil is); tex how strongly
   the light and dark of the hair shows (at full strength coiled black hair read grey and speckled, like a screen with no picture, so coils mostly darken).
   The outline and hairline only up close, where the spots are a pixel or more. */
const HAIRP = {
  soft:     { j: 0.5,  p1: 0.12, e1: 90,  p2: 1.2,  e2: 18, sky: 0.018, edge: 0.45, glint: 0,    lump: 1,    own: 0, fuzz: 0.15, cut: 0.5, tex: 1,    spot: 1 },
  coil:     { j: 1.4,  p1: 0.03, e1: 40,  p2: 0.5,  e2: 7,  sky: 0.008, edge: 0.3,  glint: 0.05, lump: 1,    own: 1, fuzz: 0.6,  cut: 0.5, tex: 0.45, spot: 2.4 },
  straight: { j: 0.3,  p1: 0.12, e1: 100, p2: 1.2,  e2: 20, sky: 0.02,  edge: 0.4,  glint: 0,    lump: 0.8,  own: 0, fuzz: 0.15, cut: 0.5, tex: 1,    spot: 1 },
  beard:    { j: 0.6,  p1: 0.03, e1: 45,  p2: 0.3,  e2: 9,  sky: 0.004, edge: 0,    glint: 0,    lump: 0.4,  own: 0, fuzz: 0.02, cut: 0.30, tex: 0.5,  spot: 1.1 },   /* the outline thins out into the skin (a beard built flush at its edge; owner, 15 December 2026) */
  locs:     { j: 0.9,  p1: 0.05, e1: 30,  p2: 0.45, e2: 6,  sky: 0.008, edge: 0.12, glint: 0,    lump: 0.35, own: 0.4, fuzz: 0.10, cut: 0,   tex: 0.16, spot: 1.6 },   /* rolled ropes: matte, a soft sheen along each lock, no speckle (owner, 15 December 2026) */
  slick:    { j: 0.12, p1: 0.09, e1: 70,  p2: 0.9,  e2: 20, sky: 0.012, edge: 0.2,  glint: 0,    lump: 0.35, own: 0, fuzz: 0.06, cut: 0.3, tex: 1,    spot: 1 } };
const HAIREDGE = !Q.has('nohairedge') && !OLD;
const f2 = (x) => (+x).toFixed(4);
function addHair(shader, kind) {
  const H = HAIRP[kind] || HAIRP.soft;
  if (Q.has('hairview')) { const c = { coil: '1.0, 0.2, 0.2', straight: '0.2, 1.0, 0.2', slick: '0.2, 0.4, 1.0' }[kind] || '1.0, 1.0, 1.0'; shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb = vec3(' + c + ');      /* ?hairview: coil red, straight green, slick blue, unknown white */'); }
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClothPos;\nvarying vec3 vHairT;\nattribute float hairRim;\nvarying float vHairRim;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvClothPos = position; vHairRim = hairRim;')
    .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
	{ vec3 hT = normalize(vec3(0.0, -0.65, -0.76));      /* hair lies down and back over the head (a body faces +z): front to back on top, downward at the sides, carried with the head as it turns */
	  #ifdef USE_SKINNING
	  hT = (skinMatrix * vec4(hT, 0.0)).xyz;
	  #endif
	  vHairT = (modelViewMatrix * vec4(hT, 0.0)).xyz; }`);
  if (HAIRSHINE) shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ vec3 hV = normalize(vViewPosition), hT = vHairT - normal * dot(vHairT, normal); hT = length(hT) > 1e-4 ? normalize(hT) : vec3(0.0, 1.0, 0.0);
	  float hJit = (cNoise(vClothPos * vec3(1.0, 0.3, 1.0) / 0.004) - 0.5) * ${f2(H.j)};      /* strands and locks do not all lie the same way: the shine breaks up */
	  vec3 hT1 = normalize(hT + normal * (hJit - 0.12)), hT2 = normalize(hT + normal * (hJit + 0.18));
	  float hBreak = mix(0.35, 1.0, hMix), hGlint = smoothstep(0.74, 0.92, cNoise(vClothPos / 0.0016)) * (1.0 - smoothstep(0.0008, 0.0025, cFw));      /* a coil's turns catch the light one by one: small sparks, only where they are a pixel or more */
	  /* the two shines of real hair (Kajiya and Kay, Marschner): a soft white band that runs across the strands, and a wider, warmer one in the hair's own colour */
	  #if NUM_DIR_LIGHTS > 0
	  for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 hL = directionalLights[i].direction, hH = normalize(hL + hV); float hN = smoothstep(-0.1, 0.4, dot(normal, hL));
	    float t1 = dot(hT1, hH), t2 = dot(hT2, hH);
	    reflectedLight.directSpecular += directionalLights[i].color * hN * hBreak * (vec3(${f2(H.p1)}) * pow(sqrt(max(0.0, 1.0 - t1 * t1)), ${f2(H.e1)}) + diffuseColor.rgb * ${f2(H.p2)} * pow(sqrt(max(0.0, 1.0 - t2 * t2)), ${f2(H.e2)}) + vec3(${f2(H.glint)}) * mix(vec3(1.0), min(diffuseColor.rgb * 8.0, vec3(1.0)), ${f2(H.own)}) * hGlint * pow(max(0.0, dot(normal, hH)), 24.0)); }
	  #endif
	  { vec3 hL = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), hH = normalize(hL + hV); float t1 = dot(hT1, hH);      /* the sky's own soft shine on the top of the head */
	    vec3 hIrr = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(0.04));
	    reflectedLight.indirectSpecular += hIrr * ${f2(H.sky)} * hBreak * pow(sqrt(max(0.0, 1.0 - t1 * t1)), 30.0) * smoothstep(0.0, 0.5, dot(normal, hL)); }
	  float hEdge = pow(1.0 - clamp(dot(normal, hV), 0.0, 1.0), 3.0);      /* a soft edge: at the outline the hair thins and the light comes through it, so it is not a hard cap */
	  reflectedLight.indirectDiffuse += (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse) * hEdge * ${f2(H.edge)} * mix(0.5, 1.0, hFine); }`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + CLOTH_GLSL + '\nvarying vec3 vHairT;\nvarying float vHairRim;')
    .replace('#include <color_fragment>', `#include <color_fragment>
	float cFw = length(fwidth(vClothPos));
	vec3 hP = vClothPos * vec3(1.0, 0.5, 1.0);      /* strands run down the head: the pattern is longer that way */
	float hFine = mix(0.5, cNoise(hP / 0.0035), 1.0 - smoothstep(0.0012, 0.003, cFw));      /* curls and strands, only where they are a few pixels across */
	float hClump = cNoise(vClothPos * vec3(1.0, 0.38, 1.0) / 0.0075) * 0.65 + cNoise(vClothPos / 0.022) * 0.35;      /* locks and the lie of the hair: these still show at talking distance */
	float hMix = 0.5 + (hFine * 0.34 + hClump * 0.66 - 0.5) * ${f2(H.lump)}, hShow = 1.0 - smoothstep(0.008, 0.02, cFw);
	diffuseColor.rgb *= 1.0 - 0.32 * vHairRim;      /* and a little darker there, as thinning hair over skin is: faded to the skin's own colour, the edge read as a pale band on the brow and over the beard */
	hShow *= 1.0 - vHairRim;      /* not at the hairline: the hair there is faded toward the skin's colour, and lit as hair it came out as orange specks along the brow (owner, 15 December 2026) */
	diffuseColor.rgb *= 1.0 + 1.5 * ${f2(H.tex)} * (hMix - 0.5 - 0.25 * (1.0 - ${f2(H.tex)})) * hShow;
	diffuseColor.rgb += mix(vec3(0.07, 0.065, 0.06), diffuseColor.rgb * 0.9 + vec3(0.012, 0.007, 0.003), ${f2(H.own)}) * smoothstep(0.52, 0.8, hMix) * hShow;      /* the tops of the locks catch a little light, so black hair is not one flat black (coils: in their own warm colour) */`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	${HAIREDGE && (H.fuzz > 0 || H.cut > 0) ? `{ float hNear = 1.0 - smoothstep(${f2(0.0012 * H.spot)}, ${f2(0.0035 * H.spot)}, cFw), hNV = abs(dot(normal, normalize(vViewPosition)));      /* up close only: further off the spots would be smaller than a pixel and shimmer */
	  float hSpot = cNoise(vClothPos / ${f2(0.0011 * H.spot)}) * 0.6 + cNoise(vClothPos / ${f2(0.0031 * H.spot)}) * 0.4;      /* fixed to the body, so the spots do not crawl as it moves */
	  float hRimV = 1.0 - smoothstep(0.0, ${f2(H.fuzz)}, hNV), hOut = hRimV * hRimV * 1.1 + vHairRim * ${f2(H.cut)};      /* squared: thick at the very edge, thinning inward */
	  if (hNear > 0.0 && hSpot < hOut * hNear * 0.72) discard; }` : ''}
	{ float hAmp = (1.0 - smoothstep(0.0012, 0.003, cFw)) * 0.0009, hAmp2 = (1.0 - smoothstep(0.004, 0.01, cFw)) * 0.0022;
	  if (hAmp + hAmp2 > 0.0) normal = cBump(-vViewPosition, normal, (hAmp * hFine + hAmp2 * hClump) * ${f2(H.lump)}); }`);
}
const HANDS = !Q.has('nohands') && !OLD, FOLDS = !Q.has('nofolds') && !OLD, SHEEN = !Q.has('nosheen') && !OLD;
function addSkin(shader) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClothPos;' + (HANDS ? '\nattribute vec3 handW;\nvarying vec3 vHandW;' : ''))
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvClothPos = position;' + (HANDS ? '\n\tvHandW = handW;' : ''));
  if (HANDS) shader.fragmentShader = 'varying vec3 vHandW;\n' + shader.fragmentShader;
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + CLOTH_GLSL)
    .replace('#include <color_fragment>', `#include <color_fragment>
	float sFw = length(fwidth(vClothPos));
	float sFine = 1.0 - smoothstep(0.0005, 0.0015, sFw), sMid = 1.0 - smoothstep(0.004, 0.014, sFw);      /* pores only where they are a few pixels across; the mottling still shows in a talk */
	float sPore = cNoise(vClothPos / 0.0011), sLine = cNoise(vClothPos * vec3(1.0, 2.8, 1.0) / 0.0045);      /* fine lines run across more than down */
	float sMot = cNoise(vClothPos / 0.008) * 0.55 + cNoise(vClothPos / 0.028) * 0.45;
	float sRed = smoothstep(0.45, 0.85, cNoise(vClothPos / 0.018 + 7.0)) * sMid;
	diffuseColor.rgb *= 1.0 + 0.16 * (sMot - 0.5) * sMid + 0.05 * (sPore - 0.5) * sFine;
	diffuseColor.rgb *= mix(vec3(1.0), vec3(1.045, 0.975, 0.965), sRed * 0.7);      /* warmer patches, as blood shows under skin; no darker on average */
	${HANDS ? `vec3 sH = clamp(vHandW, 0.0, 1.0);      /* engine/hands.js: x nail, y palm, z crease */
	diffuseColor.rgb *= mix(vec3(1.0), vec3(1.17, 1.09, 1.05), sH.y * 0.8);      /* palms are paler than the back of the hand */
	diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.2, 1.08, 1.06) + vec3(0.04, 0.025, 0.025), sH.x * 0.85);      /* nails: paler and pinker */
	diffuseColor.rgb *= 1.0 - 0.24 * sH.z * sH.z;      /* the lines across a bending finger */${Q.has('handview') ? '\n\tdiffuseColor.rgb = sH;      /* ?handview: where the nails (red), palms (green) and creases (blue) are */' : ''}` : ''}`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
	roughnessFactor = clamp(roughnessFactor - 0.1 + 0.18 * (sPore - 0.5) * sFine + 0.12 * (sMot - 0.5) * sMid, 0.38, 0.9);      /* a soft sheen that breaks up, never one even shine */
	${HANDS ? 'roughnessFactor = mix(roughnessFactor, 0.26, sH.x);      /* nails shine */' : ''}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ float sA = sFine * 0.00007, sB = sMid * 0.00028;
	  if (sA + sB > 0.0) normal = cBump(-vViewPosition, normal, sA * (sPore * 0.65 + sLine * 0.35) + sB * sMot); }`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	#if NUM_DIR_LIGHTS > 0
	{ vec3 sV = normalize(vViewPosition);
	  for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 sL = directionalLights[i].direction; float sN = dot(normal, sL);
	    float sWrap = max(0.0, (sN + 0.45) / 1.45) - max(0.0, sN);      /* just past where the light ends: light that went into the skin comes out warm */
	    float sBack = pow(max(0.0, dot(-sV, sL)), 4.0) * pow(1.0 - abs(dot(normal, sV)), 2.0);      /* edges with the light behind them */
	    reflectedLight.directDiffuse += directionalLights[i].color * diffuseColor.rgb * (vec3(0.7, 0.45, 0.35) * sWrap * 0.22 + vec3(0.85, 0.45, 0.32) * sBack * 0.15); } }
	#endif`);
}
function addEye(shader) {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n\troughnessFactor = 0.07;      /* a wet eye: the sky and the lamps shine in it */')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ vec3 eV = normalize(vViewPosition), eL = normalize(vec3(-0.35, 0.55, 0.75)), eH = normalize(eV + eL);      /* a catchlight from above and to one side of the camera, as a film light gives */
	  reflectedLight.directSpecular += vec3(0.85) * pow(max(dot(normal, eH), 0.0), 260.0); }`);
}
function addCloth(shader, kind, mat) {
  if (kind === 3) { addHair(shader, mat && mat.userData && mat.userData.hairKind); return; }
  if (kind === 4) { addSkin(shader); return; }
  if (kind === 5) { addEye(shader); return; }
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClothPos;' + (FOLDS ? '\nvarying float vFold;\nattribute float foldOff;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvClothPos = position;');
  if (FOLDS) shader.vertexShader = shader.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
	vFold = 0.0;
	#ifdef USE_SKINNING
	{ vec3 fA = normalize(boneMatX[1].xyz), fB = normalize(boneMatY[1].xyz);      /* how far this joint is bent from the rest pose, where two bones share the point */
	  vFold = clamp((1.0 - dot(fA, fB)) * 1.8, 0.0, 1.0) * clamp(4.0 * skinWeight.x * skinWeight.y, 0.0, 1.0);
	  vFold *= (1.0 - smoothstep(0.0, 0.35, normal.y)) * (1.0 - foldOff); }      /* never on cloth that faces up at rest (owner, 18 December 2026: "These are still not right"): over the top of a shoulder the cloth is stretched as the arm hangs, and it bunches underneath, at the armpit. There the folds came out as a patch of scales on every jacket's shoulder. foldOff (engine/coat-fit.js markShoulderFolds) leaves off the rest of the shoulder joint, the crumpled patch on the side of the sleeve's top */
	#endif`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + CLOTH_GLSL + (FOLDS ? '\nvarying float vFold;' : ''))
    .replace('#include <color_fragment>', `#include <color_fragment>
	float cFw = length(fwidth(vClothPos));
	float cFold = ${FOLDS ? 'smoothstep(0.04, 0.5, vFold)' : '0.0'}, cRidge = smoothstep(0.25, 0.75, cNoise(vClothPos * vec3(1.0, 2.4, 1.0) / 0.022));      /* cloth bunches where a joint bends */
	diffuseColor.rgb *= 1.0 - 0.22 * cFold * (1.0 - cRidge);      /* the hollows of the folds */
	float cMot = mix(0.5, cNoise(vClothPos / 0.006), 1.0 - smoothstep(0.0015, 0.004, cFw)) * 0.5 + cNoise(vClothPos / 0.025) * 0.5;      /* uneven threads and slubs, the fine ones only where they are several pixels across (finer, they sparkled) */
	diffuseColor.rgb *= 1.0 + ${kind === 1 ? '0.12' : '0.06'} * (cMot - 0.5) * (1.0 - smoothstep(0.008, 0.02, cFw));`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ float cK = ${kind}.0, cPer = cK < 1.5 ? 0.0026 : 0.0018;
	  float cAmp = (1.0 - smoothstep(cPer * 0.08, cPer * 0.16, cFw)) * 0.00012;      /* only where a thread is eight pixels or more: finer, the weave beat against the pixels in moire bands */
	  float cSl = (1.0 - smoothstep(0.0015, 0.004, cFw)) * 0.0003;      /* the slubs, as soft bumps, where they are several pixels across */
	  if (cAmp + cSl > 0.0) normal = cBump(-vViewPosition, normal, cAmp * cWeave(vClothPos, cK) + cSl * cMot);
	  if (cFold > 0.01) normal = cBump(-vViewPosition, normal, cFold * 0.0028 * cRidge * (1.0 - smoothstep(0.003, 0.009, cFw))); }`)      /* folds as bumps only where they are many pixels across; further off, just their shading */
    .replace('#include <lights_fragment_end>', SHEEN ? `#include <lights_fragment_end>
	{ float cNV = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);      /* cloth's soft sheen: the fibres catch light at a glancing angle, more on wool */
	  reflectedLight.indirectDiffuse += (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * pow(1.0 - cNV, 3.0) * ${kind === 1 ? '0.55' : '0.3'}; }` : '#include <lights_fragment_end>');
}
/* ---------- 6. grain on plain surfaces ---------- */
/* every plain-coloured surface of a place (no picture of its own, not see-through, not glowing, not metal, not a body; a place's surfaces merged by engine/batch.js count) gets a gentle grain from its place in
   the world, so it needs no texture coordinates and nothing to download: broad weathering over a metre or two, mottling of a few centimetres, and a fine
   roughness that shows only close up and fades where it is finer than a pixel. A wall, a floor or the ground is no longer one flat colour. A material
   marked userData.noGrain keeps its plain colour. ?nograin to compare. */
const grainOK = (m) => !Q.has('nograin') && m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.map && (!m.vertexColors || /_colours$/.test(m.name || '')) && !m.transparent
  && !(m.userData && m.userData.noGrain) && !(m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.05) && !((m.metalness || 0) > 0.5) && m.side !== THREE.BackSide && !clothKind(m);
const GX = (+Q.get('grainx') || 1.8).toFixed(2);   /* ?grainx=5: the grain made stronger, to see where it lands */
function addGrain(shader) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrainPos;').replace('#include <begin_vertex>',
    '#include <begin_vertex>\n\t{ vec4 gp = vec4( transformed, 1.0 );\n\t#ifdef USE_INSTANCING\n\tgp = instanceMatrix * gp;\n\t#endif\n\tvGrainPos = ( modelMatrix * gp ).xyz; }');
  const fn = CLOTH_GLSL.replace('varying vec3 vClothPos;', 'varying vec3 vGrainPos;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + fn)
    .replace('#include <color_fragment>', `#include <color_fragment>
	float gFw = length(fwidth(vGrainPos));
	float gBroad = cNoise(vGrainPos / 1.6) * 0.6 + cNoise(vGrainPos / 0.45) * 0.4;
	float gMid = mix(0.5, cNoise(vGrainPos / 0.05), 1.0 - smoothstep(0.004, 0.012, gFw));
	diffuseColor.rgb *= 1.0 + ${GX} * (0.10 * (gBroad - 0.5) + 0.07 * (gMid - 0.5));`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	#ifndef FLAT_SHADED
	{ float gA = (1.0 - smoothstep(0.0012, 0.0035, gFw)) * 0.0004;
	  if (gA > 0.0) normal = cBump(-vViewPosition, normal, gA * cNoise(vGrainPos / 0.008)); }
	#endif`);
}
/* the game's tone mapping, part of every shader's identity: three notices a change of it only when drawing straight to the screen, so in the extra pass a sky
   kept the tube's tone mapping after Bog Walk switched it off outdoors (draw() marks every material for rebuilding when it changes) */
const TM = { now: -1 };
export const lookKey = () => '|tm' + TM.now;   /* for a material with its own shader key (engine/surfaces.js) */
const ckPrev = THREE.Material.prototype.customProgramCacheKey;
THREE.Material.prototype.customProgramCacheKey = function () { const k = clothKind(this); return ckPrev.call(this) + (k ? '|cloth' + k + (k === 3 ? (this.userData.hairKind || '') : '') : grainOK(this) ? '|grain' : '') + '|tm' + TM.now; };

/* ---------- 2. the colour grade ---------- */
/* a gentle grade over the finished picture, on every device, worked out from the place's own lights each frame and eased between moods: a low, warm sun gives
   golden hour (warm highlights, a little richer colour); a dim sun under a dark sky gives night (cool, softer colour); a bright high sun, a clear day
   (a little contrast, slightly warm); anything else a soft filmic look. A game can set LOOK.grade = { tint: [r,g,b], sat, contrast, lift: [r,g,b] } for a chapter
   (null goes back to automatic). And a soft vignette, as a camera lens gives. */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, gain: { value: new THREE.Vector3(1, 1, 1) }, lift: { value: new THREE.Vector3(0, 0, 0) }, sat: { value: 1 }, contrast: { value: 1 }, vig: { value: 0.18 }, sunUv: { value: new THREE.Vector2(0.5, 0.5) }, shaft: { value: 0 }, shaftCol: { value: new THREE.Vector3(1, 0.9, 0.7) }, aspect: { value: 1.6 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 gain, lift, shaftCol; uniform float sat, contrast, vig, shaft, aspect; uniform vec2 sunUv; varying vec2 vUv;
    void main() { vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb;
      /* shafts of light from a low sun (9. drama): the brightness of the sky close round the sun is drawn out along the line from the sun to each point of
         the picture, so where leaves, a roof edge or a doorway cut the sun, streaks of light and shade fan out from it. Only the sky near the sun feeds it
         (a white wall elsewhere does not), and it is off (shaft = 0, no samples taken) at night, on phones and when the sun is out of view. */
      if (shaft > 0.004) { vec2 stp = (sunUv - vUv) / 18.0; vec2 uv = vUv; float w = 1.0, acc = 0.0;
        for (int i = 0; i < 18; i++) { uv += stp; vec3 q = texture2D(tDiffuse, uv).rgb; float ql = dot(q, vec3(0.299, 0.587, 0.114)); vec2 dd = (uv - sunUv) * vec2(aspect, 1.0);
          acc += smoothstep(0.5, 0.95, ql) * smoothstep(0.3, 0.02, length(dd)) * w; w *= 0.96; }
        vec2 d0 = (vUv - sunUv) * vec2(aspect, 1.0); c += shaftCol * (acc / 18.0) * shaft * smoothstep(1.1, 0.1, length(d0)) * (1.0 - 0.6 * dot(c, vec3(0.299, 0.587, 0.114))); }
      c = (c - 0.5) * contrast + 0.5;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
      vec3 sh = 1.0 - c; c = c * gain + lift * sh * sh * sh * sh;   /* the tint in the deepest shadows only: across all the darks it greyed warm lamplight */
      vec2 d = vUv - 0.5; c *= 1.0 - vig * dot(d, d) * 1.6;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), t.a); }`,
};
const MOOD = { gain: new THREE.Vector3(1, 1, 1), lift: new THREE.Vector3(), sat: 1, contrast: 1, vig: 0.18 };
function moodFor(st) {
  const g = LOOK.grade;
  if (g) return { gain: new THREE.Vector3(...(g.tint || [1, 1, 1])), lift: new THREE.Vector3(...(g.lift || [0, 0, 0])), sat: g.sat ?? 1, contrast: g.contrast ?? 1, vig: g.vig ?? 0.18 };
  const h = st.hemi, sun = st.sun;
  const hb = h ? h.intensity * (h.color.r + h.color.g + h.color.b) / 3 : 1;
  let e = 0.7, warm = 0, si = 0;
  if (sun && sun.intensity > 0) {
    const d = sun.position.clone(); if (sun.target) d.sub(sun.target.position); d.normalize(); e = d.y;
    warm = sun.color.r - sun.color.b; si = sun.intensity;
  }
  const night = Math.min(1, Math.max(0, (0.9 - hb) / 0.6)) * Math.min(1, Math.max(0, (1.6 - si) / 1.2));
  const golden = (1 - night) * Math.min(1, Math.max(0, (0.5 - e) / 0.35)) * Math.min(1, Math.max(0, (warm - 0.05) / 0.25)) * Math.min(1, si / 0.8);
  const day = (1 - night) * (1 - golden);
  const m = (a, b, c) => a * day + b * golden + c * night;
  return {
    gain: new THREE.Vector3(m(1.01, 1.07, 1.0), m(1.0, 1.0, 1.0), m(0.98, 0.87, 1.02)),   /* golden hour pushed a little further (28 November 2026: warmer lights, deeper shade) */
    lift: new THREE.Vector3(m(0.0, 0.01, 0.0), m(0.0, 0.0, 0.004), m(0.01, 0.0, 0.022)),   /* night cools only the shadows: cooling the whole picture lost the warm pools of lamplight and greyed faces (rule 9) */
    sat: m(1.07, 1.12, 0.97), contrast: m(1.05, 1.09, 1.0), vig: m(0.16, 0.24, 0.27),   /* dusk and night hold their darks: the pools of lamp and fire light read against them */
  };
}
/* ---------- 9. drama: light that serves the story (owner, 28 November 2026: "is there room for improvements? or for dramatic effect": "do all of them") ----------
   All of it rides on the grade above, so it costs nothing extra and every game has it.
     matureLook()            the Mature 13+ games: a little less colour, deeper shade, a closer vignette. Dread without showing anything (rule 4).
     stormLight(k)           0 to 1: the green-grey dimness before and in a storm.
     lightning()             one soft double flash. Gentle on purpose (children; flashing lights): about a third brighter for a tenth of a second, never
                             more often than once in three seconds, and never at all for people who ask for less motion.
     lightBeat(kind, secs)   a change of light inside a film or a look: 'sunbreak' (the sun comes through: warmer, brighter, richer), 'dim' (a lamp goes
                             down: darker, closer), 'cold' (colour drains). It eases in over `secs` and stays until lightBeat(null).
   Faces still read (rule 9): none of these lowers the middle tones by more than a fifth, and the skin lightening each game does is untouched. */
export const DRAMA = { mature: false, storm: 0, beat: null, beatK: 0, flashAt: -1e9 };
const STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export function matureLook(on = true) { DRAMA.mature = !!on; }
export function stormLight(k = 0) { DRAMA.storm = Math.min(1, Math.max(0, k)); }
export function lightning() { const n = performance.now(); if (STILL || n - DRAMA.flashAt < 3000) return false; DRAMA.flashAt = n; return true; }
export function lightBeat(kind = null, secs = 4) { if (!kind) { DRAMA.beat = DRAMA.beat && { ...DRAMA.beat, out: true }; return; } DRAMA.beat = { kind, secs: Math.max(0.2, secs), out: false }; }
const BEATS = { sunbreak: { gain: [0.09, 0.05, -0.02], sat: 0.1, contrast: 0.03, vig: -0.06 }, dim: { gain: [-0.2, -0.21, -0.2], sat: -0.06, contrast: 0.04, vig: 0.16 }, cold: { gain: [-0.05, -0.01, 0.04], sat: -0.22, contrast: 0.02, vig: 0.08 } };
function dramaOn(t, dt) {
  if (DRAMA.mature) { t.sat *= 0.9; t.contrast *= 1.04; t.vig += 0.1; t.gain.x *= 0.985; t.gain.z *= 1.015; }
  const s = DRAMA.storm; if (s > 0) { t.gain.x *= 1 - 0.1 * s; t.gain.y *= 1 - 0.03 * s; t.gain.z *= 1 - 0.1 * s; t.sat *= 1 - 0.25 * s; t.contrast *= 1 + 0.05 * s; t.vig += 0.12 * s; }
  const b = DRAMA.beat; if (b) { DRAMA.beatK = Math.min(1, Math.max(0, DRAMA.beatK + (b.out ? -1 : 1) * dt / b.secs)); if (b.out && DRAMA.beatK <= 0) DRAMA.beat = null; else { const B = BEATS[b.kind] || BEATS.sunbreak, k = DRAMA.beatK * DRAMA.beatK * (3 - 2 * DRAMA.beatK); t.gain.x += B.gain[0] * k; t.gain.y += B.gain[1] * k; t.gain.z += B.gain[2] * k; t.sat += B.sat * k; t.contrast += B.contrast * k; t.vig += B.vig * k; } } else DRAMA.beatK = 0;
  return t;
}
const flashNow = () => { const x = (performance.now() - DRAMA.flashAt) / 1000; return x < 0 || x > 0.6 ? 0 : x < 0.07 ? 1 : x < 0.15 ? 0.25 : x < 0.22 ? 0.8 : 0.8 * (1 - (x - 0.22) / 0.38); };
function easeMood(st, dt) {
  const t = dramaOn(moodFor(st), dt); let k = st.moodSet ? 1 - Math.exp(-dt * 1.5) : 1; st.moodSet = true;
  if (DRAMA.beat) k = 1;   /* a beat has its own easing */
  MOOD.gain.lerp(t.gain, k); MOOD.lift.lerp(t.lift, k); MOOD.sat += (t.sat - MOOD.sat) * k; MOOD.contrast += (t.contrast - MOOD.contrast) * k; MOOD.vig += (t.vig - MOOD.vig) * k;
}

/* ---------- 3. glow: only lights glow ---------- */
/* Lamps, flames, lit windows and anything else that gives light get a soft glow, on computers and tablets (owner, 24 November 2026: "do it"). A glow by
   brightness could not tell a lamp from a sunlit beach or a white sky once tone mapped, and washed the Shark Papers quay white; so this one is selective.
   The lights are found by what they are: an additive glow (a flame, a lamp's halo), a material that gives light (emissive, at least a quarter bright), an
   unlit surface in a bright warm colour (lamp glass, a lit window), or
   anything a game marks userData.glow. Each frame they alone are drawn into a small buffer, with everything else drawn black (so a wall or a person still
   hides a lamp behind it; see-through things are left out, so a lamp glows through glass), the buffer is blurred, and the glow is added to the picture.
   Nothing that is not a light can ever glow. A light marked userData.noGlow is left out. ?noglow, ?glowview (four times stronger, to see what glows). */
const DARK = new Map(), _fr = new THREE.Frustum(), _pm = new THREE.Matrix4();
function darkFor(m) {      /* black, but with the same faces and cut-outs, so it hides a light exactly as the real thing does */
  const key = (m.side ?? 0) + ':' + (m.alphaTest > 0 && m.map ? m.map.uuid + ':' + m.alphaTest : '');
  let d = DARK.get(key);
  if (!d) { d = new THREE.MeshBasicMaterial({ color: 0x000000, side: m.side, fog: false, ...(m.alphaTest > 0 && m.map ? { map: m.map, alphaTest: m.alphaTest } : {}) }); d.userData.noGlow = true; DARK.set(key, d); }
  return d;
}
const GlowMixShader = {
  uniforms: { tDiffuse: { value: null }, tGlow: { value: null }, strength: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  /* the glow is added where the picture is dark and fades out where it is already bright, so a lit window keeps its glazing bars */
  fragmentShader: 'uniform sampler2D tDiffuse, tGlow; uniform float strength; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv)' + (Q.has('glowonly') ? ' * 0.0' : '') + '; vec3 g = texture2D(tGlow, vUv).rgb * strength; gl_FragColor = vec4(c.rgb + g * (1.0 - c.rgb) * (1.0 - c.rgb), c.a); }',
};
function glowSources(scene, st) {
  if (st.glowScene === scene && st.glowAge-- > 0) return st.glowList;
  st.glowScene = scene; st.glowAge = 30; st.glowList = [];
  scene.traverse((o) => { if ((o.isMesh || o.isSprite || o.isPoints) && givesLight(o, Array.isArray(o.material) ? o.material[0] : o.material)) st.glowList.push(o); });
  return st.glowList;
}
/* draws the lights alone into st.gcomp's buffer: every other mesh black (or hidden, if see-through, a sprite or points), no fog, a black background */
function drawGlow(renderer, scene, camera, st) {
  const lights = glowSources(scene, st); let any = false;
  _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  for (const o of lights) {      /* only when a light is shown and on screen: otherwise the whole extra drawing is skipped (most daytime frames) */
    let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; }
    if (v && (o.isSprite ? _fr.intersectsSprite(o) : _fr.intersectsObject(o))) { any = true; break; }
  }
  if (!any) return false;
  const swapped = [], hidden = [], keep = new Set(lights), bg = scene.background, fog = scene.fog;
  scene.traverseVisible((o) => {
    if (keep.has(o) || !(o.isMesh || o.isSprite || o.isPoints || o.isLine)) return;
    const m = o.material, m0 = Array.isArray(m) ? m[0] : m;
    if (!o.isMesh || !m0 || (m0.transparent && !(m0.alphaTest > 0)) || m0.colorWrite === false || o.name === 'skyGlow') { hidden.push(o); return; }   /* a cut-out (alphaTest: gate bars, balustrades, leaves) stays in the black pass with its holes (darkFor), so it still hides a light behind it; only truly see-through things are hidden */
    swapped.push([o, m]); o.material = Array.isArray(m) ? m.map(darkFor) : darkFor(m);
  });
  for (const o of hidden) o.visible = false;
  scene.background = null; scene.fog = null;
  try { st.gcomp.render(); } finally {
    for (const [o, m] of swapped) o.material = m;
    for (const o of hidden) o.visible = true;
    scene.background = bg; scene.fog = fog;
  }
  return true;
}

function composerFor(renderer, scene, camera, st) {
  const pr = renderer.getPixelRatio(), size = renderer.getSize(new THREE.Vector2());
  if (!st.comp) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true });   /* keeps the anti-aliasing the canvas had; a stencil, so a dug hole (engine/pit.js) is masked here as on the canvas */
    rt.__look = true;   /* materials write display colour into it, as to the screen (toneInPass) */
    st.comp = new EffectComposer(renderer, rt); for (const t of [st.comp.renderTarget1, st.comp.renderTarget2]) t.__look = true;   /* the scene may be drawn into either */
    st.rp = new RenderPass(scene, camera); st.comp.addPass(st.rp);
    if (LOOK.ao) {
      st.ao = new SoftCorners(scene, camera, 1, 1);
      st.ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 2, thickness: 1, distanceFallOff: 1, scale: 1.6, samples: 12 });
      /* it fades out with distance: full under 12 m, none past 40 m. Far off, layered hills and the sea's edge lie within a step of each other in the depth
         buffer and read as one deep corner, which turned whole hillsides dark */
      const fs = st.ao.gtaoMaterial.fragmentShader;
      st.ao.gtaoMaterial.fragmentShader = fs.replace('ao = pow(ao, scale);', 'ao = pow(ao, scale);\n\t\t\tao = mix(ao, 1., smoothstep(12., 40., -viewPos.z));');
      st.ao.gtaoMaterial.needsUpdate = true;
      st.ao.updatePdMaterial({ radius: 6, samples: 12 });
      st.ao.blendIntensity = 0.85;
      if (Q.has('aoview')) st.ao.output = GTAOPass.OUTPUT.Denoise;   /* ?aoview: the shading alone, white where nothing is closed in */
      st.comp.addPass(st.ao);
    }
    if (LOOK.glow) {      /* the lights' own buffer, half size, blurred; then added to the picture */
      const grt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }); grt.__look = true;
      st.gcomp = new EffectComposer(renderer, grt); for (const t of [st.gcomp.renderTarget1, st.gcomp.renderTarget2]) t.__look = true;
      st.gcomp.renderToScreen = false; st.grp = new RenderPass(scene, camera); st.grp.clearColor = new THREE.Color(0, 0, 0); st.grp.clearAlpha = 1; st.gcomp.addPass(st.grp);
      st.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), Q.has('glowview') ? 3 : 0.28, 0.3, 0.25);   /* soft and close to each light: at 0.55 a lit window shone like a floodlight (owner, 24 November 2026: "isnt this a bit too bright") */ st.gcomp.addPass(st.bloom);
      st.glowMix = new ShaderPass(GlowMixShader); st.comp.addPass(st.glowMix);
    }
    st.grade = new ShaderPass(GradeShader); st.comp.addPass(st.grade);
    st.w = st.h = st.pr = 0;
  }
  if (size.x !== st.w || size.y !== st.h || pr !== st.pr) { st.comp.setPixelRatio(pr); st.comp.setSize(size.x, size.y); if (st.gcomp) { st.gcomp.setPixelRatio(pr * 0.5); st.gcomp.setSize(size.x, size.y); }   /* half size: a quarter lost the glazing bars and left blocky edges */ st.w = size.x; st.h = size.y; st.pr = pr; }
  st.rp.scene = scene; st.rp.camera = camera;
  if (st.ao) { st.ao.scene = scene; st.ao.camera = camera; st.ao.enabled = LOOK.ao; }
  if (st.gcomp) {
    st.grp.scene = scene; st.grp.camera = camera;
    const on = LOOK.glow && drawGlow(renderer, scene, camera, st);
    st.glowMix.enabled = on; if (on) { st.glowMix.uniforms.tGlow.value = st.gcomp.readBuffer.texture; st.glowMix.uniforms.strength.value = 1; }
  }
  const u = st.grade.uniforms; u.gain.value.copy(MOOD.gain); u.lift.value.copy(MOOD.lift); u.sat.value = MOOD.sat; u.contrast.value = MOOD.contrast; u.vig.value = MOOD.vig;
  { const f = flashNow(); if (f > 0) { u.gain.value.x += 0.3 * f; u.gain.value.y += 0.32 * f; u.gain.value.z += 0.38 * f; u.lift.value.addScalar(0.06 * f); } }   /* lightning: a soft blue-white lift */
  u.shaft.value = PHONE || Q.has('noshafts') || LOOK.indoors ? 0 : (st.shaft || 0);   /* LOOK.indoors (a game sets it inside a room): the sun's shafts are drawn on the screen, not through walls, so in a room they smeared the window's leaded lattice over everything the camera faced */ LOOK.shaftNow = u.shaft.value; LOOK.shaftAt = st.shaftUv ? [st.shaftUv.x, st.shaftUv.y] : null;   /* for a check */ if (st.shaftUv) u.sunUv.value.copy(st.shaftUv); u.aspect.value = size.x / Math.max(1, size.y); if (st.sun) u.shaftCol.value.set(st.sun.color.r, st.sun.color.g * 0.92, st.sun.color.b * 0.75);
  if (!LOOK.grading) { u.gain.value.set(1, 1, 1); u.lift.value.set(0, 0, 0); u.sat.value = 1; u.contrast.value = 1; u.vig.value = 0; }   /* the last pass always runs: it hands the picture to the screen */
  return st.comp;
}

/* ---------- 8. the sky: the sun, its halo and the glow of the horizon ---------- */
/* over whatever sky a game draws, a large dome round the camera adds light where the sky shows (nothing nearer is in front, so buildings, hills and trees
   hide it): a sun disc with a soft halo (blooming on computers), and when the sun is low a warm glow along the horizon on its side, as at sunrise and sunset;
   at night (the game's sun is then the moonlight) only a faint halo. Colours and strength come from the place's own sun. A game's own moon, stars and
   clouds stay. ?nosun to compare. */
const SKYGLOW = {
  uniforms: { sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, disc: { value: 1 }, low: { value: 0 }, halo: { value: 1 } },
  vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 sunDir, sunCol; uniform float disc, low, halo; varying vec3 vDir;
    void main() { vec3 d = normalize(vDir); float c = max(dot(d, sunDir), 0.0);
      float g = halo * (0.11 * pow(c, 10.0) + 0.3 * pow(c, 80.0)) + disc * smoothstep(0.99955, 0.99975, c) * 6.0;
      vec2 h = normalize(d.xz + 1e-5), s = normalize(sunDir.xz + 1e-5);
      g += low * exp(-abs(d.y + 0.02) * 9.0) * pow(max(dot(h, s), 0.0), 2.0) * 0.55;
      gl_FragColor = vec4(sunCol * g * step(-0.05, d.y), 1.0); }`,
};
function skyGlow(scene, camera, st) {
  if (Q.has('nosun')) return;
  if (!st.glowSky) {
    const m = new THREE.ShaderMaterial({ ...SKYGLOW, uniforms: THREE.UniformsUtils.clone(SKYGLOW.uniforms), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: true, fog: false, side: THREE.BackSide });
    st.glowSky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m);
    Object.assign(st.glowSky, { frustumCulled: false, renderOrder: -1, name: 'skyGlow' }); st.glowSky.raycast = () => {};
    st.glowSky.userData.noAudit = st.glowSky.userData.noAO = st.glowSky.userData.noShadow = true;
  }
  const g = st.glowSky; if (g.parent !== scene) scene.add(g);
  const sun = st.sun; g.visible = !!(sun && sun.intensity > 0 && camera.isPerspectiveCamera);
  if (!g.visible) return;
  const r = camera.far * 0.9; g.scale.setScalar(r); g.position.copy(camera.position);
  const u = g.material.uniforms, d = u.sunDir.value.copy(sun.position); if (sun.target) d.sub(sun.target.position); if (d.lengthSq() < 1e-6) d.set(0, 1, 0); d.normalize();
  const moon = sun.color.b > sun.color.r + 0.02;   /* a blue light is the game's moonlight: no sun disc, no glow on the horizon (it drew a second moon) */
  const night = moon ? 1 : 1 - Math.min(1, sun.intensity / 1.2), warm = Math.max(0, sun.color.r - sun.color.b);
  u.sunCol.value.copy(sun.color).multiplyScalar(Math.min(1.5, sun.intensity / 2));
  u.disc.value = sun.userData.noDisc ? 0 : (1 - night) * (d.y > -0.02 ? 1 : 0);   /* noDisc: the game's key light stands for something else (a burning town's glow at night), so no sun is drawn for it */
  u.halo.value = moon ? 0 : 1 - 0.6 * night;
  u.low.value = (1 - night) * Math.min(1, Math.max(0, (0.45 - d.y) / 0.35)) * Math.min(1, warm / 0.3 + 0.2);
  /* where the sun stands in the picture, for its shafts: strongest when it is low, a little by day, none at night or when it is out of view */
  _sp.copy(camera.position).addScaledVector(d, Math.min(40, camera.far * 0.5)).project(camera);   /* a point well inside the far plane: at 1,000 m it lay beyond it and the sun never counted as in view */ st.shaftUv = (st.shaftUv || new THREE.Vector2()).set(_sp.x * 0.5 + 0.5, _sp.y * 0.5 + 0.5);
  const inView = _sp.z < 1 && u.disc.value > 0 ? Math.max(0, 1 - Math.max(0, Math.max(Math.abs(_sp.x), Math.abs(_sp.y)) - 0.9) / 0.5) : 0;
  st.shaft = (1 - night) * inView * (0.1 + 0.9 * u.low.value) * 2.4;   /* strong when the sun is low; by day only a trace (at 0.85 the dusk sun behind a tree gave a faint glow and no rays) */ st.dust = (1 - night) * (0.25 + 0.75 * u.low.value) * (d.y > 0.02 ? 1 : 0);
}
const _sp = new THREE.Vector3();
/* dust in the light: a few dozen motes drifting round the camera, lit warm when the sun is low and all but gone at noon and at night. One draw of points. */
function dust(scene, camera, st, dt) {
  if (Q.has('nodust') || PHONE) return;
  if (!st.motes) { const N = 80, p = new Float32Array(N * 3), r = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < N; i++) { p[i * 3] = (r(i) - 0.5) * 12; p[i * 3 + 1] = r(i + 0.3) * 3.4 - 0.4; p[i * 3 + 2] = (r(i + 0.7) - 0.5) * 12; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mw = 16, mp = new Uint8Array(mw * mw * 4); for (let y = 0; y < mw; y++) for (let x = 0; x < mw; x++) { const dd = Math.hypot(x - 7.5, y - 7.5) / 7.5, al = Math.max(0, 1 - dd); mp.set([255, 255, 255, Math.round(al * al * 255)], (y * mw + x) * 4); }   /* a soft round speck (a plain point is a hard square) */
    const mt = new THREE.DataTexture(mp, mw, mw, THREE.RGBAFormat); mt.magFilter = mt.minFilter = THREE.LinearFilter; mt.needsUpdate = true;
    st.motes = new THREE.Points(g, new THREE.PointsMaterial({ map: mt, color: 0xffe2a8, size: 0.03, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    Object.assign(st.motes, { frustumCulled: false, name: 'dust motes' }); st.motes.raycast = () => {}; st.motes.userData.noAudit = st.motes.userData.noAO = st.motes.userData.noGlow = st.motes.userData.noShadow = true; st.moteT = 0; }
  const m = st.motes; if (m.parent !== scene) scene.add(m);
  const want = (st.dust || 0) * 0.4; m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * 1.2); m.visible = m.material.opacity > 0.01 && camera.isPerspectiveCamera; if (!m.visible) return;
  if (!STILL) st.moteT += dt; const t = st.moteT; m.position.set(Math.round(camera.position.x / 12) * 12 + Math.sin(t * 0.11) * 0.6, camera.position.y - 1.2 + Math.sin(t * 0.07) * 0.25, Math.round(camera.position.z / 12) * 12 + Math.cos(t * 0.09) * 0.6); m.rotation.y = t * 0.012;
  if (st.sun) m.material.color.copy(st.sun.color).lerp(_white, 0.35);
}
const _white = new THREE.Color(1, 1, 1);

/* ---------- the frame ---------- */
export function draw(renderer, scene, camera) {
  const st = ST.get(renderer), now = performance.now(), dt = Math.min(0.1, (now - (TALK.last || now)) / 1000); TALK.last = now;
  if (st) talkLight(camera, st, dt);   /* before drawConversation takes the talk's shot */
  return drawConversation(camera, scene, () => drawFrame(renderer, scene, camera));
}
function drawFrame(renderer, scene, camera) {
  AU.listener = camera;
  let st = ST.get(renderer); if (!st) ST.set(renderer, (st = { seen: 0 }));
  if (CAM) { camera.position.set(CAM[0], CAM[1], CAM[2]); camera.lookAt(CAM[3], CAM[4], CAM[5]); camera.updateMatrixWorld(); }
  const now = performance.now(), dt = Math.min(0.1, (now - (st.last || now)) / 1000); st.last = now;
  const h = LOOK.sky ? sky(renderer, scene, st) : (lightsOf(scene, st), null);
  if (st.sun) {
    const d = HAZE.fogSunDir.value.copy(st.sun.position); if (st.sun.target) d.sub(st.sun.target.position); if (d.lengthSq() > 1e-6) d.normalize();
    HAZE.fogSunColor.value.copy(st.sun.color).multiplyScalar(Math.min(1, st.sun.intensity / 2.5));
  } else HAZE.fogSunColor.value.setRGB(0, 0, 0);
  easeMood(st, dt);
  skyGlow(scene, camera, st);
  dust(scene, camera, st, dt);
  if (!Q.has('nocontact')) contactShadows(scene, !renderer.shadowMap.enabled || !st.sun || !st.sun.castShadow);   /* 5. a soft shadow under people where no sun shadow is drawn */
  let e0, i0, hi0;
  if (h) {
    e0 = scene.environment; i0 = scene.environmentIntensity; hi0 = h.intensity;
    const own = e0 && e0 !== st.env ? (i0 || 0) * 0.47 : 0;   /* a game's own faint gradient sky, folded in (its colours are about half as bright as the hemisphere's) */
    scene.environment = st.env; scene.environmentIntensity = (hi0 * SKY_SHARE) / Math.PI + own; h.intensity = hi0 * (1 - SKY_SHARE);
  }
  if (PERF.drops > 0 && LOOK.ao) { LOOK.ao = false; LOOK.aoOff = 'slow frames'; }
  else if (PERF.drops > 1 && LOOK.glow) { LOOK.glow = false; LOOK.aoOff = 'slow frames'; }
  else if (PERF.drops > 1 && LOOK.grading && isPhone()) { LOOK.grading = false; LOOK.aoOff = 'slow frames'; }   /* on a phone the grade is the one extra pass: it goes before the picture gets coarser */
  try {
    if (LOOK.post && camera.isPerspectiveCamera && (LOOK.ao || LOOK.glow || LOOK.grading || Q.has('forcepost'))) {
      /* three gives the background colour and the fog colour in display colour only when drawing to the screen: for the extra pass they are converted here
         (the materials make display colour themselves, toneInPass), and put back after */
      const bg = scene.background && scene.background.isColor ? scene.background : null, fc = scene.fog && scene.fog.color, b0 = bg && bg.clone(), f0 = fc && fc.clone();
      if (bg) bg.convertLinearToSRGB(); if (fc && fc !== bg) fc.convertLinearToSRGB();   /* a game may use one colour object for both (Bog Walk): once only */
      try { composerFor(renderer, scene, camera, st).render(); } finally { if (bg) bg.copy(b0); if (fc && fc !== bg) fc.copy(f0); }
    }
    else renderer.render(scene, camera);
  } catch (err) {
    LOOK.post = false; LOOK.aoOff = String(err && err.message || err); renderer.setRenderTarget(null); renderer.render(scene, camera);
  } finally {
    if (h) { scene.environment = e0; scene.environmentIntensity = i0; h.intensity = hi0; }
  }
  // The artwork covers the opaque canvas until a ready scene has actually drawn.
  if (!st.startupArtCleared && !document.getElementById('start')?.disabled) {
    const artwork = document.getElementById('pp-startup-art');
    if (artwork) {
      const remove = () => artwork.remove();
      artwork.addEventListener('animationend', remove, { once: true });
      artwork.addEventListener('animationcancel', remove, { once: true });
      artwork.classList.add('is-revealing');
      if (getComputedStyle(artwork).animationName === 'none') remove();
    }
    st.startupArtCleared = true;
  }
  if (!st.firstGameFrame && !document.hidden && document.getElementById('title')?.hidden) {
    st.firstGameFrame = true;
    window.dispatchEvent(new Event('pastport:first-game-frame'));
  }
}
