/* games/melissa/src/storm.js: the weather you can see. Rain, blown leaves, loose zinc sheets that fly, and plants that sway.
   Everything is drawn on the graphics card from a few numbers, so a storm costs almost nothing on a phone:
   - rain: one set of short lines. Their places come from a seed in the vertex shader, wrapped round the camera, so nothing is moved by the CPU.
   - leaves: one set of points sailing sideways in the wind.
   - flying sheets: a handful of real zinc meshes that glide along arcs (used only in the big moments).
   - sway: plants marked with swayable() lean and shake in the wind (swayTick). */
import * as THREE from 'three';
import { zincSheet, bigDish } from './houses.js';
import { cloudTexture } from '../../../engine/cloud-tex.js';

const RAIN_V = `attribute vec4 seed; attribute float end; uniform float uTime; uniform vec3 uCam; uniform vec2 uWind; uniform float uLen; uniform float uDens; uniform vec3 uMask; varying float vA;
void main(){ float R = 15.0, H = 13.0, fall = 17.0 + seed.y * 7.0;
  float wx = uCam.x + mod(seed.x * 2.0 * R - uCam.x + R, 2.0 * R) - R, wz = uCam.z + mod(seed.z * 2.0 * R - uCam.z + R, 2.0 * R) - R;
  float y = mod(seed.y * H * 5.0 - uTime * fall, H);
  vec3 p = vec3(wx + uWind.x * (H - y) * 0.32, y, wz + uWind.y * (H - y) * 0.32);
  vec3 d = normalize(vec3(uWind.x * 0.32, -1.0, uWind.y * 0.32));
  p -= d * uLen * end;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); float dist = length(mv.xyz);
  vA = (seed.w < uDens ? 1.0 : 0.0) * (1.0 - smoothstep(uMask.z - 0.6, uMask.z + 0.6, distance(p.xz, uMask.xy))) * smoothstep(0.7, 2.5, dist) * (1.0 - smoothstep(9.0, 15.0, dist)) * (end > 0.5 ? 0.35 : 1.0);
  gl_Position = projectionMatrix * mv; }`;
const RAIN_F = `uniform float uAlpha; uniform vec3 uTint; varying float vA; void main(){ gl_FragColor = vec4(uTint, vA * uAlpha); }`;
const LEAF_V = `attribute vec4 seed; uniform float uTime; uniform vec3 uCam; uniform vec2 uWind; uniform float uSize; uniform float uDens; varying float vK; varying float vA;
void main(){ float R = 20.0; vec2 dir = normalize(uWind + vec2(0.001)); float sp = 7.0 + seed.y * 9.0 + length(uWind) * 6.0;
  float t = uTime * sp * 0.2 + seed.x * 40.0;
  float wx = uCam.x + mod(seed.x * 2.0 * R - uCam.x + dir.x * uTime * sp + R, 2.0 * R) - R, wz = uCam.z + mod(seed.z * 2.0 * R - uCam.z + dir.y * uTime * sp + R, 2.0 * R) - R;
  float y = 0.4 + seed.y * 7.0 + sin(t) * 0.8;
  vec4 mv = modelViewMatrix * vec4(wx, y, wz, 1.0); float dist = length(mv.xyz);
  vA = (seed.w < uDens ? 1.0 : 0.0) * smoothstep(1.0, 3.0, dist) * (1.0 - smoothstep(14.0, 20.0, dist)); vK = seed.z;
  gl_PointSize = uSize * (0.6 + seed.w) * 90.0 / max(dist, 1.0); gl_Position = projectionMatrix * mv; }`;
const LEAF_F = `varying float vK; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; if (abs(c.x) * 1.6 + abs(c.y) > 0.5) discard; vec3 col = mix(vec3(0.22, 0.34, 0.14), vec3(0.4, 0.3, 0.16), vK); gl_FragColor = vec4(col, vA); }`;

/* splashes where the rain hits the ground: one set of points round the camera, each a small ring that opens and fades, over and over, from its own seed.
   Nothing is moved by the CPU. They fall only inside the same circle the rain does (the storm scene's hole in the roof; everywhere when there is none). */
const SPLASH_V = `attribute vec4 seed; uniform float uTime; uniform vec3 uCam; uniform vec3 uMask; uniform float uPx; varying float vK; varying float vA;
void main(){ float R = 11.0, per = 0.5 + seed.y * 0.5, ph = fract(uTime / per + seed.w), turn = floor(uTime / per + seed.w);
  float jx = fract(sin((seed.x + turn) * 91.7) * 4375.5), jz = fract(sin((seed.z + turn) * 57.3) * 2983.1);
  float wx = uCam.x + mod(jx * 2.0 * R - uCam.x + R, 2.0 * R) - R, wz = uCam.z + mod(jz * 2.0 * R - uCam.z + R, 2.0 * R) - R;
  vK = ph; vA = (1.0 - ph) * (1.0 - step(uMask.z, distance(vec2(wx, wz), uMask.xy))) * smoothstep(R, R * 0.6, distance(vec2(wx, wz), uCam.xz));
  vec4 mv = modelViewMatrix * vec4(wx, 0.04, wz, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (0.05 + 0.15 * ph) / max(0.5, -mv.z); }`;   /* small: at twice this they read as cartoon rings */
const SPLASH_F = `uniform float uAlpha; varying float vK; varying float vA;
void main(){ vec2 d = gl_PointCoord - 0.5; d.y *= 2.6; float r = length(d) * 2.0, ring = smoothstep(0.55, 0.8, r) * smoothstep(1.0, 0.85, r);   /* a flat ring: the splash seen from standing height */
  float a = ring * vA * uAlpha; if (a < 0.01) discard; gl_FragColor = vec4(0.86, 0.9, 0.94, a); }`;
/* mist: a few big soft clouds lying low round the camera, far enough off that you never walk into one. They drift with the wind and come and go slowly. */
function makeMist(scene, camera, map) {
  const g = new THREE.Group(); g.name = 'mist'; g.visible = false; g.userData.noBatch = g.userData.noAudit = true; scene.add(g);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + (i % 3) * 0.3, d = 26 + (i % 4) * 9, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, color: 0xdfe6e4, fog: false }));
    sp.position.set(Math.cos(a) * d, 2.2 + (i % 3) * 1.6, Math.sin(a) * d); sp.scale.set(34 + (i % 3) * 10, 7 + (i % 2) * 3, 1); sp.userData.k = 0.55 + (i % 4) * 0.12; sp.renderOrder = 7; sp.userData.noAO = sp.userData.noGlow = true; g.add(sp); }
  return g;
}
export function makeStorm(scene, camera, { count = 1700, leaves = 260 } = {}) {
  const S = { wind: new THREE.Vector2(0.6, 0.2), rain: 0, dens: 1, leaf: 0, speed: 1 };
  const mk = (n, vs, fs, uniforms, mode) => {
    const g = new THREE.BufferGeometry(), seeds = new Float32Array(n * (mode === 'lines' ? 2 : 1) * 4), ends = new Float32Array(n * 2), pos = new Float32Array(n * (mode === 'lines' ? 2 : 1) * 3);
    for (let i = 0; i < n; i++) { const a = Math.random(), b = Math.random(), c = Math.random(), d = Math.random(); for (let k = 0; k < (mode === 'lines' ? 2 : 1); k++) { const o = (i * (mode === 'lines' ? 2 : 1) + k) * 4; seeds.set([a, b, c, d], o); if (mode === 'lines') ends[i * 2 + k] = k; } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds, 4)); if (mode === 'lines') g.setAttribute('end', new THREE.BufferAttribute(ends, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, transparent: true, depthWrite: false });
    const o = mode === 'lines' ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 8; o.visible = false; scene.add(o); return o; };
  const ru = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uWind: { value: S.wind }, uLen: { value: 0.9 }, uMask: { value: new THREE.Vector3(0, 0, 1e5) }, uDens: { value: 1 }, uAlpha: { value: 0.0 }, uTint: { value: new THREE.Color(0.78, 0.84, 0.9) } };
  const lu = { uTime: ru.uTime, uCam: ru.uCam, uWind: ru.uWind, uSize: { value: 1 }, uDens: { value: 1 } };
  const rain = mk(count, RAIN_V, RAIN_F, ru, 'lines'), leaf = mk(leaves, LEAF_V, LEAF_F, lu, 'points');
  const su = { uTime: ru.uTime, uCam: ru.uCam, uMask: ru.uMask, uPx: { value: 600 }, uAlpha: { value: 0 } }, splash = mk(Math.round(count * 0.22), SPLASH_V, SPLASH_F, su, 'points'); splash.renderOrder = 6;
  const mist = makeMist(scene, camera, cloudTexture()); let mistWant = 0, mistNow = 0;
  /* flying zinc sheets: a pool, each with its own arc */
  const sheets = []; for (let i = 0; i < 5; i++) { const sh = zincSheet({ len: 2.2, curl: 0.35, seed: 40 + i }); sh.visible = false; sh.userData.noBatch = true; scene.add(sh); sheets.push({ o: sh, t: 1, dur: 1, a: new THREE.Vector3(), b: new THREE.Vector3(), spin: 0 }); }
  const dishes = []; for (let i = 0; i < 3; i++) { const d = bigDish(); d.visible = false; d.userData.noBatch = true; scene.add(d); dishes.push({ o: d, t: 1, dur: 1, a: new THREE.Vector3(), b: new THREE.Vector3(), spin: 0 }); }   /* big satellite dishes torn off their posts (Gilbert only) */
  S.rain = rain; S.leaves = leaf; S.sheets = sheets; S.dishes = dishes;
  S.set = ({ rain: r, wind, leaves: l, dens, mist: mi }) => { if (mi !== undefined) mistWant = mi; if (r !== undefined) { ru.uAlpha.value = r * 0.62; rain.visible = r > 0.01; su.uAlpha.value = Math.min(0.4, r * 0.6); splash.visible = r > 0.08; } if (dens !== undefined) { ru.uDens.value = lu.uDens.value = dens; } if (wind) S.wind.set(wind[0], wind[1]); if (l !== undefined) { leaf.visible = l > 0.01; lu.uDens.value = Math.min(1, l); } };
  S.throwDish = (from, to, dur = 2.6) => { const s = dishes.find((q) => q.t >= 1); if (!s) return; s.t = 0; s.dur = dur; s.a.copy(from); s.b.copy(to); s.spin = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 4); s.o.visible = true; s.o.position.copy(from); };
  S.mask = (cx, cz, r) => { ru.uMask.value.set(cx, cz, r); };
  S.throwSheet = (from, to, dur = 2.4) => { const s = sheets.find((q) => q.t >= 1); if (!s) return; s.t = 0; s.dur = dur; s.a.copy(from); s.b.copy(to); s.spin = (Math.random() - 0.5) * 6; s.o.visible = true; s.o.position.copy(from); };
  S.tick = (dt, t) => {
    ru.uTime.value = t; ru.uCam.value.copy(camera.position);
    su.uPx.value = (typeof innerHeight === 'number' ? innerHeight : 700) * 1.2;
    mistNow += (mistWant - mistNow) * Math.min(1, dt * 0.35); mist.visible = mistNow > 0.01; if (mist.visible) { mist.position.set(camera.position.x, 0, camera.position.z); mist.rotation.y = t * 0.006; for (const sp of mist.children) sp.material.opacity = mistNow * sp.userData.k * 0.8; }
    for (const s of sheets) { if (s.t >= 1) continue; s.t += dt / s.dur; const k = Math.min(1, s.t); s.o.position.lerpVectors(s.a, s.b, k); s.o.position.y += Math.sin(k * Math.PI) * 3.2; s.o.rotation.set(k * s.spin * 1.7, k * s.spin * 2.3, k * s.spin); if (k >= 1) s.o.visible = false; }
    for (const s of dishes) { if (s.t >= 1) continue; s.t += dt / s.dur; const k = Math.min(1, s.t); s.o.position.lerpVectors(s.a, s.b, k); s.o.position.y += Math.sin(k * Math.PI) * 2.6; s.o.rotation.set(k * s.spin * 1.3, k * s.spin * 0.7, k * s.spin * 1.9); if (k >= 1) s.o.visible = false; }
  };
  S.settle = () => { mistNow = mistWant; };   /* for a still picture: the mist as it will be, at once */
  S.clear = () => { rain.visible = leaf.visible = false; ru.uAlpha.value = 0; splash.visible = false; su.uAlpha.value = 0; mistWant = mistNow = 0; mist.visible = false; for (const s of sheets) { s.t = 1; s.o.visible = false; } for (const s of dishes) { s.t = 1; s.o.visible = false; } };
  return S;
}

/* ---------- plants that sway in the wind ---------- */
export function swayable(o, amp = 0.05, ph = 0) { o.userData.noBatch = true; o.userData.sway = { amp, ph: ph || Math.random() * 6.28, rx: o.rotation.x, rz: o.rotation.z }; return o; }
export function collectSway(group) { const out = []; group.traverse((o) => { if (o.userData && o.userData.sway) out.push(o); }); return out; }
/* k: how hard the wind blows (0 still, 1 a hurricane). Plants lean away from the wind and shake faster as it grows. */
export function swayTick(list, t, k, wind) {
  const wx = wind ? wind[0] : 0.6, wz = wind ? wind[1] : 0.2;
  for (const o of list) { const s = o.userData.sway, gust = 0.55 + 0.45 * Math.sin(t * (0.7 + k) + s.ph), f = t * (1.4 + k * 5) + s.ph;
    const lean = k * 0.2 * gust, shake = Math.sin(f) * s.amp * (0.25 + k * 1.6) + Math.sin(f * 2.3 + 1) * s.amp * k * 0.6;
    o.rotation.z = s.rz + (-wx * lean + shake) * 1.0; o.rotation.x = s.rx + (wz * lean + shake * 0.5); }
}
