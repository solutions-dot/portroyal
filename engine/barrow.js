/* engine/barrow.js: a wooden navvy's wheelbarrow of the railway age (1840s to 1900s), built in code for every game (owner, 13 December 2026:
   Kendal's barrow "model is sketchy"). Railway navvies wheeled earth in plank barrows on a single wooden wheel with an iron tyre: a boarded
   tray with sloping sides and a raked front board over the wheel, two long ash shafts that run from the grips to the axle, two legs under the
   tray, and iron straps and bolts holding it together.

     const b = navvyBarrow({ seed })       // a THREE.Group, true size, in the frame engine/pushload.js expects
     pushLoad(body, b)                     // its grips (x -0.70, 0.27 up) land between the palms, its wheel (touching at x 0.63) on the ground

   The frame is the same as engine/propmodels.js 'barrow': long side along +x, the wheel's foot at x 0.63, y 0, the grips at x -0.70, y 0.27,
   standing level on its legs and wheel. b.userData.tray = { x0, x1, y, w } is the inside of the tray, for a load to sit in (Kendal's earth). */
import * as THREE from 'three';

const WOOD = [0x8a6440, 0x7d5a39, 0x93704a, 0x6f5034, 0x86603e];
function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function navvyBarrow({ seed = 7 } = {}) {
  const r = rnd(seed), g = new THREE.Group(); g.name = 'navvyBarrow';
  const mats = WOOD.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 })), wood = () => mats[(r() * mats.length) | 0];
  const iron = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.6, metalness: 0.55 }), dark = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.95 });
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
  const board = (L, H, T, m, x, y, z, rx = 0, ry = 0, rz = 0) => add(new THREE.BoxGeometry(L, H, T), m, x, y, z, rx, ry, rz);

  /* the wheel: hub, eight spokes, a felloe in six pieces and an iron tyre; its foot at x 0.63 */
  const WX = 0.63, WR = 0.2, W = new THREE.Group(); W.position.set(WX, WR, 0); g.add(W);
  const wAdd = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; W.add(o); return o; };
  wAdd(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 12), dark, 0, 0, 0, Math.PI / 2);
  wAdd(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), iron, 0, 0, 0.05, Math.PI / 2); wAdd(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), iron, 0, 0, -0.05, Math.PI / 2);   /* iron bands round the hub */
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; wAdd(new THREE.CylinderGeometry(0.011, 0.014, WR - 0.06, 6), mats[i % mats.length], Math.cos(a) * (WR - 0.03) / 2 + Math.cos(a) * 0.02, Math.sin(a) * (WR - 0.03) / 2 + Math.sin(a) * 0.02, 0, 0, 0, a - Math.PI / 2); }
  const fel = wAdd(new THREE.TorusGeometry(WR - 0.022, 0.022, 6, 30), mats[1], 0, 0, 0); fel.scale.z = 1.35;   /* the wooden rim */
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.2; wAdd(new THREE.BoxGeometry(0.006, 0.05, 0.062), dark, Math.cos(a) * (WR - 0.022), Math.sin(a) * (WR - 0.022), 0, 0, 0, a); }   /* the joints between the felloe pieces */
  const tyre = wAdd(new THREE.TorusGeometry(WR - 0.004, 0.008, 5, 40), iron, 0, 0, 0); tyre.scale.z = 3.6;   /* the iron tyre, flat and wide */
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), iron, WX, WR, 0, Math.PI / 2);   /* the axle pin through both shafts */

  /* two shafts from the grips to the axle, a little apart at the wheel and wide at the grips, with round hand grips */
  const GX = -0.70, GY = 0.27, gz = 0.27, wz = 0.085;
  for (const sd of [-1, 1]) {
    const a = new THREE.Vector3(GX - 0.1, GY + 0.01, sd * gz), b = new THREE.Vector3(WX + 0.04, WR, sd * wz), d = b.clone().sub(a), L = d.length();
    const sh = board(L, 0.05, 0.042, mats[sd < 0 ? 3 : 0], (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); sh.rotation.order = 'YZX'; sh.rotation.y = -Math.atan2(d.z, d.x); sh.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z));
    add(new THREE.CylinderGeometry(0.019, 0.021, 0.17, 10), mats[2], GX - 0.07, GY + 0.008, sd * gz, 0, 0, Math.PI / 2 - 0.05);   /* the hand grip, turned round */
    add(new THREE.SphereGeometry(0.022, 10, 8), mats[2], GX - 0.16, GY + 0.012, sd * gz);
    board(0.07, 0.06, 0.012, iron, WX - 0.02, WR, sd * (wz + 0.026));   /* the iron plate that carries the axle */
    for (const k of [-0.015, 0.015]) add(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 6), iron, WX - 0.02 + k * 2, WR + 0.015, sd * (wz + 0.034), Math.PI / 2);
    /* a leg under the tray, its foot shod with iron, and a stay back to the shaft */
    const lx = -0.36, sy = GY - (GY - WR) * ((lx - GX) / (WX - GX)), lz = sd * (gz - 0.05 - 0.06);
    const leg = board(0.05, sy + 0.02, 0.045, mats[4], lx + 0.02, (sy + 0.02) / 2, lz); leg.rotation.z = -0.12;
    board(0.06, 0.02, 0.05, iron, lx + 0.04, 0.01, lz);
    const st = board(0.22, 0.026, 0.026, dark, lx + 0.11, sy * 0.52, lz); st.rotation.z = 0.62;
  }
  /* cross bars between the shafts, under the tray and before the grips */
  for (const [x, w] of [[-0.52, 0.48], [-0.1, 0.36], [0.28, 0.24]]) board(0.04, 0.035, w, dark, x, GY - (GY - WR) * ((x - GX) / (WX - GX)) + 0.035, 0);

  /* the tray: a floor of boards, sloping side boards, a back board and a raked front board over the wheel, all with iron corner straps */
  const fy = 0.32, x0 = -0.46, x1 = 0.3, fw = 0.42, sideH = 0.24, flare = 0.42, rake = 0.75;
  for (let i = 0; i < 4; i++) board(x1 - x0, 0.022, fw / 4 - 0.006, wood(), (x0 + x1) / 2, fy, -fw / 2 + fw / 8 + (i * fw) / 4);
  for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) {   /* each side in two boards, leaning out */
    const h = sideH / 2, y = fy + 0.01 + h * (j + 0.5), z = sd * (fw / 2 + Math.tan(flare) * h * (j + 0.5));
    const b = board(x1 - x0 + 0.04 + j * 0.06, h - 0.008, 0.02, wood(), (x0 + x1) / 2 + j * 0.02, y, z); b.rotation.x = sd * flare;
  }
  for (let j = 0; j < 2; j++) { const h = sideH / 2, y = fy + 0.01 + h * (j + 0.5), b = board(0.02, h - 0.008, fw + 0.08 + j * 0.1, wood(), x0 - 0.01 - j * 0.03, y, 0); b.rotation.z = 0.22; }   /* the back board, leaning back a little */
  const fL = sideH / Math.cos(rake) * 1.15; for (let j = 0; j < 2; j++) { const b = board(0.02, fL / 2 - 0.008, fw + 0.1 + j * 0.16, wood(), x1 + Math.sin(rake) * fL * (j + 0.5) / 2, fy + 0.01 + Math.cos(rake) * fL * (j + 0.5) / 2, 0); b.rotation.z = -rake; }   /* the front board, raked out over the wheel, so the load tips out */
  for (const sd of [-1, 1]) {   /* iron straps at the four corners and along the top edges, with bolt heads */
    for (const [x, rz] of [[x0 + 0.01, 0.22], [x1 + 0.02, -rake]]) { const s = board(0.016, sideH * 1.05, 0.024, iron, x, fy + sideH / 2, sd * (fw / 2 + 0.06)); s.rotation.z = rz; s.rotation.x = sd * flare; }
    const top = board(x1 - x0 + 0.14, 0.014, 0.026, iron, (x0 + x1) / 2 + 0.03, fy + sideH + 0.006, sd * (fw / 2 + Math.tan(flare) * sideH + 0.004)); top.rotation.x = sd * flare;
    for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.008, 6, 4), iron, x0 + 0.06 + k * 0.2, fy + sideH * 0.25, sd * (fw / 2 + Math.tan(flare) * sideH * 0.25 + 0.012));
  }
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  g.userData.tray = { x0: x0 + 0.03, x1: x1 + 0.08, y: fy + 0.012, w: fw };
  return g;
}
