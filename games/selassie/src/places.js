/* General pictures of a Kingston yard and street, a road, and the airport.
   Airport massing, propeller aircraft and period clothes follow the sources in the game doc. */
import * as THREE from "three";
import {
  T,
  std,
  solid,
  flat,
  mesh,
  box,
  cyl,
  plane,
  grp,
  rng,
  batchStatic,
} from "./gfx.js";
import { palm, tree, boardHouse, marketBasket } from "./period-props.js";
import * as P from "./props.js";
import { airportDetail } from "./airport-detail.js";
import { enrichYard, enrichMemory } from "./life.js";
import { downtown, parade, road as palisadoesRoad, lane, dressYard } from "./kingston.js";
import { ride } from "./bus-ride.js";
import { louvreHouse, drums } from "./kingston-props.js";
import { hillRange } from "../../../engine/hills.js";
const palette = {
  yard: 0xd9cbae,
  memory: 0xc5ac83,
  road: 0x99b6ad,
  airport: 0xb8c0b7,
  downtown: 0xd5ccb6,
  parade: 0xcfcab4,
  ride: 0xd8cfb4,
  lane: 0x8a8070,
};
function base(id, bounds, start) {
  return {
    id,
    group: grp(),
    bounds,
    start: { x: start[0], z: start[1], yaw: start[2] || 0 },
    walls: [],
    specs: [],
    ambient: [],
    points: {},
    items: {},
    props: {},
    routes: [],
    ground: () => 0,
    reveal: {},   /* a look moment's change, k from 0 to 1 (engine/lookshot.js) */
    light: palette[id],
    ready: false,
  };
}
function wall(Q, x, z, w, d) {
  Q.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
function add(Q, o, x = 0, z = 0, y = 0) {
  o.position.set(x, y, z);
  Q.group.add(o);
  return o;
}
function house(Q, x, z, w = 8, d = 5, colour = [193, 174, 130]) {
  add(
    Q,
    boardHouse(w, d, 2.8, { wall: colour, seed: Math.round(x * z) + 41 }),
    x,
    z,
  );
  wall(Q, x, z, w + 0.2, d + 0.2);
}
function person(Q, id, x, z, ry = 0, extra = {}) {
  Q.specs.push({ id, x, z, ry, ...extra });
}
function plant(Q, x, z, type = "palm", seed = 1) {
  add(Q, type === "palm" ? palm(5.5, seed) : tree(6, seed), x, z);
  wall(Q, x, z, 0.8, 0.8);
}
function action(Q, id, x, z, label, item = null) {
  Q.points[id] = { x, z, label, item };
}
function item(Q, id, obj, x, z, y = 0) {
  P.dynamic(obj);
  Q.items[id] = add(Q, obj, x, z, y);
  return obj;
}
function worktable(Q, x, z, w = 2, d = 1) {
  add(Q, P.table(w, d), x, z);
  wall(Q, x, z, w, d);
}
function sign(Q, text, x, z, w = 2) {
  const g = grp();
  for (const dx of [-w * 0.4, w * 0.4])
    box(0.08, 1.7, 0.08, P.WOOD, dx, 0.85, 0, g);
  const s = P.label(text, w, 0.38);
  s.position.y = 1.4;
  g.add(s);
  add(Q, g, x, z);
  wall(Q, x, z, w, 0.15);
  return g;
}
function ground(Q, mat) {
  if (Q.id !== "airport" && Q.id !== "road") {
    /* one wooded range all the way round (engine/hills.js, rule 10); it was nine scaled balls in a row on the north side only, so the other
       three sides ran flat to the horizon (owner, 6 December 2026: "this environment is bare") */
    Q.group.add(hillRange({ radius: 130, depth: 70, height: 34, seed: 17 + Q.id.length, tone: [0.14, 0.22, 0.15], y: -4 }));
  }
  const p = plane(
    Q.id === "airport" ? 140 : 500,
    Q.id === "airport" ? 220 : 500,
    mat,
    0,
    -0.025,
    0,
    Q.group,
  );
  p.rotation.x = -Math.PI / 2;
  p.receiveShadow = true;
}
function yard() {
  const Q = base("yard", [-17, -14, 17, 19], [0, 13, 0]);
  ground(Q, std(T.dirt([12, 12], [171, 140, 94])));
  // the family's house: plastered, glass louvre windows, a narrow veranda (chapter 1 only: the evening of chapter 6 is in the lane)
  add(Q, louvreHouse(8, 6, { colour: [214, 228, 214], trim: 0x3f6f62, veranda: 1.4 }), -12, -7);
  Q.walls.push([-16.1, -10.1, -7.9, -3.9], [-16, -2.85, -13, -2.6], [-11, -2.85, -8, -2.6]);
  house(Q, 11, -8, 9, 5, [222, 195, 143]);
  house(Q, -12, 15, 8, 5, [192, 159, 124]);
  plant(Q, -13, 5, "tree", 23);
  plant(Q, 13, 12, "palm", 8);
  plant(Q, 15, -2, "palm", 11);
  worktable(Q, -5, -2);
  worktable(Q, 6, -3);
  worktable(Q, 0, -5, 2.5, 1.15);
  item(Q, "tin", P.tin(), -6, -2, 0.83);
  person(Q, "adina", -3, 0, 0.2);
  person(Q, "mum", 5, 0, -0.3);
  person(Q, "levi", 9, 5, -1.4);
  person(Q, "boy", -8, 9, 0.3);
  action(Q, "tin", -6, 0, "Pick up the tin", "tin");
  action(Q, "openTin", -5, 0, "Open the tin");
  /* the lid lifts slowly on its hinge, and the picture inside comes into the light */
  Q.reveal.openTin = (k) => {
    const t = Q.items.tin,
      u = Math.max(0, Math.min(1, (+k - 0.05) / 0.6));
    if (t) t.userData.lid.rotation.x = -1.6 * u * u * (3 - 2 * u);   /* just past upright, resting on its hinge */
  };
  for (let i = 0; i < 3; i++) {   /* three, not eight: the yard felt crowded (owner, 14 December 2026) */
    const x = i % 2 ? -7 : 12,
      z = 2 + i * 1.8;
    Q.ambient.push({
      id: "yard" + i,
      x,
      z,
      look: i,
      behaviour: {
        kind: i % 3 === 0 ? "wander" : "watch",
        area: i % 2 ? [-9, 2, -6, 10] : [10, 2, 12, 10],
        at: [0, 0],
        react: ["Point", "Wave"],
        radius: 1.2,
      },
    });
  }
  Q.keepOff = [
    {
      pts: [
        [0, 13],
        [0, 0],
        [-5, 0],
      ],
      w: 1.3,
    },
    {
      pts: [
        [0, 0],
        [6, 0],
        [9, 5],
      ],
      w: 1.25,
    },
    { at: [-3, 0], r: 1.2 },
  ];
  Q.routes = [
    {
      id: "family yard",
      pts: [
        [0, 13],
        [0, 0],
        [-5, 0],
      ],
      what: "player",
      h: 1.3,
      r: 0.22,
    },
  ];
  enrichYard(Q);
  dressYard(Q);
  return Q;
}
function memory() {
  const Q = base("memory", [-12, -18, 12, 22], [0, 15, 0]);
  ground(Q, std(T.dirt([10, 10], [155, 127, 89])));
  for (let i = 0; i < 4; i++) {
    house(Q, -9, -13 + i * 10, 5, 7, [181 + i * 9, 160 + i * 5, 113]);
    house(Q, 9, -13 + i * 10, 5, 7, [203, 190, 150]);
  }
  worktable(Q, -2, -3, 2.6, 1.1);
  worktable(Q, 3, -8, 2, 1.2);
  sign(Q, "KINGSTON", -5, -13, 2);
  item(Q, "paper", P.card("paper"), -2, -3, 0.83);
  person(Q, "vendor", -3, -5, 2.2, { look: "vendor" });
  const map = grp();
  box(1.5, 0.03, 1.15, P.PAPER, 0, 0.01, 0, map);
  const Africa = new THREE.Shape();
  Africa.moveTo(-0.4, 0.4);
  Africa.lineTo(0.22, 0.38);
  Africa.lineTo(0.35, 0.1);
  Africa.lineTo(0.07, -0.45);
  Africa.lineTo(-0.16, -0.2);
  Africa.lineTo(-0.34, 0.15);
  const continent = mesh(
    new THREE.ShapeGeometry(Africa),
    solid(0x8c8955),
    0,
    0.035,
    0,
    map,
  );
  continent.rotation.x = -Math.PI / 2;
  const pin = mesh(
    new THREE.SphereGeometry(0.035, 8, 6),
    solid(0xad4f39),
    0.22,
    0.06,
    -0.03,
    map,
  );
  Q.props.map = add(Q, map, 3, -8, 0.84);
  action(Q, "paper", -2, -1, "Pick up the newspaper", "paper");
  action(Q, "map", 3, -6, "Place the paper beside the map");
  for (let i = 0; i < 8; i++)
    Q.ambient.push({
      id: "memory" + i,
      x: i % 2 ? -4.5 : 4.5,
      z: -13 + i * 3.5,
      base: "sel_vendor30",
      look: i,
      behaviour: {
        kind: "wander",
        // each strolls its own stretch of the lane, so two people with one face do not walk through each other (engine/faces.js)
        area: i % 2 ? [-5.5, Math.max(-14, -16.2 + i * 3.5), -3.7, Math.min(12, -9.8 + i * 3.5)] : [3.7, Math.max(-14, -16.2 + i * 3.5), 5.5, Math.min(12, -9.8 + i * 3.5)],
        pause: [1, 3],
      },
    });
  Q.keepOff = [
    {
      pts: [
        [0, 15],
        [0, -1],
        [3, -6],
      ],
      w: 1.25,
    },
    { at: [-3, -5], r: 1.2 },
  ];
  enrichMemory(Q);
  return Q;
}
function airport() {
  const Q = base("airport", [-36, -17, 42, 39], [-8, 29, 0]);
  ground(Q, std(T.concrete([75, 75], [166, 170, 161])));
  // Long low terminal, roof spectators, a control tower and open apron: a general reconstruction.
  box(62, 4.2, 8, solid(0xd9d0af), 0, 2.1, 39, Q.group);
  box(65, 0.22, 10, solid(0xe4ddc7), 0, 4.3, 39, Q.group);
  wall(Q, 0, 39, 65, 10);
  for (let x = -27; x <= 27; x += 4) {
    box(2.3, 1.4, 0.05, solid(0x637a77, 0.4), x, 2.4, 34.97, Q.group);
    box(0.12, 3.8, 0.12, P.CREAM, x, 1.9, 34, Q.group);
  }
  const sign = P.label("PALISADOES AIRPORT", 19, 1.1, "#dfd8bc", "#345951");
  sign.position.set(3, 3.6, 34.9);
  sign.rotation.y = Math.PI;
  Q.group.add(sign);
  box(5, 11, 5, solid(0xd5d0b9), -30, 5.5, 30, Q.group);
  box(7, 1.8, 7, solid(0x526a68, 0.5), -30, 11, 30, Q.group);
  box(8, 0.22, 8, P.CREAM, -30, 12, 30, Q.group);
  wall(Q, -30, 30, 8, 8);
  // The DC-6 stands nose west with its port side, and the rear passenger door, towards the crowd and the terminal.
  Q.props.plane = add(Q, P.aircraft(), -4.7, -32);
  Q.props.plane.rotation.y = Math.PI;
  // The boarding steps stand at the rear door (world x 4.3, the door face at z -30.35); their treads are fitted to the descent (descend.js).
  Q.props.stairs = add(Q, P.stairs(), STAIRS_TOP.x, STAIRS_TOP.z);
  P.dynamic(Q.props.stairs);
  Q.props.stairs.visible = false;
  // Keep the playable path clear of the taxiing aircraft and the historically crowded apron.
  // The player bounds stop at the apron edge; background greeters use their own physical footprints.
  const meeting = grp();
  cyl(0.09, 0.09, 2.2, P.WOOD, 0, 1.1, 0, meeting, 8);
  for (let i = 0; i < 5; i++)
    cyl(
      0.1,
      0.1,
      0.2,
      solid(i % 2 ? 0xe9d9a2 : 0x3e7564),
      0,
      0.6 + i * 0.25,
      0,
      meeting,
      8,
    );
  add(Q, meeting, -8, 20);
  wall(Q, -8, 20, 0.25, 0.25);
  person(Q, "mum", -6, 19, 0.3);
  person(Q, "adina", -4, 17, -0.1);
  person(Q, "levi", -10, 14, 0.6);
  person(Q, "boy", -10, 21, 0.4);
  person(Q, "visitor", 2, 16, -0.3);
  person(Q, "emperor", STAIRS_TOP.x, STAIRS_TOP.z, 0, {
    ground: STAIRS_TOP.y,
    historical: true,
  });
  person(Q, "planno", 2.75, -26.0, 0.35, { historical: true });
  worktable(Q, -2, 19, 1.5, 0.7);
  action(Q, "meeting", -8, 22, "The family meeting place");
  action(Q, "horizon", -3, 8, "Look toward the runway");
  /* a windsock on its mast beyond the apron, toward the runway: limp after the rain, then lifting as the breeze comes */
  const sockMast = grp(Q.group, 5, 0, -60);   /* west of the taxiway, clear of the aircraft's wing as it comes in */
  sockMast.scale.setScalar(1.5);
  cyl(0.07, 0.1, 6.5, solid(0xe8e4d8, 0.6), 0, 3.25, 0, sockMast, 8);
  const sockPivot = grp(sockMast, 0, 6.2, 0);
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xe8742a, roughness: 0.8, side: THREE.DoubleSide }),
    whiteMat = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8, side: THREE.DoubleSide });
  mesh(new THREE.TorusGeometry(0.32, 0.03, 5, 14), solid(0x7a7a72, 0.5, 0.5), 0, 0, 0.4, sockPivot).rotation.y = Math.PI / 2;
  box(0.05, 0.05, 0.4, solid(0x7a7a72, 0.5, 0.5), 0, 0, 0.2, sockPivot);   /* the swivel arm from the mast to the ring */
  for (let i = 0; i < 4; i++) {
    const r0 = 0.32 - i * 0.05,
      seg = mesh(new THREE.CylinderGeometry(r0 - 0.05, r0, 0.62, 12, 1, true), i % 2 ? whiteMat : sockMat, 0, 0, 0.71 + i * 0.62, sockPivot);
    seg.rotation.x = Math.PI / 2;
  }
  sockPivot.traverse((o) => {
    o.userData.noBatch = true;
    o.userData.fixed = true;   /* held on its mast */
  });
  sockMast.rotation.y = -Math.PI / 2;   /* the breeze off the sea blows it west, side on to the crowd */
  /* The sock hangs limp until "Look toward the runway" is done, lifts during that look, and from then on streams out and flutters with the gusts (owner, 6 December
     2026: "the windsock is not showing any movement.. much less animating to this dialogue"). lift: 0 limp .. 1 full; the frame loop calls Q.tickers every frame. */
  let lift = 0;
  const setSock = (t = 0) => {
    const sway = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 0.37 + 1) * 0.5;
    sockPivot.rotation.x = 1.25 * (1 - lift) + (Math.sin(t * 4.1) * 0.05 + Math.sin(t * 1.7) * 0.06) * lift + Math.sin(t * 2.2) * 0.03 * (1 - lift);
    sockPivot.rotation.y = sway * (0.1 * lift + 0.04);
    sockPivot.rotation.z = Math.sin(t * 5.3) * 0.03 * lift;
  };
  Q.reveal.horizon = (k) => {
    const u = Math.max(0, Math.min(1, +k / 0.8));
    lift = u * u * (3 - 2 * u);
    setSock(performance.now() / 1000);
  };
  Q.show = (api) => {
    lift = api.S.stage >= 46 ? 1 : 0;
    setSock(performance.now() / 1000);
  };
  (Q.tickers ||= []).push((t) => setSock(t));
  setSock(0);
  let i = 0;
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 16; col++) {
      const x = -31 + col * 4.4 + (row % 2) * 0.5 + Math.sin(i * 7.1) * 0.65,
        z = -12 + row * 4 + Math.cos(i * 3.7) * 0.6; // clear of the wing tip's line (z -14) as the aircraft taxis in
      if (x > -13 && x < 6 && z > 6) continue;
      const chat = i % 7 === 0 || i % 7 === 1;
      Q.ambient.push({
        id: "crowd" + i,
        x,
        z,
        look: i,
        behaviour: chat
          ? { kind: "chat", group: "airport" + Math.floor(i / 7) }
          : {
              kind: i % 5 === 0 ? "wander" : "watch",
              area: [x - 1.35, z - 1.35, x + 1.35, z + 1.35],
              min: 0.75,
              at: [4.3, -29],
              react: ["Wave", "Clap", "Point"],
              every: [2, 4],
              pause: [1, 3],
            },
      });
      i++;
    }
  /* Nyabinghi drums in the waiting crowd, where the crowd look sees them (its line says "Flags, drums and palm fronds fill the apron"; the drums were
     only heard: 12 December 2026). The Parade's two drums (kingston-props.js) on a low wooden stand, so the skins come to the hands of the two men who
     play them standing. There is no drumming clip in the library, so they beat a slow clap over the skins; at the look's distance it reads as playing. */
  {
    const dx = 5.4, dz = -2.5, wood = solid(0x5a3f28, 0.85), set = grp(Q.group, dx, 0, dz);
    box(1.05, 0.06, 0.52, wood, 0.25, 0.36, 0.02, set);
    for (const [x, z] of [[-0.22, -0.2], [0.72, -0.2], [-0.22, 0.24], [0.72, 0.24]]) box(0.05, 0.36, 0.05, wood, x, 0.18, z, set);
    const kit = drums();
    kit.position.y = 0.39;
    set.add(kit);
    wall(Q, dx + 0.25, dz + 0.02, 1.15, 0.62);
    for (const [i, ox, base] of [[0, -0.05, "sel_rastatam66"], [1, 0.62, "sel_rastaman66"]])
      Q.ambient.push({ id: "drummer" + i, x: dx + ox, z: dz - 0.64, look: 401 + i, base, keep: true, behaviour: { kind: "watch", at: [dx + ox, dz + 6], idles: ["Clap"], react: ["Clap"], every: [3, 5] } });   /* behind the drums, facing them (and the crowd look) */
  }
  airportDetail(Q);
  Q.keepOff = [
    {
      pts: [
        [-8, 29],
        [-8, 22],
        [-6, 19],
        [-3, 8],
      ],
      w: 1.4,
    },
    { at: [-4, 17], r: 1.5 },
    { at: [-10, 14], r: 1.5 },
    { at: [2, 16], r: 1.3 },
  ];
  Q.routes = [
    {
      id: "family meeting path",
      pts: [
        [-8, 29],
        [-8, 22],
        [-6, 19],
        [-3, 8],
      ],
      what: "player",
      h: 1.3,
      r: 0.22,
    },
  ];
  return Q;
}
/* the kit the Kingston places (kingston.js) build with */
const KIT = { base, add, wall, person, plant, action, item, sign };
/* chapter by chapter: yard and memory (1), downtown (2), parade then road (3), airport (4 and 5), lane (6) */
export const BUILDERS = {
  yard,
  memory,
  downtown: () => downtown(KIT),
  parade: () => parade(KIT),
  ride: () => ride(KIT),
  road: () => palisadoesRoad(KIT),
  airport,
  lane: () => lane(KIT),
};
/* the top of the boarding steps, where Haile Selassie stands: just in front of the DC-6's rear door, level with its sill */
export const STAIRS_TOP = { x: 4.3, z: -29.72, y: 2.56 };
export function buildPlace(id) {
  const Q = BUILDERS[id]();
  Q.group.name = id;
  return Q;
}
export function mergePlace(Q) {
  return batchStatic(Q.group);
}
