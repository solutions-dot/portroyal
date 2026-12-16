/* The places of the story. Chapter 1: the apron at Palisadoes Airport, Kingston, on the morning of 1 April 1969, the first day of Air Jamaica's
   own flying (docs/games/air-jamaica.md). The terminal, tower, runway and sea are in airport.js (adapted from Selassie's Palisadoes). The
   DC-8 stands nose west with its door side, the port side, toward the terminal and the player; the boarding steps stand at its forward door;
   a DC-9, another of the first four jets, stands behind it. The crew stand in a line along the plane, as in the photograph of the first crew.
   Story people: person(). Background people: crowd(). Walls: wall(). Every solid thing lists its walking wall; the audits check them. */
import * as THREE from "three";
import { T, std, solid, plane, grp, batchStatic, box, cyl, cv } from "./gfx.js";
import { batchStill } from "../../../engine/batch.js";
import { movingPieces } from "../../../engine/copies.js";
import * as P from "./props.js";
import { dc8, dc9, a320, DC8, A320 } from "./planes.js";
import { airport, GALLERY, HANGAR } from "./airport.js";
import { buildCockpit, SEATS } from "./cockpit.js";
import { buildCabin, CABIN, DISHES, lidPlace, buildMagazine, magazineAt } from "./cabin.js";
import { AU, noiseHit } from "../../../engine/audio.js";
import { reachTo, relaxHand, palmTo, steadyBones } from "../../../engine/grip.js";
import { jetExhaust } from "../../../engine/exhaust.js";
import { flight, keyPath, gear } from "../../../engine/aircraft.js";
/* a soft dark patch on the ground under something, so it sits on the ground and does not seem to hover; follow(o) keeps it under a moving thing */
function groundShadow(Q, w, d, x, z, ry = 0, alpha = 0.55) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: P.shadowTexture(), transparent: true, depthWrite: false, opacity: alpha, polygonOffset: true, polygonOffsetFactor: -1 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.02, z);
  m.rotation.z = ry;
  m.userData.noBatch = true;
  Q.group.add(m);
  return m;
}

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
  posers: [],   /* run every frame after the people's clips have played (main.js tick): for arms set by the engine's reach */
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
function wall(Q, x0, z0, x1, z1) {
  Q.walls.push([x0, z0, x1, z1]);
}
/* a story person. life: what they do when not talking (an ambient behaviour). opts: held, hat, raw */
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body; life an ambient behaviour */
function crowd(Q, look, x, z, ry, life, opts = {}) {
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...opts });
}
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
/* The light of a film (owner, 30 November 2026: "did you check lighting for scenes, for dramatic effect"). Every place had one fixed midday light; a film
   now eases its place's light toward a warmer, lower sun and puts it back when it stops, so the first flight and the landing have a late-afternoon glow
   that deepens as the plane lifts off or comes down (the game's choice of hour: the real times of day are not recorded; the arrival scene says the same of
   its evening). `to` is a target light in Q.light's own form; `curve(t)` gives how far toward it, 0 to 1. It calls Q.relight (main.js) only when the
   light has moved a little, so the sun's shadows are not rebuilt every frame. */
const _lc1 = new THREE.Color(), _lc2 = new THREE.Color();
const mixHex = (a, b, k) => _lc1.set(a).lerp(_lc2.set(b), k).getHex(), mixNum = (a, b, k) => a + (b - a) * k;
function gradeLight(Q, to, curve) {
  let base = null, last = -1;
  return (t) => {
    if (!Q.light) return;
    if (!base) base = JSON.parse(JSON.stringify(Q.light));
    const k = t < 0 ? 0 : curve(t);
    if (Math.abs(k - last) < 0.01 && !(k === 0 && last !== 0)) return;
    last = k; const b = base;
    Q.light = { ...b, top: mixHex(b.top, to.top, k), hor: mixHex(b.hor, to.hor, k),
      fog: [mixHex(b.fog[0], to.fog[0], k), b.fog[1], b.fog[2]],
      sun: [mixHex(b.sun[0], to.sun[0], k), mixNum(b.sun[1], to.sun[1], k), mixNum(b.sun[2], to.sun[2], k), mixNum(b.sun[3], to.sun[3], k), mixNum(b.sun[4], to.sun[4], k)],
      hemi: [mixHex(b.hemi[0], to.hemi[0], k), mixHex(b.hemi[1], to.hemi[1], k), mixNum(b.hemi[2], to.hemi[2], k)] };
    Q.relight?.();
  };
}
const ease01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/* where everything stands (world metres; +z is toward the terminal): the plane's origin and the door it opens */
export const APRON = {
  plane: { x: 8, z: -8 },
  stairs: { x: -9.0, z: -4.86 },   /* under the forward door (planes.js DC8.doors: 17.0 along the body) */ // the foot of the platform; the steps run toward +z
  line: { z: -3.2 }, // the crew's line along the fuselage
};

/* what both places share: the airport, the DC-8 at the steps, the DC-9 behind it, the ground gear. Returns the parts the first-flight scene moves. */
function scene(Q, { deck = false, later = false } = {}) {
  Q.beds = { ...PLACE_BEDS[Q.id] || PLACE_BEDS.apron };
  Q.light = { top: 0x4f9ed6, hor: 0xe6eee4, fog: [0xd8e6e6, 260, 1400], sun: [0xfff2d0, 2.8, -40, 60, 40], hemi: [0xffffff, 0x8aa0a0, 2.6] };
  /* the concrete apron: a large pale slab, with the grass and sea set round it by airport() */
  const ap = plane(150, 130, std(T.concrete([60, 52], [168, 165, 154])), 0, 0.001, 8, Q.group);
  ap.rotation.x = -Math.PI / 2;
  ap.name = "terrain";
  airport(Q, { deck, later });
  /* the jet, nose west, the port side (the door side) toward the terminal: in 1969 the DC-8 with its door open at the steps; in the later chapters an
     Airbus A320 in the blue-tail look, its doors shut */
  const S = later ? A320 : DC8;
  const jet = later ? a320({}) : dc8({ doorOpen: true });
  add(Q, jet, APRON.plane.x, APRON.plane.z, 0, Math.PI);
  P.dynamic(jet);
  Q.props.plane = jet;
  /* for the first flight the door is shut before she moves: a copy with the door closed takes over once the steps have rolled away (the open door
     and its slab stayed out while she taxied: owner, 25 November 2026) */
  const shut = later ? null : dc8({});
  if (shut) { P.dynamic(shut); shut.visible = false; }   /* kept out of the place until she moves (the audit saw it inside the other copy) */
  /* its shadow: a long soft patch under the fuselage, and a smaller one under each set of wheels */
  const half = S.profile[S.profile.length - 1][0], G0 = S.gear, mainWX = APRON.plane.x - G0.mainX;
  const shadows = [groundShadow(Q, half * 2 + 6, 15, APRON.plane.x, APRON.plane.z, 0, 0.5)];
  const wheelShadows = [[APRON.plane.x - G0.noseX, APRON.plane.z], [mainWX, APRON.plane.z + G0.mainZ], [mainWX, APRON.plane.z - G0.mainZ]].map(([x, z]) => groundShadow(Q, 3, 3, x, z, 0, 0.7));
  Q.props.shadows = { shadows, wheelShadows };
  /* its walls: the fuselage, the port engines, the port main gear (the nose gear is inside the fuselage footprint) */
  wall(Q, APRON.plane.x - half - 0.1, APRON.plane.z - 2.0, APRON.plane.x + half + 0.2, APRON.plane.z + 2.0);
  const wg = S.wing, lead = (z) => wg.root[0] + (wg.tip[0] - wg.root[0]) * (z / wg.span);
  for (const lz of S.engines.z) {
    const ex = APRON.plane.x - (lead(lz) + 0.5 + (S.engines.fwd || 0)), ez = APRON.plane.z + lz, hl = S.engines.len / 2 + 0.3, hw = S.engines.r + 0.15;
    wall(Q, ex - hl, ez - hw, ex + hl, ez + hw);
  }
  wall(Q, mainWX - 1.0, APRON.plane.z + G0.mainZ - 0.45, mainWX + 1.0, APRON.plane.z + G0.mainZ + 0.45);
  /* 1969: the DC-9 east of it, another of the airline's first four jets, parked nose west, and the boarding steps at the DC-8's forward door */
  let steps = null;
  if (!later) {
    const small = dc9();
    add(Q, small, 128, -12, 0, Math.PI);   /* parked east, out of the gallery camera's line to the runway: at 66 m it stood in front of the take-off (owner, 30 November 2026) */
    P.dynamic(small);
    Q.props.plane2 = small;
    steps = P.airstairs({ top: DC8.doors[0].sill, run: 3.9, w: 1.25, treads: 10 });
    add(Q, steps, APRON.stairs.x, APRON.stairs.z, 0, 0);
    P.dynamic(steps);
    Q.props.stairs = steps;
    wall(Q, APRON.stairs.x - 0.75, APRON.plane.z + 1.9, APRON.stairs.x + 0.75, APRON.stairs.z + 4.0);
  }
  /* ground gear: a power cart at the nose, chocks at the main wheels, cones */
  const cart = P.powerCart();
  add(Q, cart, -17.5, -2.5, 0, 0.2);
  wall(Q, -18.4, -3.0, -16.6, -2.0);
  const clutter = [cart];   /* what the ground crew clear away before the first flight rolls (Q.films.takeoff below): the power cart, the chocks and the cones */
  /* against the outer tyres, fore and aft of the bogie: across the tyre, just clear of its tread (bogieX: half the gap between the axles,
     bogieZ: how far out the outer tyre is from the leg) */
  const chockR = G0.wheel, meet = Math.sqrt(chockR * chockR - (chockR - 0.13) ** 2);   /* how far the round tyre reaches at the chock's top edge (0.14 m high) */
  for (const dx of [-1, 1]) clutter.push(add(Q, P.chock(), mainWX + dx * ((G0.bogieX ?? 0.67) + meet + 0.1), APRON.plane.z + G0.mainZ + (G0.bogieZ ?? 0.37), 0, Math.PI / 2));
  for (const [x, z] of [[6.0, 14.5], [17.0, 14.5], [-14.5, -1.4], [3.5, -2.2]]) clutter.push(add(Q, P.cone(), x, z, 0, 0));
  for (const o of clutter) if (o) P.dynamic(o);   /* left unmarked, the place's merge would freeze them where they stand */
  /* the jets, the steps and the ground gear are many plain pieces the game only moves, opens, shows and hides: drawn together, one draw call per material
     (engine/copies.js drawCopies, called by main.js once the place is merged; about 210 draw calls on the apron, 7 December 2026) */
  Q.copies = [jet, shut, Q.props.plane2, steps, ...clutter].filter(Boolean);
  /* the first flight (content.js FILMS.takeoff): the crew wave, the steps are pulled away, the DC-8 taxis west, turns out to the runway at
     z -83, rolls east and lifts off. keys: [time, x, z, yaw, height, pitch]; the plane's yaw is its heading (west is pi, north is pi/2, east is 0). */
  const smooth = (k) => k * k * (3 - 2 * k);
  const KEYS = [
    [0, 8, -8, Math.PI, 0, 0],
    [7, 8, -8, Math.PI, 0, 0],
    [14, -30, -8, Math.PI, 0, 0],
    [18, -42, -16, Math.PI * 0.72, 0, 0],
    [21, -46, -28, Math.PI * 0.5, 0, 0],
    [27, -46, -68, Math.PI * 0.5, 0, 0],
    [30, -40, -80, Math.PI * 0.2, 0, 0],
    [32, -34, -83, 0, 0, 0],
    [34, -34, -83, 0, 0, 0],
  ];
  /* The take-off run (owner, 30 November 2026: "it says the nose lifts, it is flying, when it is still on the ground"). From 34 s she accelerates evenly
     (a constant push, not an ease that slows her at each key), 45 m/s after 4 s. The nose rises about her main wheels from 36.8 s to 38 s, the wheels
     leave the runway at 38 s, and she climbs and keeps accelerating. The captions follow (content.js: the nose at 37 s, "falls away below" at 41 s,
     when she is 14 m up). */
  const RUN = { t0: 34, lift: 4, accel: 11.25, x0: -34, z: -83, climb: 2.2 };
  /* her way only: the taxi keys (engine/aircraft.js keyPath: she keeps rolling through each corner, nose along her way), then the run and the climb.
     The pitch, the rotation about her main wheels from 36 s, the lift-off at 38 s, the climb attitude, the bank and the gear (the wheels roll, the nose
     wheel steers round the taxiway corners) all come from engine/aircraft.js flight(), as in every game with a plane (owner, 15 December 2026). */
  const taxi = keyPath(KEYS);
  const wayAt = (t) => {
    if (t < RUN.t0) return taxi(t);
    const tr = t - RUN.t0, ground = Math.min(tr, RUN.lift), d = Math.max(0, tr - RUN.lift);
    let x = RUN.x0 + 0.5 * RUN.accel * ground * ground, h = 0;
    if (d > 0) { x += RUN.accel * RUN.lift * d + 1.5 * d * d; h = RUN.climb * Math.pow(d, 1.7); }
    return [x, h, RUN.z, 0];
  };
  const FL = flight(wayAt, { t0: 0, t1: 70, mainX: S.gear.mainX, base: S.gear.noseX - S.gear.mainX, rotate: 2, climbPitch: 0.2 });
  const jetAt = (t) => { const P = FL.at(t); return [P.x, P.z, P.yaw, P.y, P.pitch, P]; };
  /* the sun sinks toward the west behind the jet as she rolls: low, warm, and in the camera's eye along the runway, so she is lit from behind as she lifts off */
  const warm = gradeLight(Q, { top: 0x3a6fb5, hor: 0xffb066, fog: [0xf2c89a], sun: [0xffa550, 2.7, -70, 14, -25], hemi: [0xffe0c0, 0xa08a7c, 2.9] }, (t) => 0.35 + 0.65 * ease01(t / 38));
  Q.films.takeoff = (t) => {
    warm(t);
    /* "The families wave." (the caption at 6.1 s): the families along the gallery rail wave then, together, not at random (engine/ambient.js life.cue). The crew
       are aboard by now, so they do not wave from the apron line (owner, 30 November 2026). */
    if (t < 0) Q.waved = false; else if (t >= 6.1 && !Q.waved && Q.life) { Q.waved = true; for (const n of Q.extras) if (n.line || Q.id === "gallery") Q.life.cue(n, "Wave"); }
    const [x, z, yaw, y, pitch, FP] = t < 0 ? [APRON.plane.x, APRON.plane.z, Math.PI, 0, 0, null] : jetAt(t);
    jet.position.set(x, y, z);
    jet.rotation.set(FP ? FP.roll : 0, yaw, pitch, "YXZ");
    if (FP) { gear(jet).drive(FP); if (shut) gear(shut).drive(FP); }
    if (shut) { const closed = t >= 5.5; if (closed && !shut.parent) Q.group.add(shut); if (!closed && shut.parent) shut.parent.remove(shut); shut.position.copy(jet.position); shut.rotation.copy(jet.rotation); shut.visible = closed; jet.visible = !closed; }
    for (const sh of [...shadows, ...wheelShadows]) sh.visible = t < 0 || y < 1.0;
    if (t >= 0) { shadows[0].position.set(x, 0.02, z); shadows[0].rotation.z = yaw; shadows[0].scale.setScalar(Math.max(0.05, 1 - y / 14)); wheelShadows.forEach((w) => (w.visible = false)); }
    /* the ground crew clear the apron before she moves (owner, 30 November 2026: "the steps and other clutter moved from the scene"): the steps are towed
       away across the apron, out from under the wing, then the power cart; the chocks and cones are picked up as her engines start. All come back
       when the film stops (t < 0). */
    if (steps) {
      steps.position.z = APRON.stairs.z + (t < 0 ? 0 : 7 * smooth(Math.max(0, Math.min(1, (t - 2) / 4))) + 15 * smooth(Math.max(0, Math.min(1, (t - 6) / 4.5))));
      steps.visible = t < 0 || t < 10.6;   /* gone from the apron by then; the camera has turned west by now */
    }
    cart.position.z = -2.5 + (t < 0 ? 0 : 22 * smooth(Math.max(0, Math.min(1, (t - 1.5) / 4))));
    exhaust(t);   /* the engines' smoke, by the film's own clock (it shows with the sound off too) */
    for (const o of clutter) o.visible = t < 0 || (o === cart ? t < 5.6 : t < 6.2);
  };
  /* how hard her engines are pushing, 0 to 1, and how loud that is at the camera (engine/audio.js jetEngines; the director calls it every frame) */
  const thrustAt = (t) => {
    if (t < 5.5) return 0;
    const [x0, z0] = jetAt(t - 0.1), [x1, z1] = jetAt(t + 0.1), v = Math.hypot(x1 - x0, z1 - z0) / 0.2;
    if (t < 32) return 0.2 * smooth(Math.min(1, (t - 5.5) / 2)) + 0.2 * Math.min(1, v / 9);   /* starting up, then idling and taxiing */
    if (t < RUN.t0) return 0.2 + 0.5 * smooth((t - 32) / 2);   /* lined up on the runway: the engines wind up */
    return 0.7 + 0.3 * smooth(Math.min(1, (t - RUN.t0) / 3.5));   /* full power for the run and the climb */
  };
  /* the exhaust behind each engine (engine/exhaust.js): the DC-8's dark smoke at take-off power; the A320 only a faint haze. Each engine's tail pipe is
     found from the aircraft's own layout (planes.js: engines, wing), as the walls above are. */
  const EX = jetExhaust(later ? { colour: 0xa9aba6, strength: 0.18 } : { colour: 0x4b4945, strength: 1 });
  Q.group.add(EX.group);
  const nozzles = [];
  for (const lz of S.engines.z) for (const sd of [-1, 1]) nozzles.push(new THREE.Vector3(lead(lz) + 0.5 + (S.engines.fwd || 0) - S.engines.len / 2 - 0.5, S.engines.y + (S.wing.tilt || 0.04) * lz, sd * lz));
  let lastT = -1;
  const _np = new THREE.Vector3(), _nb = new THREE.Vector3();
  const exhaust = (t) => {
    if (t < 0) { EX.clear(); lastT = -1; return; }
    const dt = lastT >= 0 && t > lastT && t - lastT < 0.5 ? t - lastT : 0; lastT = t;
    const body = shut && shut.visible ? shut : jet, lv = thrustAt(t);
    body.updateMatrixWorld(true); _nb.set(-1, 0, 0).transformDirection(body.matrixWorld);
    for (const n of nozzles) EX.emit(body.localToWorld(_np.copy(n)), _nb, lv, dt);
    EX.tick(dt);
  };
  Q.jetLevel = (t, cam) => {
    if (t < 0) return 0;
    const [x, z, , y] = jetAt(t), d = Math.hypot(cam.x - x, cam.z - z, cam.y - y);
    return thrustAt(t) * Math.max(0.2, 1 - d / 650);
  };
  Q.jetPose = (x, z, yaw, y, pitch, FP) => {   /* for a place's own camera scene: put the jet and its shadow somewhere (FP: an engine/aircraft.js pose, for the bank and the gear) */
    jet.position.set(x, y, z);
    jet.rotation.set(FP ? FP.roll : 0, yaw, pitch, "YXZ");
    if (FP) gear(jet).drive(FP);
    shadows[0].visible = y < 14; shadows[0].position.set(x, 0.02, z); shadows[0].rotation.z = yaw; shadows[0].scale.setScalar(Math.max(0.05, 1 - y / 14));
    wheelShadows.forEach((w) => (w.visible = false));
  };
  Q.jetKeys = (KEYS, o = {}) => {   /* a film's keys [t, x, z, yaw, height] made into her flight (engine/aircraft.js): the pitch, the flare, the touchdown, the bank, the gear */
    const FL = flight(keyPath(KEYS), { t0: KEYS[0][0], t1: KEYS[KEYS.length - 1][0], mainX: S.gear.mainX, base: S.gear.noseX - S.gear.mainX, ...o });
    return (t) => { const P = FL.at(t); return [P.x, P.z, P.yaw, P.y, P.pitch, P]; };
  };
  return { jet, steps };
}

/* 1. The apron: the crew stand in a line along the plane, facing the terminal, as in the photograph of the first crew; Aunt Marcia is the one nearest
   the steps. Captain Ross stands by the nose wheel; Mr Hines is at the foot of the steps with his loading sheet. */
function apron() {
  const Q = base("apron", [-34, -5.5, 36, 27.2], [-3, 24, 0]);
  scene(Q);
  const lineZ = APRON.line.z;
  person(Q, "marcia", "marcia", -7.4, lineZ, 0, { kind: "idle" });   /* nearest the steps, which stand under the door at x -9 */
  person(Q, "hines", "hines", -7.4, 0.6, face(-7.4, 0.6, -9.0, 0.0), { kind: "idle" }, { held: "clipboard" });   /* at the foot of the steps */
  person(Q, "ross", "ross", -12.4, 0.0, face(-12.4, 0.0, -2, 6), { kind: "idle" }, { held: "bag" });
  const looks = ["aj_crew1", "aj_crew2", "aj_crew3", "aj_crew4", "aj_crew5"];
  const left = [-15.8, -14.7, -13.6, -12.5, -11.4], right = [-6.3, -5.2, -4.1, -3.0, -1.9, -0.8, 0.3, 1.4];   /* a gap for the steps at x -9 */
  [...left, ...right].forEach((x, i) =>
    crowd(Q, looks[i % looks.length], x, lineZ + (i % 2) * 0.12, 0, { kind: "watch", at: [0, 14], react: ["Wave"], every: [5, 9] }, { line: true }),
  );
  /* a white flight bag at each crew member's feet, beside her (the 1969 advertisement), Aunt Marcia's too */
  for (const [i, x] of [...left, -7.4, ...right].entries()) {
    const z = lineZ + (x === -7.4 ? 0 : ([...left, ...right].indexOf(x) % 2) * 0.12);
    add(Q, P.flightBag(), x + 0.37, z + 0.05, 0, 0);
    wall(Q, x + 0.25, z - 0.16, x + 0.49, z + 0.26);   /* the holdall's footprint */
    void i;
  }
  /* families who came to see the first flight, waiting on the apron on this special morning (docs/games/air-jamaica.md: how close the public could get) */
  const fam = [[-20, 20, "wr_bman62"], [-18.4, 20.6, "wr_bwoman62"], [-19.2, 19.2, "wr_bboy62"], [18, 22, "wr_sam62"], [19.4, 22.4, "wr_lwoman62"], [-6, 21, "wr_may62"]];
  fam.forEach(([x, z, look]) => crowd(Q, look, x, z, face(x, z, -6, -2), { kind: "watch", at: [-6, -2], react: ["Wave"], every: [4, 8] }));
  Q.keepOff = [{ pts: [[-3, 24], [-3, 12], [-5, 2]], w: 1.4 }];
  /* every stewardess carries her printed scarf folded over her left forearm, the forearm bent forward at the waist (the 1969 advertisement); the right
     arm stays free for the wave. The engine's two-bone reach (engine/grip.js reachTo) holds the forearm after her clip has played each frame. */
  const STEADY_ARM = ["LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", ...["Index", "Middle", "Ring", "Pinky", "Thumb"].flatMap((f) => [1, 2, 3].map((k) => "LeftHand" + f + k))];
  const scarves = new Map(), _t = new THREE.Vector3(), _d = new THREE.Vector3(), _po = new THREE.Vector3(), _q = new THREE.Quaternion();
  Q.posers.push(() => {
    for (const n of [...Q.people.filter((p) => p.id === "marcia"), ...Q.extras.filter((e) => looks.includes(e.look))]) {
      if (!n.m) continue;
      n.m.userData.subject = true;   /* the line of crew is what "Look along the line of crew" is about: engine/lookshot.js never hides them (marked before the visible test: a body the look had already hidden never got the mark) */
      if (n.m.userData.lsHidden) { n.m.visible = true; n.m.userData.lsHidden = false; }   /* the look clears its frame once as it starts, before this poser has run: a crew member it hid then comes back */
      if (!n.m.visible) continue;
      let sc = scarves.get(n);
      if (!sc) { sc = P.scarf(scarves.size * 1.7); Q.group.add(sc); scarves.set(n, sc); }
      reachTo(n.m, "Left", n.m.localToWorld(_t.set(0.04, 1.02, 0.3)), _po.set(0.45, -1, -0.45).applyQuaternion(n.m.getWorldQuaternion(_q)));   /* the elbow down, back and a little out (engine/grip.js pole) */   /* the wrist in front of her middle, the forearm across the front of her waist as in the 1969 advertisement. At x -0.03 and 0.2 forward the left arm
                                                                         crossed over to her right side (owner: "the hands cross over"); at 0.11 it stuck straight out ("they are not holding it properly") */
      palmTo(n.m, "Left", _d.set(-0.9, -0.25, 0.1).applyQuaternion(n.m.getWorldQuaternion(_q)));   /* the palm toward her body and a little down, thumb up, as a hand rests beside a cloth on the forearm, not turned up like a tray or twisted round by the clip (engine/grip.js palmTo) */
      relaxHand(n.m, "Left", 0.9);   /* the gloved fingers rest, bent, not held out flat (engine/grip.js) */
      steadyBones(n.m, STEADY_ARM, 2.5);   /* and nothing in the arm or hand jumps when her clip changes (engine/grip.js) */
      n.m.updateMatrixWorld(true);   /* the scarf is laid on the arm where it is now: read before this, it hung where the arm had been and floated (owner: "the scarfs float") */
      P.placeScarf(sc, n.m, "Left");
    }
  });
  /* a first shot before the main view (engine/lookshot.js `first`): "You walk back along the plane", the camera low beside the fuselage looking along it toward the tail, so the move matches the words */
  Q.lookFirst = { tail: { p: [15.0, 1.45, 5.2], look: [29.0, 3.4, -8.0], fov: 50, hold: 1.7, share: 0 } };
  Q.lookViews = {
    tail: { p: [26.6, 2.0, 6.4], look: [29.8, DC8_Y0() + 7.0, -7.9], fov: 38 },   /* the bird in the middle of the frame (it sat in the right third, the tail cut off at the left: owner, 30 November 2026) */
    crew: { p: [-8.0, 1.55, -0.6], look: [2.0, 1.1, lineZ - 0.2], fov: 46 },   /* along the long line past the steps (from the far end, the steps and Captain Ross filled the front of the shot) */
  };
  Q.enter = () => {};
  return Q;
}
const DC8_Y0 = () => 3.2;

/* 2. The waving gallery: an open deck on the roof of a low building at the end of the terminal canopy, reached by a staircase outside. Families stand
   at its rail to wave and to watch the planes leave. Mum is there; Aunt Marcia is aboard. The first flight is watched from here. */
function gallery() {
  const G = GALLERY;
  const Q = base("gallery", [G.x0 + 0.5, G.z0 + 0.55, G.x1 - 0.5, G.z1 - 0.5], [G.x1 - 2.2, G.z1 - 1.2, 0]);
  scene(Q, { deck: true });
  Q.deck = G.top; /* the player's eye and the guide arrow stand on the deck (main.js deckY) */
  Q.ground = () => G.top; /* the audits and the people stand on it too */
  Q.groundAt = Q.ground;
  /* Mum and the other families stand along the front rail, looking out over the apron */
  person(Q, "mum", "mum", G.x1 - 3.9, G.z0 + 1.0, face(G.x1 - 3.9, G.z0 + 1.0, 8, -8), { kind: "idle" }, { ground: G.top });
  const spots = [[G.x0 + 1.4, G.z0 + 0.9, "wr_bman62"], [G.x0 + 2.8, G.z0 + 0.9, "wr_bwoman62"], [G.x1 - 7.1, G.z0 + 1.6, "wr_bboy62"], [G.x1 - 1.6, G.z0 + 1.0, "wr_lwoman62"]];
  spots.forEach(([x, z, look]) => crowd(Q, look, x, z, face(x, z, 8, -8), { kind: "watch", at: [8, -8], react: ["Wave"], every: [3, 6] }, { ground: G.top }));   /* (the owner's two-arm "Waving" was tried here: on the crowded gallery a rising arm went through the next person) */
  Q.keepOff = [];
  Q.lookViews = {};
  Q.view = { pos: [G.x1 - 2.2, G.top + 1.6, G.z1 - 0.6], look: [G.x1 - 5, G.top + 0.9, G.z0 - 4] };   /* the test picture from the deck, not from the ground floor inside the building under it */
  Q.enter = () => {};
  return Q;
}
/* 3. The flight deck of the DC-8, coming in to land at Kingston. The cockpit is built in its own small room; the airport is built outside its
   windows (the same airport as the apron, rotated so the runway lies ahead) and moved past the windscreen for the landing. The crew of three sit in
   their seats; Dee stands behind them. Chapter 2 (docs/games/air-jamaica.md, "Cockpit"). */
function cockpit() {
  const Q = base("cockpit", [-1.15, 0.6, 0.95, 2.05], [-0.1, 1.55, 0]);   /* the room runs 0.9 m further back so you can step away from the seats and see all three crew (owner, 25 November 2026) */
  Q.light = { top: 0x6fa8dc, hor: 0xe3eef2, fog: [0xdce8ee, 900, 9000], sun: [0xfff2d0, 2.6, -30, 60, 40], hemi: [0xffffff, 0x9aa8a8, 2.5], fill: 1.35 };
  Q.beds = { ...PLACE_BEDS.cockpit };
  const room = buildCockpit();
  mergeRoom(Q, room);
  Q.group.add(room);
  (Q.moreCopies || (Q.moreCopies = [])).push([movingPieces(room), Q.group]);   /* the needles, levers and tiller: they still move, drawn one call per material (engine/copies.js) */
  /* the world outside: the airport, rotated so that its runway (along +x) runs ahead of the nose (-z), held on a pivot at the pilots' eyes */
  const X = base("outside", [-1, -1, 1, 1], [0, 0, 0]);
  scene(X);
  X.films = {};
  const pivot = grp(Q.group, 0, 1.35, 0);
  const ext = grp(pivot);
  ext.rotation.y = Math.PI / 2;
  ext.add(X.group);
  if (X.copies) (Q.moreCopies || (Q.moreCopies = [])).push([X.copies, Q.group]);   /* the parked jets, steps and ground gear outside the windscreen, drawn together as on the apron (main.js); the batch sits in the place, which never moves, and follows each copy's own place every frame (engine/copies.js), so they move with the airport */
  mergeRoom(Q, X.group);   /* merged inside itself, so it still moves as one with the pivot; kept out of the place's merged scenery: merged, the airport stood still at its first place while only this group moved, so the landing had no movement at all (owner, 30 November 2026) */
  Q.tickers.push(...X.tickers);
  Q.props.pivot = pivot;
  Q.props.ext = ext;
  /* the crew of three, seated: the captain on the left, the first officer on the right, the flight engineer behind him, turned to his panel */
  const sit = (look, S, ry, clips = ["SitIdle"]) => crowd(Q, look, S.x, S.z, ry, { kind: "sit", seat: { top: S.top, x: S.x, z: S.z, ry }, clips });
  sit("aj_ross", SEATS.captain, Math.PI);
  sit("aj_first", SEATS.first, Math.PI);
  sit("aj_engineer", SEATS.engineer, Math.PI / 2, ["SitSwitches"]);   /* at his panel, setting switches (the owner's Mixamo "Pilot Flips Switches") */
  /* the walls: the seats, the pedestal, the columns, the front wall, the engineer's panel, the jump seat */
  wall(Q, -1.0, -0.8, -0.4, -0.2);   /* the pilots' seats, slid forward */
  wall(Q, 0.4, -0.8, 1.0, -0.2);
  wall(Q, -0.27, -1.6, 0.27, -0.4);
  wall(Q, 0.4, 0.3, 1.3, 0.85);
  wall(Q, -1.2, 1.9, -0.6, 2.3);   /* the jump seat, folded against the back wall */
  wall(Q, 1.1, 0.3, 1.45, 1.5);   /* the engineer's desk under his longer panel */
  Q.view = { pos: [0.05, 1.5, 0.75], look: [0.0, 1.05, -2.2] };
  Q.lookViews = {
    panel: { p: [-0.3, 1.3, -0.72], look: [-0.25, 0.6, -1.82], fov: 52 },   /* wide enough for the captain's dials and the engine row in the middle, which its last line names (owner, 30 November 2026) */
    levers: { p: [0.06, 1.16, -0.72], look: [0.0, 0.74, -1.42], fov: 44 },   /* down onto the throttle quadrant from just behind it */
  };
  /* the landing (content.js FILMS.landing): the aircraft's place on the approach in the airport's own coordinates, [time, x along the runway, height of the
     wheels, pitch]. The airport is moved the opposite way past the windscreen. Rebuilt to match the words (owner, 30 November 2026: "there is no sense of
     movement, no sense of descending to the runway from a distance"): it starts 220 m up over open sea, 3 km out ("high over the sea"), comes down steeply at
     first and then on a 3 degree path, crosses the runway's end 14 m up at 25 s, flares, touches down at 28.5 s ("Bump!") and brakes hard ("The pilots slow
     the plane"), each stretch at a steady change of speed: about 100 m a second out at sea, 77 over the runway's end, walking pace at the end. */
  const KEYS = [
    [0, -3050, 220, -0.06],
    [4, -2650, 175, -0.06],
    [9, -2170, 118, -0.055],
    [14, -1730, 62, -0.05],
    [20, -1250, 36, -0.045],
    [25, -860, 14, -0.035],
    [27.2, -690, 3, 0.02],
    [28.5, -590, 0.0, 0.05],
    [30.5, -450, 0.0, 0.015],
    [34, -260, 0.0, -0.008],
    [38, -130, 0.0, 0.0],
    [46, -30, 0.0, 0.0],
  ];
  const lerpKeys = (t) => {
    let i = 0;
    while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
  };
  /* positions smoothed through the keys (Catmull-Rom on x and height), so the speed changes evenly rather than at each key */
  const at = (t) => {
    const T = Math.max(0, Math.min(46, t)), h = 0.5, p0 = lerpKeys(T - h), p1 = lerpKeys(T), p2 = lerpKeys(T + h);
    return p1.map((v, j) => (p0[j] + 2 * v + p2[j]) / 4);
  };
  /* what the aircraft is doing at film time t, for the instruments, the levers and the engines' sound */
  const flight = (t) => {
    const [x0, y0] = at(t - 0.2), [x1, y1, pitch] = at(t + 0.2), [, y] = at(t), v = (x1 - x0) / 0.4, vs = (y1 - y0) / 0.4;
    const power = t < 25 ? 0.45 : t < 28.3 ? 0.45 - 0.25 * ((t - 25) / 3.3) : t < 29.2 ? 0.2 : t < 34 ? 0.78 : t < 36 ? 0.78 - 0.55 * ((t - 34) / 2) : 0.2;   /* the reversers roar from just after touchdown to 34 s */
    const sway = t < 27 ? 1 : Math.max(0, 1 - (t - 27) / 1.5);
    const roll = sway * (0.035 * Math.sin(t * 0.55) + 0.012 * Math.sin(t * 1.7 + 1));
    return { y, v, vs, pitch, power, roll, reverse: t > 29.2 && t < 35, gear: Math.max(0, Math.min(1, (t - 9.2) / 1.6)), gearT: t - 10.8 };
  };
  /* the two pilots fly it: both hands on their control wheel's grips through the landing (owner, 25 November 2026: "they are not holding the controls").
     The engine's two-bone reach (engine/grip.js reachTo) sets each arm after the body's own clip has played this frame (the people tick before the film). */
  const _g = new THREE.Vector3(), _pd = new THREE.Vector3(), _pl = new THREE.Vector3();
  const hold = () => {
    for (const [look, sx] of [["aj_ross", -0.7], ["aj_first", 0.7]]) {
      const n = Q.extras.find((e) => e.look === look);
      if (!n) continue;
      for (const [side, dx] of [["Left", -0.17], ["Right", 0.17]]) {
        /* the palm round the upright grip (owner, 30 November 2026: "these hands are not gripping the sticks"): the wrist just outside and behind the post, so the
           palm lies against it, then the hand closed into a fist round it, fingers and thumb */
        reachTo(n.m, side, room.localToWorld(_g.set(sx + dx + Math.sign(dx) * 0.028, 0.93, -1.08 + 0.078)), _pl.set(Math.sign(dx) * 0.5, -1, 0.3));   /* elbows down and out */
        palmTo(n.m, side, _pd.set(-Math.sign(dx), 0, -0.25));   /* the palm toward the post */
        relaxHand(n.m, side, 1, { fist: true });
      }
    }
  };
  Q.posers.push(hold);   /* the hands stay on the wheels whenever you are on the flight deck (the sweep, 26 November 2026: before the landing they hung in the air in front of the wheels) */
  const inst = room.userData.instruments;
  Q.dialT = -1;
  /* the panel, the levers and the gear, every frame (also during the looks before the landing: the plane is already flying then, 220 m up) */
  Q.posers.push((clock) => {
    const T = Q.dialT >= 0 ? Q.dialT : 0, F = flight(T), wob = Q.dialT >= 0 ? 0 : 1;
    const th = [0, 1, 2, 3].map((e) => Math.max(0, Math.min(1, F.power + 0.015 * Math.sin(clock * 1.3 + e * 2.1) * wob)));
    inst?.set({ t: clock, alt: F.y + 3.8 + wob * 2 * Math.sin(clock * 0.3), kt: F.v * 1.944, fpm: F.vs * 196.85, hdg: 120 + 1.5 * Math.sin(clock * 0.2), roll: F.roll, pitch: F.pitch, thrust: th, gear: Q.dialT >= 0 ? F.gear : 0, gearT: F.gearT });
    if (performance.now() - leverAt > 300) room.userData.setThrottles?.(F.reverse ? 0 : Math.max(0, (F.power - 0.2) / 0.6), F.reverse ? 1 : 0);
  });
  /* "Look at the four levers": the levers do what the words say (rule 13; review, 15 December 2026: they stood still through "Push them forward"). Over the
     look's three lines the four throttles go forward together and come back, then the red speed brake lever lifts and goes down again. */
  let leverAt = -1e9;
  const bell = (k, a, b) => (k <= a || k >= b ? 0 : Math.sin(((k - a) / (b - a)) * Math.PI));
  Q.reveal = Q.reveal || {};
  Q.reveal.levers = (k) => { k = Number(k); leverAt = performance.now(); room.userData.setThrottles?.(0.12 + 0.88 * bell(k, 0.3, 0.68), bell(k, 0.7, 0.98)); };
  /* the engines heard from the flight deck: muffled, rising with the reversers */
  Q.jetLevel = (t) => (t < 0 ? 0 : 0.18 + 0.32 * flight(t).power);
  /* the landing is flown into a low late-afternoon sun ahead, through the windscreen: the sky warms and the glare rises as she comes down */
  const warmL = gradeLight(Q, { top: 0x3f78c0, hor: 0xf8c68e, fog: [0xf0d8b8], sun: [0xffb468, 2.9, -45, 16, -80], hemi: [0xffe0bc, 0x8a7a70, 2.3] }, (t) => 0.9 * ease01(t / 30) + 0.1 * ease01((t - 30) / 16));
  Q.films.landing = (t) => {
    warmL(t);
    Q.dialT = t < 0 ? -1 : t;
    const [ax, ay, pitch0] = t < 0 ? [-250, 0, 0] : at(t), F = t < 0 ? null : flight(t);
    /* the bump at touchdown: the nose drops and the whole flight deck jolts, settling over a second; a light shake on the runway as she brakes */
    const k = t >= 28.5 ? Math.exp(-(t - 28.5) * 4) : 0, bump = k * Math.sin((t - 28.5) * 22) * 0.012, rumble = t > 28.5 && t < 38 ? 0.0015 * Math.sin(t * 37) * (1 - (t - 28.5) / 9.5) : 0;
    const pitch = pitch0 + bump + (F && F.reverse ? -0.006 : 0);
    const az = -83; /* the runway's centre line */
    ext.position.set(-az, -(ay + 3.8) - k * 0.06 + rumble, ax);
    pivot.rotation.z = F ? F.roll : 0;
    if (X.props.ridges) X.props.ridges.position.x = ax * 0.97;   /* the far mountains keep nearly level with the aircraft: they are miles away, not 700 m */
    pivot.rotation.x = -pitch;
    if (t >= 0 && t < 44) hold();
  };
  Q.films.landing(-1);
  Q.enter = () => {};
  return Q;
}
/* 4. The cabin of a jet in the 2000s, on a flight from Jamaica to Toronto (chapter 3, "The flying chef"; cabin.js says what is a general picture).
   Mum waits at the back; the flying chef stands by his trolley in the galley at the front; Mr Clarke sits in row 2 on the aisle, his tray down. */
function cabin() {
  const Q = base("cabin", [-1.85, -4.24, 1.85, 3.6], [0.35, 3.0, 0]);
  Q.light = { top: 0x8fbce6, hor: 0xeef2f4, fog: [0xe6edf2, 40, 400], sun: [0xfff4e0, 1.4, -20, 40, 30], hemi: [0xffffff, 0xb8b4a8, 2.6], fill: 1.4 };
  Q.indoor = true;
  Q.beds = { ...PLACE_BEDS.cabin };
  const room = buildCabin();
  Q.posers.push((t) => { if (room.userData.sky) room.userData.sky.offset.x = (t * 0.005) % 1; });   /* the clouds slide slowly past the windows */
  mergeRoom(Q, room);
  Q.group.add(room);
  const { plates, lids } = room.userData.parts;
  /* the plate the player carries is a thing of the place, not of the trolley */
  Q.group.add(plates.ackee);
  P.dynamic(plates.ackee);
  Q.items.plate = plates.ackee;
  /* SkyWritings in the pocket of the seat in front of Tia's seat (row 5, aisle, left) */
  const mag = buildMagazine();
  Q.group.add(mag);
  P.dynamic(mag);
  magazineAt(mag, 0);
  Q.reveal = {
    magazine: (k) => magazineAt(mag, Number(k)),
    trolley: (k) => {
      k = Number(k);
      DISHES.forEach((d, i) => lids[d].position.set(...lidPlace(i, k)));
    },
  };
  const R = CABIN.rows, X = CABIN.seatX, top = CABIN.seatTop;
  const seatAt = (x, z, clips = ["SitIdle"]) => ({ kind: "sit", seat: { top, x, z, ry: Math.PI }, clips });
  /* Mum in her seat near the back, beside Tia's empty aisle seat (row 4 on the left); she stood behind the seats with her head in the bins (owner, 25 November 2026) */
  person(Q, "dee2", "dee2", -X[1], R[3], Math.PI, seatAt(-X[1], R[3], ["SitIdle", "SitTalk"]));
  person(Q, "chef", "chef", 0.37, -3.69, face(0.37, -3.69, -0.1, -2.8), { kind: "idle" });   /* in the galley's opening, just in front of his trolley's end (at x 0.44 his left hand hung against the edge of the right-hand screen: owner, 16 December 2026): at x 0.92 he stood behind the right-hand screen, half hidden from the aisle, and level with the trolley his foot went into it (the sweep and the owner, 26 November 2026) */
  person(Q, "clarke", "clarke", X[0], R[1], Math.PI, seatAt(X[0], R[1]));
  crowd(Q, "aj_pass04", X[1], R[2], Math.PI, seatAt(X[1], R[2]));   /* moved across the aisle: Mum has his old seat; the middle seat, as in the window seat his arm went 6 cm into the wall (the sweep, 26 November 2026) */
  /* the walls: the two blocks of seats with the galley's side screens, the counter, the trolley */
  for (const sg of [-1, 1]) wall(Q, sg < 0 ? -CABIN.half : CABIN.aisle, CABIN.rows[0] - 0.65, sg < 0 ? -CABIN.aisle : CABIN.half, CABIN.rows[CABIN.rows.length - 1] + 0.35);
  wall(Q, -1.6, CABIN.counter.z0, 1.6, CABIN.counter.z1);
  wall(Q, CABIN.trolley.x - 0.42, CABIN.trolley.z - 0.17, CABIN.trolley.x + 0.42, CABIN.trolley.z + 0.17);   /* where the trolley is: it was left centred after the trolley moved left, and clipped the chef (layout test, 29 November 2026) */
  Q.view = { pos: [0, 1.5, 2.6], look: [0, 1.1, -3] };
  Q.keepOff = [];
  Q.lookViews = {
    trolley: { p: [-0.39, 1.45, -3.2], look: [-0.24, 1.0, -4.1], fov: 42 },   /* from the aisle side: at x 0.3 the galley's right-hand screen filled the shot (the sweep, 26 November 2026) */
    magazine: { p: [-(CABIN.seatX[0] - 0.07), 1.45, CABIN.rows[3] + 0.97], look: [-CABIN.seatX[0], 0.84, CABIN.rows[3] + 0.41], fov: 44 },
  };
  Q.enter = () => {};
  return Q;
}
/* 5. New colours (December 1994): the apron at Norman Manley Airport, the new-look Airbus outside the hangar before its first flight in the new
   colours. Aunt Marcia (off duty) and Mr Hines, now an engineer, stand by it; guests and staff look on. The A320 and the hangar: planes.js and
   airport.js say what is a general picture. */
function newlook() {
  const Q = base("newlook", [-34, -5.5, 36, 33.4], [-3, 24, 0]);
  scene(Q, { later: true });
  Q.light = { top: 0x4f9ed6, hor: 0xe6eee4, fog: [0xd8e6e6, 260, 1400], sun: [0xfff2d0, 2.8, -40, 60, 40], hemi: [0xffffff, 0x8aa0a0, 2.6] };
  person(Q, "marcia94", "marcia94", -2.5, 2.2, face(-2.5, 2.2, 4, -4), { kind: "idle" });
  person(Q, "hines94", "hines94", -12.6, 1.4, face(-12.6, 1.4, -9, -6), { kind: "idle" });
  const guests = [[-7, 6, "aj_guest94a"], [-5.8, 6.6, "aj_guest94b"], [4, 6.2, "aj_guest94c"], [5.4, 5.6, "aj_guest94b"], [12, 7, "aj_guest94a"], [-18, 9, "aj_guest94c"]];
  guests.forEach(([x, z, look]) => crowd(Q, look, x, z, face(x, z, 6, -8), { kind: "watch", at: [6, -8], react: ["Wave", "Nod"], every: [5, 9] }));
  Q.keepOff = [{ pts: [[-3, 24], [-3, 12], [-3, 4]], w: 1.4 }];
  Q.lookViews = {
    tail94: { p: [24.5, 2.6, 6.5], look: [24.0, 3.75 + 5.6, -8.0], fov: 38 },   /* named for the look (steps.js LOOKS.tail94): as "tail" it was never found, so the look had no close-up (the sweep, 26 November 2026) */
    nose: { p: [-9.5, 1.7, 3.2], look: [-3.4, 4.4, -6.1], fov: 46 },
  };
  /* the new look's first flight (FILMS.newflight): the same way out as in 1969, watched from the apron by the hangar */
  /* "Everyone steps back from the plane." (the caption at 4.9 s): the people on the apron walk back out of the sweep of her wing before she moves
     (owner, 30 November 2026: "people need to step back... that's dangerous"). Her wing tip reaches 13.6 m from her centre line as she turns and taxis
     west, so each goes to at least 19 m back, 5 m clear, walking, then turns to watch. They are held while the film plays (engine/ambient.js life.hold)
     and put back when it stops. */
  const smooth = (k) => k * k * (3 - 2 * k), homes = new Map(), lifeOf = (n) => (Q.people.includes(n) ? Q.storyLife : Q.life), SAFE_Z = 19;
  const takeoffRun = Q.films.takeoff;
  Q.films.newflight = (t) => {
    takeoffRun(t);
    const folk = [...Q.people, ...Q.extras].filter((n) => n.m && n.m.visible && n.amb);
    folk.forEach((n, i) => {
      const m = n.m;
      if (t < 0) {
        const h = homes.get(n); if (h) { m.position.set(h.x, m.position.y, h.z); m.rotation.y = h.ry; lifeOf(n).hold(n, false); homes.delete(n); }
        return;
      }
      if (!homes.has(n)) { homes.set(n, { x: m.position.x, z: m.position.z, ry: m.rotation.y }); lifeOf(n).hold(n, true); }
      const h = homes.get(n), goalZ = Math.max(h.z, SAFE_Z + (i % 3) * 1.4), k = smooth(Math.max(0, Math.min(1, (t - 3.2) / 6)));   /* a walk of about 2 m a second */
      m.position.x = h.x; m.position.z = h.z + (goalZ - h.z) * k;
      if (k > 0 && k < 1) { m.rotation.y = 0; n.ctl?.play("Walk"); }   /* turns away and walks */
      else { m.rotation.y = k >= 1 ? face(h.x, goalZ, APRON.plane.x, APRON.plane.z) : h.ry; if (k >= 1 || t < 3.2) n.ctl?.play("Idle"); }
    });
  };
  Q.films.reveal = () => {};   /* the plane stands still; the camera does the work (content.js FILMS.reveal) */
  Q.view = { pos: [-3, 1.6, 20], look: [6, 3.2, -8] };
  Q.enter = () => Q.films.newflight(-1);
  return Q;
}
/* 6. Aunt Marcia's front room in Kingston, April 2010, in the evening: tiled floor, painted walls, a louvre window with a grille, a sofa, a low table
   with her old box on it, a television, pictures. A general picture of a Kingston home of the time, made for the game. */
/* a flower head seen close in the box look (review, 15 December 2026: the heads were eight-sided balls, faceted lumps in front of the box): five smooth
   petals opening round a yellow centre, one mesh per flower */
const _petal = new THREE.SphereGeometry(0.02, 14, 10);
function bloom(c) {
  const f = new THREE.Group(), pm = solid(c, 0.8);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, pt = new THREE.Mesh(_petal, pm); pt.scale.set(1.25, 0.32, 0.7); pt.position.set(Math.cos(a) * 0.02, 0.004, Math.sin(a) * 0.02); pt.rotation.set(0, -a, 0.25); f.add(pt); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), solid(0xf2c230, 0.7)); eye.position.y = 0.008; f.add(eye);
  return f;
}
export const ROOM = { x0: -2.6, x1: 2.6, z0: -2.2, z1: 2.4, h: 2.7, box: [0.35, 0.47, -0.55] };
function home() {
  const R = ROOM, Q = base("home", [R.x0 + 0.1, R.z0 + 0.1, R.x1 - 0.1, R.z1 - 0.1], [0.4, 1.9, 0.4]); /* clear of Mum by the door (the audit had her on the start) */
  Q.indoor = true;
  Q.light = { top: 0x2a3550, hor: 0x7a6a7a, stars: 0, fog: [0x2a2a30, 30, 120], sun: [0xffd8a8, 0.6, -10, 20, 10], hemi: [0xfff0dc, 0x8a7a6a, 2.2], fill: 1.2 };
  Q.beds = { ...PLACE_BEDS.home };
  const g = Q.group, W = R.x1 - R.x0, D = R.z1 - R.z0, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;
  const tiles = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.5 });
  box(W, 0.04, D, tiles, cx, -0.02, cz, g);
  for (let x = R.x0 + 0.5; x < R.x1; x += 0.5) box(0.01, 0.002, D, solid(0xb8b0a0, 0.6), x, 0.001, cz, g);
  for (let z = R.z0 + 0.5; z < R.z1; z += 0.5) box(W, 0.002, 0.01, solid(0xb8b0a0, 0.6), cx, 0.001, z, g);
  const paint = solid(0xcfe0c8, 0.9), trim = solid(0xf2efe6, 0.7), wood = solid(0x6a4630, 0.6), dark = solid(0x2a2522, 0.6);
  box(W, R.h, 0.1, paint, cx, R.h / 2, R.z0 - 0.05, g);
  /* the front wall has a real doorway (owner, 5 December 2026: "the door has no opening"): wall to the left of it, wall to the right, a lintel over it,
     and outside a porch floor and an evening backdrop, so you see out through it. The doorway runs from x -2.2 to -1.3 and is 2.1 m high. */
  box(-2.2 - R.x0, R.h, 0.1, paint, (R.x0 - 2.2) / 2, R.h / 2, R.z1 + 0.05, g);
  box(R.x1 + 1.3, R.h, 0.1, paint, (R.x1 - 1.3) / 2, R.h / 2, R.z1 + 0.05, g);
  box(0.9, R.h - 2.1, 0.1, paint, -1.75, 2.1 + (R.h - 2.1) / 2, R.z1 + 0.05, g);
  box(0.84, 0.02, 0.1, solid(0x9a9488, 0.7), -1.75, 0.01, R.z1 + 0.05, g);   /* the threshold */
  for (const x of [-2.17, -1.33]) box(0.02, 2.1, 0.1, trim, x, 1.05, R.z1 + 0.05, g);   /* the sides of the opening, so the wall has a thickness */
  box(0.84, 0.02, 0.1, trim, -1.75, 2.09, R.z1 + 0.05, g);
  /* What is outside the front door (owner, 5 December 2026: "let what is seen outside be accurate"). A general Kingston house, made for the game, in the evening: a
     veranda with a white iron grille and gate (the same white as the window grille), a front yard with a concrete path, a concrete block wall with an iron gate between
     concrete columns (the National Library of Jamaica's photographs of Kingston and Spanish Town houses show metal and concrete fencing with a metal gate on concrete
     columns), a hibiscus hedge, then the neighbours' zinc and concrete roofs, trees, a power pole with its wires, and the foothills of the Blue Mountains that stand
     behind Kingston to the north. The door looks north; the sun has set to the west (left of the door), so the glow is at the left of the sky. */
  const out = grp(g, 0, 0, R.z1), iron = solid(0xf2efe6, 0.55), ironD = solid(0x26302b, 0.6), conc = solid(0xa9a396, 0.9), wallC = solid(0xb6a784, 0.92), grass = solid(0x45573a, 1);
  box(5, 0.04, 1.5, conc, -1.75, -0.02, 0.85, out);   /* the veranda floor */
  box(32, 0.04, 5, grass, -1.75, -0.03, 4.15, out); box(1.0, 0.03, 4.4, solid(0x8f8a7e, 0.95), -1.75, -0.005, 3.8, out);   /* the front yard, a concrete path to the gate */
  const bars = (x0, x1, z, h, step, mat, parent) => { for (let x = x0; x <= x1 + 0.001; x += step) box(0.018, h, 0.018, mat, x, h / 2, z, parent); };
  const grille = grp(out, 0, 0, 0);
  bars(-3.55, 0.05, 1.55, 2.3, 0.1, iron, grille); for (const y of [0.12, 1.2, 2.3]) box(3.62, 0.03, 0.03, iron, -1.75, y, 1.55, grille);   /* the front of the veranda: bars and three rails */
  for (let x = -3.33; x < 0.05; x += 0.44) for (const r of [-1, 1]) { const d = box(0.3, 0.014, 0.014, iron, x, 1.75, 1.55, grille); d.rotation.z = r * Math.PI / 4; }   /* the crossed pattern between the rails */
  for (const x of [-3.55, 0.05]) { box(0.03, 0.03, 1.5, iron, x, 2.3, 0.85, grille); box(0.03, 0.03, 1.5, iron, x, 1.2, 0.85, grille); for (let z = 0.1; z <= 1.5; z += 0.1) box(0.018, 2.3, 0.018, iron, x, 1.15, z, grille); }   /* the two ends, enclosed too */
  for (const x of [-2.2, -1.3]) box(0.04, 2.3, 0.04, iron, x, 1.15, 1.55, grille);   /* the gate posts, in line with the front door */
  box(0.05, 0.08, 0.03, solid(0x9a7a32, 0.4, 0.5), -1.38, 1.1, 1.58, grille);   /* a padlock */
  const wallZ = 5.6, hedgeT = cv(1024, 96, (x, Wd, Hd) => { x.clearRect(0, 0, Wd, Hd); for (let i = 0; i < 520; i++) { const px = (i * 193) % Wd, py = 18 + ((i * 71) % (Hd - 22)); x.fillStyle = ["#2c4a2a", "#356036", "#244222", "#3c6a3a"][i % 4]; x.beginPath(); x.ellipse(px, py, 15, 9, ((i * 37) % 7) * 0.4, 0, 7); x.fill(); } for (let i = 0; i < 70; i++) { const px = (i * 227 + 40) % Wd, py = 24 + ((i * 59) % (Hd - 40)); x.fillStyle = i % 5 ? "#cf2f2a" : "#e8731c"; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); x.fillStyle = "#f3d27a"; x.beginPath(); x.arc(px, py, 1.6, 0, 7); x.fill(); } });
  const hedgeM = new THREE.MeshStandardMaterial({ map: hedgeT, roughness: 1, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }); hedgeM.userData.noGlow = true;
  const hedge = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 1.3), hedgeM); hedge.position.set(-2.2, 0.65, wallZ - 0.2); hedge.rotation.y = Math.PI; out.add(hedge);   /* the hibiscus hedge, in flower, along the inside of the wall */
  box(6.5, 1.4, 0.18, wallC, -5.75, 0.7, wallZ, out); box(6.5, 1.4, 0.18, wallC, 2.25, 0.7, wallZ, out);   /* the concrete block wall, either side of the gate */
  box(6.6, 0.05, 0.26, solid(0xcfc2a2, 0.9), -5.75, 1.425, wallZ, out); box(6.6, 0.05, 0.26, solid(0xcfc2a2, 0.9), 2.25, 1.425, wallZ, out);   /* its coping */
  for (const x of [-2.35, -1.15]) { box(0.3, 1.7, 0.3, wallC, x, 0.85, wallZ, out); box(0.4, 0.06, 0.4, solid(0xcfc2a2, 0.9), x, 1.73, wallZ, out); }   /* the concrete columns and their caps */
  bars(-2.1, -1.3, wallZ, 1.4, 0.1, ironD, out); for (const y of [0.15, 0.75, 1.38]) box(0.95, 0.03, 0.03, ironD, -1.7, y, wallZ, out);   /* the iron gate, shut */
  const WB = 2048, HB = 512, ground = HB * 0.978, eye = ground - 1.5 * 56.9;
  const dusk = cv(WB, HB, (x, Wd, Hd) => {
    const h = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };   /* a steady pseudo random, so the picture is the same every time */
    const sky = x.createLinearGradient(0, 0, 0, eye + 30); sky.addColorStop(0, "#2d2c5a"); sky.addColorStop(0.45, "#5b4a7c"); sky.addColorStop(0.75, "#b06a7a"); sky.addColorStop(1, "#e8a470"); x.fillStyle = sky; x.fillRect(0, 0, Wd, Hd);
    const glow = x.createRadialGradient(Wd * 0.18, eye + 10, 10, Wd * 0.18, eye + 10, Wd * 0.4); glow.addColorStop(0, "rgba(255,190,100,0.65)"); glow.addColorStop(1, "rgba(255,190,100,0)"); x.fillStyle = glow; x.fillRect(0, 0, Wd, Hd);   /* the afterglow, west, at the left */
    for (let i = 0; i < 26; i++) { x.fillStyle = i % 3 ? "rgba(255,170,150,0.16)" : "rgba(60,50,100,0.2)"; x.beginPath(); x.ellipse(h(i) * Wd, 60 + h(i + 50) * (eye - 160), 80 + h(i + 9) * 150, 5 + h(i + 3) * 8, 0, 0, 7); x.fill(); }   /* thin streaks of evening cloud */
    const ridge = (base, a1, a2, a3, col, k) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, Hd); for (let px = 0; px <= Wd; px += 8) x.lineTo(px, base - a1 * Math.sin(px * 0.004 + k) - a2 * Math.sin(px * 0.011 + k * 2) - a3 * Math.sin(px * 0.029 + k * 3)); x.lineTo(Wd, Hd); x.fill(); };
    ridge(eye - 125, 42, 20, 7, "#4b4a7c", 1);   /* the Blue Mountains, high and hazy */
    ridge(eye - 62, 26, 12, 4, "#3a3a68", 4);   /* the foothills in front of them */
    const mist = x.createLinearGradient(0, eye - 90, 0, eye + 20); mist.addColorStop(0, "rgba(220,170,170,0)"); mist.addColorStop(1, "rgba(235,180,150,0.5)"); x.fillStyle = mist; x.fillRect(0, eye - 90, Wd, 110);
    for (let i = 0; i < 40; i++) {   /* the neighbours: concrete flat roofs and zinc roofs, a few windows lit */
      const w = 70 + h(i) * 70, hh = 34 + h(i + 7) * 40, px = (i / 40) * Wd + h(i + 3) * 30 - 20, top = eye + 18 - hh;
      x.fillStyle = ["#6a5a62", "#5a5668", "#716660", "#4e4c60"][i % 4]; x.fillRect(px, top, w, hh + 60);
      if (i % 2) { x.fillStyle = "#4a4858"; x.beginPath(); x.moveTo(px - 4, top + 1); x.lineTo(px + w / 2, top - 22); x.lineTo(px + w + 4, top + 1); x.fill(); }   /* a zinc roof, pitched */
      else { x.fillStyle = "#867a80"; x.fillRect(px - 3, top - 4, w + 6, 6); }   /* a concrete roof with its lip */
      for (let k = 0; k < 3; k++) { x.fillStyle = h(i * 3 + k) > 0.55 ? "#f2c466" : "#2a2838"; x.fillRect(px + 10 + k * (w / 3.4), top + 14, 11, 14); }
    }
    for (let i = 0; i < 22; i++) { const px = h(i + 90) * Wd, ty = eye + 18; x.fillStyle = "#19241f"; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(px + (k - 1.5) * 30, ty - 28 - h(i * 4 + k) * 18, 38, 26 + h(i + k) * 12, 0, 0, 7); x.fill(); } x.fillRect(px - 5, ty - 28, 10, 40); }   /* mango and breadfruit crowns, dark */
    for (let i = 0; i < 9; i++) { const px = 120 + i * 220 + h(i + 130) * 80, ty = eye + 18; x.strokeStyle = "#241c18"; x.lineWidth = 7; x.beginPath(); x.moveTo(px, ty + 30); x.quadraticCurveTo(px + 14, ty - 80, px + 6, ty - 200); x.stroke(); x.strokeStyle = "#16241c"; x.lineWidth = 4; for (let f = 0; f < 9; f++) { const an = f / 9 * Math.PI * 2; x.beginPath(); x.moveTo(px + 6, ty - 200); x.quadraticCurveTo(px + 6 + Math.cos(an) * 45, ty - 200 + Math.sin(an) * 20 - 16, px + 6 + Math.cos(an) * 85, ty - 200 + Math.sin(an) * 42 + 10); x.stroke(); } }   /* coconut palms */
    const pole = Wd * 0.62; x.fillStyle = "#1e1814"; x.fillRect(pole - 5, 120, 10, ground - 120); x.fillRect(pole - 46, 150, 92, 7); x.fillRect(pole - 34, 190, 68, 6);   /* a power pole and its crossarms */
    x.strokeStyle = "rgba(20,16,20,0.85)"; x.lineWidth = 2; for (const [dx, y0] of [[-44, 153], [0, 153], [44, 153], [-32, 193], [32, 193]]) { x.beginPath(); x.moveTo(0, y0 + 20 + dx * 0.1); x.quadraticCurveTo(pole + dx, y0 + 26 + Math.abs(dx) * 0.1, Wd, y0 + 12 - dx * 0.1); x.stroke(); }   /* the wires across the sky */
  });
  const duskM = new THREE.MeshBasicMaterial({ map: dusk }); duskM.userData.noGlow = true;
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(36, 9), duskM); outside.position.set(-1.75, 4.3, R.z1 + 11); outside.rotation.y = Math.PI; g.add(outside);
  box(0.1, R.h, D, paint, R.x0 - 0.05, R.h / 2, cz, g);
  box(0.1, R.h, D, paint, R.x1 + 0.05, R.h / 2, cz, g);
  box(W, 0.06, D, trim, cx, R.h, cz, g);
  for (const [x, z, w, d] of [[cx, R.z0, W, 0.02], [(R.x0 - 2.2) / 2, R.z1, -2.2 - R.x0, 0.02], [(R.x1 - 1.3) / 2, R.z1, R.x1 + 1.3, 0.02], [R.x0, cz, 0.02, D], [R.x1, cz, 0.02, D]]) box(w, 0.1, d, trim, x, 0.05, z, g);   /* the skirting stops at the doorway */
  /* the window on the left wall: glass louvres, half open, with a white grille in front and the evening outside */
  const ev = new THREE.MeshBasicMaterial({ color: 0x5a4a78 }); ev.userData.noGlow = true;
  box(0.02, 1.1, 1.3, ev, R.x0 + 0.01, 1.55, 0.2, g);
  for (let i = 0; i < 9; i++) { const l = box(0.1, 0.012, 1.24, solid(0xb8c8cc, 0.15, 0.2), R.x0 + 0.06, 1.06 + i * 0.12, 0.2, g); l.rotation.z = 0.5; }
  for (let i = 0; i <= 6; i++) box(0.02, 1.12, 0.02, trim, R.x0 + 0.13, 1.55, 0.2 - 0.65 + i * (1.3 / 6), g);
  for (let i = 0; i <= 4; i++) box(0.02, 0.02, 1.32, trim, R.x0 + 0.13, 1.0 + i * 0.275, 0.2, g);
  /* the sofa against the back wall, the low table, the television on its stand, a lamp, pictures */
  /* sofa and armchair, one set in teal (owner, 5 December 2026: "the room itself could have a little more detail like the couches and the cushions and the
     rug looks too much like the couches"): a wooden-legged frame, loose seat cushions with a seam between, rolled arms, a buttoned back, piping. Each is ONE group
     with its parts inside it, so the audit never compares a cushion with the seat it rests on (CLAUDE.md rule 8). The seat top stays at 0.42 m for the people who sit. */
  const upholster = (grpOut, { w, d = 0.8, arm = 0.18, seats = 1, buttons = 3 }) => {
    const frame = solid(0x1f4a4e, 0.92), seatC = solid(0x2d686c, 0.95), backC = solid(0x28606a, 0.95), pipe = solid(0x17383c, 0.9), btn = solid(0x12302f, 0.6), inner = w - 2 * arm;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.028, 0.02, 0.08, wood, sx * (w / 2 - 0.07), 0.04, sz * (d / 2 - 0.07), grpOut, 8);   /* turned wooden feet */
    box(w, 0.18, d, frame, 0, 0.17, 0, grpOut);   /* the base */
    const cw = inner / seats - 0.012;
    for (let i = 0; i < seats; i++) {
      const x = -inner / 2 + (i + 0.5) * (inner / seats);
      box(cw, 0.16, d - 0.18, seatC, x, 0.34, 0.09, grpOut);   /* a loose seat cushion, top at 0.42 */
      box(cw, 0.014, 0.014, pipe, x, 0.415, d / 2 - 0.005, grpOut); box(cw, 0.014, 0.014, pipe, x, 0.275, d / 2 - 0.005, grpOut);   /* piping on its front edge, top and bottom */
    }
    for (const sx of [-1, 1]) {
      box(arm, 0.36, d, frame, sx * (w / 2 - arm / 2), 0.44, 0, grpOut);   /* the arm */
      const roll = cyl(arm * 0.5, arm * 0.5, d, seatC, sx * (w / 2 - arm / 2), 0.62, 0, grpOut, 12); roll.rotation.x = Math.PI / 2;   /* its rolled top */
    }
    box(inner, 0.5, 0.18, backC, 0, 0.67, -d / 2 + 0.09, grpOut);   /* the back */
    const top = cyl(0.09, 0.09, inner, backC, 0, 0.92, -d / 2 + 0.09, grpOut, 12); top.rotation.z = Math.PI / 2;   /* its rolled top */
    box(inner, 0.012, 0.012, pipe, 0, 0.45, -d / 2 + 0.185, grpOut);   /* a seam where the back meets the seat */
    for (let c = 0; c < buttons; c++) for (const y of [0.58, 0.76]) { const b = cyl(0.016, 0.016, 0.012, btn, -inner / 2 + (c + 0.5) * (inner / buttons), y, -d / 2 + 0.186, grpOut, 8); b.rotation.x = Math.PI / 2; }   /* the buttons */
  };
  const sofa = grp(g, 0.2, 0, -1.75);
  upholster(sofa, { w: 2.0, d: 0.8, arm: 0.18, seats: 2, buttons: 4 });
  /* throw cushions on the free end of the sofa (Aunt Marcia sits at the other), a folded blanket on the left arm: patterned, not plain squares */
  const throwTex = (draw) => { const m = new THREE.MeshStandardMaterial({ map: cv(64, 64, draw), roughness: 0.95 }); return m; };
  const cushionA = throwTex((x, W, H) => { x.fillStyle = "#d89a2a"; x.fillRect(0, 0, W, H); x.strokeStyle = "#f4e2b0"; x.lineWidth = 3; x.strokeRect(5, 5, W - 10, H - 10); x.fillStyle = "#8a3a20"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(14 + i * 18, 20 + j * 18 + 7); x.lineTo(23 + i * 18, 20 + j * 18); x.lineTo(32 + i * 18, 20 + j * 18 + 7); x.lineTo(23 + i * 18, 20 + j * 18 + 14); x.closePath(); x.fill(); } });
  const cushionB = throwTex((x, W, H) => { x.fillStyle = "#efe6cf"; x.fillRect(0, 0, W, H); x.fillStyle = "#2a4a78"; for (let i = 0; i < 5; i++) x.fillRect(0, 6 + i * 13, W, 5); x.fillStyle = "#c8452a"; for (let i = 0; i < 5; i++) x.fillRect(0, 12 + i * 13, W, 2); });
  for (const [x, z, rz, m] of [[0.6, -0.13, 0.07, cushionA], [0.22, -0.11, -0.05, cushionB]]) { const cu = box(0.38, 0.36, 0.12, m, x, 0.61, z, sofa); cu.rotation.x = -0.2; cu.rotation.z = rz; cu.userData.rests = true; }   /* userData.rests: the audit checks it does not sink into the seat or back (engine/audit.js) */
  const blanket = throwTex((x, W, H) => { x.fillStyle = "#e8dcc0"; x.fillRect(0, 0, W, H); x.fillStyle = "#a8452a"; x.fillRect(0, 8, W, 6); x.fillRect(0, 50, W, 6); x.fillStyle = "#2f5f62"; x.fillRect(0, 18, W, 3); x.fillRect(0, 43, W, 3); });
  for (const bl of [box(0.2, 0.03, 0.46, blanket, -0.91, 0.715, 0.0, sofa), box(0.03, 0.26, 0.46, blanket, -1.025, 0.595, 0.0, sofa), box(0.03, 0.14, 0.46, blanket, -0.795, 0.655, 0.0, sofa)]) bl.userData.rests = true;   /* a blanket draped over the left arm: across the top and down both sides */
  wall(Q, -0.85, -2.2, 1.25, -1.33);
  const table = grp(g, 0.35, 0, -0.45);   /* centred on the rug; 10 cm further from the sofa than before, so the way past it into the far corner is wide enough to walk (the audit, 5 December 2026) */
  box(1.1, 0.04, 0.6, wood, 0, 0.43, 0, table);
  for (const [x, z] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) box(0.04, 0.42, 0.04, wood, x, 0.21, z, table);
  /* on the table, inside its group: a lace doily with a glass vase of flowers, and two magazines */
  cyl(0.15, 0.15, 0.006, solid(0xf4eedc, 0.95), 0.38, 0.453, 0.14, table, 16);
  cyl(0.045, 0.06, 0.16, solid(0x7fb4b8, 0.3), 0.38, 0.536, 0.14, table, 12).userData.rests = true;
  for (const [dx, dz, h, c] of [[-0.03, 0.0, 0.22, 0xd8322a], [0.03, 0.02, 0.26, 0xf2c230], [0.0, -0.03, 0.2, 0xf4f0e6], [0.04, -0.02, 0.24, 0xe8742b], [-0.04, 0.03, 0.27, 0xd8322a]]) { cyl(0.004, 0.004, h, solid(0x3f7a3a, 0.8), 0.38 + dx, 0.6 + h / 2 - 0.06 + 0.0, 0.14 + dz, table, 5); const f = bloom(c); f.position.set(0.38 + dx * 1.6, 0.6 + h - 0.06, 0.14 + dz * 1.6); f.rotation.set(0.5 * dz * 20, dx * 30, 0.4 * dx * 20); table.add(f); }
  box(0.3, 0.012, 0.22, solid(0xd8b060, 0.8), -0.38, 0.456, 0.1, table); box(0.28, 0.012, 0.2, solid(0x5a86a8, 0.8), -0.37, 0.468, 0.11, table).rotation.y = 0.2;
  wall(Q, -0.25, -0.78, 0.95, -0.12);
  const tv = grp(g, 2.2, 0, 0.3);
  box(0.45, 0.55, 1.3, wood, 0, 0.275, 0, tv); box(0.08, 0.5, 0.85, dark, -0.05, 0.84, 0, tv);
  const screen = new THREE.MeshBasicMaterial({ color: 0x334455 }); box(0.01, 0.42, 0.76, screen, -0.1, 0.84, 0, tv);
  wall(Q, 1.95, -0.4, 2.55, 1.0);
  const lampL = new THREE.PointLight(0xffd8a0, 2.2, 7, 1.4); lampL.position.set(-1.6, 2.0, -1.4); g.add(lampL);
  cyl(0.12, 0.16, 0.25, solid(0xf2e6c8, 0.8), -1.6, 2.45, -1.4, g, 12); /* the ceiling light's shade */
  cyl(0.012, 0.012, 0.12, solid(0x2a2a2a, 0.6), -1.6, 2.63, -1.4, g, 6); /* the flex it hangs from, up to the ceiling */
  /* pictures on the back wall, painted so they read as pictures (owner, 5 December 2026: "let them actually look like pictures please"; they were
     plain squares of colour, and the first jet's frame overlapped two of them): the Blue Mountains, a doctor bird on a hibiscus, a beach with a
     fishing canoe, each in a wooden frame with a pale mount, spaced along the wall over the sofa with the first jet in the middle */
  const picture = (draw, w, h, x, y) => {
    box(w + 0.07, h + 0.07, 0.025, wood, x, y, R.z0 + 0.0125, g);   /* the frame */
    box(w + 0.02, h + 0.02, 0.006, solid(0xf2ecdc, 0.9), x, y, R.z0 + 0.027, g);   /* the mount */
    const pm = new THREE.MeshStandardMaterial({ map: cv(256, Math.round(256 * h / w), draw), roughness: 0.55 }); pm.userData.noGlow = true;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), pm); pic.position.set(x, y, R.z0 + 0.031); g.add(pic);
  };
  /* the Blue Mountains: blue ridges one behind the other, a few clouds on the peaks, green hills and a red-roofed house in front */
  picture((x, W, H) => {
    const sk = x.createLinearGradient(0, 0, 0, H * 0.6); sk.addColorStop(0, "#7fb2de"); sk.addColorStop(1, "#e8eef0"); x.fillStyle = sk; x.fillRect(0, 0, W, H);
    const ridge = (y0, amp, f, ph, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 4) x.lineTo(i, y0 - amp * (0.6 * Math.sin(i * f + ph) + 0.4 * Math.sin(i * f * 2.3 + ph * 1.7))); x.lineTo(W, H); x.closePath(); x.fill(); };
    ridge(H * 0.42, 22, 0.021, 1.2, "#6f86a8"); ridge(H * 0.5, 18, 0.03, 2.4, "#55708f");
    x.fillStyle = "rgba(255,255,255,0.75)"; for (const [cx, cy, r] of [[70, H * 0.26, 16], [92, H * 0.24, 12], [180, H * 0.3, 14]]) { x.beginPath(); x.ellipse(cx, cy, r * 2, r * 0.7, 0, 0, 7); x.fill(); }
    ridge(H * 0.66, 14, 0.04, 0.3, "#4f7a46"); ridge(H * 0.8, 9, 0.05, 3.1, "#6a9a4c");
    x.fillStyle = "#f0e6d0"; x.fillRect(150, H * 0.71, 26, 16); x.fillStyle = "#b8432e"; x.beginPath(); x.moveTo(146, H * 0.71); x.lineTo(163, H * 0.71 - 10); x.lineTo(180, H * 0.71); x.closePath(); x.fill();
    x.fillStyle = "#3a5a30"; for (const tx of [40, 58, 210, 228]) { x.beginPath(); x.arc(tx, H * 0.78, 9, 0, 7); x.fill(); }
  }, 0.5, 0.36, -1.3, 1.72);
  /* a doctor bird (the streamertail, Jamaica's national bird) by a red hibiscus: green body, black head, red bill, two long tail streamers */
  picture((x, W, H) => {
    x.fillStyle = "#efe6cf"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#5a4630"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, H * 0.78); x.quadraticCurveTo(W * 0.5, H * 0.66, W, H * 0.84); x.stroke();
    x.fillStyle = "#3f7a3a"; for (const [lx, ly, a] of [[50, H * 0.76, -0.5], [160, H * 0.75, 0.5], [215, H * 0.82, -0.3]]) { x.save(); x.translate(lx, ly); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 30, 12, 0, 0, 7); x.fill(); x.restore(); }
    const hx = 178, hy = H * 0.66; x.fillStyle = "#d42a2a"; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; x.beginPath(); x.ellipse(hx + Math.cos(a) * 24, hy + Math.sin(a) * 24, 25, 16, a, 0, 7); x.fill(); }
    x.fillStyle = "#f2d040"; x.fillRect(hx - 3, hy - 40, 6, 40);
    x.save(); x.translate(100, H * 0.36); x.scale(2.1, 2.1);
    x.strokeStyle = "#1a2a20"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-14, 6); x.quadraticCurveTo(-44, 30, -50, 70); x.moveTo(-12, 8); x.quadraticCurveTo(-34, 36, -34, 76); x.stroke();
    x.fillStyle = "#2f9a4a"; x.beginPath(); x.ellipse(0, 0, 21, 11, -0.35, 0, 7); x.fill();
    x.fillStyle = "#1e6a34"; x.beginPath(); x.ellipse(-3, -3, 17, 6, -0.8, 0, 7); x.fill();
    x.fillStyle = "#14161a"; x.beginPath(); x.arc(17, -9, 8, 0, 7); x.fill();
    x.fillStyle = "#d8322a"; x.beginPath(); x.moveTo(24, -11); x.lineTo(46, -5); x.lineTo(24, -6); x.closePath(); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(19, -11, 1.6, 0, 7); x.fill();
    x.restore();
  }, 0.35, 0.44, -0.6, 1.72);
  /* a beach: blue sea, a white line of surf, sand, two coconut palms and a painted fishing canoe drawn up */
  picture((x, W, H) => {
    const sk = x.createLinearGradient(0, 0, 0, H * 0.45); sk.addColorStop(0, "#5aa0d8"); sk.addColorStop(1, "#d8ecf2"); x.fillStyle = sk; x.fillRect(0, 0, W, H);
    const se = x.createLinearGradient(0, H * 0.45, 0, H * 0.68); se.addColorStop(0, "#1f6fa0"); se.addColorStop(1, "#3fb0b8"); x.fillStyle = se; x.fillRect(0, H * 0.45, W, H * 0.23);
    x.fillStyle = "#ffffff"; x.fillRect(0, H * 0.67, W, 3); x.fillStyle = "#ead9a6"; x.fillRect(0, H * 0.68, W, H * 0.32);
    x.fillStyle = "#c33a2a"; x.beginPath(); x.moveTo(120, H * 0.82); x.lineTo(210, H * 0.82); x.lineTo(196, H * 0.9); x.lineTo(128, H * 0.9); x.closePath(); x.fill(); x.fillStyle = "#f2d040"; x.fillRect(124, H * 0.82, 82, 3);
    for (const [px, lean] of [[40, 0.25], [70, -0.15]]) { x.strokeStyle = "#7a5a3a"; x.lineWidth = 5; x.beginPath(); x.moveTo(px, H * 0.92); x.quadraticCurveTo(px + lean * 40, H * 0.55, px + lean * 70, H * 0.25); x.stroke();
      const tx = px + lean * 70, ty = H * 0.25; x.strokeStyle = "#2f7a34"; x.lineWidth = 4; for (let k = 0; k < 7; k++) { const a = -Math.PI + (k / 6) * Math.PI; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * 22, ty - 14 + Math.sin(a) * 6, tx + Math.cos(a) * 38, ty + 10); x.stroke(); } }
  }, 0.45, 0.34, 0.95, 1.72);
  /* the room furnished (owner, 30 November 2026: "inside the house.. more detail too.. why would someone be standing in the corner? perhaps they could be sitting"):
     a rug under the table, an armchair and a stool, a sideboard with a lamp, photographs and a plant, a bookshelf, curtains, a ceiling fan, a doorway
     with its door, a clock, a framed picture of the first jet, and cushions on the sofa. Mum and Aunt Marcia sit (below). */
  { /* a woven rug, clearly not the sofa: a rust field, a navy and cream border, a diamond medallion and fringe at both ends */
    const rugTex = cv(256, 180, (x, Wd, Hd) => {
      x.fillStyle = "#b5522f"; x.fillRect(0, 0, Wd, Hd);
      x.fillStyle = "#1f2f58"; x.fillRect(0, 0, Wd, 14); x.fillRect(0, Hd - 14, Wd, 14); x.fillRect(0, 0, 14, Hd); x.fillRect(Wd - 14, 0, 14, Hd);
      x.strokeStyle = "#efe2bd"; x.lineWidth = 3; x.strokeRect(20, 20, Wd - 40, Hd - 40); x.lineWidth = 1.5; x.strokeStyle = "#d9a441"; x.strokeRect(27, 27, Wd - 54, Hd - 54);
      x.fillStyle = "#efe2bd"; for (let i = 0; i < 22; i++) { x.fillRect(4 + i * 11.4, 5, 5, 4); x.fillRect(4 + i * 11.4, Hd - 9, 5, 4); } for (let j = 0; j < 14; j++) { x.fillRect(5, 4 + j * 12, 4, 5); x.fillRect(Wd - 9, 4 + j * 12, 4, 5); }
      const cx = Wd / 2, cy = Hd / 2; x.fillStyle = "#1f2f58"; x.beginPath(); x.moveTo(cx, cy - 56); x.lineTo(cx + 78, cy); x.lineTo(cx, cy + 56); x.lineTo(cx - 78, cy); x.closePath(); x.fill();
      x.fillStyle = "#efe2bd"; x.beginPath(); x.moveTo(cx, cy - 42); x.lineTo(cx + 58, cy); x.lineTo(cx, cy + 42); x.lineTo(cx - 58, cy); x.closePath(); x.fill();
      x.fillStyle = "#b5522f"; x.beginPath(); x.moveTo(cx, cy - 26); x.lineTo(cx + 36, cy); x.lineTo(cx, cy + 26); x.lineTo(cx - 36, cy); x.closePath(); x.fill();
      x.fillStyle = "#d9a441"; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill();
      x.fillStyle = "#d9a441"; for (const [px, py] of [[48, 48], [Wd - 48, 48], [48, Hd - 48], [Wd - 48, Hd - 48]]) { x.beginPath(); x.moveTo(px, py - 10); x.lineTo(px + 10, py); x.lineTo(px, py + 10); x.lineTo(px - 10, py); x.closePath(); x.fill(); }
      for (let n = 0; n < 900; n++) { x.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,240,200,0.05)"; x.fillRect(Math.random() * Wd, Math.random() * Hd, 2, 1); }   /* the weave */
    });
    box(2.4, 0.012, 1.7, new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.98 }), 0.3, 0.006, -0.45, g);
    const fringe = new THREE.MeshStandardMaterial({ map: cv(8, 64, (x, Wd, Hd) => { x.fillStyle = "#efe2bd"; x.fillRect(0, 0, Wd, Hd); x.fillStyle = "#c9b98c"; for (let n = 0; n < 32; n++) x.fillRect(0, n * 2, Wd, 1); }), roughness: 1 });
    for (const sx of [-1, 1]) box(0.09, 0.006, 1.64, fringe, 0.3 + sx * 1.245, 0.003, -0.45, g);   /* the fringe */
    /* an armchair by the table, facing the sofa (Mum sits in it) and a stool */
    /* the single seater on the left of the room, turned to face the television on the right wall (owner, 5 December 2026: "the tv behind the couch doesnt make sense", then "just change the side and direction of the single seater chair to face the tv"; it stood on the television's side, with its back to it) */
    const ARMAT = [-1.45, 0.0], ARMYAW = Math.atan2(2.1 - ARMAT[0], 0.3 - ARMAT[1]);
    const arm = grp(g, ARMAT[0], 0, ARMAT[1]); arm.rotation.y = ARMYAW;
    upholster(arm, { w: 0.78, d: 0.78, arm: 0.12, seats: 1, buttons: 2 });
    wall(Q, -1.9, -0.45, -1.0, 0.45);
    const stool = grp(g, -1.2, 0, -1.9); box(0.38, 0.05, 0.38, solid(0xcfa86a, 0.8), 0, 0.42, 0, stool); for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) box(0.03, 0.4, 0.03, wood, x, 0.2, z, stool); wall(Q, -1.42, -2.12, -0.98, -1.68);
    /* a sideboard against the right wall by the television: a lamp with a shade, framed photographs, a plant in a pot */
    const sb = grp(g, R.x1 - 0.3, 0, 1.55); box(0.45, 0.8, 1.2, wood, 0, 0.4, 0, sb); for (const z of [-0.3, 0.3]) box(0.01, 0.6, 0.5, solid(0x5a3a28, 0.6), -0.23, 0.42, z, sb);
    cyl(0.04, 0.06, 0.28, solid(0xcfd8e0, 0.4), 0, 0.94, 0.4, sb, 10); cyl(0.12, 0.17, 0.2, new THREE.MeshBasicMaterial({ color: 0xf6e7c0 }), 0, 1.18, 0.4, sb, 14).userData.glow = true;
    for (const [z, c] of [[-0.35, 0x9aa6b8], [-0.12, 0xb89a8a]]) { box(0.02, 0.2, 0.15, wood, 0, 0.9, z, sb).rotation.y = 0.5; box(0.01, 0.16, 0.11, solid(c, 0.8), -0.01, 0.9, z, sb).rotation.y = 0.5; }
    const pot = cyl(0.1, 0.08, 0.16, solid(0xa4553a, 0.8), 0, 0.88, -0.45, sb, 12); void pot; for (let i = 0; i < 7; i++) { const lf = box(0.04, 0.3, 0.012, solid(0x3f7a3a, 0.85), 0, 1.1, -0.45, sb); lf.rotation.z = (i - 3) * 0.28; lf.rotation.y = i * 0.9; lf.position.y = 1.08; }
    wall(Q, R.x1 - 0.6, 0.9, R.x1, 2.2);
    /* a bookshelf on the back wall's right corner, with books in rows */
    const bs = grp(g, 2.15, 0, R.z0 + 0.2); box(0.9, 1.7, 0.3, wood, 0, 0.85, 0, bs); for (let r = 0; r < 4; r++) { box(0.86, 0.02, 0.28, solid(0x5a3a28, 0.6), 0, 0.3 + r * 0.4, 0.01, bs); let bx0 = -0.4; for (let k = 0; k < 9; k++) { const w = 0.03 + ((k * 7 + r * 3) % 4) * 0.008, h = 0.24 + ((k * 5 + r) % 3) * 0.04; box(w, h, 0.2, solid([0x8a3a3a, 0x3a5a8a, 0x4a7a4a, 0xc89a3a, 0x6a4a7a][(k + r) % 5], 0.85), bx0 + w / 2, 0.32 + r * 0.4 + h / 2, 0.02, bs); bx0 += w + 0.012; } }
    wall(Q, 1.7, R.z0, 2.6, R.z0 + 0.4);
    /* curtains at the window, a ceiling fan, a clock, the first jet in a frame over the sofa */
    /* two panels, one each side of the window (it spans z -0.45 to 0.85), hung from a pole that reaches past both (owner, 5 December 2026: "curtain on the left not on the pole") */
    const pleat = [solid(0xae9040, 0.95), solid(0xc2a45a, 0.95)], poleM = solid(0x3a3a3a, 0.5), brass = solid(0x9a7a32, 0.4, 0.5);
    for (const [z0c, dir] of [[-0.5, -1], [0.9, 1]]) for (let k = 0; k < 4; k++) {
      const zz = z0c + dir * (0.0375 + k * 0.075);
      box(0.05, 1.5, 0.075, pleat[k % 2], R.x0 + 0.12 + (k % 2) * 0.03, 1.45, zz, g);   /* pleated: strips in two shades, every other one standing out */
      box(0.045, 0.045, 0.03, brass, R.x0 + 0.12, 2.22, zz, g);   /* a ring on the pole for each strip */
    }
    box(0.03, 0.03, 2.2, poleM, R.x0 + 0.12, 2.22, 0.2, g);
    for (const z of [-0.9, 1.3]) { const fin = cyl(0.03, 0.03, 0.05, brass, R.x0 + 0.12, 2.22, z, g, 10); fin.rotation.x = Math.PI / 2; box(0.1, 0.02, 0.02, poleM, R.x0 + 0.07, 2.22, z + (z < 0 ? 0.05 : -0.05), g); }   /* an end cap and a bracket to the wall at each end */
    const fan = grp(g, 0.5, R.h - 0.18, 0.6); cyl(0.03, 0.03, 0.18, dark, 0, 0.09, 0, fan, 8); cyl(0.12, 0.12, 0.08, dark, 0, 0, 0, fan, 12); for (let i = 0; i < 4; i++) { const bl = box(0.55, 0.012, 0.11, solid(0xb08a58, 0.7), 0.3, 0, 0, fan); const bg = grp(fan, 0, 0, 0); bg.rotation.y = i * Math.PI / 2; bg.add(bl); } fan.userData.spin = true; Q.tickers.push((t) => { fan.rotation.y = t * 1.2; });
    const clk = cv(64, 64, (x) => { x.fillStyle = "#f6f0e0"; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.strokeStyle = "#3a2a20"; x.lineWidth = 3; x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(32, 32); x.lineTo(32, 12); x.moveTo(32, 32); x.lineTo(46, 36); x.stroke(); });
    const cm = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshBasicMaterial({ map: clk })); cm.position.set(R.x1 - 0.01, 1.9, 0.2); cm.rotation.y = -Math.PI / 2; cm.userData.noGlow = true; g.add(cm);
    const jetPic = cv(128, 80, (x, Wd, Hd) => { const sk = x.createLinearGradient(0, 0, 0, Hd); sk.addColorStop(0, "#5f9fdc"); sk.addColorStop(1, "#cfe3f3"); x.fillStyle = sk; x.fillRect(0, 0, Wd, Hd); x.fillStyle = "#f4f2ea"; x.fillRect(18, 36, 90, 9); x.fillStyle = "#f2c230"; x.fillRect(20, 37, 84, 2); x.fillStyle = "#e8742b"; x.fillRect(20, 40, 84, 2); x.beginPath(); x.moveTo(18, 36); x.lineTo(10, 18); x.lineTo(22, 18); x.lineTo(30, 36); x.fill(); x.fillStyle = "#d9531b"; x.beginPath(); x.arc(16, 24, 3, 0, 7); x.fill(); });
    box(0.64, 0.44, 0.03, wood, 0.2, 1.75, R.z0 + 0.015, g); box(0.59, 0.39, 0.006, solid(0xf2ecdc, 0.9), 0.2, 1.75, R.z0 + 0.033, g); const jpm = new THREE.MeshStandardMaterial({ map: jetPic, roughness: 0.55 }); jpm.userData.noGlow = true; const jp = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), jpm); jp.position.set(0.2, 1.75, R.z0 + 0.037); g.add(jp);
    /* the doorway on the front wall, where Mum comes in: a frame, the door standing open, a mat */
    box(0.06, 2.1, 0.06, trim, -2.2, 1.05, R.z1 - 0.01, g); box(0.06, 2.1, 0.06, trim, -1.3, 1.05, R.z1 - 0.01, g); box(0.96, 0.06, 0.06, trim, -1.75, 2.1, R.z1 - 0.01, g);
    /* the door: one group, hinged at the frame, a leaf with raised panels on both faces, a brass handle and three hinges (owner, 5 December 2026: "what are these?"
       it had been a flat brown slab and a flat green rectangle). The leaf runs from the hinge (local z 0) into the room (z -0.86). */
    const dw = solid(0x7a4a2c, 0.72), dp = solid(0x8c5a36, 0.66), door = grp(g, -2.2, 0, R.z1 - 0.07);
    box(0.04, 2.0, 0.86, dw, 0, 1.0, -0.43, door);   /* the leaf */
    for (const sx of [-1, 1]) for (const zc of [-0.23, -0.63]) for (const [yc, hh] of [[0.45, 0.55], [1.1, 0.55], [1.68, 0.4]]) box(0.012, hh, 0.27, dp, sx * 0.026, yc, zc, door);   /* raised panels, two columns by three rows, each face */
    for (const sx of [-1, 1]) { const kn = cyl(0.026, 0.026, 0.02, brass, sx * 0.055, 1.0, -0.76, door, 12); kn.rotation.z = Math.PI / 2; const rs = cyl(0.045, 0.045, 0.006, brass, sx * 0.034, 1.0, -0.76, door, 12); rs.rotation.z = Math.PI / 2; }   /* a round brass knob and its plate, each side */
    const sp = cyl(0.008, 0.008, 0.1, brass, 0, 1.0, -0.76, door, 8); sp.rotation.z = Math.PI / 2;   /* the spindle through the leaf */
    for (const yh of [0.25, 1.0, 1.75]) box(0.052, 0.1, 0.03, brass, 0, yh, -0.015, door);   /* three hinges on the hinge edge */
    /* the doormat: coir with a dark border and WELCOME, painted on a canvas */
    const matT = cv(128, 80, (x, Wd, Hd) => { x.fillStyle = "#a88a58"; x.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? "#947646" : "#bba070"; x.fillRect((i * 37) % Wd, (i * 53) % Hd, 2, 1); } x.strokeStyle = "#3e2a1a"; x.lineWidth = 5; x.strokeRect(4, 4, Wd - 8, Hd - 8); x.fillStyle = "#3e2a1a"; x.font = "bold 17px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("WELCOME", Wd / 2, Hd / 2); });
    const matM = new THREE.MeshStandardMaterial({ map: matT, roughness: 1 }); matM.userData.noGlow = true;
    box(0.7, 0.012, 0.45, matM, -1.75, 0.007, R.z1 - 0.3, g); }
    /* Aunt Marcia's old box on the table: a wooden box with a lid on hinges at the back. Inside: her yellow dress from 1969, folded; her white gloves; a
     photograph of the first crew in a line */
  const bx = grp(g, ...R.box);
  const boxW = 0.44, boxD = 0.3, boxH = 0.12;
  box(boxW, 0.01, boxD, wood, 0, 0.005, 0, bx);
  for (const [x, z, w, d] of [[0, -boxD / 2, boxW, 0.015], [0, boxD / 2, boxW, 0.015], [-boxW / 2, 0, 0.015, boxD], [boxW / 2, 0, 0.015, boxD]]) box(w, boxH, d, wood, x, boxH / 2, z, bx);
  /* what is in the box, made to read as the real things (owner, 30 November 2026: "these graphics need to be fixed"): the yellow dress folded in thirds,
     soft-edged, with its collar, its buttons and the creases of the folds; a pair of white gloves, each a glove's shape with four fingers and a thumb; a
     photograph of the first crew in a line before the jet, faded with age, in a white border */
  const soft = (w, d, h, r) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -d / 2); sh.lineTo(w / 2 - r, -d / 2); sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); sh.lineTo(w / 2, d / 2 - r); sh.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); sh.lineTo(-w / 2 + r, d / 2); sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); sh.lineTo(-w / 2, -d / 2 + r); sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 3, curveSegments: 6 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.006, 0);
    const uv = geo.attributes.uv, pos = geo.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k) / w + 0.5, -pos.getZ(k) / d + 0.5); return geo; };
  const dressTex = cv(256, 176, (x, W, H) => {
    const gd = x.createLinearGradient(0, 0, W, H); gd.addColorStop(0, "#f6cf3c"); gd.addColorStop(1, "#e6b42a"); x.fillStyle = gd; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(150,100,10,.45)"; x.lineWidth = 3; for (const y0 of [H * 0.34, H * 0.67]) { x.beginPath(); x.moveTo(0, y0); x.bezierCurveTo(W * 0.3, y0 - 4, W * 0.7, y0 + 4, W, y0); x.stroke(); }   /* the folds */
    x.strokeStyle = "rgba(255,240,170,.5)"; x.lineWidth = 2; for (const y0 of [H * 0.34 + 4, H * 0.67 + 4]) { x.beginPath(); x.moveTo(0, y0); x.lineTo(W, y0); x.stroke(); }
    x.fillStyle = "#f2c533"; x.strokeStyle = "rgba(150,100,10,.6)"; x.lineWidth = 2; x.beginPath(); x.moveTo(W * 0.36, 0); x.lineTo(W * 0.5, H * 0.16); x.lineTo(W * 0.64, 0); x.closePath(); x.fill(); x.stroke();   /* the collar */
    x.strokeStyle = "rgba(150,100,10,.5)"; x.beginPath(); x.moveTo(W * 0.5, H * 0.16); x.lineTo(W * 0.5, H); x.stroke();   /* the button front */
    x.fillStyle = "#b8860f"; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(W * 0.5 + 7, H * 0.24 + k * H * 0.16, 3.5, 0, 7); x.fill(); }
  });
  const dress = new THREE.Mesh(soft(0.3, 0.2, 0.05, 0.03), new THREE.MeshStandardMaterial({ map: dressTex, roughness: 0.95 })); dress.position.set(-0.04, 0.01, 0.0); bx.add(dress);
  const glove = (sx) => {   /* a flat glove, palm down, fingers toward the box's back */
    const sh = new THREE.Shape(), P = [[-0.024, -0.05], [0.024, -0.05], [0.026, 0.004], [0.034, 0.014], [0.046, 0.03], [0.04, 0.036], [0.026, 0.024], [0.022, 0.03]];
    sh.moveTo(...P[0]); for (const q of P.slice(1)) sh.lineTo(...q);
    for (const [fx, len] of [[0.016, 0.042], [0.005, 0.05], [-0.006, 0.047], [-0.017, 0.036]]) { sh.lineTo(fx + 0.005, 0.03); sh.lineTo(fx + 0.005, 0.03 + len); sh.quadraticCurveTo(fx, 0.034 + len, fx - 0.005, 0.03 + len); sh.lineTo(fx - 0.005, 0.03); }
    sh.lineTo(-0.024, 0.026); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2, curveSegments: 4 }); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, solid(0xf4f2ea, 0.9)); m.scale.x = sx; return m;
  };
  for (const [dx, dz, ry, sx] of [[0.06, -0.035, 0.35, 1], [0.085, 0.015, 0.15, -1]]) { const gl = glove(sx); gl.position.set(dx, 0.062 + (sx < 0 ? 0.006 : 0), dz); gl.rotation.y = ry; bx.add(gl); }   /* laid on the dress, clear of the box's sides */
  const photo = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cv(320, 224, (x, W, H) => {
    x.fillStyle = "#f4f1e6"; x.fillRect(0, 0, W, H);
    const B = 14, w = W - 2 * B, h = H - 2 * B;
    const sky = x.createLinearGradient(0, B, 0, B + h * 0.55); sky.addColorStop(0, "#a9c4cf"); sky.addColorStop(1, "#d8dcd2"); x.fillStyle = sky; x.fillRect(B, B, w, h * 0.55);
    x.fillStyle = "#b9b2a2"; x.fillRect(B, B + h * 0.55, w, h * 0.45);   /* the apron */
    /* the DC-8 behind the line: a long white body, the yellow roof band and the orange stripe, the tail with its roundel */
    x.fillStyle = "#f2efe6"; x.beginPath(); x.moveTo(B + 20, B + h * 0.47); x.lineTo(B + w - 30, B + h * 0.43); x.quadraticCurveTo(B + w - 6, B + h * 0.46, B + w - 30, B + h * 0.52); x.lineTo(B + 20, B + h * 0.55); x.closePath(); x.fill();
    x.fillStyle = "#e7b636"; x.fillRect(B + 24, B + h * 0.44, w - 64, 4); x.fillStyle = "#d9672b"; x.fillRect(B + 24, B + h * 0.48, w - 64, 4);
    x.fillStyle = "#f2efe6"; x.beginPath(); x.moveTo(B + 20, B + h * 0.48); x.lineTo(B + 34, B + h * 0.2); x.lineTo(B + 52, B + h * 0.2); x.lineTo(B + 50, B + h * 0.48); x.fill();
    x.fillStyle = "#d9672b"; x.beginPath(); x.arc(B + 42, B + h * 0.29, 6, 0, 7); x.fill();
    /* the crew in a line, nearest the camera largest: a head, a dress in yellow, pink or lime green, legs; a white bag at each one's feet */
    const C = ["#e6c43a", "#d9548a", "#a7c64a"];
    for (let k = 0; k < 12; k++) { const sc = 1 - k * 0.055, px = B + 30 + k * 21 * (1 - k * 0.02), base = B + h * (0.92 - k * 0.025), hh = 46 * sc;
      x.fillStyle = "#6f4a33"; x.fillRect(px - 1.5 * sc, base - hh * 0.32, 1.6 * sc, hh * 0.32); x.fillRect(px + 2 * sc, base - hh * 0.32, 1.6 * sc, hh * 0.32);
      x.fillStyle = C[k % 3]; x.beginPath(); x.moveTo(px - 4.5 * sc, base - hh * 0.32); x.lineTo(px + 6.5 * sc, base - hh * 0.32); x.lineTo(px + 4.5 * sc, base - hh * 0.8); x.lineTo(px - 2.5 * sc, base - hh * 0.8); x.fill();
      x.fillStyle = "#6f4a33"; x.beginPath(); x.arc(px + 1 * sc, base - hh * 0.88, 3.4 * sc, 0, 7); x.fill();
      x.fillStyle = "#f1efe8"; x.fillRect(px + 7 * sc, base - 7 * sc, 7 * sc, 6 * sc); }
    /* age: a warm fade and a soft vignette */
    x.fillStyle = "rgba(196,160,100,.22)"; x.fillRect(B, B, w, h);
    const vg = x.createRadialGradient(W / 2, H / 2, h * 0.3, W / 2, H / 2, w * 0.7); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(80,60,30,.28)"); x.fillStyle = vg; x.fillRect(B, B, w, h);
  }) });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.098), photo); ph.rotation.x = -Math.PI / 2; ph.rotation.z = -0.2; ph.position.set(-0.08, 0.071, 0.035); bx.add(ph);
  const lid = grp(bx, 0, boxH, -boxD / 2);
  lid.userData.fixed = true;   /* held on its hinges (audit-reveal) */
  box(boxW + 0.01, 0.018, boxD + 0.01, wood, 0, 0.009, boxD / 2, lid);
  box(0.06, 0.012, 0.03, solid(0xc8a860, 0.3, 0.7), 0, 0.012, boxD - 0.005, lid); /* a little brass clasp */
  P.dynamic(bx);   /* the box and its lid move with the look: left unmarked, the place's merge froze the lid shut (owner, 25 November 2026: "the lid never lift") */
  box(boxW, 0.008, 0.04, solid(0xb08a40, 0.4, 0.6), 0, boxH + 0.004, -boxD / 2, bx);   /* the brass hinge strip along the back edge, that the open lid stands on */
  Q.reveal.box = (k) => { k = Number(k); lid.rotation.x = -1.62 * k; };   /* opens to just past upright, resting on its hinges */
  person(Q, "marcia10", "marcia10", -0.1, -1.64, face(-0.1, -1.64, 0.4, -0.2), { kind: "sit", seat: { top: 0.42, x: -0.1, z: -1.64, ry: 0 }, clips: ["SitIdle", "SitTalk"] });   /* on the sofa, the box on the low table in front of her (she stood in the middle of the room) */
  person(Q, "dee10", "dee10", -1.370, 0.007, 1.486, { kind: "sit", seat: { top: 0.42, x: -1.370, z: 0.007, ry: 1.486 }, clips: ["SitIdle", "SitTalk"] });   /* in the armchair by the table: she stood in the corner by the door */
  Q.lookViews = { box: { p: [0.75, 1.15, -0.05], look: [0.35, 0.5, -0.58], fov: 40 } };
  Q.view = { pos: [0.3, 1.5, 2.2], look: [-0.4, 0.9, -1.2] };   /* from the doorway, not right behind Mum */
  Q.enter = () => {};
  return Q;
}
/* 7. The last flight home, 30 April 2010: the cabin of the A320 from Fort Lauderdale, in the evening, coming down toward Kingston (cabin.js says
   what is a general picture). No chef and no trolley on this flight. Mum sits by the window seat beside Tia's; Mr Grant across the aisle. */
function lastflight() {
  const Q = base("lastflight", [-1.85, -2.9, 1.85, 3.6], [0.0, 1.0, 0]);
  Q.light = { top: 0x34406a, hor: 0xe0a080, fog: [0x3a3a4a, 40, 400], sun: [0xffb070, 1.0, -20, 10, 30], hemi: [0xffe8d8, 0x8a7a70, 2.4], fill: 1.4 };
  Q.indoor = true;
  Q.beds = { ...PLACE_BEDS.lastflight };
  const room = buildCabin({ dusk: true, trolley: false });
  mergeRoom(Q, room);
  Q.group.add(room);
  Q.posers.push((t) => { if (room.userData.sky) room.userData.sky.offset.x = (t * 0.006) % 1; });   /* the coast and the clouds slide slowly past the windows: she is flying */
  const { blinds } = room.userData.parts, R = CABIN.rows, X = CABIN.seatX, top = CABIN.seatTop;
  const blind = blinds["-1:3"]; /* the window beside Tia's seat (row 4 on the left) */
  Q.reveal.window = (k) => { k = Number(k); blind.position.y = 1.18 + 0.2 * k; blind.scale.y = 3.4 - 2.4 * k; };   /* the blind slides up off the window (cabin.js: windows at 1.18 m) */
  const seatAt = (x, z) => ({ kind: "sit", seat: { top, x, z, ry: Math.PI }, clips: ["SitIdle"] });
  person(Q, "dee10s", "dee10", -X[1], R[3], Math.PI, seatAt(-X[1], R[3]));
  person(Q, "grant", "grant", X[0], R[3], Math.PI, seatAt(X[0], R[3]));
  crowd(Q, "aj_pass10", -X[0], R[1], Math.PI, seatAt(-X[0], R[1]));
  crowd(Q, "aj_pass10w", X[1], R[2], Math.PI, seatAt(X[1], R[2]));
  crowd(Q, "aj_pass04", X[1], R[0], Math.PI, seatAt(X[1], R[0]));   /* the middle seat: in the window seat his arm went into the wall */
  for (const sg of [-1, 1]) wall(Q, sg < 0 ? -CABIN.half : CABIN.aisle, CABIN.rows[0] - 0.65, sg < 0 ? -CABIN.aisle : CABIN.half, CABIN.rows[CABIN.rows.length - 1] + 0.35);
  wall(Q, -1.6, CABIN.counter.z0, 1.6, CABIN.counter.z1);
  Q.view = { pos: [0, 1.5, 2.6], look: [0, 1.1, -3] };
  Q.lookViews = { window: { p: [-1.45, 1.38, 0.66], look: [-1.95, 1.12, CABIN.rows[3] - 0.12], fov: 44 } };   /* over Mum's shoulder, above the seat backs (lower, the seat in front hid half the window) */
  Q.enter = () => {};
  return Q;
}
/* 8. The arrival at Kingston at evening, 30 April 2010 (FILMS.lastlanding): the A320 comes in over the sea, lands, taxis back and stops by the hangar;
   the camera rises to the bird on its tail. The time of day of the real landing is not known: the evening light is the game's choice. */
function arrival() {
  const Q = base("arrival", [-34, -5.5, 36, 33.4], [-3, 24, 0]);
  scene(Q, { later: true });
  Q.light = { top: 0x2e3f6e, hor: 0xf0a070, fog: [0xd09078, 300, 1600], sun: [0xffa860, 1.6, 80, 14, -60], hemi: [0x9aa0c8, 0x5a4a44, 1.8], fill: 0.5 };
  Q.beds = { ...PLACE_BEDS.arrival };
  const pose = Q.jetKeys([
    [0, 760, -83, Math.PI, 46, -0.05], [10, 420, -83, Math.PI, 18, -0.05], [16, 230, -83, Math.PI, 2.2, 0.04], [17.5, 195, -83, Math.PI, 0, 0.05],
    [19, 160, -83, Math.PI, 0, 0], [27, -30, -83, Math.PI, 0, 0], [30, -44, -79, Math.PI * 1.25, 0, 0], [33, -46, -62, Math.PI * 1.5, 0, 0],
    [40, -46, -28, Math.PI * 1.5, 0, 0], [44, -40, -14, Math.PI * 1.75, 0, 0], [48, -26, -8, Math.PI * 2, 0, 0], [55, 8, -8, Math.PI * 2, 0, 0], [70, 8, -8, Math.PI * 2, 0, 0],
  ]);
  Q.films.lastlanding = (t) => { const [x, z, yaw, y, pitch, FP] = t < 0 ? [8, -8, Math.PI * 2, 0, 0, null] : pose(t); Q.jetPose(x, z, yaw, y, pitch, FP); };
  Q.films.lastlanding(-1);
  /* her engines: a landing's roar, reverse thrust on the runway, then the quiet taxi (engine/audio.js jetEngines); louder the nearer the camera */
  Q.jetLevel = (t, cam) => {
    if (t < 0) return 0;
    const [x0, z0] = pose(Math.max(0, t - 0.1)), [x1, z1, , y] = pose(t + 0.1), v = Math.hypot(x1 - x0, z1 - z0) / 0.2, [x, z] = pose(t);
    const power = 0.2 + 0.6 * Math.min(1, v / 60) ** 0.6 + (t > 17.2 && t < 24 ? 0.2 * Math.sin(((t - 17.2) / 6.8) * Math.PI) : 0);   /* the reversers on the runway */
    return Math.min(1, power) * Math.max(0.2, 1 - Math.hypot(cam.x - x, cam.z - z, cam.y - y) / 650);
  };
  Q.view = { pos: [-3, 1.6, 20], look: [6, 3.2, -8] };
  Q.enter = () => {};
  return Q;
}
/* the background sound of each place, inside the shared range (engine/audio.js BED_RANGE, 0.05 to 0.35; ?test=beds checks it). The beds were all
   under 0.05 and the cabin was silent (review, 25 November 2026): now a breeze and the crowd outside, the low hum of the engines in the cockpit and
   the cabins, and the quiet of a house */
export const PLACE_BEDS = {
  apron: { wind: 0.08, crowd: 0.07 },
  gallery: { wind: 0.09, crowd: 0.08 },
  newlook: { wind: 0.08, crowd: 0.06 },
  cockpit: { room: 0.12, wind: 0.06, jet: 0.12 },
  cabin: { room: 0.14, wind: 0.03, jet: 0.12, murmur: 0.12 },
  home: { room: 0.06, cricket: 0.08, dog: 0.1 },
  lastflight: { room: 0.14, wind: 0.03, jet: 0.12, murmur: 0.1 },
  arrival: { wind: 0.08, crowd: 0.05 },
};
const builders = { apron, gallery, cockpit, cabin, newlook, home, lastflight, arrival };
export const PLACE_IDS = Object.keys(builders);
export function buildPlace(id, opts = {}) {
  const Q = builders[id](opts);
  Q.itemStarts = Object.fromEntries(Object.entries(Q.items).map(([k, o]) => [k, { at: o.position.toArray(), scale: o.scale.toArray(), ry: o.rotation.y }]));
  return Q;
}
/* a room (the cabin, the flight deck) or the airport outside the cockpit windows: merged inside itself when the place is merged, so its still parts
   (seats, panels, racks, switches, the airport's buildings) become one mesh per material, while the parts marked userData.noBatch where they are made
   (needles, levers, the tiller, dishes, domes, blinds, the jets and steps) and everything see-through stay apart. The merged meshes are children of
   the room, so a room that moves (the airport sliding past the windscreen on landing) still moves whole. Before 15 December 2026 each room was marked
   as moving all through, and the cabin drew about 860 calls, the flight deck 1,350. */
function mergeRoom(Q, root) { root.userData.noBatch = true; (Q.rooms || (Q.rooms = [])).push(root); return root; }
export function mergePlace(Q) {
  for (const r of Q.rooms || []) { r.userData.noBatch = false; batchStill(r, [], { lights: true }); r.userData.noBatch = true; }
  batchStatic(Q.group, { lights: true });   /* no lamp here is hidden on its own: the gear lights, which change, are kept apart (cockpit.js) */
}
