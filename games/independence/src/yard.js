/* games/independence/src/yard.js: a tenement yard in West Kingston, July 1962: the lower-class view (owner, 8 December 2026: "i want the energy from the
   lower and middle class.. if we could see both perspectives in the chapters"). Two small board houses under zinc, a zinc-sheet fence of mixed panels (no two alike),
   a standpipe, a washing line, an outdoor kitchen with a coal stove, a mango tree and a radio on a shelf by the door. Built from the same pieces as Mr Brown's lane
   (a CC BY bicycle and radio model are not needed here): the board houses and mixed zinc follow the photographs listed in docs/games/independence.md ("Looking at
   real photographs"): National Library of Jamaica item 5396 (a Kingston tenement yard) and the University of Central Florida Bryant Slides lane (tall zinc fences of
   mixed sheet). A general yard, NOT a real one (rule 3). x east, z south, y up. The yard is a closed compound 18 m wide; people walk x -8.2..8.2, z -2.8..6.6. */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { weatherZinc, paintedBoards } from '../../../engine/house-detail.js';
import { groundTex } from '../../../engine/ground.js';
import { mangoTree, bush } from '../../../engine/flora.js';
import { clothesLine } from '../../../engine/laundry.js';
import { batchStill } from '../../../engine/batch.js';
import { radioHolder } from './props.js';
import { louvreWindow, panelDoor, gutter, waterDrum, solid } from './details.js';
const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });

export function buildYard(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [80, 60], [190, 166, 124]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const yardFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [4, 2.4], [178, 154, 112], { ruts: false }), roughness: 1 })); yardFloor.rotation.x = -Math.PI / 2; yardFloor.position.set(0, 0.01, 2); g.add(yardFloor);   /* the swept, trodden middle of the yard */
  const zinc = weatherZinc({ tint: [156, 160, 156], rust: 0.65, seed: 5 });
  const PAINTS = [[214, 120, 98], [150, 206, 196], [244, 214, 120], [170, 196, 234]];
  const doors = [];
  /* two board houses on the north side, faces toward the yard (+z), gable roofs with the ridge along x */
  const house = (x, w, i) => {
    const z = -6.0, h = 2.9, D = 5.2, c = paintedBoards({ paint: PAINTS[(i * 2 + 1) % PAINTS.length], boards: 7, wear: 0.65, seed: i + 4 });
    const bd = box(w, h, D, x, h / 2, z, c); bd.geometry = worldUV(bd.geometry, 7 * 0.15); wall(x - w / 2, z - D / 2, x + w / 2, z + D / 2);
    const pitch = 0.34, run = 3.3, rise = Math.tan(pitch) * 3.0;
    for (const s2 of [-1, 1]) { const r = box(w + 0.6, 0.06, run, x, h + rise / 2 + 0.03, z + s2 * 1.5, zinc); r.rotation.x = s2 * pitch; r.geometry = roofUV(r.geometry, 0.8, 1.2); }
    const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, rise); tri.closePath();
    for (const e of [-1, 1]) { const gb = new THREE.Mesh(new THREE.ShapeGeometry(tri), c); gb.position.set(x + e * w / 2, h, z); gb.rotation.y = e * Math.PI / 2; g.add(gb); }
    box(w + 0.65, 0.08, 0.22, x, h + rise + 0.05, z, mat(0x8a8e8c, 0.6, { metalness: 0.4 }));
    const fz = z + D / 2, dcol = [0x3f6b4a, 0x7a3a2f][i % 2];
    const dr = panelDoor(0.95, 2.1, dcol); dr.position.set(x - w * 0.22, 1.05, fz + 0.06); g.add(dr);
    const wn = louvreWindow(1.0, 0.9, { frame: dcol }); wn.position.set(x + w * 0.2, 1.7, fz + 0.05); g.add(wn);
    box(1.3, 0.16, 0.5, x - w * 0.22, 0.08, fz + 0.3, mat(0xb9b2a0, 0.95));   /* a concrete step at the door */
    g.add(Object.assign(gutter(w + 0.6, 0.01, { x, y: h - 0.02, z: fz + 0.35 }), {}));
    if (i === 1) { const wd = waterDrum(0x2f5f86); wd.position.set(x + w * 0.4, 0, fz + 0.45); g.add(wd); }
    doors.push({ x: x - w * 0.22, z: fz });
  };
  house(-4.6, 6.4, 0); house(4.8, 6.4, 1);
  /* the zinc fence round the other three sides: mixed panels, each its own height and lean (the Bryant slides' lane fences), with a gate gap on the south side */
  const mats = [weatherZinc({ tint: [150, 154, 150], rust: 0.7, seed: 21 }), weatherZinc({ tint: [176, 178, 172], rust: 0.25, seed: 22 }), mat(0x2f2822), paintedBoards({ paint: [120, 104, 86], boards: 4, wear: 0.85, seed: 23 })];
  let q = 11; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const fenceRun = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.1)), ang = Math.atan2(x1 - x0, z1 - z0);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, hh = 1.8 + rnd() * 0.6, pn = box(0.05, hh, L / n - 0.02, 0, hh / 2, 0, mats[Math.floor(rnd() * mats.length)]);
      pn.position.x = x0 + (x1 - x0) * t; pn.position.z = z0 + (z1 - z0) * t; pn.rotation.y = ang - Math.PI / 2 + Math.PI; pn.rotation.y = (Math.abs(x1 - x0) > Math.abs(z1 - z0)) ? Math.PI / 2 : 0; pn.rotation.z = (rnd() - 0.5) * 0.04; if (pn.material.map) pn.geometry = worldUV(pn.geometry, 0.8); }
    wall(Math.min(x0, x1) - 0.1, Math.min(z0, z1) - 0.1, Math.max(x0, x1) + 0.1, Math.max(z0, z1) + 0.1);
    for (let k = 0; k <= Math.ceil(L / 2.5); k++) { const t = k / Math.ceil(L / 2.5); box(0.12, 2.1, 0.12, x0 + (x1 - x0) * t, 1.05, z0 + (z1 - z0) * t, mat(0x4a3a2a)); }
  };
  fenceRun(-9, -3.4, -9, 7.2); fenceRun(9, -3.4, 9, 7.2); fenceRun(-9, 7.2, -1.2, 7.2); fenceRun(1.2, 7.2, 9, 7.2);
  fenceRun(-9, -3.4, -7.8, -3.4); fenceRun(7.8, -3.4, 9, -3.4);
  box(0.12, 2.3, 0.12, -1.2, 1.15, 7.2, mat(0x4a3a2a)); box(0.12, 2.3, 0.12, 1.2, 1.15, 7.2, mat(0x4a3a2a));   /* the gate posts: the gate stands open */
  /* the standpipe in the yard (a shared tap for the houses, as in the tenement yards) with a concrete apron and a bucket */
  box(0.18, 1.1, 0.18, 6.9, 0.55, 0.6, mat(0x5b5b5e)); box(0.3, 0.1, 0.1, 6.9, 1.1, 0.7, mat(0x5b5b5e)); box(1.0, 0.04, 1.0, 6.9, 0.02, 0.9, mat(0xb9b2a0, 0.95)); wall(6.75, 0.45, 7.05, 0.75);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.28, 12), mat(0x7a7e82, 0.5, { metalness: 0.5 })); bucket.position.set(6.6, 0.18, 1.2); g.add(bucket);
  /* the outdoor kitchen: a zinc lean-to on posts with a coal stove (a clay coal-pot on three stones) and a pot, at the east fence */
  { const kx = 7.2, kz = 4.6; for (const [dx, dz] of [[-1.0, -0.9], [1.0, -0.9], [-1.0, 0.9], [1.0, 0.9]]) box(0.1, 2.1, 0.1, kx + dx, 1.05, kz + dz, mat(0x5b4a38));
    const r = box(2.4, 0.06, 2.2, kx, 2.2, kz, zinc); r.rotation.x = 0.1; r.geometry = roofUV(r.geometry, 0.8, 1.2);
    const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 14), mat(0x9a5a3a, 0.9)); stove.position.set(kx, 0.2, kz); g.add(stove);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.28, 14), mat(0x2a2a2a, 0.5, { metalness: 0.5 })); pot.position.set(kx, 0.54, kz); pot.userData.rests = true; g.add(pot);
    box(1.6, 0.06, 0.5, kx, 0.78, kz - 0.8, mat(0x7a5c3a)); box(1.6, 0.7, 0.04, kx, 0.4, kz - 0.8, mat(0x5b4a38)); wall(kx - 1.1, kz - 1.1, kx + 1.1, kz + 1.0); }
  /* the washing line across the middle of the yard, with ironing laid out under it later in the story */
  const CL = clothesLine(g, { x: -4.5, z: 2.9, length: 5.4, along: 'x', height: 2.3, sag: 0.13, wires: 3, bar: 0.8, seed: 5, hang: [2, 1] });
  for (const [px, pz] of CL.posts) wall(px - 0.12, pz - 0.12, px + 0.12, pz + 0.12);
  /* a wooden bench and a laundry tub by the west house, and the radio on a shelf by its door: the yard's one radio, which the neighbours gather round */
  box(1.6, 0.06, 0.4, -7.4, 0.46, -2.6, mat(0x7a5c3a)); for (const dx of [-0.65, 0.65]) box(0.07, 0.44, 0.34, -7.4 + dx, 0.22, -2.6, mat(0x5b4a38)); wall(-8.3, -2.85, -6.5, -2.35);
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.34, 16), mat(0x8e9498, 0.45, { metalness: 0.55 })); tub.position.set(-2.4, 0.2, 0.9); g.add(tub); wall(-2.85, 0.45, -1.95, 1.35);
  box(0.9, 0.9, 0.5, -1.2, 0.45, -3.15, mat(0x6a4a2a, 0.85)); wall(-1.7, -3.45, -0.7, -2.85);
  const radio = new THREE.Group(); radio.position.set(-1.2, 0.93, -3.15); g.add(radio);
  const glow = []; const light = new THREE.PointLight(0xffc060, 0, 1.6); light.position.set(0.1, 0.2, 0.3); radio.add(light);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.2), mat(0x6a4a2a, 0.7)); stand.position.y = 0.11; radio.add(stand);
  radioHolder(radio, (o) => { stand.visible = false; o.traverse((m) => { if (m.isMesh && m.material && m.material.map) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0xffd890); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; glow.push(m.material); } }); });
  /* trees: a big mango behind the houses that shades the yard, a bush at each corner */
  const trees = []; for (const [x, z, h, seed] of [[0.4, -10.5, 8.5, 5], [-12, 2, 7, 3], [13, 5, 7.5, 8]]) { const t = mangoTree(h, seed); t.position.set(x, 0, z); g.add(t); trees.push(t); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  for (const [x, z, i] of [[-8.3, 6.5, 3], [8.3, -2.6, 4], [3.2, -2.9, 5]]) { const bh = bush(i, 1.0); bh.position.set(x, 0, z); g.add(bh); }
  const reveal = { bunting: () => {}, flag: () => {}, radio: (k) => { const u = Math.min(1, k * 3); for (const m of glow) m.emissiveIntensity = 0.55 * u; light.intensity = 1.4 * u; }, paper: () => {} };
  reveal.radio(0);
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [radio, ...CL.cloths], { lines: true }); }
  return { group: g, wires: [], trees, ground, WALLS, spots: { start: [0, 5.6] }, reveal, dog: { userData: {} }, flagWave: () => {}, ROAD: 99, WALL_Z: 99, yards: [] };
}
