/* The places of the story: Maima on its hill above St Ann's Bay (by day, and at night for the eclipse), the shore of the bay with the two
   caravels aground, the open sea of the crossing (a camera scene only) and Seville Heritage Park in 2026. What follows a source and what is
   still a general picture is in docs/games/xaymaca.md ("Places"). Things of 1503 are drawn in xaymaca.js.
   North is -z (the sea), east is +x (where the moon rises). Story people: person(). Background people: crowd(). */
import { holdShaft, pull, feetInside, fistOn } from '../../../engine/oarhands.js';
import { reachTo } from '../../../engine/grip.js';
import { paddleClashes } from '../../../engine/oarcheck.js';
import * as THREE from "three";
import { T, cv, std, solid, mesh, box, cyl, plane, grp, batchStatic, rng } from "./gfx.js";
import { palm, tree, bush } from "./period-props.js";
import * as P from "./props.js";
import * as X from "./xaymaca.js";
import { TASKS } from "./steps.js";
import { createSea, createStream, gulls } from "../../../engine/sea.js";
import { rowBoat, rowStroke, waterRing, dugOut } from "../../../engine/boats.js";
import { AU, tone, noiseHit, gullCry } from "../../../engine/audio.js";
import { makeRidges } from "../../../engine/ridges.js";
import { isPhone } from "../../../engine/perf.js";
import { hillRange } from "../../../engine/hills.js";
const phone = typeof window !== "undefined" && isPhone();   /* fewer cassava mounds and less scrub on a phone */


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
const dyn = (o) => (o.traverse((n) => (n.userData.noBatch = true)), o);
const far = (o) => (o.traverse((n) => (n.userData.far = true)), o);
const sounds = () => AU.ctx && AU.on && AU.ctx.state === "running";
const sm = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/* Boats point the way they go (owner, 26 November 2026: "boats point in wrong direction ... movement is off"). A canoe's bow is its local +x
   (engine/boats.js dugOut), a caravel's its local -z (ships.js: z(1) = -L/2 is the bow). Headings for a course (dx, dz) in the world: */
const canoeHeading = (dx, dz) => Math.atan2(-dz, dx);
const shipHeading = (dx, dz) => Math.atan2(-dx, -dz);
const turnTo = (a, b, k) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * k; };   /* from a to b the short way */
/* the heading of something moving along posAt(t) -> [x, z]: the course over the next stretch, or `rest` while it stands still */
function courseAt(posAt, t, head, rest) {
  const a = posAt(t), b = posAt(t + 0.6), dx = b[0] - a[0], dz = b[1] - a[1];
  return Math.hypot(dx, dz) > 0.02 ? head(dx, dz) : rest;
}
/* a camera scene's hold on some people: while it runs they leave their everyday life; when it stops (t = -1) each goes back */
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
/* put a story person somewhere else for a step (Q.enter) */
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
function ranges(Q, { centre, spread, layers, y, green, haze, seed, ends }) {
  const R = makeRidges({ layers, seed, arc: [centre - spread / 2, centre + spread / 2], ends });
  R.toneBy(Q.light, green, haze);   /* by the place's own light: at night the far land goes dark with the sky (engine/ridges.js) */
  R.group.position.y = y;
  R.group.traverse((o) => (o.userData.far = true));
  Q.group.add(R.group);
  return R;
}
/* a big dugout for the crossing, with the floor its crew kneel on (engine/boats.js) */
function bigCanoe(L = 12, beam = 2.0, slots = null) {   /* slots: the crew's places (canoeSlots), so each row of paddlers gets its own seat board */   /* 12 m by 2 m: room for eight rows of two, a metre apart (owner, 26 November 2026: "a little wider so the men aren't on top of each other"); still well inside the record (Ferdinand: a Jamaican canoe Columbus measured in 1494 was 96 feet long and 8 broad) */
  /* a seat board under every row of paddlers (owner, 27 November 2026: "the ones at the back should be sitting on benches.. they look like they are floating
     in air"); the rows of kneeling Spaniards get none, so no board cuts through their legs */
  const rows = slots ? [...new Set(slots.filter((q) => !q[2]).map((q) => q[0]))].sort((a, b) => a - b) : null;
  const g = grp(), c = X.canoe(L, { beam, depth: 0.55, gear: false, seats: [] });   /* no boards across the rim: the paddlers sit on low blocks (crewTicker) */
  g.add(c);
  g.userData.floor = (c.userData.floor || 0.08) + 0.16;   /* the crew kneel this much higher: lower, their heels came out under the hull */
  g.userData.L = L;
  g.userData.beam = beam;
  g.userData.depth = 0.55;
  g.userData.seatBoxes = c.userData.seatBoxes;   /* the wrapper's own frame is the dugout's */
  g.userData.bottom = c.userData.bottom;   /* the true inside bottom (floor is raised for the kneelers): the crew check measures legs against it */
  Object.assign(g.userData, { halfIn: c.userData.halfIn, halfOut: c.userData.halfOut, sheer: c.userData.sheer, outline: c.userData.outline });   /* the hull's own shape, for the paddles and the paddle check (engine/oarcheck.js): without it the check skipped the hull */
  g.userData.rows = rows;
  g.userData.blocks = true;   /* each paddler sits on a block of wood (crewTicker) */
  /* loaded, she rides deep: "the gunwale not a span above water" (Ferdinand, of these two canoes in July 1503), so the paddles reach the water from a
     paddler sat upright (floatBoat reads draught); an unseen lid at the rim keeps the sea from being drawn inside her (engine/boats.js does the same) */
  if (c.userData.sheer && c.userData.halfIn) {
    g.userData.draught = c.userData.sheer(0) - 0.2;
    const p = [], ix = [], N = 48; for (let i = 0; i <= N; i++) { const x = -L / 2 + (L * i) / N, y = c.userData.sheer(x), h = Math.max(0, c.userData.halfIn(x, y - 0.005) - 0.004); p.push(x, y, -h, x, y, h); if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); lg.setIndex(ix);
    const lid = new THREE.Mesh(lg, LID_M); lid.name = "canoeWaterMask"; lid.renderOrder = 1; lid.userData.noAudit = true; lid.userData.noBatch = true; g.add(lid);
  }
  return dyn(g);
}
/* Every canoe floats IN the water, with a ring of foam round her at the waterline (owner, 27 November 2026: "the canoes don't look like it's resting IN the water,
   it looks like it's on it"). Her keel lies DRAUGHT below the surface (the inside bottom just above it, so the crew still sit dry and the sea plane does not cut
   across the floor); on the sand she lies on the ground, and the change comes over a metre at the water's edge. Run every frame after the scene (Q.posers).
   water: the sea's height; ground: her height on the sand; edge: the z the water starts at (canoes lie in the water at z below it; default: everywhere). */
const DRAUGHT = 0.1, LID_M = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
const SM_CORD = solid(0xbfa97e, 0.9), BLOCK_M = solid(0x7c5a3a, 0.95);
function floatBoat(Q, canoe, { water, sea = null, ground = null, edge = Infinity, bob = 0.03, foam = 0xffffff }) {
  /* sea: the place's water (engine/sea.js); she rides its swell (sea.height, the same waves the water is drawn with), pitching bow and stern with it */
  const hull = canoe.userData.bow ? canoe : canoe.children.find((c) => c.userData.bow) || canoe;
  const DR = canoe.userData.draught ?? DRAUGHT, ring = waterRing(hull, { y: DR, color: foam }), L = hull.userData.L || 5;
  const last = new THREE.Vector3();
  let prevT = null;
  const seed = Q.posers ? Q.posers.length : 0;
  (Q.posers || (Q.posers = [])).push((t) => {
    const z = canoe.position.z, k = canoe.userData.afloat ?? (edge === Infinity ? 1 : sm((edge + 0.5 - z) / 1.0));   /* 0 on the sand, 1 in the water (a scene may say: userData.afloat) */
    if (sea) {
      sea.ride(canoe, L, hull.userData.beam || 1, -DR);
      canoe.rotation.x *= k;
      canoe.rotation.z *= k;
    } else canoe.position.y = water - DR + Math.sin(t * 1.3 + seed) * bob;
    if (ground !== null) canoe.position.y = ground + (canoe.position.y - ground) * k;
    const dt = prevT === null ? 0 : Math.abs(t - prevT); prevT = t;
    const moved = Math.hypot(canoe.position.x - last.x, canoe.position.z - last.z); last.copy(canoe.position);
    const speed = dt > 0 && dt < 0.5 ? Math.min(1, moved / dt / 2.2) : 0;   /* about 2 m a second is full speed */
    if (ring) { ring.visible = k > 0.5 && canoe.visible; ring.userData.tick(t, canoe.userData.backing ? 0 : speed); }   /* no wake trailing ahead of a canoe that backs stern first */
  });
  return ring;
}
/* A ship's foam line: where her hull meets the water, kept at the water's height as she moves (she rises and settles in the arrival scene). The ring is
   built in her own frame (length along z, the bow at -z) from her lines, at the width of her side near the water. */
function shipWater(Q, ship, { water, sea = null, foam = 0xffffff }) {
  const F = ship.userData.F;
  if (!F) return null;
  const pts = [];
  for (let i = 0; i <= 30; i++) { const s = i / 30, h = F.half(s) * 0.9; if (h > 0.15) pts.push([F.z(s), h]); }   /* z(s) runs stern (+z) to bow (-z) */
  const ring = waterRing(ship, { points: pts.reverse().map(([z, h]) => [-z, h]), y: 0, width: 1.1, length: F.L, axis: "z", color: foam });
  if (!ring) return null;
  ring.rotation.y = Math.PI;   /* the points ran along -z: turned back to her own frame */
  (Q.posers || (Q.posers = [])).push((t) => {
    if (!ship.visible) return;
    const w = sea ? sea.height(ship.position.x, ship.position.z, t) : water;
    ring.position.y = (w - ship.position.y) / (ship.scale.y || 1) + 0.03;
    ring.userData.tick(t, 0.15);
  });
  return ring;
}
/* People in a canoe: real bodies (background people, tools/xaymaca/people) that ride with it. Each is a background person whose standing spot is out of the
   way and who is hidden until the canoe is manned (canoe.userData.manned, set by a camera scene); then the place's ticker kneels them in their place in the
   canoe, facing the way it goes, a paddle in the hand, leaning into each stroke. (Kneel stands in for a paddling clip: owner, 25 November 2026, to come.)
   slots: [[x along the canoe, z across, spaniard]]; looks: a Taino look and a Spanish look to take in turn; spots: [[x, z]] their standing spots, one each. */
const PADDLE_M = solid(0x7a5c3c, 0.9), SEAT_CLIP = "SitIdle";   /* a paddler sits upright on his block (the owner's kneeling Paddle clip, frozen, held the shoulders twisted 60 degrees round) */
function paddle() {
  const g = grp();
  cyl(0.018, 0.018, 1.05, PADDLE_M, 0, -0.52, 0, g, 6);   /* from the top grip (at the origin) down the shaft */
  const b = mesh(new THREE.SphereGeometry(1, 10, 6), PADDLE_M, 0, -1.25, 0, g);
  b.scale.set(0.09, 0.26, 0.016);   /* the blade: broad across (local x), thin front to back (local z, the way it pushes) */
  /* the crutch at the top, a short bar across, for the top hand: Oviedo's print of a canoe paddler (Historia general, 1535) shows one hand on the top bar
     and the other on the shaft */
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.11, 6), PADDLE_M); bar.rotation.z = Math.PI / 2; bar.position.y = 0.012; g.add(bar);
  return dyn(g);
}
/* Every face a crew can take: three Taino men and two sailors, each built in four (or three) faces (the recipes' "variants": xa_man, xa_man_b ...),
   interleaved so that neighbours in a canoe never share a body. Twelve paddlers and four Spaniards fill one big canoe with no face twice
   (engine/faces.js; the audit found ten paddlers on three faces, 26 November 2026). */
export const TAINO_CREW = ["", "_b", "_c", "_d"].flatMap((v) => ["xa_man", "xa_man2", "xa_runner"].map((b) => b + v));
export const SPANISH_CREW = ["", "_b", "_c"].flatMap((v) => ["xa_sailor", "xa_sailor2"].map((b) => b + v));
function crew(Q, canoe, slots, { taino = TAINO_CREW, spanish = SPANISH_CREW, who } = {}) {
  const R = { canoe, list: [] }; canoe.userData.crewR = R;   /* for the checks: each paddler, their paddle and hands */
  /* the paddles against the canoe, the people and each other (engine/oarcheck.js; owner, 30 November 2026), for the dev checks */
  canoe.userData.paddleCheck = () => { const ps = [], bodies = [];
    if (!canoe.visible || !canoe.userData.manned) return [];
    for (const r of R.list) { const n = Q.extras?.[r.idx]; if (n && n.m && n.m.visible && r.aboard) bodies.push(n.m); if (!r.paddle || !r.paddle.visible || !n || !r.aboard) continue;
      const top = r.paddle.getWorldPosition(new THREE.Vector3()), dir = _down.clone().applyQuaternion(r.paddle.getWorldQuaternion(new THREE.Quaternion()));
      ps.push({ id: 'paddler ' + r.i, top, dir, len: 1.5, holder: n.m, debug: (pt) => { const l = canoe.worldToLocal(pt.clone()); return 'z' + r.z + ' along ' + pt.distanceTo(top).toFixed(2) + ' at ' + [l.x - r.x, l.y, l.z].map((v) => v.toFixed(2)).join(',') + ' ' + JSON.stringify(r.strokeDbg); } }); }
    const faults = paddleClashes({ boat: canoe, paddles: ps, bodies }), U = canoe.userData;
    /* and the paddlers themselves inside the hull: no foot, toe, shin or hip out through its side or bottom */
    if (U.halfIn) { canoe.updateMatrixWorld(true); for (const r of R.list) { const n = Q.extras?.[r.idx]; if (!n || !n.m || !n.m.visible || r.sp || !r.aboard) continue;
      for (const nm of ["LeftFoot", "RightFoot", "LeftToeBase", "RightToeBase", "LeftToe_End", "RightToe_End", "LeftLeg", "RightLeg", "Hips"]) { const b = n.m.getObjectByName("mixamorig" + nm); if (!b) continue;
        const q = canoe.worldToLocal(b.getWorldPosition(new THREE.Vector3())); if (q.y > (U.sheer ? U.sheer(q.x) : 1)) continue; if (U.halfIn(q.x, q.y) < Math.abs(q.z) + 0.03) { faults.push('paddler ' + r.i + ': ' + nm + ' through the hull'); break; } } } }
    return faults; };
  /* each canoe in a place starts its list of faces a few steps on from the one before, so the same seat in two canoes never wears the same face (the ambient look-alike check, 6 Dec 2026) */
  const turn = Q.crewTurn = (Q.crewTurn === undefined ? 0 : Q.crewTurn + 1);
  let nt = turn * 5, ns = turn * 2;
  slots.forEach(([x, z, sp, seatNo], i) => {
    const look = sp ? spanish[ns++ % spanish.length] : taino[nt++ % taino.length], sx = 0, sz = 0;   /* their standing spot is chosen at the end (placeCrews) */
    R.list.push({ idx: Q.ambient.length, x, z, sp, i, ...(seatNo !== undefined ? { seat: seatNo } : {}) });
    /* seat(): where this person is seen, in the canoe as it lies at rest (the face check measures crews there, not at their hidden standing spots) */
    const seat = () => { canoe.updateMatrixWorld(true); const p = new THREE.Vector3(x, 0, z).applyMatrix4(canoe.matrixWorld); return [p.x, p.z]; };
    crowd(Q, look, sx, sz, 0, { kind: "watch", at: [sx, sz - 5], react: ["HeadTurn"], every: [8, 12] }, { seat, ...(who ? { who } : {}) });
  });
  (Q.crews || (Q.crews = [])).push(R);
  return R;
}
const _side = new THREE.Vector3(), _h0 = new THREE.Vector3(), _h1 = new THREE.Vector3(), _dir = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0), _cq = new THREE.Quaternion(), _lq = new THREE.Quaternion(), _lean = new THREE.Quaternion(), _cp = new THREE.Vector3(), _ax = new THREE.Vector3(1, 0, 0), _up = new THREE.Vector3(0, 1, 0), _hu = new THREE.Vector3(), _hl = new THREE.Vector3(), _hd = new THREE.Vector3(), _tip = new THREE.Vector3();
function crewTicker(Q) {
  /* Q.posers run every frame after the camera scene has moved the boats, even while the scene holds everything else still: the crews were placed
     before the ship moved, or not at all during a scene, so the sailors hung in the air while their ship sailed in under them (owner, 27 November 2026) */
  (Q.posers || (Q.posers = [])).push((t, dt = 0) => {
    for (const R of Q.crews || []) {
      const on = R.canoe.visible && R.canoe.userData.manned && R.canoe.parent;
      // One continuous clock per hull. Reversing changes the direction, never the pose.
      const C = R.canoe.userData;
      if (!on) R.phase = 0;
      else if (!C.ashore && !C.stow) R.phase = (R.phase || 0) + dt * 0.85 * (C.reverse ? -1 : 1);
      for (const r of R.list) {
        const n = Q.extras?.[r.idx];
        if (!n || !n.m) continue;
        if (!on) {
          if (r.paddle) { r.paddle.visible = false; r.shaft = null; }
          if (r.aboard) { if (r.paddle) Q.life.pin(n, false); r.aboard = false; const a = Q.ambient[r.idx]; n.x = a.x; n.z = a.z; n.ground = 0; n.m.userData.ground = 0; n.m.userData.noGround = false; Q.life.hold(n, false); n.m.position.set(n.x, 0, n.z); n.m.quaternion.identity(); }
          n.m.visible = false;
          continue;
        }
        if (r.stand) {   /* a sailor standing on a ship's deck (deckCrew): placed in the ship's own frame, turned as the slot asks */
          if (!r.aboard) { r.aboard = true; Q.life.hold(n, true); (n.ctl.snap || n.ctl.play).call(n.ctl, r.clip || "IdleM"); }
          n.m.visible = true;
          R.canoe.updateMatrixWorld();
          _cp.set(r.x, r.y, r.z).applyMatrix4(R.canoe.matrixWorld);
          n.m.parent.worldToLocal(_cp);
          n.m.position.copy(_cp);
          n.x = _cp.x; n.z = _cp.z; n.ground = _cp.y; n.m.userData.ground = _cp.y; n.m.userData.noGround = true; n.m.userData.aboard = true;   /* aboard: the ambient setup check leaves them out */
          R.canoe.getWorldQuaternion(_cq);
          n.m.quaternion.copy(_cq).multiply(_lq.setFromAxisAngle(_up, r.ry || 0));
          continue;
        }
        if (!r.aboard) {
          r.aboard = true; Q.life.hold(n, true); (n.ctl.snap || n.ctl.play).call(n.ctl, r.sp ? "Kneel" : SEAT_CLIP);   /* on a loop (a second argument would play it once, then stand); snapped, not blended, so nobody is seen dropping into the canoe (owner, 29 November 2026) */
          if (!r.sp) {
            // The crowd normally rechecks distance every quarter second. Start at
            // full detail immediately, without applying time saved up on shore.
            Q.life.pin(n, true);
            n.amb.level = 0;
            n.amb.acc = 0;
            if (n.lo) n.lo.visible = false;
          }
          if (!r.paddle && !r.sp) { r.paddle = paddle(); Q.group.add(r.paddle); r.hands = [n.m.getObjectByName("mixamorigLeftHand"), n.m.getObjectByName("mixamorigRightHand")]; }
        }
        n.m.visible = true;
        R.canoe.updateMatrixWorld();
        { const U = R.canoe.userData;
          if (r.sp) _cp.set(r.x, (U.floor || 0.1) - 0.08, r.z);
          else {
            /* a paddler sits up on a block at the side he paddles on, his hips a little above the rim, as a paddler sits to reach the water over the side
               (owner, 30 November 2026: "find a better rowing animation and reference to fix this once and for all"; knelt low in the middle of the dugout
               his paddle had to lie out at a slant over the rim, the blade never reached the water and the arms twisted to hold it) */
            const seatTop = (U.floor || 0.1) + 0.33 + (U.sheer ? U.sheer(r.x) - U.sheer(0) : 0), sd = r.z >= 0 ? 1 : -1;
            const zUse = U.halfIn ? Math.min(0.6, Math.max(Math.abs(r.z), U.halfIn(r.x, seatTop + 0.1) - 0.2)) : Math.abs(r.z);
            _cp.set(r.x, seatTop + 0.085 - (r.hipOff ?? 0.5), sd * zUse);
          }
          _cp.applyMatrix4(R.canoe.matrixWorld); }   /* toward the ends, where the rim rises, the seat rises with it, so every row reaches the water the same way */
        n.m.parent.worldToLocal(_cp);
        if (r.seat !== undefined && r.dy !== undefined) _cp.y += r.dy;
        n.m.position.copy(_cp);
        n.x = _cp.x; n.z = _cp.z; n.ground = _cp.y; n.m.userData.ground = _cp.y; n.m.userData.noGround = true;   /* the crowd's own record too, so its tick keeps them here (and does not drop them to the ground) */
        R.canoe.getWorldQuaternion(_cq);
        _lq.setFromAxisAngle(_up, Math.PI / 2);   /* facing along the canoe, the way it goes (+x) */
        _lean.setFromAxisAngle(_ax, 0);   /* the stroke and its lean come from the Paddle clip itself */   /* leaning into the stroke and back */
        n.m.quaternion.copy(_cq).multiply(_lq).multiply(_lean);
        if (R.canoe.userData.blocks && !r.sp && !r.block && (r.age = (r.age || 0) + 1) > 4) {   /* a few frames in, once the paddling pose is on the body */
          /* a low block of wood under the hips, from the bottom of the canoe up to where the paddler sits (owner, 27 November 2026: "they look like they are
             floating in air"), measured once from the body itself in the canoe's frame */
          const hips = n.m.getObjectByName("mixamorigHips");
          if (hips) {
            n.m.updateMatrixWorld(true); R.canoe.updateMatrixWorld(true);
            const hp = R.canoe.worldToLocal(new THREE.Vector3().setFromMatrixPosition(hips.matrixWorld)), base = (R.canoe.children[0]?.userData.floor ?? 0.1) - 0.02, top = hp.y - 0.085;
            if (top - base > 0.03) {
              const b = box(0.34, top - base, 0.3, BLOCK_M, hp.x, (top + base) / 2, hp.z, R.canoe);
              b.userData.noAudit = true; b.userData.noBatch = true; r.block = b;
            } else r.block = true;
          }
        }
        if (r.seat !== undefined && R.canoe.userData.seatBoxes) {   /* sat on a seat board: the hips rest on it, measured once from the body itself */
          const sb = R.canoe.userData.seatBoxes[r.seat], hips = n.m.getObjectByName("mixamorigHips");
          if (sb && hips) {
            n.m.updateMatrixWorld(true); R.canoe.updateMatrixWorld(true);
            const hy = R.canoe.worldToLocal(new THREE.Vector3().setFromMatrixPosition(hips.matrixWorld)).y, want = sb[4] + 0.085;   /* the hip joint sits about 8 cm above what it sits on */
            if (r.dy === undefined || Math.abs(hy - want) > 0.005) { const d = want - hy; r.dy = (r.dy || 0) + d; n.m.position.y += d; n.ground += d; n.m.userData.ground = n.ground; }
          }
        }
        if (r.paddle) {
          /* The paddle. A Taino dugout has no oar holes: the paddle goes over the side. The Paddle clip holds both hands at about one height, so a shaft run
             from hand to hand lay flat and, forced down, went through the hull wall or hung behind the body (owner, 26 November 2026). Now, in the canoe's own
             frame: the shaft is aimed from between the hands to the water beside the paddler's own side, a little ahead or behind as the hands move, and the
             water point is pushed out until the shaft clears the gunwale. Ashore (canoe.userData.ashore) the paddler holds still, paddle upright, blade up. */
          r.paddle.visible = true;
          n.m.updateMatrixWorld(true);
          r.hands[0].getWorldPosition(_h0); r.hands[1].getWorldPosition(_h1);
          const mid = R.canoe.worldToLocal(_h0.add(_h1).multiplyScalar(0.5)), half = (R.canoe.userData.beam || 1.0) / 2, rail = (R.canoe.userData.depth || 0.55) + 0.08, side = r.z >= 0 ? 1 : -1;
          const act = n.ctl.cur;
          if (R.canoe.userData.stow) {
            r.shaft = null;
            /* the paddle laid along the bottom of the canoe beside him, while he sits and talks the trade with both hands free (owner, 27 November 2026:
               "check hand placements": held upright, one hand hung in the air beside it), and while the canoe waits drawn up on the sand (owner,
               30 November 2026: a paddle stood upright there could not be held well; "try another way") */
            /* the trade: he sits and talks (SitTalk, as before); waiting on the sand: the kneeling Paddle pose held still, the canoe is fitted to it
               (a seated clip put his legs out through the bottom) */
            const rest = "SitTalk";
            if (r.mode !== "stow" || r.rest !== rest) { r.mode = "stow"; r.rest = rest; n.ctl.play(rest); }
            if (rest === "Paddle" && n.ctl.cur && n.ctl.cur.timeScale) { r.pace = Math.abs(n.ctl.cur.timeScale) || r.pace; n.ctl.cur.timeScale = 0; }
            r.paddle.visible = true;
            if (R.canoe.userData.halfIn) { const cv = R.canoe; const toL = (v) => cv.worldToLocal(v); toL.back = (v) => cv.localToWorld(v.clone()); feetInside(n.m, toL, (x, y) => cv.userData.halfIn(x, y)); }   /* his feet inside the hull as he sits and talks */
            /* at rest the paddle lies across his lap and over the gunwale on his side, blade out over the water (or the sand): the shaft rests on the rim,
               the grip end over his thigh, so it is clear of everyone else in the canoe (laid along the bottom it ran under the next man and through the
               other paddles: owner, 30 November 2026). The hand on that side rests on the shaft; the other is the clip's own. */
            const C = R.canoe.userData, sd = r.z >= 0 ? 1 : -1;
            n.m.updateMatrixWorld(true);
            const hpL = R.canoe.worldToLocal(n.m.getObjectByName("mixamorigHips").getWorldPosition(new THREE.Vector3())), rx = hpL.x + 0.24;
            const railY = C.sheer ? C.sheer(rx) : rail, outZ = C.halfOut ? C.halfOut(rx, railY) : half;
            const onRim = new THREE.Vector3(rx, railY + 0.035, sd * outZ), end = new THREE.Vector3(hpL.x + 0.5, Math.max(railY + 0.11, hpL.y + 0.3), hpL.z - sd * 0.05);   /* out over his knees, clear of chest and thighs */   /* canoe frame: held nearly level at chest height, resting on the rim, the blade out above the ground or the water */
            const dL = onRim.clone().sub(end).normalize();   /* along the shaft, out over the side */
            if (__DEV__) r.restDbg = { railY: +railY.toFixed(2), outZ: +outZ.toFixed(2), end: end.toArray().map((v) => +v.toFixed(2)), onRim: onRim.toArray().map((v) => +v.toFixed(2)), hips: hpL.toArray().map((v) => +v.toFixed(2)) };
            const W = (v) => v.clone().applyMatrix4(R.canoe.matrixWorld);
            const endW = W(end), dW = W(end.clone().add(dL)).sub(endW).normalize();
            const top = endW.clone().addScaledVector(dW, -0.04), tl = top.clone(); Q.group.worldToLocal(tl);
            r.paddle.position.copy(tl); r.paddle.quaternion.setFromUnitVectors(_down, dW);
            if (rest === "Paddle") holdShaft(n.m, endW.clone().addScaledVector(dW, 0.06), dW.clone(), { want: 0.32, bend: 0.25 });   /* both hands on it, across his lap */
            _ax.set(1, 0, 0);
            continue;
          }
          if (r.mode === "stow") { r.mode = ""; n.ctl.play(SEAT_CLIP); }
          {
            /* The stroke, made here from how a canoe paddler really moves (owner, 30 November 2026: "find a better rowing animation and reference to fix this
               once and for all"; no clip library has a single-blade paddling clip, so the body sits in SitIdle and the stroke is placed on it). The forward
               stroke as paddling coaches teach it: the blade goes in fully near the feet, draws straight back beside the hull and comes out at the hip; the
               top hand stays high, above the lower hand and out over the water, so the shaft stands nearly upright; the trunk reaches a little forward
               for the catch and comes up through the pull. The whole crew strokes together (one beat for the canoe), so no two paddles cross. A
               back-paddle (canoe.userData.reverse) runs it the other way. Every point is in the canoe's own frame. */
            const C = R.canoe.userData, s = side, waiting = !!C.ashore, W = C.draught ?? DRAUGHT;   /* W: the water's height in the canoe's frame (floatBoat) */
            { const hp = n.m.getObjectByName("mixamorigHips"); if (hp) { n.m.updateMatrixWorld(true); const v = n.m.worldToLocal(hp.getWorldPosition(new THREE.Vector3())); const h = v.y * n.m.scale.y; if (h > 0.2 && h < 0.7) r.hipOff = h; } }   /* the sitting clip's hips above the body's origin, each frame, so the hips rest on the block next frame */
            if (act) { if (act.timeScale !== 0) act.timeScale = 0; if (Math.abs(act.time - 0.5) > 1e-4) act.time = 0.5; }   /* the sitting clip held still: its own breathing moved the shoulders under the hands between frames */
            const PULL = 0.6, ease = (v) => v * v * (3 - 2 * v);
            const beat = waiting ? 0.999 : (((R.phase || 0) + 0.008 * Math.sin(r.i * 2.4)) % 1 + 1) % 1, k = beat < PULL ? beat / PULL : (beat - PULL) / (1 - PULL);
            const wind = waiting ? 0.3 : beat < PULL ? 0.4 - 0.3 * ease(k) : 0.1 + 0.3 * ease(k);   /* the trunk wound toward the paddle at the catch (the top shoulder forward), unwinding through the pull */
            pull(n.m, [], { lean: waiting ? 0.04 : beat < PULL ? 0.14 - 0.2 * ease(k) : -0.06 + 0.2 * ease(k), twist: -s * wind, tilt: -s * 0.14 });   /* forward to the catch, up through the pull; a little out over the side */
            { const cv = R.canoe; const toL = (v) => cv.worldToLocal(v); toL.back = (v) => cv.localToWorld(v.clone()); if (C.halfIn) feetInside(n.m, toL, (x, y) => C.halfIn(x, y)); }   /* his feet inside the hull */
            n.m.updateMatrixWorld(true);
            const shL = n.m.getObjectByName("mixamorigLeftArm"), shR = n.m.getObjectByName("mixamorigRightArm");
            const pL = R.canoe.worldToLocal(shL.getWorldPosition(new THREE.Vector3())), pR = R.canoe.worldToLocal(shR.getWorldPosition(new THREE.Vector3()));
            const lowSide = pL.z * s > pR.z * s ? "Left" : "Right", topSide = lowSide === "Left" ? "Right" : "Left", lowSh = lowSide === "Left" ? pL : pR, topSh = lowSide === "Left" ? pR : pL;
            const shX = (pL.x + pR.x) / 2, shY = Math.max(pL.y, pR.y);
            const rimY = (x) => (C.sheer ? C.sheer(x) : rail), outAt = (x, y) => (C.halfOut ? C.halfOut(x, y) : half);
            /* the blade: in near the feet, out at the hip; under the surface through the pull, just above it coming forward */
            const bx = waiting ? shX + 0.3 : beat < PULL ? shX + 0.45 - 0.58 * ease(k) : shX - 0.13 + 0.58 * ease(k);
            const dip = beat < PULL ? sm(Math.sin(Math.PI * k) * 1.65) : 0;
            const by = waiting ? W + 0.5 : beat < PULL ? W + 0.08 - 0.4 * dip : W + 0.08 + 0.14 * Math.sin(Math.PI * k) ** 2;
            const outR = Math.max(outAt(bx, rimY(bx)), outAt(shX, rimY(shX)), outAt(bx + 0.3, rimY(bx + 0.3))) + 0.05, rY = Math.max(rimY(bx), rimY(shX)) + 0.03;
            let bz = s * (outAt(bx, Math.min(rimY(bx), Math.max(W, by))) + 0.12);   /* close beside the hull, as the shaft stands upright */
            /* the grip: a little ahead of the blade (the top hand leads), as high as the paddle's length puts it, kept within the top arm's reach */
            const armLen = (sd) => { const a = n.m.getObjectByName("mixamorig" + sd + "Arm").getWorldPosition(new THREE.Vector3()), e = n.m.getObjectByName("mixamorig" + sd + "ForeArm").getWorldPosition(new THREE.Vector3()); return a.distanceTo(e) + e.distanceTo(n.m.getObjectByName("mixamorig" + sd + "Hand").getWorldPosition(new THREE.Vector3())); };   /* fresh vectors: mid is _h0 */
            const reachT = armLen(topSide) * 0.9, BL = 1.22;   /* BL: from the grip to the blade's middle */
            let gx = Math.max(topSh.x + 0.3, Math.min(topSh.x + 0.42, bx + 0.12)), gy = shY + 0.12, gz = s * (outR - 0.1);
            for (let it = 0; it < 4; it++) {
              /* the least far out the grip may be and the shaft still pass over the rim with room */
              const f = THREE.MathUtils.clamp((gy - rY) / Math.max(0.01, gy - by), 0, 1);
              let need = (outR - f * Math.abs(bz)) / Math.max(0.05, 1 - f);
              need = Math.max(need, Math.abs(lowSh.z) + 0.06);   /* the grip out beyond his own shoulder: the shaft beside his head, never across his face */
              gz = s * need;
              /* within the top arm's reach: if not, the blade goes a little further out (the shaft leans out more) and the grip comes in */
              const d = Math.hypot(gx - topSh.x, gy - topSh.y, gz - topSh.z);
              if (d > reachT) { const over = d - reachT; bz = s * (Math.abs(bz) + over * 1.6); gx = Math.max(topSh.x + 0.15, gx - over * 0.5); }
              /* the grip as high as the paddle's length puts it above the blade: the blade deep enough, the top hand about chin height */
              const hz = Math.hypot(gx - bx, gz - bz); gy = Math.min(shY + 0.05, Math.max(shY - 0.1, by + Math.sqrt(Math.max(0.04, BL * BL - hz * hz))));   /* the top hand about shoulder to chin height, never over the head */
            }
            const mid = new THREE.Vector3(gx, gy, gz); _side.set(bx, by, bz);   /* its own vector (the one above shares _h0 with the arm measures) */
            if (__DEV__) r.strokeDbg = { g: [gx, gy, gz].map((v) => +v.toFixed(2)), b: [bx, by, bz].map((v) => +v.toFixed(2)), W: +W.toFixed(2), outR: +outR.toFixed(2), sh: [shX, shY].map((v) => +v.toFixed(2)) };
            // Smooth the shaft in hull coordinates before solving either hand.
            // A change of reach at the gunwale must not kick the blade sideways.
            const target = _side.sub(mid).normalize();
            if (!r.shaft) r.shaft = target.clone();
            const angle = r.shaft.angleTo(target);
            const blend = Math.min(1 - Math.exp(-16 * dt), 3.4 * dt / Math.max(angle, 1e-6));
            r.shaft.lerp(target, blend).normalize();
            _side.copy(mid).add(r.shaft);
            R.canoe.localToWorld(mid); R.canoe.localToWorld(_side);
            _dir.subVectors(_side, mid); if (_dir.lengthSq() < 1e-6) _dir.set(0, -1, 0); _dir.normalize();
            const top = mid.clone().addScaledVector(_dir, -0.012), pp = top.clone(); Q.group.worldToLocal(pp);   /* the top bar in the top hand */
            r.paddle.position.copy(pp);
            { /* turned about its shaft so the blade's face pushes the water back (its broad side across the canoe) and the top bar lies across too */
              const Y = _dir.clone().negate(), Z = new THREE.Vector3(1, 0, 0).transformDirection(R.canoe.matrixWorld); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z);
              r.paddle.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }
            /* the hands: the top elbow out to his own side and down, the lower elbow down and back; the lower hand round the shaft a forearm and a hand
               below the grip, or the nearest place on it his arm reaches */
            const toW = (x, y, z) => new THREE.Vector3(x, y, z).transformDirection(R.canoe.matrixWorld);
            const poleTop = toW(-0.15, -0.7, -s * 0.7), poleLow = toW(-0.6, -0.6, s * 0.35);
            const lowS = n.m.getObjectByName("mixamorig" + lowSide + "Arm").getWorldPosition(new THREE.Vector3()), reachL = armLen(lowSide) * 0.95;
            // Intersect the shaft with the lower arm's reach continuously. Selecting
            // discrete grip positions made the wrist jump between adjacent holds.
            const delta = lowS.clone().sub(mid), along = delta.dot(_dir);
            const span = Math.sqrt(Math.max(0, reachL * reachL - delta.lengthSq() + along * along));
            const grip = THREE.MathUtils.clamp(0.5, along - span, along + span);
            const at = mid.clone().addScaledVector(_dir, THREE.MathUtils.clamp(grip, 0.25, 0.75));
            const barW = new THREE.Vector3(1, 0, 0).applyQuaternion(r.paddle.quaternion);   /* the top bar's direction (Q.group is not turned) */
            for (let it = 0; it < 2; it++) { fistOn(n.m, topSide, mid.clone(), barW.clone(), { pole: poleTop }); fistOn(n.m, lowSide, at.clone(), _dir.clone(), { pole: poleLow }); }   /* the top hand round the bar, the lower round the shaft */
            if (__DEV__) { const hT = n.m.getObjectByName("mixamorig" + topSide + "Hand").getWorldPosition(new THREE.Vector3()), hL = n.m.getObjectByName("mixamorig" + lowSide + "Hand").getWorldPosition(new THREE.Vector3()); r.strokeDbg.hand = [+hT.distanceTo(mid).toFixed(2), +hL.distanceTo(at).toFixed(2)]; r.strokeDbg.hL = [R.canoe.worldToLocal(hT.clone()), R.canoe.worldToLocal(hL.clone())].map((v) => v.toArray().map((x) => +x.toFixed(2))); r.strokeDbg.sides = [topSide, lowSide]; r.strokeDbg.t = +t.toFixed(2); r.strokeDbg.reach = [+mid.distanceTo(n.m.getObjectByName("mixamorig" + topSide + "Arm").getWorldPosition(new THREE.Vector3())).toFixed(2), +reachT.toFixed(2)]; }
          }
        }
      }
    }
  });
}
/* Sailors on a wreck's deck (owner, 26 November 2026: "there are no sailors leaning over the side.. or even visible on the boats.. sparingly add
   persons on that ship until they are taken away"). The men lived on the ships under the straw roofs (Ferdinand; Mendez). slots: [s, side, ry, clip]:
   s along the ship from stern (0) to bow (1), side -1 or 1 at the rail or 0 amidships, ry the turn from facing the bow, clip what they do.
   They show while ship.userData.manned is true (until the rescue ship has taken everyone away). */
function deckCrew(Q, ship, slots) {
  const F = ship.userData.F, looks = SPANISH_CREW.slice().reverse();
  const R = { canoe: ship, list: [] };
  slots.forEach(([sAt, side, ry, clip], i) => {
    const z = F.z(sAt), x = side * Math.max(0, F.half(sAt) - 0.4), y = F.sheer(sAt) + 0.04;   /* on the deck (y = sheer), close in to the rail */
    R.list.push({ idx: Q.ambient.length, x, y, z, stand: true, ry: Math.PI + (ry || 0), clip, i });   /* + PI: a body faces its own +z, the bow is -z */
    /* seat(): where this man is seen, on the deck: the face check measures him there, not at his hidden standing spot (5 December 2026: the rescue
       ship's crew were measured bunched together at their spots, and seven pairs came out as twins 1.4 m apart) */
    const seat = () => { ship.updateMatrixWorld(true); const p = new THREE.Vector3(x, y, z).applyMatrix4(ship.matrixWorld); return [p.x, p.z]; };
    crowd(Q, looks[i % looks.length], 0, 0, 0, { kind: "watch", at: [0, -5], react: ["HeadTurn"], every: [8, 12] }, { seat });
  });
  (Q.crews || (Q.crews = [])).push(R);
  ship.userData.manned = true;
  return R;
}
/* free standing spots for the crews while they are not aboard (they are hidden then): clear of walls, keep-off rings, the story people and each other */
function placeCrews(Q) {
  const taken = [...Q.specs.map((s) => [s.x, s.z]), ...Q.ambient.filter((a) => !(Q.crews || []).some((R) => R.list.some((r) => Q.ambient[r.idx] === a))).map((a) => [a.x, a.z, a.look])], B = Q.bounds;
  /* their hidden standing spots keep off the player's start and out of every canoe (the crossing is small: the spots fell inside the hull) */
  const hulls = (Q.crews || []).map((R) => { R.canoe.updateMatrixWorld(true); return new THREE.Box3().setFromObject(R.canoe).expandByScalar(0.5); });
  const inHull = (x, z) => hulls.some((b) => x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z);
  const free = (x, z, look) => !taken.some(([a, b, l]) => look && l === look && Math.hypot(x - a, z - b) < 2.6) &&   /* one face never stands within 2.5 m of itself (engine/faces.js look-alike check, 6 Dec 2026) */
    !Q.walls.some((w) => x > w[0] - 0.5 && x < w[2] + 0.5 && z > w[1] - 0.5 && z < w[3] + 0.5) && !Q.keepOff.some((k) => k.at && Math.hypot(x - k.at[0], z - k.at[1]) < (k.r || 0.8) + 0.4) && !taken.some(([a, b]) => Math.hypot(x - a, z - b) < 1.0) &&
    !(Q.start && Math.hypot(x - Q.start.x, z - Q.start.z) < 1.4) && !inHull(x, z);
  for (const R of Q.crews || []) for (const r of R.list) {
    let done = false;
    /* inside the place first; a small place (the crossing, a camera scene) runs out of room, so then wider, to the sides and back, away from the canoes and rocks ahead (they are hidden until manned) */
    for (const m of [0, 4, 8]) for (let z = B.z1 - 0.8; z > B.z0 + 0.6 - m && !done; z -= 1.0) for (let x = B.x0 + 0.8 - m; x < B.x1 - 0.6 + m && !done; x += 1.0) if (free(x, z, Q.ambient[r.idx].look)) { const a = Q.ambient[r.idx]; a.x = x; a.z = z; a.behaviour.at = [x, z - 5]; taken.push([x, z, a.look]); done = true; }
  }
}
/* the places in a canoe: rows of two along its length, the Spaniards in the middle (Ferdinand: six Spaniards and ten paddlers in each) */
/* the crew's places with each paddler's seat board (bigCanoe's rows): [x, z, spaniard, seat] */
function seated(canoe, slots) { return slots; }   /* (seat boards at the rim were tried: the paddlers' legs went 6 to 9 cm through the bottom; they sit on low blocks now) */
function canoeSlots(L, n = 16, nSp = 6) {
  const rows = Math.ceil(n / 2), out = [];
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / 2), x = -L * 0.25 + (L * 0.5 * row) / Math.max(1, rows - 1), mid = Math.abs(row - (rows - 1) / 2) <= nSp / 4;   /* rows about a metre apart in a 12 m canoe; the six Spaniards in the middle rows (the old test took only four) */
    const sp = mid && out.filter((s) => s[2]).length < nSp;
    out.push([x, (k % 2 ? 1 : -1) * (sp ? 0.3 : 0.38), sp]);   /* two abreast, shoulders clear of each other and knees clear of the 2 m hull; a paddler sits out toward the side he paddles on, so his paddle goes over the rim at a natural angle (owner, 30 November 2026) */
  }
  return out;
}
/* The two wrecks, board and board (Ferdinand), as two different ships: La Capitana, the flagship, the larger and darker, a torn sail left on her yard;
   the Santiago ("Bermuda") smaller, with a pale ochre band, lying at a slight angle to her and listing a little (no plan or picture of either exists).
   at: where the pair lies; turn: the pair's heading (bows toward the beach, turned so the hill above sees them three-quarter on, not bow-on). */
function wrecks(Q, at, y, turn) {
  const big = X.caravel({ aground: true, shores: [1], L: 22, B: 6.7 }),
    small = X.caravel({ aground: true, shores: [-1], L: 18.5, B: 5.7, band: 0xb08a4a, torn: false });
  const c = Math.cos(turn), s = Math.sin(turn), off = (d) => [at[0] + c * d, at[1] - s * d];
  const [x1, z1] = off(-3.55), [x2, z2] = off(3.15);   /* close, but the Santiago's yard no longer cuts into La Capitana's roof (audit, 26 November 2026) */
  /* The ships move in the opening scene (they sail in and run aground), so they are marked dynamic: left plain, the place's merge (mergePlace) baked them in
     at the beach, so they sat aground from the first second while the sailors, placed on their decks each frame, sailed in over open water (owner,
     27 November 2026: "these men still floating from the first scene"). Each is merged on its own first, so it stays a handful of meshes. */
  for (const sh of [big, small]) { far(sh); batchStatic(sh); dyn(sh); }
  add(Q, big, x1, z1, y, turn);
  add(Q, small, x2, z2 + 0.6, y + 0.15, turn + 0.21);
  small.rotation.z = -0.05;   /* listing a little toward her neighbour */
  return [big, small];
}
/* trees and palms round a place, kept out of the walking area */
function woods(Q, pts, seed = 1) {
  const r = rng(seed);
  for (const [x, z, kind, s] of pts) {
    const o = kind === "palm" ? palm(5.5 + r() * 3, (seed * 7 + x) | 0) : kind === "bush" ? bush((seed + z) | 0, s || 1) : tree(4.5 + r() * 3, (seed * 3 + z) | 0, r() * 0.4);
    if (s && kind !== "bush") o.scale.setScalar(s);
    add(Q, o, x, z, 0, r() * 6);
  }
}
const SEA_GREEN = 0x3f6a3a;

/* ---------- 1. Maima, on its hill above the bay (by day; night: the eclipse) ---------- */
/* The walking area is the top terrace of the village. Below it the terraces step down the hill (Burley 2022), then the green hillside falls
   to the beach of the bay, about 180 m off (in truth about 1.4 km: drawn nearer, said so in the journal). The two caravels lie aground there. */
export const BAY = { y: -38, shipZ: -192, ships: [[-9.5, -192], [-2.9, -192]] };   /* the wrecks lie in the water off the beach ("about a bow-shot from the land", Ferdinand) */
function maima({ night = false } = {}) {
  const id = night ? "night" : "maima";
  const Q = base(id, [-13, -10.2, 13, 12], night ? [3.5, 2.5, -0.5] : [4.5, 7.5, 0.45]);
  Q.floor = "dirt";
  Q.beds = night ? { wind: 0.04, fire: 0.06, owl: 0.5 } : { wind: 0.06, bird: 0.12, crowd: 0.03, fire: 0.06 };
  Q.mood = "calm";
  Q.light = night
    ? { top: 0x0d1626, hor: 0x2c3244, stars: 1, moon: 0, fog: [0x141a26, 60, 700], sun: [0xaab8d8, 0.5, 60, 40, -30], hemi: [0x6c7ca0, 0x2a2420, 1.1], fill: 1.3 }
    : { top: 0x5ea2d0, hor: 0xe8e2c8, fog: [0xd2e0e0, 160, 1100], sun: [0xfff0d0, 2.4, 40, 60, -10], hemi: [0xfff4e0, 0x7a8a5c, 2.6] };
  Q.view = { pos: [6.5, 3.2, 9.5], look: [-14, -6, -60] };
  /* the terrace: packed marl and earth, worn paths */
  const dirt = std(X.earthTex([10, 9]), 1);
  const top = plane(27, 23.5, dirt, 0, 0, 0.9, Q.group);
  top.rotation.x = -Math.PI / 2;
  top.name = "terrain";
  const grass = std(T.grass([40, 40], [86, 118, 58]), 1);
  {   /* the grass round the terrace, to the south and the sides only: to the north the hill drops away */
    const g = plane(160, 150, grass, 0, -0.03, 64.2, Q.group);
    g.rotation.x = -Math.PI / 2;
    g.name = "terrain";
    for (const sx of [-1, 1]) { const s = plane(60, 20, grass, sx * 43.5, -0.03, -0.8, Q.group); s.rotation.x = -Math.PI / 2; s.name = "terrain"; }
  }
  /* the lip of the terrace: a low edge of stones along the north side, where the hill drops away */
  const stoneM = X.M.stone();
  for (let x = -13; x <= 13; x += 0.9) {
    const s = mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneM, x + Math.sin(x * 3) * 0.15, 0.08, -10.75 + Math.sin(x * 1.7) * 0.12, Q.group);
    s.scale.set(1.3, 0.6, 1);
  }
  wall(Q, 0, -10.9, 30, 0.6);
  /* the lower terraces, stepping down; and the hillside below them to the beach */
  const terr = std(T.grass([10, 2], [104, 122, 70]), 1);   /* grass, not a flat colour: the two terraces read as plain green steps from the hill (film review, 29 November 2026) */
  for (const [z0, z1, y] of [[-11, -19, -2.4], [-19, -28, -5.0]]) {
    const t = plane(40, z0 - z1, terr, 0, y, (z0 + z1) / 2, Q.group);
    t.rotation.x = -Math.PI / 2;
    t.name = "terrain";
    box(40, Math.abs(y) - (z0 === -11 ? 0 : 2.4), 0.6, solid(0x9a8c6a, 1), 0, y / 2 - (z0 === -11 ? 0 : 1.2), z0, Q.group);
  }
  /* cassava in mounds on the terraces, in rows along them, as in the village's own garden (cassavaMound): the terraces are the village's fields */
  for (const [zc, y, seed] of [[-15, -2.4, 30], [-23.5, -5.0, 60]]) {
    const r = rng(seed);
    for (let i = 0; i < (phone ? 12 : 22); i++) { const row = i % 2, x = -17 + (i >> 1) * 3.1 + (r() - 0.5) * 0.6, z = zc + (row ? 1.6 : -1.6) + (r() - 0.5) * 0.4; add(Q, X.cassavaMound(seed + i), x, z, y, r() * 6); }
  }
  /* the hillside: one sloping sheet from the lowest terrace down to the sand */
  {
    const W = 600, Ls = 140, seg = 40, geo = new THREE.PlaneGeometry(W, Ls, seg, seg);   /* from the lowest terrace (z -28) down to the beach (z -168) */
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, r = rng(4);
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i), k = (z + Ls / 2) / Ls;   /* 0 at the beach, 1 at the terrace */
      p.setY(i, BAY.y + 1.2 + (-5 - BAY.y - 1.2) * Math.pow(k, 1.6) + (r() - 0.5) * 1.6 * k * (1 - k) * 4);
    }
    geo.computeVertexNormals();
    const hill = mesh(geo, std(T.grass([60, 18], [74, 108, 50]), 1), 0, 0, -28 - Ls / 2, Q.group);
    hill.name = "terrain";
    far(hill);
  }
  /* the beach and the bay */
  const sand = plane(600, 14, std(T.sand([60, 3]), 1), 0, BAY.y + 0.25, -174, Q.group);   /* the beach, from the foot of the hill to the water */
  sand.rotation.x = -Math.PI / 2;
  far(sand);
  const sea = createSea(Q.group, { kind: "caribbean", y: BAY.y, at: [0, -260], size: 220, swell: 0.4 });
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  /* trees down the hill, small with distance */
  {
    const r = rng(9);
    for (let i = 0; i < 70; i++) {
      const z = -32 - r() * 128, x = (r() - 0.5) * 260, k = (-z - 28) / 140;
      if ((Math.abs(x + 6) < 14 && z < -150) || (x > -30 && x < 150 && z < -40)) continue;   /* keep the view open to the ships and to where the canoes cross the bay (the camera scenes look down past the lower slope) */
      const o = r() < 0.3 ? palm(6 + r() * 3, i) : tree(5 + r() * 3, i, r() * 0.4);
      add(Q, far(o), x, z, BAY.y + 1.2 + (-5 - BAY.y - 1.2) * Math.pow(1 - k, 1.6), r() * 6);
    }
    /* low scrub over the open slope the camera scenes look down across: it breaks up the bare green without hiding the bay (trees are kept off it) */
    for (let i = 0; i < (phone ? 40 : 90); i++) {
      const z = -30 - r() * 132, x = -40 + r() * 200, k = (-z - 28) / 140;
      add(Q, far(bush(i + 300, 0.9 + r() * 1.1)), x, z, BAY.y + 1.2 + (-5 - BAY.y - 1.2) * Math.pow(1 - k, 1.6) - 0.1, r() * 6);
    }
  }
  /* the headlands either side of the bay, and the hills behind the village */
  ranges(Q, { centre: -Math.PI / 2 - 0.9, spread: 0.7, y: BAY.y, seed: 3, green: SEA_GREEN, haze: 0xcfd8d0, layers: [{ r: 330, base: 4, amp: 26, k: 0.3 }] });
  ranges(Q, { centre: -Math.PI / 2 + 0.95, spread: 0.7, y: BAY.y, seed: 5, green: SEA_GREEN, haze: 0xcfd8d0, layers: [{ r: 360, base: 6, amp: 30, k: 0.35 }] });
  ranges(Q, { centre: Math.PI / 2, spread: 2.6, y: -6, seed: 7, green: 0x4f7a40, haze: 0xc8d4cc, layers: [{ r: 80, base: 8, amp: 18, k: 0.2 }, { r: 160, base: 30, amp: 50, k: 0.5 }, { r: 300, base: 70, amp: 110, k: 0.8 }] });
  Q.group.add(hillRange({ radius: 105, depth: 75, height: 36, seed: 19, tone: [0.17, 0.34, 0.18], shape: (x, z) => (z + 0.15) * 3.5, y: -1.5, sink: -80 }));   /* Maima's hillside runs on up into the wooded hills of St Ann behind it, to the south; the bay (north) stays open (owner, 16 December 2026) */
  /* the two caravels aground, side by side, bows to the beach */
  const ships = wrecks(Q, [(BAY.ships[0][0] + BAY.ships[1][0]) / 2, BAY.shipZ], BAY.y + 0.5, Math.PI - 0.55);   /* three-quarter on from the hill */
  for (const sh of ships) shipWater(Q, sh, { water: BAY.y, sea, foam: night ? 0x55607a : 0xffffff });
  deckCrew(Q, ships[1], [[0.45, 1, -Math.PI / 2, "LookAround"], [0.74, -1, Math.PI / 2, "IdleM"]]);   /* a few men on the wrecks, seen from the hill, until the rescue ship takes them; two at work on the roofs, one kneeling at a roof's foot and one handing up straw, so "They are tying straw roofs onto the decks" shows (review, 14 December 2026) */
  deckCrew(Q, ships[0], [[0.4, -0.55, Math.PI / 2, "Kneel"], [0.55, -1, Math.PI / 2, "PickUp"], [0.72, -1, Math.PI / 2 + 0.4, "IdleM"], [0.86, -1, Math.PI / 2, "PickUp"]]);   /* the near wreck: men at work on its open deck, seen from the hill ("They are tying straw roofs onto the decks": review, 14 December 2026) */
  const shipHome = ships.map((s) => [s.position.clone(), s.rotation.y]);   /* turned bow to the beach, local +x is west: each ship is propped on its outer side only, the two lean on each other */
  /* the rescue ship of June 1504, anchored off the wrecks (shown in chapter 6) */
  const rescue = add(Q, dyn(far(X.caravel({ aground: false, sails: true }))), 14, -230, BAY.y + 1.3, Math.PI * 0.55);
  (Q.posers ||= []).push(() => { if (rescue.visible) sea.ride(rescue, 6.4, 21, 1.3); });
  shipWater(Q, rescue, { water: BAY.y, sea, foam: night ? 0x55607a : 0xffffff });
  rescue.visible = false;
  /* her crew and the men going home, at the rails and down the deck (owner, 29 November 2026: "no men are on the boat in the new ship that is sent",
     "show people on board the ships"): she came from Hispaniola and took off everyone left at Santa Gloria (Ferdinand Columbus) */
  deckCrew(Q, rescue, [[0.14, 1, -Math.PI / 2, "LookAround"], [0.14, -1, Math.PI / 2, "IdleM"], [0.22, 1, -Math.PI / 2, "Point"], [0.22, -1, Math.PI / 2, "IdleM"], [0.3, 1, -Math.PI / 2, "HeadTurn"], [0.3, -1, Math.PI / 2, "IdleM"], [0.38, 1, -Math.PI / 2, "LookAround"], [0.38, -1, Math.PI / 2, "IdleM"], [0.46, 1, -Math.PI / 2, "LookAround"], [0.46, -1, Math.PI / 2, "IdleM"], [0.54, 1, -Math.PI / 2, "Point"], [0.54, -1, Math.PI / 2, "IdleM"], [0.62, 1, -Math.PI / 2, "HeadTurn"], [0.62, -1, Math.PI / 2, "IdleM"], [0.7, 1, -Math.PI / 2, "LookAround"], [0.7, -1, Math.PI / 2, "IdleM"], [0.78, 1, -Math.PI / 2, "LookAround"], [0.78, -1, Math.PI / 2, "IdleM"], [0.86, 1, -Math.PI / 2, "Point"], [0.86, -1, Math.PI / 2, "IdleM"], [0.26, 0, -0.4, "HeadTurn"], [0.5, 0, 0.4, "IdleM"], [0.74, 0, -0.4, "LookAround"]]);   /* "every stranger is on board": the rails lined both sides, more down the middle (about a hundred men sailed home; 23 stand for them) */
  /* the ten canoes of the mutiny, far off on the bay (chapter 4's camera scene) */
  const flotilla = [];
  for (let i = 0; i < 10; i++) {
    const c = add(Q, far(bigCanoe(6, 1.2, [[-1.6, 0, false], [0, 0, true], [1.6, 0, false]])), 8 + i * 9, -186 - (i % 3) * 3.5 - (i % 2) * 1.2, BAY.y + 0.05, Math.PI / 2);   /* drawn up along the beach, 9 m apart bow to stern, not in a block (owner, 27 November 2026: "piled on top of each other") */
    c.visible = false;
    floatBoat(Q, c, { water: BAY.y, sea, foam: night ? 0x55607a : 0xffffff });
    flotilla.push(c);
    if (!night) crew(Q, c, seated(c, [[-1.6, 0, false], [0, 0, true], [1.6, 0, false]]), { spanish: ["xa_sailor", "xa_sailor2"] });   /* far off: three of each crew are shown (the 48 men and their paddlers would be too many bodies for a phone; journal: 48 men, ten canoes) */
  }
  /* ---- the village ---- */
  const houses = [
    [-6.0, -3.0, 2.0, 1],
    [7.2, 4.2, 2.0, 2],
    [-6.6, 7.6, 1.8, 3],
    [9.6, -5.2, 2.0, 4],
  ];
  /* Grandmother's zemi, in her house (the round house at the east end), under a cotton cloth; the close-up lifts the cloth (chapter 1). The game's zemi is
     imagined, modelled on the Carpenter's Mountain zemis (xaymaca.js); keeping it in the house is a choice to check with the reviewer (docs/games/xaymaca.md). */
  const zemiAt = [0.7, 1.0];   /* in the house's own frame (the house at 9.6, -5.2): to the side of the centre pole */
  const zemiFig = dyn(X.zemi());   /* kept whole (out of the batching), so the rest check sees one thing on its stone */
  zemiFig.position.set(zemiAt[0], 0, zemiAt[1]);
  zemiFig.rotation.y = -Math.PI / 2 - 0.5;   /* turned toward the door, on the west */
  const zemiCloth = dyn(grp());
  zemiCloth.userData.cover = true;   /* draped over the zemi: it holds nothing up */
  zemiCloth.position.set(zemiAt[0], 0, zemiAt[1]);
  /* the cloth hangs over the zemi: flat across the disc on its head, over the disc's rim, then falling in soft folds to the stone (owner, 29 November 2026:
     "the zemi also has the top band of its head poking through the cloth looking like a ring around it"; the old stretched dome was 9 cm wide where the
     13 cm disc is, so the disc's rim cut through it). Profile from the top down, a little outside the zemi everywhere (disc rim 0.13 m at 0.655 m). */
  { /* sized from the zemi itself: at each height the widest point of the carving (in the zemi's own frame, its turn included) plus 2.5 cm of ease, and
       never narrower lower down, as cloth hangs; flat across the top, 1.2 cm above the disc */
    zemiFig.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(zemiFig.parent ? zemiFig.parent.matrixWorld : new THREE.Matrix4()).invert(), v = new THREE.Vector3(), pts = [];
    zemiFig.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const pa = o.geometry.attributes.position; o.updateMatrixWorld(true);
      for (let k = 0; k < pa.count; k++) { v.fromBufferAttribute(pa, k).applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push([Math.hypot(v.x - zemiAt[0], v.z - zemiAt[1]), v.y]); } });
    const body = pts.filter((q) => q[1] > 0.125), top = Math.max(...body.map((q) => q[1])) + 0.012, prof = [];
    for (let y = top; y > 0.02; y -= 0.035) { const band = body.filter((q) => Math.abs(q[1] - y) < 0.03); prof.push([band.length ? Math.max(...band.map((q) => q[0])) + 0.025 : 0, y]); }
    for (let k = 1; k < prof.length; k++) prof[k][0] = Math.max(prof[k][0], prof[k - 1][0]);   /* it never comes back in below a wider part */
    prof.push([prof[prof.length - 1][0] + 0.02, 0.01]); prof.unshift([0, top + 0.002]);
    const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 18), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = pos.getZ(k), y = pos.getY(k), a = Math.atan2(z, x), f = 1 + 0.07 * Math.max(0, Math.sin(a * 5 + 0.7)) * Math.max(0, (top - 0.08 - y) / top); pos.setX(k, x * f); pos.setZ(k, z * f); }   /* folds that open toward the hem, only outward */
    geo.computeVertexNormals(); const c = mesh(geo, X.M.cotton(), 0, 0, 0, zemiCloth); c.material.side = THREE.DoubleSide; }
  if (!night) Q.reveal.zemi = (k) => {
    k = Math.min(1, +k);
    const e = sm(k);
    zemiCloth.visible = e < 0.97;
    zemiCloth.position.set(zemiAt[0] - e * 0.5, e * 0.9, zemiAt[1]);   /* the cloth comes up and away, toward the door: you lift it (owner, 29 November 2026: Grandmother is not in the room) */
    zemiCloth.scale.setScalar(1 - e * 0.35);
  };
  for (const [x, z, r, sd] of houses) {
    const house = add(Q, X.roundHouse(r, { seed: sd, hammock: sd !== 4 }), x, z, 0, 0);   /* (the zemi house keeps its floor clear for the close-up) */   /* the door on the west side (-x), away from the wind (Burley 2022) */
    if (sd === 4) house.add(zemiFig, zemiCloth);   /* part of the house, as its pot and hammock are */
    if (sd === 1) {   /* the family's house, where the bread is kept: you walk in at the door (owner, 29 November 2026: "you dont walk in anywhere"). Its wall is
                         a ring of short pieces with the doorway open on the west; the centre pole stands in the middle */
      for (let k = 0; k < 18; k++) { const a = Math.PI + 0.62 + (k / 17) * (Math.PI * 2 - 1.24); wall(Q, x + Math.cos(a) * r, z + Math.sin(a) * r, 0.5, 0.5); }
      wall(Q, x, z, 0.3, 0.3);
    } else wall(Q, x, z, r * 1.6, r * 1.6);
    Q.keepOff.push({ at: [x, z], r: r + 0.6 });
  }
  /* inside it, against the north wall, the storage basket with the bread already made: you set today's cake on top (owner: "you dont put it down in a
     basket or otherwise"). Casabe kept for months, so a house held a store of it (journal "casabe"). */
  const store = add(Q, X.basket(3, 0.3), -6.25, -4.35, 0, 0.4); store.userData.surface = true;
  /* the cooking place, apart from the houses: the buren on its stones, a stone to rest bread on, pots, a mortar, a basket of roots */
  const bur = add(Q, dyn(X.buren()), 2.0, -1.0, 0, 0.3);
  wall(Q, 2.0, -1.0, 0.8, 0.8);
  const rest = box(0.7, 0.55, 0.5, stoneM, 1.0, 0.275, -0.4, Q.group);
  rest.userData.surface = true;
  wall(Q, 1.0, -0.4, 0.75, 0.55);
  for (const [x, z, r] of [[3.0, -2.0, 0.2], [2.6, -2.4, 0.14], [0.9, -1.6, 0.17]]) add(Q, X.pot(r), x, z);
  add(Q, X.boatBowl(0.36), 3.3, -1.6, 0, 0.4);
  add(Q, X.basket(0), 0.2, -1.9, 0, 0);
  /* Cousin's basket at the edge of the hill, ready for the bread */
  add(Q, X.basket(0, 0.3), -3.6, -7.9, 0, 0);
  wall(Q, -3.6, -7.9, 0.5, 0.5);
  /* the lookout rock at the edge */
  const look = mesh(new THREE.DodecahedronGeometry(0.7, 0), stoneM, 1.2, 0.25, -10.0, Q.group);
  look.scale.set(1.4, 0.6, 1);
  wall(Q, 1.2, -10.0, 1.6, 1.0);
  /* the cassava garden: mounds in rows on the east side */
  for (let i = 0; i < 12; i++) add(Q, X.cassavaMound(i + 2), 6.5 + (i % 4) * 1.6, 7.6 + Math.floor(i / 4) * 1.5, 0, i);
  wall(Q, 8.9, 9.1, 6.8, 4.6);
  /* a canoe being made: a log, half hollowed, on the west side (Taino canoes were "hollowed out of one single trunk", Ferdinand) */
  add(Q, X.canoe(4.2, { gear: false }), -10.4, 2.0, 0, 0.1);
  wall(Q, -10.4, 2.0, 4.4, 0.9);
  /* fish drying on a rack, a net hung to dry */
  add(Q, X.fishRack(), -10.6, -6.6, 0, 0.3);
  wall(Q, -10.6, -6.6, 2.0, 0.8);
  add(Q, X.hungNet(), 11.6, 4.2, 0, Math.PI / 2);
  wall(Q, 11.6, 4.2, 0.4, 2.4);
  /* trees round the terrace */
  woods(Q, [[-12.5, -7, "palm"], [-12.2, 10.5, "tree"], [12.4, 1.5, "tree"], [-9.5, 11.6, "palm"], [3.0, 11.8, "tree"], [12.6, -9.5, "palm"], [-12.8, 5.5, "bush"], [12.6, 11.4, "bush"], [-2.4, 11.9, "bush"]], 3);
  for (const [x, z] of [[-12.5, -7], [-12.2, 10.5], [12.4, 1.5], [-9.5, 11.6], [3.0, 11.8], [12.6, -9.5]]) wall(Q, x, z, 0.7, 0.7);
  /* the fire at night glows warmer; by day a thin smoke */
  const fire = bur.userData.fire;
  fire.light.intensity = night ? 2.2 : 0.4;
  fire.light.distance = night ? 9 : 3;
  Q.tickers.push((t) => {
    const f = 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 5.3) * 0.07;
    fire.light.intensity = (night ? 2.2 : 0.4) * f;
  });
  if (night) {
    /* a second fire by the houses, where people sit */
    const f2 = X.buren();
    f2.userData.cake.visible = false;
    add(Q, dyn(f2), -2.5, 3.5, 0, 0);
    wall(Q, -2.5, 3.5, 0.8, 0.8);
  }
  /* ---- the moon (night): rises out of the sea to the north-east; the eclipse is staged by the camera scene ---- */
  const moon = X.eclipseMoon(9);
  const MOON_FROM = [260, BAY.y + 14, -420], MOON_TO = [230, 160, -400];   /* starts just clear of the sea: at BAY.y + 6 the disc (radius 9) dipped 3 m below the waterline and was drawn over the water, so it looked as if it was in the sea (owner, 29 November 2026) */
  moon.position.set(...MOON_FROM);
  moon.visible = night;
  Q.group.add(moon);
  const moonLight = new THREE.DirectionalLight(0xc8d4ff, night ? 0.35 : 0);
  moonLight.position.set(230, 160, -400);
  Q.group.add(moonLight);
  if (night) moon.material.uniforms.k.value = 0;
  /* the cake on the buren turns over (look-shot) */
  /* a turning stick (the text says you flip it with a stick): it slides in under the cake's edge, lifts it over and draws back */
  const stick = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.62, 6), new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.9 })); m.rotation.z = Math.PI / 2; m.position.x = 0.31; stick.add(m); }
  stick.visible = false; stick.userData.noBatch = true; bur.add(stick);
  Q.reveal.buren = (k) => {
    k = Math.max(0, Math.min(1, +k || 0));
    const c = bur.userData.cake, e = sm(k);
    /* up, over and down; turned over, it sits a cake's thickness higher, so it lies on the griddle and not inside it (it sank out of sight) */
    c.position.y = 0.33 + Math.sin(e * Math.PI) * 0.18 + 0.018 * e;
    c.rotation.x = e * Math.PI;
    const inn = Math.min(1, k / 0.18), out = Math.max(0, (k - 0.78) / 0.22);
    stick.visible = k > 0.001 && k < 0.999;
    stick.position.set(0.05 + 0.32 * (1 - inn) + 0.36 * out, 0.345 + Math.sin(e * Math.PI) * 0.16, 0.0);
    stick.rotation.set(0, 0.25, -0.18 - Math.sin(e * Math.PI) * 0.35);
  };
  Q.lookViews = {
    lookout: { p: [0.2, 1.55, -9.5], look: [BAY.ships[0][0] + 3.3, BAY.y + 2.5, BAY.shipZ], fov: 8 },
    newship: { p: [0.2, 1.55, -9.5], look: [14, BAY.y + 6, -230], fov: 7 },
  };
  Q.enter = (stage) => {
    rescue.visible = stage >= 61 && stage < 63;
    stageNow = stage;
    for (const sh of ships) { sh.userData.manned = stage < 63; sh.visible = stage >= 10; }   /* everyone sailed home in June 1504; and the wrecks are not there until the opening scene has brought them in and run them aground (owner, 27 November 2026: "they already are aground" while the narration says they are sailing in) */
    flotilla.forEach((c) => (c.visible = false));
    if (night) {
      moon.material.uniforms.k.value = 0;
      moon.position.set(...(stage >= 55 ? MOON_TO : MOON_FROM));
      stand(Q, "gran", stage === 52 || stage >= 53 ? 1.6 : -1.6, stage === 52 || stage >= 53 ? -9.0 : 3.2, 30, -60);
      return;
    }
    if (stage < 20) {
      stand(Q, "gran", 3.1, -0.2, 2.0, -1.0);
      stand(Q, "cousin", -2.6, -8.6, -4, -60);
    } else if (stage < 50) {
      stand(Q, "gran", 3.1, -0.2, 2.0, -1.0);
      stand(Q, "cacique", -1.6, 2.4, 2, -1);
      stand(Q, "runner", 5.4, -7.6, 3, -3);
    } else {
      stand(Q, "gran", -1.2, -9.0, -6, -60);
      stand(Q, "cacique", 2.6, -8.6, 6, -60);
    }
  };
  /* ---- camera scenes ---- */
  /* the arrival: the two ships sail slowly in round the point and are run aground side by side */
  let stageNow = 0;   /* the stage Q.enter last saw */
  const S_STAGE = () => stageNow;
  const ARRIVE_SKIP = 7;
  Q.films.arrival = (t) => {
    if (t < 0) {
      ships.forEach((s, i) => { s.position.copy(shipHome[i][0]); s.rotation.y = shipHome[i][1]; s.visible = S_STAGE() >= 10; });
      return;
    }
    t += ARRIVE_SKIP;   /* the film starts ARRIVE_SKIP seconds into the sailing (owner, 30 November 2026: the opening seconds had no words); content.js arrival data is the old timeline minus this */
    ships.forEach((s, i) => {
      s.visible = t >= 3.5;   /* they come round the point after "Something is coming around the point" begins, not before the scene's first words */
      /* they come in bow first along the course they end on, and run aground side by side (they slid in sideways before) */
      /* they keep way on until the keels take the sand at 28.5 s, just before "Side by side": they had all but stopped by 23 s, while the words said
         "steering them straight onto the sand" (owner, 28 November 2026: "the boats werent moving.. they were already on the sand") */
      const u = Math.min(1, Math.max(0, (t - 4) / 24.5)), k = 1 - Math.pow(1 - u, 1.3), h = shipHome[i][0], ry = shipHome[i][1], fx = -Math.sin(ry), fz = -Math.cos(ry), far = 95 + i * 6;
      const from = [h.x - fx * far, h.z - fz * far];
      s.position.set(from[0] + (h.x - from[0]) * k, h.y + 1.1 - 1.1 * sm((t - 25) / 3.8), from[1] + (h.z - from[1]) * k);
      s.rotation.y = ry;
    });
  };
  /* the mutiny: the ten canoes move off east across the bay */
  Q.films.mutiny = (t) => {
    /* the canoes lie drawn up along the beach, empty; the men climb in and push off one after another, the nearest the ships first, so they string out into a
       loose column along the coast and never bunch (the mutineers took ten canoes: Ferdinand; "Nobody was hurt" in this scene) */
    flotilla.forEach((c, i) => {
      const rank = flotilla.length - 1 - i, t0 = 6.5 + rank * 0.95, home = [8 + i * 9, -186 - (i % 3) * 3.5 - (i % 2) * 1.2];
      const posAt = (tt) => { const k = sm((tt - t0 - 1.2) / 13), o = sm((tt - t0) / 3.2) * 5; return [home[0] + k * 170, home[1] - o - k * (22 + (i % 4) * 3)]; };   /* paddled straight out first, then curving east: the bow follows the curve, no turn on the spot (owner, 27 November 2026) */
      c.visible = t >= 0;
      c.userData.manned = t >= 0;   /* the men are in the canoes from the first second, paddles up, and push off in turn (owner, 27 November 2026: "they start empty and then the people just appear") */
      c.userData.ashore = t < t0 + 0.4;
      const p = posAt(Math.max(t, 0));
      c.position.set(p[0], BAY.y + 0.05 + Math.sin(t * 1.3 + i) * 0.04, p[1]);   /* rocking on the water, up and down */
      const beached = Math.PI / 2 + (i % 2 ? 0.12 : -0.1);
      c.rotation.y = courseAt(posAt, Math.max(t, 0), canoeHeading, beached);   /* bow along the way she goes; still on the sand, as she lay */
    });
  };
  /* the red moon: it rises already bitten, the shadow covers it, turns it red, and slides away */
  Q.films.moon = night
    ? (t) => {
        if (t < 0) {
          moon.material.uniforms.k.value = 0;
          moon.position.set(...MOON_TO);
          moonLight.intensity = 0.35;
          return;
        }
        const rise = sm(t / 20);
        moon.position.set(MOON_FROM[0] + (MOON_TO[0] - MOON_FROM[0]) * rise, MOON_FROM[1] + (MOON_TO[1] - MOON_FROM[1]) * rise, MOON_FROM[2] + (MOON_TO[2] - MOON_FROM[2]) * rise);
        /* the disc is all in the shadow from k = 0.68 (the umbra is 2.6 moons wide), so the shadow grows to there over the "growing" words and is
           all red as "Now it's red" is said at 23 s; at k 1 it is only deeper. It slides off again from 34 s (review, 14 December 2026: it was all red by 12 s) */
        const k = t < 34 ? (t < 22 ? 0.2 + 0.48 * Math.max(0, (t - 3) / 19) ** 1.5 : 0.68 + 0.32 * sm((t - 22) / 4)) : 0.68 * (1 - sm((t - 34) / 9));
        moon.material.uniforms.k.value = k;
        moonLight.intensity = 0.35 * (1 - 0.55 * k);
        moonLight.color.setHex(0xc8d4ff).lerp(_red.setHex(0xff6a3c), sm((k - 0.55) / 0.45));   /* the light on the people turns red with the moon */
        moonCrowd(t);
      }
    : null;
  /* The people under the red moon (owner, 27 November 2026: "show persons' reaction to the moon.. some panic"): at the lookout a woman starts back from the
     edge and then runs home; a man drops to his knees; at the red moon two from the village take food and run down the path to the ships (Ferdinand: they
     "came running from all parts loaded with provisions"). Nobody is hurt. Background people, taken over for the scene and given back after it. */
  const _red = new THREE.Color(), _hp = new THREE.Vector3();
  const foodBaskets = [0, 1].map(() => { const b = X.basket(3, 0.22); b.visible = false; b.userData.noRest = true; Q.group.add(dyn(b)); return b; });
  let moonHeld = null;
  const gAt = (x, z) => (Q.groundAt ? Q.groundAt(x, z) : 0);
  const moonCrowd = (t) => {
    if (!night) return;
    if (t < 0) {
      if (moonHeld) for (const r of moonHeld) { r.n.m.position.set(r.home[0], r.home[1], r.home[2]); r.n.x = r.home[0]; r.n.z = r.home[2]; r.n.ground = r.home[1]; r.n.m.userData.ground = r.home[1]; r.n.m.rotation.y = r.home[3]; Q.life.hold(r.n, false); r.n.ctl.play("Idle"); }
      moonHeld = null;
      foodBaskets.forEach((b) => (b.visible = false));
      return;
    }
    if (!moonHeld) {
      const pick = (x, z) => (Q.extras || []).filter((n) => n.m && n.m.visible && !n.m.userData.aboard).sort((a, b) => Math.hypot(a.m.position.x - x, a.m.position.z - z) - Math.hypot(b.m.position.x - x, b.m.position.z - z))[0];
      moonHeld = [[4, -8.8, "lookout"], [-4.2, -8.9, "kneel"], [-3.4, 4.4, "food0"], [-1.6, 4.6, "food1"]].map(([x, z, role]) => ({ n: pick(x, z), role })).filter((r) => r.n);
      for (const r of moonHeld) { const m = r.n.m; r.home = [m.position.x, m.position.y, m.position.z, m.rotation.y]; Q.life.hold(r.n, true); r.clip = ""; }
    }
    const play = (r, clip) => { if (r.clip !== clip) { r.clip = clip; r.n.ctl.play(clip); } };
    const go = (r, from, to, t0, t1) => {   /* along a straight run between t0 and t1, facing the way she goes */
      const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k;
      const y = gAt(x, z);
      r.n.m.position.set(x, y, z);
      r.n.x = x; r.n.z = z; r.n.ground = y; r.n.m.userData.ground = y;   /* the crowd's own record too, or its tick puts them back where they stood */
      if (t > t0 && t < t1) r.n.m.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]);
      return k;
    };
    const faceMoon = (r) => { r.n.m.rotation.y = Math.atan2(230 - r.n.m.position.x, -400 - r.n.m.position.z); };
    for (const r of moonHeld) {
      const h = [r.home[0], r.home[2]];
      if (r.role === "lookout") {
        if (t < 13.2) { faceMoon(r); play(r, t < 12.2 ? "Idle" : "HeadTurn"); go(r, h, h, 0, 1); }
        else if (t < 15) { go(r, h, [h[0] + 0.5, h[1] + 1.4], 13.2, 15); play(r, "Walk"); faceMoon(r); r.n.ctl.cur && (r.n.ctl.cur.timeScale = -1); }   /* steps back from the edge, still staring */
        else if (t < 23.4) { if (r.n.ctl.cur) r.n.ctl.cur.timeScale = 1; go(r, [h[0] + 0.5, h[1] + 1.4], [h[0] + 0.5, h[1] + 1.4], 0, 1); faceMoon(r); play(r, "Shrug"); }
        else { play(r, "Run"); if (go(r, [h[0] + 0.5, h[1] + 1.4], [2.6, 4.2], 23.4, 27.4) >= 1) { play(r, "Idle"); faceMoon(r); } }   /* runs home */
      } else if (r.role === "kneel") {
        if (t < 13) { faceMoon(r); play(r, "Idle"); } else if (t < 22.8) { faceMoon(r); play(r, "LookAround"); } else { faceMoon(r); play(r, "Kneel"); }   /* at the red he goes down on his knees */
      } else {
        const j = r.role === "food0" ? 0 : 1, b = foodBaskets[j], start = 27.6 + j * 0.7;
        if (t < 26) { faceMoon(r); play(r, "Idle"); b.visible = false; }
        else if (t < start) { faceMoon(r); play(r, "HeadTurn"); b.visible = false; }
        else {
          play(r, "Run");
          const mid = [-5.2 + j * 0.8, -9.5], end = [-8.5 + j * 0.8, -19];
          if (t < start + 4) go(r, h, mid, start, start + 4); else go(r, mid, end, start + 4, start + 8);
          const m = r.n.m;   /* the food in a basket on the head, carried with both hands up */
          const head = m.getObjectByName("mixamorigHead");
          if (head) { m.updateMatrixWorld(true); head.getWorldPosition(_hp); Q.group.worldToLocal(_hp); b.position.set(_hp.x, _hp.y + 0.13, _hp.z); } else b.position.set(m.position.x, m.position.y + 1.62, m.position.z);
          b.rotation.y = m.rotation.y; b.visible = true;
        }
      }
    }
  };
  /* the new ship's sails (owner, 29 November 2026: "any sail animation for the cloths?"): before "The new ship lifts its sails." (5 s) the main and fore
     sails are furled up against their yards; on the caption they drop and unfurl from the yard over 2.4 s, then fill, and breathe as she gathers way. The
     mizzen's lateen stays set, as a caravel at anchor often kept it. Each square sail hangs from a pivot at its yard, so it opens downward from there. */
  const setSails = (ship, t) => {
    const S = ship.userData.sails; if (!S) return;
    for (const key of ["main", "fore"]) { const s = S[key]; if (!s.pivot) { const [y, z] = s.yard; s.pivot = new THREE.Group(); s.pivot.position.set(0, y, z); s.mesh.parent.add(s.pivot); s.mesh.position.set(0, -y, -z); s.pivot.add(s.mesh); }
      const open = sm((t - 5.2 - (key === "fore" ? 0.5 : 0)) / 2.4); s.pivot.scale.set(1, 0.06 + 0.94 * open, 0.35 + 0.65 * open); }
    const fill = 0.04 + 0.12 * sm((t - 6.5) / 6);
    S.main.mesh.userData.breathe?.(t, fill, 0); S.fore.mesh.userData.breathe?.(t, fill, 1.3); S.mizzen.mesh.userData.breathe?.(t, fill * 0.8, 2.1);
  };
  /* the ships leave: the new ship sails out of the bay */
  Q.films.leave = (t) => {
    rescue.visible = t >= 0;
    if (t < 0) return;
    for (const sh of ships) sh.userData.manned = false;   /* they are all aboard the new ship now */
    const k = sm((t - 5.5) / 22);
    setSails(rescue, t);
    rescue.position.set(14 + 120 * k, BAY.y + 1.3, -230 - 140 * k);
    rescue.rotation.y = turnTo(Math.PI * 0.55, shipHeading(120, -140), sm((t - 1) / 4.5));   /* swings onto her course at anchor, then sails bow first */
  };
  /* ---- people ---- */
  person(Q, "gran", "gran", 3.1, -0.2, face(3.1, -0.2, 2, -1), { kind: "work", clips: ["Idle", "Talk1"], work: [5, 9], face: [2, -1] });
  person(Q, "cousin", "cousin", -2.6, -8.6, face(-2.6, -8.6, -4, -60), { kind: "watch", at: [-6, -178], idles: ["IdleM"], react: ["Point", "HeadTurn"], every: [5, 9] });
  person(Q, "cacique", "cacique", -1.6, 2.4, face(-1.6, 2.4, 2, -1), { kind: "watch", at: [2, -1], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  person(Q, "runner", "runner", 5.4, -7.6, face(5.4, -7.6, 3, -3), { kind: "watch", at: [3, -3], idles: ["IdleM"], react: ["WipeSweat"], every: [5, 8] });
  if (night) person(Q, "interp", "interp", 0.6, 1.0, face(0.6, 1.0, 2, -1), { kind: "watch", at: [2, -1], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  /* the village: people at work and children at play */
  if (!night) {
    crowd(Q, "xa_woman", 6.0, 1.4, face(6.0, 1.4, 7.2, 4.2), { kind: "work", clips: ["PickUp", "Idle"], work: [5, 9], face: [6.4, 2.0] });
    crowd(Q, "xa_man", -9.0, 3.3, face(-9.0, 3.3, -10.4, 2.0), { kind: "work", clips: ["PickUp", "WipeSweat", "IdleM"], work: [5, 9], face: [-10.4, 2.0] });
    crowd(Q, "xa_woman2", -4.0, 5.0, 0, { kind: "chat", group: "w", at: [-3.6, 5.2], ring: 0.6 });
    crowd(Q, "xa_man2", -3.0, 5.6, 0, { kind: "chat", group: "w" });
    crowd(Q, "xa_girl", 7.6, 1.2, face(7.6, 1.2, 6.0, 1.4), { kind: "watch", at: [6.0, 1.4], react: ["HeadTurn", "Nod", "Point"], every: [4, 8] });   /* she watches her mother at work (she does not run about: the engine's girl-stride fault, docs/TODO.md) */
    crowd(Q, "xa_boy", 2.4, 6.0, 0, { kind: "play", area: [0, 4, 3.4, 9] });   /* clear of the player's start at (4.5, 7.5) */
  } else {
    crowd(Q, "xa_woman", -3.4, 4.4, face(-3.4, 4.4, -2.5, 3.5), { kind: "watch", at: [-2.5, 3.5], react: ["HeadTurn"], every: [6, 10] });
    crowd(Q, "xa_man", -1.6, 4.6, face(-1.6, 4.6, -2.5, 3.5), { kind: "watch", at: [-2.5, 3.5], react: ["HeadTurn"], every: [6, 10] });
    crowd(Q, "xa_woman2", 4.0, -8.8, face(4.0, -8.8, 30, -60), { kind: "watch", at: [260, -400], react: ["Point", "HeadTurn"], every: [5, 9] });
    crowd(Q, "xa_man2", -4.2, -8.9, face(-4.2, -8.9, 30, -60), { kind: "watch", at: [260, -400], react: ["Point"], every: [5, 9] });
  }
  Q.keepOff.push({ at: [2.0, -1.0], r: 1.2 }, { at: [1.0, -0.4], r: 0.9 }, { at: [-3.6, -7.9], r: 0.8 }, { at: [1.2, -10.0], r: 1.2 }, { at: [0, -9.4], r: 0.9 }, { at: [-8.6, -3.0], r: 0.9 });
  placeCrews(Q);
  crewTicker(Q);
  return Q;
}

/* ---------- 2. The shore of St Ann's Bay (Santa Gloria), July 1503 ---------- */
/* A pale beach inside the reef, the two caravels aground side by side (drawn nearer than Ferdinand's "bow-shot", said so in the journal),
   canoes at the water's edge, a stream coming down to the sea at the east end, the hill of Maima behind. */
export const SHIPS = [[-7.6, -34], [-1.0, -34]];
function shore() {
  const Q = base("shore", [-14, -3.4, 15, 9], [6.5, 6.5, 0.35]);
  Q.floor = "sand";
  Q.beds = { sea: 0.08, surf: 0.05, wind: 0.04, bird: 0.1 };
  Q.light = { top: 0x56a0d4, hor: 0xeae6d0, fog: [0xd8e6e6, 200, 1100], sun: [0xfff2d0, 2.6, 30, 60, -40], hemi: [0xffffff, 0x9aa48a, 2.6] };
  Q.view = { pos: [9, 2.4, 7], look: [-4, 1, -30] };
  const SEA = -0.32;
  const sand = std(T.sand([40, 40]), 1);
  ground(Q, sand, 600, 100, 295.5, -0.02);   /* the sand ends at the water's edge; it runs on east along the coast the canoes follow */
  /* the wet sand at the water's edge */
  const wet = plane(300, 2.2, std(T.sand([150, 1]), 1), 0, -0.012, -3.9, Q.group); wet.material = wet.material.clone(); wet.material.color.setHex(0xd2c8b4);   /* the shared sand, a shade darker where it is wet */
  wet.rotation.x = -Math.PI / 2;
  wet.name = "terrain";
  const sea = createSea(Q.group, { kind: "caribbean", y: SEA, at: [80, -120], size: 520, swell: 0.3 });   /* out past where the canoes go east (the film looked past its edge) */
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  Q.walls.push([-40, -40, 40, -3.6, SEA + 0.4]);   /* the sea: nobody walks in, but it is only as high as the swell, so a film camera low over the water is not in a wall (the camera check takes a wall as 3 m tall without this) */
  /* the reef, far out: a line of breaking white */
  const reef = plane(500, 2.5, new THREE.MeshBasicMaterial({ color: 0xf4f4ee, transparent: true, opacity: 0.7, depthWrite: false }), 0, SEA + 0.05, -150, Q.group);
  reef.rotation.x = -Math.PI / 2;
  far(reef);
  /* the stream at the east end, running shallow over the sand to the sea, with a deeper pool by the stones where a gourd can be filled (engine/sea.js) */
  const stream = createStream(Q.group, { points: [[12.9, 10], [12.4, 6.5], [12.75, 3.5], [12.45, 0.5], [12.7, -2.5], [12.5, -5.2]], width: 1.25, y: 0.012, seed: 4, pools: [[12.45, 2.4, 0.38]] });
  Q.tickers.push((t) => stream.tick(t));
  for (let i = 0; i < 6; i++) add(Q, X.M.stone() && mesh(new THREE.DodecahedronGeometry(0.2 + (i % 3) * 0.05, 0), X.M.stone(), 0, 0.06, 0), 11.6 + (i % 2) * 2.0, -1 + i * 1.6);
  /* the hill of Maima behind, the woods along the back of the beach */
  ranges(Q, { centre: Math.PI / 2, spread: 2.8, y: 0, seed: 4, green: 0x4f7a40, haze: 0xcfd8d0, layers: [{ r: 40, base: 6, amp: 10, k: 0.2 }, { r: 90, base: 24, amp: 30, k: 0.45 }, { r: 200, base: 60, amp: 80, k: 0.75 }] });
  /* the two points of the bay across the water: wooded headlands that rise from the sea and slope back down into it (owner, 29 November 2026: a flat-topped
     block with a cliff at each end, "this shape in the background is what i dont like"). Wider arcs, long sloping ends, a little more haze. */
  ranges(Q, { centre: -Math.PI / 2 - 1.0, spread: 0.85, y: SEA, seed: 3, green: SEA_GREEN, haze: 0xcfd8d0, ends: 0.48, layers: [{ r: 260, base: 0, amp: 30, k: 0.36 }] });
  ranges(Q, { centre: -Math.PI / 2 + 1.05, spread: 0.85, y: SEA, seed: 5, green: SEA_GREEN, haze: 0xcfd8d0, ends: 0.48, layers: [{ r: 280, base: 0, amp: 34, k: 0.4 }] });
  woods(Q, [[-13, 11, "palm"], [-8, 12.5, "palm"], [-3, 11.5, "tree"], [2, 12.6, "palm"], [7, 11.4, "palm"], [11, 12.2, "tree"], [15, 10.5, "palm"], [-15.5, 6, "palm"], [16.5, 4, "tree"], [-11, 10.2, "bush"], [5, 10.4, "bush"], [15.4, 9.2, "bush"]], 6);   /* the last bush stood where a villager watches (audit, 26 November 2026) */
  /* the coast to the east, along the canoes' way (owner, 29 November 2026: "the environment when the paddles sail east looks dull and uninspiring"):
     the beach runs on, palms and trees along its top, the woods thickening up toward the hills (Ferdinand: they went along the coast to its east end) */
  { const r = rng(41), pts = []; for (let x = 22; x < 240; x += 4.5 + r() * 3) { pts.push([x, 9 + r() * 6, r() < 0.62 ? "palm" : "tree"]); if (r() < 0.55) pts.push([x + 2, 16 + r() * 8, "tree"]); if (r() < 0.4) pts.push([x + 1, 8 + r() * 2, "bush"]); } woods(Q, pts, 42); }
  Q.walls.push([-40, 9.6, 40, 40]);
  /* the two caravels aground, bows to the beach, side by side; the water nearly to their decks */
  const ships = wrecks(Q, [(SHIPS[0][0] + SHIPS[1][0]) / 2, SHIPS[0][1]], SEA + 0.45, Math.PI - 0.35);
  for (const sh of ships) shipWater(Q, sh, { water: SEA, sea });
  /* a few sailors aboard. The canoe trades alongside the wreck nearer the beach, on the side that faces the beach, at the open gap between the
     deck sheds by the mainmast, where two sailors stand at the rail (one points, one talks the trade); one more amidships, and two on the other wreck.
     (Before, the canoe went to a spot 7 m off La Capitana and the sailors stood on the far ship: owner, 26 November 2026.) */
  const beachAt = new THREE.Vector3(3.2, SEA, -3.3);
  ships.forEach((sh) => sh.updateMatrixWorld(true));
  const [near, other] = ships.slice().sort((a, b) => a.position.distanceTo(beachAt) - b.position.distanceTo(beachAt));
  const side = Math.sign(near.worldToLocal(beachAt.clone()).x) || 1, out = -side * Math.PI / 2, NF = near.userData.F;
  const TP = (() => { const v = new THREE.Vector3(side * (NF.half(0.52) + 0.9), 0, NF.z(0.52)).applyMatrix4(near.matrixWorld); return [v.x, v.z]; })();   /* the trading canoe's spot, alongside */
  const tradeHeading = near.rotation.y + Math.PI / 2;   /* alongside: the canoe lies parallel to the ship, bow toward her bow (the ship's bow is -z, a canoe's +x) */
  deckCrew(Q, near, [[0.53, side, out, "Point"], [0.5, side, out, "TalkM1"], [0.4, 0, 0.5, "IdleM"]]);
  {
    other.updateMatrixWorld(true);
    const os = Math.sign(other.worldToLocal(beachAt.clone()).x) || 1;
    deckCrew(Q, other, [[0.52, os, -os * Math.PI / 2, "LookAround"], [0.815, 0, 0, "IdleM"]]);
  }
  /* the trading canoe at the water's edge (chapter 2), and the two big canoes (chapter 3) */
  const tradeCanoe = add(Q, dyn(X.canoe(5.2, { beam: 1.0, depth: 0.5 })), 3.2, -3.3, -0.1, Math.PI / 2 + 0.05);
  crew(Q, tradeCanoe, [[tradeCanoe.userData.seatBoxes[0][0] + 0.06, 0, false, 0]], { taino: ["xa_cousin"], who: "Cousin" });   /* sat on the stern seat board, his legs forward into the open middle (owner, 26 November 2026: first his feet went through the seat, then he sat on nothing) */   /* Cousin paddles the bread out (his story body stays on the beach, hidden while the scene runs) */
  floatBoat(Q, tradeCanoe, { water: SEA, sea, ground: -0.1, edge: -4.6 });
  tradeCanoe.userData.floor = 0.2;   /* this smaller dugout is shallower: kneeling lower, his shins came through its bottom */
  const bigA = add(Q, bigCanoe(12, 2.0, canoeSlots(12)), -1.4, -6.1, -0.12, Math.PI / 2 - 0.04),
    bigB = add(Q, bigCanoe(12, 2.0, canoeSlots(12)), 4.0, -6.5, -0.12, Math.PI / 2 + 0.03);   /* the longer canoes lie further down the beach, so their sterns stay where the old ones' did */
  floatBoat(Q, bigA, { water: SEA, sea, edge: -4.6, ground: -0.1 });
  floatBoat(Q, bigB, { water: SEA, sea, edge: -4.6, ground: -0.1 });
  for (const c of [bigA, bigB]) crew(Q, c, seated(c, canoeSlots(12)));   /* six Spaniards and ten paddlers in each (Ferdinand) */
  Q.walls.push([0.5, -3.9, 5.9, -2.75]);
  /* the ship's boat that brought Mendez and the interpreter ashore */
  const boat = rowBoat({ L: 4.6, beam: 1.5, depth: 0.6, wood: std(T.plank([118, 96, 72], 6, [1, 1])), timber: std(T.plank([92, 72, 52], 1, [1, 1])), oars: "shipped", rudder: false });
  add(Q, dyn(boat), -6.4, -3.6, -0.1, Math.PI / 2 + 0.2);
  Q.walls.push([-8.8, -4.3, -4.0, -2.9]);
  /* the hawk's bell and beads, laid on a cotton cloth on the sand (chapter 2, after the trade) */
  const gift = grp();
  box(0.6, 0.006, 0.45, X.M.cotton(), 0, 0.003, 0, gift);
  const bell = mesh(new THREE.SphereGeometry(0.03, 12, 8), solid(0xc8a24a, 0.3, 0.9), 0, 0.03, 0, gift);
  box(0.05, 0.002, 0.004, solid(0x2a2010, 0.6), 0, 0, -0.029, bell);   /* the bell's slit moves with it */
  for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.008, 6, 4), solid(i % 2 ? 0xd8322a : 0xe8c02a, 0.2), 0.08 + (i % 5) * 0.022, 0.008, -0.05 + Math.floor(i / 5) * 0.03, gift);
  add(Q, dyn(gift), 4.5, 0.5, 0, 0.2);   /* up the beach from the trading canoe, whose stern lay beside the old spot and hid the bell in its close-up (owner, 27 November 2026: "there is no bell to be seen") */
  gift.visible = false;
  let shoreStage = 0;   /* the stage Q.enter last saw */
  Q.reveal.bell = (k) => {
    k = Math.min(1, +k);
    gift.visible = k > 0 || (shoreStage >= 24 && shoreStage < 30);   /* the trinkets are not there until the trade has happened (owner, 27 November 2026) */
    const e = sm(k);
    /* shaken: it hops and rattles on the cloth, then settles back down (it ended in the air: audit, 26 November 2026) */
    bell.position.y = 0.03 + Math.abs(Math.sin(e * Math.PI * 4)) * 0.06 * (1 - e);
    bell.position.x = Math.sin(e * 40) * 0.012 * (1 - e);
  };
  /* Filling the calabash at the stream (owner, 27 November 2026: "the fill the water task makes no sense, you just pick up the jug and carry it over"): a
     close-up as it is picked up, tipped on its side with its mouth under the water, held while the water runs in and rings spread on the stream, and set
     back upright on the bank, dripping, before you carry it to Cousin. */
  const ripples = [0, 1].map(() => { const r = mesh(new THREE.RingGeometry(0.1, 0.106, 32), new THREE.MeshBasicMaterial({ color: 0xe8f4f4, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, Q.group); r.rotation.x = -Math.PI / 2; r.visible = false; r.userData.noAudit = true; return dyn(r); });
  const drops = [0, 1, 2].map(() => { const d = mesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: 0xd8eef0, transparent: true, opacity: 0.85 }), 0, 0, 0, Q.group); d.visible = false; d.userData.noAudit = true; return dyn(d); });
  /* a deeper pool in the stream where it runs past the stones, where a gourd can go under (the stream itself is only a skin of water over the sand) */
  const cord = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 5), SM_CORD, 0, 0, 0, Q.group);   /* the gourd's cord, held by you above the picture */
  cord.visible = false; cord.userData.noAudit = true; dyn(cord);
  const _nk = new THREE.Vector3(), _top = new THREE.Vector3();
  Q.reveal.fillCalabash = (k) => {
    k = Math.min(1, Math.max(0, +k));
    const o = Q.items.calabash, st = Q.itemStarts && Q.itemStarts.calabash;
    if (!o || !st || o.parent !== Q.group) return;
    const [x0, y0, z0] = st.at, wx = 12.45, wy = 0.012;   /* the pool */
    const lift = sm(k / 0.22), dip = sm((k - 0.22) / 0.25), up = sm((k - 0.78) / 0.22);
    const hx = x0 + (wx - x0) * dip, hy = y0 + 0.3 * lift + (-0.09 - 0.3) * dip, hr = -0.7 * dip;   /* lifted on its cord, then lowered half under in the pool, tipped so the water runs in */
    o.position.set(hx + (x0 - hx) * up, hy + (y0 - hy) * up, z0);   /* and set back upright where it stood */
    o.rotation.set(0, st.ry || 0, hr * (1 - up));
    if (o.children[2]) o.children[2].visible = !(k > 0.18 && k < 0.88);   /* the corn-husk stopper out while it fills */
    o.updateMatrixWorld(true);
    _nk.set(0, 0.27, 0).applyMatrix4(o.matrixWorld); Q.group.worldToLocal(_nk); _top.copy(_nk).add(new THREE.Vector3(-0.25, 1.4, 0.3));
    cord.visible = k > 0.02 && k < 0.98;
    cord.position.copy(_nk).add(_top).multiplyScalar(0.5); cord.scale.set(1, _nk.distanceTo(_top), 1);
    cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _top.clone().sub(_nk).normalize());
    const inWater = k > 0.45 && k < 0.8, rk = (k - 0.45) / 0.35;
    ripples.forEach((r, i) => { const t = (rk + i * 0.5) % 1; r.visible = inWater; r.position.set(wx, wy + 0.004, z0); r.scale.setScalar(1 + t * 2.4); r.material.opacity = 0.45 * (1 - t); });
    drops.forEach((d, i) => { const t = ((k - 0.8) / 0.2 * 1.6 + i * 0.33) % 1; d.visible = k > 0.8 && k < 1; d.position.set(x0 + 0.02 - i * 0.03, 0.2 - t * 0.19, z0 + 0.02 * i); });
  };
  Q.lookViews = {};
  /* every frame: the basket of bread went out to the ships in chapter 2 (it was left hanging at the trade canoe's old height after the canoe had gone),
     and once Cousin has the calabash it lies on the floor of his canoe and goes where she goes (it was left in the air on the beach, sunk into her wood:
     owner, 29 November 2026) */
  let calLocal = null;
  (Q.posers ||= []).push(() => {
    const B = Q.items.basket; if (B && shoreStage >= 23) B.visible = false;
    const C = Q.items.calabash; if (!C) return;
    if (shoreStage >= 33) {
      if (!calLocal) { bigA.updateMatrixWorld(true); calLocal = bigA.worldToLocal(new THREE.Vector3(-0.9, 0, -2.7)); calLocal.z = Math.max(-0.35, Math.min(0.35, calLocal.z)); calLocal.y = (bigA.userData.bottom ?? 0.08) + 0.005; }
      if (C.parent !== bigA) bigA.add(C);
      C.position.copy(calLocal); C.rotation.set(0, 0.6, 0); C.visible = true;
    } else if (C.parent === bigA) Q.group.add(C);
  });
  Q.enter = (stage) => {
    shoreStage = stage;
    gift.visible = stage >= 24 && stage < 30;
    if (Q.items.basket && Q.items.basket.parent === Q.group) Q.items.basket.visible = stage < 23;   /* the bread went out to the ships in the trade scene (it lay on the beach for the rest of the chapter before) */
    tradeCanoe.visible = stage < 30;
    bigA.visible = bigB.visible = stage >= 30;
    bigA.userData.afloat = bigB.userData.afloat = 0;   /* drawn up on the sand until the scene pushes them off */
    tradeCanoe.position.set(3.2, -0.1, -3.3);
    tradeCanoe.rotation.y = Math.PI / 2 + 0.05;
    for (const c of [bigA, bigB]) c.userData.manned = false;
    if (stage < 30) {
      stand(Q, "cousin", stage >= 24 ? 1.8 : 1.4, stage >= 24 ? -1.2 : -2.0, 3.2, -3.2);
      stand(Q, "interp", -3.4, 1.6, 2, -1);
      stand(Q, "mendez", -4.9, 0.5, 2, -1);
    } else {
      stand(Q, "cousin", -0.6, -2.4, -1, -4.6);
      stand(Q, "gran", 1.4, 0.8, -0.6, -2.4);
    }
  };
  /* the trade: Cousin paddles the canoe out to the ships' side and back */
  const tradeBasket = X.basket(4, 0.3);   /* the bread Cousin took out to the ships, in the bottom of his canoe, ahead of him */
  tradeBasket.position.set(0.55, (tradeCanoe.userData.bottom ?? 0.05) + 0.01, 0);
  tradeBasket.visible = false;
  tradeCanoe.add(tradeBasket);
  const deckBasket = X.basket(4, 0.3);
  deckBasket.position.set(2.0, 0.93, -31.42);   /* up on the rail between the two sailors, just handed up */
  deckBasket.visible = false;
  deckBasket.userData.noRest = true;   /* on the deck only in the scene (the rest check looks at the place between scenes) */
  Q.group.add(dyn(deckBasket));
  const tradeHold = filmHold(Q, ["cousin"], (t, [cousin]) => {
    const out = sm((t - 3) / 8.6), back = sm((t - 23) / 4.5), k = out - back;   /* there by 11.6 s, then still; home again by 27.5 s */
    tradeCanoe.userData.manned = t >= 0 && t <= 27;   /* he is in the canoe from the first frame and pushes off with his paddle (the people appeared in an empty canoe: owner, 27 November 2026) */
    tradeCanoe.userData.ashore = t < 3;   /* alongside the ship he stops paddling and holds the paddle up while the trade is made (owner, 27 November 2026: "he is still rowing") */
    tradeCanoe.userData.reverse = (t >= 10.4 && t < 12.3) || t >= 23;   /* he back-paddles to stop beside the ship, and again to back away home: the canoe never spins round (owner, 27 November 2026: "when he sails up the boat spins around (into the ship) can you make him row backwards so it doesn't have to turn?") */
    tradeCanoe.userData.backing = t >= 23;   /* moving stern first: the course audit expects the stern, not the bow, to lead */
    tradeCanoe.userData.stow = t >= 13 && t < 22.6;   /* paddle down while he trades */
    tradeBasket.visible = t >= 0 && t < 18.5;
    if (t >= 0 && Q.items.basket && Q.items.basket.parent === Q.group) Q.items.basket.visible = false;   /* the bread is in the canoe now, not also on the beach */   /* the basket of bread rides out in the canoe; the scene cuts to the deck as it is handed up (owner, 27 November 2026: "the handover of goods.. if we can't show it switch the camera angle") */
    deckBasket.visible = t >= 18.5 && t < 27;   /* and there it is, up on the rail between the sailors */
    tradeCanoe.position.set(3.2 + (TP[0] - 3.2) * k, -0.1, -3.3 + (TP[1] + 3.3) * k);   /* out to the wreck's side, where the sailors stand at the rail */
    /* Out bow first; in the last stretch the bow eases a few degrees round until she lies along the wreck, still bow to the sea (the wreck lies along the
       way out, so no turn of more than about 30 degrees is needed); then home stern first, the bow still to the sea, as she lay on the beach. */
    const beached = Math.PI / 2 + 0.05, out1 = canoeHeading(TP[0] - 3.2, TP[1] + 3.3), par = tradeHeading + Math.PI;
    tradeCanoe.rotation.y = t < 10 ? turnTo(beached, out1, sm((t - 3) / 1.5)) : t < 23 ? turnTo(out1, par, sm((t - 10) / 2.2)) : turnTo(par, beached, sm((t - 23) / 4.5));
    if (cousin) cousin.m.visible = t < 0 || t > 27.5;
  });
  Q.films.trade = (t) => tradeHold(t);   /* the sailors who trade stand at the Santiago's rail (deckCrew, above) */
  /* the canoes set off: crews aboard, along the coast to the east */
  const departHold = filmHold(Q, ["cousin"]);
  Q.films.depart = (t) => {
    departHold(t);
    const cousin = Q.people.find((n) => n.id === "cousin");
    if (t < 0) {
      bigA.position.set(-1.4, -0.12, -6.1);
      bigB.position.set(4.0, -0.12, -6.5);
      bigA.rotation.y = Math.PI / 2 - 0.04;
      bigB.rotation.y = Math.PI / 2 + 0.03;
      for (const c of [bigA, bigB]) { c.userData.manned = false; c.userData.afloat = 0; }
      return;
    }
    if (cousin) cousin.m.visible = false;   /* he is one of the paddlers (his own body stood up in the canoe among them) */
    // Already afloat in two lanes. Keep the camera and both crews at
    // paddling speed throughout the shot, including the cuts at 4 and 9 s.
    for (const [i, c] of [bigA, bigB].entries()) {
      c.userData.manned = true;
      c.userData.ashore = false;
      c.userData.afloat = 1;
      c.position.set((i ? 10 : 3) + 2.6 * t, -0.12, (i ? -19 : -12) - 0.32 * t);
      c.rotation.y = canoeHeading(2.6, -0.32);
    }
  };
  /* ---- people ---- */
  person(Q, "cousin", "cousin", 1.4, -2.0, face(1.4, -2.0, 3.2, -3.2), { kind: "watch", at: [3.2, -3.2], idles: ["IdleM"], react: ["HeadTurn", "Point"], every: [5, 9] });
  person(Q, "interp", "interp", -3.4, 1.6, face(-3.4, 1.6, 2, -1), { kind: "watch", at: [2, -1], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "mendez", "mendez", -4.9, 0.5, face(-4.9, 0.5, 2, -1), { kind: "watch", at: [2, -1], idles: ["IdleM"], react: ["HeadTurn", "LookAround"], every: [6, 10] });
  person(Q, "gran", "gran", 1.4, 0.8, face(1.4, 0.8, -0.6, -2.4), { kind: "watch", at: [-0.6, -2.4], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10] });
  crowd(Q, "xa_sailor", -7.6, -1.6, face(-7.6, -1.6, -6.4, -3.6), { kind: "watch", at: [-6.4, -3.6], react: ["HeadTurn", "Shrug"], every: [6, 9] });
  crowd(Q, "xa_man", 8.4, 1.0, face(8.4, 1.0, 3, -3), { kind: "chat", group: "b", at: [8.8, 1.2], ring: 0.6 });
  crowd(Q, "xa_woman", 9.2, 1.4, 0, { kind: "chat", group: "b" });
  crowd(Q, "xa_boy", 6.0, 3.0, 0, { kind: "play", area: [4, 2, 10, 7] });
  Q.keepOff.push({ at: [3.2, -1.6], r: 0.9 }, { at: [7.2, 3.0], r: 0.8 }, { at: [11.6, 2.6], r: 0.8 }, { at: [-0.4, -1.4], r: 0.8 }, { at: [4.3, 1.3], r: 0.8 });
  placeCrews(Q);
  crewTicker(Q);
  return Q;
}

/* ---------- 3. The open sea, the second night of the crossing (a camera scene only) ---------- */
function crossing() {
  const Q = base("crossing", [-8, -8, 8, 13], [6, 12, 0]);   /* the view after the film is the film's last shot, from behind the stern (it stood in the canoe looking back at the paddlers' faces, so they seemed to paddle backwards: owner, 30 November 2026) */   /* a camera scene: the wider floor only gives the hidden crew room to stand (sixteen spots did not fit in 6 m) */
  Q.floor = "wood";
  Q.beds = { sea: 0.1, wind: 0.05 };
  Q.light = { top: 0x0b1424, hor: 0x283048, stars: 1, moon: 0, fog: [0x101826, 80, 1600], sun: [0xb8c8ff, 0.6, 40, 50, -200], hemi: [0x5a6a90, 0x1a1a22, 0.9], fill: 1.0 };
  Q.view = { pos: [6, 2, 12], look: [0, 3, -300] };
  const sea = createSea(Q.group, { kind: "caribbean", y: -0.3, at: [0, -60], size: 260, swell: 0.6 });
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  const c = add(Q, bigCanoe(12, 2.0, canoeSlots(12)), 0, 3.5, -0.2, Math.PI / 2 + 0.1);   /* her stern stays just clear of the camera that looks along her from behind (content.js, crossing) */
  c.userData.manned = true;
  floatBoat(Q, c, { water: -0.3, sea, bob: 0.05, foam: 0x55607a });   /* night: dim foam */
  crew(Q, c, seated(c, canoeSlots(12)));
  Q.tickers.push((t) => {
    c.position.y = -0.2 + Math.sin(t * 0.9) * 0.05;
    c.rotation.z = Math.sin(t * 0.7) * 0.03;
  });
  const isle = add(Q, far(X.navassa()), 0, -600, -0.4, 0);
  const moon = X.eclipseMoon(16);
  moon.material.uniforms.k.value = 0;
  moon.position.set(0, -6, -900);
  Q.group.add(moon);
  Q.films.crossing = (t) => {
    if (t < 0) {
      moon.position.set(0, -6, -900);
      return;
    }
    /* the moon comes up from behind the island ("a little island covered her in the nature of an eclipse") */
    const k = sm((t - 11) / 12);
    moon.position.set(0, -6 + k * 40, -900);
  };
  void isle;
  placeCrews(Q);
  crewTicker(Q);
  return Q;
}

/* ---------- 4. Seville Heritage Park, 2026 ---------- */
/* A general picture (to check against the park's real layout): mown grass and old trees on the hill, a model Taino house, a heritage sign,
   the low stone footings of the Spanish town, and the bay below. */
function today() {
  const Q = base("today", [-12, -9, 12, 10], [3.5, 7.5, 0.5]);
  Q.floor = "grass";
  Q.beds = { wind: 0.05, bird: 0.08, crowd: 0.02 };
  Q.light = { top: 0x5aa2d6, hor: 0xe6eadc, fog: [0xd6e2e2, 180, 1100], sun: [0xfff4dc, 2.5, -30, 60, -10], hemi: [0xffffff, 0x8a9a70, 2.6] };
  Q.view = { pos: [6, 2.4, 8], look: [-6, 0, -20] };
  {   /* the lawn: it ends at its brow 12.5 m north of the path's end, where the land falls away to the bay (the drop below), so the sea shows over
         it, the view the Great House was set high for (owner, 16 December 2026: the flat lawn ran to the sky and hid it) */
    const lawn = plane(300, 162.5, std(T.grass([50, 27], [92, 134, 62]), 1), 0, -0.02, 68.75, Q.group);
    lawn.rotation.x = -Math.PI / 2;
    lawn.name = "terrain";
  }
  /* a gravel path */
  const path = plane(2.2, 20, std(X.earthTex([2, 12], [196, 184, 158]), 1), 1.5, 0.006, 0, Q.group);
  path.rotation.x = -Math.PI / 2;
  path.name = "terrain";
  /* the replica Taino houses: three round houses with cone roofs among the trees, a little sign on a post in front (owner's photographs of the park,
     26 November 2026; the Jamaica Observer, 18 July 2010, describes huts for a family and a kitchen) */
  add(Q, X.replicaHut(2.0, { seed: 9, h: 2.0 }), -6.0, -4.0, 0, 0);
  wall(Q, -6.0, -4.0, 3.6, 3.6);
  add(Q, X.replicaHut(1.5, { seed: 10 }), -9.6, -1.2, 0, 0.4);
  wall(Q, -9.6, -1.2, 2.4, 2.4);
  add(Q, X.replicaHut(1.4, { seed: 11, window: false }), -9.4, -6.4, 0, -0.3);
  wall(Q, -9.4, -6.4, 2.2, 2.2);
  /* the open kitchen beside the houses: a lean-to of thatch on four poles (the Jamaica Observer, 18 July 2010: "A replica of the Taino kitchen (left) and hut";
     a photograph of 2008, jamaicatravelandculture.com) */
  {
    const k = grp(), poleM = X.M.pole(), hi = 2.2, lo = 1.4, dz = 1.6, tilt = Math.atan2(hi - lo, dz);
    for (const [x, z, h] of [[-1.1, -dz / 2, hi], [1.1, -dz / 2, hi], [-1.1, dz / 2, lo], [1.1, dz / 2, lo]]) cyl(0.05, 0.06, h, poleM, x, h / 2, z, k, 6);
    for (const [z, h] of [[-dz / 2, hi], [dz / 2, lo]]) box(2.5, 0.08, 0.08, poleM, 0, h, z, k);   /* a beam across the top of each pair of posts */
    /* the roof: one sheet of thatch shaped like the round houses' roofs (xaymaca.js replicaHut): a soft mound, the eaves and sides hanging ragged
       (owner, 14 December 2026: a thin flat board read as a sheet of board). High at the back posts, low at the front, resting on both beams. */
    const L = Math.hypot(dz, hi - lo) + 0.6, W = 2.9, rr = rng(23), geo = new THREE.PlaneGeometry(W, L, 14, 8).rotateX(-Math.PI / 2), pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), z = pp.getZ(i), u = x / W + 0.5, v = z / L + 0.5;
      let y = 0.12 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.15)) + (rr() - 0.5) * 0.025;   /* a soft mound of thatch */
      if (v > 0.99) y -= 0.08 + rr() * 0.26;   /* the ragged hem along the low eaves */
      else if (u < 0.01 || u > 0.99) y -= 0.04 + rr() * 0.14;   /* the sides hang a little too */
      pp.setY(i, y);
    }
    geo.computeVertexNormals();
    const roof = mesh(geo, X.replicaThatch(), 0, (hi + lo) / 2 + 0.06, 0, k);
    roof.rotation.x = tilt;
    add(Q, k, -7.4, 1.8, 0, 0.5);
    wall(Q, -7.4, 1.8, 2.4, 2.0);
  }
  {
    const post = grp();
    box(0.06, 1.0, 0.06, solid(0x4a3020, 0.9), 0, 0.5, 0, post);
    box(0.5, 0.34, 0.04, solid(0x5a3a22, 0.8), 0, 1.05, 0, post);
    const t = P.label("Taino house", 0.46, 0.12, "#f0e8d0", "#3a2a1a");
    t.position.set(0, 1.07, 0.022);
    post.add(t);
    add(Q, post, -4.2, -1.9, 0, 0.9);
    wall(Q, -4.2, -1.9, 0.3, 0.3);
  }
  /* the two replica houses of the enslaved Africans of the Seville estate, built by the Ghanaian Army Engineer Corps in March 2026 (their panel, a visitor's
     photograph, 26 November 2026: "Walls made of wattle and daub", "Thatched palm roofs", "Usually, one doorway and one window") */
  for (const [x, z, ry] of [[8.4, -6.8, -0.4], [11.2, -1.2, -0.9]]) {
    add(Q, X.africanHouse(), x, z, 0, ry);
    wall(Q, x, z, 3.4, 3.4);
  }
  /* the Great House on its rise behind the lawn, the flag before it, and the entrance sign by the path */
  const gh = add(Q, X.greatHouse(), 1.5, 30, 0.6, Math.PI);
  wall(Q, 1.5, 30, 26, 18);
  add(Q, X.flagpole(), 7.5, 19.5, 0, 0);
  add(Q, X.parkSign(), -2.8, 10.8, 0, Math.PI);
  wall(Q, -2.8, 10.8, 5, 1.2);
  /* the storyboard by the path: the Great House museum's panel "The Legacy of the Taino", with its own title, opening words and headings (from a visitor's
     photograph the owner found in the park's Google reviews, 26 November 2026). In the park it hangs inside the museum; here it stands by the path so the
     player can read it (said so in docs/games/xaymaca.md). */
  const sign = grp();
  {
    const face = cv(640, 800, (x, w, h) => {
      /* the museum's panel "The Legacy of the Taino": a dark brown band with the title, a pale body, its own headings and a picture of round houses */
      x.fillStyle = "#e6dcc0"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#4a2e1e"; x.fillRect(0, 0, w, h * 0.12);
      x.fillStyle = "#f6efe0"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 46px Georgia, serif";
      x.fillText("THE LEGACY OF THE TA\u00cdNO", w / 2, h * 0.062, w * 0.94);
      x.fillStyle = "#2a2018"; x.textAlign = "left";
      x.font = "bold 27px Georgia, serif";
      ["The Ta\u00edno have left their", "imprint on Jamaica today", "in many ways, including:"].forEach((t, i) => x.fillText(t, w * 0.06, h * (0.17 + i * 0.045), w * 0.9));
      const heads = ["Settlement patterns", "Architecture", "Technology", "The Introduction of Plants", "Food Procurement, Processing and Preparation"];
      heads.forEach((t, i) => {
        const y = h * (0.35 + i * 0.12);
        x.font = "bold 25px Georgia, serif"; x.fillStyle = "#2a2018"; x.fillText(t, w * 0.06, y, w * 0.52);
        x.fillStyle = "rgba(42,32,24,.45)";
        for (let k = 0; k < 3; k++) x.fillRect(w * 0.06, y + 22 + k * 13, w * (0.5 - k * 0.07), 5);   /* the small print, too fine to read at a distance */
      });
      /* the picture of round houses, on the right */
      x.fillStyle = "#cfc4a6"; x.fillRect(w * 0.62, h * 0.33, w * 0.33, h * 0.24);
      x.fillStyle = "#7d8a5a"; x.fillRect(w * 0.62, h * 0.49, w * 0.33, h * 0.08);
      for (const [cx, s] of [[0.7, 1], [0.86, 0.8]]) {
        x.fillStyle = "#8a7448"; x.beginPath(); x.moveTo(w * cx, h * 0.38); x.lineTo(w * (cx + 0.07 * s), h * 0.45); x.lineTo(w * (cx - 0.07 * s), h * 0.45); x.fill();
        x.fillStyle = "#a8946a"; x.fillRect(w * (cx - 0.055 * s), h * 0.45, w * 0.11 * s, h * 0.05);
      }
    });
    const panelM = new THREE.MeshStandardMaterial({ map: face, roughness: 0.8 }), back = solid(0xe8e4dc, 0.8);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.125, 0.04), [back, back, back, back, panelM, back]);
    panel.position.set(0, 1.35, 0.03);
    sign.add(panel);
    box(0.07, 1.85, 0.07, solid(0x3a3a3a, 0.6), 0, 0.925, -0.06, sign);   /* the post, behind the panel */
  }
  add(Q, sign, 4.0, -6.2, 0, 0);
  wall(Q, 4.0, -6.2, 0.9, 0.3);
  /* (three plain stone blocks stood on the lawn here, from no source: removed at the owner's word, 16 December 2026) */
  /* the bay below, the trees round the lawn */
  const sea = createSea(Q.group, { kind: "caribbean", y: -40, at: [0, -260], size: 200, swell: 0.3 });
  Q.tickers.push((t) => sea.tick && sea.tick(t));
  const drop = plane(400, 200, std(T.grass([60, 30], [74, 108, 50]), 1), 0, -20, -110, Q.group);
  drop.rotation.x = -Math.PI / 2 - 0.2;
  far(drop);
  ranges(Q, { centre: Math.PI / 2, spread: 2.6, y: 0, seed: 8, green: 0x4f7a40, haze: 0xc8d4cc, layers: [{ r: 120, base: 10, amp: 30, k: 0.35 }, { r: 260, base: 50, amp: 80, k: 0.7 }] });
  Q.group.add(hillRange({ radius: 120, depth: 80, height: 34, seed: 17, tone: [0.17, 0.34, 0.18], shape: (x, z) => (z + 0.15) * 3.5, y: -1, sink: -80 }));   /* the wooded hills of St Ann close behind the park, inland to the south; the sea side (north) stays open (owner, 16 December 2026) */
  woods(Q, [[-12.2, -9, "tree", 1.3], [-11.5, 3, "tree", 1.4], [12.6, -6.6, "palm"], [11, 9.5, "tree", 1.3], [-6, 9.6, "palm"], [-3.6, -9.8, "palm"], [-11.6, 8.5, "bush"]], 8);
  for (const [x, z] of [[-12.2, -9], [-11.5, 3], [12.6, -6.6], [11, 9.5], [-6, 9.6], [-3.6, -9.8]]) wall(Q, x, z, 0.9, 0.9);
  {   /* the trees of the coast along the lawn's brow and down the slope to the bay: almond, coconut palms and big shade trees (guango), all at home on
         this coast. Thick at the two ends, in clumps lower down, open in the middle so the bay shows. The slope's height at z (the drop: y -0.1 at z -12,
         falling 0.2 m a metre). */
    const slopeY = (z) => (z >= -12 ? 0 : -0.1 + (z + 12) * 0.203);
    const r = rng(41), coast = [];
    for (const [x0, x1, z0, z1, n] of [[-60, -16, -13, -22, 9], [16, 60, -13, -22, 9], [-14, 14, -30, -46, 4], [-70, 70, -50, -90, 14]])
      for (let i = 0; i < n; i++) coast.push([x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), r()]);
    for (const [x, z, k] of coast) {
      const o = k < 0.4 ? palm(6 + r() * 3, (x * 7) | 0) : tree(5 + r() * 3.5, (z * 3) | 0, r() * 0.4);
      if (k >= 0.4) o.scale.setScalar(1.1 + r() * 0.5);
      add(Q, o, x, z, slopeY(z) - 0.1, r() * 6);
    }
  }
  /* small signs of life (owner, 16 December 2026): two fishing canoes out on the bay, painted as St Ann's Bay's are, rocking on the swell; sea birds
     over the coast trees; and, far off on the lawn, a visitor at the brow looking out to sea and a girl near the Great House steps. The park's only
     present-day bodies are the visitor and his daughter, so these two are copies of them, seen too far off to tell (said so in docs/games/xaymaca.md). */
  {
    const boats = [];
    for (const [x, z, ry, col] of [[-26, -250, 0.5, 0x2f6fa8], [38, -290, -0.3, 0xd8c24a]]) {
      const c = dugOut({ L: 7, beam: 1.4, depth: 0.6, gear: false, wood: new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, vertexColors: true }) });
      add(Q, dyn(far(c)), x, z, -39.9, ry);
      boats.push(c);
    }
    Q.tickers.push((t) => boats.forEach((c, i) => { c.position.y = -39.9 + 0.12 * Math.sin(t * 0.9 + i * 2.1); c.rotation.z = 0.05 * Math.sin(t * 0.7 + i); }));
    Q.tickers.push(gulls(Q.group, 6, [4, -40], 12, 26, 7));
  }
  crowd(Q, "xa_visitor", 22, -10.6, face(22, -10.6, 22, -60), { kind: "watch", at: [22, -60], idles: ["IdleM"], react: ["HeadTurn"], every: [7, 12] }, { raw: true });
  crowd(Q, "xa_girl", -9, 21, 0, { kind: "wander", area: [-12, 18.5, -5, 23], pause: [3, 7] });
  Q.lookViews = {};
  Q.enter = () => {};
  person(Q, "guide", "guide", 0.6, 1.6, face(0.6, 1.6, 3.5, 6), { kind: "watch", at: [3.5, 6], idles: ["Idle"], react: ["Point", "Talk1"], every: [6, 10] });
  /* a visitor and his daughter look at the round house from its south side, off the line from the path to the house: at (-2.6, -1.6) he stood right in
     front of the house close-up's camera (owner, 29 November 2026: "this man is blocking the house view") */
  crowd(Q, "xa_visitor", -3.7, -6.0, face(-3.7, -6.0, -6, -4), { kind: "watch", at: [-6, -4], react: ["Point", "HeadTurn"], every: [5, 9] }, { raw: true });   /* the full body (the crowd copy merges the cap into one material, so it could not be left off) */
  crowd(Q, "xa_girl", -3.0, -6.6, face(-3.0, -6.6, -6, -4), { kind: "watch", at: [-6, -4], react: ["Point", "HeadTurn"], every: [5, 9] });   /* beside the visitor, looking at the house (not running about: the girl-stride fault, docs/TODO.md) */
  Q.keepOff.push({ at: [-3.6, -2.4], r: 0.9 }, { at: [3.6, -4.2], r: 0.9 });
  return Q;
}

const builders = { maima: () => maima(), night: () => maima({ night: true }), shore, crossing, today };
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
void tone; void noiseHit; void gullCry; void gulls; void rowStroke; void sounds; void cv;
