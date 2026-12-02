/* Downtown Kingston, Chapter 3 ("The Chase"): a long road between shop fronts, running east to Parade, a wide square. A first stand-in built from
   boxes: NOT modelled on King Street, Orange Street, Beckford Street or Parade as they were in 1970 (CLAUDE.md rule 3); docs/games/mr-brown.md lists
   that as work to do. No shop names, no slogans, nothing political. x east, z south, y up.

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

const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildParade(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [32, 18], [201, 179, 137]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(72, 8), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [18, 2], [74, 74, 78]), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(-4, 0.012, 0); g.add(road);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 26), new THREE.MeshStandardMaterial({ map: groundTex('gravel', [6, 7], [211, 194, 155]), roughness: 1 })); sq.rotation.x = -Math.PI / 2; sq.position.set(31, 0.014, 0); g.add(sq);   /* Parade: a wide open square at the east end */
  box(72, 0.18, 0.4, -4, 0.09, -4.2, mat(0xb8b2a4)); box(72, 0.18, 0.4, -4, 0.09, 4.2, mat(0xb8b2a4));   /* kerbs */
  const zinc = weatherZinc({ tint: [158, 162, 158], rust: 0.45, seed: 4 }), cols = [0xf0e6c8, 0xe2d3b0, 0xd2dcc6, 0xe8d6ae, 0xdccab8], shut = mat(0x3f7a4f), awn = [0xb0362e, 0x46557a, 0xc8a24a, 0x56805a];
  /* shop fronts: two rows of low buildings, each with a shutter door, an awning and a zinc roof */
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const x = -36 + i * 9.5, z = side * 8.6, w = 9;
    const sb = box(w, 4.2, 6.5, x, 2.1, z, buildingMat('plaster', { tint: cols[(i + (side > 0 ? 2 : 0)) % cols.length] })); sb.geometry = worldUV(sb.geometry, 2.4); wall(x - w / 2, z - 3.25, x + w / 2, z + 3.25);
    const r = box(w + 0.5, 0.2, 7.2, x, 4.3, z, zinc); r.rotation.x = side * 0.05; r.geometry = roofUV(r.geometry, 0.8, 1.2);
    const fz = z - side * 3.25;   /* the face toward the road */
    const ry = side > 0 ? Math.PI : 0, sh = rollShutter(3.2, 2.5, [1, 0.55, 1, 0.8, 1, 0.4, 1][i % 7]); sh.position.set(x - 1.6, 1.25 + 0.0, fz - side * 0.12); sh.rotation.y = ry; g.add(sh);   /* a ribbed metal roll shutter, some half up */
    const k2 = i * 2 + (side > 0 ? 1 : 0), TRADES = ['DRY GOODS', 'HARDWARE', 'BARBER', 'BAKERY', 'TAILOR', 'SHOE REPAIR', 'GROCERY', 'PHARMACY', 'WATCH REPAIR', 'HABERDASHERY', 'FURNITURE', 'PATTY SHOP', 'RECORDS', 'FISH & MEAT'];
    const sg = tradeSign(3.4, 0.6, [0xd9c27a, 0x9fb9a6, 0xc98a7a, 0x8fa6c4, 0xe6dcc0][k2 % 5], TRADES[k2 % TRADES.length]); sg.position.set(x - 1.6, 3.6, fz - side * 0.06); sg.rotation.y = ry; g.add(sg);   /* a painted sign naming the trade only: no business names are invented, no real brands */
    const aw = zincAwning(4.2, 1.3, awn[(i + (side > 0 ? 1 : 0)) % awn.length], zinc); aw.position.set(x - 1.6, 3.05, fz); aw.rotation.y = ry; g.add(aw);   /* a corrugated zinc awning on brackets with a painted fascia */
    box(0.1, 2.78, 0.1, x - 3.6, 1.39, fz - side * 1.2, mat(0x5b4a38)); box(0.1, 2.78, 0.1, x + 0.4, 1.39, fz - side * 1.2, mat(0x5b4a38));   /* awning posts */
    const sw = (i + (side > 0 ? 1 : 0)) % 2 ? shopWindow(2.0, 1.3) : louvreWindow(1.6, 1.1, { frame: 0x3f6b4a }); sw.position.set(x + 2.4, 1.6, fz - side * 0.08); sw.rotation.y = ry; g.add(sw);
  }
  /* utility poles with wires along both sides of the road (outside the kerb) */
  for (const [side, xs] of [[-1, [-31.5, -12.5, 6.5, 25.5]], [1, [-22, -3, 16, 31]]]) {
    const poles = xs.map((px) => { const pl = utilityPole(9); pl.position.set(px, 0, side * 4.75); g.add(pl); wall(px - 0.2, side * 4.75 - 0.2, px + 0.2, side * 4.75 + 0.2); pl.updateMatrixWorld(true); return pl; });
    for (let k = 0; k < poles.length - 1; k++) for (let w = 0; w < 3; w++) wire(g, poles[k].localToWorld(poles[k].userData.pts[w].clone()), poles[k + 1].localToWorld(poles[k + 1].userData.pts[w].clone()), 0.5);
  }
  /* trees in Parade, from the shared engine: shade trees and palms round the square (which trees stood there in 1970 is still to be checked) */
  for (const [x, z, seed] of [[29.5, -10.8, 2], [38, -9, 4], [38, 9, 6], [29.5, 10.8, 8]]) { const t = seed % 4 === 2 ? planeTree(7, seed) : palm(8.5, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  /* parked cars of 1970: a Ford Anglia, a Mini and a Morris Minor, all British cars still common in Jamaica then (engine/cars.js: the real model is swapped in when it
     has loaded; `?nocarmodels` to compare). Parked at the kerbs, clear of the middle of the road where people run. Which cars stood on these streets is still to check. */
  for (const [model, x, z, ry, colour] of [['fordAnglia', -17, 2.95, Math.PI, 0x6b8f9a], ['mini', 3, -2.95, 0, 0x9c2f2a], ['morrisMinor', -8, -2.95, 0, 0x4a5b3f], ['mini', -2.5, 2.95, Math.PI, 0xd8cfae]]) {
    const c = car(model, { colour }); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); wall(x - 2.3, z - 1.0, x + 2.3, z + 1.0);
  }
  /* Cecil's bicycle on the road in Chapter 4, by where he stands (a real roadster model, CC BY) */
  bikeHolder(g, 12.9, -3.5, Math.PI / 2); wall(12.0, -3.75, 13.8, -3.25);
  /* a bench and two lamp posts in Parade */
  const wood = mat(0x7a5c3a); box(2.4, 0.1, 0.5, 33, 0.5, -6, wood); box(2.4, 0.5, 0.08, 33, 0.8, -6.3, wood); box(0.1, 0.5, 0.45, 32, 0.25, -6, wood); box(0.1, 0.5, 0.45, 34, 0.25, -6, wood); wall(31.8, -6.5, 34.2, -5.5);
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
  const shoe = new THREE.Group(); shoe.position.set(22, 0, 1.5); g.add(shoe);
  const barrow = new THREE.Group(), bwood = mat(0x7a5c3a), bmetal = mat(0x3d4a52, 0.5, { metalness: 0.5 });   /* an upturned market barrow: a deep tray, two long handles, two legs and an iron-tyred wheel */
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.34, 4, 1), bmetal); tray.rotation.y = Math.PI / 4; tray.scale.set(1.0, 1, 0.78); tray.position.set(0.05, 0.52, 0); barrow.add(tray);
  for (const sz of [-0.2, 0.2]) { box(1.5, 0.045, 0.045, -0.55, 0.34, sz, bwood, barrow); box(0.05, 0.34, 0.05, -1.25, 0.17, sz, bwood, barrow); }
  const bw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 18), mat(0x1c1c1e)); bw.position.set(0.78, 0.23, 0); barrow.add(bw);
  box(0.04, 0.04, 0.44, 0.78, 0.23, 0, bmetal, barrow);
  barrow.rotation.y = 0.5; barrow.position.set(19.3, 0, -2.4); g.add(barrow);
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
  const drop = (m, x, z, ry = 0) => { m.position.set(x, m.position.y, z); m.rotation.y = ry; m.visible = false; g.add(m); litter.push({ m, x }); };
  for (const [x, z, ry] of [[24, -1.4, 0.4], [23.6, 2.7, 2.0], [17.5, -0.4, 4.1], [14.2, 1.1, 1.2], [11.6, -2.3, 5.2], [9.4, 2.6, 0.2]]) { drop(shoeMesh([0x4a3322, 0x1c1a18, 0x6b3a22][Math.round(x) % 3]), x, z, ry); }
  for (const [x, z] of [[18.6, 1.8], [12.8, -1.7]]) { const hat = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 16), mat(0x8a7a5a)); brim.position.y = 0.01; hat.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 14), mat(0x8a7a5a)); crown.position.y = 0.08; hat.add(crown); drop(hat, x, z); }
  { const bag = new THREE.Group(); box(0.3, 0.2, 0.1, 0, 0.1, 0, mat(0x6a2a2a, 0.7), bag); const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 14, Math.PI), mat(0x3a1a12)); hdl.position.y = 0.2; bag.add(hdl); box(0.31, 0.02, 0.105, 0, 0.17, 0, mat(0x4a1c1c, 0.7), bag); drop(bag, 15.8, -1.2, 0.8); }
  for (const [x, z] of [[19.2, -1.9], [19.5, -1.5], [19.8, -2.0]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe08a1e, 0.8)); o.scale.y = 0.95; o.position.y = 0.09; drop(o, x, z); }
  const crowdRoot = new THREE.Group(); g.add(crowdRoot);   /* the game puts the running crowd in here */
  const reveal = {
    tale: (k) => { coffin.visible = k > 0.01 && k < 0.995; coffin.position.set(24 - 16 * k, 0, -0.4); coffin.rotation.y = 0; for (const w of wheels) w.rotation.y = -k * 28;
      { const hd = crows[2].getObjectByName('head'); if (hd) hd.rotation.z = Math.sin(k * Math.PI * 3) * 0.3; } hat.visible = k < 0.55 || k > 0.8; },
    tracks: (k) => { for (const t of strips) t.pivot.scale.x = Math.max(0.001, Math.min(1, k * 1.6 - (t.len > 1 && t.pivot.position.x > 9 ? 0.5 : 0))); },
    dusk: (k) => { duskCrows.forEach((c, i) => { const t = Math.max(0, Math.min(1, (k - i * 0.18) * 2.2)); c.visible = t > 0.001; c.position.y = 3.04 + (1 - t) * 2.2; c.userData.fl.visible = t < 0.999; c.userData.real.visible = t >= 0.999; const wl = c.getObjectByName('wingL'), wr = c.getObjectByName('wingR'), fl = Math.sin(t * Math.PI * 6) * (1 - t) * 0.9; if (wl) wl.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; if (wr) wr.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; if (i === 1) c.rotation.y = Math.PI + 1.3 * (1 - Math.max(0, Math.min(1, (k - 0.6) * 3)));   /* the middle one looks along the roof, then turns its whole body to look at you */ }); },
    shoe: (k) => { shoe.position.x = 21 + 1.2 * Math.min(1, k * 1.2); shoe.rotation.y = k * 5 * (1 - k); shoe.rotation.z = Math.sin(k * Math.PI * 3) * 0.7 * (1 - k); },
  };
  reveal.shoe(0); reveal.tracks(0); reveal.dusk(0);
  const spots = { start: [-31, 0], parade: [27, 0], shoe: [21.6, 1.5], winnie3: [29, 1.5], tracks: [10, 1.6] };
  return { group: g, ground, WALLS, spots, reveal, coffin, crowdRoot, shoe, litter };
}
