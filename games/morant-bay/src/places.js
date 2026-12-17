/* The three places of the story: Stony Gut, Morant Bay and Spanish Town. What is modelled on a source and what is a general picture is in
   docs/games/morant-bay.md ("Places and looks").
   Every place lists its people with something to do (engine/ambient.js behaviours), its walking walls, what the story changes in it
   (Q.reveal, Q.enter), its part in a camera scene (Q.films) and, at Stony Gut in chapter 5, where you can be seen and where you are in cover (Q.danger).
   Story people: person(). Background people: crowd(), each a body made for the year and the place (tools/morant-bay/people). */
import { ownHand } from "../../../engine/own-hand.js";
import { droughtTint } from "../../../engine/flora.js";
import * as THREE from "three";
import { waterMaterial } from "../../../engine/water.js";
import { groundTex } from "../../../engine/ground.js";
import { hillRange } from "../../../engine/hills.js";
import { makeDoor } from "../../../engine/door.js";
import { T, std, solid, flat, mesh, box, cyl, plane, grp, rng, batchStatic } from "./gfx.js";
import { tree, palm, bush, mule, cart, barrel, scatter, surveyPole, sack, crate, marketBasket, banana } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import * as S from "./scenery.js";
import { TASKS } from "./steps.js";
import { lightBeat } from "../../../engine/look.js";
import { filmCollapse } from "../../../engine/collapse.js";
import { flock as roostFlock, fireflies } from "../../../engine/life.js";   /* birds going to roost, fireflies over the grass at dusk */
import { blaze } from "../../../engine/blaze.js";
import { blowHorn } from "../../../engine/instruments.js";
import { follow, goTo } from "../../../engine/follow.js";
import { hen } from "../../../engine/animals.js";   /* a building on fire (engine/blaze.js) */
import { createSea } from "../../../engine/sea.js";
import { ruinNow, plinth, streetNow, flagpoleNow } from "./modern.js";
import { wattleHouse, bushChapel, caneField, yamHills, plantain, guinep, courthouse, schoolhouse, marketShed, courtShed, boardwalk, flagpole, farGallows, caveMouth, rodneyMemorial, canoe, beachBoat, sandTex, tinLantern } from "./mbscenery.js";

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
/* a thing the story shows or hides by step: kept out of the merge (mergePlace), so hiding it works */
const dyn = (o) => (o.traverse((c) => (c.userData.noBatch = true)), o);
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
/* a story person. life: what they do when not talking (an ambient behaviour). opts: raw (the full body, for a woman who sits), held */
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body (tools/morant-bay/people); life an ambient behaviour */
function crowd(Q, look, x, z, ry, life, opts = {}) {
  /* the story's own marks (when they are on stage, a part in a camera scene, a thing in the hand) belong to the person, not the behaviour */
  const own = {};
  for (const k of ["when", "watcher", "riot", "vol", "held", "uniform", "march", "lead", "police", "rise", "band", "burn", "proc", "meet", "deput", "flee"]) if (life && k in life) {
    own[k] = life[k];
    delete life[k];
  }
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...own, ...opts });
}
function point(Q, id, x, z, label) {
  Q.points[id] = { x, z, label };
}
function ground(Q, mat, size = 500, x = 0, z = 0) {
  const p = plane(size, size, mat, x, -0.025, z, Q.group);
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
/* a field wall from (x0, z) to (x1, z), or along z when x0 === x1, with its walking wall */
function fieldWall(Q, x0, z0, x1, z1, h = 1.2, seed = 3) {
  const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0),
    len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0),
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  add(Q, W.fieldWall(len, h, seed), cx, cz, 0, alongX ? 0 : Math.PI / 2);
  wall(Q, cx, cz, alongX ? len : 0.7, alongX ? 0.7 : len);
}
/* the hills of St Thomas-in-the-East: steep, wooded right to the top, ridge behind ridge (the 1865 engravings show them so behind Morant Bay).
   A far ring from the engine, and near and middle rings of steep round wooded hills with only a little rock showing.
   gaps: directions (radians, atan2(z, x)) kept open, such as the track running out of the place. */
function hills(Q, seed = 3, near = true, gaps = [0, Math.PI], tone = [0.22, 0.38, 0.18]) {
  /* the far hills are the engine's ridges (engine/ridges.js, made in main.js), going blue into the haze */
  if (!near) return;
  /* three connected wooded ranges, each higher and farther than the one before (engine/hills.js). They were three rings of separate round hills, which
     read as piles set down on the plain (owner, 28 November 2026). */
  for (const [R, depth, height, k] of [[70, 40, 15, 0], [104, 52, 23, 1], [150, 70, 31, 2]])
    add(Q, hillRange({ radius: R, depth, height, seed: seed * 50 + k * 17 + 3, gaps, gapWidth: 0.26, tile: 30, tone }), 0, 0, -0.6);
}
const DUST = [186, 168, 132],
  DRY = [150, 144, 96],
  GOLD = [1.3, 1.02, 0.6],   /* Guinea grass in a dry month */
  PALE = [1.12, 1.0, 0.7];
/* a point along a path of [x, z] at k from 0 to 1, with the heading there: [x, z, ry] (a body that faces +z) */
const along = (path, k) => {
  let total = 0;
  const L = [];
  for (let i = 0; i < path.length - 1; i++) total += L[i] = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  let d = Math.min(1, Math.max(0, k)) * total,
    i = 0;
  while (i < L.length - 1 && d > L[i]) d -= L[i++];
  const u = L[i] ? d / L[i] : 0,
    a = path[i],
    b = path[i + 1];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])];
};
const moveTo = (o, x, y, z) => o.position.set(x, y, z);
/* Q.reveal[id](k): a thing to look at, from 0 (as you find it) to 1 (changed). The look moment (engine/lookshot.js) calls it every frame with
   k rising over two or three seconds, so the thing moves while you watch; on arrival it is called with true or false (1 or 0). */
const K = (seen) => Math.max(0, Math.min(1, +seen)),
  span = (k, a, b) => {
    const u = Math.max(0, Math.min(1, (k - a) / (b - a)));
    return u * u * (3 - 2 * u);
  },
  mix = (a, b, u) => a + (b - a) * u;
/* a peg with a red rag: one of the marks along a boundary */
function peg(c = 0xb03a2a) {
  const g = grp();
  cyl(0.03, 0.02, 0.9, W.WM.wood, 0, 0.45, 0, g, 6);
  box(0.22, 0.12, 0.012, solid(c, 1), 0.12, 0.8, 0, g);
  return g;
}

/* ---------- 1. Stony Gut, St Thomas-in-the-East, 1865 ----------
   A village in the hills about five or six miles from Morant Bay (Report p.11). No picture of it in 1865 is known: the houses, the chapel,
   the yards and the cane here are a general picture (docs/games/morant-bay.md). North is -z. The track runs up through the village to the
   chapel; Hannah's house is on its west side, with the family's provision ground behind it; Paul Bogle's yard is on the east; the cane is to
   the south-west and the cave is in the limestone to the north-west. */
const H = { x: -7, z: 4 },   /* Hannah's house */
  CHAPEL = { x: 6, z: -9 },
  BOGLE = { x: 14, z: -3 },
  CAVE = { x: -18, z: -13.5 };
/* speed: metres a second the person really moves; the Walk clip's pace follows it, so the feet step as fast as the body goes (owner, 7 December
   2026: "they are sliding.. not walking": the soldiers moved at 1.1 m/s on a clip made for 1.3 m/s, and the police and the leaders likewise) */
function walkTo(n, x, z, ry, on, speed = 1.3, idle = "IdleM") {
  n.amb.held = true;
  n.x = x;
  n.z = z;
  n.m.position.set(x, 0, z);
  n.m.rotation.y = ry;
  const clip = on ? "Walk" : idle;
  if (n.clipNow !== clip) {
    n.clipNow = clip;
    n.ctl.play(clip);
  }
  const act = on && n.ctl.get ? n.ctl.get(clip) : null;
  if (act) act.timeScale = Math.max(0.5, Math.min(1.7, speed / 1.3));
}
/* a drum on a strap at the waist: a small barrel with hide at the top, rope lacing and two hoops */
function drumProp() {
  const g = grp();
  cyl(0.15, 0.15, 0.3, solid(0x6a4a2c, 0.8), 0, 0.15, 0, g, 16);
  const skin = cyl(0.158, 0.158, 0.012, solid(0xd8c8a4, 0.9), 0, 0.306, 0, g, 16);
  skin.userData.rests = true;
  for (const y of [0.02, 0.28]) cyl(0.157, 0.157, 0.016, solid(0x3a2a1a, 0.8), 0, y, 0, g, 16).userData.rests = true;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r = box(0.012, 0.28, 0.008, solid(0xb89a6a, 1), Math.cos(a) * 0.153, 0.15, Math.sin(a) * 0.153, g);
    r.rotation.y = -a;
    r.rotation.z = (k % 2 ? 1 : -1) * 0.12;
    r.userData.rests = true;
  }
  g.userData.skin = skin;
  return g;
}
function gut() {
  const Q = base("gut", [-21, -16, 21, 15], [0.6, 13.2, Math.PI]);
  Q.floor = "sand";
  Q.beds = { wind: 0.05, bird: 0.12, fire: 0.08 };
  const DRY = { top: 0x86b4cc, hor: 0xe8dcb8, fog: [0xdcd8c0, 80, 460], sun: [0xfff0c8, 2.5, -30, 60, 24], hemi: [0xfff4dc, 0x8a8a62, 2.5], ridge: 0x5c6440 },
    MORN = { top: 0x7aa8c8, hor: 0xf0dcb0, fog: [0xe2dac0, 70, 420], sun: [0xffe6b0, 2.2, 40, 30, -20], hemi: [0xfff0d8, 0x7a8462, 2.3], ridge: 0x3a6434 },
    NIGHT = { top: 0x0c1220, hor: 0x2a3040, stars: 1, fog: [0x141a24, 30, 220], sun: [0x8aa0c8, 0.35, -20, 60, 30], hemi: [0x4a5878, 0x1a1a1e, 0.9], fill: 1.6, ridge: 0x10161c, haze: 0x1a2030, glow: 0.4 },
    SMOKE = { top: 0x5a5a62, hor: 0xc89068, fog: [0x8a7a6a, 40, 300], sun: [0xffb080, 1.4, 50, 14, 30], hemi: [0xe0c8b0, 0x5a4a3c, 1.8], ridge: 0x3a4a34, haze: 0x8a7a6a, glow: 0.7 };
  Q.light = DRY;
  Q.view = { pos: [3, 2.6, 13], look: [-2, 1.4, 0] };
  /* the drought of 1863 to 1865 ("No rain for two years"): straw-coloured grass and dry, olive hills, not a green and lush village (review, 13 December 2026) */
  ground(Q, std(T.grass([60, 60], [164, 148, 98])), 700);
  strip(Q, 2.8, 34, std(T.dirt([1, 12], DUST)), 0.4, -1);   /* the track up through the village */
  strip(Q, 9, 7, std(T.dirt([3, 2], [168, 150, 116])), -5.2, 4.6, 0.009);   /* the swept yard before the house */
  strip(Q, 9, 8, std(T.dirt([3, 3], [170, 152, 118])), BOGLE.x - 1, BOGLE.z, 0.009);   /* Bogle's yard */
  strip(Q, 7, 4, std(T.dirt([2, 1], [170, 152, 118])), CHAPEL.x, CHAPEL.z + 6.5, 0.008);
  hills(Q, 5, true, [Math.atan2(40, 0)], [0.33, 0.35, 0.2]);   /* dry hills */
  Q.tickers.push(() => { if (!Q.dried) Q.dried = droughtTint(Q.group, 0.45) || 1; });   /* the leaves dusty and yellowed in the drought (engine/flora.js), once the place is built and its trees made into leaves */
  /* the family's house: wattle and daub, thatch, its door to the track */
  const home = dyn(wattleHouse(4.8, 3.6, { seed: 2 }));
  solid1(Q, home, H.x, H.z, 4.8, 3.6, Math.PI / 2);
  const homeBurnt = add(Q, dyn(wattleHouse(4.8, 3.6, { seed: 2, burnt: true })), H.x, H.z, 0, Math.PI / 2);
  homeBurnt.visible = false;
  solid1(Q, S.cookFire(true), -3.8, 6.6, 0.8, 0.8);
  const smk = add(Q, dyn(S.smoke(4, { rise: 2.2, spread: 0.4, size: 0.7 })), -3.8, 6.6, 0.5);
  Q.tickers.push((t) => smk.userData.tick(t));
  solid1(Q, W.bench(1.6), -4.4, 8.4, 1.7, 0.5, 0.1);
  for (const [x, z] of [[-9.6, 6.2], [-9.4, 5.4]]) add(Q, sack(0xa8946a), x, z);
  solid1(Q, barrel(), -9.4, 1.4, 0.7, 0.7);   /* the water barrel, near empty in the dry year */
  /* the provision ground behind the house: yam hills gone dry, a few plantains, a breadfruit */
  add(Q, yamHills(28, [-19, -8, -11, 1], { seed: 3, dry: true }));
  for (const [x, z, s] of [[-19.5, 2.6, 1], [-11, 2.8, 2], [-20.4, -2, 4]]) solid1(Q, plantain(3.0 + (s % 2) * 0.4, s, true), x, z, 0.5, 0.5);
  solid1(Q, tree(7.5, 8, 1), -13, 9.4, 0.9, 0.9);
  /* the spring below the cane, low in the drought: a pool in the rocks */
  add(Q, S.patch(3.1, 2.2, new THREE.MeshStandardMaterial({ map: groundTex("dirt", [2, 2], [154, 138, 108]), roughness: 1 }), 5, 0.012), -16.5, 12.2);   /* dry earth round the spring */
  const mud = mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshStandardMaterial({ map: groundTex("dirt", [1, 1], [90, 70, 48]), roughness: 0.75 }), -16.5, 0.026, 12.2, Q.group);   /* the wet mud ring: the pool has shrunk in the drought and left it */
  mud.rotation.x = -Math.PI / 2;
  mud.scale.set(1.45, 1.05, 1);
  mud.userData.noBatch = true;
  mud.userData.noAudit = true;
  /* the water itself: the shared pond water (engine/water.js), clear and still, a small pool low between the rocks (owner, 7 December 2026: the spring needs real water) */
  const spring = mesh(new THREE.CircleGeometry(0.8, 28), waterMaterial({ color: 0x5f8f8d, deep: 0x2a4f52, radial: true, repeat: [1, 1], opacity: 0.9 }), -16.5, 0.034, 12.2, Q.group);
  spring.rotation.x = -Math.PI / 2;
  spring.scale.set(1.2, 0.85, 1);
  spring.userData.noBatch = true;
  spring.userData.noAudit = true;
  for (const [x, z, s] of [[-18.4, 11.4, 0.6], [-15, 13.2, 0.5], [-17.6, 13.6, 0.7]]) solid1(Q, W.rocks(s, x * 3, 2), x, z, s * 1.2, s * 1.2);
  point(Q, "spring", -15.4, 11.2, "the spring");
  /* the yards: hens pecking, banana clumps and coconut palms by the houses, bushes along the edges of the village */
  for (const [x, z, sd] of [[-3.0, 4.2, 1], [-2.2, 9.6, 2], [-5.6, 9.8, 3], [10.6, 5.2, 4], [12.8, -0.6, 5], [3.4, 6.4, 6]]) {
    const h = add(Q, hen(sd), x, z, 0, sd * 1.7);
    Q.tickers.push((t) => h.userData.tick(t));
  }
  for (const [x, z, sd] of [[-10.6, 8.2, 11], [-2.6, 10.8, 12], [5.8, 12.8, 13], [19.8, 6.0, 14], [19.6, -8.6, 16]]) solid1(Q, banana(sd, sd % 2 === 0), x, z, 0.6, 0.6);
  /* the clump below the cave is cover on the way up (chapter 5); the cave-mouth camera looks out past it, so the film leaves it out of the frame */
  const caveBanana = dyn(banana(15, false));
  solid1(Q, caveBanana, -13.4, -10.6, 0.6, 0.6);
  for (const [x, z, sd] of [[-11.6, 12.4, 21], [11.4, 12.0, 22], [2.1, -13.6, 23], [19.4, 1.8, 24], [-19.6, 4.0, 25], [11.4, -17.2, 26]]) solid1(Q, palm(8 + (sd % 3), sd), x, z, 0.5, 0.5);
  scatter(Q.group, (i) => bush(i + 40, 0.9 + (i % 3) * 0.3), 26, [-24, -18, 24, 18], [[-21.5, -16.5, 21.5, 15.5]], 31);
  scatter(Q.group, (i) => tree(6 + (i % 3), i + 70, i % 2), 14, [-40, -40, 40, 40], [[-24, -18, 24, 18]], 37);
  /* the cane, south-west of the house: tall enough to hide in */
  const CANE = [-21, 5.6, -11.5, 10.4];
  add(Q, caneField(CANE, { seed: 7, clear: [[-17.6, 9.6, -15.6, 11], [-14.2, 8.2, -11.8, 10.6]] }));
  /* neighbours' houses (soldiers burned about eight cottages at Stony Gut on 19 October: Report p.20; here three of these and the family's) */
  const houses = [];
  for (const [x, z, ry, s, w, d] of [[-8, -6, Math.PI / 2, 4, 4.2, 3.2], [9, 8.6, -Math.PI / 2, 5, 4.4, 3.4], [15.6, 9.4, -Math.PI / 2 + 0.2, 6, 4.0, 3.2], [-10.4, -13.8, 0.3, 7, 4.0, 3.0], [16, -12, -0.2, 8, 4.4, 3.2]]) {
    const wh = solid1(Q, dyn(wattleHouse(w, d, { seed: s })), x, z, w, d, ry);
    const b = add(Q, dyn(wattleHouse(w, d, { seed: s, burnt: true })), x, z, 0, ry);
    b.visible = false;
    houses.push([wh, b]);
  }
  /* Paul Bogle's yard: his house and a fence of posts and rails round the yard */
  const bh = dyn(wattleHouse(6, 4.2, { seed: 9, h: 2.3 }));
  solid1(Q, bh, BOGLE.x + 2.6, BOGLE.z, 6, 4.2, -Math.PI / 2);
  const bhB = add(Q, dyn(wattleHouse(6, 4.2, { seed: 9, burnt: true, h: 2.3 })), BOGLE.x + 2.6, BOGLE.z, 0, -Math.PI / 2);
  bhB.visible = false;
  for (const [x0, z0, x1, z1] of [[8.6, -7.4, 19, -7.4], [8.6, 1.4, 19, 1.4]]) {
    add(Q, S.postRail(x1 - x0, 1.15), (x0 + x1) / 2, z0);
    wall(Q, (x0 + x1) / 2, z0, x1 - x0, 0.3);
  }
  /* the west side of the yard: a fence with one narrow gap between two posts (owner, 23 November 2026: the watching place was out in the open,
     in a wide gateway), and bushes either side of it to hide behind */
  for (const [z0, z1] of [[-7.4, -2.3], [-1.3, 1.4]]) {
    add(Q, S.postRail(z1 - z0, 1.15), 8.6, (z0 + z1) / 2).rotation.y = Math.PI / 2;
    wall(Q, 8.6, (z0 + z1) / 2, 0.3, z1 - z0);
  }
  for (const [x, z, sz] of [[7.6, -3.1, 1.25], [7.5, -0.3, 1.15]]) solid1(Q, bush(x * 13 | 0, sz), x, z, 1.0, 1.0);
  point(Q, "yard", 7.5, -1.8, "the gap in Bogle's fence");
  /* the chapel: a long thatched house, its door to the south */
  const ch = add(Q, dyn(bushChapel(5.4, 10)), CHAPEL.x, CHAPEL.z);
  for (const [x, z, w, d] of [[CHAPEL.x, CHAPEL.z - 5, 5.6, 0.4], [CHAPEL.x - 2.7, CHAPEL.z, 0.4, 10], [CHAPEL.x + 2.7, CHAPEL.z, 0.4, 10], [CHAPEL.x - 2.0, CHAPEL.z + 5, 1.6, 0.4], [CHAPEL.x + 2.0, CHAPEL.z + 5, 1.6, 0.4]]) wall(Q, x, z, w, d);
  const chB = add(Q, dyn(bushChapel(5.4, 10, { burnt: true })), CHAPEL.x, CHAPEL.z);
  chB.visible = false;
  const fires = [blaze({ w: 5.4, d: 10, eave: 2.5, ridge: 4.6, seed: 3 }), blaze({ w: 4.8, d: 3.6, eave: 2.1, ridge: 3.8, seed: 5 }), blaze({ w: 6, d: 4.2, eave: 2.3, ridge: 4.0, seed: 8 })];
  add(Q, fires[0], CHAPEL.x, CHAPEL.z);
  add(Q, fires[1], H.x, H.z, 0, Math.PI / 2);
  add(Q, fires[2], BOGLE.x + 2.6, BOGLE.z, 0, -Math.PI / 2);
  for (const f of fires) f.userData.light.distance = 70;
  solid1(Q, S.cottonTree(14, 5), -2.6, -12.6, 1.2, 1.2);
  /* the placard: the Queen's Advice, nailed to a post by the chapel path (10,000 were printed and posted; Report p.32 records the meeting about it) */
  const post = grp();
  box(0.14, 2.0, 0.14, W.WM.woodDark, 0, 1.0, 0, post);
  const plac = grp(post, 0, 1.5, 0.08);
  /* the whole printed paper, word for word as Underhill copied it into his letter to Cardwell (1865, archive.org oates71079453, pp. 6 to 8): the placard issued from the
     Government Secretary's Office on 5 July 1865, with Cardwell's despatch of 14 June 1865. The spelling is the print's ("Labor", "Laboring"). */
  const ADVICE = [
    ["THE QUEEN'S ADVICE.", 0.056, "bold", "center"],
    ["Gov. Sec. Office, 5th July, 1865.", 0.026, "", "center"],
    ["Various Meetings having recently taken place in several Parishes of this Colony, in reference to the Condition of the Working Classes, and the Governor having reason to fear that many of the Peasantry are under considerable misapprehension as to the relative advantages they enjoy, or the disadvantages they labor under, in Jamaica, in comparison with similar Classes in other Countries, his Excellency has directed the following Reply, addressed by the Queen's directions, to a Memorial transmitted to Her Majesty by certain poor people of the Parish of St. Ann, to be published for general information.", 0.0225, "", "left"],
    ["By command, Hugh W. Austin, Gov. Sec.", 0.0225, "bold", "center"],
    ["The Right Honourable E. Cardwell to Governor Eyre. Downing Street, 14th June, 1865.", 0.0225, "bold", "center"],
    ["Sir, I have to acknowledge the receipt of your Despatch, No. 117, of the 26th April, enclosing a Petition addressed to the Queen by certain poor people of the Parish of St. Ann's, Jamaica.", 0.0225, "", "left"],
    ["2. I request that you will inform the Petitioners that their Petition has been laid before the Queen, and that I have received Her Majesty's command to inform them, that the prosperity of the Laboring Classes, as well as of all other Classes, depends, in Jamaica, and in other Countries, upon their working for Wages, not uncertainly or capriciously, but steadily and continuously, at the times when their labor is wanted, and for so long as it is wanted; and that if they would use this industry, and thereby render the Plantations productive, they would enable the Planters to pay them higher Wages for the same hours of work than are received by the best Field Laborers in this Country; and as the cost of the necessaries of life is much less in Jamaica than it is here, they would be enabled, by adding prudence to industry, to lay by an ample provision for seasons of drought and dearth; and they may be assured that it is from their own industry and prudence, in availing themselves of the means of prospering that are before them, and not from any such schemes as have been suggested to them, that they must look for an improvement in their condition; and that Her Majesty will regard with interest and satisfaction their advancement through their own merits and efforts.", 0.0225, "", "left"],
    ["I have, &c. (Signed) Edward Cardwell.", 0.0225, "", "center"],
  ];
  plac.add(P.broadside(ADVICE, 0.62, 0.86));
  plac.traverse((o) => {
    o.userData.noBatch = true;
    o.userData.fixed = true;   /* nailed to the post */
  });
  solid1(Q, post, 2.4, -2.6, 0.3, 0.3);
  Q.reveal.placard = (seen) => {
    const k = span(K(seen), 0.05, 0.6);
    plac.rotation.x = -0.25 * (1 - k);   /* a corner had curled down: you smooth it flat to read */
    plac.position.z = 0.08 + 0.1 * (1 - k);   /* stood off the post far enough that the tilted sheet never goes behind its face (owner: the post came through the paper) */
  };
  point(Q, "placard", 2.4, -1.4, "the placard");
  /* the old list, kept in the house in a tin box: lifted out and unfolded (chapter 1) */
  const tin = grp();
  box(0.3, 0.1, 0.22, solid(0x6a6a68, 0.5, 0.4), 0, 0.05, 0, tin);
  const lid = box(0.3, 0.02, 0.22, solid(0x7a7a76, 0.5, 0.4), 0, 0.11, 0, tin);
  lid.geometry.translate(0, 0, 0.11);
  lid.position.z = -0.11;
  const paper = plane(0.22, 0.16, solid(0xe6dcc0, 1, 0, { side: THREE.DoubleSide }), 0, 0.105, 0, tin);   /* folded small: it lies inside the box (it was wider than the box and stuck out through the lid) */
  paper.rotation.x = -Math.PI / 2;
  const lines = grp(); paper.add(lines); lines.rotation.x = Math.PI / 2;   /* the writing moves with the paper */
  for (let i = 0; i < 5; i++) box(0.14 - (i % 2) * 0.03, 0.002, 0.008, solid(0x2e2822, 1), -0.02, 0.002, -0.06 + i * 0.03, lines);
  tin.traverse((o) => (o.userData.noBatch = true));
  add(Q, tin, -4.4, 8.4, 0.46, 0.2);
  Q.reveal.list = (seen, stage) => {
    const k = K(seen),
      u = span(k, 0.05, 0.5);
    lid.rotation.x = -1.9 * u;
    paper.position.y = mix(0.105, 0.2, span(k, 0.5, 0.9));
    if (stage !== undefined) tin.visible = stage < 20;   /* put away indoors after chapter 1: it is not on the bench in later chapters */
  };
  point(Q, "bench", -4.4, 9.4, "the bench");
  /* the yam hill you dig in (chapter 1): a low mound of dry earth. A yam stick goes in, the hill breaks open, clods fall to the side and a yam no bigger than a fist
     is turned up (owner, 7 December 2026: a better dig, and a hill that is really dug). The tool is the yam stick, the long hardwood pole with a wedge cut at the tip that
     Jamaican yam farmers dig with (named in the University of the West Indies study of the yam stick trade in central Jamaica, Beckford; a museum yam stick of the same
     shape is catalogued by the Pitt Rivers Museum, not marked as Jamaican). No account of Stony Gut in 1865 says what its farmers dug with, so this is the traditional
     tool, not a record of that place: a stand-in to check. */
  const PIV = [-12.52, -2.3], HZ = PIV[1] - 0.12, EARTH = std(T.dirt([1, 1], [140, 106, 74]), 1), DUSTY = solid(0x8a6a48, 1), SOIL = solid(0x4a3624, 1);
  /* the hill: the same hoed, lumpy earth as the other yam hills round it (it was a smooth pale dome, owner 17 December 2026: "refine the yam digging") */
  const hg = new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hpos = hg.attributes.position, hr = rng(31);
  for (let k = 0; k < hpos.count; k++) { const hy = hpos.getY(k), f = 1 + (hr() - 0.5) * 0.14 * (hy > 0.02 ? 1 : 0); hpos.setXYZ(k, hpos.getX(k) * f, Math.min(hy * (0.92 + hr() * 0.12), 0.44), hpos.getZ(k) * f); }
  hg.computeVertexNormals();
  const hill = mesh(hg, EARTH, PIV[0], 0, HZ, Q.group);
  hill.scale.set(1.04, 0.8, 1.0);   /* clear of the next hill to the west (the place audit) */
  hill.userData.noBatch = true;
  hill.userData.fixed = true;
  /* the pit the stick opens: a dish of dark, damper earth under the dust, with a rim of loosened soil round it */
  const pit = grp(Q.group, PIV[0], 0, HZ);
  const dish = mesh(new THREE.CircleGeometry(0.17, 18), solid(0x3a2a1a, 1), 0, 0.004, 0, pit);
  dish.rotation.x = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(0.19, 0.045, 6, 18), DUSTY, 0, 0, 0, pit);
  rim.rotation.x = -Math.PI / 2;
  rim.scale.z = 0.6;
  pit.traverse((o) => { o.userData.noBatch = true; o.userData.fixed = true; o.userData.noAudit = true; });
  pit.visible = false;
  const fork = grp(Q.group, PIV[0], 0, PIV[1]);
  cyl(0.022, 0.026, 1.45, W.WM.wood, 0, 0.78, 0, fork, 7);   /* the pole */
  const tip = cyl(0.004, 0.026, 0.2, W.WM.wood, 0, 0.1, 0, fork, 7);   /* the wedge cut at the foot, flattened like a chisel */
  tip.scale.z = 0.5;
  fork.traverse((o) => { o.userData.noBatch = true; o.userData.fixed = true; });
  fork.visible = false;   /* it is in the player's hand during the look only, so it does not stand in the mound the rest of the time */
  /* the yam: a small, knobbly tuber with a rough brown skin, a few root hairs and earth still on it, about the size of a child's fist */
  const yam = grp(Q.group, PIV[0], 0.1, HZ);
  { const yg = new THREE.IcosahedronGeometry(1, 2), yp = yg.attributes.position;
    for (let k = 0; k < yp.count; k++) {
      const x = yp.getX(k), y = yp.getY(k), z = yp.getZ(k);
      const f = 1 + 0.13 * Math.sin(6.3 * x + 1.1) * Math.sin(5.1 * y + 2.3) * Math.sin(5.7 * z + 0.4) + 0.05 * Math.sin(15 * x + 9 * z) + 0.08 * Math.max(0, x);   /* lumps, and a fatter end */
      yp.setXYZ(k, x * 0.075 * f, y * 0.048 * f, z * 0.05 * f);
    }
    yg.computeVertexNormals();
    const skin = mesh(yg, new THREE.MeshStandardMaterial({ map: groundTex("dirt", [0.3, 0.3], [168, 132, 92]), color: 0xe2c49c, roughness: 1, metalness: 0 }), 0, 0, 0, yam);
    skin.castShadow = true;
    const hairM = solid(0x8a6a48, 1), crumb = solid(0x9a7a56, 1), hr2 = rng(7);
    for (let i = 0; i < 9; i++) {   /* root hairs */
      const a = hr2() * 6.28, u = (hr2() - 0.5) * 1.6, hair = cyl(0.0025, 0.0015, 0.03 + hr2() * 0.03, hairM, 0.075 * u * 0.9, 0.04 * Math.sin(a), 0.045 * Math.cos(a), yam, 3);
      hair.rotation.set(Math.cos(a) * 1.3, 0, -Math.sin(a) * 1.3 + u);
    }
    for (let i = 0; i < 6; i++) mesh(new THREE.DodecahedronGeometry(0.008 + hr2() * 0.008, 0), crumb, (hr2() - 0.5) * 0.11, 0.035 + hr2() * 0.01, (hr2() - 0.5) * 0.06, yam);   /* earth on it */
  }
  yam.traverse((o) => { o.userData.noBatch = true; o.userData.fixed = true; o.userData.noAudit = true; });
  yam.visible = false;
  const REST = [PIV[0] + 0.26, 0.24, HZ + 0.3];   /* where it is laid: on the broken hill beside the pit, toward you */
  const clods = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const c = mesh(new THREE.DodecahedronGeometry(0.035 + (i % 3) * 0.02, 0), i % 2 ? DUSTY : SOIL, PIV[0], 0.2, HZ, Q.group);
    c.userData.noBatch = true;
    c.userData.fixed = true;
    c.userData.noAudit = true;
    c.visible = false;
    return c;
  });
  const dust = add(Q, S.smoke(3, { rise: 0.4, spread: 0.3, size: 0.32, tint: 0xa89070 }), PIV[0], PIV[1] + 0.05, 0.02);
  dust.visible = false;
  dust.traverse((o) => (o.userData.noAudit = true));
  Q.tickers.push((t) => dust.visible && dust.userData.tick(t));
  Q.reveal.yams = (seen) => {
    const k = K(seen), push = span(k, 0.04, 0.32), lever = span(k, 0.36, 0.56), lift = span(k, 0.58, 0.74), lay = span(k, 0.74, 0.9), out = span(k, 0.6, 0.85);
    /* the stick is pushed into the hill in short jabs, levered over to break the hill open, and drawn out; the yam comes up out of the pit,
       and is laid on the earth in front of the hill, where the camera can see how small it is */
    fork.visible = k > 0.01 && k < 0.7;   /* drawn up and out of the shot, never swung toward the camera */
    fork.rotation.x = 0.5 + 0.07 * Math.sin(push * Math.PI * 4) * (1 - lever) + 0.45 * lever;
    fork.position.y = -0.22 * push * (1 - out) + 0.9 * out;
    fork.position.z = PIV[1] + 0.18 * (1 - push) - 0.05 * lever;
    const sy = 0.8 * (1 - 0.4 * lever);
    hill.scale.set(1.04 + 0.3 * lever, sy, 1.0 + 0.25 * lever);   /* the hill breaks open and slumps */
    const topY = 0.44 * sy;
    pit.visible = k > 0.36;
    pit.position.y = topY + 0.012;
    pit.scale.setScalar(0.35 + 0.75 * span(k, 0.36, 0.6));
    clods.forEach((c, i) => {
      const u = span(k, 0.38 + i * 0.025, 0.62 + i * 0.025);   /* thrown to the side, and they stay where they fall */
      c.visible = u > 0;
      const ang = i * 0.9 + 0.4, d = 0.3 + 0.05 * (i % 3);
      const yEnd = topY * Math.sqrt(Math.max(0, 1 - (d / 0.68) ** 2)) + 0.025;   /* they land on the broken hill's side, not inside it */
      c.position.set(PIV[0] + Math.cos(ang) * d * u, topY + 0.32 * Math.sin(u * Math.PI) + (yEnd - topY) * u, HZ + Math.sin(ang) * d * u * 0.7 - 0.08 * u);
    });
    yam.visible = k > 0.56;
    const up = [PIV[0], topY + 0.02 + 0.16 * lift, HZ];
    yam.position.set(up[0] + (REST[0] - up[0]) * lay, up[1] + (REST[1] - up[1]) * lay + 0.12 * Math.sin(lay * Math.PI), up[2] + (REST[2] - up[2]) * lay);
    yam.rotation.set(0.3 * (1 - lay), 0.6 + 1.4 * lift + 0.8 * lay, 0.5 * Math.sin(lift * 3) * (1 - lay));
    dust.visible = k > 0.36 && k < 0.95;
  };
  /* the night meeting (chapter 3): a lantern on the leader's table in the chapel, a sheet of paper and a pen */
  const lamp = add(Q, tinLantern(), CHAPEL.x + 0.3, CHAPEL.z - 4.1, 0.95);
  lamp.traverse((o) => (o.userData.noBatch = true));
  const lampLight = new THREE.PointLight(0xffc070, 0, 9, 1.6);
  lampLight.position.set(CHAPEL.x + 0.3, 1.5, CHAPEL.z - 4.1);
  Q.group.add(lampLight);
  const sheet = plane(0.3, 0.4, solid(0xe8e0c8, 1, 0, { side: THREE.DoubleSide }), CHAPEL.x - 0.2, 0.96, CHAPEL.z - 4.0, Q.group);
  sheet.rotation.x = -Math.PI / 2;
  sheet.userData.noBatch = true;
  const names = [], X0 = CHAPEL.x - 0.32;   /* X0: the margin each name starts from */
  for (let i = 0; i < 10; i++) {   /* a name in ink, line under line, each starting at the same margin */
    const len = 0.1 + ((i * 37) % 7) * 0.012,
      n = box(len, 0.0015, 0.0045, solid(0x1e1a16, 1), X0 + len / 2, 0.962, CHAPEL.z - 4.16 + i * 0.03, Q.group);
    n.userData.noBatch = true;
    n.userData.len = len;
    n.visible = false;
    names.push(n);
  }
  /* a dip pen held as you write (owner, 23 November 2026: it lay flat on the paper): a wooden holder with a steel nib, the nib on the paper and the
     holder leaning back toward Hannah and a little to her right, about 50 degrees up from the table. The group's origin is the nib's point. */
  const pen = new THREE.Group(), penTilt = new THREE.Group();
  pen.add(penTilt);
  penTilt.rotation.set(0.62, 0, -0.42);   /* the holder's top back toward the writer (+z) and to her right (+x) */
  cyl(0.0045, 0.0035, 0.15, solid(0x5a3a22, 0.8), 0, 0.087, 0, penTilt, 6);   /* the holder */
  cyl(0.0035, 0.0012, 0.014, solid(0x8a8a90, 0.4, 0.8), 0, 0.007, 0, penTilt, 6);   /* the steel nib */
  pen.position.set(X0, 0.963, CHAPEL.z - 4.16);
  /* Hannah's own hand on the holder, her arm coming from her side of the table (engine/own-hand.js; review, 13 December 2026: "the pen writes with
     no hand"): her skin and shirt colours (tools/morant-bay/people/mb_hannah.json), a half sleeve */
  /* the hand is built round the pen in the pen's own space (nib at the origin, up the holder +y), so it goes inside penTilt; its forearm is
     turned toward Hannah's side of the table (+z, a little to her right), given here in penTilt's space */
  const toWriter = new THREE.Vector3(0.35, 0.1, 1).normalize().applyQuaternion(new THREE.Quaternion().setFromEuler(penTilt.rotation).invert());
  const hand = ownHand({ skin: [150, 102, 74], sleeve: [222, 212, 186], arm: [toWriter.x, toWriter.y, toWriter.z] });
  penTilt.add(hand);
  Q.group.add(pen);
  pen.traverse((o) => (o.userData.noBatch = true));
  Q.reveal.names = (seen) => {
    const k = K(seen);
    let at = null;
    names.forEach((n, i) => {
      const f = Math.max(0, Math.min(1, (k - 0.1 - i * 0.08) / 0.08)), L = n.userData.len;   /* each name is written out from the margin, the nib at its end */
      n.visible = f > 0;
      n.scale.x = Math.max(0.001, f);
      n.position.x = X0 + (L * f) / 2;
      if (f > 0) at = [X0 + L * f, n.position.z, f];
    });
    if (at) pen.position.set(at[0], 0.963 + (at[2] >= 1 ? 0.012 : 0.004 * Math.abs(Math.sin(k * 90))), at[1]);   /* the nib moves along the stroke, lifted off between names */
    else pen.position.set(X0, 0.975, CHAPEL.z - 4.16);
  };
  point(Q, "table", CHAPEL.x + 0.2, CHAPEL.z - 2.8, "the table");
  /* the drill in Bogle's yard (chapter 3): men in lines, sticks on their shoulders. Watched from the gap in the fence. */
  point(Q, "drill", 7.5, -1.8, "the fence");
  /* the cave in the limestone, north-west */
  wall(Q, CAVE.x, CAVE.z - 2.6, 6.4, 1.6);
  /* the limestone the cave runs into: a low face of grey rock behind the mouth, and woods on the slope beyond (a smooth hill stood here and read
     as a green blob behind the village, owner 23 November 2026) */
  const rockFace = grp();   /* one formation: the cave mouth and the rock round it (its stones lie into each other, as rock does) */
  const cm = caveMouth(4);
  cm.position.set(0, 0, -1.2);
  rockFace.add(cm);
  for (const [dx, dz, sz, h, sd] of [[-3.6, -5.6, 4.2, 3.4, 41], [0.4, -6.4, 4.8, 4.2, 42], [4.2, -5.4, 3.6, 2.8, 43]]) {
    const o = S.outcrop(sz, h, sd);
    o.position.set(dx, 0, dz);
    rockFace.add(o);
  }
  add(Q, rockFace, CAVE.x, CAVE.z);
  wall(Q, CAVE.x + 0.3, CAVE.z - 5.8, 11, 2.6);
  for (const [dx, dz, h, sd] of [[-6, -9, 8, 51], [-1, -10.5, 9, 52], [4, -9.4, 7.5, 53], [8, -11, 8.5, 54], [-9, -12.5, 9, 55]]) add(Q, tree(h, sd, 1), CAVE.x + dx, CAVE.z + dz);
  point(Q, "cave", CAVE.x + 0.2, CAVE.z + 0.6, "the cave");
  point(Q, "cane", -12.6, 7.4, "the cane");
  /* chapter 5: soldiers in the yard, one of them looking out over the open ground to the west. While he looks, be in cover. */
  /* two clumps of bush between the cane and the rocks below the cave: from the cane to the next cover was about 15 m of open ground, more than a
     walk can cross while the soldier looks away (owner, 23 November 2026: "not sure it can be completed") */
  for (const [x, z] of [[-13.4, 1.6], [-12.8, -3.8]]) {
    for (const [dx, dz, sz] of [[-0.6, 0, 1.3], [0.5, 0.2, 1.15], [0, -0.4, 1.0]]) add(Q, bush((x * 7 + dx * 13) | 0, sz), x + dx, z + dz);
    wall(Q, x, z, 1.8, 1.0);
  }
  const cover = [[-14.6, 0.6, -12.2, 2.6], [-14.0, -4.8, -11.6, -2.8], CANE.slice(), [H.x - 2.8, H.z - 2.4, H.x - 1.8, H.z + 2.4], [-14.4, -11, -12.0, -8.6], [CAVE.x - 3.6, CAVE.z - 1, CAVE.x + 3.6, CAVE.z + 2.0], [-20.5, -6.6, -18.3, -5.4], [-12, -9.8, -10.4, -8.6]];
  const cycle = (len, still, look) => (t) => {
    const u = t % len;
    return u < still ? 0 : u < still + 0.8 ? (u - still) * 1.2 : u < still + 0.8 + look ? 1 : Math.max(0, 1 - (u - still - 0.8 - look) / 0.8) * 0.99;
  };
  const show = (k) => {
    const w = Q.extras?.find((n) => n.watcher);
    if (!w) return;
    w.m.rotation.y = mix(Math.PI / 2 + 0.4, -Math.PI / 2, span(k, 0, 1));   /* he turns from the yard to look west over the provision ground */
  };
  Q.danger.yard = { start: [H.x - 2.3, H.z, -Math.PI / 2], zone: [-21, -14, -2, 15], cover, grace: 2.2, look: cycle(9, 5.2, 2.2), show, shout: true, line: ["A soldier shouts. You drop down and crawl back to cover.", "He turns your way. You freeze, then slip back.", "Too soon! Wait until he looks away.", "Watch him. Move when his back is turned."] };
  /* the burning (chapter 5): the chapel and the houses catch one after another */
  /* each building burns hard for a while, then its roof gives way: the building slumps and leans over two seconds (with a burst of sparks), then
     only the burnt shell stands, still smoking, as the ward does in Eventide Home (owner, 23 November 2026: "look at the fire from eventide home
     and the collapse of the building.. that is what we need to see in Morant Bay") */
  /* who lights what, and when (owner, 7 December 2026: "it doesnt explain what happened to the houses or why they were burning here"): three soldiers
     come up the track with torches, put them to the chapel, and two go on to Mr Bogle's house and to Hannah's. A building catches only when a torch is
     at its wall. */
  const BURN_AT = { chapel: 10.5, bogle: 21, home: 25 };
  const falls = [[ch, chB, fires[0], BURN_AT.chapel], [home, homeBurnt, fires[1], BURN_AT.home], [bh, bhB, fires[2], BURN_AT.bogle]];
  for (const [w] of falls) w.userData.baseY = w.position.y;
  /* each roof caves in and the walls tip over panel by panel, with timbers, smoke and char, as the Myers Ward does in Eventide (owner,
     13 December 2026: "needs to look realistic.. not just drop as a flat plane"); the burnt shell takes over once the film is done */
  const fallsFC = falls.map(([w], i) => filmCollapse(w, { seg: 1.4, keepBelow: 0.45, spread: 1.8, roofTime: 1.1, debris: 70, seed: 50 + i }));
  const NIGHT_AT = 30.5;
  /* each torch soldier's walk: [start time, end time, [points]] legs, then he stands facing the building he lit */
  const TORCH_LEGS = [
    [[1.5, 9.5, [[3.4, 11], [5.4, -3.4]]], [14.5, 20.6, [[5.4, -3.4], [7.2, -1.8], [10, -1.8], [13.2, -2.4]]]],
    [[1.8, 9.8, [[4.6, 11.6], [6.4, -3.6]]], [18, 24.6, [[6.4, -3.6], [2.0, 0.5], [-3.6, 2.6], [-4.4, 3.2]]]],
    [[2.1, 10.1, [[5.8, 12.2], [4.4, -3.8]]], [20, 26.5, [[4.4, -3.8], [4.6, 3], [4.4, 9.5]]]],
  ];
  /* standing, each faces the chapel (north) until he goes; at the end he faces the house he has lit */
  const FACE_AT = [(t) => (t < 14.5 ? Math.PI : Math.PI / 2), (t) => (t < 18 ? Math.PI : -Math.PI / 2), () => Math.PI];
  const pathAt = (pts, k) => {
    const len = pts.slice(1).map((q, j) => Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1])), tot = len.reduce((a, b) => a + b, 0);
    let d = Math.max(0, Math.min(1, k)) * tot, i = 0;
    while (i < len.length - 1 && d > len[i]) { d -= len[i]; i++; }
    const f = len[i] ? Math.min(1, d / len[i]) : 1, a = pts[i], b = pts[i + 1];
    return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, ry: Math.atan2(b[0] - a[0], b[1] - a[1]), len: tot };
  };
  Q.films.burning = (t) => {
    const on = t >= 0;
    caveBanana.visible = !on;   /* out of the cave-mouth frame (?test=lens: its leaves filled the view) */
    for (const n of (Q.extras || []).filter((n) => n.burn !== undefined)) {
      if (!on) { n.amb.held = false; continue; }
      const legs = TORCH_LEGS[n.burn];
      let x = legs[0][2][0][0], z = legs[0][2][0][1], ry = Math.PI, moving = false, speed = 1.3;
      for (const [t0, t1, pts] of legs) {
        if (t < t0) break;
        const k = Math.min(1, (t - t0) / (t1 - t0)), P0 = pathAt(pts, k);
        x = P0.x;
        z = P0.z;
        ry = P0.ry;
        moving = k < 1;
        speed = P0.len / (t1 - t0);
      }
      if (!moving) ry = FACE_AT[n.burn](t);   /* standing: he faces what he is burning, or the way he is going */
      walkTo(n, x, z, ry, moving, speed);
      n.m.visible = t >= legs[0][0] - 0.3;
    }
    falls.forEach(([w, b, f, a], i) => {
      if (!on) { fallsFC[i].reset(); return; }
      const lit = Math.max(0, Math.min(1, (t - a) / 3)), u = Math.max(0, Math.min(1, (t - a - 5.5) / 2)), fell = t >= a + 7.5;
      f.userData.setLevel(fell ? 0.42 : u > 0 ? 1 - 0.3 * u : lit);
      w.visible = true; b.visible = false;   /* the falling house itself stays, lying in its own wreck, until the film ends */
      fallsFC[i].at(t, a + 5.5);
    });
    /* night comes; lanterns on the track; soldiers lead men away south, toward the Bay */
    const want = on && t >= NIGHT_AT ? NIGHT : SMOKE;   /* night falls at the cut to the path */
    if (Q.light !== want) {
      Q.light = want;
      Q.relight?.();
    }
    const lead = (Q.extras || []).filter((n) => n.lead !== undefined);
    for (const n of lead) {
      if (!on) {
        n.amb.held = false;
        continue;
      }
      const k = Math.max(0, Math.min(1, (t - 31) / 9)),
        x = n.lead % 2 ? -11.4 : -10.0,   /* down the path past the provision ground, below the cave */
        z = -11 + Math.floor(n.lead / 2) * 1.5 + k * 18;
      walkTo(n, x, z, 0, k > 0 && k < 1, 18 / 9);
      n.m.visible = t >= NIGHT_AT;
    }
    nightLamp.intensity = on && t >= NIGHT_AT ? 5 : 0;
    const l0 = lead.find((n) => n.lead === 0);
    if (l0) nightLamp.position.set(l0.x + 0.3, 1.2, l0.z);
  };
  /* the soldiers come up the track (the scene of 18 October), and at night lead men away down it with a lantern (19 October) */
  for (let i = 0; i < 4; i++) crowd(Q, "mb_soldier", 4.0 + (i % 2) * 1.2, 11.8 + Math.floor(i / 2) * 1.6, Math.PI, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [51, 51], march: true, uniform: "soldiers" });
  /* three soldiers with torches (the burning film: they light the chapel, then Mr Bogle's house and Hannah's) */
  for (let i = 0; i < 3; i++) crowd(Q, "mb_soldier", 8.0 + i * 1.2, 13.2, Math.PI, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [57, 57], burn: i, uniform: "soldiers", held: "torch" });
  crowd(Q, "mb_soldier", -10.0, -11.0, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [57, 57], lead: 0, uniform: "soldiers" });
  crowd(Q, "mb_man", -11.4, -11.0, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [57, 57], lead: 1 });
  crowd(Q, "mb_man2", -10.0, -9.5, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [57, 57], lead: 2 });
  crowd(Q, "mb_soldier", -11.4, -9.5, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [57, 57], lead: 3, uniform: "soldiers" });
  const nightLamp = new THREE.PointLight(0xffc070, 0, 10, 1.6);
  Q.group.add(nightLamp);
  /* "People run for the cane and the hills" (review, 13 December 2026: nobody ran): four villagers run from the Bogle side of the track up toward the
     chapel, ahead of the soldiers, and turn west for the hills below the cave */
  for (let i = 0; i < 4; i++) crowd(Q, ["mb_woman", "mb_man", "mb_woman2", "mb_man2"][i], 5.8 + (i % 2) * 1.0, 2.6 - i * 0.8, Math.PI, { kind: "watch", at: [0, 10], idles: ["IdleM"], react: [], every: [8, 12], when: [51, 51], flee: i });
  const FLEE = (i) => [[5.8 + (i % 2) * 1.0, 2.6 - i * 0.8], [0.8 - (i % 2) * 0.7, -3.6 - i * 0.5], [-5.4, -5.4 - i * 0.6], [-15.5, -6.2 - i * 0.7]];
  Q.films.soldiers = (t) => {
    for (const n of (Q.extras || []).filter((n) => n.flee !== undefined)) {
      if (t < 0) { n.amb.held = false; n.m.visible = true; continue; }
      const pts = FLEE(n.flee), len = pts.slice(1).map((q, j) => Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1])), tot = len.reduce((a, b) => a + b, 0);
      const SPEED = 3.0, d = Math.max(0, Math.min(tot, (t - 10.6 - n.flee * 0.45) * SPEED));
      let acc = 0, j = 0;
      while (j < len.length - 1 && d > acc + len[j]) acc += len[j++];
      const f = len[j] ? Math.min(1, (d - acc) / len[j]) : 1, A = pts[j], B = pts[j + 1], moving = d > 0 && d < tot;
      n.amb.held = true;
      n.x = A[0] + (B[0] - A[0]) * f; n.z = A[1] + (B[1] - A[1]) * f;
      n.m.position.set(n.x, 0, n.z);
      n.m.rotation.y = d > 0 ? Math.atan2(B[0] - A[0], B[1] - A[1]) : Math.PI / 2;   /* before the run: looking down the track at the soldiers */
      const clip = moving ? "Run" : d > 0 ? "IdleM" : "NervousLook";
      if (n.clipNow !== clip) { n.clipNow = clip; n.ctl.play(clip); }
      const act = moving && n.ctl.get?.("Run");
      if (act) act.timeScale = Math.max(0.6, Math.min(1.3, SPEED / 3.6));
      n.m.visible = d < tot;   /* gone into the bush below the cave */
    }
    for (const n of (Q.extras || []).filter((n) => n.march)) {
      if (t < 0) {
        n.amb.held = false;
        continue;
      }
      const i = Q.extras.filter((m) => m.march).indexOf(n),
        k = Math.max(0, Math.min(1, (t - 2) / 12)),
        x = -0.6 + (i % 2) * 1.2,
        z = 14.6 + Math.floor(i / 2) * 1.6 - k * 13;
      walkTo(n, x, z, Math.PI, k > 0 && k < 1, 13 / 12);
    }
    /* Gran comes round the north of the house to the corner where you are peeking out, and stands beside you (owner, 7 December 2026: "it says gran pulls
       me behind the house... so the camera angle needs to change.. where i am peeking out.. and gran needs to be beside me") */
    const gran = Q.people?.find((p) => p.id === "gran");
    if (gran) {
      const home0 = [H.x - 3.4, H.z + 0.6], route = [home0, [-9.9, 0.9], [-5.5, 0.5]];
      if (t < 0) {
        walkTo(gran, home0[0], home0[1], face(home0[0], home0[1], -12, 8), false, 1.3, "OldIdle");
        gran.amb.held = false;
      } else {
        const k = Math.max(0, Math.min(1, (t - 11.5) / 4.2)), a = k < 0.55 ? 0 : 1, f = a ? (k - 0.55) / 0.45 : k / 0.55,
          x = route[a][0] + (route[a + 1][0] - route[a][0]) * f, z = route[a][1] + (route[a + 1][1] - route[a][1]) * f;
        walkTo(gran, x, z, k < 1 ? Math.atan2(route[a + 1][0] - route[a][0], route[a + 1][1] - route[a][1]) : 0.66, k > 0 && k < 1, 1.6, "OldIdle");
      }
    }
  };
  /* the warrant (10 October): a party of police comes up the track to Bogle's gate; at the shell and the drum the men come out of the chapel
     and stand round them (owner, 23 November 2026: "dont see the police marching"). The report says police went with a warrant and were
     held by some hundreds of men; here a few stand for them. */
  for (let i = 0; i < 3; i++) crowd(Q, "mb_constable", 2.2 + (i % 2) * 0.9, 11.0 + i * 0.8, Math.PI, { kind: "watch", at: [8, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [35, 36], police: i, uniform: "police" });   /* only for the scene: after it the police are let go down the hill */
  /* the night meeting (late September): "One by one, men come up the path to the chapel" (review, 13 December 2026: nobody came). Four men walk up
     the track a little apart, turn along to the chapel's south door by the warrant men's own way out (W1, then the door) and go in out of sight. */
  for (let i = 0; i < 4; i++) crowd(Q, ["mb_man", "mb_oldman", "mb_man2", "mb_townman"][i], -1.8, 9 + i * 1.6, Math.PI, { kind: "watch", at: [0, -10], idles: ["IdleM"], react: [], every: [8, 12], when: [30, 31], meet: i });
  Q.films.meeting = (t) => {
    for (const n of (Q.extras || []).filter((n) => n.meet !== undefined)) {
      if (t < 0) { n.amb.held = false; continue; }
      const i = n.meet, door = [CHAPEL.x - 0.6 + (i % 3) * 0.6, CHAPEL.z + 4.5], pts = [[-1.8, 9 + i * 1.6], [0.4 + (i % 2) * 0.5, 8.2 + i * 1.6], [0.6 + (i % 2) * 0.4, -0.9], [5.8, -1.2], [door[0], CHAPEL.z + 6.3], door, [door[0], CHAPEL.z + 3.2]];
      const len = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1])), total = len.reduce((a, b) => a + b, 0);
      const SPEED = 1.4, d = Math.max(0, Math.min(total, (t - 1 - i * 1.8) * SPEED));
      let acc = 0, j = 0;
      while (j < len.length - 1 && d > acc + len[j]) acc += len[j++];
      const f = len[j] ? Math.min(1, (d - acc) / len[j]) : 1, A = pts[j], B = pts[j + 1];
      walkTo(n, A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1]), d > 0 && d < total, SPEED);
      n.m.visible = d < total;   /* gone in through the door */
    }
  };
  Q.films.warrant = (t) => {
    const all = Q.extras || [];
    for (const n of all.filter((n) => n.police !== undefined)) {
      if (t < 0) { n.amb.held = false; continue; }
      const i = n.police, k = Math.max(0, Math.min(1, (t - 4) / 9)),
        x0 = -0.6 + (i % 2) * 1.1, z0 = 13.4 + i * 0.5, x1 = 5.4 + i * 0.9, z1 = 2.4 + (i % 2) * 1.0;
      walkTo(n, x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, k < 1 ? Math.atan2(x1 - x0, z1 - z0) : face(x1, z1, 10, -3), k > 0 && k < 1, Math.hypot(x1 - x0, z1 - z0) / 9);
    }
    const con = Q.people?.find((p) => p.id === "constable");
    if (con && t >= 0) { const k = Math.max(0, Math.min(1, (t - 3) / 9)); con.x = 1.2 + 3.2 * k; con.z = 13 - 10 * k; con.m.position.set(con.x, 0, con.z); con.m.rotation.y = k < 1 ? Math.atan2(3.2, -10) : face(con.x, con.z, 12, -2); if (con.walkNow !== (k > 0 && k < 1)) { con.walkNow = k > 0 && k < 1; con.ctl.play(con.walkNow ? "Walk" : "IdleM"); } }
    /* the men come out of the chapel by its south door, one after another, and walk round the police (owner, 7 December 2026: "men come out of
       the chapel (they walk through the wall).. let them kind of surround them"). Each follows a short path of waypoints that keeps clear of the chapel
       walls, Bogle's fence (x 8.6, to z 1.4) and the two bushes by its gap, then stands in a ring facing the police. */
    const C = [6.3, 3.0], W1 = [5.8, -1.2], VIA = [7.9, 1.9];
    const RING = [[[4.6, 1.4]], [[6.3, 0.9]], [[6.6, 0.4], [7.7, 1.4]], [[4.3, 0.6], [4.0, 3.4]], [VIA, [8.8, 3.4]], [VIA, [8.9, 5.0]]];
    for (const n of all.filter((n) => n.rise !== undefined)) {
      if (n.rhome === undefined) n.rhome = [n.x, n.z, n.m.rotation.y];   /* where he drills when the film is over */
      if (t < 0) {
        n.amb.held = false;
        n.m.visible = true;
        n.x = n.rhome[0];
        n.z = n.rhome[1];
        n.m.position.set(n.x, 0, n.z);
        n.m.rotation.y = n.rhome[2];
        continue;
      }
      const i = n.rise, door = [CHAPEL.x + (i % 3 - 1) * 0.6, CHAPEL.z + 4.7], out = [door[0], CHAPEL.z + 6.3];
      const pts = [door, out, W1, ...RING[i]], len = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1])), total = len.reduce((a, b) => a + b, 0);
      const SPEED = 1.5, t0 = 19.5 + i * 0.5, d = Math.max(0, Math.min(total, (t - t0) * SPEED));
      n.m.visible = t >= t0;
      let acc = 0, j = 0;
      while (j < len.length - 1 && d > acc + len[j]) acc += len[j++];
      const f = len[j] ? Math.min(1, (d - acc) / len[j]) : 1, A = pts[j], B = pts[j + 1], moving = d > 0 && d < total;
      walkTo(n, A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, moving ? Math.atan2(B[0] - A[0], B[1] - A[1]) : face(B[0], B[1], C[0], C[1]), moving, SPEED);
    }
  };
  /* the hour and what stands or has burned, by step */
  Q.enter = (stage) => {
    Q.stageNow = stage;
    const night = (stage >= 30 && stage <= 34) || stage === 58 || stage === 59,   /* 58 too: the cave film ends at night, and day came back for one step before night again */
      morn = stage >= 35 && stage < 40,
      martial = stage >= 50,
      burnt = stage >= 58;
    Q.light = night ? NIGHT : martial ? SMOKE : morn ? MORN : DRY;
    Q.beds = night ? { wind: 0.04, cricket: 0.16, fire: 0.1 } : martial ? { wind: 0.06 } : { wind: 0.05, bird: 0.12, fire: 0.08 };
    home.visible = !burnt;
    homeBurnt.visible = burnt;
    ch.visible = !burnt;
    chB.visible = burnt;
    bh.visible = !burnt;
    bhB.visible = burnt;
    houses.forEach(([w, b], i) => {
      w.visible = !burnt || i % 2 === 1;
      b.visible = !w.visible;
    });
    for (const f of fires) f.userData.setLevel(burnt && night ? 0.12 : 0);
    lampLight.intensity = stage >= 30 && stage <= 34 ? 6 : 0;
    lamp.visible = stage >= 30 && stage <= 34;
    sheet.visible = stage >= 30 && stage <= 34;
    pen.visible = sheet.visible;
    smk.visible = stage < 50;
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    /* where the family stands at each step: in the chapel at night, by the fence on the tenth, in the cave in chapter 5 */
    const at = (id, x, z, tx, tz) => {
      const n = Q.people?.find((p) => p.id === id);
      if (!n) return;
      n.x = x;
      n.z = z;
      n.m.position.set(x, 0, z);
      n.m.rotation.y = face(x, z, tx, tz);
      if (n.amb?.spec) n.amb.spec.at = [tx, tz];
    };
    /* Mama stands for the night of the tenth (chapter 4) and sits on her stool by the fire the rest of the time */
    const mamaUp = (up) => {
      const n = Q.people?.find((p) => p.id === "mother");
      if (!n?.m || !Q.storyLife) return;
      if (up) { n.m.userData.seatAnchor = null; Q.storyLife.respec(n, { kind: "watch", idles: ["Idle"], react: ["HeadTurn"], every: [5, 9] }); }
      else { n.m.userData.seatAnchor = { ...Q.mamaSeat }; Q.storyLife.respec(n, { kind: "sit", seat: { ...Q.mamaSeat }, clips: ["SitIdle"] }); }
    };
    const meeting = stage >= 30 && stage <= 34;
    if (meeting) {
      at("deacon", CHAPEL.x + 0.9, CHAPEL.z - 3.4, CHAPEL.x, CHAPEL.z - 4);
      at("father", CHAPEL.x - 1.2, CHAPEL.z - 0.6, CHAPEL.x, CHAPEL.z - 4.5);   /* on a bench inside, with the other men */
    } else if (stage >= 35 && stage < 40) {
      at("father", 13.4, -6.4, 14, -9);   /* in the yard, in the line of men (clear of the gap in the fence the player looks through) */
      mamaUp(true);
      at("mother", H.x + 4.4, H.z + 0.6, 4, 2);   /* out from the wall, clear of the cook fire at (-3.8, 6.6), and a step from Sammy */
      at("brother", H.x + 5.6, H.z + 2.2, 4, 2);
      at("gran", H.x + 3.4, H.z - 1.5, 4, 2);   /* clear of the door leaf as it swings out (owner: she stood in the door) */
    }
    if (meeting || (stage >= 35 && stage < 40)) {
      /* placed above */
    } else if (stage >= 50 && stage < 55) {
      if (stage < 54) {
        at("gran", H.x - 3.4, H.z + 0.6, -12, 8);
        at("brother", H.x - 3.2, H.z - 0.6, -12, 8);
      } else {
        /* step 54: they come after you, a few steps behind, keeping to the cover you use (engine/follow.js) */
        for (const [id, side, gap] of [["gran", -0.9, 3.4], ["brother", 0.9, 2.4]]) {
          const n = Q.people?.find((p) => p.id === id);
          if (!n) continue;
          if (Math.hypot(n.x - (H.x - 3.4), n.z - (H.z + 0.6)) > 6 && !n.fol) at(id, H.x - 3.4, H.z + (id === "gran" ? 0.6 : -0.6), -12, 8);   /* a saved game: start them at the house */
          Q.storyLife.hold(n, true);
          follow(n, { gap, side, far: 70, walk: 1.15, space: 1.2 });
        }
      }
    } else if (stage >= 55) {
      /* they came up the hill with you (owner, 7 December 2026: "when I reach the cave everyone just appears.. they need to be following me"):
         at step 55 they are already near, so they only walk the last steps to their places; from a saved game or a jump they are set there */
      const spots = [["gran", CAVE.x - 1.0, CAVE.z + 0.2], ["brother", CAVE.x + 1.1, CAVE.z + 0.1]];
      for (const [id, x, z] of spots) {
        const n = Q.people?.find((p) => p.id === id);
        if (!n) continue;
        if (stage === 55 && Math.hypot(n.x - CAVE.x, n.z - CAVE.z) < 14 && n.m.visible) {
          Q.storyLife.hold(n, true);
          goTo(n, x, z, { space: 0.8, speed: 1.3 });
        } else {
          at(id, x, z, 0, 0);
        }
      }
    } else {
      at("deacon", 1.4, -4.7, 2.4, -2.6);
      at("father", -10.2, -0.4, -14, -4);   /* behind and beside the dig close-up's camera, not in it (his legs filled it) */
      at("mother", Q.mamaSeat.x, Q.mamaSeat.z, -3.8, 6.6);   /* on her stool by the fire, out of the tin-box close-up */
      mamaUp(false);
      at("gran", -4.2, 2.6, -3.8, 6.6);
      at("brother", -2.4, 5.0, -3.6, 7);
    }
    /* while the family hides (chapter 5) Sammy keeps by Gran: left wandering, he walked off to the front yard through the house and
       out of the cave (owner, 23 November 2026: "Sammy walks through walls and people in chapter 5"). Otherwise he plays about the yard. */
    const sammy = Q.people?.find((p) => p.id === "brother");
    if (sammy?.amb) Q.storyLife?.respec(sammy, stage >= 50 ? { kind: "watch", idles: ["Idle", "HeadTurn"], react: ["HeadTurn"], every: [5, 9] } : { kind: "wander" });
  };
  /* people. Story people (person) by the house, the chapel and the yard; the village (crowd) by the step that brings them. */
  person(Q, "gran", "gran", -4.2, 2.6, face(-4.2, 2.6, -3.8, 6.6), { kind: "watch", at: [-3.8, 6.6], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  /* Mama sits on a low stool by the cook fire, watching the pot (owner, 17 December 2026: kneeling to dig by the fire made no sense, and her
     hands went into the hard yard). The stool is one group, its legs inside it (rule 8). */
  const STOOL = { x: -2.85, z: 7.2, top: 0.45 };
  { const st = grp(Q.group, STOOL.x, 0, STOOL.z); box(0.36, 0.05, 0.3, W.WM.wood, 0, STOOL.top - 0.025, 0, st);
    for (const [lx, lz] of [[-0.14, -0.11], [0.14, -0.11], [-0.14, 0.11], [0.14, 0.11]]) cyl(0.022, 0.026, STOOL.top - 0.05, W.WM.woodDark, lx, (STOOL.top - 0.05) / 2, lz, st, 5);
    st.rotation.y = face(STOOL.x, STOOL.z, -3.8, 6.6); }
  Q.mamaSeat = { top: STOOL.top, x: STOOL.x, z: STOOL.z, ry: face(STOOL.x, STOOL.z, -3.8, 6.6) };
  person(Q, "mother", "mother", STOOL.x, STOOL.z, Q.mamaSeat.ry, { kind: "sit", seat: { ...Q.mamaSeat }, clips: ["SitIdle"] });
  person(Q, "father", "father", -10.2, -0.4, face(-10.2, -0.4, -14, -4), { kind: "watch", at: [-14, -4], idles: ["IdleM"], react: ["HeadTurn", "WipeSweat"], every: [5, 9] });
  person(Q, "brother", "brother", -2.4, 5.0, 0, { kind: "wander", area: [-5.6, 3.2, -1.6, 8.4], pause: [2, 5] });
  person(Q, "deacon", "deacon", 1.4, -4.7, face(1.4, -4.7, 2.4, -2.6), { kind: "watch", at: [2.4, -2.6], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  person(Q, "bogle", "bogle", 13.2, -2.4, face(13.2, -2.4, 9, -2), { kind: "watch", at: [9, -2], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "constable", "constable", 4.4, 3.0, face(4.4, 3.0, 12, -2), { kind: "watch", at: [12, -2], idles: ["IdleM"], react: ["HeadTurn"], every: [5, 9] });
  /* the village: neighbours at their work, children */
  crowd(Q, "mb_woman", -19.7, -4.0, 0, { kind: "work", clips: ["DigPlant", "PickUp", "WipeSweat"], work: [5, 9], face: [-15, -3.4], when: [8, 49] });   /* at the far side of the yam hills, working toward you (owner, 23 November 2026: move her further back, behind the yam hills) */
  crowd(Q, "mb_man", 5.6, 4.6, 0, { kind: "work", between: [[5.6, 4.6], [2.4, 3.2]], walk: "Walk", idle: "IdleM", when: [8, 29] });
  crowd(Q, "mb_oldman", 11.4, 7.0, face(11.4, 7, 9, 8.6), { kind: "watch", at: [9, 8.6], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [5, 9], when: [8, 49] });
  crowd(Q, "mb_woman", -2.0, -7.0, 0, { kind: "chat", group: "c", at: [-1.6, -7.4], when: [8, 29] });
  crowd(Q, "mb_man", -1.2, -7.8, 0, { kind: "chat", group: "c", when: [8, 29] });
  /* the men drilled in Bogle's yard (chapter 3, morning): "about 300 men were drilled in three companies, marching with drum and shells"
     (Report p.13). Six men march in two ranks of three up and down the yard in front of Bogle's door, sticks on their shoulders, a drummer
     and a man with a conch shell standing by the door. They march from the step where you are sent to creep to the fence until you have looked
     (owner, 7 December 2026: the look said "a drum, then a shell, men marching" and showed men standing about). */
  const MARCHERS = ["mb_man", "mb_man2", "mb_oldman", "mb_oldman", "mb_townman", "mb_man"],
    DR = { x0: 10.6, front: -4.8, len: 3.7, gap: 1.5, speed: 1.3, halt: 1.2 };
  for (let i = 0; i < 6; i++) crowd(Q, MARCHERS[i], DR.x0 + (i % 3) * 1.2, DR.front - Math.floor(i / 3) * DR.gap, 0, { kind: "watch", at: [14, -9], idles: ["IdleM"], react: ["Nod"], every: [6, 10], when: [35, 39], rise: i, held: "stick" });   /* a stick shouldered as a musket, the hand round its butt (engine/firing.js "stick"; it hung on the shoulder with the hand free: owner, 13 December 2026, "not holding the things properly") */
  crowd(Q, "mb_man2", 13.9, -2.9, -Math.PI / 2, { kind: "watch", at: [10, -3], idles: ["IdleM"], react: [], every: [8, 12], when: [35, 39], band: "drum" });
  crowd(Q, "mb_man", 13.9, -1.6, -Math.PI / 2, { kind: "watch", at: [10, -3], idles: ["IdleM"], react: [], every: [8, 12], when: [35, 39], band: "shell" });   /* in shirtsleeves, not the townsman in a suit (owner, 7 December 2026) */
  /* the drill as a pure function of time: two ranks of three march up the yard, halt, about turn, and march back; the rank that led now follows */
  const DRILL_LEG = DR.len / DR.speed, DRILL_PER = 2 * (DRILL_LEG + DR.halt);
  const drillPose = (i, T) => {
    const p = ((T % DRILL_PER) + DRILL_PER) % DRILL_PER, z0 = DR.front - Math.floor(i / 3) * DR.gap;
    if (p < DRILL_LEG) return [DR.x0 + (i % 3) * 1.2, z0 + p * DR.speed, 0, true];
    if (p < DRILL_LEG + DR.halt) return [DR.x0 + (i % 3) * 1.2, z0 + DR.len, Math.PI * span((p - DRILL_LEG) / DR.halt, 0.15, 0.85), false];
    if (p < 2 * DRILL_LEG + DR.halt) return [DR.x0 + (i % 3) * 1.2, z0 + DR.len - (p - DRILL_LEG - DR.halt) * DR.speed, Math.PI, true];
    return [DR.x0 + (i % 3) * 1.2, z0, Math.PI * (1 - span((p - 2 * DRILL_LEG - DR.halt) / DR.halt, 0.15, 0.85)), false];
  };
  let drillOn = false, drillBeat = 0;
  const drillStep = (T) => {
    for (const n of (Q.extras || []).filter((n) => n.rise !== undefined && n.m.visible)) {
      const [x, z, ry, on] = drillPose(n.rise, T);
      walkTo(n, x, z, ry, on, DR.speed);
    }
    for (const n of (Q.extras || []).filter((n) => n.band !== undefined && n.m.visible)) {
      if (!n.prop) {
        if (n.band === "drum") {
          n.prop = drumProp();
          n.prop.position.set(0, 0.92, 0.3);
          n.m.add(n.prop);
        } else n.prop = blowHorn(n.m, P.conch());   /* the conch at his mouth, his right hand round it (engine/instruments.js) */
      }
      n.amb.held = true;
      const clip = n.band === "drum" ? "Clap" : "IdleM";
      if (n.clipNow !== clip) {
        n.clipNow = clip;
        n.ctl.play(clip);
      }
      if (n.band === "drum") {
        const act = n.ctl.get?.(clip);
        if (act) act.timeScale = 1.6;
        n.prop.userData.skin.position.y = 0.306 - 0.008 * drillBeat;   /* the hide gives under each stroke (the sound's beats, below) */
      }
    }
  };
  let drillClock = 0, lastK = 0;   /* the drill's own clock: it runs with the place, and with the look while the place is frozen for it */
  Q.tickers.push((t, dt) => {
    const was = drillOn;
    drillOn = Q.stageNow >= 38 && Q.stageNow <= 39;
    if (drillOn) {
      drillClock += dt;
      drillStep(drillClock);
    } else if (was) for (const n of (Q.extras || []).filter((n) => n.rise !== undefined || n.band !== undefined)) n.amb.held = false;
  });
  Q.reveal.drill = (seen) => {
    const k = K(seen), T = k * 3.4;
    if (k >= lastK) drillClock += (k - lastK) * 3.4;
    lastK = k;
    drillBeat = [0, 0.5, 1.0, 1.25, 1.5].some((b) => T >= b && T < b + 0.12) ? 1 : 0;   /* the strokes of the drum sound (main.js LOOK_SFX.drum) */
    if (Q.stageNow >= 38 && Q.stageNow <= 39) drillStep(drillClock);
  };
  /* chapter 5: soldiers in the yard; one is the watcher */
  crowd(Q, "mb_soldier", 4.2, 0.6, -Math.PI / 2, { kind: "watch", at: [-10, 0], idles: ["IdleM"], react: ["HeadTurn"], every: [5, 8], when: [51, 55], watcher: true, uniform: "soldiers" });
  crowd(Q, "mb_soldier", 5.6, -1.8, Math.PI, { kind: "watch", at: [5.6, -6], idles: ["IdleM"], react: ["HeadTurn"], every: [5, 8], when: [51, 55], uniform: "soldiers" });
  Q.keepOff = [{ at: [2.4, -1.4], r: 1 }, { at: [-4.4, 9.4], r: 1 }, { at: [-12.4, -1.4], r: 1 }, { at: [-15.4, 11.2], r: 1 }, { at: [7.4, -1.1], r: 1 }, { at: [CAVE.x + 0.2, CAVE.z + 0.6], r: 1.2 }, { pts: [[0.6, 13.2], [0.4, -4]], w: 1.2 }];
  S.tufts(Q.group, null, [-30, -24, 30, 24], { seed: 5, h: 0.6 });   /* the dry Guinea grass of the drought year, on the grass ground only, off the yards, the track and what stands on it (engine/grass.js grassOnGround) */
  return Q;
}

/* ---------- 2. Morant Bay, the Parade, 1865 ----------
   After the Illustrated London News engravings of 9 December 1865 (from naval officers' sketches): the court-house a long low building with
   a row of round arches, a school-house beside it, a two-storey house with a louvred upper floor on the rise, steep wooded hills behind,
   a beach and small boats. The market was held on the Parade in front of the court-house; the meeting of 12 August was "under a gynnep tree"
   there (Report p.32). The layout is a general picture. North (the hills) is -z, the sea is +z. */
function bay() {
  const Q = base("bay", [-23, -6, 23, 11], [-15.2, 9.2, Math.PI * 0.85]);
  Q.floor = "sand";
  Q.beds = { sea: 0.12, crowd: 0.06, wind: 0.04 };
  const DAY = { top: 0x80b4d4, hor: 0xeadcb8, fog: [0xdcdcc8, 80, 520], sun: [0xfff0c8, 2.4, 40, 50, 30], hemi: [0xfff4dc, 0x8a8a6a, 2.5], ridge: 0x2f5a30 },
    LATE = { top: 0x6a94b8, hor: 0xf0c890, fog: [0xd8c8a8, 70, 460], sun: [0xffd090, 2.0, 60, 18, 20], hemi: [0xffe8cc, 0x7a7460, 2.2], ridge: 0x2a4a2c, glow: 0.85 },
    DUSK = { top: 0x1a2236, hor: 0x9a5a40, stars: 0.4, fog: [0x3a3030, 40, 300], sun: [0xff9060, 0.7, 60, 6, 20], hemi: [0x8a7a8a, 0x2a221e, 1.3], fill: 1.4, ridge: 0x181e1e, haze: 0x4a3a34, glow: 0.5 },
    DAWN = { top: 0x39486a, hor: 0xe7a36a, stars: 0.12, fog: [0xb89a86, 50, 420], sun: [0xffb070, 1.3, 60, 12, 40], hemi: [0xd9c4c8, 0x6a5a4c, 1.9], fill: 1.6, ridge: 0x2a3a30, haze: 0xa89090, glow: 0.55 },
    NOW = { top: 0x7cb4e0, hor: 0xe4e8e0, fog: [0xdce4e4, 90, 560], sun: [0xfff4dc, 2.6, 30, 60, 30], hemi: [0xf8f8f0, 0x8a9070, 2.6], ridge: 0x2f6a36 };
  Q.light = DAY;
  Q.view = { pos: [-14, 2.6, 10], look: [0, 2.6, -8] };
  /* the land stops at the shore: the ground runs north from the beach (it covered the sea until 23 November 2026), and the beach slopes down into the water */
  /* the land round the town is grass (owner, 17 December 2026: "Morant Bay needs grass too"): the dry year's Guinea grass; the town's
     core, the Parade and the yards round the buildings, stays beaten earth, with lanes up to the back houses (a general picture) */
  const land = plane(600, 316, std(T.grass([50, 26], DRY)), 0, -0.025, -142, Q.group);
  land.rotation.x = -Math.PI / 2;
  land.name = "terrain";
  const earth = std(groundTex("dirt", [0.1, 0.1], [176, 160, 126]));   /* no wheel ruts: those belong to a road, not a yard (they showed as stripes) */
  add(Q, S.patch(37, 17, earth, 71, 0.004), 0, -4.5);   /* the beaten earth of the town round the Parade */
  strip(Q, 100, 7, std(T.dirt([10, 1], [176, 160, 126])), 0, 4.6, 0.003);   /* the shore road along the town, under the street of 2026, so no grass grows through its asphalt */
  for (const [x, z, d] of [[-24, -16, 10], [24, -16, 10]]) strip(Q, 3.2, d, std(groundTex("dirt", [1, d / 8], [176, 160, 126])), x, z, 0.005);   /* lanes out of the town at the two back corners */
  strip(Q, 48, 16, std(sandTex([12, 4], [184, 166, 130])), 0, 1, 0.008);   /* the Parade: beaten earth, no wheel ruts on an open square */
  strip(Q, 300, 6, std(sandTex([90, 2])), 0, 13, 0.009);   /* the beach */
  const shore = plane(300, 9, std(sandTex([90, 3], [190, 176, 140])), 0, -0.3, 20.2, Q.group);   /* wet sand, going down under the water */
  shore.rotation.x = -Math.PI / 2 + 0.075;
  shore.name = "terrain";
  createSea(Q.group, { y: -0.35, at: [0, 70], size: 120, edges: [[-60, 17.4, 60, 17.4]] });
  for (const [x, z, ry] of [[-8, 13.6, 0.3], [14, 13.4, 0.1]]) solid1(Q, canoe(4.2, x | 0), x, z, 4.2, 0.9, ry);
  solid1(Q, beachBoat(3), 5, 14.2, 4.8, 1.6, -0.4);
  Q.ridges = "bay";
  for (const [x, z, r, h, s] of [[-40, -45, 30, 22, 1], [0, -52, 36, 28, 2], [40, -46, 30, 24, 3], [-70, -40, 26, 18, 4], [70, -42, 28, 20, 5]]) add(Q, S.karstHill(r, h, s, [0.22, 0.36, 0.2], 0.08), x, z, -1);
  /* the palm row behind the town: the palms where two houses stood until 17 December 2026 stay set back where they were */
  const HOUSES = [[-14.6, -34.2, -3.4, -25.0], [3.4, -35.2, 14.8, -24.6]];
  for (let i = 0; i < 18; i++) { const x = -36 + i * 4.2 + (i % 3); let z = -26 - (i % 5) * 3; if (HOUSES.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3])) z = -38.5 - (i % 3) * 1.3; add(Q, palm(7 + (i % 4), 40 + i), x, z); }
  /* the court-house on the north side of the Parade */
  const CH = { x: 0, z: -11 };
  const court = add(Q, dyn(courthouse({})), CH.x, CH.z),
    courtB = add(Q, dyn(courthouse({ state: "burnt" })), CH.x, CH.z);
  courtB.visible = false;
  wall(Q, CH.x, CH.z - 0.6, 22.8, 8.4);
  const schoolW = add(Q, dyn(schoolhouse()), -18, -9),
    schoolB = add(Q, dyn(schoolhouse(9, 6, { burnt: true })), -18, -9);
  schoolB.visible = false;
  wall(Q, -18, -9, 9.4, 6.4);
  const police = add(Q, dyn(S.lowHouse(7, { h: 3.6, d: 6, rgb: [220, 210, 184], door: 1, seed: 4 })), 17.5, -9.6);
  wall(Q, 17.5, -12.4, 7.2, 6.2);
  const fireS = add(Q, blaze({ w: 9, d: 6, eave: 3.9, ridge: 5.9, seed: 2 }), -18, -9),
    fireC = add(Q, blaze({ w: 22, d: 9, eave: 5.0, ridge: 7.5, seed: 4, flames: 46 }), CH.x, CH.z);
  for (const f of [fireS, fireC]) f.userData.light.distance = 90;
  /* no houses behind the court-house (owner, 17 December 2026): nobody can walk there, the court-house hides the place in every shot, and the hill came down over the two that stood there */
  add(Q, S.townHouse(10, { rgb: [204, 188, 158], piazza: true, seed: 7 }), 30, -2, 0, -Math.PI / 2);
  wall(Q, 30, -2, 8.4, 11);
  add(Q, S.lowHouse(7, { h: 3.6, d: 6, rgb: [210, 196, 166], door: 1, seed: 8 }), -30, 2, 0, Math.PI / 2);
  wall(Q, -30, 2, 6.4, 7.4);
  /* the guinep tree on the Parade */
  solid1(Q, guinep(8.5, 3), -5.6, -1.6, 1.0, 1.0);
  /* the market: two sheds of stalls on the west side of the Parade, baskets and goods on the boards */
  const marketBits = [];   /* the market is gone by 2026 (owner, 7 December 2026): these are hidden in the film "Back in 2026" and from step 69 */
  const shed = add(Q, dyn(marketShed(10, 4, { stalls: 4 })), -14.5, 3.6);
  marketBits.push(shed);
  for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) wall(Q, -19.5 + i * 2.5, 3.6 + s * 2, 0.3, 0.3);
  for (let i = 0; i < 4; i++) wall(Q, -18.25 + i * 2.5, 3.2, 1.9, 1.4);   /* the stall boards (under them, out of the way) */
  for (const [x, c] of [[-18.2, 0xb08a48], [-15.6, 0xa07a40], [-13.1, 0xb8924e], [-10.6, 0x9a7440]]) {
    const bk = add(Q, marketBasket(c), x, 3.2, 0.94);
    bk.traverse((o) => (o.userData.noBatch = true));
    marketBits.push(bk);
  }
  marketBits.push(add(Q, dyn(marketShed(8, 4, { stalls: 3 })), -16, -2.4));   /* dyn: kept out of static batching so the 2026 scene can hide it */
  for (let i = 0; i <= 3; i++) for (const s of [-1, 1]) wall(Q, -20 + i * 2.667, -2.4 + s * 2, 0.3, 0.3);
  for (let i = 0; i < 3; i++) wall(Q, -18.67 + i * 2.667, -2.8, 2.1, 1.4);
  point(Q, "stall", -11.6, 6.0, "the stall");
  /* the temporary court-house of the engraving (chapter 6), on the east of the Parade, with its flagpole and boardwalk */
  const tc = add(Q, dyn(courtShed()), 11, 3.4),
    fp = add(Q, dyn(flagpole(12)), 17, -1),
    bw = add(Q, dyn(boardwalk(8)), 12, 7.6);
  tc.visible = fp.visible = bw.visible = false;   /* chapter 6 only (Q.enter) */
  const gal = add(Q, farGallows(), 44, 14, 0, 0.4);   /* far along the shore */
  gal.visible = false;
  /* 2026: the court-house rebuilt after 1865, burned in 2007, its walls standing (modern.js: modelled on a photograph of the ruin), with the street of today
     round it; the old market sheds, baskets and the 1865 yard are gone */
  const now = grp();
  now.add(ruinNow());
  const pl = plinth();
  pl.position.set(-1.6, 0, 8.6);   /* in front of the stairs: the plinth where Bogle's statue stood, empty, with the notice that it was taken down for repairs */
  now.add(pl);
  for (const x of [-9.6, 9.6]) {   /* the two flagpoles at the ends of the stairs, as in the photographs */
    const fpn = flagpoleNow();
    fpn.position.set(x, 0, 6.8);
    now.add(fpn);
  }
  now.traverse((o) => (o.userData.noBatch = true));
  add(Q, now, CH.x, CH.z - 2);
  now.visible = false;
  const street = streetNow();
  street.traverse((o) => (o.userData.noBatch = true));
  add(Q, street, 0, 0);
  street.visible = false;
  /* the hour and what stands, by step */
  const old = [court, schoolW, police, shed];
  Q.enter = (stage) => {
    const dusk = stage === 48 || stage === 49,
      late = stage >= 40 && stage < 48,
      after = stage >= 60,
      today = stage >= 69;
    Q.light = today ? NOW : dusk ? DUSK : late ? LATE : DAY;
    Q.beds = dusk ? { sea: 0.1, wind: 0.05 } : after ? { sea: 0.12, wind: 0.04 } : { sea: 0.12, crowd: 0.08, wind: 0.04 };
    const burnt = stage >= 48;
    court.visible = !burnt && !today;
    courtB.visible = burnt && !today;
    schoolW.visible = !burnt && !today;
    schoolB.visible = burnt && !today;
    fireS.userData.setLevel(dusk ? 0.9 : 0);
    fireC.userData.setLevel(dusk ? 1 : 0);
    tc.visible = fp.visible = bw.visible = note.visible = after && !today;
    now.visible = street.visible = today;
    for (const o of marketBits) o.visible = !today;
    police.visible = !today;
    gal.visible = false;
    /* Miss Ada at the stall, and at step 48 beside where you hid, in the open, turned to you (the scene ends with you under the stall's edge: no jump to a talk across the Parade) */
    const ada = Q.people?.find((q) => q.id === "ada");
    if (ada) {
      const [ax, az] = stage === 48 ? [-7.3, 3.6] : stage === 44 ? [22.5, 8.65] : [-10.2, 6.2];   /* at step 44 she is beside you on the east road, to pull you back */
      ada.x = ax;
      ada.z = az;
      ada.m.position.set(ax, 0, az);
      ada.m.rotation.y = stage === 48 ? face(ax, az, -8.7, 4.9) : stage === 44 ? face(ax, az, 60, 7.5) : face(ax, az, -10.6, 3.2);
      Q.storyLife?.hold?.(ada, stage === 48 || stage === 44);
    }
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
  };
  /* the eleventh of October, as a camera scene: the crowd comes in from the east road with shells and drums, fills the Parade, the volunteers
     line the court-house steps, stones, the volley, the rush, the school-house set alight and the fire spreading to the court-house as it gets dark */
  const along2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  let saved = null;
  const volley = add(Q, S.smoke(8, { rise: 1.2, spread: 3.2, size: 1.6, tint: 0xd8d4cc }), 0.3, -5.2, 1.4);   /* the white smoke of the volley along the steps */
  volley.visible = false;
  volley.traverse((o) => (o.userData.noAudit = true));
  /* who falls at the volley: two at the front of the crowd, nearest the steps, about 12 m from Hannah with nobody between, never close
     (docs/games/morant-bay.md: people fall at a distance, behind the opt-in card, and the camera cuts away before anyone lies still) */
  const falls = (i, row, col) => col === 4 && (row === 0 || row === 1);
  const SHOUT = ["Yell", "Angry", "Yell", "Cheer", "Angry"];   /* Argue put the hands on the hips and read as flirting (owner, 7 December 2026) */
  const SCHOOL = [-18, -5.0];   /* the school-house door, where the torch is put to it */
  let igniteAt = 38;   /* when the torch carrier reaches the school-house door (riot film) */
  Q.films.riot = (t, Q) => {
    const crowdN = (Q.extras || []).filter((n) => n.riot),
      vol = (Q.extras || []).filter((n) => n.vol);
    /* a crowd of one build and one colour read as clones (owner, 7 December 2026): each person is a little taller or shorter and their clothes a little lighter or darker,
       once, the first time the film runs. The change is a multiplier of 0.88 to 1.12 on a copy of their materials, so skin stays inside the range rule 9 sets (never darker than 0.85 of it). */
    crowdN.forEach((n, i) => {
      if (n.varied || !n.m) return;
      n.varied = true;
      const h = ((i * 37 + 11) % 100) / 100, c = 0.88 + (((i * 53 + 7) % 100) / 100) * 0.24;
      n.m.scale.multiplyScalar(0.94 + h * 0.12);
      n.m.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const tint = (m) => { const k = m.clone(); if (k.color) k.color.multiplyScalar(c); return k; };
        o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material);
      });
    });
    if (t < 0) {
      /* the crowd stays where the film left it, on the Parade in front of the burning court-house, so the next step is the same place and the same
         people (owner, 7 December 2026: "more careful with the cut for scene continuity"): they were put back at the east end and vanished */
      if (saved) for (const [n] of saved) {
        if (!n.riot) continue;
        const ri = n.riot - 1, row = ri % 4, col = Math.floor(ri / 4), tgt = ri === 3 ? SCHOOL : [-4 + col * 2 + (row % 2) * 0.6, -4.6 - row * 0.25];
        n.x = tgt[0];
        n.z = tgt[1];
        n.m.position.set(tgt[0], 0, tgt[1]);
        n.m.rotation.y = Math.PI;
        n.m.visible = !falls(ri, row, col);
        n.clipNow = "IdleM";
        n.ctl.play("IdleM");
        const torch = n.m.userData.held?.[0]?.obj;
        if (torch?.userData.flame) torch.userData.flame.visible = true;
      }
      saved = null;
      fireS.userData.setLevel(0);
      fireC.userData.setLevel(0);
      Q.light = LATE;
      Q.relight?.();
      return;
    }
    if (!saved) saved = [...crowdN, ...vol].map((n) => [n, n.x, n.z, n.m.rotation.y]);
    if (t < 0.5) for (const n of vol) n.amb.held = true;
    for (const [n] of saved) n.amb.held = true;
    crowdN.forEach((n, i) => {
      const row = i % 4,
        col = Math.floor(i / 4),
        home = falls(i, row, col) ? [1.2 + row * 1.4, -3.0 - row * 0.3] : [1 + col * 2.2 + (row % 2) * 0.9, -1.4 + row * 1.5],   /* the two who fall stand out in front, nearest the steps */
        start = [34 + col * 1.2, 5.0 + row * 1.1];
      let p, clip;
      if (t < 24) {
        /* they come up the road from the east, in the open: the first picture of this film had them start inside the town house at x 30 and walk out of its
           wall (owner, 7 December 2026: "the people just appear from the building"). The route runs south of the house (its wall ends at z 3.5) on the road, and
           the Walk clip's pace follows the speed so the feet do not slide. */
        const route = [start, [22, start[1]], home], len = route.slice(1).map((q, j) => Math.hypot(q[0] - route[j][0], q[1] - route[j][1])), total = len[0] + len[1];
        const u = Math.max(0, (t - i * 0.12) * 2.2), k = Math.min(1, u / total);
        const a = u < len[0] ? 0 : 1, f = a ? Math.min(1, (u - len[0]) / len[1]) : u / len[0];
        p = along2(route[a], route[a + 1], f);
        const moving = k < 1;
        clip = moving ? "Walk" : SHOUT[(i + col) % SHOUT.length];
        n.m.rotation.y = moving ? Math.atan2(route[a + 1][0] - route[a][0], route[a + 1][1] - route[a][1]) : Math.PI;
        if (moving) n.ctl.get?.("Walk") && (n.ctl.get("Walk").timeScale = 1.7);
      } else if (t < 31) {
        p = home;
        clip = t > 27.2 && t < 30 ? "Duck2" : SHOUT[(i * 7 + col + Math.floor(t / 4)) % SHOUT.length];   /* each shouts in turn, not all on one clip */
        if (falls(i, row, col) && t > 27.6) clip = "FallBack";   /* the owner's fall (anims_mb): far off, in the smoke; the camera cuts away at 29.9 s, before they reach the ground */
        n.m.rotation.y = Math.PI;
      } else {
        /* people run for the steps at the speed of a run, not a slide: the Run clip's pace follows the ground covered; one man (i 3) breaks away along the
           front of the Parade to the school-house with a torch (owner, 7 December 2026: "someone sets the school-house alight (we dont see it)") */
        const tgt = i === 3 ? SCHOOL : [-4 + col * 2 + (row % 2) * 0.6, -4.6 - row * 0.25],
          dist = Math.hypot(tgt[0] - home[0], tgt[1] - home[1]), speed = i === 3 ? 3.4 : 3.0,
          k = Math.min(1, Math.max(0, (t - 31 - (i === 3 ? 0.6 : (i % 5) * 0.12)) * speed / dist));
        if (i === 3) igniteAt = 31.6 + dist / speed;   /* the fire starts when the torch reaches the door */
        p = along2(home, tgt, k);
        const moving = k > 0 && k < 1;
        clip = moving ? "Run" : i === 3 ? "Yell" : SHOUT[(i + col) % SHOUT.length];
        n.m.rotation.y = moving ? Math.atan2(tgt[0] - home[0], tgt[1] - home[1]) : i === 3 ? Math.PI : Math.PI;
        if (moving) {
          const act = n.ctl.get?.("Run");
          if (act) act.timeScale = Math.max(0.6, Math.min(1.3, speed / 3.6));
        }
        const torch = n.m.userData.held?.[0]?.obj;
        if (torch?.userData.flame) torch.userData.flame.visible = t > 31.5;
      }
      n.x = p[0];
      n.z = p[1];
      n.m.position.set(p[0], 0, p[1]);
      n.m.visible = t > 0.2 && !(falls(i, row, col) && t >= 29.9);   /* after the cut nobody is left lying on the Parade (the line for this game: never a body) */
      if (n.clipNow !== clip) {
        n.clipNow = clip;
        if (clip === "FallBack") n.ctl.cue(clip, true);   /* asked for by the film on purpose (engine/anim.js NOT_IDLE) */
        else n.ctl.play(clip);
      }
    });
    vol.forEach((n, i) => {
      const x = -3 + i * 2.2,
        z = -6.1 + (t > 33 ? -(t - 33) * 1.4 : 0);
      n.x = x;
      n.z = Math.max(-8.4, z);
      n.m.position.set(n.x, 0.45, n.z);
      n.m.rotation.y = 0;
      n.m.visible = t > 6 && t < 37;
      const clip = t > 33 ? "Walk" : t > 27 && t < 31 && n.m.userData.musket ? "FireStand" : t > 20 && t < 27 ? "Yell" : "IdleM";   /* the Volunteers with guns fire as the smoke comes: butt to the shoulder, cheek to the stock (engine/firing.js) */
      if (n.clipNow !== clip) {
        n.clipNow = clip;
        n.ctl.play(clip);
      }
    });
    volley.visible = t > 27.4 && t < 34;
    if (volley.visible) volley.userData.tick(t * 0.6);
    volley.position.y = 1.4 + Math.max(0, t - 27.4) * 0.15;
    fireS.userData.setLevel(t > igniteAt ? Math.min(0.9, (t - igniteAt) / 2.6) : 0);   /* the torch meets the door (igniteAt, set from the runner's route) */
    fireC.userData.setLevel(t > 41.8 ? Math.min(1, (t - 41.8) / 3.4) : 0);   /* already catching as its caption comes */
    const want = t > 40 ? DUSK : LATE;
    if (Q.light !== want) {
      Q.light = want;
      Q.relight?.();
    }
  };
  /* chapter 6, the last morning: dawn over the bay and, far along the shore, a dark frame. Nobody is on it. */
  let dawnOn = false;
  Q.films.dawn = (t) => {
    if (t >= 0 === dawnOn) return;
    dawnOn = t >= 0;
    gal.visible = dawnOn;
    Q.light = dawnOn ? DAWN : DAY;
    Q.relight?.();
  };
  Q.films.today = (t) => {
    const on = t >= 0;
    now.visible = street.visible = on;
    for (const o of marketBits) o.visible = !on;
    court.visible = false;
    courtB.visible = !on;
    tc.visible = fp.visible = bw.visible = !on;
    police.visible = !on;
    schoolB.visible = !on;
    Q.light = on ? NOW : DAY;
    Q.relight?.();
  };
  /* listening for the shells (chapter 4): the camera looks east up the road, and a column of people comes down it in the dust, a drummer and a man with a conch at the head
     (owner, 7 December 2026: a real procession, not a far line of stand-ins). They are the same animated people as everywhere else, walking at a walk, and the dust
     travels with them. The road is a strip of dirt with palms along its edge. */
  strip(Q, 80, 5, std(T.dirt([20, 2], [172, 154, 120])), 64, 7.4, 0.01);   /* the east road, out past the Parade */
  for (let i = 0; i < 9; i++) add(Q, palm(7 + (i % 3), 70 + i), 42 + i * 7.5, 11.6 + (i % 2) * 0.8);
  for (let i = 0; i < 7; i++) add(Q, palm(6 + (i % 3), 90 + i), 46 + i * 8, 3.0 - (i % 2) * 0.7);
  const PROC = [["mb_man", "drum"], ["mb_man2", "shell"], ["mb_woman2", 0], ["mb_oldman", 1], ["mb_man2", 2], ["mb_woman", 3], ["mb_man", 4], ["mb_townman", 5], ["mb_woman2", 6], ["mb_oldman", 7], ["mb_man2", 8], ["mb_man", 9], ["mb_woman", 10], ["mb_man2", 11]];
  /* sticks shouldered as muskets (engine/firing.js "stick"): Underhill (1895) says the crowd that came to the Vestry Hall had "cutlasses and sticks"; sticks only here, the plainer reading */
  PROC.forEach(([look, role], i) => crowd(Q, look, 46 + Math.floor(i / 2) * 2.1, 6.4 + (i % 2) * 1.9, -Math.PI / 2, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [44, 44], proc: i, ...(typeof role === "string" ? { band: role } : i % 3 !== 1 ? { held: "stick" } : {}) }));
  /* the dust the column raises: a thick cloud behind it and a low trail at its feet (review, 13 December 2026: "Dust over the road" showed no dust) */
  const dust = add(Q, S.smoke(24, { rise: 1.8, spread: 9, size: 7, tint: 0xb0946a, opacity: 0.9 }), 62, 6.4, 1.0);
  const feet = add(Q, S.smoke(16, { rise: 0.5, spread: 8, size: 3.2, tint: 0xb89c72, opacity: 0.8 }), 56, 6.4, 0.2);
  dust.visible = feet.visible = false;
  for (const d of [dust, feet]) d.traverse((o) => (o.userData.noAudit = true));
  let procBeat = 0;
  /* the look calls this every frame while it runs, and once when the place is built: "live" is the running look (its progress stays at 1 while the
     lines show), so Miss Ada and the dust are there for the lines and gone after */
  const adaHome = (ada) => { const h = ada.atLook; ada.atLook = null; ada.m.position.set(h.x, 0, h.z); ada.m.rotation.y = h.ry; ada.amb.held = false; ada.ctl.rest?.(); };
  let lastCall = 0;
  Q.tickers.push((t) => {
    const live = Q.lookOn ? Q.lookOn() : performance.now() - lastCall < 400;
    if (live && dust.visible) { dust.userData.tick(t); feet.userData.tick(t + 3); }
    if (!live) { if (dust.visible && lastCall) dust.visible = feet.visible = false; const ada = Q.people?.find((q) => q.id === "ada"); if (ada?.atLook) adaHome(ada); }
  });
  Q.reveal.shells = (seen) => {
    const now = performance.now(), live = Q.lookOn ? Q.lookOn() : now - lastCall < 200; lastCall = now;
    const k = K(seen), on = k > 0.04 && k < 1, lead = 44 - 8 * span(k, 0.04, 1);
    for (const n of (Q.extras || []).filter((n) => n.proc !== undefined)) {
      n.amb.held = true;
      n.m.visible = on;
      if (!on) continue;
      const i = n.proc, x = lead + Math.floor(i / 2) * 2.1 + (i % 4 === 3 ? 0.5 : 0), z = 6.4 + (i % 2) * 1.9 + (i % 3) * 0.12;
      if (n.band && !n.prop) {
        if (n.band === "drum") {
          n.prop = drumProp();
          n.prop.position.set(0, 0.92, 0.3);
          n.m.add(n.prop);
        } else n.prop = blowHorn(n.m, P.conch());
      }
      if (n.band) {
        /* the musicians walk too, with the drum on the front or the conch at the mouth */
        walkTo(n, x, z, -Math.PI / 2, true, 1.3, n.band === "drum" ? "Clap" : "IdleM");
        if (n.band === "drum") n.prop.userData.skin.position.y = 0.306 - 0.008 * procBeat;
      } else walkTo(n, x, z, -Math.PI / 2, true, 1.3);
    }
    /* "Miss Ada pulls you back by the arm": on the second line she steps in at your right shoulder and reaches for you (Greet, the arm out: the
       library has no pull clip), then goes back to the stall when the look ends (review, 13 December 2026) */
    const ada = Q.people?.find((q) => q.id === "ada");
    if (ada) {
      if (k >= 0.55 && live) { if (!ada.atLook) { ada.atLook = { x: ada.x, z: ada.z, ry: ada.m.rotation.y }; ada.amb.held = true; }   /* her reach (Greet) is the look's cast clip on that line */
        const g = span(k, 0.55, 0.7); ada.m.visible = true; ada.m.position.set(28.8 - 1.1 * g, 0, 9.95 - 0.45 * g); ada.m.rotation.y = -Math.PI / 2 - 0.35; }
      else if (ada.atLook) adaHome(ada);
    }
    procBeat = [0, 0.5, 1.0, 1.25, 1.5].some((b) => k * 4 >= b && k * 4 < b + 0.12) ? 1 : 0;
    dust.visible = feet.visible = on || (k >= 1 && live);
    dust.position.x = lead + 11;
    feet.position.x = lead + 5;
  };
  point(Q, "road", 19, 4.6, "the east road");
  /* the notice nailed to the shed post (chapter 6) */
  const note = grp();
  plane(0.5, 0.66, solid(0xeee4cc, 1), 0, 0, 0, note);
  const nh = P.label("MARTIAL LAW", 0.46, 0.08, "#eee4cc", "#221c18");
  nh.position.set(0, 0.25, 0.004);
  note.add(nh);
  /* words, not grey bars (owner, 7 December 2026: "make this say words"). The proclamation's own text was not found, so the paper carries only what the
     sources agree on: Governor Eyre proclaimed martial law on 13 October 1865 in the county of Surrey, Kingston excepted, and it ran thirty days. It is a
     summary, not the printed words, and the journal says so. */
  [["PROCLAMATION", 0.07, 0.13, 0], ["Martial law in the", 0.05, 0.075, -0.06], ["County of Surrey", 0.06, 0.012, 0], ["Kingston excepted", 0.045, -0.058, -0.12], ["13 October 1865", 0.055, -0.13, 0], ["For thirty days", 0.055, -0.2, 0], ["By the Governor", 0.045, -0.265, -0.18]].forEach(([txt, h, y]) => {
    const ln = P.label(txt, 0.4, h, "#eee4cc", "#2a241c", txt === "County of Surrey" || txt === "PROCLAMATION" ? "bold" : "");
    ln.position.set(0, y, 0.005);
    note.add(ln);
  });
  note.traverse((o) => {
    o.userData.noBatch = true;
    o.userData.fixed = true;   /* nailed to the flagpole */
  });
  add(Q, note, 16.95, -0.903, 1.6);
  note.visible = false;   /* nailed up under martial law (chapter 6) */
  const noteParent = note;
  Q.reveal.notice = (seen) => {
    const k = span(K(seen), 0.05, 0.6);
    noteParent.rotation.z = 0.2 * (1 - k);
  };
  point(Q, "notice", 17.0, -0.2, "the notice");   /* the ring stands at the foot of the flagpole the paper is nailed to (owner, 7 December 2026: "the indicator should be by the flagpole") */
  /* people */
  person(Q, "mother", "mother", -14.4, 6.2, face(-14.4, 6.2, -15.6, 3.2), { kind: "work", clips: ["Idle", "PickUp", "Idle"], work: [5, 9], face: [-13, 3.2] });
  person(Q, "ada", "ada", -10.2, 6.2, face(-10.2, 6.2, -10.6, 3.2), { kind: "watch", at: [-16, 3.2], idles: ["Idle"], react: ["HeadTurn", "WipeSweat"], every: [5, 9] });
  person(Q, "gran", "gran", 8.4, 8.4, face(8.4, 8.4, 11, 3.4), { kind: "watch", at: [11, 3.4], idles: ["OldIdle"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "deacon", "deacon", 5, 7.6, face(5, 7.6, 11, 3.4), { kind: "watch", at: [11, 3.4], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [6, 10] });
  /* the market day (chapter 4 before the crowd): sellers and buyers */
  crowd(Q, "mb_woman", -17.2, 6.0, face(-17.2, 6.0, -18.2, 3.2), { kind: "work", clips: ["Idle", "PickUp", "Idle"], work: [5, 9], face: [-18.2, 3.2], when: [40, 45] });
  crowd(Q, "mb_woman2", -6, 6, 0, { kind: "wander", area: [-9, 4.6, 4, 9], pause: [3, 7], when: [40, 45] });
  crowd(Q, "mb_townman", 2, 2, 0, { kind: "wander", pts: [[2, 2], [-4, 6], [8, 4.2], [14, 1]], pause: [2, 5], when: [40, 45] });
  crowd(Q, "mb_oldman", -8.8, -1.4, face(-8.8, -1.4, -5.6, -1.6), { kind: "watch", at: [-5.6, -1.6], idles: ["OldIdle"], react: ["HeadTurn"], every: [5, 9], when: [40, 45] });
  crowd(Q, "mb_man", 4, 9.2, 0, { kind: "work", between: [[4, 9.2], [12, 9.6]], walk: "Walk", idle: "IdleM", when: [40, 45] });
  /* the crowd of the eleventh (held at the east end until the camera scene brings them) */
  const KINDS = ["mb_man", "mb_woman", "mb_oldman", "mb_man2", "mb_woman2", "mb_townman"];
  for (let i = 0; i < 20; i++) crowd(Q, KINDS[((i % 4) + 2 * Math.floor(i / 4)) % 6], 15.5 + Math.floor(i / 4) * 1.5, 6.4 + (i % 4) * 1.3, -Math.PI / 2, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [46, 48], riot: i + 1, ...(i === 3 ? { held: "torch" } : {}) });   /* riot: his number from 1 (the film moves each by it); i 3 carries the torch to the school-house; they stay on the Parade at step 48 */
  /* the volunteers on the court-house steps */
  for (let i = 0; i < 4; i++) crowd(Q, i % 2 === 0 ? "mb_vestryman" : "mb_townman", -3 + i * 2.2, -5.6, 0, { kind: "watch", at: [0, 4], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [42, 47], vol: true, uniform: "volunteers", ...(i ? { held: "musket" } : {}) });
  /* chapter 6: soldiers at the temporary court-house, prisoners on its benches */
  crowd(Q, "mb_soldier", 6.2, 6.2, face(6.2, 6.2, 11, 3), { kind: "watch", at: [11, 3], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_soldier", 16.2, 6.4, face(16.2, 6.4, 11, 3), { kind: "watch", at: [11, 3], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_soldier", 13.6, 0.0, Math.PI, { kind: "watch", at: [13, 8], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_vestryman", 11, 0.4, 0, { kind: "watch", at: [11, 6], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_woman", 13.6, 9.2, face(13.6, 9.2, 11, 3), { kind: "watch", at: [11, 3], idles: ["Sad1", "Idle"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_woman2", 14.9, 9.8, face(14.9, 9.8, 11, 3), { kind: "watch", at: [11, 3], idles: ["Sad2", "Idle"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  crowd(Q, "mb_man", -1, 9.0, face(-1, 9, 11, 3), { kind: "watch", at: [11, 3], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 67], uniform: "soldiers" });
  /* the courts film (chapter 6): "Prisoners wait on the benches" and "Behind the shed, a man is tied to a post" (review, 13 December 2026: the benches
     were empty and there was no post). Three prisoners sit on the back bench of the shed facing the officers' table; behind the east end a man stands
     tied to a post, his back to us and his shirt on, a soldier by him. Only the tying is shown: the camera cuts to Mama before the whip (the Mature line). */
  const BENCH = { top: 0.48, z: 3.4 + 1.8 };
  [["mb_man2", 9.4], ["mb_oldman", 10.4], ["mb_man", 12.4]].forEach(([look, x]) => crowd(Q, look, x, BENCH.z, Math.PI, { kind: "sit", seat: { top: BENCH.top, x, z: BENCH.z, ry: Math.PI }, clips: ["SitScared", "SitIdle"], when: [61, 61] }));
  const POST = [18.8, 1.2], flogPost = grp();
  cyl(0.09, 0.11, 2.4, W.WM.woodDark, 0, 1.2, 0, flogPost, 8);
  for (const y of [1.32, 1.4]) mesh(new THREE.TorusGeometry(0.115, 0.012, 5, 14), W.WM.wood, 0, y, 0, flogPost).rotation.x = Math.PI / 2;   /* the rope round the post */
  const band = mesh(new THREE.TorusGeometry(1, 0.05, 5, 20), W.WM.wood, 0, 1.04, 0.18, flogPost);   /* a rope round the post and his waist */
  band.rotation.x = Math.PI / 2;
  band.scale.set(0.22, 0.31, 0.24);
  band.userData.noAudit = true;   /* it goes round him by design */
  add(Q, dyn(flogPost), POST[0], POST[1]);
  solid1(Q, flogPost, POST[0], POST[1], 0.16, 0.16);
  flogPost.visible = false;
  crowd(Q, "mb_man2", POST[0], POST[1] + 0.34, Math.PI, { kind: "watch", at: [POST[0], POST[1] - 4], idles: ["Sad1"], react: [], every: [9, 12], when: [61, 61] });   /* facing the post */
  crowd(Q, "mb_soldier", POST[0] - 1.3, POST[1] + 1.2, face(POST[0] - 1.3, POST[1] + 1.2, POST[0], POST[1] + 0.4), { kind: "watch", at: [POST[0], POST[1] + 0.4], idles: ["IdleM"], react: [], every: [8, 12], when: [61, 61], uniform: "soldiers" });
  Q.films.courts = (t) => { flogPost.visible = t >= 0; };
  Q.keepOff = [{ at: [-11.6, 6.0], r: 1.1 }, { at: [16.6, 0.4], r: 1 }, { at: [19, 4.6], r: 1.2 }, { pts: [[-15.2, 9.2], [-11.6, 6.4]], w: 1.2 }];
  S.tufts(Q.group, null, [-90, -70, 90, 12], { seed: 7, h: 0.55 });   /* the grass round the town, once it is built */
  return Q;
}

/* The square is laid out after Long (1774) and the plate in his history: King's House fills the west side, the public building with the
   Assembly chamber and, upstairs, the court house and jury room fills the east side facing it, the railed green stands between them, the old
   court-house with a tavern, a lodging-house and a barber's shop make the north side, and the chapel and the guard-house are on the south side
   near King's House. It is built below in its own frame, with the court building along the top of the picture, and then turned a quarter so
   that the court stands on the east (north is -z in this game): TURN() moves every spot, wall and walk into the place's frame. */
const TURN = (x, z) => [-z, x];
function turnPlace(Q) {
  const P = (a) => (Array.isArray(a) && a.length === 2 && typeof a[0] === "number" ? TURN(a[0], a[1]) : a),
    R = (ry) => (ry || 0) - Math.PI / 2,
    keys = ["at", "face", "work"];
  const life = (o) => {
    if (!o) return o;
    for (const k of keys) if (Array.isArray(o[k]) && typeof o[k][0] === "number" && o[k].length === 2 && k !== "work") o[k] = P(o[k]);
    if (o.area) {
      const [x0, z0, x1, z1] = o.area,
        a0 = TURN(x0, z0),
        a1 = TURN(x1, z1);
      o.area = [Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.max(a0[0], a1[0]), Math.max(a0[1], a1[1])];
    }
    for (const k of ["pts", "between"]) if (o[k]) o[k] = o[k].map(P);
    return o;
  };
  Q.walls = Q.walls.map(([x0, z0, x1, z1]) => [-z1, x0, -z0, x1]);
  for (const sp of Q.specs) {
    [sp.x, sp.z] = TURN(sp.x, sp.z);
    sp.ry = R(sp.ry);
    life(sp.life);
  }
  for (const am of Q.ambient) {
    [am.x, am.z] = TURN(am.x, am.z);
    am.ry = R(am.ry);
    life(am.behaviour);
    life(am);
  }
  for (const pt of Object.values(Q.points)) [pt.x, pt.z] = TURN(pt.x, pt.z);
  Q.keepOff = Q.keepOff.map((k) => (k.at ? { ...k, at: P(k.at) } : { ...k, pts: k.pts.map(P) }));
  const b = Q.bounds;
  Q.bounds = { x0: -b.z1, z0: b.x0, x1: -b.z0, z1: b.x1 };
  [Q.start.x, Q.start.z] = TURN(Q.start.x, Q.start.z);
  Q.start.yaw = R(Q.start.yaw);
  for (const v of [Q.view.pos, Q.view.look]) [v[0], v[2]] = TURN(v[0], v[2]);
}
function town() {
  const Q = base("town", [-20, -7.6, 20, 26.2], [12, 21, 0.9]);
  Q.ridges = "town";
  const outer = Q.group;
  Q.group = grp();
  Q.group.rotation.y = -Math.PI / 2;
  outer.add(Q.group);
  Q.floor = "stone";
  Q.beds = { crowd: 0.08, wind: 0.02, bird: 0.06 };
  Q.light = { top: 0x7fb0c8, hor: 0xeadbb4, fog: [0xdcd6bd, 90, 480], sun: [0xfff0c8, 2.3, 30, 50, 30], hemi: [0xfff4dc, 0x9a8e6a, 2.5] };
  Q.view = { pos: [15, 2.6, 21], look: [-3, 3.4, -5] };
  ground(Q, std(T.dirt([40, 40], [188, 172, 140])), 500);
  Q.ridges = "town";   /* the hills of St Catherine to the north, from the engine (main.js) */
  /* the public building on the east side (the top of this frame), facing King's House across the square */
  const PB = S.publicBuilding(42);
  add(Q, PB, 0, -5.4);
  wall(Q, 0, -12.6, 42.4, 9.2);
  for (let i = 0; i <= 9; i++) wall(Q, -21 + (i * 42) / 9, -5.4, 0.95, 0.95);
  wall(Q, -22.6, -6.6, 3, 4);
  wall(Q, 22.6, -6.6, 3, 4);
  strip(Q, 46, 2.4, std(T.stone([170, 164, 150], [14, 1]), 1), 0, -3.7, 0.014);
  /* the railed green in the middle of the square: on Long's plate one long straight rail on square white piers between the two buildings, so
     a rectangle (it was drawn as an octagon until 22 November 2026, which no source supports). It sits inside the octagon's old outline, so
     no walk or spot moved. The square itself has no trees */
  add(Q, S.railedGreen(9.2, 13.6), 0, 9.6);
  Q.walls.push([-4.8, 9.6 - 7, 4.8, 9.6 + 7]);
  /* King's House fills the west side (the bottom of this frame): a long brick front, its portico of twelve columns facing the court */
  add(Q, S.kingsHouse(54), 0, 33, 0, Math.PI);
  wall(Q, 0, 38, 54.6, 10.6);
  wall(Q, 0, 30, 12, 6.2);
  /* the north side (the left of this frame): Long's "small building, called the old court-house", then the range with the tavern (an old
     Spanish building), the lodging-house and the barber's shop. The south side (the right): a town house, the street out of the square, the
     guard-house and the chapel near King's House. Behind them, more town. */
  const N = Math.PI / 2,
    So = -Math.PI / 2;
  add(Q, rodneyMemorial(), -27, 10, 0, N);   /* the Rodney Memorial (1783 to 1789) on the north side, where in 1773 the old court-house and the tavern stood */
  add(Q, S.townHouse(11, { rgb: [196, 176, 140], seed: 5 }), 27, -4, 0, So);
  add(Q, S.lowHouse(6, { h: 3.8, d: 6.4, rgb: [160, 98, 76], brickWall: true, door: 1, seed: 6 }), 27, 16.6, 0, So);
  add(Q, S.chapel(12.6), 27, 26.2, 0, So);
  for (const [x, z, w, o, ry] of [
    [-44, 4, 12, { rgb: [200, 184, 150], seed: 6 }, N],
    [-42, 22, 10, { rgb: [190, 172, 140], seed: 10 }, N],
    [46, 30, 12, { rgb: [200, 184, 150], seed: 7 }, So],
    [44, -6, 10, { rgb: [206, 190, 158], seed: 11 }, So],
    [-38, -22, 14, { rgb: [190, 170, 136], seed: 8 }, 0],
    [38, -24, 14, { rgb: [204, 190, 160], seed: 9 }, 0],
  ])
    add(Q, S.townHouse(w, o), x, z, 0, ry);
  wall(Q, -27.5, 12, 3, 46);
  wall(Q, 27.5, -4, 3, 13);
  wall(Q, 27.5, 23.1, 3, 19.4);
  for (const [x, z, h, s] of [[-36, 16, 9, 45], [-34, -10, 8, 46], [37, -3, 9, 47], [40, -14, 8, 48], [-20, 44, 9, 49], [24, 46, 8, 50]]) add(Q, tree(h, s, 1), x, z);
  /* the life of the square: benches, a water cart, market women's goods on the ground */
  for (const [x, z, ry] of [[-11.2, 1.6, 0.3], [11.4, 0.6, -0.3], [-12.4, 16.6, 1.2]]) solid1(Q, W.bench(2), x, z, 2.1, 0.5, ry);
  const wc = cart(2.6, 1.4);
  for (const [x, z] of [[-0.5, 0], [0.4, 0.1]]) {
    const b = barrel();
    b.scale.setScalar(0.8);
    b.position.set(x, 0.76, z);
    wc.add(b);
  }
  solid1(Q, wc, -16, 9.6, 3.0, 1.9, 0.4);
  solid1(Q, mule(0x5a4a3c), -16.9, 12.6, 2.0, 0.9, 0.4);   /* the mule faces +x: its footprint is long in x */
  solid1(Q, barrel(), 16.6, 7.4, 0.7, 0.7);
  solid1(Q, barrel(), 16.9, 8.3, 0.7, 0.7);
  solid1(Q, S.groundStall(1), 14.8, 15.4, 1.9, 1.3, -0.4);
  solid1(Q, S.groundStall(2), 6.6, 20.4, 1.9, 1.3, -0.1);
  solid1(Q, crate(0.6), 17.4, 6.2, 0.7, 0.7);
  /* the great door of King's House: a six-panelled double door like the house's own, standing open into a dark hall, and shutting on the
     people from St Thomas (chapter 2). It sits just in front of the model's own door, with the dark of the open doorway behind it. */
  const door = grp();
  const dleaves = makeDoor({ w: 1.8, h: 3.0, kind: "six", leaves: 2, color: 0x2c3a30, frame: 0xe2d9c2, handle: "knob" });
  dleaves.position.set(0, 0.8, 0.16);
  door.add(dleaves);
  const leaves = dleaves.children.filter((c) => c.isGroup);
  door.traverse((o) => {
    o.userData.noBatch = true;
    o.userData.fixed = true;   /* hung in the doorway */
  });
  add(Q, door, 0, 32.9, 0, Math.PI);   /* the house faces the square (toward -z here) */
  const setDoor = (k) => leaves.forEach((L, i) => (L.rotation.y = (i === 0 ? 1 : -1) * 1.45 * (1 - k)));   /* open (k 0) the leaves stand swung back into the hall; shut (k 1) */
  setDoor(0);
  /* Papa's spot by the door (world coordinates: he is turned with the place). He follows you about the square, so the door look and the home film
     stand him here first: their shots are framed on this spot (review, 13 December 2026: in play he stood wherever he had followed you, out of shot). */
  const PAPA_DOOR = [-21.4, 3.2, Math.atan2(-24.4 + 21.4, 1.2 - 3.2)];
  Q.reveal.door = (seen) => {
    setDoor(span(K(seen), 0.15, 0.75));
    const papa = Q.people?.find((p) => p.id === "father");
    if (papa) { papa.pinned = true; walkTo(papa, PAPA_DOOR[0], PAPA_DOOR[1], PAPA_DOOR[2], false); }   /* he waits by the door after it too, for the talk and the road home */
  };
  Q.enter = () => setDoor(0);
  /* people */
  person(Q, "father", "father", 3.2, 21.4, face(3.2, 21.4, 0, 27), { kind: "watch", at: [0, 27], idles: ["IdleM"], react: ["HeadTurn", "WipeSweat"], every: [5, 9] });
  person(Q, "secretary", "secretary", -2.4, 25.6, face(-2.4, 25.6, 3, 21), { kind: "watch", at: [3, 21], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  for (const [i, [x, z, look]] of [[6.8, 18.6, "mb_man"], [5.0, 17.6, "mb_oldman"], [8.4, 17.4, "mb_man2"], [3.4, 17.2, "mb_townman"]].entries()) crowd(Q, look, x, z, face(x, z, 0, 27), { kind: "watch", at: [0, 27], idles: ["IdleM"], react: ["HeadTurn", "WipeSweat"], every: [5, 9], deput: i });
  crowd(Q, "mb_townman", -9.5, 4.6, 0, { kind: "chat", group: "a", at: [-9.3, 5.3] });
  crowd(Q, "mb_woman", -8.6, 5.5, 0, { kind: "chat", group: "a" });
  crowd(Q, "mb_townman", 15, -1, 0, { kind: "wander", pts: [[15, -1], [8, -1.6], [-9, -1.2], [-15, 0.4]], pause: [2, 5] });
  crowd(Q, "mb_woman", -14.4, 7.6, face(-14.4, 7.6, -16, 9.6), { kind: "work", clips: ["Idle", "PickUp", "WipeSweat"], work: [5, 9], face: [-16, 9.6] });
  crowd(Q, "mb_soldier", 7.6, 25.4, face(7.6, 25.4, 0, 18), { kind: "watch", at: [0, 18], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  point(Q, "gate", 1.2, 24.4, "the door of King's House");
  /* camera scene "home": the card says "The long road home, in the dark", so Papa and the four men turn from the shut door and walk out of the
     square, east along its north side, while the light goes down toward dusk (review, 13 December 2026: the film was eleven seconds of the bright
     square and opened inside Papa's hat). World coordinates: turnPlace has already turned the people when this runs. */
  Q.films.home = (t) => {
    const men = [Q.people?.find((p) => p.id === "father"), ...(Q.extras || []).filter((n) => n.deput !== undefined).sort((a, b) => a.deput - b.deput)].filter(Boolean);
    if (t < 0) { if (Q.homeDim) lightBeat(null); Q.homeDim = false; for (const n of men) { if (n.home0) walkTo(n, n.home0[0], n.home0[1], n.home0[2], false); n.amb.held = false; n.pinned = false; } return; }
    if (!Q.homeDim) { lightBeat("dim", 8); Q.homeDim = true; }
    men.forEach((n, i) => {
      if (!n.home0) n.home0 = n.id === "father" ? PAPA_DOOR : [n.x, n.z, n.m.rotation.y];
      const [x0, z0, ry0] = n.home0, lane = 6.0 + i * 0.85, k = Math.max(0, Math.min(1, (t - 2.2 - i * 0.35) / 8.5)), x1 = -5.5 - i * 1.1;
      const a = [x0 + 1.2, lane], first = k < 0.15, f = first ? k / 0.15 : (k - 0.15) / 0.85;   /* a step off the door and into his lane, then east along it */
      const x = first ? x0 + (a[0] - x0) * f : a[0] + (x1 - a[0]) * f, z = first ? z0 + (a[1] - z0) * f : lane;
      walkTo(n, x, z, k <= 0 ? ry0 : first ? Math.atan2(a[0] - x0, a[1] - z0) : Math.PI / 2, k > 0 && k < 1, 1.6);
    });
  };

    Q.keepOff = [{ at: [1.2, 24.4], r: 1.1 }, { pts: [[12, 21], [1.2, 24.4]], w: 1.2 }];
  Q.group = outer;
  turnPlace(Q);
  S.tufts(Q.group, null, null, { seed: 9, h: 0.28, tint: [0.9, 1.38, 0.82] });   /* the railed green: kept grass, short (engine/grass.js) */
  return Q;
}

const builders = { gut, bay, town };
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
