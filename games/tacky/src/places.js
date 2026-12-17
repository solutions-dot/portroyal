/* The places of the story: Frontier estate (St Mary), the hills above Down's Cove, Port Maria (1760 and 2026) and Kingston (films only).
   What is modelled on a source and what is a general picture is in docs/games/tacky/looks.md (every general picture is marked there).
   Every place lists its people with something to do (engine/ambient.js behaviours), its walking walls, what the story changes in it
   (Q.reveal, Q.enter), its part in a camera scene (Q.films) and, in chapters 3 and 5, where you can be seen and where you are in cover (Q.danger).
   Story people: person(). Background people: crowd(). North is -z. */
import * as THREE from "three";
import { windHang } from "../../../engine/rope-wind.js";
import { flutter } from "../../../engine/cloth-wind.js";
import { hillRange } from "../../../engine/hills.js";
import { makeDoor } from "../../../engine/door.js";
import { T, std, solid, flat, mesh, box, cyl, plane, grp, rng, batchStatic, cv } from "./gfx.js";
import { tree, palm, bush, mule, cart, barrel, scatter, surveyPole, sack, crate, marketBasket, banana, bench, hamper, bucket, yamBasket, bananaBunch } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import * as S from "./scenery.js";
import { TASKS } from "./steps.js";
import { flock as roostFlock, fireflies } from "../../../engine/life.js";   /* birds going to roost, fireflies over the grass at dusk */
import { blaze } from "../../../engine/blaze.js";
import { hen } from "../../../engine/animals.js";
import { schooner, dugOut } from "../../../engine/boats.js";
import { horse, cow, COATS } from "../../../engine/beasts.js";
import { hearthFire, firePool } from "../../../engine/flame.js";
import { createSea, createStream } from "../../../engine/sea.js";
import { createWading } from "../../../engine/wade.js";
import { wattleHouse, bushChapel, caneField, yamHills, plantain, guinep, courthouse, schoolhouse, marketShed, louvreHouse, courtShed, boardwalk, flagpole, sandTex } from "./mbscenery.js";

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
/* one way every film moves a person (frontier and hills): set where they stand, play the clip, and pace a Walk or Run to the ground speed they really move at, so the feet do not slide */
function stepPlace(n, x, z, ry, clip, speed) {
  n.x = x;
  n.z = z;
  n.m.position.set(x, 0, z);
  n.m.rotation.y = ry;
  /* ask the body what it is really playing, not what we last asked for: the ambient life may have put it back to an idle since (owner, 4 December 2026: the title walkers had "no walk animation") */
  if (n.clipNow !== clip || n.ctl.cur?.getClip?.().name !== clip) {
    n.clipNow = clip;
    n.ctl.play(clip);
  }
  /* a walker's feet must not slide (owner, 4 December 2026: "the people are just sliding along"): the clip is paced to the ground speed the film really moves them at (engine/anim.js ctl.pace) */
  const now = performance.now();
  if (n.pT !== undefined) {
    const dt = (now - n.pT) / 1000;
    if (dt > 0.001 && dt < 0.5) {
      const v = Math.hypot(x - n.px, z - n.pz) / dt;
      n.vS = n.vS ? n.vS * 0.85 + v * 0.15 : v;
    }
  }
  n.pT = now;
  n.px = x;
  n.pz = z;
  const vv = speed ?? n.vS;
  if (n.ctl.pace && vv > 0.15 && /Walk|Run/.test(clip)) n.ctl.pace(vv);
}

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
  for (const k of ["when", "watcher", "riot", "vol", "held", "uniform", "march", "lead", "police", "rise", "film", "fi"]) if (life && k in life) {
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
function hills(Q, seed = 3, near = true, gaps = [0, Math.PI]) {
  /* the far hills are the engine's ridges (engine/ridges.js, made in main.js), going blue into the haze */
  if (!near) return;
  /* three connected wooded ranges, each higher and farther than the one before (engine/hills.js). They were three rings of separate round hills, which
     read as piles set down on the plain (owner, 28 November 2026). */
  for (const [R, depth, height, k] of [[70, 40, 15, 0], [104, 52, 23, 1], [150, 70, 31, 2]])
    add(Q, hillRange({ radius: R, depth, height, seed: seed * 50 + k * 17 + 3, tone: [0.22, 0.38, 0.18], gaps, gapWidth: 0.26, tile: 30 }), 0, 0, -0.6);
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

/* a table or stand at a given height: a thing to set a carried object on */
function stand(w = 0.9, d = 0.5, h = 0.5) {
  const g = grp();
  box(w, 0.06, d, W.WM.wood, 0, h - 0.03, 0, g);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, h - 0.05, 0.06, W.WM.woodDark, (x * (w - 0.1)) / 2, (h - 0.05) / 2, (z * (d - 0.1)) / 2, g);
  return g;
}
/* a rider on a horse: a dark figure in the saddle (a plain stand-in: no picture of a St Mary militia rider of 1760 is known) */
function rider(coat = 0x4a3426, scale = 1) {
  const g = grp(),
    h = horse(coat, { saddle: true, bridle: true }),
    cl = solid(0x26231f, 1),
    sk = solid(0x7a5a44, 1);
  g.add(h);
  cyl(0.2, 0.17, 0.62, cl, 0.08, 1.98, 0, g, 8).rotation.z = -0.1;
  mesh(new THREE.SphereGeometry(0.13, 10, 8), sk, 0.14, 2.42, 0, g);
  cyl(0.2, 0.12, 0.09, cl, 0.14, 2.5, 0, g, 10);
  for (const s of [-1, 1]) cyl(0.07, 0.06, 0.6, cl, 0.18, 1.6, s * 0.3, g, 6).rotation.z = 0.5;
  g.scale.setScalar(scale);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
/* a boiling house: the long open shed where cane juice was boiled in a row of copper pans over a brick furnace. A general picture
   (docs/games/tacky/looks.md): no plan of the works at Frontier is known. Open to the south (+z); the chimney at the back right. */
function boilingHouse(lit = true) {
  const g = grp(),
    Wd = 9,
    Dp = 5,
    Hh = 3.4,
    brick = std(S.brickTex([150, 92, 70], [6, 2]), 1),
    cu = solid(0xc8824a, 0.5, 0.12);
  box(Wd, Hh, 0.4, brick, 0, Hh / 2, -Dp / 2, g);
  box(0.4, Hh, Dp, brick, -Wd / 2, Hh / 2, 0, g);
  box(0.4, Hh, Dp, brick, Wd / 2, Hh / 2, 0, g);
  box(Wd - 0.8, 0.8, 1.5, brick, 0, 0.4, -Dp / 2 + 1.2, g);   /* the furnace bed along the back */
  const pans = [], bubbles = [];
  [0.95, 0.82, 0.72, 0.62].forEach((r, i) => {
    const x = -3.1 + i * 2.1;
    cyl(r, r * 0.82, 0.4, cu, x, 1.0, -Dp / 2 + 1.2, g, 18);
    const liq = mesh(new THREE.CircleGeometry(r * 0.94, 18), new THREE.MeshStandardMaterial({ color: 0x8a5420, emissive: 0x4a2306, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.15 }), x, 1.205, -Dp / 2 + 1.2, g);
    liq.rotation.x = -Math.PI / 2;
    pans.push(liq);
    /* the boil (owner, 4 December 2026: the words say the pans bubble and nothing did): bubbles swell and pop on the syrup */
    for (let b = 0; b < 9; b++) {
      const a = b * 2.4 + i, rr = r * 0.8 * Math.sqrt(((b * 0.618 + i * 0.31) % 1)),
        bub = mesh(new THREE.CircleGeometry(0.11 + (b % 3) * 0.04, 10), new THREE.MeshBasicMaterial({ color: 0xf0d090, transparent: true, opacity: 0.85 }), x + Math.cos(a) * rr, 1.215, -Dp / 2 + 1.2 + Math.sin(a) * rr, g);
      bub.rotation.x = -Math.PI / 2;
      bub.userData.noAudit = true;
      bub.userData.boil = { s: 0.7 + (b % 4) * 0.22, p: (b * 0.37 + i * 0.19) % 1 };
      bubbles.push(bub);
    }
    box(0.5, 0.4, 0.12, W.WM.dark, x, 0.35, -Dp / 2 + 0.48, g);   /* the furnace mouth */
    if (lit) {
      const e = mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ color: 0xff7a2a }), x, 0.3, -Dp / 2 + 0.55, g);
      e.userData.noAudit = true;
    }
  });
  const ch = cyl(0.7, 0.5, 7.4, brick, 3.6, 3.7, -Dp / 2 - 0.2, g, 8);
  ch.userData.noAudit = true;
  for (const [x, z] of [[-Wd / 2 + 0.1, Dp / 2 - 0.1], [Wd / 2 - 0.1, Dp / 2 - 0.1]]) cyl(0.12, 0.12, Hh, W.WM.woodDark, x, Hh / 2, z, g, 6);
  const rf = S.roof(Wd - 0.4, Dp - 0.2, 1.5, 0.6);
  rf.position.y = Hh;
  g.add(rf);
  g.userData.pans = pans;
  g.userData.bubbles = bubbles;
  return g;
}
/* a far tree with a still shape hanging from a limb: one silhouette, no face, no close look (the old man of chapter 4: Long's account) */
function farHanged() {
  /* a tall tree with one long bare bough, a rope and a still dark shape on it, seen only from far across the pasture (Long's account, written about ten
     years later; the man is not named). A shape against the sky, no face, nothing close. */
  const g = grp();
  g.add(tree(9, 4, 1));
  const bough = cyl(0.12, 0.08, 3.4, W.WM.woodDark, 1.5, 4.7, 0, g, 6);
  bough.rotation.z = Math.PI / 2;
  /* the rope and the shape hang from the bough and sway gently in the wind (engine/rope-wind.js, owner, 7 December 2026): built in a group whose origin is the hang point */
  const hang = grp(g, 2.8, 4.65, 0), dark2 = windHang(solid(0x1c1a18, 1)), rope2 = windHang(solid(0x6a5a44, 1)), fea = windHang(solid(0x8a6a44, 1));
  cyl(0.012, 0.012, 0.7, rope2, 0, -0.35, 0, hang, 4);
  cyl(0.18, 0.14, 1.0, dark2, 0, -1.2, 0, hang, 6);
  mesh(new THREE.SphereGeometry(0.13, 8, 6), dark2, 0, -0.57, 0, hang);
  for (const s of [-1, 0, 1]) cyl(0.012, 0.004, 0.3, fea, s * 0.12, -0.37, 0, hang, 3).rotation.z = s * 0.5;   /* feathers on the head: Long's word */
  cyl(0.06, 0.05, 0.7, dark2, 0, -2.0, 0, hang, 5);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* ---------- 1. Frontier estate, St Mary, April 1760 ----------
   A sugar estate of Ballard Beckford's (the 14 April letter). No plan or picture of it is known: the quarters, the works, the yard and the cane
   are a general picture of a St Mary estate of the time (docs/games/tacky/looks.md). North is -z. The quarters stand on the west side with
   their provision grounds; the boiling house is north-east; the cane lies across the whole north, with a cart track running through it. */
const MAMA = { x: -14, z: 3 },
  WORKS = { x: 12, z: -8 },
  GATE = { x: 4, z: 13 },
  CANE = [-26, -32, 26, -12.6],
  HOLLOW = { x: -8, z: -18.4 };
function frontier() {
  const Q = base("frontier", [-25, -21, 25, 17], [GATE.x, 15, Math.PI]);
  Q.floor = "sand";
  Q.beds = { wind: 0.05, bird: 0.12 };
  Q.ridges = "frontier";
  const DAY = { top: 0x86b4cc, hor: 0xeadcb8, fog: [0xdcd8c0, 80, 460], sun: [0xfff0c8, 2.5, -30, 60, 24], hemi: [0xfff4dc, 0x8a8a62, 2.5], ridge: 0x3a6a34 },
    DUSK = { top: 0x5a6a98, hor: 0xf0b078, stars: 0.2, fog: [0xd0b49a, 60, 380], sun: [0xffb070, 1.6, -50, 14, 20], hemi: [0xf0d4c0, 0x6a5a4c, 1.7], fill: 0.8, ridge: 0x2a4630, haze: 0xb08a78, glow: 0.7 },
    NIGHT = { top: 0x0c1220, hor: 0x2a3040, stars: 1, fog: [0x141a24, 30, 220], sun: [0xa8c0ee, 1.5, -20, 60, 30], hemi: [0x7488b8, 0x2a2a30, 1.9], fill: 2.6, ridge: 0x10161c, haze: 0x1a2030, glow: 0.4 },
    DAWN = { top: 0x39486a, hor: 0xe7a36a, stars: 0.12, fog: [0xb89a86, 50, 420], sun: [0xffb070, 1.3, 60, 12, 40], hemi: [0xd9c4c8, 0x6a5a4c, 1.9], fill: 1.6, ridge: 0x2a3a30, haze: 0xa89090, glow: 0.55 },
    MORN = { top: 0x7aa8c8, hor: 0xf0dcb0, fog: [0xe2dac0, 70, 420], sun: [0xffe6b0, 2.2, 40, 30, -20], hemi: [0xfff0d8, 0x7a8462, 2.3], ridge: 0x3a6434 };
  Q.light = DAY;
  Q.view = { pos: [8, 3.0, 16], look: [2, 1.8, -6] };
  ground(Q, std(T.grass([60, 60], [128, 140, 84])), 700);
  strip(Q, 34, 26, std(T.dirt([6, 5], [176, 158, 122])), 0, 0, 0.008);   /* the swept yard of the works */
  strip(Q, 3, 34, std(T.dirt([1, 10], DUST)), GATE.x, -2, 0.012);   /* the track from the gate */
  strip(Q, 56, 3.4, std(T.dirt([14, 1], [150, 132, 100])), 0, -18, 0.012);   /* the cart track through the cane */
  hills(Q, 7, true, [Math.atan2(40, 0)]);
  /* the quarters: wattle and daub, thatch; Mama's has its door to the yard */
  const home = solid1(Q, wattleHouse(4.8, 3.6, { seed: 2 }), MAMA.x, MAMA.z, 4.8, 3.6, Math.PI / 2);
  for (const [x, z, sd, ry] of [[-21, -3.4, 4, 0.2], [-9.6, -4.6, 5, -0.15], [-22, 7.4, 6, 1.4], [-6, 15, 7, 3.1]]) solid1(Q, wattleHouse(4.4, 3.4, { seed: sd }), x, z, 4.4, 3.4, ry);
  /* Yaa's fire and the bench where the bread lies */
  solid1(Q, S.cookFire(true), -8, 9, 0.8, 0.8);
  const smk = add(Q, dyn(S.smoke(4, { rise: 2.2, spread: 0.4, size: 0.7 })), -8, 9, 0.5);
  Q.tickers.push((t) => smk.userData.tick(t));
  solid1(Q, stand(1.4, 0.5, 0.5), -7.4, 10.2, 1.5, 0.6);   /* the bread is set on it: y 0.5 */
  for (const [x, z] of [[-10.6, 9.4], [-7.2, 10.6]]) add(Q, sack(0xa8946a), x, z);
  /* the stool by Mama's door, where the basket stands */
  solid1(Q, stand(0.6, 0.6, 0.7), -11.6, 5.6, 0.7, 0.7);
  /* the water stand at the yard's edge, where the gourd lies */
  solid1(Q, stand(1.0, 0.6, 0.5), 4.4, 1.0, 1.1, 0.7);
  solid1(Q, barrel(), 2.8, 0.6, 0.7, 0.7);
  /* the spring and the rocks below the quarters, where the water is fetched */
  { const pool = S.patch(2.4, 1.6, solid(0x55606a, 0.3), 4, 0.015); pool.userData.water = true; add(Q, pool, -19, 12.6); }   /* the spring's pool: water, which the plain-surface check leaves to the water's own look */
  for (const [x, z, s] of [[-21.4, 12, 0.6], [-17.6, 14.2, 0.5], [-20, 14.8, 0.7]]) solid1(Q, W.rocks(s, x * 3, 2), x, z, s * 1.2, s * 1.2);
  /* the boiling house, its barrel, and the heap of dry cane trash beside it */
  const works = solid1(Q, boilingHouse(true), WORKS.x, WORKS.z, 9.4, 5.4);
  const steam = add(Q, dyn(S.smoke(5, { rise: 3.2, spread: 0.8, size: 1.2, tint: 0xd8d4cc, opacity: 0.3 })), WORKS.x - 1, WORKS.z - 1.2, 1.8);
  Q.tickers.push((t) => steam.userData.tick(t));
  /* steam rises from every pan, thick enough to read from the look's camera, and the bubbles swell and pop */
  const panSteam = [0, 1, 2, 3].map((i) => add(Q, dyn(S.smoke(3, { rise: 1.9, spread: 0.5, size: 0.9, tint: 0xf2f0ea, opacity: 0.8 })), WORKS.x - 3.1 + i * 2.1, WORKS.z - 1.3, 1.3));
  for (const ps of panSteam) Q.tickers.push((t) => ps.userData.tick(t));
  Q.tickers.push((t) => {
    for (const b of works.userData.bubbles || []) {
      const k = (t * b.userData.boil.s + b.userData.boil.p) % 1;
      b.scale.setScalar(0.25 + k * 1.2);
      b.visible = k < 0.88;
    }
  });
  const chim = add(Q, dyn(S.smoke(5, { rise: 4.2, spread: 0.9, size: 1.4 })), WORKS.x + 3.6, WORKS.z - 2.8, 7.2);
  Q.tickers.push((t) => chim.userData.tick(t));
  solid1(Q, barrel(), 9.2, -3.2, 0.7, 0.7);
  solid1(Q, S.woodpile(2.4, 1.0), 18.6, -7, 2.4, 1.0, Math.PI / 2);
  solid1(Q, S.grassStack(1.4), 18.8, -3.6, 1.4, 1.4);
  point(Q, "works", 10.6, -2.4, "the boiling house");
  /* the cane: the whole north, with a track through it (the cover for chapter 3) */
  add(Q, caneField(CANE, { seed: 9, h: 3.2, clear: [[-26, -19.8, 26, -16.2], [-5.6, -13.4, 1.6, -9], [-21.6, -13.4, -14, -8]] }));
  /* the east fence, with a gap where one can look out over the pasture (chapter 4) */
  for (const [z0, z1] of [[-12, 0.8], [3.6, 16]]) {
    const len = z1 - z0;
    add(Q, S.postRail(len, 1.2), 24, (z0 + z1) / 2, 0, Math.PI / 2);
    wall(Q, 24, (z0 + z1) / 2, 0.5, len);
  }
  /* trees: a breadfruit and a cotton tree in the quarters, palms, the far pasture */
  for (const [x, z, h, sd] of [[-17, 9.4, 8, 3], [-3, -2, 7, 5], [20, 10, 9, 8]]) solid1(Q, tree(h, sd, sd % 2), x, z, 0.9, 0.9);
  for (const [x, z, sd] of [[-24, 0, 21], [-23, 12, 22], [22, 14, 23], [-12, 15.5, 24]]) solid1(Q, palm(8 + (sd % 3), sd), x, z, 0.5, 0.5);
  scatter(Q.group, (i) => bush(i + 40, 0.9 + (i % 3) * 0.3), 22, [-27, -12, 27, 18], [[-26, -12, 24, 17]], 33);
  scatter(Q.group, (i) => tree(6 + (i % 3), i + 70, i % 2), 16, [26, -34, 80, 26], [[50, -40, 70, -24], [26, -8, 58, 6], [40, -18, 78, -5]], 41);   /* the pasture stays open along the two looks across it: to the far tree with the still shape (chapter 4 look) and to the glade and the riders' way in (a scattered tree stood in each, and the shape and the riders were never seen) */
  for (const [x, z, sd] of [[-6, 3.6, 1], [-2.4, 6.4, 2], [-12.6, 9.8, 3]]) {
    const h = add(Q, hen(sd), x, z, 0, sd * 1.7);
    Q.tickers.push((t) => h.userData.tick(t));
  }
  /* the gate */
  for (const x of [GATE.x - 2.2, GATE.x + 2.2]) add(Q, solid(0x6a4a2c, 1) && (() => { const p = grp(); cyl(0.09, 0.11, 1.9, W.WM.woodDark, 0, 0.95, 0, p, 6); return p; })(), x, GATE.z);
  /* the far tree with the still shape in it, shown for the look of chapter 4 (a silhouette across the pasture) */
  const hanged = add(Q, farHanged(), 52, -1, 0);
  hanged.visible = false;
  point(Q, "gap", 22.4, 2.2, "the gap in the fence");
  point(Q, "cane", -4, -13.2, "the cane");
  point(Q, "hollow", HOLLOW.x, HOLLOW.z, "the cane track");
  /* the lantern: an overseer at the gate with a lamp, who looks out over the yard (chapter 3, stage 32) */
  /* the lamp hangs from a hook on a post beside him (it floated in the air in front of him before): the post is always there, the lamp is lit for the step */
  const LP = [GATE.x - 1.1, GATE.z + 0.7];
  solid1(Q, cyl(0.07, 0.09, 2.0, solid(0x4a3a2a, 1), 0, 1.0, 0, grp(), 8).parent, LP[0], LP[1], 0.3, 0.3);
  cyl(0.01, 0.01, 0.26, solid(0x2a2a2a, 1), LP[0] + 0.4, 1.78, LP[1], Q.group, 5);   /* the chain */
  const hook = box(0.34, 0.05, 0.05, solid(0x4a3a2a, 1), 0.27, 1.9, 0, grp());
  add(Q, hook.parent, LP[0], LP[1]);
  const lamp = add(Q, dyn(P.lantern ? P.lantern() : grp()), LP[0] + 0.4, LP[1], 1.45);
  const lampLight = new THREE.PointLight(0xffc070, 0, 22, 1.4);
  lampLight.position.set(LP[0] + 0.4, 1.9, LP[1]);
  Q.group.add(lampLight);
  lamp.visible = false;
  const cover = [[-16.4, 0.4, -11.6, 5.6], [-23.2, -5.4, -18.8, -1.4], [-11.8, -6.4, -7.4, -2.8], [-23.6, 5.4, -20.4, 9.6], [-3.9, -3.2, -2.1, -0.8], [CANE[0], CANE[1], CANE[2], CANE[3]], [-9.4, -8.6, -8.6, -7.2]];
  const cycle = (len, still, look) => (t) => {
    const u = t % len;
    return u < still ? 0 : u < still + 0.8 ? (u - still) * 1.2 : u < still + 0.8 + look ? 1 : Math.max(0, 1 - (u - still - 0.8 - look) / 0.8) * 0.99;
  };
  Q.danger.lantern = {
    /* kind to a six-year-old (owner, 17 December 2026: "feels unplayable.. and too hard for little kids"): the lamp stays turned away 6.5 s of
       every 10 and looks for only 2 s, and you have 3.4 s in its light before you are seen (it was 5.2 s away, 2.4 s looking and 2.2 s) */
    start: [-14.0, 3.0, 0], zone: [-26, -12.6, 26, 18], cover, grace: 3.4, look: cycle(10, 6.5, 2.0),
    show: (k) => {
      const w = Q.extras?.find((n) => n.watcher);
      if (w) w.m.rotation.y = mix(Math.PI, -Math.PI / 2 - 0.3, span(k, 0, 1));
      lampLight.intensity = 5 * span(k, 0, 1);
    },
    shout: true,
    line: ["A voice calls out. You drop down and crawl back to cover.", "The lamp swings your way. You freeze, then slip back.", "Too soon! Wait until the lamp turns away.", "Watch the lamp. Move when it is turned away."],
  };
  /* the old man at the edge of the cane (chapter 2): one far shape, in the dusk, who takes the basket. He is the same man as in chapter 4: never close, no words. */
  crowd(Q, "tk_oldman", -20.6, -11.8, face(-20.6, -11.8, -18, -9.6), { kind: "watch", at: [-18, -9.6], idles: ["OldIdle"], react: [], every: [8, 12], when: [22, 24] });
  /* people: the story people are placed by step (Q.enter); background people have their own hours */
  person(Q, "yaa", "yaa", -4.8, 9.6, face(-4.8, 9.6, -8, 9), { kind: "watch", at: [-8, 9], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  person(Q, "kofi", "kofi", 15.4, -4.6, face(15.4, -4.6, 12, -7), { kind: "watch", at: [12, -7], idles: ["IdleM"], react: ["HeadTurn", "WipeSweat"], every: [5, 9] });
  person(Q, "mother", "mother", -11.4, 6.2, face(-11.4, 6.2, -12.4, 4), { kind: "watch", at: [-12.4, 4], idles: ["Idle"], react: ["HeadTurn"], every: [5, 9] });
  person(Q, "kwabena", "kwabena", 2.4, 10.8, face(2.4, 10.8, 0, 8), { kind: "wander", area: [0.4, 8.6, 3.4, 11.6], pause: [2, 5] });
  person(Q, "tacky", "tacky", -0.8, -11.4, face(-0.8, -11.4, -0.8, -8), { kind: "watch", at: [-0.8, -8], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  /* the men by the cane (chapter 1): they lean in when he speaks */
  for (const [x, z, look] of [[-3.4, -11.4, "tk_man"], [1.6, -11.8, "tk_woman2"], [2.8, -10.4, "tk_oldman"]]) crowd(Q, look, x, z, face(x, z, -0.8, -11.4), { kind: "watch", at: [-0.8, -11.4], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [15, 17] });
  /* the works: two at the pans while the work goes on; then, in chapter 4, the people sheltering */
  crowd(Q, "tk_man", 11.2, -4.6, face(11.2, -4.6, 11.2, -8), { kind: "work", clips: ["PickUp", "WipeSweat"], work: [5, 9], face: [11.2, -8], when: [8, 17] });
  crowd(Q, "tk_woman", 8.2, -4.85, face(8.2, -4.85, 9, -8), { kind: "work", clips: ["PickUp", "WipeSweat"], work: [5, 9], face: [9, -8], when: [8, 17] });
  crowd(Q, "tk_woman", -16, 8.8, 0, { kind: "wander", area: [-19, 8, -13, 12], pause: [3, 7], when: [8, 17] });
  crowd(Q, "tk_man2", 8, 4.6, 0, { kind: "work", between: [[8, 4.6], [15, 5.6]], walk: "Walk", idle: "IdleM", when: [8, 17] });
  for (const [x, z, look, idle] of [[17, -0.6, "tk_woman", "Sad1"], [18.2, 1.0, "tk_woman2", "Idle"], [15.6, 2.2, "tk_man", "IdleM"], [19, 3, "tk_oldman", "OldIdle"], [14.4, 1.2, "tk_woman2", "Sad2"], [16.4, 3.6, "tk_man2", "IdleM"]]) crowd(Q, look, x, z, face(x, z, 12, -4), { kind: "watch", at: [12, -4], idles: [idle, "Idle"], react: ["HeadTurn"], every: [6, 10], when: [42, 46] });
  /* the watcher at the gate in chapter 3: the overseer, with the lamp */
  crowd(Q, "tk_overseer", GATE.x - 0.2, GATE.z + 0.9, Math.PI, { kind: "watch", at: [GATE.x, GATE.z + 8], idles: ["IdleM"], react: [], every: [8, 12], when: [32, 32], watcher: true });
  /* the opening film ("week"): "People talk low" shows people talking low, two women before a house and two men at the edge of the cane (it showed an empty yard) */
  for (const [i, look] of [[0, "tk_woman2"], [1, "tk_woman"], [2, "tk_man"], [3, "tk_man3"]]) crowd(Q, look, 40 + i, 30, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [8, 8], film: "week", fi: i });
  /* the line of people on the cane track (chapter 2, film "torches") and out of the yard (chapter 3, film "night"): shapes in the dark, no faces */
  for (let i = 0; i < 14; i++) crowd(Q, ["tk_man", "tk_woman", "tk_man2", "tk_woman2", "tk_man3"][i % 5], 30 + i, -18, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [26, 26], film: "torches", fi: i });
  for (let i = 0; i < 16; i++) crowd(Q, ["tk_man", "tk_man2", "tk_man3", "tk_woman"][i % 4], 14, -14, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [31, 31], film: "night", fi: i });
  /* the glade, far across the pasture (chapter 4): the crowd, then the riders. Seen from the fence at 25 m: small shapes round the fires. */
  for (let i = 0; i < 18; i++) crowd(Q, ["tk_man", "tk_woman", "tk_woman2", "tk_man2", "tk_oldman"][i % 5], 46, -12, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [41, 41], film: "glade", fi: i });
  /* Bayly's stand-in, the rider on the cane track (chapter 3), and the militia of the glade */
  const rid = add(Q, rider(0x3a2a20), 40, 0, -18);
  rid.rotation.y = Math.PI;
  rid.visible = false;
  const militia = [];
  for (let i = 0; i < 6; i++) {
    const m = add(Q, rider([0x4a3426, 0x2a2a2a, 0x6a4a30][i % 3], 0.9), 70, 0, -12);
    m.visible = false;
    militia.push(m);
  }
  const fires = [];
  for (const [dx, dz] of [[-1.6, 0.4], [1.8, -1], [0.2, 2.0]]) {
    const f = hearthFire({ s: 1.2 });
    f.position.set(46 + dx, 0, -12 + dz);
    f.userData.noBatch = true;
    Q.group.add(f);
    f.visible = false;
    fires.push(f);
  }
  /* the glade's own ground, so it reads as a clearing in the trees */
  const gladeMat = strip(Q, 12, 10, std(T.dirt([3, 2], [150, 130, 96])), 46, -12, 0.01);
  const toFilm = (n) => [...(Q.extras || [])].filter((e) => e.film === n).sort((a, b) => a.fi - b.fi);
  const place = stepPlace;
  /* "week": at 13 s two women lean in to talk before the house; at 19 s two men speak low at the edge of the cane */
  const WEEK = [[-8.7, 5.3, -9.6, 5.9, "Talk2"], [-9.6, 5.9, -8.7, 5.3, "Nod"], [2.6, -5.2, 3.5, -5.8, "TalkM1"], [3.5, -5.8, 2.6, -5.2, "Nod"]];
  Q.films.week = (t) => {
    for (const n of toFilm("week")) {
      if (t < 0) { n.amb.held = false; n.m.visible = false; continue; }
      n.amb.held = true;
      const [x, z, fx, fz, clip] = WEEK[n.fi];
      n.m.visible = t >= 12.5;
      place(n, x, z, face(x, z, fx, fz), clip);
    }
  };
  /* "torches": the line passes along the cane track, from east to west, at the hollow's door. Each person is a dark shape. */
  Q.films.torches = (t, _world, playbackRate = 1) => {
    const all = toFilm("torches");
    for (const n of all) {
      /* The film camera is by the track, far from the player used for crowd detail.
         Advance the seven walkers every frame, and stagger their strides on entry. */
      if (t < 0) {
        n.amb.held = false;
        Q.life.pin(n, false);
        n.m.visible = false;
        continue;
      }
      const entering = !n.amb.pin && n.fi < 7;
      if (entering) Q.life.pin(n, true);
      n.amb.held = true;
      /* Keep the pass by the camera at the same time. The director runs faster
         than real time, so scale the leg cadence by its playback rate. */
      const speed = 1.55, s = (t - 0.5 - n.fi * 0.5) * speed;
      n.m.visible = n.fi < 7 && s > 0 && s < 27;
      place(n, 6 - Math.max(0, Math.min(27, s)), -16.8 - (n.fi % 3) * 0.3, -Math.PI / 2, "Walk", speed * playbackRate);
      if (entering && n.ctl.cur) n.ctl.cur.time = ((n.fi * 0.382) % 1) * n.ctl.cur.getClip().duration;
    }
  };
  /* "night": a line leaves the yard by the gate, in the dark, one by one, then out on the road to the south */
  const NIGHT_PATH = [[14, -12], [14, 4], [GATE.x + 0.4, 10], [GATE.x, 16], [GATE.x, 46]],
    NIGHT_LEN = NIGHT_PATH.reduce((L, p, i, a) => (i ? L + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0);
  Q.films.night = (t) => {
    const all = toFilm("night");
    for (const n of all) {
      if (t < 0) { n.amb.held = false; continue; }
      n.amb.held = true;
      const k = ((t - 1 - n.fi * 0.9) * 1.7) / NIGHT_LEN,   /* a walking pace, 1.7 m/s, so the feet do not slide; from 1 s, so the line is on the track when its caption comes (from 5 s the camera had looked ahead of it, and nobody was seen) */
        [x, z, ry] = along(NIGHT_PATH, Math.max(0, Math.min(1, k)));
      n.m.visible = k > 0 && k < 1;
      place(n, x, z, ry, "Walk", 1.7);
    }
  };
  /* "glade": the crowd by the fires; riders come in from the east at 15 s; shots; the people go back into the wood at 24 s */
  Q.films.glade = (t) => {
    const all = toFilm("glade");
    for (const f of fires) f.visible = t >= 0 && t < 27;
    gladeMat.visible = true;
    militia.forEach((m, i) => {
      const k = Math.max(0, Math.min(1, (t - 14 - i * 0.3) / 9)),
        x = 74 - k * 22;
      m.visible = t >= 14 && t < 30;
      m.position.set(x, 0, -9 - (i % 3) * 3.2);
      m.rotation.y = Math.PI;
    });
    all.forEach((n, i) => {
      if (t < 0) { n.amb.held = false; return; }
      n.amb.held = true;
      const a = (i / all.length) * Math.PI * 2,
        home = [46 + Math.cos(a) * (2.4 + (i % 3) * 0.9), -12 + Math.sin(a) * (2 + (i % 3) * 0.7)];
      if (t < 20) place(n, home[0], home[1], a + Math.PI, i % 4 === 0 ? "Talk1" : i % 3 === 0 ? "Cheer" : "IdleM");
      else if (t < 25) place(n, home[0], home[1], Math.PI, "Scared");   /* in place: a person in a crouch does not travel */
      else {
        const k = Math.min(1, (t - 25) / 7);   /* about 2 m/s: a run the clip can carry */
        place(n, home[0] - 2 * k + 12 * k * (i % 2 ? 1 : -1) * 0.5, home[1] - 14 * k, -Math.PI / 2, k < 1 ? "Run" : "IdleM");
        n.m.visible = k < 1;
      }
    });
  };
  /* the rider: Bayly's stand-in goes along the cane track, east to west, when you look (chapter 3) */
  Q.reveal.rider = (seen) => {
    const k = K(seen);
    rid.visible = k > 0.02 && k < 0.98;
    rid.position.set(12 - span(k, 0, 1) * 17.4, 0, -16.7);   /* 17 m in 7 s: a brisk walk (the horse has a walk clip only; 12 m/s made its legs flicker), on the far half of the track, 2.7 m from the lens, and it ends out of the frame's left edge (on the near half it passed 1.6 m away, the flank cut the lens, and it vanished in full view) */
  };
  /* the basket's cloth (chapter 2 look): a square of plain linen draped over the fruit and hanging past the rim, and under it a small pouch of coarse cloth, gathered and tied with thread, resting in the fruit.
     The cloth slides back and lifts; it is put back afterwards. Nothing about how a powder is made or used is shown. */
  const BX = -18, BZ = -9.6;
  const clothGeo = new THREE.PlaneGeometry(0.7, 0.7, 24, 24);
  {
    const pos = clothGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = -pos.getY(i), r = Math.hypot(x, z);
      /* a dome over the heaped fruit, a drop over the rim, then it hangs; a few soft folds that grow toward the edge */
      let y = r < 0.28 ? 0.36 - 0.17 * (r / 0.28) ** 2 : Math.max(0.02, 0.19 - (r - 0.28) * 1.6);
      y += Math.sin(Math.atan2(z, x) * 5 + r * 9) * 0.012 * Math.min(1, r / 0.3);
      pos.setXYZ(i, x, y, z);
    }
    clothGeo.computeVertexNormals();
  }
  const cloth = grp();
  mesh(clothGeo, new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: 1, side: THREE.DoubleSide }), 0, 0, 0, cloth);
  cloth.userData.noBatch = true;
  const bag = grp();
  const pouch = mesh(new THREE.SphereGeometry(0.075, 14, 10), solid(0xb9ad8e, 1), 0, 0.075, 0, bag);
  pouch.scale.set(1, 0.82, 1);
  for (const [dx, dz, h] of [[0.012, 0, 0.07], [-0.014, 0.01, 0.06], [0.0, -0.014, 0.065]]) {
    const tuft = cyl(0.008, 0.02, h, solid(0xb9ad8e, 1), dx, 0.14 + h / 2, dz, bag, 6);   /* the gathered neck, twisted up */
    tuft.rotation.z = dx * 6;
  }
  const tie = mesh(new THREE.TorusGeometry(0.024, 0.006, 5, 12), solid(0x5a4630, 1), 0, 0.15, 0, bag);   /* the thread */
  tie.rotation.x = Math.PI / 2;
  const dust = mesh(new THREE.SphereGeometry(0.03, 8, 6), solid(0x8a8780, 1), 0.05, 0.03, 0.04, bag);   /* a little grey dust on the cloth where it was handled */
  dust.scale.set(1, 0.3, 1);
  bag.userData.noBatch = true;
  add(Q, cloth, BX, BZ, 0);
  add(Q, bag, BX + 0.02, BZ, 0.17);
  cloth.traverse((o) => { o.userData.noAudit = true; o.userData.noRest = true; o.userData.cover = true; });   /* it lies over the basket on purpose */
  bag.traverse((o) => { o.userData.noAudit = true; o.userData.noRest = true; o.userData.cover = true; });
  cloth.visible = bag.visible = false;
  const clothHome = () => { cloth.position.set(BX, 0, BZ); cloth.rotation.set(0, 0, 0); };
  /* "You put the cloth back" (the second line): the cloth slides back over the bag, as the words say (it stayed off to the end of the look) */
  let clothBack = false;
  Q.lineAt = Q.lineAt || {};
  Q.lineAt.powder = (i) => {
    if (i !== 1) return;
    clothBack = true;
    const x0 = cloth.position.clone(), r0 = cloth.rotation.clone(), t0 = performance.now();
    const go = () => {
      if (!cloth.visible) return;
      const s = Math.min(1, (performance.now() - t0) / 1400), e = s * s * (3 - 2 * s), up = Math.sin(e * Math.PI) * 0.1;
      cloth.position.set(x0.x + (BX - x0.x) * e, x0.y * (1 - e) + up, x0.z + (BZ - x0.z) * e);
      cloth.rotation.set(0, r0.y * (1 - e), r0.z * (1 - e));
      if (e > 0.85) bag.visible = false;
      if (s < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
  Q.reveal.powder = (seen) => {
    const k = K(seen);
    if (k < 0.05) clothBack = false;
    cloth.visible = true;
    if (clothBack && seen !== false && seen !== true) return;   /* the cloth is back over the bag: the look's last reveal(1) leaves it there */
    bag.visible = k > 0.35;
    /* lift a corner, slide the cloth off to the side and a little up, tilt as it goes */
    const s1 = span(k, 0.1, 0.65), up = Math.sin(Math.min(1, s1) * Math.PI) * 0.12;
    cloth.position.set(BX + s1 * 0.46, up + s1 * 0.04, BZ - s1 * 0.22);
    cloth.rotation.set(0, s1 * 0.5, s1 * 0.35);
    if (seen === false || seen === true) { clothHome(); bag.visible = false; }
  };
  /* the pans: the liquid shimmers, steam rises (chapter 1 look) */
  Q.reveal.pans = (seen) => {
    const k = K(seen);
    steam.visible = true;
    panSteam.forEach((x) => (x.visible = true));
    works.userData.pans?.forEach((p, i) => (p.position.y = 1.205 + Math.sin(k * 9 + i) * 0.012));
  };
  /* the far shape in the tree (chapter 4 look): appears as the camera arrives, and the feathers stir */
  Q.reveal.hanged = (seen) => {
    hanged.visible = true;
    hanged.children.forEach((c, i) => { if (i > 1) c.rotation.z = Math.sin(K(seen) * 6 + i) * 0.04; });
  };
  Q.enter = (stage) => {
    if (titleWalk) { titleWalk = false; for (const n of titleWalkers()) { n.amb.held = false; Q.life?.pin(n, false); n.m.visible = false; } }
    const night = stage === 26 || (stage >= 30 && stage <= 33),
      dusk = stage >= 20 && stage <= 25,
      dawn = stage === 34 || stage === 35,
      morn = stage >= 40;
    Q.light = night ? NIGHT : dawn ? DAWN : dusk ? DUSK : morn ? MORN : DAY;
    Q.beds = night ? { wind: 0.04, cricket: 0.16, fire: 0.03, dog: 0.02 } : dusk || dawn ? { wind: 0.04, bird: 0.06, cricket: 0.06, fire: 0.03 } : { wind: 0.05, bird: 0.12, fire: 0.03 };
    steam.visible = stage < 20 || stage >= 40;
    panSteam.forEach((x) => (x.visible = steam.visible));
    hanged.visible = stage >= 44 && stage <= 46;
    const lampOn = stage === 32;
    lamp.visible = lampOn;
    if (!lampOn) lampLight.intensity = 0;
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    const at = (id, x, z, tx, tz) => {
      const n = Q.people?.find((p) => p.id === id);
      if (!n) return;
      n.x = x;
      n.z = z;
      n.m.position.set(x, 0, z);
      n.m.rotation.y = face(x, z, tx, tz);
      if (n.amb?.spec) n.amb.spec.at = [tx, tz];
    };
    if (stage <= 17) {
      at("yaa", -4.8, 9.6, -8, 9);
      at("kofi", 15.4, -4.6, 12, -7);
      at("mother", -11.4, 6.2, -12.4, 4);
      at("tacky", -0.8, -11.4, -0.8, -8);
    } else if (stage <= 24) {
      at("kwabena", 2.4, 10.8, 0, 8);
      at("mother", -11.4, 6.8, -12.4, 4);
      at("tacky", -9.8, -11.6, -10, -8);
    } else if (stage <= 31) {
      at("mother", -16.4, 5.2, -12, 6);
      at("kwabena", -16.6, 6.4, -12, 6);
    } else if (stage === 32) {
      /* beside you in cover by the houses: they come with you to the cane (main.js follows them, engine/follow.js) */
      at("mother", -13.0, 4.4, -8, -10);
      at("kwabena", -12.6, 2.2, -8, -10);
    } else if (stage <= 35) {
      /* behind the player, who looks east along the track: nobody stands in the shot */
      at("mother", HOLLOW.x - 1.6, HOLLOW.z - 0.9, HOLLOW.x + 4, HOLLOW.z + 0.8);
      at("kwabena", HOLLOW.x - 2.6, HOLLOW.z - 0.6, HOLLOW.x + 4, HOLLOW.z + 0.8);
    } else {
      at("yaa", 13.6, -0.6, 12, -4);
      at("kofi", 15.2, -2.6, 12, -4);
      at("mother", 10.6, 0.6, 12, -4);
      at("tacky", 12.6, 1.8, 12, -4);
    }
  };
  Q.cover = cover;
  /* the title picture and the menu card (owner, 4 December 2026: the title must be the moving version of the card picture): the cane track on Easter Monday night under the
     moon, the line of people walking toward the camera in a loop, faces too small and dark to be anyone. No Tacky, no picture of him is known. The first step puts everything back (Q.enter). */
  let titleWalk = false;
  const TW = { cos: Math.cos(Math.atan2(3.5, 13.2)), sin: Math.sin(Math.atan2(3.5, 13.2)) };   /* the title camera's heading: from [-4.2, -19.3] toward [9, -15.8] */
  const titleWalkers = () => [...(Q.extras || [])].filter((e) => e.film === "torches").sort((a, b) => a.fi - b.fi);
  Q.titleScene = () => {
    Q.light = { ...NIGHT, sun: [0xb8ccf4, 2.4, -20, 60, 30], hemi: [0x8ea4d4, 0x34343c, 2.8], fill: 3.6 };
    titleWalk = true;
    for (const n of titleWalkers()) { Q.life?.hide(n, false); Q.life?.pin(n, true); }   /* the life only updates the legs of people who are on its stage: these belong to a later chapter, so they were off it and walked without a step (owner, 4 December 2026: "there is no walk animation to them") */
  };
  Q.tickers.push((t) => {
    if (!titleWalk) return;
    for (const n of titleWalkers()) {
      n.amb.held = true;
      const k = (((t / 36 - n.fi * 0.0715) % 1) + 1) % 1,
        x = 26 - k * 52;
      /* a walker is hidden only once they have walked OUT of the picture (owner, 4 December 2026: they vanished in view, 3 m from the lens): the path passes 1.7 m beside
         the title camera, so test the real view cone from the title camera's own place and look (content.js `title`), 1.3 wide for the widest screens, plus the body's half width */
      const z = -17.6 - (n.fi % 3) * 0.35, dx = x + 4.2, dz = z + 19.3, f = dx * TW.cos + dz * TW.sin, side = Math.abs(-dx * TW.sin + dz * TW.cos);
      n.m.visible = x < 23 && !(side - 0.45 > 1.3 * f);
      place(n, x, z, -Math.PI / 2, "Walk", 52 / 36);
    }
  });
  /* detail: a provision ground beyond the west fence (yam hills and plantains: both are grown on the island in 1760), cattle on the east pasture, a mule and a cart by the
     works, the gate and its fence, a great house far off on the rise (a stand-in: Frontier's great house is not pictured), grass and ferns and the worn ground round the works */
  add(Q, yamHills(24, [-44, -10, -29, 10], { seed: 5, dry: false }));
  for (const [x, z, sd] of [[-30, -12, 1], [-33.4, 12.4, 2], [-44.6, -10.8, 3], [-45.4, 11.2, 4]]) add(Q, plantain(3 + (sd % 2) * 0.4, sd + 30, false), x, z);
  for (const [x, z, sd] of [[-5, 7.4, 51], [-3.2, 8.4, 52]]) add(Q, S.fern(0.6, sd), x, z);
  const herd = [[34, -2, 1.1, 0, "graze"], [37.6, 6.4, 3.6, 1, "stand"], [31.2, 11.8, 0.2, 2, "graze"], [41, -6.8, 2.8, 0, "lie"]];
  herd.forEach(([x, z, ry, c, pose], i) => add(Q, cow(COATS[c % COATS.length], pose, i + 1), x, z, 0, ry));
  add(Q, cart(2.8, 1.5), 14.6, 3.6);
  wall(Q, 14.6, 3.6, 3.2, 1.7);
  add(Q, mule(), 17.2, 5.4, 0, 2.8);
  add(Q, S.grassStack(0.9), 15.4, -3.4);
  solid1(Q, hamper(0xa8803c), -8.6, -1.8, 0.6, 0.6);
  solid1(Q, yamBasket(), -17.2, 5.6, 0.6, 0.6);
  solid1(Q, bucket(), -9.6, 6.6, 0.4, 0.4);
  add(Q, bananaBunch(0.9), -19.6, 3.0, 0.0);
  add(Q, S.tufts(160, [-17, -13, 17, 13], { seed: 62, h: 0.2, tint: [1.0, 0.95, 0.6], clear: [[-17, -4, -4, 8], [-1, -4, 6, 4], [6, -12, 18, 4]] }));   /* by area (grassField): this thin grass grows on the swept dirt yard, which has no grass ground under it */
  for (const [x, z, sd] of [[-19, 10.6, 1], [-17, 12.4, 2], [-21, 13.2, 3]]) add(Q, S.fern(0.7, sd + 60), x, z);
  for (const [x, z, sd] of [[-20, 12.2, 1], [-17.6, 11.6, 2]]) add(Q, S.moss(0.7, sd), x, z);
  add(Q, dyn(S.lowHouse(8, { h: 3.6, d: 6, rgb: [206, 194, 160], door: 1, seed: 93 })), 58, -34, 0, 3.14);   /* the great house, far away on the rise: a stand-in */
  add(Q, tree(10, 92, 1), 52, -30);
  add(Q, tree(9, 93, 0), 66, -32);
  /* the gate: an open leaf and a short fence each side, so the track runs through a gate and not between two posts */
  const leaf = grp();
  box(1.7, 0.07, 0.07, W.WM.woodDark, 1.15, 0.5, 0, leaf);
  box(1.7, 0.07, 0.07, W.WM.woodDark, 1.15, 1.15, 0, leaf);
  box(0.07, 0.8, 0.07, W.WM.woodDark, 0.32, 0.8, 0, leaf);
  box(0.07, 0.8, 0.07, W.WM.woodDark, 1.95, 0.8, 0, leaf);
  add(Q, leaf, GATE.x + 2.2, GATE.z - 0.05, 0, Math.PI / 2 + 0.2);
  for (const [x0, x1] of [[GATE.x - 8, GATE.x - 2.8], [GATE.x + 2.8, GATE.x + 8]]) {
    add(Q, S.postRail(x1 - x0, 1.2), (x0 + x1) / 2, GATE.z);
    wall(Q, (x0 + x1) / 2, GATE.z, x1 - x0, 0.3);
  }
  /* the grass, last, on the grass ground round the works (grassOnGround: off the yard, the tracks and the things standing on the ground) */
  S.grassOn(Q.group, 1300, [-60, -40, 60, 44], { seed: 61, h: 0.38, tint: [1.0, 0.98, 0.6], clear: [[-17, -13, 17, 13], [GATE.x - 1.6, -34, GATE.x + 1.6, 18], [-28, -19.7, 28, -16.3], [-26, -32, 26, -12.6]] });
  return Q;
}

/* ---------- 2. The hills above Down's Cove, 9 to 14 April 1760 ----------
   Wooded hills and rocky steeps with a stream in a deep valley to the north. The letter says the rising ended "in a rocky valley" above Down's
   Cove; Brown says "upriver from Downes's Cove". No picture of the place is known: a general picture (docs/games/tacky/looks.md). */
const RIDGE = { x: -12, z: -6 },
  ROCKS = { x: -16, z: -14 },
  STREAM = [[14, -58], [8, -46], [0, -36], [-8, -27], [-13.6, -18.2], [-19, -14.4]];
function hillsPlace() {
  const Q = base("hills", [-24, -22, 24, 18], [0, 15, Math.PI]);
  Q.floor = "sand";
  Q.beds = { wind: 0.06, bird: 0.1 };
  Q.ridges = "hills";
  const DAY = { top: 0x7aa8c8, hor: 0xe8dcb8, fog: [0xd8d8c4, 70, 420], sun: [0xffeac0, 2.3, 30, 50, 20], hemi: [0xfff2d8, 0x7a8462, 2.3], ridge: 0x2f5a30 };
  Q.light = DAY;
  Q.view = { pos: [4, 2.8, 16], look: [-8, 2, -10] };
  ground(Q, std(T.grass([60, 60], [112, 132, 80])), 700);
  strip(Q, 3.2, 40, std(T.dirt([1, 10], [150, 132, 100])), 0, 0, 0.012);   /* the path up */
  for (const [x, z, w, ry] of [[-3, -3, 3, 0.35], [-8, -9, 3, 0.5]]) { const p = strip(Q, w, 14, std(T.dirt([1, 4], [150, 132, 100])), x, z, 0.012); p.rotation.z = ry; }
  hills(Q, 11, true, []);
  /* the stream in its valley, and the rocky steeps on both sides (the film "valley" looks down on it from the rocks) */
  /* running water, not a flat painted strip (owner, 14 December 2026: "this water doesnt move"): the shared stream, its ripples, glints and streaks running
     downstream, and a dark wet bank. People in it wade, shin deep, throwing spray and rings at each step ("they are walking on top of the water"). */
  const stream = createStream(Q.group, { points: STREAM, width: 3.4, y: 0.02, seed: 7, kind: "thames", pools: [[0, -36, 1.6], [-13.6, -18.2, 1.4]] });
  const wade = createWading(Q.group, { points: STREAM, width: 3.4, y: 0.02 });
  Q.tickers.push((t) => { stream.tick(t); wade.tick(t); });
  for (const [x, z, s, sd] of [[-10, -37, 2.4, 1], [8, -38, 2.8, 2], [-14, -30, 2.2, 3], [16, -50, 3, 4], [2, -50, 2.6, 5], [-22, -24, 2.2, 6], [10, -30, 2.4, 7]]) add(Q, S.outcrop(s, s * 0.8, sd), x, z);
  for (const [x, z, h, sd] of [[-24, -20, 11, 1], [-6, -22, 9, 2], [14, -20, 10, 3], [22, -12, 12, 4]]) add(Q, tree(h, sd + 80, sd % 2), x, z);
  scatter(Q.group, (i) => tree(7 + (i % 4), i + 120, i % 2), 40, [-60, -60, 60, 14], [[-6, -8, 6, 18]], 17);
  scatter(Q.group, (i) => bush(i + 60, 0.9 + (i % 3) * 0.35), 30, [-30, -22, 30, 18], [[-3, -22, 3, 18]], 23);
  /* cover on the way to the ridge: boulders and a clump of bush every few steps, each with its walking wall */
  const cover = [];
  for (const [x, z, sd] of [[-2.6, 9, 11], [-6.8, 3.4, 12], [-9.8, -1.4, 13], [RIDGE.x - 0.6, RIDGE.z + 0.6, 14]]) {
    solid1(Q, S.outcrop(1.5, 1.1, sd), x, z, 1.5, 1.2);
    cover.push([x - 1.5, z - 1.2, x + 1.5, z + 1.2]);
    for (const [dx, dz, sz] of [[-1.4, 0.2, 1.0], [1.4, -0.2, 1.1]]) add(Q, bush((x * 7 + dx * 13) | 0, sz), x + dx, z + dz);
  }
  /* the rocks where you hide (chapter 5): a ledge of boulders above the valley */
  for (const [dx, dz, sd] of [[0, 0, 21], [-2.4, 1.2, 22], [2.4, 1.4, 23], [-0.8, -2.2, 24]]) solid1(Q, S.outcrop(1.7, 1.2, sd), ROCKS.x + dx, ROCKS.z + dz, 1.7, 1.4);
  cover.push([ROCKS.x - 3, ROCKS.z - 3, ROCKS.x + 3.4, ROCKS.z + 3]);
  point(Q, "ridge", RIDGE.x, RIDGE.z + 1.6, "the ridge");
  point(Q, "rocks", ROCKS.x + 1.4, ROCKS.z + 0.2, "the rocks");
  Q.danger.scout = {
    start: [0.6, 12.6, Math.PI], zone: [-14, -8, 8, 18], cover, grace: 2.4, look: (t) => { const u = t % 9; return u < 5 ? 0 : u < 5.8 ? (u - 5) * 1.25 : u < 8 ? 1 : Math.max(0, 1 - (u - 8) / 0.8) * 0.99; },
    show: (k) => {
      const w = Q.extras?.find((n) => n.watcher);
      if (w) w.m.rotation.y = mix(-Math.PI / 2 - 0.5, -Math.PI / 2 - 1.5, span(k, 0, 1));
    },
    shout: true,
    line: ["A scout on the ridge sees you. You drop down and crawl back to cover.", "He looks your way. You freeze, then slip back.", "Too soon! Wait until he looks away.", "Watch the ridge. Move when his back is turned."],
  };
  /* the scout on the crag: a Maroon of one of the free towns, plain cotton, no words and no leaves (the leaf camouflage is tradition, not in any account of the time) */
  add(Q, S.outcrop(2.2, 1.8, 31), 13, -9.6);
  crowd(Q, "tk_man", 13, -8.0, -Math.PI / 2, { kind: "watch", at: [-12, -6], idles: ["IdleM"], react: [], every: [8, 12], when: [53, 53], watcher: true });
  /* the patrol far below: two of the militia, going along the foot of the hill */
  crowd(Q, "tk_militia", 24, 36, 0, { kind: "wander", pts: [[24, 36], [34, 30], [44, 34]], pause: [2, 4], when: [52, 54], uniform: "militia" });
  crowd(Q, "tk_militia", 26, 37.5, 0, { kind: "wander", pts: [[26, 37.5], [36, 31.5], [46, 35.5]], pause: [2, 4], when: [52, 54], uniform: "militia" });
  person(Q, "mother", "mother", -1.2, 11.2, face(-1.2, 11.2, -2, 8), { kind: "watch", at: [-2, 8], idles: ["Idle"], react: ["HeadTurn"], every: [5, 9] });
  person(Q, "kwabena", "kwabena", -2.4, 11.8, face(-2.4, 11.8, -2, 8), { kind: "watch", at: [-2, 8], idles: ["Idle"], react: ["HeadTurn"], every: [5, 9] });
  /* the opening film ("run"): "Soldiers, militia and Maroons are out" shows a patrol going up the path, and "Many families have run into the hills" a family
     climbing among the rocks (both lines played over empty woods). The patrol: two militia, a soldier of the 74th, a Maroon of the free towns. */
  for (const [i, look] of [[0, "tk_militia"], [1, "tk_redcoat"], [2, "tk_militia"], [3, "tk_man"], [4, "tk_woman"], [5, "tk_oldman"], [6, "tk_woman2"]]) crowd(Q, look, 40 + i, 40, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [51, 51], film: "run", fi: i });
  person(Q, "tacky", "tacky", 30, -60, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], film: "valley" });
  /* the valley film: Tacky comes up the stream with men behind him, stops, looks up at the rocks, goes on; later men chase along the stream and he falls, far off */
  for (let i = 0; i < 8; i++) crowd(Q, ["tk_man", "tk_man2", "tk_man3", "tk_oldman"][i % 4], 14, -58, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [56, 56], film: "valley", fi: i });
  /* the chase (22 to 29 s): the record has a party under Charles Sweigle and parties from the free Black towns. Two of the militia with muskets and two Maroons in
     plain cotton run up the valley, far off, behind Tacky (before, his own followers ran there, facing backwards, and nobody was chasing) */
  for (const [j, look] of [[0, "tk_militia"], [1, "tk_man"], [2, "tk_militia"], [3, "tk_man3"]]) crowd(Q, look, 14, -58, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12], when: [56, 56], film: "valley", fi: 8 + j });
  const sAlong = (k) => along(STREAM, Math.max(0, Math.min(1, k)));
  /* the walk up the stream: it ends at 0.8 of the path at 14 s, as before, but starts nearer so the pace is a walk (about 1.8 m/s) and not 3 m/s, which slides the feet */
  const VRATE = 0.0335,
    VK0 = 0.8 - 14 * VRATE;
  const put = (n, x, z, ry, clip) => {
    if (clip === "FallBack" && n.clipNow !== clip) { n.clipNow = clip; n.ctl.cue(clip, true); }
    stepPlace(n, x, z, ry, clip);
    wade.at(n.m, x, z, clip === "Run" ? 4 : /Walk/.test(clip) ? 1.8 : 0);   /* in the stream: shin deep, splashing */
  };
  const RUN_FAMILY = [[-4.4, 1.6], [-8.0, -3.0], [-12.6, -9.4]];
  Q.films.run = (t) => {
    for (const n of [...(Q.extras || [])].filter((e) => e.film === "run").sort((a, b) => a.fi - b.fi)) {
      if (t < 0) { n.amb.held = false; n.m.visible = false; continue; }
      n.amb.held = true;
      if (n.fi < 4) {   /* the patrol, up the path away from the camera at a walk, from 6 s */
        const z = 5 - Math.max(0, (t - 5.5 - n.fi * 0.8) * 1.6);
        n.m.visible = t >= 5.5 + n.fi * 0.8;
        stepPlace(n, (n.fi % 2 ? 0.5 : -0.5), z, Math.PI, "Walk", 1.6);
      } else {   /* the family, from 12.5 s, slowly up among the rocks, the old man slowest */
        const k = Math.min(1, Math.max(0, (t - 12.5 - (n.fi - 4) * 1.1) * 1.3) / 13.7),   /* 13.7 m of path at 1.3 m/s */
          [x, z, ry] = along(RUN_FAMILY, k);
        n.m.visible = t >= 12.5 + (n.fi - 4) * 1.1;
        stepPlace(n, x, z, ry, n.fi === 5 ? "SadWalk" : "Walk", 1.3);
      }
    }
  };
  /* where Tacky and his men go when he "goes on" (21 s): off the stream to the west and out of the frame, walking, so nobody vanishes in view */
  const OFF = [-34, -13];   /* toward the camera's left, so they leave the frame as it turns up the valley */
  const offFrom = (x0, z0, s) => { const dx = OFF[0] - x0, dz = OFF[1] - z0, L = Math.hypot(dx, dz) || 1; return [x0 + (dx / L) * s, z0 + (dz / L) * s, Math.atan2(dx, dz)]; };
  Q.films.valley = (t) => {
    const tk = Q.people?.find((p) => p.id === "tacky"),
      men = [...(Q.extras || [])].filter((e) => e.film === "valley").sort((a, b) => a.fi - b.fi);
    if (t < 0) {
      if (tk) { tk.amb.held = false; tk.m.visible = false; }
      for (const n of men) n.amb.held = false;
      return;
    }
    for (const n of men) n.amb.held = true;
    if (tk) {
      tk.amb.held = true;
      tk.m.visible = true;
      let x, z, ry, clip = "Walk";
      if (t < 14) [x, z, ry] = sAlong(VK0 + t * VRATE);   /* up the stream toward the rocks */
      else if (t < 21) { [x, z] = sAlong(0.8); clip = t < 19 ? "LookAround" : "IdleM"; ry = face(x, z, ROCKS.x + 1.4, ROCKS.z); }   /* he stops and looks up at you */
      else if (t < 26.5) { const [x0, z0] = sAlong(0.8); [x, z, ry] = offFrom(x0, z0, (t - 21) * 1.8); tk.m.visible = t < 26.2; }   /* he goes on, out of the frame */
      else { [x, z, ry] = sAlong(0.42 - (t - 26.5) * 0.055); ry += Math.PI; clip = "Run"; tk.m.visible = t < 29; }   /* far off, running up the valley ahead of the chase; at the shot the camera turns away and nothing falls on screen */
      put(tk, x, z, ry, clip);
    }
    for (const n of men) {
      const i = n.fi;
      let x, z, ry, clip = "Walk", vis = true;
      if (i >= 8) {   /* the chase: far up the valley, running away from the camera, behind Tacky */
        const j = i - 8;
        [x, z, ry] = sAlong(0.62 - (t - 23) * 0.055 - j * 0.025);
        ry += Math.PI;
        clip = "Run";
        vis = t >= 23 && t < 29;
        n.m.visible = vis;
        put(n, x + (j % 2 ? 0.5 : -0.5), z, ry, clip);
        continue;
      }
      const ox = (i % 2) * 0.9, oz = (i % 3) * 0.4;
      if (t < 14) { [x, z, ry] = sAlong(VK0 + t * VRATE - 0.06 - i * 0.012); vis = t > 1; }
      else {
        const [x0, z0, r0] = sAlong(0.76 - i * 0.014), go = 21 + i * 0.22;
        if (t < go) { x = x0; z = z0; ry = r0; clip = "IdleM"; }   /* they wait behind him while he looks up */
        else { [x, z, ry] = offFrom(x0 + ox, z0 + oz, (t - go) * 1.8); x -= ox; z -= oz; vis = t < 29; }   /* and go on after him: still walking when they leave the frame as the camera turns up the valley, so nobody vanishes in view */
      }
      n.m.visible = vis;
      put(n, x + ox, z + oz, ry, clip);
    }
  };
  Q.enter = (stage) => {
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    const at = (id, x, z, tx, tz) => {
      const n = Q.people?.find((p) => p.id === id);
      if (!n) return;
      n.x = x; n.z = z;
      n.m.position.set(x, 0, z);
      n.m.rotation.y = face(x, z, tx, tz);
      if (n.amb?.spec) n.amb.spec.at = [tx, tz];
    };
    const tk = Q.people?.find((p) => p.id === "tacky");
    if (tk) tk.m.visible = false;
    if (stage <= 52) { at("mother", -1.2, 11.2, -2, 8); at("kwabena", -2.4, 11.8, -2, 8); }
    else if (stage === 53) { at("mother", RIDGE.x + 1.8, RIDGE.z + 3.6, RIDGE.x, RIDGE.z); at("kwabena", RIDGE.x + 2.8, RIDGE.z + 4.0, RIDGE.x, RIDGE.z); }
    else { at("mother", ROCKS.x + 4.0, ROCKS.z + 3.2, ROCKS.x, ROCKS.z - 4); at("kwabena", ROCKS.x + 5.2, ROCKS.z + 2.8, ROCKS.x, ROCKS.z - 4); }   /* beside the ledge, in the open: at (2.6, 1.4) she stood in the boulder at (2.4, 1.4), and her talk showed the rock */
  };
  /* detail: grass and ferns, ferns and moss at the stream, flat stones, a fallen log, more bush under the trees */
  for (let i = 0; i < STREAM.length - 1; i++) {
    const [ax, az] = STREAM[i], [bx, bz] = STREAM[i + 1];
    for (const k of [0.25, 0.7]) for (const sd of [1, -1]) {
      const x = ax + (bx - ax) * k + sd * (2.6 + (i % 2) * 0.5), z = az + (bz - az) * k + 0.4 * sd;
      add(Q, S.fern(0.8 + (i % 3) * 0.12, i * 7 + (k > 0.5 ? 3 : 1) + (sd > 0 ? 0 : 5)), x, z);
    }
  }
  for (const [x, z, sd] of [[-4.2, 12, 31], [4.6, 6.4, 32], [5.4, -4, 33], [-6.4, -9, 34], [-1.6, 13.4, 35]]) add(Q, S.fern(0.7, sd), x, z);
  const log = grp();   /* a fallen log */
  cyl(0.2, 0.26, 4.2, W.WM.woodDark, 0, 0.26, 0, log, 7).rotation.z = Math.PI / 2;
  add(Q, log, 8.6, 9.4, 0, 0.5);
  for (const [x, z, sd] of [[-11.6, 8.4, 41], [10.6, 12.6, 42], [-16, 2.4, 43], [13.4, -2.6, 44]]) add(Q, S.moss(0.9, sd), x, z);
  S.grassOn(Q.group, 1100, [-60, -56, 60, 20], { seed: 71, h: 0.36, tint: [1.0, 0.98, 0.6], clear: [[-2, -22, 2, 18], [-12, -14, -4, 4]], skip: (x, z) => wade.inWater(x, z, 2.2) });   /* last, on the grass ground; no grass in the stream bed or on its wet bank */
  return Q;
}

/* ---------- 3. Port Maria: the yard of 1760, and the park of 2026 ----------
   Port Maria stands on a bay on the north coast of St Mary. The fort stood "upon the bluff commanding the entrance to Port Maria Harbour"
   (Brown). No picture of the town in 1760 is known: the yard, the stores and the ship are a general picture; the ship is a stand-in
   (a later schooner). The 2026 scene is the Tacky monument in Claude Stuart Park, after the owner's photograph; its plaque is in the real words. */
const MON = { x: 10, z: -3 },
  CLERK = { x: -12, z: 3.8 };
const PLAQUE = ["TACKY of the EASTER REBELLION", "On Easter Sunday, in the year 1760 in this Parish, the great rebel leader named Tacky led our ancestors in a rebellion against the slave owners. They raided the English garrison at Fort Haldane and attacked the estates, Frontier, Trinity, Ballard's Valley, Esher, among others. Tacky's revolt spread to several parishes before it ended. The brave Tacky lost his own life but he had struck a blow for freedom that helped to hasten the end of bondage.", "Jamaica National Trust Commission"];
function plaqueTexture() {
  return cv(1024, 640, (x, W, H) => {
    x.fillStyle = "#cfcac0";
    x.fillRect(0, 0, W, H);
    x.strokeStyle = "#8a847a";
    x.lineWidth = 8;
    x.strokeRect(10, 10, W - 20, H - 20);
    x.fillStyle = "#262320";
    x.textAlign = "center";
    x.font = "bold 46px Georgia, serif";
    x.fillText(PLAQUE[0], W / 2, 80, W - 70);
    x.font = "34px Georgia, serif";
    const words = PLAQUE[1].split(" ");
    let line = "",
      y = 150;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (x.measureText(t).width > W - 110) { x.fillText(line, W / 2, y); line = w; y += 46; } else line = t;
    }
    x.fillText(line, W / 2, y);
    x.font = "italic 30px Georgia, serif";
    x.fillText(PLAQUE[2], W / 2, H - 40);
  });
}
function monument() {
  const g = grp(),
    stone = solid(0xd2cdc0, 0.95),
    sh = new THREE.Shape();
  sh.moveTo(0.9, 0);
  sh.lineTo(-0.9, 0);
  sh.lineTo(-0.9, 1.6);
  sh.lineTo(0.3, 1.6);
  sh.lineTo(0.9, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false });
  geo.translate(0, 0, -1.8);
  geo.rotateY(-Math.PI / 2);   /* the shape's x (front to back) goes to world z, its extrusion to x */
  mesh(geo, stone, 0, 0.2, 0, g);
  box(4.4, 0.2, 2.6, solid(0xb8b4a8, 1), 0, 0.1, 0, g);   /* the plinth */
  const tex = plaqueTexture(),
    pl = mesh(new THREE.PlaneGeometry(1.7, 1.06), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), 0, 0.2 + 0.85, 0.6, g);
  pl.rotation.x = -0.38;
  pl.name = "plaque";
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
function port() {
  const Q = base("port", [-24, -18, 24, 14], [0, 10, Math.PI]);
  Q.floor = "sand";
  Q.beds = { sea: 0.12, wind: 0.04, crowd: 0.02 };
  Q.ridges = "port";
  const THEN = { top: 0x80b4d4, hor: 0xeadcb8, fog: [0xdcdcc8, 80, 520], sun: [0xfff0c8, 2.3, 40, 50, 30], hemi: [0xfff4dc, 0x8a8a6a, 2.4], ridge: 0x2f5a30 },
    NOW = { top: 0x7cb4e0, hor: 0xe4e8e0, fog: [0xdce4e4, 90, 560], sun: [0xfff4dc, 2.6, 30, 60, 30], hemi: [0xf8f8f0, 0x8a9070, 2.6], ridge: 0x2f6a36 };
  Q.light = THEN;
  Q.view = { pos: [-6, 4, 12], look: [-6, 1.4, -2] };
  const land = plane(600, 316, std(T.dirt([50, 26], [176, 160, 126])), 0, -0.025, -142, Q.group);
  land.rotation.x = -Math.PI / 2;
  land.name = "terrain";
  strip(Q, 300, 6, std(sandTex([90, 2])), 0, 13, 0.009);
  const shore = plane(300, 9, std(sandTex([90, 3], [190, 176, 140])), 0, -0.3, 20.2, Q.group);
  shore.rotation.x = -Math.PI / 2 + 0.075;
  shore.name = "terrain";
  createSea(Q.group, { y: -0.35, at: [0, 70], size: 120, edges: [[-60, 17.4, 60, 17.4]] });
  hills(Q, 13, true, [Math.PI / 2]);
  for (const [x, z, r, h, s] of [[-40, -45, 30, 22, 1], [0, -52, 36, 28, 2], [40, -46, 30, 24, 3]]) add(Q, S.karstHill(r, h, s, [0.22, 0.36, 0.2], 0.08), x, z, -1);
  for (let i = 0; i < 12; i++) add(Q, palm(7 + (i % 4), 40 + i), -26 + i * 5 + (i % 3), -22 - (i % 4) * 3);
  /* the bluff with the fort, far to the north-east (a stand-in: no picture of Fort Haldane in 1760 is known) */
  add(Q, S.karstHill(16, 15, 9, [0.3, 0.4, 0.24], 0.08), 44, -30, -1);
  const fort = grp();
  box(9, 3.2, 6, solid(0xb4aa92, 1), 0, 1.6, 0, fort);
  box(9.6, 0.4, 6.6, solid(0x9a9078, 1), 0, 3.4, 0, fort);
  add(Q, fort, 44, -30, 14.4);
  const then = grp();   /* what is there in 1760 only */
  Q.group.add(then);
  const now = grp();    /* what is there in 2026 only */
  Q.group.add(now);
  const lawn = plane(80, 30, std(T.grass([16, 6], [96, 140, 70])), 20, 0.02, -5, now);   /* the park of 2026 */
  lawn.rotation.x = -Math.PI / 2;
  lawn.name = "terrain";
  const apron = plane(12, 6, std(T.stone([196, 190, 176], [4, 2]), 1), MON.x, 0.03, MON.z + 3.6, now);   /* the paved apron */
  apron.rotation.x = -Math.PI / 2;
  apron.name = "terrain";
  for (const x of [-2, 14]) for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(0.34, 8, 6), solid(i % 2 ? 0xc8321e : 0x2e5a2a, 1), x + (i - 2) * 0.55, 0.3, MON.z - 1.3 + (i % 2) * 0.3, now);   /* ixora, red-flowered shrubs, by the monument */
  /* 1760: stores and a wharf along the shore, the fenced yard with the clerk's table, the ship in the bay */
  const addTo = (parent, o, x, z, y = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  addTo(then, dyn(S.lowHouse(8, { h: 3.6, d: 6, rgb: [200, 184, 150], door: 1, seed: 21 })), 14, -8.4);
  wall(Q, 14, -8.4, 8.4, 6.4);
  addTo(then, dyn(louvreHouse()), 22, 4, 0, -Math.PI / 2);
  wall(Q, 22, 4, 7.4, 9.4);
  addTo(then, dyn(S.lowHouse(7, { h: 3.4, d: 5.6, rgb: [190, 176, 140], door: 1, seed: 22 })), -20, -9);
  wall(Q, -20, -9, 7.4, 6);
  addTo(then, dyn(boardwalk(10)), 6, 12);
  for (const [x, z, sd] of [[2.2, -6, 1], [0.8, -6.8, 2]]) { addTo(then, barrel(), x, z); addTo(then, sack(0xa8946a), x + 1.4, z); }
  /* the yard: a post-and-rail fence round an open space by the bay (the film: rows of people sit on the ground) */
  const YD = [-19, -3.4, -5, 8.2];
  const fenceRun = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), f = S.postRail(len, 1.3, 3);
    addTo(then, f, (x0 + x1) / 2, (z0 + z1) / 2, 0, Math.atan2(z0 - z1, x1 - x0));
  };
  fenceRun(YD[0], YD[1], YD[2], YD[1]);
  fenceRun(YD[0], YD[3], -13, YD[3]);   /* a gate, two metres wide, in the south fence */
  fenceRun(-11, YD[3], YD[2], YD[3]);
  fenceRun(YD[0], YD[1], YD[0], YD[3]);
  fenceRun(YD[2], YD[1], YD[2], YD[3]);
  Q.walls.push([YD[0] - 0.3, YD[1] - 0.3, YD[2] + 0.3, YD[1] + 0.3], [YD[0] - 0.3, YD[3] - 0.3, -12.7, YD[3] + 0.3], [-11.3, YD[3] - 0.3, YD[2] + 0.3, YD[3] + 0.3], [YD[0] - 0.3, YD[1], YD[0] + 0.3, YD[3]], [YD[2] - 0.3, YD[1], YD[2] + 0.3, YD[3]]);
  addTo(then, stand(1.5, 0.8, 0.8), CLERK.x, CLERK.z);
  Q.walls.push([CLERK.x - 0.9, CLERK.z - 0.5, CLERK.x + 0.9, CLERK.z + 0.5]);
  /* the ship in the bay: a stand-in (a later schooner) until a ship of the 1760 navy is built */
  const ship = schooner({ L: 26 });
  ship.rotation.y = Math.PI;
  addTo(then, ship, 12, 34, -0.35, Math.PI / 2 * 0 + 0.2);
  /* the page of the Act on the clerk's table (the look of chapter 6): the real heading and the clause in the real words */
  const act = grp();
  box(0.74, 0.012, 0.56, solid(0xe6dcbc, 1), 0, 0, 0, act);
  const pg = mesh(new THREE.PlaneGeometry(0.7, 0.52), new THREE.MeshStandardMaterial({ map: cv(700, 520, (x, W, H) => {
    x.fillStyle = "#e6dcbc"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#2a2118"; x.textAlign = "center"; x.font = "italic 32px Georgia, serif";
    x.fillText("An Act for the more effectual", W / 2, 60);
    x.fillText("punishing Conspiracies and Rebellions", W / 2, 100);
    x.font = "26px Georgia, serif"; x.textAlign = "left";
    ["any Negro or other Slave who shall", "pretend to any Supernatural Power", "... shall upon Conviction thereof", "... suffer death or Transportation."].forEach((l, i) => x.fillText(l, 50, 180 + i * 44));
    x.textAlign = "center"; x.font = "italic 28px Georgia, serif"; x.fillText("Passed 18th December 1760", W / 2, 440);
  }), roughness: 0.9 }), 0, 0.008, 0, act);
  pg.rotation.x = -Math.PI / 2;
  addTo(then, act, CLERK.x, CLERK.z, 0.81);
  Q.reveal.act = (seen) => { act.rotation.z = (1 - span(K(seen), 0, 0.6)) * 0.12; };
  /* 2026: the monument, the lawn and a few people reading (the wreaths were taken off: owner, 14 December 2026) */
  const mon = addTo(now, monument(), MON.x, MON.z);
  mon.rotation.y = 0;
  wall(Q, MON.x, MON.z, 4.6, 2.8);
  for (const [x, z, sd] of [[16, -1, 31], [6, -6, 32]]) addTo(now, palm(9, sd), x, z);
  addTo(now, S.lowHouse(8, { h: 3.2, d: 5, rgb: [214, 206, 188], door: 1, seed: 25 }), 4, -14);
  wall(Q, 4, -14, 8.4, 5.4);
  Q.reveal.plaque = (seen) => { const k = K(seen); mon.getObjectByName("plaque").material.emissive?.setScalar?.(0.04 * span(k, 0, 1)); };
  point(Q, "plaque", MON.x, MON.z + 4.6, "the monument");
  /* people */
  person(Q, "clerk", "clerk", CLERK.x, CLERK.z - 0.9, 0, { kind: "watch", at: [-12, 8], idles: ["IdleM"], react: ["HeadTurn"], every: [5, 9] });
  person(Q, "mother", "mother", -9.2, 6.8, face(-9.2, 6.8, CLERK.x, CLERK.z), { kind: "watch", at: [CLERK.x, CLERK.z], idles: ["Sad1", "Idle"], react: ["HeadTurn"], every: [6, 10] });
  const rows = [], mats = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) rows.push([-17.8 + c * 1.9 + (r % 2) * 0.5, -2.4 + r * 2.0]);   /* three rows well short of the clerk's table */
  rows.forEach(([x, z], i) => {
    const ry = face(x, z, CLERK.x, CLERK.z);
    const mat = cyl(0.32, 0.32, 0.05, solid(0xb09a62, 1), 0, 0.025, 0, grp(), 12);   /* a straw mat to sit on */
    addTo(then, mat.parent, x, z);
    mats.push(mat.parent);
    crowd(Q, ["tk_woman", "tk_man", "tk_woman2", "tk_man2", "tk_oldman", "tk_man3"][(i + 2 * Math.floor(i / 7)) % 6], x, z, ry, { kind: "sit", seat: { top: 0.05, x, z, ry }, clips: ["SitIdle"], when: [60, 63] });
  });
  for (const [x, z, look] of [[-3.6, 10, "tk_militia"], [-3.4, 0.6, "tk_militia"], [-20.4, 9.6, "tk_militia"]]) crowd(Q, look, x, z, face(x, z, -12, 4), { kind: "watch", at: [-12, 4], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10], when: [60, 68], uniform: "militia" });
  crowd(Q, "mb_woman2", 12.4, 0.6, face(12.4, 0.6, MON.x, MON.z), { kind: "watch", at: [MON.x, MON.z], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10], when: [69, 73] });
  crowd(Q, "mb_oldman", 8.0, 0.8, face(8, 0.8, MON.x, MON.z), { kind: "watch", at: [MON.x, MON.z], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [6, 10], when: [69, 73] });
  crowd(Q, "mb_woman", 9.2, 0.6, face(9.2, 0.6, MON.x, MON.z), { kind: "watch", at: [MON.x, MON.z], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10], when: [69, 73] });
  for (const grpX of [then, now]) grpX.traverse((o) => (o.userData.noBatch = true));
  Q.enter = (stage) => {
    const nowOn = stage >= 69;
    then.visible = !nowOn;
    for (const m of mats) m.visible = stage >= 60 && stage <= 63;   /* the straw mats are there only while the people sit on them */
    now.visible = nowOn;
    Q.light = nowOn ? NOW : THEN;
    Q.view = nowOn ? { pos: [3, 2.4, 9], look: [10, 1.3, -3] } : { pos: [8, 3.0, 16], look: [2, 1.8, -6] };
    Q.beds = { sea: 0.12, wind: 0.04, ...(nowOn ? { bird: 0.1 } : { crowd: 0.04 }) };
    for (const n of Q.extras || []) {
      Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    }
  };
  /* detail: dry sea-shore grass and dust, a drawn-up canoe and nets, crates and a cart by the stores, trees and houses behind the yard (general pictures,
     docs/games/tacky/looks.md); and the park of 2026 with benches, shrubs and a flagpole */
  addTo(then, S.tufts(260, [-60, -16, 60, 12], { seed: 51, h: 0.3, tint: [1.1, 0.95, 0.6], clear: [[-20, -4.4, -4, 9.2], [-4, -8, 12, 14]] }), 0, 0);   /* by area (grassField): the 1760 shore is dirt and sand, with no grass ground under it */
  addTo(then, dugOut({ L: 5.4, beam: 0.9, depth: 0.5 }), -6.2, 15.4, 0.12, 0.5);
  addTo(then, S.cask(false), 9.4, 11.2);
  addTo(then, crate(0.7), 4.6, -4.2);
  addTo(then, crate(0.6), 5.5, -4.5, 0, 0.5);
  addTo(then, cart(2.6, 1.4), 18, -3, 0, 0.7);
  addTo(then, sack(0xa8946a), 11.4, 2.2);
  addTo(then, sack(0xa8946a), 11.9, 2.7);
  addTo(then, S.woodpile(2.2, 0.9), -22.6, 2.4, 0, Math.PI / 2);
  for (const [x, z, sd, w] of [[-32, -2, 81, 6], [-30, 6, 82, 6], [30, -10, 83, 7], [34, 2, 84, 6]]) addTo(then, wattleHouse(w, 4.4, { seed: sd }), x, z, 0, sd % 2 ? 0.4 : -0.3);
  for (const [x, z, sd] of [[-27, 7, 1], [27, 8, 2], [-26, -12, 3], [26, -13, 4]]) addTo(then, tree(8 + (sd % 3), sd + 210, sd % 2), x, z);
  scatter(Q.group, (i) => bush(i + 230, 0.8 + (i % 3) * 0.3), 18, [-60, -26, 60, 8], [[-22, -6, -3, 10], [-4, -10, 24, 12]], 53);
  const park = grp();
  for (const [x, z, ry] of [[2, 0.2, Math.PI], [14, -0.4, Math.PI], [8, -6.4, 0]]) { const b = bench(2, 0x6b4a30); b.position.set(x, 0, z); b.rotation.y = ry; park.add(b); wall(Q, x, z, 2.1, 0.6); }
  for (const [x, z, sd] of [[-2.6, -3.6, 1], [18.4, -3.4, 2], [2.6, 5.2, 3], [13.8, 5.4, 4], [9, 7.2, 5]]) { const s = bush(sd + 240, 0.8 + (sd % 3) * 0.2); s.position.set(x, 0, z); park.add(s); }
  const fp = flagpole(9);
  fp.position.set(MON.x + 6.6, 0, MON.z - 1.4);
  park.add(fp);
  wall(Q, MON.x + 6.6, MON.z - 1.4, 0.4, 0.4);
  const flag = mesh(new THREE.PlaneGeometry(1.5, 0.9), solid(0x2a2a2a, 1), MON.x + 7.4, 8.2, MON.z - 1.4, park); flutter(flag, { kind: 'flag' });   /* a plain dark cloth: the Jamaican flag has its own colours and is not guessed at */
  flag.visible = false;
  addTo(now, park, 0, 0);
  S.grassOn(now, 500, [-8, -14, 40, 4], { seed: 52, h: 0.26, tint: [0.85, 1.0, 0.6], clear: [[-3, -4, 16, 8]] });   /* on the park's lawn (grassOnGround): off the apron, the benches and the shrubs */
  return Q;
}

/* ---------- 4. Kingston (films only): the Parade near Halfway Tree, and Spring Path, 1760 ----------
   Two far views told from a distance. The Parade: a gallows twenty feet high with two iron cages (Du Simitière, an eyewitness, in Brown pp. 154-155).
   Spring Path: a stake and a fire, a wall that takes the crowd's shadows, four women with halters (Brown p. 159). Both are general pictures:
   no picture of Spring Path is known, and Du Simitière's drawing has not been seen (docs/games/tacky/looks.md). */
function cage() {
  const g = grp(),
    iron = solid(0x2a2a2c, 0.5, 0.6);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    cyl(0.018, 0.018, 1.85, iron, Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.22, g, 4);
  }
  for (const y of [0.1, 0.55, 1.0, 1.5, 1.88]) {
    const r = mesh(new THREE.TorusGeometry(0.3, 0.015, 4, 14), iron, 0, y, 0, g);
    r.rotation.x = Math.PI / 2;
    r.scale.y = 0.73;
  }
  const dark = solid(0x18161a, 1);
  cyl(0.15, 0.12, 1.3, dark, 0, 0.7, 0, g, 6);   /* a still dark shape inside, standing on the board: no face, no limbs read from the camera's distance */
  mesh(new THREE.SphereGeometry(0.1, 8, 6), dark, 0, 1.46, 0, g);
  box(0.5, 0.05, 0.4, W.WM.woodDark, 0, 0.02, 0, g);   /* the board under the feet */
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
function gallows() {
  const g = grp(),
    wood = W.WM.woodDark;
  for (const x of [-1.8, 1.8]) box(0.32, 6.2, 0.32, wood, x, 3.1, 0);
  for (const x of [-1.8, 1.8]) { const p = box(0.32, 6.2, 0.32, wood, x, 3.1, 0, g); }
  box(4.2, 0.3, 0.32, wood, 0, 6.15, 0, g);
  for (const s of [-1, 1]) { const b = box(0.18, 1.4, 0.18, wood, s * 1.1, 5.5, 0, g); b.rotation.z = s * 0.7; }
  const cages = [];
  for (const x of [-0.9, 0.9]) {
    cyl(0.01, 0.01, 1.6, solid(0x4a4a4e, 0.5, 0.7), x, 5.3, 0, g, 3);
    const c = cage();
    c.position.set(x, 2.55, 0);
    g.add(c);
    c.traverse((o) => (o.userData.noAudit = true));   /* the shapes hung inside the cages hang from the gallows by design */
    cages.push(c);
  }
  g.userData.cages = cages;
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
function shadowWall(w = 26, h = 9.8) {
  /* a clear canvas laid over the wall: a faint warm wash low down and tall, soft, dark shadows of the standing crowd (nothing solid) */
  const tex = cv(1024, 384, (x, W, H) => {
    x.clearRect(0, 0, W, H);
    const gr = x.createRadialGradient(W / 2, H, 10, W / 2, H, W * 0.5);
    gr.addColorStop(0, "rgba(255,150,60,0.42)");
    gr.addColorStop(0.5, "rgba(220,110,40,0.18)");
    gr.addColorStop(1, "rgba(200,90,30,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, W, H);
    /* the crowd's shadows: people drawn as figures (head, neck, shoulders, arms, skirt or legs, hats, head-wraps, a child, a raised arm), two rows: the far row smaller and fainter */
    const r = rng(5);
    const ell = (cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); x.fill(); };
    const poly = (pts) => { x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
    const fig = (cx, base, h, kind, flip) => {
      const f = flip ? -1 : 1, P = (dx, dy) => [cx + dx * h * f, base - dy * h];
      /* head, neck, shoulders */
      const head = kind === 3 ? 0.13 : 0.085;
      ell(cx, base - h * (1 - head * 0.9), h * head * 0.74, h * head, 0.06 * f);
      poly([P(-0.03, 0.84), P(0.03, 0.84), P(0.035, 0.78), P(-0.035, 0.78)]);
      if (kind === 0 || kind === 6 || kind === 4) {   /* a man: shoulders, a jacket body, two legs, arms hanging (or one raised) */
        poly([P(-0.15, 0.78), P(0.15, 0.78), P(0.17, 0.62), P(0.12, 0.5), P(-0.12, 0.5), P(-0.17, 0.62)]);
        poly([P(-0.12, 0.52), P(-0.02, 0.52), P(-0.05, 0), P(-0.14, 0)]);
        poly([P(0.02, 0.52), P(0.12, 0.52), P(0.14, 0), P(0.05, 0)]);
        if (kind === 4) poly([P(0.13, 0.76), P(0.19, 0.74), P(0.34, 1.0), P(0.3, 1.04)]);
        else poly([P(0.14, 0.76), P(0.19, 0.7), P(0.2, 0.46), P(0.15, 0.46)]);
        poly([P(-0.14, 0.76), P(-0.19, 0.7), P(-0.2, 0.46), P(-0.15, 0.46)]);
        if (kind === 0) { ell(cx, base - h * 0.965, h * 0.15, h * 0.022); poly([P(-0.07, 0.96), P(-0.06, 1.03), P(0.06, 1.03), P(0.07, 0.96)]); }   /* a hat with a brim */
      } else if (kind === 3) {   /* a child, half the height */
        poly([P(-0.12, 0.72), P(0.12, 0.72), P(0.14, 0.4), P(-0.14, 0.4)]);
        poly([P(-0.1, 0.42), P(-0.01, 0.42), P(-0.03, 0), P(-0.1, 0)]);
        poly([P(0.01, 0.42), P(0.1, 0.42), P(0.1, 0), P(0.03, 0)]);
      } else {   /* a woman: shoulders, a bodice, a long skirt that widens to the ground */
        poly([P(-0.13, 0.78), P(0.13, 0.78), P(0.14, 0.62), P(0.1, 0.5), P(0.2, 0), P(-0.2, 0), P(-0.1, 0.5), P(-0.14, 0.62)]);
        if (kind === 2) { poly([P(-0.13, 0.76), P(-0.17, 0.66), P(-0.04, 0.8), P(-0.02, 0.84), P(-0.06, 0.86), P(-0.15, 0.7)]); poly([P(0.13, 0.76), P(0.17, 0.66), P(0.04, 0.8), P(0.02, 0.84), P(0.06, 0.86), P(0.15, 0.7)]); }   /* hands to the face */
        else { poly([P(0.13, 0.76), P(0.18, 0.7), P(0.17, 0.5), P(0.13, 0.52)]); poly([P(-0.13, 0.76), P(-0.18, 0.7), P(-0.17, 0.5), P(-0.13, 0.52)]); }
        if (kind === 5) ell(...P(0.16, 0.6), h * 0.06, h * 0.09);   /* a baby on the hip */
        ell(cx - f * h * 0.03, base - h * 0.985, h * 0.055, h * 0.045);   /* the head-wrap and its knot */
        ell(cx - f * h * 0.07, base - h * 1.0, h * 0.025, h * 0.03);
      }
    };
    const rows = [[22, 0.62, 0.26, 12], [18, 1.0, 0.62, 4]];   /* [count, size, darkness, blur] */
    for (const [n, sz, dark, blur] of rows) {
      x.filter = `blur(${blur * 0.45 + 0.6}px)`;
      x.fillStyle = `rgba(8,5,4,${dark})`;
      for (let i = 0; i < n; i++) {
        const cx = 30 + (i / (n - 1)) * (W - 60) + (r() - 0.5) * 36,
          kind = [0, 1, 2, 6, 5, 4, 1, 3, 0, 2][Math.floor(r() * 10)],
          hh = (kind === 3 ? 0.55 : 1) * (250 * sz) * (0.85 + r() * 0.3);
        fig(cx, H + 2, hh, kind, r() < 0.5);
      }
    }
    x.filter = "none";
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.userData.noBatch = true;
  m.userData.noAudit = true;
  return m;
}
function kingston() {
  const Q = base("kingston", [-3, -3, 3, 3], [0, 0, 0]);
  Q.floor = "sand";
  Q.beds = { wind: 0.05, crowd: 0.03 };
  Q.ridges = "kingston";
  const DAY = { top: 0x80aed0, hor: 0xe8d8b8, fog: [0xd8d4bc, 90, 520], sun: [0xfff0c8, 2.5, 30, 60, 20], hemi: [0xfff2d8, 0x8a8a62, 2.5], ridge: 0x34603a },
    DUSK = { top: 0x3a4468, hor: 0xe89a64, stars: 0.3, fog: [0x5a4a46, 40, 300], sun: [0xff9060, 0.8, 60, 8, 20], hemi: [0x8a7a8a, 0x2a221e, 1.2], fill: 1.4, ridge: 0x1a2220, haze: 0x6a4a40, glow: 0.5 },
    NIGHT = { top: 0x0c1220, hor: 0x2a3040, stars: 1, fog: [0x141a24, 30, 240], sun: [0x8aa0c8, 0.4, -20, 60, 30], hemi: [0x4a5878, 0x1a1a1e, 0.9], fill: 1.6, ridge: 0x10161c, haze: 0x1a2030, glow: 0.4 };
  Q.light = DAY;
  Q.view = { pos: [0, 4, 30], look: [0, 4, 0] };
  ground(Q, std(T.dirt([60, 60], [176, 160, 124])), 700);
  strip(Q, 90, 60, std(T.dirt([12, 8], [184, 166, 130])), 0, 0, 0.008);   /* the open parade ground */
  /* the Parade: the gallows at the middle, a ring of people standing quietly, a small militia post beside it (the camera does not go to it) */
  const gal = add(Q, gallows(), 0, 0);
  const LOOKS6 = ["tk_man", "tk_woman", "tk_man2", "tk_woman2", "tk_woman3", "tk_oldman"];
  const ring = (cx, cz, n, r0, r1, when, seed, from = 0, span2 = Math.PI * 2) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const a = from + (i / n) * span2 + (r() - 0.5) * 0.12,
        rad = r0 + ((i * 0.618) % 1) * (r1 - r0),
        x = cx + Math.cos(a) * rad,
        z = cz + Math.sin(a) * rad;
      crowd(Q, LOOKS6[i % 6], x, z, face(x, z, cx, cz), { kind: "watch", at: [cx, cz], idles: ["IdleM", "Idle"], react: ["HeadTurn"], every: [7, 12], when });
    }
  };
  ring(0, 0, 30, 6, 10.5, [65, 65], 3);
  const post = grp();
  box(3.4, 2.4, 2.8, solid(0xa89c80, 1), 0, 1.2, 0, post);
  box(3.8, 0.3, 3.2, solid(0x5a4a3a, 1), 0, 2.55, 0, post);
  add(Q, post, 16, 0, -4);
  add(Q, cottonTreeFar(), -22, -12);
  /* Spring Path, a June evening: the stake and its fire at (-30, 40), a wall behind with the crowd's shadows, a crowd round, four women with halters */
  const SP = { x: -30, z: 40 };
  strip(Q, 40, 30, std(T.dirt([6, 4], [170, 150, 112])), SP.x, SP.z, 0.01);
  const stake = grp();
  cyl(0.1, 0.12, 3.2, W.WM.woodDark, 0, 1.6, 0, stake, 6).userData.noAudit = true;   /* the stake stands in its logs */
  /* the fire (hearthFire, below) is the heap of logs round the foot of the stake */
  add(Q, stake, SP.x, SP.z);
  const fire = hearthFire({ s: 3.4 });
  fire.position.set(SP.x, 0, SP.z);
  fire.userData.noBatch = true;
  Q.group.add(fire);
  const pool = firePool(fire, { intensity: 0, distance: 34, y: 1.4 });
  const wallPlane = shadowWall();
  wallPlane.position.set(SP.x, 4.9, SP.z + 14);
  wallPlane.rotation.y = Math.PI;
  Q.group.add(wallPlane);
  add(Q, S.gardenWall(28, 9.8), SP.x, SP.z + 14.3);
  ring(SP.x, SP.z, 34, 6, 11, [67, 67], 8, -Math.PI * 0.05, Math.PI * 1.1);
  const silh = grp();
  const bl = solid(0x0a0808, 1);
  cyl(0.14, 0.12, 1.3, bl, 0, 1.3, 0, silh);
  mesh(new THREE.SphereGeometry(0.11, 8, 6), bl, 0, 2.05, 0, silh);
  silh.position.set(SP.x, 0, SP.z + 0.3);
  silh.visible = false;
  Q.group.add(silh);
  /* smoke from the fire, climbing into the night sky the last shot rises to ("The camera goes up, to the smoke and the first stars") */
  const fireSmoke = add(Q, dyn(S.smoke(16, { rise: 10, spread: 1.1, size: 1.5, tint: 0x5e5852, opacity: 0.26 })), SP.x, SP.z, 2.4);
  Q.tickers.push((t) => fireSmoke.userData.tick(t));
  const fireA = (k) => { fire.userData.setLevel(k); pool.userData.base = 11 * k; wallPlane.material.opacity = Math.min(1, k * 1.2); silh.visible = k > 0.25; fireSmoke.visible = k > 0.15; };
  fireA(0);
  /* four women, led forward, each with a halter (a thin rope ring at the neck) */
  for (let i = 0; i < 4; i++) crowd(Q, i % 2 ? "tk_woman2" : "tk_woman", SP.x - 6 + i * 1.5, SP.z - 12, 0, { kind: "watch", at: [0, 0], idles: ["Sad1"], react: [], every: [8, 12], when: [67, 67], film: "spring", fi: i });
  const ropes = [0, 1, 2, 3].map(() => { const r = mesh(new THREE.TorusGeometry(0.1, 0.012, 4, 10), solid(0x8a7656, 1), 0, 1.45, 0, Q.group); r.rotation.x = Math.PI / 2; r.visible = false; r.userData.noBatch = true; return r; });
  Q.films.parade = (t) => {
    const night = t >= 21;
    const L = t < 0 ? DAY : night ? NIGHT : DAY;
    if (Q.light !== L) { Q.light = L; Q.relight?.(); }
    gal.userData.cages?.forEach((c, i) => (c.rotation.z = Math.sin(Math.max(0, t) * 0.6 + i) * 0.03));
  };
  Q.films.spring = (t) => {
    const L = t < 0 ? DAY : t < 21 ? DUSK : NIGHT;   /* night falls at the cut to the fire (21 s): changed in mid-glide, the light jumped from sunset orange to grey */
    if (Q.light !== L) { Q.light = L; Q.relight?.(); }
    const k = t < 21 ? 0 : Math.min(1, (t - 21) / 5);   /* lit with its caption, "A fire is lit" (it burned from the first frame: the fire had no setLevel) */
    fireA(t < 0 ? 0 : t > 36 ? 0.8 : k);
    const w = [...(Q.extras || [])].filter((e) => e.film === "spring").sort((a, b) => a.fi - b.fi);
    w.forEach((n, i) => {
      if (t < 0) { n.amb.held = false; ropes[i].visible = false; return; }
      n.amb.held = true;
      const kk = Math.max(0, Math.min(1, (t - 14 - i * 0.4) / 5)),   /* led forward slowly under their caption (14 s), one behind another */
        x = SP.x - 6 + i * 1.5, z = SP.z - 12 + kk * 7;
      n.x = x; n.z = z;
      n.m.position.set(x, 0, z);
      n.m.rotation.y = 0;
      const clip = kk > 0 && kk < 1 ? "SadWalk" : "Sad1";
      if (n.clipNow !== clip) { n.clipNow = clip; n.ctl.play(clip); }
      ropes[i].visible = t > 13;
      ropes[i].position.set(x, 1.43, z);
    });
  };
  Q.enter = () => { Q.light = DAY; };
  /* detail: houses and trees far round the Parade (stand-ins: no view of Kingston's edge in 1760 is known), dust and sparse dry grass, a drover's track, a mule and cart,
     a well-worn rut where carts turn, trees and a house beyond the wall at Spring Path */
  for (const [x, z, sd, w, ry] of [[-52, -36, 61, 7, 0.3], [-40, -48, 62, 8, -0.2], [-18, -58, 63, 6, 0.1], [14, -56, 64, 7, -0.4], [42, -46, 65, 8, 0.2], [58, -22, 66, 6, 1.4], [60, 12, 67, 7, 1.6], [52, 38, 68, 8, 2.9], [-58, -6, 69, 7, -1.5], [-56, 22, 70, 6, -1.7]]) {
    const h = sd % 2 ? S.lowHouse(w, { h: 3.2, d: 5.2, rgb: [196 - (sd % 5) * 6, 180 - (sd % 5) * 6, 144], door: 1, seed: sd }) : wattleHouse(w, 4.6, { seed: sd });
    add(Q, h, x, z, 0, ry);
  }
  for (const [x, z, sd] of [[-30, -30, 1], [-64, -20, 2], [30, -36, 3], [48, -10, 4], [40, 26, 5], [-46, 14, 6], [-36, 34, 7], [-70, 6, 8]]) add(Q, tree(8 + (sd % 4), sd + 150, sd % 2), x, z);
  for (const [x, z, sd] of [[-22, -40, 11], [24, -44, 12], [54, 4, 13], [-50, -22, 14], [-50, 30, 15], [66, -6, 16]]) add(Q, palm(9 + (sd % 3), sd), x, z);
  scatter(Q.group, (i) => bush(i + 170, 0.8 + (i % 3) * 0.3), 40, [-80, -64, 80, 50], [[-30, -22, 30, 22], [-52, 24, 8, 58]], 61);
  add(Q, S.tufts(900, [-80, -62, 80, 64], { seed: 31, h: 0.34, tint: [1.15, 0.92, 0.55], clear: [[-48, 18, 6, 62], [-20, -20, 20, 20]] }));   /* by area (grassField): Kingston's ground is dirt, with no grass ground under it */
  for (const [x, z, rx, rz, sd] of [[-8, 14, 5, 3, 1], [12, -12, 6, 3.4, 2], [-14, -9, 4.6, 2.6, 3], [20, 12, 5, 3.4, 4]]) add(Q, S.patch(rx, rz, std(T.dirt([2, 2], [166, 148, 114]), 1), sd, 0.022), x, z);   /* 2.2 cm up: at 1 cm it was 6 mm over the Parade ground and flickered */
  add(Q, cart(2.6, 1.4), 32, 8, 0, 0.5);
  add(Q, mule(), 34.6, 6.9, 0, 0.5);
  add(Q, barrel(), 30.2, 9.6);
  add(Q, S.woodpile(2.4, 1.0), -33, -16, 0, 0.3);
  add(Q, S.grassStack(1.3), 36, -10);
  /* Spring Path: the sides, so the wall does not stand alone in the dark */
  for (const [x, z, sd] of [[SP.x - 18, SP.z + 6, 1], [SP.x + 18, SP.z + 8, 2], [SP.x - 14, SP.z + 20, 3], [SP.x + 12, SP.z + 22, 4]]) add(Q, tree(9 + (sd % 3), sd + 190, sd % 2), x, z);
  for (const [x, z, sd] of [[SP.x - 22, SP.z - 6, 5], [SP.x + 22, SP.z - 4, 6]]) add(Q, palm(10, sd + 200), x, z);
  add(Q, S.tufts(360, [SP.x - 30, SP.z - 20, SP.x + 30, SP.z + 14], { seed: 41, h: 0.3, tint: [1.1, 0.9, 0.55], clear: [[SP.x - 3, SP.z - 3, SP.x + 3, SP.z + 3]] }));   /* by area (grassField): Kingston's ground is dirt, with no grass ground under it */
  for (const [x, z, sd] of [[SP.x - 21, SP.z + 12, 71], [SP.x + 22, SP.z + 13, 72]]) add(Q, S.lowHouse(7, { h: 3.3, d: 5, rgb: [190, 172, 140], door: 1, seed: sd }), x, z, 0, 3.14);
  return Q;
}
function cottonTreeFar() {
  const g = grp();
  g.add(tree(14, 77, 1));
  g.scale.setScalar(1.6);
  return g;
}

const builders = { frontier, hills: hillsPlace, port, kingston };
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
