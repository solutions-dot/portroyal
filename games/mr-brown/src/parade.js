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
import { groundTex, pavementTex } from '../../../engine/ground.js';
import { palm, planeTree } from '../../../engine/flora.js';
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid, tradeSign, zincAwning } from './details.js';
import { car } from '../../../engine/cars.js';
import { makeCrow, makeFlier, whenCrow, mendCrow } from './yard.js';
import { coffinHolder, bikeHolder } from '../../../engine/prop-models.js';
import { buildLandmarks } from './landmarks.js';
import { waterMaterial } from '../../../engine/water.js';
import { yardDog } from '../../../engine/dogs.js';
import { batchStill } from '../../../engine/batch.js';

const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildParade(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const RW = 5.5, D = RW - 4;   /* half the road's width (owner, 5 December 2026: the road was 8 m, kerb to kerb; the Kingston film shows a wide road with parked cars on both sides and room to drive between). D is how far everything from the parking lane out moved, each side */
  const ROAD_Y = 0.012;   /* the road surface: anything lying on it stands on this, not on 0 (shoes, hats, the barrow and the coffin's wheels were 1.2 cm into the asphalt) */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [32, 18], [201, 179, 137]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(72, 2 * RW), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [18, 3], [74, 74, 78]), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(-4, ROAD_Y, 0); g.add(road);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 26), new THREE.MeshStandardMaterial({ map: groundTex('gravel', [6, 7], [211, 194, 155]), roughness: 1 })); sq.rotation.x = -Math.PI / 2; sq.position.set(31, 0.014, 0); g.add(sq);   /* Parade: a wide open square at the east end */
  box(72, 0.18, 0.4, -4, 0.09, -(RW + 0.2), mat(0xb8b2a4)); box(72, 0.18, 0.4, -4, 0.09, RW + 0.2, mat(0xb8b2a4));   /* kerbs */
  const zinc = weatherZinc({ tint: [158, 162, 158], rust: 0.45, seed: 4 }), cols = [0xf0e6cc, 0xf4efe2, 0xeadfc0, 0xf0a9b8, 0xe3d3a8, 0xa9c6ee, 0xf4efe2, 0xf3d56e, 0xeee2c4, 0x8fd0c4], shut = mat(0x3f7a4f), awn = [0xb0362e, 0x46557a, 0xc8a24a, 0x56805a];
  /* the shop rows, modelled on photographs of downtown Kingston (National Library of Jamaica: King Street and Barry Street, item 6973; King Street with
     its arcades, item 1105; King Street looking south about 1965, item 1713; Orange and Charles Streets in 1973, item 5650): two-storey commercial
     blocks whose upper floor runs out over the pavement on a row of square plastered pillars (a covered walk), some with an open balcony and a
     balustrade over the walk, and single-storey shops with a flat concrete canopy and a parapet. Painted trade names on the fascia over the walk,
     canvas awnings on the upper windows, roll shutters below. Only trades are named: no business names are invented and no real brands shown. */
  const FACE = 6.35 + D, COL = 4.65 + D, H1 = 3.4, H2 = 3.0, conc = mat(0xb9b4a8, 0.95), trim = mat(0xf2ece0, 0.85), canvas = [0xe8dcc0, 0xc9b98f, 0xd8cfb2];
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(64.4, FACE - (RW + 0.4)), new THREE.MeshStandardMaterial({ map: pavementTex(64.4, FACE - (RW + 0.4)), roughness: 0.95 }));
  for (const side of [-1, 1]) { const w2 = walk.clone(); w2.rotation.x = -Math.PI / 2; w2.position.set(-7.8, 0.013, side * (RW + 0.4 + FACE) / 2); g.add(w2); }   /* the concrete pavement under the walk */
  const TRADES = ['DRY GOODS', 'HARDWARE', 'BARBER', 'BAKERY', 'TAILOR', 'SHOE REPAIR', 'GROCERY', 'PHARMACY', 'WATCH REPAIR', 'HABERDASHERY', 'FURNITURE', 'PATTY SHOP', 'RECORDS', 'FISH & MEAT'];
  const sash = (w, h) => { const o = new THREE.Group(); box(w + 0.14, h + 0.14, 0.05, 0, 0, 0, trim, o); box(w, h, 0.03, 0, 0, 0.02, mat(0x2a3036, 0.35, { metalness: 0.2 }), o); box(w, 0.04, 0.05, 0, 0, 0.04, trim, o); box(0.04, h, 0.05, 0, 0, 0.04, trim, o); return o; };
  const canvasAwning = (w, colour) => { const o = new THREE.Group(), a = box(w, 0.03, 0.7, 0, 0, 0.32, mat(colour, 0.9), o); a.rotation.x = 0.55; return o; };   /* a plain canvas blind over an upper window (6973) */
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const x = -36 + i * 9.2, w = 9, z = side * (FACE + 3.25), fz = side * FACE, ry = side > 0 ? Math.PI : 0, k2 = i * 2 + (side > 0 ? 1 : 0);
    const type = (i === 5 && side > 0) || k2 % 5 === 2 ? 'canopy' : k2 % 3 === 1 ? 'balcony' : 'walk';
    const WALLKIND = ['render', 'block', 'brick', 'stucco', 'ashlar', 'render', 'stucco', 'brick', 'block', 'rubble'][(k2 * 3) % 10];   /* painted plaster, bare old brick and stone, so the walls are not one texture */
    const tint = WALLKIND === 'brick' ? [0xe7cdbd, 0xd9b8a4][k2 % 2] : WALLKIND === 'ashlar' || WALLKIND === 'rubble' ? 0xe4dccb : cols[(k2 * 3 + 1) % cols.length], pl = buildingMat(WALLKIND, { tint });
    const upTint = cols[(k2 * 3 + 5) % cols.length], plUp = ['render', 'stucco', 'block'].includes(WALLKIND) ? buildingMat(WALLKIND === 'block' ? 'render' : WALLKIND, { tint: upTint }) : pl;   /* the floor above is painted its own colour */
    const tall = type === 'canopy' ? 3.7 : H1 + H2;
    const sb = box(w, tall, 6.5, x, tall / 2, z, pl); sb.geometry = worldUV(sb.geometry, 2.4); wall(x - w / 2, z - 3.25, x + w / 2, z + 3.25);
    const par = box(w + 0.1, 0.55, 0.25, x, tall + 0.27, fz + side * 0.1, pl); par.geometry = worldUV(par.geometry, 2.4); box(w + 0.24, 0.1, 0.34, x, tall + 0.05, fz + side * 0.1, trim);   /* the parapet and its cornice */
    const r = box(w + 0.2, 0.14, 6.2, x, tall + 0.1, z + side * 0.2, zinc); r.geometry = roofUV(r.geometry, 0.8, 1.2);   /* a low zinc roof behind the parapet */
    const sh = rollShutter(3.2, 2.5, [1, 0.55, 1, 0.8, 1, 0.4, 1][i % 7]); sh.position.set(x - 1.6, 1.25, fz - side * 0.12); sh.rotation.y = ry; g.add(sh);   /* a ribbed metal roll shutter, some half up */
    const sw = (i + (side > 0 ? 1 : 0)) % 2 ? shopWindow(2.3, 1.4) : louvreWindow(1.9, 1.2, { frame: 0x3f6b4a }); sw.position.set(x + 2.75, 1.5, fz - side * 0.08); sw.rotation.y = ry; g.add(sw);
    /* the shop door (4 December 2026, owner: "how comes these stores dont have doors or windows"): a timber panel door between the shutter and the window, a
       step in front of it, and a small louvred window at the far end of the front */
    const sd = panelDoor(0.95, 2.15, [0x3f6b4a, 0x7a2f2a, 0x2f4f6e, 0x5a4630][k2 % 4]); sd.position.set(x + 0.72, 1.08, fz - side * 0.08); sd.rotation.y = ry; g.add(sd);
    const stp = box(1.25, 0.1, 0.4, x + 0.72, 0.05, fz - side * 0.2, conc); stp.userData.noAudit = true;
    const lw = louvreWindow(0.8, 1.1, { frame: 0x3f6b4a }); lw.position.set(x - 3.85, 1.7, fz - side * 0.08); lw.rotation.y = ry; g.add(lw);
    const sg = tradeSign(3.4, 0.55, [0xd9c27a, 0x9fb9a6, 0xc98a7a, 0x8fa6c4, 0xe6dcc0][k2 % 5], TRADES[k2 % TRADES.length]); sg.rotation.y = ry; g.add(sg);   /* a painted sign naming the trade only */
    if (type === 'canopy') {   /* a single-storey shop with a flat concrete canopy over the pavement (Orange Street, 1973) and its name on the parapet */
      box(w, 0.12, FACE - (RW + 0.55), x, 2.98, side * (FACE + RW + 0.55) / 2, conc); sg.position.set(x - 1.6, tall + 0.27, fz - side * 0.0);
      continue;
    }
    /* the covered walk: square pillars at the kerb side, a beam with the fascia, and the floor above it */
    for (const cx of [-4.2, -1.4, 1.4, 4.2]) { box(0.3, H1, 0.3, x + cx, H1 / 2, side * COL, pl); box(0.4, 0.12, 0.4, x + cx, 0.06, side * COL, trim); wall(x + cx - 0.17, side * COL - 0.17, x + cx + 0.17, side * COL + 0.17); }
    box(w, 0.5, 0.34, x, H1 + 0.25, side * COL, pl); sg.position.set(x - 1.6, H1 + 0.25, side * COL - side * 0.18);
    box(w, 0.16, FACE - COL + 0.15, x, H1 + 0.08, side * (FACE + COL) / 2, conc);   /* the walk's ceiling and the floor above */
    /* the blue dado: the lower wall of the covered walk and the foot of each pillar painted pale blue under the cream above, as the arcades in the 1960s Kingston
       film frames (docs/games/mr-brown.md); a thin white line caps it */
    const dado = mat([0x86a9bd, 0x7fb0a8, 0x9bb4c8][k2 % 3], 0.9);
    box(w, 1.0, 0.05, x, 0.5, fz - side * 0.07, dado); box(w, 0.04, 0.07, x, 1.02, fz - side * 0.07, trim);
    for (const cx of [-4.2, -1.4, 1.4, 4.2]) { box(0.33, 1.0, 0.33, x + cx, 0.5, side * COL, dado); box(0.35, 0.04, 0.35, x + cx, 1.02, side * COL, trim); }
    /* round arches: between the pillars the beam is carried on a round arch, the wall above it filling the corners (the covered walks in the film frames) */
    { const sh = new THREE.Shape(); sh.moveTo(-1.25, 0); sh.lineTo(-1.25, 0.9); sh.lineTo(1.25, 0.9); sh.lineTo(1.25, 0); sh.absellipse(0, 0, 1.25, 0.9, 0, Math.PI, false);
      const ag = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false });
      for (const cx of [-2.8, 0, 2.8]) { const ar = new THREE.Mesh(ag, pl); ar.position.set(x + cx, H1 - 0.9, side * COL - 0.15); g.add(ar); } }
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
  /* the painted road (the 1957 and 1964 Kingston photographs): white bay lines along both kerbs and the word SLOW on the tarmac, in a wide white face
     seen from the driver's seat */
  { const bay = mat(0xe8e6de, 0.9), word = document.createElement('canvas'); word.width = 512; word.height = 128; const cx2 = word.getContext('2d'); cx2.fillStyle = '#e8e6de'; cx2.font = 'bold 110px sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.scale(1, 1); cx2.fillText('SLOW', 256, 68);
    const wt = new THREE.CanvasTexture(word); wt.colorSpace = THREE.SRGBColorSpace; const wm = new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [wx, wz, ry] of [[-14, -2.3, Math.PI / 2], [12, 2.3, -Math.PI / 2]]) { const w2 = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), wm); w2.rotation.set(-Math.PI / 2, 0, ry + Math.PI / 2 * 0); w2.rotation.z = ry; w2.position.set(wx, 0.03, wz); w2.userData.noAudit = true; g.add(w2); }
    for (const side of [-1, 1]) { const line = box(70, 0.01, 0.1, -4, 0.025, side * (3.45 + D), bay); line.userData.noAudit = true; for (let k = 0; k < 24; k++) { const t = box(0.1, 0.01, 1.0, -34 + k * 3.0, 0.025, side * (3.95 + D), bay); t.userData.noAudit = true; } }   /* the bay line and its short cross lines, one every three metres */ }
  /* a zebra crossing between the bay lines (white bars across the road, as on the 1960s Kingston streets), with a stop line on each side */
  { const zb = mat(0xe8e6de, 0.9); for (let k = 0; k < 9; k++) { const t = box(0.45, 0.01, 6.0 + 2 * D, -25 + k * 0.9, 0.025, 0, zb); t.userData.noAudit = true; }
    for (const sz of [-1, 1]) { const t = box(0.3, 0.01, 3.0 + D, -26.2, 0.025, sz * (1.5 + D / 2), zb); t.userData.noAudit = true; const u = box(0.3, 0.01, 3.0 + D, -16.8, 0.025, sz * (1.5 + D / 2), zb); u.userData.noAudit = true; } }
  /* utility poles with wires along both sides of the road, on the kerb between the pillars */
  for (const [side, xs] of [[-1, [-33.2, -14.2, 4.8, 23.8]], [1, [-23.7, -4.7, 14.3, 31]]]) {
    const poles = xs.map((px) => { const pl = utilityPole(9); pl.position.set(px, 0, side * (4.32 + D)); g.add(pl); wall(px - 0.2, side * (4.32 + D) - 0.2, px + 0.2, side * (4.32 + D) + 0.2); pl.updateMatrixWorld(true); return pl; });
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
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.9, 48), waterMaterial({ color: 0x5c9aa0, deep: 0x1f4650, repeat: [2, 2], radial: true })); water.rotation.x = -Math.PI / 2; water.position.set(33, 0.32, 0); g.add(water);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.3, 12), conc); pedestal.position.set(33, 0.65, 0); g.add(pedestal); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.3, 0.22, 20), conc); bowl.position.set(33, 1.35, 0); g.add(bowl);
    wall(31, -2, 35, 2); }
  { const bars = [], kerbM = mat(0xc4bdae, 0.95), iron = mat(0x1d1f22, 0.6, { metalness: 0.5 });
    const run = (ax, az, bx3, bz) => {   /* a kerb wall with the railing on it, from a to b */
      const len = Math.hypot(bx3 - ax, bz - az), cx = (ax + bx3) / 2, cz = (az + bz) / 2, along = Math.abs(bx3 - ax) > Math.abs(bz - az);
      box(along ? len : 0.3, 0.32, along ? 0.3 : len, cx, 0.16, cz, kerbM); box(along ? len : 0.05, 0.05, along ? 0.05 : len, cx, 1.35, cz, iron); box(along ? len : 0.05, 0.05, along ? 0.05 : len, cx, 0.45, cz, iron);
      wall(Math.min(ax, bx3) - 0.15, Math.min(az, bz) - 0.15, Math.max(ax, bx3) + 0.15, Math.max(az, bz) + 0.15);
      const n = Math.floor(len / 0.13); for (let b = 0; b <= n; b++) bars.push([ax + (bx3 - ax) * b / n, az + (bz - az) * b / n]); };
    run(PK.x0, PK.z0, 31.4, PK.z0); run(34.6, PK.z0, PK.x1, PK.z0); run(PK.x0, PK.z1, 31.4, PK.z1); run(34.6, PK.z1, PK.x1, PK.z1);   /* gates in the north and south railings where the cross path meets them (to the Ward Theatre and the Bank of Jamaica) */
    for (const gz of [PK.z0, PK.z1]) for (const gx of [31.4, 34.6]) { box(0.45, 1.9, 0.45, gx, 0.95, gz, conc); box(0.6, 0.12, 0.6, gx, 1.96, gz, trim); wall(gx - 0.25, gz - 0.25, gx + 0.25, gz + 0.25); } run(PK.x1, PK.z0, PK.x1, PK.z1); run(PK.x0, PK.z0, PK.x0, -PK.gate); run(PK.x0, PK.gate, PK.x0, PK.z1);
    const bg = new THREE.CylinderGeometry(0.012, 0.012, 1.2, 5); bg.translate(0, 0.92, 0); const sp = new THREE.ConeGeometry(0.03, 0.12, 5); sp.translate(0, 1.58, 0);
    const bm = new THREE.InstancedMesh(bg, iron, bars.length), sm = new THREE.InstancedMesh(sp, iron, bars.length), M = new THREE.Matrix4();
    bars.forEach(([bx3, bz], n) => { M.makeTranslation(bx3, 0, bz); bm.setMatrixAt(n, M); sm.setMatrixAt(n, M); }); bm.userData.noAudit = true; sm.userData.noAudit = true; g.add(bm, sm);   /* the bars and their spear tops */
    for (const gz of [-PK.gate, PK.gate]) { box(0.36, 1.7, 0.36, PK.x0, 0.85, gz, kerbM); box(0.44, 0.1, 0.44, PK.x0, 1.75, gz, trim); }   /* the gate piers */
  }
  buildLandmarks(g, wall, { zinc, trim, conc });   /* the Ward Theatre and Coke Church (src/landmarks.js) */
  /* trees in the park, from the shared engine: shade trees and palms (the 1978 photograph shows big shade trees inside the railings) */
  for (const [x, z, seed] of [[28.5, -7.5, 2], [38, -7.5, 4], [38, 7.5, 6], [28.5, 7.5, 8], [29.5, -9, 10]]) { const t = seed % 4 === 2 ? planeTree(7.5, seed) : palm(8.5, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  /* parked cars of 1970: a Ford Anglia, a Mini and a Morris Oxford, all British cars still common in Jamaica then (engine/cars.js: the real model is swapped in when it
     has loaded; `?nocarmodels` to compare). Parked at the kerbs, clear of the middle of the road where people run. Which cars stood on these streets is still to check. */
  /* parked cars, none alike (six cars, fewer than before: the big Buick, Packard and Beetle models were cut to keep the title screen light, owner, 6 Dec 2026): makes and colours, a few parked a little crooked, on both kerbs. The saloons in the 1965 and 1973 photographs
     (items 884, 5650) are British and German family cars of this kind. Which cars stood on these very streets in 1970 is still to be checked. */
  for (const [model, x, z, ry, colour] of [['morrisOxford', -24, 2.95 + D, Math.PI + 0.05, 0x7a2a34], ['fordAnglia', -17, 2.95 + D, Math.PI - 0.04, 0x6b8f9a], ['roverP4', -8, -(2.95 + D), 0.03, 0xd9cc9a], ['mini', 3, -(2.95 + D), -0.05, 0x9c2f2a], ['morrisOxford', 8.5, -(2.95 + D), 0.04, 0x3f6b4a], ['fordAnglia', 19.5, -(2.95 + D), 0.05, 0xc9a227]]) {
    const c = car(model, { colour }); c.position.set(x, ROAD_Y, z); c.rotation.y = ry; g.add(c); wall(x - (model === 'buick1950' || model === 'packard1956' || model === 'roverP4' ? 2.8 : 2.3), z - 1.1, x + (model === 'buick1950' || model === 'packard1956' || model === 'roverP4' ? 2.8 : 2.3), z + 1.1);
  }
  /* street trees along both kerbs, as King Street has in the old photographs (items 1713, 9029): plane trees and palms between the poles, each with a low whitewashed ring round the foot */
  for (const [x, z, seed] of [[-24, -(3.55 + D), 21], [-5, -(3.55 + D), 22], [14, -(3.55 + D), 23], [-14, 3.55 + D, 24], [5, 3.55 + D, 25], [24, 3.55 + D, 26]]) {
    const t = seed % 2 ? planeTree(5.6, seed) : palm(6.5, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.6, z - 0.6, x + 0.6, z + 0.6);
    /* the tree stands in a whitewashed planter built out from the kerb into the parking lane, not on the kerb line or the pavement (owner: "this tree on the sidewalk") */
    const pl2 = box(1.1, 0.22, 1.1, x, 0.11, z + (z > 0 ? 0.0 : 0.0), mat(0xf0ece2, 0.9)); pl2.userData.noAudit = true; box(0.9, 0.04, 0.9, x, 0.235, z, mat(0x5a4632, 1));
  }
  /* street details: a white dashed line down the middle of the road, manhole covers, kerb drains, oil-drum litter bins, and two market stalls under the walks */
  for (let x = -38; x < 24; x += 3.2) box(1.5, 0.012, 0.12, x, 0.02, 0, mat(0xe8e6dc, 0.9));
  for (const [x, z] of [[-6, 1.3], [12, -1.4], [-20, -1.0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 20), mat(0x2b2b2d, 0.6, { metalness: 0.4 })); m.position.set(x, 0.026, z); g.add(m); }
  for (const x of [-27, -11, 1, 15, 22]) for (const sz of [-1, 1]) box(0.6, 0.02, 0.28, x, 0.02, sz * (4.05 + D), mat(0x1c1c1e, 0.8));   /* kerb drains */
  for (const [x, z, col] of [[-30, 4.9 + D, 0x2f5f86], [-1.2, -(4.95 + D), 0x7a2f2a], [18, 4.9 + D, 0x3f6b4a]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 14), mat(col, 0.7, { metalness: 0.3 })); b.position.set(x, 0.43, z); g.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 6, 14), mat(0x1c1c1e)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.86, z); g.add(r); wall(x - 0.3, z - 0.3, x + 0.3, z + 0.3); }
  for (const [sx, sz, side] of [[-19, -(5.5 + D), -1], [11.5, 5.5 + D, 1]]) {   /* a fruit stall: a wooden table, crates of oranges and bananas, and a slanting zinc awning on two poles */
    const st = new THREE.Group(); st.position.set(sx, 0, sz); st.rotation.y = side > 0 ? Math.PI : 0; g.add(st);
    box(1.8, 0.07, 0.8, 0, 0.8, 0, mat(0x8a6c48), st); for (const lx of [-0.8, 0.8]) for (const lz of [-0.32, 0.32]) box(0.07, 0.8, 0.07, lx, 0.4, lz, mat(0x5b4a38), st);
    for (const [cx, col] of [[-0.55, 0xe08a1e], [0, 0xe0c030], [0.55, 0x4a9a3a]]) { box(0.45, 0.16, 0.5, cx, 0.9, 0, mat(0x9a7a50), st); for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mat(col, 0.8)); f.position.set(cx - 0.14 + (k % 3) * 0.14, 1.0, -0.12 + Math.floor(k / 3) * 0.24); st.add(f); } }
    for (const lx of [-0.95, 0.95]) box(0.06, 2.0, 0.06, lx, 1.0, -0.5, mat(0x5b4a38), st); const aw = box(2.2, 0.04, 1.3, 0, 2.0, -0.05, zinc, st); aw.rotation.x = 0.22;
    wall(sx - 1.1, sz - 0.5, sx + 1.1, sz + 0.5);
  }
  /* the street dog (engine/dogs.js): a brown stray that wanders the west end of the road, near where you start */
  const dog = yardDog({ points: [[-29, -1.6], [-26, -0.8], [-28.5, -2.3]], seed: 5 }); g.add(dog);
  /* Cecil's bicycle on the road in Chapter 4, by where he stands (a real roadster model, CC BY) */
  bikeHolder(g, 12.9, -(3.5 + D), Math.PI / 2); wall(12.0, -(3.75 + D), 13.8, -(3.25 + D));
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
  /* The three John Crows of the crowd's telling, dressed for a funeral: a coat cut to each bird's own shape, a top hat tipped on the crown of the head, and
     rebuilt legs and feet gripping the lid (the scan's own feet were shredded, so the dressed birds use a copy cut off inside the coat: src/yard.js).
     Everything is in the bird's own space (x right, y up from the feet, z forward; the bird is 0.62 tall) and is scaled with it.
     The coat (owner, 4 December 2026: "the suits fitting a bit better") follows the scan's outline at every height (whenCrow gives it), 1.6 cm clear of the
     feathers: open at the front for the neck, a high back and shoulders over the folded wings, cut away at the front and hanging in tails behind. */
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const NA = 48, NV = 18;
  /* how the crows are dressed: 'cape' (a mourning cape over the shoulders and back, open in front, so the shape of the bird shows: owner, 4 December 2026,
     "would it work better if it was more like a coat / cape so we could see the shape of the birds?") or 'coat' (a fitted coat, wings trimmed inside it) */
  const CROW_DRESS = 'cape', CAPE_OPEN = 0.62;
  const coatGeo = (S, cape = false) => {
    const rows = S.rows.map((r) => ({ y: r.y, cx: r.cx, cz: r.cz, r: r.r.slice() })), NS = rows[0].r.length;
    for (const R of rows) {   /* a direction the slice has no points in (the neck, left out on purpose, or a gap in the scan) takes its neighbours' reach */
      const has = R.r.map((v) => v > 0.03); if (!has.some(Boolean)) continue;
      for (let k = 0; k < NS; k++) if (!has[k]) { let a = 1, b = 1; while (!has[(k - a + NS) % NS]) a++; while (!has[(k + b) % NS]) b++; const ra = R.r[(k - a + NS) % NS], rb = R.r[(k + b) % NS]; R.r[k] = ra + (rb - ra) * a / (a + b); }
      R.r = R.r.map((v, k) => Math.max(v, R.r[(k + 1) % NS], R.r[(k - 1 + NS) % NS]) * 0.5 + v * 0.5);   /* smoothed round, never pulled inside the feathers far */
    }
    const at = (y, th) => {   /* the reach of the body at height y in direction th, and the slice's middle */
      const yy = Math.max(S.cut + 0.01, Math.min(rows[rows.length - 1].y, y)); let j = rows.findIndex((R) => R.y > yy); if (j < 1) j = j < 0 ? rows.length - 1 : 1;
      const A = rows[j - 1], B = rows[j], f = Math.max(0, Math.min(1, (yy - A.y) / (B.y - A.y))), u = ((th / (2 * Math.PI)) * NS % NS + NS) % NS, k0 = Math.floor(u), k1 = (k0 + 1) % NS, g = u - k0;
      const rA = A.r[k0] * (1 - g) + A.r[k1] * g, rB = B.r[k0] * (1 - g) + B.r[k1] * g;
      return { r: rA * (1 - f) + rB * f, cx: A.cx * (1 - f) + B.cx * f, cz: A.cz * (1 - f) + B.cz * f };
    };
    /* each column of the coat: up the side from the hem to the shoulder line (WALL), then over the top in to a ring round the neck, laid on the height of
       the back so the folded wings stay inside */
    const WALL = 0.46, NC = 10, ring = { x: S.neck.x, y: cape ? S.neck.y + 0.01 : Math.max(S.neck.y, 0.515), z: S.neck.z, rx: S.neckR + 0.012, rz: (S.neckR + 0.012) * 0.88 }, NR = NV + NC;
    const pos = [], idx = [];
    const T0 = cape ? CAPE_OPEN : 0;   /* a cape is open at the front, from -T0 to T0 */
    for (let i = 0; i <= NA; i++) { const th = T0 + (i / NA) * (2 * Math.PI - 2 * T0), ath = Math.abs(Math.atan2(Math.sin(th), Math.cos(th)));
      const hem = cape ? 0.27 - 0.1 * sstep(1.2, 2.8, ath) : 0.085 - 0.045 * sstep(1.3, 2.7, ath);   /* a cape: to mid-side, lower behind; a coat: cut away in front, tails behind */
      let wx = 0, wy = 0, wz = 0;
      for (let j = 0; j <= NV; j++) { const y = hem + (WALL - hem) * (j / NV), B = at(y, th);
        const r = B.r + 0.016 + (y < S.cut + 0.03 ? (S.cut + 0.03 - y) * 0.3 : 0);   /* clear of the feathers; below the body the tails hang a little out */
        wx = B.cx + Math.sin(th) * r; wy = y; wz = B.cz + Math.cos(th) * r; pos.push(wx, wy, wz); }
      const nx = ring.x + Math.sin(th) * ring.rx, nz = ring.z + Math.cos(th) * ring.rz;
      for (let j = 1; j <= NC; j++) { const f = j / NC, e = 1 - (1 - f) * (1 - f), x = wx + (nx - wx) * e, z = wz + (nz - wz) * e, line = wy + (ring.y - wy) * Math.sqrt(f);   /* up quickly over the shoulder, then level in to the collar */
        const back = S.backAt(x, z, cape), y = Math.max(line, back > 0 ? back + 0.018 : line);
        pos.push(x, j === NC ? Math.max(ring.y, y - 0.004) : y, z); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = (i + 1) * (NR + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return { g, at };
  };
  const dressCrow = (c, S, colour, facing) => {
    const cm = mat(colour, 0.8, { side: THREE.DoubleSide }), { g, at } = coatGeo(S, CROW_DRESS === 'cape'), coat = new THREE.Mesh(g, cm); coat.name = 'crow coat'; c.add(coat);
    const on = (th, y, out) => { const B = at(y, th); const r = B.r + 0.016 + out; return new THREE.Vector3(B.cx + Math.sin(th) * r, y, B.cz + Math.cos(th) * r); };
    if (CROW_DRESS === 'coat') {
    /* the lapels: silk facings laid on the coat from the collar down to the top button, wide at the top */
    const fm = mat(facing, 0.45, { side: THREE.DoubleSide });
    for (const sd of [-1, 1]) { const p = []; for (let j = 0; j <= 8; j++) { const y = 0.45 - j * 0.019, w = 0.3 * (1 - j / 8) + 0.03; const A = on(sd * 0.1, y, 0.007), B2 = on(sd * (0.1 + w), y, 0.007); if (sd < 0) p.push(B2, A); else p.push(A, B2); }
      const lg = new THREE.BufferGeometry().setFromPoints(p), li = []; for (let j = 0; j < 8; j++) li.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); lg.setIndex(li); lg.computeVertexNormals(); c.add(new THREE.Mesh(lg, fm)); }
    }
    /* no white collar (owner, 5 December 2026: "what is this white strip on the johncrows"): the neck leans forward, so a flat white ring round its base stuck out under the beak as a pale wedge.
       The coat's own colour closes the opening round the neck instead, so no gap shows and nothing white sits on the bird. */
    { const nk = Math.max(S.neck.y, 0.515), ring = new THREE.Mesh(new THREE.RingGeometry(S.neckR * 0.55, S.neckR + 0.012, 20), cm); ring.rotation.x = -Math.PI / 2; ring.scale.y = 0.88; ring.position.set(S.neck.x, nk + 0.004, S.neck.z); c.add(ring); }
    const brass = mat(0xd9b444, 0.3, { metalness: 0.8 });
    if (CROW_DRESS === 'coat') for (let i = 0; i < 3; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), brass); bt.position.copy(on(0, 0.37 - i * 0.065, 0.004)); c.add(bt); }
    else {   /* the cape's clasp: a brass boss at each front edge just under the collar, and a short chain between them across the breast */
      const ends = [-1, 1].map((sd) => { const B = at(0.45, sd * CAPE_OPEN), r = B.r + 0.02; return new THREE.Vector3(B.cx + Math.sin(sd * CAPE_OPEN) * r, 0.45, B.cz + Math.cos(sd * CAPE_OPEN) * r); });
      for (const e of ends) { const bs = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), brass); bs.scale.z = 0.6; bs.position.copy(e); c.add(bs); }
      const mid = ends[0].clone().add(ends[1]).multiplyScalar(0.5); mid.z += 0.008; mid.y -= 0.012; const curve = new THREE.QuadraticBezierCurve3(ends[0], mid, ends[1]);
      c.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0025, 5, false), brass)); }
    mendCrow(c, S);
  };
  /* a black silk top hat, sat on the crown of the head and tipped to one side (owner, 4 December 2026: "the hats should be tipping on their head") */
  const topHat = () => { const h = new THREE.Group(), hm = mat(0x111116, 0.45);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.029, 0.068, 16), hm); crown.position.y = 0.036; h.add(crown);
    const lid = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), hm); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.07; h.add(lid);
    const brim = new THREE.Mesh(new THREE.LatheGeometry([[0.026, 0.002], [0.043, 0.0], [0.053, 0.005], [0.055, 0.009], [0.051, 0.006], [0.028, 0.005]].map(([x, y]) => new THREE.Vector2(x, y)), 18), mat(0x111116, 0.45, { side: THREE.DoubleSide })); h.add(brim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0295, 0.0292, 0.014, 16, 1, true), mat(0x4a4a52, 0.5)); band.position.y = 0.011; h.add(band);
    return h; };
  const hatOn = (h, S, tip) => { h.position.set(S.crown.x - Math.sin(tip) * 0.012, S.crown.y - 0.022, S.crown.z - 0.006);   /* pushed down onto the crown and over toward the tipped side, so the low edge of the brim rests on the head */ h.rotation.set(-0.2, 0, tip); h.userData.rest = { y: h.position.y, z: h.position.z, rx: -0.2, rz: tip }; };
  const hats = [];
  /* two tall crows in black and, in front of them, the Little Crow in red (owner, 4 December 2026: "red one is hard to make out": it now stands at the front
     edge of the lid, larger than before, in a brighter red with black facings) */
  for (const [cx, cz, big, coat, facing, ry, tip] of [[-0.5, -0.1, 1.7, 0x1c2029, 0x050608, -0.75, 0.5], [0.5, -0.1, 1.7, 0x1c2029, 0x050608, -0.45, -0.45], [0.02, 0.16, 1.4, 0xd0372b, 0x0b0b0d, 0.05, 0.5]]) {
    const c = makeCrow({ dressed: true, trim: CROW_DRESS === 'coat' }); c.scale.setScalar(big); c.position.set(cx, 0.86, cz); c.rotation.y = ry;   /* turned toward the south pavement, where the tale is watched from */
    const h = topHat(); c.add(h); hats.push(h);
    whenCrow((S) => { dressCrow(c, S, coat, facing); hatOn(h, S, tip); });
    coffin.add(c); crows.push(c);
  }
  const hat = hats[2];   /* the Little Crow lifts his hat and nods: "Excuse me. Do you know Mr Brown?" */

  /* an overturned barrow with fruit and a lone shoe (the shoe is the thing you look at; it rolls and settles) */
  const shoe = new THREE.Group(); shoe.position.set(22, ROAD_Y, 1.5); g.add(shoe);
  /* a market barrow that the crowd knocked over (owner, 5 December 2026: "what is this": the old one had a solid tray floating over two sticks and a wheel lying a metre off).
     Built upright in its own frame, x toward the wheel, y up, z across, as a Jamaican market barrow was: a pressed-steel tray that is hollow, two wooden handles that run from the
     grips to the iron axle, the wheel hung between them on that axle, and two short legs under the grips. Then it is laid over on its side and let down until its lowest part rests on the road. */
  const barrow = new THREE.Group(), upright = new THREE.Group(), bwood = mat(0x8a6a44, 0.85), bmetal = mat(0x4a5a64, 0.55, { metalness: 0.45, side: THREE.DoubleSide }), bpaint = mat(0x2f3d46, 0.6, { metalness: 0.35, side: THREE.DoubleSide });
  const WR = 0.25, AX = 0.78, GR = -0.95;   /* wheel radius, the axle's x, the grips' x */
  const slope = Math.atan2(0.5 - WR, AX - GR);   /* the handles climb from the axle (at the wheel's height) to the grips */
  for (const sz of [-0.22, 0.22]) {
    const len = Math.hypot(AX - GR, 0.5 - WR), h = box(len, 0.05, 0.05, (AX + GR) / 2, (0.5 + WR) / 2, sz, bwood, upright); h.rotation.z = -slope;   /* a handle: from the axle up to the grip */
    box(0.14, 0.055, 0.055, GR - 0.05, 0.5 + 0.005, sz, bwood, upright).rotation.z = -slope;   /* the grip, a little thicker and beyond the end */
    box(0.04, 0.5, 0.04, GR + 0.1, 0.25, sz, bwood, upright);   /* a leg: it reaches the ground under the grips */
    box(0.04, 0.04, 0.12, GR + 0.1, 0.02, sz, bwood, upright);   /* its foot */
    box(0.06, 0.06, 0.05, AX, WR, sz, bmetal, upright);   /* the axle bracket where the handle ends */
  }
  box(0.04, 0.04, 0.5, AX, WR, 0, bmetal, upright);   /* the axle, through the wheel */
  { const tyre = new THREE.Mesh(new THREE.TorusGeometry(WR - 0.035, 0.035, 8, 20), mat(0x1c1c1e, 0.9)); tyre.position.set(AX, WR, 0); upright.add(tyre);   /* the tyre */
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(WR - 0.06, WR - 0.06, 0.05, 20), bmetal); rim.rotation.x = Math.PI / 2; rim.position.set(AX, WR, 0); upright.add(rim);   /* the steel disc */
    for (let i = 0; i < 4; i++) { const sp = box(WR * 2 - 0.1, 0.02, 0.025, AX, WR, 0, bmetal, upright); sp.rotation.z = i * Math.PI / 4; } }
  { const tray = new THREE.Group(), TX = 0.02, TY = 0.52;   /* the tray: a deep tapered pan, open at the top, with a rolled rim */
    const pg = new THREE.CylinderGeometry(0.5, 0.3, 0.3, 4, 1, true); pg.rotateY(Math.PI / 4); const pan = new THREE.Mesh(pg, bpaint); pan.scale.set(1.05, 1, 0.8);   /* the geometry is turned first so the stretch gives a rectangle, not a lozenge */
     pan.position.set(TX, TY, 0); tray.add(pan);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.34), bpaint); floor.position.set(TX, TY - 0.15, 0); tray.add(floor);
    const rimBar = (w, d, x, z) => box(w, 0.025, d, TX + x, TY + 0.15, z, bmetal, tray);
    const tw = 0.5 * 2 * Math.SQRT1_2 * 1.05, td = 0.5 * 2 * Math.SQRT1_2 * 0.8;   /* the top's length and width (a four-sided frustum is a diamond in plan, turned a quarter) */
    rimBar(tw, 0.03, 0, td / 2); rimBar(tw, 0.03, 0, -td / 2); rimBar(0.03, td, tw / 2, 0); rimBar(0.03, td, -tw / 2, 0);
    upright.add(tray);
    for (const sz of [-0.2, 0.2]) box(0.5, 0.03, 0.04, TX, TY - 0.17, sz, bwood, upright);   /* two cross-bearers under the tray, resting on the handles */
  }
  /* laid over on its side, nose a little down: tipped about its long axis, then let down so that its lowest point rests on the road */
  upright.rotation.x = 1.38; barrow.add(upright); barrow.rotation.y = 0.3; barrow.position.set(19.3, 0, -2.4); g.add(barrow);
  barrow.updateMatrixWorld(true); { const bb = new THREE.Box3().setFromObject(barrow); barrow.position.y = ROAD_Y - bb.min.y; barrow.updateMatrixWorld(true); }
  /* the oranges it spilled: out of the tray's mouth and along the road, each resting on the surface and touching its neighbour */
  { const mouth = new THREE.Vector3(0.02, 0.67, 0), up = new THREE.Vector3(0, 1, 0); upright.localToWorld(mouth); up.transformDirection(upright.matrixWorld); const dx0 = up.x, dz0 = up.z, dn = Math.hypot(dx0, dz0) || 1, OR = 0.085;   /* the tray's mouth, and the way it faces along the road */
    for (const [t, side] of [[0.25, 0.0], [0.45, -0.22], [0.5, 0.24], [0.8, 0.05], [0.95, -0.3], [1.25, 0.2], [1.5, -0.1]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(OR, 12, 9), mat(0xe08a1e, 0.8)); f.scale.y = 0.95; f.position.set(mouth.x + (dx0 * t - dz0 * side) / dn, 0.014 + OR * 0.95, mouth.z + (dz0 * t + dx0 * side) / dn); g.add(f); } }

  /* a small wheel's rut in dry road dust: a soft dark groove with pale pressed-up edges and a faint tread, drawn once and shared (owner's list, 4 December 2026: the old marks were thin dark strips) */
  let rut = null;
  const rutMat = () => { if (rut) return rut; const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const x = cv.getContext('2d');
    x.clearRect(0, 0, 512, 64);
    const edge = x.createLinearGradient(0, 0, 0, 64); edge.addColorStop(0, 'rgba(226,208,170,0)'); edge.addColorStop(0.16, 'rgba(226,208,170,0.55)'); edge.addColorStop(0.3, 'rgba(60,48,36,0.55)'); edge.addColorStop(0.5, 'rgba(40,32,24,0.75)'); edge.addColorStop(0.7, 'rgba(60,48,36,0.55)'); edge.addColorStop(0.84, 'rgba(226,208,170,0.55)'); edge.addColorStop(1, 'rgba(226,208,170,0)');
    x.fillStyle = edge; x.fillRect(0, 0, 512, 64);
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.15 + 0.3 * ((i * 37) % 10) / 10) + ')'; x.fillRect((i * 97) % 512, 18 + ((i * 53) % 28), 6 + (i % 4) * 5, 3); }   /* scuffs and gaps */
    x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(30,24,18,0.35)'; x.lineWidth = 2; for (let i = 0; i < 512; i += 14) { x.beginPath(); x.moveTo(i, 26); x.lineTo(i + 6, 32); x.lineTo(i, 38); x.stroke(); }   /* the tread */
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return (rut = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); };
  /* Chapter 4: wheel marks in the dust (one line, then three, then none) and, at dusk, three ordinary John Crows that settle on a shop roof */
  const tracks = new THREE.Group(); g.add(tracks); const strips = [];
  for (const [x0, len, zs] of [[8, 2, [0]], [10, 2, [-0.35, 0, 0.35]]]) for (const z of zs) { const pivot = new THREE.Group(); pivot.position.set(x0, ROAD_Y + 0.004, z); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.1), rutMat()); m.rotation.x = -Math.PI / 2; m.position.set(len / 2, 0, 0); m.renderOrder = 2; pivot.add(m); tracks.add(pivot); strips.push({ pivot, len }); }
  const duskCrows = [8.7, 9.9, 11.1].map((x, i) => { const c = new THREE.Group(), real = makeCrow({ dressed: true }), fl = makeFlier(); whenCrow((S) => mendCrow(real, S)); fl.visible = false; c.add(real, fl); c.userData.real = real; c.userData.fl = fl; c.position.set(x, 3.04, 4.7 + (i === 1 ? 0.1 : 0));   /* on the awning of the fifth shop, south side */ c.rotation.y = Math.PI + (i - 1) * 0.35; c.visible = false; g.add(c); return c; });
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
      { const up = sstep(0.55, 0.62, k) - sstep(0.74, 0.8, k), R = hat.userData.rest; crows[2].rotation.x = 0.14 * up;   /* the hat comes up off the head and forward, brim to you, while he bows; then back on */
        if (R) { hat.position.y = R.y + 0.13 * up; hat.position.z = R.z + 0.07 * up; hat.rotation.x = R.rx + 0.9 * up; hat.rotation.z = R.rz * (1 - up); } } },
    tracks: (k) => { for (const t of strips) t.pivot.scale.x = Math.max(0.001, Math.min(1, k * 1.6 - (t.len > 1 && t.pivot.position.x > 9 ? 0.5 : 0))); },
    dusk: (k) => { duskCrows.forEach((c, i) => {
      /* each bird glides down in wide rings behind the roof (never toward the camera), banked into the turn with its wings in a shallow V, then flares,
         beats twice and lands, and the perched bird takes its place; the group c stays on the roof, the flier moves round it */
      const t = Math.max(0, Math.min(1, (k - i * 0.15) * 2.0)), fl = c.userData.fl, u = 1 - t, R = 0.15 + 5.5 * u * u, a = i * 2.1 + u * Math.PI * 3.2;
      c.visible = t > 0.001; fl.visible = t < 0.999; c.userData.real.visible = t >= 0.999;
      fl.position.set(Math.sin(a) * R, 0.05 + 4.5 * u * u + 0.4 * u, -(1 - Math.cos(a)) * R * 0.7);   /* in the group's own frame: the group faces the camera, so -z is behind the roof */
      const da = -Math.PI * 3.2, vx = Math.cos(a) * R * da, vz = -Math.sin(a) * R * 0.7 * da;   /* the way it is flying (sign of da: the rings close as u falls) */
      const land = Math.max(0, (t - 0.86) / 0.14), head = Math.atan2(-vx, -vz);
      fl.rotation.set(0, 0, 0); fl.rotation.y = head * (1 - land); fl.rotateZ(-0.35 * u * (1 - land)); fl.rotateX(-0.5 * land);   /* banked in the turn, nose up in the flare */
      const beat = land > 0 ? Math.sin(land * Math.PI * 4) * 0.6 : Math.sin(t * 23 + i) * 0.05, wl = fl.getObjectByName('wingL'), wr = fl.getObjectByName('wingR');
      if (wl) wl.rotation.z = 0.2 + beat + land * 0.5; if (wr) wr.rotation.z = 0.2 + beat + land * 0.5;
      if (i === 1) c.rotation.y = Math.PI + 1.3 * (1 - Math.max(0, Math.min(1, (k - 0.66) * 3)));   /* the middle one looks along the roof, then turns its whole body to look at you */
    }); },
    shoe: (k) => { shoe.position.x = 21 + 1.2 * Math.min(1, k * 1.2); shoe.rotation.y = k * 5 * (1 - k); shoe.rotation.z = Math.sin(k * Math.PI * 3) * 0.7 * (1 - k); },
  };
  reveal.shoe(0); reveal.tracks(0); reveal.dusk(0);
  const spots = { RW, start: [-31, 0], parade: [27, 0], shoe: [21.6, 1.5], winnie3: [29, 1.5], tracks: [10, 1.6] };
  /* the still street (shop rows, cars, trees, kerbs, railings) is merged into a few meshes: Parade drew about 790 pieces from the start and a phone struggled.
     Everything that moves or is shown later stays apart; the checks that read each piece's own shape (?test=...) and ?nobatch turn this off. */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [coffin, crowdRoot, shoe, tracks, dog, ...duskCrows, ...litter.map((l) => l.m)]); }
  return { group: g, ground, WALLS, spots, reveal, coffin, crowdRoot, shoe, litter, dog };
}
