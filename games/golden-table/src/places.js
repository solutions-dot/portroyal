/* The five places of The Golden Table. Each is a general picture of a kind of Jamaican place, and none copies another game's set:
   1. river: a deep pool on the Rio Cobre under limestone cliffs, at noon (chapters 1 and 6);
   2. farm: a small cattle farm with a board cottage, a cart shed and a pair of oxen (chapter 2);
   3. hole: a blue hole in limestone, at night, with a fire and a lantern (chapter 3, the Lucea tale);
   4. bank: the Rio Cobre bank in tale-light, twelve yoke of oxen on one chain (chapter 4, the tale as it is told);
   5. library: a reading room of today, with the map of the four places (chapter 5).
   What is a general picture and what follows a source is in docs/games/golden-table.md ("Places").
   Every place lists its people with something to do (engine/ambient.js), its walking walls, what the story changes (Q.reveal, Q.enter) and its part
   in a camera scene (Q.films). The table and its light are in table.js. Story people: person(). Background people: crowd(). */
import * as THREE from "three";
import { T, cv, std, solid, mesh, box, cyl, plane, grp, batchStatic } from "./gfx.js";
import { banana, cart, crate, sack, bucket } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import { TASKS } from "./steps.js";
import { createStream } from "../../../engine/sea.js";
import { rowBoat } from "../../../engine/boats.js";
import { JAMAICA } from "../../../engine/jamaica-outline.js";
import { groundTex } from "../../../engine/ground.js";
import { mangoTree, cottonTree, tree, bush, palm } from "../../../engine/flora.js";
import { bamboo, ackee, breadfruit, flowerField } from "../../../engine/plants.js";
import { hillRange } from "../../../engine/hills.js";
import { waterMaterial } from "../../../engine/water.js";
import { paintedBoards, weatherZinc, jalousie, fretMat } from "../../../engine/house-detail.js";
import { buildingMat } from "../../../engine/building-tex.js";
import { cow, bull, COATS } from "../../../engine/beasts.js";
import { hen } from "../../../engine/animals.js";
import { yardDog } from "../../../engine/dogs.js";
import { laidGarment, washBasin } from "../../../engine/laundry.js";
import { apparition } from "../../../engine/apparition.js";
import { hearthFire, firePool } from "../../../engine/flame.js";
import { fireflies, flock } from "../../../engine/life.js";
import { lightBeat } from "../../../engine/look.js";
import { goldTable, lightShafts, ripples, motes, glowDisc, smooth } from "./table.js";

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
/* the air of a place: dust, pollen, sparks. One Points draw each, moved by the graphics card, steady at `gain`, or driven by the place itself */
function air(Q, opts, gain = 0.5) {
  const m = motes(Q.group, opts);
  if (gain > 0) Q.tickers.push((t) => m.set(t, gain));
  return m;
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
/* a story person. life: what they do when not talking (an ambient behaviour). opts: held, hat */
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body (tools/shark-papers/people); life an ambient behaviour */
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
const far = (o) => {
  o.traverse((n) => (n.userData.far = true));
  return o;
};
const sounds = () => AU.ctx && AU.on && AU.ctx.state === "running";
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
      return;
    }
    if (!homes) {
      homes = ns.map((n) => [n.m.position.x, n.m.position.z, n.m.rotation.y]);
      ns.forEach((n) => Q.storyLife.hold(n, true));
    }
    stage(t, ns);
  };
}
/* put a story person somewhere else for a step (Q.enter): where they stand, and what they look toward */
function stand(Q, id, x, z, tx, tz) {
  const n = Q.people?.find((p) => p.id === id);
  if (!n) return;
  const ry = face(x, z, tx, tz);
  n.x = x;
  n.z = z;
  n.m.position.set(x, 0, z);
  n.m.rotation.y = ry;
  n.home = { x, z, ry };
}
/* stretch a unit rope (a cylinder one metre long) from a to b */
const _a = new THREE.Vector3(),
  _b = new THREE.Vector3(),
  _up = new THREE.Vector3(0, 1, 0);
function stretch(o, a, b) {
  _a.set(a[0], a[1], a[2]);
  _b.set(b[0], b[1], b[2]).sub(_a);
  const L = _b.length();
  o.position.copy(_a).addScaledVector(_b, 0.5);
  o.scale.set(1, L, 1);
  o.quaternion.setFromUnitVectors(_up, _b.normalize());
  return o;
}
const ROPE = solid(0x9a8458, 0.95),
  IRON = solid(0x2b2b2e, 0.6, 0.5),
  LIME = solid(0xbab2a0, 0.95);
const unit = (r, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), m);
/* Q.reveal: a look's own change, from 0 (as you find it) to 1 (changed) */
const span = (k, a, b) => smooth(a, b, +k);
const tale = (o) => { o.traverse((n) => (n.userData.noBatch = true)); return o; };
/* boulders along a river's edge in loose groups of mixed sizes: a big one half sunk in the bank, smaller ones round it, a few out in the shallows,
   with stretches of bare gravel between (owner, 17 December 2026: "rocks ... look unrealistic, place them better": they had stood in one even
   row, each about the same size and spacing, each alone in the water). edge is the water line's z; skip is a list of [x, half-width] to keep clear. */
function shoreStones(Q, { from, to, edge, y, skip = [], seed = 1 }) {
  const rr = (k) => { const v = Math.sin(k * 127.1 + seed * 71.3 + 311.7) * 43758.5453; return v - Math.floor(v); };
  let x = from, i = 0;
  while (x < to) {
    x += 2.4 + rr(i * 3 + 1) * 5.5;
    if (skip.some(([sx, w]) => Math.abs(x - sx) < w)) continue;
    const n = 1 + Math.floor(rr(i * 3 + 2) * 4), big = 0.32 + rr(i * 3 + 3) * 0.3;
    for (let j = 0; j < n; j++, i++) {
      const sz = j === 0 ? big : 0.1 + rr(i * 7 + 4) * big * 0.55,
        dx = j === 0 ? 0 : (rr(i * 7 + 5) - 0.5) * 1.8, dz = (rr(i * 7 + 6) - 0.6) * (j === 0 ? 0.9 : 1.8),
        z = edge + dz, sink = 0.1 + rr(i * 7 + 8) * 0.2;
      add(Q, rock(sz, i + seed * 3, rr(i * 7 + 9) < 0.6 ? 0x7e786a : 0x958d7c), x + dx, z, y + dz * 0.3 - sz * sink, rr(i * 7 + 10) * 6.28);   /* the bank falls toward the water, and each stone sits a little way into it */
    }
    i++;
  }
}
/* a rock of limestone, rough and pale, flat-bottomed */
function rock(s = 1, seed = 1, tint = 0x8e8878) {
  const g = new THREE.IcosahedronGeometry(1, 1),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i),
      k = 1 + 0.22 * Math.sin(x * 5.1 + seed) * Math.cos(z * 4.3 + seed * 2) + 0.12 * Math.sin(y * 7 + seed);
    p.setXYZ(i, x * k, Math.max(-0.2, y) * k * 0.7, z * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, solid(tint, 0.95, 0, { flatShading: true }));
  m.scale.setScalar(s);
  return m;
}
/* the gorge's far wall: a steep face of pale limestone, streaked grey and rust, ledges with scrub, trees along the top */
function gorgeCliff(L = 120, H = 16, seed = 1) {
  /* the gorge wall across the river: weathered grey limestone, smooth-shaded, streaked dark where water runs and greening with moss toward the top,
     then a grassy shelf running back from the edge, so every tree up there stands on ground (owner, 9 December 2026: a tiled-looking wall with trees
     floating off its edge, and "break up the trees a bit so they dont look so uniform") */
  const r = (k) => { const v = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  const top = (x) => H + 2.2 * Math.sin(x * 0.13 + seed) + 0.9 * Math.sin(x * 0.41 + seed * 2) + 0.4 * Math.sin(x * 1.3);
  const NX = 140, FACE = 16, SHELF = 6, NJ = FACE + SHELF, pos = [], col = [], idx = [];
  for (let j = 0; j <= NJ; j++)
    for (let i = 0; i <= NX; i++) {
      const x = -L / 2 + (i / NX) * L, T = top(x);
      let y, z, c;
      if (j <= FACE) {
        const u = j / FACE;
        y = u * T;
        z = 1.4 * Math.sin(x * 0.21 + seed) + 0.8 * Math.sin(x * 0.67 + y * 0.31) + 0.35 * Math.sin(x * 1.9 + y * 1.1) + 0.15 * Math.sin(x * 4.3 + y * 3.7) - 1.6 * (1 - u) * (1 - u) + (u > 0.9 ? -(u - 0.9) * 8 : 0);   /* ledges and bulges; the foot runs out in scree; the lip rounds back */
        const streak = Math.max(0, Math.sin(x * 1.7 + Math.sin(y * 0.35) * 1.5) - 0.55) * 1.6, moss = Math.min(1, Math.max(0, (u - 0.55) / 0.45) * 0.8 + Math.max(0, Math.sin(x * 0.9 + y * 0.6) - 0.6) * 1.2 * u);
        const v = 0.86 + 0.14 * Math.sin(x * 0.53 + y * 0.9) - streak * 0.28;
        c = [(0.8 + (0.4 - 0.8) * moss) * v, (0.77 + (0.5 - 0.77) * moss) * v, (0.69 + (0.3 - 0.69) * moss) * v];
      } else {
        const k = (j - FACE) / SHELF;
        y = T + 0.2 * Math.sin(x * 0.7 + k * 3);
        z = -0.8 - k * 14;
        const v = 0.85 + 0.15 * Math.sin(x * 0.37 + k * 5);
        c = [0.3 * v, 0.42 * v, 0.2 * v];
      }
      pos.push(x, y, z);
      col.push(...c);
    }
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NX; i++) { const a0 = j * (NX + 1) + i, b0 = a0 + 1, c0 = a0 + NX + 1, d0 = c0 + 1; idx.push(a0, b0, c0, b0, d0, c0); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  m.userData.noRock = true;
  m.receiveShadow = true;
  const grp0 = new THREE.Group();
  grp0.add(m);
  /* the wood along the top: clumps and gaps, broad trees of many heights, a cotton tree, palms, bamboo and scrub, set back from the edge at random */
  let x = -L / 2 + 2, i = 0;
  while (x < L / 2 - 2) {
    const k = r(i), kind = k < 0.42 ? "tree" : k < 0.62 ? "bush" : k < 0.78 ? "bamboo" : k < 0.9 ? "palm" : "tall";
    const t = kind === "tree" ? tree(4 + r(i + 0.3) * 4.5, i + seed, r(i + 0.5) * 0.3) : kind === "bush" ? bush(i + seed, 1.6 + r(i + 0.7) * 1.6) : kind === "bamboo" ? bamboo(i + seed) : kind === "palm" ? palm(6 + r(i + 0.9) * 3, i + seed) : cottonTree(10 + r(i + 1.1) * 4, i + seed);
    const back = 1.2 + r(i + 1.3) * 7;
    t.position.set(x, top(x) - 0.15, -0.8 - back);
    t.rotation.y = r(i + 1.7) * 6.28;
    t.scale.setScalar(0.8 + r(i + 1.9) * 0.45);
    grp0.add(t);
    if (r(i + 2.1) < 0.35) { const s2 = bush(i + seed + 50, 1.2 + r(i + 2.3)); const x2 = x + (r(i + 2.5) - 0.5) * 2.4; s2.position.set(x2, top(x2) - 0.1, -0.8 - 0.8 - r(i + 2.7) * 2); grp0.add(s2); }   /* scrub at the lip */
    x += r(i + 3.1) < 0.18 ? 6 + r(i + 3.3) * 6 : 1.8 + r(i + 3.5) * 3.4;   /* now and then a gap of open ground */
    i++;
  }
  return grp0;
}
/* a far ring of wooded hills, as every place of the game's country has */
function hills(Q, seed, gaps = [], y = -0.6, tone = [0.2, 0.32, 0.18]) {
  /* one low wooded range, well back and darker, in front of the far ridges (main.js): a nearer, taller ring loomed over the river like a leaf blanket (owner, 9 December 2026) */
  add(Q, hillRange({ radius: 150, depth: 70, height: 26, seed: seed * 50 + 3, tone, gaps, gapWidth: 0.3, tile: 22 }), 0, 0, y);
}
/* a ground of the engine's photographs, tinted */
function field(Q, kind, size = 400, rep = 60) {
  ground(Q, new THREE.MeshStandardMaterial({ map: groundTex(kind, [rep, rep]), roughness: 0.96 }), size);
}
/* trees spread round the edge of a place, never on the walking ground */
function ringOfTrees(Q, n, r0, r1, cx = 0, cz = 0, seed = 1, skip = () => false) {
  let s = seed * 9301;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, r = r0 + rnd() * (r1 - r0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (skip(x, z)) continue;
    const k = rnd(), t = k < 0.2 ? mangoTree(6 + rnd() * 3, i + seed) : k < 0.3 ? palm(7 + rnd() * 3, i + seed) : k < 0.45 ? bush(i + seed, 1.4 + rnd()) : tree(6 + rnd() * 4, i + seed, rnd() * 0.3);
    add(Q, far(t), x, z, 0, rnd() * 6.28);
  }
}

/* ---------- 1. A pool on the Rio Cobre, at noon ----------
   The Rio Cobre runs through a gorge of limestone above Spanish Town. A general picture: a broad, slow stretch of green water with a deep pool by
   the near bank, a pale gravel beach, bamboo, a cotton tree, cliffs across the water. The player walks the beach; the water is below it. */
const POOL = [3.2, -3.4],
  WATER = -0.34;
function river() {
  const Q = base("river", [-15, -0.35, 15, 9], [-11.0, 6.0, -1.0]);
  Q.floor = "sand";
  Q.beds = { wind: 0.04, bird: 0.12, river: 0.12 };
  Q.light = { top: 0x5f9fd0, hor: 0xeee3c4, fog: [0xd8e0d0, 60, 420], sun: [0xfff0c8, 2.6, -6, 60, 8], hemi: [0xfff6e0, 0x8a9478, 2.4] };
  Q.view = { pos: [-5.5, 1.7, 5.6], look: [4.5, 0.4, -4.5] };
  /* the beach of pale gravel and sand, the bank dropping into the river, the riverbed under the water, the far bank rising to the cliffs */
  const beach = new THREE.MeshStandardMaterial({ map: groundTex("gravel", [36, 12]), roughness: 0.95 });
  const bp = plane(220, 120, beach, 0, -0.012, 59.6, Q.group);
  bp.rotation.x = -Math.PI / 2;
  bp.name = "terrain";
  const bed = plane(220, 40, new THREE.MeshStandardMaterial({ map: groundTex("sand", [40, 8], [120, 108, 80]), roughness: 1 }), 0, -1.3, -20, Q.group);
  bed.rotation.x = -Math.PI / 2;
  const bankGeo = new THREE.PlaneGeometry(220, 1.8, 110, 1);
  const bank = mesh(bankGeo, new THREE.MeshStandardMaterial({ map: groundTex("dirt", [80, 1], [110, 96, 70]), roughness: 1 }), 0, -0.66, -0.75, Q.group);
  bank.rotation.x = -Math.PI / 2 - 0.85;
  /* boulders along the water's edge in loose groups of mixed sizes, big ones half sunk in the bank, small ones round them and a few out in the
     shallows, with stretches of bare gravel between (owner, 17 December 2026: "rocks ... look unrealistic, place them better": they had stood in
     one even row, each the same size and spacing, each alone in the water) */
  shoreStones(Q, { from: -30, to: 30, edge: -0.75, y: -0.2, skip: [[10.4, 2.0], [0.6, 3.0], [POOL[0], 2.5]], seed: 1 });   /* clear of the washing rock, the boat and the pool's view */
  /* the river: a broad slow stream, and the pool's deep water over it */
  const stream = createStream(Q.group, { points: [[-90, -9.5], [-40, -8.6], [0, -8.4], [40, -9.2], [90, -8.4]], width: 17, y: WATER, seed: 5, kind: "thames", pools: [[POOL[0], POOL[1], 3.2], [-14, -7, 3]] });
  Q.tickers.push((t) => stream.tick?.(t));
  Q.walls.push([-60, -40, 60, -0.42]);
  /* across the river: the far bank, bamboo along it, the limestone cliffs of the gorge, wooded hills over them */
  const farBank = plane(220, 10, new THREE.MeshStandardMaterial({ map: groundTex("dirt", [60, 4], [104, 98, 66]), roughness: 1 }), 0, 0.4, -20.5, Q.group);
  farBank.rotation.x = -Math.PI / 2 + 0.12;
  add(Q, far(gorgeCliff(140, 16, 7)), 0, -29, 0);
  {   /* along the foot of the far wall: bamboo in clumps with gaps, scrub and the odd tree, never in a row */
    const rr = (k) => { const v = Math.sin(k * 91.7 + 13.3) * 43758.5453; return v - Math.floor(v); };
    let x = -36, i = 0;
    while (x < 36) {
      const k = rr(i), o = k < 0.55 ? bamboo(i + 3) : k < 0.8 ? bush(i + 30, 1.4 + rr(i + 0.4) * 1.8) : tree(4.5 + rr(i + 0.6) * 3, i + 60, 0.15);
      o.scale.setScalar(0.75 + rr(i + 0.8) * 0.5);
      add(Q, far(o), x, -18.6 - rr(i + 1.2) * 3.4, 0, rr(i + 1.4) * 6.28);
      x += rr(i + 1.6) < 0.2 ? 5 + rr(i + 1.8) * 5 : k < 0.55 && rr(i + 2.0) < 0.5 ? 0.9 + rr(i + 2.2) * 0.8 : 2.2 + rr(i + 2.4) * 3;   /* clumps close, gaps wide */
      i++;
    }
  }
  hills(Q, 2, [Math.PI / 2]);
  /* on the near bank: a cotton tree, bamboo clumps, a mango, scrub; a path of trodden earth to the water */
  add(Q, cottonTree(14, 5), -13.5, 1.8);
  wall(Q, -13.5, 1.8, 2.4, 2.4);
  for (const [x, z, s] of [[12.6, 3.4, 4], [14.0, 7.0, 9], [-14.4, 7.8, 12]]) { add(Q, bamboo(s), x, z); wall(Q, x, z, 1.6, 1.6); }
  add(Q, mangoTree(7, 4), 6.5, 8.6);
  wall(Q, 6.5, 8.6, 1.2, 1.2);
  ringOfTrees(Q, 30, 16, 40, 0, 12, 3, (x, z) => z < 2);
  for (const [x, z, s] of [[-8.5, 8.4, 2], [9.5, 6.2, 5], [3.6, 8.8, 7], [-3.2, 8.6, 8]]) add(Q, bush(s, 1.1), x, z);
  flowerField(Q.group, [-14, 4, 14, 9], 50, { seed: 4, clear: [[-11, 6, 2.5], [0, 6, 2]] });
  /* Mass Clarence's boat drawn up on the gravel, and a fish pot of woven cane beside it */
  /* the engine's small planked boat, as on Port Royal's spit and in The Shark Papers (owner, 9 December 2026: "we have models in other games already"), drawn up on the gravel, heeled a little, oars shipped */
  const canoe = rowBoat({ L: 3.6, beam: 1.35, depth: 0.58, wood: std(T.plank([150, 138, 112], 6, [1, 1]), 0.9), timber: solid(0x6a5038, 0.9), oars: "shipped", rudder: false });
  add(Q, canoe, 0.6, 0.35, 0.02, 0.18);
  canoe.rotation.z = 0.06;
  wall(Q, 0.6, 0.35, 3.8, 1.5);
  const pot = grp();
  cyl(0.32, 0.38, 0.6, solid(0x9a7a48, 0.95), 0, 0.3, 0, pot, 12);
  for (let k = 0; k < 5; k++) mesh(new THREE.TorusGeometry(0.34, 0.012, 4, 20), solid(0x6a5030, 0.95), 0, 0.08 + k * 0.12, 0, pot).rotation.x = Math.PI / 2;
  cyl(0.12, 0.2, 0.14, solid(0x8a6a40, 0.95), 0, 0.66, 0, pot, 10);
  solid1(Q, pot, -3.6, 0.5, 0.8, 0.8);
  /* the flat washing rock by the water, shirts spread on it to dry, a basin and a bar of soap */
  const flat = rock(1.3, 77, 0xc2bba8);
  flat.scale.set(1.6, 0.42, 1.2);
  add(Q, flat, 10.4, -0.3, -0.22);
  wall(Q, 10.4, -0.3, 2.6, 1.6);
  /* the washing spread on it to dry, lying on the rock's own shape and hanging over its edge (engine/laundry.js laidGarment; owner, 17 December 2026:
     "the clothes on the rock needs to be fixed": line garments with their pegs had been laid flat and floated over it) */
  for (const [dx, dz, c, ry, k] of [[-0.55, -0.12, 0xd04a3a, 0.3, "shirt"], [0.5, 0.05, 0xf0ece0, -0.4, "dress"], [-0.05, 0.5, 0x3a6ac0, 1.2, "shirt"]])
    Q.group.add(laidGarment(k, c, 7, { on: flat, x: 10.4 + dx, z: -0.3 + dz, ry, scale: 0.8 }));
  const basin = washBasin();   /* an open tin pan with soapy water in it (engine/laundry.js) */
  add(Q, basin, 11.7, 0.5, 0.0);
  /* the effects of noon: sun shafts standing in the pool, glints rising off it, rings spreading, a glow deep down, and the table itself, deep under the water */
  const shafts = lightShafts(Q.group, { spots: [[POOL[0] - 0.8, POOL[1] + 0.4, 1.4], [POOL[0] + 0.6, POOL[1] - 0.5, 1.8], [POOL[0] + 1.6, POOL[1] + 0.6, 1.1], [POOL[0] - 1.6, POOL[1] - 0.9, 1.2]], top: 4.2, bottom: WATER - 1.2, lean: [-1.2, 0.7], seed: 2 });
  const rings = ripples(Q.group, { x: POOL[0], z: POOL[1], y: WATER + 0.03, n: 5, maxR: 3.2, period: 6 });
  const glints = motes(Q.group, { n: 90, min: [POOL[0] - 2, WATER, POOL[1] - 2], max: [POOL[0] + 2, WATER + 0.3, POOL[1] + 2], rise: 1.4, size: 0.1, speed: 0.12, seed: 3 });
  const deep = glowDisc(Q.group, { x: POOL[0], y: WATER + 0.02, z: POOL[1], r: 2.2 });
  air(Q, { n: 70, min: [-12, 0.3, -2.5], max: [12, 2.6, 8], rise: 0.6, size: 0.05, color: 0xfff2c8, speed: 0.05, seed: 31 }, 0.45);   /* pollen and dust drifting in the sun */
  const table = goldTable(1.25);
  const TABLE_H = 0.87 * 1.25, TABLE_UNDER = WATER - 0.07 - TABLE_H, TABLE_DEEP = TABLE_UNDER - 1.2;   /* its height; at most its round top comes up a hand under the surface, gold seen through moving water, never a disc lying on it (owner, 17 December 2026: "refine the golden table look rising out of the water, or being hidden": it had sat on the water like a coin) */
  table.position.set(POOL[0], WATER - 1.4, POOL[1]);
  table.visible = false;
  Q.group.add(table);
  /* noon: k from 0 (ordinary water) to 1 (the river stilled and lit) */
  let noonK = 0.35, glintK = 0;
  const noon = (k, g) => { noonK = k; glintK = g; };
  Q.tickers.push((t) => {
    shafts.set(t, (noonK - 0.3) * 0.6);
    rings.set(t, 0.4 * (1 - noonK) + 0.12 + 0.48 * glintK, 1 - noonK * 0.8 + glintK);
    glints.set(t, 0.2 + glintK);
    deep.set(glintK * (0.5 + 0.25 * Math.sin(t * 2.3)), 1);
    table.visible = glintK > 0.02;
    table.userData.mat.emissiveIntensity = (0.3 + glintK * 0.6) * (0.85 + 0.15 * Math.sin(t * 3.1) * Math.sin(t * 1.7));   /* the light on it comes and goes with the ripples */
    table.position.x = POOL[0] + Math.sin(t * 0.9) * 0.035; table.position.z = POOL[1] + Math.sin(t * 0.7 + 1) * 0.03;   /* seen through the water it wavers, */
    table.rotation.x = Math.sin(t * 1.3) * 0.025; table.rotation.z = Math.sin(t * 1.1 + 2) * 0.025;   /* as a thing under moving water does */
  });
  Q.reveal.pool = (k) => { table.position.y = TABLE_UNDER - 0.25; noon(0.35 + span(k, 0, 0.7) * 0.65, span(k, 0.4, 1) * 0.5); };   /* "something deep gives back a glint": deeper than in the film */
  /* the river maid of the tale: glimpsed in the shallows behind the rock, turned toward the bank, then gone ("vanish when seen", Beckwith's informants, 1920s) */
  /* she comes with the words that name her ("Some people say the Fair Maids comb their hair at midday.") and fades on "vanish when seen" (review,
     13 December 2026: she came and went during the first line, out of the shot, so the look showed only the washing) */
  let maidWant = 0, maidK = 0;
  const maids = new Map(), maidOf = (n) => { let a = maids.get(n.m); if (!a) maids.set(n.m, (a = apparition(n.m, { parent: Q.group, tint: 0xc8f0ff, rise: 0.35, height: 1.6 }))); return a; };
  Q.reveal.maidrock = (k) => { if (+k <= 0) maidWant = 0; };
  Q.lookLine = { maidrock: (i) => { maidWant = i === 1 ? 1 : 0; } };
  Q.tickers.push((t, dt = 0.016) => {
    if (maidK === maidWant && maidK === 0) return;
    maidK += (maidWant - maidK) * Math.min(1, dt * 2.5);
    if (Math.abs(maidK - maidWant) < 0.01) maidK = maidWant;
    for (const n of taleFolk(Q, ["gt_maid"])) maidOf(n).set(maidK, t);   /* she comes and goes as a spirit does (engine/apparition.js) */
  });
  /* the films: the hook at noon, and noon again at the end */
  const film = (peak) => (t) => {
    if (t < 0) { noon(0.35, 0); lightBeat(null); return; }
    noon(span(t, 3, 9), span(t, 10, 14) * peak * (1 - span(t, 19, 23)));
    table.position.y = TABLE_DEEP + span(t, 10, 18) * (1 - span(t, 19, 24)) * (TABLE_UNDER - TABLE_DEEP) * peak;   /* and down again as the glint fades, so it sinks out of sight rather than going out (owner, 17 December 2026: "refine the golden table look rising out of the water, or being hidden") */   /* up until its round top just breaks the surface
      (review, 13 December 2026: it rose 0.7 m out of the water, its whole height forgotten, and the looks after it showed a table, not a glint) */
    table.rotation.y = t * 0.05;
    if (t > 10 && t < 10.2) lightBeat("sunbreak", 3);
    if (t > 21 && t < 21.2) lightBeat(null);
  };
  Q.films.noon = film(1);
  Q.films.end = film(1);
  Q.enter = (stage) => { if (stage === 11 || stage === 13) noon(0.35, 0); maidWant = maidK = 0; for (const n of taleFolk(Q, ["gt_maid"])) maidOf(n).set(0, 0); };
  /* people: Mass Clarence by his boat, Shanice on the beach, a woman washing at the far rock, a boy fishing from the rocks */
  person(Q, "clarence", "clarence", -2.0, 0.9, face(-2.0, 0.9, -8, 5), { kind: "watch", at: [POOL[0], POOL[1]], idles: ["OldIdle"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { held: "paddle" });
  person(Q, "shanice", "shanice", -6.4, 3.4, face(-6.4, 3.4, -11, 6), { kind: "watch", at: [POOL[0], POOL[1]], idles: ["Idle"], react: ["LookAround", "HeadTurn"], every: [4, 8] });
  crowd(Q, "gt_maid", 11.9, -0.9, -0.62, { kind: "watch", at: [9.0, 3.2], idles: ["Idle"], react: [], every: [20, 30] }, { offWall: true });   /* she turns toward the bank, half to you (owner, 17 December 2026: "the maiden in the water faces the wrong way": her back had been to the player) */   /* she stands on her rock in the river: in the water by the tale, not lost in a wall */
  crowd(Q, "aj_dee04", 13.1, 1.7, face(13.1, 1.7, 11.7, 0.5), { kind: "work", clips: ["PickUp", "Idle", "WipeSweat"], work: [5, 9], face: [10.4, -0.3] });
  Q.keepOff = [{ at: [POOL[0], 0.4], r: 1.0 }, { at: [9.6, 1.6], r: 0.9 }, { pts: [[-11, 6], [-3, 3]], w: 1.2 }];   /* the spot you look at the maid's rock from */
  return Q;
}

/* people of the tale: background bodies seen only while the tale is told (a film or a look). Hidden at every step; fade(n, k) shows one as a spirit. */
const taleFolk = (Q, looks) => Q.extras.filter((n) => looks.includes(n.look));
function showFolk(list, on) { for (const n of list) n.m.visible = on; }
function spirit(n, k, tint = 0x9cc8e0) {
  n.m.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const m = o.material;
    if (!m.userData.base) m.userData.base = { opacity: m.opacity, transparent: m.transparent, emissive: m.emissive?.getHex?.() ?? 0, ei: m.emissiveIntensity ?? 1 };
    const B = m.userData.base;
    m.transparent = k > 0 || B.transparent;
    m.opacity = B.opacity * (1 - 0.6 * k);
    m.depthWrite = k < 0.5;
    if (m.emissive) { m.emissive.setHex(k > 0 ? tint : B.emissive); m.emissiveIntensity = k > 0 ? 0.6 * k : B.ei; }
  });
}

/* ---------- 2. A small cattle farm near Spanish Town, today ----------
   A board cottage on stone piers with a veranda and fretwork, an open cart shed, a rail pen with a pair of oxen, a mango tree over the yard. */
function cottage({ w = 6, d = 4.4, h = 2.7, paint = [196, 214, 200], trim = 0xf2ece0, roofTint = [150, 152, 146], seed = 3 } = {}) {
  const g = grp(),
    pier = 0.45,
    walls = paintedBoards({ paint, boards: 7, wear: 0.4, seed }),
    zinc = weatherZinc({ tint: roofTint, rust: 0.55, seed }),
    trimM = solid(trim, 0.8),
    dark = solid(0x3a3028, 0.9);
  for (const [x, z] of [[-w / 2 + 0.2, -d / 2 + 0.2], [w / 2 - 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2 - 0.2], [w / 2 - 0.2, d / 2 - 0.2], [0, -d / 2 + 0.2], [0, d / 2 - 0.2], [-w / 2 + 0.2, d / 2 + 1.6], [w / 2 - 0.2, d / 2 + 1.6], [0, d / 2 + 1.6]])
    box(0.34, pier, 0.34, LIME, x, pier / 2, z, g);   /* stone piers */
  box(w, 0.12, d, dark, 0, pier + 0.06, 0, g);   /* the floor frame */
  const wl = (W, x, z, ry) => {
    const m = walls.clone();
    m.map = walls.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(W / 2.2, 1);
    m.bumpMap = walls.bumpMap?.clone(); if (m.bumpMap) { m.bumpMap.needsUpdate = true; m.bumpMap.repeat.set(W / 2.2, 1); }
    const p = box(W, h, 0.08, m, x, pier + h / 2 + 0.12, z, g);
    p.rotation.y = ry;
  };
  wl(w, 0, d / 2, 0); wl(w, 0, -d / 2, 0); wl(d, -w / 2, 0, Math.PI / 2); wl(d, w / 2, 0, Math.PI / 2);
  for (const [x, y, z, w0, h0] of [[-w / 2, 0, d / 2, 0.12, h], [w / 2, 0, d / 2, 0.12, h], [-w / 2, 0, -d / 2, 0.12, h], [w / 2, 0, -d / 2, 0.12, h]]) box(w0, h0, w0, trimM, x, pier + 0.12 + h0 / 2, z, g);   /* corner boards */
  /* front: a panelled door and two jalousie windows with painted frames; jalousies on the sides */
  const door = W.makeDoor({ w: 0.9, h: 2.0, kind: "four", leaves: 1, color: 0x6a3a2a, frame: trim, handle: "knob" });
  door.position.set(0, pier + 0.12, d / 2 + 0.045);
  g.add(door);
  for (const x of [-w * 0.3, w * 0.3]) { const j = jalousie(0.9, 1.15, { color: 0x4a7a5a, open: 0.55, frame: trim }); j.position.set(x, pier + 1.55, d / 2 + 0.07); g.add(j); }
  for (const z of [-d * 0.2, d * 0.2]) for (const s of [-1, 1]) { const j = jalousie(0.8, 1.05, { color: 0x4a7a5a, open: 0.35, frame: trim }); j.position.set(s * (w / 2 + 0.07), pier + 1.55, z); j.rotation.y = s * Math.PI / 2; g.add(j); }
  /* the hip roof of zinc, a ridge cap */
  const R = 1.25, ov = 0.4, Wd = w / 2 + ov, Dd = d / 2 + ov, ridge = Math.max(0.3, Wd - Dd);
  const v = [-Wd, 0, -Dd, Wd, 0, -Dd, Wd, 0, Dd, -Wd, 0, Dd, -ridge, R, 0, ridge, R, 0], idx = [0, 4, 5, 0, 5, 1, 2, 5, 4, 2, 4, 3, 3, 4, 0, 1, 5, 2], uv = [0, 0, 4, 0, 4, 2, 0, 2, 1, 1, 3, 1];
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx);
  const roof = mesh(rg.toNonIndexed(), zinc, 0, pier + 0.12 + h, 0, g);
  roof.geometry.computeVertexNormals();
  box(ridge * 2 + 0.1, 0.08, 0.2, solid(0x8a8c88, 0.6, 0.5), 0, pier + 0.12 + h + R + 0.02, 0, g);
  /* the veranda across the front: a board floor, turned posts, a rail with balusters, a fretwork frieze, its own lean-to of zinc, steps down */
  const vd = 1.7;
  box(w, 0.1, vd, solid(0x8a6a4a, 0.85), 0, pier + 0.05, d / 2 + vd / 2, g);
  for (const x of [-w / 2 + 0.2, -1.0, 1.0, w / 2 - 0.2]) cyl(0.06, 0.07, h - 0.1, trimM, x, pier + 0.1 + (h - 0.1) / 2, d / 2 + vd - 0.1, g, 8);
  for (const s of [-1, 1]) {
    const L = w / 2 - 1.2;
    box(L, 0.06, 0.08, trimM, s * (1.0 + L / 2 + 0.05), pier + 0.95, d / 2 + vd - 0.1, g);
    for (let k = 0; k < Math.round(L / 0.16); k++) box(0.035, 0.8, 0.035, trimM, s * (1.15 + k * 0.16), pier + 0.52, d / 2 + vd - 0.1, g);
  }
  const fret = mesh(new THREE.PlaneGeometry(w - 0.2, 0.32), fretMat({ color: "#f2ece0", kind: "scallop" }), 0, pier + h - 0.2, d / 2 + vd - 0.09, g);
  fret.material.map.repeat?.set((w - 0.2) / 1.2, 1);
  const lean = box(w + 0.4, 0.05, vd + 0.4, zinc, 0, pier + h + 0.18, d / 2 + vd / 2, g);
  lean.rotation.x = 0.14;
  for (const [y, z] of [[0.3, d / 2 + vd + 0.25], [0.15, d / 2 + vd + 0.55]]) box(1.4, 0.12, 0.3, LIME, 0, y - 0.06, z, g);   /* steps */
  /* a concrete water tank at the back corner, a gutter running to it */
  cyl(0.8, 0.8, 1.6, solid(0xb8b2a4, 0.95), w / 2 + 0.9, 0.8, -d / 2 + 0.6, g, 20);
  cyl(0.85, 0.85, 0.08, solid(0x9a958a, 0.9), w / 2 + 0.9, 1.64, -d / 2 + 0.6, g, 20);
  box(0.1, 0.1, d, solid(0x8a8c88, 0.6, 0.5), w / 2 + 0.38, pier + h + 0.05, 0, g);
  return g;
}
function shedBuild() {
  const g = grp(),
    oak = solid(0x6a4c34, 0.9),
    boards = paintedBoards({ paint: [140, 116, 84], boards: 9, wear: 0.7, seed: 8, gap: true }),
    zinc = weatherZinc({ tint: [140, 138, 130], rust: 0.8, seed: 9 });
  for (const [x, z] of [[-2.5, -1.5], [2.5, -1.5], [-2.5, 1.5], [2.5, 1.5], [0, 1.5]]) box(0.14, 2.5, 0.14, oak, x, 1.25, z, g);
  box(5.2, 0.14, 0.14, oak, 0, 2.45, 1.5, g);
  box(5.0, 2.3, 0.06, boards, 0, 1.15, -1.5, g);
  for (const s of [-1, 1]) box(0.06, 2.3, 3.0, boards, s * 2.5, 1.15, 0, g);
  const roof = box(5.6, 0.05, 3.7, zinc, 0, 2.62, 0.05, g);
  roof.rotation.x = -0.1;
  /* the trestle the yoke rests on, and a second yoke hung on the back wall */
  const tr = grp(g, -1.35, 0, 0.9);
  box(0.44, 0.06, 0.24, oak, 0, 0.89, 0, tr);   /* short, so the yoke's bows hang clear either side of it */
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const l = box(0.05, 0.92, 0.05, oak, s * 0.17, 0.45, t * 0.08, tr); l.rotation.z = s * 0.12; }
  const hung = P.yoke();
  hung.position.set(-0.6, 1.6, -1.4);
  hung.rotation.x = Math.PI / 2;
  g.add(hung);
  /* tools: a hoe and a machete on pegs, a sack of feed, a bucket */
  box(0.04, 1.4, 0.04, oak, 1.0, 1.0, -1.42, g).rotation.z = 0.2;
  box(0.25, 0.12, 0.02, IRON, 1.13, 1.66, -1.42, g);
  return g;
}
function chainHeap(g, x, z) {
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.05, 0.014, 5, 10), IRON, 60),
    o = new THREE.Object3D();
  let i = 0;
  for (let k = 0; k < 30; k++) { o.position.set(0, 2.15 - k * 0.075, 0); o.rotation.set(0, (k % 2) * Math.PI / 2, 0); o.updateMatrix(); links.setMatrixAt(i++, o.matrix); }
  for (let k = 0; k < 30; k++) { const a = k * 0.55, r = 0.25 + (k % 3) * 0.05; o.position.set(Math.cos(a) * r, 0.04 + (k > 15 ? 0.05 : 0), Math.sin(a) * r); o.rotation.set(Math.PI / 2, 0, a); o.updateMatrix(); links.setMatrixAt(i++, o.matrix); }
  const c = grp(g, x, 0, z);
  c.add(links);
  /* the grappling iron: a shank and four curved prongs */
  const hook = grp(c, 0.5, 0.1, 0.1);
  cyl(0.025, 0.025, 0.55, IRON, 0, 0.28, 0, hook, 6);
  for (let k = 0; k < 4; k++) { const p = mesh(new THREE.TorusGeometry(0.12, 0.018, 5, 10, Math.PI * 0.8), IRON, 0, 0.1, 0, hook); p.rotation.set(0, k * Math.PI / 2, Math.PI * 1.1); }
  c.traverse((n) => (n.userData.noBatch = true));
  return c;
}
const PEN = [-0.6, -5.4, 4.6, -1.2];
function farm() {
  const Q = base("farm", [-13, -8.6, 13, 8], [0.0, 6.5, 0]);
  Q.floor = "grass";
  Q.beds = { wind: 0.05, bird: 0.16, hens: 0.04 };
  Q.light = { top: 0x6aa6d0, hor: 0xece0c0, fog: [0xd4dccc, 70, 420], sun: [0xffe8c0, 2.4, -24, 44, 18], hemi: [0xfff4dc, 0x7f8f6c, 2.4] };
  Q.view = { pos: [0, 1.7, 6.5], look: [2, 1, -3] };
  field(Q, "grass", 400, 80);
  strip(Q, 16, 9, new THREE.MeshStandardMaterial({ map: groundTex("dirt", [8, 4.5]), roughness: 1, transparent: true, opacity: 0.85, depthWrite: false }), 0, -2.5);
  hills(Q, 7);
  add(Q, cottage(), -7.6, -6.1);
  Q.walls.push([-11.2, -9.0, -3.9, -1.8]);
  add(Q, shedBuild(), 8.5, -5.4);
  Q.walls.push([5.8, -7.1, 11.2, -6.7], [5.8, -7.1, 6.2, -3.7], [10.8, -7.1, 11.2, -3.7]);
  wall(Q, 7.15, -4.5, 1.2, 0.5);   /* the trestle */
  const chain = chainHeap(Q.group, 9.85, -4.3);
  wall(Q, 9.85, -4.3, 1.1, 1.1);
  /* the rail pen, its gate open, the trough, and the pair of oxen inside */
  const rail = solid(0x7a6248, 0.92), pen = grp();
  const [x0, z0, x1, z1] = PEN;
  for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x0, z0, x0, z1], [x1, z0, x1, z1], [x0, z1, 1.2, z1], [2.8, z1, x1, z1]]) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.8));
    for (let k = 0; k <= n; k++) box(0.12, 1.3, 0.12, rail, ax + ((bx - ax) * k) / n, 0.65, az + ((bz - az) * k) / n, pen);
    for (const y of [0.45, 0.9, 1.25]) { const r = box(L, 0.08, 0.06, rail, (ax + bx) / 2, y, (az + bz) / 2, pen); r.rotation.y = -Math.atan2(bz - az, bx - ax); }
  }
  Q.group.add(pen);
  Q.walls.push([x0 - 0.1, z0 - 0.1, x1 + 0.1, z0 + 0.1], [x0 - 0.1, z0, x0 + 0.1, z1], [x1 - 0.1, z0, x1 + 0.1, z1], [x0, z1 - 0.1, 1.25, z1 + 0.1], [2.75, z1 - 0.1, x1, z1 + 0.1]);
  const trough = grp();
  box(1.4, 0.4, 0.5, solid(0x9a958a, 0.95), 0, 0.2, 0, trough);
  box(1.3, 0.04, 0.4, waterMaterial({ color: 0x5a7a6a, deep: 0x3a5a4a, repeat: [1, 1] }), 0, 0.37, 0, trough);
  solid1(Q, trough, 3.7, -4.7, 1.4, 0.5);
  const oxA = bull(0x7a5234, "stand", 3), oxB = bull(0xa8845a, "stand", 4);
  add(Q, oxA, 1.4, -3.4, 0, -Math.PI / 2);   /* side by side, facing the yard, ready for the yoke on their necks */
  add(Q, oxB, 2.6, -3.4, 0, -Math.PI / 2);
  wall(Q, 2.0, -3.4, 2.4, 3.0);
  Q.walls.push([PEN[0], PEN[1], 0.8, PEN[3] - 0.1]);   /* the rest of the pen, left of the oxen: inside the rails, not a pocket to walk into */
  /* trees, bananas, a cart by the house, hens, a dog */
  add(Q, mangoTree(8, 6), -1.5, -8.0); wall(Q, -1.5, -8.0, 1.2, 1.2);
  add(Q, breadfruit(8, 4), -11.6, 2.4); wall(Q, -11.6, 2.4, 1.0, 1.0);
  add(Q, ackee(6, 2), 11.6, 3.0); wall(Q, 11.6, 3.0, 1.0, 1.0);
  for (let i = 0; i < 9; i++) add(Q, banana(i + 2, i % 3 === 0), 9.8 + (i % 3) * 1.4, 5.0 + Math.floor(i / 3) * 1.3);
  Q.walls.push([9.2, 4.4, 13, 8.4]);
  const c = cart(2.4, 1.3);
  solid1(Q, c, -2.0, -6.0, 2.6, 1.5, Math.PI / 2 + 0.1);   /* end-on beside the cottage's water tank, clear of it */
  for (const [x, z, ry] of [[-2.45, -7.95, 0.4], [-2.35, -7.35, 1.3]]) add(Q, sack(), x, z, 0, ry);   /* sacks of feed in the corner behind the cart */
  wall(Q, -2.6, -7.9, 1.6, 1.4);
  for (let i = 0; i < 5; i++) { const h = hen(i + 1); h.userData.noBatch = true; add(Q, h, -5 + (i % 3) * 0.9, -0.6 + Math.floor(i / 3) * 0.8, 0, i); Q.tickers.push((t, dt) => h.userData.tick(t, dt)); }   /* the hens move (engine/animals.js) */
  const dog = yardDog({ points: [[-6, 1.2], [-3.5, 2.6], [-5.2, 3.4]], seed: 5 });
  Q.group.add(dog);
  Q.tickers.push((t, dt) => dog.userData.tick?.(t, dt));
  ringOfTrees(Q, 26, 18, 44, 0, 0, 7, (x, z) => z > 6 && Math.abs(x) < 6);
  flowerField(Q.group, [-12, 0.5, -4, 7.5], 30, { seed: 6 });
  air(Q, { n: 60, min: [-5, 0.2, -6], max: [7, 2.4, 1], rise: 0.5, size: 0.05, color: 0xfff0c8, speed: 0.04, seed: 32 }, 0.4);   /* dust hanging in the yard light */
  air(Q, { n: 30, min: [0.6, 0.0, -4.6], max: [3.4, 0.35, -2.2], rise: 0.4, size: 0.18, color: 0xc8a878, speed: 0.04, seed: 33 }, 0.22);   /* dust stirred under the oxen in the pen */
  /* looks: the yoke on the trestle lifts and turns to show its two neck bows; the chain swings on its beam */
  Q.reveal.yokelook = (k) => {
    const y = Q.items.yoke;
    if (!y || y.parent !== Q.group || S_placed(Q)) return;
    const u = span(k, 0, 0.5) * (1 - span(k, 0.75, 1));
    y.position.y = TASKS.yoke.start[1] + u * 0.25;
    y.rotation.x = u * 0.9;
  };
  Q.reveal.chain = (k) => { const u = +k < 1 ? Math.sin(+k * Math.PI * 3) * (1 - +k) : 0; chain.rotation.z = u * 0.12; };
  person(Q, "rupert", "rupert", 3.4, -0.2, face(3.4, -0.2, 0, 6), { kind: "watch", at: [0, 6], idles: ["IdleM"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { held: "stick" });
  crowd(Q, "man2025", -2.2, -3.6, face(-2.2, -3.6, -2.0, -6.0), { kind: "work", clips: ["IdleM", "WipeSweat", "LookAround"], work: [5, 9], face: [-2.0, -6.0] });
  Q.keepOff = [{ at: [7.15, -2.7], r: 0.8 }, { at: [9.4, -2.4], r: 0.8 }, { at: [2.0, -0.9], r: 0.9 }];
  return Q;
}
const S_placed = (Q) => Q.items.yoke && Q.items.yoke.position.distanceTo(new THREE.Vector3(TASKS.yoke.start[0], TASKS.yoke.start[1], TASKS.yoke.start[2])) > 0.6;

/* ---------- 3. A blue hole at night: Miss Pearl's fire and the Lucea tale ----------
   A round, steep-sided pool in limestone, its water lit deep blue, forest round it, a fire on the rim. A general picture: no picture of the Lucea hole is known. */
const HC = [0, -3.4],
  HR = 4.4,
  HW = -3.0;
function hole() {
  const Q = base("hole", [-8, -1.2, 8, 8], [0, 7.2, 0]);
  Q.floor = "grass";
  Q.beds = { wind: 0.03, owl: 0.2, fire: 0.06, cricket: 0.07, frog: 0.35 };   /* the blue hole by night: crickets and frogs (owner, 10 December 2026) */
  Q.light = { top: 0x0c1a30, hor: 0x2a3a52, stars: 1, moon: 1, fog: [0x10182a, 18, 120], sun: [0x8aa0d0, 0.5, 30, 40, -20], hemi: [0x5a6a9a, 0x1a1a22, 0.9], fill: 1.4 };
  Q.view = { pos: [0, 1.7, 7.2], look: [0, -1.6, -3] };
  /* the ground with a round hole cut in it */
  const sh = new THREE.Shape([new THREE.Vector2(-200, -200), new THREE.Vector2(200, -200), new THREE.Vector2(200, 200), new THREE.Vector2(-200, 200)]);
  const hp = new THREE.Path();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = HR * (1 + 0.05 * Math.sin(a * 5) + 0.03 * Math.sin(a * 11)); hp[i ? "lineTo" : "moveTo"](HC[0] + Math.cos(a) * r, -(HC[1]) + Math.sin(a) * r); }
  sh.holes.push(hp);
  const gtex = groundTex("grass", [80, 80], [70, 86, 52]);
  const gm = new THREE.MeshStandardMaterial({ map: gtex, roughness: 1 });
  const gg = new THREE.ShapeGeometry(sh, 4);
  const gp = gg.attributes.position, guv = new Float32Array(gp.count * 2);
  for (let i = 0; i < gp.count; i++) { guv[i * 2] = gp.getX(i) / 400 + 0.5; guv[i * 2 + 1] = gp.getY(i) / 400 + 0.5; }
  gg.setAttribute("uv", new THREE.BufferAttribute(guv, 2));
  const gmesh = mesh(gg, gm, 0, -0.012, 0, Q.group);
  gmesh.rotation.x = -Math.PI / 2;
  gmesh.name = "terrain";
  /* the cliff inside the hole: pale limestone, rough, streaked dark, dropping to the water */
  const cg = new THREE.CylinderGeometry(HR, HR * 0.92, 3.6, 48, 6, true);
  const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.05 * Math.sin(a * 5) + 0.03 * Math.sin(a * 11) + 0.05 * Math.sin(a * 23 + y * 3) * (y < 1.7 ? 1 : 0); cp.setXYZ(i, x * k, y, z * k); }
  cg.computeVertexNormals();
  /* colour by depth: pale grey limestone at the lip, going green with moss, then lit blue from the water below */
  const ccol = new Float32Array(cp.count * 3), top = new THREE.Color(0x9a978a), mid = new THREE.Color(0x4a5a44), low = new THREE.Color(0x3a8aa8), cc = new THREE.Color();
  for (let i = 0; i < cp.count; i++) { const v = (cp.getY(i) + 1.8) / 3.6, n = 0.85 + 0.15 * Math.sin(i * 12.9898); if (v > 0.55) cc.copy(mid).lerp(top, (v - 0.55) / 0.45); else cc.copy(low).lerp(mid, v / 0.55); cc.multiplyScalar(n); ccol.set([cc.r, cc.g, cc.b], i * 3); }
  cg.setAttribute("color", new THREE.BufferAttribute(ccol, 3));
  const cliff = mesh(cg, new THREE.MeshStandardMaterial({ map: buildingMat("stone", { tint: 0xd0ccc0 }).map, vertexColors: true, roughness: 0.95, side: THREE.BackSide, emissive: 0x0a3a52, emissiveIntensity: 0.35 }), HC[0], -1.8, HC[1], Q.group);
  cliff.userData.noRock = true;
  void cliff;
  const wM = waterMaterial({ color: 0x2ab4d8, deep: 0x042a48, radial: true, opacity: 0.95 });
  wM.clearcoatRoughness = 0.4; wM.envMapIntensity = 0.2;   /* no hard mirror of the moon on the water: it read as a glowing dot on the screen */
  const wp = mesh(new THREE.CircleGeometry(HR, 48), wM, HC[0], HW, HC[1], Q.group);
  wp.rotation.x = -Math.PI / 2;
  wp.userData.noBatch = wp.userData.water = wp.userData.noAudit = true;
  const blueGlow = glowDisc(Q.group, { x: HC[0], y: HW + 0.03, z: HC[1], r: 3.6, color: 0x60d0ff });
  const holeLight = new THREE.PointLight(0x5ac8ff, 6, 9, 1.6);
  holeLight.position.set(HC[0], HW - 0.25, HC[1]);
  Q.group.add(holeLight);
  /* rim stones, ferns and vines hanging down the cliff */
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + 0.1, r = HR + 0.35; add(Q, rock(0.32 + (i % 4) * 0.08, i + 9, 0x6e6a5e), HC[0] + Math.cos(a) * r, HC[1] + Math.sin(a) * r, -0.08, i); }
  const vineM = new THREE.MeshStandardMaterial({ color: 0x3a5a2a, roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = HR * 0.98, L = 1.0 + (i % 5) * 0.45, v = plane(0.12 + (i % 3) * 0.08, L, vineM, HC[0] + Math.cos(a) * r, -L / 2, HC[1] + Math.sin(a) * r, Q.group); v.rotation.y = -a + Math.PI / 2; }
  /* keep off the hole: a ring of short walls just outside the rim */
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = HR + 0.55; wall(Q, HC[0] + Math.cos(a) * r, HC[1] + Math.sin(a) * r, 1.6, 1.6); }
  wall(Q, HC[0], HC[1], HR * 1.42, HR * 1.42);   /* the water itself, inside the ring */
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = HR - 0.7; wall(Q, HC[0] + Math.cos(a) * r, HC[1] + Math.sin(a) * r, 1.6, 1.6); }   /* and its edge, between that and the rim ring */
  /* the forest round the clearing: tall dark trees, bushes, a cotton tree */
  add(Q, cottonTree(15, 9), -7.6, -6.8);
  ringOfTrees(Q, 40, 10, 30, 0, 0, 11, (x, z) => z > 9 && Math.abs(x) < 3);
  for (const [x, z, s] of [[-7.2, 3.2, 3], [7.4, 1.8, 5], [-6.8, 7.4, 6], [7.0, 7.6, 7], [6.4, -3.6, 8], [-6.2, -0.4, 9]]) { add(Q, bush(s, 1.5), x, z); wall(Q, x, z, 1.2, 1.2); }
  /* Miss Pearl's fire, two logs to sit on, the lantern on a stone and the post at the rim to hang it on */
  const fire = hearthFire({ s: 0.85, seed: 2 });
  fire.userData.noBatch = true;
  add(Q, fire, 4.2, 6.0);
  firePool(fire, { intensity: 3.0, distance: 10, colour: 0xff9a4e, y: 0.5 });
  wall(Q, 4.2, 6.0, 1.0, 1.0);
  Q.tickers.push((t) => fire.userData.tick?.(t));
  air(Q, { n: 40, min: [3.9, 0.45, 5.7], max: [4.5, 0.7, 6.3], rise: 2.4, size: 0.05, color: 0xffa040, speed: 0.35, seed: 34 }, 0.9);   /* sparks going up off the fire */
  for (const [x, z, ry] of [[5.6, 5.0, 0.6], [2.7, 6.8, -0.4]]) { const lg = cyl(0.2, 0.22, 1.5, solid(0x5a4030, 0.95), 0, 0.2, 0, grp(), 10); lg.rotation.z = Math.PI / 2; solid1(Q, lg.parent, x, z, 1.5, 0.5, ry); }
  const flat = grp();   /* the flat stone the lantern stands on */
  const fs = cyl(0.25, 0.31, 0.16, solid(0x7a746a, 0.95), 0, 0.08, 0, flat, 14);
  { const pp = fs.geometry.attributes.position; for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getZ(i), pp.getX(i)), k = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k * 0.82); } fs.geometry.computeVertexNormals(); }   /* a worn, uneven stone, not a cut slab */
  add(Q, flat, -5.0, 6.2);
  const post = grp();
  cyl(0.06, 0.07, 1.45, solid(0x6a5038, 0.95), 0, 0.72, 0, post, 8);
  box(0.24, 0.04, 0.04, IRON, 0.08, 1.4, 0, post);
  solid1(Q, post, -3.1, 2.0, 0.3, 0.3);
  /* fireflies over the grass, motes rising off the water when you look down */
  const flies = fireflies(Q.group, { n: 50, area: [-8, -1, 8, 8], y: [0.3, 1.6], size: 0.05, seed: 4 });
  Q.tickers.push((t) => flies(t));   /* they drift and blink (they had been built but never moved, so all fifty stood in one glowing clump) */
  const bubbles = motes(Q.group, { n: 70, min: [HC[0] - 3, HW, HC[1] - 3], max: [HC[0] + 3, HW + 0.2, HC[1] + 3], rise: 2.2, size: 0.07, color: 0xbfefff, speed: 0.1, seed: 7 });
  let glowK = 0.4, bubK = 0;
  Q.tickers.push((t) => { const g = glowK * (0.75 + 0.25 * Math.sin(t * 1.3)); blueGlow.set(g, 1); holeLight.intensity = 4 + g * 8; bubbles.set(t, bubK); });
  Q.reveal.hole = (k) => { glowK = 0.4 + span(k, 0, 0.6) * 0.5; bubK = span(k, 0.2, 0.8) * 0.8; };
  /* the tale (film): a tripod of poles over the hole, the table lowered on a rope, the Spaniards at the far rim, the guard who stays */
  const frame = tale(grp(Q.group));
  const apex = [HC[0], 5.2, HC[1]];
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.6, foot = [HC[0] + Math.cos(a) * (HR + 0.9), 0, HC[1] + Math.sin(a) * (HR + 0.9)]; frame.add(stretch(unit(0.07, solid(0x6a5038, 0.95)), foot, apex)); }
  const rope = unit(0.016, ROPE);
  frame.add(rope);
  const table = goldTable(0.9);
  frame.add(table);
  frame.visible = false;
  const splash = ripples(Q.group, { x: HC[0], z: HC[1], y: HW + 0.03, n: 6, maxR: HR * 0.9, period: 3 });
  const drops = motes(Q.group, { n: 60, min: [HC[0] - 1, HW, HC[1] - 1], max: [HC[0] + 1, HW + 0.4, HC[1] + 1], rise: 1.6, size: 0.09, color: 0xe8fbff, speed: 0.5, seed: 11 });
  const SPAN = ["xa_mendez", "xa_sailor_c", "xa_sailor2"], GUARD = ["xa_sailor"];
  // Solve the smooth descent for the instant the table feet touch water.
  let lo = 9, hi = 19;
  const lowered = t => 4.2 - span(t, 9, 19) * (4.2 - (HW - 1.2));
  for (let i = 0; i < 15; i++) {
    const mid = (lo + hi) / 2;
    if (lowered(mid) - 0.95 > HW) lo = mid;
    else hi = mid;
  }
  Q.films.hole = (t) => {
    const folk = taleFolk(Q, SPAN), guard = taleFolk(Q, GUARD);
    if (t < 0) { frame.visible = false; showFolk(folk, false); showFolk(guard, false); guard.forEach((n) => spirit(n, 0)); splash.set(0, 0); drops.set(0, 0); lightBeat(null); glowK = 0.4; return; }
    frame.visible = true;
    showFolk(folk, t < 22);
    showFolk(guard, t < 23 || t > 25.5);
    guard.forEach((n) => spirit(n, t > 25.5 ? 1 : 0));
    if (t > 21.8 && t < 22) lightBeat("cold", 2);
    const y = lowered(t);
    table.position.set(apex[0], y - 0.95, apex[2]);
    table.rotation.y = t * 0.3;
    table.visible = t < 19.5;
    stretch(rope, apex, [apex[0], y, apex[2]]);
    rope.visible = t < 19.5;
    const age = t - hi;
    splash.impact(age, 0.7);
    drops.set(Math.max(0, age), age < 0 ? 0 : Math.max(0, 1 - age / 1.6));
    glowK = 0.4 + span(t, 17, 18) * 0.8 * (1 - span(t, 20, 26));
  };
  Q.enter = () => { showFolk(taleFolk(Q, [...SPAN, ...GUARD]), false); };
  /* people: Miss Pearl by the fire, Shanice beside her; the Spaniards and the guard only in the tale */
  person(Q, "pearl", "pearl", 3.0, 4.9, face(3.0, 4.9, 0, 7.2), { kind: "watch", at: [0, 7.2], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  person(Q, "shanice", "shanice", 5.5, 4.4, face(5.5, 4.4, 4.2, 6.0), { kind: "watch", at: [4.2, 6.0], idles: ["Idle"], react: ["LookAround", "HeadTurn"], every: [4, 8] });
  crowd(Q, "xa_mendez", 0.7, -9.7, 0.0, { kind: "watch", at: [0, -3.4], react: ["HeadTurn"], every: [5, 9] });
  crowd(Q, "xa_sailor_c", -1.6, -9.5, 0.25, { kind: "watch", at: [0, -3.4], react: ["HeadTurn"], every: [5, 9] });
  crowd(Q, "xa_sailor2", 2.7, -9.1, -0.3, { kind: "watch", at: [0, -3.4], react: ["HeadTurn"], every: [5, 9] });
  crowd(Q, "xa_sailor", -6.2, -2.6, face(-6.2, -2.6, 0, -3.4), { kind: "watch", at: [0, -3.4], idles: ["IdleM"], react: [], every: [20, 30] });
  Q.keepOff = [{ at: [0, 3.4], r: 0.9 }, { at: [-3.4, 2.9], r: 0.7 }, { pts: [[0, 7.2], [0, 3.6]], w: 1.0 }];
  return Q;
}

/* ---------- 4. The Rio Cobre bank, in tale-light: the tale as it is told ----------
   Twelve yoke of oxen in two columns of six pairs, one long chain between them running down into the river, a planter, an ox-man, three men waiting.
   Shown in warm, gold light, as a told tale: it is not a record of any day. The table rises at RISE. */
const RISE = [3.2, -9.2],
  BW = -0.42,
  COLS = [-2.4, 2.4],
  ROW0 = 2.2,
  ROWD = 3.0,
  YOKE_Y = 1.27,
  YOKE_Z = 1.0;
function bank() {
  const Q = base("bank", [-16, -3.3, 16, 19], [-12.0, 9.0, -0.83]);
  Q.floor = "grass";
  Q.beds = { wind: 0.05, bird: 0.08, river: 0.1 };
  Q.light = { top: 0x8ab0c4, hor: 0xf4dca0, fog: [0xe8d4a4, 50, 360], sun: [0xffd890, 2.7, -10, 58, 10], hemi: [0xfff0c8, 0x8a8a5a, 2.5] };
  Q.view = { pos: [-12, 1.7, 9], look: [0, 0.8, -2] };
  Q.mood = "calm";
  const grass = new THREE.MeshStandardMaterial({ map: groundTex("grass", [60, 30], [130, 128, 70]), roughness: 1 });
  const gp = plane(260, 120, grass, 0, -0.012, 56.5, Q.group);
  gp.rotation.x = -Math.PI / 2;
  gp.name = "terrain";
  const trodden = new THREE.MeshStandardMaterial({ map: groundTex("dirt", [6, 10]), roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
  strip(Q, 10, 20, trodden, 0, 7.5);
  const bankS = mesh(new THREE.PlaneGeometry(260, 2.0, 120, 1), new THREE.MeshStandardMaterial({ map: groundTex("dirt", [90, 1], [118, 100, 70]), roughness: 1 }), 0, -0.68, -4.1, Q.group);
  bankS.rotation.x = -Math.PI / 2 - 0.75;
  const bed = plane(260, 40, new THREE.MeshStandardMaterial({ map: groundTex("sand", [40, 8], [110, 100, 74]), roughness: 1 }), 0, -1.35, -24, Q.group);
  bed.rotation.x = -Math.PI / 2;
  const stream = createStream(Q.group, { points: [[-90, -11.6], [-30, -11], [10, -10.8], [90, -11.8]], width: 15, y: BW, seed: 9, kind: "thames", pools: [[RISE[0], RISE[1], 3]] });
  Q.tickers.push((t) => stream.tick?.(t));
  Q.walls.push([-60, -40, 60, -3.4]);
  shoreStones(Q, { from: -32, to: 34, edge: -3.9, y: -0.4, skip: [[0, 2.0]], seed: 30 });   /* stones along the water, in loose groups (see shoreStones) */
  /* across the water: a far bank of bamboo and guango, a great house far up on its hill, wooded hills, cane on the slopes */
  const fb = plane(260, 60, new THREE.MeshStandardMaterial({ map: groundTex("grass", [60, 14], [100, 112, 60]), roughness: 1 }), 0, 0.5, -48, Q.group);
  fb.rotation.x = -Math.PI / 2 + 0.1;
  {   /* the far bank's wood: bamboo clumps, guango and scrub at uneven gaps and depths, never a row */
    const rr = (k) => { const v = Math.sin(k * 57.3 + 71.1) * 43758.5453; return v - Math.floor(v); };
    let x = -44, i = 0;
    while (x < 44) {
      const k = rr(i), o = k < 0.45 ? bamboo(i + 21) : k < 0.75 ? tree(7 + rr(i + 0.3) * 4, i + 40, 0.1) : bush(i + 70, 1.8 + rr(i + 0.5) * 1.6);
      o.scale.setScalar(0.8 + rr(i + 0.7) * 0.45);
      add(Q, far(o), x, -20 - rr(i + 0.9) * 4.5, 0.4, rr(i + 1.1) * 6.28);
      x += rr(i + 1.3) < 0.18 ? 6 + rr(i + 1.5) * 6 : 1.6 + rr(i + 1.7) * 3.6;
      i++;
    }
  }
  const gh = far(grp());
  box(14, 5.5, 9, solid(0xece4d0, 0.9), 0, 2.75, 0, gh);
  const ghRoof = W.hipRoof(14, 9, 3.2, 0.6);
  ghRoof.position.y = 5.5;
  gh.add(ghRoof);
  for (let i = -2; i <= 2; i++) box(1.2, 2.2, 0.1, solid(0x3a4a3a, 0.9), i * 2.6, 3.0, 4.55, gh);
  box(15, 0.4, 3.0, solid(0xd8d0bc, 0.9), 0, 0.2, 6.0, gh);
  gh.position.set(-40, 0.9, -48);
  gh.rotation.y = 0.35;
  Q.group.add(gh);
  hills(Q, 11);
  add(Q, cottonTree(15, 12), -13.5, -1.2); wall(Q, -13.5, -1.2, 2.6, 2.6);
  add(Q, mangoTree(8, 13), 13.6, 3.0); wall(Q, 13.6, 3.0, 1.2, 1.2);
  ringOfTrees(Q, 30, 22, 50, 0, 8, 13, (x, z) => z < 0);
  /* the oxen: twelve yoke, each pair under its yoke, every yoke tied to the one chain */
  const tints = [0x7a5234, 0x3a2c26, 0x8a6a4a, 0xa8845a, 0x5a3a28, 0x6a4a30];
  const oxen = [];
  for (let r = 0; r < 6; r++) for (const cx of COLS) {
    const z = ROW0 + r * ROWD;
    for (const s of [-0.6, 0.6]) { const b = bull(tints[(r * 2 + (cx > 0 ? 1 : 0) + (s > 0 ? 3 : 0)) % tints.length], "stand", r * 4 + (cx > 0 ? 2 : 0) + (s > 0 ? 1 : 0) + 10); add(Q, b, cx + s, z, 0, -Math.PI / 2); oxen.push({ b, x: cx + s, z }); }
    const y = P.yoke(0.6);
    y.position.set(cx, YOKE_Y, z + YOKE_Z);   /* on top of the necks, just ahead of the shoulders (measured on the bull's mesh: the neck is narrowest 1.0 m ahead, top 1.26 m, half 0.18 m wide, between the hump and the horns) */
    y.traverse((n) => (n.userData.noBatch = true));
    Q.group.add(y);
    oxen.push({ b: y, x: cx, z: z + YOKE_Z, yoke: true });
  }
  Q.walls.push([COLS[0] - 1.0, ROW0 - 1.1, COLS[0] + 1.0, ROW0 + 5 * ROWD + 1.7], [COLS[1] - 1.0, ROW0 - 1.1, COLS[1] + 1.0, ROW0 + 5 * ROWD + 1.7]);   /* each pair is 1.9 m across, horn tip to horn tip */
  /* the chains, rigged as a team is: in each column a chain runs between the two oxen of every pair, through the ring under each yoke, sagging
     between pairs; below the last pair the two chains meet at a ring on the bank, and one chain runs on from there down into the water to the table */
  const N = 260, links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.016, 5, 10), IRON, N), o = new THREE.Object3D();
  links.userData.noBatch = links.userData.noAudit = true;
  links.frustumCulled = false;
  Q.group.add(links);
  wall(Q, 0, -1.6, 0.5, 3.6);   /* the meeting ring and the chain on down the bank */
  let pull = 0, tight = 0;   /* pull: metres the whole train is dragged toward the river; tight: how straight the chain runs (0 slack) */
  const RING = YOKE_Y - 0.06, J = [0, 0.32, -1.6], C = [RISE[0], BW - 0.2, RISE[1]];
  const column = (cx) => {   /* the points of one column's chain, from the far pair down to the meeting ring */
    const pts = [];
    for (let r = 5; r >= 0; r--) {
      const zr = ROW0 + r * ROWD + YOKE_Z - pull;
      pts.push(new THREE.Vector3(cx, RING, zr));
      pts.push(new THREE.Vector3(cx, RING - 0.12 - (1 - tight) * 0.35, zr - ROWD / 2));   /* the sag between one pair and the next */
    }
    pts.pop();
    pts.push(new THREE.Vector3(cx, 0.75 - tight * 0.2, ROW0 - 1.0 - pull * 0.5), new THREE.Vector3(cx * 0.35, 0.4, -0.6 - pull * 0.3), new THREE.Vector3(J[0], J[1], J[2] - pull * 0.2));
    return new THREE.CatmullRomCurve3(pts);
  };
  const tail = () => {   /* the one chain from the meeting ring down the bank and into the water */
    const j = new THREE.Vector3(J[0], J[1], J[2] - pull * 0.2), b = new THREE.Vector3(0.6, 0.2, -3.6), c = new THREE.Vector3(C[0], C[1], C[2]);
    const mid = b.clone().lerp(c, 0.5);
    mid.y -= 0.6 * (1 - tight * 0.7);
    return new THREE.CatmullRomCurve3([j, b, mid, c]);
  };
  const SPLIT = [0, 100, 200, N];   /* links per piece: two columns, then the run to the water */
  const layChain = () => {
    const curves = [column(COLS[0]), column(COLS[1]), tail()];
    curves.forEach((cv3, ci) => {
      const a0 = SPLIT[ci], n = SPLIT[ci + 1] - a0;
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1), p = cv3.getPointAt(u), q = cv3.getPointAt(Math.min(1, u + 1 / (n - 1) + 1e-4));
        o.position.copy(p);
        o.lookAt(q);
        o.rotateZ(k % 2 ? Math.PI / 2 : 0);
        o.rotateY(Math.PI / 2);
        o.scale.set(1.5, 1, 1);
        o.updateMatrix();
        links.setMatrixAt(a0 + k, o.matrix);
      }
    });
    links.instanceMatrix.needsUpdate = true;
    for (const ox of oxen) ox.b.position.z = ox.z - pull;
  };
  layChain();
  /* the noon effects and the table */
  const table = goldTable(1.5);
  table.position.set(RISE[0], BW - 2.4, RISE[1]);
  Q.group.add(table);
  const shafts = lightShafts(Q.group, { spots: [[RISE[0] - 1, RISE[1] + 0.6, 1.2], [RISE[0] + 0.8, RISE[1] - 0.6, 1.5], [RISE[0] + 2, RISE[1] + 0.9, 0.9], [RISE[0] - 2.2, RISE[1] - 1.0, 1.0], [RISE[0] + 0.2, RISE[1] + 1.8, 0.8]], top: 6, bottom: BW - 1.2, lean: [-1.6, 0.8], seed: 5 });
  const rings = ripples(Q.group, { x: RISE[0], z: RISE[1], y: BW + 0.04, n: 6, maxR: 6, period: 3.2 });
  const glints = motes(Q.group, { n: 160, min: [RISE[0] - 2, BW + 0.1, RISE[1] - 2], max: [RISE[0] + 2, BW + 1.6, RISE[1] + 2], rise: 2.6, size: 0.12, speed: 0.15, seed: 21 });
  const drips = motes(Q.group, { n: 90, min: [RISE[0] - 1.3, BW + 0.2, RISE[1] - 1.3], max: [RISE[0] + 1.3, BW + 1.4, RISE[1] + 1.3], rise: -1.2, size: 0.07, color: 0xe8f8ff, speed: 0.9, seed: 23 });
  const halo = glowDisc(Q.group, { x: RISE[0], y: BW + 0.05, z: RISE[1], r: 4 });
  air(Q, { n: 90, min: [-10, 0.3, -3], max: [8, 3, 18], rise: 0.6, size: 0.05, color: 0xffe0a0, speed: 0.04, seed: 35 }, 0.5);   /* gold dust in the tale-light */
  const hoofDust = COLS.map((cx, i) => air(Q, { n: 70, min: [cx - 1.2, 0.0, ROW0 - 1.2], max: [cx + 1.2, 0.4, ROW0 + 5 * ROWD + 1.6], rise: 0.5, size: 0.22, color: 0xb89a6a, speed: 0.08, seed: 36 + i }, 0));   /* dust round the hooves, thicker as the team strains */
  /* the count: a small gold number over each pair, one after the other */
  const COUNT_ORDER = [1, 3, 5, 7, 9, 11, 0, 2, 4, 6, 8, 10];   /* near to far down the column on the screen's left (x = +2.4 seen from behind), then the other: each number is its place in the count */
  const nums = [];
  for (let r = 0; r < 6; r++) for (const cx of COLS) {
    const n = COUNT_ORDER.indexOf(nums.length) + 1, tex = cv(128, 128, (x, W, H) => { x.fillStyle = "rgba(40,30,10,0.8)"; x.beginPath(); x.arc(64, 64, 60, 0, 6.3); x.fill(); x.strokeStyle = "#f0c04a"; x.lineWidth = 8; x.stroke(); x.fillStyle = "#f6d070"; x.font = "bold 64px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), 64, 68); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.position.set(cx, 2.2, ROW0 + r * ROWD);
    sp.scale.setScalar(0.7);
    sp.visible = false;
    sp.renderOrder = 9;
    sp.userData.noBatch = sp.userData.noAudit = true;
    Q.group.add(sp);
    nums.push(sp);
  }
  const order = COUNT_ORDER;
  Q.reveal.count = (k) => { const n = Math.floor(+k * 12.999); order.forEach((j, i) => { nums[j].visible = +k > 0 && +k < 1 && i < n; }); };
  let noonK = 0, riseK = 0, tableT = 0, filmTime = -1;
  const pose = (t) => {
    shafts.set(t, noonK * 0.5 + riseK * 0.6);
    // The 1.32 m high tabletop breaks through on ascent, then the feet hit on descent.
    if (filmTime >= 33.9) rings.impact(filmTime - 33.9, 1.32, 1, 0.65);
    else if (filmTime >= 25.43) rings.impact(filmTime - 25.43, 1.32, 0.78, 0.65);
    else rings.set(t, 0.2 * (1 - noonK), 1 - noonK * 0.85);
    glints.set(t, riseK * 1.2);
    drips.set(t, riseK);
    halo.set(riseK * (0.65 + 0.2 * Math.sin(t * 3)), 1 + riseK * 0.3);
    table.visible = riseK > 0.01;
    table.position.y = BW - 2.4 + tableT * 2.95;
    table.rotation.y = t * 0.12;
    table.userData.mat.emissiveIntensity = 0.25 + riseK * 0.45;
    for (const d of hoofDust) d.set(t, 0.12 + tight * 0.3);
  };
  Q.tickers.push(pose);
  Q.reveal.noonwater = (k) => { noonK = span(k, 0, 0.8); };
  Q.reveal.after = (k) => { noonK = 0; riseK = 0; rings.set(performance.now() / 1000, 0.6 * (1 - span(k, 0, 1))); };
  const DIVERS = ["sp_docker", "sp_docker2", "sp_ben"];
  Q.films.rise = (t) => {
    filmTime = t;
    if (t < 0) { noonK = 0; riseK = 0; tableT = 0; pull = 0; tight = 0; layChain(); lightBeat(null); return; }
    tight = span(t, 12.5, 15) * (1 - span(t, 38, 40) * 0.6);
    noonK = span(t, 19, 23);
    riseK = span(t, 24, 26) * (1 - span(t, 33, 36));
    tableT = span(t, 24, 27.5) * (1 - span(t, 33, 36.5) * 1.15);
    pull = -span(t, 13, 16) * 0.4 + span(t, 33, 37) * 2.6;   /* the oxen lean into the yokes, then are dragged back toward the water */
    layChain();
    if (t > 24 && t < 24.2) lightBeat("sunbreak", 2);
    if (t > 36 && t < 36.2) lightBeat(null);
    for (const n of taleFolk(Q, DIVERS)) n.m.visible = t < 31;   /* the three men are never shown in the water: they leave the frame before the pull */
    pose(performance.now() / 1000);   /* the table and the light at this moment, also when the film is held still */
  };
  Q.enter = () => { for (const n of taleFolk(Q, DIVERS)) n.m.visible = true; };
  /* people: the teller (Mass Rupert) beside you, the ox-man, the planter, the three men waiting */
  person(Q, "rupert", "rupert", -9.6, 7.0, face(-9.6, 7.0, -12, 9), { kind: "watch", at: [-12, 9], idles: ["IdleM"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { held: "stick" });
  person(Q, "oxman", "oxman", -4.6, 2.6, face(-4.6, 2.6, -8, 6), { kind: "watch", at: [-2.4, 3], idles: ["IdleM"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { held: "stick" });
  crowd(Q, "sp_briggs", -5.6, -1.8, face(-5.6, -1.8, RISE[0], RISE[1]), { kind: "watch", at: [RISE[0], RISE[1]], react: ["HeadTurn", "Point"], every: [5, 9] });
  crowd(Q, "sp_docker", 5.6, -2.3, face(5.6, -2.3, RISE[0], RISE[1]), { kind: "watch", at: [RISE[0], RISE[1]], react: ["HeadTurn"], every: [6, 10] });
  crowd(Q, "sp_docker2", 6.5, -1.8, face(6.5, -1.8, RISE[0], RISE[1]), { kind: "watch", at: [RISE[0], RISE[1]], react: ["HeadTurn"], every: [6, 10] });
  crowd(Q, "sp_ben", 7.4, -2.4, face(7.4, -2.4, RISE[0], RISE[1]), { kind: "watch", at: [RISE[0], RISE[1]], react: ["HeadTurn"], every: [6, 10] });
  Q.keepOff = [{ at: [-4.5, 5.0], r: 0.8 }, { at: [-4.0, -1.0], r: 0.8 }];
  return Q;
}

/* ---------- 5. A library reading room, today ----------
   Shelves of books, a librarian's counter, a round reading table, the map of the four places on the wall, a notice board with the newspaper cutting,
   jalousie windows and a ceiling fan. A general picture of a Jamaican public library. */
let _spines;
const spines = () => _spines || (_spines = cv(512, 128, (x, Wd, H) => {
  x.fillStyle = "#3a2a1c"; x.fillRect(0, 0, Wd, H);
  let px = 2, k = 7;
  while (px < Wd) {
    const w = 10 + ((k * 37) % 13), h = H - 8 - ((k * 23) % 26), c = ["#7a2a24", "#2f4a36", "#24365a", "#8a6a2a", "#4a2a4a", "#d8ccb0", "#3a5a6a", "#6a3a1a"][k % 8];
    x.fillStyle = c; x.fillRect(px, H - h, w, h);
    x.fillStyle = "rgba(230,200,120,0.7)"; x.fillRect(px + 2, H - h + 10, w - 4, 2); x.fillRect(px + 2, H - 16, w - 4, 2);
    px += w + 1; k++;
  }
}));
function bookcase(L = 2.4, h = 2.2, dep = 0.36) {
  const g = grp(), wood = solid(0x5a3e28, 0.85), sh = 5;
  box(L, h, 0.03, wood, 0, h / 2, -dep / 2, g);
  for (const s of [-1, 1]) box(0.04, h, dep, wood, s * L / 2, h / 2, 0, g);
  for (let i = 0; i <= sh; i++) box(L, 0.03, dep, wood, 0, 0.08 + i * ((h - 0.12) / sh), 0, g);
  const tex = spines();
  for (let i = 0; i < sh; i++) {
    const m = new THREE.MeshStandardMaterial({ map: tex.clone(), roughness: 0.9 });
    m.map.needsUpdate = true; m.map.repeat.set(L / 1.2, 1); m.map.offset.x = i * 0.37;
    plane(L - 0.06, (h - 0.12) / sh - 0.05, m, 0, 0.08 + (i + 0.5) * ((h - 0.12) / sh), 0.06, g);
  }
  return g;
}
function jamaicaMap() {
  const pts = JAMAICA;   /* the true coastline, shared (engine/jamaica-outline.js) */
  const PINS = [["Lucea", -78.17, 18.45], ["Rio Cobre", -76.97, 18.02], ["Flat Bridge", -77.01, 18.11], ["Copper Hole", -76.5, 17.93]];
  const Wd = 1024, H = 520, X = (lon) => ((lon + 78.5) / 2.45) * Wd, Y = (lat) => H - ((lat - 17.6) / 1.05) * H;
  const tex = cv(Wd, H, (x) => {
    x.fillStyle = "#cfe0e4"; x.fillRect(0, 0, Wd, H);
    x.fillStyle = "#e8dcb0"; x.strokeStyle = "#7a6a4a"; x.lineWidth = 4;
    x.beginPath(); pts.forEach(([lo, la], i) => (i ? x.lineTo(X(lo), Y(la)) : x.moveTo(X(lo), Y(la)))); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "#3a2a1c"; x.font = "bold 34px Georgia, serif"; x.textAlign = "center"; x.fillText("JAMAICA", Wd / 2, 60);
    x.font = "26px Georgia, serif";
    for (const [n, lo, la] of PINS) { x.fillText(n, X(lo) + (n === "Flat Bridge" ? -70 : n === "Copper Hole" ? 40 : 0), Y(la) + (n === "Lucea" ? -26 : n === "Flat Bridge" ? -18 : 42)); }
  });
  const g = grp();
  box(2.3, 1.25, 0.03, solid(0x5a3e28, 0.8), 0, 0, -0.02, g);
  plane(2.2, 1.15, std(tex, 0.9), 0, 0, 0.0, g);
  const pins = PINS.map(([, lo, la]) => { const p = grp(g, -1.1 + (X(lo) / Wd) * 2.2, 0.575 - (Y(la) / H) * 1.15, 0.02); cyl(0.004, 0.004, 0.05, IRON, 0, 0, 0.02, p, 4).rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.022, 10, 8), solid(0xc0302a, 0.4), 0, 0, 0.05, p); p.traverse((n) => (n.userData.noBatch = true)); return p; });
  g.userData.pins = pins;
  return g;
}
function library() {
  const X = 6.5, Z = 4.5, H = 3.4;
  const Q = base("library", [-X + 0.4, -Z + 0.4, X - 0.4, Z - 0.4], [0.0, 3.4, 0]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.06 };
  Q.light = { top: 0x9ab0b8, hor: 0xf0e0c0, fog: [0xe0d4b8, 40, 200], sun: [0xfff0d0, 1.6, 30, 22, 10], hemi: [0xfff8e8, 0x8a8068, 2.4], fill: 1.4 };
  Q.view = { pos: [0, 1.7, 3.4], look: [0, 1.3, -3] };
  const wallM = buildingMat("plaster", { tint: 0xd8e4d0, repeat: [3, 1.4] });
  wallM.normalScale?.set(0.3, 0.3);
  Q.group.add(W.room({ x0: -X, z0: -Z, x1: X, z1: Z, h: H, floor: buildingMat("wood", { tint: 0x8a6a48, repeat: [6, 4.5] }), ceiling: solid(0xf0ece0, 1), beams: false }));
  for (const [a, b, c, d] of [[-X, -Z, X, -Z], [X, Z, -X, Z], [-X, Z, -X, -Z], [X, -Z, X, Z]]) W.wallRun(Q.group, [a, b, c, d], H, wallM, [], 0.4);
  Q.walls.push([-X - 0.2, -Z - 0.2, X + 0.2, -Z + 0.2], [-X - 0.2, Z - 0.2, X + 0.2, Z + 0.2], [-X - 0.2, -Z - 0.2, -X + 0.2, Z + 0.2], [X - 0.2, -Z - 0.2, X + 0.2, Z + 0.2]);
  /* a skirting board round the room */
  for (const [x, z, w, ry] of [[0, -Z + 0.21, 2 * X - 0.4, 0], [0, Z - 0.21, 2 * X - 0.4, Math.PI], [-X + 0.21, 0, 2 * Z - 0.4, Math.PI / 2], [X - 0.21, 0, 2 * Z - 0.4, -Math.PI / 2]]) { const s = box(w, 0.14, 0.03, solid(0x5a3e28, 0.8), 0, 0.07, 0, grp()); add(Q, s.parent, x, z, 0, ry); }
  /* jalousie windows down the right wall with daylight behind, the door in the front wall */
  for (const z of [-2.6, 0, 2.6]) {
    const j = jalousie(1.1, 1.4, { color: 0xe8e2d0, open: 0.7, frame: 0xf2ece0 });
    j.position.set(X - 0.21, 1.75, z); j.rotation.y = -Math.PI / 2; Q.group.add(j);
    const sky = plane(1.0, 1.3, new THREE.MeshBasicMaterial({ color: 0xcfe6f4 }), X - 0.19, 1.75, z, Q.group);
    sky.rotation.y = -Math.PI / 2;
  }
  add(Q, W.makeDoor({ w: 1.6, h: 2.3, kind: "four", leaves: 2, color: 0x6a4a30, frame: 0xf2ece0, handle: "knob" }), 0, Z - 0.21, 0, Math.PI);
  const beams = lightShafts(Q.group, { spots: [[X - 0.3, -2.6, 0.9], [X - 0.3, 0, 0.9], [X - 0.3, 2.6, 0.9]], top: 2.4, bottom: 0.02, lean: [-2.2, 0.3], seed: 7 });
  Q.tickers.push((t) => beams.set(t, 0.22));   /* daylight slanting in through the jalousies */
  air(Q, { n: 80, min: [X - 3, 0.8, -3.6], max: [X - 0.4, 2.6, 3.6], rise: 0.3, size: 0.035, color: 0xfff4dc, speed: 0.03, seed: 38 }, 0.5);   /* dust turning in that light */
  /* bookcases on the back wall and the left wall */
  for (const x of [-0.2, 2.3]) { add(Q, bookcase(2.4), x, -Z + 0.42); }
  Q.walls.push([-1.5, -Z, 3.6, -Z + 0.65]);
  for (const z of [-2.6, 2.4]) add(Q, bookcase(2.0), -X + 0.42, z, 0, Math.PI / 2);
  Q.walls.push([-X, -3.7, -X + 0.65, -1.5], [-X, 1.3, -X + 0.65, 3.5]);
  for (const z of [-3.2, -0.9]) add(Q, bookcase(2.0), X - 0.42, z + 2.0 > 2 ? z : z, 0, -Math.PI / 2);
  Q.walls.push([X - 0.65, -4.3, X, 0.2]);
  /* the librarian's counter with a lamp, a date stamp and a little bell */
  const ctr = grp();
  box(2.4, 1.0, 0.62, solid(0x6a4a30, 0.8), 0, 0.5, 0, ctr);
  box(2.5, 0.04, 0.7, solid(0x4a3020, 0.6), 0, 1.0, 0, ctr);
  const stamp = box(0.08, 0.1, 0.06, solid(0x2a2a2a, 0.6), 0.8, 1.07, 0.05, ctr); stamp.userData.rests = true;
  const bell = cyl(0.04, 0.05, 0.04, solid(0xb8963c, 0.3, 0.8), 0.45, 1.04, 0.1, ctr, 12); bell.userData.rests = true;
  const lamp = grp(ctr, -0.9, 1.02, -0.15);
  cyl(0.08, 0.1, 0.03, solid(0x2a4a3a, 0.6), 0, 0.015, 0, lamp, 12); cyl(0.01, 0.01, 0.4, solid(0xb8963c, 0.3, 0.8), 0, 0.22, 0, lamp, 6); cyl(0.06, 0.12, 0.12, solid(0x2a6a4a, 0.5), 0, 0.44, 0.05, lamp, 12);
  lamp.traverse((n) => (n.userData.rests = true));
  solid1(Q, ctr, -3.0, -2.8, 2.5, 0.7);
  /* the round reading table and four chairs; a long table with lamps by the windows */
  const rt = grp();
  cyl(0.78, 0.78, 0.05, solid(0x6a4a30, 0.7), 0, 0.775, 0, rt, 32);
  cyl(0.08, 0.12, 0.75, solid(0x4a3020, 0.8), 0, 0.375, 0, rt, 12);
  cyl(0.4, 0.45, 0.05, solid(0x4a3020, 0.8), 0, 0.025, 0, rt, 16);
  solid1(Q, rt, 2.0, 0.1, 1.5, 1.5);
  for (let i = 0; i < 4; i++) { if (i === 2) continue; const a = i * Math.PI / 2 + Math.PI / 4, ch = W.chair(solid(0x5a3e28, 0.85)); add(Q, ch, 2.0 + Math.sin(a) * 1.15, 0.1 + Math.cos(a) * 1.15, 0, a + Math.PI); wall(Q, 2.0 + Math.sin(a) * 1.15, 0.1 + Math.cos(a) * 1.15, 0.5, 0.5); }
  const lt = P.table(2.2, 0.9, 0.78, solid(0x6a4a30, 0.7));
  solid1(Q, lt, 4.6, 2.8, 2.2, 0.9, Math.PI / 2);
  /* the book on the reading table, and how it opens when you read it (owner, 17 December 2026: "the book animations at the library ... look wrong":
     the closed book was swapped for an open one that stretched out sideways). Now it is one book: the front cover and its half of the pages swing
     over on the spine, then a page turns over to page 102. */
  const open = grp(), CW = 0.235, CD = 0.32, TOP = 0.034;
  const cover = solid(0x2f4a36, 0.9), edge = solid(0xe8dcc0, 0.95), leaf = (txt) => new THREE.MeshStandardMaterial({ map: P.pageTex(txt), roughness: 0.9, side: THREE.DoubleSide });
  const half = (s, txt) => {   /* one half of the open book, s = -1 (left) or 1 (right), built out from the spine */
    const h = grp(open, 0, TOP, 0);
    box(CW, 0.012, CD, cover, s * CW / 2, -TOP + 0.006, 0, h);
    box(CW - 0.012, 0.02, CD - 0.014, edge, s * (CW / 2 - 0.004), -TOP + 0.022, 0, h);
    const pg = plane(CW - 0.014, CD - 0.02, leaf(txt), s * (CW / 2 - 0.004), 0.0012, 0, h); pg.rotation.x = -Math.PI / 2;
    return h;
  };
  half(1, "102");
  const lid = half(-1, "BLACK ROADWAYS");   /* the front cover: closed, it lies over the right half, cover up */
  const turn = grp(open, 0, TOP + 0.002, 0);   /* the page that turns over */
  const tp = plane(CW - 0.016, CD - 0.022, leaf(""), (CW / 2 - 0.006), 0, 0, turn); tp.rotation.x = -Math.PI / 2;
  open.position.set(2.0, 0.8, 0.1);
  open.visible = false;
  open.traverse((n) => { n.userData.noBatch = true; n.userData.rests = true; });
  Q.group.add(open);
  Q.reveal.page = (k) => {
    k = +k; open.visible = k > 0;
    const b = Q.items.book; if (b && b.parent === Q.group && Math.hypot(b.position.x - 2.0, b.position.z - 0.1) < 0.3) b.visible = !open.visible;   /* the laid book becomes this one */
    lid.rotation.z = -Math.PI * (1 - span(k, 0.08, 0.5));   /* the cover swings over on the spine */
    const u = span(k, 0.55, 0.88); turn.visible = u > 0 && u < 1; turn.rotation.z = Math.PI * u;   /* a page lifts on the right and turns over to the left */
    tp.position.y = 0.012 * Math.sin(Math.PI * u);   /* it bows a little as it turns */
  };
  /* the map of the four places on the left wall; its pins drop in one at a time when you look */
  const map = jamaicaMap();
  map.position.set(-X + 0.23, 1.7, 0);
  map.rotation.y = Math.PI / 2;
  map.userData.fixed = true;   /* hung on the wall */
  Q.group.add(map);
  Q.reveal.map = (k) => map.userData.pins.forEach((p, i) => p.scale.setScalar(Math.max(0.001, span(k, 0.15 + i * 0.18, 0.3 + i * 0.18))));
  /* the notice board with the newspaper cutting */
  const nb = grp();
  box(1.5, 1.0, 0.03, solid(0xa8845a, 0.95), 0, 0, 0, nb);
  const cut = grp(nb, 0.1, 0.0, 0.02);
  plane(0.42, 0.5, new THREE.MeshStandardMaterial({ map: P.pageTex("COPPER HOLE", "#efe8d8"), roughness: 0.95 }), 0, 0, 0.004, cut);
  for (const [x, y, c] of [[-0.5, 0.2, 0xf4e4a0], [-0.45, -0.25, 0xd8e8f4], [0.55, 0.25, 0xf4d0d0]]) plane(0.3, 0.32, solid(c, 0.95), x, y, 0.006, nb);
  nb.position.set(4.6, 1.65, -Z + 0.23);
  nb.traverse((n) => (n.userData.noBatch = true));
  nb.userData.fixed = true;   /* the board is on the wall, the cutting pinned to it */
  Q.group.add(nb);
  Q.reveal.cutting = (k) => { cut.rotation.z = 0.08 * span(k, 0, 0.5); cut.position.z = 0.02 + 0.012 * span(k, 0, 0.5);   /* lifts a little at its pin, still on the board */ };
  /* a ceiling fan, turning slowly, and two long lights */
  const fan = grp(Q.group, 0, H - 0.05, 0.4);
  cyl(0.015, 0.015, 0.4, solid(0x2a2a2a, 0.5), 0, -0.2, 0, fan, 6);
  const hub = grp(fan, 0, -0.42, 0);
  cyl(0.1, 0.1, 0.1, solid(0xe8e2d0, 0.5), 0, 0, 0, hub, 12);
  for (let i = 0; i < 4; i++) { const b = box(0.7, 0.012, 0.14, solid(0x6a4a30, 0.7), 0.42, 0, 0, grp(hub)); b.parent.rotation.y = i * Math.PI / 2; }
  fan.traverse((n) => (n.userData.noBatch = true));
  Q.tickers.push((t, dt) => { hub.rotation.y += (dt || 0.016) * 3.2; });
  for (const x of [-2.6, 2.6]) { const tube = box(1.2, 0.05, 0.12, new THREE.MeshBasicMaterial({ color: 0xfff8ec }), x, H - 0.05, -0.6, Q.group); void tube; }
  /* people: Miss Hyacinth behind her counter, a man browsing the right-hand shelves, a small girl looking at the map with her book */
  person(Q, "hyacinth", "hyacinth", -3.0, -3.55, 0, { kind: "watch", at: [0, 3], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  crowd(Q, "aj_guest94c", 5.2, -1.4, -Math.PI / 2, { kind: "watch", at: [6.5, -1.4], react: ["HeadTurn"], every: [6, 10] });
  crowd(Q, "girl_small", -3.6, 1.6, face(-3.6, 1.6, -6, 0.6), { kind: "watch", at: [-6.3, 0.4], react: ["HeadTurn", "LookAround"], every: [5, 9] });
  Q.keepOff = [{ at: [2.0, 1.2], r: 0.6 }, { at: [-5.2, 0.0], r: 0.6 }, { at: [4.5, -3.3], r: 0.6 }];
  return Q;
}

const builders = { river, farm, hole, bank, library };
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
