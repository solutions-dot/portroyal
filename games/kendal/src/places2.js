/* games/kendal/src/places2.js: the 1957 places: Kingston Railway Station, the inside of a wooden coach, a beach at Montego Bay,
   the crash site at night and at dawn, and the memorial at Kendal today. */
import * as THREE from 'three';
import { createSea } from '../../../engine/sea.js';
import { propWall } from '../../../engine/placement.js';
import { flutter } from '../../../engine/cloth-wind.js';
import { rumbaBox } from '../../../engine/instruments.js';
import { makeDoor } from '../../../engine/door.js';
import { T, std, solid, flat, glow, mesh, box, cyl, plane, grp, rng, cv, grain } from './gfx.js';
import { rails, railsCurve, woodCoach, dieselLoco, platform, TM } from './trains.js';
import { palm, tree, banana, bush, flowers, boardHouse, hillRing, scatter, crate, hamper, suitcase, sack, bucket, bench, pole, lampPost, torch, lantern, signBoard, standpipe, truck, PM } from './props.js';
import { ENV, stationBase, groundPlane, makeRig, TRACK_Y } from './common.js';
import { person, extra, crowd57, villagers, walkers, LOOKS } from './cast.js';
import { roadStrip } from './places1.js';
import { buildMonument, pavers } from './monument.js';

const PI = Math.PI;
const free = (walls) => (e) => !walls.some((w) => e.x > w[0] - 0.4 && e.x < w[2] + 0.4 && e.z > w[1] - 0.4 && e.z < w[3] + 0.4);

/* ============ chapter 4: Kingston Railway Station, Sunday morning ============ */
export function buildKingston57() {
  const g = grp(), walls = [], people = [], extras = [];
  stationBase(g, { x0: -80, x1: 50, zc: -3, zBack: 14, ground: [78, 108, 56] });
  /* the long platform roof, on iron posts */
  const zt = T.zinc([140, 146, 142]).clone(); zt.needsUpdate = true; zt.repeat.set(30, 3);
  const roof = box(96, 0.12, 12, std(zt, 0.8), 0, 4.1, 4.2, g); roof.rotation.x = -0.05;
  for (let x = -44; x <= 46; x += 8) { box(0.22, 4.1, 0.22, solid(0x34403a, 0.8), x, 2.05, 9.3, g); box(0.18, 0.18, 12, solid(0x34403a, 0.8), x, 3.95, 4.2, g); }
  walls.push(...[-44, -36, -28, -20, -12, -4, 4, 12, 20, 28, 36, 44].map((x) => [x - 0.3, 9.0, x + 0.3, 9.6]));
  /* the station building, as the Jamaica National Heritage Trust describes it ("constructed of brick with prominent arcades on both levels of the east entrance end",
     sash windows on both floors, cast-iron brackets under the roof overhang on the trackside) and the photograph "Kingston Railway Station 2007" (Wikimedia Commons) shows
     it: a long two-storey range of red brick with square-headed doors and windows, and at the east end a pale plastered pavilion with round arches on both floors.
     It used to be cream plaster with arches all along (18 November 2026). The number of doors and the pavilion's size are read from the photograph, not measured. */
  const wall = std(T.brick([146, 72, 52]).clone(), 0.95); wall.map.repeat.set(72, 6.2); wall.map.needsUpdate = true;
  const hall = box(86, 7.5, 9, wall, -7, 3.75, 18.5, g); walls.push([-50, 14, 50, 23]);
  { const pl = solid(0xe4ddc8, 0.9), tr = solid(0xf0eadb, 0.85), dk = new THREE.MeshBasicMaterial({ color: 0x1e1814 }), px = 43, pw = 14, pd = 10.4, ph = 8.4;
    box(pw, ph, pd, pl, px, ph / 2, 18.3, g); box(pw + 0.4, 0.3, pd + 0.4, tr, px, 3.95, 18.3, g); box(pw + 0.6, 0.35, pd + 0.6, tr, px, ph + 0.05, 18.3, g);   /* the pavilion, with a band between the floors and a cornice */
    const arcade = (cx, cz, ry, n, span) => { for (let i = 0; i < n; i++) { const off = -span / 2 + span * (i + 0.5) / n; for (const [y0, sp] of [[0, 2.6], [4.1, 6.3]]) { const r0 = 0.95, gx = cx + Math.cos(ry) * off, gz = cz - Math.sin(ry) * off;
        const sh = new THREE.Shape(); sh.moveTo(-r0, 0); sh.lineTo(-r0, sp - y0); sh.absarc(0, sp - y0, r0, PI, 0, true); sh.lineTo(r0, 0); sh.lineTo(-r0, 0);
        const a = mesh(new THREE.ShapeGeometry(sh, 14), dk, gx, y0 + 0.05, gz, g); a.rotation.y = ry;   /* the dark loggia behind the arch */
        const ring = mesh(new THREE.TorusGeometry(r0 + 0.08, 0.09, 5, 16, PI), tr, gx, sp + 0.05, gz, g); ring.rotation.y = ry; ring.scale.z = 0.5; } } };
    arcade(px, 18.3 - pd / 2 - 0.01, PI, 4, pw - 1.6);   /* four arches a floor on the trackside face */
    arcade(px + pw / 2 + 0.01, 18.3, -PI / 2, 3, pd - 2);   /* and three on the east end, the entrance */
    const rf = std(T.zinc([150, 70, 52], [6, 2]).clone(), 0.85); for (const s of [-1, 1]) { const r = box(pw + 1.2, 0.12, pd / 2 + 1.1, rf, px, ph + 0.9, 18.3 + s * (pd / 4 + 0.3), g); r.rotation.x = s * 0.36; } }   /* a hipped red roof */
  const arch = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  const fan = new THREE.MeshBasicMaterial({ color: 0x24323a }), archF = solid(0xe8dcc0, 0.8);
  for (let x = -42; x <= 30; x += 7) {   /* in each square-headed doorway of the brick range a pair of half-glazed timber doors (engine/door.js) and a glass fanlight above, under a plain lintel; a sash window above on the upper floor */
    const dr = makeDoor({ w: 2.2, h: 3.0, kind: 'glazed', leaves: 2, color: 0x4a3626, frame: 0xe8dcc0, glass: 0x24323a }); dr.position.set(x, 0, 14.0); dr.rotation.y = PI; g.add(dr);
    box(2.2, 0.55, 0.06, fan, x, 3.3, 13.98, g); box(2.6, 0.22, 0.2, archF, x, 3.7, 13.93, g); box(0.12, 0.6, 0.1, archF, x, 3.3, 13.95, g);   /* the fanlight, its bar and the stone lintel */
    for (const wx of [x, x + 3.5]) { if (Math.abs(wx) < 5 || Math.abs(wx - 14) < 1.5) continue;   /* none behind the name board or the clock */
      box(1.1, 1.7, 0.08, fan, wx, 5.5, 13.98, g); box(1.3, 0.14, 0.18, archF, wx, 4.6, 13.93, g); box(1.3, 0.16, 0.18, archF, wx, 6.42, 13.93, g); box(1.1, 0.06, 0.06, archF, wx, 5.5, 13.95, g); }   /* sash windows on the upper floor, with sill, head and meeting rail */ }
  const sg = signBoard('KINGSTON', 9, 1.3, { bg: '#244a3a', fg: '#f4ecd0', font: '700 58px Georgia, serif' }); sg.position.set(0, 6.4, 13.9); g.add(sg);
  { const s2 = signBoard('KINGSTON', 5.2, 0.75, { bg: '#244a3a', fg: '#f4ecd0', font: '700 58px Georgia, serif' }); s2.position.set(0, 4.3, 13.9); g.add(s2); }   /* and a name board under the platform roof, where travellers can read it: the high one is hidden by the roof from most of the platform */
  const ck = mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({ map: T.clock(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 14, 5.8, 13.8, g);
  for (let x = -30; x <= 40; x += 14) { const lp = lampPost(3.4, false); lp.position.set(x, 0, 10.4); g.add(lp); }
  for (const [x, z] of [[-14, 10.5], [26, 10.5]]) { const b = bench(2.4); b.position.set(x, 0, z); b.rotation.y = PI; g.add(b); }
  /* the train: twelve wooden coaches and two diesel engines, facing west (toward the front, far away in the haze) */
  const train = grp(g, 0, 0, -3), coaches = [];
  for (let i = 0; i < 12; i++) { const c = woodCoach(12 - i); c.position.x = 33 - i * 11.8; train.add(c); coaches.push(c); }
  const dA = dieselLoco(); dA.position.x = 33 - 11 * 11.8 - 5.5 - 0.8 - 6.7 - 0.4; train.add(dA); const dB = dieselLoco(); dB.position.x = dA.position.x - 14.2; train.add(dB);
  train.userData.wheels = [...coaches, dA, dB].flatMap((v) => v.userData.wheels);
  walls.push([-140, -4.8, 41, -1.1]);
  /* vendors and baggage */
  const stall = grp(g, 16, 0, 9); box(2.6, 0.9, 0.9, TM.wood, 0, 0.45, 0, stall); const roofS = box(3.0, 0.08, 1.4, solid(0xd8a030, 0.9), 0, 2.2, 0, stall); roofS.rotation.x = 0.1; for (const x of [-1.4, 1.4]) box(0.08, 2.2, 0.08, TM.woodDark, x, 1.1, 0.5, stall); for (let i = 0; i < 4; i++) { const h = hamper(); h.position.set(-0.9 + i * 0.6, 0.9, 0); stall.add(h); } walls.push([14.6, 8.4, 17.4, 9.6]);
  for (const [x, z, k] of [[-10, 3.2, 0], [-8.8, 3.6, 1], [6, 8, 2], [22, 2, 0], [27, 3, 1], [36, 2.4, 2]]) {
    const o = k === 0 ? hamper() : k === 1 ? suitcase() : sack();
    o.position.set(x, 0, z); o.rotation.y = x; g.add(o);
    propWall(o, walls);   /* its turned footprint and your width: a fixed 0.45 m box missed the corners of a turned hamper */
  }
  scatter(g, (i) => (i % 3 ? palm(7 + (i % 4), i) : tree(6, i)), 60, [-150, -70, 150, -8], [[-150, -9, 150, -1]], 22);   /* the town and fields beyond the track */
  g.add(hillRing(200, 14, 80, { seed: 31 }));
  people.push(person('gran', 'gran', 'Gran', -4, 5.6, 0.5, { h: 1.7, props: [['RightHand', 'hamper']] }));
  people.push(person('lloyd', 'lloyd', 'Lloyd', -1.8, 4.6, -0.6, { h: 1.3, anim: 'Wave' }));
  people.push(person('ezra', 'ezra57', 'Mass Ezra', 9, 9.6, PI * 1.1, { h: 1.8 }));
  people.push(person('guard', 'guard57', 'Mr. Ellis', 3, 1.2, 0, { h: 1.8, path: [[3, 1.2], [22, 1.2]] }));
  people.push(person('pearl', 'vendor', 'Miss Pearl', 16, 7.6, PI, { h: 1.7 }));
  /* the platform crowd: 26 and 6, not 34 and 8, for phones (owner, 16 December 2026: "where the scenes are people heavy, we can cut a few characters") */
  extras.push(...walkers(crowd57(26, 57, [-26, 1.4, 44, 8.6], { faceZ: PI * 0.8 }).filter(free(walls)), 8, [-30, 1.4, 44, 8.6], 0.35, 9));
  extras.push(...crowd57(6, 71, [-50, 1.6, -28, 8], { faceZ: -PI / 2 }).filter(free(walls)));
  return { id: 'kingston57', group: g, walls, bounds: { x0: -52, x1: 44, z0: 0.2, z1: 8.6 }, start: { x: -22, z: 5, yaw: -PI / 2 + 0.4 }, people, extras, env: ENV.morning, train, coaches, diesels: [dA, dB],
    titleView: { x: 46, y: 0.5, z: -10, yaw: PI / 2 + 0.52, pitch: 0.02 }, spots: { board: [35.4, 0.5], coachEnd: [39.5, -3] }, tick: () => {} };
}

/* ============ the inside of a wooden coach: seven rows of benches, an aisle, windows both sides, a rig of scenery passing outside ============ */
export function buildCoach() {
  const g = grp(), walls = [], people = [], extras = []; const L = 10.4, W = 2.5;
  const rig = makeRig('coast'); rig.group.position.y = TRACK_Y - 0.1; g.add(rig.group);
  const wallM = std(T.plank([110, 60, 46], 18, [L / 1.2, 1], true), 0.9), wood = std(T.plank([118, 82, 54], 6, [L / 1.5, 1]), 0.9), ceil = std(T.plank([196, 176, 140], 24, [L / 1.5, 1], true), 0.95, { side: THREE.DoubleSide }), seatM = solid(0x7a5632, 0.85), dark = solid(0x2f2218, 0.9);
  box(L, 0.1, W, wood, 0, -0.05, 0, g);
  for (const s of [-1, 1]) { box(L, 0.95, 0.1, wallM, 0, 0.475, s * W / 2, g); box(L, 0.5, 0.1, wallM, 0, 2.2, s * W / 2, g); for (let i = 0; i < 9; i++) box(0.26, 1.1, 0.12, wallM, -L / 2 + 0.3 + i * 1.28, 1.45, s * W / 2, g); box(L, 0.05, 0.18, dark, 0, 0.97, s * (W / 2 - 0.04), g); box(L, 0.05, 0.18, dark, 0, 1.97, s * (W / 2 - 0.04), g); }
  for (const s of [-1, 1]) { box(0.1, 2.5, W, wallM, s * L / 2, 1.25, 0, g); box(0.06, 2.0, 0.9, solid(0x3a2418, 0.9), s * (L / 2 - 0.06), 1.0, 0, g); }
  const arc = new THREE.CylinderGeometry(W / 2 + 0.05, W / 2 + 0.05, L, 20, 1, true, 0, PI); arc.rotateZ(PI / 2); const ceiling = new THREE.Mesh(arc, ceil); ceiling.scale.set(1, 0.32, 1); ceiling.position.y = 2.45; g.add(ceiling);
  const rows = [], seatSlots = [];
  const SEAT = 0.4;   /* the top of a bench seat; people sit on it with the hip joint 12 cm above (see SIT_HIPS in main.js) */
  for (let i = 0; i < 7; i++) { const x = -4.2 + i * 1.42; rows.push(x); for (const s of [-1, 1]) { box(0.5, 0.07, 0.95, seatM, x, SEAT - 0.035, s * 0.78, g); box(0.06, 0.72, 0.95, seatM, x + 0.27, SEAT + 0.35, s * 0.78, g); box(0.08, SEAT - 0.07, 0.9, dark, x, (SEAT - 0.07) / 2, s * 0.78, g); seatSlots.push([x, s * 0.78, s]); } }
  walls.push([-5.2, -1.3, 5.2, -0.3, 1.12], [-5.2, 0.3, 5.2, 1.3, 1.12]);   /* the benches; you walk in the aisle between them */
  for (const x of [-3.2, 0, 3.2]) { cyl(0.16, 0.16, 0.06, new THREE.MeshBasicMaterial({ color: 0xffe3a6 }), x, 2.62, 0, g, 12); }
  const lamp = new THREE.PointLight(0xffd9a0, 9, 14, 1.3); lamp.position.set(0, 2.3, 0); g.add(lamp);
  /* luggage: behind the last bench, beside the end door, out of the aisle (owner, 6 December 2026: "This bag is in the way, and I am walking right through it": a hamper,
     a suitcase and a sack stood in the aisle at x -4.75, 4.5 and -1.5). There nobody's legs reach (the last row faces the other way), and the bench walls keep you off them. */
  for (const [x, z, k] of [[4.88, 0.82, 1], [4.88, -0.8, 0]]) { const o = k === 0 ? hamper() : suitcase(); o.position.set(x, 0, z); o.rotation.y = PI / 2; g.add(o); }
  /* the passengers: Gran, Lloyd and the mother have their seats; the rest come from the crowd generator, sitting */
  people.push(person('gran5', 'gran', 'Gran', rows[4], -0.83, -PI / 2, { anim: 'SitIdle', h: 1.35, seat: SEAT, feetForward: true }));
  people.push(person('lloyd5', 'lloyd', 'Lloyd', rows[4], 0.5, -PI / 2, { anim: 'SitTalk', h: 1.05, seat: SEAT }));   /* across the aisle from Gran, in the aisle seat (owner, 6 December 2026: on her bench at z -0.42 "Lady and boy bodies overlap. I cannot speak to both of them when they are so close") */
  people.push(person('mother', 'mother', 'The mother', rows[2], 0.5, -PI / 2, { anim: 'SitIdle', h: 1.35, seat: SEAT }));
  const taken = (x, s, k) => (x === rows[4]) || (x === rows[2] && s > 0) || ((x === rows[3] || x === rows[5]) && s > 0 && k === 1);   /* Gran's bench and Lloyd's across the aisle, the mother's bench, and the window places kept clear for the two looks */
  const crowd = crowd57(30, 33, [0, 0, 1, 1], { anims: ['SitIdle'], kids: 0.18 }); let ci = 0;
  const sit = (e, x, z, talk) => { Object.assign(e, { x, z, ry: -PI / 2, anim: talk ? ['SitIdle', 'SitTalk'][ci % 2] : 'SitIdle', seated: true, seat: SEAT, props: undefined }); extras.push(e); };
  /* who sits where (owner, 6 December 2026: two grown-ups 40 cm apart on one bench cut into each other, arm through arm and knee through knee; ?test=audit, auditBodyPairs):
     a bench side holds one passenger, in the middle, or at the free end of a bench a story person shares. A grown-up with a child 43 cm away still cut arm into arm,
     and the bench is 95 cm long. The wall's inner face is at 1.20 and a seated man's elbow reaches 33 cm to the side, so nobody sits further out than 0.87. */
  for (const x of rows) for (const s of [-1, 1]) { const free = [0, 1].filter((k) => !taken(x, s, k) && (Math.round(x * 10) + k + (s > 0 ? 1 : 0)) % 4 !== 0); if (!free.length) continue;
    const e = crowd[ci++]; sit(e, x, s * (free.length === 2 ? 0.7 : free[0] ? 0.87 : 0.5), true); }
  /* the two windows you look out of: a glazed sash in its frame that you let down into the wall (the look in main.js lowers it, 22 November 2026) */
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfd2d8, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false }), sashes = [];
  for (const [wx, , side] of [[-2.5, 0.2, 1], [2.9, -0.2, -1]]) { const gap = [-4.26, -2.98, -1.7, -0.42, 0.86, 2.14, 3.42, 4.7].reduce((a, b) => (Math.abs(b - wx) < Math.abs(a - wx) ? b : a)), sh = grp(g, gap, 0, side * (W / 2)); sh.userData.noBatch = true;
    box(1.0, 0.9, 0.012, glass, 0, 1.47, 0, sh); for (const y of [1.04, 1.9]) box(1.0, 0.06, 0.04, dark, 0, y, 0, sh); for (const x of [-0.48, 0.48]) box(0.04, 0.9, 0.04, dark, x, 1.47, 0, sh); sh.userData.x = gap; sh.userData.side = side; sashes.push(sh); }
  /* what the lamp in your hand keeps out of (engine/viewmodel.js keepHeldOut): the end walls and doors, the side walls, and each bench's seat and back with their heights.
     The walking walls above are whole benches to the ceiling; the lamp may hang over the aisle edge of a seat, but not into a wall, a bench back or a passenger. */
  const heldWalls = [[-5.3, -1.4, -5.05, 1.4], [5.05, -1.4, 5.3, 1.4], [-5.3, -1.4, 5.3, -1.2], [-5.3, 1.2, 5.3, 1.4]];
  for (const x of rows) for (const s of [-1, 1]) { const z0 = s * 0.78 - 0.475, z1 = s * 0.78 + 0.475; heldWalls.push([x - 0.25, z0, x + 0.25, z1, SEAT], [x + 0.24, z0, x + 0.3, z1, SEAT + 0.71]); }
  walls.push([-5.3, -1.4, -5.05, 1.4], [5.05, -1.4, 5.3, 1.4]);   /* the end walls, so a follower or a check knows them (the bounds keep you 45 cm off the end doors: at 4.8 the door filled the whole view) */
  return { id: 'coach', group: g, walls, heldWalls, bounds: { x0: -4.65, x1: 4.65, z0: -0.28, z1: 0.28 }, start: { x: 4.3, z: 0, yaw: PI / 2 }, people, extras, env: ENV.day, rig, lamp, ride: true, wheels: [], sashes,
    spots: { seat: [rows[4], -0.25], windows: [[-2.5, 0.2, 1], [2.9, -0.2, -1]] }, tick: () => {} };
}

/* a child's sandcastle (owner, 6 December 2026: "that's not even a sandcastle, let's improve this"): built in three goes as you play (main.js, the castle look),
   castle.userData.grow(k), k from 0 (only the bucket and spade on the sand) to 1:
     to 1/3  a round base patted flat, and the moat dug round it, the dug sand heaped outside it
     to 2/3  four bucket-shaped towers and a taller keep in the middle, each with a crenellated top (tipped out of the bucket upside down, so wider at the foot)
     to 1    the walls between the towers, a dark doorway, a little red flag on the keep, two shells
   Damp sand, a shade darker than the beach. One group: its parts are not compared with each other by the overlap audit. */
function sandcastle(parent, x, z) {
  const c = grp(parent, x, 0, z); c.userData.noBatch = true;
  /* grains of sand in every part (13 December 2026: plain colours read as smooth shapes): the beach's own sand texture, tinted damp, wet and dug */
  const sandTex = T.sand([3, 3]), sandMat = (tint) => { const t = sandTex.clone(); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 1 }); };
  const wet = sandMat(0xe1d1b6), damp = sandMat(0xede0cb), dug = sandMat(0xb7a78f), stages = [[], [], []];
  const crown = (r, y, n, part, ox = 0, oz = 0) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; const m = box(r * 0.55, 0.045, 0.05, damp, ox + Math.cos(a) * r * 0.82, y + 0.0225, oz + Math.sin(a) * r * 0.82, part); m.rotation.y = -a + PI / 2; } };
  /* 1: the base and the moat */
  const s1 = grp(c); stages[0].push(s1);
  cyl(0.52, 0.6, 0.12, wet, 0, 0.06, 0, s1, 24);
  const moat = mesh(new THREE.RingGeometry(0.585, 0.88, 32), sandMat(0xac9b86), 0, 0.006, 0, s1); moat.rotation.x = -PI / 2;
  const rim = mesh(new THREE.TorusGeometry(0.9, 0.05, 5, 28), dug, 0, 0.01, 0, s1); rim.rotation.x = PI / 2; rim.scale.z = 0.5;
  /* 2: towers from the bucket, and the keep */
  const s2 = grp(c); stages[1].push(s2); const TW = 0.3;
  for (const [tx, tz] of [[-TW, -TW], [TW, -TW], [-TW, TW], [TW, TW]]) { const t = grp(s2, tx, 0.12, tz); cyl(0.09, 0.115, 0.2, damp, 0, 0.1, 0, t, 14); crown(0.09, 0.2, 6, t); }
  const keep = grp(s2, 0, 0.12, 0); cyl(0.12, 0.15, 0.3, damp, 0, 0.15, 0, keep, 16); crown(0.12, 0.3, 8, keep);
  /* 3: the walls, the door, the flag and the shells */
  const s3 = grp(c); stages[2].push(s3);
  for (const [wx, wz, ry] of [[0, -TW, 0], [0, TW, 0], [-TW, 0, PI / 2], [TW, 0, PI / 2]]) { const w = grp(s3, wx, 0.12, wz); w.rotation.y = ry; box(0.42, 0.12, 0.07, wet, 0, 0.06, 0, w); for (let i = -1; i <= 1; i++) box(0.07, 0.04, 0.07, wet, i * 0.13, 0.14, 0, w); }
  box(0.08, 0.08, 0.012, solid(0x5a4a34, 1), 0, 0.16, TW + 0.04, s3);                                                 /* the doorway in the front wall */
  cyl(0.005, 0.005, 0.26, solid(0x7a5a34, 0.8), 0, 0.12 + 0.3 + 0.13, 0, s3, 5);                                    /* a lolly stick for a flagpole, in the top of the keep */
  const flag = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.12, -0.035), new THREE.Vector2(0, -0.07)])), new THREE.MeshStandardMaterial({ color: 0xd8342c, roughness: 0.8, side: THREE.DoubleSide }), 0.004, 0.12 + 0.3 + 0.26, 0, s3); flutter(flag, { kind: 'pennant', amp: 0.3 });   /* the castle's flag blows too */
  for (const [sx, sz, ry] of [[0.95, 0.4, 0.4], [-0.5, 1.0, 2.1]]) { const sh = mesh(new THREE.SphereGeometry(0.035, 8, 5, 0, PI * 2, 0, PI / 2), solid(0xf2dcc8, 0.6), sx, 0, sz, s3); sh.scale.set(1, 0.45, 1.25); sh.rotation.y = ry; }   /* two shells on the sand */
  /* the bucket and spade, there from the start: a child's tin bucket, upside down from making the towers, and a wooden spade */
  const kit = grp(c, 0.85, 0, 1.05); kit.rotation.y = 0.5;
  const bk = grp(kit, 0, 0, 0); cyl(0.085, 0.11, 0.17, solid(0xe8b020, 0.5, 0.2), 0, 0.085, 0, bk, 16);   /* upside down, as it was left after the last tower: the open rim on the sand, the bottom up */
  const hd = mesh(new THREE.TorusGeometry(0.115, 0.005, 4, 12, PI), solid(0xc8c8c0, 0.4, 0.6), 0, 0.006, 0, bk); hd.rotation.x = -PI / 2;   /* its wire handle fallen flat on the sand */
  const sp = grp(kit, 0.32, 0.012, -0.05); sp.rotation.y = -0.4; cyl(0.011, 0.011, 0.4, solid(0x9a6a3a, 0.7), 0, 0, 0, sp, 6).rotation.z = PI / 2; box(0.11, 0.012, 0.13, solid(0xd84a2a, 0.5), -0.25, -0.006, 0, sp);
  /* a striped towel and a heap of dug sand beside it, bright enough to see from where you arrive */
  const towel = mesh(new THREE.PlaneGeometry(0.85, 1.6), new THREE.MeshStandardMaterial({ roughness: 0.95, map: cv(64, 128, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f4efe2' : '#d8402e'; x.fillRect(0, (i * h) / 8, w, h / 8); } }) }), -1.25, 0.008, 0.9, c); towel.rotation.set(-PI / 2, 0, 0.35);
  const heap = mesh(new THREE.SphereGeometry(0.3, 12, 6, 0, PI * 2, 0, PI / 2), dug, 1.0, 0, -0.75, c); heap.scale.set(1, 0.45, 0.8);
  const all = [s1, s2, s3];
  const grow = (k) => all.forEach((part, i) => { const f = Math.max(0, Math.min(1, k * 3 - i)), e = f * f * (3 - 2 * f); part.visible = e > 0.01; part.scale.set(1, Math.max(0.01, e), 1); });
  c.userData.grow = grow; grow(0); return c;
}

/* ============ a beach at Montego Bay ============ */
export function buildBeach() {
  const g = grp(), walls = [], people = [], extras = [];
  const sandM = mesh(new THREE.PlaneGeometry(900, 460), std(T.sand([90, 46]), 1), 0, 0, 210, g); sandM.rotation.x = -PI / 2;
  const sea = createSea(g, { kind: 'caribbean', y: -0.08, at: [0, -172], size: 300, farAt: [0, -3020], farDrop: 0.3 }).near;   /* the engine's sea (engine/sea.js): it moves itself. The moving patch starts at the water's edge (z -22); the flat sea beyond runs out to the horizon and never under the beach. */
  const foam = mesh(new THREE.PlaneGeometry(400, 3), new THREE.MeshBasicMaterial({ map: cv(256, 64, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }, [60, 1], true), transparent: true, depthWrite: false }), 0, -0.04, -20.5, g); foam.rotation.x = -PI / 2; foam.userData.noBatch = true;
  const wet = mesh(new THREE.PlaneGeometry(400, 3.5), new THREE.MeshBasicMaterial({ color: 0x9a8a68, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.01, -18.2, g); wet.rotation.x = -PI / 2;
  scatter(g, (i, r) => palm(6 + r() * 3, i), 22, [-60, 14, 60, 30], [], 6); scatter(g, (i) => bush(i, 1.2), 14, [-60, 12, 60, 24], [], 9); g.add(hillRing(260, 18, 70, { seed: 5, shape: (x, z) => (z - 0.35) * 5 }));   /* hills only on the far side (z over 90) */
  const cabin = boardHouse(6, 4, 2.6, { wall: [220, 210, 190], roof: [190, 80, 70], seed: 4 }); cabin.position.set(-32, 0, 17); cabin.rotation.y = PI; g.add(cabin); walls.push([-35.4, 14.8, -28.6, 19.2]);
  const um = (x, z, c) => { const u = grp(g, x, 0, z); cyl(0.04, 0.04, 2.6, TM.woodDark, 0, 1.3, 0, u, 6); const top = mesh(new THREE.ConeGeometry(1.6, 0.6, 12), solid(c, 0.9), 0, 2.7, 0, u); const tw = plane(1.0, 1.7, solid(c === 0xd94a3a ? 0xf0e6c8 : 0xe9a04a, 1), 1.3, 0.02, 0.3, u); tw.rotation.x = -PI / 2; return u; };
  for (const [x, z, c] of [[-8, 9, 0xd94a3a], [10, 7, 0xf0c040], [-20, 4, 0x3a8ad9], [24, 11, 0xd94a3a], [-2, 11.4, 0x3ab07a]]) um(x, z, c);
  walls.push([-9.5, 7.8, -6.5, 10.2], [8.5, 5.8, 11.5, 8.2]);
  const castle = sandcastle(g, -6, -3.2); walls.push([-7.5, -4.3, -4.9, -2.1]);   /* in plain view, ahead and a little left of where you arrive, with a bucket and spade by it (owner, 6 December 2026: "I had to walk to discover it") */
  /* the rumba box (engine/instruments.js): a big wooden thumb piano, its player sits on its top and plucks the steel tongues on its front between his knees. It stands under him, turned his way (life.js seats him on it) */
  const RB = { x: 15.4, z: 4.05, ry: -0.6 }, rumba = rumbaBox(); rumba.position.set(RB.x + Math.sin(RB.ry) * -0.04, 0, RB.z + Math.cos(RB.ry) * -0.04); rumba.rotation.y = RB.ry; g.add(rumba); rumba.userData.player = RB;
  walls.push([14.8, 3.42, 16.06, 4.62]);   /* the rumba box, turned with its player */
  people.push(person('gran4', 'gran', 'Gran', 1.2, 6.3, PI - 0.3, { h: 1.7, anim: 'Idle' }));   /* she faces the sea (north, -z), a little toward the band. 3.4 m from where you arrive, so she does not turn round on the spot as you come (a story person turns to you within 3.2 m). A calm Idle with her feet planted: ListenMusic swayed her and its feet slide about 12 cm a loop, and with the turn she was "sliding around and dancing on the beach" (owner, 6 December 2026) */
  const beachers = walkers(crowd57(14, 91, [-26, -14.5, 26, -9], { anims: ['Idle', 'Wave', 'Laugh', 'Cheer', 'Idle'], faceZ: PI, kids: 0.4 }), 4, [-34, -15.5, 34, 11], 0.7, 9); extras.push(...beachers);
  extras.push(...walkers(crowd57(10, 17, [-30, 2, 30, 12], { anims: ['Idle', 'Talk1', 'Laugh'], faceZ: PI * 0.5 }).filter(free(walls)), 6, [-34, -15.5, 34, 11], 0.7, 10));
  /* the mento band (a guitar, a banjo and a rumba box, its player sitting on it) is added in life.js with the clips they play */
  return { id: 'beach', group: g, walls, bounds: { x0: -38, x1: 38, z0: -17, z1: 13 }, start: { x: 0, z: 9.5, yaw: PI * 0.04 }, people, extras, env: ENV.day, sea, castle, rumba, bandPos: [14, 4.2], seaTex: sea.material.map,
    spots: { sea: [0, -16], castle: [-6, -1.6], band: [11.6, 4.2] }, tick: (dt, t) => { /* the sea moves itself (engine/sea.js) */ foam.position.z = -20.5 + Math.sin(t * 0.7) * 0.6; foam.material.opacity = 0.6 + Math.sin(t * 0.7) * 0.3; } };
}

/* ============ the crash site: the embankment, two coaches that stayed on the rails, and the wreck in the gully ============ */
export function buildCrash() {
  const g = grp(), walls = [], people = [], extras = [];
  groundPlane(g, 0, 900, T.grass([200, 200], [48, 74, 40]));
  const bed = box(90, 0.28, 6.2, solid(0x5a4638, 1), 25, 0.14, 0, g);
  const tr = rails(80); tr.position.set(30, 0, 0); g.add(tr); const curve = railsCurve(60, 0, 0.55, 14); curve.position.set(-10, 0, 0); curve.scale.x = -1; g.add(curve);
  const coaches = [], trainG = grp(g, 0, 1.69, 0);
  const c0 = woodCoach(12); c0.position.set(24, 0, 0); trainG.add(c0); const c1 = woodCoach(11); c1.position.set(12.2, 0, 0); trainG.add(c1);
  walls.push([6.2, -2.2, 30.6, 1.5]);
  /* the wreck: the rest of the coaches, flung into the gully on the north side of the line, piled, tilted and broken */
  const r = rng(99), pile = grp(g, 0, 0, 0); const wreck = [];
  for (let i = 0; i < 8; i++) { const c = woodCoach(10 - i); c.userData.wheels = []; const a = i / 8; c.position.set(2 - a * 36 + (r() - 0.5) * 3, 0.9 + r() * 1.6 + (i % 3) * 0.7, -7 - a * 3 - r() * 4 - (i % 2) * 1.5); c.rotation.set((r() - 0.5) * 0.9, (r() - 0.5) * 1.3, (r() - 0.5) * 0.8 + (i % 2 ? 0.5 : -0.4)); pile.add(c); wreck.push(c); }
  for (let i = 0; i < 70; i++) { const b = box(0.1 + r() * 0.2, 0.06, 0.8 + r() * 1.6, solid(0x5a2a22, 0.95), 4 - r() * 44, 0.1 + r() * 0.4, -4 - r() * 16, pile); b.rotation.set(r() * 3, r() * 3, r() * 3); }
  walls.push([-46, -24, 6, -4.4]);
  /* the road above the line, with trucks and their headlights */
  roadStrip(g, -90, 90, 30, 6.4); const t1 = truck(); t1.position.set(6, 0, 30); t1.rotation.y = 0.0; g.add(t1); const t2 = truck(0x7a3a2a); t2.position.set(-10, 0, 30.6); t2.rotation.y = PI; g.add(t2); walls.push([4, 28.4, 8.6, 31.6], [-12.6, 28.8, -7.4, 32.4]);
  scatter(g, (i, rr) => (rr() < 0.3 ? palm(6 + rr() * 3, i) : tree(5 + rr() * 3, i)), 80, [-80, -60, 90, 70], [[-60, -30, 70, 36]], 41);
  g.add(hillRing(150, 14, 60, { seed: 8, base: [0.09, 0.16, 0.12] }));
  /* the calling place, a pipe, a fire and torches */
  const lp = lampPost(3.4, true); lp.position.set(-6, 0, 15); lp.userData.noBatch = true; g.add(lp);   /* left out of the batch: its lamp is put out in the morning (main.js crashMorning) */ const tb = box(1.6, 0.8, 0.7, TM.wood, -6, 0.4, 16.2, g); walls.push([-6.9, 15.7, -5.1, 16.7]);
  const sp = standpipe(); sp.position.set(26, 0, 8); g.add(sp); walls.push([25.4, 7.4, 26.6, 8.6]); const buckets = [[25.25, 8.85, 0.3], [24.85, 8.45, 1.9]].map(([x, z, r]) => { const b = bucket(); b.position.set(x, 0, z); b.rotation.y = r; b.userData.noBatch = true; b.userData.home = [x, z, r]; g.add(b); return b; }); walls.push([24.3, 7.9, 25.8, 9.4]);   /* the two buckets by the pipe stand in a small solid patch: you fill one from beside it, not by walking through it */   /* two buckets by the pipe: you fill one and carry it to the nurse (engine/story.js createCarry) */
  const fire = grp(g, -3, 0, 6); fire.userData.noBatch = true; walls.push([-3.78, 5.22, -2.22, 6.78]);   /* nobody walks through the fire, lit or cold */ for (let i = 0; i < 5; i++) { const lg = cyl(0.06, 0.06, 0.8, TM.woodDark, Math.cos(i * 1.26) * 0.25, 0.18, Math.sin(i * 1.26) * 0.25, fire, 5); lg.rotation.z = Math.cos(i * 1.26) * 0.8; lg.rotation.x = Math.sin(i * 1.26) * 0.8; }
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.flame(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flame.scale.set(1.5, 2.0, 1); flame.position.y = 0.9; fire.add(flame);
  const torches = []; for (const [x, z] of [[-10, 3], [0, 3.6], [12.5, 9.5], [-2, 12], [-14, 10], [8, 16]]) { const t = torch(); t.position.set(x, 0, z); t.userData.noBatch = true; g.add(t); torches.push(t); walls.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]); }
  const l1 = new THREE.PointLight(0xffb060, 9, 24, 1.8); l1.position.set(-3, 2.2, 6); l1.userData.k = 1; g.add(l1); const l2 = new THREE.PointLight(0xffc880, 7, 22, 1.8); l2.position.set(-6, 3.4, 14); l2.userData.k = 1; g.add(l2);
  /* people */
  /* Gran's hand rests on Lloyd's shoulder (ComfortChild on her, ComfortTake on him): he stands 0.25 m to her right and 0.25 m in front */
  const gx = 14, gz = 4.4, gry = PI + 0.4; people.push(person('gran6', 'gran', 'Gran', gx, gz, gry, { h: 1.7, anim: 'ComfortChild' }));
  extras.push(extra('lloyd', gx - Math.cos(gry) * 0.25 + Math.sin(gry) * 0.25, gz + Math.sin(gry) * 0.25 + Math.cos(gry) * 0.25, gry, 'ComfortTake', { noSpread: true, with: 'gran6' }));
  people.push(person('clive', 'clive', 'Mr. Clive', 5, 7.4, PI + 0.2, { h: 1.8, anim: 'TorchIdle', props: [['RightHand', 'lantern']] }));
  /* Nurse Gray kneels by a man who sits on a log by the fire; the water you bring is for him and the others */
  const logM = solid(0x5a4030, 1), log = (x, z, len, ry) => { const lg = cyl(0.17, 0.17, len, logM, x, 0.17, z, g, 9); lg.rotation.z = PI / 2; lg.rotation.y = ry; walls.push([x - len / 2 * Math.abs(Math.cos(ry)) - 0.22, z - len / 2 * Math.abs(Math.sin(ry)) - 0.22, x + len / 2 * Math.abs(Math.cos(ry)) + 0.22, z + len / 2 * Math.abs(Math.sin(ry)) + 0.22]); };
  log(-4.3, 10.35, 1.3, 0); log(-4.7, 4.55, 1.9, 0);
  people.push(person('nurse', 'nurse', 'Nurse Gray', -4.3, 9.05, 0.05, { h: 1.2, anim: 'Kneel' }));   /* she kneels facing the man on the log */
  extras.push({ ...crowd57(1, 47, [0, 0, 1, 1], { anims: ['SitIdle'] })[0], x: -4.3, z: 10.38, ry: PI, anim: 'SitIdle', seat: 0.34, feetForward: true, seated: true, tended: true, props: undefined, hat: false });
  people.push(person('dawn', 'dawn', 'Dawn', 9.5, 10, PI, { h: 1.05, anim: 'Sad1' }));
  people.push(person('louise', 'louise', 'Sister Louise', -6.6, 13.6, PI, { h: 1.7, props: [['LeftHand', 'lantern']], call: true }));   /* she calls out the names of the lost (Yell, now and then) */
  /* survivors rest by the fire: two sit on the log, two stand and watch the flames, one of them hurt */
  for (const [i, x] of [-5.2, -4.2].entries()) extras.push({ ...crowd57(1, 50 + i, [0, 0, 1, 1], { anims: ['SitIdle'] })[0], x, z: 4.58, ry: i ? 0.38 : 0.58, anim: 'SitIdle', seat: 0.34, feetForward: true, seated: true, fire: true, props: undefined });
  for (const [i, [x, z]] of [[-5.9, 7.0], [-1.3, 4.9]].entries()) extras.push({ ...crowd57(1, 52 + i, [0, 0, 1, 1], { anims: ['Sad1'] })[0], x, z, ry: Math.atan2(-3 - x, 6 - z), anim: 'Sad1', fire: true, hurt: i === 1, props: undefined });
  extras.push(...villagers(10, 61, [-14, 2.8, 22, 13], { faceZ: PI }).filter(free(walls)));   /* ten helpers about the field (sixteen made the night cost too much on a phone; owner, 16 December 2026: "could possibly be less persons") */
  /* the lamp scene's helpers (main.js holdLamp: "Helpers carry people up the path, safe in your light"): a man carrying a small girl in his arms, and a
     woman helping a hurt passenger along, coming up from the wreck past your lamp. Hidden until then; main.js lampParty walks them and holds the girl. */
  extras.push({ base: 'man_work', hat: 'Cap', tint: { Shirt: 0xd8d0b8, Breeches: 0x3a3a40, Cap: 0x2a2a30, Waistcoat: 0x5a4a3a, Shoes: 0x2a2018 }, skin: 1.0, x: -2.3, z: 1.0, ry: 0, anim: 'Idle', party: 'carrier', hidden: true },
    { base: 'girl_small', tint: { Shirt: 0xf0e0a0, Skirt: 0xf0e0a0, Shoes: 0xf0ece0 }, skin: 1.05, x: -2.3, z: 1.2, ry: PI / 2, anim: 'SitIdle', party: 'child', hidden: true },
    { base: 'woman57', hat: false, tint: { Shirt: 0xe8e4f0, Skirt: 0x2f4f7f, Belt: 0x3a2e24, Shoes: 0x2a2018 }, skin: 1.0, x: -3.5, z: -1.5, ry: 0, anim: 'Idle', party: 'limp', hidden: true },
    { base: 'woman_elder', hat: 'Wrap', tint: { Shirt: 0xd8c8a8, Skirt: 0x5a3a52, Wrap: 0xb84a3a, Shoes: 0x2a2018 }, skin: 1.0, x: -4.15, z: -1.4, ry: 0, anim: 'Idle', party: 'helper', hidden: true });
  extras.push(...villagers(3, 73, [-11, 17, -8, 19.6]).map((e) => ({ ...e, call: 'callA', lamp: false })), ...villagers(3, 74, [-1, 17.4, 2, 20]).map((e) => ({ ...e, call: 'callB', lamp: false })));   /* two groups at the calling place talk quietly */
  extras.push(...villagers(4, 83, [-30, -3.5, -21, -1.5], { faceZ: 0, lamp: 1 }).map((e) => ({ ...e, gully: true })));
  return { id: 'crash', group: g, walls, bounds: { x0: -36, x1: 34, z0: 2.6, z1: 24 }, lifeBounds: { x0: -36, x1: 34, z0: -4, z1: 24 }, start: { x: 17, z: 5.8, yaw: PI * 0.5 + 0.2 }, people, extras, env: ENV.night, lights: [l1, l2], torches, flame, fire, coaches: [c0, c1], wreck, trucks: [t1, t2], buckets, post: lp,
    spots: { pipe: [25.2, 9.4], nurse: [-3.1, 8.7], calling: [-6, 14.2], lamp: [-1, 13] }, tick: (dt, t) => { const f = 0.85 + Math.sin(t * 13) * 0.1 + Math.sin(t * 7.3) * 0.08; l1.intensity = 9 * f * l1.userData.k; l2.intensity = 7 * (0.9 + Math.sin(t * 9) * 0.1) * l2.userData.k; flame.scale.set(1.5 * f, 2.0 * f, 1); for (const t2 of torches) { const fl = t2.userData.flame; if (fl) { const s = 0.9 + Math.sin(t * 11 + t2.position.x) * 0.15; fl.scale.set(0.9 * s, 1.1 * s, 1); } } } };
}

/* ============ the memorial at Kendal, today ============ */
export function buildMemorial() {
  const g = grp(), walls = [], people = [], extras = [];
  groundPlane(g, 0, 900, T.grass([200, 200], [82, 124, 58]));
  const tr = rails(120); tr.position.set(10, 0, 8); g.add(tr); const gr = [0x6a9a3a, 0x7aa844, 0x5a8a34];
  const rr = rng(3); for (let i = 0; i < 160; i++) { const c = mesh(new THREE.ConeGeometry(0.07, 0.5 + rr() * 0.7, 4), solid(gr[i % 3], 1), -45 + rr() * 110, 0.35, 8 + (rr() - 0.5) * 3.2, g); c.rotation.z = (rr() - 0.5) * 0.5; }   /* grass growing over the old track */
  /* the paving round the monument: grey and charcoal pavers with terracotta-red bands, as in the owner's photographs (monument.js) */
  const pt = pavers(); pt.repeat.set(23 / 4, 11 / 4); const pave = box(23, 0.06, 11, new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9 }), 6.5, 0.03, -6.5, g);   /* covers the lawn's clear patch (decor.js), x -5 to 18, z -12 to -1; its top is at 6 cm, so the people standing on it are set on it (ground: PAVE) */
  /* the Kendal Train Crash Monument (unveiled September 2025), modelled on the owner's photographs: monument.js */
  const monument = buildMonument(g, walls), { leaves } = monument;
  const sb = grp(g, -8, 0, -4); for (const x of [-1.3, 1.3]) box(0.12, 2.4, 0.12, TM.woodDark, x, 1.2, 0, sb); const BOARD = ['A church excursion train came home from the sea.', 'It ran downhill and left the rails here.', 'Hundreds of people from Kendal came to help.'];
  const drawBoard = (x, w, h, lit) => { x.fillStyle = '#f1ead8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#25211b'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#25211b'; x.textAlign = 'center'; x.font = '700 38px Georgia, serif'; x.fillText('The Kendal Train Crash', w / 2, 56); x.font = '24px Georgia, serif'; x.fillText('1 September 1957', w / 2, 96); x.textAlign = 'left'; x.font = '20px Georgia, serif';
    for (const [i, t] of BOARD.entries()) { const a = Math.max(0, Math.min(1, lit - i)); if (a > 0 && a < 1) { x.fillStyle = 'rgba(240,196,90,' + (0.45 * (1 - Math.abs(a - 0.5) * 2)) + ')'; x.fillRect(28, 122 + i * 32, w - 56, 28); } x.fillStyle = 'rgba(37,33,27,' + (lit >= 9 ? 1 : 0.35 + 0.65 * a) + ')'; x.fillText(t, 36, 142 + i * 32); } };
  const bt = cv(512, 256, (x, w, h) => drawBoard(x, w, h, 9));
  /* reading the board (main.js): each line darkens in turn under a gold glow as you read it, then the whole board as it was */
  const boardLit = (k) => { const c = bt.image, x = c.getContext('2d'); drawBoard(x, c.width, c.height, k >= 1 ? 9 : k * 3.2); bt.needsUpdate = true; };
  plane(2.8, 1.4, std(bt, 0.8), 0, 1.7, 0.08, sb); walls.push([-9.6, -4.4, -6.4, -3.6]);
  scatter(g, (i, r) => (r() < 0.4 ? palm(6 + r() * 3, i) : tree(5 + r() * 3, i)), 60, [-70, -50, 70, 50], [[-30, -14, 30, 14]], 17); scatter(g, (i) => banana(i), 8, [14, -20, 30, -12], [], 7);
  g.add(hillRing(140, 14, 55, { seed: 10 })); roadStrip(g, -90, 90, 20, 6);
  const b1 = bench(2.2); b1.position.set(15.4, 0.06, -3.4); b1.rotation.y = -1.45; g.add(b1); walls.push([14.6, -4.8, 16.2, -2.0]);   /* on the paving beside the way in, set back from it, its front to the path and the monument, so you see its seat (owner, 6 December 2026) */
  people.push(person('joy', 'joy', 'Miss Joy', 0, -4.2, 0.1, { h: 1.7, ground: 0.06 }));
  people.push(person('andre', 'andre', 'Andre', 7.5, -4.6, -0.3, { h: 1.55, ground: 0.06 }));
  /* a school group (6 December 2026, owner: the girls looked alike, side by side): five children, mixed, each dressed differently, standing on the paving (ground 0.06; their feet had sunk into it) */
  const KIDS = [{ base: 'boy', hat: false, tint: { Shirt: 0xf4f0e6, Breeches: 0x2a3a5a, Shoes: 0x1c1816 }, scale: 0.8, anim: 'Idle', skin: 0.95 },
    { base: 'girl', tint: { Shirt: 0xf4f0e6, Skirt: 0x2a3a6a, Belt: 0x2a3a6a, Ribbon: 0x3a6ad9, Shoes: 0x1c1816 }, scale: 0.78, anim: 'Talk1', skin: 1.1 },
    { base: 'boy', hat: false, tint: { Shirt: 0x2f8a6a, Breeches: 0x3a3a3a, Shoes: 0xf0ece0 }, scale: 0.74, anim: 'Idle', skin: 1.2 },
    { base: 'girl_small', tint: { Shirt: 0xe8c040, Skirt: 0xe8c040, Belt: 0x8a5a2a, Ribbon: 0xd9506a, Shoes: 0xf0ece0 }, scale: 0.68, anim: 'Idle', skin: 0.9 },
    { base: 'boy', hat: false, tint: { Shirt: 0xe4883a, Breeches: 0x2a3a5a, Shoes: 0x1c1816 }, scale: 0.84, anim: 'Laugh', skin: 1.0 }];
  KIDS.forEach((k, i) => extras.push({ ...k, x: 9 + i * 1.4, z: -2.6 + (i % 2) * 0.9, ry: PI * 0.1, ground: 0.06 }));
  return { id: 'memorial', group: g, walls, bounds: { x0: -26, x1: 26, z0: -8, z1: 6 }, start: { x: 0, z: 4.6, yaw: 0 }, people, extras, env: ENV.day, flowerSpot: [1.2, -7.6], boardLit, leaves, monument,
    spots: { board: [-8, -2.8], wall: [1.4, -7.0], flower: [2.0, -6.9], basket: [1.2, -3.0] }, tick: () => {} };
}
