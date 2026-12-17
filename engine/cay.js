/* engine/cay.js: a low sandy cay in the sea, for any game (owner, 17 December 2026: "The sandy cay doesn't look good"; it had been a flat box
   with three green half balls on it).

   sandCay({ w, d, h, seed, scrub, sand }) returns a group whose origin sits on the water line:
     - an uneven, rounded outline (never an oval or a box), the sand rising in a low dome with a gentle second hump, h metres at its top;
     - the shared sand photograph (engine/ground.js groundTex 'sand'), wet and darker along the water's edge, pale and dry on top;
     - a ring of pale green shallow water round it and a thin line of white surf where the sand meets the sea;
     - a few low shrubs of the shared bush (engine/flora.js) on the high part, `scrub` of them (0 for bare sand), and never a ball or a box.
   Seen from far off, as a cay at a harbour mouth is. Pass w and d (metres across, east and north). */
import * as THREE from 'three';
import { groundTex } from './ground.js';
import { bush } from './flora.js';

const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

export function sandCay({ w = 34, d = 11, h = 1.1, seed = 7, scrub = 3, sand = null } = {}) {
  const g = new THREE.Group(), r = rnd(seed * 7919 + 13);
  /* the outline: a few slow waves round the edge so the shore wanders in and out */
  const waves = [[2, r() * 6.3, 0.1 + r() * 0.06], [3, r() * 6.3, 0.07 + r() * 0.05], [5, r() * 6.3, 0.04], [9, r() * 6.3, 0.02]];
  const edge = (a) => 1 + waves.reduce((s, [n, p, k]) => s + Math.sin(a * n + p) * k, 0);
  const hump = [(r() - 0.5) * 0.5, (r() - 0.5) * 0.4];   /* the second, lower rise, off the middle */
  const RINGS = 14, SEG = 64, pos = [], col = [], uv = [], idx = [];
  const wet = new THREE.Color(0.66, 0.66, 0.66), dry = new THREE.Color(1.12, 1.1, 1.06), mid = new THREE.Color(1, 1, 1), c = new THREE.Color();   /* multipliers on the sand photograph */
  for (let i = 0; i <= RINGS; i++) {
    const k = i / RINGS;   /* 0 at the top, 1 at the water */
    for (let j = 0; j < SEG; j++) {
      const a = (j / SEG) * Math.PI * 2, e = edge(a) * k;
      const x = Math.cos(a) * e * w / 2, z = Math.sin(a) * e * d / 2;
      const u = x / (w / 2), v = z / (d / 2);
      const top = Math.max(0, 1 - Math.pow(k, 1.6)), second = Math.exp(-((u - hump[0]) ** 2 + (v - hump[1]) ** 2) * 6) * 0.35;
      const y = h * (top * 0.85 + second * (1 - k)) - (k > 0.92 ? (k - 0.92) * 6 * 0.25 : 0);   /* the last step dips under the water */
      pos.push(x, y, z); uv.push(x / 6, z / 6);
      const wetK = Math.min(1, Math.max(0, (k - 0.72) / 0.22));
      c.copy(mid).lerp(dry, Math.max(0, 1 - k * 1.4)).lerp(wet, wetK);
      const n = 0.94 + r() * 0.08; col.push(c.r * n, c.g * n, c.b * n);
    }
  }
  pos.push(0, h * (0.85 + Math.exp(-(hump[0] ** 2 + hump[1] ** 2) * 6) * 0.35), 0); uv.push(0, 0); col.push(dry.r, dry.g, dry.b);
  const C = (RINGS + 1) * SEG;
  for (let j = 0; j < SEG; j++) idx.push(C, (j + 1) % SEG, j);
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) {
    const a = i * SEG + j, b = i * SEG + (j + 1) % SEG, a2 = a + SEG, b2 = b + SEG;
    idx.push(a, b, a2, b, b2, a2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const map = groundTex('sand', [1, 1], sand || [222, 208, 172]);
  const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95 }));
  land.name = 'cay-sand'; g.add(land);
  /* the shallows: a pale ring that fades into the sea, and the white surf line just off the sand */
  const ring = (k0, k1, colour, o0, o1, y) => {
    const p = [], cl = [], ix = [];
    for (const [k, o] of [[k0, o0], [k1, o1]]) for (let j = 0; j < SEG; j++) {
      const a = (j / SEG) * Math.PI * 2, e = edge(a) * k;
      p.push(Math.cos(a) * e * w / 2, y, Math.sin(a) * e * d / 2); cl.push(1, 1, 1, o);
    }
    for (let j = 0; j < SEG; j++) { const a = j, b = (j + 1) % SEG; ix.push(a, a + SEG, b, b, a + SEG, b + SEG); }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(cl, 4)); gg.setIndex(ix);
    const m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: colour, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 1; m.userData.noAudit = true; m.userData.plain = 'shallow water and surf round a cay'; return m;
  };
  g.add(ring(1.0, 1.9, 0x8fd6c4, 0.75, 0, 0.03));   /* pale green-blue shallows over sand */
  g.add(ring(0.97, 1.08, 0xffffff, 0.85, 0, 0.05));   /* the surf line */
  /* low shrubs on the high sand, small and dark against it */
  for (let i = 0; i < scrub; i++) {
    const a = r() * Math.PI * 2, k = 0.12 + r() * 0.3, e = edge(a) * k;
    const b = bush(seed * 10 + i, 0.9 + r() * 0.7);
    b.position.set(Math.cos(a) * e * w / 2, h * 0.7, Math.sin(a) * e * d / 2);
    b.rotation.y = r() * 6.3; g.add(b);
  }
  return g;
}
