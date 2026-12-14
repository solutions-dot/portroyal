/* The golden table and the light that goes with it. Everything here is the game's own: a turned and carved table of gold, and four cheap effects that
   the places and films drive from a clock: sun shafts standing in the water (one merged mesh), rings spreading over the surface (a few flat rings),
   motes that rise or fall (one Points draw, moved by the graphics card) and a soft glow. None is a person or a thing the audit should measure, so each
   is marked noBatch, noAudit and noSurface. A tale is shown in tale-light: nothing here claims the table is real. */
import * as THREE from "three";
import { cv, grp } from "./gfx.js";

const fx = (o) => {
  o.userData.noBatch = true;
  o.userData.noAudit = true;
  o.userData.noSurface = true;
  o.frustumCulled = false;
  o.renderOrder = 3;
  return o;
};
const rng = (seed) => {
  let s = (seed >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
};
/* ---------- the table: a round top with a raised rim and a sun inlay, an apron, a turned pillar and three curved legs ending in ball feet ---------- */
let _gold, _inlay;
const goldMat = () =>
  _gold ||
  (_gold = new THREE.MeshStandardMaterial({ color: 0xe8b84e, metalness: 1, roughness: 0.2, emissive: 0x7a5010, emissiveIntensity: 0.3, envMapIntensity: 1.4 }));   /* gold, not orange plastic: full metal, a little glow only */
const inlayTex = () =>
  _inlay ||
  (_inlay = cv(256, 256, (x, W, H) => {
    x.fillStyle = "#f2c458";
    x.fillRect(0, 0, W, H);
    x.translate(W / 2, H / 2);
    x.strokeStyle = "#a8741c";
    x.lineWidth = 3;
    for (const r of [118, 100, 46]) { x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.stroke(); }
    for (let i = 0; i < 24; i++) {   /* a sun: rays between the rings */
      const a = (i / 24) * 6.2832;
      x.beginPath();
      x.moveTo(Math.cos(a) * 50, Math.sin(a) * 50);
      x.lineTo(Math.cos(a) * 96, Math.sin(a) * 96);
      x.lineWidth = i % 2 ? 2 : 5;
      x.stroke();
    }
    x.fillStyle = "#c08a26";
    x.beginPath(); x.arc(0, 0, 30, 0, 6.2832); x.fill();
  }));
export function goldTable(scale = 1) {
  const g = grp(),
    m = goldMat();
  const add = (geo, y = 0, mat = m) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; g.add(o); return o; };
  const P = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(P([[0, 0], [0.8, 0], [0.88, 0.02], [0.91, 0.07], [0.86, 0.1], [0.8, 0.085], [0, 0.085]]), 40), 0.78);   /* the top, with a raised rim */
  add(new THREE.CircleGeometry(0.76, 40), 0.866, new THREE.MeshStandardMaterial({ map: inlayTex(), metalness: 0.6, roughness: 0.38, emissive: 0x8a5a10, emissiveIntensity: 0.4 })).rotation.x = -Math.PI / 2;
  add(new THREE.CylinderGeometry(0.72, 0.66, 0.12, 36), 0.72);   /* the apron under the top */
  /* the turned pillar: a solid base block where the legs join (closed underneath), then an urn and rings up to the apron */
  add(new THREE.LatheGeometry(P([[0, 0], [0.1, 0], [0.115, 0.03], [0.115, 0.1], [0.1, 0.13], [0.07, 0.17], [0.085, 0.22], [0.05, 0.3], [0.065, 0.36], [0.04, 0.46], [0.03, 0.56]]), 24), 0.17);
  for (let i = 0; i < 3; i++) {   /* a tripod foot of the 1700s: each leg starts inside the base block, comes out through its side and curves down to a pad on the ground */
    const a = (i / 3) * Math.PI * 2 + 0.5,
      c = Math.cos(a),
      s = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([[0, 0.24], [0.1, 0.23], [0.22, 0.19], [0.33, 0.12], [0.43, 0.05], [0.5, 0.03]].map(([r, y]) => new THREE.Vector3(c * r, y, s * r)));
    const SEG = 20, RAD = 8, tube = new THREE.TubeGeometry(curve, SEG, 0.055, RAD), tp = tube.attributes.position;
    for (let k = 0; k < tp.count; k++) {   /* taper the leg: thick where it leaves the block, slim at the foot */
      const x = tp.getX(k), y = tp.getY(k), z = tp.getZ(k), u = Math.floor(k / (RAD + 1)) / SEG, cr = curve.getPointAt(u), f = 1 - 0.55 * u;
      tp.setXYZ(k, cr.x + (x - cr.x) * f, cr.y + (y - cr.y) * f, cr.z + (z - cr.z) * f);
    }
    tube.computeVertexNormals();
    add(tube);
    const f = add(new THREE.SphereGeometry(0.06, 12, 8), 0.03);   /* the pad: its underside sits on the ground, the leg's end sinks into it */
    f.position.set(c * 0.5, 0.03, s * 0.5);
    f.scale.set(1.2, 0.5, 1.2);
  }
  g.scale.setScalar(scale);
  g.traverse((n) => { n.userData.noBatch = true; n.userData.noAudit = true; n.castShadow = false; });
  g.userData.mat = m;
  return g;
}
/* ---------- sun shafts: a few soft vertical sheets, crossed in pairs, added to the light, in one mesh ---------- */
let _shaft;
const shaftTex = () =>
  _shaft ||
  (_shaft = cv(64, 128, (x, W, H) => {
    for (let j = 0; j < H; j++) {
      const v = j / (H - 1),   /* 0 at the top, 1 at the bottom */
        fade = Math.pow(1 - v, 1.4) * Math.min(1, v * 14 + 0.25);
      for (let i = 0; i < W; i++) {
        const u = (i / (W - 1)) * 2 - 1,
          a = Math.exp(-u * u * 4.5) * fade;
        x.fillStyle = `rgba(255,236,170,${a.toFixed(3)})`;
        x.fillRect(i, j, 1, 1);
      }
    }
  }, null, true));
/* spots: [[x, z, width]] at the top; the shaft leans by `lean` [dx, dz] to the bottom. Returns { mesh, set(t, gain) }. */
export function lightShafts(parent, { spots, top = 6, bottom = 0, lean = [-1.4, 0.6], color = 0xfff0b8, seed = 1 }) {
  const pos = [], uv = [], idx = [];
  let n = 0;
  for (const [x, z, w] of spots) for (const a of [0, Math.PI / 2]) {
    const dx = Math.cos(a) * w / 2, dz = Math.sin(a) * w / 2;
    for (const [px, py, pz, u, v] of [[x - dx, top, z - dz, 0, 1], [x + dx, top, z + dz, 1, 1], [x + lean[0] - dx * 1.6, bottom, z + lean[1] - dz * 1.6, 0, 0], [x + lean[0] + dx * 1.6, bottom, z + lean[1] + dz * 1.6, 1, 0]]) { pos.push(px, py, pz); uv.push(u, v); }
    idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    n += 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map: shaftTex(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const mesh = fx(new THREE.Mesh(geo, mat));
  mesh.visible = false;
  parent.add(mesh);
  return { mesh, set: (t, gain = 1) => { mat.opacity = gain * (0.55 + 0.2 * Math.sin(t * 0.8 + seed) + 0.1 * Math.sin(t * 2.1 + seed * 3)); mesh.visible = gain > 0.01; } };
}
/* ---------- rings spreading over a surface ---------- */
export function ripples(parent, { x = 0, z = 0, y = 0.02, n = 5, period = 4.5, maxR = 4, color = 0xffffff }) {
  const rings = [];
  for (let i = 0; i < n; i++) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
      m = fx(new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 64), mat));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.visible = false;
    parent.add(m);
    rings.push(m);
  }
  const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let phase = 0, last;
  function draw(m, i, ph, gain, radius, drift) {
    m.visible = ph >= 0 && ph < 1 && gain > 0.01;
    if (!m.visible) return;
    const r = radius + ph * (maxR - radius);
    m.position.x = x + drift * ph * ph;
    m.scale.set(r, r * (1 - 0.04 * Math.sin(i + ph * 3)), 1);
    m.material.opacity = Math.min(1, gain) * Math.pow(1 - ph, 1.6) * 0.45;
  }
  return {
    set(t, gain = 1, speed = 1) {
      // Integrate speed so slowing the current never reverses an outgoing wave.
      if (!still && last !== undefined) phase = (phase + Math.max(0, t - last) * speed / period) % 1;
      last = t;
      rings.forEach((m, i) => draw(m, i, (phase + i/n) % 1, gain, 0.15, 0.35));
    },
    impact(age, radius, gain = 1, drift = 0) {
      // A finite wave train, starting at the rim. Film time also handles seeks.
      rings.forEach((m, i) => draw(m, i, (age - i * 0.24) / period,
        still ? 0 : gain * (1 - 0.12 * i), radius, drift));
    },
  };
}
/* ---------- motes: glints that rise (rise > 0) or fall (rise < 0) through a box, twinkling; moved by the graphics card, one draw ---------- */
export function motes(parent, { n = 120, min = [-1, 0, -1], max = [1, 1, 1], rise = 1.2, size = 0.12, color = 0xffe6a0, speed = 0.18, seed = 1 }) {
  const r = rng(seed * 977),
    pos = new Float32Array(n * 3),
    ph = new Float32Array(n),
    sz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos.set([min[0] + r() * (max[0] - min[0]), min[1] + r() * (max[1] - min[1]), min[2] + r() * (max[2] - min[2])], i * 3);
    ph[i] = r();
    sz[i] = size * (0.5 + r());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGain: { value: 0 }, uRise: { value: rise }, uSpeed: { value: speed }, uScale: { value: 420 }, uColor: { value: new THREE.Color(color) } },
    vertexShader: `attribute float aPhase; attribute float aSize; uniform float uTime, uGain, uRise, uSpeed, uScale; varying float vA;
      void main() { vec3 p = position; float c = fract(uTime * uSpeed + aPhase); p.y += c * uRise; p.x += sin(uTime * 0.7 + aPhase * 40.0) * 0.08;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float tw = 0.5 + 0.5 * sin(uTime * 3.0 + aPhase * 60.0);
        vA = uGain * (1.0 - abs(c * 2.0 - 1.0)) * (0.35 + 0.65 * tw); gl_PointSize = aSize * uScale / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(uColor, a * a * vA); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = fx(new THREE.Points(geo, mat));
  pts.visible = false;
  parent.add(pts);
  return { points: pts, set: (t, gain = 1) => { mat.uniforms.uTime.value = t; mat.uniforms.uGain.value = gain; pts.visible = gain > 0.01; } };
}
/* ---------- a soft round glow, flat on a surface or standing (billboard it with `face`) ---------- */
let _glow;
const glowTex = () =>
  _glow ||
  (_glow = cv(128, 128, (x, W, H) => {
    const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    g.addColorStop(0, "rgba(255,226,140,1)");
    g.addColorStop(0.35, "rgba(255,200,90,0.45)");
    g.addColorStop(1, "rgba(255,190,70,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }));
export function glowDisc(parent, { x = 0, y = 0, z = 0, r = 2, flat = true, color = 0xffffff }) {
  const mat = new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    m = fx(new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), mat));
  if (flat) m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.visible = false;
  parent.add(m);
  return { mesh: m, set: (gain = 1, s = 1) => { mat.opacity = gain; m.scale.setScalar(s); m.visible = gain > 0.01; } };
}
/* the easing the table's life uses: 0 under the water, 1 fully risen, back to 0 as it sinks */
export const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
