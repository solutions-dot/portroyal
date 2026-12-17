import { dressHistoricalChild } from '../../../engine/child-looks.js';
import { grassOnGround, groundStep } from '../../../engine/grass.js';
import { createLookRequest, autoLook } from "../../../engine/auto-look.js";
import '../../../engine/cinebars.js';   /* the letterbox bars' CSS, one copy for every game */
import { touchFirst } from '../../../engine/device.js';
import { createTalkCam, speakerHead } from '../../../engine/talk-cam.js';
import { coSpeakers, besideSpot } from '../../../engine/cospeak.js';   /* everyone who speaks in a talk stands with the person you talk to */   /* the view turns to the person talking (every game) */
import { propSnap } from "../../../engine/audit-props.js";
import { addRecap } from "../../../engine/recap.js";   /* three things you learned, on the last card */
import "../../../engine/textfit.js";   // first: every sign's words fit their board (engine/textfit.js)
/* A family story built on the existing engine, with no shared-module changes. */
import { renderFramed } from "../../../engine/cine.js";
import { sunShadow } from "../../../engine/sunshadow.js";
import { sceneWarning, readWhatHappened } from "../../../engine/scene-warning.js";
import { placeActionButton } from "../../../engine/action-button.js";
import { returningTalker, callBack, comeOver } from "../../../engine/return-talk.js";
placeActionButton();   /* the button for a thing to do sits mid-screen (engine/action-button.js) */
import { offerNextChapter, nextLines, goingStraight, startCard, titleFade } from "../../../engine/chapter-end.js";   /* camera scenes framed for a phone held upright (engine/cine.js) */
import { theEnd } from "../../../engine/the-end.js";
import * as THREE from "three";
import { clone as skClone } from "three/addons/utils/SkeletonUtils.js";
import { model, modelVariant, onLoadFail } from "../../../engine/loader.js";
import { hudTidy } from "../../../engine/hud.js";
import { animate, loadClips, groundFeet } from "../../../engine/anim.js";
import { steadyLoad, spreadArms, gripTick, grip } from "../../../engine/grip.js";
import { createAmbient } from "../../../engine/ambient.js";
import {
  lead, guidedSpeed,
  stop as stopFollow,
  tick as followTick,
  goTo,
} from "../../../engine/follow.js";
import {
  createStory,
  createCarry,
  needList,
} from "../../../engine/story.js";
import { createGuide } from "../../../engine/guide.js"; /* the gold arrow on the ground that shows the way (every game) */
import { slideWalls, walkRoute } from "../../../engine/placement.js";
import { releaseOnBlur, useInteractionKey } from "../../../engine/input.js";
import {
  AU,
  soundPref,
  setSound,
  audioInit,
  stepSound,
  uiSound,
  cue,
  setG,
  gullCry,
  chirp,
  shipCreak,
  mixBeds,
  bedTest,
} from "../../../engine/audio.js";
import { snapMeshes } from "../../../engine/audit.js";
import { createLookShot } from "../../../engine/lookshot.js";   /* looking at a thing is a close-up action (owner rule 13) */
import { lookSound } from "../../../engine/look-sounds.js";
import { sfx } from "../../../engine/sfx.js"; /* the kit: hens, a rooster, tools at the garage and the gate (10 December 2026) */
import { autoDoor } from '../../../engine/door.js';
import { makeSky, G, cv } from "./gfx.js";
import { buildPlace, mergePlace, PLACE_IDS } from "./places.js";
import { CAST, CROWD } from "./cast.js";
import { hold, suitcase, marketBasket } from "./period-props.js";

import { SHIP } from "./ship.js";
import { shoppingBag, headBasket } from "./scenery.js";
import { STEPS, TASKS, ITEMS, TASK_IDS } from "./steps.js";
import {
  CHAPTERS,
  chapterOf,
  PEOPLE,
  TALK,
  FLAVOUR,
  CARDS,
  FILMS, LINE_MOOD
} from "./content.js";
import {
  $,
  SV,
  openPanel,
  dialogue,
  card,
  journal,
  chapters,
  closeAll,
  toast,
  showCount,
  newPage,
  goalSetup,
  setGoal,
  nudgeGoal,
  startHint,
  hintTick,
  createMarks,
} from "./ui.js";
import { createDirector } from "./director.js";
import * as P from "./props.js";
import { tunePixels } from '../../../engine/perf.js';
import { setQuiet, stepPlaces } from '../../../engine/preload.js';
import { addExit, askExit, freshStart } from '../../../engine/exit.js';
import { createDialogueCast } from "../../../engine/gesture.js";
const KEY = "windrush-save-v1",
  q = new URLSearchParams(location.search),
  QUICK = __DEV__ && (q.has("auto") || q.has("test"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches,
  phone = touchFirst() /* engine/device.js: an iPad in desktop mode and touch tablets too */;
soundPref("windrush-sound");
const renderer = new THREE.WebGLRenderer({
  canvas: $("stage"),
  antialias: true,
});
tunePixels(renderer, { phone, phoneMax: 1.4 });   /* pixel cap and slow-frame drop (engine/perf.js) */
renderer.outputColorSpace = THREE.SRGBColorSpace;
G.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(66, 1, 0.07, 900);
scene.add(camera);
camera.rotation.order = "YXZ";
const sky = makeSky();
// On mobile Safari, the layered translucent cloud sprites can render as
// multicoloured stipple/noise against the sky. Keep the smooth sky dome but
// disable only those cloud sprites on affected iOS WebGL devices.
const iosWebGL = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (iosWebGL) sky.clouds.visible = false;
sky.objects.forEach((o) => scene.add(o));
const hemi = new THREE.HemisphereLight(0xfff1d4, 0x819183, 2.5),
  sun = new THREE.DirectionalLight(0xffe2b6, 2.1);
sun.position.set(-20, 42, 20);
const SH = sunShadow(renderer, sun, { phone });   /* real sun shadows on desktop (engine/sunshadow.js, automatic: SH.tick before drawing) */
scene.add(hemi, sun);
/* the gold talk marks over the step's story people, and the talk button with a name over the nearest person (ui.js) */
const MARKS = createMarks({
  scene,
  camera,
  canvas: $("stage"),
  onTap: (n) => talk(n),
});
const env = cv(256, 128, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#83a9bd");
  g.addColorStop(0.5, "#d9ddd2");
  g.addColorStop(1, "#747b70");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
});
env.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = env;
scene.environmentIntensity = 0.25;
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth / innerHeight < 0.8 ? 76 : 66;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
let saved = null;
try {
  saved = JSON.parse(localStorage.getItem(KEY));
  const CUT = { 11: 13, 12: 13, 14: 15, 22: 23, 31: 33, 32: 33, 40: 41, 53: 55, 54: 55, 61: 62, 65: 67, 66: 67, 71: 72, 81: 82 };   /* steps cut as busy work (owner rule 14; 30 November 2026): a save there goes on to the next step */
  if (saved && CUT[saved.stage]) { saved.stage = CUT[saved.stage]; delete saved.story; saved.hand = null; }   /* the story's own record was of the cut step: it starts fresh at the new one (review of PR 213) */
  if (saved?.version !== 1 || !STEPS[saved.stage]) saved = null;
} catch {}
const S = {
  stage: 10,
  best: 0,
  x: 0,
  z: 13,
  yaw: 0,
  pitch: 0,
  started: false,
  journal: [],
  newPages: 0,
  memory: "",
  firstMemory: "",
  completed: {},
  placed: {},
  hand: null,
  teacher: false,
};
if (saved) S.best = saved.best || 0;
if (freshStart(saved)) {   /* left from the end screen: the story starts again, the journal and the chapters stay (engine/exit.js) */
  Object.assign(S, { best: saved.best || 0, journal: Array.isArray(saved.journal) ? saved.journal : [] });
  saved = null;
}
try {
  S.teacher = localStorage.getItem("windrush-teacher") === "on";
} catch {}
let current = null,
  busy = false,
  talking = null,
  near = null,
  epoch = 0,
  ready = false,
  skipIntro = false,
  last = performance.now(),
  saveT = 0,
  stepT = 0;
const worlds = {},
  bases = {},
  pending = {},
  worldLoads = {},
  keys = new Set(),
  stick = { id: null, dx: 0, dy: 0 },
  look = { id: null };
const world = () => worlds[current],
  carry = createCarry({ camera, fit: true });
addEventListener("resize", carry.fitView);
export const blocked = (Q, x, z, r = 0.24) =>
  x < Q.bounds.x0 + r ||
  x > Q.bounds.x1 - r ||
  z < Q.bounds.z0 + r ||
  z > Q.bounds.z1 - r ||
  Q.walls.some(
    (w) => x > w[0] - r && x < w[2] + r && z > w[1] - r && z < w[3] + r,
  );
function loadBase(id) {
  return bases[id]
    ? Promise.resolve(bases[id])
    : pending[id] ||
        (pending[id] = model(id)
          .then((g) => (bases[id] = g))
          .catch((e) => {
            delete pending[id];
            throw e;
          }));
}
function body(spec) {
  const m = skClone(bases[spec.bodyId || spec.base].scene);
  m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.measureOnly || /^SkirtSeat/.test(o.name)) o.visible = false;
    o.frustumCulled = !o.isSkinnedMesh;   /* a skinned body's bounds are taken once, in the pose it had then (Iris seated): culled by them, her body vanished close up and only her face drew (owner, 30 November 2026: "grandma goes invisible"). Bodies are drawn always, as in every other game */
    o.material = o.material.clone();
    o.material.forceSinglePass = true;
    if (o.material.name === "Skin") o.material.color.setScalar(1.55);
    if (o.material.name === "Hair") o.material.color.setScalar(1);
  });
  dressHistoricalChild(m, spec, 'windrush');
  m.scale.setScalar((spec.scale || 1) * (m.userData.childHeight || 1));
  m.position.set(spec.x, spec.ground || 0, spec.z);
  m.rotation.y = spec.ry || 0;
  m.userData.ground = spec.ground || 0;
  const behaviour = spec.life || spec.behaviour;
  const ctl = animate(m, behaviour?.seat ? behaviour.clips?.[0] || "SitIdle" : spec.idle || "Idle");
  ctl.mx.update(0);
  spreadArms(m, spec.sex === "f" ? 0.16 : 0.08);
  groundFeet(m);
  if (spec.held) holdThing(m, spec.held);
  const hips = m.getObjectByName("mixamorigHips");
  if (hips) {
    m.updateMatrixWorld(true);
    m.userData.hip0 = hips.getWorldPosition(new THREE.Vector3()).y - m.position.y;
  }
  m.traverse((o) => {
    if (o.isSkinnedMesh) {
      o.computeBoundingSphere();
      o.boundingSphere.radius += 0.8;
    }
  });
  return { m, ctl };
}
/* something a person holds: a suitcase or a shopping bag in the right hand (engine/grip.js), a basket on the head */
function holdThing(m, kind) {
  m.updateMatrixWorld(true);
  let obj, label;
  if (kind === "headload") {
    obj = headBasket();
    hold(m, "Head", obj, { dy: 0.13 });
    steadyLoad(m, obj); // a hand steadies the load on the head (engine/grip.js)
    label = "basket on the head";
    m.userData.held = [{ obj, bone: "Head", label, head: true }];
    return;
  }
  if (kind === "case") {
    obj = suitcase([0x6b4a30, 0x3e4a56, 0x7a5a3a][(m.id || 0) % 3]);
    grip(m, "Right", obj, { handleY: 0.5, scale: 0.8, lift: 0.38, straighten: 0.85 });
    label = "suitcase";
  } else {
    obj = shoppingBag();
    grip(m, "Right", obj, { handleY: obj.userData.handleY, scale: 1, lift: 0.3, straighten: 0.8 });
    label = "shopping bag";
  }
  m.userData.held = [{ obj, bone: "RightHand", label }];
}
function ensure(id, animationsReady) {
  return worlds[id]
    ? Promise.resolve(worlds[id])
    : worldLoads[id] ||
        (worldLoads[id] = buildWorld(id, animationsReady).catch((e) => {
          delete worldLoads[id];
          for (const o of scene.children.filter((o) => o.name === id))
            scene.remove(o);
          throw e;
        }));
}
/* engine/preload.js: the next place is built, and its shaders and textures sent, while the player reads (a conversation, a card, the title),
   so arriving there no longer waits on a build. go() awaits the same cached ensure() promise, so nothing is built twice and a fast player
   only waits as before. ahead() is not used: a place's people are known only once buildPlace has run, and the job downloads them itself. */
const PLACES = stepPlaces({ steps: STEPS, chapters: CHAPTERS, chapterOf: (s) => chapterOf(s), worlds, ensure: (id) => ensure(id), current: () => current, renderer, camera, scene, forget: (id, Q) => { MARKS.drop(Q.people); delete worlds[id]; delete worldLoads[id]; } });   /* forget: places neither this chapter nor the next uses are unloaded for good and built again on return (engine/preload.js unload, 7 December 2026) */
const { nextPlace, prepare, releaseFar } = PLACES;   /* engine/preload.js: the next place built and warmed in quiet moments, far places let go */
const GRASS_LOOK = (id) => (/^(yard|harbour)/.test(id) ? { h: 0.4 } : { h: 0.15, w: 0.5, flowers: 0, tint: [1.0, 1.12, 1.0] });   /* England: short park grass, no Jamaican flowers */
async function buildWorld(id, animationsReady) {
  const Q = buildPlace(id, { phone, reduced });
  Q.group.name = id;
  Q.group.visible = false;
  scene.add(Q.group);
  if (__DEV__) { Q.snap = snapMeshes(Q.group); Q.propList = propSnap(Q.group); }   /* small props, before merging (engine/audit-props.js) */
  grassOnGround(Q.group, GRASS_LOOK(id));   /* blades on the grass ground only, nothing moved (engine/grass.js) */
  mergePlace(Q);
  Q.people = [];
  Q.extras = [];
  const specs = Q.specs.map((s) => ({
    ...CAST[s.cast],
    ...s,
    bodyId: s.raw ? CAST[s.cast].base : phone ? modelVariant(CAST[s.cast].base, "_crowd", "_focus") : CAST[s.cast].base,   /* on a computer or tablet a story person is the full body, its pieces joined as it is drawn (engine/joinbody.js), as in every other game: so one engine change (the hair, the cloth weave) reaches all sixteen. Phones keep the lighter joined copy. */
  }));
  const extras = Q.ambient.map((s) => ({
    ...CROWD[s.look],
    ...s,
    base: s.look + (s.raw ? "" : phone ? "_phone" : "_crowd"),
  }));
  const bodies = new Set([...specs, ...extras].map((n) => n.bodyId || n.base));
  await Promise.all([animationsReady, ...Array.from(bodies, loadBase)]);
  const keepOff = Q.keepOff;
  Q.life = createAmbient({
    walls: Q.walls,
    bounds: Q.bounds,
    blocked: (x, z, r) => blocked(Q, x, z, r),
    keepOff,
    phone,
    seed: id.length * 91,
    mood: "lively",
  });
  Q.familyLife = createAmbient({
    walls: Q.walls,
    bounds: Q.bounds,
    phone,
    seed: id.length * 137,
    mood: "calm",
  });
  if (Q.props.ship && Q.ambient.some((s) => s.zone === "ship"))
    Q.shipLife = createAmbient({
      walls: [],
      bounds: { x0: -45, z0: -9.4, x1: 45, z1: 9.4 },
      phone,
      seed: 1948,
      mood: "lively",
    });
  for (const s of specs) {
    const n = { ...s, ...body(s) };
    Q.group.add(n.m);
    Q.people.push(n);
    MARKS.add(n);
    n.home = { x: s.x, z: s.z, ry: s.ry || 0 };
    Q.familyLife.add(
      n,
      s.life || {
        kind: "watch",
        idles: [s.idle || "Idle"],
        at: [n.x + Math.sin(s.ry || 0) * 4, n.z + Math.cos(s.ry || 0) * 4],
        react: ["Nod", "HeadTurn"],
        every: [4, 8],
      },
    );
  }
  for (const s of extras) {
    const n = { ...s, ...body(s) };
    if (s.zone === "ship") {
      Q.props.ship.add(n.m);
      n.m.position.set(n.x, n.deckY, n.z);
      Q.shipExtras = Q.shipExtras || [];
      Q.shipExtras.push(n);
      Q.shipLife.add(n, { walk: "Walk", idles: [n.idle || "Idle"], ...s.behaviour });
      continue;
    }
    Q.group.add(n.m);
    Q.extras.push(n);
    Q.life.add(n, { walk: n.sex === "m" ? "WalkM" : "Walk", idles: [n.idle || "Idle"], ...s.behaviour });
  }
  for (const n of [...Q.extras, ...(Q.shipExtras || [])])
    if (typeof n.amb?.spec?.chase === "string")
      n.amb.spec.chase = Q.extras.find((o) => o.id === n.amb.spec.chase);
  if (Q.shipLife) Q.shipLife.ready();
  Q.life.ready();
  Q.familyLife.ready();
  worlds[id] = Q;
  addShadows(Q);
  return Q;
}
function addShadows(Q) {
  const people = [...Q.people, ...Q.extras],
    m = new THREE.MeshBasicMaterial({
      map: P.shadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    }),
    mesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.9, 0.9),
      m,
      people.length,
    );
  mesh.rotation.x = -Math.PI / 2;
  Q.group.add(mesh);
  mesh.userData.contactShadow = true;   /* engine/contact.js leaves a place with its own patches alone */
  Q.shadows = { people, mesh };
}
function shadows(Q) {
  const { people, mesh } = Q.shadows,
    o = new THREE.Object3D();
  people.forEach((n, i) => {
    o.position.set(n.x, -n.z, 0.025);
    o.scale.setScalar(n.m.visible ? 0.8 * (n.scale || 1) : 0);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}
function where(id, kind) {
  const Q = world();
  if (!Q) return null;
  const n = Q.people.find((n) => n.id === id);
  if (kind === "talk" && n) return [n.x, n.z];
  const task = TASKS[id];
  if (task) {
    if (S.hand) return S.hand === task.item ? task.to : null;
    const item = Q.items[task.item],
      st = Q.itemStarts[task.item];
    if (!item || (st && item.parent === Q.group && item.position.distanceTo(new THREE.Vector3(...st.at)) < 0.05)) return task.from;
    return [item.position.x, item.position.z + 1.5];
  }
  if (id === "frontGate" && S.stage === 75) {
    const elder = Q.people.find((n) => n.id === "iris");
    if (elder && Math.hypot(S.x - elder.x, S.z - elder.z) > 4)
      return [elder.x, elder.z];
  }
  const p = Q.points[id];
  return p ? [p.x, p.z] : null;
}
const story = createStory({
  steps: STEPS,
  where,
  player: () => [S.x, S.z],
  route: (to, from) =>
    walkRoute(from, to, world().walls, 0.24, world().bounds)[0] || to,
  advance: (next) => advance(next),
  onGoal: (t) => setGoal(t),
  onArrow: () => nudgeGoal(), /* when the arrow first shows in a step, the goal pops open */
  flavour: FLAVOUR,
  names: PEOPLE,
  items: Object.fromEntries(ITEMS.map((id) => [id, true])),
});
for (const id of TASK_IDS) story.shows(id, () => visuals());
function unlock(id) {
  if (!id || S.journal.includes(id)) return;
  S.journal.push(id);
  S.newPages++;
  showCount(S.newPages);
  uiSound("page");
  newPage(id);
  save();
}
function save() {
  if (!S.started) return;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 1,
        ...S,
        story: story.save(),
        followers:
          world()
            ?.people.filter((n) => n.fol)
            .map((n) => ({ id: n.id, x: n.x, z: n.z, s: n.fol.s })) || [],
      }),
    );
  } catch {
    notice("Progress could not be saved on this device.");
  }
}
function notice(text) {
  toast(text, 3200);
}
function bundle(Q) {
  const envelope = Q.items.envelope;
  if (!envelope) return;
  for (const [i, id] of ["letter", "order"].entries()) {
    const o = Q.items[id];
    if (o) {
      envelope.add(o);
      o.position.set((i - 0.5) * 0.06, 0.023 + i * 0.012, 0);
      o.visible = false;   /* they are inside the envelope now: carried on top, they read as loose papers with "Postal order" across the road (review, 14 December 2026) */
    }
  }
}
function applyPlaced(Q, id) {
  const t = TASKS[id],
    o = Q.items[t.item];
  if (!o || S.hand === t.item) return;
  Q.group.add(o);
  o.position.fromArray(t.at);
  o.scale.set(1, 1, 1);
  if (id === "cleanCloth") o.scale.set(3, 12, 0.12);
  o.visible = !t.hideAfter;
}
function visuals() {
  const Q = world();
  if (!Q) return;
  for (const id of Object.keys(S.placed))
    if (TASKS[id]?.place === Q.id) applyPlaced(Q, id);
  if (S.hand && carry.holding()) carry.holding().visible = true;
}
function resetSceneTasks() {
  carry.drop();
  S.hand = null;
  for (const Q of Object.values(worlds)) {
    for (const [id, a] of Object.entries(Q.itemStarts)) {
      const o = Q.items[id];
      Q.group.add(o);
      o.position.fromArray(a.at);
      o.scale.fromArray(a.scale);
      o.rotation.set(0, a.ry, 0);
      o.visible = true;
    }
    for (const n of Q.people) {
      stopFollow(n);
      n.x = n.home.x;
      n.z = n.home.z;
      n.m.position.set(n.x, 0, n.z);
      n.m.rotation.y = n.home.ry;
      if (n.life?.seat) n.m.userData.seatAnchor = { ...n.life.seat };
      Q.familyLife.hold(n, false);
    }
  }
}
function chapterState(first) {
  resetSceneTasks();
  S.completed = {};
  S.placed = {};
  for (const [s, row] of Object.entries(STEPS))
    if (+s < first)
      for (const n of needList(row)) if (n.kind === "do") S.placed[n.id] = true;
}
function light(Q) {
  const english = Q.weather === "england",
    sea = Q.weather === "sea",
    late = Q.tod === "afternoon";
  sky.setSky(english ? 0x8dabb9 : late ? 0x7a9fb8 : 0x71a7bf, english ? 0xd8d9cd : late ? 0xf0c890 : 0xe4d1a7);
  scene.fog = new THREE.Fog(english ? 0xc7cfc9 : late ? 0xe0d2b4 : 0xc7d7d1, 100, english ? 360 : 550);
  sun.intensity = (english ? 1.5 : late ? 1.9 : 2.1) * (SH.on ? 1.15 : 1);   /* with real shadows (desktop) the sun leads a little more and the sky less, so the shadows read */
  sun.color.set(late ? 0xffc890 : 0xffe2b6);
  sun.position.set(late ? -40 : -20, late ? 18 : 42, late ? 8 : 20);
  hemi.intensity = (english ? 2.95 : late ? 2.3 : 2.5) * (SH.on ? 0.85 : 1);
  hemi.color.set(late ? 0xffe2c0 : 0xfff1d4);
}
async function go(stage, { restore = null, keep = false } = {}) {
  const straightFrom = !startCard();   /* came straight on from the last chapter's end card: its own start card is skipped (engine/chapter-end.js) */
  const generation = ++epoch;
  LS.cancel();
  busy = true;
  DIR.stop();
  closeAll();
  const old = current,
    row = STEPS[stage];
  if (!row) throw Error("Unknown stage " + stage);
  const change = old !== row.place;
  if (change && S.started && !QUICK) {
    $("fadeT").textContent = CHAPTERS[chapterOf(stage)].name;
    $("fadeS").textContent = CHAPTERS[chapterOf(stage)].year;
    $("fade").hidden = false;
  }
  let Q;
  const t0 = performance.now();
  try {
    Q = await ensure(row.place);
    if (__DEV__ && change) (window.__arrive ||= []).push([row.place, Math.round(performance.now() - t0)]); /* dev: how long arriving waited on the place being built */
  } catch (e) {
    if (generation !== epoch) return;
    busy = false;
    $("fade").hidden = true;
    card(
      "This chapter could not load",
      ["Check your connection and try again."],
      [
        ["Try again", () => go(stage, { restore, keep })],
        ["Chapters", showChapters],
      ],
    );
    return;
  }
  if (generation !== epoch) return;
  $("fade").hidden = true;
  for (const p of Object.values(worlds)) {
    p.group.visible = p === Q;
    for (const n of p.people)
      if (n.fol) {
        stopFollow(n);
        p.familyLife.hold(n, false);
      }
  }
  const newChapter = change || chapterOf(stage) !== chapterOf(S.stage);
  current = Q.id;
  PLACES.shown(Q.id); /* drawn now, so sent again */
  S.stage = stage;
  if (newChapter && $("title").hidden) releaseFar(stage);
  prepare(nextPlace(stage));
  S.best = Math.max(S.best, chapterOf(stage));
  if (!keep || change)
    Object.assign(S, {
      x: Q.start.x,
      z: Q.start.z,
      yaw: Q.start.yaw,
      pitch: 0,
    });
  if (restore) {
    if (restore.story) story.restore(restore.story); else story.sync(stage);
    Object.assign(S, {
      x: restore.x,
      z: restore.z,
      yaw: restore.yaw,
      pitch: restore.pitch || 0,
    });
  } else story.sync(stage);
  if (S.hand && !carry.holding()) {
    const o = Q.items[S.hand];
    if (o) carry.carry(o);
    else S.hand = null;
  }
  visuals();
  gatherSpeakers(Q, stage);
  if (Q.id === "brixton62" && (S.hand === "envelope" || S.placed.post))
    bundle(Q);
  light(Q);
  $("place").textContent =
    stage >= 64 && stage <= 68
      ? "You are Naomi, aged 12 · Jamaica, 1962"
      : CHAPTERS[chapterOf(stage)].caption;
  $("stage").setAttribute(
    "aria-label",
    $("place").textContent + ". Use movement controls to explore.",
  );
  showCount(S.newPages);
  if (stage === 75) {
    const n = Q.people.find((n) => n.id === "iris");
    Q.familyLife.hold(n, true);
    delete n.m.userData.seatAnchor;
    n.m.position.y = 0;
    n.ctl.play("OldIdle");
    leadLook = 4.5;   /* the view turns to keep her in sight as she sets off (she walks past you to the door) */
    lead(n, Q.leadPath, {
      walk: 0.85,
      side: 0,
      run: false,
      wait: 5,
      resume: 3.5,
      wave: false,
    });
    if (restore?.followers?.length) {
      const p = restore.followers.find((p) => p.id === "iris");
      if (p) {
        n.x = p.x;
        n.z = p.z;
        n.fol.s = p.s;
        n.m.position.set(n.x, 0, n.z);
      }
    }
  }
  busy = false;
  save();
  const c = CHAPTERS[chapterOf(stage)];
  if (stage === c.first && stage !== 10 && !restore && !skipIntro && straightFrom !== true) {
    card(c.name, [c.intro], [["Begin", () => waits(stage)]]);
  } else if (stage === c.first && straightFrom === true && !restore) {
    titleFade($("fade"), c.name, c.intro, () => waits(stage), QUICK);   /* came straight on: the chapter's title and introduction fade in and out, no click (engine/chapter-end.js) */
  } else await waits(stage);
  callBackReturn(stage);
}
/* the story's next talk is with someone you already talked to in this chapter: they call you, no walking back (engine/return-talk.js) */
const TALK_STEPS = Object.fromEntries(Object.entries(STEPS).filter(([, st]) => st.needs && st.needs.talk).map(([k, st]) => [k, st.needs.talk]));
const personOf = (id) => world()?.people?.find((p) => p.id === id);
const NAME_OF = (id) => personOf(id)?.who || id.replace(/\d+$/, "");
function callBackReturn(st) {
  if (QUICK) return;
  const id = returningTalker(TALK_STEPS, st, NAME_OF);
  if (!id) return;
  callBack({
    still: () => S.stage === st,
    clear: () => !busy && !openPanel() && !DIR.on,
    talk: () => {
      const n = personOf(id);
      if (!n || !n.m || !n.m.visible || !story.needs(id)) return;
      comeOver(n, { px: S.x, pz: S.z, goTo, talk: () => { if (S.stage !== st || busy || openPanel() || DIR.on) return; stopFollow(n); S.yaw = Math.atan2(-(n.x - S.x), -(n.z - S.z)); talk(n); } });   /* they walk up to you, then talk */
    },
  });
}
/* a talk in this step where someone else speaks too (May beside Celia, Mr Gray, the porter, Pearl): they stand with the person you talk to for the step,
   so the talk camera turns a little between them, never out through a wall (engine/cospeak.js) */
function gatherSpeakers(Q, stage) {
  for (const id of STEPS[stage]?.needs?.talk || []) {
    const partner = Q.people.find((n) => n.id === id && n.m && n.m.visible); if (!partner) continue;
    const r = partner.m.rotation.y, near = Math.hypot(S.x - partner.x, S.z - partner.z), toYou = near < 12 && near > 0.5;
    const vx = partner.x + (toYou ? (S.x - partner.x) / near : Math.sin(r)) * 2, vz = partner.z + (toYou ? (S.z - partner.z) / near : Math.cos(r)) * 2;   /* where you will talk from: toward you if you are close, else in front of them */
    const seen = (x, z) => { for (let k = 1; k < 12; k++) { const t = k / 12; if (blocked(Q, vx + (x - vx) * t, vz + (z - vz) * t, 0.04)) return false; } return true; };   /* in sight from there */
    coSpeakers(TALK[stage]?.[id], partner.who).forEach((who, i) => {
      const n = Q.people.find((p) => p.who === who && p !== partner && p.m && p.m.visible); if (!n || n.fol) return;
      if (Math.hypot(n.x - partner.x, n.z - partner.z) < 2.2 && seen(n.x, n.z)) return;   /* already with them, and in sight */
      const free = (x, z) => !blocked(Q, x, z, 0.3) && !Q.people.some((o) => o !== n && o.m && o.m.visible && Math.hypot(o.x - x, o.z - z) < 0.6);
      const spot = besideSpot(partner, { x: vx, z: vz }, i, (x, z) => free(x, z) && seen(x, z)) || besideSpot(partner, { x: vx, z: vz }, i, free); if (!spot) return;
      n.x = spot.x; n.z = spot.z; n.m.position.x = spot.x; n.m.position.z = spot.z; n.m.rotation.y = spot.ry; if (n.home) Object.assign(n.home, { x: spot.x, z: spot.z, ry: spot.ry });
      delete n.m.userData.seatAnchor;
      if (n.amb) Q.familyLife.respec(n, n.amb.spec && n.amb.spec.at ? { at: [vx, vz] } : {});   /* their routine starts again from the new spot, watching where you stand (engine/ambient.js) */
    });
  }
}
async function advance(next) {
  unlock(STEPS[S.stage].journal);
  if (!next) return;
  if (chapterOf(next) !== chapterOf(S.stage)) {
    S.best = Math.max(S.best, chapterOf(next));
    save();
    nextPending = next;
    offerNextChapter({ still: () => nextPending === next, clear: () => !openPanel() && $("cineControls").hidden, show: nextCard, pause: QUICK ? 0 : undefined });
  } else await go(next, { keep: true });
}
/* a finished chapter: offer the next one on screen, as every game does, after a short pause on a clear screen and with no "Stay here" (engine/chapter-end.js) */
let nextPending = null;
function nextCard() {
  const next = nextPending,
    i = chapterOf(S.stage),
    nx = CHAPTERS[chapterOf(next)];
  uiSound("goal");
  card(
    "Chapter " + (i + 1) + " is finished!",
    nextLines(nx),
    [
      [
        "Next chapter",
        () => {
          nextPending = null;
          goingStraight();
          go(next);
        },
      ],
    ],
  );
}
function filmRead(key) {
  DIR.stop();
  const F = FILMS[key];
  readWhatHappened(card, { what: F.read, go: () => { unlock("passage"); go(F.next); }, pairs: true });   /* the standard What happened card (engine/scene-warning.js) */
}
/* close-ups before a talk (owner rule 13, engine/lookshot.js): a step with closeup: id first eases the camera to the thing, the place moves it
   (Q.reveal[id](k)) with a sound and a short line, eases back, and then the talk begins */
const LOOKSHOTS = {
  letter62: { view: { p: [9.25, 1.15, 4.75], look: [9.0, 0.46, 4.3], fov: 40 }, act: 2.6, sound: "paper", say: ["A letter from London, and something folded inside."] },
  letter18: { view: { p: [-2.25, 1.15, -1.05], look: [-2.55, 0.46, -1.45], fov: 40 }, act: 2.2, sound: "paper", say: ["The letter asks Iris to prove her right to be here."] },
};
const _lq = new THREE.Quaternion(),
  _le = new THREE.Euler();
const LS = createLookShot({ scene, read: (what, go) => readWhatHappened(card, { what, go, pairs: true }),   /* a skipped look: the standard What happened card (engine/lookshot.js) */
   level: (face) => { S.pitch = 0; if (face && Number.isFinite(face.yaw)) S.yaw = face.yaw; },   /* the view comes back level after a look (engine/lookshot.js) */
 
  camera,
  fov: () => (innerWidth / innerHeight < 0.8 ? 76 : 66),
  setFov: (f) => {
    if (Math.abs(camera.fov - f) < 0.01) return;
    camera.fov = f;
    camera.updateProjectionMatrix();
  },
  bars: (on) => document.body.classList.toggle("cine", on),
  say: (text) => ($("sub").textContent = text),
  ...SV.look,
  freeze: (on) => (busy = on),
  sound: lookSound,
  quick: () => QUICK && !S.lookShot,
  reduced,
  home: () => ({ pos: new THREE.Vector3(S.x, camera.position.y, S.z), quat: _lq.setFromEuler(_le.set(S.pitch, S.yaw, 0, "YXZ")) }),
});
const lookRequest = createLookRequest({ player: () => S, camera, scene,
  quiet: () => S.started && !busy && !openPanel() && !DIR.on });
async function closeup(id) {
  const L = LOOKSHOTS[id],
    Q = world(),
    st = S.stage;
  uiSound("tap");
  await LS.play({ view: L.view, act: L.act, sound: L.sound, line: 1.6, lines: SV.lookLines(L), reveal: (k) => Q.reveal?.[id]?.(k) });
  if (S.stage !== st) return false;
  await LS.back();
  return S.stage === st;
}
const DIR = createDirector({
  camera,
  world: () => world(),
  fast: QUICK,
  reduced,
  finish: (key) => {
    unlock("passage");
    go(FILMS[key].next);
  },
  read: filmRead,
});
async function waits(st) {
  const row = STEPS[st],
    kind = row.card;
  if (!kind) return;
  if (kind === "film") {
    /* the ship scenes are moving, not scary: the standard card as a plain choice (engine/scene-warning.js), one card only */
    const data = CARDS[row.film];
    sceneWarning(card, { title: data.title, what: data.lines, scary: false, watch: () => go(st + 1, { keep: true }), read: () => filmRead(row.film), pairs: true });
  } else if (kind === "playing") DIR.start(row.film);
  else if (kind === "firstMemory")
    card(
      "A small memory of home",
      ["What would you want to remember?"],
      [
        "The washing in the breeze",
        "The sound of our family",
        "The work we did together",
      ].map((text) => [
        text,
        () => {
          S.firstMemory = text;
          unlock("memory");
          save();
          advance(row.next);
        },
      ]),
      { col: true },
    );
  else if (kind === "train")
    card(
      "From Tilbury to London",
      [
        "The family travels inland to meet Celia in Brixton.",
        "The train journey is compressed in this story.",
      ],
      [["Continue", () => advance(row.next)]],
    );
  else if (kind === "firstNight")
    card(
      "Room at the table",
      [
        "The room is crowded. The welcome matters.",
      ],
      [["Continue", () => advance(row.next)]],
    );
  else if (kind === "jamaicaCut")
    card(
      "Across the sea, in Jamaica",
      [
        "You are Naomi, Iris’s cousin, aged twelve.",
      ],
      [["Read the letter", () => go(64)]],
    );
  else if (kind === "years")
    card(
      "The years keep moving",
      [
        "Iris grows older. Her children have children.",
      ],
      [["Continue", () => advance(70)]],
    );
  else if (kind === "centre")
    card(
      "Go together",
      [
        "Iris has asked her family to come with her.",
      ],
      [["Continue", () => advance(80)]],
    );
  else if (kind === "lastMemory")
    card(
      "What should the journal keep?",
      ["Choose a memory, not a judgement about belonging."],
      [
        "The people behind every paper",
        "Two places we call home",
        "Listening when someone needs help",
      ].map((text) => [
        text,
        () => {
          S.memory = text;
          unlock("memory");
          save();
          go(85);
        },
      ]),
      { col: true },
    );
  else if (kind === "end") {
    const endAt = S.stage;   /* the last moment held, then "The End", then the card (engine/the-end.js) */
    theEnd(() => card(CARDS.end.title, CARDS.end.lines, [
      ["Read the journal", showJournal],
      ["Chapters", showChapters],
      ["Exit", () => askExit()],
    ]), { still: () => S.stage === endAt, clear: () => !openPanel() && $("cineControls").hidden, quick: QUICK });
    cue("end");
  }
}
let leadLook = 0;   /* seconds left of easing the view toward someone who has just started to lead you */
const TC = createTalkCam({ cameraOf: () => camera });
const DC = createDialogueCast({ voiceBusy: SV.busy, moods: LINE_MOOD });   /* the one dialogue model (engine/gesture.js): each line's gesture and face fit its mood and last as long as its voice */
function talk(n) {
  if (busy || openPanel() || DIR.on) return;
  const row = STEPS[S.stage];
  if (!QUICK && row.closeup && story.needs(n.id) && !(S.closeSeen ||= {})[S.stage]) {
    const stage = S.stage, view = LOOKSHOTS[row.closeup].view;
    lookRequest.request({ id: stage + '/' + row.closeup, label: 'Read the letter',
      at: where(n.id, 'talk'), focus: [view.look[0], view.look[2]], focusY: view.look[1],
      valid: () => S.stage === stage,
      play: () => closeup(row.closeup)
    }).then(ok => { if (ok && S.stage === stage) { S.closeSeen[stage] = true; talk(n); } });
    return;
  }
  const response = story.talk(n.id),
    L =
      response?.kind === "story"
        ? TALK[S.stage]?.[n.id]
        : [response?.line || "It is good to have company."];
  if (!L?.length) return;
  talking = n;
  TC.begin();
  world().familyLife.hold(n, true);
  const eachLine = (l, i, me) => DC.line(l, { body: n.m, isMe: me, speakers: (who) => (who === n.who ? n.m : world().people.find((p) => p.who === who && p.m && p.m.visible)?.m ?? null) });   /* their gesture and face follow each line, and they react to yours (engine/gesture.js) */
  dialogue(
    n.who,
    L,
    () => {
      if (response.kind === "story") {
        unlock(STEPS[S.stage].journal);
        story.done(n.id);
      }
      save();
    },
    () => {
      DC.end();
      TC.end();
      world().familyLife.hold(n, !!n.fol);
      if (n.m.userData.seatAnchor) n.ctl.play("SitIdle");
      else n.ctl.rest();
      talking = null;
    },
    eachLine,
  );
}
function action(id) {
  if (busy || openPanel() || DIR.on || !story.needs(id)) return;
  const t = TASKS[id],
    Q = world();
  if (!t) return;
  if (S.hand !== t.item) {
    if (S.hand) {
      notice("Place the item you are already carrying first.");
      return;
    }
    const o = Q.items[t.item];
    if (!o) throw Error("Missing item " + t.item + " in " + Q.id);
    S.hand = t.item;
    o.name = t.item;
    if (t.item === "envelope") bundle(Q);
    carry.carry(o);
    notice(t.put);
    save();
    return;
  }
  const o = carry.holding();
  carry.place(o, { parent: Q.group, at: t.at });
  S.hand = null;
  S.placed[id] = true;
  applyPlaced(Q, id);
  S.completed[id] = true;
  story.done(id);
  uiSound("goal");
  save();
}
function interact(n) {
  if (!n) {
    findNear();
    n = near;
  }
  if (n) n.kind === "talk" ? talk(n.n) : action(n.id);
}
function showJournal() {
  journal(S.journal, S.memory || S.firstMemory, () => {
    S.newPages = 0;
    showCount(0);
    save();
  });
}
function begin() {
  if (!S.started) startHint(phone); /* the controls tip, for a few seconds at the start of play */
  S.started = true;
  nextPending = null;   /* a chapter-end offer still waiting from before must not pop up in the chapter now starting (the checks adapter opens chapters through begin) */
  $("title").hidden = true;
  $("hud").hidden = false;
}
function playChapter(c) {
  begin();
  nextPending = null;
  chapterState(c.first);
  go(c.first);
}
function showChapters() {
  chapters({
    best: S.best,
    done: (i) => i < S.best || (i === CHAPTERS.length - 1 && S.stage === 85),
    teacher: S.teacher,
    choose: playChapter,
    toggle: () => {
      S.teacher = !S.teacher;
      try {
        localStorage.setItem("windrush-teacher", S.teacher ? "on" : "off");
      } catch {}
      save();
      showChapters();
    },
    erase: eraseAll,
  });
}
function eraseAll() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  S.started = false; /* nothing more is saved before the page reloads */
  location.reload();
}
/* the reset button: start this chapter again, or the whole story (as in every game) */
function resetPrompt() {
  if (DIR.on) return;
  const c = CHAPTERS[chapterOf(S.stage)];
  card(
    "Reset",
    ["Start this chapter again, or start the whole story again."],
    [
      ["Restart \u201c" + c.name + "\u201d", () => playChapter(c)],
      [
        "Start the whole story again",
        () =>
          card(
            "Start again?",
            ["This wipes everything, even your journal."],
            [
              ["Yes, start again", eraseAll],
              ["No, keep playing", () => {}],
            ],
          ),
      ],
      ["Cancel", () => {}],
    ],
  );
}
$("jbtn").onclick = showJournal;
$("jchap").onclick = showChapters;
$("tchap").onclick = showChapters;
$("reset").onclick = resetPrompt;
goalSetup({
  started: () => S.started,
  tap: () => {
    if (nextPending === null || openPanel()) return false;
    nextCard();
    return true;
  },
});
function soundButton() {
  $("snd").setAttribute("aria-pressed", AU.on);
  $("snd").setAttribute(
    "aria-label",
    AU.on ? "Sound on. Tap to turn off." : "Sound off. Tap to turn on.",
  );
  $("sndon").hidden = !AU.on;
  $("sndoff").hidden = AU.on;
  $("cineSound").textContent = AU.on ? "Sound on" : "Sound off";
  $("cineSound").setAttribute("aria-pressed", AU.on);
}
$("snd").onclick = () => {
  setSound(!AU.on);
  soundButton();
};
$("cineSound").onclick = () => $("snd").click();
soundButton();
$("talk").onclick = () => interact();
addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (
    S.started &&
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) &&
    !openPanel()
  )
    e.preventDefault();
  useInteractionKey(e, () => {
    if (!$("dialogue").hidden) {
      $("next").click();
      return;
    }
    if (!openPanel() && !DIR.on) interact();
  });
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
releaseOnBlur(keys, [stick, look]);
const canvas = $("stage");
canvas.addEventListener("pointerdown", (e) => {
  if (!S.started || openPanel() || DIR.on) return;
  if (e.pointerType === "touch" && e.clientX < innerWidth / 2 && stick.id === null) {
    stick.id = e.pointerId;
    stick.x = e.clientX;
    stick.y = e.clientY;
    stick.dx = stick.dy = 0;
  } else
    Object.assign(look, {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: 0,
    });
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerId === stick.id) {
    stick.dx = Math.max(-1, Math.min(1, (e.clientX - stick.x) / 50));
    stick.dy = Math.max(-1, Math.min(1, (e.clientY - stick.y) / 50));
  } else if (e.pointerId === look.id) {
    const dx = e.clientX - look.x,
      dy = e.clientY - look.y;
    look.moved += Math.abs(dx) + Math.abs(dy);
    if (look.moved > 8) { TC.cancel(); leadLook = 0; }   /* the player looks away during a talk: the player wins */
    S.yaw -= dx * 0.005;
    S.pitch = Math.max(-1.15, Math.min(1.15, S.pitch - dy * 0.004));
    look.x = e.clientX;
    look.y = e.clientY;
  }
});
function endPointer(e) {
  if (e.pointerId === stick.id) {
    stick.id = null;
    stick.dx = stick.dy = 0;
  }
  if (e.pointerId === look.id) {
    if (look.moved < 8) {
      /* a tap on a person talks to them */
      const n =
        S.started && !busy && !openPanel() && !DIR.on
          ? MARKS.tap(e.clientX, e.clientY, world().people, S.x, S.z, TALK_R)
          : null;
      if (n) talk(n);
    }
    look.id = null;
  }
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
function move(dt) {
  if (!S.started || busy || openPanel() || DIR.on) return;
  const Q = world();
  let fw =
      (keys.has("w") || keys.has("arrowup") ? 1 : 0) -
      (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
      stick.dy,
    rt = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0) + stick.dx;
  if (keys.has("arrowleft")) S.yaw += dt * 1.6;
  if (keys.has("arrowright")) S.yaw -= dt * 1.6;
  const length = Math.hypot(fw, rt);
  if (length > 1) {
    fw /= length;
    rt /= length;
  }
  if (length > 0.04) {
    const speed = guidedSpeed(Q.people, S, -Math.sin(S.yaw) * fw + Math.cos(S.yaw) * rt,
      -Math.cos(S.yaw) * fw - Math.sin(S.yaw) * rt, keys.has("shift") ? 3.6 : 2.6),
      p = slideWalls(
        [S.x, S.z],
        [
          S.x + (-Math.sin(S.yaw) * fw + Math.cos(S.yaw) * rt) * speed * dt,
          S.z + (-Math.cos(S.yaw) * fw - Math.sin(S.yaw) * rt) * speed * dt,
        ],
        Q.walls,
        0.23,
      );
    if (
      ![...Q.people, ...Q.extras].some(
        (n) => n.m.visible && Math.hypot(n.x - p[0], n.z - p[1]) < 0.45,
      )
    ) {
      S.x = Math.max(Q.bounds.x0 + 0.25, Math.min(Q.bounds.x1 - 0.25, p[0]));
      S.z = Math.max(Q.bounds.z0 + 0.25, Math.min(Q.bounds.z1 - 0.25, p[1]));
    }
    if ((stepT += dt) > 0.48) {
      stepT = 0;
      stepSound(groundStep(
        Q.weather === "jamaica"
          ? "sand"
          : Q.weather === "sea"
            ? "wood"
            : "stone",
        S.x, S.z));
    }
  }
  for (const need of needList(STEPS[S.stage]).filter(
    (n) => n.kind === "go" && story.needs(n.id),
  )) {
    const fixed = need.id === "frontGate" ? Q.points.frontGate : null,
      p = fixed ? [fixed.x, fixed.z] : where(need.id, need.kind);
    if (
      p &&
      Math.hypot(S.x - p[0], S.z - p[1]) < 1.5 &&
      (need.id !== "frontGate" ||
        Math.hypot(
          Q.people.find((n) => n.id === "iris").x - p[0],
          Q.people.find((n) => n.id === "iris").z - p[1],
        ) < 3.5)
    )
      story.done(need.id);
  }
}
const TALK_R = 2.35; /* how near you must be to talk: the talk button and a tap on a person (engine/tap.js) use the same reach */
function findNear() {
  near = null;
  if (!S.started || busy || openPanel() || DIR.on) return;
  const candidates = [];
  for (const n of world().people)
    if (n.m.visible)
      candidates.push({
        kind: "talk",
        n,
        id: n.id,
        label: "Talk to " + n.who,
        x: n.x,
        z: n.z,
        priority: story.marked(n.id) ? 0 : 2,
      });
  for (const n of needList(STEPS[S.stage]))
    if (n.kind === "do" && story.needs(n.id)) {
      const p = where(n.id, n.kind),
        t = TASKS[n.id];
      if (p)
        candidates.push({
          kind: "do",
          id: n.id,
          label: S.hand === t.item ? t.put : t.label,
          x: p[0],
          z: p[1],
          priority: 0,
        });
    }
  for (const c of candidates) c.dist = Math.hypot(S.x - c.x, S.z - c.z);
  near =
    candidates
      .filter((c) => c.dist < TALK_R)
      .sort((a, b) => a.priority - b.priority || a.dist - b.dist)[0] || null;
}
let GUIDE = null;
function hint(now) {
  const quiet = S.started && !busy && !openPanel() && !DIR.on,
    marks = quiet && !lookRequest.pending,   /* while "Read the letter" waits, its own button is the only prompt: no talk marks or do button compete with it (bbd9557). The arrow and the joystick stay, so a player who walked away can find their way back. */
    h = story.tick(now, quiet);
  $("nudge").hidden = true;
  if (!GUIDE) GUIDE = createGuide({ scene, camera, ground: () => 0 });
  /* a gold arrow on the ground points the way, a gold ring marks the place */
  if (h.show && quiet)
    GUIDE.point(now, { x: h.x, z: h.z, tx: h.target[0], tz: h.target[1], final: h.final });
  else GUIDE.hide(now);
  /* the Talk button is for things to do; a person you can talk to gets the gold talk button over their head */
  hintTick(quiet);
  const act = marks && near?.kind === "do";
  $("talk").hidden = !act;
  if (act) $("talk").textContent = near.label;
  /* the view turns to the thing as its button shows (engine/auto-look.js, faceTake); never presses it */
  autoLook(S, camera, scene, $("talk"), act && { ...TASKS[near.id], manual: true }, act && S.stage + "/" + near.id, act && [near.x, near.z]);
  MARKS.tick(now / 1000, {
    people: world().people,
    show: marks,
    marked: (n) => !!story.marked(n.id),
    near: marks && near?.kind === "talk" ? near.n : null,
    px: S.x,
    pz: S.z,
  });
  /* the joystick: faint at rest, under the left thumb when it moves */
  const el = $("stick");
  el.hidden = !phone || !quiet;
  if (phone && quiet) {
    const rest = stick.id === null;
    el.classList.toggle("rest", rest);
    el.style.left = (rest ? 84 : stick.x) + "px";
    el.style.top = (rest ? innerHeight - 150 : stick.y) + "px";
    $("nub").style.transform =
      `translate(calc(-50% + ${stick.dx * 30}px), calc(-50% + ${stick.dy * 30}px))`;
  }
}
const railFoot = new THREE.Vector3();
function tick(dt, now = performance.now()) {
  const Q = world();
  if (!Q) return;
  move(dt);
  if (Q.doors) { const who = [{ x: S.x, z: S.z }, ...Q.people.filter((n) => n.m && n.m.visible).map((n) => ({ x: n.x, z: n.z }))]; for (const d of Q.doors) autoDoor(d, dt, who, d.userData.autoOpts); }   /* a door opens when someone comes to it (engine/door.js) */
  const frozen = busy || (openPanel() && !talking) || DIR.paused;
  const lifeStill = (openPanel() && !talking) || DIR.paused;   /* background people keep living through a look scene or a change of place (busy holds only the player's input); they stop only for a panel or a pause (docs/CAST_MOTION.md: a look's cast must move) */
  const W = {
    px: S.x,
    pz: S.z,
    talking,
    story: Q.people.filter((n) => story.marked(n.id)),
    view: { x: camera.position.x, z: camera.position.z, yaw: S.yaw },
  };
  const t = now / 1000;
  if (!frozen) {
    for (const f of Q.tickers) f(t, dt);
    if (Q.sea) Q.sea.tick(t);
    const ship = Q.props.ship;
    if (ship && Q.props.shipHome && Q.sea) Q.sea.ride(ship, SHIP.L, SHIP.B);
    if (Q.props.wake && Q.id === "deck48") Q.props.wake.userData.tick(t, 1);
  }
  if (Q.shipLife) {
    const ship = Q.props.ship;
    ship.updateWorldMatrix(true, false);
    for (const n of Q.shipExtras) {
      railFoot.set(n.x, n.deckY, n.z).applyMatrix4(ship.matrixWorld);
      n.m.userData.ground = railFoot.y;
    }
    Q.shipLife.tick(lifeStill ? 0 : dt, { px: 1e4, pz: 1e4, story: [], view: W.view });
  }
  Q.life.tick(lifeStill ? 0 : dt, W);
  Q.familyLife.tick(lifeStill ? 0 : dt, { ...W, story: [] });
  for (const n of Q.people) {
    if (n.fol)
      followTick(n, frozen ? 0 : dt, {
        px: S.x,
        pz: S.z,
        walls: Q.walls,
        bounds: Q.bounds,
        blocked: (x, z, r) => blocked(Q, x, z, r),
        others: Q.people,
        talking,
        view: { x: camera.position.x, z: camera.position.z, yaw: S.yaw },   /* a follower keeps out of the middle of your view (engine/follow.js) */
      });
  }
  shadows(Q);
  if (DIR.on) DIR.tick(dt);
  else if (LS.tick(dt)) {
    /* a close-up holds the camera */
  } else if (__DEV__ && S.view) {
    camera.position.set(...S.view.pos);
    camera.lookAt(...S.view.look);
  } else if (!S.started) {
    const k = reduced ? 0 : now * 0.00004;
    // The agreed Kingston quay view: cargo, passengers, the gangway and the ship.
    camera.position.set(-12 + Math.sin(k) * .6, 1.6 + Math.sin(k * 1.7) * .06, 18 + Math.sin(k * .8) * .35);
    camera.lookAt(6, 3, -6);
  } else {
    const adult =
      CHAPTERS[chapterOf(S.stage)].age > 16 &&
      !(S.stage >= 64 && S.stage <= 68);
    const sea = Q.id === "deck48" && !reduced,
      tt = now / 1000;
    if (leadLook > 0 && !talking) {   /* Iris sets off to the front gate: ease the view to her, as the talk camera would (owner, 30 November 2026) */
      leadLook -= dt; const g = Q.people.find((p) => p.id === "iris" && p.fol);
      if (!g) leadLook = 0; else { const want = Math.atan2(-(g.x - S.x), -(g.z - S.z)); let e = want - S.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); S.yaw += e * Math.min(1, dt * 2.2); S.pitch += (0 - S.pitch) * Math.min(1, dt * 2); }
    }
    const head = talking ? speakerHead(talking) : null;
    camera.position.set(S.x, TC.eye((adult ? 1.55 : 1.58) + (sea ? Math.sin(tt * 0.7) * 0.05 : 0), head, dt), S.z);   /* match the speaker’s eye level (engine/talk-cam.js) */
    if (talking && TC.on) TC.step(S, camera.position, head, dt);
    camera.rotation.set(S.pitch + (sea ? Math.sin(tt * 0.52) * 0.006 : 0), S.yaw, sea ? Math.sin(tt * 0.41) * 0.018 : 0, "YXZ");
  }
  findNear();
  hint(now);
  if (S.started) audioTick(Q, dt);
  if (__DEV__) camera.userData.checkPlace = Q; // Match camera probes to the scene actually drawn, including chapter transitions.
  SH.tick(scene, camera);
  renderFramed(renderer, scene, camera, DIR.on || LS.on);
  if (S.started && (saveT += dt) > 3) {
    saveT = 0;
    save();
  }
}
/* the sound of each place: the sea and gulls at the docks, wind and the ship's timbers on deck, birds in the yard, a street's hum, a quiet room */
const BEDS = {
  harbour48: { sea: 0.1, surf: 0.05, crowd: 0.09, wind: 0.03, gull: 0.25 },
  tilbury48: { sea: 0.08, surf: 0.04, crowd: 0.08, wind: 0.05, gull: 0.15 },
  deck48: { sea: 0.16, wind: 0.1, creak: 0.12 },
  yard48: { wind: 0.05, crowd: 0.04, bird: 0.2, hen: 0.12, rooster: 0.04 },
  yard62: { wind: 0.05, crowd: 0.04, traffic: 0.02, bird: 0.2, hen: 0.12, rooster: 0.04 },
  brixton48: { crowd: 0.08, wind: 0.04, traffic: 0.05 },
  brixton62: { crowd: 0.09, wind: 0.03, traffic: 0.07 },
  home18: { room: 0.07, crowd: 0.02, traffic: 0.02 },
  centre18: { room: 0.07, crowd: 0.05 },
}; /* 22 November 2026: the yards and the 2018 rooms sat at 0.025 to 0.06, under the shared range (engine/audio.js BED_RANGE); Brixton has its far traffic. No place here is at night. */
if (__DEV__ && new URLSearchParams(location.search).get("test") === "beds") bedTest(Object.fromEntries(Object.entries(BEDS).map(([k, B]) => [k, { ...B, once: B.gull || B.bird || B.creak }]))); /* ?test=beds */
let bedT = 0, lastStage = 0, toolT = 4;
function audioTick(Q, dt) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== "running" || (bedT += dt) < 0.1) return;
  const B = BEDS[Q.id] || {},
    k = talking ? 0.6 : 1,
    t = bedT;
  bedT = 0;
  mixBeds(B, { duck: k < 1, tc: 0.8 });
  if (B.gull && Math.random() < B.gull * t * 0.5) gullCry();
  if (B.bird && Math.random() < B.bird * t * 0.6) { if (!sfx("birds_day", { vol: 0.5, pan: Math.random() * 1.2 - 0.6 })) chirp(); } /* a recorded bird call (kit), else the code-made chirp */
  if (B.hen && Math.random() < B.hen * t * 0.5) sfx("hens", { vol: 0.6, pan: Math.random() * 1.2 - 0.6, far: 0.3 }); /* the hens in the yard (places.js S.hen) */
  if (B.rooster && Math.random() < B.rooster * t * 0.5) sfx("rooster", { vol: 0.5, pan: Math.random() * 1.2 - 0.6, far: 0.5 });
  if (Q.id === "brixton62" && Math.hypot(S.x + 6.4, S.z + 4.4) < 22 && (toolT -= t) <= 0) { toolT = 3 + Math.random() * 4; sfx(Math.random() < 0.6 ? "tool" : "clink", { at: { x: -6.4, y: 1, z: -5.4 }, range: 24 }); } /* Samuel at work in the garage (places.js garage and his work clips) */
  if (S.stage !== lastStage) { if (lastStage === 75 && S.stage === 76) sfx("gate", { vol: 0.8 }); lastStage = S.stage; } /* the front gate at Iris's house, after the walk there */
  if (B.creak && Math.random() < B.creak * t * 0.4) shipCreak();
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt, now);
  lookRequest.tick();
}
async function start() {
  if (!ready) return;
  audioInit();
  begin();
  if (!saved) cue("begin");
  if (saved) {
    const d = saved;
    saved = null;
    Object.assign(S, d, { started: true });
    await go(d.stage, { restore: d });
    return;
  }
  await go(10);
  unlock("family");
  if (!skipIntro)
    card(
      CHAPTERS[0].name,
      [
        CHAPTERS[0].intro,
        "This family is fictional. Their setting is part of real history.",
      ],
      [["Begin", () => {}]],
    );
}
$("start").onclick = start;
onLoadFail(() => {
  $("loadnote").textContent =
    "Some parts of the world could not load. Please reload.";
});
(async () => {
  try {
    const entryPlace = STEPS[saved?.stage]?.place || STEPS[10].place;
    const showTitleScene = !phone || entryPlace === "harbour48";
    const animationsReady = model("anims").then((clips) => [clips]).then((packs) => {
      for (const clips of packs) loadClips(clips);
      $("bar").style.width = "25%";
    });
    const [Q] = await Promise.all([ensure(showTitleScene ? "harbour48" : entryPlace, animationsReady), animationsReady]);
    if (showTitleScene) {
      current = Q.id;
      Q.group.visible = true;
      light(Q);
    }
    $("bar").style.width = "100%";
    ready = true;
    $("start").disabled = false;
    $("start").textContent = saved ? "Continue" : "Start";
    $("tchap").hidden = false;
    $("savenote").hidden = !saved;
    $("loadnote").hidden = true;
    requestAnimationFrame(frame);
    /* engine/preload.js: the player is reading, not moving, while a panel (a conversation, a card, the journal), the chapter fade or the title is on screen */
    setQuiet(() => openPanel() || !$("fade").hidden || !$("title").hidden);
    if (showTitleScene) prepare(entryPlace);
    if (__DEV__) {
      const { dev } = await import("./dev.js");
      await dev({
        lookRequest,
        q,
        S,
        story,
        worlds,
        ensure,
        world,
        go,
        start,
        action,
        talk,
        carry,
        where,
        blocked,
        save,
        DIR,
        skip: () => (skipIntro = true),
        begin,
        renderer,
        camera,
        scene,
        body,
        loadBase,
        tick,
        frame,
        chapterState,
        resetSceneTasks,
        LS,
        closeup,
      });
    }
  } catch (e) {
    console.error(e);
    $("loadnote").textContent = "The game could not load. Please reload.";
  }
})();
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
addRecap({ restart: eraseAll, items: [{ icon: '\uD83D\uDEA2', label: 'The voyage', page: 'passage', img: 'recap/passage.jpg' }, { icon: '\uD83D\uDEE0\uFE0F', label: 'Building a life', page: 'work', img: 'recap/work.jpg' }, { icon: '\u2696\uFE0F', label: 'The Windrush scandal', page: 'scandal', img: 'recap/scandal.jpg' }], open: () => { closeAll(); showJournal(); }, title: 'A life is more than papers', unlocked: null });   /* three tappable journal pages on the last card (engine/recap.js) */
addExit({ url: '../../../menu/', save: () => save(), key: KEY });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */

if (!__DEV__) window.PastPortProgress = () => ({ chapter: chapterOf(S.stage) + 1, step: S.stage });
