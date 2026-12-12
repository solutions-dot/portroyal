/* The town centre (chapters 2 and, later, 7): a downtown Kingston street of 1962, where Uncle Roy's print shop stands on the north side.
   Built from National Library of Jamaica photographs: NLJ 9033 "Harbour Street ca. 1960" (two-storey masonry shops with arched upper windows, plaster pilasters and cornices, sloping corrugated-iron awnings
   over the pavement with painted fascia boards, poles and wires down the street, a bus and saloon cars) and NLJ 222 "Burrows Printery" (the printery, src/shop.js). The shops and their words are general
   trades (no real business names or brands); the street is not a real street (docs/games/independence.md, "Stand-ins"). Faces +z on the south side and -z on the north side, as the street does. */
import * as THREE from 'three';
import { buildingMat, worldUV } from '../../../engine/building-tex.js';
import { groundTex, pavementTex } from '../../../engine/ground.js';
import { car } from '../../../engine/cars.js';
import { batchStill } from '../../../engine/batch.js';
import { louvreWindow, panelDoor, utilityPole, wire, solid, tradeSign, shopWindow, rollShutter, zincAwning } from './details.js';
import { printery, zincTex } from './shop.js';
import { shopDetail, streetDetail, townEnds } from './town-detail.js';

const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export const TOWN_ROAD = 2.8, FACE = 5.0;   /* the roadway is 5.6 m wide; the shop fronts stand at 5.0 m from the middle; the walkable ground is 4.4 m either side */

/* an arched shutter window (the round-headed upper windows of the photograph): a cream frame, closed green or grey shutters */
function archWindow(w, h, shutter) {
  const g = new THREE.Group(), sh = new THREE.Shape(), r = w / 2;
  sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, h - r); sh.absarc(0, h - r, r, 0, Math.PI, false); sh.lineTo(-r, 0);
  const frame = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), mat(0xf2ecd8, 0.8)); frame.scale.set(1.18, 1.1, 1); frame.position.set(0, -0.04, 0.01); g.add(frame);
  const leaf = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), mat(shutter, 0.8)); leaf.position.z = 0.02; g.add(leaf);
  for (let k = 1; k < 7; k++) { const slat = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, 0.025), mat(0x000000, 1, { transparent: true, opacity: 0.25 })); slat.position.set(0, k * h / 8, 0.025); g.add(slat); }   /* louvre slats */
  const mid = new THREE.Mesh(new THREE.PlaneGeometry(0.03, h - r), mat(0x222222, 0.9)); mid.position.set(0, (h - r) / 2, 0.03); g.add(mid);   /* the two shutters meet */
  return g;
}

export function buildTown(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  /* ground: asphalt road, kerbs, and concrete pavements right up to the shop fronts */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [28, 14], [84, 83, 80]), roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const pv = pavementTex(60, FACE - TOWN_ROAD);   /* paving slabs (engine/ground.js) */
  const slab = mat(0xffffff, 0.95, { map: pv });
  for (const s of [-1, 1]) { box(60, 0.02, FACE - TOWN_ROAD, 0, 0.02, s * (TOWN_ROAD + FACE) / 2, slab); box(60, 0.14, 0.14, 0, 0.07, s * TOWN_ROAD, mat(0xcfc9ba, 0.9)); }
  for (let k = -3; k <= 3; k++) box(1.4, 0.004, 0.14, k * 6, 0.016, 0, mat(0xe6e0c8, 0.9));   /* the middle dashes of the road */
  const zinc = new THREE.MeshStandardMaterial({ map: zincTex(), roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide });
  const tints = [[244, 226, 196], [226, 236, 224], [240, 214, 214], [216, 230, 240], [242, 238, 214], [232, 222, 200]];
  const WORDS = ['DRAPERS', 'HARDWARE', 'BAKERY', 'CHEMIST', 'SHOES', 'GROCER', 'TAILOR', 'STATIONERS', 'BARBER', 'JEWELLER'];
  const AWN = [0x2f5f86, 0x7a3a2f, 0x3f6b4a, 0x8a6a2f];

  /* one shop of the row: a two-storey masonry front on the line FACE, a cornice, two arched upper windows, a ground-floor shop under a zinc awning. side -1 north, +1 south. */
  let n = 0;
  function shop(x, side, W, word, i) {
    const h = new THREE.Group(), H1 = 3.2, H2 = 3.0, D = 8, tint = tints[i % tints.length], awn = AWN[i % AWN.length];
    const body = box(W, H1 + H2, D, 0, (H1 + H2) / 2, -D / 2, buildingMat('render', { tint: new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255).getHex() }), h); body.geometry = worldUV(body.geometry, 2);
    box(W - 0.06, 0.22, 0.4, 0, H1 + H2 + 0.11, 0.1, solid(0xe8e2d0, 0.85), h); box(W - 0.06, 0.5, 0.12, 0, H1 + H2 + 0.45, 0.01, mat(tint.length ? 0xe8e2d0 : 0xffffff, 0.9), h);   /* the cornice and parapet */
    box(W - 0.06, 0.12, 0.1, 0, H1, 0.01, solid(0xf2ecd8, 0.8), h);   /* the band between the floors */
    for (const px of [-W / 2 + 0.17, W / 2 - 0.17]) box(0.26, H1 + H2, 0.14, px, (H1 + H2) / 2, 0.06, solid(0xf2ecd8, 0.85), h);   /* the pilasters */
    for (const wx of [-W / 4, W / 4]) { const wn = archWindow(0.95, 1.7, i % 2 ? 0x4a6b52 : 0x5a5f66); wn.position.set(wx, H1 + 0.7, 0.04); h.add(wn); }
    /* the ground floor: a shop window and a door, or a closed roll shutter and a door */
    const open = i % 3 !== 2, dx = (i % 2 ? -1 : 1) * (W / 2 - 1.1);
    const dr = panelDoor(0.95, 2.1, [0x3f6b4a, 0x7a3a2f, 0x2f4f73, 0x8a6a2f][i % 4]); dr.position.set(dx, 1.15, 0.04); h.add(dr);
    if (open) { const sw = shopWindow(Math.min(2.6, W - 3.0), 1.6); sw.position.set(-dx * 0.45, 1.65, 0.06); h.add(sw); } else { const rs = rollShutter(Math.min(2.6, W - 3.0), 2.0, 1); rs.position.set(-dx * 0.45, 1.4, 0.07); h.add(rs); }
    const aw = zincAwning(W - 0.3, 1.6, awn, zinc); aw.position.set(0, 3.0, 0.04); h.add(aw);   /* a sloping corrugated awning over the pavement, with a painted fascia board */
    const sg = tradeSign(Math.min(3.4, W - 1.2), 0.46, [0xd9c27a, 0xe8e2d0, 0xc9d8c0, 0xe6c9a8][i % 4], word); sg.position.set(0, H1 + 0.25, 0.1); h.add(sg);
    shopDetail(h, W, i, H1, H2, wall, side, x);
    h.position.set(x, 0, side * FACE); h.rotation.y = side < 0 ? 0 : Math.PI; g.add(h);
    wall(x - W / 2, Math.min(side * FACE, side * (FACE + D)), x + W / 2, Math.max(side * FACE, side * (FACE + D)));
    n++;
  }
  /* the north side: three shops each side of the print shop at the middle (x = 0, 7.4 wide) */
  [[-6.9, 6.2], [-13.1, 6.2], [-19.3, 6.2], [6.9, 6.2], [13.1, 6.2], [19.3, 6.2]].forEach(([x, W], i) => shop(x, -1, W, WORDS[i], i));
  /* the south side: seven shops across the whole length */
  [-19.2, -12.8, -6.4, 0, 6.4, 12.8, 19.2].forEach((x, i) => shop(x, 1, 6.2, WORDS[(i + 4) % WORDS.length], i + 7));
  const P = printery(g, -FACE, wall);

  /* a 1960s car or two at the kerb (engine/cars.js), parked on the road side and never in the way of the walking ground */
  /* the real car models Mr Brown uses (engine/carmodels.js swaps them in once loaded; the code-made Morris Minor and Austin were stand-ins and are gone, owner, 8 December 2026) */
  for (const [model, x, z, colour, ry] of [['morrisOxford', -12.2, -TOWN_ROAD + 0.95, 0x335e45, 0], ['fordAnglia', 8.6, -TOWN_ROAD + 0.85, 0xc9a227, 0], ['roverP4', -4.6, TOWN_ROAD - 0.95, 0xd9cc9a, Math.PI]]) {
    const hl = model === 'roverP4' ? 2.8 : 2.3;
    const c = car(model, { colour }); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); wall(x - hl, z - 1.0, x + hl, z + 1.0);
  }
  /* utility poles on the kerb, three wires between them */
  const poles = [-15, -5, 5, 15].map((px) => { const pl = utilityPole(8.4); pl.position.set(px, 0, TOWN_ROAD + 0.25); pl.rotation.y = Math.PI / 2; g.add(pl); wall(px - 0.18, TOWN_ROAD + 0.05, px + 0.18, TOWN_ROAD + 0.45); pl.updateMatrixWorld(true); return pl; });
  const wires = []; for (let k = 0; k < poles.length - 1; k++) for (let w = 0; w < 3; w++) wires.push(wire(g, poles[k].localToWorld(poles[k].userData.pts[w].clone()), poles[k + 1].localToWorld(poles[k + 1].userData.pts[w].clone()), 0.4));
  /* a market woman's baskets and an enamel basin on the pavement, and a crate of bottles by the baker's: the higgler and her goods (no stall; she sits on a stool) */
  const basket = (x, z, fruit) => { const b = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.3, 14, 1, true), mat(0xb98f4a, 0.95, { side: THREE.DoubleSide })); cup.position.y = 0.15; b.add(cup);
    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), mat(0x8a6a2f, 1)); floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.02; b.add(floorDisc);
    for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(fruit[k % fruit.length], 0.7)); f.position.set(Math.cos(k * 1.4) * 0.17, 0.27 + (k % 3) * 0.02, Math.sin(k * 1.4) * 0.17); b.add(f); }
    b.position.set(x, 0.02, z); g.add(b); return b; };
  basket(-9.3, 4.15, [0xe8642c, 0xf4c20d]); basket(-8.7, 4.2, [0x3d7a3a, 0xf4c20d]); basket(-8.0, 4.1, [0xd9232d, 0xe8642c]);
  const stool = box(0.36, 0.3, 0.36, -9.7, 0.17, 3.55, mat(0x7a5c3a, 0.9));
  const trees = []; streetDetail(g, wall, TOWN_ROAD, FACE); townEnds(g, wall, TOWN_ROAD, FACE, trees);
  /* Changeover Day, 8 September 1969 (chapter 7): on the printery's sill a five-shilling note of 1961 lies beside a new dollar and a few new coins (plain stand-ins: docs/games/independence.md, "Stand-ins"). Hidden in every other chapter. */
  const money = new THREE.Group(); money.visible = false; money.position.set(0, 0.972, -FACE + 0.2); g.add(money);
  const noteTex = (word, a, b) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 256, 128); x.strokeStyle = b; x.lineWidth = 6; x.strokeRect(8, 8, 240, 112); x.fillStyle = b; x.font = 'bold 40px serif'; x.textAlign = 'center'; x.fillText(word, 128, 76); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const oldNote = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.1), [mat(0xb8a878), mat(0xb8a878), new THREE.MeshStandardMaterial({ map: noteTex('5 SHILLINGS', '#c9b98a', '#5a4a2a'), roughness: 0.9 }), mat(0xb8a878), mat(0xb8a878), mat(0xb8a878)]); oldNote.position.set(1.12, 0.002, 0.0); oldNote.rotation.y = 0.18; money.add(oldNote);
  const newNote = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.1), [mat(0x7a9a7a), mat(0x7a9a7a), new THREE.MeshStandardMaterial({ map: noteTex('ONE DOLLAR', '#a8c79a', '#2a4a2a'), roughness: 0.9 }), mat(0x7a9a7a), mat(0x7a9a7a), mat(0x7a9a7a)]); newNote.position.set(1.36, 0.002, 0.03); newNote.rotation.y = -0.12; money.add(newNote);
  for (const [cx, cz, r] of [[1.52, -0.05, 0.022], [1.56, 0.04, 0.017], [1.48, 0.06, 0.013], [1.6, -0.02, 0.019]]) { const cn = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.004, 16), mat(0xc9ccd0, 0.35, { metalness: 0.8 })); cn.position.set(cx, 0.002, cz); money.add(cn); }
  /* The three things Uncle Roy and Trevor do at the printery hatch (chapters 2 and 3), each on the sill and hidden until its look (rule 13: the thing visibly does something):
     the Gleaner of 20 September 1961 lifts from the sill and stands up; the hand press comes down, the handle is pulled and a sheet of bunting slides out; the flag board is painted stroke by stroke. */
  const sillY = 0.972, sillZ = -FACE + 0.2, ease = (k) => k * k * (3 - 2 * k), clamp01 = (k) => Math.max(0, Math.min(1, k));
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.ctx = x; return t; };
  const gleaner = new THREE.Group(); gleaner.visible = false; gleaner.position.set(1.1, sillY, sillZ - 0.05); gleaner.scale.setScalar(1.35); g.add(gleaner);
  const pageTex = canvasTex(512, 660, (x) => {
    x.fillStyle = '#e7dfc8'; x.fillRect(0, 0, 512, 660); x.fillStyle = '#1d1b16'; x.textAlign = 'center';
    x.font = 'bold 44px Georgia, serif'; x.fillText('THE DAILY GLEANER', 256, 58); x.fillRect(28, 72, 456, 3); x.fillRect(28, 80, 456, 1);
    x.font = '20px Georgia, serif'; x.fillText('Wednesday, 20 September 1961', 256, 108);
    x.font = 'bold 66px Georgia, serif'; x.fillText("IT'S JAMAICA", 256, 200); x.fillText('ALONE', 256, 272);
    x.fillStyle = '#7a7466'; x.fillRect(40, 304, 190, 140); x.fillStyle = '#9a9484'; x.fillRect(48, 312, 174, 124);
    x.fillStyle = '#3a372f'; for (let r = 0; r < 12; r++) x.fillRect(250, 304 + r * 12, r === 11 ? 90 : 222, 5);
    for (let r = 0; r < 14; r++) x.fillRect(40, 468 + r * 13, r === 13 ? 150 : 430, 5);
  });
  const pageGeo = new THREE.PlaneGeometry(0.36, 0.464); pageGeo.translate(0, 0.232, 0);
  const page = new THREE.Mesh(pageGeo, new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.95, side: THREE.DoubleSide })); gleaner.add(page);
  const press = new THREE.Group(); press.visible = false; press.position.set(1.12, sillY, sillZ - 0.02); press.scale.setScalar(1.35); g.add(press);
  { const iron = mat(0x2b2b30, 0.5, { metalness: 0.5 }), steel = mat(0x5a5a62, 0.4, { metalness: 0.6 });
    box(0.46, 0.05, 0.3, 0, 0.025, 0, iron, press); box(0.34, 0.02, 0.22, 0, 0.06, 0, steel, press);
    for (let r = 0; r < 5; r++) box(0.3, 0.004, 0.012, 0, 0.072, -0.08 + r * 0.04, mat(0x15151a, 0.9), press);   /* the type, in rows */
    box(0.05, 0.3, 0.05, -0.2, 0.2, -0.13, iron, press); box(0.05, 0.3, 0.05, 0.2, 0.2, -0.13, iron, press);   /* the frame */
    const platen = new THREE.Group(); platen.position.set(0, 0.34, -0.13); press.add(platen); box(0.36, 0.025, 0.26, 0, 0, 0.13, iron, platen);
    const lever = new THREE.Group(); lever.position.set(0.23, 0.32, -0.13); press.add(lever); box(0.04, 0.04, 0.52, 0, 0, 0.2, mat(0x6a4a2a, 0.8), lever); box(0.06, 0.06, 0.06, 0, 0, 0.47, mat(0x8a6a3a, 0.8), lever);
    const sheetTex = canvasTex(256, 170, (x) => { x.fillStyle = '#ede5cc'; x.fillRect(0, 0, 256, 170); const cols = ['#009b3a', '#fed100', '#111']; for (let i = 0; i < 6; i++) { x.fillStyle = cols[i % 3]; x.beginPath(); x.moveTo(i * 42 + 6, 20); x.lineTo(i * 42 + 48, 20); x.lineTo(i * 42 + 27, 140); x.closePath(); x.fill(); } });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.95, side: THREE.DoubleSide })); sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, 0.075, 0); sheet.visible = false; press.add(sheet);
    press.userData.parts = { platen, lever, sheet }; }
  const board = new THREE.Group(); board.visible = false; board.position.set(1.1, sillY, sillZ - 0.05); board.scale.setScalar(1.35); g.add(board);
  const boardTex = canvasTex(420, 280, () => {});
  const paintBoard = (k) => {   /* k 0 to 1: gold corner to corner, then the black triangles, then the green */
    const x = boardTex.userData.ctx, W = 420, H = 280; x.fillStyle = '#e8e0c8'; x.fillRect(0, 0, W, H);
    const a = clamp01(k / 0.4), b = clamp01((k - 0.4) / 0.3), c2 = clamp01((k - 0.7) / 0.3);
    x.fillStyle = '#009b3a'; if (c2 > 0) { x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W / 2 + (1 - c2) * W / 2, H / 2 * c2); x.lineTo(W / 2 - (1 - c2) * W / 2, H / 2 * c2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, H); x.lineTo(W, H); x.lineTo(W / 2 + (1 - c2) * W / 2, H - H / 2 * c2); x.lineTo(W / 2 - (1 - c2) * W / 2, H - H / 2 * c2); x.closePath(); x.fill(); }
    x.fillStyle = '#000'; if (b > 0) { x.beginPath(); x.moveTo(0, 0); x.lineTo(W / 2 * b, H / 2 * b); x.lineTo(0, H); x.closePath(); x.fill(); x.beginPath(); x.moveTo(W, 0); x.lineTo(W - W / 2 * b, H / 2 * b); x.lineTo(W, H); x.closePath(); x.fill(); }
    x.strokeStyle = '#fed100'; x.lineWidth = 36; x.lineCap = 'butt'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * a, H * a); x.moveTo(W, 0); x.lineTo(W - W * a, H * a); x.moveTo(0, H); x.lineTo(W * a, H - H * a); x.moveTo(W, H); x.lineTo(W - W * a, H - H * a); x.stroke();
    boardTex.needsUpdate = true; };
  { const wood = mat(0x6a4a2a, 0.85); const fb = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9, side: THREE.DoubleSide })); fb.position.set(0, 0.2, 0); fb.rotation.x = -0.3; board.add(fb);
    box(0.46, 0.02, 0.02, 0, 0.055, 0.04, wood, board); for (const sx of [-0.2, 0.2]) box(0.025, 0.3, 0.025, sx, 0.2, -0.05, wood, board).rotation.x = -0.3; paintBoard(0); board.userData.paint = paintBoard; }
  let paintAt = -1;
  const reveal = { bunting: () => {}, flag: () => {}, radio: P.radio, paper: () => {},
    gleaner: (k) => { gleaner.visible = k < 1.5; const e = ease(clamp01(k * 1.4)); page.rotation.x = -0.15; page.scale.y = 0.3 + 0.7 * e; gleaner.position.z = sillZ + 0.02; gleaner.position.y = sillY + 0.002; },
    press: (k) => { press.visible = k < 1.5; const { platen, lever, sheet } = press.userData.parts, down = ease(clamp01(k / 0.35)) * (1 - ease(clamp01((k - 0.55) / 0.2)));
      platen.position.y = 0.34 - 0.255 * down; lever.rotation.x = 0.7 * down; sheet.visible = k > 0.58; sheet.position.z = 0.16 * ease(clamp01((k - 0.7) / 0.3)); sheet.position.y = 0.078 + 0.01 * ease(clamp01((k - 0.7) / 0.3)); },
    flagboard: (k) => { board.visible = k < 1.5; const q = Math.round(k * 40) / 40; if (q !== paintAt) { paintAt = q; paintBoard(q); } },
    money: (k) => { money.visible = k > 0.001; newNote.position.x = 1.36 + 0.5 * (1 - Math.min(1, k * 1.5)) * (k < 1 ? 1 : 0); },
    /* Uncle Roy lays the 1961 note on the sill (the dollar look's second line): k 0 hides it (still in his hand), then it comes down from 12 cm above the
       sill, under his reaching hand, to lie beside the dollar; k 1 (or the look over) leaves it lying there */
    lay: (k) => { oldNote.visible = k > 0.001; oldNote.position.y = 0.002 + 0.12 * (1 - Math.min(1, k)); } };

  /* the still scenery is joined into a few meshes (engine/batch.js); the print shop's radio stays apart. Dev test views leave it alone. */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [...P.keep, money, gleaner, press, board], { lines: true }); }
  return { group: g, wires, trees, ground: floor, WALLS, spots: { start: [-17.5, 0] }, reveal, dog: { userData: {} }, flagWave: () => {}, bounds: { x0: -22, x1: 22, z0: -4.3, z1: 4.3 }, ROAD: TOWN_ROAD, WALL_Z: 4.4, yards: [] };
}
