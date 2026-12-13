/* The bus ride to Palisadoes (owner, 6 December 2026: "the whole ride on the bus needs a cinematic piece with us inside the bus, like Kendal, and showing
   some scenery"). The family sits in a 1950s city bus (the same bus the Parade shows from outside) and the road runs past its windows.
   Chapter 3, step 34 ("ride"), is a wait step: two look moments (main.js LOOKSHOTS ride1, ride2), then the Palisadoes road.

   How it works. The bus never moves. The bus is built along x, its aisle at z = 0 and its floor at y = 0, front towards +x, harbour (north) on its left
   (z < 0) as the family drives east out of Kingston, the open sea (south) on its right (z > 0), and Jamaicans drive on the left. Everything outside is
   a scenery strip that runs back past the windows: three copies of one 140 m strip (so one is always in view), the road's centre dashes with it, and
   a few cars and lorries that pass at their own speed. Q.reveal.ride1 / ride2 move it while the look runs; a ticker keeps it moving while a line is
   still being read. The far shore (Kingston's low buildings and the mountains) barely moves.
   Real things shown (rule 3): the Palisadoes road with the harbour on one side and the Caribbean on the other (owner's map, 6 December 2026; the
   airport lay at the far end of the spit), the harbour's fishing canoes and a trading schooner, flags of Jamaica and Ethiopia along the road for the
   visit, and a 1960s car and lorry. The families, the stalls and the verge are general pictures. */
import * as THREE from "three";
import { hillRange, farHaze } from "../../../engine/hills.js";
import { createSea } from "../../../engine/sea.js";
import { dugOut, schooner } from "../../../engine/boats.js";
import { T, std, solid, box, cyl, plane, grp, rng } from "./gfx.js";
import { palm, bush, crate, sack } from "./period-props.js";
import * as K6 from "./kingston-props.js";

const PI = Math.PI,
  STRIP = 140,   /* metres: one copy of the roadside */
  SPEED = 14,    /* metres a second: about 50 km/h */
  ROAD_Y = -0.92,   /* the road is below the bus floor */
  ROWS = [-3.6, -2.7, -1.8, -0.9, 0],   /* the seat rows (pitch 0.9 m) */
  SEAT_TOP = 0.45;
const mats = () => ({
  floor: solid(0x4b3b2c, 0.9),
  green: solid(0x23473a, 0.75),
  grey: solid(0x9ba2a4, 0.7),
  cream: solid(0xd9d4c0, 0.9),
  seat: solid(0x6a2e26, 0.72),
  frame: solid(0x2a2a2c, 0.6),
  chrome: solid(0xd2d5d8, 0.22, 0.9),
  glass: new THREE.MeshStandardMaterial({ color: 0x9cb4bd, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false }),
});
/* the inside of the bus: floor, panelled walls, window frames with sliding vents, a ceiling with rails, and rows of pairs of seats either side of the aisle */
function inside(M) {
  const g = grp(),
    LEN = 9.2,
    HALF = 1.4;
  box(LEN, 0.06, 2.9, M.floor, 0, -0.03, 0, g);
  box(LEN, 0.05, 2.9, M.cream, 0, 2.18, 0, g);
  for (let i = 0; i < 9; i++) box(0.02, 0.012, 2.8, M.floor, -4.2 + i * 1.05, 0.002, 0, g);   /* the floor boards' joints */
  for (const s of [-1, 1]) {
    box(LEN, 0.95, 0.06, M.green, 0, 0.475, s * HALF, g);   /* the dark lower panel */
    box(LEN, 0.05, 0.12, M.grey, 0, 0.97, s * (HALF - 0.03), g);   /* the sill */
    box(LEN, 0.1, 0.06, M.grey, 0, 2.1, s * HALF, g);   /* the header */
    for (let i = 0; i <= 9; i++) {
      const x = -4.5 + i * 1.0;
      box(0.1, 1.2, 0.08, M.grey, x, 1.55, s * HALF, g);
    }
    cyl(0.017, 0.017, LEN - 0.4, M.chrome, 0, 2.02, s * 0.32, g, 8).rotation.z = PI / 2;   /* the ceiling rail over each seat row's aisle end */
  }
  for (const x of [-3.6, -1.8, 0]) box(0.5, 0.04, 0.2, M.cream, x, 2.15, 0, g);   /* ceiling lamps */
  /* the back: a panel with a window onto the road behind */
  box(0.06, 0.95, 2.9, M.green, -4.62, 0.475, 0, g);
  box(0.06, 0.12, 2.9, M.grey, -4.62, 2.1, 0, g);
  for (const z of [-1.4, -0.45, 0.45, 1.4]) box(0.08, 1.2, 0.1, M.grey, -4.62, 1.55, z, g);
  /* the front: a bulkhead behind the driver, a windscreen and the driver's wheel */
  box(0.06, 0.95, 2.9, M.green, 4.62, 0.475, 0, g);
  box(0.06, 0.12, 2.9, M.grey, 4.62, 2.1, 0, g);
  for (const z of [-1.4, 0, 1.4]) box(0.08, 1.2, 0.1, M.grey, 4.62, 1.55, z, g);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 20), M.frame);
  wheel.position.set(4.35, 1.0, 0.7);
  wheel.rotation.y = PI / 2 - 0.5;
  g.add(wheel);
  cyl(0.02, 0.02, 0.5, M.frame, 4.45, 0.75, 0.7, g, 6).rotation.z = 1.0;
  /* the seats: a cushion on a base and a padded back with a chrome rail, a pair either side of the aisle in each row */
  for (const x of ROWS) {
    for (const s of [-1, 1]) {
      const seat = grp(g, x, 0, s * 0.8);
      box(0.4, 0.3, 0.04, M.frame, 0, 0.15, s * -0.49, seat);   /* the pedestal at the aisle end and the bracket on the wall: open underneath, as a bus seat is */
      box(0.4, 0.3, 0.04, M.frame, 0, 0.15, s * 0.49, seat);
      box(0.5, 0.1, 1.0, M.seat, 0, SEAT_TOP - 0.05, 0, seat);
      box(0.1, 0.58, 1.0, M.seat, -0.27, 0.74, 0, seat);
      box(0.04, 0.03, 1.0, M.chrome, -0.27, 1.06, 0, seat);
      if (x === -2.7) cyl(0.016, 0.016, 1.0, M.chrome, -0.27, 1.56, s * -0.49, seat, 8);   /* one grab pole each side, seat back to ceiling rail: not one on every seat */
    }
  }
  return g;
}
/* the roadside, one 140 m copy: palms and sea grape on the sand, flags for the visit on tall poles, lamp posts, a stall, fishing canoes on the beach and
   afloat, sheds on the harbour side, mooring posts. Placed relative to x = 0 to STRIP. */
function roadside(seed) {
  const g = grp(),
    r = rng(seed);
  for (let x = 4; x < STRIP; x += 7 + r() * 6) {
    const p = palm(5 + r() * 2.5, seed * 31 + (x | 0));
    p.position.set(x, -0.95, 9 + r() * 4);
    g.add(p);
  }
  for (let x = 2; x < STRIP; x += 5 + r() * 7) {
    const b = bush((seed + x) | 0, 0.9 + r() * 0.8);
    b.position.set(x, -0.95, r() < 0.7 ? 6.8 + r() * 2 : -3.4 - r() * 0.6);
    g.add(b);
  }
  /* lamp posts down the sea side, and flag poles in pairs, Jamaica and Ethiopia (the visit's colours) */
  for (let x = 10; x < STRIP; x += 35) {
    const l = K6.streetLamp(4.6, false);
    l.position.set(x, ROAD_Y, 6.3);
    l.rotation.y = -PI / 2;
    g.add(l);
  }
  for (let x = 20; x < STRIP; x += 46) {
    for (const [k, dz] of [["jamaica", 0], ["ethiopia", 1.8]]) {
      const f = K6.flagPole(k, 5);
      f.position.set(x, ROAD_Y, 7.0 + dz);
      g.add(f);
    }
  }
  /* a stall by the road: a plank on crates, baskets and a sack, with a striped awning */
  for (const x of [22 + r() * 8, 92 + r() * 10]) {
    const s = grp(g, x, ROAD_Y, 7.6);
    box(1.8, 0.06, 0.8, solid(0x86643f, 0.95), 0, 0.82, 0, s);
    for (const dx of [-0.75, 0.75]) box(0.07, 0.8, 0.07, solid(0x5d4127, 0.95), dx, 0.4, 0, s);
    box(2.2, 0.05, 1.3, solid(0xc9c1a6, 0.9), 0, 2.0, 0.1, s);
    for (const dx of [-1.0, 1.0]) box(0.05, 2.0, 0.05, solid(0x5d4127, 0.95), dx, 1.0, 0.55, s);
    const c = crate(0.5);
    c.position.set(-0.3, 0.85, 0);
    c.userData.rests = true;
    s.add(c);
    const k = sack();
    k.position.set(1.4, 0, 0.1);
    s.add(k);
  }
  /* fishing canoes pulled up on the sand, and afloat on the harbour side */
  for (const x of [30 + r() * 10, 78 + r() * 12, 120]) {
    const d = dugOut({ L: 4.4 });
    d.position.set(x, -0.9, 10.8 + r() * 2);
    d.rotation.y = r() * PI;
    g.add(d);
  }
  for (const x of [14 + r() * 16, 62 + r() * 14, 108 + r() * 12]) {
    const d = dugOut({ L: 4.8 });
    d.position.set(x, -1.2, -9 - r() * 8);
    d.rotation.y = PI / 2 + (r() - 0.5) * 0.5;
    g.add(d);
  }
  /* the harbour side: the sea wall with mooring posts; no sheds or wharves (the road runs along a bare spit, and the harbour is miles wide) */
  box(STRIP, 0.4, 0.5, solid(0xa8a294), STRIP / 2, ROAD_Y + 0.15, -4.3, g);
  for (let x = 6; x < STRIP; x += 11) cyl(0.09, 0.1, 0.7, solid(0x3c3026, 0.9), x, ROAD_Y + 0.55, -4.3, g, 6);
  const sch = schooner({ L: 24 });
  sch.position.set(70, -1.5, -46);
  sch.rotation.y = 0.18;   /* broadside to the road, so the bus passes its whole side */
  g.add(sch);
  /* the road's centre dashes */
  for (let x = 0; x < STRIP; x += 7) box(2.3, 0.012, 0.1, solid(0xe2dccb), x + 1.2, ROAD_Y + 0.045, 2.2, g);
  return g;
}
export function ride(K) {
  const Q = K.base("ride", [-4.1, -1.15, 4.1, 1.15], [0.5, 0, PI / 2]);
  const M = mats();
  Q.props.bus = K.add(Q, inside(M), 0, 0, 0);
  /* the world outside: sand, the road, the water, the far shore */
  const sand = plane(400, 24, std(T.sand([8, 1])), 0, ROAD_Y - 0.03, 6, Q.group);
  sand.rotation.x = -PI / 2;
  const road = box(400, 0.04, 8, solid(0x8f8e80, 0.95), 0, ROAD_Y - 0.01, 2.2, Q.group);
  void road;
  createSea(Q.group, { kind: "caribbean", y: -1.35, at: [0, -60], size: 300, far: 2000, farAt: [0, -50], farDrop: 0.1, swell: 0.5 });
  /* the water on the sea side, beyond the beach, must be below the sand: it is, so the far plane covers it */
  const far = grp(Q.group);
  const r = rng(77);
  for (let i = 0; i < 104; i++) {
    const b = K6.farBlock(7 + r() * 14, 3 + r() * 7 + (r() < 0.08 ? 6 : 0), 10, [0xd8cfb4, 0xcfd8cc, 0xe0d2b6, 0xc9bfa6][i % 4]);
    b.position.set(-470 + i * 9.6 + r() * 4, -1.3, -186 - r() * 30);   /* Kingston across the harbour, on the shore in front of the hills' foot (it stood behind them, at 720 m) */
    far.add(b);
  }
  far.add(hillRange({ radius: 360, depth: 190, height: 105, seed: 31, tone: [0.14, 0.2, 0.15], shape: (z) => (-z - 0.55) * 5, y: -8 }));
  farHaze(far, 0xd6d1b8, 0.45);   /* outside the fog, with a fixed haze (engine/hills.js) */
  /* the scenery strip: three copies, shown as needed */
  const copies = [-1, 0, 1].map((i) => {
    const c = roadside(5 + i + 1);
    Q.group.add(c);
    return c;
  });
  /* the traffic that meets the bus on the other lane: [vehicle, lane z, speed in the world, start x] (the bus goes at SPEED; a negative speed meets it) */
  const cars = [
    [K6.car(0x3a5a3a, "P 6620"), 4.6, -11, 60],
    [K6.truck(0x5a3f2a, "M 7752"), 4.6, -9, 175],
    [K6.car(0x7d2f2a, "P 3051"), 4.6, -12, 290],
    [K6.car(0xb5942e, "P 4427"), 4.6, -10, 400],
  ].map(([o, z, v, x0]) => {
    o.position.set(x0, ROAD_Y, z);
    o.rotation.y = v < 0 ? PI : 0;
    Q.group.add(o);
    return { o, z, v, x0 };
  });
  /* nothing outside is merged with the place (it moves) */
  for (const o of [far, ...copies, ...cars.map((c) => c.o)]) o.traverse((n) => (n.userData.noBatch = true));
  let d = 0,
    running = false,
    last = 0;
  const set = (v) => {
    d = v;
    const m = ((d % STRIP) + STRIP) % STRIP;
    copies.forEach((c, i) => {
      c.position.x = (i - 1) * STRIP - m;
      c.visible = c.position.x + STRIP > -16 && c.position.x < 48;
    });
    for (const c of cars) {
      c.o.position.x = c.x0 + (c.v - SPEED) * (d / SPEED);
      c.o.visible = c.o.position.x > -22 && c.o.position.x < 80;
    }
    far.position.x = -d * 0.06;
  };
  set(0);
  const BASE = { ride1: 0, ride2: SPEED * 11 };
  Q.reveal = {
    ride1: (k) => {
      set(Math.max(d, BASE.ride1 + k * SPEED * 11));
      if (k >= 1) running = true;
    },
    ride2: (k) => {
      set(Math.max(d, BASE.ride2 + k * SPEED * 9));
      running = k >= 1;
    },
  };
  Q.tickers = [
    (t) => {
      const dt = Math.min(0.1, t - last || 0);
      last = t;
      if (running) set(d + SPEED * dt);
    },
  ];
  Q.rideReset = () => {
    running = false;
    set(0);
  };
  /* the family: Mum and Ruth on the harbour side, Grandma and Uncle Levi across the aisle, in the row ahead of the ones behind; Ruth by the window */
  const sit = (id, x, z) => K.person(Q, id, x, z, PI / 2, { seat: { top: SEAT_TOP, x, z, ry: PI / 2 } });
  sit("mum", -0.9, -0.55);
  sit("boy", -0.9, -1.07);
  sit("adina", -0.9, 0.55);
  sit("levi", -0.9, 1.07);
  /* fellow passengers, rows behind and one in front, going to see the Emperor too */
  const seats = [];
  for (const x of [-1.8, -2.7, -3.6]) for (const z of [-1.07, -0.55, 0.55, 1.07]) seats.push([x, z]);
  seats.push([0, 1.07]);   /* one in the row ahead, by the far window: none beside the harbour-window camera */
  seats.forEach(([x, z], i) => {
    if (i % 5 === 3) return;   /* a few empty places, so it is a full bus and not a waxwork */
    Q.ambient.push({ id: "rp" + i, x, z, ry: PI / 2, look: 300 + i * 7, behaviour: { kind: "sit", seat: { top: SEAT_TOP, x, z, ry: PI / 2 }, clips: ["SitIdle", "SitIdle2", "SitTalk"] } });   /* more than one way of sitting: on SitIdle alone four of them sat a minute with nothing changing (ambient check, 6 December 2026) */
  });
  return Q;
}
