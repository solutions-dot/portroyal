/* Downtown Kingston, Chapter 3 ("The Chase"): a long road between shop fronts, running east to Parade. Since 3 December 2026 the shop rows and the
   park are modelled on National Library of Jamaica photographs (see the notes below and docs/games/mr-brown.md); the road is not one real street but
   a composite of King Street and Orange Street, and the Ward Theatre and Coke Church round Parade are not built yet. No shop names, no slogans, nothing political. x east, z south, y up.

   buildParade(root) returns { group, WALLS, spots, reveal, coffin, crowdRoot, shoe }:
     reveal.surge(k)  moves the crowd the game has put in `crowdRoot` across the road (k 0 to 1); the game plays their Run clip
     reveal.tale(k)   the coffin of the crowd's telling rolls along the road, its wheels turning, the three crows on it
     reveal.shoe(k)   a shoe left in the road rolls to a stop
   The coffin and the crows are only what the crowd imagines (CLAUDE.md rule 4, Folklore): they are hidden until the tale look plays. */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { weatherZinc, paintedBoards } from '../../../engine/house-detail.js';
import { groundTex } from '../../../engine/ground.js';
import { palm, planeTree } from '../../../engine/flora.js';
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid, tradeSign, zincAwning } from './details.js';
import { car } from '../../../engine/cars.js';
import { makeCrow, makeFlier } from './yard.js';
import { coffinHolder, bikeHolder } from './props.js';
import { buildLandmarks } from './landmarks.js';
import { yardDog } from '../../../engine/dogs.js';
import { batchStill } from '../../../engine/batch.js';

const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildParade(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ROAD_Y = 0.012;   /* the road surface: anything lying on it stands on this, not on 0 (shoes, hats, the barrow and the coffin's wheels were 1.2 cm into the asphalt) */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [32, 18], [201, 179, 137]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(72, 8), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [18, 2], [74, 74, 78]), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(-4, ROAD_Y, 0); g.add(road);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 26), new THREE.MeshStandardMaterial({ map: groundTex('gravel', [6, 7], [211, 194, 155]), roughness: 1 })); sq.rotation.x = -Math.PI / 2; sq.position.set(31, 0.014, 0); g.add(sq);   /* Parade: a wide open square at the east end */
  box(72, 0.18, 0.4, -4, 0.09, -4.2, mat(0xb8b2a4)); box(72, 0.18, 0.4, -4, 0.09, 4.2, mat(0xb8b2a4));   /* kerbs */
  const zinc = weatherZinc({ tint: [158, 162, 158], rust: 0.45, seed: 4 }), cols = [0xf0a9b8, 0x8fd0c4, 0xf3d56e, 0xa9c6ee, 0xf4efe2, 0xd96a52, 0xa6cf8f, 0xe3a566, 0xc9a8e0, 0x7fb5c9], shut = mat(0x3f7a4f), awn = [0xb0362e, 0x46557a, 0xc8a24a, 0x56805a];
  /* the shop rows, modelled on photographs of downtown Kingston (National Library of Jamaica: King Street and Barry Street, item 6973; King Street with
     its arcades, item 1105; King Street looking south about 1965, item 1713; Orange and Charles Streets in 1973, item 5650): two-storey commercial
     blocks whose upper floor runs out over the pavement on a row of square plastered pillars (a covered walk), some with an open balcony and a
     balustrade over the walk, and single-storey shops with a flat concrete canopy and a parapet. Painted trade names on the fascia over the walk,
     canvas awnings on the upper windows, roll shutters below. Only trades are named: no business names are invented and no real brands shown. */
  const FACE = 6.35, COL = 4.65, H1 = 3.4, H2 = 3.0, conc = mat(0xb9b4a8, 0.95), trim = mat(0xf2ece0, 0.85), canvas = [0xe8dcc0, 0xc9b98f, 0xd8cfb2];
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(72, FACE - 4.4), new THREE.MeshStandardMaterial({ map: groundTex('gravel', [24, 1], [176, 170, 158]), roughness: 1 }));
  for (const side of [-1, 1]) { const w2 = walk.clone(); w2.rotation.x = -Math.PI / 2; w2.position.set(-4, 0.013, side * (4.4 + FACE) / 2); g.add(w2); }   /* the concrete pavement under the walk */
  const TRADES = ['DRY GOODS', 'HARDWARE', 'BARBER', 'BAKERY', 'TAILOR', 'SHOE REPAIR', 'GROCERY', 'PHARMACY', 'WATCH REPAIR', 'HABERDASHERY', 'FURNITURE', 'PATTY SHOP', 'RECORDS', 'FISH & MEAT'];
  const sash = (w, h) => { const o = new THREE.Group(); box(w + 0.14, h + 0.14, 0.05, 0, 0, 0, trim, o); box(w, h, 0.03, 0, 0, 0.02, mat(0x2a3036, 0.35, { metalness: 0.2 }), o); box(w, 0.04, 0.05, 0, 0, 0.04, trim, o); box(0.04, h, 0.05, 0, 0, 0.04, trim, o); return o; };
  const canvasAwning = (w, colour) => { const o = new THREE.Group(), a = box(w, 0.03, 0.7, 0, 0, 0.32, mat(colour, 0.9), o); a.rotation.x = 0.55; return o; };   /* a plain canvas blind over an upper window (6973) */
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const x = -36 + i * 9.5, w = 9, z = side * (FACE + 3.25), fz = side * FACE, ry = side > 0 ? Math.PI : 0, k2 = i * 2 + (side > 0 ? 1 : 0);
    const type = (i === 5 && side > 0) || k2 % 5 === 2 ? 'canopy' : k2 % 3 === 1 ? 'balcony' : 'walk';
    const WALLKIND = ['plaster', 'plaster', 'brick', 'plaster', 'stone', 'plaster', 'plaster', 'brick', 'plaster', 'stone'][(k2 * 3) % 10];   /* painted plaster, bare old brick and stone, so the walls are not one texture */
    const tint = WALLKIND === 'brick' ? [0xe7cdbd, 0xd9b8a4][k2 % 2] : WALLKIND === 'stone' ? 0xdad6c8 : cols[(k2 * 3 + 1) % cols.length], pl = buildingMat(WALLKIND, { tint });
    const upTint = cols[(k2 * 3 + 5) % cols.length], plUp = WALLKIND === 'plaster' ? buildingMat('plaster', { tint: upTint }) : pl;   /* the floor above is painted its own colour */
    const tall = type === 'canopy' ? 3.7 : H1 + H2;
    const sb = box(w, tall, 6.5, x, tall / 2, z, pl); sb.geometry = worldUV(sb.geometry, 2.4); wall(x - w / 2, z - 3.25, x + w / 2, z + 3.25);
    const par = box(w + 0.1, 0.55, 0.25, x, tall + 0.27, fz + side * 0.1, pl); par.geometry = worldUV(par.geometry, 2.4); box(w + 0.24, 0.1, 0.34, x, tall + 0.05, fz + side * 0.1, trim);   /* the parapet and its cornice */
    const r = box(w + 0.2, 0.14, 6.2, x, tall + 0.1, z + side * 0.2, zinc); r.geometry = roofUV(r.geometry, 0.8, 1.2);   /* a low zinc roof behind the parapet */
    const sh = rollShutter(3.2, 2.5, [1, 0.55, 1, 0.8, 1, 0.4, 1][i % 7]); sh.position.set(x - 1.6, 1.25, fz - side * 0.12); sh.rotation.y = ry; g.add(sh);   /* a ribbed metal roll shutter, some half up */
    const sw = (i + (side > 0 ? 1 : 0)) % 2 ? shopWindow(2.0, 1.3) : louvreWindow(1.6, 1.1, { frame: 0x3f6b4a }); sw.position.set(x + 2.4, 1.6, fz - side * 0.08); sw.rotation.y = ry; g.add(sw);
    const sg = tradeSign(3.4, 0.55, [0xd9c27a, 0x9fb9a6, 0xc98a7a, 0x8fa6c4, 0xe6dcc0][k2 % 5], TRADES[k2 % TRADES.length]); sg.rotation.y = ry; g.add(sg);   /* a painted sign naming the trade only */
    if (type === 'canopy') {   /* a single-storey shop with a flat concrete canopy over the pavement (Orange Street, 1973) and its name on the parapet */
      box(w, 0.12, FACE - 4.55, x, 2.98, side * (FACE + 4.55) / 2, conc); sg.position.set(x - 1.6, tall + 0.27, fz - side * 0.0);
      continue;
    }
    /* the covered walk: square pillars at the kerb side, a beam with the fascia, and the floor above it */
    for (const cx of [-4.2, -1.4, 1.4, 4.2]) { box(0.3, H1, 0.3, x + cx, H1 / 2, side * COL, pl); box(0.4, 0.12, 0.4, x + cx, 0.06, side * COL, trim); wall(x + cx - 0.17, side * COL - 0.17, x + cx + 0.17, side * COL + 0.17); }
    box(w, 0.5, 0.34, x, H1 + 0.25, side * COL, pl); sg.position.set(x - 1.6, H1 + 0.25, side * COL - side * 0.18);
    box(w, 0.16, FACE - COL + 0.15, x, H1 + 0.08, side * (FACE + COL) / 2, conc);   /* the walk's ceiling and the floor above */
    const ux = [-3, 0, 3];
    if (type === 'walk') {   /* the upper floor built out to the pillars: a wall with three sash windows, each under a canvas blind */
      const up = box(w, H2, FACE - COL + 0.15, x, H1 + H2 / 2, side * (FACE + COL) / 2, plUp); up.geometry = worldUV(up.geometry, 2.4);
      for (const dx of ux) { const wn = sash(1.0, 1.4); wn.position.set(x + dx, H1 + 1.5, side * (COL - 0.09)); wn.rotation.y = ry; g.add(wn); const aw = canvasAwning(1.3, canvas[(k2 + dx) & 1 ? 1 : 0]); aw.position.set(x + dx, H1 + 2.35, side * (COL - 0.1)); aw.rotation.y = ry; g.add(aw); }
      par.position.z = side * (COL - 0.05); par.position.y = H1 + H2 + 0.27;
    } else {   /* an open balcony over the walk with a turned balustrade, the upper wall set back with its windows, the roof out over the balcony on thin posts */
      for (let b = 0; b < 30; b++) { const bx3 = x - 4.35 + b * 0.3; const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 6), trim); bl.position.set(bx3, H1 + 0.5, side * (COL - 0.02)); g.add(bl); }
      box(w, 0.08, 0.22, x, H1 + 0.89, side * (COL - 0.02), trim);
      for (const cx of [-4.2, -1.4, 1.4, 4.2]) box(0.12, H2 - 0.2, 0.12, x + cx, H1 + 0.16 + (H2 - 0.2) / 2, side * COL, trim);
      const eave = box(w + 0.3, 0.1, FACE - COL + 0.5, x, H1 + H2 - 0.02, side * (FACE + COL) / 2, zinc); eave.rotation.x = -side * 0.1; eave.geometry = roofUV(eave.geometry, 0.8, 1.2);
      for (const dx of ux) { const wn = sash(1.0, 1.6); wn.position.set(x + dx, H1 + 1.4, fz - side * 0.03); wn.rotation.y = ry; g.add(wn); }
      par.visible = false;
    }
  }
  /* utility poles with wires along both sides of the road, on the kerb between the pillars */
  for (const [side, xs] of [[-1, [-33.2, -14.2, 4.8, 23.8]], [1, [-23.7, -4.7, 14.3, 31]]]) {
    const poles = xs.map((px) => { const pl = utilityPole(9); pl.position.set(px, 0, side * 4.32); g.add(pl); wall(px - 0.2, side * 4.32 - 0.2, px + 0.2, side * 4.32 + 0.2); pl.updateMatrixWorld(true); return pl; });
    for (let k = 0; k < poles.length - 1; k++) for (let w = 0; w < 3; w++) wire(g, poles[k].localToWorld(poles[k].userData.pts[w].clone()), poles[k + 1].localToWorld(poles[k + 1].userData.pts[w].clone()), 0.5);
  }
  /* Parade: Victoria Park, later St William Grant Park (the rename date is not settled: the JNHT says only "after Independence"; the game never names the park on screen), behind spear-topped iron railings on a low kerb wall (National Library of
     Jamaica, "Victoria Park", August 1978, item 12103), with paths, lawns, shade trees and palms and a round fountain basin (a Victoria Park postcard,
     item 3581). The gate on the west side faces the road. */
  const PK = { x0: 25, x1: 41, z0: -11, z1: 11, gate: 2.6 };
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(PK.x1 - PK.x0, PK.z1 - PK.z0), new THREE.MeshStandardMaterial({ map: groundTex('grass', [5, 7], [92, 122, 60]), roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set((PK.x0 + PK.x1) / 2, 0.016, 0); g.add(lawn);
  const path = new THREE.MeshStandardMaterial({ map: groundTex('gravel', [4, 1], [205, 190, 160]), roughness: 1 });
  for (const [w, d, px, pz] of [[PK.x1 - PK.x0, 3.2, (PK.x0 + PK.x1) / 2, 0], [3.2, PK.z1 - PK.z0, 33, 0]]) { const pa = new THREE.Mesh(new THREE.PlaneGeometry(w, d), path); pa.rotation.x = -Math.PI / 2; pa.position.set(px, 0.019, pz); g.add(pa); }
  { const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.45, 32, 1, true), conc); basin.position.set(33, 0.225, 0); g.add(basin); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.09, 8, 40), trim); rim.rotation.x = Math.PI / 2; rim.position.set(33, 0.45, 0); g.add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32), mat(0x4f7d86, 0.2, { metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(33, 0.32, 0); g.add(water);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.3, 12), conc); pedestal.position.set(33, 0.65, 0); g.add(pedestal); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.3, 0.22, 20), conc); bowl.position.set(33, 1.35, 0); g.add(bowl);
    wall(31, -2, 35, 2); }
  { const bars = [], kerbM = mat(0xc4bdae, 0.95), iron = mat(0x1d1f22, 0.6, { metalness: 0.5 });
    const run = (ax, az, bx3, bz) => {   /* a kerb wall with the railing on it, from a to b */
      const len = Math.hypot(bx3 - ax, bz - az), cx = (ax + bx3) / 2, cz = (az + bz) / 2, along = Math.abs(bx3 - ax) > Math.abs(bz - az);
      box(along ? len : 0.3, 0.32, along ? 0.3 : len, cx, 0.16, cz, kerbM); box(along ? len : 0.05, 0.05, along ? 0.05 : len, cx, 1.35, cz, iron); box(along ? len : 0.05, 0.05, along ? 0.05 : len, cx, 0.45, cz, iron);
      wall(Math.min(ax, bx3) - 0.15, Math.min(az, bz) - 0.15, Math.max(ax, bx3) + 0.15, Math.max(az, bz) + 0.15);
      const n = Math.floor(len / 0.13); for (let b = 0; b <= n; b++) bars.push([ax + (bx3 - ax) * b / n, az + (bz - az) * b / n]); };
    run(PK.x0, PK.z0, PK.x1, PK.z0); run(PK.x0, PK.z1, PK.x1, PK.z1); run(PK.x1, PK.z0, PK.x1, PK.z1); run(PK.x0, PK.z0, PK.x0, -PK.gate); run(PK.x0, PK.gate, PK.x0, PK.z1);
    const bg = new THREE.CylinderGeometry(0.012, 0.012, 1.2, 5); bg.translate(0, 0.92, 0); const sp = new THREE.ConeGeometry(0.03, 0.12, 5); sp.translate(0, 1.58, 0);
    const bm = new THREE.InstancedMesh(bg, iron, bars.length), sm = new THREE.InstancedMesh(sp, iron, bars.length), M = new THREE.Matrix4();
    bars.forEach(([bx3, bz], n) => { M.makeTranslation(bx3, 0, bz); bm.setMatrixAt(n, M); sm.setMatrixAt(n, M); }); bm.userData.noAudit = true; sm.userData.noAudit = true; g.add(bm, sm);   /* the bars and their spear tops */
    for (const gz of [-PK.gate, PK.gate]) { box(0.36, 1.7, 0.36, PK.x0, 0.85, gz, kerbM); box(0.44, 0.1, 0.44, PK.x0, 1.75, gz, trim); }   /* the gate piers */
  }
  buildLandmarks(g, wall, { zinc, trim, conc });   /* the Ward Theatre and Coke Church (src/landmarks.js) */
  /* trees in the park, from the shared engine: shade trees and palms (the 1978 photograph shows big shade trees inside the railings) */
  for (const [x, z, seed] of [[28.5, -7.5, 2], [38, -7.5, 4], [38, 7.5, 6], [28.5, 7.5, 8], [33, -8.6, 10]]) { const t = seed % 4 === 2 ? planeTree(7.5, seed) : palm(8.5, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  /* parked cars of 1970: a Ford Anglia, a Mini and a Morris Minor, all British cars still common in Jamaica then (engine/cars.js: the real model is swapped in when it
     has loaded; `?nocarmodels` to compare). Parked at the kerbs, clear of the middle of the road where people run. Which cars stood on these streets is still to check. */
  /* parked cars, none alike: five makes and eight colours, a few parked a little crooked, on both kerbs. The saloons in the 1965 and 1973 photographs
     (items 884, 5650) are British and German family cars of this kind. Which cars stood on these very streets in 1970 is still to be checked. */
  for (const [model, x, z, ry, colour] of [['morrisMinor', -24, 2.95, Math.PI + 0.05, 0x7a2a34], ['fordAnglia', -17, 2.95, Math.PI - 0.04, 0x6b8f9a], ['morrisMinor', -8, -2.95, 0.03, 0x25292f], ['austinCambridge', -2.5, 2.95, Math.PI, 0xd8cfae],
    ['mini', 3, -2.95, -0.05, 0x9c2f2a], ['fordAnglia', 8.5, -2.95, 0.04, 0xe9e5d8], ['austinCambridge', 9.5, 2.95, Math.PI + 0.06, 0xb9a46a], ['vwBeetle', 17, 2.95, Math.PI, 0x9fb4c8], ['mini', 19.5, -2.95, 0.05, 0xc9a227]]) {
    const c = car(model, { colour }); c.position.set(x, ROAD_Y, z); c.rotation.y = ry; g.add(c); wall(x - 2.3, z - 1.0, x + 2.3, z + 1.0);
  }
  /* street trees along both kerbs, as King Street has in the old photographs (items 1713, 9029): plane trees and palms between the poles, each with a low whitewashed ring round the foot */
  for (const [x, z, seed] of [[-24, -4.45, 21], [-5, -4.45, 22], [14, -4.45, 23], [-14, 4.45, 24], [5, 4.45, 25], [24, 4.45, 26]]) {
    const t = seed % 2 ? planeTree(5.6, seed) : palm(6.5, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.35, z - 0.35, x + 0.35, z + 0.35);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 20), mat(0xf0ece2, 0.9)); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.08, z); g.add(ring);
  }
  /* street details: a white dashed line down the middle of the road, manhole covers, kerb drains, oil-drum litter bins, and two market stalls under the walks */
  for (let x = -38; x < 24; x += 3.2) box(1.5, 0.012, 0.12, x, 0.02, 0, mat(0xe8e6dc, 0.9));
  for (const [x, z] of [[-6, 1.3], [12, -1.4], [-20, -1.0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 20), mat(0x2b2b2d, 0.6, { metalness: 0.4 })); m.position.set(x, 0.026, z); g.add(m); }
  for (const x of [-27, -11, 1, 15, 22]) for (const sz of [-1, 1]) box(0.6, 0.02, 0.28, x, 0.02, sz * 4.05, mat(0x1c1c1e, 0.8));   /* kerb drains */
  for (const [x, z, col] of [[-30, 4.9, 0x2f5f86], [-1.2, -4.95, 0x7a2f2a], [18, 4.9, 0x3f6b4a]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 14), mat(col, 0.7, { metalness: 0.3 })); b.position.set(x, 0.43, z); g.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 6, 14), mat(0x1c1c1e)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.86, z); g.add(r); wall(x - 0.3, z - 0.3, x + 0.3, z + 0.3); }
  for (const [sx, sz, side] of [[-19, -5.5, -1], [11.5, 5.5, 1]]) {   /* a fruit stall: a wooden table, crates of oranges and bananas, and a slanting zinc awning on two poles */
    const st = new THREE.Group(); st.position.set(sx, 0, sz); st.rotation.y = side > 0 ? Math.PI : 0; g.add(st);
    box(1.8, 0.07, 0.8, 0, 0.8, 0, mat(0x8a6c48), st); for (const lx of [-0.8, 0.8]) for (const lz of [-0.32, 0.32]) box(0.07, 0.8, 0.07, lx, 0.4, lz, mat(0x5b4a38), st);
    for (const [cx, col] of [[-0.55, 0xe08a1e], [0, 0xe0c030], [0.55, 0x4a9a3a]]) { box(0.45, 0.16, 0.5, cx, 0.9, 0, mat(0x9a7a50), st); for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mat(col, 0.8)); f.position.set(cx - 0.14 + (k % 3) * 0.14, 1.0, -0.12 + Math.floor(k / 3) * 0.24); st.add(f); } }
    for (const lx of [-0.95, 0.95]) box(0.06, 2.0, 0.06, lx, 1.0, -0.5, mat(0x5b4a38), st); const aw = box(2.2, 0.04, 1.3, 0, 2.0, -0.05, zinc, st); aw.rotation.x = 0.22;
    wall(sx - 1.1, sz - 0.5, sx + 1.1, sz + 0.5);
  }
  /* the street dog (engine/dogs.js): a brown stray that wanders the west end of the road, near where you start */
  const dog = yardDog({ points: [[-29, -1.6], [-26, -0.8], [-28.5, -2.3]], seed: 5 }); g.add(dog);
  /* Cecil's bicycle on the road in Chapter 4, by where he stands (a real roadster model, CC BY) */
  bikeHolder(g, 12.9, -3.5, Math.PI / 2); wall(12.0, -3.75, 13.8, -3.25);
  /* a bench and two lamp posts in Parade */
  const wood = mat(0x7a5c3a); box(2.4, 0.1, 0.5, 29.5, 0.5, -2.5, wood); box(2.4, 0.5, 0.08, 29.5, 0.8, -2.8, wood); box(0.1, 0.5, 0.45, 28.5, 0.25, -2.5, wood); box(0.1, 0.5, 0.45, 30.5, 0.25, -2.5, wood); wall(28.3, -3.0, 30.7, -2.0);   /* a park bench beside the path */
  for (const lz of [-9, 9]) { box(0.16, 4.2, 0.16, 28, 2.1, lz, mat(0x4a4a4e)); box(0.5, 0.18, 0.3, 28, 4.25, lz, mat(0x4a4a4e)); wall(27.9, lz - 0.1, 28.1, lz + 0.1); }

  /* the crowd's coffin: dark wood, a paler lid, brass handles, three wheels (one at the front, two at the back), and on it three John Crows in coats.
     Hidden until the tale look plays. The wheels turn as it rolls. */
  const coffin = new THREE.Group(); coffin.visible = false; g.add(coffin);
  coffinHolder(coffin);   /* the real wooden coffin (a CC BY model) goes in here when it has loaded; until then a plain box stands in */
  box(1.3, 0.06, 0.6, -0.15, 0.3, 0, mat(0x2a2420, 0.8), coffin);   /* the frame the wheels carry */
  const wheels = [], spokeWood = mat(0x6b4a2a, 0.85), iron = mat(0x1c1c1e, 0.6, { metalness: 0.5 });
  /* three real-looking cart wheels (an iron tyre, a hub and eight wooden spokes): one at the front under a fork, two at the back; they turn about the axle */
  for (const [wx, wz] of [[0.78, 0], [-0.75, 0.39], [-0.75, -0.39]]) {
    const w = new THREE.Group(); w.position.set(wx, 0.26, wz); w.rotation.x = Math.PI / 2; coffin.add(w); wheels.push(w);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.026, 8, 28), iron); tyre.rotation.x = Math.PI / 2; w.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), spokeWood); w.add(hub);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), spokeWood); sp.rotation.y = k * Math.PI / 4; w.add(sp); }
  }
  /* the front fork and the tongue that joins it to the frame */
  for (const sz of [-0.08, 0.08]) box(0.05, 0.34, 0.025, 0.78, 0.38, sz, spokeWood, coffin);
  box(0.62, 0.05, 0.16, 0.46, 0.55, 0, spokeWood, coffin);
  const crows = [];
  /* a mourner's coat for a crow (the bird is 0.62 m tall, faces +z; its head and bill stand out of the collar, its legs below the hem): a lathed cloak, a white collar, two lapels and three brass buttons */
  const coatFor = (colour) => {
    const c = new THREE.Group(), cm = mat(colour, 0.85), prof = [[0.13, 0.135], [0.22, 0.15], [0.31, 0.172], [0.39, 0.16], [0.46, 0.12], [0.515, 0.08], [0.515, 0.0]].map(([y, r]) => new THREE.Vector2(r, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), cm); body.scale.set(1.0, 1, 1.1); body.position.set(0, 0, -0.01); c.add(body);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), mat(0xeeeadf, 0.7)); collar.scale.z = 1.1; collar.position.set(0, 0.51, 0.0); c.add(collar);
    for (const sx of [-1, 1]) { const lap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.012), mat(colour === 0xb0362e ? 0x7d2018 : 0x14171f, 0.7)); lap.position.set(0.05 * sx, 0.37, 0.19); lap.rotation.set(-0.12, 0, -0.35 * sx); c.add(lap); }
    for (let i = 0; i < 3; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat(0xc9a43a, 0.3, { metalness: 0.8 })); bt.position.set(0, 0.33 - i * 0.07, 0.205 - i * 0.004); c.add(bt); }
    return c;
  };
  for (const [cx, big, coat, ry] of [[-0.55, 1.7, 0x1f2430, -0.75], [0.55, 1.7, 0x1f2430, -0.45], [0, 1.2, 0xb0362e, 0.05]]) {
    const c = makeCrow(); c.scale.setScalar(big); c.position.set(cx, 0.86, cx === 0 ? 0.08 : 0); c.rotation.y = ry;   /* turned toward the south pavement, where the tale is watched from: the bare red heads, collars and buttons face you */
    c.add(coatFor(coat));
    if (big > 1.5) { const top = new THREE.Group(), hm = mat(0x111116, 0.5); const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.11, 14), hm); cyl.position.y = 0.055; const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 16), hm); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.059, 0.059, 0.02, 14), mat(0x6b6b74, 0.6)); band.position.y = 0.012; top.add(cyl, brim, band); top.position.set(0, 0.6, 0.1); top.rotation.x = -0.25; c.add(top); }
    coffin.add(c); crows.push(c);
  }
  /* the Little Crow (red coat, in the middle) takes off its hat and nods, the others turn to look */
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.11, 14), mat(0x14141a)); hat.position.set(0, 0.66, 0.1); hat.rotation.x = -0.25; crows[2].add(hat);

  /* an overturned barrow with fruit and a lone shoe (the shoe is the thing you look at; it rolls and settles) */
  const shoe = new THREE.Group(); shoe.position.set(22, ROAD_Y, 1.5); g.add(shoe);
  const barrow = new THREE.Group(), bwood = mat(0x7a5c3a), bmetal = mat(0x3d4a52, 0.5, { metalness: 0.5 });   /* an upturned market barrow: a deep tray, two long handles, two legs and an iron-tyred wheel */
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.34, 4, 1), bmetal); tray.rotation.y = Math.PI / 4; tray.scale.set(1.0, 1, 0.78); tray.position.set(0.05, 0.52, 0); barrow.add(tray);
  for (const sz of [-0.2, 0.2]) { box(1.5, 0.045, 0.045, -0.55, 0.34, sz, bwood, barrow); box(0.05, 0.34, 0.05, -1.25, 0.17, sz, bwood, barrow); }
  const bw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 18), mat(0x1c1c1e)); bw.position.set(0.78, 0.23, 0); barrow.add(bw);
  box(0.04, 0.04, 0.44, 0.78, 0.23, 0, bmetal, barrow);
  barrow.rotation.y = 0.5; barrow.position.set(19.3, ROAD_Y, -2.4); g.add(barrow);
  for (const [fx, fz] of [[20.6, -1.6], [20.9, -2.1], [21.3, -1.7]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe08a1e, 0.8)); f.scale.y = 0.95; f.position.set(fx, 0.09, fz); g.add(f); }

  /* Chapter 4: wheel marks in the dust (one line, then three, then none) and, at dusk, three ordinary John Crows that settle on a shop roof */
  const tracks = new THREE.Group(); g.add(tracks); const strips = [];
  for (const [x0, len, zs] of [[8, 2, [0]], [10, 2, [-0.35, 0, 0.35]]]) for (const z of zs) { const pivot = new THREE.Group(); pivot.position.set(x0, 0.02, z); const m = box(len, 0.01, 0.07, len / 2, 0, 0, mat(0x2a2926, 1), pivot); tracks.add(pivot); strips.push({ pivot, len }); }
  const duskCrows = [8.7, 9.9, 11.1].map((x, i) => { const c = new THREE.Group(), real = makeCrow(), fl = makeFlier(); fl.scale.setScalar(1.3); fl.visible = false; c.add(real, fl); c.userData.real = real; c.userData.fl = fl; c.position.set(x, 3.04, 4.7 + (i === 1 ? 0.1 : 0));   /* on the awning of the fifth shop, south side */ c.rotation.y = Math.PI + (i - 1) * 0.35; c.visible = false; g.add(c); return c; });
  /* what the crowd drops as it runs past (shoes, hats, a bag, oranges): hidden until the Surge, then left on the road */
  /* a man's leather shoe: a rounded sole, a heel, a rounded upper with a dark opening and laces */
  const shoeMesh = (col = 0x4a3322) => { const sh = new THREE.Group(), lea = mat(col, 0.55), sol = mat(0x1e1712, 0.8);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 14), sol); sole.scale.set(2.7, 1, 1); sole.position.y = 0.01; sh.add(sole);
    box(0.06, 0.03, 0.09, -0.12, 0.025, 0, sol, sh);   /* the heel */
    const up = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), lea); up.scale.set(1.55, 1.15, 0.92); up.position.set(0.055, 0.02, 0); sh.add(up);   /* the toe and vamp */
    const qt = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.075, 16, 1, true), lea); qt.scale.set(1.35, 1, 1); qt.position.set(-0.075, 0.057, 0); sh.add(qt);   /* the quarter round the heel */
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.01, 12), mat(0x0d0a08, 1)); hole.scale.set(1.75, 1, 1.25); hole.position.set(-0.075, 0.09, 0); sh.add(hole);
    for (let i = 0; i < 3; i++) box(0.006, 0.006, 0.05, 0.0 + i * 0.02, 0.088 - i * 0.008, 0, mat(0xd8cfb8, 0.8), sh);   /* laces */
    return sh; };
  shoe.add(shoeMesh(0x5a3a22));   /* the shoe you look at in Chapter 3 */
  const litter = [];
  const drop = (m, x, z, ry = 0) => { m.position.set(x, m.position.y + ROAD_Y, z); m.rotation.y = ry; m.visible = false; g.add(m); litter.push({ m, x }); };
  for (const [x, z, ry] of [[24, -1.4, 0.4], [23.6, 2.7, 2.0], [17.5, -0.4, 4.1], [14.2, 1.1, 1.2], [11.6, -2.3, 5.2], [9.4, 2.6, 0.2]]) { drop(shoeMesh([0x4a3322, 0x1c1a18, 0x6b3a22][Math.round(x) % 3]), x, z, ry); }
  for (const [x, z] of [[18.6, 1.8], [12.8, -1.7]]) { const hat = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 16), mat(0x8a7a5a)); brim.position.y = 0.01; hat.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 14), mat(0x8a7a5a)); crown.position.y = 0.08; hat.add(crown); drop(hat, x, z); }
  { const bag = new THREE.Group(); box(0.3, 0.2, 0.1, 0, 0.1, 0, mat(0x6a2a2a, 0.7), bag); const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 14, Math.PI), mat(0x3a1a12)); hdl.position.y = 0.2; bag.add(hdl); box(0.31, 0.02, 0.105, 0, 0.17, 0, mat(0x4a1c1c, 0.7), bag); drop(bag, 15.8, -1.2, 0.8); }
  for (const [x, z] of [[19.2, -1.9], [19.5, -1.5], [19.8, -2.0]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe08a1e, 0.8)); o.scale.y = 0.95; o.position.y = 0.09; drop(o, x, z); }
  const crowdRoot = new THREE.Group(); g.add(crowdRoot);   /* the game puts the running crowd in here */
  const reveal = {
    tale: (k) => { coffin.visible = k > 0.01 && k < 0.995; coffin.position.set(24 - 16 * k, ROAD_Y + 0.016, -0.4);   /* the tyres reach 1.5 cm below the axle line, so the whole coffin stands 2.8 cm up and the wheels rest on the road */ coffin.rotation.y = 0; for (const w of wheels) w.rotation.y = -k * 28;
      { const hd = crows[2].getObjectByName('head'); if (hd) hd.rotation.z = Math.sin(k * Math.PI * 3) * 0.3; } hat.visible = k < 0.55 || k > 0.8; },
    tracks: (k) => { for (const t of strips) t.pivot.scale.x = Math.max(0.001, Math.min(1, k * 1.6 - (t.len > 1 && t.pivot.position.x > 9 ? 0.5 : 0))); },
    dusk: (k) => { duskCrows.forEach((c, i) => { const t = Math.max(0, Math.min(1, (k - i * 0.18) * 2.2)); c.visible = t > 0.001; c.position.y = 3.04 + (1 - t) * 2.2; c.userData.fl.visible = t < 0.999; c.userData.real.visible = t >= 0.999; const wl = c.getObjectByName('wingL'), wr = c.getObjectByName('wingR'), fl = Math.sin(t * Math.PI * 6) * (1 - t) * 0.9; if (wl) wl.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; if (wr) wr.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; if (i === 1) c.rotation.y = Math.PI + 1.3 * (1 - Math.max(0, Math.min(1, (k - 0.6) * 3)));   /* the middle one looks along the roof, then turns its whole body to look at you */ }); },
    shoe: (k) => { shoe.position.x = 21 + 1.2 * Math.min(1, k * 1.2); shoe.rotation.y = k * 5 * (1 - k); shoe.rotation.z = Math.sin(k * Math.PI * 3) * 0.7 * (1 - k); },
  };
  reveal.shoe(0); reveal.tracks(0); reveal.dusk(0);
  const spots = { start: [-31, 0], parade: [27, 0], shoe: [21.6, 1.5], winnie3: [29, 1.5], tracks: [10, 1.6] };
  /* the still street (shop rows, cars, trees, kerbs, railings) is merged into a few meshes: Parade drew about 790 pieces from the start and a phone struggled.
     Everything that moves or is shown later stays apart; the checks that read each piece's own shape (?test=...) and ?nobatch turn this off. */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [coffin, crowdRoot, shoe, tracks, dog, ...duskCrows, ...litter.map((l) => l.m)]); }
  return { group: g, ground, WALLS, spots, reveal, coffin, crowdRoot, shoe, litter, dog };
}
