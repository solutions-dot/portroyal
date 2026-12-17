import { groundStep } from '../../../engine/grass.js';   /* footsteps sound like grass where grass grows */
import { theEnd } from '../../../engine/the-end.js';   /* the last moment held, then "The End", then the card */
import { blobShadows, blobUnder } from '../../../engine/blob.js';
import { dressHistoricalChild } from '../../../engine/child-looks.js';
import { autoLook } from "../../../engine/auto-look.js";
import '../../../engine/cinebars.js';   /* the letterbox bars' CSS, one copy for every game */
import { sunShadow } from '../../../engine/sunshadow.js';
import { sceneWarning, sceneIsCalm, endSceneWarning, readWhatHappened, skipWhat } from '../../../engine/scene-warning.js';
import { addRecap } from '../../../engine/recap.js';   /* three things you learned, on the last card */
import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
/* games/eventide/src/main.js: Eventide 1980, The Home on Slipe Pen Road (the plan is docs/games/eventide.md).
   Seven chapters, from a visit to the Eventide Home in May 1980, through the night of the fire of 20 May, to the monument today.
   Built on the shared engine. Controls, journal, chapters, saving and tests follow Kendal 1957 (games/kendal/src/main.js), which this file is modelled on.
   Layout: setup, state and controls, people, places and scenes, interface, saving, talking, chapters and stages, things to do, the night, the helper arrow, sound, loading, the loop, tests.
   Rules that shape the code: the fire is only ever seen from behind the rope and nobody is shown in it or hurt (docs/games/eventide.md, "How the fire is told");
   nothing the player does changes what happened; skin is lightened so faces read in every light (owner rule 9). */
import { renderFramed, playChapterFade, showCinematicSkip, configureCinematicBed } from '../../../engine/cine.js';   /* camera scenes framed for a phone held upright (engine/cine.js) */
import { createDialogueCast } from '../../../engine/gesture.js';
import { createStoryVoice } from '../../../engine/storyvoice.js';
import { offerNextChapter } from '../../../engine/chapter-end.js';
import * as THREE from 'three';
import { holdCars, releaseCars } from '../../../engine/carmodels.js';
import { headTop as realHeadTop, markAt, NEAR_GAP, showTalkMark, showTalkBubble } from '../../../engine/marks.js';   /* the talk mark sits the same gap over the real head or hat in every game */
import { placeActionButton } from '../../../engine/action-button.js';
import { returningTalker, callBack } from '../../../engine/return-talk.js';
placeActionButton();   /* the button for a thing to do sits mid-screen (engine/action-button.js) */
import { hudTidy, onceWhenClear, afterYou } from '../../../engine/hud.js';
import { createTalkCam, speakerHead } from '../../../engine/talk-cam.js';
import { goalWithCount, pickUpLook } from '../../../engine/story.js';
import { makeLooks } from '../../../engine/lookkit.js';   /* a close look at a thing (owner rule 13) */
import { runQuiz, quizOpen, closeQuiz, sortItems, orderItems } from '../../../engine/quiz.js';   /* one quiz for every game: a wrong pick shows the right answer */   /* "Talk to A, B and C: 1 of 3." */   /* the view turns to the person talking */
const TC = createTalkCam({ cameraOf: () => camera });
import { createAmbient, ambientTest } from '../../../engine/ambient.js';
import { createGuide } from '../../../engine/guide.js';   /* the gold arrow on the ground that shows the way (every game) */
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { CL, loadClips, animate, groundFeet } from '../../../engine/anim.js';
import { laterClips } from '../../../engine/laterclips.js';   /* the clips only chapters 2 to 7 play (engine/laterclips.js) */
import { sfx, sfxLoop } from '../../../engine/sfx.js';   /* the kit's recorded sounds (engine/sfx.js) */
import { LOOK_SOUNDS } from '../../../engine/look-sounds.js';
import { bedLoop, AU, soundPref, setSound, audioInit, stepSound, uiSound, cue, setG, chirp, tone, crackle, noiseHit, mixBeds, bedTest, pickUp, putDown, carFar, dogFar, owl, chapterChime } from '../../../engine/audio.js';
import { collapse } from '../../../engine/collapse.js';   /* the ward falls in pieces, as Port Royal's houses do (engine/collapse.js) */
import { model, modelVariant, onLoadFail } from '../../../engine/loader.js';
import { slideWalls, walkRoute, segmentHitsWall, standSpot } from '../../../engine/placement.js';
import { wireChecks } from '../../../engine/checks.js';
import { lead, guidedSpeed, stop as stopFollow, tick as followTick, isLeading, watch as followWatch, drive } from '../../../engine/follow.js';   /* people who walk with you: one system for every game */
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { grip, gripTick, spreadArms } from '../../../engine/grip.js';
import { spreadBodies, placeFaces } from '../../../engine/faces.js';
const FACE_VARIANTS = { boy: 2, girl: 2, man_elder: 2, man_shirt: 2, man_suit: 2, man_work: 2, woman57: 2, woman_elder: 2 };   /* how many more faces each crowd body has (<base>_b_lo, <base>_c_lo; tools/people/rebuild.mjs) */
import { auditReveals } from '../../../engine/audit-reveal.js';
import { snapMeshes, auditPlace as auditPlaceE, auditHeld, auditHeldClip, auditThrough, auditBodies, auditVehicles, auditGarments, auditHanging, hiddenWith } from '../../../engine/audit.js';
import { G, makeSky, ease, rng, batchStatic } from './gfx.js';
import { hamper, bucket, suitcase } from './props.js';
import { foldedBlanket, drapeBlanket } from './blanket.js';
import { auditBlankets } from './blanketcheck.js';
import { buildSlipe, buildWard, buildPark80, buildGolden, buildMonument } from './places.js';
import { CHAPTERS, GOALS, TALK_TARGETS, NEXT_AFTER_TALK, CHAPTER_END, TALK, LATER, JOURNAL, LETTER, TIDY, RADIO, SORT, SORT_KINDS, TIMELINE, PLAQUE, CHOICE_NAMES, LINE_MOOD } from './content.js';
import { tunePixels } from '../../../engine/perf.js';
import { setQuiet, work, warm, release } from '../../../engine/preload.js';   /* the next chapter made ready while you read, the last one let go (engine/preload.js) */
import { touchFirst, liveHint } from '../../../engine/device.js';
import { addExit, freshStart } from '../../../engine/exit.js';
const SV = createStoryVoice();   /* every spoken line, card and look line goes through one engine module (engine/storyvoice.js, owner rule 17) */
const DC = createDialogueCast({ voiceBusy: SV.busy, moods: LINE_MOOD });   /* gestures that match the words, one model for every game (engine/gesture.js, docs/ENGINE.md "Dialogue cast") */
const NARR = SV.narrator;   /* title cards and captions */
configureCinematicBed('story');   /* a quiet bed under every cinematic (owner rule 16) */

const $ = (id) => document.getElementById(id);
const PI = Math.PI;
soundPref('eventide-sound');
onLoadFail((name) => { $('loadnote').textContent = 'Could not load ' + name + '. Please reload the page.'; });
const QUICK = __DEV__ && /[?&](shot|auto|test)=/.test(location.search);   /* test views skip fades and speed up timed scenes */
const TS = QUICK ? 0.06 : 1;

/* ---------- renderer, camera, light, sky ---------- */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer);   /* pixel cap and slow-frame drop (engine/perf.js) */ renderer.outputColorSpace = THREE.SRGBColorSpace; G.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(66, 1, 0.1, 800); scene.add(camera);
const hemi = new THREE.HemisphereLight(0xffffff, 0x887766, 2); scene.add(hemi); const sun = new THREE.DirectionalLight(0xfff0d0, 2); scene.add(sun); scene.add(sun.target);
const SHADOWS = !matchMedia('(pointer: coarse)').matches && !(__DEV__ && /[?&]noshadow/.test(location.search));   /* real shadows on computers; phones get soft blob shadows under people */
const SH = sunShadow(renderer, sun, { phone: !SHADOWS, size: 92, far: 260, bias: -0.0004, normalBias: 0.06 });   /* the engine's sun shadows (engine/sunshadow.js), with this game's box, reach and bias; people throw shadows but never take them, so no face goes dark (rule 9) */
const sunDir = new THREE.Vector3(0.4, 0.8, 0.4);
const faceFill = new THREE.PointLight(0xffdcb8, 0, 8, 2); camera.add(faceFill);   /* owner rule 9: in the dark, a soft warm light from where you stand, so the face of anyone you talk to shows */
const sky = makeSky(); for (const o of sky.objects) scene.add(o);
scene.fog = new THREE.Fog(0xcfe2e6, 60, 240);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 76 : 66; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const ENV = {   /* times of day: sky top and horizon, haze, ambient light, sun, stars, moon, and the fill light for faces */
  day: { top: 0x58a6e4, hor: 0xd6eaf0, fog: 0xcfe2e6, fogN: 80, fogF: 280, hemi: [0xeaf4ff, 0x8a7a5a, 2.1], sun: [0xfff2dc, 2.4, [20, 30, 10]], stars: 0, moon: 0, fill: 0 },
  hazy: { top: 0x7fa6c8, hor: 0xe6e2d2, fog: 0xdcd8c6, fogN: 50, fogF: 220, hemi: [0xf4f0e0, 0x8a7a5a, 1.9], sun: [0xfff0d0, 2.0, [14, 26, 12]], stars: 0, moon: 0, fill: 0 },
  dusk: { top: 0x26356a, hor: 0xe08a62, fog: 0x8a6a6a, fogN: 30, fogF: 190, hemi: [0xe9b8a0, 0x4a3c48, 1.25], sun: [0xff8a4a, 1.0, [-40, 6, 12]], stars: 0.35, moon: 0, fill: 0.9 },
  night: { top: 0x03050e, hor: 0x2a1c1a, fog: 0x120f12, fogN: 10, fogF: 130, hemi: [0x5a6488, 0x3a2414, 0.85], sun: [0x8ea8ff, 0.35, [30, 40, -20]], stars: 0.8, moon: 1, fill: 2.2 },
  dawn: { top: 0x44568a, hor: 0xf1b186, fog: 0xbfa594, fogN: 14, fogF: 150, hemi: [0xffdcc0, 0x54464a, 1.3], sun: [0xffa860, 1.1, [-40, 6, 0]], stars: 0.1, moon: 0, fill: 0.6 },
  indoor: { top: 0xd8ceb4, hor: 0xd8ceb4, fog: 0xd8ceb4, fogN: 60, fogF: 200, hemi: [0xfff4dc, 0x9a8468, 2.0], sun: [0xfff0d0, 0.9, [4, 10, 6]], stars: 0, moon: 0, fill: 0.8 },
};
let envNow = ENV.day;
function setEnv(e) {
  envNow = e; scene.fog.color.setHex(e.fog); scene.fog.near = e.fogN; scene.fog.far = e.fogF; scene.background = scene.fog.color;
  hemi.color.setHex(e.hemi[0]); hemi.groundColor.setHex(e.hemi[1]); hemi.intensity = e.hemi[2]; sun.color.setHex(e.sun[0]); sun.intensity = e.sun[1]; sunDir.set(...e.sun[2]).normalize(); sun.castShadow = SHADOWS && e.sun[1] > 0.9 && e !== ENV.indoor;
  sky.setSky(e.top, e.hor, e.stars, e.moon, Math.min(1, e.hemi[2] / 1.8)); for (const o of sky.objects) o.visible = e !== ENV.indoor; faceFill.intensity = e.fill;
}

/* ---------- state and controls ---------- */
const state = { x: 0, z: 0, yaw: 0, pitch: 0, started: false };
const EYE = 1.58, EYE_ADULT = 1.6;   /* standing eye height; in the last chapter you are grown */
const FX = { shake: 0 };
const isTouch = touchFirst();   /* engine/device.js: also an iPad in desktop mode and touch tablets */
const keys = new Set(); let busy = false, fading = false, frozen = false, talkWith = null, near = null;
const PANELS = ['dialogue', 'journal', 'chapters', 'credits', 'card'];
const panelsOpen = () => PANELS.some((id) => !$(id).hidden);
setQuiet(() => fading || panelsOpen() || (modelsReady && !GO));   /* reading a talk, a card, the journal, the chapter title, or still on the title screen: a good time for the next chapter's heavy work */
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && state.started) e.preventDefault();
  keys.add(k); if (!state.started) return;
  if (k === 'escape') { if (!$('dialogue').hidden) { leaveTalk(); return; } closeJournal(); closeChapters(); closeCredits(); if (!$('card').hidden && CARD.dismiss) CARD.dismiss(); }
  useInteractionKey(e, () => { if (!$('dialogue').hidden && !$('next').hidden) { $('next').click(); return; } if (!busy && !frozen && near) { activate(near); return; } return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
const stick = { id: null, x0: 0, y0: 0, dx: 0, dy: 0 }, look = { id: null, x: 0, y: 0, moved: 0 };
releaseOnBlur(keys, [stick, look]);
canvas.addEventListener('pointerdown', (e) => {
  if (busy || frozen) return;
  if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && stick.id === null) { stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.dx = stick.dy = 0; }
  else { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.moved = 0; }
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stick.id) { stick.dx = Math.max(-1, Math.min(1, (e.clientX - stick.x0) / 50)); stick.dy = Math.max(-1, Math.min(1, (e.clientY - stick.y0) / 50)); }
  else if (e.pointerId === look.id) { const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; look.moved += Math.abs(dx) + Math.abs(dy); if (look.moved > 8) TC.cancel(); state.yaw -= dx * 0.005; state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch - dy * 0.004)); }
});
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapPerson(cx, cy) { const S = SC; if (!S) return null; ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); let best = null, bd = 1e9; for (const n of S.people) { if (n.kid || !n.m.visible || Math.hypot(state.x - n.x, state.z - n.z) > 6) continue; const h = ray.intersectObject(n.m, true)[0]; if (h && h.distance < bd) { bd = h.distance; best = n; } } return best; }
const endPointer = (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } if (e.pointerId === look.id) { if (look.moved < 8) { const p = tapPerson(e.clientX, e.clientY); if (p) startTalk(p); } look.id = null; } };
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
function stickUI() {
  const el = $('stick'); if (!isTouch || !state.started || busy || frozen || DIR.on) { el.hidden = true; return; }
  el.hidden = false; const rest = stick.id === null; el.classList.toggle('rest', rest); el.style.left = (rest ? 84 : stick.x0) + 'px'; el.style.top = (rest ? innerHeight - 150 : stick.y0) + 'px'; $('nub').style.transform = `translate(calc(-50% + ${stick.dx * 30}px), calc(-50% + ${stick.dy * 30}px))`;
}
const wallsNow = () => { const W = SC && SC.walls ? PL[cur].walls.concat(SC.walls) : PL[cur].walls, bw = busWall(); return bw ? W.concat([bw]) : W; };
function clampPos(x, z) {
  const b = PL[cur].bounds, W = wallsNow(); x = Math.max(b.x0, Math.min(b.x1, x)); z = Math.max(b.z0, Math.min(b.z1, z));
  [x, z] = slideWalls([state.x, state.z], [x, z], W, 0.22);
  for (const [x0, z0, x1, z1] of W) if (x > x0 && x < x1 && z > z0 && z < z1) { const dl = x - x0, dr = x1 - x, dt = z - z0, db = z1 - z, m = Math.min(dl, dr, dt, db); if (m === dl) x = x0; else if (m === dr) x = x1; else if (m === dt) z = z0; else z = z1; }
  if (SC) for (const n of SC.npcs) if (n.m.visible && !n.walking && !isLeading(n)) { const dx = x - n.x, dz = z - n.z, d = Math.hypot(dx, dz); if (d < 0.5 && d > 0.001) { x = n.x + dx / d * 0.5; z = n.z + dz / d * 0.5; } }   /* people are solid */
  return [x, z];
}

/* ---------- people. The bodies already exist: Miss Iris, a girl and a boy made for this game, and bodies shared with Kendal 1957.
   A look is a body plus a colour per garment (and which of the body's hats shows). The clothes themselves are not changed here. ---------- */
const HATS = { man_work: ['Hat', 'Cap'], man_suit: ['Hat', 'TopHat', 'Cap'], man_shirt: ['Hat', 'Cap'], man_elder: ['Cap', 'Hat'], woman57: ['Hat', 'Cap'], woman_elder: ['Hat', 'Wrap'], boy: ['Hat'] };
const KID = { boy: 0.8, girl: 0.8 };
const L = (base, tint, o = {}) => ({ base, tint, ...(KID[base] ? { scale: KID[base] } : {}), ...o });
const NAVY = 0x1a2540, WHITE = 0xf2f0ea;
const LOOKS = {
  gran: L('woman_elder', { Hat: 0x4a3a6a, HatBand: 0xe6e0ee, Shirt: 0xf2eee6, Skirt: 0x2a3a5a, Shoes: 0x1c1816 }, { hat: 'Hat' }),
  granNight: L('woman_elder', { Wrap: 0xd8d0e0, Shirt: 0xd8c8d0, Skirt: 0x4a4458, Shoes: 0x1c1816 }, { hat: 'Wrap' }),
  granBlack: L('woman_elder', { Hat: 0x1c1c22, HatBand: 0x3a3a44, Shirt: 0x26262c, Skirt: 0x1c1c22, Shoes: 0x121212 }, { hat: 'Hat' }),
  iris: L('iris1980', {}),
  hyacinth: L('woman_elder', { Wrap: 0xe0a030, Shirt: 0xe8dcc0, Skirt: 0x7a4a2a, Shoes: 0x2a2018 }, { hat: 'Wrap' }),
  maude: L('woman_elder', { Wrap: 0x3a4a7a, Shirt: 0xf2f0ea, Skirt: 0x3a3a48, Shoes: 0x1c1816 }, { hat: 'Wrap', skin: 1.08 }),
  dora: L('woman_elder', { Wrap: 0xf0e8ec, Shirt: 0xe6b8c8, Skirt: 0x8a5a78, Shoes: 0x2a2018 }, { hat: 'Wrap', skin: 0.94 }),
  nurse: L('woman57', { Shirt: WHITE, Skirt: 0xe8e8ea, Cap: 0xf6f6f4, Belt: 0xe8e8ea, Shoes: 0xe8e4dc }, { hat: 'Cap' }),
  gateman: L('man_elder', { Cap: 0x3a4a3a, Shirt: 0xd8d4c0, Waistcoat: 0x4a5a4a, Breeches: 0x3a3a34, Shoes: 0x1c1816 }, { hat: 'Cap', hide: ['Waistcoat'] }),
  fireman: L('man_work', { Shirt: NAVY, Breeches: NAVY, Waistcoat: NAVY, Cap: 0xd8b020, Shoes: 0x121212 }, { hat: 'Cap' }),
  police: L('man_shirt', { Shirt: 0xb8a878, Breeches: 0x1c2030, Cap: 0x1c2030, Tie: 0x1c2030, Shoes: 0x121212 }, { hat: 'Cap', hide: ['Waistcoat'] }),   /* a policeman "in khaki" (Gleaner, 2020) */
  mournerNurse: L('woman_elder', { Hat: 0x2a2a30, HatBand: 0x4a4a52, Shirt: 0xe8e4dc, Skirt: 0x2a2a30, Shoes: 0x121212 }, { hat: 'Hat' }),
  neighbour: L('woman57', { Shirt: 0xd8d0c4, Skirt: 0x3a3440, Belt: 0x2a2630, Hat: 0x3a3440, HatBand: 0x1c1c22 }, { hat: 'Hat' }),
  nephew: L('man_suit', { Jacket: 0x1e1e24, Waistcoat: 0x1e1e24, Breeches: 0x1e1e24, Shirt: 0xf0ece0, Tie: 0x101014, Shoes: 0x121212 }, { hat: false }),
  official: L('man_suit', { Jacket: 0x23232a, Waistcoat: 0x23232a, Breeches: 0x23232a, Shirt: 0xf0ece0, Tie: 0x16161a, Shoes: 0x121212 }, { hat: false }),
  kayla: L('girl', { Shirt: 0xf4f0e6, Skirt: 0x2a4a8a, Belt: 0x2a4a8a, Ribbon: 0xf4f0e6, Shoes: 0x1c1816 }, { scale: 0.86 }),
  guard: L('woman57', { Shirt: NAVY, Skirt: NAVY, Belt: 0x101826, Cap: NAVY, Shoes: 0x121212 }, { hat: 'Cap' }),   /* the Fire Brigade's guard of honour of forty women, 20 May 2026 (JIS) */
  kidA: L('girl', { Shirt: 0xe8c8d4, Skirt: 0xe8c8d4, Belt: 0x8a4a5a, Ribbon: 0xf0ece0, Shoes: 0x1c1816 }, { scale: 0.72 }),
  kidB: L('boy', { Shirt: 0xd8e8c8, Breeches: 0x4a4a4a, Shoes: 0x1c1816 }, { hat: false, scale: 0.78 }),
  kidC: L('girl1980', {}, { scale: 0.92 }),
};
const DRESS = [0xf2eee6, 0xe8c8d4, 0xc8d8e8, 0xd8e8c8, 0xf0dca0, 0xd4b8e0, 0xe8a8a0, 0x9ac8c0], DARK = [0x2a3a5a, 0x4a2a3a, 0x2a4a3a, 0x3a3a3a, 0x5a3a2a], BLACKS = [0x1c1c22, 0x26262c, 0x2a2a34, 0x1e2430, 0x33303a], TROUS = [0x2a3040, 0x4a4a4a, 0xb5a07a, 0x6a6458, 0x2e2a28];
const lady = (i, at) => ({ base: 'woman_elder', hat: 'Wrap', tint: { Wrap: DRESS[(i + 3) % 8], Shirt: DRESS[i % 8], Skirt: DARK[i % 5], Shoes: 0x1c1816 }, x: at[0], z: at[1], ry: at[2] || 0, ground: at[3] || 0, anim: 'Idle', skin: 0.92 + (i % 3) * 0.08 });
/* background people: mood 'day' (bright), 'night' (plain night clothes) or 'black' (mourning). areas: [[x0, z0, x1, z1], ...] */
function crowd(n, seed, areas, { mood = 'day', face = null, carry = 0 } = {}) {
  const r = rng(seed), out = [], pick = (a) => a[(r() * a.length) | 0];
  for (let i = 0; i < n; i++) { const a = areas[i % areas.length], x = a[0] + r() * (a[2] - a[0]), z = a[1] + r() * (a[3] - a[1]), ry = face ? Math.atan2(face[0] - x, face[1] - z) + (r() - 0.5) * 0.5 : r() * 6.28, k = r(), dark = mood === 'black', c = dark ? pick(BLACKS) : pick(DRESS);
    const at = { crowd: true, mood, lookAt: face, x, z, ry, anim: mood === 'day' ? pick(['Idle', 'Talk1', 'Idle', 'Talk2']) : pick(['Idle', 'Idle', 'Sad1', 'Sad2']), skin: 0.9 + r() * 0.3 };
    if (k < 0.45) { const elder = r() < 0.4; out.push({ base: elder ? 'woman_elder' : 'woman57', hat: mood === 'night' ? (elder ? 'Wrap' : false) : (r() < 0.6 ? 'Hat' : false), props: r() < carry ? [['RightHand', 'basket']] : undefined, tint: { Shirt: dark ? pick([0xe8e4dc, c]) : c, Skirt: dark ? c : pick([c, ...DARK]), Hat: dark ? pick(BLACKS) : pick([0xf0e8d8, 0x2a3a5a, 0x8a4a5a]), HatBand: pick(DARK), Wrap: pick(DRESS), Belt: pick(DARK), Shoes: 0x1c1816 }, ...at }); }
    else if (k < 0.8) { const suit = dark && r() < 0.6, tr = dark ? pick(BLACKS) : pick(TROUS); out.push(suit ? { base: 'man_suit', hat: false, tint: { Shirt: 0xf0ece0, Jacket: c, Waistcoat: c, Breeches: c, Tie: 0x16161a, Shoes: 0x15110e }, ...at } : { base: pick(['man_shirt', 'man_work', 'man_elder']), hat: false, hide: ['Waistcoat'], props: r() < carry ? [['RightHand', 'case']] : undefined, tint: { Shirt: dark ? 0xf0ece0 : pick([0xf4f0e6, 0xc8d8e8, 0xd8d0b8]), Breeches: tr, Tie: 0x16161a, Shoes: 0x15110e }, ...at }); }
    else { const girl = r() < 0.5, s = 0.68 + r() * 0.16; out.push(girl ? { base: 'girl', scale: s, tint: { Shirt: dark ? 0xf0ece0 : c, Skirt: dark ? pick(BLACKS) : c, Belt: pick(DARK), Ribbon: 0xf0ece0, Shoes: 0x1c1816 }, ...at } : { base: 'boy', hat: false, scale: s, tint: { Shirt: 0xf4f0e6, Breeches: dark ? pick(BLACKS) : pick(TROUS), Shoes: 0x1c1816 }, ...at }); }
  }
  return out;
}
const BASES = {}, basePromises = {};
function loadBase(id) { return BASES[id] ? Promise.resolve(BASES[id]) : (basePromises[id] = basePromises[id] || model(id).then((g) => { g.scene.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; }); BASES[id] = g; return g; })); }
const SKIN_LIGHT = 1.55;   /* owner rule 9 (as Kendal and Marcus Garvey): lighten the skin so faces read in every light */
/* things carried in a hand. The grip comes from engine/grip.js: the fingers close on the handle and the arm is held clear of the body. After changing these run ?test=held. */
const PROPS = { basket: () => hamper(0xb08a48), bucket: () => bucket(), case: () => suitcase(0x5a4030) };
const GRIP = { basket: { handleY: 0.52, scale: 0.5, lift: 0.6 }, bucket: { handleY: 0.49, scale: 0.9, lift: 0.34 }, case: { handleY: 0.5, scale: 0.7, lift: 0.56, straighten: 0.8, yaw: PI / 2 } };   /* basket and case are held a little further out since people stand upright (17 November 2026): they cut into the torso and the coat skirt */
const BLOBS = blobShadows(scene);   /* the soft shadow under each person, all drawn in one call (engine/blob.js) */
function makeBody(s) {
  const m = skClone(BASES[s.bodyId || s.base].scene), offHats = (HATS[s.base] || []).filter((h) => h !== s.hat); if (/^man_(work|shirt|elder|suit)$/.test(s.base) && !(s.hide || []).includes('Waistcoat')) offHats.push('Belt', 'Buckle');
  m.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = false; const mat = o.material, nm = mat.name || '';
    if ((s.hide && (s.hide.includes(nm) || (nm === 'WaistcoatButtons' && s.hide.includes('Waistcoat')))) || hiddenWith(nm, offHats)) { o.visible = false; return; }
    o.material = mat.clone(); const t = nm === 'Hair' ? undefined : s.tint && s.tint[nm];
    if (t !== undefined) { o.material.vertexColors = false; o.material.color.setHex(t); o.material.needsUpdate = true; } else if (nm === 'Skin' || nm === 'Hair') o.material.color.setScalar((s.skin || 1) * SKIN_LIGHT);
    o.castShadow = true; o.receiveShadow = !o.isSkinnedMesh; });
  dressHistoricalChild(m, s, 'eventide');
  m.scale.setScalar((s.scale || 1) * (m.userData.childHeight || 1)); m.position.set(s.x, s.ground || 0, s.z); m.rotation.y = s.ry || 0; m.userData.ground = s.ground || 0;
  blobUnder(m, 0.05);
  const ctl = animate(m, s.anim || 'Idle'); m.userData.anim = ctl; m.userData.held = []; ctl.mx.update(0);
  for (const [bone, prop] of s.props || []) { const o = PROPS[prop](), Gp = GRIP[prop]; grip(m, bone.replace('Hand', ''), o, { handleY: o.userData.handleY || Gp.handleY, scale: Gp.scale, yaw: Gp.yaw || 0, lift: Math.max(0.4, Gp.lift || 0), straighten: Gp.straighten ?? 0.8 }); m.userData.held.push({ obj: o, bone, label: prop }); }
  spreadArms(m, /^(woman|girl|iris)/.test(s.base) ? 0.15 : s.base === 'man_suit' ? 0.11 : 0.05);   /* arms hang clear of skirts and jackets */
  return m;
}
/* a blanket round the shoulders (chapter 4): sized from the body, open at the front, in soft folds (games/eventide/src/blanket.js) */
function addBlanket(n, color = 0xb8a890) { if (n.blanket) return; n.blanket = drapeBlanket(n.m, color, BASES[n.bodyId || n.base].scene); }
/* the pile of folded blankets on the pavement by the gate, and the one you carry (held low in front of you, as in your arms) */
const PILE = [-2.3, -5.4], PILE_COLS = [0x8e3b34, 0x4a6488, 0x6e7a4a];   /* red, blue and army green wool */
const HELD_BLANKET = (() => { const g = new THREE.Group(), b = foldedBlanket(PILE_COLS[2]); b.rotation.set(0.55, Math.PI / 2 - 0.35, 0); b.scale.setScalar(0.8); g.add(b); g.position.set(0.16, -0.31, -0.7);   /* its folded edges toward you */ g.visible = false; camera.add(g); return g; })();
function pileShow(P, st = stage) { if (!P.pile) { P.pile = new THREE.Group(); P.pile.name = 'blanket pile'; PILE_COLS.forEach((c, k) => { const b = foldedBlanket(c); b.position.y = k * 0.105; b.rotation.y = (k - 1) * 0.12; P.pile.add(b); }); P.pile.position.set(PILE[0], P.groundAt(PILE[0], PILE[1]), PILE[1]); P.pile.rotation.y = 0.3; P.night.add(P.pile); }
  const left = SC && SC.i === 3 ? (st < 43 ? 3 : st === 43 ? 3 - (ctr.blanket || 0) - (ctr.carry ? 1 : 0) : 0) : 0; P.pile.children.forEach((b, k) => { b.visible = k < left; }); }

/* ---------- places (geometry, built once) and scenes (who is there in each chapter) ---------- */
const BUILD = { slipe: buildSlipe, ward: buildWard, park80: buildPark80, golden: buildGolden, monument: buildMonument };
const PL = {}; let cur = null, SC = null, modelsReady = false;
function buildPlace(id) {
  if (PL[id]) return PL[id]; const group = new THREE.Group(); group.visible = false; scene.add(group); const P = { id, group, ...BUILD[id](group) };
  if (__DEV__) { const off = []; group.traverse((o) => { if (o !== group && !o.visible) o.traverse((c) => { if (c.isMesh && c.visible) { c.visible = false; off.push(c); } }); }); P.snap = snapMeshes(group); for (const c of off) c.visible = true; }   /* the audit looks at what is there by day: things kept hidden for one chapter (the rope, the ruin) are left out */
  if (P.myers) wardCopy(P);
  batchStatic(group);
  group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.transparent && !(o.material.alphaTest > 0) && o.material.type !== 'MeshBasicMaterial') o.castShadow = o.receiveShadow = true; });
  PL[id] = P; return P;
}
/* the Myers Ward is drawn as a merged copy while it stands (engine/batch.js: about 370 draw calls down to a few dozen), and the real one, in loose pieces,
   is shown only for its fall, since engine/collapse.js breaks it apart. P.myers.group is a holder of both, so the game shows or hides the ward as before;
   P.myers.real is the one that falls, P.myers.still the merged copy. wardStill(P) puts the copy back after a fall is reset. */
function wardCopy(P) { const M = P.myers, real = M.group, box = new THREE.Group(); box.name = 'Myers Ward'; box.userData.noBatch = true; real.parent.add(box); box.add(real);
  const still = real.clone(); still.userData.noBatch = false; box.add(still); batchStatic(still); still.userData.noBatch = true; M.real = real; M.still = still; M.group = box; wardStill(P); }
function wardStill(P, on = true) { const M = P.myers; if (!M.still) return; M.real.visible = !on; M.still.visible = on; }
const person = (id, who, look, at, o = {}) => ({ id, who, label: 'Talk to ' + who, ...LOOKS[look], x: at[0], z: at[1], ry: at[2] || 0, ground: at[3] || 0, ...o });
const extra = (look, at, o = {}) => ({ ...LOOKS[look], x: at[0], z: at[1], ry: at[2] || 0, ground: at[3] || 0, ...o });
const ver = (P, lx) => { const s = P.spots.ver(lx); return [s.x, s.z, s.ry, s.ground]; };
/* one scene per chapter: the place, the light, the people you talk to, the background people, and extra walls for that chapter only */
const SCENES = [
  { place: 'slipe', env: ENV.day, start: { x: -27.6, z: 4.3, yaw: -PI / 2 }, people: (P) => [person('gran1', 'Gran', 'gran', [-25.2, 4.7, -PI / 2], { props: [['RightHand', 'basket']] }), person('gateman', 'the gateman', 'gateman', [1.2, -10.6, 0.2]), person('iris1', 'Miss Iris', 'iris', [P.spots.iris.x, P.spots.iris.z, P.spots.iris.ry, P.spots.iris.ground])],
    extras: (P) => [...crowd(6, 3, [[-22, 5.2, -14, 5.5], [8.6, 5.2, 11.4, 5.5], [30.6, 5.2, 33.4, 5.5]], { carry: 0.5 }),   /* chatting in the gaps between the strollers' stretches */
      ...walkers(13, [[-46, 4.4, -34, 4.4], [-12, 4.4, 8, 4.4], [12, 4.4, 30, 4.4], [34, 4.4, 46, 4.4], [-46, -4.3, -24, -4.3], [-20, -4.3, 0, -4.3], [4, -4.3, 26, -4.3], [30, -4.3, 46, -4.3], [-40, -5.05, -10, -5.05], [10, -5.05, 40, -5.05]]),   /* none on Gran's stretch, by the bus stop */
      ...walkers(17, [[-1.5, -14, -1.5, -37], [-1.5, -40, -1.5, -62], [1.5, -14, 1.5, -37], [1.5, -40, 1.5, -62]], { slow: true }), lady(0, [-5.2, -30, PI / 2]), lady(1, [-5.4, -31.3, 0.6]), extra('nurse', [-5.0, -47, PI / 2]), lady(2, ver(P, 9)), lady(3, ver(P, 12.5)), lady(4, ver(P, -13))] },
  { place: 'ward', env: ENV.indoor, people: () => [person('hyacinth2', 'Miss Hyacinth', 'hyacinth', [-5.4, -1.2, 0.5]), person('maude2', 'Miss Maude', 'maude', [1.6, 1.2, PI - 0.5]), person('dora2', 'Miss Dora', 'dora', [7.8, -1.2, 0.4]), person('nurse2', 'Nurse Bell', 'nurse', [-10.2, -1.0, 0.8])],
    extras: () => [extra('iris', [11.6, 1.25, PI + 0.6]), lady(2, [-1.5, -1.3, 0.2]), lady(5, [5.2, 1.3, PI]), lady(6, [11.5, -1.3, -0.4]), lady(7, [-7.6, 1.3, PI + 0.4])] },
  { place: 'slipe', env: ENV.dusk, start: { x: 0, z: -22, yaw: -0.5 }, people: (P) => [person('nurse3', 'Nurse Bell', 'nurse', [3.7, -35.6, -PI / 2]), person('iris3', 'Miss Iris', 'iris', ver(P, -4.5)), person('hyacinth3', 'Miss Hyacinth', 'hyacinth', ver(P, -7.4)), person('maude3', 'Miss Maude', 'maude', ver(P, 4)), person('dora3', 'Miss Dora', 'dora', ver(P, 7.4))],
    extras: (P) => [extra('gran', [1.6, -24.5, 2.6], { props: [['RightHand', 'basket']] }), ...walkers(23, [[-1.6, -28, -1.6, -44], [-1.6, -46, -1.6, -62], [1.4, -40, 1.4, -50], [1.4, -52, 1.4, -62]], { slow: true }), lady(3, ver(P, -14)), lady(4, ver(P, 11)), lady(5, ver(P, 14.5))] },
  { place: 'slipe', env: ENV.night, start: { x: -9, z: -2.5, yaw: -1.1 }, walls: [[-1.25, -9.9, 3.2, -8.9]],
    people: () => [person('gran4', 'Gran', 'granNight', [-9.25, -5.05, 2.2, .15]), person('fireman', 'the firefighter', 'fireman', [1.9, -8.1, 0.2]), person('nurse4', 'Nurse Bell', 'nurse', [8.2, -4.9, -0.4], { hidden: true }), person('hyacinth4', 'Miss Hyacinth', 'hyacinth', [10.2, -5.3, 0], { hidden: true }), person('maude4', 'Miss Maude', 'maude', [11.6, -5.0, -0.3], { hidden: true }),
      ...['kidA', 'kidB', 'kidC'].map((k, i) => ({ id: 'kid' + i, who: 'a child', label: 'A child', kid: true, ...LOOKS[k], x: -13.5 + i * 0.4, z: -44 - i, ry: 0, hidden: true, anim: 'Idle' }))],
    extras: () => [extra('police', [-3.6, -4.9, PI]), extra('fireman', [-1.9, -19.5, PI], { props: [['RightHand', 'bucket']] }), extra('fireman', [1.5, -21.5, PI - 0.5]), extra('fireman', [3.0, -26, PI - 0.9]), ...crowd(14, 9, [[-22, -5.3, -11, 3], [13.5, -5.3, 24, 3], [-10, 0.5, 9, 3.2]], { mood: 'night', face: [6, -30] })] },
  { place: 'park80', env: ENV.hazy, people: () => [person('gran5', 'Gran', 'granBlack', [1.4, 14.6, 2.6]), person('mourner1', 'a retired nurse', 'mournerNurse', [-7, 5.2, 0.2]), person('mourner2', 'a neighbour', 'neighbour', [0.6, 6.4, -0.2]), person('mourner3', 'a man in a dark suit', 'nephew', [7.4, 5.0, -0.3]), person('nurse5', 'Nurse Bell', 'nurse', [10.6, 9.4, -0.8])],
    extras: (P) => [...[-2.4, -0.8, 0.8, 2.4].map((x, i) => extra(i === 3 ? 'neighbour' : 'official', [x, -8.6, 0])), ...crowd(30, 21, P.crowd, { mood: 'black', face: [0, -2] })] },
  { place: 'golden', env: ENV.day, people: () => [person('hyacinth6', 'Miss Hyacinth', 'hyacinth', [-4.4, -4.6, 0.4]), person('maude6', 'Miss Maude', 'maude', [7.2, 4.2, -0.9])],
    extras: () => [extra('nurse', [3.5, -7.3, 0.3]), lady(4, [-10, 3.5, PI / 2]), lady(6, [10, -0.5, -PI / 2]), lady(1, [-7.4, 9.2, 2.4]), extra('gateman', [-8.6, 9.6, -2.2])] },
  { place: 'monument', env: ENV.day, adult: true, people: () => [person('kayla', 'Kayla', 'kayla', [-2.9, 15.2, 2.4])],
    extras: (P) => [...P.spots.guard.flatMap(([x, z0, z1]) => { const o = []; for (let z = z0; z <= z1; z += 1.6) o.push(extra('guard', [x, z, x < 0 ? PI / 2 : -PI / 2])); return o; }), ...crowd(14, 31, [[-12, 3, -5, 12], [8, 7, 13, 14]], { face: [0, 0] })] },
];
/* people who walk up and down a pavement: each gets two ends to stroll between. lanes: [[x0, x1, z], ...] */
function walkers(seed, segs, { slow = false } = {}) {   /* one stroller for each stretch [x0, z0, x1, z1], so no two strollers share a stretch and nobody walks through anybody */
  return crowd(segs.length, seed, segs.map(([x0, z0, x1, z1]) => [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1) + 0.01, Math.max(z0, z1) + 0.01])).map((e, i) => { const [x0, z0, x1, z1] = segs[i], r = rng(seed + i), t = r();
    e.props = undefined; e.x = x0 + (x1 - x0) * t; e.z = z0 + (z1 - z0) * t; e.path = [[x0, z0], [x1, z1]]; e.walker = true; e.speed = slow || e.base === 'woman_elder' || e.base === 'man_elder' ? 0.6 : 1.1; e.anim = 'Idle'; e.wait = r() * 3; e.leg = r() < 0.5 ? 0 : 1; return e; }); }
/* nobody stands inside anybody or inside a wall: background people too close to someone, a wall or the start are moved to a free spot nearby, or dropped */
function spreadOut(specs, P, S) {
  const r = rng(77), W = P.walls.concat(S.walls || []), st = S.start || P.start, taken = specs.people.filter((p) => !p.hidden).map((p) => [p.x, p.z]), keep = [], b = P.bounds;
  const free = (x, z) => !W.some((w) => x > w[0] - 0.35 && x < w[2] + 0.35 && z > w[1] - 0.35 && z < w[3] + 0.35) && taken.every((t) => Math.hypot(t[0] - x, t[1] - z) >= 0.85) && Math.hypot(x - st.x, z - st.z) > 1.8;
  for (const e of specs.extras) { if (e.ground > 0 || e.walker) { keep.push(e); taken.push([e.x, e.z]); continue; } let ok = free(e.x, e.z), tries = 0; const x0 = e.x, z0 = e.z;
    while (!ok && tries++ < 40) { e.x = Math.max(b.x0, Math.min(b.x1, x0 + (r() - 0.5) * 2 * (1 + tries * 0.1))); e.z = z0 + (r() - 0.5) * 2 * (1 + tries * 0.1); ok = free(e.x, e.z); }
    if (ok) { keep.push(e); taken.push([e.x, e.z]); } }
  specs.extras = keep;
}
function clearScene() { if (!SC) return; for (const n of SC.npcs) { if (n.mark) scene.remove(n.mark); if (n.m.parent) n.m.parent.remove(n.m); } SC = null; }
async function loadScene(i) {   /* build the place and load the bodies this chapter needs */
  if (i > 0) await laterClips(0);   /* people are posed as they are placed: a later chapter waits for its clips (usually long arrived) */
  const S = SCENES[i], P = buildPlace(S.place), specs = { people: S.people(P), extras: S.extras ? S.extras(P) : [] }; spreadOut(specs, P, S);
  const light = (e) => /^(woman_|woman57$|man_|girl$|boy$)/.test(e.base) && !e.props;
  const MEN = ['man_shirt', 'man_work', 'man_elder'];   /* the crowd's men in shirtsleeves wear the same pieces, so one with no face left (he carries a case: a full body, one face) takes another body */
  spreadBodies(specs.extras, (b, e) => (light(e) && FACE_VARIANTS[b]) || 0, { near: 4, fixed: specs.people, alts: (e) => (MEN.includes(e.base) && (e.hide || []).includes('Waistcoat') && e.hat === false ? MEN : null) });   /* engine/faces.js: no two copies of one body with the same face within 4 m of each other */
  for (const e of specs.extras) e.bodyId = light(e) ? e.base + (e.variant || '') + '_lo' : e.base; for (const e of specs.people) e.bodyId = (isTouch) ? modelVariant(e.base, '_lo') : e.base;
  await Promise.all([...new Set([...specs.people, ...specs.extras].map((s) => s.bodyId))].map(loadBase)); return specs;
}
/* a chapter's bodies, unpacked ahead of time (startup, or engine/preload.js work() while the chapter before it is played). Each set is used once:
   enterScene fills it in, so a chapter played again builds a fresh set. */
const READY = {};
const sceneReady = (i) => READY[i] || (READY[i] = loadScene(i));
function takeScene(i) { const p = sceneReady(i); delete READY[i]; return p; }
/* when a chapter starts: build the next chapter's place, unpack its bodies and send its place to the graphics chip, each in a quiet moment */
function readyNext(i) { const j = i + 1; if (j >= SCENES.length) return; const nx = SCENES[j].place, fresh = !PL[nx];
  if (fresh) work(() => { buildPlace(nx); }); work(() => sceneReady(j)); if (fresh) work(() => warm(renderer, PL[nx].group, camera, scene)); }
/* engine/preload.js warm() shows the place while it waits for the shaders; hidden again at once here, so it never flashes into the chapter being played.
   The shaders were already asked for by then, so nothing is lost. (Better done inside warm() itself: reported.) */
/* at a chapter change: free the graphics memory of the last chapter's people and of places this chapter and the next do not use (engine/preload.js release()).
   Anything still drawn is kept, and a place shown again is simply sent again. */
function letGo(i, gone) { for (const m of gone) release(m, scene);
  const keep = new Set([SCENES[i].place, SCENES[i + 1] && SCENES[i + 1].place]); for (const k in PL) { const P = PL[k]; if (keep.has(k)) { P.released = false; continue; } if (!P.released) { release(P.group, scene); P.released = true; } } }
let EYE_NOW = EYE;
function enterScene(i, specs) {
  const gone = SC ? SC.npcs.map((n) => n.m) : []; clearScene(); for (const k in PL) PL[k].group.visible = false; const S = SCENES[i], P = PL[S.place]; cur = S.place; P.group.visible = true; setEnv(S.env);
  const st = S.start || P.start, mk = (s, talk) => { if (!s.ground) s.ground = P.groundAt(s.x, s.z); const n = Object.assign(s, { talked: false, heard: 0, extra: !talk }); n.m = makeBody(s); n.m.visible = !s.hidden; P.group.add(n.m); n.ctl = n.m.userData.anim; n.m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(n.m); n.h = Math.max(0.9, Math.min(2.1, bb.max.y - (s.ground || 0))); return n; };
  SC = { i, P, walls: S.walls || null, people: specs.people.map((s) => mk(s, true)), extras: specs.extras.map((s) => mk(s, false)), actions: [] }; SC.npcs = SC.people.concat(SC.extras); SC.people.filter((n) => !n.kid).forEach(addMark);
  startLife(i, S, P); SC.actions = ACTIONS[i] ? ACTIONS[i](P) : []; state.x = st.x; state.z = st.z; state.yaw = st.yaw || 0; state.pitch = 0; EYE_NOW = S.adult ? EYE_ADULT : EYE;
  letGo(i, gone); readyNext(i);
}
const byId = (id) => (SC ? SC.people.find((n) => n.id === id) : null);
/* the audit: the children's way out on the night of the fire must not cross the rope, a wall or the fire engine (with a child's half width) */
function kidRoute(st0, P, S) { if (!(st0 >= 40 && st0 < 45)) return []; const W = P.walls.concat(S.walls || []), eng = P.engineBox ? [P.engineBox] : [], out = [], pts = KID_ROUTE.concat([[-5, -5.2]]);
  for (let s = 0; s < pts.length - 1; s++) for (const w of W.concat(eng)) if (segmentHitsWall(pts[s], pts[s + 1], w, 0.2)) out.push(`the children's way out, leg ${s + 1} (${pts[s].join(',')} to ${pts[s + 1].join(',')}), goes through ${w === eng[0] ? 'the fire engine' : 'a wall or the rope [' + w.map((v) => v.toFixed(1)).join(',') + ']'}`);
  return out; }
/* ---------- the crowd's life: the engine's background life (engine/ambient.js, owner's rule 10), as every other game has. The people of a crowd (crowd()) used to play
   one clip each for good and stood like statues (owner, 17 November 2026: "people standing around like zombies"). Now neighbours stand in twos and threes and talk
   or comfort each other, some walk a little and stop, and the rest watch what the scene is about, shifting and looking round. At the burial (mood 'black') the
   scene is sad: fewer people move, slower and quieter, but nobody freezes. Story people, walkers and anyone carrying something keep their own ways. ---------- */
function startLife(i, S, P) {
  const C = SC.extras.filter((n) => n.crowd && !n.walker && !n.hidden && !n.props); SC.life = null; if (!C.length) return;
  const sad = C.some((n) => n.mood === 'black'), keep = SC.people.filter((p) => !p.hidden).map((p) => ({ at: [p.x, p.z], r: 1.4 }));
  const B = { ...P.bounds }; for (const n of C) { B.x0 = Math.min(B.x0, n.x - 3); B.x1 = Math.max(B.x1, n.x + 3); B.z0 = Math.min(B.z0, n.z - 3); B.z1 = Math.max(B.z1, n.z + 3); }   /* the crowd may stand beyond where you walk (the burial field past the rail): its own bounds take in everyone, with room to move */
  const life = createAmbient({ walls: wallsNow(), bounds: B, keepOff: keep, seed: 31 + i * 7, phone: isTouch, mood: sad ? 'sad' : 'lively', place: (q) => { q.m.position.x = q.x; q.m.position.z = q.z; } });
  const idles = sad ? ['Idle', 'Sad1', 'Sad2', 'OldIdle', 'LookAround'] : ['Idle', 'LookAround', 'HeadTurn', 'OldIdle'], react = sad ? ['Nod', 'HeadTurn'] : ['Nod', 'Talk1'], done = new Set();
  let g = 0;
  for (const n of C) { if (done.has(n)) continue; const same = (a, b) => a.bodyId && b.bodyId && a.bodyId.replace(/_lo$/, '') === b.bodyId.replace(/_lo$/, ''), near = C.filter((o) => o !== n && !done.has(o) && !same(o, n) && Math.hypot(o.x - n.x, o.z - n.z) < 2.6)   /* never two copies of one face in a group (engine/faces.js) */.sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, (g % 3 === 2) ? 2 : 1);
    if (near.length && (g % 4) !== 3) { const id = 'g' + g++; for (const o of [n, ...near]) { done.add(o); life.add(o, sad && (g % 2) ? { kind: 'chat', group: id, talks: ['ComfortGive', 'ComfortTake', 'Talk2'], idles, sadIdles: idles } : { kind: 'chat', group: id, idles, sadIdles: idles }); } continue; }   /* two or three neighbours together: talking, or comforting each other at the burial */
    done.add(n); g++;
    if (g % 3 === 0 && !C.some((o) => o !== n && same(o, n) && Math.hypot(o.x - n.x, o.z - n.z) < 9)) life.add(n, { kind: 'wander', walk: 'Walk', area: [n.x - 3, n.z - 3, n.x + 3, n.z + 3], pause: sad ? [6, 12] : [3, 7], speed: sad ? 0.7 : 0.9, idles, sadIdles: idles });   /* a few walk a little and stop */
    else life.add(n, { kind: 'watch', at: n.lookAt || [n.x - Math.sin(n.ry) * 5, n.z - Math.cos(n.ry) * 5], idles, sadIdles: idles, react, every: sad ? [6, 11] : [4, 8] }); }   /* the rest watch what the scene is about */
  life.ready && life.ready(); SC.life = life;
}

/* ---------- a glowing speech mark over each person, and a bubble on the nearest ---------- */
const BUBBLE = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,190,70,0.9)'); g.addColorStop(0.35, 'rgba(255,180,60,0.45)'); g.addColorStop(1, 'rgba(255,170,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f6c45c'; x.strokeStyle = 'rgba(70,45,10,0.85)'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 15, 0, PI * 2); x.fill(); x.stroke(); x.fillStyle = '#fff3d0'; x.beginPath(); x.arc(59, 59, 5, 0, PI * 2); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const TALK_SVG = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12c0 4-4 7-9 7-1.2 0-2.4-.2-3.4-.5L3 20l1.5-4.2C3.6 14.7 3 13.4 3 12c0-4 4-7 9-7s9 3 9 7z"/><circle cx="8" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="16" cy="12" r=".6" fill="currentColor"/></svg>';
const TB = { el: null, v: new THREE.Vector3() };
function addMark(n) { n.mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: BUBBLE, transparent: true, depthWrite: false, fog: false })); n.mark.renderOrder = 5; n.mark.visible = false; scene.add(n.mark); }
const headTop = (n) => { const y = n.m ? realHeadTop(n.m) : null; return y !== null ? y : (n.ground || 0) + n.h - 0.03; };   /* the real top of the head or hat (engine/marks.js), or the old guess */
function bubbleTick(now) {
  const show = state.started && !busy && !frozen && !DIR.on && $('card').hidden;
  for (const n of SC ? SC.people : []) { const m = n.mark; if (!m) continue; if (!show || !n.m.visible) { m.visible = false; continue; } const d = Math.hypot(state.x - n.x, state.z - n.z), k = (0.4 + d * 0.035) * (1 + Math.sin(now * 2 + n.x) * 0.1);
    m.position.set(n.x, markAt(headTop(n), k) + Math.sin(now * 2.4 + n.x) * 0.03, n.z); m.scale.set(k, k, k); m.material.opacity = Math.max(0.6, 1 - d / 20); m.visible = showTalkMark(wantsTalk(n), near === n) && d < 40; }
  if (!TB.el) { TB.el = document.createElement('button'); TB.el.className = 'tbub'; TB.el.hidden = true; document.body.appendChild(TB.el); TB.el.addEventListener('click', (e) => { e.stopPropagation(); if (near && !near.go && !busy) activate(near); }); }
  const on = show && near && !near.go && showTalkBubble(wantsTalk(near)); TB.el.hidden = !on; if (!on) return;
  TB.v.set(near.x, headTop(near) + NEAR_GAP, near.z).project(camera); if (TB.v.z > 1) { TB.el.hidden = true; return; }
  const r = canvas.getBoundingClientRect(); TB.el.style.left = (r.left + (TB.v.x + 1) / 2 * r.width) + 'px'; TB.el.style.top = (r.top + (1 - TB.v.y) / 2 * r.height) + 'px';
  if (TB.el.dataset.label !== near.who) { TB.el.dataset.label = near.who; TB.el.innerHTML = TALK_SVG + '<span class="who"></span>'; TB.el.querySelector('.who').textContent = near.who; TB.el.setAttribute('aria-label', near.label); }
}

/* ---------- interface: toast, the journal, cards, fades, narration, the camera director ---------- */
let toastTimer = 0, EP = 0;   /* EP: starting a chapter bumps it, so timed scenes from an earlier chapter stop themselves */
function toast(msg, ms = 2800) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms); }
const unlocked = [], story = {}, ctr = {};   /* story: what you chose. ctr: counters for the stage you are in */
function showCount() { $('jcount').textContent = unlocked.length; $('jcount').hidden = !unlocked.length; }
function unlock(id, quiet) { if (unlocked.includes(id)) return; unlocked.push(id); showCount(); saveGame(); if (!quiet) { uiSound('page'); toast('Journal: ' + JOURNAL.find((p) => p.id === id).title); } }
function refreshJourney() { const p = JOURNAL.find((q) => q.id === 'journey'); p.simple = ['You finished the story.', ...Object.keys(CHOICE_NAMES).map((k) => story[k] && CHOICE_NAMES[k][story[k]]).filter(Boolean)]; }
function renderJournal(sel) {
  refreshJourney(); const tabs = $('jtabs'); tabs.replaceChildren(); const open = sel || unlocked[unlocked.length - 1];
  JOURNAL.filter((p) => unlocked.includes(p.id)).forEach((p) => { const b = document.createElement('button'); b.className = 'tab' + (p.id === open ? ' on' : ''); b.textContent = p.title; b.onclick = () => renderJournal(p.id); tabs.appendChild(b); });
  const left = JOURNAL.length - unlocked.length; if (left > 0) { const m = document.createElement('button'); m.className = 'tab'; m.disabled = true; m.textContent = left + ' more to find'; tabs.appendChild(m); }
  const page = $('jpage'); page.replaceChildren(); const p = JOURNAL.find((q) => q.id === open);
  if (!p) { const e = document.createElement('p'); e.textContent = 'Your journal is empty. Talk to people to fill it.'; page.appendChild(e); return; }
  const h = document.createElement('h3'); h.textContent = p.title; page.appendChild(h); for (const t of p.simple) { const e = document.createElement('p'); e.textContent = t; page.appendChild(e); }
  const d = document.createElement('details'), s = document.createElement('summary'); s.textContent = 'Dig deeper'; d.appendChild(s); for (const t of p.deeper) { const e = document.createElement('p'); e.textContent = t; d.appendChild(e); } page.appendChild(d);
}
function openJournal(sel) { if (!$('journal').hidden) return; busy = true; keys.clear(); renderJournal(typeof sel === 'string' ? sel : undefined); $('journal').hidden = false; $('jclose').focus(); }
function closeJournal() { if ($('journal').hidden) return; $('journal').hidden = true; busy = panelsOpen(); }
$('jbtn').onclick = () => openJournal(); $('jclose').onclick = closeJournal;
const MENU = { ok: true, url: '../../../menu/' };   /* Always available on the game collection, even if a menu fetch would fail. */
function toMenu() { saveGame(); location.href = MENU.url; }
const CARD = { dismiss: null };
function card(title, paras, btns, { col = false, dismiss } = {}) {
  SV.card(title, paras);   /* read aloud (engine/storyvoice.js) */
  $('ctitle').textContent = title; const b = $('cbody'); b.replaceChildren(); for (const t of paras) { const p = document.createElement('p'); p.textContent = t; b.appendChild(p); }
  const bb = $('cbtns'); bb.replaceChildren(); bb.classList.toggle('col', col); btns.forEach((x, i) => { const el = document.createElement('button'); el.className = 'btn' + (i ? ' ghost' : ''); el.textContent = x.t; el.onclick = x.go; if (x.ok) el.dataset.ok = '1'; bb.appendChild(el); });
  CARD.dismiss = dismiss === undefined ? null : dismiss; $('card').hidden = false; busy = true; keys.clear(); $('talk').hidden = true; const f = bb.querySelector('button'); if (f) f.focus();
}
function hideCard() { SV.stop(); $('card').hidden = true; CARD.dismiss = null; busy = panelsOpen(); }
function chapterFade(title, sub, fn) { if (afterYou(() => chapterFade(title, sub, fn))) return;   /* the Who you are card first (engine/hud.js) */
  chapterChime('open');   /* the bell every chapter title rings (engine/audio.js) */   /* fade to a black title card, change the scene while it is dark, fade back */
  if (QUICK) { fn(); return; } if (fading) return; fading = true; const f = $('fade'); $('fadeT').textContent = title; $('fadeS').textContent = sub;
  playChapterFade(f, fn, () => { fading = false; }, [800, 3200, 3700, 4600], null, null, { hold: () => NARR.hold(), speak: () => NARR.title(title + '. ' + sub), cover: () => { $('card').hidden = true; $('dialogue').hidden = true; } });   /* the voice and the words start together once it is dark (engine/cine.js) */
}
function fadeBlack(on, ms = 900) { const f = $('fade'); f.style.transition = 'opacity ' + (QUICK ? 0 : ms) + 'ms ease'; if (on) { f.hidden = false; $('fadeT').textContent = ''; $('fadeS').textContent = ''; f.classList.remove('txt'); requestAnimationFrame(() => f.classList.add('on')); } else { f.classList.remove('on'); setTimeout(() => { f.hidden = true; f.style.transition = ''; }, QUICK ? 0 : ms + 50); } }
const bars = (on) => document.body.classList.toggle('cine', on);   /* black bars top and bottom, for the scripted moments */
/* ---------- a close look (owner rule 13, engine/lookshot.js through engine/lookkit.js): input held, bars in, the camera eases to the thing,
   it does something with its own sound, a short line or two, then the card or the talk, and the camera eases back. The autoplayer skips it. ---------- */
const LOOKDEV = __DEV__ && new URLSearchParams(location.search).get('look');
const LOOK_SFX = {
  paper: () => LOOK_SOUNDS.paper(),   /* the kit's paper, twice, as the letter comes out and is unfolded */   /* the letter out of its envelope, then unfolded */
  radio: () => { if (sfx('radio_tuning', { vol: 0.8, pan: -0.2 })) return; for (let i = 0; i < 5; i++) noiseHit(1500 + i * 600, 0.6, 0.18, 0.1, -0.2, i * 0.2); tone(880, 880, 0.15, 'square', 0.01, -0.2, 1.3); for (let i = 0; i < 6; i++) tone(170 + (i % 3) * 25, 160, 0.3, 'triangle', 0.012, -0.2, 1.6 + i * 0.32); },   /* the hiss as the dial turns, then a voice you cannot make out yet */
  board: () => [0.4, 1.0, 1.6, 2.2, 2.8, 3.4].forEach((d, i) => { if (!sfx('bell_small', { vol: 0.7, delay: d, pick: i % 2 })) tone(620, 620, 0.25, 'sine', 0.018, 0, d); }),   /* a small bell as each date lights */
  plaque: () => { noiseHit(1200, 0.5, 1.4, 0.03, 0.3, 0.2); for (let i = 0; i < 3; i++) chirp(); },
};
const LOOK = makeLooks({ scene, level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },   /* the view comes back level after a look (engine/lookshot.js) */
  camera, bars, say: (t) => say(t, 2600), freeze: (on) => { frozen = on; }, sounds: LOOK_SFX, quick: () => QUICK && !LOOKDEV, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  eye: () => { const P = PL[cur]; return { x: state.x, y: (P ? P.groundAt(state.x, state.z) : 0) + EYE_NOW, z: state.z, yaw: state.yaw, pitch: state.pitch }; } });
if (LOOKDEV) LOOK.pauseAt = +(new URLSearchParams(location.search).get('k') || 0.5);
/* the letter for Miss Iris, in your hands: folded in three, it opens as you read */
const LETTER_HELD = (() => { const g = new THREE.Group(), tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#2a3a6a'; x.font = 'italic 22px Georgia, serif'; x.fillText('Dear Miss Iris,', 22, 44);
    x.strokeStyle = 'rgba(42,58,106,0.75)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); let px = 22; x.moveTo(px, 82 + i * 26); while (px < 230 - (i === 8 ? 90 : 0)) { px += 6 + Math.random() * 8; x.lineTo(px, 82 + i * 26 + Math.sin(px * 0.4) * 3); } x.stroke(); } return c; })()); tex.colorSpace = THREE.SRGBColorSpace;
  const parts = [0, 1, 2].map((i) => { const geo = new THREE.PlaneGeometry(0.2, 0.0867); const uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, (2 - i + uv.getY(j)) / 3); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); return m; });
  const mid = parts[1], top = new THREE.Group(), bot = new THREE.Group(); g.add(mid); top.position.y = 0.0433; bot.position.y = -0.0433; parts[0].position.y = 0.0433; parts[2].position.y = -0.0433; top.add(parts[0]); bot.add(parts[2]); g.add(top, bot);
  g.userData.open = (k) => { top.rotation.x = -(1 - k) * 3.0; bot.rotation.x = (1 - k) * 3.0; g.rotation.x = -0.35 + k * 0.2; };
  g.position.set(0, -0.12, -0.42); g.visible = false; camera.add(g); return g; })();

let subTimer = 0;
function say(text, ms = 4200) { NARR.speak(text); const el = $('sub'); el.textContent = text; el.classList.toggle('dim', !text); document.body.classList.toggle('subbing', !!text); clearTimeout(subTimer); NARR.after(Math.max(500, ms * TS), () => { el.classList.add('dim'); document.body.classList.remove('subbing'); }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms * TS));
const TICKS = [];
function tween(sec, fn) { const ep = EP; return new Promise((res) => { let t = 0; const d = Math.max(0.05, sec * TS); TICKS.push((dt) => { if (ep !== EP) { res(false); return true; } t += dt; const k = Math.min(1, t / d); fn(k); if (k >= 1) { res(true); return true; } return false; }); }); }
async function run(steps) { const ep = EP; for (const [ms, fn] of steps) { await wait(ms); if (ep !== EP) return false; fn(); } return true; }
/* the camera director: a slow move from one view to another, for the scripted moments. a, b: camera positions; la, lb: what it looks at. */
const DIR = { on: false, t: 0, dur: 1, a: null, b: null, la: null, lb: null, resolve: null }, _v = new THREE.Vector3();
function cut(a, b, la, lb, dur) { return new Promise((res) => { Object.assign(DIR, { on: true, t: 0, dur: Math.max(0.05, dur * TS), a: new THREE.Vector3(...a), b: new THREE.Vector3(...b), la: new THREE.Vector3(...la), lb: new THREE.Vector3(...lb), resolve: res }); }); }
let hideSceneSkip;
function endCut() { DIR.on = false; hideSceneSkip?.(); bars(false); }
function skippableScene(finish, what) {   /* what: the scene's caption lines, shown on the What happened card if it is skipped */
  hideSceneSkip = showCinematicSkip(() => {
    EP++;
    const resolve = DIR.resolve; DIR.resolve = null; resolve?.(false);
    say('', 0); skipWhat(card, what, finish, hideCard);
  });
}

/* ---------- goal, hint, sound button ---------- */
let stage = 0, best = 0, goalText = '', goalTimer = 0, hintTimer = 0;
function showGoal(withControls) { const el = $('goal'); if (el.textContent !== goalText && state.started) uiSound('goal'); el.textContent = goalText; el.classList.remove('folded'); el.setAttribute('aria-expanded', 'true'); clearTimeout(goalTimer); /* Keep the next task visible until the player completes it. */ if (withControls) showHint(); }
function showHint() { $('hint').hidden = false; clearTimeout(hintTimer); hintTimer = setTimeout(() => { $('hint').hidden = true; }, 6000); }
function refreshGoal(quiet) {
  const g = GOALS[stage], targets = TALK_TARGETS[stage] || [];
  const placed = ctr.tidy || 0;
  const item = stage === 21 && TIDY[placed];
  const instruction = item
    ? (ctr.holding ? item.label : 'Pick up the next item from the table') + ' (' + placed + ' of 4)'
    : g ? g(ctr) : '';
  goalText = goalWithCount(instruction, targets.filter((id) => byId(id)?.talked).length, targets.length, ctr);
  if (quiet) { $('goal').textContent = goalText; return; }
  showGoal(true);
}
$('goal').onclick = () => showGoal(true);
function showSound() { const b = $('snd'); b.setAttribute('aria-pressed', AU.on ? 'true' : 'false'); b.setAttribute('aria-label', AU.on ? 'Sound on. Tap to turn off.' : 'Sound off. Tap to turn on.'); $('sndon').style.display = AU.on ? '' : 'none'; $('sndoff').style.display = AU.on ? 'none' : ''; }
$('snd').onclick = () => { setSound(!AU.on); showSound(); }; showSound();

/* ---------- saving: kept in this browser only ---------- */
const SAVE_KEY = 'eventide-save-v1'; let hasSave = false, erasing = false;
function saveGame() { if (erasing) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, unlocked, stage, best, story })); } catch (e) { /* storage may be blocked; the game still plays */ } }
function loadGame() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function applySave(d) {
  if (!d || !Array.isArray(d.unlocked)) return; for (const id of d.unlocked) if (JOURNAL.some((p) => p.id === id) && !unlocked.includes(id)) unlocked.push(id);
  if (d.story && typeof d.story === 'object') Object.assign(story, d.story); stage = Number.isInteger(d.stage) && d.stage in GOALS ? d.stage : 0; best = Number.isInteger(d.best) ? Math.max(d.best, stage) : stage; hasSave = unlocked.length > 1 || stage > 0 || best > 0;
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && state.started) saveGame(); });

/* ---------- talking: one line at a time; "You" lines get their own colour; the x, Escape or a tap outside ends it ---------- */
let step = 0, lines = [], talkFull = false, convoEnd = null, convoForced = false;
const wantsTalk = (n) => !n.extra && !n.kid && !n.talked && n.m.visible && (TALK_TARGETS[stage] || []).includes(n.id);
function activate(t) { if (t.go) t.go(); else startTalk(t); }
function startTalk(n) {
  if (busy || frozen || n.kid) return; talkFull = wantsTalk(n);
  if (talkFull) lines = [...TALK[n.id](story, stage)]; else { const later = (LATER[n.id] || (() => ['...']))(story, stage); lines = [{ who: n.who[0].toUpperCase() + n.who.slice(1), text: later[n.heard++ % later.length] }]; }
  convoForced = false; openConvo(lines, null, n);
}
function convo(ls, onEnd, who) { if (busy && !$('card').hidden) hideCard(); talkFull = false; convoForced = true; openConvo([...ls], onEnd, who || null); }
function openConvo(ls, onEnd, n) { document.body.classList.add('talking'); busy = true; talkWith = n || null; if (n) TC.begin(); lines = ls; convoEnd = onEnd; keys.clear(); step = 0; uiSound('tap'); $('dialogue').hidden = false; $('talk').hidden = true; $('hint').hidden = true; showLine(); }
function showLine() {
  const s = lines[step], me = s.who === 'You' || !!s.choices; if (s.unlock) unlock(s.unlock);
  $('who').textContent = s.who; $('line').textContent = s.text; $('dialogue').classList.toggle('me', me);
  SV.line(s.who, s.text, me);   /* the character's recorded line (engine/storyvoice.js) */
  const box = $('choices'); box.replaceChildren(); $('next').hidden = !!s.choices;
  if (s.choices) { s.choices.forEach((c) => { const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = c.t; b.onclick = () => choose(c); box.appendChild(b); }); box.firstChild.focus(); } else $('next').focus();
  if (talkWith) DC.line(s, { body: talkWith.m, isMe: me, speakers: (who) => (who === talkWith.who ? talkWith.m : (SC?.npcs || []).find((p) => p.who === who && p.m && p.m.visible)?.m ?? null) });   /* the one dialogue model (engine/gesture.js): the gesture fits the line's mood and lasts as long as its voice; they react to yours */
}
function choose(c) { uiSound('tap'); if (c.set) Object.assign(story, c.set); saveGame(); lines.splice(step + 1, 0, ...(c.then || [])); step++; if (step >= lines.length) endTalk(true); else showLine(); }
function nextLine() { uiSound('tap'); step++; if (step >= lines.length) { endTalk(true); return; } showLine(); }
function endTalk(finished) { DC.end();
  SV.stop();
  document.body.classList.remove('talking'); const n = talkWith, cb = convoEnd; talkWith = null; TC.end(); convoEnd = null; $('dialogue').hidden = true; busy = panelsOpen(); if (n && n.ctl) n.ctl.play(null);
  const forced = convoForced; convoForced = false;
  if (finished && n && talkFull) { n.talked = true; saveGame(); onTalked(); } if (cb && (finished || forced)) cb();
}
function leaveTalk() { if (!$('dialogue').hidden) endTalk(false); }
$('next').onclick = nextLine; $('dclose').onclick = leaveTalk; $('talk').onclick = () => { if (near && !busy) activate(near); };
function onTalked() { const t = TALK_TARGETS[stage]; if (t && t.every((id) => { const n = byId(id); return n && n.talked; })) setStage(NEXT_AFTER_TALK[stage]); else refreshGoal(true); }   /* the count goes up */

/* ---------- chapters, stages and the story machine ---------- */
const CH_FIRST = [10, 20, 30, 40, 50, 60, 70], DONE = [14, 23, 33, 46, 54, 63, 75];
const SAFE = { 42: 41, 43: 41 };   /* a saved game never resumes in the middle of a scripted scene */
const chapterOf = (s) => Math.max(0, Math.min(6, Math.floor(s / 10) - 1));
const ON = {};   /* ON[stage]: what happens when a stage begins */
function setStage(s) {
  stage = s; best = Math.max(best, s); for (const k of Object.keys(ctr)) delete ctr[k]; if (SC) for (const n of SC.people) n.talked = false; saveGame(); refreshGoal(); if (ON[s]) ON[s]();
  if (!QUICK && s in CHAPTER_END) nextCard(CHAPTER_END[s], s);
  callBackReturn(s);
}
/* the story's next talk is with someone you already talked to in this chapter: they call you, no walking back (engine/return-talk.js) */
function callBackReturn(s) {
  if (QUICK) return; const id = returningTalker(TALK_TARGETS, s, (i) => byId(i)?.who); if (!id) return;
  callBack({ still: () => stage === s, clear: () => !busy && !frozen && !fading && !panelsOpen() && $('card').hidden && !DIR.on, talk: () => { const n = byId(id); if (!n || !n.m || !n.m.visible || n.talked) return; state.yaw = Math.atan2(-(n.x - state.x), -(n.z - state.z)); state.pitch = 0; startTalk(n); } });
}
function nextCard(i, s) {   /* a finished chapter: offer the next one after a pause on a clear screen, with no "Stay here" (engine/chapter-end.js) */
  const nx = CHAPTERS[i + 1]; if (!nx) return;
  offerNextChapter({ still: () => stage === s, clear: () => !(panelsOpen() || fading || frozen || DIR.on) && $('card').hidden, show: () => { uiSound('goal'); card('Chapter ' + (i + 1) + ' is finished', ['Well done.'], [{ t: 'Next chapter', go: () => { hideCard(); beginChapter(i + 1); } }]); } });
}
function showPlace(text) { const el = $('place'); el.textContent = text || CHAPTERS[chapterOf(stage)].caption; el.hidden = false; el.style.opacity = 1; clearTimeout(showPlace.t); showPlace.t = setTimeout(() => { el.style.opacity = 0; }, 4500); }
function resetTransient() { LOOK.cancel(); LETTER_HELD.visible = false; endSceneWarning(); EP++; frozen = false; HELD_BLANKET.visible = false; endCut(); FX.shake = 0; $('sub').classList.add('dim'); document.body.classList.remove('subbing'); TICKS.length = 0; SIREN = 0; }
async function beginChapter(i, st) {
  if (fading) return; resetTransient(); st = st || CH_FIRST[i]; const C = CHAPTERS[i]; hideCard(); closeJournal(); closeChapters(); $('dialogue').hidden = true; busy = false; talkWith = null;
  if (!modelsReady || !PL[SCENES[i].place]) toast('Loading', 4000); const specs = await takeScene(i);
  const go = () => chapterFade(C.title, C.sub, () => startScene(i, st, specs));
  if (i === 3 && st === 40) sceneWarning(card, {
    title: 'The night of the fire',
    what: ['This chapter tells about the Eventide fire.', 'You watch from far back.'],
    watch: () => { hideCard(); go(); },
    read: () => readWhatHappened(card, { what: ['A fire broke out at the Eventide Home during the night. Firefighters brought people out. The Myers Ward collapsed.'], go: () => { hideCard(); st = 45; go(); } }),
  });
  else go();
}
function startScene(i, st, specs) {
  enterScene(i, specs); state.started = true; const P = SC.P;
  if (P.id === 'slipe') { if (P.dog) P.dog.visible = i <= 1;   /* the yard dog: the daytime chapters before the fire only */ P.night.visible = i === 3; P.ruin.visible = false; P.bus2.visible = false; if (P.fall) P.fall.reset(); wardStill(P); P.myers.group.visible = true; P.fire.setLevel(0); P.lamps.forEach((l) => { l.visible = i === 2 || i === 3; }); wardLights(P, true); }
  if (i === 1) { P.things.forEach((t, k) => { t.visible = true; t.position.set(-13.2 + k * 0.4, 0.81, 2.9); }); if (st >= 22) P.things.forEach((t, k) => placeThing(P, k)); }
  if (i === 3) nightSetup(P, st);
  if (i === 4) P.spray.visible = st >= 54 && story.part === 'flower';
  if (i === 6) P.laid.forEach((o) => { o.visible = st >= 73; });
  setStage(st); showPlace(); unlock('you', true);
}
function chaptersOpen(i) { return i === 0 || best >= DONE[i - 1]; }
let teacherMode = false; try { teacherMode = localStorage.getItem('eventide-teacher') === '1'; } catch (e) { /* ignore */ }
function renderChapters() {
  $('chteacher').setAttribute('aria-pressed', String(teacherMode)); $('chteacher').textContent ='Unlock All'; $('chteachernote').hidden = !teacherMode;
  const ul = $('chlist'); ul.replaceChildren();
  CHAPTERS.forEach((c, i) => { const open = teacherMode || chaptersOpen(i), dn = best >= DONE[i], li = document.createElement('li'), b = document.createElement('button'); b.className = 'chbtn' + (dn ? ' done' : ''); b.disabled = !open || !modelsReady;
    for (const [cls, txt] of [['yr', c.year], ['nm', c.name], ['st', !modelsReady ? 'Loading' : dn ? 'Done' : 'Play']]) { const sp = document.createElement('span'); sp.className = cls; sp.textContent = txt; b.appendChild(sp); }
    b.onclick = () => { $('chapters').hidden = true; busy = false; if (!state.started) startGame(true); beginChapter(i); }; li.appendChild(b); ul.appendChild(li); });
  $('chreset').textContent = 'Restart'; $('chreset').dataset.armed = '';
}
function openChapters() { closeJournal(); busy = true; keys.clear(); renderChapters(); $('chapters').hidden = false; const f = $('chlist').querySelector('button:not(:disabled)'); (f || $('chclose')).focus(); }
function closeChapters() { if ($('chapters').hidden) return; $('chapters').hidden = true; busy = panelsOpen(); if (state.started) canvas.focus(); }
$('chteacher').onclick = () => { teacherMode = !teacherMode; try { localStorage.setItem('eventide-teacher', teacherMode ? '1' : '0'); } catch (e) { /* ignore */ } renderChapters(); $('chteacher').focus(); };
$('chclose').onclick = closeChapters; $('tchap').onclick = openChapters; $('jchap').onclick = openChapters;
function eraseAll() { erasing = true; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } location.reload(); }
$('chreset').onclick = () => { if (!confirm('Restart and erase all saved progress?')) return; eraseAll(); };
function openCredits() { if (state.started) { closeJournal(); busy = true; keys.clear(); } $('credits').hidden = false; $('crclose').focus(); }
function closeCredits() { if ($('credits').hidden) return; $('credits').hidden = true; busy = panelsOpen(); }
$('chcred').onclick = () => { closeChapters(); openCredits(); }; $('crclose').onclick = closeCredits;
function resetCard() { const i = chapterOf(stage);
  card('Reset', ['Start this chapter again, or start the whole story again.'], [{ t: 'Restart "' + CHAPTERS[i].name + '"', go: () => { hideCard(); beginChapter(i); } }, { t: 'Start the whole story again', go: () => card('Start again?', ['This wipes everything, even your journal.'], [{ t: 'Yes, start again', go: eraseAll }, { t: 'No, keep playing', go: hideCard }]) }, { t: 'Cancel', go: hideCard }]); }
$('reset').onclick = () => { if (fading || frozen) return; closeJournal(); resetCard(); };

/* ---------- things to do. ACTIONS[chapter](P) makes that chapter's list. A thing shows as a button when you stand at it. ---------- */
function placeThing(P, k) { const [x, z] = P.beds[TIDY[k].where]; P.things[k].position.set(x, 0.64, z); }
function sortCards(k = 0) {   /* chapter 6: fact, opinion or rumour (engine/quiz.js). Four cards: one of each kind first; the other two stay in the journal. */
  const items = sortItems({ prompt: 'Is this a fact, an opinion or a rumour?', bins: SORT_KINDS.map((t, j) => [j, t]), cards: SORT.map((c) => [c.text, c.kind, c.why]), pick: [0, 1, 5, 3].slice(k) });   /* the shared builder (engine/quiz.js) */
  runQuiz({ title: 'Fact, opinion or rumour?', items, sound: uiSound, fast: QUICK }).then(() => { unlock('facts'); setStage(62); });
}
function timeline(k = 0) {   /* chapter 7: which came next? Three choices at a time, four steps, each answer gives its year (engine/quiz.js orderItems) */
  const items = orderItems(TIMELINE, { from: k, count: 4 });
  runQuiz({ title: 'The story in order', items, sound: uiSound, fast: QUICK }).then(() => setStage(72));
}
/* the looks: what the camera frames, what moves, and the words (a card or a talk keeps only what the picture cannot say) */
async function readLetter(P, then) {   /* the letter comes out folded in three and opens in your hands, Miss Iris watching */
  const ep = EP, I = P.spots.iris; LETTER_HELD.visible = true; LETTER_HELD.userData.open(0);
  await LOOK.look({ id: 'letter', at: [I.x, (I.ground || 0) + 1.35, I.z], dist: 2.1, lift: 0.05, fov: 46, act: 2.6, sound: 'paper', lines: [], reveal: (k) => LETTER_HELD.userData.open(Math.min(1, k * 1.3)) }); if (ep !== EP) return;
  card('A letter for Miss Iris', LETTER, [{ t: 'Finish reading', go: async () => { hideCard(); LETTER_HELD.visible = false; await LOOK.back(); then(); } }]);
}
function radioState(P, k) { const R = P.myers.radio; R.knob.userData.fixed = true; R.aerial.scale.y = 0.45 + 0.55 * Math.min(1, k * 2.5); R.knob.rotation.y = k * 2.4; R.dial.emissiveIntensity = Math.min(1, k * 3) * 0.9; if (R.needle) R.needle.position.x = 0.04 + 0.075 * Math.min(1, k * 1.4); }
async function listenRadio(P) {   /* Miss Iris's radio on its little table: the aerial goes up, the dial lights, the knob turns to the news */
  const ep = EP, R = P.myers.radio, toWorld = (o) => o.getWorldPosition(new THREE.Vector3()); wardStill(P, false); const at = toWorld(R.knob);
  await LOOK.look({ id: 'radio', at: [at.x, at.y + 0.06, at.z], dist: 0.95, lift: 0.18, fov: 42, act: 3.0, sound: 'radio', lines: ['You turn the knob. The dial glows.'],
    reveal: (k) => radioState(P, k) }); if (ep !== EP) return;
  convo(RADIO.map((text) => ({ who: 'The radio', text })).concat([{ who: 'Miss Iris', text: 'Trouble, trouble. Turn it down, child.' }]), async () => { await LOOK.back(); wardStill(P); setStage(31); });
}
async function lookBoard(P) {   /* the story as a line of dates on the board: each lights in turn, then you put the story in order */
  const ep = EP; await LOOK.look({ id: 'board', view: { p: [5.2, 1.55, 8.4], look: [5.2, 1.5, 5.25], fov: 40 }, push: 0.06, act: 3.8, sound: 'board', lines: ['Six dates on one line.'], reveal: (k) => P.boardLit(k) }); if (ep !== EP) return;
  await LOOK.back(); timeline(0);
}
async function readPlaque(P) {   /* the sun finds each line of the real words in turn */
  const ep = EP; await LOOK.look({ id: 'plaque', view: { p: [0, 1.75, 3.7], look: [0, 2.05, 0.45], fov: 36 }, push: 0.08, act: 5.2, line: 2.6, sound: 'plaque', lines: ['DEDICATED TO THE VICTIMS OF THE EVENTIDE HOME FIRE', 'MAY THEIR SOULS REST IN PEACE'], reveal: (k) => P.wordsLit(k) }); if (ep !== EP) return;
  await LOOK.back(); setStage(74);
}
const ACTIONS = {
  0: (P) => [{ label: 'Read the letter to Miss Iris', x: P.spots.iris.x - 0.9, z: P.spots.iris.z, r: 2.4, on: () => stage === 13, look: 'letter', go: () => readLetter(P, () => convo([{ who: 'Miss Iris', text: 'Pauline! I made that dress in 1961.' }], () => setStage(14), byId('iris1'))) }],
  1: (P) => [
    { label: 'Pick up the next thing', x: P.spots.table[0], z: P.spots.table[1], r: 1.9, focus: () => P.things[ctr.tidy || 0], on: () => stage === 21 && !ctr.holding, go: () => { const k = ctr.tidy || 0, it = P.things[k]; ctr.holding = true; pickUpLook(it, { camera, kind: TIDY[k].label, still: () => stage === 21 && ctr.holding && (ctr.tidy || 0) === k, then: () => { it.visible = false; pickUp(0.3); toast(TIDY[k].text, 4000); refreshGoal(true); } }); } },   /* the shared pick-up close-up where it lies, then it is in your hands (engine/story.js) */
    ...TIDY.map((t, k) => ({ label: t.label, x: P.spots[t.where][0], z: P.spots[t.where][1], r: 1.9, on: () => stage === 21 && ctr.holding && (ctr.tidy || 0) === k, go: () => { ctr.holding = false; ctr.tidy = k + 1; P.things[k].visible = true; placeThing(P, k); putDown(0.3); uiSound('goal'); unlock(t.page); refreshGoal(true); if (ctr.tidy >= 4) setStage(22); else toast('Put back: ' + ctr.tidy + ' of 4'); } }))],
  2: (P) => [{ label: 'Listen to the radio', look: 'radio', x: P.spots.radio[0], z: P.spots.radio[1], r: 2.0, on: () => stage === 30, go: () => listenRadio(P) }],
  3: (P) => [
    { label: 'Hold the gate open', x: -1.9, z: -7.7, r: 2.3, on: () => stage === 42, go: () => holdGate(P) },
    { label: 'Take a blanket', x: PILE[0], z: PILE[1], r: 1.5, focus: () => P.pile, on: () => stage === 43 && !ctr.carry && (ctr.blanket || 0) < 3, go: () => { const k = ctr.blanket || 0, it = P.pile.children[2 - k]; ctr.carry = true; pickUpLook(it, { camera, kind: 'blanket', still: () => stage === 43 && ctr.carry && (ctr.blanket || 0) === k, then: () => { HELD_BLANKET.children[0].material = HELD_BLANKET.children[0].material.clone(); HELD_BLANKET.children[0].material.map = it.material.map; HELD_BLANKET.visible = true; pileShow(P); if (!sfx('cloth', { vol: 0.9 })) pickUp(0.1); refreshGoal(true); } }); } },   /* the shared pick-up close-up on the pile (only the first of the three), then a soft lift of cloth */
    ...[0, 1, 2].map((i) => ({ label: 'Wrap the child in a blanket', get x() { return byId('kid' + i).x; }, get z() { return byId('kid' + i).z + 0.75; }, r: 1.5, on: () => stage === 43 && ctr.carry && !byId('kid' + i).blanket, go: () => { const k = ctr.blanket || 0; ctr.carry = false; HELD_BLANKET.visible = false; addBlanket(byId('kid' + i), PILE_COLS[2 - k]); ctr.blanket = k + 1; if (!sfx('cloth', { vol: 0.8, rate: 0.9 })) pickUp(0); uiSound('goal'); refreshGoal(true); if (ctr.blanket >= 3) roofFalls(P); } }))],
  4: (P) => [{ label: 'Stand at the rail', x: P.spots.rail[0], z: P.spots.rail[1], r: 2.6, on: () => stage === 53, go: () => card('At the grave', ['The grave is closed now, with concrete and steel.', 'How will you say goodbye?'], [
    { t: 'Lay a flower', go: () => { story.part = 'flower'; P.spray.visible = true; putDown(0); hideCard(); say('You lay a flower by the rail, for Miss Iris and Miss Dora.'); setStage(54); } },
    { t: 'Sing with the crowd', go: () => { story.part = 'sing'; hideCard(); say('The crowd sings a hymn. You sing too, as Miss Dora taught you.'); setStage(54); } },
    { t: 'Stand quietly', go: () => { story.part = 'quiet'; hideCard(); say('You stand quietly and hold Gran\'s hand.'); setStage(54); } }], { col: true, dismiss: hideCard }) }],
  5: (P) => [{ label: 'Sort the news cards', x: P.spots.table[0], z: P.spots.table[1], r: 2.0, on: () => stage === 61, go: () => sortCards(0) }],
  6: (P) => [
    { label: 'Look at the story board', look: 'board', x: P.spots.board[0], z: P.spots.board[1], r: 2.2, on: () => stage === 71, go: () => lookBoard(P) },
    { label: 'Lay a flower', x: P.spots.plaque[0], z: P.spots.plaque[1], r: 2.4, on: () => stage === 72, go: async () => { const k = ctr.flower || 0; if (k >= 2) return; ctr.flower = k + 1; putDown(0); uiSound('goal'); refreshGoal(true);
      /* a close-up of the flower going down at the foot of the monument, with its line (rule 13); it used to be a caption over whatever was in view,
         still on screen when the plaque look began, which never showed the flowers (review, 12 December 2026) */
      const o = P.laid[k], y0 = o.userData.y0 ??= o.position.y, at = o.getWorldPosition(new THREE.Vector3()), ep = EP;
      await LOOK.look({ id: 'flower', at: [at.x, at.y + 0.2, at.z], dist: 1.5, lift: 0.55, fov: 44, act: 1.4, lines: [k ? 'A flower for Miss Dora, who sang.' : 'A flower for Miss Iris, the dressmaker.'],
        reveal: (t) => { o.visible = t > 0.02; o.position.y = y0 + (1 - Math.min(1, t)) * 0.3; } });
      if (ep !== EP) return; await LOOK.back(); o.visible = true; o.position.y = y0; if (ep === EP && ctr.flower >= 2) setStage(73); } },
    { label: 'Read the words', look: 'plaque', x: P.spots.plaque[0], z: P.spots.plaque[1], r: 2.4, on: () => stage === 73, go: () => readPlaque(P) }],
};
ON[75] = () => { refreshJourney(); if (!QUICK) setTimeout(() => { if (stage === 75) { cue('end'); theEnd(() => card('The End', ['For years the Eventide fire was a line at the bottom of the page.', 'You have read past it. The women of Eventide were people, each with a name and a life.', 'You can read your journey in the Journal.'], [{ t: 'Open my journal', go: () => { hideCard(); openJournal('journey'); } }], { col: true }), { quick: QUICK, still: () => stage === 75 }); } }, 1800); };

/* ---------- chapter 4: the night. Seen from behind the rope, with slow camera moves for the big moments. Nothing you do changes what happened. ---------- */
let SIREN = 0;
function nightSetup(P, st) {
  const after = st >= 44, dawn = st >= 45; P.fire.setLevel(dawn ? 0.08 : after ? 0.4 : 1); if (P.fall) P.fall.reset(); wardStill(P); P.myers.group.visible = !after; P.ruin.visible = after; SIREN = dawn ? 0 : after ? 0.3 : 1;
  for (const id of ['nurse4', 'hyacinth4', 'maude4']) { const n = byId(id); n.m.visible = after && !dawn; if (n.m.visible && id !== 'nurse4') addBlanket(n, id === 'hyacinth4' ? 0x7a3a5a : 0x3e5a7a); }
  [0, 1, 2].forEach((i) => { const n = byId('kid' + i); if (st >= 43) { kidTo(n, -5 - i * 1.25, -5.2); n.m.visible = !dawn; if (after && !dawn) addBlanket(n, PILE_COLS[2 - i]); } });
  P.lamps.forEach((l) => { l.visible = !dawn; }); wardLights(P, !after); pileShow(P, st); HELD_BLANKET.visible = false;
  if (dawn) { for (const n of SC.extras) if (n.z > -4.6 && n.z < 4.6) n.m.visible = false;   /* morning: the neighbours have gone home or stepped back onto the pavement, out of the road */
    state.x = DAWN.x; state.z = DAWN.z; state.yaw = DAWN.yaw; setEnv(ENV.dawn); busPass(P); }
  else if (st === 40) (async () => { const ep = EP; frozen = true; bars(true); skippableScene(() => { endCut(); frozen = false; }, ['Sirens wake you. The sky over the Home is orange.']); say('Sirens wake you. The sky over the Home is orange.', 6500);   /* an opening shot: from the road, in through the gate to the burning ward */
    await cut([0.9, 1.6, -0.9], [0.4, 1.6, -2.4], [2, 3.0, -20], [3, 5.5, -32], 7);   /* through the arch: the open gates, the fire engine, the ward burning (the old shot drifted through the crowd, a head across the lens, and ended on the grey wall; review, 12 December 2026) */ if (ep !== EP) return; endCut(); frozen = false; })();
}
function kidTo(n, x, z) { n.x = x; n.z = z; n.ground = SC.P.groundAt(x, z); n.m.position.set(x, n.ground, z); n.m.userData.ground = n.ground; n.m.rotation.y = 0; }   /* on the pavement, not sunk into it */
/* the children's way out on the night of the fire: down the avenue beside the fire engine, round the end of the rope and out through the open gate. It went straight through
   the rope and the fire engine (owner, 17 November 2026: "the children run through the barrier"); the audit now tests it (KID_ROUTE in the chapter 4 audit). */
const KID_ROUTE = [[-3, -44], [1.4, -34], [1.4, -13], [-1.68, -10.5], [-1.68, -6.05]], KID_RUN = 2.6;   /* metres a second: children running */
async function holdGate(P) {
  if (frozen) return; frozen = true; const ep = EP, kids = [0, 1, 2].map((i) => byId('kid' + i)), path = KID_ROUTE;
  /* two firefighters bring them, as the line says: one runs ahead and stands at the gate to wave them through, one comes down behind the last child */
  const ff = (x, z) => SC.extras.find((e) => Math.hypot(e.x - x, e.z - z) < 0.6), leadFF = ff(1.5, -21.5), backFF = ff(3.0, -26);
  const FF_RUNS = [[leadFF, 3.8, [[1.4, -24], [1.4, -13], [0.9, -10.4], [1.2, -8.2]], [-1.68, -8]], [backFF, 7.4, [[1.4, -34], [1.5, -20.5]], [1.4, -8]]];   /* each stops to the side, out of the line of the shots that follow */
  const run = async (n, pts, face) => { n.walking = true; if (n.ctl.get('Run')) { n.ctl.play('Run'); n.ctl.pace(KID_RUN, 0.6, 1.6); } else walkOn(n, KID_RUN);
    for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1]; n.m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); if (!await tween(Math.hypot(b[0] - a[0], b[1] - a[1]) / KID_RUN, (k) => { n.m.position.x = n.x = a[0] + (b[0] - a[0]) * k; n.m.position.z = n.z = a[1] + (b[1] - a[1]) * k; n.m.userData.ground = n.ground = P.groundAt(n.x, n.z); })) return; }
    n.ctl.play(null); n.walking = false; if (face) n.m.rotation.y = Math.atan2(face[0] - n.x, face[1] - n.z); };
  const ffEnd = () => { for (const [n, , pts, face] of FF_RUNS) if (n) { const e = pts[pts.length - 1]; n.ctl.play(null); n.walking = false; kidTo(n, e[0], e[1]); n.m.rotation.y = Math.atan2(face[0] - e[0], face[1] - e[1]); } };
  const finish = () => {
    ffEnd(); for (const [i, n] of kids.entries()) { n.m.visible = true; n.ctl.play(null); n.walking = false; kidTo(n, -5 - i * 1.25, -5.2); }
    endCut(); state.x = -3.4; state.z = -5.6; state.yaw = 1.2; state.pitch = 0; frozen = false; setStage(43);
  };
  skippableScene(finish, ['You hold the gate. Firefighters lead the children out, one by one.']);
  bars(true); sfx('gate', { vol: 0.9 });   /* the iron gate swung and held */
  const runSteps = setInterval(() => { if (ep !== EP || !frozen) { clearInterval(runSteps); return; } for (const n of kids) if (n.walking) sfx('step_stone', { at: { x: n.x, y: 0, z: n.z }, range: 40, vol: 0.7 }); }, 330);   /* the children's running steps, from where each one is */
  say('You hold the gate. Firefighters lead the children out, one by one.', 7000);   /* the recorded line, on screen and spoken (rule 17); it was only on the skip card */
  (async () => {   /* from the open gate: the children come down the avenue, the fire behind them; then from the pavement as they come through and out.
       The old end of this shot backed into the gate pillar, which filled half the picture for half a minute (review, 12 December 2026) */
    if (!await cut([-2.2, 1.3, -7.4], [-2.3, 1.3, -7.1], [0.6, 1.3, -30], [-0.2, 1.15, -14], 12.4)) return;
    await cut([0.2, 1.45, -3.2], [0.0, 1.45, -3.0], [-2.6, 1.1, -7.6], [-4.4, 1.0, -6.0], 9);
  })();
  for (const [n, at, pts, face] of FF_RUNS) if (n) (async () => { await wait(at * 1000); if (ep === EP) await run(n, pts, face); })();
  await Promise.all(kids.map((n, i) => (async () => { await wait(i * 1100); if (ep !== EP) return; n.m.visible = true; n.walking = true; if (n.ctl.get('Run')) { n.ctl.play('Run'); n.ctl.pace(KID_RUN, 0.6, 1.6); } else walkOn(n, KID_RUN); const end = [-5 - i * 1.25, -5.2], pts = path.concat([end]);   /* they run (owner, 17 November 2026: "the children aren't running, they are walking") */
    for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1]; n.m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); await tween(Math.hypot(b[0] - a[0], b[1] - a[1]) / KID_RUN, (k) => { n.m.position.x = n.x = a[0] + (b[0] - a[0]) * k; n.m.position.z = n.z = a[1] + (b[1] - a[1]) * k; n.m.userData.ground = n.ground = P.groundAt(n.x, n.z); }); if (ep !== EP) return; }
    n.ctl.play(null); n.walking = false; kidTo(n, end[0], end[1]); })()));
  if (ep === EP) finish();
}
/* the Myers Ward falls: the roof caves in, then the walls break into panels and fall inward from the middle out, with burnt timbers and zinc
   tumbling and smoke rising (engine/collapse.js). It is made once and put back by nightSetup when the chapter is played again. */
/* the warm lights in the ward's front windows hang in the lamp group, so they go out by hand when the ward falls */
function wardLights(P, on) { for (const l of P.lamps) l.traverse((w) => { if (w.userData.win) w.visible = on; }); }
function wardFall(P) { const M = P.myers; wardLights(P, false); wardStill(P, false);   /* the real ward, in its loose pieces, takes the merged copy's place for the fall */
  return P.fall || (P.fall = collapse(M.real || M.group, { floorAt: (x, z) => (Math.abs(x) < M.L / 2 && z > M.Z1 && z < M.VZ) ? M.F1 : 0, from: 'centre', spread: 3.0, roofTime: 1.5,
    onImpact: (k) => { FX.shake = Math.max(FX.shake, 0.45 * k); if (AU.ctx && AU.on && AU.ctx.state === 'running') noiseHit(110 + Math.random() * 60, 0.7, 1.1, 0.18 * k, (Math.random() - 0.5) * 0.6); } })); }
async function roofFalls(P) {
  frozen = true; const ep = EP; let said = false; bars(true); SIREN = 0.3; say('The old ward cannot stand. The roof falls in.', 6000); sfx('buildings_fall', { vol: 0.6, delay: 1.2 });   /* under the engine's timbers and crash, as the roof goes in */
  const showAftermath = () => {
    P.myers.group.visible = false; P.ruin.visible = true; FX.shake = 0;   /* the cut to the road hides the change to the ruin seen at dawn */
    for (const id of ['nurse4', 'hyacinth4', 'maude4']) { const n = byId(id); n.m.visible = true; if (id !== 'nurse4') addBlanket(n, id === 'hyacinth4' ? 0x7a3a5a : 0x3e5a7a); }
  };
  const finish = () => {
    endCut(); state.x = 4.5; state.z = -2.6; state.yaw = -1.15; state.pitch = 0; if (!said) say('Some of the ladies got out. They wait by the road in blankets.', 5200); frozen = false; setStage(44);
  };
  let aftermathShown = false;
  const reveal = () => { if (!aftermathShown) { aftermathShown = true; wardLights(P, false); showAftermath(); } };
  skippableScene(() => { reveal(); finish(); }, ['The old ward cannot stand. The roof falls in.', 'Some of the ladies got out. They wait by the road in blankets.']);
  cut([-1.0, 1.4, -8.6], [-1.6, 1.5, -8.2], [8, 6, -34], [10, 3, -36], 8);   /* from the rope: one long look up the avenue */
  await wait(1500); if (ep !== EP) return; FX.shake = 0.3; const F = wardFall(P); F.start();
  TICKS.push((dt) => { if (ep !== EP) return true; F.tick(dt / TS); FX.shake *= 0.95; return F.done; });
  await tween(5.5, (k) => { P.fire.setLevel(1 - 0.6 * k); P.fire.burst(k); }); if (ep !== EP) return;
  sadOnce(); await wait(3600); if (ep !== EP) return;
  reveal();
  said = true; say('Some of the ladies got out. They wait by the road in blankets.', 5200);   /* the words with the picture they describe, not after it */
  await cut([6.6, 1.4, -2.6], [7.6, 1.35, -3.2], [10.6, 1.15, -5.2], [10.8, 1.1, -5.2], 5.2); if (ep !== EP) return;   /* then down to the road: two of your friends, safe, near enough to see the blankets (they were small and far; review, 12 December 2026) */
  finish();
}
ON[45] = () => { endSceneWarning(); const P = SC.P; if (envNow === ENV.dawn) return; (async () => { const ep = EP; frozen = true; fadeBlack(true, 900); await wait(1300); if (ep !== EP) return; nightSetup(P, 45); skippableScene(() => { endCut(); frozen = false; }, ['Morning. Smoke hangs over Slipe Pen Road.']); state.x = DAWN.x; state.z = DAWN.z; state.yaw = DAWN.yaw; fadeBlack(false, 1400); bars(true); sadOnce(); say('Morning. Smoke hangs over Slipe Pen Road.', 6000);
  await cut([-14, 1.6, 2.5], [-4, 1.5, -1.5], [20, 2, -1], [12, 9, -34], 7);   /* down the road, then up to the smoke over the Home (it ended below the trees, where no smoke showed; review, 12 December 2026) */ if (ep !== EP) return; endCut(); frozen = false; })(); };   /* the bus goes by, as it did that morning (Gleaner, 2020) */
const DAWN = { x: -9, z: -5.4, yaw: -1.1 };   /* where you stand at dawn: on the pavement, out of the road */
/* the bus at dawn drives along its lane (P.vehicles) at about 28 km/h, and stops and waits while anyone, you included, is in the road just ahead of it or beside it */
function busWaits(V, x) { const near = (px, pz) => Math.abs(pz - V.path[0][1]) < V.half + 0.9 && px > x - V.len - 0.5 && px < x + V.len + 4.5; return near(state.x, state.z) || SC.npcs.some((n) => n.m.visible && near(n.x, n.z)); }
function busPass(P) { const V = P.vehicles[0], b = V.obj, ep = EP; b.visible = true; b.position.x = V.path[0][0]; V.waited = 0;
  TICKS.push((dt) => { if (ep !== EP || !b.visible) return true; if (busWaits(V, b.position.x)) V.waited += dt; else b.position.x += 7.8 * dt / TS; if (b.position.x >= V.path[1][0]) { b.visible = false; return true; } return false; }); }
/* while it moves, the bus is solid: you cannot walk into it */
function busWall() { const P = SC && SC.P, V = P && P.vehicles && P.vehicles[0]; if (!V || !V.obj.visible) return null; const x = V.obj.position.x, z = V.path[0][1]; return [x - V.len, z - V.half, x + V.len, z + V.half]; }
ON[54] = () => { if (QUICK || !SC || SC.i !== 4) return; (async () => { const ep = EP; frozen = true; bars(true); skippableScene(() => { endCut(); frozen = false; }); await cut([state.x, EYE, state.z], [0, 4.5, 9], [0, 0.6, -2], [0, 0.6, -2], 6); if (ep !== EP) return; await wait(1200); if (ep !== EP) return; endCut(); frozen = false; })(); };   /* a slow rise over the grave and the crowd */

/* ---------- the helper arrow: stand still or stall for a while and the goal pops open and a gold arrow shows the way ---------- */
const NUDGE = { goal: '', since: 0, still: 0, lx: 0, lz: 0, on: false }, _nv = new THREE.Vector3();
function nudgeTarget() {
  if (!SC) return null; let t = null, bd = 1e9;
  // An unfinished story conversation takes precedence over an optional action.
  for (const n of SC.people) if (wantsTalk(n)) { const d = Math.hypot(state.x - n.x, state.z - n.z); if (d < bd) { bd = d; t = [n.x, n.z]; } }
  if (!t) { const a = SC.actions.find((x) => x.on()); if (a) t = [a.x, a.z]; }
  if (t && cur === 'slipe' && SC.i !== 3) { if (state.z > -6.4 && t[1] < -7.6) return [0, -7.4];   /* from the road, the way in is through the gate */
    if (t[0] > 5.9 && SC.P.groundAt(state.x, state.z) < 0.3) return [4.2, -38]; }   /* and the way onto the veranda is up the steps */
  return t;
}
function nudgeTick(now) {
  const el = $('nudge'); if (!el) return; const quiet = state.started && !busy && !frozen && !DIR.on && $('dialogue').hidden && $('card').hidden && $('place').style.opacity !== '1' && !document.body.classList.contains('subbing') && goalText && !fading;
  if (goalText !== NUDGE.goal) { NUDGE.goal = goalText; NUDGE.since = now; NUDGE.on = false; }
  if (Math.hypot(state.x - NUDGE.lx, state.z - NUDGE.lz) > 0.6) { NUDGE.lx = state.x; NUDGE.lz = state.z; NUDGE.still = now; }
  if (!quiet) { NUDGE.since = now; NUDGE.on = false; } /* Never display guidance over a panel or dialogue. */
  const tgt = quiet ? nudgeTarget() : null;
  if (!NUDGE.on && quiet && tgt && Math.hypot(state.x - tgt[0], state.z - tgt[1]) >= 1.6 && now - NUDGE.since >= 2500) { NUDGE.on = true; showGoal(); const g = $('goal'); g.classList.remove('nudge'); void g.offsetWidth; g.classList.add('nudge'); }
  if (NUDGE.on && tgt && Math.hypot(state.x - tgt[0], state.z - tgt[1]) < 1.6) NUDGE.on = false; /* Hide while the player is close enough to interact. */
  el.hidden = true; if (!GUIDE) GUIDE = createGuide({ scene, camera, ground: (x, z) => (PL[cur] ? PL[cur].groundAt(x, z) : 0) });
  if (!NUDGE.on || !tgt) { GUIDE.hide(now); return; }
  GUIDE.point(now, { x: tgt[0], z: tgt[1] });   /* a gold arrow on the ground points the way, a gold ring marks the place */
}
let GUIDE = null;

/* ---------- sound: each chapter has its own quiet mix. All sound is made in code (engine/audio.js). No cries are ever played. ---------- */
let auNext = 0, onceAt = 6, sirenAt = 0;
/* 22 November 2026: the levels were multiplied by 0.4 here, so every place sat at 0.01 to 0.04 and was almost silent. Now each place is in the
   shared range (engine/audio.js BED_RANGE) with no extra scale: the avenue by day with far traffic; the ward; dusk with the first crickets;
   the night of the fire with the crowd behind the rope, the fire's low roar (room, with the fire's level), crickets and a far siren; the burial;
   the Golden Age Home; the monument today. Talk lowers every bed. */
const pick = (...f) => () => f[(Math.random() * f.length) | 0]();
const SOUNDSCAPE = [{ wind: 0.06, crowd: 0.08, traffic: 0.07, once: pick(chirp, chirp, carFar, dogFar) }, { room: 0.12, crowd: 0.04, once: chirp }, { wind: 0.06, crowd: 0.05, traffic: 0.04, cricket: 0.05, once: pick(chirp, dogFar) },
  { wind: 0.07, crowd: 0.14, room: 0.12, cricket: 0.03, once: pick(owl, dogFar) }, { wind: 0.06, crowd: 0.12, once: chirp }, { wind: 0.06, crowd: 0.05, once: chirp }, { wind: 0.06, crowd: 0.05, traffic: 0.06, once: pick(chirp, chirp, carFar) }];
if (__DEV__ && new URLSearchParams(location.search).get('test') === 'beds') bedTest(Object.fromEntries(SOUNDSCAPE.map((S, i) => ['chapter ' + (i + 1), S])));   /* ?test=beds : each chapter's bed levels against the shared range */
let SAD_EP = -1; const sadOnce = () => { if (SAD_EP === EP) return; SAD_EP = EP; cue('sad'); };   /* the sad phrase once in the night chapter: at the quiet after the fall, or at dawn when the night was skipped */
const FOOT = { slipe: 'stone', ward: 'wood', park80: 'grass', golden: 'grass', monument: 'stone' };
/* the bus's engine: idling at the stop in chapter 1, and passing at dawn in chapter 4, louder the nearer you are (kit bus_idle, a school bus stand-in) */
let busLoop = null, busBase = 1;
function busHum(k) {
  const P = SC && SC.P, V = P && P.vehicles && P.vehicles[0]; let at = null;
  if (V && V.obj.visible) at = [V.obj.position.x, V.path[0][1]]; else if (SC && SC.i === 0) at = [-37, 2.3];
  const want = at && k ? k * 0.3 * Math.max(0, 1 - Math.hypot(at[0] - state.x, at[1] - state.z) / 35) : 0;
  if (!busLoop && want > 0.01) { busLoop = sfxLoop('bus_idle', { vol: 1 }); if (busLoop) { busBase = busLoop.gain.gain.value; busLoop.gain.gain.value = 0; } }
  if (busLoop) { busLoop.gain.gain.setTargetAtTime(busBase * want, AU.ctx.currentTime, 0.3); if (want < 0.005 && busLoop.idle > 40) { busLoop.stop(); busLoop = null; } else if (busLoop) busLoop.idle = want < 0.005 ? (busLoop.idle || 0) + 1 : 0; }
}
function audioTick(t) {
  if (!AU.ctx || t < auNext || !SC) return; auNext = t + 0.1; const S = SOUNDSCAPE[SC.i] || {};
  const fl = SC.i === 3 && SC.P.fire ? SC.P.fire.level : 0;
  mixBeds(SC.i === 3 ? { ...S, room: (S.room || 0) * fl, crowd: S.crowd * (0.4 + 0.6 * fl) } : S, { duck: !!talkWith });   /* the fire's roar and the crowd follow the fire; quieter at dawn */
  const live = AU.on && state.started && AU.ctx.state === 'running', dk = talkWith ? 0.4 : 1;
  bedLoop('place-fire', 'fire_loop', live ? Math.min(1, fl * 1.6) * 0.7 * dk : 0, 0.5);   /* the kit's fire under the roar and crackle of the burning ward */
  bedLoop('place-birds', 'birds_day', live && (SC.i === 0 || SC.i === 5 || SC.i === 6) ? 0.18 * dk : 0, 0.8);   /* day birds in the street, the garden and the park */
  busHum(live ? dk : 0);
  if (!AU.on || !state.started || AU.ctx.state !== 'running') return;
  if (fl > 0.2 && Math.random() < fl * 0.5 && AU.crack) { try { crackle(); } catch (e) { /* no crackle sound yet */ } }
  if (SC.i === 3 && SIREN > 0 && t > sirenAt) { sirenAt = t + 2.4; tone(620, 880, 1.1, 'sine', 0.035 * SIREN, -0.4); tone(880, 620, 1.1, 'sine', 0.035 * SIREN, -0.4, 1.15); }   /* a far-off siren */
  if (t > onceAt) { onceAt = t + 6 + Math.random() * 6; if (S.once) S.once(); }
}

/* ---------- loading and starting ---------- */
{ const d = loadGame(), again = freshStart(d); applySave(again ? { ...d, stage: 0, story: {}, talked: [], flow: null, laneCleared: false } : d); if (again) hasSave = false; }   /* left from the end screen: the story starts again, the journal pages and the chapters stay (engine/exit.js) */
holdCars(true);   /* the real car (0.8 MB) waits until Start is ready: the places are built with the code-made car, swapped for the real one as it arrives (engine/carmodels.js, 7 December 2026) */
{ let done = 0; const tick = () => { done++; $('bar').style.width = (done / 3 * 100) + '%'; };
  const P = buildPlace('slipe'); P.group.visible = true; cur = 'slipe'; setEnv(ENV.day); tick();   /* the gate and the avenue, as a backdrop for the title card */
  const first = hasSave && stage >= 10 ? chapterOf(stage) : 0;
  model('anims').then((an) => { loadClips(an); tick(); return sceneReady(first); }).then(() => { modelsReady = true; releaseCars(); laterClips(1); $('start').disabled = false; $('start').textContent = hasSave ? 'Continue' : 'Start'; $('tchap').hidden = false; $('loadnote').textContent = ''; $('savenote').hidden = !hasSave; tick(); if (__DEV__) devViews(); }); }
function startGame(quiet) {
  if (GO) return; GO = true; audioInit(); $('title').hidden = true; $('hud').hidden = false; unlock('you', true); showCount(); onceWhenClear('eventide-you', () => card('Who you are', ["You are a child who lives near Slipe Pen Road, in Kingston.", "You and Gran are fictional. The Home and the fire are real."], [{ t: 'Begin', go: hideCard }]));   /* who you are, once per device (owner, 21 November 2026) */
  liveHint($('hint'), 'Left thumb walks. Drag to look. Tap a person to talk.', 'W A S D to walk, Shift to hurry. Drag to look. Space or Enter to talk or use.');   /* touch or key words, following what the player uses (engine/device.js) */ showHint(); canvas.focus(); if (!quiet) cue('begin');
}
let GO = false;
$('start').onclick = () => { const res = hasSave && stage >= 10; startGame(); beginChapter(res ? chapterOf(stage) : 0, res ? (SAFE[stage] || stage) : 10); };

/* ---------- the frame loop ---------- */
let stepT = 0, frameN = 0;
function update(dt, now) {
  if (talkWith && TC.on) TC.step(state, camera.position, speakerHead(talkWith), dt);   /* engine/talk-cam.js */
  if (DIR.on) { DIR.t += dt; if (DIR.t >= DIR.dur && DIR.resolve) { const r = DIR.resolve; DIR.resolve = null; r(true); } }
  if (!SC) return; const P = SC.P, gran = SC.i === 0 && byId('gran1');
  if (state.started && !busy && !frozen && !DIR.on) {
    if (keys.has('arrowleft')) state.yaw += 1.8 * dt; if (keys.has('arrowright')) state.yaw -= 1.8 * dt;
    let f = stick.id !== null ? -stick.dy : 0, r = stick.id !== null ? stick.dx : 0;
    if (keys.has('w') || keys.has('arrowup')) f += 1; if (keys.has('s') || keys.has('arrowdown')) f -= 1; if (keys.has('d')) r += 1; if (keys.has('a')) r -= 1; const len = Math.hypot(f, r);
    if (len > 0.05) {
      const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw), dx = (fx * f - fz * r) / len, dz = (fz * f + fx * r) / len;
      const hurry = keys.has('shift'), sp = guidedSpeed([gran], state, dx, dz, hurry ? 3.6 : 2.3) * Math.min(1, len);
      [state.x, state.z] = clampPos(state.x + dx * sp * dt, state.z + dz * sp * dt);
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.35; stepSound(P.groundAt(state.x, state.z) > 0.3 ? 'wood' : groundStep(FOOT[cur], state.x, state.z)); }
    }
  }
  for (const n of SC.extras) if (n.walker && n.m.visible) walkTick(n, dt);
  if (gran) granTick(gran, dt);
  for (const n of SC.people) if (!n.kid && n.m.visible && !n.walking) { const d = Math.hypot(state.x - n.x, state.z - n.z); if ((d < 3.4 && !DIR.on) || talkWith === n) { const want = Math.atan2(state.x - n.x, state.z - n.z); let e = want - n.m.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); n.m.rotation.y += e * Math.min(1, dt * 4); } }
  near = null; if (state.started && !busy && !frozen && !DIR.on) { let b = 2.6; for (const n of SC.people) { if (n.kid || !n.m.visible) continue; const d = Math.hypot(state.x - n.x, state.z - n.z); if (d < b) { b = d; near = n; } } for (const a of SC.actions) if (a.on() && Math.hypot(state.x - a.x, state.z - a.z) < a.r) near = a; }
  const tb = $('talk'); tb.hidden = !(near && near.go); if (near && near.go) tb.textContent = near.label;
  autoLook(state, camera, scene, $('talk'), near?.go && ((near.look || near.focus) ? near : { ...near, manual: true }), near && (near.id || near.label), near && [near.x, near.z]);
  if (SC.life) SC.life.tick(dt, { px: state.x, pz: state.z, story: SC.people.filter((n) => n.m.visible), talking: talkWith, view: { x: state.x, z: state.z, yaw: state.yaw } });   /* the crowd: engine/ambient.js moves, animates and grounds the people it owns */
  for (const n of SC.npcs) if (n.m.visible && n.ctl && !n.amb) {
    n.ctl.mx.update(dt);
    n.ctl.tick(dt);
    if (n.blanket) n.blanket.userData.fit();
    else if (n.m.userData.grips) gripTick(n.m);
  }
  const even = (frameN++ & 1) === 0; for (const n of SC.npcs) if (n.m.visible && !n.amb && (even || n.walker || n.walking)) groundFeet(n.m);   /* people on the move every frame, so their feet stay planted without a bob */
  if (P.fire && P.night.visible) P.fire.tick(dt, (now || 0) / 1000, sceneIsCalm());
  if (P.dog && P.dog.visible) P.dog.userData.tick((now || 0) / 1000, dt);
  for (let i = TICKS.length - 1; i >= 0; i--) if (TICKS[i](dt)) TICKS.splice(i, 1);
  if (now !== undefined) { audioTick(now / 1000); bubbleTick(now / 1000); stickUI(); nudgeTick(now); }
}
/* start the looping walk, with the legs paced to the walking speed so the feet do not slide (the clip covers about 1.3 m a second) */
function walkOn(n, sp) { const a = n.ctl.get('Walk'); if (!a) return; a.timeScale = Math.max(0.55, Math.min(1.8, (sp || n.speed || 1.1) / (1.3 * (n.scale || 1))));   /* a smaller body takes shorter steps */ if (n.ctl.cur !== a) n.ctl.play('Walk'); }
/* a stroller: walk to one end of the path, wait a moment, walk back */
function walkTick(n, dt) {
  if (n.wait > 0) { n.wait -= dt; if (n.wait <= 0) walkOn(n); return; } const [tx, tz] = n.path[n.leg], dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
  const px = state.x - n.x, pz = state.z - n.z; if (Math.hypot(px, pz) < 1.2 && px * dx + pz * dz > 0) { if (n.ctl.cur === n.ctl.get('Walk')) n.ctl.play(null); return; }   /* the player is in the way: stop and let them pass */
  for (const o of SC.npcs) if (o !== n && o.m.visible && o.walking && !o.walker) { const ox = o.x - n.x, oz = o.z - n.z, od = Math.hypot(ox, oz); if (od < 0.9 && ox * dx + oz * dz > 0.3 * od * d) { if (n.ctl.cur === n.ctl.get('Walk')) n.ctl.play(null); return; } }   /* someone moving just ahead (Gran following you): wait for them. Not other strollers: each has its own lane, checked by the audit, so they pass side by side */
  if (d < 0.2) { n.leg = 1 - n.leg; n.wait = 2 + Math.random() * 4; n.ctl.play(null); return; } const sp = (n.speed || 1.1) * (n.scale || 1); if (n.ctl.cur !== n.ctl.get('Walk')) walkOn(n, sp); n.x += dx / d * sp * dt; n.z += dz / d * sp * dt; n.m.position.x = n.x; n.m.position.z = n.z; n.m.userData.ground = n.ground; n.m.rotation.y = Math.atan2(dx, dz);   /* height is left to groundFeet, which plants the feet; setting it here too made the body flicker between two heights */
}
/* Gran leads from the bus stop, across the road and through the gate. */
const GRAN_PATH = [[-25.2, 4.7], [-22.6, 3.1], [-17, 1.6], [-8.5, .5], [-4, -.3], [.05, -1.5], [.05, -7], [.05, -9]];
const GRAN_LEAD = { ahead: 2.1, side: 0, space: .95, wait: 3.2, resume: 2.5, maxSpeed: 1.05, run: false, wave: false, keepAhead: true };
const inWallR = (W, x, z, r) => W.some((w) => x > w[0] - r && x < w[2] + r && z > w[1] - r && z < w[3] + r);
function followWorld() { const P = PL[cur], b = P.bounds, W = wallsNow(); return { px: state.x, pz: state.z, blocked: (x, z, r = 0.22) => x < b.x0 + r || x > b.x1 - r || z < b.z0 + r || z > b.z1 - r || inWallR(W, x, z, r * 0.8), walls: W, bounds: b, others: SC.npcs.filter((o) => o.m && o.m.visible), talking: talkWith, view: { x: state.x, z: state.z, yaw: state.yaw },
  place: (n) => { n.ground = P.groundAt(n.x, n.z); n.m.position.x = n.x; n.m.position.z = n.z; n.m.userData.ground = n.ground; } }; }   /* height is left to groundFeet, which plants the feet */
function granTick(n, dt) { const on = stage >= 11 && stage <= 13 && !DIR.on; if (on && !n.fol) lead(n, GRAN_PATH, GRAN_LEAD); else if (!on && n.fol) stopFollow(n); if (n.fol) followTick(n, dt, followWorld()); }
let last = performance.now(), fixedCam = null;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000); last = t; update(dt, t);
  if (fixedCam) { camera.position.set(...fixedCam.p); camera.lookAt(...fixedCam.t); }
  else if (LOOK.tick(dt)) { /* a close look drives the camera */ }
  else if (DIR.on) { const k = ease(Math.min(1, DIR.t / DIR.dur)); camera.position.lerpVectors(DIR.a, DIR.b, k); _v.lerpVectors(DIR.la, DIR.lb, k); camera.lookAt(_v); }
  else if (!SC) { const s = t / 1000; camera.position.set(0.3 + Math.sin(s * 0.1) * 0.8, 1.7, 2.6); camera.rotation.set(0.16, Math.sin(s * 0.07) * 0.05, 0, 'YXZ'); }
  else { const P = PL[cur]; camera.position.set(state.x, TC.eye((P ? P.groundAt(state.x, state.z) : 0) + EYE_NOW, talkWith && TC.on ? speakerHead(talkWith) : null), state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ'); }
  if (!sceneIsCalm() && FX.shake > 0) { const k = FX.shake; camera.position.x += (Math.random() - 0.5) * k * 0.06; camera.position.y += (Math.random() - 0.5) * k * 0.06; camera.rotation.z += (Math.random() - 0.5) * k * 0.02; }
  sun.target.position.set(camera.position.x, 0, camera.position.z); sun.position.copy(sun.target.position).addScaledVector(sunDir, 110); SH.follow(camera, sunDir);
  sky.dome.position.copy(camera.position); sky.stars.position.copy(camera.position); sky.moon.position.set(camera.position.x - 190, camera.position.y + 230, camera.position.z - 380);
  if (!NORENDER) renderFramed(renderer, scene, camera, document.body.classList.contains('cine'));
}
const NORENDER = __DEV__ && /[?&]auto=/.test(location.search);   /* the scripted playthrough does not need pictures */
requestAnimationFrame(frame);

/* ---------- tests: dev builds only (node tools/build.mjs eventide --dev). See docs/TESTING.md and docs/games/eventide.md. ---------- */
function devViews() {
  /* the standard checks adapter (engine/checks.js, docs/TESTING.md section 7): ?test=all runs every shared check, and review tools drive the game through it */
  const chOf = (st) => { let c = 0; CH_FIRST.forEach((f, k) => { if (st >= f) c = k; }); return c; };
  const blockedHere = (x, z, r = 0.22) => { const b = PL[cur].bounds; return x < b.x0 + r || x > b.x1 - r || z < b.z0 + r || z > b.z1 - r || inWallR(wallsNow(), x, z, r); };
  const standBy = (n) => { const at = standSpot(n, blockedHere, SC.npcs.filter((o) => o.m.visible)); if (at) { [state.x, state.z] = at; state.yaw = Math.atan2(state.x - n.x, state.z - n.z); state.pitch = 0; } };
  const clear = async () => { for (let i = 0; i < 15 && !$('card').hidden; i++) { hideCard(); await new Promise((r) => setTimeout(r, 60)); } };
  wireChecks({
    chapters: () => CHAPTERS.map((c, i) => ({ name: c.name, first: CH_FIRST[i] })),
    openChapter: async (i) => { startGame(true); await beginChapter(i); await clear(); },
    steps: () => Object.keys(GOALS).map(Number),
    step: () => stage,
    goStep: async (st) => { startGame(true); await beginChapter(chOf(st), st); resetTransient(); await clear(); },
    people: () => (SC ? SC.people.filter((n) => !n.kid).map((n) => ({ id: n.id, name: n.who, body: n.look || n.id, hat: null, colours: {} })) : []),
    places: () => [...new Set(SCENES.map((c) => c.place))],
    goPlace: async (id) => { const i = SCENES.findIndex((c) => c.place === id); startGame(true); await beginChapter(i); resetTransient(); await clear(); },
    place: () => cur,
    targets: () => (SC ? [...SC.people.filter((n) => wantsTalk(n)).map((n) => ({ kind: 'talk', id: n.id, x: n.x, z: n.z })), ...SC.actions.filter((a) => a.on()).map((a) => ({ kind: 'use', id: a.label, x: a.x, z: a.z }))] : []),
    camera: () => camera,
    talks: () => (SC ? SC.people.filter((n) => wantsTalk(n)).map((n) => n.id) : []),
    talkTo: async (id) => { const n = byId(id); if (!n) return; standBy(n); update(0.016, performance.now()); startTalk(n); update(0.05, performance.now()); await new Promise((r) => setTimeout(r, 200)); if (!$('dialogue').hidden) leaveTalk(); },
    /* review tools: do what the story asks next, as a player would; null while the game is busy or nothing waits */
    next: () => { if (!SC || busy || frozen || fading || DIR.on || !$('card').hidden || !$('dialogue').hidden) return null;
      const a = SC.actions.find((x) => x.on()); if (a) { state.x = a.x; state.z = a.z; update(0.016, performance.now()); a.go(); return 'use ' + a.label; }
      const n = SC.people.find((p) => wantsTalk(p)); if (n) { standBy(n); update(0.016, performance.now()); startTalk(n); return 'talk ' + n.id; }
      return null; },
    busy: () => !SC || busy || frozen || fading || DIR.on || quizOpen() || document.body.classList.contains('look-on'),
    chapterDone: (i) => stage >= DONE[i],
    journal: () => ({ pages: JOURNAL.map((p) => ({ id: p.id, title: p.title, text: [p.body, p.deeper].flat().filter(Boolean).join(' ') })), unlocks: [], refs: [], speakers: [] }),
    renderer: () => renderer, scene: () => scene,
  }, {});
  { const q = new URLSearchParams(location.search); if (LOOKDEV) (async () => {   /* ?look=<letter|radio|board|plaque>&at=<chapter>,<stage>&k=0.5 : plays that look and holds it part way ("LOOK <id>" in the title) */
    const [ch, st] = (q.get('at') || '0,10').split(',').map(Number); startGame(true); await beginChapter(ch, st); resetTransient(); for (let i = 0; i < 15; i++) { if (!$('card').hidden) hideCard(); await new Promise((r) => setTimeout(r, 100)); }
    const a = SC.actions.find((x) => x.look === LOOKDEV); if (!a) { document.title = 'LOOK none'; return; } state.x = a.x; state.z = a.z; LOOK.id = LOOKDEV; a.go(); })(); }
  const q = new URLSearchParams(location.search), shot = q.get('shot'), errs = [], out = (title, linesOut) => { const el = $('autolog'); if (el) el.textContent = linesOut.join('\n'); document.title = title; };
  addEventListener('error', (e) => { errs.push(e.message); document.title = 'ERROR ' + errs.join(' | '); });
  addEventListener('unhandledrejection', (e) => { errs.push(String((e.reason && e.reason.stack) || e.reason).slice(0, 300)); document.title = 'ERROR ' + errs.join(' | '); });
  const go = async (ch, st, x, z, yaw, pitch = 0) => { startGame(true); await beginChapter(ch, st); resetTransient(); if (x !== undefined) { state.x = x; state.z = z; state.yaw = yaw; state.pitch = pitch; } $('place').hidden = true; $('hint').hidden = true; $('toast').hidden = true; for (let i = 0; i < 8; i++) update(0.1, 1000 + i * 100); return SC.P; };
  const V = {   /* chapter (0 to 6), stage, x, z, yaw, pitch */
    road1: [0, 10, -27.6, 4.3, -PI / 2, 0.02], wall1: [0, 10, -13, 3.2, 0.35, 0.1], pave1: [0, 10, -12, -1.2, 1.9, 0.05], follow1: [0, 11, 0.3, -2.5, PI - 0.6, 0.1], road2: [0, 10, -20, 3.4, 0.9, 0.08], gate1: [0, 11, 0.3, -1.5, 0, 0.14], avenue1: [0, 12, 0, -12, 0, 0.06], ward1: [0, 12, -1.5, -32, -1.25, 0.12], iris1: [0, 13, 5.2, -41.2, -2.2, 0.05], men1: [0, 12, 1.5, -16, 1.75, 0.14], kids1: [0, 12, 1.5, -40, 1.9, 0.08],
    wall2: [0, 12, -12, -11.5, PI, 0.12], arch1: [0, 11, 0.4, -1.0, 0, 0.42],
    in1: [1, 20, -13.4, 0, -PI / 2, -0.05], in2: [1, 21, -3, 0.6, -PI / 2 - 0.5, -0.1], in3: [1, 21, -11.6, 1.2, PI + 0.5, -0.4],
    dusk1: [2, 30, 0, -22, -0.5, 0.06], dusk2: [2, 32, 4.2, -40, -PI / 2, 0.1],
    night1: [3, 41, -9, -2.5, -1.1, 0.12], night2: [3, 41, 0, -6.2, 0, 0.14], night3: [3, 43, -1.5, -2.6, 0.6, -0.05], night4: [3, 44, 4.5, -2.6, -1.15, 0.0], ruin1: [3, 44, -1.6, -8.2, -0.5, 0.06], dawn1: [3, 45, -9, -2.5, -1.1, 0.1],
    park1: [4, 50, 0, 17, 0, 0.04], park2: [4, 53, 0, 4.2, 0, -0.12], park3: [4, 51, -3, 9, 0.5, 0.0],
    gold1: [5, 60, 0, 14, 0, 0.03], gold2: [5, 61, 5, 5.2, 0.2, -0.3], gold3: [5, 60, -1, -1, 0.6, 0.0],
    mon1: [6, 70, 0, 19, 0, 0.05], mon2: [6, 73, 0, 3.1, 0, 0.22], mon3: [6, 71, 5.2, 8.6, 0, 0.05],
  };
  if (V[shot]) go(...V[shot]).then(() => { document.title = 'view ' + shot + ' ready'; });
  /* ?shot=follow : follow Gran toward the gate, stop, then look at her. &wait= frames after you stop */
  if (shot === 'follow') go(0, 11, -24.6, 4.3, -PI / 2).then((P) => { const route = [[-20, 3.6], [-16, 3.2]], n = byId('gran1'); for (const [tx, tz] of route) for (let i = 0; i < 900 && Math.hypot(tx - state.x, tz - state.z) > 0.05; i++) { const d = Math.hypot(tx - state.x, tz - state.z), k = Math.min(1, 2.3 / 30 / d); [state.x, state.z] = clampPos(state.x + (tx - state.x) * k, state.z + (tz - state.z) * k); update(1 / 30); } for (let i = 0; i < +(q.get('wait') || 60); i++) update(1 / 30); state.yaw = Math.atan2(-(n.x - state.x), -(n.z - state.z)) + (+(q.get('turn') || 0)); state.pitch = -0.12; document.title = 'FOLLOW ' + n.id + ' ' + Math.hypot(n.x - state.x, n.z - state.z).toFixed(2) + ' m'; });
  if (shot === 'talk1') go(0, 10, -27.6, 4.3, -PI / 2).then(() => startTalk(byId('gran1')));
  if (shot === 'journal1') go(0, 12).then(() => { for (const id of ['home', 'who', 'iris']) unlock(id, true); openJournal('home'); });
  if (shot === 'chap1') go(0, 12).then(() => { best = 33; openChapters(); });
  if (shot === 'sort1') go(5, 61, 5, 5.2, 0.2, -0.3).then(() => sortCards(0));
  if (shot === 'time1') go(6, 71, 5.2, 8.2, 0).then(() => timeline(2));
  if (shot === 'title') { /* the title screen as it is */ }
  /* ?shot=fall&t=2.5[&again=1] : the ward t seconds into its fall, seen from the rope. &cam=x,y,z,tx,ty,tz for another camera */
  if (shot === 'fall') go(3, 43, -1.6, -8.2, -0.5, 0.1).then((P) => { const c = (q.get('cam') || '-1.3,1.45,-8.4,9,5,-35').split(',').map(Number); fixedCam = { p: c.slice(0, 3), t: c.slice(3, 6) };
    const F = wardFall(P), t = +(q.get('t') || 2.5); P.fire.setLevel(1); for (let i = 0; i < 10; i++) update(0.1, 2000 + i * 100); F.start();
    const play = () => { for (let s = 0; s < t; s += 0.05) { F.tick(0.05); const k = Math.min(1, s / 5.5); P.fire.setLevel(1 - 0.6 * k); P.fire.burst(k); update(0.05, 3000 + s * 1000); } };
    play(); if (q.get('again')) { F.reset(); F.start(); play(); }   /* &again=1: put it back and let it fall a second time, as a replayed chapter does */
    document.title = 'view fall ready'; });
  /* ?shot=blanket1 : the pile of folded blankets, one child already wrapped, the next blanket in your arms. blanket2 : the same from close by. dawn2 : the bus at dawn, with you and Gran on the pavement (&old=1: Gran where she stood before) */
  if (shot === 'blanket1' || shot === 'blanket2') go(3, 43, ...(shot === 'blanket1' ? [0.2, -3.6, 1.0, -0.14] : [-4.2, -4.2, 1.35, -0.3])).then(() => { const A = SC.actions, take = A.find((a) => a.label === 'Take a blanket'); take.go(); A.find((a) => a.on() && /^Wrap/.test(a.label)).go(); take.go(); for (let i = 0; i < 8; i++) update(0.1, 2000 + i * 100); document.title = 'view ' + shot + ' ready'; });
  if (shot === 'towel') go(3, 44).then(() => {
    const n = byId(q.get('who') || 'kid0'), a = Number(q.get('angle') || 0);
    const neck = n.m.getObjectByName('mixamorigNeck').getWorldPosition(new THREE.Vector3());
    const width = n.m.getObjectByName('mixamorigLeftArm').getWorldPosition(new THREE.Vector3())
      .distanceTo(n.m.getObjectByName('mixamorigRightArm').getWorldPosition(new THREE.Vector3()));
    const target = neck.clone(); target.y -= .25 * width;
    const v = new THREE.Vector3(Math.sin(a), .18, Math.cos(a)).applyAxisAngle(new THREE.Vector3(0,1,0), n.m.rotation.y);
    fixedCam = { p: target.clone().addScaledVector(v, width * 2.5).toArray(), t: target.toArray() };
    document.title = 'view towel ready';
  });
  if (shot === 'blanketgroup') go(3, 44).then(() => {
    fixedCam = { p: [-7.1, 1.48, -1.1], t: [-7.1, .92, -5.2] };
    document.title = 'view blanketgroup ready';
  });
  if (shot === 'dawn2') go(3, 45, -14, -5.4, -1.25, 0.0).then((P) => { if (q.get('old')) { const n = byId('gran4'); n.z = -3.4; n.m.position.set(n.x, 0, n.z); }   /* &old=1 puts Gran back where she stood before the fix, for a before picture */
    P.bus2.visible = true; P.bus2.position.x = q.get('old') ? -7.4 : -6; for (let i = 0; i < 8; i++) update(0.1, 2000 + i * 100); document.title = 'view dawn2 ready'; });
  /* ?shot=veh&v=bus|busdoor|car|van|engine|dawnbus : the vehicles close up (engine/roadcars.js) */
  if (shot === 'veh') { const v = q.get('v') || 'bus', W = { bus: [0, 10, [-29.5, 2.6, -3.2], [-37, 1.5, 2.3]], busdoor: [0, 10, [-30, 1.7, 6.4], [-36, 1.5, 2.3]], car: [0, 10, [22.6, 1.7, -1.6], [18, 0.7, 2.6]], van: [0, 12, [8.4, 1.8, -53.4], [5.2, 0.9, -58.5]], engine: [3, 41, [3.6, 2.2, -11.2], [-0.6, 1.2, -17]], dawnbus: [3, 45, [1.5, 1.7, 3.4], [-6, 1.5, -2.3]] }[v];
    go(W[0], W[1]).then((P) => { fixedCam = { p: W[2], t: W[3] }; if (v === 'dawnbus') { P.bus2.visible = true; P.bus2.position.x = -6; } for (let i = 0; i < 6; i++) update(0.1, 2000 + i * 100); document.title = 'view veh ready'; }); }
  /* ?shot=cam&ch=0&st=12&p=x,y,z&t=x,y,z : any view, from p looking at t (for checking a building close up, such as its doors) */
  if (shot === 'cam') { const V3 = (k) => (q.get(k) || '0,1.6,0').split(',').map(Number); go(+(q.get('ch') || 0), +(q.get('st') || 12)).then(() => { fixedCam = { p: V3('p'), t: V3('t') }; for (let i = 0; i < 6; i++) update(0.1, 2000 + i * 100); document.title = 'view cam ready'; }); }
  /* ?shot=look&b=fireman&y=1.6&d=0.9&a=0.6 : one look close up, by day (y: height looked at, d: distance, a: angle round the body) */
  if (shot === 'look') (async () => { await go(0, 10); const k = q.get('b') || 'gran'; await loadBase(LOOKS[k].base); const m = makeBody({ ...LOOKS[k], x: -40, z: -3.6, ry: 0 }); SC.P.group.add(m); const y = +(q.get('y') || 1.5), d = +(q.get('d') || 0.9), a = +(q.get('a') || 0.5); fixedCam = { p: [-40 + Math.sin(a) * d, y + 0.1, -3.6 + Math.cos(a) * d], t: [-40, y, -3.6] }; for (let i = 0; i < 4; i++) update(0.1, 2000 + i * 100); document.title = 'view look ready'; })();
  if (shot === 'cast') (async () => { await go(0, 10); const ids = Object.keys(LOOKS); await Promise.all(ids.map((k) => loadBase(LOOKS[k].base))); ids.forEach((k, i) => { const m = makeBody({ ...LOOKS[k], x: -40 + (i % 11) * 1.0, z: -3.6 + ((i / 11) | 0) * 1.6, ry: 0 }); SC.P.group.add(m); }); fixedCam = { p: [-35, 1.5, 3.4], t: [-35, 0.9, -3] }; if (q.get('night')) setEnv(ENV.night); document.title = 'view cast ready'; })();

  if (['audit', 'collision', 'seating'].includes(q.get('test'))) (async () => {   /* every chapter's scene: floating things, people in solids, unreachable spots, people inside each other */
    const linesOut = []; let total = 0; startGame(true);
    const looks = new Map(), garments = (list) => { const o = []; for (const n of list) { const k = n.bodyId + JSON.stringify([n.hat, n.hide, n.props && n.props.length]); if (!looks.has(k)) looks.set(k, auditGarments(n.id || n.base, n.m)); o.push(...looks.get(k)); } return [...new Set(o)]; };   /* clothes: once for each look */
    const passes = SCENES.map((_, i) => i === 3 ? [i, 41] : [i]);   /* audit the night scene after its warning and opening shot */
    passes.splice(4, 0, [3, 45, 'chapter 4 at dawn']);
    for (const [i, st0, name] of passes) { await beginChapter(i, st0); resetTransient(); const P = SC.P, S = SCENES[i], st = st0 === 45 ? DAWN : S.start || P.start, vis = st0 ? SC.npcs.filter((n) => n.m.visible) : SC.npcs.filter((n) => !n.hidden);
      const moving = st0 === 45 ? P.vehicles : [];   /* the vehicles that drive in this part of the chapter */
      const r = auditPlaceE({ id: P.id, snap: P.snap, npcs: vis.map((n) => ({ id: n.id || n.base, x: n.x, z: n.z, anim: n.anim, ground: n.walker ? 0 : (n.ground || 0), path: n.path }))   /* walkers' routes too, so the audit sees anyone they would walk through */, walls: P.walls.concat(S.walls || []), bounds: P.bounds, start: st,
        actions: SC.actions.filter((a) => !('get' in (Object.getOwnPropertyDescriptor(a, 'x') || {}))).map((a) => ({ label: a.label, x: a.x, z: a.z, r: a.r })), people: SC.people.filter((n) => !n.hidden && !n.kid).map((n) => ({ id: n.id, x: n.x, z: n.z, anim: n.anim })) });
      if (P.myers && P.myers.radio && i === 2) { wardStill(P, false); P.reveal = { radio: (k) => radioState(P, +k) }; } const rv = P.reveal ? auditReveals({ group: P.myers.real || P.myers.group, reveal: P.reveal }, { groundAt: P.groundAt }) : []; if (P.reveal) { wardStill(P); P.reveal = null; }   /* the radio look's moving parts, in both states (engine/audit-reveal.js) */
      const all = [...rv, ...r.floating, ...r.inside, ...r.stuck, ...auditThrough(P.snap), ...auditHanging(P.snap, P.groundAt), ...auditVehicles(moving, vis.map((n) => ({ id: n.id || n.base, x: n.x, z: n.z, path: n.path })), { start: st, walls: P.walls.concat(S.walls || []) }), ...kidRoute(st0, P, S), ...garments(vis), ...placeFaces(vis.map((n) => ({ ...n, hidden: false, extra: !SC.people.includes(n) })))   /* look-alikes: two people with one body and face within 2.5 m (engine/faces.js) */]; total += all.length; linesOut.push((name || 'chapter ' + (i + 1)) + ' (' + P.id + '): ' + all.length + ' issues, ' + vis.length + ' people', ...all.map((l) => '  ' + l)); }
    { const m = makeBody({ ...LOOKS.gateman, x: 0, z: 0 }); m.traverse((o) => { if (o.isMesh && o.material.name === 'WaistcoatButtons') o.visible = true; }); const caught = auditGarments('self-test gateman', m);   /* the garment check must see buttons left showing on a hidden waistcoat */
      if (caught.length) linesOut.push('self-test (not counted): the garment check sees buttons left on a hidden waistcoat: ' + caught[0]); else { total++; linesOut.push('self-test FAILED: the garment check missed waistcoat buttons left showing'); } }
    out('AUDIT ' + total, linesOut); })();
  if (q.get('test') === 'ambient') (async () => {   /* ?test=ambient : the crowd of each chapter, run by engine/ambient.js, checked for anyone inside a solid or another person, sliding, frozen, or on a story path */
    const o = []; let bad = 0; startGame(true);
    const only = q.has('ch') ? +q.get('ch') - 1 : -1;   /* &ch=5 checks one chapter and leaves it on the screen */
    for (let i = 0; i < SCENES.length; i++) { if (only >= 0 && i !== only) continue; await beginChapter(i); resetTransient(); if (!SC.life) { o.push('chapter ' + (i + 1) + ': no crowd'); continue; } const r = ambientTest(SC.life, { story: () => SC.people.filter((n) => n.m.visible) }), n = +(r.match(/^AMBIENT (\d+)/) || [0, 0])[1]; bad += n; o.push('chapter ' + (i + 1) + ': ' + r.split('\n').filter(Boolean).slice(0, 8).join('\n  ')); }
    const el = $('autolog') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'autolog' })); el.textContent = ['AMBIENT ' + bad, ...o].join('\n'); document.title = 'AMBIENT ' + bad; })();
  if (q.get('test') === 'held') (async () => {   /* every carried thing, in every chapter: at the hand, upright, clear of the body, through the whole clip (engine/audit.js auditHeldClip) */
    const o = []; let n0 = 0; startGame(true);
    for (let i = 0; i < SCENES.length; i++) { await beginChapter(i); resetTransient(); for (const n of SC.npcs) if (n.m.userData.held && n.m.userData.held.length) { n0++; const found = auditHeldClip(n.id || n.base, n.m, n.m.userData.held, { after: gripTick }); for (const l of found) o.push('chapter ' + (i + 1) + ': ' + l); } }
    const c = o.length; o.unshift('held items: ' + c + ' issues, ' + n0 + ' people carry something'); out('HELD ' + c, o); })();
  if (q.get('test') === 'blankets') go(3, 44).then(() => {
    const { issues, lines } = auditBlankets(['kid0','kid1','kid2','hyacinth4','maude4'].map(byId));
    out('BLANKETS ' + issues.length, [...lines, ...issues]);
  });
  if (q.get('test') === 'follow') {
    (async () => { const out = []; let bad = 0; const dt = 1 / 30; startGame(true); await beginChapter(0, 11); 
      const P = SC.P, n = byId('gran1'), w = followWatch({ space: GRAN_LEAD.space, behind: 6 }), Wl = () => wallsNow(), blocked = (x, z) => inWallR(Wl(), x, z, 0), move = (x, z) => { const r = clampPos(x, z); state.x = r[0]; state.z = r[1]; return r; }, step = (t) => update(t);
      state.x = n.x - 1.25; state.z = n.z + 0.25; update(dt);
      const initialX = n.x;
      for (let i = 0; i < 120; i++) update(dt);
      const waitX = n.x, waitZ = n.z;
      for (let i = 0; i < 60; i++) update(dt);
      if (!isLeading(n) || waitX < initialX + .4) { out.push('Gran did not lead from the bus stop'); bad++; }
      if (Math.hypot(n.x - waitX, n.z - waitZ) > .12 || n.walking) { out.push('Gran did not wait for the player'); bad++; }
      keys.add('w');
      for (let i = 0; i < 90; i++) {
        state.yaw = Math.atan2(state.x - n.x, state.z - n.z);
        update(dt);
        w.sample(n, state.x, state.z, blocked, dt);
      }
      keys.delete('w');
      const leg = (to, stops = []) => { const r = walkRoute([state.x, state.z], to, Wl(), 0.3, P.bounds); drive({ from: [state.x, state.z], route: r.length ? r : [to], speed: .9, stops, move, step, people: [n], w, blocked }); };
      leg([-16, 3.0], [0]);
      const pauseX = n.x, pauseZ = n.z;
      for (let i = 0; i < 30; i++) update(dt);
      if (Math.hypot(n.x - pauseX, n.z - pauseZ) > .26 || n.walking) { out.push('Gran kept walking after the player stopped'); bad++; }
      leg([-19, 3.4]); leg([-6, 0.6], [0]); leg([0.3, -1.5]); leg([0.3, -6]);
      if (n.z > -5.5) { out.push('Gran did not lead through the gate'); bad++; }
      const label = 'Gran leads through the gate';
      const lines = w.lines(n, label).concat(auditBodies(P.snap.concat(P.snap.inst || []), w.spots(n).map(([x, z]) => ({ id: label, x, z, ground: P.groundAt(x, z), h: 1.6, r: 0.18, what: 'walks' }))));
      out.push(label + ': ' + w.stats(n) + (lines.length ? '' : ', ok')); for (const l of lines) out.push('  ' + l); bad += lines.length;
      out.unshift('follow: ' + bad + ' problems'); document.title = 'FOLLOW ' + bad; const el = $('autolog'); if (el) el.textContent = out.join('\n'); })();
  }
  if (q.get('test') === 'resume') (async () => {   /* saved games resume in the right place; closing a talk early does not finish it */
    const o = []; startGame(true);
    await beginChapter(3, 44); resetTransient(); o.push('ch4@44 ruin=' + SC.P.ruin.visible + ' ward=' + SC.P.myers.group.visible + ' ladies=' + byId('maude4').m.visible);
    await beginChapter(3, 45); resetTransient(); o.push('ch4@45 dawn=' + (envNow === ENV.dawn) + ' fire=' + SC.P.fire.level);
    await beginChapter(3, SAFE[43]); resetTransient(); o.push('ch4@43 resumes at ' + stage + ' ward=' + SC.P.myers.group.visible);
    await beginChapter(1, 22); o.push('ch2@22 things placed=' + (Math.abs(SC.P.things[0].position.z) < 2.8));
    await beginChapter(6, 73); o.push('ch7@73 flowers=' + SC.P.laid.every((f) => f.visible));
    await beginChapter(0, 10); startTalk(byId('gran1')); leaveTalk(); o.push('talk closed early: talked=' + byId('gran1').talked + ' stage=' + stage);
    let ran = 0; convo([{ who: 'x', text: 'y' }], () => { ran++; }); leaveTalk(); o.push('finishing talk closed early: callback ran=' + ran);
    out('RESUME ' + o.join(' | '), o); })();
  if (q.get('test') === 'layout') (async () => {   /* open each UI state and check that nothing overlaps, is cut off or is off the screen. Run at 390x800, 667x375, 800x500 and 1280x720. */
    const o = [], W = innerWidth, Hh = innerHeight; const st = document.createElement('style'); st.textContent = '*{transition:none!important;animation:none!important}'; document.head.appendChild(st);
    await go(0, 13);
    const IDS = ['goal', 'topr', 'talk', 'hint', 'toast', 'sub', 'dialogue', 'cinner', 'place', 'nudge'], rect = (id) => { const e = id === 'cinner' ? document.querySelector('#card .cardin') : $(id); if (!e || e.hidden) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || +cs.opacity < 0.05 || cs.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { id, r, e } : null; };
    const check = (name) => { const Lr = IDS.map(rect).filter(Boolean); for (const a of Lr) { if (a.r.left < -1 || a.r.top < -1 || a.r.right > W + 1 || a.r.bottom > Hh + 1) o.push(`${W}x${Hh} ${name}: ${a.id} is off the screen (${a.r.left | 0},${a.r.top | 0},${a.r.right | 0},${a.r.bottom | 0})`); if (a.e.scrollWidth > a.e.clientWidth + 2 && getComputedStyle(a.e).overflow !== 'visible' && a.id !== 'dialogue') o.push(`${W}x${Hh} ${name}: ${a.id} text is cut off`); }
      for (let i = 0; i < Lr.length; i++) for (let j = i + 1; j < Lr.length; j++) { const a = Lr[i].r, b = Lr[j].r, ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 4 && oy > 4) o.push(`${W}x${Hh} ${name}: ${Lr[i].id} overlaps ${Lr[j].id} by ${ox | 0}x${oy | 0}`); } };
    const reset = () => { closeQuiz();   /* a quiz left open by the step before covered every panel after it */ for (const id of ['talk', 'toast', 'dialogue', 'card', 'nudge']) $(id).hidden = true; $('hint').hidden = true; bars(false); document.body.classList.remove('subbing', 'talking'); $('sub').classList.add('dim'); $('place').hidden = true; $('place').style.opacity = 0; busy = false; };
    const settle = () => new Promise((r) => setTimeout(r, 700)), LONG = 'Take the photograph to Miss Hyacinth';
    reset(); showGoal(true); $('talk').hidden = false; $('talk').textContent = LONG; showHint(); toast('Journal: The people who cared'); showPlace('Slipe Pen Road, Kingston, May 1980'); await settle(); check('play: goal, talk, hint, toast, place');
    reset(); showGoal(true); say('You hold the gate. Firefighters lead the children out, one by one.', 1e6); $('talk').hidden = false; $('talk').textContent = LONG; showHint(); toast('Put back: 2 of 4'); await settle(); check('narration');
    reset(); bars(true); say('Some of the ladies got out. They wait by the road in blankets.', 1e6); await settle(); await settle(); check('narration inside the bars');
    reset(); showGoal(true); document.body.classList.add('talking'); $('dialogue').hidden = false; $('who').textContent = 'Nurse Bell'; $('line').textContent = 'Whose story will you sit and hear before you go?'; for (const t of ['Miss Iris, the dressmaker', 'Miss Hyacinth, from the market', 'Miss Maude, the teacher', 'Miss Dora, who sings']) { const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = t; $('choices').appendChild(b); } $('next').hidden = true; await settle(); check('dialogue with four choices'); $('choices').replaceChildren(); $('next').hidden = false;
    reset(); sceneWarning(card, { title: 'The night of the fire', what: ['This chapter tells about the Eventide fire.', 'You watch from far back.'], watch: () => {}, read: () => {} }); await settle(); check('sad card');
    reset(); sortCards(2); await settle(); check('sort card');
    reset(); timeline(3); await settle(); check('timeline card');
    reset(); card('A letter for Miss Iris', LETTER, [{ t: 'Finish reading', go: () => {} }]); await settle(); check('letter card');
    reset(); resetCard(); await settle(); check('reset card');
    reset(); $('nudge').hidden = false; $('nudge').style.left = (W * 0.75 | 0) + 'px'; $('nudge').style.top = (Hh * 0.45 | 0) + 'px'; showGoal(true); $('talk').hidden = false; $('talk').textContent = LONG; await settle(); check('helper arrow with talk button');
    const covered = (name, panel, ids) => { for (const id of ids) { const e = $(id), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!t || !$(panel).contains(t)) o.push(`${W}x${Hh} ${name}: ${id} is covered by ${t ? (t.id || t.className || t.tagName) : 'nothing'}`); } };
    const fits = (name, sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(); if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > Hh + 1) o.push(`${W}x${Hh} ${name}: the panel is off the screen (${r.left | 0},${r.top | 0},${r.right | 0},${r.bottom | 0})`); };
    reset(); showGoal(true); $('talk').hidden = false; $('talk').textContent = LONG; await settle();
    openChapters(); await settle(); covered('chapters panel in play', 'chapters', ['chtitle', 'chclose']); fits('chapters', '#chapters .book'); closeChapters();
    for (const p of JOURNAL) unlock(p.id, true); openJournal('night'); await settle(); covered('journal panel in play', 'journal', ['jtitle', 'jclose']); fits('journal', '#journal .book'); closeJournal();
    openCredits(); await settle(); covered('credits panel in play', 'credits', ['crtitle', 'crclose']); fits('credits', '#credits .book'); closeCredits();
    out('LAYOUT ' + o.length, o.length ? o : [W + 'x' + Hh + ': no layout problems']); })();
  if (q.has('auto')) {   /* ?auto=N plays chapter N (1 to 7) and the ones after it; add &one to stop after N. It logs every change, and says STALL if nothing changes for a while. */
    const N = +q.get('auto') || 1, one = q.has('one'), log = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms)), Lg = (m) => { log.push(m); out(log.join(' | '), log); };
    (async () => {
      startGame(true); let ch = N - 1; Lg('start ch' + (ch + 1)); await beginChapter(ch); let lastKey = '', lastT = performance.now();
      for (;;) {
        await sleep(100); for (let i = 0; i < 8; i++) update(0.05); const now = performance.now();
        const key = stage + '|' + cur + '|' + unlocked.length + '|' + ($('card').hidden ? '' : $('ctitle').textContent) + '|' + JSON.stringify(ctr) + (DIR.on ? 'cut' : '');
        if (key !== lastKey) { lastKey = key; lastT = now; Lg('s' + stage + ' ' + cur + ' pages=' + unlocked.length + ($('card').hidden ? '' : ' card="' + $('ctitle').textContent + '"') + ' goal="' + goalText + '"'); }
        if (now - lastT > 25000) { Lg('STALL at stage ' + stage + ' in ' + cur + ' busy=' + busy + ' frozen=' + frozen + ' cut=' + DIR.on); break; }
        if (quizOpen()) { const b = document.querySelector('#quizopts button:not(:disabled)') || document.querySelector('#quiznext:not([hidden])'); if (b) b.click(); continue; }   /* engine/quiz.js */
        if (!$('card').hidden) { const b = $('cbtns').querySelector('button[data-ok]') || $('cbtns').querySelector('button'); if (b) b.click(); continue; }
        if (!$('dialogue').hidden) { const c = $('choices').firstChild; if (c) c.click(); else $('next').click(); continue; }
        if (stage >= DONE[ch]) { Lg('chapter ' + (ch + 1) + ' DONE at stage ' + stage); if (one || ch >= 6) { Lg('ALLDONE errors=' + errs.length + ' pages=' + unlocked.length + '/' + JOURNAL.length + ' choices=' + JSON.stringify(story)); break; } ch++; Lg('next ch' + (ch + 1)); await beginChapter(ch); lastT = performance.now(); continue; }
        if (busy || frozen || fading || DIR.on) continue;
        const a = SC.actions.find((x) => x.on()); if (a) { state.x = a.x; state.z = a.z; update(0.016); a.go(); continue; }
        const n = SC.people.find((p) => wantsTalk(p)); if (n) { state.x = n.x + 0.9; state.z = n.z + 0.5; update(0.016); startTalk(n); continue; }
      }
    })();
  }
}
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
addRecap({ restart: eraseAll, items: [{ icon: '\uD83C\uDFE0', label: 'The Eventide Home', page: 'home', img: 'recap/home.jpg' }, { icon: '\uD83E\uDD1D', label: 'The helpers', page: 'helpers', img: 'recap/helpers.jpg' }, { icon: '\uD83D\uDD6F\uFE0F', label: 'The monument', page: 'remember', img: 'recap/remember.jpg' }], open: (pg) => { hideCard(); openJournal(pg); }, title: 'The End', unlocked: () => unlocked });   /* three tappable journal pages on the last card (engine/recap.js) */
addExit({ url: '../../../menu/', save: () => saveGame(), key: SAVE_KEY });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */

if (!__DEV__) window.PastPortProgress = () => ({ chapter: chapterOf(stage) + 1, step: stage });
