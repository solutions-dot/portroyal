/* Kemp's Hill, 1694: the three places. Built from the engine and the shared scenery; people are the stand-in bodies of the shell (docs/games/kemps-hill/looks.md lists every stand-in). Rule 4: no blood, no wound, no close body. */
import { filmCollapse, scorch } from "../../../engine/collapse.js";
import * as THREE from "three";
import { windHang } from "../../../engine/rope-wind.js";
import { flutter } from "../../../engine/cloth-wind.js";
import { hillRange } from "../../../engine/hills.js";
import { makeDoor } from "../../../engine/door.js";
import { shutterWindow } from "../../../engine/house-detail.js";
import { T, std, solid, flat, mesh, box, cyl, plane, grp, rng, batchStatic, cv } from "./gfx.js";
import { tree, palm, bush, mule, cart, barrel, scatter, surveyPole, sack, crate, marketBasket, banana, hamper, bucket, yamBasket, bananaBunch, } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import * as S from "./scenery.js";
import { TASKS } from "./steps.js";
import { flock as roostFlock, fireflies } from "../../../engine/life.js";   /* birds going to roost, fireflies over the grass at dusk */
import { blaze } from "../../../engine/blaze.js";
import { hen } from "../../../engine/animals.js";
import { dugOut, waterRing } from "../../../engine/boats.js";
import { cannon as cannon_ } from "../../../engine/cannon.js";
import { holdShaft } from "../../../engine/oarhands.js";
import { horse, cow, COATS } from "../../../engine/beasts.js";
import { hearthFire, firePool } from "../../../engine/flame.js";
import { createSea } from "../../../engine/sea.js";
import { landscape, ribbon, plantTrees, spotsOn, sm } from "../../../engine/landscape.js";
import { fbm } from "../../../engine/ridges.js";
import { groundTex } from "../../../engine/ground.js";
import * as C from "./clarendon.js";
import { frenchShip } from "./ships1694.js";   /* the 1694 French ships: vaisseau, fregate, flute, barque (sources in docs/games/kemps-hill/looks.md) */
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
  grass: [],
});
/* a thing the story shows or hides by step: kept out of the merge (mergePlace), so hiding it works */
const FALL_CLIP = "StumbleBack";   /* a man hit by a volley stumbles back and goes down, at a distance and without blood (Tacky's line, owner, 9 December 2026) */
const dyn = (o) => (o.traverse((c) => (c.userData.noBatch = true)), o);
function add(Q, o, x = 0, z = 0, y = 0, ry = 0) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  Q.group.add(o);
  return o;
}
/* grass on the place's grass ground (scenery.js tufts, engine grassOnGround): kept until the place is built, then grown by buildPlace, so it finds the
   ground and keeps off what stands on it */
function growGrass(Q, n, area, opts) {
  Q.grass.push([n, area, opts]);
}
function wall(Q, x, z, w, d) {
  Q.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
/* a solid thing: add it and its walking wall (w along x, d along z before turning; quarter turns swap them) */
/* one way every film moves a person (frontier and hills): set where they stand, play the clip, and pace a Walk or Run to the ground speed they really move at, so the feet do not slide */
function stepPlace(n, x, z, ry, clip, speed, y = 0) {
  n.x = x;
  n.z = z;
  n.m.position.set(x, y, z);
  n.ground = y;
  n.m.userData.ground = y;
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

/* ---------- light, and the shared helpers for the camera scenes ---------- */
const DAY = { top: 0x86b4cc, hor: 0xeadcb8, fog: [0xdcd8c0, 80, 460], sun: [0xfff0c8, 2.5, -30, 60, 24], hemi: [0xfff4dc, 0x8a8a62, 2.5], ridge: 0x3a6a34 },
  HAZE = { top: 0x8aa8b4, hor: 0xe4cfa0, fog: [0xcfc2a4, 60, 340], sun: [0xffe0a8, 2.2, 40, 50, 20], hemi: [0xfff0d4, 0x7a7a5c, 2.3], ridge: 0x3a5a30, haze: 0xb8a888, glow: 0.2 },
  DUSK = { top: 0x5a6a98, hor: 0xf0b078, stars: 0.2, fog: [0xd0b49a, 60, 380], sun: [0xffb070, 1.6, -50, 14, 20], hemi: [0xf0d4c0, 0x6a5a4c, 1.7], fill: 0.8, ridge: 0x2a4630, haze: 0xb08a78, glow: 0.7 },
  NIGHT = { top: 0x0c1220, hor: 0x2a3040, stars: 1, fog: [0x141a24, 30, 220], sun: [0xa8c0ee, 1.5, -20, 60, 30], hemi: [0x7488b8, 0x2a2a30, 1.9], fill: 2.6, ridge: 0x10161c, haze: 0x1a2030, glow: 0.4 },
  DAWN = { top: 0x39486a, hor: 0xe7a36a, stars: 0.12, fog: [0xb89a86, 50, 420], sun: [0xffb070, 1.3, 60, 12, 40], hemi: [0xd9c4c8, 0x6a5a4c, 1.9], fill: 1.6, ridge: 0x2a3a30, haze: 0xa89090, glow: 0.55 },
  GREY = { top: 0x8a96a0, hor: 0xcfc8b4, fog: [0xc4c0b0, 40, 300], sun: [0xe8dcc0, 1.5, 40, 40, -20], hemi: [0xe0dccc, 0x6a6a58, 2.2], ridge: 0x4a5a46, haze: 0xb0aca0 },
  BURN = { noDisc: true, top: 0x2a1c28, hor: 0xc8602c, stars: 0.3, fog: [0x4a2c24, 30, 260], sun: [0xff9a50, 1.2, 10, 8, 60], hemi: [0xd89c78, 0x3a2a24, 1.8], fill: 1.9, ridge: 0x1e1814, haze: 0x6a3a2a, glow: 0.9 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const i2 = (x) => (x < 16 ? "tk_man2" : "tk_man3");
/* A gun going off, for a camera scene: a flash that dies in a third of a second and a drift of grey powder smoke. Nothing flies and nobody is hit (rule 4). shots: [{ t0, at: () => Vector3, size, dir: [x, z] }] */
function gunFx(Q, shots) {
  const g = grp();
  g.visible = false;
  Q.group.add(g);
  const soft = cv(64, 64, (x, W, H) => {
    const gr = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, W, H);
  });
  const spr = (color, add) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.userData.noBatch = true;
    m.userData.noAudit = true;
    g.add(m);
    return m;
  };
  const items = shots.map((sh) => ({ sh, flash: spr(0xffc860, true), puffs: Array.from({ length: 6 }, () => spr(0xd2cdc2, false)), p: new THREE.Vector3(), fired: false }));
  return (t) => {
    g.visible = t >= 0;
    for (const it of items) {
      const dt = t - it.sh.t0, size = it.sh.size || 1, show = dt >= 0 && dt < 7, all = [it.flash, ...it.puffs];
      for (const o of all) o.visible = show;
      if (!show) { it.fired = false; continue; }
      if (!it.fired) { it.p.copy(it.sh.at()); it.fired = true; }
      const [dx, dz] = it.sh.dir || [0, 0], f = Math.max(0, 1 - dt / 0.3);
      it.flash.position.copy(it.p);
      it.flash.scale.setScalar(size * (1.6 + dt * 6));
      it.flash.material.opacity = f;
      it.puffs.forEach((m, i) => {
        const a = i * 2.4 + 0.7, d = Math.max(0, dt - i * 0.05), spread = d * (0.25 + (i % 4) * 0.08);
        m.position.set(it.p.x + dx * d * 1.1 + Math.cos(a) * spread * size, it.p.y + 0.1 + d * (0.2 + (i % 3) * 0.08), it.p.z + dz * d * 1.1 + Math.sin(a) * spread * size);
        m.scale.setScalar(Math.min(size * 3.4, size * (0.8 + d * 0.9)));
        m.material.opacity = Math.max(0, 0.4 * Math.min(1, d * 5) * (1 - d / 6));
      });
    }
  };
}
/* The people a camera scene moves. cast(): background people with a list of keys each, [t, x, z, clip, option, facing]; option "x" hides them, "fall" is a stumble that ends lying
   still (no blood, nobody is hurt close up), "lie" is lying still. runTrack() moves one person to time t through the shared mover stepPlace, so a walker's feet never slide. */
/* fitKeys(): no track may ask a walker or runner to cover ground faster than its clip can carry (?test=slide: "they are just sliding along").
   A too-fast move is given the time it needs: a move that ends the person's part in the film (what follows is only a hide) is stretched later; any other is
   begun earlier (the keys before it move earlier together, down to t = 0). A move made in an in-place clip becomes a walk. */
const CAP = { Run: 2.6, Walk: 1.8 };
function fitKeys(keys) {
  const k = keys.map((a) => a.slice());
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1], d = Math.hypot(b[1] - a[1], b[2] - a[2]);
    if (d < 0.05 || a[4] === "x" || a[4] === "lie") continue;
    if (!/Run|Walk/.test(a[3])) a[3] = /Rifle/.test(a[3]) || /Fire/.test(a[3]) ? "RifleWalk" : "Walk";
    const need = d / (/Run/.test(a[3]) ? CAP.Run : CAP.Walk), dt = b[0] - a[0];
    if (dt >= need) continue;
    const delta = need - dt, terminal = k.slice(i + 2).every((c) => c[4] === "x");
    if (terminal) { for (let j = i + 1; j < k.length; j++) k[j][0] += delta; }
    else { const early = Math.min(delta, k[0][0]); for (let j = 0; j <= i; j++) k[j][0] -= early; for (let j = i + 1; j < k.length; j++) k[j][0] += delta - early; }
  }
  return k;
}
function cast(Q, film, when, defs) {
  defs.forEach((d) => { d.keys = fitKeys(d.keys); });
  Q.tracks = Q.tracks || {};
  Q.tracks[film] = defs.map((d) => d.keys);
  defs.forEach((d, i) => {
    const life = { kind: "watch", at: [0, 0], idles: ["IdleM"], react: [], every: [8, 12] };
    if (d.held) life.held = d.held;
    crowd(Q, d.look, d.keys[0][1], d.keys[0][2], 0, life, { when, film, fi: i });
  });
}
function lie(n, x, z, ry, y = 0) {
  n.m.rotation.order = "YXZ";
  n.m.rotation.set(-Math.PI / 2, ry, 0);
  n.m.position.set(x, y + 0.14, z);
  n.x = x;
  n.z = z;
  n.lying = true;
  if (n.clipNow !== "IdleM") { n.clipNow = "IdleM"; n.ctl.play("IdleM"); }
}
function unlie(n) {
  if (!n.lying) return;
  n.lying = false;
  n.m.rotation.set(0, n.m.rotation.y, 0);
  n.m.position.y = 0;
}
function runTrack(n, keys, t, groundAt = null) {   /* groundAt(x, z): the place's land, so a walker on a rise is not sunk in it (Kemp's Hill, 13 December 2026: the French leaving Carlisle showed only their muskets above the road) */
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)],
    u = b === a ? 0 : clamp((t - a[0]) / (b[0] - a[0])),
    x = a[1] + (b[1] - a[1]) * u,
    z = a[2] + (b[2] - a[2]) * u,
    moving = b !== a && Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.05,
    ry = moving ? Math.atan2(b[1] - a[1], b[2] - a[2]) : a[5] ?? n.fry ?? 0,
    opt = a[4];
  n.fry = ry;
  n.m.visible = opt !== "x" && t >= keys[0][0];
  if (opt === "x") return;
  const y = groundAt ? groundAt(x, z) : 0;
  if (opt === "lie" || (opt === "fall" && t > a[0] + 1.2)) { lie(n, x, z, ry, y); return; }
  unlie(n);
  if (opt === "fall") {
    if (!n.fallen) { n.fallen = true; n.ctl.cue(FALL_CLIP, true); }   /* a body animation cue, not a sound */
    n.x = x; n.z = z;
    n.m.position.set(x, y, z);
    n.m.rotation.y = ry;
    return;
  }
  n.fallen = false;
  stepPlace(n, x, z, ry, a[3] || "IdleM", moving ? undefined : 0, y);
}
/* the film function for a cast: Q.films[film](t). t < 0 puts everyone back; extra(t) is the place's own part (guns, light, boats) */
function film(Q, name, extra) {
  Q.films[name] = (t) => {
    const men = [...(Q.extras || [])].filter((e) => e.film === name).sort((a, b) => a.fi - b.fi);
    for (const n of men) {
      if (t < 0) { n.amb.held = false; Q.life?.pin(n, false); unlie(n); n.fallen = false; continue; }
      n.amb.held = true;
      Q.life?.pin(n, true);   /* a film walker is drawn in full however far from the player it is (engine/ambient.js levels: the film's camera is not where the player stands) */
      runTrack(n, Q.tracks[name][n.fi], t, Q.groundAt);
    }
    extra?.(t);
  };
}
/* the people of a camera scene are placed by hand: find them by id for a step */
const placeAt = (Q, id, x, z, tx, tz) => {
  const n = Q.people?.find((p) => p.id === id);
  if (!n) return;
  n.x = x;
  n.z = z;
  n.m.position.set(x, 0, z);
  n.m.rotation.y = face(x, z, tx, tz);
  if (n.amb?.spec) n.amb.spec.at = [tx, tz];
};
const watch = (at, idle = "Idle") => ({ kind: "watch", at, idles: [idle], react: ["HeadTurn"], every: [5, 9] });
const stillWatch = (at, idle = "IdleM") => ({ kind: "watch", at, idles: [idle], react: [], every: [8, 12] });

/* ---------- 1. Mr Hubbard's yard and brick house, Clarendon (id "yard") ----------
   The record names the owner only as Mr Hubbard and says his house was "garrisoned with twenty men and well provisioned" (Cundall, from Beeston); a writer of 1828 says the
   brick house stood with shot visible in its walls, near a cotton tree on the road from the Alley to Carlisle Bay. No plan or picture is known: the house, the yard and the
   quarters are a general picture (docs/games/kemps-hill/looks.md). The French come up the road from the south (+z); north is -z. */
const ROAD_X = 16;
function yard() {
  const Q = base("yard", [-25, -21, 25, 17], [0, 14, Math.PI]);
  Q.floor = "sand";
  Q.beds = { wind: 0.05, bird: 0.1, fire: 0.03 };
  Q.ridges = "yard";
  Q.light = DUSK;
  Q.view = { pos: [-16, 2.6, 12], look: [2, 1.8, -4] };
  /* the land: level in the yard, then low dry hills to the north and east and a long fall south to the plain and the bay at Carlisle. Red laterite earth shows through the grass. */
  const HY = (x, z) => {
    const dout = Math.max(Math.abs(x) - 30, z - 24, -(z + 24), 0), w = sm(0, 40, dout);
    let y = -8 * sm(60, 170, z) + 30 * (1 - sm(-150, -24, z)) + 11 * sm(34, 130, Math.abs(x)) * (1 - 0.5 * sm(-20, 80, z));
    y += w * (fbm(x * 0.02, z * 0.02, 4, 7) - 0.5) * 13 * (1 - 0.5 * sm(40, 120, z)) + w * (fbm(x * 0.08, z * 0.08, 3, 2) - 0.5) * 2.6;
    return y;
  };
  Q.groundAt = HY;   /* film walkers stand on it (runTrack) */
  const toneY = (x, z, y) => {
    const n = fbm(x * 0.03, z * 0.03, 3, 5), v = 0.86 + 0.34 * n, red = sm(0.5, 0.64, fbm(x * 0.014, z * 0.014, 2, 21));
    let c = [v * (1 + 0.2 * red), v * (1 - 0.32 * red), v * (1 - 0.42 * red)];
    const wood = sm(0.5, 0.62, fbm(x * 0.02 + 40, z * 0.02, 3, 31)) * sm(30, 60, Math.max(Math.abs(x) - 30, -(z + 24), 0) + 30);
    c = [c[0] * (1 - 0.34 * wood), c[1] * (1 - 0.12 * wood), c[2] * (1 - 0.4 * wood)];
    return y > -400 ? c : c;
  };
  landscape(Q.group, { x0: -300, z0: -240, x1: 300, z1: 300, cell: 4, h: HY, color: toneY, map: groundTex("grass", [120, 110], [150, 134, 80]) });
  /* the yard: packed red earth worn pale along the paths people walk, dark and damp by the fire and the well, dry grass creeping in at the edges and in patches,
     scattered stones and cane trash. One mesh with colour in its vertices, flat to the foot (the people's feet stay on it). */
  {
    const X0 = -19, X1 = 19, Z0 = -14, Z1 = 14, C = 0.5, nx = Math.round((X1 - X0) / C), nz = Math.round((Z1 - Z0) / C), pos = [], col = [], uv = [], idx = [];
    const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
    const PATHS = [[-9, 4, 4.1, -2], [4.1, -2, 16, 0], [-13, 8.6, -9, 4], [-9, 4, -19, -4], [-9, 4, -9, -12], [4.1, -2, 8, 8], [-1, -2, 4.1, -2]];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = X0 + i * C, z = Z0 + j * C;
      pos.push(x, 0, z); uv.push(x / 6, z / 6);
      const n = fbm(x * 0.22, z * 0.22, 3, 41), m = fbm(x * 0.9, z * 0.9, 2, 43);
      let path = 0; for (const [ax, az, bx, bz] of PATHS) path = Math.max(path, 1 - sm(0.5, 2.2, segD(x, z, ax, az, bx, bz)));
      const edge = sm(0, 9, Math.min(x - X0, X1 - x, z - Z0, Z1 - z)), grass = (1 - edge) * 0.85 + sm(0.5, 0.64, fbm(x * 0.12 + 9, z * 0.12, 3, 47)) * 0.85;
      const damp = Math.max(1 - sm(0.6, 3.2, Math.hypot(x + 9, z - 4)), 1 - sm(0.4, 2.2, Math.hypot(x + 13, z - 8.6)));
      let r = 0.78 + 0.62 * n + 0.14 * m, g = r * 0.92, b = r * 0.84;
      r *= 1 + 0.18 * path; g *= 1 + 0.32 * path; b *= 1 + 0.42 * path;
      r *= 1 - 0.26 * damp; g *= 1 - 0.28 * damp; b *= 1 - 0.2 * damp;
      const gw = Math.min(1, grass * (1 - path * 0.9));
      r = r * (1 - gw) + 0.62 * gw * (0.9 + 0.2 * m); g = g * (1 - gw) + 0.8 * gw * (0.9 + 0.2 * m); b = b * (1 - gw) + 0.36 * gw;
      col.push(r, g, b);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const mat = std(T.dirt([1, 1], [182, 124, 90])); mat.vertexColors = true;
    const yg = new THREE.Mesh(geo, mat); yg.position.y = 0.008; yg.name = "terrain"; yg.receiveShadow = true; Q.group.add(yg);
    add(Q, S.tuftsFlat(90, [X0 + 1, Z0 + 1, X1 - 1, Z1 - 1], { seed: 83, h: 0.28, tint: [1.9, 1.7, 0.95], clear: [[-14, -10, 14, 8]] }));   /* on the yard's dirt, not grass ground: grassField (scenery.js tuftsFlat) */
  }
  ribbon(Q.group, HY, [[ROAD_X, -200], [ROAD_X + 1.5, -90], [ROAD_X, -24], [ROAD_X, 30], [ROAD_X - 1, 100], [ROAD_X - 3, 200]], 3.4, std(T.dirt([1, 1], DUST)), { lift: 0.02, uvLen: 5 });   /* the road to Carlisle Bay (south) and the Alley (north) */
  {
    const off = (x, z) => Math.max(Math.abs(x) - 34, z - 28, -(z + 26)) > 0 && Math.abs(x - ROAD_X) > 4 && Math.hypot(x - 46, z + 9) > 9;   /* and not on the burnt works of the count film (RX, RZ below) */
    const dry = 0xc4cf8c;
    plantTrees(Q.group, { kind: "broad", h: 7.5, seed: 3, tint: dry, spots: spotsOn(190, [-230, -200, 230, 200], 31, (x, z) => off(x, z) && fbm(x * 0.02 + 40, z * 0.02, 3, 31) > 0.46, { h: HY }) });
    plantTrees(Q.group, { kind: "broad", h: 5.2, seed: 8, tint: 0xd2d896, spots: spotsOn(120, [-160, -120, 160, 120], 32, off, { h: HY }) });
    plantTrees(Q.group, { kind: "bush", h: 1.6, seed: 5, tint: 0xc8c880, spots: spotsOn(240, [-100, -70, 100, 70], 33, (x, z) => (off(x, z) || (Math.abs(x) > 27 && Math.abs(x) < 36 && Math.hypot(x - 46, z + 9) > 9)) && !(Math.abs(x - 12) < 9 && z > 8 && z < 110), { h: HY }) });   /* the road's sight line to the south stays clear (the film "burns", the loophole look, the attack) */
    plantTrees(Q.group, { kind: "cotton", h: 17, seed: 4, spots: spotsOn(6, [-130, -110, 130, 80], 34, off, { h: HY }), far: 90, cell: 120 });
    /* logwood hedges along the east and west edges of the yard: a living fence of thorny bush */
    plantTrees(Q.group, { kind: "bush", h: 1.9, seed: 9, tint: 0xa8b870, spots: spotsOn(34, [23.5, -20, 25.5, 16], 35, () => true, { h: HY, tries: 4 }).concat(spotsOn(30, [-26.5, -20, -24.5, 16], 36, () => true, { h: HY, tries: 4 })) });
  }
  /* the brick house: red brick, a shingled hip roof, three windows and a plank door (general picture). The windows are of the 1690s, as Port Royal's are:
     leaded casements in an oak frame with a sill, and two board shutters on long strap hinges (engine/house-detail.js shutterWindow), not the later
     sash and louvres (owner, 9 December 2026: "the window itself needs some polishing.. look at the other games"). */
  const windows = [], SHUTTER_WOOD = std(T.plank([108, 80, 54], 1, [1, 1]), 0.95);
  const house = S.lowHouse(11, { h: 4.4, d: 7, rgb: [158, 90, 68], brickWall: true, door: 2, seed: 4, window: (g, x) => {
    const win = shutterWindow(0.86, 1.36, { open: 0.92, glazing: "casement", wood: SHUTTER_WOOD, frame: W.WM.woodDark });
    win.position.set(x, 1.95, 0.0);
    win.traverse((o) => { if (o.isMesh) { o.userData.fixed = true; o.userData.noBatch = true; } });
    g.add(win);
    windows.push({ x, win });
  } });
  add(Q, house, 0, -4);
  wall(Q, 0, -7.5, 11.6, 7.6);
  /* the window at x 4.1: its shutters stand open at first and swing shut in chapter 1 (the look "wall"), leaving a slit between them, like a gap for a gun */
  const look = windows.find((w) => Math.abs(w.x - 4.125) < 0.2)?.win;
  for (const l of look?.userData.leaves || []) l.scale.x = 0.9;   /* each leaf a little narrower, so shut they leave a slit between them, as the look says */
  if (look) look.userData.noAudit = true;   /* the loophole look hides this window while it runs (it is cut through the wall: Q.reveal.loophole), so the lens check does not count it between the camera and the road */
  const shut = (k) => look?.userData.swing(0.92 * (1 - k));
  shut(0);
  /* "A man swings the shutters shut": one of the house men walks to the window and pushes the shutters to while you watch (the look's own clock, act 3.6 s) */
  cast(Q, "shutters", [14, 14], [{ look: "tk_man", keys: [[0, 5.9, -2.6, "IdleM", null, Math.PI * 0.8], [0.4, 5.9, -2.6, "Walk"], [1.3, 4.78, -3.3, "ReachOut", null, Math.PI * 1.05], [3.2, 4.78, -3.3, "IdleM", null, Math.PI * 1.05]] }]);
  film(Q, "shutters");
  Q.reveal.wall = (seen) => { const k = K(seen); shut(span(k, 0.42, 0.88)); Q.films.shutters(k * 3.6); };
  /* the look through the loophole: a dark board close in front of the lens with a slit cut in it */
  const maskTex = cv(512, 512, (x, W, H) => {
    x.fillStyle = "#1a120c";
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? "#241810" : "#1e140e"; x.fillRect(0, i * 58, W, 3); }
    x.clearRect(W / 2 - 56, H / 2 - 13, 112, 26);
  });
  /* the look is from INSIDE the house (owner, 10 December 2026: "it says through the slit.. but i am not inside the house"): the camera stands behind the wall at the window (z -4.9, the wall's face is z -4), so the wall's own faces are not drawn from inside and the yard shows only through the slit. The board stands half a metre in front of the lens, double sided; the slit is narrow, like a loophole */
  const mask = mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: maskTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 4.1, 1.95, -4.4, Q.group);
  mask.visible = false;
  mask.renderOrder = 5;
  mask.userData.noBatch = true;
  mask.userData.noAudit = true;
  /* the French on the road, seen through the slit: real bodies in the French coat, three abreast in rows, marching up the road toward the house on the look's own clock
     (cast + film, driven from the look's k as Nanny's column is driven by its head position). They are hidden before and after the look. */
  const LOOP_ACT = 10.4;
  cast(Q, "loophole", [53, 53], Array.from({ length: 12 }, (_, i) => {
    const x = 8.0 + ((i % 3) - 1) * 1.25, row = Math.floor(i / 3), z0 = 36 - row * 2.0, z1 = z0 - 17;
    return { look: "kh_french", held: "musket:french", keys: [[0, x, z0, "RifleWalk"], [LOOP_ACT, x, z1, "RifleWalk"], [LOOP_ACT + 0.3, x, z1, "RifleWalk", "x"]] };
  }));
  film(Q, "loophole");
  let loopOn = false;
  Q.tickers.push(() => { if (!loopOn) for (const n of Q.extras || []) if (n.film === "loophole" && n.m) n.m.visible = false; });
  Q.reveal.loophole = (seen, running) => {
    const k = K(seen);
    const inside = k > 0.02 && (k < 0.98 || running === true || running === "back");   /* the camera stays inside the wall for all the narration, not just the march */
    mask.visible = inside;
    loopOn = inside && running !== "back";   /* "back": the camera is leaving the slit, so the marching French (only there for the shot) are gone before the yard comes into view */
    if (look) look.visible = !inside;   /* seen from inside the slit is cut through the wall: the shutters and the glass are not between the lens and the road */
    Q.films.loophole(loopOn ? k * LOOP_ACT : LOOP_ACT + 5);
  };
  /* the estate's list (the "list" look, chapter 6): a writing desk with a page of ruled lines, short numbers, some lines struck through and some only gaps, under a cloth that
     slides away. No name is written: no list from Mr Hubbard's land is known (docs/games/kemps-hill/looks.md). */
  {
    const dk = grp(), wd = std(T.plank([84, 60, 40], 3, [1, 1]), 0.9);
    for (const sx of [-0.48, 0.48]) for (const sz of [-0.3, 0.3]) box(0.07, 0.88, 0.07, wd, sx, 0.44, sz, dk);
    box(1.1, 0.06, 0.7, wd, 0, 0.91, 0, dk);
    /* a ledger page: aged paper, a ruled margin, rows of joined handwriting that cannot be read (no name from Mr Hubbard's land is known, so none is written), a tally
       column where each person is a stroke, some rows struck through, some left as gaps (owner, 9 December 2026: "the list needs fixing") */
    const pageTex = cv(768, 540, (x, W, H) => {
      x.fillStyle = "#e4d6b4"; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${150 + (i * 7) % 40},${120 + (i * 11) % 30},70,${0.025 + (i % 4) * 0.008})`; x.beginPath(); x.arc((i * 137) % W, (i * 71) % H, 6 + (i % 5) * 4, 0, 6.3); x.fill(); }   /* foxing and stains */
      x.strokeStyle = "rgba(120,80,60,0.45)"; x.lineWidth = 2;
      x.beginPath(); x.moveTo(64, 0); x.lineTo(64, H); x.moveTo(560, 0); x.lineTo(560, H); x.stroke();                 /* the margin and the tally column */
      for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 62 + i * 38); x.lineTo(W, 62 + i * 38); x.stroke(); }  /* ruled lines */
      let sd = 7; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      x.lineCap = "round"; x.lineJoin = "round";
      x.strokeStyle = "rgba(48,32,20,0.9)"; x.lineWidth = 2.6;
      x.beginPath(); x.moveTo(100, 34); x.bezierCurveTo(160, 18, 220, 46, 300, 30); x.stroke();                           /* a heading, as unreadable as the rest */
      for (let r = 0; r < 11; r++) {
        const y = 62 + r * 38 - 6;
        if (r === 4 || r === 8) continue;                                                                                 /* a gap where a name was */
        let px = 84;
        for (let w = 0; w < 2 + (r % 2); w++) {                                                                           /* words of joined strokes: loops, up and down strokes */
          x.beginPath(); x.moveTo(px, y);
          const n = 4 + Math.floor(rn() * 5);
          for (let c = 0; c < n; c++) { const dx = 7 + rn() * 9, up = rn() < 0.25 ? 20 : 8; x.quadraticCurveTo(px + dx * 0.5, y - up - rn() * 8, px + dx, y - 1 + rn() * 4); x.quadraticCurveTo(px + dx * 1.1, y + 4 + rn() * 6, px + dx * 1.5, y + rn() * 2 - 1); px += dx * 1.4; }
          x.stroke(); px += 22;
        }
        const tal = 1 + ((r * 5) % 7);                                                                                    /* tally strokes in fives */
        for (let n = 0; n < tal; n++) { const gx = 580 + (n % 5) * 14 + Math.floor(n / 5) * 78; x.beginPath(); x.moveTo(gx, y - 14); x.lineTo(gx + 3, y + 4); x.stroke(); }
        if (tal >= 5) { x.beginPath(); x.moveTo(574, y - 4); x.lineTo(640, y - 8); x.stroke(); }
        if (r === 1 || r === 6 || r === 9) { x.strokeStyle = "rgba(110,30,22,0.9)"; x.lineWidth = 3.2; x.beginPath(); x.moveTo(78, y - 4); x.lineTo(px + 4, y - 7); x.stroke(); x.strokeStyle = "rgba(48,32,20,0.9)"; x.lineWidth = 2.6; }   /* struck through */
      }
    });
    const pg = plane(0.62, 0.436, std(pageTex, 1)); pg.rotation.x = -Math.PI / 2; pg.position.set(0, 0.945, 0); pg.userData.rests = true; dk.add(pg);
    const cover = plane(0.66, 0.48, std(cv(64, 64, (x, W, H) => { x.fillStyle = "#6a3b2a"; x.fillRect(0, 0, W, H); }), 1));
    cover.rotation.x = -Math.PI / 2; cover.position.set(0, 0.95, 0); cover.userData.rests = true; cover.userData.noBatch = true; dk.add(cover);   /* it slides away and hides, so it must not be merged into the static batch */
    const ink = cyl(0.03, 0.034, 0.05, solid(0x1c1812, 0.5), 0.43, 0.965, 0.06, dk, 10); ink.userData.rests = true;
    const quill = cyl(0.004, 0.003, 0.3, solid(0xe8e0cc, 0.8), 0.36, 0.936, 0.1, dk, 5); quill.rotation.z = Math.PI / 2; quill.rotation.y = 0.5; quill.userData.rests = true;   /* a quill laid on the desk, its tip resting on the wood */
    const holder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035, 0), solid(0x7a6e5c, 1)); holder.scale.set(1, 0.55, 0.8); holder.position.set(-0.27, 0.967, -0.15); holder.userData.rests = true; dk.add(holder);   /* a stone on the page's corner */
    solid1(Q, dk, -1.0, -3.45, 1.1, 0.7);
    Q.reveal.list = (seen) => { const k = K(seen), m = span(k, 0.02, 0.32);   /* the cloth is off within about a second, so "A page of names" is said over the page, not over the cloth */ cover.position.x = -m * 0.9; cover.visible = m < 0.98; };
  }
  /* the quarters, wattle and daub with thatch, doors to the fire */
  for (const [x, z, sd, ry] of [[-20, 3, 4, Math.PI / 2], [-20, -6, 5, Math.PI / 2], [-14, -14, 6, 0.2]]) solid1(Q, wattleHouse(4.4, 3.4, { seed: sd }), x, z, 4.4, 3.4, ry);
  solid1(Q, S.cookFire(true), -9, 4, 0.8, 0.8);
  const smk = add(Q, dyn(S.smoke(4, { rise: 2.2, spread: 0.4, size: 0.7 })), -9, 4, 0.5);
  Q.tickers.push((t) => smk.userData.tick(t));
  for (const [x, z] of [[-11.4, 3.2], [-10.8, 7.6]]) add(Q, sack(0xa8946a), x, z);
  solid1(Q, barrel(), -6.2, 6.4, 0.7, 0.7);
  solid1(Q, stand(0.8, 0.5, 0.5), 5.6, 3.6, 0.9, 0.6);   /* the jar stands on it: y 0.5 */
  solid1(Q, W.well(), 10, 6, 2.2, 2.2);
  point(Q, "well", 10, 7.4, "the well");
  solid1(Q, stand(1.0, 0.6, 0.5), 10, -6.2, 1.2, 0.8);   /* the cartridge basket stands on it */
  solid1(Q, wattleHouse(5.4, 3.2, { seed: 9 }), 11.6, -12, 5.4, 3.2);
  solid1(Q, barrel(), 11.2, -7.6, 0.7, 0.7);
  solid1(Q, barrel(), 8.6, -8.4, 0.7, 0.7);
  /* the cotton tree on the road by the house, the rallying point of Bridges' note (1828) */
  solid1(Q, S.cottonTree(13, 5), ROAD_X + 3, -1, 2.4, 2.4);
  /* the sugar works: a boiling house with its brick chimney, and the cattle mill beside it (the record: fifty sugar works were burnt in 1694) */
  const bh = C.boilingHouse(9.6, 5.2);
  solid1(Q, bh, -14, -15.8, 9.6, 5.2);
  const wsm = add(Q, dyn(S.smoke(8, { rise: 4.4, spread: 0.9, size: 1.4, tint: 0x8a827a, opacity: 0.4 })), -14 + bh.userData.chimneyTop[0], -15.8 + bh.userData.chimneyTop[2], bh.userData.chimneyTop[1] - 0.2);
  Q.tickers.push((t) => wsm.userData.tick(t));
  solid1(Q, C.cattleMill(), 1.2, -17.6, 2.6, 1.9, Math.PI / 2);
  for (const [x, z, r] of [[-8.6, -13.2, 0.3], [-9.4, -12.6, 0.5], [-19.2, -12.8, 1.1]]) add(Q, sack(0xa8946a), x, z, 0, r);
  /* the provision grounds behind the quarters, and the cane far behind */
  add(Q, caneField([-40, -52, 36, -28], { seed: 9, h: 3.0, clear: [] }));
  /* dry plants: the cactus and Spanish bayonet of the south coast, by the house corners and the yard's edges */
  for (const [x, z, sd] of [[-9.4, -5.2, 1], [9.6, -5.4, 2], [-23.4, -16.6, 3], [23.6, -14.4, 4], [22.6, 8.4, 5]]) add(Q, C.yucca(1.0 + (sd % 3) * 0.3, sd), x, z);
  for (const [x, z, sd] of [[-24, 12, 6], [22.4, -19, 7], [-21.6, 14.6, 8], [-23.6, -9, 9], [6.2, -19.6, 10]]) add(Q, C.pricklyPear(sd, 6), x, z, 0, sd);
  for (const [x, z, sd] of [[-22.2, 9.6, 1], [21.6, 12.2, 2], [24, -4, 3], [-24, -2.4, 4]]) add(Q, C.turksCap(sd), x, z);
  growGrass(Q, 1000, [-34, -28, 34, 34], { seed: 61, h: 0.36, tint: [1.7, 1.55, 0.9], clear: [[-19, -14, 19, 14], [ROAD_X - 2, -34, ROAD_X + 2, 40], [-20, -20, -8, -12]] });
  /* the east: smoke from the burning estates, far off (chapter 1) */
  const east = [add(Q, dyn(S.smoke(10, { rise: 34, spread: 7, size: 9, tint: 0x3c342e, opacity: 0.5 })), 120, -30, 0), add(Q, dyn(S.smoke(10, { rise: 28, spread: 6, size: 8, tint: 0x4a3c34, opacity: 0.45 })), 150, 14, 0)];
  for (const s of east) Q.tickers.push((t) => s.userData.tick(t));
  /* Carlisle burning, far to the south (chapter 5, the film "burns") */
  const town = grp();
  const townHouses = [];
  for (let i = 0; i < 7; i++) townHouses.push(add({ group: town }, S.lowHouse(6, { h: 3, d: 5, rgb: [200, 180, 150], seed: 20 + i }), -12 + i * 7, 0, 0, (i % 2) * 0.4));
  /* three of the burning houses fall in while you watch, wall by wall as Eventide's ward does (engine/collapse.js; owner, 13 December 2026: "needs to look realistic.. not just drop as a flat plane") */
  const townFalls = [[2, 3.5], [4, 15.0], [5, 16.8]].map(([i, at]) => ({ fc: filmCollapse(townHouses[i], { seg: 1.6, keepBelow: 0.9, spread: 2.2, roofTime: 1.2, debris: 90, seed: 30 + i }), at }));
  town.position.set(14, HY(14, 96), 96);
  town.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; o.userData.far = true; });
  const burn = add(Q, dyn(S.smoke(12, { rise: 26, spread: 7, size: 9, tint: 0x2c241f, opacity: 0.6 })), 14, 96, HY(14, 96) + 2);
  const burnGlow = new THREE.PointLight(0xff7a30, 0, 140, 1.2);
  burnGlow.position.set(14, HY(14, 104) + 13, 104);   /* behind the town: the houses stand dark against their own fire and the glow still reaches the yard, not lighting the walls white */
  burnGlow.userData.noBatch = true;
  town.visible = burn.visible = false;
  Q.group.add(town, burnGlow);
  /* Carlisle burning: a fire on each roof and two more columns of smoke, so the picture is the narration (owner, 9 December 2026: "nothing seen that matches the narration") */
  const townFires = [];
  for (let i = 0; i < 7; i++) { const x = 14 - 12 + i * 7, z = 96 + (i % 2) * 0.4, f = hearthFire({ s: 6.5 }); f.position.set(x, HY(x, z) + 3.4, z); f.visible = false; f.userData.noBatch = true; f.userData.noAudit = true; Q.group.add(f); townFires.push(f); }
  const burn2 = [-1, 1].map((sx) => { const m = add(Q, dyn(S.smoke(10, { rise: 22, spread: 6, size: 8, tint: 0x2c241f, opacity: 0.55 })), 14 + sx * 14, 96, HY(14 + sx * 14, 96) + 2); m.visible = false; Q.tickers.push((t) => m.userData.tick(t)); return m; });
  const setTown = (on) => { town.visible = burn.visible = on; townFires.forEach((f) => (f.visible = on)); burn2.forEach((m) => (m.visible = on)); };
  /* the French go back to their ships: a column in the French coat walks away down the road, south, while the town burns */
  cast(Q, "burns", [61, 62], Array.from({ length: 10 }, (_, i) => {
    const x = ROAD_X + ((i % 3) - 1) * 1.3, row = Math.floor(i / 3), z0 = 34 - row * 2.2;
    return { look: "kh_french", held: "musket:french", keys: [[0, x, z0, "RifleWalk"], [30, x, z0 + 48, "RifleWalk"], [30.3, x, z0 + 48, "RifleWalk", "x"]] };
  }));
  Q.tickers.push((t) => burn.userData.tick(t));
  /* people */
  person(Q, "jack", "jack", 14.0, 9.4, face(14, 9.4, 10, 6), watch([10, 6], "IdleM"));
  person(Q, "ama", "ama", -7.2, 5.2, face(-7.2, 5.2, -9, 4), watch([-9, 4]));
  person(Q, "yaa", "yaa", -12.6, 6.6, face(-12.6, 6.6, -10, 5), watch([-10, 5], "OldIdle"));
  person(Q, "hubbard", "hubbard", 1.6, -2.2, 0, watch([1.6, 2], "IdleM"));
  person(Q, "lloyd", "lloyd", 7.2, -2.6, face(7.2, -2.6, 1.6, -2), watch([2, -2], "IdleM"));
  /* the people from the east, resting by the quarters (chapter 1), and fewer of them (chapter 6) */
  crowd(Q, "tk_woman2", -13.6, 8.8, 1.2, stillWatch([-12, 8], "Idle"), { when: [8, 17] });
  crowd(Q, "tk_man2", -14.6, 7.0, 1.4, stillWatch([-12, 8]), { when: [8, 17] });
  crowd(Q, "tk_woman3", -12.0, 10.4, 0.6, stillWatch([-13, 8], "Idle"), { when: [8, 17] });
  crowd(Q, "tk_oldman", -15.4, 9.6, 1.2, stillWatch([-13, 8], "OldIdle"), { when: [8, 17] });
  crowd(Q, "tk_woman", -10.8, 10.8, 0.4, stillWatch([-13, 8], "Idle"), { when: [8, 17] });
  crowd(Q, "tk_man3", -9.0, 8.4, 4.5, stillWatch([-12, 8]), { when: [70, 76] });
  crowd(Q, "tk_woman", -10.6, 8.8, 1.0, stillWatch([-9, 4], "Idle"), { when: [70, 76] });
  /* the men in the house and at its corners (chapter 5, before the French come) */
  for (const [x, z, ry, look] of [[6.6, -3.0, 1.2, "tk_man2"], [-6.4, -3.0, -1.2, "tk_man3"], [-3.8, -2.6, 0.2, "tk_man2"]]) crowd(Q, look, x, z, ry, { ...stillWatch([x + Math.sin(ry) * 4, z + Math.cos(ry) * 4], "RifleIdle"), held: "musket" }, { when: [50, 53] });
  /* camera scene "attack": the French come up the road from the south (+z), the house fires, the detachment from the bay comes in from the east */
  const fr = (i, t0, x0, z0, plan) => ({ look: "kh_french", held: "musket:french", keys: [[t0 - 0.1, x0, z0, "RifleWalk", "x"], [t0, x0, z0, "RifleWalk"], ...plan] });
  const F = [];
  for (let i = 0; i < 10; i++) {
    const side = ROAD_X + ((i % 3) - 1) * 1.4, row = Math.floor(i / 3);
    const z0 = 30 + row * 2.4, zStop = 8 + row * 1.1, x1 = 7.6 - (i % 3) * 0.8;
    const plan = [[10 + i * 0.1, side, zStop, "RifleWalk"], [13 + i * 0.2, side, zStop, "FireStand", 0, Math.PI]];
    if (i === 2) plan.push([14, x1, zStop, "RifleWalk"], [16, x1 + 0.5, zStop - 3, "RifleWalk", "fall"]);
    else if (i === 5) plan.push([15, side - 3, zStop - 2, "RifleWalk"], [17.5, side - 3.4, zStop - 3, "RifleWalk", "fall"]);
    else if (i === 7) plan.push([17, side - 4, zStop - 4, "RifleWalk"], [19.5, side - 4, zStop - 5, "RifleWalk", "fall"]);
    else if (i === 9) plan.push([16, side - 2, zStop, "RifleWalk"], [18.5, side - 3, zStop - 4, "RifleWalk", "fall"]);
    else plan.push([19 + i * 0.2, side, zStop, "FireStand", 0, Math.PI], [26.2 + (i % 3) * 0.3, side, zStop, "FireStand", 0, -Math.PI / 2], [27.4 + (i % 3) * 0.4, side, zStop + 1.6, "RifleWalk"], [31.5, side, zStop + 12, "RifleWalk"], [34, side, 40, "Run"], [34.5, side, 42, "Run", "x"]);   /* the detachment fires from the east, the French turn, walk, then run south down the road */
    F.push(fr(i, 0 + i * 0.3, side, z0, plan));
  }
  /* the detachment from the bay: six men run in from the east at 21, halt on the east side of the road at 26 and fire into the French flank (t 26.5 to 29), then the French turn */
  const det = [];
  for (let i = 0; i < 6; i++) { const z = 3.5 + i * 1.3, xs = 24.4 + (i % 2) * 0.9;
    det.push({ look: i % 2 ? "tk_man2" : "tk_man3", held: "musket", keys: [[20.9, 46, z, "Run", "x"], [21.2, 46, z, "Run"], [26, xs, z, "Run"], [26.3 + i * 0.1, xs, z, "FireStand", 0, -Math.PI / 2], [31, xs, z, "RifleIdle", 0, -Math.PI / 2], [36, xs - 3, z, "RifleWalk"]] }); }
  cast(Q, "attack", [55, 55], [...F, ...det]);
  const shots = [];
  for (let i = 0; i < 6; i++) shots.push({ t0: 12.2 + i * 0.55, at: () => new THREE.Vector3(-4.2 + i * 1.6, 1.6, -3.3), size: 0.7, dir: [0, 1] });   /* windows on the front */
  for (let i = 0; i < 5; i++) shots.push({ t0: 13.5 + i * 0.9, at: () => new THREE.Vector3(ROAD_X - 1.6 + (i % 3) * 1.4, 1.4, 7.2), size: 0.7, dir: [-0.6, -1] });   /* the French on the road */
  for (let i = 0; i < 5; i++) shots.push({ t0: 19 + i * 0.5, at: () => new THREE.Vector3(-4 + i * 2, 1.6, -3.3), size: 0.7, dir: [0, 1] });
  for (let i = 0; i < 6; i++) shots.push({ t0: 26.6 + i * 0.2, at: () => new THREE.Vector3(23.6 + (i % 2) * 0.9, 1.4, 3.5 + i * 1.3), size: 0.7, dir: [-1, 0] });   /* the detachment's volley */
  for (let i = 0; i < 4; i++) shots.push({ t0: 28.2 + i * 0.5, at: () => new THREE.Vector3(24 + (i % 2) * 0.9, 1.4, 4.5 + i * 1.8), size: 0.7, dir: [-1, 0] });
  const fx = gunFx(Q, shots);
  film(Q, "attack", (t) => fx(t));
  /* camera scene "ambush": a dark road, men waiting in the cane, far fires of the French camp; no one moves but the cane */
  const camp = [0, 1, 2].map((i) => { const f = hearthFire({ s: 1.4 }); f.position.set(ROAD_X - 6 + i * 6, HY(ROAD_X - 6 + i * 6, 52 + i * 5) + 0.1, 52 + i * 5); f.visible = false; f.userData.noBatch = true; Q.group.add(f); return f; });
  /* real bodies: six men stand in the cane on both sides of the road, muskets ready, still, and four French sentries stand by their fires far down it (the first build used flat stand-ins that walked) */
  cast(Q, "ambush", [57, 58], [
    ...[[12.9, 3.0], [13.3, 6.4], [12.7, 9.8], [19.1, 4.2], [19.5, 7.6], [19.0, 11.0]].map(([x, z]) => ({ look: "tk_militia", held: "musket", keys: [[0, x, z, "RifleIdle", 0, x < ROAD_X ? Math.PI / 2 : -Math.PI / 2]] })),   /* the ambuscade waits on its feet in the cane, muskets held, still: lying men read as dead men (owner, 10 December 2026: "what is with the dead men on the road") */
    ...[[12.4, 50], [18.0, 55], [20.4, 58.5], [14.6, 53]].map(([x, z]) => ({ look: "kh_french", held: "musket:french", keys: [[0, x, z, "RifleIdle", 0, Math.PI]] })),
  ]);
  film(Q, "ambush", (t) => { camp.forEach((f) => (f.visible = t >= 0)); });
  /* camera scene "burns": the town of Carlisle burning far to the south, the glow on the yard */
  film(Q, "burns", (t) => {
    setTown(t >= 0);
    for (const f of townFalls) t < 0 ? f.fc.reset() : f.fc.at(t, f.at);
    burnGlow.intensity = t >= 0 ? 4200 * (0.7 + 0.3 * Math.sin(t * 7) * Math.sin(t * 3.1)) * clamp(t / 3) : 0;
  });
  /* camera scene "count": "50 sugar works destroyed" is said over a burnt works on the low ground east of the yard, not over Mr Hubbard's own works,
     which stood (owner, 13 December 2026). Its roof and frame lie fallen and charred (engine/collapse.js, settled before the shot), smoke still
     rises, and the brick chimney stands, as the chimneys of burnt works did. The far smoke of the east is behind it. */
  const RX = 46, RZ = -9, ruin = grp(), rh = C.boilingHouse(9.6, 5.2), chim = rh.children.find((c) => c.userData.chimney);
  ruin.add(rh);
  if (chim) { rh.remove(chim); ruin.add(chim); }   /* out of the falling group, so it stays up */
  ruin.position.set(RX, Math.min(HY(RX - 5, RZ - 3), HY(RX + 5, RZ - 3), HY(RX - 5, RZ + 3), HY(RX + 5, RZ + 3)), RZ);
  ruin.rotation.y = -Math.PI / 2;   /* the open side to the west, toward the camera */
  let top = null; for (const c of rh.children) { const b = new THREE.Box3().setFromObject(c); if (!top || b.max.y > top.y) top = { c, y: b.max.y }; }
  if (top) top.c.visible = false;   /* the shingle roof burnt away: what falls is the timber frame, onto the brick furnace and back wall, which stand */
  const soot = new Map();   /* the standing brick and copper, blackened by the fire (the falling wood chars by itself) */
  for (const o of [rh, chim]) o?.traverse((m) => { if (!m.isMesh || !m.material?.color) return; if (!soot.has(m.material)) { const c = m.material.clone(); c.color.multiplyScalar(0.5); soot.set(m.material, c); } m.material = soot.get(m.material); });
  const ruinFall = filmCollapse(rh, { seg: 1.6, keepBelow: 2.0, spread: 2.2, roofTime: 0.4, debris: 70, seed: 41 });
  ruin.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; o.userData.far = true; });
  const ash = scorch(HY, RX, RZ, 7, 5);
  ruin.visible = ash.visible = false;
  Q.group.add(ruin, ash);
  const ruinSmoke = add(Q, dyn(S.smoke(8, { rise: 7, spread: 1.6, size: 2.2, tint: 0x3a332e, opacity: 0.5 })), RX - 1.6, RZ, ruin.position.y + 1.2);
  ruinSmoke.visible = false;
  Q.tickers.push((t) => ruinSmoke.userData.tick(t));
  const setRuin = (on) => { ruin.visible = ruinSmoke.visible = ash.visible = on; if (!on) ruinFall.reset(); };
  film(Q, "count", (t) => { setRuin(t >= 0); if (t >= 0) ruinFall.at(t + 30, 0); });   /* already fallen when first seen: the fall is run to rest on the film's first frame */
  /* where the story people stand in each step; the light of each hour */
  Q.enter = (stage) => {
    const night = stage >= 57 && stage <= 58, burning = stage >= 61 && stage <= 62;
    Q.light = burning ? BURN : night ? NIGHT : stage === 59 ? GREY : stage >= 72 ? HAZE : stage >= 50 && stage <= 56 ? HAZE : stage >= 20 ? DAY : DUSK;
    Q.beds = night || burning ? { wind: 0.04, cricket: 0.14, fire: burning ? 0.06 : 0.03 } : { wind: 0.05, bird: 0.1, fire: 0.03 };
    shut(stage >= 15 ? 1 : 0);
    setTown(burning);
    setRuin(false);
    burnGlow.intensity = burning ? 4000 : 0;
    camp.forEach((f) => (f.visible = night));
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    if (stage <= 17) { placeAt(Q, "jack", 14.0, 9.4, 10, 6); placeAt(Q, "ama", -7.2, 5.2, -9, 4); placeAt(Q, "yaa", -12.6, 6.6, -10, 5); placeAt(Q, "hubbard", 1.8, -2.0, 1.8, 8); }
    else if (stage <= 59) { placeAt(Q, "hubbard", 2.2, -2.0, 2.2, 8); placeAt(Q, "jack", 8.6, 0.4, 6, 4); placeAt(Q, "lloyd", 7.6, -1.6, 2.2, 6); }
    else { placeAt(Q, "yaa", -9.4, 7.8, -9, 4); placeAt(Q, "hubbard", -3.4, -1.2, -1.0, -3.4); placeAt(Q, "jack", 12.2, 6, 10, 6); }   /* beside the desk, not in front of the page (owner: "why is the guy blocking the page") */
  };
  /* stones lying on the earth, none under a thing that stands on it */
  {
    const rs = rng(77), st = [];
    for (let k = 0; k < 400 && st.length < 140; k++) {
      const x = -17 + rs() * 34, z = -12.5 + rs() * 25, sx = 0.5 + rs() * 1.2, sz = 0.5 + rs() * 1.2, ry = rs() * 6;
      if (Q.walls.some(([x0, z0, x1, z1]) => x > x0 - 0.9 && x < x1 + 0.9 && z > z0 - 0.9 && z < z1 + 0.9)) continue;
      st.push([x, z, sx, sz, ry]);
    }
    const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0), solid(0x8a7a66, 1), st.length), dm = new THREE.Object3D();
    st.forEach(([x, z, sx, sz, ry], k) => { dm.position.set(x, 0.012, z); dm.scale.set(sx, 0.35, sz); dm.rotation.y = ry; dm.updateMatrix(); stones.setMatrixAt(k, dm.matrix); });
    stones.userData.noAudit = true; stones.userData.noBatch = true; Q.group.add(stones);
  }
  return Q;
}

/* ---------- 2. Carlisle Bay: the sea, the breastwork, the river, the north road and the cotton tree (id "shore") ----------
   Beeston's account: the French landed on the east side of the breastwork on Thursday 19 July; the breastwork was thrown up at the landing place; the river lay behind it;
   the road from the north brought the militia from Spanish Town. A cotton tree on the road near the camp is named by a writer of 1828. No plan or picture is known:
   the banks, the river and the camp are a general picture (docs/games/kemps-hill/looks.md). North is -z, the sea is south (+z). */
const BANK_X = 8, BANK_Z = -10, FIRE = [3.2, -23.0], TREE = [6.6, -22.4];
/* an earth bank with a row of stakes along its crest, from (x0, z0) to (x1, z1) */
function earthBank(x0, z0, x1, z1, h = 1.25) {
  const len = Math.hypot(x1 - x0, z1 - z0),
    g = grp(),
    shape = new THREE.Shape();
  shape.moveTo(-1.5, 0);
  shape.lineTo(1.5, 0);
  shape.lineTo(0.6, h);
  shape.lineTo(-0.6, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  mesh(geo, std(T.dirt([2, 1], [128, 98, 68])), 0, 0, 0, g);
  const n = Math.max(2, Math.round(len / 0.55));
  for (let i = 0; i < n; i++) {
    const stake = cyl(0.04, 0.05, 1.05, W.WM.wood, (i % 2 ? 0.1 : -0.1), h + 0.35, -len / 2 + ((i + 0.5) * len) / n, g, 5);
    stake.rotation.x = (i % 3 - 1) * 0.1;
  }
  g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  g.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  return g;
}
function shore() {
  const Q = base("shore", [-18, -30, 14, 10], [-6, -10.5, Math.PI / 2]);
  Q.floor = "sand";
  Q.beds = { sea: 0.12, wind: 0.04, river: 0.12 };
  Q.ridges = "shore";
  Q.light = NIGHT;
  Q.view = { pos: [-14, 3.4, -8], look: [4, 1.2, 0] };
  /* the shore: flat where people walk (the camp, the bank, the landing: y 0), a low dry plain beyond it with the hills rising to the north, and the river mouth and wet sand to the south */
  const RX = -22, SEAY = -0.35;
  const HS = (x, z) => {
    const dout = Math.max(Math.abs(x - 15) - 62, -(z + 46), 0), w = sm(0, 40, dout);
    let y = 0;
    y += 26 * (1 - sm(-170, -46, z)) * (0.6 + 0.4 * fbm(x * 0.01, z * 0.01, 3, 61));
    y += w * (fbm(x * 0.02, z * 0.02, 4, 62) - 0.5) * 9;
    y += w * (fbm(x * 0.08, z * 0.08, 3, 63) - 0.5) * 1.6;
    y += 7 * sm(70, 230, Math.abs(x - 15)) * sm(-30, 20, z);
    y -= 1.1 * sm(10.5, 19, z) + 9 * sm(19, 90, z);
    y -= 0.34 * (1 - sm(0, 3.6, Math.abs(x - RX))) * (1 - sm(-46, -52, z)) * (1 - sm(12, 15, z));   /* the river's bed */
    return y;
  };
  const toneS = (x, z, y) => {
    const n = fbm(x * 0.03, z * 0.03, 3, 65), v = 0.88 + 0.3 * n;
    let c = [v, v, v];
    const red = sm(0.55, 0.68, fbm(x * 0.012, z * 0.012, 2, 66));
    c = [c[0] * (1 + 0.14 * red), c[1] * (1 - 0.26 * red), c[2] * (1 - 0.36 * red)];
    const wood = sm(0.5, 0.62, fbm(x * 0.02 + 40, z * 0.02, 3, 67)) * sm(-14, -40, z);
    c = [c[0] * (1 - 0.32 * wood), c[1] * (1 - 0.12 * wood), c[2] * (1 - 0.38 * wood)];
    const wet = 1 - sm(2.5, 7.5, Math.abs(x - RX));
    c = [c[0] * (1 - 0.22 * wet), c[1] * (1 + 0.05 * wet), c[2] * (1 - 0.2 * wet)];
    const sand = sm(5, 11, z) * 0.9 + (1 - sm(0.5, 3.5, Math.abs(x - RX))) * sm(2, 10, z) * 0.5;
    if (sand > 0) c = [c[0] + 0.55 * sand, c[1] + 0.46 * sand, c[2] + 0.36 * sand];
    return c;
  };
  landscape(Q.group, { x0: -300, z0: -240, x1: 340, z1: 90, cell: 4, h: HS, color: toneS, map: groundTex("grass", [120, 60], [158, 140, 90]) });
  strip(Q, 300, 3, std(sandTex([90, 2])), 0, 10.5, 0.009);
  /* the beach down to the sea: sand that follows the ground as it falls to the water (z 10.5 to 15), so the shore is sand, not grass (owner, 9 December 2026) */
  landscape(Q.group, { x0: -130, z0: 10.2, x1: 150, z1: 15.6, cell: 1.2, h: (x, z) => HS(x, z) + 0.015, color: (x, z) => { const wet = sm(12.4, 13.8, z); return [1 - 0.28 * wet, 0.97 - 0.3 * wet, 0.92 - 0.3 * wet]; }, map: sandTex([70, 2]), name: "beach" });
  createSea(Q.group, { y: SEAY, at: [0, 160], size: 280, edges: [[-120, 15, 120, 15]] });
  const wood = (kind, h, seed, n, area, ok, tint, extra = {}) => plantTrees(Q.group, { kind, h, seed, tint, spots: spotsOn(n, area, seed, (x, z) => ok(x, z) && z < 10 && Math.abs(x - RX) > 6, { h: HS }), ...extra });
  const rim = (x, z) => Math.max(Math.abs(x - 12) - 50, Math.abs(z + 14) - 30) > 0;
  const dryT = 0xc4cf8c;
  wood("broad", 7.5, 41, 120, [-230, -200, 260, 10], (x, z) => rim(x, z) && fbm(x * 0.02 + 40, z * 0.02, 3, 31) > 0.44, dryT);
  wood("broad", 5.2, 42, 75, [-150, -110, 190, 8], rim, 0xd2d896);
  wood("bush", 1.6, 43, 130, [-100, -60, 120, 9], (x, z) => rim(x, z) || (z < -28 && Math.abs(x - 6) > 6), 0xc8c880);
  wood("cotton", 17, 44, 5, [-120, -150, 150, -40], rim, 0xffffff, { far: 90, cell: 120 });
  /* a green line of trees along the river's banks, north of the ford */
  plantTrees(Q.group, { kind: "broad", h: 6.2, seed: 45, tint: 0xb8cc84, spots: spotsOn(16, [-31, -46, -13, -16], 45, (x) => Math.abs(x - RX) > 4.6, { h: HS }) });
  /* the palms and sea grape of the beach, east and west of the landing */
  plantTrees(Q.group, { kind: "palm", h: 8, seed: 46, spots: spotsOn(26, [-80, 7, 110, 11.5], 46, (x, z) => z > 7.5 && (x > 56 || x < -34 || (x > -18 && x < 2)), { h: HS }), far: 90, cell: 120 });
  for (let i = 0; i < 6; i++) { const d = C.driftwood(i + 5); add(Q, d, -12 + i * 14 + (i % 2) * 3, 11.4 + (i % 3) * 0.5, 0, i * 1.3); }
  /* the river, west of the breastwork: the defenders cross it (the film "wall"); shallow, brown-green, running to the sea through mangroves */
  const riverMat = new THREE.MeshStandardMaterial({ color: 0x55664f, roughness: 0.16, metalness: 0.25 });
  const river = plane(7.2, 64.5, riverMat, RX, 0.03, -17.75, Q.group);
  river.rotation.x = -Math.PI / 2;
  river.userData.water = true;
  river.userData.noBatch = true;
  river.name = "river";
  for (const [x, z, sd] of [[-27.4, 9.4, 1], [-17.2, 8.6, 2], [-28.6, 12.4, 3], [-15.4, 12.2, 4], [-24.0, 14.6, 5], [-19.6, 14.2, 6]]) add(Q, C.mangrove(sd), x, z, 0, sd * 1.9);
  /* the breastwork: an earth bank with stakes on the east side and the north side, a gap at the north for the carriers (x -10 to -4) */
  add(Q, C.breastwork(6.4), BANK_X, -6.8);
  add(Q, C.breastwork(8.2), BANK_X, 4.5);
  Q.walls.push([BANK_X - 1.4, BANK_Z, BANK_X + 1.4, 8.6]);
  for (const [x, len] of [[-13, 6], [0.4, 8.8]]) add(Q, C.breastwork(len), x, BANK_Z, 0, Math.PI / 2);
  Q.walls.push([-16, BANK_Z - 1.4, -10, BANK_Z + 1.4], [-4, BANK_Z - 1.4, BANK_X, BANK_Z + 1.4]);
  /* the stretch that gives way on the morning of the 19th: a lower, newer length of the east bank, set a little off the wall */
  const slump = earthBank(BANK_X - 0.2, -3.6, BANK_X - 0.2, 0.4, 1.3);
  slump.traverse((o) => { o.userData.noBatch = true; });
  add(Q, slump, 0, 0);
  const dust = grp();
  const dustMat = new THREE.SpriteMaterial({ color: 0xb8a888, transparent: true, opacity: 0, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(dustMat.clone()); s.userData.noBatch = true; s.userData.noAudit = true; s.position.set(BANK_X, 0.6, -3.6 + i * 0.5); dust.add(s); puffs.push(s); }
  Q.group.add(dust);
  const setSlump = (k) => {
    slump.scale.y = 1 - 0.78 * k;
    slump.position.y = 0;
    puffs.forEach((s, i) => {
      const u = clamp((k - i * 0.04) * 2.4);
      s.material.opacity = k > 0.02 && k < 1 ? 0.5 * Math.sin(Math.PI * u) : 0;
      s.scale.setScalar(1 + u * 3.4);
      s.position.set(BANK_X + u * 0.8, 0.6 + u * 1.1, -3.6 + i * 0.5);
    });
  };
  /* the carts and baskets of the breastwork party, and the cartridge basket's stand */
  solid1(Q, stand(1.1, 0.7, 0.5), -8, -12, 1.1, 0.7);
  add(Q, sack(0xa8946a), -6.6, -13.2);
  solid1(Q, barrel(), -10.4, -14.2, 0.7, 0.7);
  /* the cane to the north-west, and the tufts of dry grass */
  add(Q, caneField([-14, -34, -4, -14], { seed: 15, h: 3.0, clear: [[-12, -22, 2, -14]] }));
  growGrass(Q, 700, [-24, -34, 24, 8], { seed: 71, h: 0.3, tint: [1.7, 1.55, 0.92], clear: [[BANK_X - 2, BANK_Z - 2, BANK_X + 2, 9]] });
  /* the north road, cut through the cane: dirt on the ground */
  strip(Q, 3.2, 40, std(T.dirt([1, 10], DUST)), -4, -30, 0.012);
  /* the camp by the cotton tree: the fire, the bread, the men and horses resting (chapter 4) */
  solid1(Q, S.cottonTree(14, 5), TREE[0], TREE[1], 2.4, 2.4);
  const campFire = hearthFire({ s: 1.5 });
  campFire.position.set(FIRE[0], 0.02, FIRE[1]);
  campFire.userData.noBatch = true;
  Q.group.add(campFire);
  const fireLight = new THREE.PointLight(0xff9a50, 0, 22, 1.6);
  fireLight.position.set(FIRE[0], 1.2, FIRE[1]);
  Q.group.add(fireLight);
  Q.tickers.push((t) => { fireLight.intensity = (Q.fireOn ? 70 : 0) * campFire.userData.tick(t); });
  for (const [x, z, ry] of [[1.0, -20.4, 0], [8.2, -18.2, 0.4], [-2.6, -22.8, -0.6]]) add(Q, C.logSeat(1.9, x * 7), x, z, 0, ry);
  add(Q, sack(0xa8946a), -3.4, -18.6);
  add(Q, sack(0xa8946a), -1.4, -19.4);
  solid1(Q, stand(0.7, 0.45, 0.5), -2, -19, 0.9, 0.6);   /* the bread and meal stand on it: y 0.5 */
  add(Q, horse(COATS.bay, 1.0), 11.2, -24, 0, 2.2);
  add(Q, horse(COATS.dun, 1.0), 12.4, -20.6, 0, 1.0);
  /* the French landing boats, east of the breastwork: pulled up on the sand, empty until the French come ashore (the film "wall") */
  const boats = grp();
  Q.group.add(boats);
  for (let i = 0; i < 6; i++) {
    const b = dugOut({ L: 7.4, beam: 1.5, depth: 0.7 });
    b.position.set(28 + i * 3.4, -0.2, 11.8 + (i % 2) * 0.9);
    b.rotation.y = Math.PI / 2 + (i % 3) * 0.05;
    b.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
    boats.add(b);
  }
  boats.visible = false;
  /* the French fleet at anchor off the beach: men-of-war, frigates, a flute and barques longues (ships1694.js) */
  const anchored = grp();
  const kinds = ["vaisseau", "barque", "fregate", "flute", "barque", "fregate", "barque"], protos = { vaisseau: frenchShip("vaisseau", false, true), fregate: frenchShip("fregate"), flute: frenchShip("flute"), barque: frenchShip("barque") };
  [[-58, 142], [-24, 168], [14, 136], [44, 180], [78, 158], [108, 200], [-84, 200]].forEach(([x, z], i) => {
    const sh = protos[kinds[i]].clone();
    sh.position.set(x, SEAY + 0.1, z);
    sh.rotation.y = -Math.PI * 0.5 + (i % 4) * 0.22 - 0.25;   /* riding to the sea breeze, bows to the east */
    anchored.add(sh);
  });
  Q.group.add(anchored);
  Q.tickers.push((t) => anchored.children.forEach((sh, i) => { sh.position.y = SEAY + 0.1 + Math.sin(t * 0.8 + i * 1.7) * 0.12; sh.rotation.z = Math.sin(t * 0.7 + i) * 0.025; }));
  /* the night of Elliott's canoe (the film "elliott"): Captain Elliott paddles in over the dark sea, seated on the stern board, and the canoe runs into the
     shallows at the water's edge (z about 13.6, where the ground meets the sea). Then he steps ashore and walks up the sand with his news.
     owner, 9 December 2026: "boat is empty and seems to float onto shore". The keel now sits at the waterline, not 5 cm above the sea. */
  const CANOE_L = 4.6, canoe = dugOut({ L: CANOE_L, beam: 0.9, depth: 0.5 }), DRAUGHT = 0.18;
  const ring = waterRing(canoe, { y: DRAUGHT });
  canoe.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  canoe.visible = false;
  Q.group.add(canoe);
  const oar = grp();   /* his paddle: the grip at the origin, the shaft down -y, a broad blade at the end */
  { const wood = solid(0x7a5c3c, 0.9); cyl(0.018, 0.018, 1.2, wood, 0, -0.6, 0, oar, 6); box(0.13, 0.42, 0.022, wood, 0, -1.38, 0, oar); box(0.12, 0.03, 0.03, wood, 0, 0, 0, oar); }
  oar.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  oar.visible = false;
  Q.group.add(oar);
  const OAR_LEN = 1.59, ARRIVE = 18.5, ASHORE = 22, SEAT = canoe.userData.seatBoxes[0];   /* the stern seat board: [x0, y0, z0, x1, y1, z1] in the canoe's frame */
  /* afloat his track is hidden ("x"), so the film's walking-speed fit leaves it alone; the canoe poses and shows him (below) */
  cast(Q, "elliott", [8, 9], [{ look: "tk_overseer", keys: [[0, 10, 60, "SitIdle", "x"], [ASHORE - 0.05, 10, 17, "SitIdle", "x"], [ASHORE, 10.9, 11.2, "Walk"], [ASHORE + 4.2, 8.4, 9.5, "Walk"], [ASHORE + 4.6, 8.3, 9.4, "IdleM", 0, -2.9]] }]);
  const E = { dy: 0, aboard: false };
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), dirW = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
  film(Q, "elliott", (t) => {
    const man = (Q.extras || []).find((e) => e.film === "elliott");
    if (t < 0) { canoe.visible = false; oar.visible = false; E.aboard = false; if (man) man.m.rotation.set(0, man.m.rotation.y, 0); return; }
    canoe.visible = t < 40;
    /* in from far out, slowing as the bow reaches the shallows, then still */
    const u = clamp(t / ARRIVE), ease = 1 - Math.pow(1 - u, 1.5), px = 10 + Math.sin(u * 5) * 0.7 * (1 - u), pz = 52 - ease * (52 - 16.2), calm = 1 - u * 0.85;
    canoe.position.set(px, SEAY - DRAUGHT + Math.sin(t * 1.9) * 0.04 * calm, pz);
    canoe.rotation.set(Math.sin(t * 1.4) * 0.03 * calm, Math.PI / 2 + Math.sin(u * 5) * 0.1 * (1 - u), Math.sin(t * 1.7) * 0.04 * calm);
    canoe.updateMatrixWorld(true);
    if (ring) { ring.visible = u < 1; ring.userData.tick?.(t, u < 1 ? 1 - u * 0.7 : 0); }   /* once the canoe is in, its foam ring would lie on the sand as a white plate under the keel (owner, 10 December 2026) */
    if (!man || !man.m) return;
    man.riding = t < ASHORE;   /* carried by the canoe, so his own speed is the canoe's (the slide check leaves a rider alone) */
    if (t < ASHORE) {
      /* seated on the stern board, facing the bow: placed in the canoe's own frame every frame, after the clip has posed him */
      if (!E.aboard) { E.aboard = true; E.dy = undefined; man.clipNow = "SitIdle"; (man.ctl.snap || man.ctl.play).call(man.ctl, "SitIdle"); }
      man.m.visible = true;
      man.m.userData.noGround = true;
      v1.set((SEAT[0] + SEAT[3]) / 2, SEAT[4] - 0.42 + (E.dy || 0), 0).applyMatrix4(canoe.matrixWorld);
      man.m.parent.worldToLocal(v1);
      man.m.position.copy(v1);
      canoe.getWorldQuaternion(qa);
      man.m.quaternion.copy(qa).multiply(qb.setFromAxisAngle(UP, Math.PI / 2));
      man.x = v1.x; man.z = v1.z; man.ground = v1.y; man.m.userData.ground = v1.y;   /* the film director puts him at n.ground each frame, so his height is set there, not only on the mesh */
      {   /* the hips rest on the board (about 8 cm above what it sits on). He starts at the seated height measured from this body (hips 0.48 m above his root in SitIdle), then
             is trimmed from the body itself every frame, but only once the seated pose is on (the knee level with the hip): measured on a first frame before the pose came on, the
             hips read as standing, sank him into the hull and put his legs out through the bottom (owner, 10 December 2026: "legs hanging below the hull") */
        const hips = man.m.getObjectByName("mixamorigHips"), knee = man.m.getObjectByName("mixamorigLeftLeg");
        if (E.dy === undefined) { E.dy = SEAT[4] + 0.085 - 0.48 - (SEAT[4] - 0.42); man.ground = v1.y + E.dy; man.m.position.y += E.dy; }
        if (hips && knee) {
          man.m.updateMatrixWorld(true);
          const hy = canoe.worldToLocal(v2.setFromMatrixPosition(hips.matrixWorld)).y, ky = canoe.worldToLocal(v2.setFromMatrixPosition(knee.matrixWorld)).y, d = SEAT[4] + 0.085 - hy;
          if (ky - hy > -0.2 && Math.abs(d) > 0.004) { E.dy += d; man.m.position.y += d; man.ground = man.m.position.y; man.m.userData.ground = man.ground; }
        }
      }
      /* the stroke, on his right side: reach forward, blade in, pull back past the hip, lift and swing forward again; still once the canoe is in */
      const ph = Math.min(t, ARRIVE) * 2.6, power = Math.sin(ph) >= 0, xs = (SEAT[0] + SEAT[3]) / 2;
      v1.set(xs + 0.2 + 0.22 * Math.cos(ph), SEAT[4] + 0.62, 0.16);   /* the grip, in front of his chest */
      v2.set(xs + 0.12 + 0.55 * Math.cos(ph), power ? -0.05 : 0.2, 0.7);   /* where the blade goes: in the water beside the hull, or lifted clear */
      dirW.copy(v2).sub(v1).normalize();
      v1.applyMatrix4(canoe.matrixWorld);
      dirW.applyQuaternion(qa).normalize();
      oar.visible = true;
      oar.position.copy(v1);
      oar.quaternion.setFromUnitVectors(DOWN, dirW);
      man.m.updateMatrixWorld(true);
      holdShaft(man.m, v1.clone().addScaledVector(dirW, 0.04), dirW.clone(), { want: 0.42 });
      void OAR_LEN;
    } else {
      /* ashore: he walks up the sand (the film track); the paddle lies along the bottom of the canoe */
      if (E.aboard) { E.aboard = false; man.m.userData.noGround = false; man.m.rotation.set(0, man.m.rotation.y, 0); }
      v1.set(0.2, (canoe.userData.floor || 0.1) + 0.04, 0.12).applyMatrix4(canoe.matrixWorld);
      oar.position.copy(v1);
      canoe.getWorldQuaternion(qa);
      oar.quaternion.copy(qa).multiply(qb.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2 + 0.06));
    }
  });
  /* camera scene "wall": the morning of Thursday 19 July. The French land east of the wall and attack, the guard falls back, the defenders cross the river, the tired militia charge */
  const D = [];
  /* the French, 14 of them, from the boats: land, walk west along the beach, fire in volleys; three fall, the rest fall back east when the militia charge */
  const FR_FALL = { 2: 17.4, 6: 19.2, 9: 21.0, 12: 34.4 };
  for (let i = 0; i < 14; i++) {
    const bx = 28 + (i % 6) * 3.4, z0 = 11.4, row = Math.floor(i / 6), tl = 4.6 + (i % 6) * 0.35 + row * 1.2;
    const zl = 6.2 + (i % 4) * 0.8, xl = 14.4 + (i % 5) * 1.5 + row * 3.2;
    const k = [[tl - 0.1, bx, z0, "RifleWalk", "x"], [tl, bx, z0, "RifleWalk"], [tl + 2.2, bx - 1, zl + 2, "RifleWalk"], [11.4 + (i % 4) * 0.25, xl, zl, "RifleWalk"], [12 + (i % 4) * 0.2, xl, zl, "FireStand", 0, -Math.PI / 2]];
    if (FR_FALL[i]) k.push([FR_FALL[i], xl, zl, "RifleIdle", "fall", -Math.PI / 2]);
    else k.push([30.6 + (i % 3) * 0.3, xl, zl, "RifleIdle", 0, -Math.PI / 2], [31.8 + (i % 3) * 0.3, xl + 1, zl + 0.6, "Run"], [38 + (i % 4) * 0.2, xl + 24, zl + 1.4, "Run"], [38.4 + (i % 4) * 0.2, xl + 25, zl + 1.6, "Run", "x"]);
    D.push({ look: "kh_french", held: "musket:french", keys: k });
  }
  /* the breastwork guard, 10 at the bank facing east: they fire, three fall, the rest fall back and run west over the river */
  const GD_FALL = { 3: 16.2, 6: 18.0, 8: 18.8 };
  for (let i = 0; i < 10; i++) {
    const z = -5.4 + i * 1.5, x = BANK_X - 1.9 - (i % 2) * 0.6, look = ["tk_man2", "tk_man3", "tk_clerk"][i % 3];
    const k = [[-0.1, x, z, "RifleIdle", 0, Math.PI / 2], [11.6 + (i % 3) * 0.2, x, z, "FireStand", 0, Math.PI / 2]];
    if (GD_FALL[i]) k.push([GD_FALL[i], x, z, "RifleIdle", "fall", Math.PI / 2]);
    else k.push([20.8 + (i % 4) * 0.3, x, z, "RifleIdle", 0, Math.PI / 2], [21.8 + (i % 4) * 0.3, x - 1.4, z, "Run"], [26.6 + (i % 4) * 0.2, -22, z - 3 + (i % 3), "Run"], [27.2 + (i % 4) * 0.2, -23, z - 3 + (i % 3), "Run", "x"]);
    D.push({ look, held: "musket", keys: k });
  }
  /* the tired militia of St Catherine and St Elizabeth, 8, charge from the north road onto the French right */
  for (let i = 0; i < 8; i++) {
    const x = -5 + (i % 3) * 1.3, xr = -3.4 - (i % 3) * 0.3, look = ["tk_overseer", "tk_man3", "tk_man2", "tk_clerk"][i % 4], z0 = -31 - Math.floor(i / 3) * 1.6;
    D.push({ look, held: "musket", keys: [[24.4 + i * 0.1, xr, z0, "Run", "x"], [25 + i * 0.1, xr, z0 + 0.6, "Run"], [27.2 + i * 0.12, xr, -13.0, "Run"], [28.0 + i * 0.12, -5.7 + (i % 2) * 0.35, -10.4, "Run"], [28.8 + i * 0.12, -5.7 + (i % 2) * 0.35, -7.2, "Run"], [31.6 + i * 0.15, x + 10 + (i % 3) * 1.1, -3.2 + (i % 4) * 0.9, "Run"], [33.6 + i * 0.1, x + 12 + (i % 3) * 1.1, -2.6 + (i % 4) * 0.9, "RifleIdle", 0, Math.PI / 2]] });
  }
  cast(Q, "wall", [33, 33], D);
  const shots = [];
  for (const t0 of [12.0, 15.0, 19.0]) {
    for (let i = 0; i < 6; i++) shots.push({ t0: t0 + i * 0.07, at: () => new THREE.Vector3(BANK_X - 0.3, 1.5, -5 + i * 2.2), size: 0.7, dir: [1, 0] });   /* the guard */
    for (let i = 0; i < 6; i++) shots.push({ t0: t0 + 0.4 + i * 0.09, at: () => new THREE.Vector3(14.8, 1.5, 6 + i * 0.6), size: 0.7, dir: [-1, 0] });   /* the French */
  }
  for (let i = 0; i < 6; i++) shots.push({ t0: 33.6 + i * 0.12, at: () => new THREE.Vector3(14, 1.5, -2.5 + i * 1.2), size: 0.7, dir: [1, 0] });   /* the militia */
  const fx = gunFx(Q, shots);
  film(Q, "wall", (t) => {
    fx(t);
    boats.visible = t >= 0;
    setSlump(t < 0 ? 0 : span(t, 14, 18.5));
  });
  /* camera scene "fire": the night of 21 July; the men by the cotton tree, hungry, the fire, Lloyd chosen */
  const fm = [];
  for (const [x, z, look, clip] of [[1.2, -22.4, "tk_man2", "IdleM"], [4.3, -24.9, "tk_man3", "IdleM"], [0.6, -24.2, "tk_clerk", "IdleM"], [4.6, -21.0, "tk_oldman", "OldIdle"], [2.6, -25.0, "tk_overseer", "IdleM"], [6.2, -20.6, "tk_man", "IdleM"]]) {
    crowd(Q, look, x, z, face(x, z, FIRE[0], FIRE[1]), stillWatch(FIRE, clip), { when: [45, 45] });
    fm.push(0);
  }
  film(Q, "fire", (t) => { Q.fireOn = t >= 0; });
  /* the people of the camp in chapter 4 (before the fire film), resting by the tree */
  for (const [x, z, look, clip] of [[0.8, -21.6, "tk_man2", "IdleM"], [5.6, -24.4, "tk_clerk", "IdleM"], [-0.4, -23.4, "tk_man3", "IdleM"]]) crowd(Q, look, x, z, face(x, z, FIRE[0], FIRE[1]), stillWatch(FIRE, clip), { when: [40, 43] });
  /* the breastwork men behind the bank in chapter 3 (before the French come) */
  for (const [x, z, look] of [[5.4, -7.0, "tk_man2"], [5.6, -2.2, "tk_man3"], [5.4, 3.2, "tk_clerk"], [5.6, 6.6, "tk_man2"]]) crowd(Q, look, x, z, Math.PI / 2, { ...stillWatch([x + 4, z], "RifleIdle"), held: "musket" }, { when: [30, 31] });
  /* people: Colonel Sutton at the bank, Jack with the carriers, the sailor under the tree, Lloyd at the fire */
  person(Q, "sutton", "sutton", 5.6, -4.4, Math.PI / 2, stillWatch([9, -4.4], "RifleIdle"), { held: "musket" });
  person(Q, "jack", "jack", 2.4, -6.2, face(2.4, -6.2, 6, -4.4), watch([6, -4.4], "IdleM"));
  person(Q, "sailor", "sailor", 2.2, -21.0, face(2.2, -21.0, 3.2, -22.4), stillWatch([3.2, -22.4], "Sad1"));
  person(Q, "lloyd", "lloyd", 6.0, -19.4, face(6, -19.4, 3.2, -22), stillWatch([3.2, -22], "IdleM"));
  Q.reveal.tree = (seen) => { campFire.visible = true; void seen; };
  Q.enter = (stage) => {
    const night = stage >= 8 && stage <= 9, fire = stage >= 44 && stage <= 45, dawn = stage === 32 || stage === 33;
    Q.light = night ? NIGHT : fire ? NIGHT : dawn ? DAWN : stage >= 40 && stage <= 43 ? DUSK : stage === 34 ? HAZE : DAY;
    Q.beds = night || fire ? { sea: 0.1, wind: 0.04, cricket: 0.14, river: 0.1, fire: fire ? 0.05 : 0 } : { sea: 0.12, wind: 0.04, bird: 0.06, river: 0.12 };
    Q.fireOn = fire || (stage >= 40 && stage <= 43);
    setSlump(stage >= 34 ? 1 : 0);
    boats.visible = false;
    canoe.visible = false;
    oar.visible = false;
    anchored.visible = stage >= 32;   /* the French fleet is not there the night Elliott's canoe brings the news */
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    if (stage <= 31) { placeAt(Q, "sutton", 5.6, -4.4, 9, -4.4); placeAt(Q, "jack", 2.4, -6.2, 6, -4.4); }
    else if (stage <= 34) placeAt(Q, "jack", 3.6, -5.0, 8, -4);
    else { placeAt(Q, "sailor", 2.2, -21.0, 3.2, -22.4); placeAt(Q, "lloyd", 6.0, -19.4, 3.2, -22); placeAt(Q, "jack", 0.4, -19.6, 3.2, -22); }
  };
  return Q;
}

/* ---------- 3. Kemp's Hill: the lookout over Carlisle Bay (id "hill") ----------
   The lookout and the camp: the record says the hill was where the island watched the bay (Beeston on the fleet of 18 July; the National Library of Jamaica and Cundall
   on cannon lying on the top). No picture of the lookout in 1694 is known: a plain open post, a flag staff and a camp are a general picture (docs/games/kemps-hill/looks.md).
   The bay is south (+z), below: a long slope down to the plain and the sea. North is -z. */
function hill() {
  const Q = base("hill", [-14, -12, 14, 9], [0, 7, Math.PI]);
  Q.floor = "grass";
  Q.beds = { wind: 0.12, bird: 0.06, fire: 0.02 };
  Q.ridges = "hill";
  Q.light = DAY;
  Q.view = { pos: [-12, 3.4, 8], look: [4, 1.2, -2] };
  /* the land: a narrow spur of dry limestone falling away on three sides to a plain of estates and a long beach, then the bay. The summit is level where people walk. */
  const SEA = -31.5;
  const river = (z) => -52 + 26 * Math.sin(z * 0.028) + z * 0.18;
  const H = (x, z) => {
    const dout = Math.max(Math.abs(x) - 17, z - 11, -(z + 16), 0), w = sm(0, 28, dout);
    let y = -30 * sm(8, 100, z);
    y -= 16 * sm(18, 95, Math.abs(x)) * sm(-10, 60, z);
    y += 22 * (1 - sm(-120, -22, z));
    y += w * (fbm(x * 0.018, z * 0.018, 4, 3) - 0.5) * 15 * (1 - 0.7 * sm(60, 110, z));
    y += w * (fbm(x * 0.07, z * 0.07, 3, 9) - 0.5) * 3;
    y -= 9 * sm(150, 190, z);
    y -= 1.3 * (1 - sm(0, 3.2, Math.abs(x - river(z)))) * sm(70, 100, z) * (1 - sm(150, 160, z));   /* the river's bed */
    y += (fbm(x * 0.07, z * 0.07, 3, 61) - 0.5) * 2.4 * (1 - sm(1.2, 5, Math.abs(y - SEA)));   /* low drifted dunes and a wavering tide line along the beach, where the plain ran flat into the sea */
    return y;
  };
  const FIELD = [[0.78, 1.02, 0.55], [1.05, 0.98, 0.7], [0.88, 0.8, 0.58], [0.95, 1.05, 0.62], [1.12, 0.9, 0.66]];
  const tone = (x, z, y) => {
    const n = fbm(x * 0.03, z * 0.03, 3, 5), v = 0.86 + 0.34 * n;
    let c = [v, v, v];
    const red = sm(0.54, 0.68, fbm(x * 0.012, z * 0.012, 2, 21));
    c = [c[0] * (1 + 0.16 * red), c[1] * (1 - 0.3 * red), c[2] * (1 - 0.4 * red)];
    const wood = sm(0.5, 0.62, fbm(x * 0.02 + 40, z * 0.02, 3, 31)) * (y > -29 ? 1 : 0);
    c = [c[0] * (1 - 0.36 * wood), c[1] * (1 - 0.14 * wood), c[2] * (1 - 0.42 * wood)];
    if (z > 80 && z < 148 && Math.abs(x) < 220) {   /* fields on the plain: cane, pasture, provision grounds, each with a darker hedge round it */
      const fx = x / 40 + 3.1, fz = z / 28, i = ((Math.floor(fx) * 7 + Math.floor(fz) * 13) % 5 + 5) % 5, ex = Math.min(fx - Math.floor(fx), 1 - (fx - Math.floor(fx))) * 40, ez = Math.min(fz - Math.floor(fz), 1 - (fz - Math.floor(fz))) * 28;
      const edge = ex < 1.8 || ez < 1.8 ? 0.55 : 1, f = sm(80, 92, z) * (1 - sm(138, 148, z));
      c = [c[0] * (1 + (FIELD[i][0] * edge - 1) * f), c[1] * (1 + (FIELD[i][1] * (edge < 1 ? 0.8 : 1) - 1) * f), c[2] * (1 + (FIELD[i][2] * edge - 1) * f)];
    }
    const rv = 1 - sm(1.5, 4.4, Math.abs(x - river(z)));
    if (rv > 0 && z > 70 && z < 160) c = [c[0] * (1 - 0.6 * rv), c[1] * (1 - 0.2 * rv), c[2] * (1 - 0.1 * rv)];
    const sand = sm(SEA - 0.6, SEA + 0.4, y) * (1 - sm(SEA + 2.4, SEA + 7, y));
    if (sand > 0) {   /* a beach of pale dry sand, drifted in streaks, darker where the water wets it, with a little thrown-up weed along the tide line (not a flat yellow patch) */
      const grain = 0.88 + 0.2 * fbm(x * 0.35, z * 0.35, 2, 55) + 0.1 * fbm(x * 0.06, z * 0.06, 2, 56), wet = 1 - 0.3 * (1 - sm(SEA - 0.6, SEA + 0.9, y)), weed = sm(0.62, 0.74, fbm(x * 0.5, z * 0.5, 2, 57)) * (1 - sm(SEA - 0.2, SEA + 0.8, y)) * 0.5;
      const sc = [1.32 * grain * wet, 1.36 * grain * wet, 1.6 * grain * wet];   /* the ground texture under it is olive (150, 136, 84), so these lift it to pale sand */
      c = [c[0] + (sc[0] - c[0]) * sand * (1 - weed) + 0.2 * weed * sand, c[1] + (sc[1] - c[1]) * sand * (1 - weed) + 0.16 * weed * sand, c[2] + (sc[2] - c[2]) * sand * (1 - weed) + 0.08 * weed * sand];
    }
    const deep = 1 - sm(SEA - 3.5, SEA - 0.4, y);   /* the bed under the water: dark and green-blue, so the sea shows depth and not a pale slab with a hard edge */
    c = [c[0] * (1 - 0.62 * deep), c[1] * (1 - 0.5 * deep), c[2] * (1 - 0.45 * deep)];
    return c;
  };
  landscape(Q.group, { x0: -330, z0: -150, x1: 330, z1: 330, cell: 4, h: H, color: tone, map: groundTex("grass", [110, 80], [150, 136, 84]) });
  Q.ground = () => 0;
  /* the bay: the sea well below, with ships' room */
  createSea(Q.group, { y: SEA, at: [0, 262], size: 200 });
  /* the woods and thorn on the slopes: the engine's own trees in a dry-forest tone, many drawn for few */
  const dryTone = 0xc4cf8c, offTop = (x, z) => Math.max(Math.abs(x) - 22, z - 14, -(z + 20)) > 2;
  const notWet = (x, z, y) => y > SEA + 1.2 && Math.abs(x - river(z)) > 5;
  const sea = (x, z) => !(x > -18 && x < 18 && z > -2 && z < 130);   /* the lookout's sight line to the bay stays clear of leaves (?test=lens) */
  const onLand = (n, area, seed, extra = () => true) => spotsOn(n, area, seed, (x, z) => offTop(x, z) && sea(x, z) && notWet(x, z, H(x, z)) && extra(x, z), { h: H });
  plantTrees(Q.group, { kind: "broad", h: 7.5, seed: 3, tint: dryTone, spots: onLand(170, [-260, -110, 260, 130], 11, (x, z) => fbm(x * 0.02 + 40, z * 0.02, 3, 31) > 0.46) });
  plantTrees(Q.group, { kind: "broad", h: 5.2, seed: 8, tint: 0xd2d896, spots: onLand(140, [-200, -60, 200, 120], 12) });
  plantTrees(Q.group, { kind: "bush", h: 1.6, seed: 5, tint: 0xc8c880, spots: onLand(190, [-120, -30, 120, 100], 13) });
  plantTrees(Q.group, { kind: "cotton", h: 17, seed: 4, spots: onLand(7, [-140, -80, 140, 70], 14), far: 90, cell: 120 });
  plantTrees(Q.group, { kind: "palm", h: 8.5, seed: 6, spots: spotsOn(46, [-200, 130, 200, 166], 15, (x, z) => { const y = H(x, z); return y > SEA + 0.5 && y < SEA + 2.4 && Math.abs(x) > 70; }, { h: H }), far: 90, cell: 120 });
  /* estates far below: red roofs, a boiling-house chimney and its smoke, a hamlet, an old road */
  for (const [x, z, sd] of [[-90, 98, 1], [-30, 120, 2], [46, 104, 3], [96, 126, 4], [160, 100, 5], [-150, 118, 6]]) {
    const est = grp();
    box(7, 2.6, 4.5, solid(0xc9bda0, 1), 0, 1.3, 0, est);
    const roof = W.hipRoof(7, 4.5, 1.4, 0.3);
    roof.position.y = 2.6;
    est.add(roof);
    box(2.4, 6.5, 2.4, solid(0x9a5a44, 1), 6, 3.25, -2, est);
    est.position.set(x, H(x, z), z);
    est.rotation.y = sd * 0.6;
    est.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
    Q.group.add(est);
    if (sd % 2) {
      const sk = add(Q, dyn(S.smoke(8, { rise: 24, spread: 3.2, size: 4.5, tint: 0x6c645c, opacity: 0.42 })), x + 6 * Math.cos(sd * 0.6), z - 2, H(x, z) + 6.4);
      Q.tickers.push((t) => sk.userData.tick(t));
    }
  }
  /* beside the lookout: the dry crown of the hill. Limestone outcrops, thorn, cactus, yucca, as the south coast is. */
  for (const [x, z, s, h, sd] of [[-15, -6, 2.6, 2.2, 41], [14.5, -2, 2.2, 1.8, 42], [-6, -13, 3.2, 2.6, 43], [10, 11, 2.0, 1.5, 44], [-14, 8.4, 2.4, 1.7, 45]]) solid1(Q, C.limestone(s, h, sd), x, z, s * 0.9, s * 0.9);
  for (let i = 0; i < 12; i++) { const a = [-13, -10.6, -3.4, 6.6, 9.4, 12.4, -11.2, 7.6, 12.8, -1.6, -8.4, 8.2][i], b = [3.4, -9.6, 8.1, 3.6, 7.6, -7.6, 5.6, -8.6, 1.2, -9.6, 8.6, 5.4][i];   /* none in front of the glass (it looks north from x 2.2, z 0.1): two that stood in its view, filling it, were moved aside (owner, 14 December 2026) */ add(Q, C.turksCap(i + 1), a, b); }
  for (let i = 0; i < 7; i++) add(Q, C.pricklyPear(i + 5, 6), [-12.6, 11, 12.6, -13, 6, -9.4, 1.4][i], [-1.2, 1.6, -6.4, 6.4, 8.2, -7.8, -10.6][i], 0, i);
  for (let i = 0; i < 6; i++) add(Q, C.yucca(0.9 + (i % 3) * 0.35, i + 2), [-13.2, 13.4, 9.2, -8.6, 13.6, -12.2][i], [-9, 3.4, -10.4, -10.2, -9, 9][i]);
  /* the summit: trees, rocks and tufts round the edge, kept clear of the lookout and the paths */
  for (const [x, z, h, sd] of [[-12, -8, 8, 11], [11, -9, 7, 12], [-15, 6, 7, 13], [12.4, 5, 8, 14], [-2.5, -11.5, 9, 15], [6, -11, 8, 16]]) solid1(Q, tree(h, sd, sd % 2), x, z, 0.9, 0.9);
  for (const [x, z, s, sd] of [[-9, 6.6, 1, 21], [8.6, 7.2, 1.2, 22], [-10.4, -2, 1, 23], [10.6, -4.6, 0.9, 24]]) add(Q, C.boulder(s * 1.3, sd), x, z);
  growGrass(Q, 700, [-18, -16, 18, 10], { seed: 81, h: 0.34, tint: [1.7, 1.55, 0.92], clear: [[-6, -6, 8, 3]] });
  /* the spring and the gourd's stand at it, west of the lookout */
  solid1(Q, stand(0.8, 0.5, 0.5), -6, 6.4, 0.9, 0.6);
  add(Q, C.boulder(0.9, 31), -7.4, 7.4);
  /* the watchman's glass, in the fork of a stick by the lookout: the thing the look "glass" sends you to, pointed at the bay (the player's eye comes to its eyepiece) */
  const spy = C.spyglass(); add(Q, spy, 2.2, 0.8); spy.children.forEach((c) => (c.userData.rests = true));
  spy.traverse((o) => { o.userData.noBatch = true; });   /* kept apart from the merged scenery so it can be put away while you look through it */
  /* the lookout: an open timber post with a plank seat and a red signal flag (the colour is a stand-in: no picture is known) */
  const post = grp();
  cyl(0.08, 0.1, 3.4, W.WM.wood, 0, 1.7, 0, post, 6);
  box(0.06, 0.06, 0.9, W.WM.wood, 0.4, 3.0, 0, post);
  const cloth = mesh(new THREE.PlaneGeometry(1.1, 0.7), solid(0xb0302a, 1), 0.56, 3.1, 0, post);
  cloth.rotation.y = Math.PI / 2;
  flutter(cloth, { kind: "flag" });
  add(Q, post, 6.4, -1.4);
  wall(Q, 6.4, -1.4, 0.4, 0.4);
  solid1(Q, C.logSeat(1.9, 3), 3.2, -1.8, 1.9, 0.6);
  solid1(Q, barrel(), 7.8, 0.6, 0.7, 0.7);
  /* the camp: three huts of wattle and a small fire at the west of the summit */
  for (const [x, z, sd, ry] of [[-9.8, -3.8, 4, 0.6], [-15.5, 1.0, 5, 1.2], [-5.4, -7.2, 6, 0.1]]) solid1(Q, wattleHouse(4.0, 3.2, { seed: sd }), x, z, 4.0, 3.2, ry);
  const cf = hearthFire({ s: 1.2 });
  cf.position.set(-6.2, 0.02, -1.4);
  cf.userData.noBatch = true;
  Q.group.add(cf);
  const cfs = add(Q, dyn(S.smoke(4, { rise: 2.2, spread: 0.4, size: 0.7 })), -6.2, -1.4, 0.5);
  Q.tickers.push((t) => cfs.userData.tick(t));
  /* the old cannon, in the grass, pointing at the bay (the National Library of Jamaica and Cundall say cannon lie on the top) */
  const cannon = grp();
  /* the shared engine gun (engine/cannon.js): the barrel alone, an old iron piece of the 1690s turned in rings (cascabel, base ring, reinforces, chase, muzzle swell, trunnions, vent),
     lying on two timber skids that have sunk into the grass, rust-brown with a green bloom on its top, beside a rotted cartwheel. A general picture of a heavy gun; no gun of the lookout is known. */
  const rustTex = cv(256, 256, (x, W, H) => {
    x.fillStyle = "#4a3c32"; x.fillRect(0, 0, W, H);
    const rr = rng(77);
    for (let i = 0; i < 520; i++) { const t = rr(); x.fillStyle = t < 0.5 ? "rgba(122,74,40," + (0.1 + rr() * 0.22) + ")" : t < 0.8 ? "rgba(34,28,24," + (0.12 + rr() * 0.2) + ")" : "rgba(86,102,60," + (0.08 + rr() * 0.16) + ")"; x.beginPath(); x.ellipse(rr() * W, rr() * H, 3 + rr() * 16, 2 + rr() * 9, rr() * 3, 0, 6.3); x.fill(); }
  });
  const iron = new THREE.MeshStandardMaterial({ map: rustTex, color: 0xffffff, roughness: 0.92, metalness: 0.2, name: "OldGunIron" });
  const gunWood = std(T.plank([74, 56, 40], 3, [1, 1]), 0.95);
  const gun = cannon_({ D: 0.14, cal: 20, axis: 0.3, carriage: false, iron, seg: 28 });
  { const bb = new THREE.Box3().setFromObject(gun); gun.position.set(0, 0.14 - bb.min.y + 0.0, -(bb.min.z + bb.max.z) / 2); }
  gun.rotation.x = -0.05;   /* the muzzle a little up, as it settled on its skids */
  cannon.add(gun);
  for (const z of [-0.7, 0.6]) { const sk = box(0.36, 0.2, 0.3, gunWood, 0, 0.05, z, cannon); sk.rotation.z = z < 0 ? 0.06 : -0.05; }
  /* no grass tufts of its own: they stood in its carriage and read as grass growing on the gun (owner, 10 December 2026) */
  { const wheel = grp(cannon); wheel.position.set(1.1, 0.05, 0.5); wheel.rotation.y = 0.5;
    mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 20), gunWood, 0, 0, 0, wheel).rotation.x = Math.PI / 2;
    cyl(0.09, 0.09, 0.12, gunWood, 0, 0, 0, wheel, 10);
    for (let k = 0; k < 6; k++) { const sp = box(0.04, 0.04, 0.4, gunWood, 0, 0, 0, wheel); sp.rotation.y = k * Math.PI / 6; sp.position.y = 0; } }
  cannon.updateMatrixWorld(true);
  const rayDown = new THREE.Raycaster();
  const gunTopAt = (x, z) => { cannon.updateMatrixWorld(true); rayDown.set(new THREE.Vector3(x, 3, z), new THREE.Vector3(0, -1, 0)); const hit = rayDown.intersectObject(gun, true)[0]; return hit ? hit.point.y + 0.012 : 0.5; };   /* the leaves that have drifted onto the barrel lie on its top, wherever it is thick or thin */
  add(Q, cannon, -3.4, -3.4);
  wall(Q, -3.4, -3.4, 0.9, 2.8);
  const litter = grp();
  for (let i = 0; i < 16; i++) {
    const l = mesh(new THREE.PlaneGeometry(0.07, 0.035), solid(i % 2 ? 0x5d6a34 : 0x76803c, 1), -3.4 + ((i * 7) % 9) * 0.015 - 0.06, gunTopAt(-3.4 + ((i * 7) % 9) * 0.015 - 0.06, -3.4 + ((i * 5) % 11) * 0.06 - 0.3) + (i % 3) * 0.002, -3.4 + ((i * 5) % 11) * 0.06 - 0.3, litter);
    l.rotation.set(-Math.PI / 2 + (i % 3) * 0.1, (i * 1.7) % 3, 0);
    l.userData.noBatch = true;
    l.userData.noAudit = true;
    l.userData.i = i;
    l.userData.y0 = l.position.y;
  }
  Q.group.add(litter);
  Q.reveal.cannon = (seen) => {
    const k = K(seen);
    litter.children.forEach((l, i) => {
      const u = span(k, 0.1 + (i % 5) * 0.06, 0.7 + (i % 4) * 0.06);
      l.position.x = -3.4 + ((i * 7) % 9) * 0.015 - 0.06 - u * (1.2 + (i % 3) * 0.4);
      l.position.y = l.userData.y0 + u * 0.5;
      l.position.z = -3.4 + ((i * 5) % 11) * 0.06 - 0.3 + u * 0.9;
      l.rotation.z = u * 3;
      l.visible = u < 0.98;
    });
  };
  Q.reveal.cannon(0);
  /* the fleet: seventeen ships (Beeston), built in ships1694.js from what is known of French ships of the 1690s (no plan of du Casse's own ships is in the sources read): they come in from the east, turning toward the bay */
  const fleet = grp();
  const ships = [];
  const hulls = { vaisseau: frenchShip("vaisseau", true), vaisseauFar: frenchShip("vaisseau", true, true), fregate: frenchShip("fregate", true), flute: frenchShip("flute", true), barque: frenchShip("barque", true) };
  const order = ["vaisseau", "barque", "fregate", "barque", "vaisseau", "flute", "barque", "fregate", "barque", "vaisseau", "barque", "flute", "barque", "fregate", "barque", "barque", "flute"];
  for (let i = 0; i < 17; i++) {
    const s = hulls[order[i] === "vaisseau" && i > 0 ? "vaisseauFar" : order[i]].clone();   /* the first is the near one; the other two use the 12k copy */
    const row = i % 4, col = Math.floor(i / 4);
    ships.push({ s, x0: -120 + col * 58 + row * 22, z0: 190 + row * 34 + col * 9, ph: i * 1.3 });
    fleet.add(s);
  }
  fleet.visible = false;
  Q.group.add(fleet);
  const setFleet = (u) => {
    ships.forEach(({ s, x0, z0, ph }, i) => {
      const e = u * (1 - 0.25 * (i % 3) / 3);
      s.position.set(x0 + 90 * (1 - e) - 6, SEA + 0.1 + Math.sin(performance.now() / 900 + ph) * 0.2, z0 + 40 * (1 - e) - 18 * e * (i % 2));
      s.rotation.y = (Math.PI / 2) * (1 - e) + (i % 5 - 2) * 0.03;   /* coming in from the east, heading west, then turning toward the bay (north, -z) */
      s.rotation.z = Math.sin(performance.now() / 1100 + ph) * 0.03;
    });
  };
  setFleet(0);
  const fleetU = { v: 0 };
  Q.tickers.push(() => { if (fleet.visible) setFleet(fleetU.v); });
  /* the look through the glass uses the engine's round eyepiece (scope: true in steps.js, engine/lookshot.js), as Pirates of Negril and The Shark Papers do */
  let stageNow = 0;
  Q.reveal.glass = (seen, running) => {
    const k = K(seen);
    spy.visible = !(running === true || running === "back" || (k > 0 && k < 1));   /* you look through the glass, so the tube is not in front of the lens while you do */
    fleet.visible = stageNow <= 25;   /* once the sails film is over the bay is empty again, today too */
    fleetU.v = span(k, 0.1, 1) * 0.45;
    setFleet(fleetU.v);
  };
  film(Q, "sails", (t) => {
    fleet.visible = t >= 0;
    fleetU.v = t < 0 ? 0 : 0.45 + 0.55 * span(t, 2, 26);
    if (t >= 0) setFleet(fleetU.v);
  });
  film(Q, "today");
  /* people */
  person(Q, "watchman", "watchman", 4.6, 0.8, 0, watch([4.6, 20], "OldIdle"));
  /* the camp's men (chapter 2) */
  for (const [x, z, look, clip, ry] of [[-7.4, -0.4, "tk_man2", "IdleM", 1.0], [-6.0, 0.5, "tk_man3", "IdleM", -0.6], [-4.6, -0.8, "tk_clerk", "IdleM", 0.4]]) crowd(Q, look, x, z, ry, stillWatch([-6.2, -1.4], clip), { when: [20, 25] });
  Q.enter = (stage) => {
    const glassTime = stage >= 22 && stage <= 25;
    stageNow = stage;
    Q.light = stage >= 77 ? DAY : stage >= 23 && stage <= 25 ? HAZE : DAY;
    Q.beds = { wind: 0.12, bird: stage >= 77 ? 0.14 : 0.04, fire: 0.02 };
    fleet.visible = glassTime;
    if (stage === 22) { fleetU.v = 0; setFleet(0); }
    if (stage >= 24 && stage <= 25) { fleetU.v = 1; setFleet(1); }
    litter.visible = stage !== 79 || true;
    cf.visible = cfs.visible = stage <= 25;
    for (const n of Q.extras || []) Q.life?.hide(n, !(!n.when || (stage >= n.when[0] && stage <= n.when[1])));
    Q.reveal.cannon(stage >= 80 ? 1 : 0);
    placeAt(Q, "watchman", 4.6, 0.8, 4.6, 20);
  };
  return Q;
}

const builders = { yard, shore, hill };
export const PLACE_IDS = Object.keys(builders);
export function buildPlace(id, opts = {}) {
  const Q = builders[id](opts);
  for (const [n, area, o] of Q.grass) S.tufts(Q.group, n, area, o);   /* before the things to carry, which move: no bare patch where one lay */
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
