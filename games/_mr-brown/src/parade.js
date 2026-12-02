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
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid } from './details.js';
import { car } from '../../../engine/cars.js';
import { makeCrow } from './yard.js';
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
    const sg = shopSign(3.4, 0.55, [0xd9c27a, 0x9fb9a6, 0xc98a7a, 0x8fa6c4][(i + (side > 0 ? 1 : 0)) % 4]); sg.position.set(x - 1.6, 3.6, fz - side * 0.06); sg.rotation.y = ry; g.add(sg);   /* a blank painted sign board: no shop names are invented */
    const a = box(4.2, 0.12, 1.3, x - 1.6, 2.9, fz - side * 0.62, mat(awn[(i + (side > 0 ? 1 : 0)) % awn.length])); a.rotation.x = side * 0.16;
    box(0.12, 2.9, 0.12, x - 3.6, 1.45, fz - side * 1.2, mat(0x5b4a38)); box(0.12, 2.9, 0.12, x + 0.4, 1.45, fz - side * 1.2, mat(0x5b4a38));   /* awning posts */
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
  box(1.6, 0.06, 0.6, 0, 0.3, 0, mat(0x2a2420, 0.8), coffin);   /* the frame the three wheels carry */
  const wheels = [];
  for (const [wx, wz] of [[0.75, 0.38], [-0.75, 0.38], [-0.75, -0.38]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 18), mat(0x1c1c1e, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.26, wz); coffin.add(w); wheels.push(w);
    for (const [sx, sz] of [[0.5, 0.05], [0.05, 0.5]]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.12, sz), mat(0x8a8478, 0.7)); w.add(sp); }   /* spokes, so the turning shows */
  }
  box(0.1, 0.1, 0.1, 0.75, 0.26, 0, mat(0x1c1c1e), coffin);   /* the front wheel's axle, so a lone wheel is held */
  const crows = [];
  for (const [cx, big, coat] of [[-0.55, 1, 0x1f2430], [0.55, 1, 0x1f2430], [0, 0.7, 0xb0362e]]) {
    const c = makeCrow(); c.scale.setScalar(big); c.position.set(cx, 0.86, 0); c.rotation.y = -Math.PI / 2;   /* facing the way the coffin rolls, west (-x) */
    { const cm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(coat, 0.85)); cm.scale.set(0.85, 0.8, 1.0); cm.position.set(0, 0.27, 0.0); c.add(cm); }   /* the coat, round the body (the bird's head, bill and feet show) */
    coffin.add(c); crows.push(c);
  }
  /* the Little Crow (red coat, in the middle) takes off its hat and nods, the others turn to look */
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 12), mat(0x14141a)); hat.position.set(0, 0.7, 0.2); crows[2].add(hat);

  /* an overturned barrow with fruit and a lone shoe (the shoe is the thing you look at; it rolls and settles) */
  const shoe = new THREE.Group(); const sole = box(0.3, 0.05, 0.12, 0, 0.025, 0, mat(0x2a2018), shoe); box(0.22, 0.1, 0.11, -0.03, 0.1, 0, mat(0x4a3322), shoe); shoe.position.set(22, 0, 1.5); g.add(shoe);
  const barrow = new THREE.Group(); box(1.1, 0.5, 0.7, 0, 0.35, 0, mat(0x7a5c3a), barrow); const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), mat(0x1c1c1e)); bw.rotation.x = Math.PI / 2; bw.position.set(0.7, 0.22, 0); barrow.add(bw);
  barrow.rotation.z = 0.3; barrow.position.set(19.5, 0, -2.4); g.add(barrow);
  for (const [fx, fz] of [[20.6, -1.6], [20.9, -2.1], [21.3, -1.7]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe08a1e, 0.8)); f.scale.y = 0.95; f.position.set(fx, 0.09, fz); g.add(f); }

  /* Chapter 4: wheel marks in the dust (one line, then three, then none) and, at dusk, three ordinary John Crows that settle on a shop roof */
  const tracks = new THREE.Group(); g.add(tracks); const strips = [];
  for (const [x0, len, zs] of [[8, 2, [0]], [10, 2, [-0.35, 0, 0.35]]]) for (const z of zs) { const pivot = new THREE.Group(); pivot.position.set(x0, 0.02, z); const m = box(len, 0.01, 0.07, len / 2, 0, 0, mat(0x2a2926, 1), pivot); tracks.add(pivot); strips.push({ pivot, len }); }
  const duskCrows = [8.7, 9.9, 11.1].map((x, i) => { const c = makeCrow(); c.position.set(x, 3.04, 4.7 + (i === 1 ? 0.1 : 0));   /* on the awning of the fifth shop, south side */ c.rotation.y = Math.PI + (i - 1) * 0.35; c.visible = false; g.add(c); return c; });
  /* what the crowd drops as it runs past (shoes, hats, a bag, oranges): hidden until the Surge, then left on the road */
  const litter = [];
  const drop = (m, x, z, ry = 0) => { m.position.set(x, m.position.y, z); m.rotation.y = ry; m.visible = false; g.add(m); litter.push({ m, x }); };
  for (const [x, z, ry] of [[24, -1.4, 0.4], [21, 2.2, 2.0], [17.5, -0.4, 4.1], [14.2, 1.1, 1.2], [11.6, -2.3, 5.2], [9.4, 2.6, 0.2]]) { const sh = new THREE.Group(); box(0.3, 0.05, 0.12, 0, 0.025, 0, mat(0x2a2018), sh); box(0.22, 0.1, 0.11, -0.03, 0.1, 0, mat(0x4a3322), sh); drop(sh, x, z, ry); }
  for (const [x, z] of [[18.6, 1.8], [12.8, -1.7]]) { const hat = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 16), mat(0x8a7a5a)); brim.position.y = 0.01; hat.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 14), mat(0x8a7a5a)); crown.position.y = 0.08; hat.add(crown); drop(hat, x, z); }
  { const bag = new THREE.Group(); box(0.3, 0.2, 0.1, 0, 0.1, 0, mat(0x6a2a2a), bag); drop(bag, 15.8, -1.2, 0.8); }
  for (const [x, z] of [[19.2, -1.9], [19.5, -1.5], [19.8, -2.0]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe08a1e, 0.8)); o.scale.y = 0.95; o.position.y = 0.09; drop(o, x, z); }
  const crowdRoot = new THREE.Group(); g.add(crowdRoot);   /* the game puts the running crowd in here */
  const reveal = {
    tale: (k) => { coffin.visible = k > 0.01 && k < 0.995; coffin.position.set(24 - 16 * k, 0, -0.4); coffin.rotation.y = 0; for (const w of wheels) w.rotation.y = -k * 28;
      { const hd = crows[2].getObjectByName('head'); if (hd) hd.rotation.z = Math.sin(k * Math.PI * 3) * 0.3; } hat.visible = k < 0.55 || k > 0.8; },
    tracks: (k) => { for (const t of strips) t.pivot.scale.x = Math.max(0.001, Math.min(1, k * 1.6 - (t.len > 1 && t.pivot.position.x > 9 ? 0.5 : 0))); },
    dusk: (k) => { duskCrows.forEach((c, i) => { const t = Math.max(0, Math.min(1, (k - i * 0.18) * 2.2)); c.visible = t > 0.001; c.position.y = 3.04 + (1 - t) * 2.2; const wl = c.getObjectByName('wingL'), wr = c.getObjectByName('wingR'), fl = Math.sin(t * Math.PI * 6) * (1 - t) * 0.9; if (wl) wl.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; if (wr) wr.rotation.z = (t < 1 ? -0.15 : -1.25) + fl; const h = c.getObjectByName('head'); if (h) h.rotation.y = i === 1 ? Math.max(0, k - 0.6) * -4.5 : 0; }); },
    shoe: (k) => { shoe.position.x = 21 + 1.2 * Math.min(1, k * 1.2); shoe.rotation.y = k * 5 * (1 - k); shoe.rotation.z = Math.sin(k * Math.PI * 3) * 0.7 * (1 - k); },
  };
  reveal.shoe(0); reveal.tracks(0); reveal.dusk(0);
  const spots = { start: [-31, 0], parade: [27, 0], shoe: [21.6, 1.5], winnie3: [29, 1.5], tracks: [10, 1.6] };
  return { group: g, ground, WALLS, spots, reveal, coffin, crowdRoot, shoe, litter };
}
