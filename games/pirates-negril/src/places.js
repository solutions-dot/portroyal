/* The four places of the story: the sloop-yard at Port Royal (chapters 1 and 6), the deck of the trading sloop Mary by day and at dusk (chapters 2 and 3),
   the same deck at night off Negril (chapter 4) and the Court of Admiralty at St Jago de la Vega (chapter 5). Forked from The Shark Papers' kit.
   What follows a source, and what is still a general picture, is in docs/games/pirates-negril.md.
   Every place lists its people with something to do (engine/ambient.js behaviours), its walking walls, what the story changes in it
   (Q.reveal, Q.enter) and its part in a camera scene (Q.films). The ships are built in ships.js.
   Story people: person(). Background people: crowd(), each a body made for 1720 (tools/pirates-negril/people). */
import { pull, strokeLean } from '../../../engine/oarhands.js';
import { makeBale } from '../../../engine/bale.js';
import { foldedJacket, foldedTrousers, kerchief, machete, pistol } from '../../../engine/laid-kit.js';
import * as THREE from "three";
import { vessel } from "../../../engine/vessel.js";   /* small open things with a real opening */
import { writtenPage } from "../../../engine/page.js";
import { T, cv, std, solid, mesh, box, cyl, plane, grp, batchStatic } from "./gfx.js";
import { palm, cart, crate, sack, bucket } from "./period-props.js";
const WOODDARK = solid(0x4a3626, 0.9);
import * as P from "./props.js";
import * as W from "./world.js";
import * as S from "./ships.js";
import { TASKS } from "./steps.js";
import { createSea, gulls } from "../../../engine/sea.js";
import { hearthFire } from "../../../engine/flame.js";
import { sandCay } from "../../../engine/cay.js";
import { sagRope } from "../../../engine/rope.js";
import { rowBoat, sailLine, courseOf } from "../../../engine/boats.js";
import { AU, tone, noiseHit, shipCreak, gullCry, hammer } from "../../../engine/audio.js";
import { sfx } from "../../../engine/sfx.js";
import { buildingMat, worldUV, roofUV } from "../../../engine/building-tex.js";
import { makeRidges, fbm } from "../../../engine/ridges.js";
import { buildCask } from "../../../engine/cask.js";
import { bush } from "../../../engine/flora.js";
import { lightBeat } from "../../../engine/look.js";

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
  o.quaternion.setFromUnitVectors(_up, _b.multiplyScalar(1 / (L || 1)));
}
const unitRope = (r = 0.014, m = S.SM.hemp) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5, 1, true), m);
  o.userData.noBatch = true;
  return o;
};
const PLANK = () => std(T.plank([156, 126, 90], 10, [1, 1]), 0.9);
const BOATW = () => std(T.plank([150, 138, 112], 6, [1, 1]), 0.9),
  BOATT = () => solid(0x6a5038, 0.9);
/* a cask: staves with a belly and iron hoops (a water cask, a harness cask for salt meat, a cask of stores) */
/* a cask (water cask, harness cask for salt meat, cask of stores or pitch): the engine's, with curved staves, six hoops, a plank head and a bung (engine/cask.js) */
function cask(h = 0.9, r = 0.3, hoops = S.SM.iron, wood = 0x7a5a3c) {
  return buildCask({ h, r, hoops, wood });
}
/* far hills in soft layers: each row paler and bluer than the one in front of it. rows: [[distance, height, radius, count, [r, g, b]]] toward `dir` (radians) */
/* far mountains seen across the water on one side (engine/ridges.js, Nanny Town's ridges): rings of jagged walls, each paler than the last,
   drawn only over an arc (centre: the direction they lie in, 0 is +x, PI/2 is +z), standing on the sea */
function ranges(Q, { centre, spread, layers, y, green, haze, seed, ends }) {
  const R = makeRidges({ layers, seed, ends, arc: [centre - spread / 2, centre + spread / 2] });
  R.toneBy(Q.light, green, haze);   /* by the place's own light: at night the far land goes dark with the sky (engine/ridges.js) */
  R.group.position.y = y;
  R.group.traverse((o) => (o.userData.far = true));
  Q.group.add(R.group);
  return R;
}

/* A gun going off, for a camera scene: a bright flash that dies in a quarter of a second, a ring of sparks, and a drift of grey-white powder smoke that swells,
   rises and thins over some seconds. Nobody is hit and nothing is shown flying (rule 4). shots: [{ t0, at: () => Vector3, size, dir: [x, z] }]. */
function gunFx(Q, shots) {
  const g = grp();
  g.visible = false;
  Q.group.add(g);
  const soft = cv(64, 64, (x, W, H) => {   /* a soft round puff: bright in the middle, clear at the edge */
    const gr = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, W, H);
  });
  const spr = (color, add) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add })); m.userData.noBatch = true; m.visible = false; m.renderOrder = 10; g.add(m); return m; };
  const flashLight = new THREE.PointLight(0xffc070, 0, 40, 1.4);   /* the flash lights the water, the sails and the smoke for a moment */
  flashLight.userData.noBatch = true;
  g.add(flashLight);
  const items = shots.map((sh) => ({ sh, flash: spr(0xffc860, true), core: spr(0xffffff, true), puffs: Array.from({ length: 8 }, () => spr(0xd2cdc2, false)), p: new THREE.Vector3(), fired: false }));
  return (t) => {
    g.visible = t >= 0;
    let lit = 0;
    for (const it of items) {
      const dt = t - it.sh.t0, size = it.sh.size || 1, show = dt >= 0 && dt < 8, all = [it.flash, it.core, ...it.puffs];
      for (const o of all) o.visible = show;
      if (!show) { it.fired = false; continue; }
      if (!it.fired) { it.p.copy(it.sh.at()); it.fired = true; }   /* where the muzzle was when it fired */
      const [dx, dz] = it.sh.dir || [0, 0], f = Math.max(0, 1 - dt / 0.35);
      if (f > lit) { lit = f; flashLight.position.copy(it.p); }
      it.flash.position.copy(it.p); it.flash.scale.setScalar(size * (2.6 + dt * 9)); it.flash.material.opacity = f;
      it.core.position.copy(it.p); it.core.scale.setScalar(size * (1.1 + dt * 4)); it.core.material.opacity = f;
      it.puffs.forEach((m, i) => {
        const a = i * 2.4 + 0.7, d = Math.max(0, dt - i * 0.05), spread = d * (0.25 + (i % 4) * 0.08);
        m.position.set(it.p.x + dx * d * 1.1 + Math.cos(a) * spread * size, it.p.y + 0.1 + d * (0.2 + (i % 3) * 0.08), it.p.z + dz * d * 1.1 + Math.sin(a) * spread * size);
        m.scale.setScalar(Math.min(size * 4.2, size * (0.9 + d * 1.0)));
        m.material.opacity = Math.max(0, 0.42 * Math.min(1, d * 5) * (1 - d / 6));
      });
    }
    flashLight.intensity = 60 * lit;
  };
}

/* ---------- 1. The deck of the trading sloop Mary: Dry Harbour at dusk (id "deck"), and off Negril Point at night (id "night"), October 1720 ---------- */
/* A Jamaica sloop of about 59 feet: one mast a third of the way aft of the bow, a great gaff mainsail, a long bowsprit (docs/games/pirates-negril.md).
   STAND-INS: no drawing of the Mary is known; her lines, paint and fittings are a general picture of a small trading sloop of the time. */
function deck({ night = false } = {}) {
  const id = night ? "night" : "deck";
  const F = S.lines({ L: 18.0, B: 5.4, fb: 1.5, bul: 0.85, stern: 0.72, bowAt: 0.56, bluff: 2.3 }),
    half = (z) => F.half(F.s(z)),
    SEA = -F.fb;
  const Q = base(id, [-2.6, -6.5, 2.6, 8.7], [1.2, 3.6, 0.15]);
  Q.floor = "wood";
  Q.beds = { sea: 0.12, wind: night ? 0.03 : 0.015 };
  Q.light = night
    ? { top: 0x0d1626, hor: 0x2c3244, stars: 1, moon: 0, fog: [0x141a26, 60, 700], sun: [0xaab8d8, 0.3, 60, 40, -30], hemi: [0x5e6e94, 0x221e1c, 0.72], fill: 1.3 }
    : { top: 0x4a78a8, hor: 0xf0c890, fog: [0xe2c8a4, 140, 760], sun: [0xffc890, 2.0, 70, 18, -20], hemi: [0xffe6c8, 0x6a8898, 2.2] };
  Q.view = { pos: [1.7, 2.1, 5.15], look: [-0.6, 1.2, -4] };
  const ship = S.hull(F, { deck: PLANK(), stripe: 0.32, inner: 0x7a3a2c });
  Q.group.add(ship);
  ship.userData.hollow = true;   /* people stand on her deck, inside her outline, on purpose */
  for (let z = -8.9; z < 8.9; z += 0.5) {
    const h = Math.min(half(z), half(z + 0.5)) - 0.17;
    Q.walls.push([h, z, 3.6, z + 0.5], [-3.6, z, -h, z + 0.5]);
  }
  Q.walls.push([-3.6, 8.75, 3.6, 9.6]);
  const sea = createSea(Q.group, { kind: "caribbean", y: SEA, at: [95, 0], swell: 0.5 });
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  /* Jamaica's north coast to starboard: a low green shore with the hills behind */
  ranges(Q, { centre: 0, spread: 2.3, y: SEA, seed: 21, green: 0x44703e, haze: night ? 0x1c2638 : 0xd9c9a8, layers: [{ r: 392, base: 2, amp: 30, k: 0.14 }, { r: 450, base: 12, amp: 52, k: 0.3 }, { r: 540, base: 30, amp: 84, k: 0.48 }] });
  const shore = box(18, 2.2, 900, solid(night ? 0x4a5060 : 0xe6dcc0, 1), 372, SEA + 0.2, 0, Q.group);
  shore.userData.far = true;
  if (!night) {
    const flyGulls = gulls(Q.group, 5, [-34, 38], 9, 14, 2);
    Q.tickers.push((t) => flyGulls(t));
  }
  let creakT = 6;
  Q.tickers.push((t, dt) => {
    if ((creakT -= dt) > 0 || !sounds()) return;
    creakT = 5 + Math.random() * 9;
    Math.random() < 0.6 || night ? shipCreak() : gullCry();
  });
  /* the canvas and the rigging overhead: the mainsail fills and slats now and then, a block creaks as a sheet or halyard works (the kit's sail_flap and rig_block, 15 December 2026; sounds.md had them MISSING). Quieter at night. */
  let rigT = 3;
  Q.tickers.push((t, dt) => {
    if ((rigT -= dt) > 0 || !sounds()) return;
    rigT = 6 + Math.random() * 8;
    if (Math.random() < 0.6) sfx("sail_flap", { vol: night ? 0.45 : 0.6, pan: (Math.random() - 0.5) * 0.6, far: 0.15 });
    else sfx("rig_block", { vol: night ? 0.4 : 0.55, pan: (Math.random() - 0.5) * 0.8, far: 0.2 });
  });

  /* ---- her one mast and its gaff mainsail, shrouds, stays and head sails ---- */
  const MAIN = -2.4;
  const rigFrom = Q.group.children.length;
  const mast = S.gaffMast(Q.group, { z: MAIN, h: 12.0, top: 5.5, boom: F.z(0) - MAIN + 2.2, gaffL: 6.6, boomY: 2.4, swing: -0.08, set: "set", r: 0.2 });
  /* the mast rakes a little aft, as a sloop's did: turn it about its own foot */
  const RAKE = 0.045;
  mast.position.set(0, 0, MAIN);
  mast.children.forEach((c) => (c.position.z -= MAIN));
  mast.rotation.x = RAKE;
  const lean = (p) => [p[0], p[1] * Math.cos(RAKE) - (p[2] - MAIN) * Math.sin(RAKE), MAIN + (p[2] - MAIN) * Math.cos(RAKE) + p[1] * Math.sin(RAKE)];
  const hounds = lean(mast.userData.hounds);
  S.shrouds(Q.group, { z: hounds[2] + 0.1, hounds: hounds[1] - 0.1, n: 3, at: half, y0: F.bul, first: -0.05 });
  const sp = S.bowsprit(Q.group, { z: F.z(1) + 0.1, y: F.bul + 0.25, len: F.L * 0.24, jibboom: F.L * 0.14 });
  S.rope(hounds, sp.userData.cap, 0.016, S.SM.tar, Q.group);
  S.rope(lean([0, 12.9, MAIN - 0.24]), sp.userData.end, 0.012, S.SM.tar, Q.group);
  for (const s of [-1, 1]) S.rope(lean([0, 12.0, MAIN - 0.2]), [s * (half(MAIN + 3.0) + 0.06), F.bul + 0.05, MAIN + 3.0], 0.01, S.SM.tar, Q.group);
  S.jib([0, sp.userData.cap[1] + 0.25, sp.userData.cap[2] + 0.4], [0.3, F.bul + 1.4, MAIN - 0.9], lean([0, 10.6, MAIN - 0.6]), 0.2, Q.group);
  const sails = [];
  for (const c of Q.group.children.slice(rigFrom)) c.traverse((o) => o.userData.breathe && sails.push(o));
  for (const o of sails) o.userData.noBatch = true;
  Q.tickers.push((t) => sails.forEach((o, i) => o.userData.breathe(t, 0.2, i * 1.3)));
  wall(Q, 0, MAIN, 0.5, 0.5);
  for (const s of [-1, 1]) {   /* a pin rail by each shrouds with its coils, and a fife rail round the foot of the mast */
    const pr = S.pinRail(5, s > 0 ? [0, 2, 4] : [1, 2, 4]);
    pr.position.set(s * (half(MAIN + 0.5) - 0.2), 0.72, MAIN + 0.5);
    Q.group.add(pr);
    box(0.06, 0.72, 0.06, S.SM.woodDark, s * (half(MAIN + 0.5) - 0.2), 0.36, MAIN + 0.1, Q.group);
    box(0.06, 0.72, 0.06, S.SM.woodDark, s * (half(MAIN + 0.5) - 0.2), 0.36, MAIN + 0.9, Q.group);
  }
  for (const x of [-0.42, 0.42]) box(0.08, 0.7, 0.08, S.SM.woodDark, x, 0.35, MAIN - 0.5, Q.group);
  const fr = S.pinRail(4, [0, 3]);
  fr.rotation.y = Math.PI / 2;
  fr.position.set(0, 0.7, MAIN - 0.5);
  Q.group.add(fr);
  wall(Q, 0, MAIN - 0.5, 1.0, 0.2);
  /* the sea at her sides: a band of broken white along the waterline */
  const foamTex = cv(256, 32, (x, W, H) => {
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.5})`;
      x.beginPath();
      x.ellipse(Math.random() * W, H * (0.3 + Math.random() * 0.5), 4 + Math.random() * 14, 1.5 + Math.random() * 3, 0, 0, 7);
      x.fill();
    }
  });
  foamTex.wrapS = THREE.RepeatWrapping;
  foamTex.repeat.set(6, 1);
  const foamMat = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  for (const sd of [-1, 1]) {
    const pts = [], uvs = [], idx = [], N = 40;
    for (let i = 0; i <= N; i++) {
      const z = -8.9 + (17.8 * i) / N, w = half(z);
      pts.push(sd * (w + 0.02), SEA + 0.16, z, sd * (w + 0.7), SEA + 0.1, z);
      uvs.push(i / N, 0, i / N, 1);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    fg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    fg.setIndex(idx);
    const foam = mesh(fg, foamMat, 0, 0, 0, Q.group);
    foam.userData.noBatch = true;
    foam.userData.far = true;
  }
  Q.tickers.push((t) => {
    foamTex.offset.x = t * 0.02;
    foamMat.opacity = 0.35 + Math.sin(t * 0.9) * 0.15;
  });
  /* ---- forward: the windlass, the bell, the anchors at the cat heads ---- */
  solid1(Q, S.windlass(1.9), 0, -7.0, 2.2, 0.6);
  if (!night) {   /* the man at the windlass by day: its rope and barrel creak now and then, from where it stands (the kit's creak, low and slow; sounds.md said NOT WIRED) */
    const wPos = new THREE.Vector3(0, 0.8, -7.0); let windT = 4;
    Q.tickers.push((t, dt) => { if ((windT -= dt) > 0 || !sounds()) return; windT = 9 + Math.random() * 8; sfx("creak", { at: wPos, range: 16, vol: 0.55, rate: 0.75 + Math.random() * 0.1 }); });
  }
  const belfry = S.belfry();
  solid1(Q, belfry, 0, -5.9, 0.7, 0.3);
  for (const s of [-1, 1]) {
    const a = S.anchor(1.9);
    a.position.set(s * (half(-7.4) + 0.2), 0.45, -6.7);
    a.rotation.set(0, Math.PI, s * 1.4);
    Q.group.add(a);
  }
  Q.reveal.bell = (k) => (belfry.userData.bell.rotation.x = Math.sin(Math.min(1, +k) * Math.PI * 4) * 0.5 * (1 - Math.min(1, +k)));
  /* ---- amidships: the hold hatch (the pirates lay out their clothes and arms on it), the harness cask, the water butt, buckets, coils ---- */
  solid1(Q, S.hatch(1.2, 1.2, 0.42), 0, -0.1, 1.3, 1.3);
  const harness = cask(0.86, 0.3, S.SM.brass, 0x86643f);
  solid1(Q, harness, 2.12, -1.0, 0.7, 0.7);
  cyl(0.25, 0.25, 0.03, S.SM.woodDark, 2.12, 0.875, -1.0, Q.group, 12);
  const butt = cask(0.95, 0.34);
  solid1(Q, butt, -2.05, 3.3, 0.72, 0.72);
  for (const [x, z] of [[2.3, -1.65], [2.3, -2.0]]) {
    const b = bucket(0x8a6a48);
    b.scale.setScalar(0.8);
    add(Q, b, x, z);
  }
  for (const [x, z, r] of [[2.2, 5.6, 0.26], [-2.1, -1.9, 0.24], [1.9, -5.0, 0.26], [-1.6, 7.0, 0.22], [2.1, 0.8, 0.22]]) add(Q, S.coil(r, 4), x, z);
  /* two swivel guns on iron posts at the quarter rails (the 1721 record: someone on Rackam's sloop "fired a swivel gun"; the Mary herself was a trader, so these are the
     prize crew's: a general picture) */
  for (const sd of [-1, 1]) {
    const x = sd * (half(4.6) - 0.22);
    cyl(0.035, 0.05, 0.95, S.SM.iron, x, 0.48, 4.6, Q.group, 6);
    const bar = cyl(0.045, 0.06, 0.8, S.SM.iron, x, 1.0, 4.6, Q.group, 8);
    bar.rotation.z = Math.PI / 2;
    box(0.1, 0.12, 0.1, S.SM.iron, x - sd * 0.38, 0.98, 4.6, Q.group);
    wall(Q, x, 4.6, 0.3, 0.3);
  }
  /* a hen coop lashed by the taffrail: slatted sides, a board roof, a few hens' straw */
  {
    const coop = grp();
    box(0.8, 0.5, 0.5, S.SM.woodDark, 0, 0.25, 0, coop);
    for (let i = -3; i <= 3; i++) box(0.03, 0.4, 0.03, S.SM.wood, i * 0.11, 0.25, 0.26, coop);
    box(0.9, 0.04, 0.6, S.SM.wood, 0, 0.54, 0, coop).rotation.z = 0.06;
    box(0.5, 0.01, 0.3, solid(0xc8b070, 1), 0, 0.51, 0, coop);
    solid1(Q, coop, -1.1, 7.9, 0.9, 0.6);
  }
  /* cargo lashed down forward of the hatch: bales, casks and a crate, a lashing across them */
  {
    const c = grp();
    for (const [x, z] of [[-0.3, 0.3], [0.35, 0.3]]) { const k = cask(0.8, 0.28); k.position.set(x, 0, z); c.add(k); }
    box(0.7, 0.5, 0.5, solid(0xcdbf9e, 1), -0.3, 0.25, -0.35, c);
    box(0.7, 0.5, 0.5, solid(0xbfae88, 1), 0.35, 0.25, -0.35, c).rotation.y = 0.1;
    S.rope([-0.65, 0.95, -0.6], [0.65, 0.95, 0.6], 0.016, S.SM.hemp, c, 5);
    S.rope([-0.65, 0.95, 0.6], [0.65, 0.95, -0.6], 0.016, S.SM.hemp, c, 5);
    solid1(Q, c, -(half(-4.1) - 0.95), -4.1, 1.5, 1.4);
  }
  /* a spare spar lashed on chocks hard against the port bulwark, low on the deck and out of the walking lanes (owner, 3 December 2026: "clear walking
     path on the boat"; it had lain along the starboard rail at hip height, across the lane) */
  {
    const xs = (z) => -(half(z) - 0.26);
    S.spar([xs(3.9), 0.14, 3.9], [xs(7.4), 0.14, 7.4], 0.075, 0.055, S.SM.spar, Q.group);   /* aft of the water butt */
    for (const z of [4.3, 5.8, 7.0]) { box(0.22, 0.08, 0.12, S.SM.woodDark, xs(z), 0.04, z, Q.group); S.rope([xs(z) - 0.09, 0.2, z], [xs(z) - 0.2, 0.5, z], 0.012, S.SM.hemp, Q.group, 4); }
  }
  /* the inside of the bulwarks: a timberhead every few feet, the cap rail along the top, a scupper at the deck edge, and ring bolts for the gun tackles,
     so the walls of the walk are built work, not a plain painted wall */
  {
    const capPts = [];
    for (let z = -7.9; z <= 8.4; z += 0.62) {
      const w = half(z);
      for (const sd of [-1, 1]) {
        box(0.09, F.bul - 0.04, 0.1, S.SM.woodDark, sd * (w - 0.1), (F.bul - 0.04) / 2, z, Q.group);
        if (Math.round((z + 7.9) / 0.62) % 3 === 1) box(0.03, 0.06, 0.16, solid(0x14100c, 1), sd * (w - 0.055), 0.04, z + 0.31, Q.group);   /* a scupper */
        if (Math.round((z + 7.9) / 0.62) % 4 === 2) { const r = mesh(new THREE.TorusGeometry(0.035, 0.008, 5, 10), S.SM.iron, sd * (w - 0.16), 0.3, z + 0.2, Q.group); r.rotation.y = Math.PI / 2; }
      }
      capPts.push(z);
    }
    for (const sd of [-1, 1]) for (let i = 0; i < capPts.length - 1; i++) {
      const z0 = capPts[i], z1 = capPts[i + 1], x0 = sd * (half(z0) - 0.08), x1 = sd * (half(z1) - 0.08), L = Math.hypot(x1 - x0, z1 - z0);
      const c = box(0.17, 0.05, L + 0.02, S.SM.woodDark, (x0 + x1) / 2, F.bul + 0.02, (z0 + z1) / 2, Q.group);
      c.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    }
  }
  /* the clothes and arms the pirates have laid out on the hatch (the 1721 record, Dorothy Thomas: "men's jackets, and long trousers, and handkerchiefs
     tied about their heads ... a machete and pistol": three short jackets, long trousers, red handkerchiefs, a machete and a pistol). Seen close at step 31. */
  const kit = grp();
  const cloth = (c) => solid(c, 1, 0, { side: THREE.DoubleSide });
  /* engine/laid-kit.js: folded cloth with creases and a weave, a curved machete with a riveted grip, a flintlock pistol (review, 15 December 2026:
     they were plain boxes). Three jackets, two pairs of trousers, three red kerchiefs, laid so that none lies on another. */
  const lay = (o, x, z, ry, y = 0, rests = false) => { o.position.set(x, y, z); o.rotation.y = ry; if (rests) o.traverse((m) => m.isMesh && (m.userData.rests = true)); kit.add(o); return o; };   /* the grating is about 1 m square inside its coaming */
  lay(foldedJacket({ colour: 0x3a4a6a, seed: 1 }), -0.27, -0.3, 0.15);
  lay(foldedJacket({ colour: 0x6a4a34, seed: 2 }), 0.22, -0.3, -0.1);
  lay(foldedJacket({ colour: 0x4a5a44, seed: 3 }), 0.26, 0.24, 0.35);
  lay(foldedTrousers({ colour: 0xd8cdb0, seed: 4 }), -0.12, 0.2, 0.05);
  lay(foldedTrousers({ colour: 0xcfc2a2, seed: 5 }), -0.11, 0.19, -0.08, 0.046, true);   /* a second pair on the first */
  lay(kerchief({ colour: 0xb02a2a, seed: 6 }), -0.34, 0.4, 0.25).scale.setScalar(0.7);   /* one red kerchief folded to a triangle */   /* three red handkerchiefs in a pile */
  lay(machete({ seed: 1 }), -0.38, 0.0, 0.06);
  lay(pistol({ seed: 1 }), 0.27, 0.2, -0.7, 0.05, true);   /* the pistol on the green coat */
  kit.position.set(0, 0.43, -0.1);
  kit.visible = false;
  Q.group.add(kit);
  /* ---- aft: the companion to the cabin, the binnacle, the tiller, the taffrail ---- */
  solid1(Q, S.companion(1.0, 1.3, 0.95), 0.55, 6.15, 1.1, 1.4);
  wall(Q, 0.55, 7.1, 1.0, 0.5);
  solid1(Q, S.binnacle(), 0.3, 7.72, 1.0, 0.5);
  const tiller = grp();
  S.spar([0, 0.5, 8.75], [0, 0.98, 8.7], 0.1, 0.09, S.SM.woodDark, tiller);
  S.spar([0, 0.95, 8.7], [0.12, 0.9, 7.8], 0.05, 0.03, S.SM.wood, tiller);
  Q.group.add(tiller);
  wall(Q, 0.06, 8.3, 0.4, 1.0);
  const glass = S.spyglass();
  add(Q, glass, 0.7, 6.0, 1.0, 0.5);
  /* you take the glass from the companion top and look along it at the strange sloop */
  Q.reveal.glass = (k) => {
    k = +k;
    glass.visible = k < 0.35;
    glass.position.y = 1.0 + Math.min(1, k / 0.35) * 0.25;
  };
  Q.lookFirst = { glass: { p: [1.55, 1.42, 5.25], look: [0.7, 1.05, 6.0], fov: 38, hold: 1.5 } };
  /* ---- the other sloops: Rackam's (small and fast, a white pendant at her masthead: the one flag a witness named), and in the night Barnet's ---- */
  /* she comes in bow first along her course and rounds up alongside at the end, always bow first (engine/boats.js sailLine; owner, 17 December 2026: "one looks like it sails in reverse") */
  const SLOOP_FAR = [205, SEA + 1.2, -46, courseOf([205, -46], [6.9, -0.6])],
    ALONG_X = 6.9;
  const rackam = far(S.sloopShip({ L: 13, B: 4.2, pendant: 0xf2efe6, lamps: night }));
  rackam.position.set(SLOOP_FAR[0], SLOOP_FAR[1], SLOOP_FAR[2]);
  rackam.rotation.y = SLOOP_FAR[3];
  dyn(rackam);
  Q.group.add(rackam);
  const barnet = far(S.sloopShip({ L: 15, B: 4.6, lamps: true }));
  barnet.visible = night;
  dyn(barnet);
  /* Barnet's sloop comes down from ahead of the Mary and rounds up along her port side, bow aft, the way she was sailing (before 17 December 2026 she slid in stern first) */
  const BARNET_END = Math.PI + 0.15, BARNET_START = courseOf([-60, 70], [-5.2, 4.0]);
  barnet.position.set(-5.2, SEA + 1.0, 4.0);   /* built lying alongside, the pose you see her close in (Q.enter puts her out at her start before step 45), so the checks see her as she stands by the Mary */
  barnet.rotation.y = BARNET_END;
  Q.group.add(barnet);
  /* the crews aboard the two sloops, standing on their own decks and riding with them (owner, 17 December 2026: "when they say the boat pulls
     alongside the other one.. there is no men on board, or the captain"). Rackam's sloop had about a dozen aboard at Dry Harbour (the 1721 record names
     the crew tried); Rackam stands at her tiller until he comes across to the Mary (step 30). Barnet's sloop comes up with her men at the rail and Barnet
     aft, until he boards (step 45). A ship's deck amidships is y = 0 in her own frame and her bow points to -z (ships.js). */
  rackam.userData.hollow = barnet.userData.hollow = true;   /* decks that people stand on (engine/audit.js outline test) */
  const aboard = (ship, look, x, z, ry, till = null, clip = "IdleM") => crowd(Q, look, 0, 0, 0, null, { ride: ship, seat: { x, top: 0.05, z, ry, stand: true }, clip, aboardTill: till });
  if (!night) {
    aboard(rackam, "pn_rackam", 0.95, 4.3, Math.PI - 0.2, 30);   /* the captain beside the tiller, clear of the boom, looking forward */
    aboard(rackam, "pn_crew1", -1.15, 1.4, -Math.PI / 2);   /* at the rail toward the Mary */
    aboard(rackam, "pn_seaman3", -1.1, -0.6, -Math.PI / 2 + 0.3);
    aboard(rackam, "pn_crew2", 0.9, -3.4, Math.PI - 0.4, null, "LookAround");   /* forward, by the gun */
    aboard(rackam, "pn_seaman4", 0.7, 2.6, -Math.PI / 2 - 0.4);
  } else {
    aboard(rackam, "pn_crew1", 1.3, 0.6, 0.4);   /* the few still on deck at anchor off Negril, by the rail clear of the boom */
    aboard(rackam, "pn_seaman3", -1.3, -2.4, Math.PI);
    aboard(barnet, "pn_barnet", -1.0, 5.0, -Math.PI / 2, 45);   /* Barnet aft by the helm, hailing, until he boards */
    aboard(barnet, "pn_seaman1", -1.3, 2.0, -Math.PI / 2);   /* his men along the side toward the Mary (her local -x when she lies alongside), clear of the boom swung out to the other side */
    aboard(barnet, "pn_seaman2", -1.25, 0.7, -Math.PI / 2 + 0.2);   /* aft of the shrouds */
    aboard(barnet, "pn_seaman4", -1.15, -4.7, -Math.PI / 2 - 0.2);   /* forward of the shrouds */
    aboard(barnet, "pn_crew2", -1.25, 3.4, -Math.PI / 2, null, "LookAround");
  }
  Q.lookViews = { glass: { p: [1.35, 1.5, 5.7], look: [SLOOP_FAR[0], SEA + 3, SLOOP_FAR[2]], fov: 9 }, pendant: { p: [2.2, 1.7, 1.4], look: [ALONG_X, SEA + 14.8, -2.0], fov: 26 } };
  /* where Rackam's sloop lies at each time: far in the bay, then alongside the Mary's starboard side, then (at night) a cable off the port bow */
  const ALONG = [6.9, SEA + 1.0, -0.6, 0];
  const rideSloop = o => {
    const { B, L } = o.userData.F;
    sea.ride(o, B, L, o.userData.freeboard);
  };
  rackam.userData.freeboard = barnet.userData.freeboard = 1.2;
  Q.tickers.push(() => {
    if (rackam.visible) rideSloop(rackam);
    if (barnet.visible) rideSloop(barnet);
  });
  const place = (o, p) => {
    o.position.set(p[0], p[1], p[2]); o.rotation.y = p[3];
    o.userData.freeboard = p[1] - SEA;
    rideSloop(o);
  };
  Q.sloops = { rackam, barnet, SLOOP_FAR, ALONG, SEA, place };
  const _v = new THREE.Vector3();
  const bowOf = (o, x, y, z) => () => { o.updateMatrixWorld(true); return o.localToWorld(_v.set(x, y, z)).clone(); };
  /* Dry Harbour: the strange sloop fires one gun as she comes in (Dillon: "which fired a gun"); at the night off Negril: Rackam's crew fire a swivel gun, then
     Barnet's broadside (three guns along his side) carries away their boom (Barnet's statement, 1721) */
  const fx = night
    ? gunFx(Q, [{ t0: 17.0, at: bowOf(rackam, 0.4, 1.5, -4.2), size: 0.8, dir: [-0.5, 0.2] }, { t0: 18.1, at: bowOf(barnet, 1.7, 1.2, -5.0), size: 1.0, dir: [0.15, -1] }, { t0: 18.25, at: bowOf(barnet, 1.7, 1.2, -3.8), size: 1.0, dir: [0.15, -1] }, { t0: 18.4, at: bowOf(barnet, 1.7, 1.2, -2.6), size: 1.0, dir: [0.15, -1] }])
    : gunFx(Q, [{ t0: 14.5, at: bowOf(rackam, 0.2, 1.4, -4.6), size: 2.6, dir: [-0.6, 0.4] }]);
  if (night) {
    place(rackam, [-9.5, SEA + 1.0, -14, 0.25]);
    /* where you look for the lights: Rackam's two, and the one coming */
    Q.lookViews = { lights: { p: [-4, 2.5, -0.8], look: [-9, SEA + 3.2, -7.5], fov: 49 } };
    // Only the approaching light is visible before Barnet enters the night scene.
    const distant = Q.approachingLight = dyn(S.hornLantern(3));
    Q.group.add(distant);
    distant.visible = false;
    Q.reveal.lights = (k) => {
      distant.position.set(-35 + 10 * k, SEA + 3, -13 + 2 * k);
    };
    Q.lookFirst = {};
  }
  Q.enter = (stage) => {
    for (const n of Q.extras || []) if (n.aboardTill != null) n.m.visible = stage < n.aboardTill;   /* a captain leaves his own deck when he comes across */
    if (night) {
      Q.approachingLight.visible = stage === 42;
      if (stage === 42) Q.reveal.lights(0);
      barnet.visible = stage < 43 ? false : true;
      place(barnet, stage < 45 ? [-60, SEA + 1.2, 70, BARNET_START] : [-5.2, SEA + 1.0, 4.0, BARNET_END]);
      for (const k of ["hosea", "eaton"]) void k;
      stand(Q, "hosea", -1.3, 3.2, 0, 6);
      stand(Q, "eaton", 1.6, 1.8, 0, 6);
      stand(Q, "barnet", -1.9, 6.3, 0.5, 4);
      return;
    }
    place(rackam, stage < 24 ? SLOOP_FAR : ALONG);
    kit.visible = stage >= 30;
    stand(Q, "hosea", stage < 30 ? 0.6 : 1.6, stage < 30 ? 5.0 : -4.4, stage < 30 ? 1.5 : 0, stage < 30 ? 2.5 : -2);
    stand(Q, "fetherston", stage < 30 ? 2.0 : 0.4, stage < 30 ? 0.9 : 6.9, 0, stage < 30 ? 2.5 : 4);
    stand(Q, "rackam", 1.7, 2.0, 0, 3);
    stand(Q, "bonny", -1.9, 2.2, 0, 3);
    stand(Q, "eaton", -1.7, 0.6, 0, 1);
  };
  /* ---- the camera scene: Rackam's sloop comes in, fires a gun, and lies alongside ---- */
  const sm = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  Q.films.drybay = (t) => {
    if (t < 0) { place(rackam, ALONG); fx(-1); return; }
    const k = sm(t / 24);
    const [x, z, ry] = sailLine([SLOOP_FAR[0], SLOOP_FAR[2]], [ALONG[0], ALONG[2]], k, ALONG[3], 0.3);
    place(rackam, [x, SEA + 1.0, z, ry]);
    fx(t);
  };
  Q.films.negril = (t) => {
    if (t < 0) { place(barnet, [-5.2, SEA + 1.0, 4.0, BARNET_END]); fx(-1); if (Q.dim) { Q.dim = false; lightBeat(null); } return; }
    const dim = t > 1 && t < 16.8;   /* the dark closes in as the strange sloop comes up and hails (engine/look.js "drama"), and lifts when the guns light the night */
    if (dim !== !!Q.dim) { Q.dim = dim; lightBeat(dim ? "dim" : null, dim ? 6 : 3); }
    const k = sm(t / 20);
    const [x, z, ry] = sailLine([-60, 70], [-5.2, 4.0], k, BARNET_END, 0.3);
    place(barnet, [x, SEA + 1.0, z, ry]);
    fx(t);
  };
  /* ---- people: each with something to do ---- */
  person(Q, "hosea", "hosea", 0.6, 5.0, face(0.6, 5.0, 1.5, 2.5), { kind: "watch", at: [20, -20], idles: ["IdleM"], react: ["HeadTurn", "LookAround"], every: [5, 9] });
  person(Q, "fetherston", "fetherston", 2.0, 0.9, 0, { kind: "watch", at: [0, 3], idles: ["IdleM"], react: ["HeadTurn", "Shrug"], every: [6, 10] });
  person(Q, "rackam", "rackam", 1.7, 2.0, face(1.7, 2.0, 0, 3), { kind: "watch", at: [20, -20], idles: ["IdleM"], react: ["HeadTurn", "LookAround"], every: [6, 10] });
  person(Q, "bonny", "bonny", -1.9, 2.2, face(-1.9, 2.2, 0, 3), { kind: "watch", at: [-20, 10], idles: ["Idle"], react: ["HeadTurn", "Shrug"], every: [6, 10] });
  person(Q, "eaton", "eaton", -1.7, 0.6, face(-1.7, 0.6, 0, 1), { kind: "watch", at: [0, 1], idles: ["IdleM"], react: ["HeadTurn", "Shrug"], every: [6, 10] });
  person(Q, "barnet", "barnet", -1.9, 6.3, face(-1.9, 6.3, 0.5, 4), { kind: "watch", at: [0, 4], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  crowd(Q, "pn_crew1", -1.2, -5.6, face(-1.2, -5.6, 8, -30), { kind: "watch", at: [10, -60], react: ["HeadTurn", "LookAround"], every: [5, 9] });
  crowd(Q, "pn_crew2", 0.75, -6.2, face(0.75, -6.2, 0, -7.0), { kind: "work", clips: ["PickUp", "IdleM", "WipeSweat"], work: [5, 9], face: [0, -7.0] });   /* at the windlass, out of the lanes */
  crowd(Q, "pn_docker", -1.0, 5.6, Math.PI, { kind: "work", between: [[-1.0, 5.6], [-1.0, 3.9]], walk: "Walk", idle: "IdleM" });
  crowd(Q, "pn_read", 1.55, -5.3, face(1.55, -5.3, 10, -20), { kind: "watch", at: [0, 1], react: ["HeadTurn", "LookAround"], every: [6, 10] });
  Q.keepOff = [{ at: [0.35, 6.2], r: 0.8 }, { at: [1.25, 1.1], r: 0.8 }, { at: [-1.2, 8.2], r: 0.8 }, { at: [1.4, -1.0], r: 0.8 }, { at: [0.6, 5.0], r: 0.7 }];
  return Q;
}

/* ---------- 2. The sloop-yard on the quay at Port Royal, October 1720 ---------- */
function quay() {
  const SEA = -1.1;
  const Q = base("quay", [-17, -1.55, 17, 9.3], [-14.6, 3.0, -1.1]);
  Q.floor = "stone";
  Q.beds = { sea: 0.09, surf: 0.03, crowd: 0.05, wind: 0.05, fire: 0.03 };
  Q.light = { top: 0x5a98cc, hor: 0xf2e2c4, fog: [0xe6dcc4, 200, 1000], sun: [0xffe2b0, 2.5, 40, 38, 20], hemi: [0xfff4e0, 0x8a9a98, 2.5] };
  Q.view = { pos: [-15.2, 2.3, 3.6], look: [4, 3, -4] };
  /* the ground: a quay of cut stone, the trodden sand of the yard behind it */
  ground(Q, std(T.sand([60, 60])), 700, 0, 352.5);
  /* dressed limestone flags in courses with mortar joints, flags about 0.6 to 1.1 m long and 0.6 m wide (a tile is 2.4 m square) */
  const paved = (rgb, rep, kind, seed) =>
    new THREE.MeshStandardMaterial({ map: T.setts(rgb, rep, kind, false, seed), bumpMap: T.setts(rgb, rep, kind, true, seed), bumpScale: 2.2, roughness: 0.92 });
  strip(Q, 70, 9.5, paved([178, 170, 152], [70 / 2.4, 9.5 / 2.4], "flags", 7), 0, 2.4, 0.012);
  /* the coping: long blocks, 1 m across, with a rounded arris at the water side, a lip standing proud of the wall face and a nosing */
  strip(Q, 70, 1.0, paved([160, 154, 140], [70 / 4.8, 1], "coping", 11), 0, -1.9, 0.02);
  const wallFace = paved([120, 116, 104], [70 / 2.6, 2.4 / 2.6], "ashlar", 5);
  box(70, 2.4, 0.7, wallFace, 0, -1.2, -2.35, Q.group);   /* the quay wall of coursed ashlar, down into the water */
  const copeFace = paved([150, 144, 130], [70 / 4.8, 1], "coping", 11);
  for (const [x0, x1] of [[-35, -11.5], [-8.9, 35]]) {   /* broken at the landing steps */
    const L = x1 - x0,
      cx = (x0 + x1) / 2;
    box(L, 0.3, 0.08, copeFace, cx, -0.16, -2.74, Q.group);
    const nose = cyl(0.05, 0.05, L, copeFace, cx, -0.02, -2.73, Q.group, 8);
    nose.rotation.z = Math.PI / 2;
  }
  /* iron mooring rings let into the wall under the coping, every few metres, each hanging from its staple */
  for (const x of [-30, -22, -16, -4, 3.4 - 6, 9.5, 17, 24, 31]) {
    box(0.1, 0.07, 0.08, S.SM.iron, x, -0.38, -2.82, Q.group);
    const ring = mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 18), S.SM.iron, x, -0.53, -2.84, Q.group);
    ring.rotation.y = 0.25;
  }
  const sea = createSea(Q.group, { kind: "caribbean", y: SEA, at: [0, -150], swell: 0.5 });
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  Q.walls.push([-40, -4, 40, -1.85]);
  /* far across the harbour: the low shore of Kingston, its roofs along the water, and the Blue Mountains behind */
  /* the Blue Mountains behind Kingston, across the harbour: ridge behind ridge, bluer as they go back */
  ranges(Q, {
    centre: -Math.PI / 2, spread: 2.1, y: SEA, seed: 23, green: 0x46703f, haze: 0xc9d8e0, ends: 0.32,   /* the tall back ridges end in a long slope, not a sheer wall in the sky over the cay (review, 15 December 2026) */
    layers: [{ r: 600, base: 8, amp: 46, k: 0.2 }, { r: 670, base: 30, amp: 90, k: 0.38 }, { r: 740, base: 70, amp: 140, k: 0.56 }, { r: 810, base: 120, amp: 190, k: 0.74 }, { r: 870, base: 170, amp: 230, k: 0.88 }],
  });
  const town = far(grp());
  box(520, 1.6, 30, solid(0xd8cfae, 1), 0, 0.2, 0, town);
  let k = 3;
  for (let x = -230; x < 230; x += 6 + (Math.abs(Math.sin(k * 7.7)) * 9)) {
    const w = 5 + Math.abs(Math.sin(k++ * 3.3)) * 8,
      h = 3 + Math.abs(Math.sin(k * 5.1)) * 4;
    box(w, h, 7, solid([0xe8e0c8, 0xd6c8a4, 0xc8b08a, 0xe4d8b8][k % 4], 1), x, 1 + h / 2, (k % 3) * 5 - 4, town);
    box(w + 0.6, 1.3, 7.6, solid([0x8a5a44, 0x6a5a4a, 0x94684c][k % 3], 1), x, 1 + h + 0.6, (k % 3) * 5 - 4, town);
  }
  for (let i = 0; i < 16; i++) {
    const p = palm(8 + (i % 4), i + 2);
    p.position.set(-220 + i * 29 + (i % 3) * 6, 1, 12);
    town.add(p);
  }
  town.position.set(40, SEA, -560);
  Q.group.add(town);
  /* the long spit of the Palisadoes running off to the east, low and green */
  const spit = box(700, 2.4, 40, solid(0xcdbf94, 1), 420, SEA + 0.2, 36, Q.group);
  spit.userData.far = true;
  for (let i = 0; i < 14; i++) {
    const p = far(palm(7 + (i % 3) * 1.5, i + 30));
    p.position.set(80 + i * 34 + (i % 4) * 7, SEA + 1.2, 34 + (i % 3) * 5);
    Q.group.add(p);
  }
  /* ---- the ships ---- */
  /* the trading sloop Mary alongside, loading for the north coast (a general picture of a Jamaica sloop: no drawing of the Mary is known) */
  const mary = S.sloopShip({ L: 16, B: 5.0, hullBand: 0xc8b07a });
  mary.rotation.y = Math.PI / 2;
  mary.position.set(-2, 0.45, -6.35);
  batchStatic(mary, { lines: true });
  mary.userData.noBatch = true;
  Q.group.add(mary);
  Q.tickers.push(() => sea.moor(mary, 5, 16, 0.45 - SEA));
  /* her mooring lines to the bollards, the fenders, and the gang plank with a rope across it */
  for (const x of [-13, -6.5, 6.5, 13]) {
    const b = grp();
    cyl(0.17, 0.21, 0.72, S.SM.iron, 0, 0.36, 0, b, 10);
    cyl(0.24, 0.24, 0.08, S.SM.iron, 0, 0.72, 0, b, 10);
    solid1(Q, b, x, -1.45, 0.5, 0.5);
  }
  /* her mooring lines, each from a bollard to the Mary herself (she lies from x = -10 to 6): bow and stern lines out to her ends, springs to her side,
     each in two pieces so it sags a little (3 December 2026: they had ended in the air past her ends) */
  for (const [bx, to] of [[-13, [-9.1, 1.2, -5.0]], [13, [5.1, 1.2, -5.0]], [-6.5, [-3.2, 1.25, -3.98]], [6.5, [1.8, 1.25, -3.98]]]) {
    /* one laid hemp line hanging in a smooth curve (engine/rope.js), not two straight sticks (owner, 17 December 2026: "The rope looks like sticks") */
    Q.group.add(sagRope([bx, 0.62, -1.45], to, { r: 0.035, sag: Math.abs(bx) > 10 ? 0.34 : 0.24 }));
  }
  for (const x of [-5, 1, 6]) cyl(0.2, 0.2, 0.7, S.SM.hemp, x, -0.2, -2.78, Q.group, 8);   /* rope fenders on the quay wall */
  const plank = grp();
  box(0.9, 0.07, 2.6, S.SM.wood, 0, 0, 0, plank);
  for (let i = -3; i <= 3; i++) box(0.9, 0.03, 0.05, S.SM.woodDark, 0, 0.05, i * 0.36, plank);
  plank.position.set(3.4, 0.56, -2.75);
  plank.rotation.x = -0.42;
  Q.group.add(plank);
  for (const s of [-1, 1]) cyl(0.04, 0.05, 1.0, S.SM.woodDark, 3.4 + s * 0.55, 0.5, -1.62, Q.group, 6);
  S.rope([2.85, 0.92, -1.62], [3.95, 0.92, -1.62], 0.02, S.SM.hemp, Q.group, 5);
  wall(Q, 3.4, -1.6, 1.3, 0.3);
  /* the seal on her main hatch: a canvas cover drawn back, a rope across the battens and the red wax of the prize master's seal */
  const hz = -6.35,
    hy = 0.5;
  /* under the cover: a rope crossed over the battens, its ends made fast to the coaming, and at the crossing the prize master's seal, a
     thick blob of red wax pressed with a stamp, with a written slip beside it */
  const sealG = dyn(grp());   /* (nothing is sealed here) */
  sealG.visible = false;
  Q.group.add(sealG);
  /* her main hatch (owner, 17 December 2026: "The hatch in pirates of negril. need work as well": the cover lay on a heap of cargo on the open deck, a
     bale stood up through it and there was no hatch to see). Now a raised coaming with two hatch beams across it, the tarred cover laid over them,
     and under it the hold, dark, with her lading for the north coast stowed below the coaming's top: small casks, bales of cloth and sacks
     (what Dillon "had taken": a sloop and her lading). A general picture of a sloop's hatch; no plan of the Mary is known. */
  const HX = 1.2, HZ = 1.1, CH = 0.42;
  { const g = grp();
    for (const sd of [-1, 1]) {
      box(0.1, CH, 2 * HZ, S.SM.woodDark, sd * (HX - 0.05), CH / 2, 0, g);
      box(2 * HX, CH, 0.1, S.SM.woodDark, 0, CH / 2, sd * (HZ - 0.05), g);
      box(2 * HX - 0.2, 0.06, 0.09, S.SM.woodDark, 0, CH - 0.03, sd * 0.37, g);   /* the hatch beams the cover lies on */
    }
    const well = plane(2 * HX - 0.2, 2 * HZ - 0.2, new THREE.MeshBasicMaterial({ color: 0x0d0a07 }), 0, 0.012, 0, g);   /* the dark of the hold below */
    well.rotation.x = -Math.PI / 2;
    g.position.set(0, hy, hz); Q.group.add(g); }
  for (const [x, z] of [[-0.78, -0.62], [-0.36, -0.64], [-0.78, -0.2], [-0.36, -0.2]]) { const c = cask(0.36, 0.19); c.position.set(x, hy, hz + z); Q.group.add(c); }   /* firkins, stowed upright */
  for (const [x, z, ry, k] of [[0.5, -0.5, 0.04, 1], [0.52, 0.12, -0.05, 2]]) {   /* bales of cloth in sacking, roped (engine/bale.js) */
    const b = makeBale({ w: 0.7, h: 0.34, d: 0.5, seed: k, colour: k === 2 ? 0xe6dcc4 : 0xf4ecd8 }); b.position.set(x, hy, hz + z); b.rotation.y = ry; Q.group.add(b);
  }
  for (const [x, z, ry] of [[-0.7, 0.55, 0.3], [-0.2, 0.6, 1.2], [0.5, 0.7, 2.1]]) { const k = sack(); k.scale.setScalar(0.62); k.position.set(x, hy, hz + z); k.rotation.y = ry; Q.group.add(k); }
  /* the rest of her deck: water casks lashed by the mast, coils of rope, a bucket, a few more sacks aft and a crate forward, so she reads as a working trader */
  for (const [x, z, h, r] of [[-5.4, -5.1, 0.7, 0.26], [-4.8, -5.15, 0.6, 0.23], [-5.4, -7.5, 0.7, 0.26], [3.0, -7.3, 0.62, 0.24]]) { const c = cask(h, r); c.position.set(x, hy, z); Q.group.add(c); }
  for (const [x, z, r] of [[-7.6, -6.3, 0.24], [2.2, -5.3, 0.22], [-3.6, -7.6, 0.2]]) { const c = S.coil(r, 4); c.position.set(x, hy, z); Q.group.add(c); }
  for (const [x, z, ry] of [[-8.0, -5.6, 0.4], [-8.3, -7.0, 1.3]]) { const k = sack(); k.position.set(x, hy, z); k.rotation.y = ry; Q.group.add(k); }
  { const c = crate(); c.position.set(4.0, hy, -6.6); c.rotation.y = 0.3; Q.group.add(c); }
  { const b = bucket(0x8a6a48); b.scale.setScalar(0.8); b.position.set(-4.6, hy, -7.7); Q.group.add(b); }
  /* the cover: a tarred canvas tarpaulin laid over the battens, sagging a little between them and hanging down over the coamings */
  const tarTex = cv(256, 256, (x, W, H) => {
    x.fillStyle = "#4a4436";
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < H; i += 2) {
      x.fillStyle = `rgba(${i % 4 ? "20,18,12" : "120,110,84"},0.18)`;
      x.fillRect(0, i, W, 1);
      x.fillRect(i, 0, 1, H);
    }
    x.fillStyle = "rgba(15,12,8,0.5)";
    for (const y of [84, 170]) x.fillRect(0, y, W, 3);   /* the seams between the cloths */
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(10,8,5,${0.05 + Math.random() * 0.1})`;
      x.beginPath();
      x.arc(Math.random() * W, Math.random() * H, 6 + Math.random() * 24, 0, 7);
      x.fill();
    }
  });
  const TW = 2.9,
    TD = 2.7,
    NX = 28,
    NZ = 26,
    tarpGeo = new THREE.PlaneGeometry(TW, TD, NX, NZ);
  tarpGeo.rotateX(-Math.PI / 2);
  const base0 = Float32Array.from(tarpGeo.attributes.position.array);
  const cover = dyn(mesh(tarpGeo, new THREE.MeshStandardMaterial({ map: tarTex, roughness: 0.85, side: THREE.DoubleSide }), 0, 0, hz, Q.group));
  const roll = dyn(mesh(new THREE.CylinderGeometry(1, 1, TD - 0.2, 14), new THREE.MeshStandardMaterial({ map: tarTex, roughness: 0.85 }), 0, 0, hz, Q.group));
  roll.rotation.x = Math.PI / 2;
  /* the shape of the cover with its edge drawn back to x = fold: over the hatch it lies on the battens, past the coaming it hangs down;
     what is drawn back is gathered into a roll at the fold */
  const TOP = hy + CH + 0.04,
    shape = (fold) => {
      const pos = tarpGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = base0[i * 3],
          z = base0[i * 3 + 2];
        if (x > fold) x = fold;
        const over = Math.max(0, Math.abs(x) - HX, Math.abs(z) - HZ),
          sag = Math.abs(x) < HX && Math.abs(z) < HZ ? 0.014 * Math.pow(Math.sin((z / 0.66) * Math.PI), 2) : 0;   /* lying on the battens (every 0.66 m), a little slack between */
        let y = TOP - sag - Math.min(0.32, over * 2.2),
          px = x,
          pz = z;
        if (over > 0) {   /* hang just outside the coaming */
          if (Math.abs(x) > HX) px = Math.sign(x) * (HX + 0.03 + Math.min(0.03, over));
          if (Math.abs(z) > HZ) pz = Math.sign(z) * (HZ + 0.03 + Math.min(0.03, over));
        }
        pos.setXYZ(i, px, y, pz);
      }
      pos.needsUpdate = true;
      tarpGeo.computeVertexNormals();
    };
  shape(TW);
  roll.visible = false;
  /* the cover is rolled back across the hatch (k from 0 to 1): the roll grows as it goes; at the end it lies along the far coaming and
     the rope and the red seal show */
  Q.reveal.hatch = (k) => {
    k = Math.min(1, +k);
    const e = k * k * (3 - 2 * k),
      fold = TW / 2 - e * (TW / 2 + HX - 0.05);
    cover.visible = k < 1;
    shape(fold);
    const r = 0.025 + 0.075 * e;
    roll.visible = k > 0;
    roll.scale.set(r, 1, r);
    roll.position.set(Math.max(-HX + 0.05, fold), TOP + r, hz);
    sealG.visible = fold < -HX + 0.3;   /* shown once the cover is drawn nearly off: rope and seal were under it */
  };
  /* a Navy two-decker at her moorings out in the harbour (Port Royal was the Navy's base in 1720): the Poltava model, see navyShip in ships.js */
  const ab = far(S.navyShip());   /* not waited for: the detailed model loads in the background (see navyShip) */
  (Q.later ||= []).push(ab.userData.ready);   /* only the dev build's checks wait for it, so they see both ships whole */
  ab.position.set(-92, SEA, -150);
  ab.rotation.y = 1.15;
  /* she rides at her moorings like every other vessel in the harbour, as in Shark Papers (owner, 15 December 2026: "is this boat modelled like the others ... up and down in water") */
  { const P = ab.userData.parts; for (const part of [P.fallback, P.detailed]) { batchStatic(part, { lines: true }); part.userData.noBatch = true; } }
  ab.userData.noBatch = true;
  ab.userData.watch();
  Q.group.add(ab);
  { const { B, L } = ab.userData.F; Q.tickers.push(() => { ab.userData.tick(); sea.moor(ab, B, L, 0); }); }
  /* she makes a signal when you look at her: a hoist of flags runs up (plain colours; no real signal is copied) */
  /* the flags hang on a halyard from the arm of her main topsail yard that the quay sees clear */
  const hoist = dyn(grp()),
    sig = ab.userData.signal;
  let yardY = sig.y;
  for (const [i, c] of [0xc8342c, 0xf0ead8, 0x2a4a8a, 0xe8c040].entries()) box(0.06, 1.5, 2.2, solid(c, 1, 0, { side: THREE.DoubleSide }), 0, -0.9 - i * 1.6, 1.15, hoist);
  cyl(0.04, 0.04, 6.6, S.SM.hemp, 0, -3.43, 0.02, hoist, 5);   /* the halyard, from just under the yard down the flags' edge */
  hoist.traverse((o) => (o.userData.far = true));
  hoist.position.set(sig.x, yardY - 0.005, sig.z);
  hoist.visible = false;
  ab.add(hoist);
  /* when the detailed ship takes over, the halyard moves to her yard arm */
  let hk = 0;
  ab.userData.onSwap = (p) => { yardY = p.y; hoist.position.set(p.x, yardY - 0.005 - (1 - hk * hk * (3 - 2 * hk)) * 14, p.z); };
  /* the hoist runs up her halyard to the yard as you watch (k from 0 to 1) */
  Q.reveal.abergavenny = (k) => {
    k = hk = Math.min(1, +k);
    hoist.visible = k > 0;
    hoist.position.y = yardY - 0.005 - (1 - k * k * (3 - 2 * k)) * 14;
  };
  ab.updateMatrixWorld(true);
  /* ---- the sloop-yard (docs/games/pirates-negril.md, "Places"): a general picture of a Jamaican shipwright's yard of the 1720s. STAND-INS: no plan or
     picture of a Port Royal yard of 1720 has been found. A sloop on the stocks, cedar logs, planks drying, a saw pit, a tar kettle, a mast on trestles, a shed. ---- */
  {
    const F2 = S.lines({ L: 11, B: 3.4, fb: 1.0, bul: 0.7, stern: 0.7, bowAt: 0.52, bluff: 2.2 });
    const hullOn = S.hull(F2, { deck: PLANK(), stripe: 0.2, inner: 0x7a5a3a });
    hullOn.rotation.y = Math.PI / 2;
    hullOn.position.set(11.5, 1.55, 7.9);
    Q.group.add(hullOn);
    wall(Q, 11.5, 7.9, 11.4, 3.7);
    for (let i = -2; i <= 2; i++) {   /* the stocks: oak blocks under the keel, and shores (props) leaning in to hold her upright */
      box(0.42, 0.55, 1.2, S.SM.woodDark, 11.5 + i * 2.2, 0.28, 7.9, Q.group);
      /* each shore meets the hull where she really is: at the bow and the stern she is narrower, and a shore cut for her middle hung in the air there (owner, 5 December 2026: "one of these wooden planks is floating in the air") */
      const side = F2.half(F2.s(i * 2.2)) * 0.95 - 0.04;
      for (const sd of [-1, 1]) S.spar([11.5 + i * 2.2, 0.1, 7.9 + sd * (side + 1.15)], [11.5 + i * 2.2, 1.3, 7.9 + sd * side], 0.09, 0.07, S.SM.wood, Q.group);
    }
    box(11.4, 0.06, 0.7, S.SM.wood, 11.5, 1.3, 10.1, Q.group);   /* the stage along her side where the planking is going on */
    for (let i = -2; i <= 2; i++) box(0.12, 1.3, 0.12, S.SM.woodDark, 11.5 + i * 2.3, 0.65, 10.1, Q.group);
    /* cedar logs, ready for the saw, stacked in the corner */
    for (const [x, y, z] of [[-15.6, 0.3, 7.8], [-15.6, 0.3, 8.6], [-15.6, 0.3, 9.4], [-15.6, 0.85, 8.2], [-15.6, 0.85, 9.0]]) {
      const lg = cyl(0.32, 0.34, 4.2, solid(0x8a5a3a, 1), x, y, z, Q.group, 10);
      lg.rotation.z = Math.PI / 2;
    }
    wall(Q, -15.6, 8.6, 4.4, 2.2);
    /* sawn planks stacked with sticks between them to dry in the air */
    for (let i = 0; i < 6; i++) { box(3.2, 0.06, 0.9, solid(0xb08a58, 1), -11.2, 0.1 + i * 0.16, 8.6, Q.group); for (const x of [-12.4, -10.0]) box(0.05, 0.1, 0.9, S.SM.woodDark, x, 0.05 + i * 0.16, 8.6, Q.group); }
    wall(Q, -11.2, 8.6, 3.3, 1.0);
    /* the saw pit: a dark pit with a log laid across two beams, a long pit saw standing in the cut */
    box(3.0, 0.02, 1.2, solid(0x1c140e, 1), -8.8, 0.025, 6.6, Q.group).userData.plain = 'the open mouth of the saw pit, a hole in shadow';   /* plain-surface audit: a hole reads as flat dark */
    for (const z of [-0.45, 0.45]) box(3.6, 0.16, 0.2, S.SM.woodDark, -8.8, 0.09, 6.6 + z, Q.group);
    const lg2 = cyl(0.3, 0.3, 3.4, solid(0x9a6a46, 1), -8.8, 0.38, 6.6, Q.group, 10);
    lg2.rotation.z = Math.PI / 2;
    box(0.06, 1.7, 0.012, solid(0x9aa0a8, 0.4, 0.7), -8.7, 0.55, 6.6, Q.group);
    box(0.5, 0.05, 0.05, S.SM.woodDark, -8.7, 1.4, 6.6, Q.group);
    wall(Q, -8.8, 6.6, 3.6, 1.5);
    /* the tar kettle on three stones over a low fire, a barrel of pitch beside it */
    for (const a of [0, 2.1, 4.2]) cyl(0.12, 0.14, 0.26, solid(0x6a665a, 1), -6.0 + Math.cos(a) * 0.3, 0.13, 4.6 + Math.sin(a) * 0.3, Q.group, 6);
    const kettle = mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), solid(0x1a1a1c, 0.5, 0.4), -6.0, 0.62, 4.6, Q.group);
    kettle.rotation.x = Math.PI;
    cyl(0.28, 0.28, 0.02, solid(0x241a10, 0.3), -6.0, 0.55, 4.6, Q.group, 12);
    /* the engine's fire (engine/flame.js: embers, small logs and flame tongues that flicker), not a glowing ball (owner, 17 December 2026) */
    const fire = hearthFire({ s: 0.42, seed: 5 });
    fire.position.set(-6.0, 0.02, 4.6);
    fire.userData.noBatch = true;
    Q.group.add(fire);
    Q.tickers.push((t) => fire.userData.tick?.(t));
    wall(Q, -6.0, 4.6, 1.0, 1.0);
    const pitch = cask(0.9, 0.32, S.SM.iron, 0x3a2a1c);
    solid1(Q, pitch, -5.1, 5.0, 0.7, 0.7);
    /* the tool shed: four posts and a roof of boards over a bench, with a rack for the shipwright's tools */
    for (const [x, z] of [[-3.8, 6.8], [-1.0, 6.8], [-3.8, 8.2], [-1.0, 8.2]]) box(0.12, 2.2, 0.12, S.SM.woodDark, x, 1.1, z, Q.group);
    const roof = box(3.4, 0.08, 1.9, S.SM.wood, -2.4, 2.25, 7.5, Q.group);
    roof.rotation.z = 0.08;
    box(1.8, 0.9, 0.5, S.SM.woodDark, -2.4, 0.45, 7.95, Q.group);   /* the bench */
    box(2.8, 0.05, 0.05, S.SM.woodDark, -2.4, 1.78, 8.22, Q.group);
    for (let i = 0; i < 4; i++) box(0.04, 0.5, 0.03, S.SM.iron, -3.2 + i * 0.4, 1.5, 8.22, Q.group);   /* chisels and saws hung on the back rail */
    wall(Q, -2.4, 7.95, 2.1, 0.6);
    /* shavings and chips on the ground round the stocks */
    for (let i = 0; i < 26; i++) { const c = box(0.2 + (i % 3) * 0.08, 0.012, 0.06, solid(0xd8bc88, 1), 8 + ((i * 37) % 70) / 10 - 1, 0.02, 5.7 + ((i * 53) % 30) / 10, Q.group); c.rotation.y = i; }
  }
  /* a low sandy cay at the harbour mouth (the later Rackham's Cay: sources disagree about where Rackam's body was shown, and nothing is shown here) */
  const cay = far(sandCay({ w: 34, d: 11, h: 0.9, seed: 4, scrub: 3 }));   /* engine/cay.js: rounded sand, wet edge, shallows and surf, low scrub */
  cay.position.set(150, SEA, -62);
  Q.group.add(cay);
  const flagsAt = ab.localToWorld(new THREE.Vector3(sig.x, yardY - 3.5, sig.z + 1.1));
  Q.lookViews = {
    abergavenny: { p: [-12.6, 1.25, -1.6], look: [flagsAt.x, flagsAt.y - 4, flagsAt.z], fov: 13 },
    cay: { p: [11.0, 1.7, 3.0], look: [150, SEA + 0.6, -62], fov: 24 },
    hatch: { p: [1.0, 2.15, -3.4], look: [0, hy + 0.05, hz], fov: 42 },
  };
  /* "A Navy ship lies at her moorings": the look opens on her signal running up, then cuts back to the whole ship (review, 15 December 2026: every
     line showed only her mast tops) */
  Q.lookCuts = { abergavenny: [{ line: 1, p: [-12.6, 1.25, -1.6], look: [ab.position.x, ab.position.y + 12, ab.position.z], fov: 21, push: 0.04 }] };
  /* a sheer hulk further up the harbour, and small craft: a wherry under way and a boat at the steps */
  const hulk = far(S.sheerHulk());
  hulk.position.set(120, SEA + 4.2, -130);
  hulk.rotation.y = -0.7;
  Q.group.add(hulk);
  /* a harbour wherry riding at her mooring with her oars shipped and nobody aboard. She used to circle the harbour with her oars stroking by
     themselves and no rower in her (owner, 5 December 2026: "what's this out in the water"). */
  const wherry = rowBoat({ L: 5.6, beam: 1.6, depth: 0.6, wood: BOATW(), timber: BOATT(), oars: "shipped", gear: false, mask: true });
  dyn(wherry);
  Q.group.add(wherry);
  const ride = (t) => {
    wherry.position.set(-30, SEA - 0.16, -62);
    wherry.rotation.y = 1.1 + Math.sin(t * 0.17) * 0.12;   /* swinging a little on her painter */
    sea.ride(wherry, 5.6, 1.6, -0.16);
  };
  ride(0);
  Q.tickers.push(ride);
  const stepsBoat = rowBoat({ L: 5.2, beam: 1.6, depth: 0.62, wood: BOATW(), timber: BOATT(), oars: "shipped", gear: true, mask: true });
  stepsBoat.position.set(-14.65, SEA - 0.16, -3.58);   /* moored along the quay face (z -2.7) just west of the landing steps (x -11.4 to -9.0), clear of the Mary's stern; at (-10.2, -3.7) it lay across the stairs, the treads inside its hull (5 December 2026) */
  Q.group.add(dyn(stepsBoat));
  Q.tickers.push(() => sea.moor(stepsBoat, 5.2, 1.6, -0.16));
  Q.group.add(sagRope([-13, 0.62, -1.45], [-12.7, 0.06, -2.79], { r: 0.02, sag: 0.05 }));   /* her painter from the bollard at x -13, over the coping, */
  Q.group.add(sagRope([-12.7, 0.06, -2.79], [-12.35, SEA + 0.55, -3.3], { r: 0.02, sag: 0.12 }));   /* down to her bow */
  for (let i = 0; i < 5; i++) box(2.4, 0.24, 0.36 + i * 0.3, std(T.stone([150, 144, 130], [2, 1]), 1), -10.2, -0.12 - i * 0.24, -2.88 - i * 0.15, Q.group);   /* the landing steps, down to the water */
  const flyGulls = gulls(Q.group, 6, [-20, -30], 12, 20, 4);
  Q.tickers.push((t) => flyGulls(t));
  let cryT = 5;
  Q.tickers.push((t, dt) => {
    if ((cryT -= dt) > 0 || !sounds()) return;
    cryT = 6 + Math.random() * 10;
    Math.random() < 0.55 ? gullCry() : sfx(Math.random() < 0.5 ? "splash" : "wave", { vol: 0.45, pan: Math.random() - 0.5 }) || noiseHit(700 + Math.random() * 300, 5, 0.1, 0.05, Math.random() - 0.5);   /* a slap of water on the quay: the kit's splash or wave, else the old noise burst */
  });
  /* the shipwrights' yard at work (the film says it "rang with mallets and adzes"): a mallet on a plank now and then, an adze chopping, a tool set down; workers and a sloop on the stocks are built (10 December 2026) */
  let workT = 3;
  Q.tickers.push((t, dt) => {
    if ((workT -= dt) > 0 || !sounds()) return;
    workT = 4 + Math.random() * 7;
    const r = Math.random();
    if (r < 0.4) hammer();
    else if (r < 0.65) { for (let i = 0; i < 3; i++) sfx("chop", { vol: 0.8, pan: -0.5, delay: i * 0.5 }); }
    else if (r < 0.87) sfx("saw", { vol: 0.75, pan: -0.25, far: 0.35, rate: 0.62 });   /* a long saw drawn slow somewhere in the yard (the kit's hand saw played slower for a pit saw: a stand-in). Not placed at the saw pit, where nobody works yet */
    else sfx("tool", { vol: 0.8, pan: 0.3 });
  });
  /* ---- the dockyard behind the quay ---- */
  /* Brick and timber of the 1700s, in Port Royal's own surfaces (engine/building-tex.js: its brick, cut stone, plank and clay tile).
     The town was rebuilt after 1692; the dockyard's buildings here are a general picture of brick storehouses of the time. */
  const BRICK = buildingMat("brick"),
    BRICK2 = buildingMat("brick", { tint: 0xe8d2bc }),   /* an older, weathered brick */
    STONE = buildingMat("stone", { tint: 0xf2ece0 }),
    PLANKS = buildingMat("wood", { tint: 0x8a6a4c }),
    TILES = buildingMat("clay", { side: THREE.DoubleSide }),
    SHINGLES = buildingMat("shingle", { side: THREE.DoubleSide }),
    PLASTER = (tint) => buildingMat("plaster", { tint });
  const dress = (geo, tile) => worldUV(geo, tile);
  /* a hip roof in tiles or shingles: W.hipRoof's shape with the surface laid in rows */
  const roof = (w, d, rise, over, mat) => {
    const rf = W.hipRoof(w, d, rise, over);
    rf.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry = roofUV(o.geometry);
      o.material = mat;
    });
    return rf;
  };
  const store = (w, d, h, mat, doors) => {
    const g = grp();
    mesh(dress(new THREE.BoxGeometry(w, h, d), 1.6), mat, 0, h / 2, 0, g);
    mesh(dress(new THREE.BoxGeometry(w + 0.14, 0.45, d + 0.14), 1.2), STONE, 0, 0.225, 0, g);   /* a cut-stone plinth */
    mesh(dress(new THREE.BoxGeometry(w + 0.22, 0.2, d + 0.22), 1.2), STONE, 0, h - 0.06, 0, g);   /* and a stone cornice under the eaves */
    /* stone quoins at the corners, long and short in turn */
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        for (let y = 0.45, k = 0; y < h - 0.5; y += 0.42, k++) {
          const lng = k % 2 ? 0.34 : 0.6;
          mesh(dress(new THREE.BoxGeometry(lng, 0.38, 0.05), 1.2), STONE, sx * (w / 2 - lng / 2 + 0.02), y + 0.19, sz * (d / 2 + 0.02), g);
          mesh(dress(new THREE.BoxGeometry(0.05, 0.38, k % 2 ? 0.6 : 0.34), 1.2), STONE, sx * (w / 2 + 0.02), y + 0.19, sz * (d / 2 - (k % 2 ? 0.3 : 0.17) + 0.02), g);
        }
    const rf = roof(w, d, 2.3, 0.5, TILES);
    rf.position.y = h;
    g.add(rf);
    for (const x of doors) {
      /* a pair of plank doors under a round brick arch, on a stone threshold, hung on iron straps */
      mesh(dress(new THREE.BoxGeometry(2.0, 2.7, 0.08), 0.9), PLANKS, x, 1.35, -d / 2 - 0.03, g);
      mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 14, 1, false, 0, Math.PI), PLANKS, x, 2.7, -d / 2 - 0.03, g).rotation.set(Math.PI / 2, 0, Math.PI / 2);
      const arch = mesh(new THREE.TorusGeometry(1.1, 0.12, 6, 16, Math.PI), STONE, x, 2.7, -d / 2 - 0.06, g);
      arch.scale.z = 0.5;
      box(2.4, 0.1, 0.4, STONE, x, 0.05, -d / 2 - 0.2, g);
      box(0.06, 2.7, 0.1, S.SM.iron, x, 1.35, -d / 2 - 0.05, g);
      for (const y of [0.6, 2.0]) for (const s of [-1, 1]) box(0.7, 0.05, 0.02, S.SM.iron, x + s * 0.6, y, -d / 2 - 0.08, g);
    }
    for (let x = -w / 2 + 2; x < w / 2 - 1; x += 4) {
      if (doors.some((dx) => Math.abs(dx - x) < 1.6)) continue;
      const sw = W.shutterWindow(0.9, 1.2, 0.5, { bars: true });   /* a storehouse window: barred, its shutters open by day */
      sw.position.set(x, h - 1.5, -d / 2 - 0.02);
      sw.rotation.y = Math.PI;
      g.add(sw);
      box(1.2, 0.08, 0.16, STONE, x, h - 2.14, -d / 2 - 0.08, g);   /* a stone sill */
      box(1.2, 0.16, 0.06, STONE, x, h - 0.82, -d / 2 - 0.03, g);   /* and a flat lintel */
    }
    return g;
  };
  add(Q, store(22, 8, 6.2, BRICK, [-6, 0, 6]), -3, 16.2);
  add(Q, store(12, 7, 4.6, BRICK2, [-2.5, 2.5]), 17.5, 15.6);
  add(Q, store(10, 7, 5.2, BRICK2, [0]), -22.5, 15.4);
  Q.walls.push([-40, 11.2, 40, 22]);
  /* the yard wall beyond, of brick on a stone footing with a stone coping, a gate, palms and the roofs of the town behind it */
  mesh(dress(new THREE.BoxGeometry(90, 2.3, 0.5), 1.6), BRICK2, 0, 1.45, 23, Q.group);
  mesh(dress(new THREE.BoxGeometry(90.2, 0.3, 0.62), 1.2), STONE, 0, 0.15, 23, Q.group);
  mesh(dress(new THREE.BoxGeometry(90.2, 0.16, 0.66), 1.2), STONE, 0, 2.68, 23, Q.group);
  for (let x = -44; x <= 44; x += 8) mesh(dress(new THREE.BoxGeometry(0.7, 2.6, 0.7), 1.6), BRICK2, x, 1.3, 23, Q.group);   /* piers along it */
  for (const [x, z, h, s] of [[-30, 20, 8, 3], [-13, 24.5, 9, 4], [9, 24.6, 7.5, 5], [27, 21, 8.5, 6], [36, 25, 9.5, 7], [-38, 26, 8.6, 8]]) add(Q, palm(h, s), x, z);
  for (const [x, w, h, c, sh] of [[-26, 9, 4, 0xf4ead4, true], [-8, 12, 5, 0xeadcbc, false], [14, 10, 4.4, 0xfaf0dc, true], [32, 12, 5.4, 0xe4d0aa, false]]) {
    mesh(dress(new THREE.BoxGeometry(w, h, 7), 1.6), PLASTER(c), x, h / 2, 30, Q.group);   /* limewashed houses */
    const rf = roof(w, 7, 1.8, 0.4, sh ? SHINGLES : TILES);
    rf.position.set(x, h, 30);
    Q.group.add(rf);
  }
  /* the capstan, with two of its bars shipped */
  solid1(Q, S.capstan(3), 9.2, 2.2, 1.3, 1.3);
  wall(Q, 9.2, 2.2, 3.4, 0.5);
  /* spare spars on bearers */
  solid1(Q, S.sparStack(10, 6), -5.5, 9.6, 10.2, 1.7);
  /* a wooden crane at the quay edge: a post, a jib braced from below and a windlass with its fall */
  const crane = grp();
  box(0.4, 5.2, 0.4, S.SM.woodDark, 0, 2.6, 0, crane);
  box(1.6, 0.3, 1.6, S.SM.woodDark, 0, 0.15, 0, crane);
  S.spar([0, 4.9, 0], [0, 5.9, -3.6], 0.16, 0.12, S.SM.woodDark, crane);
  S.spar([0, 2.4, 0], [0, 5.5, -2.2], 0.11, 0.1, S.SM.woodDark, crane);
  for (const s of [-1, 1]) S.spar([s * 0.7, 0.3, 0.5], [0, 2.6, 0], 0.09, 0.08, S.SM.woodDark, crane);
  const drum = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 8), S.SM.wood, 0, 1.2, 0.36, crane);
  drum.rotation.z = Math.PI / 2;
  S.rope([0, 1.3, 0.36], [0, 5.85, -3.5], 0.02, S.SM.hemp, crane, 5);
  S.rope([0, 5.85, -3.5], [0, 2.5, -3.5], 0.02, S.SM.hemp, crane, 5);
  cyl(0.04, 0.02, 0.3, S.SM.iron, 0, 2.36, -3.5, crane, 6);
  solid1(Q, crane, -16.2, 0.2, 1.7, 1.7);
  /* cargo and stores: casks on their ends and on their sides, crates, sacks, a cart, the coils of a cable */
  for (const [x, z] of [[-11.0, 2.6], [-10.2, 3.1]]) solid1(Q, cask(0.95, 0.34), x, z, 0.75, 0.75);
  for (const [x, z, ry] of [[-1.0, 0.2, 0.3], [-0.5, 0.5, 1.2], [-1.3, 0.75, 2.2]]) add(Q, sack(), x, z, 0, ry);
  wall(Q, -0.9, 0.5, 1.2, 0.9);
  solid1(Q, cart(2.6, 1.4), 13.2, 4.4, 3.0, 1.9, 0.2);
  const cable = S.coil(0.6, 4);
  cable.scale.setScalar(1.6);
  solid1(Q, cable, -7.2, 5.2, 2.0, 2.0);
  /* people */
  person(Q, "uncle", "uncle", 7.6, 4.8, face(7.6, 4.8, 11, 7.6), { kind: "watch", at: [0, -6], idles: ["IdleM"], react: ["HeadTurn", "WipeSweat"], every: [5, 9] });
  person(Q, "dillon", "dillon", 5.6, 5.3, face(5.6, 5.3, 2, 2), { kind: "watch", at: [-60, -120], idles: ["IdleM"], react: ["HeadTurn", "LookAround"], every: [6, 10] }, );
  /* Port Royal's trade in 1720, waiting on the quay for ships (Jamaica's exports of the time: sugar in hogsheads, rum in puncheons, logwood from the
     Bay of Campeche, pimento in bags, and cotton): kept to the back of the quay and its ends, so the walk along the water stays open
     (owner, 3 December 2026: "it needs to look rich, no object obstruction") */
  {
    const lw = grp();   /* logwood billets, dark red heartwood, stacked crosswise in three layers */
    for (let l = 0; l < 3; l++) for (let i = 0; i < 5 - l; i++) {
      const b = cyl(0.11, 0.13, 1.8, solid([0x5a2418, 0x6a2c1c, 0x4e2016][(i + l) % 3], 1), -0.48 + i * 0.24 + l * 0.12, 0.12 + l * 0.21, 0, lw, 7);
      b.rotation.set(Math.PI / 2, 0, 0.05 * ((i % 3) - 1));
    }
    solid1(Q, lw, -13.4, 4.4, 1.4, 2.0);
    for (const [x, z, ry] of [[-0.6, 5.2, 0], [0.45, 5.35, 0.4], [-0.05, 6.25, 0.9]]) solid1(Q, cask(1.15, 0.46, S.SM.iron, 0x8a6a46), x, z, 1.0, 1.0, ry);   /* sugar hogsheads */
    for (const [x, z] of [[12.2, 0.2], [13.4, 0.2]]) {   /* rum puncheons on their sides, on chocks */
      const c = cask(1.0, 0.38, S.SM.iron, 0x6e4e32);
      c.rotation.z = Math.PI / 2;
      c.position.y = 0.4;
      const g = grp();
      g.add(c);
      c.position.x = 0.5;
      for (const dx of [-0.3, 0.3]) box(0.12, 0.1, 0.8, S.SM.woodDark, dx, 0.05, 0, g);   /* chocks across, under the belly */
      solid1(Q, g, x, z, 1.1, 0.9);
    }
    for (const [x, z, ry] of [[15.0, 1.2, 0.1], [15.2, 2.2, -0.2], [15.1, 1.7, 0.4]]) {   /* bales of cotton in sacking, roped */
      const g = grp(); g.add(makeBale({ w: 0.8, h: 0.6, d: 0.6, seed: Math.round(z * 10), colour: 0xf0e6d0 }));
      solid1(Q, g, x, z, 0.9, 0.7, ry, z === 1.7 ? 0.6 : 0);
    }
    for (const [x, z, ry] of [[-12.8, 2.4, 0.5], [-13.4, 2.8, 1.9], [-12.9, 3.2, 2.8]]) add(Q, sack(), x, z, 0, ry);   /* pimento in bags */
    wall(Q, -13.0, 2.8, 1.2, 1.1);
  }
  /* the wear of a working quay, laid over the clean flags: tar drips and damp along the edge, grime where carts and casks go, wood shavings and sawdust by the
     yard, wisps of straw from the bales, a dark ring where the tar kettle stands, the tracks of cart wheels. One see-through sheet, so it costs one draw. */
  {
    const X0 = -17, X1 = 17, Z0 = -1.85, Z1 = 7.2, WD = X1 - X0, DP = Z1 - Z0;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const wear = cv(2048, 512, (x, Wc, Hc) => {
      const px = (wx) => ((wx - X0) / WD) * Wc, pz = (wz) => ((wz - Z0) / DP) * Hc, sx = Wc / WD, sz = Hc / DP;
      const blot = (wx, wz, rx, rz, col, a) => { const g = x.createRadialGradient(px(wx), pz(wz), 0, px(wx), pz(wz), rx * sx); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.ellipse(px(wx), pz(wz), rx * sx, rz * sz, 0, 0, 7); x.fill(); };
      for (let i = 0; i < 70; i++) blot(X0 + rnd() * WD, Z0 + rnd() * 1.4, 0.3 + rnd() * 0.9, 0.2 + rnd() * 0.5, "36,30,22", 0.26 + rnd() * 0.24);   /* damp and tar along the edge */
      for (let i = 0; i < 90; i++) blot(X0 + rnd() * WD, Z0 + rnd() * DP, 0.3 + rnd() * 1.4, 0.2 + rnd() * 0.8, "62,50,34", 0.12 + rnd() * 0.14);   /* trodden grime */
      for (const [wx, wz] of [[-5.1, 5.0], [-6.0, 4.6]]) blot(wx, wz, 1.3, 1.0, "24,20,16", 0.45);   /* tar round the kettle and the pitch barrel */
      for (const [wx, wz] of [[12.8, 0.2], [-0.1, 5.6], [-11, 2.8], [3.4, -1.2]]) blot(wx, wz, 1.2, 0.9, "60,46,30", 0.22);   /* where casks stand and roll */
      for (let i = 0; i < 900; i++) {   /* shavings and sawdust by the yard and the saw pit */
        const wx = -16 + rnd() * 14 + (rnd() < 0.4 ? 22 : 0), wz = 5.0 + rnd() * 2.2;
        x.fillStyle = `rgba(${200 + rnd() * 30},${160 + rnd() * 30},${100 + rnd() * 30},${0.4 + rnd() * 0.4})`;
        x.save(); x.translate(px(wx), pz(wz)); x.rotate(rnd() * 6.3); x.fillRect(-2, -0.7, 3 + rnd() * 5, 1.4); x.restore();
      }
      x.lineCap = "round";
      for (let i = 0; i < 260; i++) {   /* straw */
        const wx = X0 + rnd() * WD, wz = Z0 + 0.5 + rnd() * (DP - 1);
        x.strokeStyle = `rgba(${210 + rnd() * 30},${185 + rnd() * 30},${110 + rnd() * 30},${0.5 + rnd() * 0.4})`; x.lineWidth = 1 + rnd();
        const a = rnd() * 6.3, l = 4 + rnd() * 10; x.beginPath(); x.moveTo(px(wx), pz(wz)); x.lineTo(px(wx) + Math.cos(a) * l, pz(wz) + Math.sin(a) * l); x.stroke();
      }
      x.strokeStyle = "rgba(60,48,34,0.16)"; x.lineWidth = 5;   /* cart tracks running along the quay */
      for (const wz of [3.6, 4.85]) { x.beginPath(); x.moveTo(0, pz(wz)); for (let wx = X0; wx <= X1; wx += 0.5) x.lineTo(px(wx), pz(wz + Math.sin(wx * 0.21) * 0.25)); x.stroke(); }
    });
    const m = new THREE.MeshStandardMaterial({ map: wear, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 });
    m.userData.noSurface = true;
    const sheet = plane(WD, DP, m, 0, 0.014, (Z0 + Z1) / 2, Q.group);
    sheet.rotation.x = -Math.PI / 2;
    sheet.userData.noSurface = true;
  }
  /* sea grape scrub on the sand behind the quay, to the east, where the yard gives way to the Palisadoes spit */
  for (const [x, z, k, sd] of [[21, 10.5, 1.3, 3], [26, 12, 1.0, 5], [31, 9.8, 1.5, 7], [36, 12.5, 1.2, 9], [41, 10.2, 1.4, 11], [24.5, 14.5, 1.1, 13], [47, 11, 1.3, 15]]) { const b = far(bush(sd, k)); b.position.set(x, 0, z); Q.group.add(b); }
  crowd(Q, "pn_docker", 10.9, 3.0, face(10.9, 3.0, 9.2, 2.2), { kind: "work", clips: ["PickUp", "WipeSweat", "IdleM"], work: [5, 9], face: [9.2, 2.2] });
  crowd(Q, "pn_seaman2", 7.9, 3.4, face(7.9, 3.4, 9.2, 2.2), { kind: "work", clips: ["IdleM", "PickUp", "LookAround"], work: [6, 10], face: [9.2, 2.2] });
  crowd(Q, "pn_merchant3", -3.6, 2.9, face(-3.6, 2.9, -2, -6), { kind: "chat", group: "claim", at: [-3.1, 2.4] });
  crowd(Q, "pn_merchant1", -2.6, 2.1, face(-2.6, 2.1, -3.6, 2.9), { kind: "chat", group: "claim" });
  crowd(Q, "pn_seaman1", -12.2, 1.2, face(-12.2, 1.2, -60, -120), { kind: "watch", at: [-60, -120], react: ["HeadTurn", "Point", "LookAround"], every: [5, 9] });
  Q.keepOff = [{ at: [-1.5, -1.2], r: 1 }, { at: [0.8, -1.2], r: 1 }, { at: [-11.6, -0.9], r: 1 }, { at: [-9.0, -1.0], r: 1 }, { pts: [[10, 6.4], [3.2, 3.4]], w: 1.2 }, { at: [6.2, 5.0], r: 0.9 }];
  return Q;
}

/* ---------- 3. The Court of Admiralty, St Jago de la Vega (Spanish Town), November 1720 ---------- */
let _arms, _sash, _panel, _baize;
/* a carved and painted board of the royal arms as they stood from 1714 to 1801 (George I in 1720, the same arms until the union with Ireland): the shield in four
   quarters (1: England impaling Scotland; 2: France; 3: Ireland; 4: Hanover, with Brunswick, Lüneburg and Westphalia and the crown of
   Charlemagne on red), the Garter round it with HONI SOIT QUI MAL Y PENSE, the crown above, the crowned lion and the chained unicorn to
   either side, DIEU ET MON DROIT on the ribbon below. Simplified for a board seen across a room, true in its layout and colours (owner,
   23 November 2026: "what is that coat of arms?": it had been four plain squares). */
function royalArms() {
  _arms =
    _arms ||
    cv(512, 512, (x, W, H) => {
      x.clearRect(0, 0, W, H);
      const GOLD = "#c9a43c", RED = "#b0261c", BLUE = "#23408e", WHITE = "#ece6d4", DARK = "#2a2018";
      const lionP = (cx, cy, s, col) => {   /* a lion passant, as heraldry draws it at this size: a body, a head turned out, a raised paw, a tail */
        x.fillStyle = col;
        x.beginPath(); x.ellipse(cx, cy, 9 * s, 4 * s, 0, 0, 7); x.fill();
        x.beginPath(); x.arc(cx + 9 * s, cy - 3 * s, 3.4 * s, 0, 7); x.fill();
        x.fillRect(cx - 7 * s, cy + 2 * s, 2 * s, 5 * s); x.fillRect(cx + 5 * s, cy + 2 * s, 2 * s, 5 * s); x.fillRect(cx + 7 * s, cy - 6 * s, 2 * s, 5 * s);
        x.lineWidth = 1.6 * s; x.strokeStyle = col; x.beginPath(); x.moveTo(cx - 9 * s, cy); x.quadraticCurveTo(cx - 14 * s, cy - 8 * s, cx - 10 * s, cy - 10 * s); x.stroke();
      };
      const lionR = (cx, cy, s, col) => {   /* a lion rampant: reared up on one hind leg */
        x.fillStyle = col;
        x.save(); x.translate(cx, cy); x.rotate(-0.9);
        x.beginPath(); x.ellipse(0, 0, 9 * s, 4 * s, 0, 0, 7); x.fill();
        x.beginPath(); x.arc(9 * s, -2 * s, 3.4 * s, 0, 7); x.fill();
        x.fillRect(4 * s, -7 * s, 2 * s, 5 * s); x.fillRect(7 * s, 2 * s, 2 * s, 5 * s); x.fillRect(-8 * s, 2 * s, 2 * s, 7 * s);
        x.restore();
      };
      const fleur = (cx, cy, s) => {   /* a fleur-de-lis: three petals and a band */
        x.fillStyle = GOLD;
        x.beginPath(); x.ellipse(cx, cy - 4 * s, 2.2 * s, 6 * s, 0, 0, 7); x.fill();
        x.beginPath(); x.ellipse(cx - 4.5 * s, cy - 1 * s, 2 * s, 4.5 * s, -0.7, 0, 7); x.fill();
        x.beginPath(); x.ellipse(cx + 4.5 * s, cy - 1 * s, 2 * s, 4.5 * s, 0.7, 0, 7); x.fill();
        x.fillRect(cx - 5 * s, cy + 1.5 * s, 10 * s, 2 * s); x.fillRect(cx - 1 * s, cy + 3 * s, 2 * s, 4 * s);
      };
      const harp = (cx, cy, s) => {   /* the gold harp of Ireland, its strings in white */
        x.strokeStyle = GOLD; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(cx - 8 * s, cy + 12 * s); x.lineTo(cx - 8 * s, cy - 10 * s); x.quadraticCurveTo(cx + 6 * s, cy - 16 * s, cx + 10 * s, cy - 4 * s); x.lineTo(cx - 8 * s, cy + 12 * s); x.stroke();
        x.strokeStyle = WHITE; x.lineWidth = 0.8 * s; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(cx - 8 * s + i * 3.4 * s, cy - 10 * s + i * 0.6 * s); x.lineTo(cx - 8 * s + i * 3.4 * s, cy + 12 * s - i * 3.6 * s); x.stroke(); }
      };
      /* the shield: a square top and a rounded point, x0..x1, y0..y1 */
      const x0 = 186, x1 = 326, y0 = 150, y1 = 330, mx = (x0 + x1) / 2, my = 238;
      const shield = () => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y0); x.lineTo(x1, y1 - 50); x.quadraticCurveTo(x1, y1, mx, y1 + 10); x.quadraticCurveTo(x0, y1, x0, y1 - 50); x.closePath(); };
      /* the Garter round the shield */
      x.fillStyle = "#1c2a5c"; x.beginPath(); x.ellipse(mx, 244, 96, 112, 0, 0, 7); x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
      x.save(); x.fillStyle = GOLD; x.font = "bold 15px serif"; x.textAlign = "center"; x.textBaseline = "middle";
      const motto = "HONI SOIT QUI MAL Y PENSE";
      for (let i = 0; i < motto.length; i++) { const t = -2.55 + (i / (motto.length - 1)) * 5.1, px = mx + Math.sin(t) * 88, py = 244 - Math.cos(t) * 103; x.save(); x.translate(px, py); x.rotate(t); x.fillText(motto[i], 0, 0); x.restore(); }
      x.restore();
      x.save(); shield(); x.clip();
      /* 1: England (red, three gold lions) impaling Scotland (gold, a red lion rampant in a red double border) */
      x.fillStyle = RED; x.fillRect(x0, y0, (mx - x0) / 2, my - y0);
      for (let i = 0; i < 3; i++) lionP(x0 + 17, y0 + 18 + i * 26, 0.9, GOLD);
      x.fillStyle = GOLD; x.fillRect(x0 + (mx - x0) / 2, y0, (mx - x0) / 2, my - y0);
      lionR(x0 + 52, y0 + 46, 1.1, RED); x.strokeStyle = RED; x.lineWidth = 1.5; x.strokeRect(x0 + 38, y0 + 5, 29, my - y0 - 10);
      /* 2: France (blue, three gold fleurs-de-lis) */
      x.fillStyle = BLUE; x.fillRect(mx, y0, x1 - mx, my - y0);
      fleur(mx + 20, y0 + 28, 1.6); fleur(mx + 50, y0 + 28, 1.6); fleur(mx + 35, y0 + 62, 1.6);
      /* 3: Ireland (blue, a gold harp) */
      x.fillStyle = BLUE; x.fillRect(x0, my, mx - x0, y1 + 20 - my);
      harp(x0 + 35, my + 38, 1.6);
      /* 4: Hanover: Brunswick (red, two gold lions), Lüneburg (gold, a blue lion), Westphalia (red, a white horse), the crown of Charlemagne on red */
      x.fillStyle = RED; x.fillRect(mx, my, (x1 - mx) / 2, 50); lionP(mx + 17, my + 16, 0.7, GOLD); lionP(mx + 17, my + 34, 0.7, GOLD);
      x.fillStyle = GOLD; x.fillRect(mx + (x1 - mx) / 2, my, (x1 - mx) / 2, 50); lionR(mx + 52, my + 25, 0.8, BLUE);
      x.fillStyle = RED; x.fillRect(mx, my + 50, x1 - mx, 60);
      x.fillStyle = WHITE; x.beginPath(); x.ellipse(mx + 35, my + 72, 12, 5, 0, 0, 7); x.fill(); x.beginPath(); x.arc(mx + 48, my + 66, 4, 0, 7); x.fill(); x.fillRect(mx + 26, my + 75, 2, 9); x.fillRect(mx + 42, my + 75, 2, 9);
      x.fillStyle = RED; x.fillRect(mx + 25, my + 30, 20, 18); x.strokeStyle = GOLD; x.lineWidth = 1.2; x.strokeRect(mx + 25, my + 30, 20, 18); x.fillStyle = GOLD; x.fillRect(mx + 29, my + 36, 12, 6);
      x.restore();
      x.strokeStyle = GOLD; x.lineWidth = 3; shield(); x.stroke();
      x.strokeStyle = DARK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(mx, y0); x.lineTo(mx, y1 + 8); x.moveTo(x0, my); x.lineTo(x1, my); x.stroke();
      /* the crown above */
      x.fillStyle = GOLD; x.beginPath(); x.moveTo(206, 128); x.quadraticCurveTo(256, 36, 306, 128); x.closePath(); x.fill();
      x.fillStyle = "#7a1a20"; x.beginPath(); x.moveTo(214, 122); x.quadraticCurveTo(256, 56, 298, 122); x.closePath(); x.fill();
      x.fillStyle = GOLD; x.fillRect(204, 120, 104, 14); x.fillRect(252, 52, 8, 72); x.beginPath(); x.arc(256, 46, 9, 0, 7); x.fill(); x.fillRect(244, 34, 24, 5); x.fillRect(253, 26, 6, 18);
      x.fillStyle = WHITE; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(210 + i * 11.5, 127, 2.2, 0, 7); x.fill(); }
      /* the supporters: the lion (gold, crowned) and the unicorn (white, gold-chained), standing up to the shield */
      const supporter = (cx, col, dir, unicorn) => {
        x.fillStyle = col;
        x.beginPath(); x.ellipse(cx, 260, 26, 62, dir * -0.25, 0, 7); x.fill();
        x.beginPath(); x.arc(cx + dir * 18, 182, 22, 0, 7); x.fill();
        x.fillRect(cx - 18, 310, 13, 56); x.fillRect(cx + 4, 310, 13, 56);
        x.save(); x.lineWidth = 11; x.strokeStyle = col; x.lineCap = "round"; x.beginPath(); x.moveTo(cx + dir * 14, 230); x.lineTo(cx + dir * 48, 205); x.stroke(); x.restore();
        if (unicorn) { x.strokeStyle = GOLD; x.lineWidth = 4; x.beginPath(); x.moveTo(cx + dir * 30, 172); x.lineTo(cx + dir * 46, 136); x.stroke(); x.beginPath(); x.ellipse(cx, 208, 20, 6, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx - 6, 212); x.quadraticCurveTo(cx - 30, 300, cx - 8, 368); x.stroke(); }
        else { x.fillStyle = "#a8822a"; x.beginPath(); x.arc(cx + dir * 14, 178, 26, 2.2, 4.6); x.fill(); x.fillStyle = GOLD; x.fillRect(cx + dir * 18 - 12, 154, 24, 8); for (let i = 0; i < 3; i++) x.fillRect(cx + dir * 18 - 11 + i * 9, 146, 4, 9); }
        x.fillStyle = DARK; x.beginPath(); x.arc(cx + dir * 26, 178, 2.6, 0, 7); x.fill();
      };
      supporter(118, GOLD, 1, false);
      supporter(394, WHITE, -1, true);
      /* the ground they stand on, and the motto ribbon */
      x.fillStyle = "#4a6a30"; x.beginPath(); x.ellipse(256, 378, 200, 14, 0, 0, 7); x.fill();
      x.fillStyle = WHITE; x.beginPath(); x.moveTo(96, 392); x.lineTo(416, 392); x.lineTo(404, 410); x.lineTo(416, 428); x.lineTo(96, 428); x.lineTo(108, 410); x.closePath(); x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 2; x.stroke();
      x.fillStyle = DARK; x.font = "bold 24px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("DIEU ET MON DROIT", 256, 411);
    });
  const g = grp(),
    m = new THREE.MeshStandardMaterial({ map: _arms, transparent: true, alphaTest: 0.5, roughness: 0.7 });
  box(1.5, 1.5, 0.05, S.SM.woodDark, 0, 0, -0.03, g);
  plane(1.46, 1.46, m, 0, 0, 0.002, g);
  return g;
}
/* a tall sash window seen from inside: glazing bars against the bright street, a deep reveal, a sill, and louvred shutters folded back */
function sash(w = 1.3, h = 2.4) {
  _sash =
    _sash ||
    cv(128, 256, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#cfe6f2");
      g.addColorStop(0.62, "#f4f0dc");
      g.addColorStop(0.63, "#c9c2a0");
      g.addColorStop(1, "#b7ab86");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      /* the hills over the tiled roofs of Spanish Town, ridge behind ridge, in the same noise as the far ridges (engine/ridges.js) */
      for (const [base, amp, col, seed] of [[96, 46, "#b4c4cc", 3], [118, 40, "#94aeb0", 7], [138, 30, "#6f8f78", 11]]) {
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(0, 160);
        for (let i = 0; i <= W; i += 2) x.lineTo(i, base + 30 - amp * fbm(i / 34, seed, 4, seed));
        x.lineTo(W, 160);   /* down to the roofs, not over the ground below */
        x.fill();
      }
      x.fillStyle = "#a9805e";   /* tiled roofs of the town below */
      for (let i = 0; i < W; i += 18) x.fillRect(i, 150 + ((i * 7) % 9), 16, 12);
      x.fillStyle = "#efe8d4";
      for (let i = 0; i <= 3; i++) x.fillRect(i * 41.5, 0, 4, H);
      for (let j = 0; j <= 6; j++) x.fillRect(0, j * 42, W, j === 3 ? 7 : 4);
    });
  const g = grp();
  plane(w, h, new THREE.MeshBasicMaterial({ map: _sash }), 0, 0, 0.0, g);
  for (const s of [-1, 1]) {
    box(0.09, h + 0.2, 0.2, S.SM.white, s * (w / 2 + 0.045), 0, 0.08, g);
    /* jalousie shutters, folded back against the wall */
    const sh = box(w / 2, h, 0.04, solid(0x3f5a4a, 0.9), s * (w / 2 + 0.1 + w / 4), 0, 0.06, g);
    void sh;
    for (let y = -h / 2 + 0.12; y < h / 2; y += 0.14) box(w / 2 - 0.08, 0.02, 0.06, solid(0x2f463a, 0.9), s * (w / 2 + 0.1 + w / 4), y, 0.07, g);
  }
  box(w + 0.2, 0.1, 0.2, S.SM.white, 0, h / 2 + 0.05, 0.08, g);
  box(w + 0.3, 0.08, 0.3, S.SM.white, 0, -h / 2 - 0.04, 0.12, g);
  return g;
}
const panelMat = () =>
  _panel ||
  (_panel = std(
    cv(256, 128, (x, W, H) => {
      x.fillStyle = "#5a4030";
      x.fillRect(0, 0, W, H);
      for (let i = 0; i < 2; i++) {
        x.fillStyle = "#4a3326";
        x.fillRect(i * 128 + 12, 14, 104, 100);
        x.fillStyle = "#6a4c38";
        x.fillRect(i * 128 + 18, 20, 92, 88);
        x.strokeStyle = "rgba(20,12,8,.5)";
        x.lineWidth = 2;
        x.strokeRect(i * 128 + 18, 20, 92, 88);
      }
      x.fillStyle = "rgba(255,230,190,.08)";
      x.fillRect(0, 0, W, 6);
    }),
    0.75,
  ));
const panel = (w, h, rep) => {
  const m = panelMat().clone();
  m.map = m.map.clone();
  m.map.repeat.set(rep || Math.max(1, Math.round(w / 1.6)), 1);
  m.map.needsUpdate = true;
  void h;
  return m;
};
function court() {
  const X = 6.5,
    Z = 4.5,
    H = 4.2;
  const Q = base("court", [-X + 0.4, -Z + 0.4, X - 0.4, Z - 0.4], [0.0, 3.0, -0.85]);   /* in the aisle, past the public benches, so the first look is not through their rails */
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.07, crowd: 0.04 };
  Q.light = { top: 0x9ab0b8, hor: 0xf0d6a8, fog: [0xdcc8a0, 40, 200], sun: [0xffd49a, 1.7, -30, 22, 10], hemi: [0xffeed0, 0x8a7656, 2.3], fill: 1.5 };
  Q.view = { pos: [0, 1.9, 3.0], look: [1.2, 1.3, -3] };
  /* limewashed plaster walls and a board floor, in Port Royal's own surfaces (engine/building-tex.js) */
  const wallM = buildingMat("plaster", { tint: 0xe6d3a0, repeat: [3, 1.4] });
  wallM.normalScale.set(0.35, 0.35);   /* smooth limewash indoors, not rough render */
  Q.group.add(W.room({ x0: -X, z0: -Z, x1: X, z1: Z, h: H, floor: buildingMat("wood", { tint: 0x6e5038, repeat: [6, 4.5] }), ceiling: solid(0xe8e2d0, 1), beams: false }));
  for (const [a, b, c, d] of [[-X, -Z, X, -Z], [X, Z, -X, Z], [-X, Z, -X, -Z], [X, -Z, X, Z]]) W.wallRun(Q.group, [a, b, c, d], H, wallM, [], 0.4);
  Q.walls.push([-X - 0.2, -Z - 0.2, X + 0.2, -Z + 0.2], [-X - 0.2, Z - 0.2, X + 0.2, Z + 0.2], [-X - 0.2, -Z - 0.2, -X + 0.2, Z + 0.2], [X - 0.2, -Z - 0.2, X + 0.2, Z + 0.2]);
  /* a panelled dado round the room, a moulded rail above it, a cornice under the ceiling, and beams across */
  /* the back wall's dado stops either side of the double door and its frame (owner, 23 November 2026: the rail ran straight across the door) */
  const DOORGAP = 1.9, sideW = X - 0.2 - DOORGAP / 2;
  for (const [x, z, w, ry] of [[0, -Z + 0.22, 2 * X - 0.4, 0], [-(DOORGAP / 2 + sideW / 2), Z - 0.22, sideW, Math.PI], [DOORGAP / 2 + sideW / 2, Z - 0.22, sideW, Math.PI], [-X + 0.22, 0, 2 * Z - 0.4, Math.PI / 2], [X - 0.22, 0, 2 * Z - 0.4, -Math.PI / 2]]) {
    const d = box(w, 1.15, 0.05, panel(w, 1.15), 0, 0.575, 0, grp());
    const g = d.parent;
    box(w, 0.07, 0.09, S.SM.woodDark, 0, 1.18, 0.01, g);
    box(w, 0.14, 0.07, S.SM.woodDark, 0, 0.07, 0.01, g);
    box(w, 0.16, 0.12, solid(0xf0ead8, 1), 0, H - 0.08, 0.03, g);
    add(Q, g, x, z, 0, ry);
  }
  box(DOORGAP, 0.16, 0.12, solid(0xf0ead8, 1), 0, H - 0.08, Z - 0.25, Q.group);   /* the cornice runs on over the door */
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) box(0.18, 0.2, 2 * Z - 0.4, solid(0xd8d0b8, 1), x, H - 0.1, 0, Q.group);
  /* tall sash windows down both sides and either side of the bench; the double door at the back */
  for (const z of [-2.2, 0.6, 3.0]) {
    add(Q, sash(), -X + 0.205, z, 2.55, Math.PI / 2);
    add(Q, sash(), X - 0.205, z, 2.55, -Math.PI / 2);
  }
  for (const x of [-4.6, 4.6]) add(Q, sash(1.2, 2.2), x, -Z + 0.205, 2.6, 0);
  add(Q, W.makeDoor({ w: 1.5, h: 2.5, kind: "six", leaves: 2, color: 0x2f3b33, frame: 0xe2d9c2, handle: "knob" }), 0, Z - 0.21, 0, Math.PI);
  /* ---- the bench: a raised floor across the end of the room, a panelled front, the judge's chair under a canopy, the royal arms above.
     The judge sits in it. No source found names him, and he has no words (owner, 23 November 2026: a trial needs a presiding judge). ---- */
  const dais = grp();
  box(7.4, 0.42, 1.9, S.SM.woodDark, 0, 0.21, 0, dais);
  box(7.5, 0.05, 2.0, S.SM.wood, 0, 0.43, 0, dais);
  box(1.6, 0.21, 0.5, S.SM.woodDark, -3.0, 0.105, 1.2, dais);   /* the step up */
  box(4.6, 0.8, 0.09, panel(4.6, 0.8, 3), 0, 0.85, 0.62, dais);
  box(4.8, 0.07, 0.6, S.SM.woodDark, 0, 1.40, 0.4, dais);   /* the desk top, at the seated judge's chest, so he is seen over it (it stood 1.2 m over the bench floor and hid him) */
  for (const s of [-1, 1]) box(0.09, 0.8, 0.6, panel(0.6, 0.8, 1), s * 2.3, 0.85, 0.36, dais);
  /* the chair: a tall back with a carved top, red leather seat */
  box(0.7, 0.42, 0.62, S.SM.woodDark, 0, 0.66, -0.35, dais);   /* the seat 48 cm over the bench floor, an ordinary chair's height, so the judge's feet rest on the floor */
  box(0.62, 0.08, 0.56, solid(0x7a2a24, 0.7), 0, 0.9, -0.34, dais);
  box(0.7, 1.4, 0.1, S.SM.woodDark, 0, 1.68, -0.64, dais);
  box(0.5, 0.9, 0.03, solid(0x7a2a24, 0.7), 0, 1.6, -0.585, dais);
  mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 12, 1, false, 0, Math.PI), S.SM.woodDark, 0, 2.38, -0.64, dais).rotation.set(Math.PI / 2, 0, Math.PI / 2, "ZYX");   /* the carved half-round top, facing the room (in the default order it stood edge-on, a post up into the royal arms) */
  for (const s of [-1, 1]) box(0.08, 0.3, 0.5, S.SM.woodDark, s * 0.36, 1.04, -0.36, dais);
  /* the canopy and its back board */
  box(2.2, 2.3, 0.06, panel(2.2, 2.3, 2), 0, 2.4, -0.86, dais);
  box(2.5, 0.14, 1.0, S.SM.woodDark, 0, 3.6, -0.44, dais);
  box(2.6, 0.1, 1.1, solid(0xc9a43c, 0.5, 0.4), 0, 3.7, -0.44, dais);
  for (const s of [-1, 1]) cyl(0.06, 0.07, 3.1, S.SM.woodDark, s * 1.15, 2.0, 0.0, dais, 8);
  const arms = royalArms();
  arms.position.set(0, 3.07, -0.82);   /* the motto ribbon clears the chair's carved top, the board's top clears the canopy beam */
  arms.scale.setScalar(0.62);
  dais.add(arms);
  /* on the desk: an inkstand, a quill, a sand box, a bell, two books */
  cyl(0.05, 0.06, 0.07, S.SM.lead, -0.6, 1.35, 0.4, dais, 8);
  S.spar([-0.6, 1.38, 0.4], [-0.5, 1.62, 0.3], 0.006, 0.02, S.SM.white, dais);
  cyl(0.04, 0.04, 0.06, S.SM.brass, -0.4, 1.345, 0.45, dais, 8);
  for (const [x, c] of [[0.7, 0x4a2f24], [0.74, 0x2f3b4a]]) box(0.26, 0.05, 0.34, solid(c, 0.8), x, 1.34 + (c === 0x2f3b4a ? 0.05 : 0), 0.4, dais).rotation.y = 0.2;
  /* the commissioners' chairs either side of the Governor's: a plain high-backed chair each (the Court of Admiralty sat with commissioners: the 1721 record) */
  for (const sx of [-1, 1]) {
    box(0.6, 0.42, 0.55, S.SM.woodDark, sx * 1.9, 0.66, -0.35, dais);
    box(0.54, 0.07, 0.5, solid(0x3a3a4a, 0.7), sx * 1.9, 0.9, -0.34, dais);
    box(0.6, 1.2, 0.08, S.SM.woodDark, sx * 1.9, 1.55, -0.62, dais);
  }
  solid1(Q, dais, 0, -Z + 1.2, 7.6, 2.1);
  /* the prisoners' dock: a raised wooden pen at the right of the room, panelled to waist height with a moulded handrail and open above, as the docks of the
     time were (the Old Bailey's, in the prints of the 1700s). A general picture: no plan of the Spanish Town court-house of 1720 is known. It had been
     built of iron bars on every side, which read as a cage (owner, 3 December 2026: "it looks like the cage"). */
  {
    const dock = grp(), Hd = 1.05, L = 1.6;
    box(L + 0.1, 0.18, L + 0.1, S.SM.woodDark, 0, 0.09, 0, dock);   /* the raised floor */
    /* three full sides, and on the side toward the room two short pieces either side of the gate where the prisoners were brought in, its leaf standing open */
    const G = 0.9, P2 = (L - G) / 2;
    for (const [x, z, w, d, ry] of [[0, -L / 2, L, 0.06, 0], [0, L / 2, L, 0.06, 0], [L / 2, 0, L, 0.06, Math.PI / 2], [-L / 2, -(G + P2) / 2, P2, 0.06, Math.PI / 2], [-L / 2, (G + P2) / 2, P2, 0.06, Math.PI / 2]]) {
      const side = grp();
      box(w, Hd - 0.18, 0.06, panel(w, Hd - 0.18, w > 1 ? 3 : 1), 0, 0.18 + (Hd - 0.18) / 2, 0, side);
      box(w + 0.08, 0.06, 0.14, S.SM.woodDark, 0, Hd + 0.03, 0, side);   /* the handrail */
      side.position.set(x, 0, z);
      side.rotation.y = ry;
      dock.add(side);
      void w; void d;
    }
    for (const x of [-L / 2, L / 2]) for (const z of [-L / 2, L / 2]) box(0.1, Hd + 0.12, 0.1, S.SM.woodDark, x, (Hd + 0.12) / 2, z, dock);   /* corner posts */
    const leaf = box(0.05, Hd - 0.25, G - 0.04, panel(G - 0.04, Hd - 0.25, 1), -L / 2 - 0.06, 0.18 + (Hd - 0.25) / 2, -G / 2 - (G - 0.04) / 2, dock);   /* the gate's leaf, swung right back flat against the dock's side, out of the walk */
    void leaf;
    dock.position.set(4.95, 0, 0.75);   /* inside the bar, clear of its rail at z = 1.75 (it had stood across the rail) and of the bookshelf */
    Q.group.add(dock);
    for (const [x, z, w, d] of [[4.95, -0.05, 1.7, 0.15], [4.95, 1.55, 1.7, 0.15], [5.75, 0.75, 0.15, 1.7], [4.15, 0.1, 0.15, 0.4], [4.15, 1.4, 0.15, 0.4], [4.07, -0.13, 0.1, 0.86]]) wall(Q, x, z, w, d);   /* its sides, the gate gap (z 0.3 to 1.2) left open, and the open leaf */
  }
  wall(Q, -3.0, -Z + 2.4, 1.6, 0.5);
  /* ---- the clerk's table under the bench: ledgers, an inkstand, a candle; and the registrar's stool ---- */
  const ct = P.table(2.0, 0.8, 0.78);
  solid1(Q, ct, -2.6, -1.45, 2.1, 0.9);
  for (const [x, z, ry] of [[-3.2, -1.5, 0.1], [-2.9, -1.35, -0.3]]) {
    const l = P.ledger();
    l.traverse((o) => (o.userData.noBatch = false));
    add(Q, l, x, z, 0.81, ry);
  }
  add(Q, vessel([[0.001, 0], [0.06, 0], [0.06, 0.012], [0.045, 0.05], [0.03, 0.06], [0.026, 0.07]], { mat: S.SM.lead, inner: solid(0x0c0a0a, 0.3), fill: { y: 0.05, mat: solid(0x050508, 0.15) }, wall: 0.005 }), -2.1, -1.5, 0.81);   /* a lead inkpot, open, the ink in it */
  S.spar([-2.1, 0.86, -1.5], [-2.0, 1.1, -1.6], 0.006, 0.02, S.SM.white, Q.group);
  add(Q, W.candle(true), -1.85, -1.2, 0.81);
  add(Q, W.chair(), -2.6, -2.15, 0, 0);
  wall(Q, -2.6, -2.15, 0.5, 0.5);
  /* ---- the table for the papers, covered in green cloth: the printed record on one side, Johnson's book on the other ---- */
  _baize = _baize || solid(0x2f5a40, 1);
  const tb = P.table(3.4, 1.0, 0.76);
  box(3.5, 0.03, 1.1, _baize, 0, 0.8, 0, tb);
  for (const s of [-1, 1]) box(3.5, 0.2, 0.012, _baize, 0, 0.7, s * 0.55, tb);
  solid1(Q, tb, 0, 0.1, 3.6, 1.15);
  const sealed = grp();
  box(0.32, 0.05, 0.23, solid(0xe8ddc4, 1), 0, 0.025, 0, sealed);
  box(0.33, 0.006, 0.03, solid(0x7a2a24, 1), 0, 0.053, 0, sealed);
  box(0.03, 0.006, 0.24, solid(0x7a2a24, 1), 0, 0.053, 0, sealed);
  cyl(0.03, 0.03, 0.012, solid(0x9a1f1a, 0.5), 0, 0.058, 0, sealed, 10);
  add(Q, sealed, -1.25, 0.1, 0.83, 0.1);
  const open1 = P.sheet("A General History of the Pyrates", 0.34, 0.24)   /* Johnson, 1724: the short form of his title */;
  open1.position.set(-0.75, 0.83, 0.12);
  open1.rotation.y = -0.1;
  open1.visible = false;
  Q.group.add(open1);
  /* a sheet is taken from its pile, lifted, and laid open on the cloth (k from 0 to 1) */
  const unfold = (o, fromX, toX, ry) => (k) => {
    k = Math.min(1, +k);
    const e = k * k * (3 - 2 * k);
    o.visible = k > 0;
    o.position.set(fromX + (toX - fromX) * e, 0.83 + Math.sin(e * Math.PI) * 0.14, 0.12);
    o.rotation.set(0, ry + (1 - e) * 0.6, 0);
    o.scale.setScalar(0.45 + 0.55 * e);
  };
  Q.reveal.johnson = unfold(open1, -1.25, -0.75, -0.1);
  const open2 = P.sheet("The Tryals of Captain John Rackam", 0.34, 0.24)   /* the printed record, Jamaica, 1721: the start of its title */;
  open2.position.set(0.75, 0.83, 0.12);
  open2.rotation.y = 0.12;
  open2.visible = false;
  Q.group.add(open2);
  Q.reveal.record = unfold(open2, 1.25, 0.75, 0.12);
  Q.lookViews = { johnson: { p: [-0.95, 1.55, 1.05], look: [-0.85, 0.83, 0.1], fov: 40 }, record: { p: [0.95, 1.55, 1.05], look: [0.85, 0.83, 0.1], fov: 40 } };
  /* an inkstand and a candle on the table, a chair at each end */
  add(Q, W.candle(true), 0, -0.2, 0.83);
  for (const s of [-1, 1]) {
    add(Q, W.chair(), s * 2.25, 0.1, 0, (-s * Math.PI) / 2);
    wall(Q, s * 2.25, 0.1, 0.5, 0.5);
  }
  /* ---- the bar: a rail of turned balusters across the room with a gate in the middle; benches for the public behind it ---- */
  for (const s of [-1, 1]) {
    const len = X - 0.4 - 0.7,
      cx = s * (0.7 + len / 2);
    box(len, 0.07, 0.12, S.SM.woodDark, cx, 0.98, 1.75, Q.group);
    box(len, 0.06, 0.1, S.SM.woodDark, cx, 0.08, 1.75, Q.group);
    for (let x = 0.75; x < X - 0.45; x += 0.24) cyl(0.022, 0.03, 0.86, S.SM.wood, s * x, 0.53, 1.75, Q.group, 6);
    box(0.12, 1.08, 0.12, S.SM.woodDark, s * 0.7, 0.54, 1.75, Q.group);
    wall(Q, cx, 1.75, len, 0.2);
  }
  const gate = box(0.62, 0.8, 0.05, panel(0.62, 0.8, 1), 0.97, 0.52, 2.08, Q.group);   /* the gate, standing open */
  gate.rotation.y = Math.PI / 2;
  const BEN = [[-3.2, 2.75], [3.2, 2.75], [-3.2, 3.7], [3.2, 3.7]];
  for (const [x, z] of BEN) {
    solid1(Q, W.bench(3.6), x, z, 3.7, 0.42);
    box(3.6, 0.5, 0.04, S.SM.woodDark, x, 0.72, z + 0.2, Q.group);   /* a back rail */
  }
  /* shelves of law books, a clock, hats and a coat on pegs, candles in sconces */
  const shelf = grp();
  box(1.7, 2.3, 0.34, S.SM.woodDark, 0, 1.15, 0, shelf);
  for (let r = 0; r < 4; r++) {
    box(1.56, 0.44, 0.02, new THREE.MeshBasicMaterial({ color: 0x1a1410 }), 0, 0.45 + r * 0.52, 0.165, shelf);
    for (let i = 0; i < 12; i++) box(0.1, 0.34 + ((i * 7 + r) % 3) * 0.03, 0.2, solid([0x5a3324, 0x3a2a22, 0x6a4a2e, 0x2f3b33, 0x4a2f24][(i + r * 2) % 5], 0.8), -0.68 + i * 0.124, 0.42 + r * 0.52, 0.09, shelf);
  }
  shelf.scale.x = 0.66;   /* it fits between the two window frames */
  solid1(Q, shelf, X - 0.6, -0.8, 0.5, 1.2, -Math.PI / 2);
  /* a brass lantern clock on a wall bracket, the English wall clock of the years about 1700 to 1730: a square brass case with pillars at the corners, a bell
     under a dome on top with finials, a dial plate wider than the case, and two weights hanging on ropes below (it had been a later wall clock with a long trunk) */
  {
    const clock = grp(), brass = S.SM.brass;
    box(0.36, 0.05, 0.3, S.SM.woodDark, 0, -0.03, 0.1, clock);   /* the bracket shelf */
    box(0.06, 0.22, 0.24, S.SM.woodDark, 0, -0.16, 0.06, clock);   /* its support */
    box(0.17, 0.24, 0.15, solid(0x9a7a3a, 0.45, 0.6), 0, 0.12, 0.1, clock);
    for (const x of [-0.085, 0.085]) for (const z of [0.025, 0.175]) cyl(0.012, 0.012, 0.26, brass, x, 0.12, z, clock, 6);
    box(0.19, 0.02, 0.17, brass, 0, 0.0, 0.1, clock);
    box(0.19, 0.02, 0.17, brass, 0, 0.25, 0.1, clock);
    const bell = mesh(new THREE.SphereGeometry(0.075, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass, 0, 0.27, 0.1, clock);
    void bell;
    for (const x of [-0.085, 0.085]) cyl(0.012, 0.0, 0.05, brass, x, 0.285, 0.025, clock, 6);
    cyl(0.01, 0.0, 0.05, brass, 0, 0.37, 0.1, clock, 6);
    box(0.22, 0.24, 0.01, brass, 0, 0.12, 0.18, clock);   /* the dial plate */
    plane(0.17, 0.17, new THREE.MeshBasicMaterial({ map: T.clock() }), 0, 0.12, 0.187, clock);
    for (const [x, l] of [[-0.05, 0.75], [0.05, 0.55]]) {   /* the weights on their ropes */
      cyl(0.004, 0.004, l, S.SM.hemp, x, -0.03 - l / 2, 0.1, clock, 4);
      cyl(0.03, 0.03, 0.16, solid(0x3a3a3a, 0.5, 0.6), x, -0.03 - l - 0.08, 0.1, clock, 8);
    }
    add(Q, clock, 3.4, Z - 0.26, 2.6, Math.PI);   /* on the back wall over the public benches: the side walls are all windows and shutters */
  }
  /* a printed notice pasted on the back wall beside the door: a heading, lines of type and a red wax seal, too far off to read (no real proclamation is copied) */
  {
    const notice = cv(256, 340, (x, W, Hc) => {
      x.fillStyle = "#e6dcc0"; x.fillRect(0, 0, W, Hc);
      x.fillStyle = "rgba(120,96,60,0.25)"; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc((i * 61) % W, (i * 97) % Hc, 20 + (i % 4) * 9, 0, 7); x.fill(); }
      x.fillStyle = "#2a2018"; x.fillRect(48, 24, 160, 16); x.fillRect(70, 48, 116, 9);
      for (let i = 0; i < 20; i++) x.fillRect(24, 76 + i * 11, 208 - ((i * 37) % 60), 3);
      x.fillStyle = "#9a2018"; x.beginPath(); x.arc(200, 310, 14, 0, 7); x.fill();
    });
    const nm = new THREE.MeshStandardMaterial({ map: notice, roughness: 0.95 });
    nm.userData.noSurface = true;
    const n = plane(0.42, 0.56, nm, 2.0, 1.75, Z - 0.205, Q.group);
    n.rotation.y = Math.PI;
    n.userData.noSurface = true;
    const n2 = plane(0.3, 0.4, nm, -2.3, 1.7, Z - 0.205, Q.group);
    n2.rotation.set(0, Math.PI, 0.04);
    n2.userData.noSurface = true;
  }
  add(Q, W.hungCoat(0x2a3050), -X + 0.24, 3.5, 0, Math.PI / 2);
  for (const [x, z, ry] of [[-X + 0.3, -0.8, Math.PI / 2], [X - 0.3, 3.9, -Math.PI / 2], [-2.2, -Z + 0.3, 0], [2.2, -Z + 0.3, 0], [-1.3, Z - 0.3, Math.PI], [1.3, Z - 0.3, Math.PI]]) {
    const sc = grp();
    box(0.14, 0.2, 0.03, S.SM.brass, 0, 0, 0, sc);
    box(0.03, 0.03, 0.2, S.SM.brass, 0, -0.06, 0.1, sc);
    const cd = W.candle(true);
    cd.position.set(0, -0.07, 0.2);
    sc.add(cd);
    add(Q, sc, x, z, 2.1, ry);
  }
  /* the court decides, as a camera scene: the clerk reads out the decision; the judge sits on the bench */
  Q.films.sentence = filmHold(Q, ["clerk", "dillon"]);
  /* people */
  person(Q, "clerk", "clerk", -3.6, -0.5, face(-3.6, -0.5, 2, 2), { kind: "watch", at: [0, 0.1], idles: ["IdleM"], react: ["HeadTurn", "Nod"], every: [5, 9] }, { held: "ledger" });
  person(Q, "dillon", "dillon", 3.5, -0.6, face(3.5, -0.6, 0, 1), { kind: "watch", at: [0, 0.1], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  /* the judge (unnamed in every source found; no words), seated on the bench in a black gown with white bands and a powdered wig. The gown
     and the wig are stand-ins: a knee-length black coat and white powdered hair, until the builder makes a gown and a wig (docs/games/shark-papers.md) */
  crowd(Q, "pn_judge", 0, -Z + 1.2 - 0.34, 0, { kind: "sit", seat: { top: 0.94, x: 0, z: -Z + 1.2 - 0.34, ry: 0 }, clips: ["SitIdle"] });   /* SitIdle2 pressed his fingers into his thighs (rule 15 check) */
  const sit = (look, bi, dx) => crowd(Q, look, BEN[bi][0] + dx, BEN[bi][1], Math.PI, { kind: "sit", seat: { top: 0.475, x: BEN[bi][0] + dx, z: BEN[bi][1], ry: Math.PI }, clips: ["SitIdle", "SitIdle2"], group: "pub" + bi });
  sit("pn_merchant1", 0, 0.9);
  sit("pn_merchant2", 0, -0.2);
  sit("pn_seaman4", 3, -0.6);
  crowd(Q, "pn_seaman1", 5.2, -1.9, face(5.2, -1.9, 0, 0.1), { kind: "watch", at: [0, 0.1], react: ["HeadTurn", "LookAround"], every: [6, 10] });
  crowd(Q, "pn_seaman3", -5.65, 2.25, face(-5.65, 2.25, 0, -3), { kind: "watch", at: [0, -3], react: ["HeadTurn", "Shrug"], every: [6, 10] });
  /* Anne Bonny and Mary Read in the dock, facing the bench: their trial and sentence on 28 November 1720 (the 1721 record). They stand still and say nothing here. */
  crowd(Q, "pn_bonny_court", 4.8, 1.15, face(4.8, 1.15, 0, -3.3), { kind: "watch", at: [0, -3.3], react: ["HeadTurn"], every: [8, 12] });
  crowd(Q, "pn_read_court", 5.1, 0.35, face(5.1, 0.35, 0, -3.3), { kind: "watch", at: [0, -3.3], react: ["HeadTurn"], every: [8, 12] });
  person(Q, "dorothy", "dorothy", 2.8, -1.9, face(2.8, -1.9, 0, 0.5), { kind: "watch", at: [0, 0.1], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [6, 10] });
  Q.keepOff = [{ at: [-1.2, 0.95], r: 0.8 }, { at: [1.2, 0.95], r: 0.8 }, { at: [-5.0, 1.0], r: 0.8 }, { at: [3.8, 1.2], r: 0.7 }, { pts: [[0.6, 3.7], [0, 1.75], [-3.0, 0.4]], w: 0.8 }];
  return Q;
}

const builders = { deck: () => deck(), night: () => deck({ night: true }), quay, court };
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
