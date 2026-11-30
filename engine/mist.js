/* engine/mist.js: mist lying in the valleys, for any game (owner, 30 November 2026, Nanny Town's look over the valley: "can we make the mist look more
   realistic with some movement"). Before this, Nanny Town's mist was three flat sheets with one blotchy picture sliding about a metre a minute, and cloud
   puffs that never moved; where a sheet met a hillside it left a hard line, so the valley showed terraced rings.

   Now:
   - four thin sheets stacked a little apart, so the mist thickens toward the valley floor and the line where each one meets a hill is broken up;
   - each sheet's pattern is worked out every frame from layered noise in its shader, drifting with the wind and slowly changing shape as it goes
     (billowing, not one picture sliding); the edge of a sheet fades out, so its border never shows;
   - cloud banks standing up out of it drift with the wind, wrap round, and slowly swell and thin.
   Made from numbers (no canvas), so a browser that guards against fingerprinting adds no speckles (engine/cloud-tex.js).

     const mist = makeValleyMist({ seed, wind: [x, z] });   scene.add(mist.group)
     mist.set(y, color, opacity)   every frame or when the light changes: the height of the top sheet, its colour, how thick (0 hides it)
     mist.tick(dt)                 every frame; place mist.group at the camera's x and z so it always reaches the horizon
     mist.ground(h, { cx, cz, size, res })   once a place is built: h(x, z) is the land's height. The mist thins where the ground comes up within a few
                                   metres of a sheet (a small height map, sampled once), so no hard line shows where mist meets a hill. mist.ground(null) clears it. */
import * as THREE from 'three';
import { cloudTexture } from './cloud-tex.js';

const rng = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

const VERT = `varying vec2 vW; varying vec3 vP; varying float vY;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; vY = w.y; vP = position; gl_Position = projectionMatrix * viewMatrix * w; }`;
/* value noise, five octaves; two of them warp the others, so the shapes roll and change rather than only slide */
const FRAG = `uniform vec3 uColor; uniform float uOpacity, uTime, uScale, uSeed, uCover, uRadius, uGMin, uGRange, uGOn, uSoft; uniform vec2 uWind, uGOrigin, uGSize; uniform sampler2D uGround;
varying vec2 vW; varying vec3 vP; varying float vY;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main() {
  vec2 p = vW / uScale - uWind * uTime;
  vec2 q = vec2(fbm(p + vec2(0.0, uTime * 0.05)), fbm(p + vec2(5.2, 1.3) - uTime * 0.04));
  float d = fbm(p + 1.6 * q);
  float a = smoothstep(uCover, uCover + 0.36, d);
  a *= 1.0 - smoothstep(uRadius * 0.55, uRadius, length(vP.xy));   /* the sheet's own edge never shows */
  if (uGOn > 0.5) {   /* the land under it: the sheet thins as the ground rises to meet it, so a hill comes up through soft mist, never a hard contour line */
    vec2 g = (vW - uGOrigin) / uGSize;
    if (g.x > 0.0 && g.y > 0.0 && g.x < 1.0 && g.y < 1.0) { float depth = vY - (texture2D(uGround, g).r * uGRange + uGMin); a *= smoothstep(0.0, uSoft, depth) * (0.7 + 0.3 * smoothstep(uSoft, uSoft * 4.0, depth)); }
  }
  gl_FragColor = vec4(uColor, a * uOpacity);
}`;

export function makeValleyMist({ seed = 4, wind = [0.9, 0.35], sheets = 4, gap = 2.2, size = 1500, puffs = 46, ring = [60, 210] } = {}) {
  const r = rng(seed), group = new THREE.Group(); group.userData.noBatch = true;
  const layers = [], banks = [], wlen = Math.hypot(wind[0], wind[1]) || 1, wd = [wind[0] / wlen, wind[1] / wlen];
  for (let i = 0; i < sheets; i++) {
    const u = { uColor: { value: new THREE.Color(0xffffff) }, uOpacity: { value: 0 }, uTime: { value: r() * 100 }, uScale: { value: 70 + i * 26 }, uSeed: { value: r() * 50 },
      uCover: { value: 0.36 + i * 0.04 }, uRadius: { value: size / 2 }, uGround: { value: null }, uGOn: { value: 0 }, uGMin: { value: 0 }, uGRange: { value: 1 }, uGOrigin: { value: new THREE.Vector2() }, uGSize: { value: new THREE.Vector2(1, 1) }, uSoft: { value: 7 }, uWind: { value: new THREE.Vector2(wd[0], wd[1]).multiplyScalar(0.018 / (1 + i * 0.35)) } };   /* the top sheet moves fastest, as wind over a valley does */
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -i * gap; m.renderOrder = 2 + i; m.frustumCulled = false; group.add(m); layers.push({ m, u, share: i === 0 ? 0.55 : 0.42 });
  }
  const pt = cloudTexture();
  for (let i = 0; i < puffs; i++) {
    const a = r() * Math.PI * 2, d = ring[0] + r() * (ring[1] - ring[0]), sc = 70 + r() * 110;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, fog: false })); s.position.set(Math.cos(a) * d, 2 + r() * 9, Math.sin(a) * d); s.scale.set(sc, sc * 0.36, 1); s.renderOrder = 6; group.add(s);
    banks.push({ s, sc, v: 0.6 + r() * 1.1, ph: r() * 6.28, sp: 0.05 + r() * 0.07 });
  }
  let op = 0, t = 0, gtex = null;
  return {
    group,
    ground(hf, { cx = 0, cz = 0, size: gs = 800, res = 160 } = {}) {
      if (gtex) { gtex.dispose(); gtex = null; } if (typeof hf !== 'function') { for (const L of layers) L.u.uGOn.value = 0; return; }
      const H = new Float32Array(res * res); let lo = Infinity, hi = -Infinity;
      for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) { const v = +hf(cx - gs / 2 + (i + 0.5) * gs / res, cz - gs / 2 + (j + 0.5) * gs / res); H[j * res + i] = Number.isFinite(v) ? v : -1e4; if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
      if (!(hi > lo)) { for (const L of layers) L.u.uGOn.value = 0; return; }
      const px = new Uint8Array(res * res * 4); for (let k = 0; k < res * res; k++) { const v = Math.round(255 * Math.max(0, Math.min(1, (H[k] - lo) / (hi - lo)))); px[k * 4] = v; px[k * 4 + 3] = 255; }
      gtex = new THREE.DataTexture(px, res, res, THREE.RGBAFormat); gtex.magFilter = gtex.minFilter = THREE.LinearFilter; gtex.needsUpdate = true;
      for (const L of layers) { const u = L.u; u.uGround.value = gtex; u.uGOn.value = 1; u.uGMin.value = lo; u.uGRange.value = hi - lo; u.uGOrigin.value.set(cx - gs / 2, cz - gs / 2); u.uGSize.value.set(gs, gs); }
    },
    set(y, color, opacity) {
      group.visible = opacity > 0.01 && y > -150; group.position.y = y; op = opacity;
      for (const L of layers) { L.u.uColor.value.set(color); L.u.uOpacity.value = opacity * L.share; }
      for (const b of banks) b.s.material.color.set(color);
    },
    tick(dt) {
      if (!group.visible) return; t += dt;
      for (const L of layers) L.u.uTime.value += dt;
      for (const b of banks) {   /* each bank drifts down the wind, comes back round on the far side, and breathes */
        b.s.position.x += wd[0] * b.v * dt; b.s.position.z += wd[1] * b.v * dt;
        let d = Math.hypot(b.s.position.x, b.s.position.z); if (d > ring[1]) { b.s.position.x *= -0.98; b.s.position.z *= -0.98; d *= 0.98; }   /* out at the far edge, back in at the far edge opposite, faded out at both */
        const k = Math.sin(t * b.sp + b.ph), edge = 1 - THREE.MathUtils.smoothstep(d, ring[1] - 45, ring[1]); b.s.scale.set(b.sc * (1 + 0.12 * k), b.sc * 0.36 * (1 + 0.08 * k), 1);
        b.s.material.opacity = op * (0.38 + 0.14 * k) * edge;
      }
    },
  };
}
