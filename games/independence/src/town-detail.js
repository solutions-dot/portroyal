/* games/independence/src/town-detail.js: the small things that make the downtown street look lived in (owner, 8 December 2026: "those buildings and
   environments need more details"). Paving slabs with joints, stains and cracks for the pavements; for each shop a downpipe, window sills, a rooftop
   water tank, vent pipes, goods and a potted plant at the door; kerb drains, manholes, a zebra crossing, a pillar box, a bin, street lamps; two end
   buildings that close the street (a bank with a clock tower, and a church front) and palms and trees behind the roofs. Everything is general
   (rule 3: the street is not a real street); no brand or business name is shown. */
import * as THREE from 'three';
import { buildingMat, worldUV } from '../../../engine/building-tex.js';
import { palm, mangoTree, poinciana, bush } from '../../../engine/flora.js';
import { solid, waterDrum } from './details.js';

const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const cyl = (rt, rb, h, m, x, y, z, p, seg = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };

/* what one shop gets besides its front: h is the shop's group (the wall at z 0, the road side +z), W its width, i its number */
export function shopDetail(h, W, i, H1, H2, wall, side, x) {
  const grey = solid(0x8a8f92, 0.5, { metalness: 0.4 }), ROOF = H1 + H2;
  /* a downpipe from the roof edge to the pavement, on alternate shops, in front of the pilaster */
  if (i % 2 === 0) { const px = (i % 4 === 0 ? 1 : -1) * (W / 2 - 0.05); cyl(0.035, 0.035, ROOF - 0.2, grey, px, (ROOF - 0.2) / 2 + 0.1, 0.2, h, 8); bx(0.12, 0.12, 0.1, grey, px, ROOF - 0.16, 0.2, h); bx(0.1, 0.06, 0.14, grey, px, 0.1, 0.2, h); }
  /* a sill under each upper window and a small hood over it */
  for (const wx of [-W / 4, W / 4]) { bx(1.3, 0.07, 0.17, solid(0xf2ecd8, 0.85), wx, H1 + 0.64, 0.12, h); bx(0.07, 0.2, 0.1, solid(0xd9d2bc, 0.9), wx - 0.5, H1 + 0.55, 0.09, h); bx(0.07, 0.2, 0.1, solid(0xd9d2bc, 0.9), wx + 0.5, H1 + 0.55, 0.09, h); }
  /* on the roof: a water tank on a timber stand (every other shop), and a vent pipe */
  if (i % 2 === 1) { const st = solid(0x5b4a38, 0.9); for (const [dx, dz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) bx(0.08, 0.9, 0.08, st, W * 0.15 + dx, ROOF + 0.45, -2.6 + dz, h); bx(1.2, 0.08, 0.9, st, W * 0.15, ROOF + 0.92, -2.6, h); const tk = waterDrum(0x6a7a82); tk.scale.set(1.5, 1.2, 1.5); tk.position.set(W * 0.15, ROOF + 0.96, -2.6); h.add(tk); }
  cyl(0.07, 0.07, 0.9, grey, -W * 0.3, ROOF + 0.45, -3.4, h, 8); cyl(0.11, 0.07, 0.12, grey, -W * 0.3, ROOF + 0.94, -3.4, h, 8);
  /* goods at the door, on the wall side of the pavement where nobody walks: crates, sacks, a pot with a plant, a bench */
  const gz = 0.5, gx = (i % 2 ? 1 : -1) * (W / 2 - 1.1);   /* away from the door (the door is at (i%2? -1:1)*(W/2-1.1)) */
  const kind = i % 4;
  if (side > 0 && Math.abs(x + 6.4) < 0.1) return;   /* the pavement here is the market woman's (her baskets and stool, town.js) */
  if (kind === 0) { for (let k = 0; k < 3; k++) bx(0.5, 0.3, 0.36, solid(0x9a7a4a, 0.9), gx - 0.3 + (k % 2) * 0.55, 0.17 + (k > 1 ? 0.3 : 0), gz + (k > 1 ? 0 : 0.0), h); }
  else if (kind === 1) { for (let k = 0; k < 3; k++) { const sk = cyl(0.2, 0.26, 0.55, solid([0xc9b88a, 0xb7a276, 0xd1c39a][k], 0.95), gx - 0.35 + k * 0.4, 0.28, gz + (k % 2) * 0.12, h, 10); sk.scale.z = 0.7; sk.rotation.z = (k - 1) * 0.08; } }
  else if (kind === 2) { const pot = cyl(0.26, 0.2, 0.36, solid(0x9a4a2a, 0.9), gx, 0.2, gz, h, 12); const b = bush(i * 5 + 1, 0.9); b.position.set(gx, 0.37, gz); b.userData.rests = true; h.add(b); bx(1.1, 0.07, 0.36, solid(0x7a5c3a, 0.9), gx + 0.9, 0.42, gz, h); for (const dx of [0.5, 1.3]) bx(0.07, 0.4, 0.3, solid(0x5b4a38, 0.9), gx + dx, 0.2, gz, h); }
  else { cyl(0.3, 0.3, 0.88, solid(0x6a6e72, 0.6, { metalness: 0.3 }), gx, 0.45, gz, h, 14); bx(0.42, 0.42, 0.42, solid(0x9a7a4a, 0.9), gx + 0.6, 0.22, gz, h); }
}

/* the street itself: slabs for the pavements are made in town.js with pavementTex(); this adds what stands in and beside the road */
export function streetDetail(g, wall, TOWN_ROAD, FACE) {
  const dark = mat(0x2a2a28, 0.9), grey = solid(0x8a8f92, 0.5, { metalness: 0.4 });
  /* the worn gutter along each kerb, kerb drain grates, manholes */
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.5), mat(0x1c1c1a, 1, { transparent: true, opacity: 0.35 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.013, s * (TOWN_ROAD - 0.28)); g.add(st); }
  for (const [x, s] of [[-17, 1], [-7.5, -1], [3.5, 1], [11, -1], [19.5, 1], [-21, -1]]) { const gr = bx(0.7, 0.025, 0.3, dark, x, 0.026, s * (TOWN_ROAD - 0.17), g); for (let k = -2; k <= 2; k++) bx(0.03, 0.03, 0.26, grey, x + k * 0.12, 0.034, s * (TOWN_ROAD - 0.17), g); }
  for (const [x, z] of [[-9, 0.6], [6.5, -0.7], [17, 0.4]]) { const m = cyl(0.36, 0.36, 0.02, mat(0x3b3a37, 0.6, { metalness: 0.4 }), x, 0.02, z, g, 20); for (let k = 0; k < 3; k++) bx(0.6, 0.012, 0.02, dark, x, 0.032, z + (k - 1) * 0.12, g); }
  /* a zebra crossing */
  for (let k = -5; k <= 5; k++) bx(2.4, 0.004, 0.26, mat(0xe6e0c8, 0.9), 13.2, 0.017, k * 0.46, g);
  /* a red pillar box and a bin on the south pavement, a lamp post on each side */
  const box = new THREE.Group(); cyl(0.26, 0.28, 1.15, mat(0xa81c1c, 0.5), 0, 0.58, 0, box, 16); cyl(0.0, 0.27, 0.16, mat(0xa81c1c, 0.5), 0, 1.23, 0, box, 16); bx(0.2, 0.05, 0.02, dark, 0, 0.9, 0.27, box); box.position.set(-15.8, 0.02, 4.0); g.add(box); wall(-16.1, 3.7, -15.5, 4.3);
  const bin = cyl(0.22, 0.2, 0.62, mat(0x35503a, 0.7), 3.2, 0.33, 4.15, g, 12); wall(2.95, 3.9, 3.45, 4.4);
  for (const [x, z, ry] of [[-10, -(TOWN_ROAD + 0.25), 0], [10, -(TOWN_ROAD + 0.25), 0], [-20, TOWN_ROAD + 0.25, Math.PI]]) {
    const lp = new THREE.Group(), iron = mat(0x2c3030, 0.6, { metalness: 0.5 });
    cyl(0.07, 0.1, 5.2, iron, 0, 2.6, 0, lp, 10); bx(0.12, 0.12, 0.12, iron, 0, 5.25, 0, lp); const arm = bx(1.0, 0.07, 0.07, iron, 0.5, 5.3, 0, lp);
    const head = cyl(0.26, 0.12, 0.2, mat(0x2c3030, 0.6), 1.0, 5.2, 0, lp, 12); const glass = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), mat(0xf6ecc0, 0.4, { emissive: 0x5a4a20, emissiveIntensity: 0.4 })); glass.position.set(1.0, 5.0, 0); glass.userData.noBatch = true; lp.add(glass);
    lp.position.set(x, 0, z); lp.rotation.y = ry; g.add(lp); wall(x - 0.18, z - 0.18, x + 0.18, z + 0.18);
  }
}

/* the two buildings that close the street, and the trees behind the roofs */
export function townEnds(g, wall, TOWN_ROAD, FACE, trees) {
  const wallM = (tint) => buildingMat('render', { tint }), trim = solid(0xf2ecd8, 0.85);
  /* west end: a bank, three storeys, a clock tower at the corner, set across the road end */
  const bank = new THREE.Group(), BW = 17, BH = 8.6, BD = 8;
  const bb = bx(BW, BH, BD, wallM(0xe6dcc6), 0, BH / 2, 0, bank); bb.geometry = worldUV(bb.geometry, 2);
  bx(BW + 0.4, 0.3, BD + 0.4, trim, 0, BH + 0.15, 0, bank); bx(BW - 0.2, 0.2, 0.3, trim, 0, 3.5, BD / 2 + 0.05, bank); bx(BW - 0.2, 0.2, 0.3, trim, 0, 6.2, BD / 2 + 0.05, bank);
  for (let k = -3; k <= 3; k++) for (const [y, hh] of [[1.9, 1.7], [4.7, 1.6], [7.3, 1.2]]) { if (y === 1.9 && Math.abs(k) < 1) continue; bx(0.95, hh, 0.1, mat(0x5a5f66, 0.8), k * 2.3, y, BD / 2 + 0.04, bank); bx(1.15, 0.12, 0.2, trim, k * 2.3, y - hh / 2 - 0.05, BD / 2 + 0.1, bank); }
  bx(2.4, 2.8, 0.2, mat(0x3a2a1e, 0.8), 0, 1.4, BD / 2 + 0.06, bank); for (let k = -1; k <= 1; k += 2) cyl(0.2, 0.2, 3.6, trim, k * 1.7, 1.8, BD / 2 + 0.3, bank, 14);   /* a pair of columns by the door */
  bx(3.0, 0.3, 0.7, trim, 0, 3.55, BD / 2 + 0.3, bank);
  const tower = new THREE.Group(); bx(2.6, 6, 2.6, wallM(0xe6dcc6), 0, 3, 0, tower); bx(2.9, 0.25, 2.9, trim, 0, 6.1, 0, tower);
  const cl = document.createElement('canvas'); cl.width = cl.height = 256; const cc = cl.getContext('2d'); cc.fillStyle = '#f4efe0'; cc.beginPath(); cc.arc(128, 128, 120, 0, 7); cc.fill(); cc.strokeStyle = '#2a2018'; cc.lineWidth = 8; cc.stroke();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; cc.lineWidth = k % 3 ? 3 : 7; cc.beginPath(); cc.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); cc.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); cc.stroke(); }
  cc.lineWidth = 8; cc.beginPath(); cc.moveTo(128, 128); cc.lineTo(128, 56); cc.stroke(); cc.lineWidth = 6; cc.beginPath(); cc.moveTo(128, 128); cc.lineTo(176, 150); cc.stroke();
  const ct = new THREE.CanvasTexture(cl); ct.colorSpace = THREE.SRGBColorSpace; for (const [rz, px, pz] of [[0, 0, 1.31], [Math.PI, 0, -1.31]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.6 })); f.position.set(px, 4.6, pz); f.rotation.y = rz; tower.add(f); }
  for (const [rt, px, pz] of [[Math.PI / 2, 1.31, 0], [-Math.PI / 2, -1.31, 0]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.6 })); f.position.set(px, 4.6, pz); f.rotation.y = rt; tower.add(f); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.8, 4), mat(0x6a7a82, 0.5, { metalness: 0.4 })); roof.rotation.y = Math.PI / 4; roof.position.y = 7.1; tower.add(roof);
  tower.position.set(BW / 2 - 2.2, BH, 0); bank.add(tower);
  bank.position.set(-31, 0, 0); bank.rotation.y = Math.PI / 2; g.add(bank); wall(-31 - BD / 2, -BW / 2, -31 + BD / 2, BW / 2);
  /* east end: a church front with a pediment, a round window and steps, closing the street */
  const ch = new THREE.Group(), CW = 14, CH = 7, CD = 12;
  const cb = bx(CW, CH, CD, wallM(0xf0ead6), 0, CH / 2, 0, ch); cb.geometry = worldUV(cb.geometry, 2);
  bx(CW + 0.3, 0.35, CD + 0.3, trim, 0, CH + 0.18, 0, ch);
  for (const k of [-1, 0, 1]) { if (k === 0) { bx(2.0, 3.0, 0.12, mat(0x4a3a2a, 0.8), 0, 1.5, CD / 2 + 0.05, ch); bx(2.4, 0.3, 0.22, trim, 0, 3.15, CD / 2 + 0.08, ch); } else { const w2 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.6), mat(0x4a6b82, 0.5, { emissive: 0x15222c, emissiveIntensity: 0.3 })); w2.position.set(k * 4.4, 3.6, CD / 2 + 0.03); ch.add(w2); bx(1.3, 0.12, 0.2, trim, k * 4.4, 2.2, CD / 2 + 0.1, ch); } }
  const rw = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), mat(0x4a6b82, 0.5, { emissive: 0x15222c, emissiveIntensity: 0.3 })); rw.position.set(0, 5.4, CD / 2 + 0.03); ch.add(rw);
  for (let st = 0; st < 3; st++) bx(5 - st * 0.4, 0.17, 0.5, trim, 0, 0.085 + st * 0.17, CD / 2 + 0.3 + (2 - st) * 0.5, ch);
  bx(1.4, 5.5, 1.4, wallM(0xf0ead6), CW / 2 - 1.3, CH + 2.7, -1, ch); const spire = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 4), mat(0x59656b, 0.5, { metalness: 0.4 })); spire.rotation.y = Math.PI / 4; spire.position.set(CW / 2 - 1.3, CH + 7.2, -1); ch.add(spire);
  ch.position.set(31, 0, 0); ch.rotation.y = -Math.PI / 2; g.add(ch); wall(31 - CD / 2, -CW / 2, 31 + CD / 2, CW / 2);
  /* palms and trees behind the roofs, well back from the poles and wires (the wires run along the south kerb, 6 m or more up) */
  const ts = [];
  for (const [x, z, k, seed] of [[-24, -14.5, 'p', 3], [-9, -15.5, 'm', 5], [6, -14.5, 'p', 7], [21, -16, 'm', 2], [-20, 14.5, 'm', 9], [-4, 15.5, 'p', 4], [11, 14.5, 'p', 6], [24, 15.5, 'm', 8], [-27, 9, 'p', 11], [27, -9, 'p', 12]]) {
    const t = k === 'p' ? palm(9 + (seed % 3), seed) : mangoTree(8.5, seed); t.position.set(x, 0, z); g.add(t); ts.push(t);
  }
  trees.push(...ts);
}
