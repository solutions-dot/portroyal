/* The places of the story. Chapter 1: a lane in Kingston about 1950, with Uncle Aubrey's bench under a zinc lean-to, a mango tree, and the lane's small
   sound, Glorious Top Hi-Fi, on trestles. A general picture: no photograph of a 1950s Kingston lane was found (docs/games/soundsystem.md, "Look sources").
   Every place lists its people with something to do (engine/ambient.js behaviours), its walking walls, what the story changes in it (Q.reveal)
   and its part in a camera scene (Q.films). Story people: person(). Background people: crowd(). */
import * as THREE from "three";
import { T, std, solid, mesh, box, cyl, plane, grp, batchStatic } from "./gfx.js";
import { pavementTex } from "../../../engine/ground.js";
import { flutter } from "../../../engine/cloth-wind.js";
import * as S from "./scenery.js";
import * as P from "./props.js";
import { mangoTree, palm } from "../../../engine/flora.js";
import { AU } from "../../../engine/audio.js";
import { footPatch } from "../../../engine/contact.js";
import { hillRange } from "../../../engine/hills.js";
import { touchFirst } from "../../../engine/device.js";
import * as PP from "./period-props.js";
import { makeRidges } from "../../../engine/ridges.js";
import { TASKS } from "./steps.js";
import { AMPFX } from "./sfx.js";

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
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
function crowd(Q, look, x, z, ry, life, opts = {}) {
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...opts });
}
function ground(Q, mat, size = 500, x = 0, z = 0, y = -0.025) {
  const p = plane(size, size, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
/* a lean-to: four posts and a slanting zinc roof, open at the front */
function leanTo(w = 3.4, d = 2.4) {
  const g = grp(),
    wood = solid(0x4a3626, 0.9);
  /* the roof slopes down toward the front (+z), so each post is as tall as the roof is above it: the posts reach the sheets and stop at their underside */
  const tilt = 0.12, mid = 2.38, thick = 0.04, under = (z) => mid - z * Math.sin(tilt) - thick / 2 / Math.cos(tilt);
  for (const x of [-w / 2, w / 2]) for (const z of [d / 2, -d / 2]) { const top = under(z) + 0.02; box(0.1, top, 0.1, wood, x, top / 2, z, g); }
  const roof = box(w + 0.5, thick, d + 0.5, std(T.zinc([150, 154, 150], [3, 2]), 0.6), 0, mid, 0, g);
  roof.rotation.x = tilt;
  for (const x of [-w / 2, w / 2]) for (const z of [d / 2, -d / 2]) { const fp = footPatch(0.5, 0.5, 0.8); fp.position.set(x, 0.012, z); g.add(fp); }
  box(w, 1.5, 0.05, solid(0x7a6a52, 1), 0, 1.0, -d / 2 - 0.02, g);   /* the back boards */
  return g;
}
/* the lane's sound: two plywood boxes on trestles, a painted name board between them, and the amplifier's own shelf */
function laneSound(Q) {
  const g = grp();
  for (const x of [-1.5, 1.5]) {
    box(0.1, 0.57, 0.1, solid(0x4a3626, 0.9), x - 0.4, 0.265, 0, g);   /* the legs go 2 cm into the ground, so they stand in it and do not hover */
    box(0.1, 0.57, 0.1, solid(0x4a3626, 0.9), x + 0.4, 0.265, 0, g);
    box(0.98, 0.04, 0.14, solid(0x3a2a1c, 0.9), x, 0.02, 0, g);   /* a foot rail on the ground under each pair of legs */
    { const fp = footPatch(1.2, 0.7, 0.95); fp.position.set(x, 0.012, 0); g.add(fp); }
    const sp = P.speakerBox(1, x < 0 ? "Glorious Top" : "Hi-Fi Sound");
    sp.position.set(x, 0.55, 0);
    g.add(sp);
  }
  box(1.6, 0.06, 0.6, solid(0x7a5a3a, 0.85), 0, 0.83, 0, g);   /* the shelf the amplifier stands on */
  for (const x of [-0.6, 0.6]) box(0.08, 0.28, 0.08, solid(0x4a3626, 0.9), x, 0.7, 0, g);
  const crate = P.recordCrate(); crate.position.set(-0.35, 0.86, 0.02); crate.rotation.y = 0.12; g.add(crate);   /* the selector's crate: records and the deck */
  const sm = P.standMic(); sm.position.set(0.95, 0, 0.5); g.add(sm);
  const name = P.label("GLORIOUS TOP HI-FI", 1.5, 0.3, "#f0e6c8", "#7a1f1a", "bold");
  name.position.set(0, 1.55, 0.35);
  g.add(name);
  box(1.56, 0.34, 0.03, solid(0x5a3a22, 0.9), 0, 1.55, 0.32, g);
  for (const x of [-0.78, 0.78]) box(0.06, 0.95, 0.06, solid(0x4a3626, 0.9), x, 1.3, 0.3, g);   /* the uprights the name board is fixed to */
  return g;
}
/* Something beyond the fences, so the yard is not set on an empty plain (owner, 7 December 2026: "we need some mountains or other background fillers..
   place looks a little drab.. maybe a street"). A ring of wooded hills, the Blue Mountains blue in the haze behind them (engine/hills.js, engine/ridges.js),
   grass out beyond the trodden yard, and, when the place has a street, a road with a kerb, a pavement, poles and wires, and houses and trees across it.
   The yard's own dirt is laid by the place. Nothing here can be walked on: the place's bounds and walls keep the player inside the yard. */
function backdrop(Q, { seed = 7, street = null, green = 0x3c6634 } = {}) {
  Q.group.add(hillRange({ radius: 118, depth: 70, height: 38, seed, tone: [0.24, 0.42, 0.24] }));
  const R = makeRidges({ seed: seed + 3 }); R.toneBy(Q.light, green, Q.light.fog[0]); R.group.traverse((o) => (o.userData.far = true)); Q.group.add(R.group);
  if (!street) return;
  const { z, x0 = -60, x1 = 60 } = street, len = x1 - x0, cx = (x0 + x1) / 2, kerb = solid(0xb4aa96, 0.95);
  const road = plane(len, 4.6, std(T.concrete([60, 3]), 0.9), cx, 0.01, z, Q.group); road.rotation.x = -Math.PI / 2; road.material.color.set(0x55565a); road.name = "street";
  for (let x = x0 + 2; x < x1; x += 5) box(2.2, 0.01, 0.12, solid(0xe6dcb0, 0.8), x, 0.02, z, Q.group);   /* the centre line, dashed */
  box(len, 0.16, 0.22, kerb, cx, 0.08, z - 2.4, Q.group); box(len, 0.16, 0.22, kerb, cx, 0.08, z + 2.4, Q.group);   /* kerbs */
  box(len, 0.1, 1.6, std(pavementTex(len, 1.6), 0.95), cx, 0.05, z - 3.3, Q.group);   /* the pavement on the lane side */
  for (const [x, h] of [[-26, 7.4], [-9, 7], [8, 7.4], [26, 7]]) { const pole = S.powerPole(h); pole.position.set(x, 0, z + 3.1); Q.group.add(pole); }
  for (const [a, b] of [[-26, -9], [-9, 8], [8, 26]]) for (const dy of [0, 0.25]) { const w = box(b - a, 0.012, 0.012, solid(0x1c1a18, 0.5), (a + b) / 2, 7.3 - dy, z + 3.1, Q.group); w.position.y -= 0.35; }   /* the wires sag a little */
  const row = [[-34, [200, 180, 150], 41], [-23, [170, 190, 170], 43], [-11, [220, 190, 150], 45], [1, [190, 176, 140], 47], [13, [196, 176, 140], 49], [25, [170, 190, 170], 51], [37, [220, 190, 150], 53]];
  for (const [x, c, sd] of row) add(Q, S.stiltHouse(5.2, 3.6, { wall: c, seed: sd }), x, z + 9.5, 0, Math.PI).name = "street house";   /* across the street, facing it */
  for (const [x, h, sd] of [[-17, 6.5, 61], [6, 7, 62], [31, 6.2, 63]]) add(Q, mangoTree(h, sd), x, z + 5.6).name = "street tree";
  for (const [x, sd] of [[-3, 64], [19, 65], [-30, 66]]) add(Q, palm(7.4, sd), x, z + 5.8).name = "street tree";
}
function lane() {
  const Q = base("lane", [-13.5, -9.5, 13.5, 12.5], [0, 9.5, 0]);
  Q.floor = "dirt";
  Q.beds = { room: 0, crowd: 0.04, wind: 0.02, cricket: 0.015 };   /* dusk: a few night insects (engine cricket bed) */
  Q.light = { top: 0x3f6a9a, hor: 0xf2b472, fog: [0xe6b27e, 90, 520], sun: [0xffb070, 1.6, -30, 10, 24], hemi: [0xffd7a8, 0x6a5a48, 2.0], fill: 0.4 };
  Q.view = { pos: [-1.5, 2.4, 10.5], look: [4, 1.8, -3] };
  ground(Q, std(T.grass([90, 90], [96, 124, 66])), 900, 0, 0, -0.06);   /* grass out beyond the yard */
  ground(Q, std(T.dirt([10, 8], [150, 118, 82])), 34, 0, 1.5, -0.02);   /* the trodden yard, under the fences */
  backdrop(Q, { seed: 7, street: { z: 17.2 } });
  /* the lane is a trodden strip; a fence of zinc along the far side, and houses behind it */
  const fence = S.zincFence(34, 1.9, 3);
  add(Q, fence, -17, -9.2);
  wall(Q, 0, -9.2, 34, 0.3);
  for (const [x, c] of [[-9, [196, 176, 140]], [-1, [170, 190, 170]], [9, [220, 190, 150]]]) {
    add(Q, S.stiltHouse(5.4, 3.6, { wall: c, seed: Math.abs(x) + 2 }), x, -13.2, 0, 0).name = "lane house";
  }
  /* the near side: another fence, with a gap for the lane's entrance */
  add(Q, S.zincFence(10, 1.9, 5), -13.4, 12.4);
  add(Q, S.zincFence(10, 1.9, 7), 3.4, 12.4);
  wall(Q, -8.4, 12.4, 10, 0.3);
  wall(Q, 8.4, 12.4, 10, 0.3);
  /* the neighbours' yards, a hill behind and the lane running out of sight, so the place has an edge */
  add(Q, S.hillside(150, 60, 22, 6), 0, -40);
  add(Q, S.zincFence(21.6, 1.9, 9), -13.7, 12.4, 0, Math.PI / 2);   /* the end fences close the yard along its sides: they ran outward, away from it, and now cut through the street and its houses */
  add(Q, S.zincFence(21.6, 1.9, 11), 13.7, -9.2, 0, -Math.PI / 2);
  for (const [x, z, c, s2] of [[-22, -2, [200, 180, 150], 31], [-22, 7, [170, 190, 170], 33], [22, -2, [220, 190, 150], 35], [22, 7, [190, 176, 140], 37]]) add(Q, S.stiltHouse(5, 3.6, { wall: c, seed: s2 }), x, z, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2).name = "lane house";
  for (const [x, z, h] of [[-17, -12, 6.5], [18, -12, 7], [-18, 16, 6], [16, 18, 6.8]]) add(Q, mangoTree(h, x + 40), x, z).name = "lane tree";
  /* the walls at either end of the yard */
  wall(Q, -13.7, 1.5, 0.3, 22);
  wall(Q, 13.7, 1.5, 0.3, 22);
  /* the mango tree, which shades the box */
  solid1(Q, mangoTree(7.2, 11), 8.4, -3.2, 1.0, 1.0).name = "lane tree";
  add(Q, palm(7.5, 31), -11.5, -6.4).name = "lane tree";
  wall(Q, -11.5, -6.4, 0.6, 0.6);
  /* Aubrey's bench under a lean-to: the amplifier on it, a wireless, a tin of wire */
  add(Q, leanTo(3.4, 2.4), -6.4, -4.4);
  wall(Q, -6.4, -5.5, 3.6, 0.3);   /* the back boards; the front is open */
  const bench = S.workbench();
  add(Q, bench, -6.4, -4.1, 0, 0);
  { const fp = footPatch(1.9, 0.8, 0.85); fp.position.set(-6.4, 0.012, -4.1); Q.group.add(fp); }   /* the bench's feet on the ground */
  wall(Q, -6.4, -4.1, 1.9, 0.8);
  const amp = P.dynamic(P.amp({ lit: false }));
  amp.scale.setScalar(0.95);
  add(Q, amp, -6.4, -4.1, 0.93, 0.2);
  Q.items.amp = amp;
  add(Q, S.wireless(true), -7.1, -4.3, 0.93, 0.3);
  /* the lane's sound, on trestles by the mango tree. The amplifier ends up on its shelf. */
  const box1 = laneSound(Q);
  add(Q, box1, 5.6, 0.2, 0, 0);
  wall(Q, 5.6, 0.2, 3.8, 1.0);
  AMPFX.drive = (level, ms) => amp.userData.drive?.(level, ms);   /* the amplifier answers each tone of the listening game */
  /* put on the box, the amplifier is switched on where you can see it: the red lamp, then each valve warms in turn (about two seconds) */
  Q.placeFx = { amp: { set: (k) => amp.userData.light(k), note: "The amplifier warms up. The valves glow and the box begins to hum.", run: () => { const t0 = performance.now(), step = () => { const k = Math.min(1, (performance.now() - t0) / 2200); amp.userData.light(k); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } } };
  Q.reveal.ampcheck = (k) => amp.userData.light(+k);   /* the switch is thrown: the pilot lamp, then each valve warms in turn (props.js amp) */
  /* an old wooden chair and a stool for the dance, a drum of water, a bench along the fence */
  add(Q, S.stool(0.45), -2.2, 4.2, 0.0);
  add(Q, S.stool(0.45), -1.2, 5.0, 0.0);
  solid1(Q, S.oilDrum(0x5a6e7a), 12.8, 5.8, 0.7, 0.7);
  /* story people */
  person(Q, "aubrey", "aubrey", -5.6, -2.7, face(-5.6, -2.7, -6.4, -4.1), { kind: "work", clips: ["PickUp", "Idle"], work: [8, 14], rest: [2.5, 4], face: [-6.2, -3.9], react: ["Nod"] });
  person(Q, "lloyd", "lloyd", 2.2, 3.2, face(2.2, 3.2, 5.6, 0.2), { kind: "watch", at: [5.6, 0.2], idles: ["Idle", "HappyIdle"], react: ["Laugh", "Nod"], every: [5, 9] });
  person(Q, "vi", "vi", 7.6, 2.4, face(7.6, 2.4, 5.6, 0.2), { kind: "watch", at: [5.6, 0.2], idles: ["Idle", "HappyIdle"], react: ["Nod", "Laugh"], every: [6, 10] });
  /* neighbours: children, a woman with a basket, an old woman on a seat, two men at the fence */
  crowd(Q, "wr_kboy48", -3, 7, 0, { kind: "play", area: [-9, 3, 4, 10], run: "Run", joy: ["Cheer", "Clap"] }, { kid: true });
  crowd(Q, "wr_kgirl48", -4, 8, 0, { kind: "play", area: [-9, 3, 4, 10], run: "Run", joy: ["Cheer", "Clap"] }, { kid: true });
  Q.ambient[Q.ambient.length - 1].behaviour.chase = Q.ambient[Q.ambient.length - 2].id;
  crowd(Q, "wr_kwoman48", 11.5, 9, Math.PI, { kind: "errand", from: [11.5, 9], to: [10.8, -1.5], walk: "Walk", idle: "Idle", wait: [5, 9] });
  crowd(Q, "wr_kelder48", -11.6, 4.2, Math.PI / 2, { kind: "watch", at: [5.6, 0.2], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [8, 12] });
  crowd(Q, "wr_tman48b", 10.4, 4.6, face(10.4, 4.6, 5.6, 0.2), { kind: "watch", at: [5.6, 0.2], idles: ["Idle", "WeightShift"], react: ["Nod"], every: [8, 12] });
  Q.keepOff = [{ at: [-6.4, -4], r: 1.6 }, { at: [5.6, 1], r: 2 }, { at: [8.4, -3.2], r: 1.2 }];
  /* the dance film: the lane's people come to the box and move (acts set in main via Q.films) */
  /* the dance film (12 December 2026 review: the captions said the lane came out and danced while two people stood still). The neighbours are held
     (engine/ambient.js life.hold), walk to a ring in front of the box, listen and sway once it plays (7 s), then clap, cheer and sway together (14 s).
     Lloyd and Miss Vi dance (Dance) and the boy does the HokeyPokey; the neighbours sway, clap and cheer (ListenMusic, Clap, Cheer). Put back when the film stops. */
  const homes = new Map(), lifeOf = (n) => (Q.people.includes(n) ? Q.storyLife : Q.life), ease = (k) => k * k * (3 - 2 * k);
  const RING = [[3.0, 2.0], [8.2, 1.8], [2.6, 3.2], [8.6, 3.0], [3.6, 3.1], [7.6, 3.3], [2.0, 2.2], [9.2, 2.2], [6.4, 3.9]];   /* either side of the box, clear of the film's camera path */
  Q.films.dance = (t) => {
    const a = Q.items.amp;
    if (t >= 0 && a && a.userData.light) a.userData.light(1);
    const folk = [...Q.people, ...Q.extras].filter((n) => n.m && n.m.visible && n.amb && !/elder/.test(n.look || ""));   /* the old woman keeps her seat */
    folk.forEach((n, i) => {
      const m = n.m;
      if (t < 0) {
        const h = homes.get(n);
        if (h) { m.position.x = h.x; m.position.z = h.z; m.rotation.y = h.ry; lifeOf(n).hold(n, false); homes.delete(n); }
        return;
      }
      if (!homes.has(n)) {   /* each takes the nearest free spot, so nobody crosses the lane through the camera's path */
        const taken = new Set([...homes.values()].map((o) => o.spot)), spot = RING.map((_, j) => j).filter((j) => !taken.has(j)).sort((a, b) => Math.hypot(RING[a][0] - m.position.x, RING[a][1] - m.position.z) - Math.hypot(RING[b][0] - m.position.x, RING[b][1] - m.position.z))[0] ?? 0;
        homes.set(n, { x: m.position.x, z: m.position.z, ry: m.rotation.y, clip: null, spot }); lifeOf(n).hold(n, true);
      }
      const h = homes.get(n), [gx, gz] = RING[h.spot], d = Math.hypot(gx - h.x, gz - h.z), t0 = 0.3 + (i % 3) * 0.3, walk = Math.max(0.01, d / 1.5),
        k = ease(Math.max(0, Math.min(1, (t - t0) / walk))), moving = k > 0 && k < 1;
      m.position.x = h.x + (gx - h.x) * k;
      m.position.z = h.z + (gz - h.z) * k;
      m.rotation.y = moving ? Math.atan2(gx - h.x, gz - h.z) : k >= 1 ? Math.atan2(5.6 - gx, 0.2 - gz) : h.ry;
      const beat = Math.floor((t + i * 0.9) / 2.6), dance = ["ListenMusic", i % 2 ? "Clap" : "Cheer", "ListenMusic", n.kid ? "Cheer" : "Clap"],
        /* who dances (the owner's clips, 12 December 2026): Lloyd and Miss Vi the Dance (Silly_Dancing.fbx), the boy the HokeyPokey (Hokey_Pokey.fbx) */
        own = n.id === "lloyd" || n.id === "vi" ? "Dance" : /kboy/.test(n.look || "") ? "HokeyPokey" : null,
        clip = moving ? "Walk" : k < 1 ? null : t >= 14 ? own || dance[(beat + i) % dance.length] : t >= 7 ? (own && t >= 10 ? own : "ListenMusic") : "HappyIdle";
      if (clip && clip !== h.clip) { h.clip = clip; n.ctl?.play(clip); }
    });
  };
  Q.films.lane = () => {};
  return Q;
}

/* ---------- helpers for the rooms ---------- */
function interior(Q, x0, z0, x1, z1, h, floor, wallTint) {
  Q.indoor = true;
  Q.floor = "wood";
  Q.beds = { room: 0.06, crowd: 0 };
  Q.light = { top: 0x9ab0b8, hor: 0xf0d6a8, fog: [0xdcc8a0, 40, 200], sun: [0xffd49a, 1.2, -30, 22, 10], hemi: [0xffeed0, 0x8a7656, 2.3], fill: 1.4 };
  const t = 0.12, W = (a, b, c, d) => ({ line: [a, b, c, d] });
  Q.group.add(S.room({ x0, z0, x1, z1, h, floor: floor || S.buildingMat("wood", { tint: 0x8a6a48 }), wall: solid(wallTint || 0xe2d6b4, 1), cornice: true,
    walls: [W(x0, z0, x1, z0), W(x1, z0, x1, z1), W(x1, z1, x0, z1), W(x0, z1, x0, z0)] }));
  Q.walls.push([x0 - t, z0 - t, x1 + t, z0 + t], [x0 - t, z1 - t, x1 + t, z1 + t], [x0 - t, z0 - t, x0 + t, z1 + t], [x1 - t, z0 - t, x1 + t, z1 + t]);
  { const l = S.pendant(h, {}); l.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); Q.group.add(l); }
}
/* A rack of record sleeves, face out in three tiers (a record shop sells sleeves, not books; owner audit, 7 December 2026). Each sleeve leans back on its shelf
   from its bottom edge, so it rests on the wood and cuts nothing. A general picture: made-up covers. */
function recordRack(w = 1.3, seed = 5) {
  const g = grp(), wood = solid(0x5e4128, 0.9), pal = [0xb8452e, 0x2f5a6a, 0xd8b24a, 0x4a7a52, 0xe8dcc0, 0x7a3a52, 0x3a3f58, 0xc8783a], label = solid(0xefe4c4, 0.8);
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  box(w, 1.5, 0.04, wood, 0, 0.75, -0.19, g);
  for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) box(0.04, 1.5, 0.4, wood, x, 0.75, 0, g);
  for (let i = 0; i < 3; i++) {
    const y = 0.3 + i * 0.45;
    box(w - 0.08, 0.03, 0.36, wood, 0, y, 0.0, g);
    box(w - 0.08, 0.05, 0.02, wood, 0, y + 0.04, 0.17, g);   /* a lip so sleeves cannot slide off */
    const n = Math.max(1, Math.floor((w - 0.14) / 0.36));
    for (let k = 0; k < n; k++) {
      const piv = grp(); piv.position.set(-((n - 1) * 0.36) / 2 + k * 0.36, y + 0.015, 0.1); piv.rotation.x = -0.2;
      const c = pal[Math.floor(rnd() * pal.length)];
      const sl = box(0.31, 0.31, 0.008, solid(c, 0.75), 0, 0.155, 0, piv); sl.userData.rests = true;
      const lb = cyl(0.085, 0.085, 0.004, label, 0, 0.155, 0.006, piv, 20); lb.rotation.x = Math.PI / 2; lb.userData.rests = true;
      const dot = cyl(0.012, 0.012, 0.005, solid(0x3a2c24, 0.8), 0, 0.155, 0.009, piv, 8); dot.rotation.x = Math.PI / 2; dot.userData.rests = true;
      g.add(piv);
    }
  }
  return g;
}
/* A window in a side or back wall: a frame, warm light behind the glass (the day or the street outside), two louvred shutters. Sits flush on the wall's inner face.
   (x, z) is the wall's inner face; ry turns it to face into the room. */
function windowOn(Q, x, y, z, ry, { w = 0.9, h = 1.0, light = 0xdcc08a } = {}) {
  const g = grp(), frame = solid(0x4a3526, 0.85);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: light, toneMapped: false })); glass.position.z = 0.005; g.add(glass);
  for (const [bw, bh, bx, by] of [[w + 0.12, 0.06, 0, h / 2 + 0.03], [w + 0.12, 0.06, 0, -h / 2 - 0.03], [0.06, h, -w / 2 - 0.03, 0], [0.06, h, w / 2 + 0.03, 0], [0.03, h, 0, 0], [w, 0.03, 0, 0]]) box(bw, bh, 0.04, frame, bx, by, 0.02, g);
  for (const sx of [-1, 1]) { const sh = box(0.34, h + 0.1, 0.03, solid(0x2f5a3a, 0.8), sx * (w / 2 + 0.24), 0, 0.02, g); for (let j = -4; j <= 4; j++) box(0.3, 0.012, 0.012, solid(0x24472d, 0.8), sx * (w / 2 + 0.24), j * 0.1, 0.045, g); sh.userData.rests = true; }
  g.position.set(x, y, z); g.rotation.y = ry; Q.group.add(g);
  return g;
}
function stack(w = 2) {
  const g = grp();
  for (const x of [-0.55, 0.55]) for (const y of [0, 1.05]) { const sp = P.speakerBox(1); sp.scale.setScalar(0.95); sp.position.set(x, y, 0); g.add(sp); }
  return g;
}
function mic() {
  return P.standMic();
}
function turntable() {
  const g = grp(), steel = solid(0xb8b8b0, 0.3, 0.8);
  box(0.7, 0.14, 0.6, solid(0x5a5a58, 0.5, 0.5), 0, 0.07, 0, g);
  const plat = grp(); plat.position.set(-0.05, 0, 0); g.add(plat);   /* the platter turns in the voice film (Q.films.voice) */
  cyl(0.24, 0.24, 0.02, P.IRON, 0, 0.15, 0, plat, 24);
  for (const r of [0.07, 0.11, 0.15, 0.19]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0025, 4, 40), solid(0x55585a, 0.4, 0.5)); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.1615, 0); plat.add(ring); }   /* the cut grooves */
  box(0.07, 0.003, 0.018, solid(0xd8d0b8, 0.6), 0.13, 0.1625, 0, plat);   /* a chalk mark on the disc, so you can see it turn */
  P.dynamic(plat);
  cyl(0.025, 0.025, 0.4, steel, 0.3, 0.34, -0.2, g, 8);   /* the arm's post */
  const arm = box(0.3, 0.025, 0.025, steel, 0.19, 0.5, -0.11, g); arm.rotation.y = -2.457;   /* from the post out over the disc */
  const head = grp(); g.add(head);   /* the cutting head and its needle: lowered onto the disc in the voice film */
  box(0.05, 0.05, 0.05, solid(0x3a3a38, 0.5, 0.4), 0.075, 0.47, -0.02, head);
  cyl(0.004, 0.004, 0.3, steel, 0.075, 0.31, -0.02, head, 6);   /* the needle comes down to the disc */
  P.dynamic(head);
  g.userData.plat = plat; g.userData.head = head;
  return g;
}
function pressMachine() {
  const g = grp(), iron = solid(0x3a3d3f, 0.55, 0.5), red = solid(0x8a2a22, 0.6, 0.2);
  box(1.3, 0.9, 0.9, iron, 0, 0.45, 0, g);
  box(1.0, 0.12, 0.7, solid(0xb8b8b0, 0.3, 0.8), 0, 0.96, 0, g);
  const plate = box(1.0, 0.12, 0.7, solid(0xb8b8b0, 0.3, 0.8), 0, 1.5, 0, g);   /* the upper plate: comes down on the disc in the press film */
  for (const x of [-0.55, 0.55]) cyl(0.05, 0.05, 0.9, solid(0x9a9a94, 0.3, 0.8), x, 1.2, -0.3, g, 8);
  box(1.3, 0.18, 0.9, iron, 0, 1.9, 0, g);
  const ram = cyl(0.15, 0.15, 0.4, red, 0, 1.68, 0, g, 12);
  P.dynamic(plate); P.dynamic(ram);
  /* k = 0 open, 1 closed: the plate drops 0.4 m and the ram stretches down from the head to meet it */
  g.userData.close = (k) => { const y = 1.5 - 0.4 * k; plate.position.y = y; ram.scale.y = (1.81 - (y + 0.06)) / 0.4; ram.position.y = (1.81 + y + 0.06) / 2; };
  return g;
}
/* The night lawn's own dressing (owner, 7 December 2026: "this scene lacks lighting, and character.. needs some details.. it needs some personality"; the lawn is a
   different place from the chapter 1 lane: a worn corner lot, fenced, where a dance is held in 1955). Warm light, so people read as warm brown and not blue-grey:
   two strings of coloured bulbs with bunting across the lawn (a few real point lights on a computer, only glowing bulbs and halos on a phone), a flare at each sound,
   a cold-drinks stall in the far corner with a lantern, benches and crates along the fence, and a hand-painted "DANCE TONIGHT" board. Made-up detail: nothing here is a claim about a real dance. */
/* a soft glow round a lamp: a flat sprite with a smooth falloff (no rim), additive, so a bulb blooms the way a real one does on the eye (owner, 7 December 2026: "the
   emitted light doesnt look realistic": the first halos were hard-edged shells). The falloff is worked out per pixel, brightest at the middle and gone at the edge. */
let GLOW_TEX = null;
function glowTex() {
  if (GLOW_TEX) return GLOW_TEX;
  const N = 128, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, r = Math.hypot(u, v), a = r >= 1 ? 0 : Math.pow(1 - r, 2.4) * 0.85 + Math.exp(-r * r * 40) * 0.5, k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(Math.min(1, a) * 255); }
  x.putImageData(im, 0, 0); GLOW_TEX = new THREE.CanvasTexture(c); GLOW_TEX.colorSpace = THREE.SRGBColorSpace; return GLOW_TEX;
}
function glow(color, size, opacity, x, y, z, parent) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sp.scale.set(size, size, 1); sp.position.set(x, y, z); sp.userData.noBatch = true; sp.userData.noAudit = true; sp.raycast = () => {}; parent.add(sp); return sp;
}
function lawnDressing(Q) {
  const lights = !touchFirst(), g = Q.group, warm = [0xffd890, 0xff8a58, 0xffe070, 0x8ad0ff];
  const string = (ax, az, bx, bz, y0, n, sag, tag) => {
    for (const [x, z] of [[ax, az], [bx, bz]]) { box(0.12, y0 + 0.2, 0.12, solid(0x4a3626, 0.9), x, (y0 + 0.2) / 2, z, g); wall(Q, x, z, 0.4, 0.4); }
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(ax + (bx - ax) * t, y0 - sag * 4 * t * (1 - t), az + (bz - az) * t)); }
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1c1a18 })); wire.userData.noAudit = true; wire.userData.noBatch = true; g.add(wire);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = y0 - sag * 4 * t * (1 - t), c = warm[i % warm.length];
      const bulb = mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: c, emissiveIntensity: 2.2 }), x, y - 0.07, z, g); bulb.userData.noBatch = true;
      glow(c, 0.85, 0.75, x, y - 0.07, z, g);   /* a soft bloom round each bulb */
      const t2 = (i + 0.5) / n, fx = ax + (bx - ax) * t2, fz = az + (bz - az) * t2, fy = y0 - sag * 4 * t2 * (1 - t2);
      const flag = mesh(new THREE.CircleGeometry(0.1, 3), new THREE.MeshStandardMaterial({ color: [0xb83a2e, 0xe8c050, 0x3a6ea0, 0xf0e6c8][i % 4], side: THREE.DoubleSide, roughness: 0.9 }), fx, fy - 0.08, fz, g); flag.rotation.set(0, Math.atan2(bx - ax, bz - az) - Math.PI / 2, -Math.PI / 2); flutter(flag, { kind: 'bunting', amp: 0.3 });   /* bunting hangs from the wire between the bulbs */
    }
    if (lights) for (const t of [0.3, 0.7]) { const L = new THREE.PointLight(0xffb060, 2.4, 9, 2); L.position.set(ax + (bx - ax) * t, y0 - 0.5, az + (bz - az) * t); g.add(L); }
  };
  string(-12.5, -1.4, 12.5, -1.4, 3.7, 14, 0.7);
  string(-12.5, 5.2, 12.5, 5.2, 3.5, 14, 0.6);
  /* a flare at each sound and one at the gate: a tin of kerosene with a flame, flickering */
  const flames = [];
  for (const [x, z] of [[-6.6, -4.6], [6.6, -4.6], [-4, 10.2], [4, 10.2]]) {
    const t = PP.torch(); t.position.set(x, 0, z); g.add(t); wall(Q, x, z, 0.4, 0.4); flames.push(t.userData.flame);
    if (lights && z < 0) { const L = new THREE.PointLight(0xff9a48, 2.2, 8, 2); L.position.set(x, 1.4, z); g.add(L); }
    glow(0xff9a48, 2.2, 0.55, x, 1.25, z, g);   /* the flare's own light in the air */
  }
  Q.tickers.push((t) => flames.forEach((f, i) => { f.scale.set(0.85 + 0.1 * Math.sin(t * 9 + i * 2), 1.05 + 0.18 * Math.sin(t * 13 + i * 1.3), 1); }));
  /* the drinks stall in the far right corner: a lean-to over a table of bottles, a lantern and a hand-painted board */
  const stall = leanTo(3.2, 1.6); add(Q, stall, 8.2, -7.6, 0, 0); wall(Q, 8.2, -8.4, 3.4, 0.3);
  const tbl = P.table(2.4, 0.7, 0.85); add(Q, tbl, 8.2, -7.0, 0, 0); wall(Q, 8.2, -7.0, 2.5, 0.8);
  for (let i = 0; i < 7; i++) { const bt = cyl(0.035, 0.04, 0.24, solid([0x2f6a3f, 0x7a4a22, 0xd8d0b0][i % 3], 0.5), 7.3 + i * 0.28, 0.99, -7.0 + (i % 2) * 0.16, g, 8); bt.userData.rests = true; }
  { const ln = PP.lantern(); ln.position.set(9.2, 0.88, -7.0); g.add(ln); glow(0xffc070, 1.3, 0.6, 9.2, 1.1, -7.0, g); if (lights) { const L = new THREE.PointLight(0xffb868, 2, 6, 2); L.position.set(9.2, 1.4, -6.8); g.add(L); } }
  { const board = P.label("COLD DRINKS", 1.5, 0.32, "#f0e6c8", "#7a1f1a", "bold"); board.position.set(8.2, 1.75, -6.15); g.add(board); }
  /* benches and crates along the side fence, and a board on the far fence that says what the night is */
  for (const z of [-5.5, 5.8]) { const b = PP.bench(2); add(Q, b, -13.0, z, 0, Math.PI / 2); wall(Q, -13.0, z, 0.7, 2.1); }
  add(Q, S.crateStack(5), -11.8, -7.8, 0, 0.3); wall(Q, -11.8, -7.8, 1.6, 1.2);
  { const sign = P.label("DANCE TONIGHT", 2.8, 0.55, "#e8c050", "#7a1f1a", "bold"); sign.position.set(-4, 1.7, -8.82); g.add(sign); }
}
function lawn() {
  const Q = base("lawn", [-13.5, -8.5, 13.5, 11.5], [0, 9.0, 0]);
  Q.floor = "dirt";
  Q.beds = { crowd: 0.1, wind: 0.02, cricket: 0.03, fire: 0.05 };   /* night insects, and the four kerosene flares (recorded fire_loop, engine placeBeds) */
  Q.light = { top: 0x0d1626, hor: 0x2c3244, stars: 1, moon: 0, fog: [0x141a26, 60, 700], sun: [0xaab8d8, 0.5, 60, 40, -30], hemi: [0xa6a2c0, 0x6a5240, 2.3], fill: 1.8 };
  Q.view = { pos: [0, 3.0, 10.5], look: [0, 1.6, -2] };
  ground(Q, std(T.grass([90, 90], [70, 92, 56])), 900, 0, 0, -0.06);
  ground(Q, std(T.dirt([10, 8], [120, 96, 70])), 34, 0, 1.5, -0.02);
  backdrop(Q, { seed: 11, street: { z: 16.5 } });
  add(Q, S.zincFence(28, 2.2, 21), -14, -9, 0);
  wall(Q, 0, -9, 28, 0.3);
  add(Q, S.zincFence(24, 2.2, 22), -14, 11.8, 0, 0); add(Q, S.zincFence(14, 2.2, 23), 0, 11.8);
  wall(Q, -9, 12, 10, 0.3); wall(Q, 7, 12, 14, 0.3);
  add(Q, S.zincFence(21, 2.2, 24), -14, 12, 0, Math.PI / 2); add(Q, S.zincFence(21, 2.2, 25), 14, -9, 0, -Math.PI / 2);   /* along the yard's sides (they ran outward before) */
  wall(Q, -14, 1.5, 0.3, 21); wall(Q, 14, 1.5, 0.3, 21);
  add(Q, S.hillside(150, 60, 22, 8), 0, -40);
  lawnDressing(Q);
  /* the two sounds face each other across the lawn; each has a table of records; the made-up night, real names (docs/games/soundsystem.md) */
  for (const [x, name, ry] of [[-9.5, "DOWNBEAT", 0.25], [9.5, "TROJAN", -0.25]]) {
    solid1(Q, stack(), x, -3.4, 2.4, 1.0, ry);
    const lab = P.label(name, 2.2, 0.4, "#f0e6c8", "#2a1a10", "bold"); lab.position.set(x, 2.7, -2.9); lab.rotation.y = ry; Q.group.add(lab);
    for (const dx of [-1.0, 1.0]) box(0.06, 0.6, 0.06, solid(0x4a3626, 0.9), x + dx, 2.4, -3.3, Q.group);
    solid1(Q, P.table(2.2, 0.8, 0.9), x, -1.3 + 0, 2.2, 0.8);
    const dsc = P.disc(); dsc.position.set(x - 0.4, 0.96, -1.3); Q.group.add(dsc);
  }
  solid1(Q, mic(), 0, -4.4, 0.5, 0.5);
  /* the made-up night: story people, then a dancing crowd (watch, with cheers) */
  person(Q, "aubrey", "aubrey", 1.5, 8.0, face(1.5, 8, -9.5, -3.4), { kind: "watch", at: [-9.5, -3.4], idles: ["Idle", "HappyIdle"], react: ["Nod", "Laugh"], every: [6, 10] });
  person(Q, "dodd", "dodd", -7.6, -0.6, face(-7.6, -0.6, -9.5, -1.3), { kind: "watch", at: [-9.5, -1.3], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  person(Q, "reid", "reid", 7.6, -0.6, face(7.6, -0.6, 9.5, -1.3), { kind: "watch", at: [9.5, -1.3], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  person(Q, "deejay", "deejay", 0.8, -3.4, face(0.8, -3.4, 0, -4.4), { kind: "watch", at: [0, -4.4], idles: ["Idle", "HappyIdle"], react: ["Nod", "HeadTurn"], every: [4, 8] });
  const looks = ["wr_kman48", "wr_kwoman48", "wr_tman48b", "wr_lwoman48", "wr_lman48", "wr_twoman48"];
  for (let i = 0; i < 6; i++) { const x = -5 + i * 2, z = 1.6 + (i % 2) * 1.8; crowd(Q, looks[i % 6], x, z, face(x, z, i % 2 ? 9.5 : -9.5, -3), { kind: "watch", at: [i % 2 ? 9.5 : -9.5, -3.4], idles: ["Idle", "HappyIdle", "WeightShift"], react: ["Nod", "HeadTurn"], every: [3, 7] }); }
  Q.keepOff = [{ at: [-7.6, -0.6], r: 1.2 }, { at: [7.6, -0.6], r: 1.2 }, { at: [0, -3.8], r: 1.2 }];
  /* the clash film (12 December 2026 review): "The crowd moves to the one it likes" (12 s): the dancers split, each walking a couple of metres towards the
     sound it faces, so neither real sound is shown as the winner; "The loudest cheer wins" (18 s): they cheer and clap. Held while the film plays. */
  const homes = new Map();
  Q.films.clash = (t) => {
    Q.extras.filter((n) => n.m && n.amb).forEach((n, i) => {
      const m = n.m;
      if (t < 0) { const h = homes.get(n); if (h) { m.position.x = h.x; m.position.z = h.z; m.rotation.y = h.ry; Q.life.hold(n, false); homes.delete(n); } return; }
      if (!homes.has(n)) { homes.set(n, { x: m.position.x, z: m.position.z, ry: m.rotation.y, clip: null }); Q.life.hold(n, true); }
      const h = homes.get(n), side = i % 2 ? 9.5 : -9.5, tx = side, tz = -3.4, d = Math.hypot(tx - h.x, tz - h.z),
        k = Math.max(0, Math.min(1, (t - 12.2 - (i % 3) * 0.3) / 1.8)), e = k * k * (3 - 2 * k), moving = k > 0 && k < 1;
      m.position.x = h.x + ((tx - h.x) / d) * 2.2 * e;
      m.position.z = h.z + ((tz - h.z) / d) * 2.2 * e;
      m.rotation.y = Math.atan2(tx - m.position.x, tz - m.position.z);
      const clip = moving ? "Walk" : t >= 18 ? (Math.floor((t + i) / 2.4) % 2 ? "Clap" : "Cheer") : "ListenMusic";
      if (clip !== h.clip) { h.clip = clip; n.ctl?.play(clip); }
    });
  };
  return Q;
}
function shop() {
  const Q = base("shop", [-3.7, -2.7, 3.7, 2.7], [0, 1.9, 0]);
  interior(Q, -4, -3, 4, 3, 2.8);
  Q.view = { pos: [0, 1.8, 2.5], look: [0, 1.3, -2.5] };
  [-3, -1.5, 1.5, 3].forEach((x, i) => solid1(Q, recordRack(1.3, i + 3), x, -2.75, 1.4, 0.45));
  windowOn(Q, -3.94, 1.6, -0.6, Math.PI / 2, { w: 0.8, h: 0.9 });
  solid1(Q, P.table(3.2, 0.8, 0.92), 0, -1.5, 3.3, 0.9);
  const d = P.disc("#e7dcc2"); d.position.set(0.4, 0.96, -1.5); Q.group.add(d);
  for (const x of [-1.4, -0.9, 1.2]) { const dd = P.disc(); dd.position.set(x, 0.96, -1.5); Q.group.add(dd); }
  add(Q, S.poster("RECORDS", 0.7, 0.9, "#7a1f1a"), -3.9, 0, 1.6, Math.PI / 2);
  person(Q, "shop", "shop", -1.6, -2.2, face(-1.6, -2.2, 0, 0), { kind: "watch", at: [0, 1], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [6, 10] });
  person(Q, "aubrey", "aubrey", 2.4, 0.6, face(2.4, 0.6, 0, -1.5), { kind: "watch", at: [0, -1.5], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  Q.keepOff = [{ at: [0, 0.2], r: 1 }];
  return Q;
}
function backroom() {
  const Q = base("backroom", [-2.7, -2.1, 2.7, 2.1], [0, 1.7, 0]);
  interior(Q, -3, -2.5, 3, 2.5, 2.7, null, 0xcfc6ac);
  Q.view = { pos: [0, 1.7, 2.1], look: [0, 1.1, -2.2] };
  solid1(Q, P.table(1.4, 0.8, 0.9), 0, -1.0, 1.5, 0.9);
  const tt = turntable(); tt.position.set(0, 0.93, -1.0); Q.group.add(tt);
  Q.cutterTable = tt;
  solid1(Q, P.table(0.8, 0.6, 0.82), -2.2, 1.3, 0.9, 0.7);
  solid1(Q, mic(), 1.45, -0.95, 0.4, 0.4);   /* in front of Lloyd, so the voice film sees his face as he sings (12 December 2026 review) */
  windowOn(Q, -2.94, 1.5, -0.4, Math.PI / 2, { w: 0.7, h: 0.8, light: 0xd4bc82 });
  const sign = P.label("STAFF ONLY", 0.5, 0.15, "#efe6cf", "#7a1f1a", "bold"); sign.position.set(2.9, 1.6, 1.2); sign.rotation.y = -Math.PI / 2; Q.group.add(sign);
  person(Q, "aubrey", "aubrey", -0.9, 0.0, face(-0.9, 0, 0, -1), { kind: "watch", at: [0, -1], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  person(Q, "lloyd", "lloyd", 1.6, -1.45, face(1.6, -1.45, 1.45, -0.95), { kind: "watch", at: [1.45, -0.95], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [5, 9] });
  Q.keepOff = [{ at: [0, -0.5], r: 1 }];
  /* the voice film: the platter turns while the machine runs, and the cutting head comes down onto the disc on "The needle cuts the song" (14 s) */
  Q.films.voice = (t) => {
    const { plat, head } = tt.userData;
    if (t < 0) { plat.rotation.y = 0; head.position.y = 0; return; }
    plat.rotation.y = -t * 3.5;   /* about 33 turns a minute */
    head.position.y = 0.06 * (1 - Math.max(0, Math.min(1, (t - 13.2) / 1.2)));
  };
  /* the cutter Look (rule 13): the platter turns and the cutting arm lifts and comes back down onto the disc */
  Q.reveal.cutter = (k) => { tt.userData.plat.rotation.y = -k * 7; tt.userData.head.position.y = 0.06 * Math.sin(k * Math.PI); };
  return Q;
}
function plant() {
  const Q = base("plant", [-5.7, -4.2, 5.7, 4.2], [0, 3.2, 0]);
  interior(Q, -6, -4.5, 6, 4.5, 3.6, S.buildingMat("concrete", { tint: 0xb0aaa0 }), 0xb9b09a);
  Q.floor = "stone";   /* a concrete floor: stone steps */
  Q.beds.machine = 0.22;   /* the plant's presses and machines: a recorded loop under the room (main.js audioTick, engine bedLoop) */
  Q.view = { pos: [0, 2.0, 3.8], look: [0, 1.2, -3] };
  const presses = [-3, 0].map((x) => solid1(Q, pressMachine(), x, -2.4, 1.4, 1.0));
  /* the press film (12 December 2026 review: the captions said the presses ran and records came out, and nothing moved): from 6 s each press closes and
     opens in turn, and from 13 s pressed records are stacked one by one on the table between them */
  const stack = [];
  for (let i = 0; i < 8; i++) { const dd = P.dynamic(P.disc()); dd.position.set(-0.45, 0.905 + i * 0.008, -1.05); dd.visible = false; dd.userData.rests = true; Q.group.add(dd); stack.push(dd); }
  Q.films.press = (t) => {
    presses.forEach((pr, j) => {
      const ph = ((t - 6 - j * 1.6) / 3.2) % 1, k = t < 6 + j * 1.6 ? 0 : ph < 0.3 ? ph / 0.3 : ph < 0.55 ? 1 : ph < 0.85 ? 1 - (ph - 0.55) / 0.3 : 0;
      pr.userData.close(t < 0 ? 0 : Math.sin((k * Math.PI) / 2));
    });
    stack.forEach((dd, i) => (dd.visible = t >= 13 + i * 0.9));
  };
  /* the press Look (rule 13): "Two hot plates close on a disc": the nearer press closes and opens again */
  Q.reveal.plantpress = (k) => presses[1].userData.close(Math.sin(Math.min(1, k) * Math.PI));
  solid1(Q, P.table(1.4, 0.8, 0.9), -0.8, -1.2, 1.5, 0.9);
  solid1(Q, P.table(0.8, 0.6, 0.82), -3.2, 2.2, 0.9, 0.7);
  solid1(Q, P.table(2.0, 0.8, 0.92), 3.6, -1.2, 2.2, 0.9);
  for (const x of [3.0, 3.6, 4.2]) { const dd = P.disc(); dd.position.set(x, 0.96, -1.2); Q.group.add(dd); }
  for (const x of [-5.5, 5.5]) { box(0.5, 1.4, 1.6, solid(0x8a6a48, 0.9), x, 0.7, 1.0, Q.group); wall(Q, x, 1.0, 0.6, 1.7); }
  windowOn(Q, -5.94, 2.0, -2.4, Math.PI / 2, { w: 0.9, h: 1.0 });
  windowOn(Q, 3.2, 2.1, -4.44, 0, { w: 1.1, h: 0.9 });
  /* a boiler and its steam pipe along the back wall, cartons of finished discs stacked by the door, a clock (a made-up plant: a general picture) */
  { const bo = grp(), iron = solid(0x4a4d50, 0.5, 0.5); cyl(0.5, 0.5, 1.7, iron, 0, 0.85, 0, bo, 20); cyl(0.52, 0.52, 0.06, solid(0x8a2a22, 0.5, 0.3), 0, 1.05, 0, bo, 20); cyl(0.12, 0.12, 0.5, iron, 0, 1.95, 0, bo, 10); add(Q, bo, -5.1, -3.6); wall(Q, -5.1, -3.6, 1.1, 1.1); }
  { const pipe = cyl(0.05, 0.05, 6.3, solid(0x9a9a94, 0.35, 0.7), -1.9, 2.5, -4.35, Q.group, 10); pipe.rotation.z = Math.PI / 2; for (const x of [-4.2, -2, 0.2]) box(0.1, 0.14, 0.08, solid(0x3a3d3f, 0.5), x, 2.5, -4.35, Q.group); }
  for (const [x, y] of [[-3.2, 2.7], [-0.4, 2.7]]) { const st = glow(0xffffff, 0.9, 0.5, x, y, -3.9, Q.group); st.material.blending = THREE.NormalBlending; }
  [[0, 0], [0.5, 0], [0, 1], [0.5, 1], [0.25, 2]].forEach(([dx, lv]) => box(0.45, 0.32, 0.34, solid(0xb59a6a, 0.9), 5.0 + dx - 0.25, 0.16 + lv * 0.32, -3.5, Q.group));
  { const ck = S.wallClock(); ck.position.set(-1.0, 2.9, -4.42); Q.group.add(ck); }
  person(Q, "khouri", "khouri", 1.35, -1.25, face(1.35, -1.25, 0.6, 1.5),   /* beside the press, as his goal says (12 December 2026 review) */ { kind: "watch", at: [0, -1.5], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  person(Q, "lloyd", "lloyd", -1.8, 1.2, face(-1.8, 1.2, 0, -1.5), { kind: "watch", at: [0, -1.5], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [5, 9] });
  person(Q, "aubrey", "aubrey", -1.4, 2.8, face(-1.4, 2.8, 0, -1.5), { kind: "watch", at: [0, -1.5], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  crowd(Q, "wr_lman48", 4.6, 2.4, Math.PI, { kind: "work", clips: ["PickUp", "Idle"], work: [5, 9], rest: [2, 4], face: [4.6, 1] });
  Q.keepOff = [{ at: [-1, -0.5], r: 1.3 }, { at: [3.4, 0], r: 1.2 }];
  return Q;
}

function mixer() {
  const g = grp();
  box(1.6, 0.3, 0.8, solid(0x3a3d3f, 0.5, 0.4), 0, 0.15, 0, g);
  box(1.5, 0.04, 0.7, solid(0x2a2c2e, 0.5, 0.3), 0, 0.32, -0.02, g).rotation.x = -0.2;
  const faders = [];
  for (let i = 0; i < 8; i++) { cyl(0.025, 0.025, 0.05, solid(0xd8d0b8, 0.4), -0.6 + i * 0.17, 0.38, 0.08, g, 10); faders.push(P.dynamic(box(0.02, 0.1, 0.02, solid(0xb8963c, 0.4, 0.7), -0.6 + i * 0.17, 0.36, -0.12, g))); }
  g.userData.faders = faders;   /* the dub film slides the voice fader down and the echo fader up (Q.films.dub) */
  return g;
}
function tubby() {
  const Q = base("tubby", [-3.2, -2.5, 3.2, 2.5], [0, 1.9, 0]);
  interior(Q, -3.5, -3, 3.5, 3, 2.7, null, 0xbdb49a);
  Q.view = { pos: [0, 1.8, 2.6], look: [0, 1.2, -2.2] };
  solid1(Q, P.table(2.0, 0.9, 0.9), 0, -1.8, 2.1, 1.0);
  const m = mixer(); m.position.set(0, 0.93, -1.8); Q.group.add(m);
  /* the dub film: the voice fader slides down on "The voice drops out" (7 s) and the echo fader comes up on "The echo rolls round the room" (14 s) */
  Q.films.dub = (t) => {
    const f = m.userData.faders, slide = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    f[0].position.z = t < 0 ? -0.12 : -0.12 + 0.17 * slide(6.6, 7.8);
    f[7].position.z = t < 0 ? -0.12 : 0.05 - 0.17 * slide(13.6, 14.8);
  };
  /* the mixing board Look (rule 13): "faders that slide": the voice fader slides down, then back up */
  Q.reveal.console = (k) => { m.userData.faders[0].position.z = -0.12 + 0.17 * Math.sin(Math.min(1, k) * Math.PI); };
  solid1(Q, P.table(0.9, 0.6, 0.82), -1.8, 0.6, 1.0, 0.7);
  const dd = P.disc("#d9c58a"); dd.position.set(-1.8, 0.86, 0.6); Q.group.add(dd);
  for (const x of [-2.6, 2.6]) solid1(Q, P.speakerBox(0.9), x, -2.4, 1.0, 0.7);
  add(Q, S.workbench(), 2.2, 0.4, 0, -Math.PI / 2); wall(Q, 2.6, 0.4, 0.8, 1.9);
  windowOn(Q, -3.44, 1.5, -0.2, Math.PI / 2, { w: 0.8, h: 0.9, light: 0xd8bc80 });
  for (const [x, y] of [[-1.4, 1.55], [-0.9, 1.55], [1.2, 1.55]]) { const r = S.wireless(false); r.position.set(x, y, -2.85); Q.group.add(r); }
  person(Q, "tubby", "tubby", 1.1, -0.6, face(1.1, -0.6, 0, -1.8), { kind: "watch", at: [0, -1.8], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  person(Q, "lloyd", "lloyd", -0.5, 0.7, face(-0.5, 0.7, 0, -1.8), { kind: "watch", at: [0, -1.8], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [5, 9] });
  Q.keepOff = [{ at: [0, -0.4], r: 1 }];
  return Q;
}
function hall() {
  const Q = base("hall", [-4.2, -3.2, 4.2, 3.2], [0, 2.6, 0]);
  interior(Q, -4.5, -3.6, 4.5, 3.6, 3.2, null, 0xc8c0a8);
  Q.view = { pos: [0, 2.0, 3.2], look: [0, 1.3, -3] };
  for (const z of [-1.6, 1.4]) windowOn(Q, -4.44, 1.8, z, Math.PI / 2, { w: 0.8, h: 1.1, light: 0xb4bcc2 });
  Q.beds.crowd = 0.05;   /* a hall full of people at a blues dance */
  const sound = laneSound(Q); add(Q, sound, 0, -3.1, 0, 0); wall(Q, 0, -3.1, 3.8, 1.0);
  add(Q, S.poster("BLUES DANCE", 0.9, 1.2, "#2f5a6a"), 4.4, -0.4, 1.5, -Math.PI / 2);
  solid1(Q, P.table(0.8, 0.6, 0.82), -2.6, 1.4, 0.9, 0.7);
  const a = P.dynamic(P.amp({ lit: false })); a.scale.setScalar(0.95); a.position.set(-2.6, 0.86, 1.4); Q.group.add(a); Q.items.amp = a;
  person(Q, "lloyd", "lloyd", -1.4, 0.4, face(-1.4, 0.4, 0, -3), { kind: "watch", at: [0, -3], idles: ["Idle", "HappyIdle"], react: ["Nod"], every: [5, 9] });
  person(Q, "keeper", "keeper", 2.6, 0.8, face(2.6, 0.8, 0, -3), { kind: "watch", at: [0, -3], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  const looks = ["wr_kman48", "wr_kwoman48", "wr_lwoman48", "wr_lman48"];
  looks.forEach((l, i) => crowd(Q, l, -3.4 + i * 1.5, -0.6 + (i % 2) * 2.4, face(0, 0, 0, -3), { kind: "watch", at: [0, -3], idles: ["Idle", "HappyIdle"], react: ["Nod", "HeadTurn"], every: [4, 8] }));
  Q.keepOff = [{ at: [0, -2], r: 1.2 }];
  return Q;
}
function today() {
  const Q = base("today", [-8.5, -6.5, 8.5, 7.5], [0, 6.0, 0]);
  Q.floor = "stone";
  Q.beds = { crowd: 0.02, wind: 0.02, machine: 0.1 };   /* the old plant still works inside the shed (press_machine, main.js audioTick) */
  Q.light = { top: 0x5a98cc, hor: 0xf2e2c4, fog: [0xe6dcc4, 120, 700], sun: [0xffe2b0, 2.3, 40, 38, 20], hemi: [0xfff4e0, 0x8a9a98, 2.4] };
  Q.view = { pos: [0, 3.0, 8], look: [0, 2, -4] };
  ground(Q, std(T.concrete([40, 40])), 700);
  add(Q, S.dockShed(14, 7, 5.2, [170, 168, 158]), 0, -6.6, 0, 0); wall(Q, 0, -6.6, 14, 7);
  const sign = P.label("RECORD PRESSING PLANT", 6, 0.7, "#f0e6c8", "#2a1a10", "bold"); sign.position.set(0, 4.8, -2.95); Q.group.add(sign);
  add(Q, S.hillside(160, 60, 20, 5), 0, -48);
  backdrop(Q, { seed: 13, green: 0x4a7a46 });
  add(Q, S.zincFence(18, 2.0, 41), -9, 8.0); wall(Q, 0, 8, 18, 0.3);
  wall(Q, -8.8, 0.5, 0.3, 15); wall(Q, 8.8, 0.5, 0.3, 15);
  const plaque = P.label("REGGAE MUSIC OF JAMAICA, 2018", 1.4, 0.7, "#2f2f30", "#e8d8a0", "bold"); plaque.position.set(-6.0, 1.5, -2.9); Q.group.add(plaque);
  box(0.1, 1.6, 0.1, solid(0x4a3626, 0.9), -6.7, 0.8, -2.9, Q.group); box(0.1, 1.6, 0.1, solid(0x4a3626, 0.9), -5.3, 0.8, -2.9, Q.group); wall(Q, -6.0, -2.9, 1.6, 0.3);
  /* Zara's small sound: one box and a table, a different shape from the lane's */
  solid1(Q, P.speakerBox(0.8), 4.6, -0.8, 0.9, 0.6); solid1(Q, P.table(1.4, 0.7, 0.85), 3.2, -0.8, 1.5, 0.8);
  const d1 = P.disc("#c04a3a"); d1.position.set(3.0, 0.88, -0.8); Q.group.add(d1);
  add(Q, mangoTree(6, 52), 7.8, 2.0); wall(Q, 7.8, 2.0, 0.8, 0.8);
  person(Q, "zara", "zara", 2.4, 0.6, face(2.4, 0.6, 3.2, -0.8), { kind: "watch", at: [3.2, -0.8], idles: ["Idle", "HappyIdle"], react: ["Nod", "Laugh"], every: [5, 9] });
  person(Q, "worker", "worker", -1.6, -2.0, face(-1.6, -2.0, 0, 1), { kind: "watch", at: [0, 1], idles: ["Idle"], react: ["Nod"], every: [6, 10] });
  crowd(Q, "wr_kgirl48", 0, 3, 0, { kind: "play", area: [-4, 1, 4, 6], run: "Run", joy: ["Cheer", "Clap"] }, { kid: true });
  Q.keepOff = [{ at: [3.2, -0.8], r: 1.4 }, { at: [-1.6, -2], r: 1.2 }];
  return Q;
}
const builders = { lane, lawn, shop, backroom, plant, tubby, hall, today };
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
