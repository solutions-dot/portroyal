/* engine/dishes.js: a plate of Jamaican food, for any game that serves a meal (owner, 16 December 2026, Air Jamaica's chef's trolley: "food needs to be more
   detailed and look more like what it is"). Each dish is built from real shapes, each with its own small painted skin, then joined into one mesh per
   material, so a plate is a few draw calls however many pieces it has (the plates move: a dome lifts, a plate is carried, so they are kept out of a place's merge).
     const p = dishPlate('ackee', { r: 0.068, seed: 1 });   // standing on y = 0, centred
   kinds: ackee (ackee and saltfish), callaloo (callaloo and saltfish), rundown (run down: fish in coconut sauce), festival (fried dumplings), jerk (jerk chicken),
   home (a home-cooked plate: rice and peas, stew chicken, boiled dumplings and green banana).
   r: the plate's radius in metres. What each looks like:
   - ackee: the soft, lobed yellow arils, glossy with oil, with pale flakes of salt fish, slivers of onion and strips of red and green sweet pepper
   - callaloo: a mound of wilted, chopped dark leaves, with flakes of salt fish and a little tomato
   - rundown: pieces of fish with their silvery skin, in a creamy yellow coconut sauce with tomato, scallion and a whole Scotch bonnet pepper
   - festival: long fried dumplings, tapered at the ends, golden with browner patches
   - jerk: a drumstick with its bone showing and thigh pieces, dark and spiced, charred with grill marks, with scallion
   - home: a heap of rice and peas (the rice stained pale brown by the kidney beans, the beans showing), pieces of stew chicken in a brown gravy
     that runs on to the plate, two round boiled dumplings, pale and smooth, and pieces of boiled green banana, cream with a little yellow */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const hash = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const TEX = {}, MAT = {};
function skin(key, w, h, paint) {
  if (TEX[key]) return TEX[key];
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return (TEX[key] = t);
}
const speckle = (x, w, h, n, cols, s0 = 1, s1 = 3) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; const s = s0 + Math.random() * (s1 - s0); x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, s, s * (0.5 + Math.random()), Math.random() * 3, 0, 7); x.fill(); } };
/* the skins, painted once and shared by every plate */
const SKINS = {
  ackee: () => skin('ackee', 64, 64, (x, w, h) => { x.fillStyle = '#f0cc48'; x.fillRect(0, 0, w, h); speckle(x, w, h, 90, ['rgba(255,236,150,0.7)', 'rgba(214,160,40,0.45)', 'rgba(250,220,110,0.6)'], 1, 4); }),
  fish: () => skin('fish', 64, 64, (x, w, h) => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(200,186,160,0.55)'; for (let i = 0; i < 26; i++) { x.lineWidth = 0.6 + Math.random(); x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); x.stroke(); } }),
  greens: () => skin('greens', 64, 64, (x, w, h) => { x.fillStyle = '#2d5a22'; x.fillRect(0, 0, w, h); speckle(x, w, h, 70, ['rgba(70,120,48,0.7)', 'rgba(22,48,18,0.6)', 'rgba(96,140,60,0.5)'], 1, 5); x.strokeStyle = 'rgba(120,160,80,0.5)'; for (let i = 0; i < 8; i++) { x.lineWidth = 1; x.beginPath(); x.moveTo(Math.random() * w, 0); x.lineTo(Math.random() * w, h); x.stroke(); } }),
  sauce: () => skin('sauce', 64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, '#efd290'); g.addColorStop(0.7, '#e6be70'); g.addColorStop(1, '#d49a48'); x.fillStyle = g; x.fillRect(0, 0, w, h); speckle(x, w, h, 40, ['rgba(255,240,200,0.6)', 'rgba(200,120,40,0.4)', 'rgba(170,40,20,0.4)'], 0.5, 2); }),
  mackerel: () => skin('mackerel', 64, 64, (x, w, h) => { x.fillStyle = '#ece0c6'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h * 0.34); g.addColorStop(0, '#7f8c96'); g.addColorStop(0.7, '#b4bcc0'); g.addColorStop(1, 'rgba(220,214,196,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h * 0.34); x.strokeStyle = 'rgba(48,56,66,0.55)'; for (let k = 0; k < 9; k++) { x.lineWidth = 1; x.beginPath(); x.moveTo(k * 8, 0); x.quadraticCurveTo(k * 8 + 3, h * 0.1, k * 8 - 1, h * 0.2); x.stroke(); } x.strokeStyle = 'rgba(200,180,150,0.5)'; for (let k = 0; k < 10; k++) { x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, h * 0.4 + k * 3.5); x.lineTo(w, h * 0.4 + k * 3.5 + 2); x.stroke(); } }),
  festival: () => skin('festival', 64, 64, (x, w, h) => { x.fillStyle = '#d99a3e'; x.fillRect(0, 0, w, h); speckle(x, w, h, 60, ['rgba(150,82,24,0.55)', 'rgba(244,190,98,0.55)', 'rgba(120,64,18,0.4)'], 1.5, 6); speckle(x, w, h, 30, ['rgba(255,226,150,0.5)'], 0.5, 1.5); }),
  rice: () => skin('rice', 64, 64, (x, w, h) => { x.fillStyle = '#b8957a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { x.fillStyle = ['rgba(222,200,176,0.85)', 'rgba(160,118,92,0.7)', 'rgba(204,176,150,0.8)'][i % 3]; x.save(); x.translate(Math.random() * w, Math.random() * h); x.rotate(Math.random() * 3.14); x.beginPath(); x.ellipse(0, 0, 2.2, 0.9, 0, 0, 6.3); x.fill(); x.restore(); } speckle(x, w, h, 26, ['rgba(110,30,26,0.75)', 'rgba(80,22,20,0.7)'], 1.5, 2.6); }),
  stew: () => skin('stew', 64, 64, (x, w, h) => { x.fillStyle = '#7a3a1c'; x.fillRect(0, 0, w, h); speckle(x, w, h, 70, ['rgba(150,72,30,0.6)', 'rgba(52,22,10,0.55)', 'rgba(176,96,40,0.4)'], 1, 4); }),
  gravy: () => skin('gravy', 64, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, '#6a2e14'); g.addColorStop(1, '#8a4620'); x.fillStyle = g; x.fillRect(0, 0, w, h); speckle(x, w, h, 30, ['rgba(200,120,50,0.4)', 'rgba(220,80,30,0.35)'], 0.8, 2); }),
  dumpling: () => skin('dumpling', 64, 64, (x, w, h) => { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); speckle(x, w, h, 50, ['rgba(214,198,166,0.6)', 'rgba(246,240,224,0.6)'], 1, 4); }),
  banana: () => skin('banana', 64, 64, (x, w, h) => { x.fillStyle = '#e9e0b4'; x.fillRect(0, 0, w, h); speckle(x, w, h, 40, ['rgba(214,200,130,0.6)', 'rgba(244,238,204,0.6)', 'rgba(190,176,110,0.4)'], 1, 4); }),
  jerk: () => skin('jerk', 64, 64, (x, w, h) => { x.fillStyle = '#6a2c14'; x.fillRect(0, 0, w, h); speckle(x, w, h, 80, ['rgba(150,58,22,0.6)', 'rgba(40,14,6,0.6)', 'rgba(190,90,30,0.45)'], 1, 4); x.strokeStyle = 'rgba(18,8,4,0.85)'; for (let i = 0; i < 4; i++) { x.lineWidth = 3; x.beginPath(); x.moveTo(0, 6 + i * 16); x.lineTo(w, 2 + i * 16); x.stroke(); } speckle(x, w, h, 25, ['rgba(60,90,30,0.6)'], 0.5, 1.4); }),
};
function mat(key, opts) { if (MAT[key]) return MAT[key]; const m = new THREE.MeshStandardMaterial(opts); m.name = 'dish_' + key; return (MAT[key] = m); }
const M = {
  plate: () => mat('plate', { color: 0xf6f4ee, roughness: 0.22, metalness: 0 }),
  ackee: () => mat('ackee', { color: 0xffffff, map: SKINS.ackee(), roughness: 0.38 }),
  fish: () => mat('fish', { color: 0xffffff, map: SKINS.fish(), roughness: 0.75 }),
  onion: () => mat('onion', { color: 0xefe8ee, roughness: 0.4 }),
  red: () => mat('red', { color: 0xc8281e, roughness: 0.35 }),
  green: () => mat('green', { color: 0x3c8a2c, roughness: 0.4 }),
  scallion: () => mat('scallion', { color: 0x6aa83e, roughness: 0.5 }),
  greens: () => mat('greens', { color: 0xffffff, map: SKINS.greens(), roughness: 0.45, side: THREE.DoubleSide }),
  tomato: () => mat('tomato', { color: 0xd8402c, roughness: 0.35 }),
  sauce: () => mat('sauce', { color: 0xffffff, map: SKINS.sauce(), roughness: 0.3 }),
  mackerel: () => mat('mackerel', { color: 0xffffff, map: SKINS.mackerel(), roughness: 0.4, metalness: 0.15 }),
  bonnet: () => mat('bonnet', { color: 0xf0a020, roughness: 0.3 }),
  festival: () => mat('festival', { color: 0xffffff, map: SKINS.festival(), roughness: 0.55 }),
  jerk: () => mat('jerk', { color: 0xffffff, map: SKINS.jerk(), roughness: 0.42 }),
  rice: () => mat('rice', { color: 0xffffff, map: SKINS.rice(), roughness: 0.7 }),
  bean: () => mat('bean', { color: 0x6e1e1a, roughness: 0.35 }),
  stew: () => mat('stew', { color: 0xffffff, map: SKINS.stew(), roughness: 0.32 }),
  gravy: () => mat('gravy', { color: 0xffffff, map: SKINS.gravy(), roughness: 0.2 }),
  dumpling: () => mat('dumpling', { color: 0xffffff, map: SKINS.dumpling(), roughness: 0.6 }),
  banana: () => mat('banana', { color: 0xffffff, map: SKINS.banana(), roughness: 0.55 }),
  carrot: () => mat('carrot', { color: 0xe0782a, roughness: 0.45 }),
  bone: () => mat('bone', { color: 0xe8dcc4, roughness: 0.6 }),
  lime: () => mat('lime', { color: 0x7cb83a, roughness: 0.45 }),
};
/* move every point of a shape by fn(x, y, z) -> [x, y, z], then put it in place */
function shape(geo, fn, at, rot = [0, 0, 0], sc = [1, 1, 1]) {
  const p = geo.attributes.position;
  if (fn) for (let i = 0; i < p.count; i++) { const q = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); }
  geo.scale(sc[0], sc[1], sc[2]); geo.rotateX(rot[0]); geo.rotateY(rot[1]); geo.rotateZ(rot[2]); geo.translate(at[0], at[1], at[2]);
  for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
  geo.computeVertexNormals(); return geo;
}
const lump = (seed, amt) => (x, y, z) => { const n = Math.sin(x * 140 + seed) * Math.cos(z * 130 + seed * 1.7) * Math.sin(y * 120 + seed * 0.3); return [x * (1 + n * amt), y * (1 + n * amt), z * (1 + n * amt)]; };

/* the plate: a lathe with a shallow well, a rim and a foot */
function plate(r) {
  const pts = [[0, 0.004], [r * 0.62, 0.004], [r * 0.7, 0.007], [r * 0.86, 0.013], [r, 0.016], [r * 1.01, 0.013], [r * 0.9, 0.008], [r * 0.62, 0.0], [0, 0.0]].map(([a, b]) => new THREE.Vector2(a, b));
  return new THREE.LatheGeometry(pts.reverse(), 32);
}
/* each kind adds shapes to parts[material key] = [geometries]; s scales to the plate (built for r = 0.068); R(i) is the plate's own random */
const KINDS = {
  ackee(add, s, R) {
    for (let i = 0; i < 11; i++) {   /* the arils: soft lobed pieces, a little flattened, heaped toward the middle */
      const a = R(i) * 6.28, d = Math.sqrt(R(i + 11)) * 0.034 * s, r = (0.011 + R(i + 22) * 0.005) * s;
      add('ackee', shape(new THREE.SphereGeometry(r, 12, 9), (x, y, z) => { const lobe = 1 + 0.22 * Math.sin(Math.atan2(z, x) * 3 + i) * Math.cos(y * 90); return [x * lobe * 1.25, y * 0.62, z * lobe]; }, [Math.cos(a) * d, 0.012 * s + (0.034 * s - d) * 0.25, Math.sin(a) * d], [0, R(i + 33) * 6, 0]));
    }
    for (let i = 0; i < 9; i++) {   /* flakes of salt fish: thin, torn pieces */
      const a = R(i + 40) * 6.28, d = Math.sqrt(R(i + 50)) * 0.04 * s;
      add('fish', shape(new THREE.DodecahedronGeometry(0.008 * s, 0), lump(i, 0.3), [Math.cos(a) * d, 0.016 * s, Math.sin(a) * d], [R(i + 60) * 3, R(i + 61) * 3, 0], [1.6, 0.45, 0.9]));
    }
    for (let i = 0; i < 5; i++) {   /* slivers of onion: thin curved arcs */
      const a = R(i + 70) * 6.28, d = R(i + 71) * 0.03 * s;
      add('onion', shape(new THREE.TorusGeometry(0.009 * s, 0.0012 * s, 4, 10, 2.4), null, [Math.cos(a) * d, 0.022 * s, Math.sin(a) * d], [Math.PI / 2 + 0.3, a, 0]));
    }
    for (let i = 0; i < 6; i++) {   /* strips of sweet pepper, red and green */
      const a = R(i + 80) * 6.28, d = R(i + 81) * 0.032 * s;
      add(i % 2 ? 'green' : 'red', shape(new THREE.BoxGeometry(0.018 * s, 0.0025 * s, 0.004 * s), null, [Math.cos(a) * d, 0.024 * s, Math.sin(a) * d], [0.2, a * 2, 0.15]));
    }
  },
  callaloo(add, s, R) {
    /* the cooked greens: a soft dark mound underneath, and many small wilted, crumpled pieces of leaf and stem heaped over it */
    add('greens', shape(new THREE.SphereGeometry(0.036 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lump(3, 0.18), [0, 0.003 * s, 0], [0, 0, 0], [1, 0.42, 0.92]));
    for (let i = 0; i < 64; i++) {
      const a = R(i) * 6.28, d = Math.sqrt(R(i + 70)) * 0.034 * s, h = 0.004 * s + 0.014 * s * Math.max(0, 1 - (d * d) / (0.0012 * s * s)) + R(i + 140) * 0.003 * s;
      add('greens', shape(new THREE.PlaneGeometry(0.013 * s, 0.009 * s, 3, 2), (x, y, z) => [x, y, z + Math.sin(x * 400 + i) * 0.002 * s + Math.cos(y * 500 + i) * 0.0015 * s], [Math.cos(a) * d, h, Math.sin(a) * d], [-Math.PI / 2 + (R(i + 210) - 0.5) * 1.1, a, (R(i + 211) - 0.5) * 1.0]));
    }
    for (let i = 0; i < 10; i++) { const a = R(i + 300) * 6.28, d = Math.sqrt(R(i + 301)) * 0.028 * s; add('scallion', shape(new THREE.CylinderGeometry(0.0013 * s, 0.0013 * s, 0.012 * s, 5), null, [Math.cos(a) * d, 0.014 * s, Math.sin(a) * d], [Math.PI / 2, a, 0.3])); }   /* bits of stem */
    for (let i = 0; i < 7; i++) { const a = R(i + 120) * 6.28, d = Math.sqrt(R(i + 121)) * 0.026 * s; add('fish', shape(new THREE.DodecahedronGeometry(0.0065 * s, 0), lump(i + 9, 0.3), [Math.cos(a) * d, 0.019 * s, Math.sin(a) * d], [R(i) * 3, R(i + 1) * 3, 0], [1.5, 0.5, 0.9])); }
    for (let i = 0; i < 6; i++) { const a = R(i + 140) * 6.28, d = Math.sqrt(R(i + 141)) * 0.03 * s; add('tomato', shape(new THREE.SphereGeometry(0.004 * s, 8, 6), lump(i, 0.2), [Math.cos(a) * d, 0.017 * s, Math.sin(a) * d], [0, 0, 0], [1.2, 0.55, 1])); }
  },
  rundown(add, s, R) {
    add('sauce', shape(new THREE.CylinderGeometry(0.05 * s, 0.054 * s, 0.006 * s, 28), (x, y, z) => [x, y + (y > 0 ? 0.0025 * s * (1 - (x * x + z * z) / (0.0025 * s * s)) : 0), z], [0, 0.007 * s, 0]));
    for (let i = 0; i < 3; i++) {   /* the fish: plump rounded pieces, the silvery skin on top, set down in the sauce */
      const a = i * 2.1 + R(i) * 0.5, d = 0.02 * s;
      add('mackerel', shape(new THREE.SphereGeometry(0.014 * s, 16, 10), (x, y, z) => [x * 1.7, (y > 0 ? y * 0.75 : y * 0.3), z * 0.95 * (1 + Math.sin(x * 260 + i) * 0.05)], [Math.cos(a) * d, 0.011 * s, Math.sin(a) * d], [0, -a, 0]));   /* skin up (the top of the picture), the pale flesh at the sides */
    }
    for (let i = 0; i < 5; i++) { const a = R(i + 40) * 6.28, d = R(i + 41) * 0.04 * s; add('tomato', shape(new THREE.SphereGeometry(0.005 * s, 8, 6), null, [Math.cos(a) * d, 0.012 * s, Math.sin(a) * d], [0, 0, 0], [1.4, 0.5, 1])); }
    for (let i = 0; i < 7; i++) { const a = R(i + 60) * 6.28, d = R(i + 61) * 0.04 * s; add('scallion', shape(new THREE.TorusGeometry(0.0025 * s, 0.0008 * s, 4, 8), null, [Math.cos(a) * d, 0.013 * s, Math.sin(a) * d], [Math.PI / 2, 0, 0])); }
    /* a whole Scotch bonnet: a squat, crumpled lantern with its green stalk */
    add('bonnet', shape(new THREE.SphereGeometry(0.008 * s, 12, 8), (x, y, z) => { const k = 1 + 0.18 * Math.sin(Math.atan2(z, x) * 4); return [x * k, y * 0.7, z * k]; }, [0.004 * s, 0.022 * s, -0.004 * s]));
    add('green', shape(new THREE.CylinderGeometry(0.0012 * s, 0.002 * s, 0.006 * s, 6), null, [0.004 * s, 0.03 * s, -0.004 * s]));
  },
  festival(add, s, R) {
    for (let i = 0; i < 3; i++) {   /* long fried dumplings, tapered at the ends, with a slight bend */
      const L = (0.034 + R(i) * 0.004) * s;
      add('festival', shape(new THREE.SphereGeometry(0.012 * s, 16, 10), (x, y, z) => { const t = x / (0.012 * s); const w = 1 - 0.25 * t * t; return [x * (L / (0.012 * s)), y * 0.75 * w + Math.sin(z * 200 + x * 150) * 0.0006 * s, z * w + t * t * 0.003 * s]; }, [0, 0.013 * s, (i - 1) * 0.026 * s], [0, 0.15 * (i - 1) + (R(i + 5) - 0.5) * 0.2, 0]));
    }
  },
  jerk(add, s, R) {
    /* a drumstick: the meaty end and the knuckle of bone */
    add('jerk', shape(new THREE.SphereGeometry(0.016 * s, 14, 10), (x, y, z) => { const t = (x / (0.014 * s) + 1) / 2; const k = 0.55 + 0.45 * Math.sin(t * Math.PI * 0.9 + 0.2); return [x * 1.9, y * k * 0.85, z * k]; }, [-0.012 * s, 0.014 * s, 0.012 * s], [0, 0.5, 0]));
    add('bone', shape(new THREE.CylinderGeometry(0.0035 * s, 0.0035 * s, 0.016 * s, 8), null, [0.018 * s, 0.012 * s, -0.006 * s], [0, 0.5, Math.PI / 2]));
    add('bone', shape(new THREE.SphereGeometry(0.0055 * s, 8, 6), null, [0.026 * s, 0.012 * s, -0.011 * s], [0, 0, 0], [1, 0.8, 1.2]));
    for (let i = 0; i < 3; i++) {   /* thigh pieces: rounded, uneven, charred */
      const a = 2.2 + i * 1.2, d = 0.028 * s;
      add('jerk', shape(new THREE.SphereGeometry(0.015 * s, 12, 8), lump(i * 3, 0.12), [Math.cos(a) * d, 0.012 * s, Math.sin(a) * d], [0, a, 0], [1.3, 0.7, 1]));
    }
    for (let i = 0; i < 6; i++) { const a = R(i + 30) * 6.28, d = R(i + 31) * 0.04 * s; add('scallion', shape(new THREE.TorusGeometry(0.0025 * s, 0.0008 * s, 4, 8), null, [Math.cos(a) * d, 0.024 * s, Math.sin(a) * d], [Math.PI / 2, 0, 0])); }
    add('lime', shape(new THREE.SphereGeometry(0.009 * s, 10, 6, 0, Math.PI, 0, Math.PI / 2), null, [0.038 * s, 0.006 * s, 0.02 * s], [0, 0.7, Math.PI / 2]));   /* a wedge of lime */
  },
  home(add, s, R) {
    /* rice and peas: a soft heap on one side, a little rough on top, with kidney beans showing in it */
    add('rice', shape(new THREE.SphereGeometry(0.03 * s, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lump(5, 0.1), [-0.018 * s, 0.002 * s, -0.014 * s], [0, 0, 0], [1.15, 0.62, 1]));
    for (let i = 0; i < 12; i++) {
      const a = R(i) * 6.28, d = Math.sqrt(R(i + 20)) * 0.028 * s, top = 0.0185 * s * Math.sqrt(Math.max(0, 1 - (d * d) / (0.0009 * s * s)));
      add('bean', shape(new THREE.SphereGeometry(0.0028 * s, 8, 6), null, [-0.018 * s + Math.cos(a) * d * 1.1, 0.003 * s + top, -0.014 * s + Math.sin(a) * d], [R(i + 40) * 3, R(i + 41) * 3, 0], [1.6, 0.85, 1]));
    }
    /* stew chicken: a pool of brown gravy, three rounded, uneven pieces in it, a few slices of carrot and scallion */
    add('gravy', shape(new THREE.CylinderGeometry(0.028 * s, 0.03 * s, 0.003 * s, 24), (x, y, z) => [x * (1 + 0.12 * Math.sin(Math.atan2(z, x) * 3)), y, z], [0.024 * s, 0.004 * s, -0.008 * s]));
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + R(i + 60) * 0.6, d = 0.012 * s;
      add('stew', shape(new THREE.SphereGeometry(0.012 * s, 14, 10), lump(i * 7 + 2, 0.16), [0.024 * s + Math.cos(a) * d, 0.011 * s, -0.008 * s + Math.sin(a) * d], [0, a, 0.2], [1.35, 0.72, 1]));
    }
    for (let i = 0; i < 4; i++) { const a = R(i + 70) * 6.28, d = 0.014 * s + R(i + 71) * 0.01 * s; add('carrot', shape(new THREE.CylinderGeometry(0.0045 * s, 0.0045 * s, 0.0016 * s, 10), null, [0.024 * s + Math.cos(a) * d, 0.007 * s, -0.008 * s + Math.sin(a) * d], [0.3, 0, 0.2])); }
    for (let i = 0; i < 6; i++) { const a = R(i + 80) * 6.28, d = R(i + 81) * 0.02 * s; add('scallion', shape(new THREE.TorusGeometry(0.0022 * s, 0.0007 * s, 4, 8), null, [0.024 * s + Math.cos(a) * d, 0.018 * s, -0.008 * s + Math.sin(a) * d], [Math.PI / 2, 0, 0])); }
    /* two boiled dumplings: round, flattened, smooth, at the front on the left */
    for (const [dx, dz] of [[-0.03, 0.022], [-0.011, 0.033]]) add('dumpling', shape(new THREE.SphereGeometry(0.0125 * s, 16, 10), (x, y, z) => [x, y < 0 ? y * 0.35 : y * 0.6, z], [dx * s, 0.005 * s, dz * s]));
    /* boiled green banana: three short pieces of the peeled finger, cream with a little yellow, at the front on the right */
    for (const [dx, dz, ry] of [[0.008, 0.036, 0.4], [0.024, 0.03, -0.5], [0.036, 0.016, 1.2]]) add('banana', shape(new THREE.CylinderGeometry(0.0062 * s, 0.0066 * s, 0.017 * s, 12), null, [dx * s, 0.0065 * s, dz * s], [0, ry, Math.PI / 2]));
  },
};
export const DISH_KINDS = Object.keys(KINDS);
export function dishPlate(kind, { r = 0.068, seed = 1 } = {}) {
  const g = new THREE.Group(); g.name = 'plate of ' + kind;
  const pm = new THREE.Mesh(plate(r), M.plate()); pm.castShadow = true; pm.receiveShadow = true; g.add(pm);
  const build = KINDS[kind]; if (!build) return g;
  const parts = {}, add = (k, geo) => (parts[k] || (parts[k] = [])).push(geo), R = (i) => hash(i + seed * 101);
  build(add, r / 0.068, R);
  for (const [k, geos] of Object.entries(parts)) {   /* one mesh per material for the whole plate */
    const geo = geos.length > 1 ? mergeGeometries(geos.map((q) => (q.index ? q.toNonIndexed() : q)), false) : geos[0];
    const m = new THREE.Mesh(geo, M[k]()); m.castShadow = true; m.receiveShadow = true; m.position.y = 0.004; m.userData.rests = true; g.add(m);
  }
  return g;
}
