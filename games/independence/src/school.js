/* games/independence/src/school.js: a Kingston primary school yard (chapters 6 and 8). In 1962 (era 0) it is the school of the Monday, 6 August: a long single-storey board
   building under zinc with a veranda, a bell on a frame, a flagpole, a trestle table for the biscuits and mugs, and a small blue mahoe sapling to plant. In 2027 (era 1) it is the
   same yard: the same building painted and with a covered court beside it, a taller flagpole, and the blue mahoe grown into a great shade tree.
   Sources: Neita, Gleaner, 13 August 2026 (the schoolchildren's gathering on Monday 6 August: flag-raising, the new anthem, tree planting, biscuits, soft drinks, ice and souvenir
   mugs); NLJ, "Jamaica Independence, 1962" (the blue mahoe is the national tree). A general school, NOT a real one (rule 3, docs/games/independence.md, "Stand-ins").
   x east, z south, y up; people walk x -10.4..10.4, z -2.4..6.4. */
import * as THREE from 'three';
import { groundTex } from '../../../engine/ground.js';
import { tree, mangoTree, poinciana, bush } from '../../../engine/flora.js';
import { paintedBoards, weatherZinc } from '../../../engine/house-detail.js';
import { worldUV, roofUV } from '../../../engine/building-tex.js';
import { batchStill } from '../../../engine/batch.js';
import { louvreWindow, panelDoor, jamaicaFlag, solid } from './details.js';

const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });

export function buildSchool(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ map: groundTex('grass', [70, 50], [112, 148, 82]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [5, 2.4], [186, 160, 118], { ruts: false }), roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.01, 2.2); g.add(yard);   /* the swept, trodden yard */
  const zinc = weatherZinc({ tint: [160, 164, 160], rust: 0.45, seed: 31 });
  /* the school building: one long room under a gable roof, a veranda along the front, louvre windows and two doors. Two eras: board in 1962, painted in 2027 (one set of walls, two materials). */
  const W = 22, D = 6.0, H = 3.2, z0 = -6.0, fz = z0 + D / 2;
  const old = paintedBoards({ paint: [226, 214, 176], boards: 18, wear: 0.55, seed: 9 }), neu = paintedBoards({ paint: [236, 226, 150], boards: 18, wear: 0.1, seed: 10 });
  const walls = box(W, H, D, 0, H / 2, z0, old); walls.geometry = worldUV(walls.geometry, 2); wall(-W / 2, z0 - D / 2, W / 2, z0 + D / 2 + 2.0);
  const pitch = 0.3, run = 4.6, rise = Math.tan(pitch) * 3.4;
  for (const s2 of [-1, 1]) { const rf = box(W + 0.8, 0.07, run, 0, H + rise / 2 + 0.04, z0 + s2 * 1.9, zinc); rf.rotation.x = s2 * pitch; rf.geometry = roofUV(rf.geometry, 0.8, 1.2); }
  box(W + 0.9, 0.1, 0.24, 0, H + rise + 0.06, z0, mat(0x8a8e8c, 0.6, { metalness: 0.4 }));
  const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, rise); tri.closePath();
  for (const e of [-1, 1]) { const gb = new THREE.Mesh(new THREE.ShapeGeometry(tri), old); gb.position.set(e * W / 2, H, z0); gb.rotation.y = e * Math.PI / 2; g.add(gb); }
  const vz = fz + 0.0, veranda = box(W + 0.4, 0.07, 2.2, 0, H - 0.05, vz + 1.1, zinc); veranda.rotation.x = 0.12; veranda.geometry = roofUV(veranda.geometry, 0.8, 1.2);   /* the veranda roof over the front */
  box(W, 0.16, 2.0, 0, 0.08, vz + 1.0, mat(0xb9b2a0, 0.95));   /* its concrete floor */
  for (let k = 0; k <= 8; k++) box(0.14, H - 0.2, 0.14, -W / 2 + 0.2 + k * (W - 0.4) / 8, (H - 0.2) / 2 + 0.16, vz + 2.0, solid(0xf2ecd8, 0.85));
  for (const [wx, i] of [[-8.6, 0], [-6.0, 1], [-3.4, 2], [3.4, 3], [6.0, 4], [8.6, 5]]) { const wn = louvreWindow(1.3, 1.1, { frame: 0x3f6b4a }); wn.position.set(wx, 1.9, fz + 0.05); g.add(wn); void i; }
  for (const dx of [-0.9, 10.2]) { const dr = panelDoor(1.0, 2.2, 0x7a3a2f); dr.position.set(dx, 1.26, fz + 0.06); g.add(dr); }
  /* a blackboard on the veranda wall, painted on the boards, and a school bell on a post at the west end */
  box(2.0, 1.1, 0.04, 0.9, 1.6, fz + 0.04, mat(0x1d2a22, 0.9)); box(2.1, 0.07, 0.06, 0.9, 1.1, fz + 0.06, mat(0xd8d2bd, 0.8));
  { const bp = new THREE.Group(); bp.position.set(-10.2, 0, vz + 1.9); g.add(bp); box(0.1, 2.0, 0.1, 0, 1.0, 0, mat(0x5b4a38), bp); box(0.5, 0.08, 0.08, 0.2, 2.0, 0, mat(0x5b4a38), bp);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.24, 14), mat(0xb08a3a, 0.4, { metalness: 0.7 })); bell.position.set(0.35, 1.84, 0); bp.add(bell); wall(-10.4, vz + 1.7, -10.0, vz + 2.1); }
  /* the flagpole in the middle of the yard on a concrete step; it is the flagpole of the flag-raising and of the anthem */
  const FP = new THREE.Group(); FP.position.set(-3.0, 0, 3.2); g.add(FP);
  const fl = jamaicaFlag(7.0, 1.6); FP.add(fl); box(0.9, 0.12, 0.9, 0, 0.06, 0, solid(0xcfc9bb, 0.9), FP); wall(-3.5, 2.7, -2.5, 3.7);
  const flagWave = (t) => { if (fl.visible) fl.userData.flag.userData.wave(t); };
  /* the trestle table for the biscuits, the soft drinks and the souvenir mugs (Neita), with a white cloth: it appears for the Monday only */
  const table = new THREE.Group(); table.position.set(5.5, 0, 4.6); g.add(table);
  box(2.6, 0.06, 0.9, 0, 0.78, 0, mat(0xf4efe0, 0.95), table); for (const sx of [-1.1, 1.1]) for (const sz of [-0.35, 0.35]) box(0.06, 0.78, 0.06, sx, 0.39, sz, mat(0x6a4a2a, 0.85), table);
  for (let k = 0; k < 8; k++) { const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 12), mat([0xd8d2bd, 0x2f6a4a, 0xe6b422][k % 3], 0.5)); mug.position.set(-0.95 + k * 0.27, 0.86, k % 2 ? 0.17 : -0.1); mug.userData.rests = true; table.add(mug); }
  for (let k = 0; k < 3; k++) { const tin = box(0.34, 0.16, 0.26, -0.8 + k * 0.8, 0.89, 0.2, mat([0xc84a3a, 0x3a6aa8, 0xd8a838][k], 0.5), table); tin.userData.rests = true; }
  wall(4.1, 4.1, 6.9, 5.1);
  /* the planting place: a heap of dug earth, a hole, a stake and a watering can; the sapling stands in it. era 0: a small blue mahoe; era 1: the great tree it became. */
  const PX = 6.8, PZ = 1.6, sap = new THREE.Group(); sap.position.set(PX, 0, PZ); g.add(sap);
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 0.16, 16), mat(0x5a4028, 1)); mound.position.set(PX, 0.08, PZ); g.add(mound);
  const sapling = tree(1.15, 7, 0, { plainStem: true, spread: 0.55 });   /* a small blue mahoe a child can carry and plant (it was 1.8 m and as wide, a grown bush in the close look: 12 December 2026) */ sap.add(sapling); const stake = box(0.04, 1.5, 0.04, 0.3, 0.75, 0.1, mat(0xb08a5a), sap);
  const big = tree(8.5, 5, 0.1, { girth: 0.5 }); big.visible = false; sap.add(big);
  const can = new THREE.Group(); can.position.set(PX - 1.0, 0, PZ + 0.5); g.add(can); { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 14), mat(0x6a8a9a, 0.4, { metalness: 0.5 })); body.position.y = 0.13; can.add(body); const sp = box(0.3, 0.03, 0.03, 0.2, 0.28, 0, mat(0x6a8a9a, 0.4, { metalness: 0.5 }), can); sp.rotation.z = 0.5; }
  wall(PX - 0.45, PZ - 0.45, PX + 0.45, PZ + 0.45);
  /* the school's own trees: a mango and a poinciana behind the fence, a bush at each end */
  const trees = []; for (const [x, z, h, kind, seed] of [[-13.5, -2.0, 7.5, 'm', 4], [13.8, 0.4, 7.0, 'p', 6]]) { const t = kind === 'm' ? mangoTree(h, seed) : poinciana(h, seed); t.position.set(x, 0, z); g.add(t); trees.push(t); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  for (const [x, z, i] of [[-11.2, 5.4, 1], [11.2, 5.8, 2], [-6.4, -2.5, 3]]) { const bh = bush(i, 0.9); bh.position.set(x, 0, z); g.add(bh); }
  /* the fence along the road (the south side): chain-link on posts, with the gate open in the middle */
  const wire = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x9a9a98, transparent: true, opacity: 0.35, side: THREE.DoubleSide, roughness: 0.7 }));
  for (const [fx0, fx1] of [[-12, -1.4], [1.4, 12]]) { const L = fx1 - fx0, pn = wire.clone(); pn.scale.set(L, 1.4, 1); pn.position.set((fx0 + fx1) / 2, 0.75, 7.4); g.add(pn); for (let k = 0; k <= Math.round(L / 2.2); k++) box(0.07, 1.5, 0.07, fx0 + k * L / Math.round(L / 2.2), 0.75, 7.4, mat(0x6a6a68, 0.6, { metalness: 0.4 })); wall(fx0, 7.3, fx1, 7.5); }
  /* a covered court of the 2027 school, beside the building (era 1): four posts and a pale blue roof; hidden in 1962 */
  const court = new THREE.Group(); court.visible = false; g.add(court);
  for (const [cx, cz] of [[-8, 5.0], [-3.5, 5.0], [-8, 0.2], [-3.5, 0.2]]) box(0.2, 3.6, 0.2, cx, 1.8, cz, solid(0x9a9ea2, 0.6, { metalness: 0.3 }), court);
  box(5.2, 0.12, 5.2, -5.75, 3.7, 2.6, mat(0x5a8fc4, 0.6), court);
  /* a modern fence and sign boards are left out: the school is "a school yard"; era 1 changes the paint, the pole, the court and the tree */
  const reveal = { bunting: () => {}, flag: (k) => { fl.visible = k > 0.001; fl.userData.flag.position.y = 0.25 + 5.8 * Math.min(1, k); }, radio: () => {}, paper: () => {},
    tree: (k) => { sapling.visible = k > 0.02 && k < 1.5; sapling.scale.setScalar(Math.max(0.01, Math.min(1, k))); stake.visible = sapling.visible; mound.visible = true; },   /* 0 the hole, 1 the sapling just planted */
    era: (e) => { const old2 = e < 0.5; walls.material = old2 ? old : neu; court.visible = !old2; big.visible = !old2; sapling.visible = old2; stake.visible = old2; can.visible = old2; table.visible = old2; mound.visible = old2; plaque.visible = !old2; } };
  /* the plaque at the foot of the great tree (chapter 8's look): "Planted by the children of this school, 6 August 1962". Made up for the game (docs/games/independence/models.md). Only in 2027. */
  const plaque = new THREE.Group(); plaque.position.set(PX, 0, PZ + 0.8); plaque.visible = false; g.add(plaque);
  { const stone = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.34), mat(0x8a8a82, 0.95)); stone.position.y = 0.05; plaque.add(stone);
    const c = document.createElement('canvas'); c.width = 400; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#3a3a34'; x.fillRect(0, 0, 400, 220); x.fillStyle = '#d7c27a'; x.textAlign = 'center'; x.font = 'bold 30px serif';
    ['Planted by the', 'children of this school,', '6 August 1962'].forEach((ln, i) => x.fillText(ln, 200, 70 + i * 48));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.2 })); pl.rotation.x = -0.25; pl.position.set(0, 0.2, 0.0); plaque.add(pl); stone.position.y = 0.05; plaque.rotation.y = 0; }
  reveal.flag(0); reveal.tree(1); reveal.era(0); table.visible = false;
  reveal.table = (k) => { if (!court.visible) table.visible = k > 0.5; };
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [FP, sap, mound, can, court, table, walls, plaque], { lines: true }); }
  return { group: g, wires: [], trees, ground, WALLS, spots: { start: [0, 6.0] }, reveal, dog: { userData: {} }, flagWave, bounds: { x0: -10.4, x1: 10.4, z0: -0.4, z1: 6.6 }, ROAD: 99, WALL_Z: 99, yards: [], sapling: { x: PX, z: PZ } };
}
