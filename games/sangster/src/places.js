/* The places of the story. Chapter 1 (April 1963): the Ministry of Finance in Kingston, the chamber of Gordon House, and Black River in June 1933
   (Mr Dixon's memory). What follows a source, and what is still a general picture, is in docs/games/sangster.md ("Places, clothes and the record").
   Every place lists its people with something to do (engine/ambient.js behaviours), its walking walls, what the story changes in it
   (Q.reveal, Q.enter) and its part in a camera scene (Q.films). The furniture and machines are built in office.js, each piece one group (owner rule 8).
   Story people: person(). Background people: crowd(), each a body made for the year and the place (tools/sangster/people). */
import * as THREE from "three";
import { T as TX, cv, std, solid, box, cyl, plane, grp, batchStatic } from "./gfx.js";
import { palm } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import * as O from "./office.js";
import { TASKS } from "./steps.js";
import { buildingMat } from "../../../engine/building-tex.js";
import { sashWindow, paintedBoards, weatherZinc } from "../../../engine/house-detail.js";
import { flutter } from "../../../engine/cloth-wind.js";

const base = (id, bounds, start) => ({
  id,
  group: grp(),
  bounds: { x0: bounds[0], z0: bounds[1], x1: bounds[2], z1: bounds[3] },
  start: { x: start[0], z: start[1], yaw: start[2] || 0 },
  walls: [],
  specs: [],
  ambient: [],
  points: {},
  items: {},
  props: {},
  routes: [],
  tickers: [],
  keepOff: [],
  reveal: {},
  films: {},
  danger: {},
  ground: () => 0,
});
function add(Q, o, x = 0, z = 0, y = 0, ry = 0) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  Q.group.add(o);
  return o;
}
function wall(Q, x, z, w, d) {
  Q.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
/* a solid thing: add it and its walking wall (w along x, d along z before turning; quarter turns swap them) */
function solid1(Q, o, x, z, w, d, ry = 0, y = 0) {
  add(Q, o, x, z, y, ry);
  const q = Math.abs(Math.round(ry / (Math.PI / 2))) % 2 === 1;
  wall(Q, x, z, q ? d : w, q ? w : d);
  return o;
}
/* a story person. life: what they do when not talking (an ambient behaviour). opts: held */
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body (tools/sangster/people); life an ambient behaviour; opts: id, held */
function crowd(Q, look, x, z, ry, life, opts = {}) {
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...opts });
}
function ground(Q, mat, size = 500, x = 0, z = 0, y = -0.025) {
  const p = plane(size, size, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
/* a strip of ground laid just over the terrain: a road, a yard */
function strip(Q, w, d, mat, x, z, y = 0.012) {
  const p = plane(w, d, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const dyn = (o) => {
  o.traverse((n) => (n.userData.noBatch = true));
  return o;
};
const sm = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (k, a, b) => sm((k - a) / (b - a));
/* a camera scene's hold on some people: while it runs they leave their everyday life (stage(t, people) moves them); when it stops
   (t = -1) each goes back where they stood, facing as they faced */
function filmHold(Q, ids, stage = () => {}) {
  let homes = null;
  return (t) => {
    const ns = ids.map((id) => Q.people.find((p) => p.id === id)).filter(Boolean);
    if (t < 0) {
      if (homes)
        ns.forEach((n, i) => {
          n.m.position.set(homes[i][0], 0, homes[i][1]);
          n.m.rotation.set(0, homes[i][2], 0);
          Q.storyLife.hold(n, false);
          n.ctl.rest?.();
        });
      homes = null;
      stage(-1, ns);
      return;
    }
    if (!homes) {
      homes = ns.map((n) => [n.m.position.x, n.m.position.z, n.m.rotation.y]);
      ns.forEach((n) => Q.storyLife.hold(n, true));
    }
    stage(t, ns);
  };
}
/* a flag hanging still from a pole indoors, in soft folds (owner rule 22: a cloth that does not blow says why) */
function hangingFlag(w = 0.9, h = 0.6) {
  const geo = new THREE.PlaneGeometry(w, h, 18, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + w / 2) / w, v = (h / 2 - p.getY(i)) / h;
    p.setZ(i, Math.sin(u * Math.PI * 5) * 0.035 * u);
    p.setY(i, p.getY(i) - u * u * 0.22 * (0.6 + v * 0.4));   /* the fly droops towards the floor */
  }
  geo.computeVertexNormals();
  geo.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: O.jamaicaFlagTex(), roughness: 0.85, side: THREE.DoubleSide }));
  m.name = "flag";
  m.userData.still = "indoors, no wind: it hangs in folds from its pole";
  return m;
}
/* a flag on a floor stand: a polished pole with a brass finial on a weighted foot, the flag hung from its top */
function flagStand() {
  const g = grp(), wood = solid(0x5a2f1e, 0.5), brass = solid(0xb8963c, 0.35, 0.75);
  cyl(0.18, 0.2, 0.06, brass, 0, 0.03, 0, g, 18);
  cyl(0.018, 0.018, 2.3, wood, 0, 1.2, 0, g, 10);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), brass);
  top.position.y = 2.38;
  g.add(top);
  const f = hangingFlag(0.9, 0.6);
  f.position.set(0.02, 2.0, 0);
  g.add(f);
  return g;
}
/* ceiling lights of the 1960s: a long fluorescent fitting, its tube glowing */
function tubeLight(len = 1.25) {
  const g = grp();
  box(len, 0.06, 0.16, solid(0xe8e6de, 0.5, 0.2), 0, 0, 0, g);
  box(len - 0.06, 0.03, 0.06, new THREE.MeshBasicMaterial({ color: 0xf6f8f2 }), 0, -0.045, 0, g);
  return g;
}
/* a plain wall clock with a white face */
function wallClock(r = 0.17) {
  const g = grp();
  cyl(r + 0.02, r + 0.02, 0.05, solid(0x2a2a2c, 0.4, 0.3), 0, 0, 0, g, 28).rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(r, 28),
    new THREE.MeshStandardMaterial({
      roughness: 0.6,
      map: cv(128, 128, (x, W, H) => {
        x.fillStyle = "#f4f1e8";
        x.fillRect(0, 0, W, H);
        x.fillStyle = "#222";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.fillRect(W / 2 + Math.sin(a) * 52 - 2, H / 2 - Math.cos(a) * 52 - 5, 4, 10);
        }
        x.strokeStyle = "#222";
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(64, 64);
        x.lineTo(64 + 30, 64 - 6);
        x.moveTo(64, 64);
        x.lineTo(64 - 8, 64 - 44);
        x.stroke();
      }),
    }),
  );
  face.position.z = 0.026;
  g.add(face);
  return g;
}

/* ---------- 1. The Ministry of Finance, Kingston, April 1963 ----------
   A general picture of a Kingston government office of the time (its real address is not known: docs/games/sangster.md). Terrazzo-coloured tiles,
   walls painted two tones, glass louvre windows, ceiling fans, rows of clerks' desks, and the Minister's own office behind a panelled partition. */
function ministry() {
  const X0 = -5.6, X1 = 5.6, Z0 = -5.4, Z1 = 4.4, H = 3.2, T = 0.3;
  const Q = base("ministry", [X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4], [-1.6, 3.4, 0]);
  Q.floor = "tile";
  Q.indoor = true;
  Q.beds = { room: 0.06, crowd: 0.02 };
  Q.light = { top: 0x9ab8c8, hor: 0xece4cc, fog: [0xdcd8c8, 40, 200], sun: [0xfff2d8, 1.3, 10, 30, 10], hemi: [0xfffaf0, 0x9a927e, 2.6], fill: 1.5 };
  Q.view = { pos: [4.6, 2.2, 3.6], look: [-1.5, 1.2, -3] };
  /* floor: asphalt tiles in two tones, laid square */
  const tiles = cv(256, 256, (x, w, h) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? "#c9c1a8" : "#a9b09a";
        x.fillRect(i * 64, j * 64, 64, 64);
        x.fillStyle = "rgba(0,0,0,0.05)";
        for (let k = 0; k < 30; k++) x.fillRect(i * 64 + ((k * 37) % 62), j * 64 + ((k * 53) % 62), 2, 2);
      }
    x.strokeStyle = "rgba(60,55,45,0.35)";
    x.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke();
      x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke();
    }
  }, [(X1 - X0) / 1.2, (Z1 - Z0) / 1.2]);
  const wallM = solid(0xece2c6, 0.9, 0, { userData: { noSurface: true } });   /* smooth cream gloss paint (NLJ office photographs of the time): kept out of the engine's limewash pictures (engine/surfaces.js) */
  Q.group.add(W.room({ x0: X0, z0: Z0, x1: X1, z1: Z1, h: H, floor: std(tiles, 0.6), ceiling: solid(0xf2efe6, 0.95, 0, { userData: { noSurface: true } }), beams: false }));   /* a smooth painted ceiling */
  /* outer walls: louvre windows along the north (back) and east walls */
  const WIN = { w: 1.2, h: 1.35, sill: 0.95 };
  const north = [-4.1, -1.7, 0.6, 3.8], east = [-4.0, 0.0, 2.6];
  W.wallRun(Q.group, [X0, Z0, X1, Z0], H, wallM, north.map((x) => ({ at: x - X0, ...WIN })), T);
  W.wallRun(Q.group, [X1, Z0, X1, Z1], H, wallM, east.map((z) => ({ at: z - Z0, ...WIN })), T);
  W.wallRun(Q.group, [X1, Z1, X0, Z1], H, wallM, [], T);
  W.wallRun(Q.group, [X0, Z1, X0, Z0], H, wallM, [], T);
  for (const x of north) add(Q, O.louvreWindow(WIN.w, WIN.h), x, Z0, WIN.sill + WIN.h / 2, 0);
  for (const z of east) add(Q, O.louvreWindow(WIN.w, WIN.h), X1, z, WIN.sill + WIN.h / 2, -Math.PI / 2);
  Q.walls.push([X0 - 0.3, Z0 - 0.3, X1 + 0.3, Z0 + 0.16], [X0 - 0.3, Z1 - 0.16, X1 + 0.3, Z1 + 0.3], [X0 - 0.3, Z0, X0 + 0.16, Z1], [X1 - 0.16, Z0, X1 + 0.3, Z1]);
  /* the dado: the lower wall painted pale green, a dark rail along its top, and a skirting (one group per wall run) */
  const dado = solid(0xa9bba2, 0.55), rail = solid(0x4a3a2a, 0.6);
  const dadoRun = (x, z, len, ry) => {
    const g = grp();
    box(len, 0.9, 0.02, dado, 0, 0.45, 0, g);   /* below the window sills (0.95) */
    box(len, 0.04, 0.04, rail, 0, 0.92, 0.01, g);
    box(len, 0.12, 0.03, rail, 0, 0.06, 0.006, g);
    add(Q, g, x, z, 0, ry);
  };
  /* the dado runs between the windows' sills and stops at the door (it sits under the windows, so it runs on beneath them) */
  dadoRun(0, Z0 + T / 2 + 0.012, X1 - X0 - T, 0);
  dadoRun(-3.85, Z1 - T / 2 - 0.012, 3.2, Math.PI);   /* either side of the door and its frame */
  dadoRun(2.25, Z1 - T / 2 - 0.012, 6.4, Math.PI);
  dadoRun(X0 + T / 2 + 0.012, (Z0 + Z1) / 2, Z1 - Z0 - T, Math.PI / 2);
  dadoRun(X1 - T / 2 - 0.012, (Z0 + Z1) / 2, Z1 - Z0 - T, -Math.PI / 2);
  /* the way in from the corridor: a glazed door in the south wall, with the Ministry's name over it */
  add(Q, W.makeDoor({ w: 1.0, h: 2.15, kind: "glazed", color: 0x5a3a24, frame: 0xe8e2d0, handle: "lever" }), -1.6, Z1 - T / 2, 0, Math.PI);
  const sign = O.card("MINISTRY OF FINANCE", 1.3, 0.2, { bg: "#1f2f26", fg: "#e8dcb4" });
  add(Q, sign, -1.6, Z1 - T / 2 - 0.012, 2.45, Math.PI);
  /* the Minister's office: a panelled partition, wood to 1.05 m and reeded glass above, with an open door */
  const PX = 2.0, PZ = -2.6, DOOR = 3.4, pan = solid(0x7a5032, 0.55), frame = solid(0x4a2f1e, 0.55);
  const glass = new THREE.MeshStandardMaterial({ color: 0xd8e2de, roughness: 0.35, transparent: true, opacity: 0.55 });
  const partition = (ax, az, bx, bz, gaps) => {
    W.wallRun(Q.group, [ax, az, bx, bz], 1.05, pan, gaps, 0.1);
    const seg = W.wallRun(Q.group, [ax, az, bx, bz], H, frame, gaps.map((g) => ({ ...g, h: g.h })), 0.1);
    /* the glass band: the frame run above is cut back to a top rail and posts, and the glass fills between them */
    [...seg.children].forEach((c) => {
      if (c.geometry.parameters.height > 1.5) {
        const w = c.geometry.parameters.width, x = c.position.x;
        seg.remove(c);
        box(w, 0.25, 0.1, frame, x, H - 0.125, 0, seg);   /* the top rail */
        box(w, 0.06, 0.12, frame, x, 1.08, 0, seg);   /* the cap on the panels */
        box(w, 2.15 - 1.11, 0.012, glass, x, (1.11 + 2.15) / 2, 0, seg);
        box(w, H - 0.25 - 2.15, 0.1, frame, x, (2.15 + H - 0.25) / 2, 0, seg);   /* solid above the door head */
        for (let p = -w / 2 + 0.03; p <= w / 2 + 0.001; p += Math.max(0.6, w / Math.max(1, Math.round(w / 0.9)))) box(0.06, 2.15 - 1.11, 0.11, frame, x + p, (1.11 + 2.15) / 2, 0, seg);
      }
    });
  };
  partition(PX, Z0 + T / 2, PX, PZ, []);
  partition(PX, PZ, X1 - T / 2, PZ, [{ at: DOOR - PX, w: 1.0, h: 2.15 }]);
  Q.walls.push([PX - 0.07, Z0, PX + 0.07, PZ + 0.07], [PX, PZ - 0.07, DOOR - 0.5, PZ + 0.07], [DOOR + 0.5, PZ - 0.07, X1, PZ + 0.07]);
  const door = W.makeDoor({ w: 0.95, h: 2.1, kind: "panel", color: 0x5a3a24, frame: 0x4a2f1e, handle: "knob", open: -0.85 });
  add(Q, door, DOOR, PZ + 0.05, 0, 0);
  add(Q, O.card("MINISTER", 0.36, 0.09, { bg: "#c8a25a", fg: "#2a1a10" }), DOOR, PZ + 0.062, 2.45, 0);   /* on the frame over the door */
  /* ceiling: fluorescent fittings and fans */
  for (const [x, z] of [[-3.4, -2.4], [-0.8, -2.4], [-3.4, 1.2], [-0.8, 1.2], [3.3, 0.6], [3.8, -4.0]]) add(Q, tubeLight(), x, z, H - 0.04);
  const fans = [];
  for (const [x, z] of [[-2.1, -0.6], [2.9, 1.6], [3.8, -4.4]]) {
    const f = dyn(O.ceilingFan(0.55));
    add(Q, f, x, z, H);
    fans.push(f.userData.spin);
  }
  Q.tickers.push((t, dt) => fans.forEach((s, i) => (s.rotation.y += (dt || 0.016) * (3.4 + i * 0.3))));
  /* ---- Miss Gayle's desk: the typewriter, the speech in its folder beside it, a tray of carbons ---- */
  const gayleDesk = O.clerkDesk(1.3, 0.7);
  solid1(Q, gayleDesk, -3.45, -2.3, 1.3, 0.7, Math.PI);
  const tw = dyn(O.typewriter());
  add(Q, tw, -3.45, -2.36, 0.76, Math.PI);
  add(Q, O.trays(), -3.95, -2.12, 0.76, Math.PI);
  add(Q, O.swivelChair(), -3.45, -3.02, 0, 0);
  /* the last page coming out of the machine: the carriage steps along as she types, rings, and slides back; the sheet rises line by line */
  const car = tw.userData.carriage, paper = tw.userData.paper, car0 = car.position.x, pY = paper.position.y;
  Q.reveal.typing = (k) => {
    k = Math.min(1, +k);
    const typed = span(k, 0.05, 0.8);
    /* across the line a letter at a time, then the return slides it back to the start of the next line */
    car.position.x = k <= 0 ? car0 : k < 0.85 ? car0 + 0.07 - Math.floor(typed * 14) * 0.01 : car0 - 0.07 + 0.14 * span(k, 0.85, 0.97);
    paper.position.y = pY + (k <= 0 ? 0 : Math.floor(typed * 6) * 0.006 + (k > 0.85 ? 0.006 : 0));
  };
  /* ---- Mr Dixon's desk: the adding machine, ledgers, his calendar on the wall behind ---- */
  const dixDesk = O.clerkDesk(1.2, 0.7);
  solid1(Q, dixDesk, -0.75, -2.0, 1.2, 0.7, 0);
  const adder = dyn(O.addingMachine());
  add(Q, adder, -0.75, -1.92, 0.76, 0);
  add(Q, O.folders(4, 2), -1.18, -2.12, 0.76, 0.1);
  add(Q, P.ledger(), -0.28, -2.15, 0.76, -0.2);
  add(Q, O.swivelChair(), -1.7, -1.35, 0, 0.9);   /* his chair, pushed back: he stands at the window */
  wall(Q, -1.7, -1.35, 0.55, 0.55);
  add(Q, O.calendar1963(), -0.2, Z0 + T / 2 + 0.035, 1.75, 0);
  add(Q, wallClock(), -2.9, Z0 + T / 2 + 0.04, 2.45, 0);
  const crank = adder.userData.crank;
  Q.reveal.adder = (k) => {
    k = Math.min(1, +k);
    crank.rotation.x = -Math.PI * 2 * span(k, 0.35, 0.8);
    const total = "£  4,317 . 12 . 6";
    adder.userData.show(k >= 0.8 ? total : k > 0.35 ? "£  " + String(Math.floor(span(k, 0.35, 0.8) * 4317)).padStart(4, " ") + " . " + String(Math.floor(k * 19)).padStart(2, " ") + " . " + Math.floor(k * 11) : "£   0 . 0 . 0");
  };
  /* ---- two more clerks' desks to the south, and the filing cabinets along the west wall ---- */
  solid1(Q, O.clerkDesk(1.2, 0.7), -0.75, 1.7, 1.2, 0.7, Math.PI);
  add(Q, O.swivelChair(), -0.75, 1.02, 0, 0);
  add(Q, O.folders(3, 5), -0.4, 1.78, 0.76, 0.3);
  add(Q, P.sheet(""), -0.85, 1.6, 0.76, 0.1);
  solid1(Q, O.clerkDesk(1.2, 0.7), -3.45, 1.7, 1.2, 0.7, Math.PI);
  add(Q, O.swivelChair(), -3.45, 1.0, 0, 0.3);
  wall(Q, -3.45, 1.0, 0.55, 0.55);
  add(Q, O.telephone(), -3.05, 1.82, 0.76, Math.PI + 0.2);
  add(Q, O.trays(), -3.85, 1.75, 0.76, Math.PI);
  for (let i = 0; i < 4; i++) solid1(Q, O.filingCabinet(), X0 + T / 2 + 0.33, -0.9 + i * 0.5, 0.62, 0.48, Math.PI / 2);
  solid1(Q, O.lawBookcase(1.2, 4), X0 + T / 2 + 0.2, 2.6, 1.2, 0.38, Math.PI / 2);
  solid1(Q, O.hatStand(), -0.4, Z1 - 0.5, 0.4, 0.4);
  /* ---- the Minister's office: his desk facing the door, a bookcase of law and finance, the flag, his hat on the stand ---- */
  const mdesk = O.pedestalDesk(1.6, 0.85);
  solid1(Q, mdesk, 3.55, -4.2, 1.6, 0.85, Math.PI);
  add(Q, O.swivelChair(), 3.55, -5.0, 0, 0);
  add(Q, O.pad(), 3.05, -4.35, 0.764, 0.1);
  add(Q, O.penSet(), 3.98, -4.45, 0.764, Math.PI);
  add(Q, O.telephone(), 4.12, -3.95, 0.764, Math.PI - 0.3);
  add(Q, O.trays(), 2.98, -3.98, 0.764, Math.PI);
  const visitor = O.houseChair(0x6a4a32);   /* a chair for a visitor, set to one side of the door's swing */
  add(Q, visitor, 4.75, -3.4, 0, face(4.75, -3.4, 3.8, -4.2));
  wall(Q, 4.75, -3.4, 0.5, 0.5);
  solid1(Q, O.lawBookcase(1.3, 7), X1 - T / 2 - 0.2, -4.0, 1.3, 0.38, -Math.PI / 2);
  solid1(Q, flagStand(), 2.4, -5.0, 0.4, 0.4);
  solid1(Q, O.hatStand(), 2.35, -3.0, 0.4, 0.4);
  /* people. Miss Gayle at her typewriter; Mr Dixon by his desk; the Minister at his. A clerk writes at the south desk; another files */
  person(Q, "gayle", "gayle", -3.45, -3.02, 0, { kind: "sit", seat: { top: 0.46, x: -3.45, z: -3.02, ry: 0 }, clips: ["Write", "SitIdle"] });
  person(Q, "dixon", "dixon", 0.35, -2.35, face(0.35, -2.35, -0.6, -0.8), { kind: "watch", at: [-0.6, -0.8], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [5, 9] });
  person(Q, "sangster", "sangster", 3.55, -5.0, 0, { kind: "sit", seat: { top: 0.46, x: 3.55, z: -5.0, ry: 0 }, clips: ["SitIdle", "SitIdle2"] });
  crowd(Q, "sg_clerk63", -0.75, 1.02, 0, { kind: "sit", seat: { top: 0.46, x: -0.75, z: 1.02, ry: 0 }, clips: ["SitIdle2", "SitIdle"] });
  crowd(Q, "sg_clerk63", X0 + 1.05, 0.15, -Math.PI / 2, { kind: "work", clips: ["PickUp", "Idle"], work: [8, 14], rest: [3, 5], face: [X0, 0.15], react: ["HeadTurn"] });
  Q.films.ministry = filmHold(Q, []);
  Q.keepOff = [
    { pts: [[-1.6, 3.4], [-2.6, -1.3]], w: 0.8 },
    { pts: [[-2.6, -1.3], [3.4, -2.0], [3.4, -3.25]], w: 0.8 },
    { at: [-0.2, -0.6], r: 0.6 },
  ];
  return Q;
}

/* ---------- 2. Gordon House, Kingston: the chamber of the House of Representatives ----------
   Opened on 26 October 1960 (docs/games/sangster.md, "Gordon House"). The chamber after NLJ items 584 and 1966: members' desks with pale tops and
   light fronts in long curved rows, chairs with tubular steel arms, panelled walls, the Table with the mace on its brackets, the Speaker's chair at
   the head. The Speaker and the Marshal are not named in any source found, and have no words. */
function gordon() {
  const X = 7.2, Z0 = -8.0, Z1 = 7.2, H = 6.0, T = 0.4;
  const Q = base("gordon", [-X + 0.45, Z0 + 0.5, X - 0.45, Z1 - 0.45], [0, 6.2, 0]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.06, crowd: 0.04 };
  Q.light = { top: 0x9ab8c8, hor: 0xe6dcc0, fog: [0xd6d0bc, 40, 200], sun: [0xfff0d0, 1.2, 10, 30, 10], hemi: [0xfff8ea, 0x8f8470, 2.6], fill: 1.5 };
  Q.view = { pos: [5.2, 2.2, 4.0], look: [-1, 1.3, -3] };
  const panelM = buildingMat("wood", { tint: 0xd8b48a, repeat: [6, 1] });
  const upper = solid(0xf0ebdd, 0.9, 0, { userData: { noSurface: true } });   /* smooth white upper walls (the 2005 photograph; docs/games/sangster.md), not limewash (engine/surfaces.js) */
  Q.group.add(W.room({ x0: -X, z0: Z0, x1: X, z1: Z1, h: H, floor: buildingMat("wood", { tint: 0x8a6446, repeat: [8, 8] }), ceiling: solid(0xf0ece2, 1), beams: false }));
  /* walls: high windows of glass louvres along both sides, letting in the daylight over the members' heads */
  const HIGH = { w: 1.6, h: 1.4, sill: 3.4 }, sideZ = [-5.5, -2.5, 0.5, 3.5];
  W.wallRun(Q.group, [-X, Z1, -X, Z0], H, upper, sideZ.map((z) => ({ at: Z1 - z, ...HIGH })), T);
  W.wallRun(Q.group, [X, Z0, X, Z1], H, upper, sideZ.map((z) => ({ at: z - Z0, ...HIGH })), T);
  W.wallRun(Q.group, [-X, Z0, X, Z0], H, upper, [], T);
  W.wallRun(Q.group, [X, Z1, -X, Z1], H, upper, [], T);
  for (const z of sideZ) {
    add(Q, O.louvreWindow(HIGH.w, HIGH.h, 0xe8eee8), -X, z, HIGH.sill + HIGH.h / 2, Math.PI / 2);
    add(Q, O.louvreWindow(HIGH.w, HIGH.h, 0xe8eee8), X, z, HIGH.sill + HIGH.h / 2, -Math.PI / 2);
  }
  Q.walls.push([-X - 0.3, Z0 - 0.3, X + 0.3, Z0 + 0.2], [-X - 0.3, Z1 - 0.2, X + 0.3, Z1 + 0.3], [-X - 0.3, Z0, -X + 0.2, Z1], [X - 0.2, Z0, X + 0.3, Z1]);
  /* the panelling: 2.6 m of light wood round the chamber, in tall panels with a moulded rail along the top (one group per wall) */
  const rail = solid(0x6a4a2e, 0.5);
  const panels = (x, z, len, ry) => {
    const g = grp();
    box(len, 2.6, 0.03, panelM, 0, 1.3, 0, g);
    for (let p = -len / 2 + 0.6; p < len / 2; p += 1.2) box(0.04, 2.5, 0.05, rail, p, 1.28, 0.01, g);
    box(len, 0.08, 0.07, rail, 0, 2.62, 0.02, g);
    box(len, 0.14, 0.05, rail, 0, 0.07, 0.01, g);
    add(Q, g, x, z, 0, ry);
  };
  panels(0, Z0 + T / 2 + 0.016, 2 * X - T, 0);
  panels(-X + T / 2 + 0.016, (Z0 + Z1) / 2, Z1 - Z0 - T, Math.PI / 2);
  panels(X - T / 2 - 0.016, (Z0 + Z1) / 2, Z1 - Z0 - T, -Math.PI / 2);
  panels(0, Z1 - T / 2 - 0.016, 2 * X - T, Math.PI);
  /* the ceiling: a grid of coffers with lamps hanging on rods */
  for (let x = -6; x <= 6.01; x += 2) box(0.12, 0.25, Z1 - Z0 - T, solid(0xe6e0d2, 1), x, H - 0.125, (Z0 + Z1) / 2, Q.group);
  for (let z = Z0 + 2; z < Z1 - 0.5; z += 2.4) box(2 * X - T, 0.25, 0.12, solid(0xe6e0d2, 1), 0, H - 0.125, z, Q.group);
  for (const x of [-4, 0, 4])
    for (const z of [-5.0, -1.0, 3.0]) {
      const g = grp();
      cyl(0.012, 0.012, 1.4, solid(0x3a3a38, 0.5, 0.5), 0, -0.7, 0, g, 6);
      cyl(0.22, 0.32, 0.22, solid(0xe8e2d0, 0.6), 0, -1.5, 0, g, 18);
      cyl(0.2, 0.2, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), 0, -1.62, 0, g, 18);
      add(Q, g, x, z, H);
    }
  /* ---- the Speaker's chair at the head of the chamber, the flag beside it ---- */
  const SPZ = -6.7;
  solid1(Q, O.speakerChair(), 0, SPZ, 2.0, 2.4);
  solid1(Q, flagStand(), 1.7, -7.3, 0.4, 0.4);
  /* the Clerks' places below the Speaker: a desk and two chairs */
  const clerkT = O.clerkDesk(2.0, 0.7, 0x5a3422);
  solid1(Q, clerkT, 0, -4.4, 2.0, 0.7, 0);
  for (const x of [-0.5, 0.5]) add(Q, O.houseChair(0x2f5a3a), x, -4.95, 0, 0);
  wall(Q, 0, -4.95, 1.5, 0.5);
  add(Q, O.folders(3, 9), -0.45, -4.45, 0.76, 0.1);
  add(Q, P.ledger(), 0.5, -4.42, 0.76, -0.1);
  /* ---- the Table of the House, along the floor, with the brackets the mace lies on ---- */
  const TZ = 0.2;
  solid1(Q, O.houseTable(3.2, 1.1), 0, TZ, 3.2, 1.1, Math.PI / 2);
  add(Q, O.folders(2, 3), -0.15, -0.9, 0.825, 0.05);
  /* the mace on the Table: shown once the Marshal has laid it there (Q.reveal.mace). It lies along the Table, the crown towards the Speaker */
  const macePivot = grp();
  const maceT = O.mace();
  maceT.rotation.y = Math.PI / 2;   /* along z, the crown towards -z */
  macePivot.add(maceT);
  dyn(macePivot);   /* marked after the mace is in it: it moves, so it is never merged into the scenery */
  add(Q, macePivot, 0.25, TZ, 0.907, 0);
  macePivot.visible = false;
  /* ---- the members' benches: two long curved rows each side of the floor, desks towards the Table. Government on the Speaker's right (-x),
     the Opposition on his left. A gangway crosses each side in the middle. ---- */
  const seats = { gov: [], opp: [] };
  const benches = (side, gx, rowName) => {
    for (const gz of [-2.6, 1.4]) {
      const d = O.memberDesk(5, 12), ry = side === "gov" ? Math.PI / 2 : -Math.PI / 2;
      add(Q, d, gx, gz, 0, ry);
      wall(Q, gx, gz, 0.55, 3.2);
      const c = Math.cos(ry), s = Math.sin(ry);
      for (const st of d.userData.seats) {
        const wx = gx + st.x * c + st.z * s, wz = gz - st.x * s + st.z * c;
        seats[side].push({ x: wx, z: wz, ry: st.ry + ry, row: rowName, gz });
      }
    }
  };
  benches("gov", -2.3, "front");
  benches("gov", -3.75, "back");
  benches("opp", 2.3, "front");
  benches("opp", 3.75, "back");
  /* the Minister of Finance's place: the government front bench nearest the gangway. He stands there to speak, so his chair is pushed back */
  const minister = seats.gov.filter((s) => s.row === "front" && s.gz < 0).sort((a, b) => b.z - a.z)[0];
  const MX = minister.x - 0.18, MZ = minister.z;
  const sitters = [];
  for (const side of ["gov", "opp"])
    for (const st of seats[side]) {
      if (st === minister) continue;   /* he stands at his place to speak: no chair there */
      add(Q, O.houseChair(), st.x, st.z, 0, st.ry);
      wall(Q, st.x, st.z, 0.5, 0.5);
      sitters.push(st);
    }
  /* members in their places: some seats full, some empty (a general picture; no member is named) */
  const LOOKS = ["sg_mp63a", "sg_mp63b", "sg_mp63c"];
  const fill = [0, 2, 6, 8, 11, 14, 19, 21, 24, 26, 29, 33];   /* sitters 0 to 18 are the government side, 19 on the Opposition */
  fill.forEach((i, j) => {
    const st = sitters[i];
    if (!st) return;
    crowd(Q, LOOKS[j % 3], st.x, st.z, st.ry, { kind: "sit", seat: { top: 0.48, x: st.x, z: st.z, ry: st.ry }, clips: ["SitIdle", "SitIdle2"], group: "bench" + (j % 4) });
  });
  /* the Speaker in his chair (a stand-in body: docs/games/sangster.md) */
  crowd(Q, "sg_mp63b", 0, SPZ - 0.1, 0, { kind: "sit", seat: { top: 0.84, x: 0, z: SPZ - 0.1, ry: 0 }, clips: ["SitIdle"] });
  /* ---- the Bar of the House: a low rail across the chamber with an opening; the officials' box and the gallery behind it ---- */
  const BZ = 4.6;
  const barM = solid(0x5a3422, 0.5);
  for (const s of [-1, 1]) {
    const g = grp(), len = X - 0.4 - 1.0;
    box(len, 0.06, 0.1, barM, 0, 0.95, 0, g);
    box(len, 0.08, 0.08, barM, 0, 0.06, 0, g);
    for (let x = -len / 2 + 0.1; x < len / 2; x += 0.3) box(0.03, 0.85, 0.03, solid(0xb8963c, 0.35, 0.7), x, 0.5, 0, g);
    add(Q, g, s * (1.0 + len / 2), BZ, 0, 0);
    wall(Q, s * (1.0 + len / 2), BZ, len, 0.2);
  }
  /* the officials' box on the right as you come in: a bench and a narrow desk where the civil servants sit to help their Ministers */
  const box1 = grp();
  box(2.4, 0.06, 0.4, solid(0xc8b48a, 0.5), 0, 0.74, 0, box1);
  box(2.4, 0.72, 0.03, solid(0xe2d6b8, 0.75), 0, 0.36, 0.18, box1);
  solid1(Q, box1, 4.9, 5.25, 2.4, 0.45, Math.PI);
  solid1(Q, W.bench(2.2), 4.9, 5.95, 2.3, 0.42);
  /* the public gallery: a balcony along the south wall, on brackets, with a rail */
  const gal = grp();
  box(2 * X - T, 0.22, 1.3, solid(0xe6e0d2, 0.9), 0, 2.9, 0, gal);
  box(2 * X - T, 0.95, 0.05, panelM, 0, 3.48, -0.63, gal);
  box(2 * X - T, 0.06, 0.12, rail, 0, 3.98, -0.63, gal);
  for (let x = -X + 1; x < X - 0.5; x += 2.2) box(0.12, 0.6, 1.1, rail, x, 2.5, 0.05, gal);
  add(Q, gal, 0, Z1 - T / 2 - 0.66, 0, 0);
  /* the Marshal stands at the foot of the Table with the mace; he lays it on the brackets when the House sits (Q.reveal.mace) */
  const M0 = [1.15, 2.85], M1 = [1.02, 1.25];
  crowd(Q, "sg_marshal63", M0[0], M0[1], Math.PI, { kind: "watch", at: [M0[0], -6], idles: ["Idle"], react: ["HeadTurn"], every: [8, 14] }, { id: "marshal", held: "mace" });
  const marshal = () => Q.extras?.find((n) => n.id === "marshal");
  const heldMace = (n) => n?.m?.userData.held?.[0]?.obj;
  let walking = false;
  Q.reveal.mace = (k) => {
    k = Math.min(1, +k);
    const n = marshal();
    if (k <= 0) {
      macePivot.visible = false;
      if (n) {
        const h = heldMace(n);
        if (h) h.visible = true;
        n.x = M0[0];
        n.z = M0[1];
        n.m.position.set(M0[0], 0, M0[1]);
        n.m.rotation.y = Math.PI;
        Q.life?.hold(n, false);
      }
      return;
    }
    /* he walks up beside the Table (to 0.55 of the time), then bends and lays the mace on its brackets */
    const w = span(k, 0, 0.5), lay = span(k, 0.55, 0.95);
    if (n) {
      if (k < 1) Q.life?.hold(n, true);
      const x = M0[0] + (M1[0] - M0[0]) * w, z = M0[1] + (M1[1] - M0[1]) * w;
      n.m.position.set(x, 0, z);
      n.m.rotation.y = Math.PI + span(k, 0.5, 0.58) * (Math.PI / 2);   /* walking towards the Speaker, then turned to the Table */
      if (k > 0.02 && k < 0.5 && !walking) { n.ctl.play("WalkFormal"); walking = true; }
      if (k >= 0.5 && walking) { n.ctl.play("PickUpTable", true); walking = false; }
      const h = heldMace(n);
      if (h) h.visible = k < 0.55;
    }
    macePivot.visible = k >= 0.55;
    /* from upright in his hands to lying on the brackets */
    macePivot.position.set(0.95 + (0.25 - 0.95) * lay, 1.22 + (0.907 - 1.22) * lay, M1[1] - 0.15 + (TZ - (M1[1] - 0.15)) * lay);
    macePivot.rotation.x = (Math.PI / 2) * (1 - lay);
    if (k >= 1 && n) {
      n.x = M1[0];
      n.z = M1[1];
      n.m.position.set(M1[0], 0, M1[1]);
      n.m.rotation.y = Math.PI * 1.5;
      walking = false;
      Q.life?.hold(n, false);
    }
  };
  /* people: Mr Dixon in the officials' box; the Minister at his place */
  person(Q, "dixon", "dixon", 3.2, 5.6, face(3.2, 5.6, 0, 0.2), { kind: "watch", at: [0, 0.2], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  person(Q, "sangster", "sangster", MX, MZ, Math.PI / 2, { kind: "watch", at: [0, MZ], idles: ["IdleM"], react: ["Nod"], every: [7, 12] });
  /* Budget Day as a camera scene: the Minister stands at his place and reads; the members listen */
  Q.films.budget = filmHold(Q, ["sangster", "dixon"]);
  Q.points.minister = [MX, MZ];
  Q.keepOff = [{ pts: [[0, 6.2], [0.6, 5.0]], w: 0.8 }, { pts: [[0.6, 5.0], [-1.4, 2.4], [-1.6, MZ]], w: 0.7 }, { at: [M0[0], M0[1]], r: 0.5 }, { pts: [M0, M1], w: 0.6 }];
  return Q;
}

/* ---------- 3. Black River, St Elizabeth, June 1933 (Mr Dixon's memory, a camera scene) ----------
   A general picture of a parish town on polling day: no photograph of the day has been found (docs/games/sangster.md). A two-storey public
   building of brick and painted boards, board shops with zinc roofs, a dirt street, palms. The young Donald Sangster is seen from behind and far off. */
function blackriver() {
  const Q = base("blackriver", [-22, -14, 22, 20], [8, 12, Math.PI * 0.8]);
  Q.floor = "dirt";
  Q.beds = { crowd: 0.06, wind: 0.04 };
  Q.light = { top: 0x4f9ed6, hor: 0xeaeee4, fog: [0xdce6e4, 90, 520], sun: [0xfff2d0, 2.6, -30, 60, 30], hemi: [0xffffff, 0x8a9a80, 2.5] };
  Q.view = { pos: [14, 7, 18], look: [0, 2.5, -4] };
  ground(Q, std(TX.grass(), 0.95));
  strip(Q, 70, 9, std(TX.dirt(), 0.95), 0, 1.2);   /* the street, along x */
  strip(Q, 16, 5, std(TX.dirt(), 0.95), 0, -4.5, 0.014);   /* the trodden ground before the building */
  /* the public building: a ground storey of brick, an upper storey of painted boards, sash windows, a hipped roof, steps up to the door */
  const B = grp(), BW = 12, BD = 6, BZ = -9.5;
  const brick = buildingMat("brick", { tint: 0xd8a890, repeat: [6, 2] });
  box(BW, 3.2, BD, brick, 0, 1.6, 0, B);
  const boards = paintedBoards({ paint: [226, 214, 182], boards: 8, wear: 0.3, seed: 4 }).clone();
  boards.map = boards.map.clone();
  boards.map.repeat.set(6, 1.4);
  box(BW, 2.8, BD, boards, 0, 3.2 + 1.4, 0, B);
  box(BW + 0.3, 0.15, BD + 0.3, solid(0xe8e0cc, 0.8), 0, 3.25, 0, B);   /* the string course between the storeys */
  const roof = W.hipRoof(BW, BD, 2.2, 0.6);
  roof.position.y = 6.0;
  B.add(roof);
  for (const x of [-4.4, -2.2, 2.2, 4.4]) {
    const lo = sashWindow(0.9, 1.6, { paint: 0xe8e2d2, shutter: 0x3f5a44, mode: "open", lift: 0.3 });
    lo.position.set(x, 1.75, BD / 2 + 0.01);
    B.add(lo);
    const up = sashWindow(0.9, 1.5, { paint: 0xe8e2d2, shutter: 0x3f5a44, mode: "open", lift: 0.2 });
    up.position.set(x, 4.65, BD / 2 + 0.01);
    B.add(up);
  }
  const upMid = sashWindow(0.9, 1.5, { paint: 0xe8e2d2, shutter: 0x3f5a44, mode: "open", lift: 0.2 });
  upMid.position.set(0, 4.65, BD / 2 + 0.01);
  B.add(upMid);
  const dr = W.makeDoor({ w: 1.5, h: 2.5, kind: "six", leaves: 2, color: 0x3f5a44, frame: 0xe8e2d0, handle: "knob", open: 0.6 });
  dr.position.set(0, 0.45, BD / 2);
  B.add(dr);
  for (let i = 0; i < 3; i++) box(3.2 - i * 0.3, 0.15, 0.4, solid(0xc8c0b0, 0.9), 0, 0.075 + i * 0.15, BD / 2 + 1.0 - i * 0.4, B);   /* the stone steps */
  add(Q, B, 0, BZ, 0, 0);
  wall(Q, 0, BZ, BW, BD);
  wall(Q, 0, BZ + BD / 2 + 0.6, 3.2, 1.2);
  /* the colony's flag on a staff before the building (Jamaica was a British colony in 1933): it blows (owner rule 22) */
  const pole = grp();
  cyl(0.06, 0.08, 8, solid(0xe8e4dc, 0.6), 0, 4, 0, pole, 10);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: TX.unionJack(), roughness: 0.85, side: THREE.DoubleSide }));
  fl.geometry.translate(0.9, 0, 0);
  fl.position.set(0.06, 7.4, 0);
  pole.add(fl);
  flutter(fl, { kind: "flag" });
  solid1(Q, pole, 6.2, BZ + BD / 2 + 1.6, 0.3, 0.3);
  /* board shops along the street with zinc roofs and verandas on posts */
  const zinc = weatherZinc({ seed: 3 });
  const shop = (x, z, w, paint, seed, ry = 0) => {
    const g = grp(), m = paintedBoards({ paint, boards: 7, wear: 0.45, seed }).clone();
    m.map = m.map.clone();
    m.map.repeat.set(w / 2, 1);
    box(w, 3.0, 4, m, 0, 1.5, 0, g);
    const r = box(w + 0.6, 0.05, 6.2, zinc, 0, 3.3, 0.9, g);
    r.rotation.x = 0.12;
    for (const s of [-1, 1]) box(0.12, 2.8, 0.12, solid(0x6a5038, 0.9), s * (w / 2 + 0.1), 1.4, 3.6, g);
    box(1.0, 2.1, 0.06, solid(0x4a3a2a, 0.8), -w / 4, 1.05, 2.02, g);
    const win = W.shutterWindow(0.9, 1.0, 0.7);
    win.position.set(w / 4, 1.5, 2.02);
    g.add(win);
    add(Q, g, x, z, 0, ry);
    wall(Q, x, z, w, 4);
    return g;
  };
  shop(-11, -8.5, 6, [196, 176, 140], 1);
  shop(-17.5, -8.5, 5, [176, 196, 170], 2);
  shop(11, -8.5, 6, [206, 186, 150], 3);
  shop(17.5, -8.5, 5, [186, 170, 200], 4);
  shop(-12, 11, 6, [200, 180, 150], 5, Math.PI);
  shop(-18.5, 11, 5, [180, 190, 160], 6, Math.PI);
  for (const [x, z, h, s] of [[-7, -6.5, 8.5, 2], [7.6, -6.2, 9, 3], [-22, -6, 8, 4], [22, -5.5, 9.5, 5], [-6, 9.5, 8, 6], [14, 10, 9, 7]]) solid1(Q, palm(h, s), x, z, 0.5, 0.5);
  /* the crowd before the building, and the young man who stands for the board at the foot of the steps, his back to us. The crowd claps when he wins */
  const SX = 0, SZ = BZ + BD / 2 + 1.75;
  crowd(Q, "sangster1933", SX, SZ, 0, { kind: "watch", at: [0, 2], idles: ["IdleM"], react: ["Nod"], every: [6, 10] }, { id: "young" });
  const C = [["br_man33a", -2.6, -1.6], ["br_woman33", -1.2, -1.0], ["br_man33b", 0.4, -0.7], ["br_man33a", 1.8, -1.1], ["br_woman33", 3.1, -1.8], ["br_man33b", -3.4, 0.3], ["br_man33a", -1.8, 0.6], ["br_woman33", 0.0, 0.9], ["br_man33b", 1.7, 0.7], ["br_man33a", 3.5, 0.2]];
  C.forEach(([look, x, z], i) => crowd(Q, look, x, z, face(x, z, SX, SZ), { kind: "watch", at: [SX, SZ], idles: ["Idle", "WeightShift"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { id: "town" + i }));
  let clapped = false;
  Q.films.blackriver = (t) => {
    const town = (Q.extras || []).filter((n) => /^town/.test(n.id));
    if (t < 0) {
      town.forEach((n) => Q.life?.hold(n, false));
      clapped = false;
      return;
    }
    if (t >= 18 && !clapped) {
      clapped = true;
      town.forEach((n, i) => {
        Q.life?.hold(n, true);
        n.ctl.play(i % 3 === 2 ? "Cheer" : "Clap", true);
      });
    }
  };
  return Q;
}
const builders = { ministry, gordon, blackriver };
export const PLACE_IDS = Object.keys(builders);
export function buildPlace(id, opts = {}) {
  const Q = builders[id](opts);
  for (const [, t] of Object.entries(TASKS).filter(([, t]) => t.place === id)) {
    if (Q.items[t.item]) continue;
    const o = P.item(t.item),
      at = t.start;
    add(Q, o, at[0], at[2], at[1], at[3] || 0);
    Q.items[t.item] = o;
  }
  Q.itemStarts = Object.fromEntries(Object.entries(Q.items).map(([id, o]) => [id, { at: o.position.toArray(), scale: o.scale.toArray(), ry: o.rotation.y }]));
  return Q;
}
export function mergePlace(Q) {
  batchStatic(Q.group);
}
