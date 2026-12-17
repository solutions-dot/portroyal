import { lightSkin } from "../../../engine/skin.js";   /* skin that reads in every light (owner rule 9) */
import { grassOnGround, LAWN, groundStep } from '../../../engine/grass.js';
import { dressHistoricalChild } from '../../../engine/child-looks.js';
import { autoLook } from "../../../engine/auto-look.js";
import '../../../engine/cinebars.js';   /* the letterbox bars' CSS, one copy for every game */
import { touchFirst } from '../../../engine/device.js';
import { LOOK_SOUNDS } from "../../../engine/look-sounds.js";   /* the engine's look sounds fill any name this game's own table lacks (10 December 2026) */
import { sfx, sfxHas } from "../../../engine/sfx.js";
import { createTalkCam, speakerHead } from '../../../engine/talk-cam.js';   /* the view turns to the person talking (every game) */
import { addRecap } from "../../../engine/recap.js";   /* three things you learned, on the last card */
import "../../../engine/textfit.js";   // first: every sign's words fit their board (engine/textfit.js)
/* An all-ages mystery on the shared engine. It plays like every other game (walk, talk, do, watch a scene). Everything that differs from one mature game
   to the next is data: content.js (words), steps.js (the story table), places.js (the world) and cast.js (the people). */
import { renderFramed } from "../../../engine/cine.js";
import { createLookShot } from "../../../engine/lookshot.js";   /* looking at a thing is a close-up action (owner rule 13) */
import { sceneWarning, readWhatHappened } from "../../../engine/scene-warning.js";
import { placeActionButton } from "../../../engine/action-button.js";
import { returningTalker, callBack, comeOver } from "../../../engine/return-talk.js";
placeActionButton();   /* the button for a thing to do sits mid-screen (engine/action-button.js) */
import { offerNextChapter, nextLines, goingStraight, startCard, titleFade } from "../../../engine/chapter-end.js";
import { theEnd } from "../../../engine/the-end.js";
import { registerActivities } from "../../../engine/activities.js";   /* the quizzes are optional Activities, off the story (owner, 5 December 2026) */
import * as THREE from "three";
import { clone as skClone } from "three/addons/utils/SkeletonUtils.js";
import { model, modelVariant, onLoadFail } from "../../../engine/loader.js";
import { hudTidy } from "../../../engine/hud.js";
import { animate, loadClips, groundFeet } from "../../../engine/anim.js";
import { createDialogueCast } from "../../../engine/gesture.js";   /* each line's gesture and the listener's reaction match its mood (docs/CAST_MOTION.md) */
import { spreadArms, grip } from "../../../engine/grip.js";
import { createAmbient } from "../../../engine/ambient.js";
import { createLookAssist } from "../../../engine/lookassist.js";
import { stop as stopFollow, tick as followTick, goTo } from "../../../engine/follow.js";
import { createStory, createCarry, needList } from "../../../engine/story.js";
import { createGuide } from "../../../engine/guide.js";   /* the gold arrow on the ground that shows the way (every game) */
import { slideWalls, walkRoute } from "../../../engine/placement.js";
import { releaseOnBlur, useInteractionKey } from "../../../engine/input.js";
import { AU, soundPref, setSound, audioInit, stepSound, uiSound, cue, setG, chirp, crackle, tone, noiseHit, shipCreak, gullCry, placeBeds } from "../../../engine/audio.js";
import { snapMeshes } from "../../../engine/audit.js";
import { propSnap } from "../../../engine/audit-props.js";
import { makeSky, G, cv } from "./gfx.js";
import { buildPlace, mergePlace } from "./places.js";
import { CAST, CROWD } from "./cast.js";
import { STEPS, TASKS, LOOKS, ITEMS, TASK_IDS } from "./steps.js";
import { GAME, CHAPTERS, chapterOf, PEOPLE, TALK, FLAVOUR, CARDS, FILMS, QUIZ, LINE_MOOD } from "./content.js";
import { $, openPanel, dialogue, stopDialogueVoice, card, SV, journal, chapters, closeAll, toast, showCount, newPage, goalSetup, setGoal, nudgeGoal, startHint, hintTick, createMarks } from "./ui.js";
import { createDirector } from "./director.js";
import { playNarration, preloadNarration, stopNarration, preloadScore, stopScore, narrationActive } from "./narration.js";
import * as P from "./props.js";
import { tunePixels } from '../../../engine/perf.js';
import { sunShadow } from '../../../engine/sunshadow.js';
import { setQuiet, stepPlaces } from '../../../engine/preload.js';
import { laterClips } from '../../../engine/laterclips.js';   /* the clips only later chapters play (engine/laterclips.js) */
import { addExit, askExit, freshStart } from '../../../engine/exit.js';

const KEY = GAME.id + "-save-v1",
  q = new URLSearchParams(location.search),
  QUICK = __DEV__ && (q.has("auto") || q.has("test") || q.has("shot"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches,
  phone = touchFirst();   /* engine/device.js: an iPad in desktop mode and touch tablets too */
soundPref(GAME.id + "-sound");
const renderer = new THREE.WebGLRenderer({ canvas: $("stage"), antialias: true });
tunePixels(renderer, { phone, phoneMax: 1.4 });   /* pixel cap and slow-frame drop (engine/perf.js) */
renderer.outputColorSpace = THREE.SRGBColorSpace;
G.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(66, 1, 0.07, 900);
scene.add(camera);
camera.rotation.order = "YXZ";
const sky = makeSky();
const iosWebGL = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (iosWebGL) sky.clouds.visible = false;   /* layered cloud sprites draw as coloured noise on some iPhones */
sky.objects.forEach((o) => scene.add(o));
const hemi = new THREE.HemisphereLight(0xfff1d4, 0x819183, 2.5),
  sun = new THREE.DirectionalLight(0xffe2b6, 2.1);
sun.position.set(-20, 42, 20);
const SH = sunShadow(renderer, sun, { phone });   /* real sun shadows on desktop (engine/sunshadow.js) */
scene.add(hemi, sun);
/* at night and indoors a soft light goes with you, as if your eyes had got used to the dark: faces near you can be read (owner rule 9) */
const nightFill = new THREE.PointLight(0xffe2b8, 0, 16, 1.3);
camera.add(nightFill);
/* the gold talk mark over the step's story person, and the talk button with a name over the nearest person (ui.js) */
const MARKS = createMarks({ scene, camera, canvas: $("stage"), onTap: (n) => talk(n) });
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
const playFov = () => (innerWidth / innerHeight < 0.8 ? 76 : 66);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = playFov();
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
const FIRST = CHAPTERS[0].first;
let saved = null;
try {
  saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.version !== 1 || !STEPS[saved.stage]) saved = null;
} catch {}
const S = { stage: FIRST, best: 0, x: 0, z: 0, yaw: 0, pitch: 0, started: false, journal: [], newPages: 0, completed: {}, placed: {}, found: {}, hand: null, teacher: false };
if (saved) S.best = saved.best || 0;
if (freshStart(saved)) {   /* left from the end screen: the story starts again, the journal and the chapters stay (engine/exit.js) */
  Object.assign(S, { best: saved.best || 0, journal: Array.isArray(saved.journal) ? saved.journal : [] });
  saved = null;
}
try {
  S.teacher = localStorage.getItem(GAME.id + "-teacher") === "on";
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
  x < Q.bounds.x0 + r || x > Q.bounds.x1 - r || z < Q.bounds.z0 + r || z > Q.bounds.z1 - r ||
  Q.walls.some((w) => x > w[0] - r && x < w[2] + r && z > w[1] - r && z < w[3] + r);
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
/* adults stand 8% taller than their recipes build them (owner, 14 December 2026: "we are at a higher height looking over people"): the body
   maker's mostly Asian proportions gave grown men and women eyes about 1.45 m up, under the view of 1.58 m that every game shares for child and
   adult alike (owner, 12 December 2026), so the player looked down on the tops of their heads. Children keep their own heights. */
const ADULT = 1.08;
function body(spec) {
  const m = skClone(bases[spec.bodyId || spec.base].scene);
  m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.measureOnly || /^SkirtSeat/.test(o.name) || (spec.hide && spec.hide.includes(o.material && o.material.name))) o.visible = false;   /* spec.hide: parts left off this person (the park visitor's cap, owner, 29 November 2026) */
    o.frustumCulled = true;
    o.material = o.material.clone();
    o.material.forceSinglePass = true;
    if (o.material.name === "Skin") lightSkin(o.material, { skin: spec.skin || 1, owner: o });   /* engine/skin.js (owner rule 9): lightened, with a glow that follows the light, so faces read at night and in the crossing (review, 14 December 2026: 29 too dark) */
    if (o.material.name === "Hair") o.material.color.setScalar(1);
  });
  dressHistoricalChild(m, spec, 'xaymaca');
  m.scale.setScalar((spec.scale || 1) * (m.userData.childHeight || 1) * (m.userData.childHeight || (spec.scale || 1) < 1 ? 1 : ADULT));
  m.position.set(spec.x, spec.ground || 0, spec.z);
  m.rotation.y = spec.ry || 0;
  m.userData.ground = spec.ground || 0;
  const behaviour = spec.life || spec.behaviour;
  const ctl = animate(m, behaviour?.seat ? behaviour.clips?.[0] || "SitIdle" : spec.idle || "Idle");
  ctl.mx.update(0);
  spreadArms(m, spec.sex === "f" ? 0.1 : 0.08);
  groundFeet(m);
  if (spec.held) holdThing(m, spec.held);
  if (spec.hat) wearHat(m, spec.hat);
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
/* something a person holds in the right hand (engine/grip.js): props.js held(kind) makes it and says how it is gripped */
function holdThing(m, kind) {
  m.updateMatrixWorld(true);
  const h = P.held(kind);
  if (!h) return;
  grip(m, "Right", h.obj, { handleY: h.handleY, scale: h.scale || 1, lift: h.lift || 0.3, straighten: h.straighten || 0.8 });
  m.userData.held = [{ obj: h.obj, bone: "RightHand", label: h.label }];
}
/* no hats are modelled in this game's code (the bodies' own hats come from their recipes) */
function wearHat() {}
function ensure(id, animationsReady) {
  return worlds[id]
    ? Promise.resolve(worlds[id])
    : worldLoads[id] ||
        (worldLoads[id] = buildWorld(id, animationsReady).catch((e) => {
          delete worldLoads[id];
          for (const o of scene.children.filter((o) => o.name === id)) scene.remove(o);
          throw e;
        }));
}
/* engine/preload.js: the next place is built, and its shaders and textures sent, while the player reads (a conversation, a card, the title),
   so arriving there does not wait on a build. go() awaits the same cached ensure() promise, so nothing is built twice. */
const PLACES = stepPlaces({ steps: STEPS, chapters: CHAPTERS, chapterOf: (s) => chapterOf(s), worlds, ensure: (id) => ensure(id), current: () => current, renderer, camera, scene, forget: (id, Q) => { MARKS.drop(Q.people); delete worlds[id]; delete worldLoads[id]; } });   /* forget: places neither this chapter nor the next uses are unloaded for good and built again on return (engine/preload.js unload, 7 December 2026) */
const { nextPlace, prepare, releaseFar } = PLACES;
/* the title's place and chapter 1's places are posed with the start clips; any other place waits for the later clips (anim-clips.json "later", 7 December 2026) */
const EARLY_PLACES = new Set([GAME.title.place, ...Object.keys(STEPS).map(Number).filter((s) => s >= CHAPTERS[0].first && s <= CHAPTERS[0].last).map((s) => STEPS[s].place)]);
const GRASS_LOOK = (id) => (id === 'today' ? LAWN : { h: 0.55, heads: 'spike' });   /* 1503: native grasses only; Seville Heritage Park today is a kept lawn */
async function buildWorld(id, animationsReady) {
  if (!EARLY_PLACES.has(id)) await laterClips(0);
  const Q = buildPlace(id, { phone, reduced });
  Q.group.name = id;
  Q.group.visible = false;
  scene.add(Q.group);
  if (__DEV__) {
    Q.snap = snapMeshes(Q.group);
    Q.propList = propSnap(Q.group);   /* small props, before merging (engine/audit-props.js); Q.props is the place's own */
  }
  grassOnGround(Q.group, GRASS_LOOK(id));   /* blades on the grass ground only, nothing moved (engine/grass.js) */
  mergePlace(Q);
  SH.prepare(Q.group);
  Q.people = [];
  Q.extras = [];
  const specs = Q.specs.map((s) => ({ ...CAST[s.cast], ...s, bodyId: s.raw ? CAST[s.cast].base : phone ? modelVariant(CAST[s.cast].base, "_crowd", "_focus") : CAST[s.cast].base }));   /* on a computer or tablet a story person is the full body, its pieces joined as it is drawn (engine/joinbody.js), as in every other game: so one engine change (the hair, the cloth weave) reaches all sixteen. Phones keep the lighter joined copy. */
  const extras = Q.ambient.map((s) => ({ ...CROWD[s.look], ...s, base: s.look + (s.raw ? "" : phone ? "_phone" : "_crowd") }));
  const bodies = new Set([...specs, ...extras].map((n) => n.bodyId || n.base));
  await Promise.all([animationsReady, ...Array.from(bodies, loadBase)]);
  Q.life = createAmbient({ walls: Q.walls, bounds: Q.bounds, blocked: (x, z, r) => blocked(Q, x, z, r), keepOff: Q.keepOff, phone, seed: id.length * 91, mood: Q.mood || "calm" });
  Q.storyLife = createAmbient({ walls: Q.walls, bounds: Q.bounds, phone, seed: id.length * 137, mood: "calm" });
  for (const s of specs) {
    const n = { ...s, ...body(s) };
    Q.group.add(n.m);
    Q.people.push(n);
    MARKS.add(n);
    n.home = { x: s.x, z: s.z, ry: s.ry || 0 };
    Q.storyLife.add(
      n,
      s.life || { kind: "watch", idles: [s.idle || "Idle"], at: [n.x + Math.sin(s.ry || 0) * 4, n.z + Math.cos(s.ry || 0) * 4], react: ["Nod", "HeadTurn"], every: [4, 8] },
    );
  }
  for (const s of extras) {
    const n = { ...s, ...body(s) };
    Q.group.add(n.m);
    Q.extras.push(n);
    Q.life.add(n, { walk: n.sex === "m" ? "WalkM" : "Walk", idles: [n.idle || "Idle"], ...s.behaviour });
  }
  for (const n of Q.extras) if (typeof n.amb?.spec?.chase === "string") n.amb.spec.chase = Q.extras.find((o) => o.id === n.amb.spec.chase);
  Q.life.ready();
  Q.storyLife.ready();
  SH.prepare(Q.group);   /* again, now the people are in */
  Q.relight = () => light(Q);   /* a camera scene may change the hour */
  worlds[id] = Q;
  addShadows(Q);
  return Q;
}
function addShadows(Q) {
  const people = [...Q.people, ...Q.extras],
    m = new THREE.MeshBasicMaterial({ map: P.shadowTexture(), transparent: true, depthWrite: false, opacity: 0.45 }),
    mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.9), m, Math.max(1, people.length));
  mesh.rotation.x = -Math.PI / 2;
  mesh.count = people.length;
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
/* where a person, a thing to carry, a thing to look at or a spot to walk to is, in the place you are in (null when it is somewhere else) */
function where(id, kind) {
  const Q = world();
  if (!Q) return null;
  const n = Q.people.find((n) => n.id === id);
  if (kind === "talk" && n) return n.m.visible ? [n.x, n.z] : null;
  const task = TASKS[id];
  if (task) {
    if (task.place !== Q.id) return null;
    if (S.hand) return S.hand === task.item ? task.to : null;
    const item = Q.items[task.item],
      st = Q.itemStarts[task.item];
    if (!item || (st && item.parent === Q.group && item.position.distanceTo(new THREE.Vector3(...st.at)) < 0.05)) return task.from;
    return [item.position.x, item.position.z + 1.5];
  }
  const lk = LOOKS[id];
  if (lk) return lk.place === Q.id ? lk.at : null;
  const p = Q.points[id];
  return p ? [p.x, p.z] : null;
}
const story = createStory({
  steps: STEPS,
  where,
  player: () => [S.x, S.z],
  route: (to, from) => walkRoute(from, to, world().walls, 0.24, world().bounds)[0] || to,
  advance: (next) => advance(next),
  onGoal: (t) => setGoal(t),
  onArrow: () => nudgeGoal(),   /* when the arrow first shows in a step, the goal pops open */
  flavour: FLAVOUR,
  names: PEOPLE,
  items: Object.fromEntries(ITEMS.map((id) => [id, true])),
});
for (const id of [...TASK_IDS, ...Object.keys(LOOKS)]) story.shows(id, () => visuals());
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
    localStorage.setItem(KEY, JSON.stringify({ version: 1, ...S, story: story.save() }));
  } catch {
    notice("Progress could not be saved on this device.");
  }
}
function notice(text) {
  toast(text, 3200);
}
function applyPlaced(Q, id) {
  const t = TASKS[id],
    o = Q.items[t.item];
  if (!o || S.hand === t.item) return;
  Q.group.add(o);
  o.position.fromArray(t.at);
  o.rotation.set(0, t.ry || 0, 0);
  o.scale.set(1, 1, 1);
  o.visible = !t.hideAfter;
}
/* everything the story has changed in this place: what was carried lies where it was put, and what was looked at shows its changed state
   (a lid open, a cloth pulled back). Q.reveal[id](seen) is the place's own visible change for each thing to look at. */
function visuals() {
  const Q = world();
  if (!Q) return;
  for (const id of Object.keys(S.placed)) if (TASKS[id]?.place === Q.id) applyPlaced(Q, id);
  for (const [id, lk] of Object.entries(LOOKS)) if (lk.place === Q.id) Q.reveal[id]?.(!!S.found[id]);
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
      n.m.position.set(n.x, n.ground || 0, n.z);
      n.m.rotation.y = n.home.ry;
      if (n.life?.seat) n.m.userData.seatAnchor = { ...n.life.seat };
      Q.storyLife.hold(n, false);
    }
  }
}
function chapterState(first) {
  resetSceneTasks();
  S.completed = {};
  S.placed = {};
  S.found = {};
  for (const [s, row] of Object.entries(STEPS))
    if (+s < first) for (const n of needList(row)) if (n.kind === "do") (LOOKS[n.id] ? S.found : S.placed)[n.id] = true;
}
/* the light of a place: Q.light = { top, hor, stars, moon, fog: [colour, near, far], sun: [colour, strength, x, y, z],
   hemi: [sky, ground, strength], fill } (fill: the soft light that goes with you at night and indoors) */
const DAY = { top: 0x71a7bf, hor: 0xe4d1a7, stars: 0, moon: 0, fog: [0xc7d7d1, 100, 550], sun: [0xffe2b6, 2.1, -20, 42, 20], hemi: [0xfff1d4, 0x819183, 2.5], fill: 0 };
function light(Q) {
  const L = { ...DAY, ...(Q.light || {}) };
  sky.setSky(L.top, L.hor, L.stars, L.moon, L.stars ? 0.35 : 1);
  sky.clouds.visible = !iosWebGL && !L.stars && !Q.indoor;
  scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  sun.color.set(L.sun[0]);
  sun.intensity = L.sun[1] * (SH.on && !Q.indoor ? 1.15 : 1);   /* with real shadows (desktop) the sun leads a little more and the sky less */
  sun.position.set(L.sun[2], L.sun[3], L.sun[4]);
  SH.relight();
  SH.enable(!Q.indoor);   /* indoors the lamps light the room: no sun shadows */
  hemi.color.set(L.hemi[0]);
  hemi.groundColor.set(L.hemi[1]);
  hemi.intensity = L.hemi[2] * (SH.on && !Q.indoor ? 0.88 : 1);
  nightFill.intensity = L.fill || 0;
  scene.environmentIntensity = L.stars || Q.indoor ? 0.08 : 0.25;
}
/* which people a step shows: a row's `show` lists the story people who are there (everyone else in the place's story cast is hidden);
   without it everyone is shown */
function cast(Q, row) {
  for (const n of Q.people) {
    const on = !row.show || row.show.includes(n.id);
    n.m.visible = on;
    if (!on && n.mark) n.mark.visible = false;
  }
}
async function go(stage, { restore = null, keep = false, hold = false } = {}) {
  const straightFrom = !startCard();   /* came straight on from the last chapter's end card: its own start card is skipped (engine/chapter-end.js) */
  const generation = ++epoch;
  LS.cancel();
  busy = true;
  DIR.stop();
  dangerOff();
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
    if (chapterOf(stage) > 0) await laterClips(0).catch(() => {});   /* a later chapter's clips, usually long arrived (engine/laterclips.js) */
    Q = await ensure(row.place);
    if (__DEV__ && change) (window.__arrive ||= []).push([row.place, Math.round(performance.now() - t0)]);   /* dev: how long arriving waited on the place being built */
  } catch (e) {
    if (generation !== epoch) return;
    busy = false;
    $("fade").hidden = true;
    console.error(e);
    card("This chapter could not load", ["Check your connection and try again."], [["Try again", () => go(stage, { restore, keep })], ["Chapters", showChapters]]);
    return;
  }
  if (generation !== epoch) return;
  $("fade").hidden = true;
  for (const p of Object.values(worlds)) {
    p.group.visible = p === Q;
    for (const n of p.people)
      if (n.fol) {
        stopFollow(n);
        p.storyLife.hold(n, false);
      }
  }
  const newChapter = change || chapterOf(stage) !== chapterOf(S.stage);
  current = Q.id;
  PLACES.shown(Q.id);   /* drawn now, so sent again */
  S.stage = stage;
  if (newChapter && $("title").hidden) releaseFar(stage);
  prepare(nextPlace(stage));
  S.best = Math.max(S.best, chapterOf(stage));
  const at = row.start || Q.start;
  if (!keep || change || row.start) Object.assign(S, { x: at.x, z: at.z, yaw: at.yaw || 0, pitch: 0 });
  if (restore) {
    story.restore(restore.story);
    Object.assign(S, { x: restore.x, z: restore.z, yaw: restore.yaw, pitch: restore.pitch || 0 });
  } else story.sync(stage);
  if (S.hand && !carry.holding()) {
    const o = Q.items[S.hand];
    if (o) carry.carry(o);
    else S.hand = null;
  }
  cast(Q, row);
  Q.enter?.(stage, S);   /* the place's own change for this step (a door open, a fire lit, a rider gone) */
  visuals();
  light(Q);
  $("place").textContent = CHAPTERS[chapterOf(stage)].caption;
  $("stage").setAttribute("aria-label", $("place").textContent + ". Use movement controls to explore.");
  showCount(S.newPages);
  if (row.danger) dangerOn(Q, row.danger, !!restore);
  busy = false;
  save();
  const c = CHAPTERS[chapterOf(stage)];
  if (stage === c.first && stage !== FIRST && !restore && !skipIntro && straightFrom !== true) {
    card(c.name, [c.intro], [["Begin", () => waits(stage)]]);
  } else if (stage === c.first && straightFrom === true && !restore) {
    titleFade($("fade"), c.name, c.intro, () => waits(stage), QUICK);   /* came straight on: the chapter's title and introduction fade in and out, no click (engine/chapter-end.js) */
  } else if (!hold) await waits(stage);   /* hold: start() shows the first chapter's card first, and its Begin starts the step (the opening scene ran behind the card, its narration over the card's: owner, 27 November 2026) */
  /* a save made after a chapter's last step was done, before Next chapter was pressed: offer the next chapter again */
  if (restore && needList(row).length && needList(row).every((n) => !story.needs(n.id))) advance(row.next);
  callBackReturn(stage);
}
/* the story's next talk is with someone you already talked to in this chapter: they come to you, no walking back (engine/return-talk.js) */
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
      if (!n || !n.m || !n.m.visible || !story.needs(id) || n.m.userData.seatAnchor) return;
      comeOver(n, { px: S.x, pz: S.z, goTo, talk: () => { if (S.stage !== st || busy || openPanel() || DIR.on) return; stopFollow(n); S.yaw = Math.atan2(-(n.x - S.x), -(n.z - S.z)); talk(n); } });   /* they walk up to you, then talk */
    },
  });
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
  card("Chapter " + (i + 1) + " is finished!", nextLines(nx), [["Next chapter", () => { nextPending = null; chapterState(next); goingStraight(); go(next); }]]);
}
function filmEnd(key) {
  const F = FILMS[key];
  unlock(F.journal);
  if (chapterOf(F.next) !== chapterOf(S.stage)) advance(F.next);
  else go(F.next);
}
function filmRead(key) {
  DIR.stop();
  readWhatHappened(card, { what: FILMS[key].read, go: () => filmEnd(key), pairs: true });   /* the standard What happened card (engine/scene-warning.js) */
}
const DIR = createDirector({ camera, world: () => world(), fast: QUICK, reduced, finish: filmEnd, read: filmRead, fov: playFov });
/* a step that is a card, a scene or the quiz, not something to walk to */
async function waits(st) {
  const row = STEPS[st],
    kind = row.card;
  if (!kind) return;
  if (kind === "film") {
    /* one card before a scene (engine/scene-warning.js): what happens, the standard lines if it may be frightening, Watch scene or Read instead */
    const data = CARDS[row.film];
    if (!QUICK) {
      preloadScore(row.film);
      for (const [, , clip] of FILMS[row.film].captions) if (clip) preloadNarration(clip);
    }
    sceneWarning(card, { title: data.title, what: data.lines, scary: data.scary !== false, watch: () => go(st + 1, { keep: true }), read: () => filmRead(row.film), pairs: true });
  } else if (kind === "playing") DIR.start(row.film);
  else if (kind === "note") {
    const data = CARDS[row.note];
    card(data.title, data.lines, [[data.button || "Go on", () => advance(row.next)]]);
  } else if (kind === "quiz") {
    if (!QUICK) preloadNarration("ending");
    advance(row.next);   /* no questions inside the story: the quiz is an optional Activity (engine/activities.js, owner, 5 December 2026). A save made at this old step passes straight through, and advance() still opens its journal page. */
  } else if (kind === "end") {
    const endAt = S.stage;   /* the last moment held, then "The End", then the card (engine/the-end.js) */
    theEnd(() => card(CARDS.end.title, CARDS.end.lines, [["Read the journal", showJournal], ["Chapters", showChapters], ["Exit", () => askExit()]]), { still: () => S.stage === endAt, clear: () => !openPanel() && $("cineControls").hidden, quick: QUICK });
    cue("end");
    if (!QUICK) playNarration("ending");
  }
}
const TC = createTalkCam({ cameraOf: () => camera });
const DC = createDialogueCast({ voiceBusy: SV.busy, moods: LINE_MOOD });   /* the one dialogue model (engine/gesture.js): each line's gesture fits its mood and lasts as long as its voice */
function talk(n) {
  if (busy || openPanel() || DIR.on) return;
  const response = story.talk(n.id),
    L = response?.kind === "story" ? TALK[S.stage]?.[n.id] : [{ who: n.who, text: response?.line || "I have no more to say." }];
  if (!L?.length) return;
  talking = n;
  TC.begin();
  world().storyLife.hold(n, true);
  const eachLine = (l) => DC.line(l, { body: n.m, isMe: l.who === "You", speakers: (who) => (who === n.who ? n.m : world().people.find((p) => p.who === who && p.m && p.m.visible)?.m ?? null) });   /* their gesture follows each line, and they react to yours (engine/gesture.js) */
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
      world().storyLife.hold(n, !!n.fol);
      if (n.m.userData.seatAnchor) n.ctl.play("SitIdle");
      else n.ctl.rest();
      talking = null;
    },
    eachLine,
  );
}
/* a thing to look at: it changes where you can see it (a cloth pulled back, a lid lifted), then a card says what you found */
/* the sound of each look (engine/lookshot.js plays it as the thing moves): gentle, made in code like the rest of the game's sound */
const LOOK_SFX = {
  sizzle: () => { noiseHit(5200, 0.4, 1.4, 0.05, 0.1, 0); noiseHit(900, 1.2, 0.3, 0.04, 0.1, 0.5); },   /* the cake turned on the hot clay: a soft hiss */
  wind: () => { if (sfx("wind", { pan: -0.2, delay: 0.1 })) { sfx("gull", { pan: 0.3, vol: 0.5, delay: 1.2 }); return; } noiseHit(500, 0.3, 2.2, 0.05, -0.2, 0); gullCry?.(); },   /* the wind on the hill, a far bird (kit wind, gull) */
  bell: () => {   /* a hawk's bell: ting-ting-ting (kit bell_small) */
    if (sfxHas("bell_small")) { [0, 0.18, 0.36, 0.7, 0.88].forEach((d) => sfx("bell_small", { delay: d, vol: 0.7, rate: 1.3 })); return; }
    [0, 0.18, 0.36, 0.7, 0.88].forEach((d) => { tone(2400, 2380, 0.5, "sine", 0.03, 0.1, d); tone(4810, 4800, 0.3, "sine", 0.012, 0.1, d); });
  },
  water: () => { noiseHit(1400, 0.8, 1.6, 0.05, 0, 0.1); [0.3, 0.55, 0.8, 1.1].forEach((d) => tone(520 + d * 300, 900 + d * 200, 0.08, "sine", 0.02, 0, d)); },   /* the stream running into the gourd: a rush and a few gulps */
};
const _lq = new THREE.Quaternion(),
  _le = new THREE.Euler();
const LS = createLookShot({ scene, read: (what, go) => readWhatHappened(card, { what, go, pairs: true }),   /* a skipped look: the standard What happened card (engine/lookshot.js) */
   level: (face) => { S.pitch = 0; if (face && Number.isFinite(face.yaw)) S.yaw = face.yaw; },   /* the view comes back level after a look (engine/lookshot.js) */
 
  camera,
  fov: playFov,
  setFov: (f) => {
    if (Math.abs(camera.fov - f) < 0.01) return;
    camera.fov = f;
    camera.updateProjectionMatrix();
  },
  bars: (on) => document.body.classList.toggle("cine", on),
  say: (text) => {
    $("sub").textContent = text;
    $("sub").classList.toggle("dim", !text);
  },
  ...SV.look,
  freeze: (on) => (busy = on),
  sound: (name) => AU.ctx && AU.on && AU.ctx.state === "running" && (LOOK_SFX[name] || LOOK_SOUNDS[name])?.(),
  quick: () => QUICK && !S.lookShot,
  reduced,
  home: () => ({ pos: new THREE.Vector3(S.x, GAME.eye, S.z), quat: _lq.setFromEuler(_le.set(S.pitch, S.yaw, 0, "YXZ")) }),
});
async function lookAt(id) {
  const lk = LOOKS[id],
    Q = world();
  S.found[id] = true;
  uiSound("tap");
  const st = S.stage,
    done = () => {
      if (S.stage !== st) return;
      unlock(lk.page);
      S.completed[id] = true;
      story.done(id);
      uiSound("goal");
      save();
    };
  /* a framing from the look itself, or from the place when it depends on how the place was built (a ship out in the harbour) */
  /* the story lines, then what it means, one at a time in the lower bar over the close shot, each read aloud and held until it is finished;
     no pop-up card covers the thing (owner, 27 November 2026) */
  await LS.play({ view: lk.view || Q.lookViews?.[id], cuts: lk.cuts, act: lk.act, line: 1.6, sound: lk.sound, lines: SV.lookLines(lk), reveal: (k) => Q.reveal[id]?.(k) });
  if (S.stage !== st) return;
  if (openPanel()) {
    LS.cancel();
    return done();
  }
  await LS.back();
  done();
}
/* Something filled before it is carried (rule 13: a close-up action): the camera eases in, the thing is filled with sound and short lines, eases back, and
   then it is in your hands (owner, 27 November 2026: "the fill the water task makes no sense, you just pick up the jug and carry it over"). */
async function fillFirst(id, t, Q) {
  const st = S.stage;
  busy = true;
  await LS.play({ view: t.fill.view, line: 1.6, sound: t.fill.sound, lines: t.fill.lines, reveal: (k) => Q.reveal[t.fill.reveal](k) });
  if (S.stage !== st) { busy = false; return; }
  await LS.back();
  busy = false;
  (S.filled ||= {})[id] = true;
  action(id);
}
function action(id) {
  if (busy || openPanel() || DIR.on || !story.needs(id)) return;
  if (LOOKS[id]) return lookAt(id);
  const t = TASKS[id],
    Q = world();
  if (!t) return;
  if (S.hand !== t.item) {
    if (S.hand) {
      notice("Put down what you are carrying first.");
      return;
    }
    const o = Q.items[t.item];
    if (!o) throw Error("Missing item " + t.item + " in " + Q.id);
    if (t.fill && Q.reveal[t.fill.reveal] && !S.filled?.[id]) return fillFirst(id, t, Q);   /* a close-up of the filling first (the calabash at the stream) */
    S.hand = t.item;
    o.name = t.item;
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
  journal(S.journal, "", () => {
    S.newPages = 0;
    showCount(0);
    save();
  });
}
function begin() {
  if (!S.started) startHint(phone);   /* the controls tip, for a few seconds at the start of play */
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
const LAST = Math.max(...Object.keys(STEPS).map(Number));
/* the story's quiz, kept for those who want it: Journal > Activities, or on the end screen (engine/activities.js). It opens when the last chapter is unlocked. */
registerActivities({ game: GAME.id, list: [{ id: "story", title: QUIZ.title, blurb: "A few questions about the whole story.", chapter: CHAPTERS.length - 1, items: QUIZ.items }], progress: () => ({ best: S.best, teacher: S.teacher, finished: S.stage === LAST }), sound: uiSound, quick: QUICK, chapterNames: CHAPTERS.map((c) => c.name) });
function showChapters() {
  chapters({
    best: S.best,
    done: (i) => i < S.best || (i === CHAPTERS.length - 1 && S.stage === LAST),
    teacher: S.teacher,
    choose: playChapter,
    toggle: () => {
      S.teacher = !S.teacher;
      try {
        localStorage.setItem(GAME.id + "-teacher", S.teacher ? "on" : "off");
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
  S.started = false;   /* nothing more is saved before the page reloads */
  location.reload();
}
/* the reset button: start this chapter again, or the whole story (as in every game) */
function resetPrompt() {
  if (DIR.on) return;
  const c = CHAPTERS[chapterOf(S.stage)];
  card("Reset", ["Start this chapter again, or start the whole story again."], [
    ["Restart “" + c.name + "”", () => playChapter(c)],
    ["Start the whole story again", () => card("Start again?", ["This wipes everything, even your journal."], [["Yes, start again", eraseAll], ["No, keep playing", () => {}]])],
    ["Cancel", () => {}],
  ]);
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
  $("snd").setAttribute("aria-label", AU.on ? "Sound on. Tap to turn off." : "Sound off. Tap to turn on.");
  $("sndon").hidden = !AU.on;
  $("sndoff").hidden = AU.on;
  $("cineSound").textContent = AU.on ? "Sound on" : "Sound off";
  $("cineSound").setAttribute("aria-pressed", AU.on);
}
$("snd").onclick = () => {
  setSound(!AU.on);
  if (!AU.on) {
    stopDialogueVoice();
    stopNarration();
    stopScore();
  }
  soundButton();
};
$("cineSound").onclick = () => $("snd").click();
soundButton();
$("talk").onclick = () => interact();
addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (S.started && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && !openPanel()) e.preventDefault();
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
  } else Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 });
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
    if (look.moved > 8) TC.cancel();   /* the player looks away during a talk: the player wins */
    S.yaw -= dx * 0.005;
    S.pitch = Math.max(-1.15, Math.min(1.15, S.pitch - dy * 0.004));
    LOOKASSIST.touch(performance.now());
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
      const n = S.started && !busy && !openPanel() && !DIR.on ? MARKS.tap(e.clientX, e.clientY, world().people, S.x, S.z, TALK_R) : null;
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
  let fw = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - stick.dy,
    rt = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0) + stick.dx;
  if (keys.has("arrowleft")) S.yaw += dt * 1.6;
  if (keys.has("arrowright")) S.yaw -= dt * 1.6;
  if (keys.has("arrowleft") || keys.has("arrowright")) LOOKASSIST.touch(performance.now());
  const length = Math.hypot(fw, rt);
  if (length > 1) {
    fw /= length;
    rt /= length;
  }
  if (length > 0.04) {
    const speed = keys.has("shift") ? 3.6 : 2.6,
      p = slideWalls([S.x, S.z], [S.x + (-Math.sin(S.yaw) * fw + Math.cos(S.yaw) * rt) * speed * dt, S.z + (-Math.cos(S.yaw) * fw - Math.sin(S.yaw) * rt) * speed * dt], Q.walls, 0.23);
    if (![...Q.people, ...Q.extras].some((n) => n.m.visible && Math.hypot(n.x - p[0], n.z - p[1]) < 0.45)) {
      S.x = Math.max(Q.bounds.x0 + 0.25, Math.min(Q.bounds.x1 - 0.25, p[0]));
      S.z = Math.max(Q.bounds.z0 + 0.25, Math.min(Q.bounds.z1 - 0.25, p[1]));
    }
    if ((stepT += dt) > 0.48) {
      stepT = 0;
      stepSound(groundStep(Q.floor || "sand", S.x, S.z));
    }
  }
  for (const need of needList(STEPS[S.stage]).filter((n) => n.kind === "go" && story.needs(n.id))) {
    const p = where(need.id, need.kind);
    if (p && Math.hypot(S.x - p[0], S.z - p[1]) < 1.5) story.done(need.id);
  }
}
/* ---------- a watched stretch (a step with `danger`): the mature games' one new way to play ----------
   Someone is looking out over part of the place. While they look, you must be in cover (Q.danger[name].cover, a list of rectangles): behind
   a wall, a rock, a tree. In the open a ring closes in on the screen for a moment or two, time enough to reach cover. If it closes there is a
   gunshot, the dust jumps beside you, and you are back at the last cover you reached. Nobody is hit, here or anywhere in these games.
   The place says when the watcher looks (look(t) -> 0..1) and shows it (show(k): a shutter opens, a figure stands at the loophole). */
const DANGER = { on: null, t: 0, seen: 0, safe: null, cool: 0 };
function dangerOn(Q, name, restoring) {
  const D = Q.danger?.[name];
  if (!D) return;
  DANGER.on = D;
  DANGER.t = 0;
  DANGER.seen = 0;
  DANGER.cool = 2.5;
  DANGER.safe = restoring ? [S.x, S.z, S.yaw] : [D.start[0], D.start[1], D.start[2] || 0];
}
function dangerOff() {
  if (DANGER.on) DANGER.on.show?.(0);
  DANGER.on = null;
  $("vig").style.opacity = 0;
}
const inRect = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
function dangerTick(dt, quiet) {
  const D = DANGER.on;
  if (!D) return;
  if (!quiet) {
    $("vig").style.opacity = 0;
    return;
  }
  DANGER.t += dt;
  DANGER.cool = Math.max(0, DANGER.cool - dt);
  const k = D.look(DANGER.t);   /* 0: not looking; rising toward 1 as the shutter opens; 1: looking */
  D.show?.(k);
  const covered = D.cover.some((r) => inRect(r, S.x, S.z)),
    exposed = inRect(D.zone, S.x, S.z) && !covered;
  if (covered) DANGER.safe = [S.x, S.z, S.yaw];
  if (exposed && k >= 1 && !DANGER.cool) DANGER.seen += dt / (D.grace || 1.6);
  else DANGER.seen = Math.max(0, DANGER.seen - dt * 1.5);
  $("vig").style.opacity = Math.min(1, DANGER.seen * 1.1).toFixed(2);
  if (DANGER.seen >= 1) {
    DANGER.seen = 0;
    DANGER.cool = 3;
    gunshot();
    flash();
    [S.x, S.z, S.yaw] = DANGER.safe;
    S.pitch = 0;
    notice(D.line || "A shot! The dust jumps beside you. You run back to cover.");
  }
}
/* a flintlock, far off: a sharp crack, then the boom rolling round the hills */
function gunshot(vol = 1) {
  if (!AU.ctx || !AU.on) return;
  noiseHit(2400, 0.7, 0.07, 0.5 * vol, 0, 0);
  noiseHit(420, 0.5, 0.5, 0.42 * vol, 0, 0.02);
  noiseHit(160, 0.6, 1.3, 0.3 * vol, 0, 0.12);
}
function flash() {
  if (reduced) return;
  const f = $("flash");
  f.style.transition = "none";
  f.style.opacity = 0.5;
  requestAnimationFrame(() => {
    f.style.transition = "opacity .5s";
    f.style.opacity = 0;
  });
}
const LOOKASSIST = createLookAssist();
/* the camera eases toward the thing you are in reach of, when it is not in view (engine/lookassist.js) */
function assistLook(dt, now) {
  const Q = world();
  if (!near || near.kind !== "do" || !S.started || busy || openPanel() || DIR.on) return LOOKASSIST.tick(S, null, dt, now);
  const lk = LOOKS[near.id], look = lk && (lk.view?.look || Q.lookViews?.[near.id]?.look);
  LOOKASSIST.tick(S, look ? { x: look[0], y: look[1], z: look[2] } : { x: near.x, y: 0.5, z: near.z }, dt, now, { eye: GAME.eye });   /* turn toward the thing itself: near.x, near.z is where you stand, so on the ring it turned any way at all (12 December 2026) */
}
const TALK_R = 2.35;   /* how near you must be to talk: the talk button and a tap on a person (engine/tap.js) use the same reach */
function findNear() {
  near = null;
  if (!S.started || busy || openPanel() || DIR.on) return;
  const candidates = [];
  for (const n of world().people)
    if (n.m.visible) candidates.push({ kind: "talk", n, id: n.id, label: "Talk to " + n.who, x: n.x, z: n.z, priority: story.marked(n.id) ? 0 : 2 });
  for (const n of needList(STEPS[S.stage]))
    if (n.kind === "do" && story.needs(n.id)) {
      const p = where(n.id, n.kind),
        t = TASKS[n.id],
        lk = LOOKS[n.id];
      if (p) candidates.push({ kind: "do", id: n.id, label: lk ? lk.label : S.hand === t.item ? t.put : t.label, x: p[0], z: p[1], priority: 0 });
    }
  for (const c of candidates) c.dist = Math.hypot(S.x - c.x, S.z - c.z);
  near = candidates.filter((c) => c.dist < TALK_R).sort((a, b) => a.priority - b.priority || a.dist - b.dist)[0] || null;
}
let GUIDE = null;
function hint(now) {
  const quiet = S.started && !busy && !openPanel() && !DIR.on,
    h = story.tick(now, quiet);
  $("nudge").hidden = true;
  if (!GUIDE) GUIDE = createGuide({ scene, camera, ground: () => 0, eye: () => GAME.eye });   /* the arrow is laid out for this game's eye height */
  /* a gold arrow on the ground points the way, a gold ring marks the place */
  if (h.show && quiet) GUIDE.point(now, { x: h.x, z: h.z, tx: h.target[0], tz: h.target[1], final: h.final });
  else GUIDE.hide(now);
  /* the Talk button is for things to do; a person you can talk to gets the gold talk button over their head */
  hintTick(quiet);
  const act = quiet && near?.kind === "do";
  $("talk").hidden = !act;
  if (act) $("talk").textContent = near.label;
  autoLook(S, camera, scene, $("talk"), act && story.needs(near.id) && (S.hand ? TASKS[near.id]?.put && TASKS[near.id] : LOOKS[near.id] || TASKS[near.id]), act && S.stage + '/' + near.id, act && where(near.id, "do"), act && world().lookViews?.[near.id]);
  MARKS.tick(now / 1000, { people: world().people, show: quiet, marked: (n) => !!story.marked(n.id), near: quiet && near?.kind === "talk" ? near.n : null, px: S.x, pz: S.z });
  /* the joystick: faint at rest, under the left thumb when it moves */
  const el = $("stick");
  el.hidden = !phone || !quiet;
  if (phone && quiet) {
    const rest = stick.id === null;
    el.classList.toggle("rest", rest);
    el.style.left = (rest ? 84 : stick.x) + "px";
    el.style.top = (rest ? innerHeight - 150 : stick.y) + "px";
    $("nub").style.transform = `translate(calc(-50% + ${stick.dx * 30}px), calc(-50% + ${stick.dy * 30}px))`;
  }
  return quiet;
}
function tick(dt, now = performance.now()) {
  const Q = world();
  if (!Q) return;
  move(dt);
  const frozen = busy || (openPanel() && !talking) || DIR.paused;
  const lifeStill = (openPanel() && !talking) || DIR.paused;   /* background people keep living through a look scene or a change of place (busy holds only the player's input); they stop only for a panel or a pause (docs/CAST_MOTION.md: a look's cast must move) */
  const W = { px: S.x, pz: S.z, talking, story: Q.people.filter((n) => n.m.visible && story.marked(n.id)), view: { x: camera.position.x, z: camera.position.z, yaw: S.yaw } };
  const t = now / 1000;
  if (!lifeStill) for (const f of Q.tickers) f(t, dt, camera);   /* the place's effects (water, smoke, steam, fire) run through a look shot too, as in Golden Table: a look shows the thing moving (rule 13) */
  Q.life.tick(lifeStill ? 0 : dt, W);
  Q.storyLife.tick(lifeStill ? 0 : dt, { ...W, story: [] });
  for (const n of Q.people)
    if (n.fol) followTick(n, frozen ? 0 : dt, { px: S.x, pz: S.z, walls: Q.walls, bounds: Q.bounds, blocked: (x, z, r) => blocked(Q, x, z, r), others: Q.people, talking, view: { x: camera.position.x, z: camera.position.z, yaw: S.yaw } });   /* view: a follower keeps out of the middle of your view (engine/follow.js) */
  shadows(Q);
  if (DIR.on) DIR.tick(dt);
  for (const f of Q.posers || []) f(t, lifeStill ? 0 : dt, camera);   /* people who ride on something a scene moves (places.js crewTicker) */
  if (DIR.on && !(__DEV__ && S.view && S.viewOverFilm)) {   /* dev: S.viewOverFilm lets a check look at a held scene from any angle (/tmp angles) */
    /* the scene holds the camera */
  } else if (LS.tick(dt)) {
    /* a look moment holds the camera */
  } else if (__DEV__ && S.view) {
    camera.position.set(...S.view.pos);
    camera.lookAt(...S.view.look);
  } else if (!S.started) {
    const k = reduced ? 0 : now * 0.00004,
      T = GAME.title;
    camera.position.set(T.pos[0] + Math.sin(k) * 0.6, T.pos[1] + Math.sin(k * 1.7) * 0.06, T.pos[2] + Math.sin(k * 0.8) * 0.35);
    camera.lookAt(...T.look);
  } else {
    const head = talking ? speakerHead(talking) : null;
    camera.position.set(S.x, TC.eye(GAME.eye, head, dt), S.z);   /* match the speaker’s eye level (engine/talk-cam.js) */
    if (talking && TC.on) TC.step(S, camera.position, head, dt);
    camera.rotation.set(S.pitch, S.yaw, 0, "YXZ");
  }
  findNear();
  assistLook(dt, now);
  const quiet = hint(now);
  dangerTick(dt, quiet);
  if (S.started) audioTick(Q, dt);
  if (__DEV__) camera.userData.checkPlace = Q;   // Match camera probes to the scene actually drawn, including chapter transitions.
  SH.follow(camera);
  renderFramed(renderer, scene, camera, DIR.on || LS.on);
  if (S.started && (saveT += dt) > 3) {
    saveT = 0;
    save();
  }
}
/* the sound of each place: Q.beds = { wind, crowd, room, sea, surf, bird, fire, owl } (levels, or how often for the one-shot sounds) */
let bedT = 0;
function audioTick(Q, dt) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== "running" || (bedT += dt) < 0.1) return;
  const B = Q.beds || {},
    k = talking ? 0.6 : 1,
    t = bedT;
  bedT = 0;
  placeBeds(B, k);   /* every bed incl. crickets, and recorded birds, fire and owls (engine/audio.js) */
  if (B.bird && Math.random() < B.bird * t * 0.6) chirp();
  if (B.fire && Math.random() < B.fire * t * 2) crackle();
  if (B.owl && Math.random() < B.owl * t * 0.12) {
    tone(392, 380, 0.5, "sine", 0.03, -0.4);   /* a night bird, two soft notes */
    tone(330, 322, 0.7, "sine", 0.03, -0.4, 0.6);
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt, now);
}
async function start() {
  if (!ready) return;
  audioInit();
  begin();
  if (saved) {
    const d = saved;
    saved = null;
    Object.assign(S, d, { started: true });
    await go(d.stage, { restore: d });
    return;
  }
  await go(FIRST, { hold: !skipIntro });
  if (!skipIntro) card(CHAPTERS[0].name, [CHAPTERS[0].intro, GAME.fiction], [["Begin", () => waits(FIRST)]]);   /* the first step is a scene card: it comes after the intro */
}
$("start").onclick = start;
onLoadFail(() => {
  $("loadnote").textContent = "Some parts of the world could not load. Please reload.";
});
(async () => {
  try {
    const entryPlace = STEPS[saved?.stage]?.place || STEPS[FIRST].place;
    const showTitleScene = !phone || entryPlace === GAME.title.place;
    const animationsReady = Promise.all([model("anims"), model("anims_xa")]).then((packs) => {
      for (const clips of packs) loadClips(clips);
      $("bar").style.width = "25%";
    });
    const [Q] = await Promise.all([ensure(showTitleScene ? GAME.title.place : entryPlace, animationsReady), animationsReady]);
    if (showTitleScene) {
      current = Q.id;
      Q.group.visible = true;
      cast(Q, STEPS[FIRST].place === Q.id ? STEPS[FIRST] : {});
      light(Q);
    }
    $("bar").style.width = "100%";
    ready = true;
    laterClips(1);   /* the later chapters' clips, unpacked in a quiet moment now the first place is ready */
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
      await dev({ q, S, story, worlds, ensure, world, go, start, action, talk, carry, where, blocked, save, DIR, DANGER, skip: () => (skipIntro = true), begin, renderer, camera, scene, body, loadBase, tick, frame, chapterState, resetSceneTasks, light, LS, lookAt });
    }
  } catch (e) {
    console.error(e);
    $("loadnote").textContent = "The game could not load. Please reload.";
  }
})();
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
addRecap({ restart: eraseAll, items: GAME.recap, open: () => { closeAll(); showJournal(); }, title: CARDS.end.title, unlocked: null });   /* three tappable journal pages on the last card (engine/recap.js) */
addExit({ url: '../../../menu/', save: () => save(), key: KEY });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */

if (!__DEV__) window.PastPortProgress = () => ({ chapter: chapterOf(S.stage) + 1, step: S.stage });
