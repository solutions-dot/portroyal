/* engine/mud.js: dirt roads that are muddy, for every game (owner, 16 December 2026: "and not just the grass, but the dirt and mud etc", with a video of
   a rutted farm track: dark churned mud in the wheel ruts, a wet shine, and puddles that hold the sky).
   Every game's dirt road is a flat ground picture with two wheel ruts along it (engine/ground.js groundTex('dirt', ..., { ruts: true })). muddy() makes
   those roads muddy where the story says the ground is wet, on the graphics card, with no change to how a game builds its road and no full-screen pass:

     muddy(root, w = 1, { puddles = 0.5 })   every surface under root that wears a rutted dirt picture (and anything marked userData.mud) gets, in its ruts:
        darker, churned mud with lumps; a wet shine (lower roughness); and puddles of standing water that reflect the sky (stronger the lower you look
        across them, as water does) with a dark wet rim. w: 0 dry .. 1 soaked (call again to change it; it costs nothing per frame). puddles: 0 none ..
        1 a rut full of water. The sky colour comes from the scene's fog or background each frame, so a puddle at dusk is dusky.
   A dry place calls nothing and its roads stay as they were. Pair it with engine/wet.js wetGround(root, w) when the whole ground is wet. */
import * as THREE from 'three';

const U = new WeakMap();   /* material -> its uniforms */
const SKY = { value: new THREE.Color(0xa8c0d8) }, _c = new THREE.Color();

const HEAD = `
uniform float uMud; uniform float uPud; uniform vec3 uSky;
float mh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float mn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh(i), mh(i + vec2(1, 0)), f.x), mix(mh(i + vec2(0, 1)), mh(i + vec2(1, 1)), f.x), f.y); }
`;
/* rut: 1 in the middle of a wheel rut, 0 off it (the ruts groundTex draws, at 0.28 and 0.72 across the picture, 68 of 512 wide) */
const MASK = `
  vec2 mu = vMapUv; float fu = fract(mu.x);
  float rut = max(1.0 - smoothstep(0.02, 0.1, abs(fu - 0.28)), 1.0 - smoothstep(0.02, 0.1, abs(fu - 0.72)));
  float lump = mn(mu * vec2(46.0, 46.0)) * 0.6 + mn(mu * vec2(13.0, 13.0)) * 0.4;
  float pn = mn(vec2(fu * 9.0, mu.y * 3.2)) * 0.65 + mn(vec2(fu * 23.0, mu.y * 8.0)) * 0.35;
  float pud = smoothstep(0.8 - 0.4 * uPud, 0.88 - 0.4 * uPud, pn * rut + 0.06 * rut) * step(0.001, uPud) * uMud;   /* separate puddles along the rut, not one stream */
  float rim = smoothstep(0.62 - 0.4 * uPud, 0.8 - 0.4 * uPud, pn * rut + 0.06 * rut) * uMud;
  float wetm = uMud * clamp(rut * 1.4, 0.0, 1.0);
`;
function hook(mat, u) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${MASK}
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.38, 0.34) + 0.3 * lump, wetm);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.45, 0.4), rim);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.32 + 0.25 * lump, wetm * 0.85); roughnessFactor = mix(roughnessFactor, 0.04, pud);`)
      .replace('#include <opaque_fragment>', `{ vec3 vv = normalize(vViewPosition); float fr = 0.04 + 0.96 * pow(1.0 - clamp(dot(normalize(normal), vv), 0.0, 1.0), 4.0);
          vec3 water = mix(vec3(0.06, 0.05, 0.035), uSky * 0.42, clamp(fr * 1.1, 0.0, 0.8)) * (0.92 + 0.16 * lump);   /* muddy water, the sky in it more the lower you look */
          outgoingLight = mix(outgoingLight, water, pud * 0.9); }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'mud-ruts';
  mat.needsUpdate = true;
}

const isMud = (o, m) => o.userData.mud || (m.map && m.map.userData && m.map.userData.ruts && m.map.userData.groundKind === 'dirt');
export function muddy(root, w = 1, { puddles = 0.5 } = {}) {
  w = Math.min(1, Math.max(0, w));
  root.traverse((o) => {
    const m = o.isMesh && !Array.isArray(o.material) && o.material; if (!m || !(m.isMeshStandardMaterial) || !m.map || !isMud(o, m)) return;
    if (o.userData.mudSky && !U.has(m)) return;
    let u = U.get(m);
    if (!u) {   /* a copy of its own (another place may share the dry material), kept out of the merge of still meshes (engine/batch.js makes new materials) */
      const own = m.clone(); o.material = own; o.userData.noBatch = true;
      u = { uMud: { value: 0 }, uPud: { value: 0 }, uSky: SKY }; U.set(own, u); hook(own, u);
    }
    u.uMud.value = w; u.uPud.value = puddles;
    if (!o.userData.mudSky) { o.userData.mudSky = true; const prev = o.onBeforeRender; o.onBeforeRender = function (r, scene, cam, g, mt, gr) {
      if (scene) { const f = scene.fog && scene.fog.color, b = scene.background && scene.background.isColor ? scene.background : null; const c = f || b; if (c) SKY.value.copy(c).lerp(_c.setRGB(0.45, 0.58, 0.78), 0.4); }   /* the sky low down, where a puddle seen across the ground reflects it, a little bluer than the haze */
      if (prev) prev.call(this, r, scene, cam, g, mt, gr); }; }
  });
}
