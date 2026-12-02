import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { hudTidy } from '../../../engine/hud.js';
/* games/_mr-brown/src/main.js: Mr Brown, 1970 (a Folklore story, Mature 13+). First slice: Chapter 1, "The Word at the Gate".
   Script and rules: docs/games/mr-brown/script.md, docs/games/folklore.md. Built from games/_template/.
   STILL TO DO before this is a game (see docs/games/mr-brown.md, "Status"): the journal and Chapters button, the look at the John Crow, the Bell
   film with its score, voices, the gold talk marks, the layout and cloth and walker audits (CLAUDE.md rule 8), and chapters 2 to 6. */
import * as THREE from 'three';
import { CL, mixers, loadClips, animate, groundFeet } from '../../../engine/anim.js';
import { soundPref, setSound, audioInit, stepSound, uiSound, AU } from '../../../engine/audio.js';
import { model, onLoadFail } from '../../../engine/loader.js';
import { createStoryVoice } from '../../../engine/storyvoice.js';
import { createDialogueCast } from '../../../engine/gesture.js';
import { createStory } from '../../../engine/story.js';
import { createGuide } from '../../../engine/guide.js';
import { createTalkCam, speakerHead, angleDiff } from '../../../engine/talk-cam.js';
import { headTop, markAt, showTalkMark } from '../../../engine/marks.js';
import { createLookShot } from '../../../engine/lookshot.js';
import { cineBars } from '../../../engine/cinebars.js';
import { lookSound } from '../../../engine/look-sounds.js';
import { tunePixels } from '../../../engine/perf.js';
import { buildYard } from './yard.js';
import { CAST, TALKS, FLAVOUR, STEPS, NAMES, LOOKS } from './content.js';

/* every spoken line, card and look line goes through ONE module (engine/storyvoice.js; tests/story-voice.mjs) */
const SV = createStoryVoice();
const DC = createDialogueCast({ voiceBusy: SV.busy, moods: {} });   /* the gesture of each line comes from its `mood` (engine/gesture.js) */
const DEV = typeof __DEV__ !== 'undefined' && __DEV__;

const $ = (id) => document.getElementById(id);
soundPref('mr-brown-sound');
onLoadFail((name) => { $('loadnote').textContent = 'Could not load ' + name + '. Please reload the page.'; });

/* ---------- renderer, camera, light: a bright, hot noon ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd0ea); scene.fog = new THREE.Fog(0xd6e6e8, 40, 120);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x9a8458, 1.5));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-14, 34, 10); scene.add(sun);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the place ---------- */
const Y = buildYard(scene);
const WALLS = Y.WALLS;
const state = { x: Y.spots.start[0], z: Y.spots.start[1], yaw: 0, pitch: 0, started: false };   // yaw 0 looks toward -z
const keys = new Set(); let busy = false;
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); keys.add(k); if (k === 'escape') leaveTalk();
  useInteractionKey(e, () => { if (!$('dialogue').hidden) { $('next').click(); return; } if (state.started && !busy && nearId) { startTalk(nearId); return; } return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function clampPos(x, z) {   /* inside the map and out of solid boxes (slide along walls) */
  x = Math.max(-34, Math.min(34, x)); z = Math.max(-30, Math.min(32, z));
  for (const [x0, z0, x1, z1] of WALLS) if (x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3) {
    const dl = x - (x0 - 0.3), dr = x1 + 0.3 - x, dt = z - (z0 - 0.3), db = z1 + 0.3 - z, m = Math.min(dl, dr, dt, db);
    if (m === dl) x = x0 - 0.3; else if (m === dr) x = x1 + 0.3; else if (m === dt) z = z0 - 0.3; else z = z1 + 0.3;
  }
  return [x, z];
}
/* touch: left half of the screen is a joystick, right half drags to look; a tap on a person talks */
const stick = { id: null, x0: 0, y0: 0, dx: 0, dy: 0 }, look = { id: null, x: 0, y: 0, moved: 0 };
releaseOnBlur(keys, [stick, look]);
canvas.addEventListener('pointerdown', (e) => {
  if (busy) { leaveTalk(); return; }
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
  if (e.pointerId === look.id) { if (look.moved < 8) { const id = tapPerson(e.clientX, e.clientY); if (id) startTalk(id); } look.id = null; }
};
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

/* ---------- people: bodies reused from Selassie 1966 and Air Jamaica 1969 (recipes in tools/selassie and tools/air-jamaica) ---------- */
const SKIN_LIGHT = 1.55;   /* faces must read in every light (CLAUDE.md rule 9); checked with ?test=skin once wired */
const P = {};               /* id -> { id, obj, x, z, who } */
function makeBody(sc) {
  sc.traverse((o) => {
    if (o.isSkinnedMesh) o.frustumCulled = false;
    if (o.material && o.material.name === 'Skin') { o.material = o.material.clone(); o.material.color.setScalar(SKIN_LIGHT); }
  });
  return sc;
}
function addPerson(id, gltf) {
  const c = CAST[id], obj = makeBody(gltf.scene);
  obj.scale.setScalar(c.scale || 1); obj.position.set(c.at[0], 0, c.at[1]); obj.rotation.y = c.face || 0; scene.add(obj);
  animate(obj, c.idle || 'Idle'); P[id] = { id, obj, x: c.at[0], z: c.at[1], who: c.who, face: c.face || 0 };
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapPerson(cx, cy) {
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  for (const p of Object.values(P)) if (Math.hypot(state.x - p.x, state.z - p.z) < 6 && ray.intersectObject(p.obj, true).length) return p.id;
  return null;
}

/* ---------- the story (engine/story.js): who moves it, the goal with its count, the gold arrow ---------- */
let stage = 0, nearId = null;
function setGoal(t) { $('goal').textContent = t || ''; }
const STORY = createStory({
  steps: STEPS, names: NAMES, flavour: FLAVOUR, near: 2.2,
  where: (id) => (P[id] ? [P[id].x, P[id].z] : id === 'crow' ? [6.4, 9.2] : null),
  player: () => [state.x, state.z],
  advance: (n) => setStage(n), onGoal: setGoal,
});
STORY.shows('crow', () => Y.reveal.crow(1));   /* the visible change of the look (also on restore) */
function setStage(n) { stage = n; STORY.sync(n); if (n === 13) setTimeout(ringBell, 600); }
const TC = createTalkCam();   /* the view frames the speaker's chest and dips to their eyes, then eases back (engine/talk-cam.js, rule 19) */
const markTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#e8b23a'; g.strokeStyle = '#fff3c4'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(32, 4); g.lineTo(54, 32); g.lineTo(32, 60); g.lineTo(10, 32); g.closePath(); g.fill(); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const MARK_K = 0.34, marks = {};
function markFor(id) { return marks[id] || (marks[id] = (() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: markTex, transparent: true, depthWrite: false, fog: false })); m.scale.set(MARK_K, MARK_K, 1); m.visible = false; scene.add(m); return m; })()); }
/* the looks: a close-up action with bars, sound and short story lines (engine/lookshot.js, rule 13) */
const sub = $('cinesub');
const homeEye = () => ({ pos: new THREE.Vector3(state.x, 1.6, state.z), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ')) });
const LS = createLookShot({
  camera, fov: () => camera.fov, setFov: (f) => { camera.fov = f; camera.updateProjectionMatrix(); },
  bars: (on) => { cineBars(on); if (!on) { sub.hidden = true; } }, say: (t) => { sub.textContent = t || ''; sub.hidden = !t; },
  speak: SV.look.speak, voiceBusy: SV.look.voiceBusy, freeze: (on) => { busy = on; if (on) keys.clear(); },
  sound: (n) => lookSound(n), quick: () => false, reduced: false, home: homeEye,
  level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },
});
async function lookAt(id) {
  const L = LOOKS[id]; $('act').hidden = true;
  await LS.play({ view: L.view, reveal: (k) => Y.reveal[id](k), sound: L.sound, act: L.act, lines: SV.lookLines(L) });
  await LS.back(); STORY.done(id);
}
let turnRoad = false;   /* the bell rings and every head turns to the road (south, +z) */
async function ringBell() {
  const L = LOOKS.bell; turnRoad = true;
  await LS.play({ view: L.view, reveal: (k) => Y.reveal.bell(k), sound: L.sound, act: L.act, lines: SV.lookLines(L) });
  await LS.back(); turnRoad = false; setStage(14);
}
$('act').onclick = () => lookAt('crow');
const guide = createGuide({ scene, camera, ground: () => 0, eye: 1.6 });

/* ---------- talking: one line at a time; 'You' is Joy; the x, Escape or a tap outside ends it ---------- */
let talk = null;   /* { id, lines, i, story } */
function startTalk(id) {
  const t = STORY.talk(id), c = CAST[id]; if (!c) return;
  let lines, story = false;
  if (t && t.kind === 'story') { lines = TALKS[id]; story = true; }
  else { const text = (t && t.line) || FLAVOUR[id][0]; lines = [{ who: c.who, text, mood: 'calm' }]; }
  talk = { id, lines, i: 0, story }; TC.begin(); busy = true; keys.clear(); uiSound('tap'); $('dialogue').hidden = false; $('talk').hidden = true; showLine();
}
function showLine() {
  const s = talk.lines[talk.i], me = s.who === 'You'; SV.line(s.who, s.text, me);
  DC.line(s, { body: P[talk.id].obj, isMe: me });
  $('who').textContent = s.who; $('line').textContent = s.text; $('dialogue').classList.toggle('me', me); $('next').focus();
}
function nextLine() { uiSound('tap'); talk.i++; if (talk.i >= talk.lines.length) { endTalk(true); return; } showLine(); }
function endTalk(finished) {
  const t = talk; TC.end(); busy = false; talk = null; $('dialogue').hidden = true; DC.end(); SV.stop();
  if (t && finished && t.story) STORY.done(t.id);
}
function leaveTalk() { if (talk && !$('dialogue').hidden) endTalk(false); }
$('next').onclick = nextLine; $('dclose').onclick = leaveTalk; $('talk').onclick = () => { if (nearId) startTalk(nearId); };

/* ---------- loading ---------- */
const BASES = [...new Set(Object.values(CAST).map((c) => c.base))];
Promise.all([model('anims'), ...BASES.map((b) => model(b))]).then(([anims, ...bodies]) => {
  loadClips(anims);
  const byBase = Object.fromEntries(BASES.map((b, i) => [b, bodies[i]]));
  for (const id of Object.keys(CAST)) addPerson(id, byBase[CAST[id].base]);
  $('bar').style.width = '100%'; $('start').disabled = false; $('start').textContent = 'Start'; $('loadnote').textContent = '';
  if (DEV) window.__mb = { state, STORY, P, startTalk, setStage, get stage() { return stage; }, guide };
});
$('start').onclick = () => { audioInit(); $('title').hidden = true; $('hud').hidden = false; state.started = true; setStage(10); canvas.focus(); };
$('sound').onclick = () => { setSound(!AU.on); $('sound').textContent = AU.on ? 'Sound on' : 'Sound off'; };

/* ---------- the frame loop ---------- */
let last = performance.now(), stepT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (state.started && !busy) {
    if (keys.has('arrowleft')) state.yaw += 1.8 * dt; if (keys.has('arrowright')) state.yaw -= 1.8 * dt;
    let f = stick.id !== null ? -stick.dy : 0, r = stick.id !== null ? stick.dx : 0;
    if (keys.has('w') || keys.has('arrowup')) f += 1; if (keys.has('s') || keys.has('arrowdown')) f -= 1; if (keys.has('d')) r += 1; if (keys.has('a')) r -= 1;
    const len = Math.hypot(f, r);
    if (len > 0.05) {
      const sp = (keys.has('shift') ? 4.2 : 2.6) * Math.min(1, len), fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
      [state.x, state.z] = clampPos(state.x + (fx * f - fz * r) / Math.max(1, len) * sp * dt, state.z + (fz * f + fx * r) / Math.max(1, len) * sp * dt);
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.4; stepSound('sand'); }
    }
  }
  /* the nearest person you can talk to; the talk button shows beside them */
  nearId = null; let nd = 2.6;
  if (state.started && !busy) for (const p of Object.values(P)) { const d = Math.hypot(state.x - p.x, state.z - p.z); if (d < nd) { nd = d; nearId = p.id; } }
  $('talk').hidden = !nearId;
  /* people turn to face the player when near or talking, and are grounded; their clips advance */
  for (const p of Object.values(P)) {
    const want = Math.atan2(state.x - p.x, state.z - p.z), near = (nearId === p.id) || (talk && talk.id === p.id);
    if (turnRoad) p.obj.rotation.y += angleDiff(p.obj.rotation.y, 0) * Math.min(1, dt * 2.2);
    else if (near) { let e = angleDiff(p.obj.rotation.y, want); p.obj.rotation.y += e * Math.min(1, dt * 5); }
    groundFeet(p.obj); if (p.obj.userData.anim) p.obj.userData.anim.tick(dt);
  }
  for (const mx of mixers) mx.update(dt);
  /* while you talk the camera eases to face the speaker */
  const sh = talk ? speakerHead(P[talk.id].obj) : null, camY = TC.eye(1.6, sh, dt);
  if (talk) TC.step(state, { x: state.x, y: camY, z: state.z }, sh, dt);
  for (const p of Object.values(P)) { const m = markFor(p.id), on = showTalkMark(STORY.marked(p.id), nearId === p.id) && !busy; m.visible = on; if (on) m.position.set(p.x, markAt(headTop(p.obj) || 1.9, MARK_K), p.z); }
  const nearCrow = state.started && !busy && STORY.needs('crow') && Math.hypot(state.x - 6.4, state.z - 9.2) < 3.4; $('act').hidden = !nearCrow; if (nearCrow) $('act').textContent = LOOKS.crow.label;
  /* the gold arrow on the ground, 2.5 s after a new goal, pointing at what the step still needs */
  const a = STORY.tick(t, !busy && state.started);
  if (a.show) guide.point(t, { x: state.x, z: state.z, tx: a.x, tz: a.z, final: a.final }); else guide.hide(t);
  if (LS.tick(dt)) { renderer.render(scene, camera); return; }   /* a look drives the camera */
  camera.position.set(state.x, camY, state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
