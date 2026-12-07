/* engine/produce.js: a woven basket heaped with produce, for any game's market (rule 10). It follows Port Royal's market baskets
   (games/port-royal/src/main.js, "a heap in a basket"): each fruit is its own piece, laid ring by ring and layer by layer on the basket's floor
   and on the layer below, so the pile is real and nothing floats or sinks into a green lid (owner, 23 November 2026, Morant Bay: "baskets can
   look better (see port royal assets with fruit etc)").
     const b = produceBasket({ fill: ['orange', 'lime'], r: 0.3 });   // standing on y = 0, centred on its origin
   fill: what is in it, one kind or a mix: orange, lime, mango, yam, ackee, pepper, plantain. seed: a number, so the same basket comes out the same.
   piece: { geo, mat } heaps a shape of the game's own instead (Port Royal's peppers are cones). count: about how many go in (the pile stops at
   count x 2.4, never fewer than 6 x 2.4, as Port Royal's heaps did); without it the basket is filled to a dome. Port Royal's market stalls use this
   (moved here from games/port-royal/src/main.js, 23 November 2026, rule 10). */
import * as THREE from 'three';

/* Real shapes, not balls (owner, 7 December 2026, Morant Bay: "please use real items.. see what port royal had"). Each kind builds its own geometry and a
   skin painted on a small canvas: an orange is a little flattened, pitted all over, with a green button at the stalk end and a navel at the other; a lime
   is smaller and rougher; a mango is an egg with a hooked shoulder and a blush; a yam is a long, knobbly tuber with bark and a paler cut end; an ackee is a red
   pear-shaped pod with a seam; a pepper is a glossy red cone with a green cap; a plantain finger is a long, curved, five-sided green fruit. */
const hash = (x, y, z, k) => { const n = Math.sin(x * 91.3 + y * 47.1 + z * 29.7 + k * 13.7) * 43758.5453; return n - Math.floor(n) - 0.5; };
function shaped(geo, seed, fn) {   /* move every vertex: fn(x, y, z, noise) returns the new [x, y, z] */
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = fn(x, y, z, hash(x * 7, y * 7, z * 7, seed)); p.setXYZ(i, q[0], q[1], q[2]); }
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  return geo;
}
const skin = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
const dots = (x, w, h, n, cols, size = 1.3) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(Math.random() * w, 3 + Math.random() * (h - 6), size, size); } };
const TEX = {};
const tex = (k, w, h, paint) => TEX[k] || (TEX[k] = skin(w, h, paint));
const KINDS = {
  orange: { r: 0.05, rough: 0.6, geo: (r, seed) => shaped(new THREE.SphereGeometry(r, 14, 10), seed, (x, y, z, n) => [x * (1 + n * 0.06), y * 0.92 * (1 + n * 0.05), z * (1 + n * 0.06)]),
    map: () => tex('orange', 64, 32, (x, w, h) => { x.fillStyle = '#e48a22'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,200,80,0.25)'); g.addColorStop(0.5, 'rgba(160,70,10,0.2)'); g.addColorStop(1, 'rgba(255,200,80,0.25)'); x.fillStyle = g; x.fillRect(0, 0, w, h); dots(x, w, h, 260, ['#c9701a', '#f0a640', '#b85f12']); x.fillStyle = '#5c7a2a'; x.fillRect(0, 0, w, 3); x.fillStyle = '#9a5a14'; x.fillRect(0, h - 3, w, 3); }) },
  lime: { r: 0.038, rough: 0.5, geo: (r, seed) => shaped(new THREE.SphereGeometry(r, 12, 9), seed, (x, y, z, n) => [x * 1.08 * (1 + n * 0.08), y * 0.94 * (1 + n * 0.08), z * (1 + n * 0.08)]),
    map: () => tex('lime', 64, 32, (x, w, h) => { x.fillStyle = '#6f9e2e'; x.fillRect(0, 0, w, h); dots(x, w, h, 300, ['#88b43c', '#587f22', '#a2c24c']); x.fillStyle = '#c8b050'; x.fillRect(0, 0, w, 2); x.fillRect(0, h - 2, w, 2); }) },
  mango: { r: 0.055, rough: 0.5, sx: 1.2, geo: (r, seed) => shaped(new THREE.SphereGeometry(r, 14, 10), seed, (x, y, z, n) => { const t = x / r; return [x * 1.2, y * (1 + 0.12 * t) * 0.92 + 0.12 * r * t * t * (t > 0 ? 1 : 0.4) * -1, z * 0.82 * (1 + n * 0.04)]; }),
    map: () => tex('mango', 64, 32, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#d9b038'); g.addColorStop(0.4, '#e0902c'); g.addColorStop(0.65, '#c8452a'); g.addColorStop(1, '#d9b038'); x.fillStyle = g; x.fillRect(0, 0, w, h); dots(x, w, h, 120, ['#f0d070', '#a8741c']); x.fillStyle = '#6a7a28'; x.fillRect(0, 0, w, 3); }) },
  yam: { r: 0.05, rough: 0.95, sx: 1.9, geo: (r, seed) => shaped(new THREE.SphereGeometry(r, 14, 10), seed, (x, y, z, n) => { const L = r * 1.9, t = x / r, f = 1 - 0.5 * Math.pow(Math.min(1, Math.abs(t) / 1.9), 1.6); return [x * 1.9, y * f * (1 + n * 0.28) + 0.35 * r * (t / 1.9) * (t / 1.9), z * f * (1 + n * 0.28)]; }),
    map: () => tex('yam', 64, 32, (x, w, h) => { x.fillStyle = '#7a5834'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = i % 2 ? '#5a3f22' : '#9a7448'; x.lineWidth = 1; x.beginPath(); const px = Math.random() * w; x.moveTo(px, 0); x.lineTo(px + (Math.random() - 0.5) * 4, h); x.stroke(); } dots(x, w, h, 80, ['#3a2814', '#b89060']); x.fillStyle = '#d8c08a'; x.fillRect(0, 0, w, 2); x.fillRect(0, h - 2, w, 2); }) },
  ackee: { r: 0.04, rough: 0.6, geo: (r, seed) => shaped(new THREE.SphereGeometry(r, 12, 10), seed, (x, y, z, n) => { const t = y / r, f = t > 0 ? 1 - 0.25 * t : 1 + 0.05 * t; return [x * f, y * 1.2, z * f]; }),
    map: () => tex('ackee', 64, 32, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8a030'); g.addColorStop(0.3, '#d04a2a'); g.addColorStop(1, '#b8281e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c040'; x.fillRect(w * 0.48, 3, 3, h - 6); x.fillStyle = '#1a1210'; x.beginPath(); x.arc(w * 0.5, h * 0.45, 3, 0, 7); x.fill(); }) },
  pepper: { r: 0.022, rough: 0.35, sx: 1.6, geo: (r) => { const g = new THREE.LatheGeometry([[0.001, -0.06], [0.006, -0.05], [0.014, -0.02], [0.02, 0.02], [0.021, 0.045], [0.012, 0.055], [0.001, 0.056]].map(([x, y]) => new THREE.Vector2(x * r / 0.022, y * r / 0.022)), 8); g.rotateZ(Math.PI / 2); return g; },
    map: () => tex('pepper', 16, 16, (x, w, h) => { x.fillStyle = '#c0301e'; x.fillRect(0, 0, w, h); x.fillStyle = '#e04a30'; x.fillRect(0, 4, w, 3); x.fillStyle = '#4a7a28'; x.fillRect(0, h - 4, w, 4); }) },
  plantain: { r: 0.028, rough: 0.6, sx: 1, geo: (r) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3((t - 0.5) * 0.2, 0.025 * Math.sin(t * Math.PI), 0)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 5, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.abs(p.getX(i) / 0.1); if (k > 0.75) { const f = 1 - (k - 0.75) * 2.2; p.setY(i, p.getY(i) * f + 0.0 * (1 - f)); p.setZ(i, p.getZ(i) * f); } } g.computeVertexNormals(); g.computeBoundingSphere(); return g; },
    map: () => tex('plantain', 32, 16, (x, w, h) => { x.fillStyle = '#86a43c'; x.fillRect(0, 0, w, h); x.fillStyle = '#6c8a2c'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 1, h); dots(x, w, h, 40, ['#4a3a1a', '#b0b050']); }) },
};
let weaveTex = null;
export function weaveTexture() { return weave(); }
function weave() {
  if (weaveTex) return weaveTex;
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#a8844c'; x.fillRect(0, 0, 64, 32);
  for (let y = 0; y < 32; y += 4) for (let i = 0; i < 64; i += 8) { x.fillStyle = ((i + y) / 4) % 2 ? '#8a6a38' : '#c09a5a'; x.fillRect(i + ((y / 4) % 2) * 4, y, 7, 3); }
  weaveTex = new THREE.CanvasTexture(c); weaveTex.wrapS = weaveTex.wrapT = THREE.RepeatWrapping; weaveTex.repeat.set(4, 1); weaveTex.colorSpace = THREE.SRGBColorSpace;
  return weaveTex;
}
export function produceBasket({ fill = ['orange'], r = 0.3, h = 0.15, seed = 1, tint = 0xffffff, piece = null, count = 0 } = {}) {
  let s0 = seed * 9301 + 49297; const rnd = (a) => ((s0 = (s0 * 9301 + 49297) % 233280) / 233280 - 0.5) * a;
  const g = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ map: weave(), color: tint, roughness: 0.95, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 18, 1, true), wm); wall.position.y = h / 2; g.add(wall);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 18), wm); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.012; g.add(floor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 5, 22), new THREE.MeshStandardMaterial({ color: 0x7a5a30, roughness: 0.9 })); rim.rotation.x = Math.PI / 2; rim.position.y = h; g.add(rim);
  if (piece && !piece.geo.boundingSphere) piece.geo.computeBoundingSphere();
  const kinds = piece ? [{}] : (Array.isArray(fill) ? fill : [fill]).map((k) => KINDS[k] || KINDS.orange);
  if (!piece && !kinds.length) return g;   /* fill: [] is an empty basket (Port Royal's pineapples stand in one) */
  const geos = piece ? [piece.geo] : kinds.map((k, i) => k.geo(k.r, seed + i)), mats = piece ? [piece.mat] : kinds.map((k) => new THREE.MeshStandardMaterial({ map: k.map(), roughness: k.rough }));
  const sz = piece ? Math.min(0.06, piece.geo.boundingSphere.radius * 0.85) : Math.max(...kinds.map((k) => k.r)); let n = 0;
  const most = count ? Math.max(count, 6) * 2.4 : Infinity;
  for (let L = 0; L < 3 && n < most; L++) {   /* a layer lies in the hollow of the one below, a little narrower each time, so the heap is domed */
    const R = r * 0.8 - sz * 0.9 - L * sz * 1.5, y = 0.012 + sz * 0.95 + L * sz * 1.45;
    if (R < 0) { if (L) { const k = n++ % kinds.length, m = new THREE.Mesh(geos[k], mats[k]); m.position.set(0, y - sz * 0.3, 0); g.add(m); } break; }
    for (let d = L % 2 ? sz : 0; d <= R + 1e-6 && n < most; d += sz * 1.9) {
      const cnt = d < 1e-6 ? 1 : Math.max(3, Math.floor((2 * Math.PI * d) / (sz * 1.95))), a0 = rnd(6);
      for (let q = 0; q < cnt && n < most; q++) {
        const k = n++ % kinds.length, K = kinds[k], a = a0 + (q / cnt) * Math.PI * 2, m = new THREE.Mesh(geos[k], mats[k]);
        m.position.set(Math.cos(a) * d + rnd(sz * 0.2), y + rnd(sz * 0.15), Math.sin(a) * d + rnd(sz * 0.2));
        m.rotation.set(rnd(1), rnd(6), rnd(1)); g.add(m);
      }
    }
  }
  return g;
}
