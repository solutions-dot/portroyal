import { screenBusy } from '../../../engine/story-next.js';
import { grassOnGround, LAWN, groundStep } from '../../../engine/grass.js';
import { dressSurfaces } from '../../../engine/surfaces.js';
import { sceneWarning } from '../../../engine/scene-warning.js';   /* every film starts through the shared scene card (off: it plays at once) */
import { dressHistoricalChild } from '../../../engine/child-looks.js';
import { autoLook } from "../../../engine/auto-look.js";
import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { hudTidy } from '../../../engine/hud.js';
/* games/helsinki-1952/src/main.js: Gold in Helsinki, 1952. FIRST BUILD (9 December 2026), not on the menu. Six chapters, each in a place with its own sky, ground and
   light (src/places.js, docs/games/helsinki-1952/places-and-visuals.md); the player is a fictional team helper (owner, 9 December 2026); the races are cinematics, never a
   skill game. The shell is the same as Independence, 1962 (shared engine: story steps, looks, talk camera, Journal, Chapters, Exit). STILL TO DO (docs/games/helsinki-1952.md,
   "Build status"): runners in real kit (the bodies are borrowed stand-ins), voices, the baton in the hand, scores for the films, the audits of CLAUDE.md rule 8 beyond
   ?test=audit and ?test=flow, the places checked against photographs and the two Official Reports. */
import * as THREE from 'three';
import { mixers, loadClips, animate, groundFeet } from '../../../engine/anim.js';
import { soundPref, setSound, audioInit, stepSound, uiSound, mixBeds, AU } from '../../../engine/audio.js';
import { model, onLoadFail } from '../../../engine/loader.js';
import { registerActivities, openActivities, hasActivities } from '../../../engine/activities.js';
import { createDialogueCast } from '../../../engine/gesture.js';
import { makeStopwatch } from '../../../engine/stopwatch.js';
import { createStory } from '../../../engine/story.js';
import { createGuide } from '../../../engine/guide.js';
import { walkRoute, standSpot } from '../../../engine/placement.js';
import { wireChecks } from '../../../engine/checks.js';
import { createTalkCam, speakerHead, angleDiff, easeAngle } from '../../../engine/talk-cam.js';
import { createLookShot } from '../../../engine/lookshot.js';
import { cineBars } from '../../../engine/cinebars.js';
import { sfx } from '../../../engine/sfx.js';
import { lookSound } from '../../../engine/look-sounds.js';
import { addExit, askExit, freshStart } from '../../../engine/exit.js';
import { offerNextChapter, nextLines, goingStraight, startCard, titleFade } from '../../../engine/chapter-end.js';   /* the one chapter flow every game has (end card, straight on, title fade) */
import { theEnd } from '../../../engine/the-end.js';   /* the last moment held, then "The End", then the card */
import { createFlashes } from '../../../engine/camflash.js';   /* press-camera pops in the stands (rate-limited, none for reduced motion) */
import { addRecap } from '../../../engine/recap.js';   /* three things you learned, on the last card */
import { tunePixels } from '../../../engine/perf.js';
import { makeSky } from '../../../engine/sky.js';
import { renderFramed } from '../../../engine/cine.js';
import { sunShadow } from '../../../engine/sunshadow.js';
import { touchFirst } from '../../../engine/device.js';
import { hillRange } from '../../../engine/hills.js';
import { snapMeshes, auditPlace, auditCloth, auditWalk, auditHeldClip } from '../../../engine/audit.js';
import { faceCheck } from '../../../engine/faces.js';
import { skinProbe } from '../../../engine/skinprobe.js';
import { flowTest } from '../../../engine/story.js';
import { sharedVoice } from '../../../engine/filmvoice.js';
import { $, SV, showGoal, showHint, dialogue, card, journal, chapters, closeAll, toast, showCount, newPage, goalSetup, setGoal, startHint, hintTick, createMarks, openPanel } from './ui.js';
import { buildSchool, buildHarriers, buildWembley, buildIllinois, buildFresno, buildEskilstuna, buildVillage, buildHelsinki, buildKingston } from './places.js';
import { clone as cloneBody } from 'three/addons/utils/SkeletonUtils.js';
import { chestMarks } from '../../../engine/kitmarks.js';
import { laterClips } from '../../../engine/laterclips.js';   /* the clips only later chapters play (the injured pose, the cheer): without this call they never load and a person falls back to a plain idle */
import { CAST, TALK_LINES, FLAVOUR, STEPS, NAMES, LOOKS, FILMS, JOURNAL, CHAPTERS, GAME, CARDS, QUIZZES, chapterOf } from './content.js';

const DC = createDialogueCast({ voiceBusy: SV.busy, moods: {} });
const DEV = typeof __DEV__ !== 'undefined' && __DEV__;
const AUTO = DEV && new URLSearchParams(location.search).has('auto');
soundPref('helsinki-1952-sound');
onLoadFail((name) => { $('loadnote').textContent = 'Could not load ' + name + '. Please reload the page.'; });

/* ---------- the save ---------- */
const SAVE = 'helsinki-1952-save-v1';
const S = { journal: [], seen: 0 };
try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Array.isArray(d.journal)) S.journal = d.journal.filter((id) => JOURNAL.some((p) => p.id === id)); } catch (e) { /* no storage: play on */ }
let saved = null; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && d.prog && Number.isFinite(d.prog.stage) && !freshStart(d)) saved = d.prog; }   /* freshStart: left from the end screen, so the story starts again; the journal and the chapters stay (engine/exit.js) */  catch (e) { /* no storage: play on */ }
let progress = () => null;
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ journal: S.journal, prog: progress(), best: bestNow() })); } catch (e) { /* ignore */ } };
function unlock(id) { if (!id || S.journal.includes(id)) return; S.journal.push(id); S.seen++; showCount(S.seen); newPage(id); save(); }

/* ---------- renderer, camera, light: each place has its own sky, ground and light (the point of this game) ---------- */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd0ea); scene.fog = new THREE.Fog(0xd6e6e8, 70, 430);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 900);
scene.add(camera);
const sky = makeSky(); scene.add(...sky.objects);
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x9a8458, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-14, 34, 10); scene.add(sun);
const FAST = DEV && new URLSearchParams(location.search).has('fast');
const SH = sunShadow(renderer, sun, { phone: touchFirst() || FAST });
/* [hemisphere sky, hemisphere ground, hemisphere strength, sun colour, sun strength, sun position, background, fog colour, fog near, fog far, sky: top, horizon, stars, glow, cloud] */
const LIGHTS = {
  school:     [0xf4f8ff, 0xa07850, 1.5, 0xfff2d8, 3.0, [-14, 40, 10], 0x8fc4ea, 0xdfe8e4, 70, 430, [0x2f7fd0, 0xdbe9f0, 0, 0, 1]],      /* hard white noon, red dust */
  harriers:   [0xd8b8a0, 0x6a5a50, 1.55, 0xffc890, 1.9, [-20, 12, 10], 0xb09484, 0xc0a090, 50, 260, [0x6a6f8a, 0xe8b890, 0.1, 0, 0.9]],   /* a warm London dusk after work, the lamps just lit */
  wembley:    [0xdde4ec, 0x7a7a78, 1.5, 0xfff2dc, 1.9, [-26, 22, 10], 0xb4c0cc, 0xcfd8e0, 70, 340, [0x8d9fb4, 0xe2e8ee, 0, 0.08, 1]],   /* a heavy silver sky with the light low across a wet, shining track (the heavy sky and wet cinders are sourced; how the light falls is the picture's) */
  illinois:   [0xf0e6cc, 0xb4ac98, 1.7, 0xffd48a, 2.4, [40, 18, -6], 0xc8b890, 0xd8c8a0, 70, 380, [0x5a86b8, 0xf2d6a0, 0, 0.1, 1]],   /* low gold autumn light */
  fresno:     [0xfff0d0, 0xc0b090, 1.7, 0xffb070, 2.6, [30, 18, -8], 0xf0b070, 0xf0c090, 70, 380, [0xd08a50, 0xf8c890, 0, 0.3, 0.6]],   /* dry heat and an orange sky */
  eskilstuna: [0xf0e4ec, 0x8a8478, 1.5, 0xffc4b0, 2.1, [-34, 8, 6], 0xd8b8c0, 0xdcc8cc, 60, 330, [0x7a86b0, 0xf0c0c0, 0, 0.2, 0.9]],   /* a soft silver-pink evening */
  village:    [0xf0f4ff, 0x90a070, 1.5, 0xfff6e0, 2.4, [20, 26, 10], 0xb8d8f0, 0xe8eef0, 70, 400, [0x5aa0dc, 0xe4eef4, 0, 0, 1]],   /* a pale northern morning */
  helsinki:   [0xe4eeff, 0x907a50, 1.45, 0xffd890, 2.9, [44, 16, -10], 0xa8d0f0, 0xe4e4dc, 80, 420, [0x3f86d0, 0xf0e4c4, 0, 0.15, 1]],   /* a clear northern afternoon, long gold light */
  kingston:   [0xeaf4ff, 0x9a8458, 1.5, 0xfff0d0, 2.9, [-14, 38, 10], 0x8cc8f0, 0xd6e6e8, 70, 430, [0x2f80d8, 0xcfe3ee, 0, 0, 1]],   /* hot blue and gold */
};
let lightMode = 'school';
function setLight(mode) {
  lightMode = mode; const L = LIGHTS[mode];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(...L[5]);
  scene.background.set(L[6]); scene.fog.color.set(L[7]); scene.fog.near = L[8]; scene.fog.far = L[9];
  SH.relight(); sky.setSky(...L[10]);
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the places: each built the first time the story goes there, and one is shown at a time ---------- */
const BUILD = { school: buildSchool, harriers: buildHarriers, wembley: buildWembley, illinois: buildIllinois, fresno: buildFresno, eskilstuna: buildEskilstuna, village: buildVillage, helsinki: buildHelsinki, kingston: buildKingston };
const HILLS = { school: { radius: 190, depth: 90, height: 60, seed: 4 }, fresno: { radius: 200, depth: 80, height: 40, seed: 9, tone: [0.5, 0.42, 0.25] }, eskilstuna: { radius: 210, depth: 70, height: 16, seed: 3 }, illinois: null, kingston: { radius: 190, depth: 90, height: 64, seed: 6 }, village: { radius: 220, depth: 70, height: 14, seed: 2 } };
const PLACES = {};
/* Real people in the front row of each stadium (the rest of the stand is the small-figure crowd, engine/crowd.js). Bodies are built by tools/helsinki-1952/people/hs_fan_*.json from Windrush's 1948 recipes;
   the crowd copy (merged, low detail) of each. London and Helsinki wear 1948/1952 coats and hats; Kingston today wears green, black and gold. */
const FANS = { harriers: ['hs_fan_lm', 'hs_fan_gm', 'hs_fan_lm2'], illinois: ['hs_fan_lm', 'hs_fan_gm', 'hs_fan_lm2'], fresno: ['hs_fan_lm', 'hs_fan_gm', 'hs_fan_lm2'], eskilstuna: ['hs_fan_lm', 'hs_fan_gm', 'hs_fan_lm2'], wembley: ['hs_fan_lm', 'hs_fan_lw', 'hs_fan_gm', 'hs_fan_lm2', 'hs_fan_lw2'], helsinki: ['hs_fan_lm', 'hs_fan_lw', 'hs_fan_gm', 'hs_fan_lm2', 'hs_fan_lw2'], kingston: ['hs_fan_km', 'hs_fan_km2', 'hs_fan_kw', 'hs_fan_kg', 'hs_fan_kb'], school: ['hs_fan_km', 'hs_fan_km2', 'hs_fan_kw', 'hs_fan_kg', 'hs_fan_kb'] };   /* the school's crowd are Kingston people too */
const LITE = touchFirst() || FAST, FAN_TIER = LITE ? '_phone' : '_crowd';   /* phones and slow machines: the low copy, and half as many people */
const FAN_BODIES = [...new Set(Object.values(FANS).flat())].map((n) => n + FAN_TIER);
const NO_CLAP = /^hs_fan_lm2$/;   /* his jacket: in a Clap the shirt shows 9 mm through it (full-check), so he cheers or waves instead */
const FAN_CLIPS = ['Cheer', 'Clap', 'Cheer', 'Idle', 'Wave', 'Clap', 'Cheer'];
function addFans(P0, pl) {
  const names = FANS[pl]; if (!names || !BY || !P0.fans || P0.fansDone || !BY[names[0] + FAN_TIER]) return; P0.fansDone = true;
  P0.fans.forEach((s, i) => {
    if (LITE && i % 3) return; const base = names[(i * 7 + (i >> 2)) % names.length], g = BY[base + FAN_TIER]; if (!g) return;
    const m = makeBody(cloneBody(g.scene)); dressHistoricalChild(m, {base:base+FAN_TIER,id:i}, 'helsinki-1952'); m.position.set(s[0], s[1], s[2]); m.rotation.y = s[3]; m.scale.setScalar((0.94 + ((i * 37) % 11) * 0.012) * (m.userData.childHeight || 1)); P0.group.add(m);
    let clip = FAN_CLIPS[(i * 5) % FAN_CLIPS.length]; if (clip === 'Clap' && NO_CLAP.test(base)) clip = 'Cheer'; const ctl = animate(m, clip); ctl.mx.update((i * 0.37) % 1.7);   /* each on his own beat */
  });
  /* officials on the infield and press photographers at the rail near the finish: the same real bodies, standing; a photographer holds a plate camera with a flash reflector at the chest */
  (P0.staff || []).forEach((st, i) => {
    if (LITE && i % 2) return; const men = names.filter((n) => /m\d?$/.test(n) && !NO_CLAP.test(n)), base = men[(i * 3 + 1) % men.length] || names[0], g = BY[base + FAN_TIER]; if (!g) return;   /* the press and officials of 1948 and 1952 were men */
    const m = makeBody(cloneBody(g.scene)); m.position.set(st[0], st[1], st[2]); m.rotation.y = st[3]; m.scale.setScalar(0.98 + ((i * 29) % 7) * 0.01); P0.group.add(m);
    const ctl = animate(m, st[4] === 'photo' ? 'Idle' : 'IdleM'); ctl.mx.update((i * 0.41) % 1.5);
    if (st[4] === 'coach') { const sw = makeStopwatch(); sw.scale.setScalar(1.5); sw.rotation.x = Math.PI / 2; sw.position.set(-0.17, 1.12, 0.26); m.add(sw); }   /* Coach Leo Johnson with his stopwatch (Illinois) */
    if (st[4] === 'photo') {
      const cam = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.6 }), lens = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.3, metalness: 0.6 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.12), dark), tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.12, 10), lens), refl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.03, 0.06, 12), lens);
      tube.rotation.x = Math.PI / 2; tube.position.z = 0.11; refl.rotation.z = Math.PI / 2; refl.position.set(0.17, 0, 0.02); cam.add(body, tube, refl); cam.position.set(0, 1.28, 0.3); m.add(cam);
    }
  });
}
function ensure(pl) {
  if (PLACES[pl]) return PLACES[pl];
  const P0 = BUILD[pl](scene); PLACES[pl] = P0; P0.group.visible = false;
  grassOnGround(P0.group, LAWN);   /* mown sports grounds, at home and abroad: no seed heads or Jamaican flowers (engine/grass.js) */
  dressSurfaces(P0.group);   /* big plain surfaces get the engine's pictures (engine/surfaces.js), as engine/batch.js gives every game that batches */
  if (HILLS[pl]) P0.group.add(hillRange(HILLS[pl]));
  addFans(P0, pl); SH.prepare(P0.group); return P0;
}
let place = 'school';
function setPlace(pl) { ensure(pl); place = pl; for (const v of Object.values(PLACES)) v.group.visible = v === PLACES[pl]; setLight(pl); }
const here = () => PLACES[place];
setPlace('school');
const state = { x: -18, z: 8, yaw: -Math.PI / 2, pitch: 0, started: false };
const TITLE = { on: false, p: [-24, 3.2, 14], look: [-4, 3.5, -4] };
const keys = new Set(); let busy = false, nearP = null, autoTurn = null;
const TC = createTalkCam({ cameraOf: () => camera });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (!openPanel()) keys.add(k);
  useInteractionKey(e, () => { if (!$('dialogue').hidden) { $('next').click(); return; } if (state.started && !busy && !openPanel()) { if (!$('act').hidden) { $('act').click(); return; } if (nearP) { startTalk(nearP); return; } }   /* the look the goal asks for comes first: Rhoden stood by the team sheet and took every press */ return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function clampPos(x, z) {
  const B = here().bounds; x = Math.max(B.x0, Math.min(B.x1, x)); z = Math.max(B.z0, Math.min(B.z1, z));
  for (const [x0, z0, x1, z1] of here().WALLS) if (x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3) {
    const dl = x - (x0 - 0.3), dr = x1 + 0.3 - x, dt = z - (z0 - 0.3), db = z1 + 0.3 - z, m = Math.min(dl, dr, dt, db);
    if (m === dl) x = x0 - 0.3; else if (m === dr) x = x1 + 0.3; else if (m === dt) z = z0 - 0.3; else z = z1 + 0.3;
  }
  return [x, z];
}
const stick = { id: null, x0: 0, y0: 0, dx: 0, dy: 0 }, look = { id: null, x: 0, y: 0, moved: 0 };
releaseOnBlur(keys, [stick, look]);
canvas.addEventListener('pointerdown', (e) => {
  if (busy || openPanel()) return;
  if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && stick.id === null) { stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.dx = stick.dy = 0; }
  else { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.moved = 0; }
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stick.id) { stick.dx = Math.max(-1, Math.min(1, (e.clientX - stick.x0) / 50)); stick.dy = Math.max(-1, Math.min(1, (e.clientY - stick.y0) / 50)); }
  else if (e.pointerId === look.id) { const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; look.moved += Math.abs(dx) + Math.abs(dy); state.yaw -= dx * 0.005; state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch - dy * 0.004)); }
});
const endPointer = (e) => {
  if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; }
  if (e.pointerId === look.id) { if (look.moved < 8) { const n = MARKS.tap(e.clientX, e.clientY, Object.values(P), state.x, state.z, 6); if (n) startTalk(n); } look.id = null; }
};
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

/* ---------- people: bodies borrowed from other games (Independence, Selassie 1966, Air Jamaica); runners in kit are still to be made (listed in docs/games/helsinki-1952.md) ---------- */
const SKIN_LIGHT = 1.55;
const P = {};
const MARKS = createMarks({ scene, camera, canvas, onTap: (n) => startTalk(n) });
function makeBody(sc) { sc.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; if (o.material && o.material.name === 'Skin') { o.material = o.material.clone(); o.material.color.setScalar(SKIN_LIGHT); } }); return sc; }
let BY = {}, later = false, laterP = null;   /* later: the bodies that load after Start have arrived */
function addPerson(id, gltf) {
  const c = CAST[id], m = makeBody(cloneBody(gltf.scene)), spec = c.run != null ? RUN_SPEC[c.run] : null;   /* spec: the four real runners are the same bodies in the same kit as in their races (RUN_SPEC), so a runner in a talk looks like the runner in his film */
  dressHistoricalChild(m, {base:c.base,id}, 'helsinki-1952');
  if (spec) { dress(m, spec); if (spec.label) chestMarks(m, { label: spec.label, ink: spec.ink }); }
  m.scale.setScalar((spec ? spec.scale : c.scale || 1) * (m.userData.childHeight || 1)); m.position.set(c.at[0], 0, c.at[1]); m.rotation.y = c.face || 0; scene.add(m);
  if (c.hatDrop) m.traverse((o) => { if (o.isMesh && (HATS.test(o.name) || HATS.test((o.material && o.material.name) || ''))) { o.geometry = o.geometry.clone(); o.geometry.translate(0, -c.hatDrop, 0); } });   /* a borrowed body whose hat sits too high on the head: its own copy of the hat, set lower (owner, 10 December 2026: "his hat is not on his head properly") */
  if (c.hide) m.traverse((o) => { if (o.isMesh && c.hide.some((h) => o.name === h || o.name.startsWith(h + '_') || o.name === h + 'Band' || o.name.startsWith(h + 'Band'))) o.visible = false; });   /* a borrowed body's other hats (one file carries a trilby, a cap and a top hat) */
  if (c.real) m.traverse((o) => { if (o.isMesh && (HATS.test(o.name) || HATS.test((o.material && o.material.name) || ''))) o.visible = false; });   /* the four runners wear no hat (a stand-in body from a street crowd had one) */
  animate(m, c.idle || 'Idle'); P[id] = { id, m, x: c.at[0], z: c.at[1], who: c.who, scale: spec ? spec.scale : c.scale || 1, ground: 0, place: 'none' }; m.visible = false;
  MARKS.add(P[id]);
}
/* the cast of each part of the story: the place, the people, where they stand, and where the helper starts */
const CASTS = {
  1: { place: 'school', who: ['bennett', 'lloyd'], start: [-17, 7, -Math.PI / 2] },
  2: { place: 'harriers', who: ['hollis'], start: [-16, 7, -Math.PI / 2] },
  w: { place: 'wembley', who: ['pryce', 'wint'], at: { pryce: [-30, 14.4, Math.PI * 0.5], wint: [-42.6, 3.4, Math.PI * 0.5] }, start: [-33, 13.5, -Math.PI / 2] },
  i: { place: 'illinois', who: [], start: [-17, 9, -Math.PI / 2] },
  f: { place: 'fresno', who: [], start: [-17, 9, -Math.PI / 2] },
  e: { place: 'eskilstuna', who: [], start: [-15, 8, -Math.PI / 2] },
  v: { place: 'village', who: ['aarne', 'laing', 'mckenley', 'rhoden'], at: { aarne: [-26, 4.6, Math.PI * 0.5], laing: [-10, 4.4, 0.3], mckenley: [-6, 4.6, -0.2], rhoden: [-2, 4.4, 0.1] }, start: [-34, 4.2, -Math.PI / 2] },
  h: { place: 'helsinki', who: ['aarne', 'pryce'], at: { aarne: [-29.5, 11.2, Math.PI * 0.5], pryce: [-27.5, 12.6, Math.PI * 0.45] }, start: [-33, 13.5, -Math.PI / 2] },
  k: { place: 'kingston', who: ['jada', 'champ'], at: { jada: [-23, 14.4, Math.PI * 0.5], champ: [-18, 14.6, Math.PI * 0.5] }, start: [-30, 14, -Math.PI / 2] },
};
function setCast(key) {
  const C = CASTS[key]; setPlace(C.place);
  for (const p of Object.values(P)) {
    const here = C.who.includes(p.id); p.m.visible = here; p.place = here ? place : 'none'; if (!here) continue;
    const c = CAST[p.id], sp = (C.at || {})[p.id], at = sp || [...c.at, c.face || 0];
    p.x = at[0]; p.z = at[1]; p.m.position.set(at[0], 0, at[1]); p.m.rotation.y = at[2] || 0;
  }
  const s = C.start; state.x = s[0]; state.z = s[1]; state.yaw = s[2]; state.pitch = 0;
}
const castOf = (s) => (s >= 60 ? 'k' : s >= 50 ? 'h' : s >= 40 ? 'v' : s >= 32 ? 'e' : s >= 31 ? 'f' : s >= 30 ? 'i' : s >= 22 ? 'w' : s >= 20 ? 2 : 1);

/* ---------- the story ---------- */
let stage = 0, restoring = false;
const ACTS = {   /* where you stand to look, and in which place */
  stopwatch: { at: [-3, -5.4], r: 3.0, pl: ['school'] }, chalk: { at: [2.5, -7.4], r: 3.4, pl: ['school'] }, trowel: { at: [-8.6, 7.6], r: 3.4, pl: ['harriers'] },
  illinois: { at: [-16, 9], r: 6, pl: ['illinois'] }, fresno: { at: [-16, 9], r: 6, pl: ['fresno'] }, eskilstuna: { at: [-14, 8], r: 6, pl: ['eskilstuna'] },
  teamsheet: { at: [-7.2, 3.6], r: 3.2, pl: ['village'] }, baton: { at: [-27.2, 4.6], r: 2.4, pl: ['helsinki'] }, tower: { at: [-27.4, 9.4], r: 3.6, pl: ['helsinki'] }, finish: { at: [-1.4, 9.2], r: 3.6, pl: ['kingston'] },
};
const STORY = createStory({
  steps: STEPS, names: NAMES, flavour: FLAVOUR, near: 2.2,
  where: (id) => (P[id] ? (P[id].m.visible ? [P[id].x, P[id].z] : null) : ACTS[id] && ACTS[id].pl.includes(place) ? ACTS[id].at : null),
  player: () => [state.x, state.z],
  route: (to, from) => { const Pl = here(); return walkRoute(from, to, Pl.WALLS || [], 0.3, Pl.bounds)[0] || to; },
  advance: (n) => setStage(n), onGoal: setGoal,
});
progress = () => (state.started ? STORY.save() : saved);
for (const id of Object.keys(ACTS)) STORY.shows(id, () => {});
function faceFirst() { const fy = STORY.faceYaw(); if (fy !== null) state.yaw = fy; }
/* where the story moves to inside a chapter: a short fade, like a cut in a film */
const MOVE = { 22: 'w', 31: 'f', 32: 'e' };
let fading = false;
function fadeTo(go, instant = false) {
  const el = $('hsmove') || Object.assign(document.createElement('div'), { id: 'hsmove' }); if (!el.parentNode) { el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity .5s;pointer-events:none;z-index:40'; document.body.append(el); }
  if (instant || AUTO || !state.started || fading) { go(); return; }
  fading = true; busy = true; el.style.opacity = 1; setTimeout(() => { go(); el.style.opacity = 0; busy = false; fading = false; }, 600);
}
function enter(n, instant = false) { fadeTo(() => { setCast(MOVE[n]); faceFirst(); }, instant); }
function setStage(n) { if (later || n < 14) return setStageNow(n); waitLater(() => setStageNow(n)); }   /* chapter 2 on needs the bodies that load after Start */
function setStageNow(n) {
  stage = n; STORY.sync(n); if (state.started) save();
  const film1 = (fn) => { if (!restoring) setTimeout(() => sceneWarning(card, { what: [], scary: false, watch: fn }), 600); };
  if (n === 12) film1(() => playFilm('school'));
  if (n === 13) { unlock('roads'); chapterEnd(1); }
  if (MOVE[n]) enter(n, restoring);
  if (n === 30) film1(() => playFilm('illinois'));
  if (n === 31) film1(() => playFilm('fresno'));
  if (n === 32) film1(() => playFilm('eskilstuna'));
  if (n === 24) film1(() => playFilm('e1948a'));
  if (n === 25) film1(() => playFilm('e1948b'));
  if (n === 26) { unlock('wembley'); unlock('relay48'); chapterEnd(2); }
  if (n === 33) chapterEnd(3);
  if (n === 43) { unlock('helper'); chapterEnd(4); }
  if (n === 53) film1(() => playFilm('e1952'));
  if (n === 54) chapterEnd(5);
  if (n === 62) film1(() => playFilm('home'));
}
const guide = createGuide({ scene, camera, ground: () => 0, eye: 1.6 });

/* ---------- the looks (engine/lookshot.js, rule 13) and the films (a chain of looks) ---------- */
const homeEye = () => ({ pos: new THREE.Vector3(state.x, 1.6, state.z), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ')) });
const LS = createLookShot({ scene,
  camera, fov: () => camera.fov, setFov: (f) => { camera.fov = f; camera.updateProjectionMatrix(); },
  bars: (on) => { cineBars(on); if (!on) { $('sub').textContent = ''; $('sub').classList.add('dim'); } },
  say: (t) => { $('sub').textContent = t || ''; $('sub').classList.toggle('dim', !t); },
  ...SV.look, freeze: (on) => { busy = on; if (on) keys.clear(); },
  sound: (n) => lookSound(n), quick: () => AUTO, reduced: false, home: homeEye,
  level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },
});
async function lookAt(id) {
  const L = LOOKS[id]; $('act').hidden = true;
  const sw = id === 'stopwatch' && PLACES.school && PLACES.school.group.getObjectByName('stopwatch');   /* the watch starts as you look (rule 13) */
  await LS.play({ view: L.view, bed: L.bed, reveal: (k) => { if (sw) sw.userData.press(k); }, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L), cast: [] });
  await LS.back(); unlock(L.page); STORY.done(id); save();
}
/* ---- the runners: borrowed bodies placed along the lanes of the place's track ---- */
const TRACKS = {   /* the oval of each place: half length, inner and outer end radius, the finish line's x, which side of the oval it is on */
  illinois: { HX: 26, RI: 11, RO: 17.5, fx: 3, side: 1, lane: 1.6 }, fresno: { HX: 26, RI: 11, RO: 17.5, fx: 3, side: 1, lane: 1.6 }, eskilstuna: { HX: 26, RI: 11, RO: 17.5, fx: 3, side: 1, lane: 1.6 },
  school: { HX: 20, RI: 8.5, RO: 13, fx: 0, side: -1, lane: 1.5 }, harriers: { HX: 18, RI: 8.5, RO: 12.5, fx: 0, side: -1, lane: 1.5 },
  wembley: { HX: 28, RI: 11, RO: 18.5, fx: 3, side: 1, lane: 1.6 }, helsinki: { HX: 27, RI: 11, RO: 18, fx: 3, side: 1, lane: 1.6 }, kingston: { HX: 26, RI: 11, RO: 18, fx: 3, side: 1, lane: 1.6 },
};
function lapPoint(T, r, s) {   /* a point s metres round the lap from the finish line (x = fx, going +x first), at radius r: { x, z, yaw } */
  const { HX, fx, side } = T, a0 = HX - fx, arc = Math.PI * r, a2 = 2 * HX, len = a0 + arc + a2 + arc + (HX + fx);
  s = ((s % len) + len) % len; let x, z, hx, hz;
  if (s < a0) { x = fx + s; z = r; hx = 1; hz = 0; }
  else if (s < a0 + arc) { const t = (s - a0) / r; x = HX + Math.sin(t) * r; z = Math.cos(t) * r; hx = Math.cos(t); hz = -Math.sin(t); }
  else if (s < a0 + arc + a2) { const d = s - a0 - arc; x = HX - d; z = -r; hx = -1; hz = 0; }
  else if (s < a0 + arc + a2 + arc) { const t = (s - a0 - arc - a2) / r; x = -HX - Math.sin(t) * r; z = -Math.cos(t) * r; hx = -Math.cos(t); hz = Math.sin(t); }
  else { const d = s - a0 - 2 * arc - a2; x = -HX + d; z = r; hx = 1; hz = 0; }
  return { x, z: z * side, yaw: Math.atan2(hx, hz * side) };
}
/* the runners: only bodies that can lose their hat (the full-detail ones; the merged crowd copies have it baked in), told apart by height and shirt colour. STAND-INS: the colours
   are not sourced (the real kit of each team is still to be read from photographs, docs/games/helsinki-1952.md), and the trousers stay long until an athlete's kit is made. */
/* Kit (Official Reports 1948 p.79 and 1952 plate p.257, black-and-white photos only): a pale vest, dark satin shorts. Jamaica's real colours are NOT known (docs/games/helsinki-1952/notes/official-reports.md), so
   the vest is plain off-white and the shorts near-black, and the other teams' colours are stand-ins to tell the teams apart. No numbers or badges are drawn: none are sourced for these runners. */
const JAM = { vest: 0xe9e6da, shorts: 0x23252b, label: 'JAMAICA', ink: '#202128' }, USA = { vest: 0x2c3a66, shorts: 0xe9e9e4, label: 'USA', ink: '#f3f1ea' };
const kit = (team, base, scale) => ({ base, vest: team.vest, shorts: team.shorts, scale, label: team.label, ink: team.ink });
/* Lettering and race numbers (engine/kitmarks.js). Sourced: the 1948 and 1952 Reports say a race number front and back, and the National Library of Jamaica caption for its 1952 relay photograph
   says the jerseys have 'Jamaica' written on the front. In the 1948 400 m final McKenley wore 90, Wint 22 and Whitfield 36 (the AP photograph, Olympedia). EVERY OTHER NUMBER BELOW IS A STAND-IN. */
const NUMBERS = {
  e1948a: { 0: 90, 7: 22, 2: 36, 4: 15 },
  e1948b: { 7: 41, 2: 18, 4: 63, 0: 27 },
  e1952: { 7: 71, 3: 72, 0: 73, 4: 74, 1: 81, 2: 82, 8: 83, 9: 84 },
};
function applyKit(id) { const nums = NUMBERS[id] || {}; RUNNERS.forEach((q) => { if (q && q.marks) q.marks.set({ number: nums[q.i] ?? '' }); }); }
const RUN_SPEC = [
  kit(JAM, 'hs_runner_a', 1.04), kit(USA, 'hs_runner_w', 1.02), kit(USA, 'hs_runner_a', 0.99), kit(JAM, 'hs_runner_b', 1.0),
  kit(JAM, 'hs_runner_c', 1.0), { base: 'hs_boy', vest: 0x7aa0ac, shorts: 0x2d3340, scale: 0.95 }, { base: 'hs_boy', vest: 0xc9b86a, shorts: 0x2d3340, scale: 0.92 }, kit(JAM, 'hs_runner_a', 1.08),
  kit(USA, 'hs_runner_w2', 1.04), kit(USA, 'hs_runner_c', 1.03), { base: 'hs_boy', vest: 0xb86a5a, shorts: 0x2d3340, scale: 0.9 }, { base: 'hs_boy', vest: 0x7a8f6a, shorts: 0x2d3340, scale: 0.97 },
];
const RUN_BODIES = RUN_SPEC.map((r) => r.base);
const RUNNERS = [];   /* made once the bodies are here */
const HATS = /hat|brim/i;   /* a runner wears no hat */
function dress(m, spec) {
  m.traverse((o) => {
    if (!o.isMesh) return;
    if (HATS.test(o.name) || HATS.test((o.material && o.material.name) || '')) { o.visible = false; return; }
    const mn = (o.material && o.material.name) || '';
    if (/^(Shirt|Collar)$/.test(mn)) { o.material = o.material.clone(); o.material.color.set(spec.vest); }
    else if (mn === 'Breeches') { o.material = o.material.clone(); o.material.color.set(spec.shorts); }
  });
}
const BATON_MAT = new THREE.MeshStandardMaterial({ color: 0xd9d3c0, roughness: 0.35, metalness: 0.6 });
function makeBaton(m) {   /* the relay baton: a short hollow tube held across the right fist (the 1952 Report calls it a baton; its colour is not sourced, so it is plain metal). Hidden until the 1952 relay puts it in the hand of whoever has it. */
  const hand = m.getObjectByName('mixamorigRightHand'); if (!hand) return null;
  m.updateMatrixWorld(true); const ws = new THREE.Vector3(); hand.getWorldScale(ws);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 10), BATON_MAT); b.rotation.x = Math.PI / 2; b.position.set(0, 0.06, 0.02); b.scale.setScalar(1 / (ws.x || 1)); b.visible = false; b.userData.rests = true; hand.add(b); return b;
}
function makeRunners() {   /* fills in each runner whose body has arrived (the school boys come first, the rest with the later bodies); RUNNERS[i] is runner i of RUN_SPEC */
  RUN_SPEC.forEach((spec, i) => { if (RUNNERS[i] || !BY[spec.base]) return; const m = makeBody(cloneBody(BY[spec.base].scene)); dress(m, spec); const marks = spec.label ? chestMarks(m, { label: spec.label, ink: spec.ink }) : null; m.scale.setScalar(spec.scale); m.visible = false; scene.add(m); animate(m, 'Idle'); RUNNERS[i] = { m, i, run: false, marks, baton: makeBaton(m) }; });
}
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/* each race: which track, and for each runner a lane, a body and where he is (0 to 1 of the lap, a stylised lap) at film time K (0 to 1) */
const RACES = {
  illinois: { track: 'illinois', runners: [{ lane: 1, b: 0, f: (K) => K }, { lane: 2, b: 1, f: (K) => K * 0.96 - 0.01 }, { lane: 3, b: 2, f: (K) => K * 0.93 - 0.02 }] },
  fresno: { track: 'fresno', runners: [{ lane: 1, b: 3, f: (K) => K }, { lane: 2, b: 1, f: (K) => K * 0.96 - 0.01 }, { lane: 3, b: 2, f: (K) => K * 0.93 - 0.02 }] },
  eskilstuna: { track: 'eskilstuna', runners: [{ lane: 1, b: 4, f: (K) => K }] },
  school: { track: 'school', runners: [{ lane: 0, b: 5, f: (K) => K }, { lane: 1, b: 6, f: (K) => K * 0.95 - 0.004 }, { lane: 2, b: 10, f: (K) => K * 0.91 - 0.01 }] },
  e1948a: { track: 'wembley', thru: true, runners: [   /* 5 August 1948: McKenley leads by about seven metres at halfway, fades off the last bend, and Wint catches him about twenty metres from the finish (Olympedia) */
    { lane: 2, b: 0, f: (K) => K + 0.035 * (K < 0.5 ? sm(K / 0.5) : K < 0.7 ? 1 : 1 - 1.3 * sm((K - 0.7) / 0.3)) },
    { lane: 1, b: 7, f: (K) => K },
    { lane: 3, b: 2, f: (K) => K - 0.012 * sm(K / 0.6) },
    { lane: 0, b: 4, f: (K) => K - 0.03 * sm(K) }] },
  e1948b: { track: 'wembley', runners: [   /* 7 August 1948: Wint pulls up on the first leg; Jamaica does not finish */
    { lane: 1, b: 7, f: (K) => Math.min(K, 0.3 + 0.1 * sm((K - 0.3) / 0.2)) * (K > 0.32 ? 1 : 1), hurt: 0.33, stop: 0.5 },   /* hurt: from here he runs hurt (the owner's Mixamo Injured Jog, clutching his leg); stop: he halts and holds it (Injured Hurting Idle) */
    { lane: 2, b: 2, f: (K) => K * 0.99 }, { lane: 3, b: 4, f: (K) => K * 0.98 }, { lane: 0, b: 0, f: (K) => K * 0.97 }] },
  e1952: { track: 'helsinki', thru: true, thruK: 0.03, runners: (() => {   /* thruK: the run-through is 0.03 of the film (about 3 s), his pace at the line carries him about 11 m */   /* 27 July 1952: four legs, two teams; Jamaica (lane 2) trails the United States (lane 1) until McKenley, then Rhoden holds Whitfield off (Olympedia) */
    const leg = (i, team) => (K) => { const u = K * 4 - i; if (u <= 0) return 0.012; if (u >= 1) return 0.995; const D = team === 'j' ? [0, -0.004, -0.030, 0.002, 0.003] : [0, 0, 0, 0, 0]; return Math.min(1, Math.max(0.012, 0.012 + u * 0.983 + (D[i] + (D[i + 1] - D[i]) * sm(u)))); };
    return [0, 1, 2, 3].map((i) => ({ lane: 2, b: [7, 3, 0, 4][i], sl: 3.93, f: leg(i, 'j'), leg: i, team: 'j' })).concat([0, 1, 2, 3].map((i) => ({ lane: 1, b: [1, 2, 8, 9][i], sl: 3.93, f: leg(i, 'u'), leg: i, team: 'u' })));
  })() },
  home: { track: 'kingston', runners: [{ lane: 0, b: 5, f: (K) => K }, { lane: 1, b: 6, f: (K) => K * 0.97 }, { lane: 2, b: 10, f: (K) => K * 0.94 }, { lane: 3, b: 11, f: (K) => K * 0.9 }] },
};
const THRU = 0.12;   /* the run-through past the line: K 1 to 1 + THRU, at the race pace first and easing to a stop (a hard stop at the line read as a glitch); he covers THRU / 2 of the lap, about 11 m */
function runnerPoint(R, T, r, K) {   /* where a runner is at film time K (the same for the body and for a camera that follows him) */
  const r0 = T.RI + 0.9, D = 4 * T.HX + 2 * Math.PI * r0, lane = T.RI + 0.9 + r.lane * T.lane, TH = R.thruK || THRU, p0 = Math.max(0, Math.min(1, r.f(Math.min(K, 1)))) + (R.thru && K > 1 ? TH * (r.sl || 1) * (() => { const t = Math.min(1, (K - 1) / TH); return t - t * t / 2; })() : 0);
  /* A relay runner who is not running waits on the infield and steps into his lane while the leg before his is run (out of shot), and a runner who has
     handed on runs on a few metres and goes off onto the infield. Each has his own spot: before, every waiting man stood on one spot in his lane, and
     every man who had run stood in the lane where the next one came in (owner, 14 December 2026: "people standing around on the track", "people overlapping"). */
  let rr = lane, more = 0;
  if (r.leg != null) {
    const u = 4 * Math.min(K, 1) - r.leg, inF = T.RI - (r.team === 'j' ? 1.6 : 3.0), e = (t) => sm(Math.max(0, Math.min(1, t)));
    if (u < 0 && r.leg > 0) { const w = e((u + 0.4) / 0.15); rr = inF + (lane - inF) * w; more = (-4 - 1.6 * (r.leg - 1)) * (1 - w); }
    else if (u >= 1 && r.leg < 3) { rr = lane + (inF - lane) * e((u - 1) / 0.25); more = ((r.team === 'j' ? 6 : 12) + 2.5 * r.leg) * e((u - 1) / 0.15); }   /* he runs on along the line first, then slows onto the grass */
  }
  const p = p0 + more / D;   /* r.sl: how fast he runs, in laps per film (a relay leg is a whole lap in a quarter of the film, so slope 3.93), so the run-through starts at his own pace */   /* K past 1: the runners carry on through the line (R.thru), then stop */
  /* his place along his own lane: the first runner starts from his lane's stagger; a relay's later legs start at the line and run a whole lap of
     their lane, so the baton changes hands at the line, where the incoming man arrives (before, every leg kept the stagger, and the next man stood
     13 to 22 m past the line) */
  const stag = 2 * Math.PI * (lane - r0), pt = lapPoint(T, lane, r.leg > 0 ? p * (D + stag) : stag + p * D);
  if (rr !== lane) { const cx = Math.max(-T.HX, Math.min(T.HX, pt.x)), dx = pt.x - cx, L = Math.hypot(dx, pt.z) || 1, k = Math.max(0, L - (lane - rr)) / L; pt.x = cx + dx * k; pt.z *= k; }   /* then straight in toward the middle of the oval */
  return { p, pt };
}
function packAt(id, idx, K) {   /* the middle of some runners (indexes into the race's list) at film time K: where a panning camera looks. { xch: i } is the baton exchange after leg i: the camera follows the two runners of leg i (both teams) up to the exchange and the two of leg i + 1 after it, blended so it never jumps. */
  if (idx.xch !== undefined) { const i = idx.xch, w = sm((K - ((i + 1) / 4 - 0.012)) / 0.024), A = packAt(id, [i, i + 4], K), B = packAt(id, [i + 1, i + 5], K); return [A[0] + (B[0] - A[0]) * w, 1.1, A[2] + (B[2] - A[2]) * w]; }
  const R = RACES[id], T = TRACKS[R.track]; let x = 0, z = 0;
  for (const i of idx) { const { pt } = runnerPoint(R, T, R.runners[i], K); x += pt.x; z += pt.z; }
  return [x / idx.length, 1.1, z / idx.length];
}
function dollyPos(id, idx, K, kk, c) {   /* a camera that travels with the pack on the infield (engine/lookshot.js view.dolly): side-on or ahead or behind, always inside the track, so the ground and the stands stream past */
  const R = RACES[id], T = TRACKS[R.track], lead0 = idx.xch !== undefined ? idx.xch + (K > (idx.xch + 1) / 4 ? 1 : 0) : idx[0], { pt } = runnerPoint(R, T, R.runners[lead0], K), [px, , pz] = packAt(id, idx, K);
  const lead = c.lead[0] + (c.lead[1] - c.lead[0]) * kk, x = px + Math.sin(pt.yaw) * lead, z = pz + Math.cos(pt.yaw) * lead;
  const cx = Math.max(-T.HX, Math.min(T.HX, x)), dx = x - cx, r = Math.hypot(dx, z) || 1, k = Math.max(1.5, T.RI - c.in) / r;   /* on the ray from the middle line, c.in metres inside the inner edge */
  return [cx + dx * k, c.h, z * k];
}
/* Footfalls follow the runners (owner, 10 December 2026): a step sounds each time a runner has covered a stride of the lap, so the beat is each runner's own pace, stops when he stops, and is louder and panned by where he is against the camera. Only while a film plays (stepsOn). */
let stepsOn = false, PACE = 1; const STRIDE = 4.2, _fwd = new THREE.Vector3();
function stepFeet(id, T, q, p, pt) {
  const F = FILMS[id]; if (!F || !F.foot) return;
  const r0 = T.RI + 0.9, D = 4 * T.HX + 2 * Math.PI * r0, n = Math.floor((p * D) / STRIDE);
  if (q.stepAt == null) { q.stepAt = n; return; }
  if (n === q.stepAt) return; q.stepAt = n;
  const dx = pt.x - camera.position.x, dz = pt.z - camera.position.z, d = Math.hypot(dx, dz); if (d > 45) return;
  camera.getWorldDirection(_fwd); const pan = Math.max(-0.85, Math.min(0.85, (dx * -_fwd.z + dz * _fwd.x) / (d || 1)));
  sfx(F.foot, { vol: Math.max(0.05, Math.min(0.4, 2.0 / (d + 3))), pan, jitter: 0.12 });
}
/* starting blocks (introduced for the 1948 Games: Wikipedia, Olympedia's race pages do not describe them, so a plain pair of angled pads on a plate is a stand-in) behind each runner who starts the race: all four in the 400 m final, the first leg of a relay */
let BLOCKS = null;
function clearBlocks() { if (BLOCKS) { scene.remove(BLOCKS); BLOCKS = null; } }
function setBlocks(id, R, T) {
  clearBlocks(); if (!/^e19/.test(id)) return;
  BLOCKS = new THREE.Group(); scene.add(BLOCKS);
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.6, metalness: 0.3 }), pad = new THREE.MeshStandardMaterial({ color: 0x8a8d92, roughness: 0.5, metalness: 0.5 });
  R.runners.forEach((r, i) => {
    if (id !== 'e1948a' && i % 4) return; const { pt } = runnerPoint(R, T, r, 0), b = new THREE.Group(); b.position.set(pt.x, 0.015, pt.z); b.rotation.y = pt.yaw;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.7), dark); plate.position.set(0, 0.005, -0.7); b.add(plate);
    for (const dz of [-0.5, -0.88]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.04), pad); w.position.set(0, 0.06, dz); w.rotation.x = -0.75; b.add(w); }
    BLOCKS.add(b);
  });
}
/* the scoreboard and the finish tape follow the race: the event name, a clock that runs with the film, and at the line the winner and the official time (Olympedia: Wint 46.2 in the 1948 final; Jamaica 3:03.9 by hand, a world record, in 1952). The clock between the start and the line is drawn at an even pace, not copied from split times. */
/* What each film's board shows, only from the Official Reports (see docs/games/helsinki-1952.md, "The scoreboard"). `marks` are [share of the race, seconds] points the clock passes through, and the clock runs in a straight line between them (that part is a stand-in). `notes` are lines shown while the film is between two shares of the race. */
const BOARD = {
  /* 1948 final: the Report (p.228) gives McKenley's first 200 m as 21.6, and the finish Wint 46.2, McKenley 46.4, Whitfield 46.9. Wembley's board had white numerals and no clock, so only the finish shows a time. */
  e1948a: { ev: '400 M FINAL', notes: [[0.5, 0.62, 'McKENLEY  200 M  21.6']], done: ['WINT  JAMAICA', '46.2'] },
  /* 1948 relay (Report p.259): Jamaica did not finish; the United States won in 3:10.4. */
  e1948b: { ev: '4 X 400 M RELAY', done: ['JAMAICA DID NOT FINISH', ''], win: false },
  /* 1952 relay (Report p.303): the legs Wint 46.8, Laing 46.8, McKenley 45.1, Rhoden 45.2 add up to 3:03.9, the final (a hand time). */
  e1952: { ev: '4 X 400 M RELAY', clock: true, marks: [[0, 0], [0.25, 46.8], [0.5, 93.6], [0.75, 138.7], [1, 183.9]],
    notes: [[0.25, 0.5, 'WINT  46.8'], [0.5, 0.75, 'LAING  46.8'], [0.75, 0.99, 'McKENLEY  45.1']], done: ['JAMAICA  WORLD RECORD', '3:03.9'] },
};
const clockText = (t) => (t >= 60 ? Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60).toFixed(1) : '0:' + (t < 10 ? '0' : '') + t.toFixed(1));
const markTime = (marks, K) => { for (let i = 1; i < marks.length; i++) if (K <= marks[i][0]) { const a = marks[i - 1], b = marks[i]; return a[1] + (b[1] - a[1]) * ((K - a[0]) / (b[0] - a[0])); } return marks[marks.length - 1][1]; };
function boardAt(id, K) {
  const P0 = PLACES[FILMS[id].place], B = BOARD[id]; if (!P0 || !B) return;
  const done = K > 0.99; let mid = B.ev, txt = B.clock ? clockText(markTime(B.marks, K)) : '';
  if (done) { mid = B.done[0]; txt = B.done[1]; } else { const n = (B.notes || []).find((q) => K >= q[0] && K < q[1]); if (n) mid = n[2]; }
  const key = mid + '|' + txt;
  if (P0.board && P0.boardKey !== key) { P0.boardKey = key; P0.board.set(mid, txt); }
  tapeAt(P0, id, K, B);
}
/* The finish tape bursts when the winner reaches it (owner, 11 December 2026: "they dont cross the finish line and burst the tape"; nobody breaks it in the 1948 relay). It splits into two halves that swing down from the posts and drop, with a flash and a cheer. */
const _winK = {};
function winKOf(id) { if (_winK[id] != null) return _winK[id]; const R = RACES[id]; let best = 1; for (const r of R.runners) { for (let k = 0.5; k <= 1.0001; k += 0.002) { if (r.f(Math.min(k, 1)) >= 0.997) { if (k < best) best = k; break; } } } return (_winK[id] = best); }
function tapeAt(P0, id, K, B) {
  if (!P0.tape) return;
  if (!P0.tapeG) {
    const g = P0.tape.geometry.parameters, len = g.depth, mat = P0.tape.material, G = new THREE.Group();
    const mk = (sgn) => { const piv = new THREE.Group(); piv.position.set(P0.tape.position.x, P0.tape.position.y, P0.tape.position.z + sgn * len / 2); const m = new THREE.Mesh(new THREE.BoxGeometry(g.width, g.height, len / 2), mat); m.position.z = -sgn * len / 4; m.userData.still = 'the finish tape, torn'; piv.add(m); G.add(piv); return piv; };
    P0.tapeG = G; P0.tapeA = mk(-1); P0.tapeB = mk(1); P0.tape.parent.add(G); G.visible = false;
  }
  /* a relay crosses the line at every changeover: the tape is stretched only for the last leg, once its runner is clear of the line where the batons change (owner, 14 December 2026: "the final lap tape on every lap") */
  if (/4 X 400/.test(B.ev) && K < 0.82) { P0.tape.visible = false; P0.tapeG.visible = false; P0.tapeBroke = false; return; }
  const breaks = B.win !== false, kw = winKOf(id), t = breaks && K > kw ? Math.min(1, (K - kw) / 0.03) : 0;
  if (t <= 0) { P0.tape.visible = true; P0.tapeG.visible = false; P0.tapeBroke = false; return; }
  P0.tape.visible = false; P0.tapeG.visible = true;
  if (!P0.tapeBroke) { P0.tapeBroke = true; if (stepsOn) { FL.burst({}); sfx('paper', { vol: 0.75 }); sfx('cheer', { vol: 0.6 }); }   /* the snap of the tape: the kit's paper clip is a stand-in (no real tape snap in the kit yet) */ }
  const sw = (t * t) * (Math.PI / 2 - 0.15) + Math.sin(t * 14) * 0.05 * (1 - t);   /* gravity: slow at first, then it falls */
  P0.tapeA.rotation.x = sw; P0.tapeB.rotation.x = -sw; P0.tapeA.position.y = P0.tape.position.y; P0.tapeB.position.y = P0.tape.position.y;
}
/* a relay runner who has handed on walks onto the infield, and a camera on the infield films the race past him: while a film plays, he is left out of any frame
   where he stands nearer the camera than the race and inside the shot (owner, 15 December 2026: a man who had run his leg filled the last-leg shot) */
const _cf = new THREE.Vector3(), _cr = new THREE.Vector3();
function inFrontOfRace(R, r, K, pt) {
  if (!LS.on || r.leg == null || 4 * Math.min(K, 1) - r.leg < 1) return false;
  camera.getWorldDirection(_cf); _cr.set(pt.x - camera.position.x, 1.2 - camera.position.y, pt.z - camera.position.z);
  const d = _cr.length(), along = _cr.dot(_cf); if (along <= 0) return false;
  const run = R.runners.filter((o) => o.leg != null && Math.floor(4 * Math.min(K, 1) - 1e-6) === o.leg).map((o) => runnerPoint(R, TRACKS[R.track], o, K).pt);
  const far = run.length ? Math.min(...run.map((o) => Math.hypot(o.x - camera.position.x, o.z - camera.position.z))) : 99;
  const side = Math.sqrt(Math.max(0, d * d - along * along)) / along, half = Math.tan((camera.fov * Math.PI) / 360) * (camera.aspect || 1);
  return d < far - 1.5 && side < half * 1.05;
}
function placeRace(id, K) {
  const R = RACES[id], T = TRACKS[R.track]; if (!RUNNERS.length || R.runners.some((r) => !RUNNERS[r.b])) return;
  if (K < 0.001 && !BLOCKS) setBlocks(id, R, T);
  boardAt(id, K);
  RUNNERS.forEach((q) => { if (q) q.m.visible = false; });
  for (const r of R.runners) {
    const q = RUNNERS[r.b], { p, pt } = runnerPoint(R, T, r, K);
    const dp = Math.abs(p - (q.lp ?? p)); q.lp = p; q.stillN = K < 0.001 ? 99 : dp > 2e-6 ? 0 : (q.stillN ?? 99) + 1;   /* he runs only while he really covers ground (no running on the spot at a camera change or a held shot, no slide at the start) */
    const moving = K > 0.001 && q.stillN < 4 && !(r.stop && K > r.stop);
    const win = id === 'e1948a' ? r.b === 7 : id === 'e1952' ? r.lane === 2 : false;
    const pose = moving ? (r.hurt && K > r.hurt ? 'InjuredJog' : R.thru && K > 1 + (R.thruK || THRU) * 0.7 ? 'Walk' : 'RunSprint') : r.stop && K > r.stop + 0.2 ? 'Injured' : r.stop && K > r.stop ? 'HurtHoldIdle' : K > 1 && R.thru ? (win ? 'Cheer' : 'Clap') : 'Idle';
    if (stepsOn && moving) stepFeet(id, T, q, p, pt); else q.stepAt = null;
    q.m.visible = !q.m.userData.lsHidden && !inFrontOfRace(R, r, K, pt); q.m.position.set(pt.x, 0, pt.z); q.m.rotation.y = pt.yaw;   /* a runner the shot hides (near the camera, engine/lookshot.js) stays hidden, and so does one who has run his leg and walked onto the infield in front of the camera */
    if (q.baton) q.baton.visible = id === 'e1948b' || id === 'e1952' && RUNNERS.indexOf(q) >= 0 && R.runners.indexOf(r) % 4 === Math.min(3, Math.floor(K * 4 - 1e-6));   /* the baton is in the hand of whoever runs the leg (his own team's leg: runners 0-3 are Jamaica, 4-7 the United States) */
    if (pose !== q.pose) { q.pose = pose; q.run = moving; try { q.m.userData.anim.play(pose, pose === 'HurtHoldIdle'); }   /* the hold plays once and stays on its last pose: looped, Wint straightened and then snapped back into the deep bend */ catch (e) { q.m.userData.anim.play(moving ? 'RunSprint' : 'Idle'); } }
    { const cur = q.m.userData.anim && q.m.userData.anim.cur; if (cur) cur.timeScale = moving && pose !== 'Walk' ? Math.max(0.55, Math.min(1.1, PACE)) : 1; }   /* legs keep time with the ground covered when a squeezed shot runs a little under the film pace */
  }
}
function hideRunners() { stepsOn = false; clearBlocks(); for (const P0 of Object.values(PLACES)) { if (P0.tape) { P0.tape.visible = true; if (P0.tapeG) P0.tapeG.visible = false; P0.tapeBroke = false; } if (P0.board && P0.boardKey) { P0.boardKey = null; P0.board.reset(); } } RUNNERS.forEach((q) => { if (!q) return; q.m.visible = false; if (q.baton) q.baton.visible = false; q.lp = null; q.stillN = 99; if (q.run || q.pose !== 'Idle') { q.run = false; q.pose = 'Idle'; q.m.userData.anim.play('Idle'); } }); }
/* a film is a chain of looks, one shot after another, with the runners moved by the film's own clock */
const FV = sharedVoice();   /* the page's one voice channel: the film's quiet score plays through it (rule 16) */
let filmFx = [];   /* timers of the runners' feet and the film's own sounds (cleared at each shot and at the end) */
const FL = createFlashes({ onPop: () => sfx('flashbulb', { vol: 0.5 }) });
function stopFilmFx() { filmFx.forEach((t) => { clearTimeout(t); clearInterval(t); }); filmFx = []; FL.stop(); }
function shotSounds(F, sh, dur) {   /* kit sounds under a shot: spikes on the track at a running pace, and any fx the shot lists (a starter's pistol, a crowd) */
  stopFilmFx();
  for (const [t, name, o] of sh.fx || []) filmFx.push(setTimeout(() => (name === 'flash' ? FL.burst(o || {}) : sfx(name, o || {})), (t === 'end' ? Math.max(0, dur - 0.25) : t) * 1000));   /* 'end': at the last moment of the shot (the starter's pistol closes the hold on the marks) */
  filmFx.push(setTimeout(stopFilmFx, dur * 1000));
}
/* The race runs at one pace for the whole film (owner, 11 December 2026: "very staggered and glitchy running", "they still run in place"). A shot lasts as long as its lines take, and when that was longer than the stretch of the race it shows, the clock crawled and the runners ran the full sprint clip at a fifth of the speed, which reads as running on the spot. So a shot now covers as much of the race as its time needs: shots that follow one another run back to back (and are scaled down together only if they would pass the run-through), and a separate moment (a baton exchange) is centred on itself. Holds do not move. */
function shotRanges(F, R) {
  const kmax = R && R.thru ? 1 + (R.thruK || THRU) : 1, speakOf = (sh) => sh.say.reduce((n, t) => n + t.split(/\s+/).length / 2.3 + 0.7, 0), out = F.shots.map((sh) => [sh.run[0], sh.run[1]]);
  let i = 0;
  while (i < F.shots.length) {
    const sh = F.shots[i]; if (!(sh.run[1] > sh.run[0])) { i++; continue; }
    let j = i; while (j + 1 < F.shots.length && F.shots[j + 1].run[1] > F.shots[j + 1].run[0] && Math.abs(F.shots[j + 1].run[0] - F.shots[j].run[1]) < 1e-6) j++;   /* i..j run back to back */
    const w = []; for (let k = i; k <= j; k++) w.push(Math.max(F.shots[k].run[1] - F.shots[k].run[0], (speakOf(F.shots[k]) * (F.shots[k].runFrac || 1)) / F.secs));   /* a runFrac shot races for that fraction of its time and then holds (the cheer after the line) */
    const total = w.reduce((x, y) => x + y, 0), a0 = F.shots[i].run[0], b0 = F.shots[j].run[1];
    if (j > i) {   /* a chain: lay the shots end to end from where it starts, squeezed only if it would pass the end */
      const aS = Math.max(0, F.shots[i].minK || 0, Math.min(a0, kmax - total)),   /* minK: the chain may not start before this (the last leg's runners are still waiting at the exchange before it) */
           sc = Math.min(1, (kmax - aS) / total); let c = aS;   /* a chain that would run past the end starts earlier instead (the cut hides the step back) */ for (let k = i; k <= j; k++) { out[k] = [c, c + w[k - i] * sc]; c += w[k - i] * sc; }
    } else {   /* one moment: centred on itself, kept inside the race */
      const mid = (a0 + b0) / 2, half = w[0] / 2; let a = mid - half, b = mid + half; if (b > kmax) { a -= b - kmax; b = kmax; } if (a < 0) { b = Math.min(kmax, b - a); a = 0; } out[i] = [a, b];
    }
    i = j + 1;
  }
  return out;
}
let filmGen = 0;   /* a chapter opened mid-film stops the whole film: LS.cancel ends only its shot, and the rest played on in the next chapter's place (review, 14 December 2026) */
async function playFilm(id) {
  const gen = ++filmGen, F = FILMS[id]; busy = true; makeRunners(); stepsOn = true;
  applyKit(id); placeRace(id, 0); FV.syncScore(id, () => 0);
  const offTrack = Object.values(P).filter((p) => p.m.visible); for (const p of offTrack) p.m.visible = false;   /* nobody of the story stands on the track while a race runs (owner, 14 December 2026: "people standing around on track") */
  const backOn = () => { for (const p of offTrack) p.m.visible = true; };
  sfx('crowd', { vol: 0.7 }); filmFx.length = 0; const field = setInterval(() => sfx('crowd', { vol: 0.5 }), 5200);   /* the stadium murmur under the whole film (the place bed was inaudible under the narration) */
  const RNG = shotRanges(F, RACES[id]);
  for (const [i, sh] of F.shots.entries()) {
    const [a, b] = RNG[i], last = i === F.shots.length - 1;
    const speak = sh.say.reduce((n, t) => n + t.split(/\s+/).length / 2.3 + 0.7, 0);   /* about how long the narrator takes */
    const rf = sh.runFrac || 1, dur = Math.max(((b - a) * F.secs) / rf, speak);
    let view = sh.pack ? { ...sh.view, look: packAt(id, sh.pack, a), track: (k) => packAt(id, sh.pack, a + (b - a) * Math.min(1, k / rf)) } : sh.view, push = 0.15;
    if (sh.cam) { const pos = (k) => { const kr = Math.min(1, k / rf); return dollyPos(id, sh.pack, a + (b - a) * kr, kr, sh.cam); }; view = { ...view, p: pos(0), dolly: pos }; push = 0; }   /* cam: the camera travels with the pack (a pan on the spot made them look as if they ran in place) */   /* pack: the camera keeps its place and turns to follow these runners */
    PACE = dur > 0 && b > a ? ((b - a) * F.secs) / (dur * rf) : 1; shotSounds(F, sh, dur);
    if (gen !== filmGen) break;
    placeRace(id, a);   /* the runners stand at this shot's start in the same frame as the camera cuts to it (cut below), so a cut never shows one shot's angle over the other's moment (an empty track: owner, 15 December 2026) */
    await LS.play({ view, reveal: (k) => placeRace(id, a + (b - a) * Math.min(1, k / (sh.runFrac || 1))), sound: sh.sound ?? (i === 0 ? F.open : null), act: dur, line: dur / Math.max(1, sh.say.length), lines: SV.lookLines({ say: sh.say, lines: [] }), ease: i ? 0.05 : 0.9, cut: i > 0, push });   /* a cut, not a glide: the clock stands still while the camera glides, so runners ran on the spot at each change */
  }
  if (gen !== filmGen) { clearInterval(field); PACE = 1; stopFilmFx(); return; }
  clearInterval(field); PACE = 1; stopFilmFx(); hideRunners(); backOn(); FV.stopScore(); await LS.back(); busy = false; unlock(F.page); if (F.next) setStage(F.next); else { unlock('home'); chapterEnd(6); }
}
/* the things you look at by pressing the look button */
let actShown = null;   /* the look the button names right now: the press does that one (a second look in range cannot swap it) */
$('act').onclick = () => { if (actShown && STORY.needs(actShown) && ACTS[actShown].pl.includes(place)) { lookAt(actShown); return; } for (const id of Object.keys(ACTS)) if (STORY.needs(id) && ACTS[id].pl.includes(place)) { lookAt(id); return; } };

/* ---------- talking ---------- */
let talking = null;
function startTalk(n) {
  const id = n.id, t = STORY.talk(id), c = CAST[id]; if (!c || talking || LS.on) return;
  if (!(t && t.kind === 'story') && !(t && t.line) && END.includes(stage)) return;   /* the chapter is over: no "Good luck today." after the race (owner, 10 December 2026) */
  let lines, story = false;
  if (t && t.kind === 'story') { lines = (stage >= 50 && stage < 60 && TALK_LINES[id + '5']) || TALK_LINES[id]; story = true; }
  else lines = [{ who: c.who, text: (t && t.line) || FLAVOUR[id][0], mood: 'calm' }];
  talking = n; busy = true; keys.clear(); TC.begin();
  dialogue(c.who, lines, () => { if (story) { STORY.done(id); save(); } },
    () => { talking = null; busy = false; TC.end(); DC.end(); if (story) autoTurn = { t: performance.now(), yaw: null }; },
    (l, i, me) => DC.line(l, { body: n.m, isMe: me }));
}
$('talk').onclick = () => { if (nearP) startTalk(nearP); };

/* ---------- the Journal, Chapters and the end of the chapter ---------- */
function showJournal() { journal(S.journal, '', () => { S.seen = 0; showCount(0); }); }
const erase = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* ignore */ } location.reload(); };
const END = [13, 26, 33, 43, 54, 62];
const STARTS = [null, () => startAt(1, 'school', 10), () => startAt(2, 'harriers', 20), () => startAt('i', 'illinois', 30), () => startAt('v', 'helsinki', 40), () => startAt('h', 'helsinki', 50), () => startAt('k', 'kingston', 60)];
let teacherMode = false; try { teacherMode = localStorage.getItem('helsinki-1952-teacher') === '1'; } catch (e) { /* no storage: play on */ }
let bestCh = 0; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Number.isFinite(d.best)) bestCh = Math.max(0, Math.min(6, d.best)); } catch (e) { /* no storage: play on */ }
function bestNow() { bestCh = Math.max(bestCh, END.filter((e) => stage >= e).length); return bestCh; }
function showChapters() {
  chapters({ best: bestNow(), done: (i) => bestNow() > i, teacher: teacherMode,
    choose: (c) => { closeAll(); begin(); STARTS[CHAPTERS.findIndex((x) => x.id === c.id) + 1](); },
    toggle: () => { teacherMode = !teacherMode; try { localStorage.setItem('helsinki-1952-teacher', teacherMode ? '1' : '0'); } catch (e) { /* ignore */ } showChapters(); }, erase });
}
function startAt(cast, _p, st) {
  const straight = !startCard();   /* came straight on from an end card: a timed title fade, no click; a chapter from the list, or the first, shows its card (engine/chapter-end.js) */
  filmGen++; closeAll(); LS.cancel(); FV.stopScore();
  const c = CHAPTERS[chapterOf(st)], run = () => { setCast(cast === 'v' ? 'v' : cast); setStage(st); faceFirst(); $('place').textContent = c.caption; };
  if (AUTO || restoring || !state.started) { run(); return; }
  if (straight) { busy = true; run(); titleFade($('fade'), c.name, c.intro, () => { busy = false; }, AUTO); }
  else { run(); busy = true; card(c.name, st === 10 ? [c.intro, GAME.fiction] : [c.intro], [['Begin', () => { busy = false; }]]); }
}
const lightOf = (s) => CASTS[castOf(s)].place;
const NEXT_AFTER = { 13: 20, 26: 30, 33: 40, 43: 50, 54: 60 };
const begun = (p) => !!p && !!p.got && Object.keys(p.got).length > 0;
const canResume = (p) => !!p && Number.isFinite(p.stage) && (p.stage !== 10 || begun(p)) && p.stage !== 62 && !!STEPS[p.stage];
async function resumeFrom(p) {
  const st = NEXT_AFTER[p.stage] || p.stage, ci = chapterOf(st), C = CHAPTERS[ci];
  restoring = true; setCast(castOf(st)); setStage(C.first); restoring = false;
  if (st === C.first && !(st === p.stage && begun(p))) return;
  if (STEPS[st].wait) { setStage(st); return; }
  stage = st; STORY.restore(p); save();
}
/* a finished chapter: after a short pause on a clear screen, one card with one button, like every game (engine/chapter-end.js); the last chapter ends on the recap card */
let nextPending = 0;
function chapterEnd(ch) {
  if (ch >= CHAPTERS.length) { theEnd(() => card(CARDS.end.title, CARDS.end.lines, [['Read the journal', showJournal], ['Chapters', showChapters], ['Exit', () => askExit()]]), { quick: AUTO }); return; }
  nextPending = ch + 1;
  offerNextChapter({ still: () => nextPending === ch + 1, clear: () => !openPanel() && !busy && !LS.on,
    show: () => { uiSound('goal'); card(`Chapter ${ch} is finished!`, nextLines(CHAPTERS[ch]), [['Next chapter', () => { nextPending = 0; goingStraight(); STARTS[ch + 1](); }]]); }, pause: AUTO ? 0 : undefined });
}
addRecap({ restart: erase, items: GAME.recap, open: () => { closeAll(); showJournal(); }, title: CARDS.end.title, unlocked: null });   /* three tappable journal pages on the last card (engine/recap.js) */
$('jbtn').onclick = showJournal; $('jchap').onclick = showChapters; $('tchap').onclick = showChapters;
$('reset').onclick = () => card('Start again?', ['This wipes everything, even your journal.'], [['Yes, start again', erase], ['No, keep playing', () => {}]]);
function syncSound() { $('snd').setAttribute('aria-pressed', AU.on); $('snd').setAttribute('aria-label', AU.on ? 'Sound on. Tap to turn off.' : 'Sound off. Tap to turn on.'); $('sndon').hidden = !AU.on; $('sndoff').hidden = AU.on; }
$('snd').onclick = () => { setSound(!AU.on); syncSound(); };
goalSetup({ started: () => state.started && !busy, tap: null });
addExit({ url: '../../../menu/', save, key: SAVE });

/* ---------- loading ---------- */
/* Only what chapter 1 shows (the school coach and runner, the school-race boys) loads before Start; the other bodies (runners, the front-row spectators, the later cast)
   load in the background while the player reads the title, and anything that needs them waits for them (waitLater). Returning players and the automatic checks load
   everything first, as before (?lazy=1 forces the lazy path in a test). Measured: docs/games/helsinki-1952.md, "Performance and loading". */
const BASES = [...new Set([...Object.values(CAST).map((c) => c.base), ...RUN_BODIES, ...FAN_BODIES])];
const NOW = ['sel_crowdman66', 'sel_boy66', 'hs_boy'], LATER = BASES.filter((b) => !NOW.includes(b));
const EAGER = !/[?&]lazy=1/.test(location.search) && (canResume(saved) || /[?&](test|shot|auto)\b/.test(location.search));
const bodyP = {}, body = (b) => bodyP[b] || (bodyP[b] = model(b).then((m) => (BY[b] = m)));
function loadLater() {
  return laterP || (laterP = Promise.all([laterClips(0), ...LATER.map(body)]).then(() => {
    for (const id of Object.keys(CAST)) if (!P[id] && BY[CAST[id].base]) addPerson(id, BY[CAST[id].base]);
    makeRunners(); for (const [pl, P0] of Object.entries(PLACES)) addFans(P0, pl);
    later = true;
  }));
}
function waitLater(fn) {
  let el = document.getElementById('latewait');
  if (!el) { el = document.createElement('div'); el.id = 'latewait'; el.textContent = 'Getting the next place ready...'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;padding:8px 16px;border-radius:18px;background:rgba(20,18,14,.85);color:#fff;font:600 15px system-ui,sans-serif'; document.body.appendChild(el); }
  el.hidden = false; loadLater().then(() => { el.hidden = true; fn(); });
}
for (let i = 2; i < STARTS.length; i++) { const f = STARTS[i]; if (f) STARTS[i] = (...a) => (later ? f(...a) : waitLater(() => f(...a))); }
Promise.all([model('anims'), ...(EAGER ? BASES : NOW).map(body), ...(EAGER ? [laterClips(0)] : [])]).then(([anims]) => {
  loadClips(anims);
  for (const id of Object.keys(CAST)) if (BY[CAST[id].base]) addPerson(id, BY[CAST[id].base]);
  makeRunners();
  if (EAGER) { for (const [pl, P0] of Object.entries(PLACES)) addFans(P0, pl); later = true; }
  setCast(1); SH.prepare(scene);
  if (!/[?&](test|shot|auto)\b/.test(location.search)) TITLE.on = true;
  $('bar').style.width = '100%'; $('start').disabled = false; $('start').textContent = canResume(saved) ? 'Continue' : 'Start'; $('loadnote').textContent = ''; $('tchap').hidden = false;
  if (!EAGER) { laterClips(1); loadLater(); }
  if (DEV) window.__in = { animate, RUNNERS, boardAt, shotRanges, RACES, FILMS, TRACKS, runnerPoint, THRU, applyKit, renderer, THREE, setLight, at: (x, z, yaw, pitch = 0) => { state.x = x; state.z = z; state.yaw = yaw; state.pitch = pitch; }, setStage, setCast, setPlace, ensure, PLACES, P, state, here, camera, STORY, ACTS, STEPS, LOOKS, lookAt, playFilm, placeRace, RUNNERS, makeRunners, LS, startTalk };
  devTests();
});
function begin() { if (state.started) return; TITLE.on = false; hideRunners(); audioInit(); $('title').hidden = true; $('hud').hidden = false; state.started = true; syncSound(); startHint(); showCount(S.seen); canvas.focus(); }
$('start').onclick = () => { const p = canResume(saved) ? saved : null; begin(); if (p) resumeFrom(p); else STARTS[1](); };
registerActivities({ game: GAME.id, list: QUIZZES, progress: () => ({ best: 0, teacher: teacherMode, finished: stage === 62 }), sound: uiSound, quick: AUTO, chapterNames: CHAPTERS.map((c) => c.name) });

/* ---------- dev builds only: the autoplayer and the automatic checks (docs/TESTING.md) ---------- */
async function autoplay({ first = 1, one = false, log = [] } = {}) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), vis = (id) => { const e = $(id); return !!e && !e.hidden; };
  const errs = []; addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
  $('start').click(); await sleep(300);
  if (first > 1) { closeAll(); STARTS[first](); }
  let last = -1, still = 0, ch = first;
  for (;;) {
    await sleep(120);
    if (errs.length) { log.push(...errs.map((e) => 'ERROR ' + e)); errs.length = 0; }
    if (stage !== last) { log.push(`stage ${stage}: ${$('goal').textContent.trim()}`); last = stage; still = 0; } else if ((still += 120) > 20000) { log.push('STALL at stage ' + stage); return { ok: false, why: 'stall at stage ' + stage }; }
    if (vis('card')) { const t = $('ctitle').textContent; if (t === CARDS.end.title) return { ok: true }; const b = $('cbtns').querySelector('button'); log.push('card: ' + t); if (/is finished!$/.test(t)) { if (one || ch >= 6) return { ok: true }; ch++; } b.click(); still = 0; continue; }
    if (vis('dialogue')) { $('next').click(); continue; }
    if (busy || LS.on || talking) continue;
    const pk = STORY.pick(); if (!pk) continue;
    if (P[pk.id]) { const p = P[pk.id]; state.x = p.x + 1.2; state.z = p.z; startTalk(p); }
    else if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; lookAt(pk.id); }
  }
}
async function runAuto() {
  const q = new URLSearchParams(location.search), log = [], t0 = performance.now();
  const r = await autoplay({ first: Math.max(1, Math.min(6, Number(q.get('auto')) || 1)), one: q.has('one'), log });
  log.push(`AUTO ${r.ok ? 'END' : 'FAILED: ' + r.why} at stage ${stage} after ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  const el = $('autolog'); el.hidden = false; el.textContent = log.join('\n'); document.title = r.ok ? 'AUTO END' : 'AUTO STALL';
}
async function devTests() {
  if (!DEV) return;
  const q = new URLSearchParams(location.search);
  /* the shared checks adapter every game hands the review tools (engine/checks.js wireChecks; tools/review/story-shots.mjs): next() does what the
     story asks next as a player would, walking up to the person or the thing (owner, 14 December 2026: "standard like the others") */
  const last = CHAPTERS.length - 1, face = (x, z) => { state.yaw = Math.atan2(-(x - state.x), -(z - state.z)); state.pitch = 0; };
  wireChecks({
    chapters: () => CHAPTERS.map((c) => ({ name: c.name, first: c.first })),
    openChapter: (i) => { closeAll(); begin(); STARTS[i + 1](); },   /* as the Chapters list opens one */
    chapterDone: (i) => i === last ? stage === 62 && !$('card').hidden : stage >= CHAPTERS[i + 1].first,
    step: () => stage,
    busy: () => !!(busy || fading || LS.on || screenBusy()),
    next: () => {
      if (busy || LS.on || talking) return '';
      const pk = STORY.pick(); if (!pk) return '';
      if (P[pk.id]) { const p = P[pk.id], at = standSpot({ x: p.x, z: p.z, ry: p.m.rotation.y }, () => false, Object.values(P).filter((o) => o !== p && o.m.visible)) || [p.x + 1.2, p.z]; [state.x, state.z] = at; face(p.x, p.z); startTalk(p); return 'talk ' + pk.id; }
      if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; lookAt(pk.id); return 'look ' + pk.id; }
      return '';
    },
  });
  if (q.has('auto')) { runAuto(); return; }
  const test = q.get('test'); if (!test) return;
  const out = []; let n = 0; const all = test === 'all';
  if (test === 'audit' || all) {
    const pp = (p) => ({ id: p.id, x: p.x, z: p.z, m: p.m, anim: 'Idle', ground: 0, h: 1.75 * p.scale, r: p.scale < 0.9 ? 0.2 : 0.25 });
    for (const key of Object.keys(CASTS)) {
      setCast(key); const PL = here(), people = Object.values(P).filter((p) => p.m.visible).map(pp);
      const acts = Object.entries(ACTS).filter(([, a]) => a.pl.includes(place)).map(([k, a]) => ({ label: k + ' look', x: a.at[0], z: a.at[1], r: a.r }));
      const r = auditPlace({ passage: false, props: false, id: place + '/' + key, snap: snapMeshes(PL.group, { shown: true }), npcs: people, people, walls: PL.WALLS, groundAt: () => 0, bounds: PL.bounds, start: { x: PL.spots.start[0], z: PL.spots.start[1] }, actions: [...acts, ...people.map((p) => ({ label: 'talk ' + p.id, x: p.x, z: p.z, r: 2.6 }))] });
      /* no two people with one face or one outfit side by side (docs/PEOPLE.md 5b) */
      const faces = faceCheck(Object.values(P).filter((p) => p.m.visible).map((p) => ({ id: p.id, face: CAST[p.id].base, x: p.m.position.x, z: p.m.position.z, m: p.m, story: true, who: CAST[p.id].who })));
      const errs = [...r.floating, ...r.inside, ...r.stuck, ...faces]; n += errs.length; out.push('AUDIT ' + place + ' ' + key + ' ' + errs.length, ...errs);
    }
    setCast(1);
  }
  if (test === 'flow' || all) {
    const r = flowTest(STORY, { place: (st) => setCast(castOf(st)), start: () => ({ x: here().spots.start[0], z: here().spots.start[1] }) });
    const lines = Array.isArray(r) ? r : (r && r.lines) || []; n += lines.length; out.push('FLOW ' + lines.length, ...lines);
  }
  if (['cloth', 'walkers', 'skin'].includes(test)) {   /* every body this game uses (the runners' and the cast's): the clips it really plays are Idle, IdleM, Walk and Run */
    for (const base of [...new Set([...RUN_BODIES, ...Object.values(CAST).map((c) => c.base)])]) {
      const m = makeBody(cloneBody(BY[base].scene)); scene.add(m); const ctl = animate(m, 'Idle'); ctl.mx.update(0.3); m.updateMatrixWorld(true);
      if (test === 'cloth') { const r = auditCloth(base, m, { poses: [['Idle', 0.3], ['IdleM', 0.3], ['Walk', 0.5], ['RunSprint', 0.5], ['RunSprint', 0.1], ['RunSprint', 0.3], ['RunSprint', 0.8]], played: ['Idle', 'IdleM', 'Walk', 'RunSprint'] }); n += r.lines.length; out.push('CLOTH ' + base + ' ' + r.lines.length, ...r.lines); }
      if (test === 'walkers') { ctl.play('Walk'); ctl.mx.update(0.8); out.push('WALK ' + base, JSON.stringify(auditWalk(base, m, 1.05, { loops: 2 }))); }
      if (test === 'skin') out.push('SKIN ' + base, JSON.stringify(skinProbe(renderer, scene, m)));
      scene.remove(m);
    }
  }
  if (test === 'held') {   /* the relay baton in each runner's right hand, through the whole of the clips a runner really plays: at the hand, upright, clear of the body (engine/audit.js auditHeldClip) */
    makeRunners(); let carried = 0;
    for (const i of [...new Set(RACES.e1952.runners.map((r) => r.b))]) {   /* the eight bodies that run the 1952 relay (the boys run only the Kingston film, with no baton) */
      const q = RUNNERS[i]; if (!q || !q.baton) continue; carried++; q.baton.visible = true; q.m.visible = true;
      for (const clip of ['RunSprint', 'Idle']) { q.m.userData.anim.play(clip); const found = auditHeldClip('runner ' + i + ' (' + RUN_SPEC[i].base + ')', q.m, [{ obj: q.baton, bone: 'RightHand', label: 'baton', free: true }]); n += found.length; out.push(...found.map((l) => 'HELD ' + l)); }
      q.baton.visible = false; q.m.visible = false;
    }
    out.unshift('held items: ' + n + ' issues, ' + carried + ' runners carry a baton');
  }
  if (test === 'layout') {   /* the shared layout check (docs/TESTING.md, section 5), the same states as Kendal's: no two visible things overlap, nothing cut off or off the screen. Run at several window sizes. */
    const W = innerWidth, Hh = innerHeight, bad = []; const st = document.createElement('style'); st.textContent = '*{transition:none!important;animation:none!important}'; document.head.appendChild(st);
    begin(); setCast(1); setStage(10);
    const IDS = ['goal', 'topr', 'talk', 'hint', 'toast', 'sub', 'dialogue', 'place', 'hold', 'nudge'];
    const rect = (id) => { const e = id === 'cinner' ? document.querySelector('#card .cardin') : $(id); if (!e || e.hidden) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || +cs.opacity < 0.05 || cs.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width < 2 || r.height < 2 ? null : { id, e, r }; };
    const check = (name) => {
      const L = [...IDS, 'cinner'].map(rect).filter(Boolean);
      for (const a of L) { if (a.r.left < -1 || a.r.top < -1 || a.r.right > W + 1 || a.r.bottom > Hh + 1) bad.push(`${W}x${Hh} ${name}: ${a.id} is off the screen`); if (a.e.scrollWidth > a.e.clientWidth + 2 && getComputedStyle(a.e).overflow !== 'visible' && a.id !== 'dialogue') bad.push(`${W}x${Hh} ${name}: ${a.id} text is cut off`); }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].r, b = L[j].r, ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 4 && oy > 4) bad.push(`${W}x${Hh} ${name}: ${L[i].id} overlaps ${L[j].id} by ${ox | 0}x${oy | 0}`); }
    };
    const reset = () => { closeAll(); for (const id of ['talk', 'toast', 'nudge', 'holdwrap']) $(id).hidden = true; $('hint').hidden = true; cineBars(false); document.body.classList.remove('subbing', 'talking'); $('sub').textContent = ''; $('sub').classList.add('dim'); };
    const settle = () => new Promise((r) => setTimeout(r, 700));
    const sub = (t) => { $('sub').textContent = t; $('sub').classList.remove('dim'); };
    const LONG = 'The whole school is round the ground. Lloyd crouches at the line, with bare feet and borrowed spikes, and the race begins.';
    reset(); showGoal(true); $('talk').hidden = false; $('talk').textContent = 'Talk to Mr Bennett'; showHint(); toast('Loaded 2 of 3'); await settle(); check('play: goal, talk, hint, toast');
    reset(); showGoal(true); sub(LONG); $('talk').hidden = false; $('talk').textContent = 'Talk to Mr Bennett'; showHint(); await settle(); check('narration without bars');
    reset(); cineBars(true); sub(LONG); await settle(); await new Promise((r) => setTimeout(r, 1100)); check('narration inside the bars');
    reset(); showGoal(true); document.body.classList.add('talking'); dialogue('Mr Bennett', ['Lloyd runs barefoot, and he has never lost a race on this ground, not once in two years.'], () => {}, () => {}); await settle(); check('dialogue');
    reset(); card('Chapter 1 is done', ['Four roads lead to one track.'], [['Go on', () => {}]]); await settle(); check('card');
    reset(); showGoal(true); $('talk').hidden = false; $('talk').textContent = 'Talk to Mr Bennett'; await settle();
    $('jbtn').click(); await settle(); for (const id of ['jtitle', 'jclose']) { const e = $(id), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!t || !$('journal').contains(t)) bad.push(`${W}x${Hh} journal panel in play: ${id} is covered by ${t ? (t.id || t.className || t.tagName) : 'nothing'}`); }
    closeAll();
    out.push(...(bad.length ? bad : [W + 'x' + Hh + ': no layout problems'])); n += bad.length;
  }
  const el = $('autolog'); el.hidden = false; el.textContent = out.join('\n'); document.title = test.toUpperCase() + ' ' + n;
}

/* ---------- sound with a place ---------- */
let bedT = 0;
const BEDS = { school: { wind: 0.08, crowd: 0.04 }, harriers: { traffic: 0.05, wind: 0.08 }, wembley: { crowd: 0.2, wind: 0.08 }, illinois: { wind: 0.12 }, fresno: { wind: 0.06, cricket: 0.15 }, eskilstuna: { wind: 0.08, crowd: 0.03 }, village: { crowd: 0.06, wind: 0.07 }, helsinki: { crowd: 0.24, wind: 0.07 }, kingston: { crowd: 0.22, wind: 0.05 } };
function ambientSound(dt) { bedT -= dt; if (bedT <= 0) { bedT = 0.6; mixBeds(BEDS[place] || {}, {}); } }

/* ---------- the frame loop ---------- */
let last = performance.now(), stepT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  const quiet = state.started && !busy && !openPanel() && !LS.on;
  if (quiet) {
    if (keys.has('arrowleft')) state.yaw += 1.8 * dt; if (keys.has('arrowright')) state.yaw -= 1.8 * dt;
    let f = stick.id !== null ? -stick.dy : 0, r = stick.id !== null ? stick.dx : 0;
    if (keys.has('w') || keys.has('arrowup')) f += 1; if (keys.has('s') || keys.has('arrowdown')) f -= 1; if (keys.has('d')) r += 1; if (keys.has('a')) r -= 1;
    const len = Math.hypot(f, r);
    if (len > 0.05) {
      const sp = (keys.has('shift') ? 4.2 : 2.6) * Math.min(1, len), fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
      [state.x, state.z] = clampPos(state.x + (fx * f - fz * r) / Math.max(1, len) * sp * dt, state.z + (fz * f + fx * r) / Math.max(1, len) * sp * dt);
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.4; stepSound(groundStep(place === 'wembley' || place === 'harriers' ? 'gravel' : 'sand', state.x, state.z)); }
    }
  }
  nearP = null; let nd = 2.6;
  if (quiet) for (const p of Object.values(P)) { if (!p.m.visible) continue; const d = Math.hypot(state.x - p.x, state.z - p.z); if (d < nd) { nd = d; nearP = p; } }
  for (const p of Object.values(P)) {
    const want = Math.atan2(state.x - p.x, state.z - p.z);
    if ((nearP === p || talking === p) && !p.hold) p.m.rotation.y += angleDiff(p.m.rotation.y, want) * Math.min(1, dt * 5);
    groundFeet(p.m); if (p.m.userData.anim) p.m.userData.anim.tick(dt);
  }
  for (const q of RUNNERS) if (q && q.m.visible && q.m.userData.anim) { groundFeet(q.m); q.m.userData.anim.tick(dt); }
  for (const mx of mixers) mx.update(dt);
  const PL = here(); for (const f of PL.flags || []) f.userData.wave && f.userData.wave(t / 1000);
  const sh = talking ? speakerHead(talking.m) : null, camY = TC.eye(1.6, sh, dt);
  if (talking) TC.step(state, { x: state.x, y: camY, z: state.z }, sh, dt);
  if (autoTurn) {
    if (quiet && (keys.size || stick.id !== null || look.id !== null || talking)) autoTurn = null;
    else if (quiet) {
      if (autoTurn.yaw === null && performance.now() - autoTurn.t > 700) { autoTurn.yaw = STORY.faceYaw(); if (autoTurn.yaw === null) autoTurn = null; }
      if (autoTurn && autoTurn.yaw !== null) { state.yaw = easeAngle(state.yaw, autoTurn.yaw, Math.min(1, dt * 2.5)); if (Math.abs(angleDiff(state.yaw, autoTurn.yaw)) < 0.02) autoTurn = null; }
    }
  }
  MARKS.tick(t / 1000, { people: Object.values(P), show: quiet, marked: (n) => STORY.marked(n.id), near: nearP, px: state.x, pz: state.z });
  const actId = quiet ? Object.keys(ACTS).find((id) => STORY.needs(id) && Math.hypot(state.x - ACTS[id].at[0], state.z - ACTS[id].at[1]) < ACTS[id].r && ACTS[id].pl.includes(place)) : null; $('act').hidden = !actId; actShown = actId; if (actId) $('act').textContent = LOOKS[actId].label;
  autoLook(state, camera, scene, $('act'), actId && (LOOKS[actId] || { ...ACTS[actId], manual: true }), actId, actId && ACTS[actId].at);
  hintTick(quiet); ambientSound(dt);
  const a = STORY.tick(t, quiet);
  if (a.show) guide.point(t, { x: state.x, z: state.z, tx: a.x, tz: a.z, final: a.final }); else guide.hide(t);
  if (LS.tick(dt)) { SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, true); return; }
  if (TITLE.on && state.started) TITLE.on = false;
  if (TITLE.on) {   /* the title is the school race on a loop, filmed by a camera that runs beside it, the runners to the right of the words (owner, 10 December 2026: the still shot of two men was uninspiring) */
    const ts = t / 1000;
    if (RUNNERS[5] && RUNNERS[6] && RUNNERS[10]) {
      const K = 0.05 + ((ts % 15) / 15) * 0.86; placeRace('school', K);
      const c = dollyPos('school', [0, 1], K, 0.5, { lead: [-2.5, -2.5], in: 1.2, h: 1.0 }), pk = packAt('school', [0, 1], K), dx = pk[0] - c[0], dz = pk[2] - c[2], dl = Math.hypot(dx, dz) || 1;
      camera.position.set(c[0], c[1], c[2]); camera.lookAt(pk[0] + (dz / dl) * 1.7, 0.15, pk[2] - (dx / dl) * 1.7);   /* aimed to the left of the pack, so they sit on the right */
    } else { camera.position.set(TITLE.p[0], TITLE.p[1], TITLE.p[2]); camera.lookAt(TITLE.look[0], TITLE.look[1], TITLE.look[2]); }
  }
  else { camera.position.set(state.x, camY, state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ'); }
  SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, false);
}
requestAnimationFrame(frame);
hudTidy();
