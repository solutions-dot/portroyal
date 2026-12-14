/* engine/ar.js: the story on your table (augmented reality). A prototype, 14 December 2026 (owner: "Could this game be turned into an AR
   experience with your phone?", then "Yes" to a tabletop prototype of Port Royal).

   Watch mode (engine/watch.js) plays the whole story by itself. This file draws that story as a small model on a real table, like a model
   railway, instead of through the player's eyes. One model for every game (CLAUDE.md rule 10): every game already draws through draw()
   in engine/look.js, and that is where this file takes over the picture. A game only says where the story is (arSetup), and even that is
   optional: with no word from the game, the model follows the game's own camera.

   The page address turns it on, always with Watch mode (a plain ?ar gets &watch added):
     ?watch&ar            the best way this device has (below)
     ?watch&ar=xr         real AR: the phone finds the table and the town stays on it (Android Chrome: WebXR "immersive-ar" with hit-test)
     ?watch&ar=window     the camera picture behind the town, steered by the phone's tilt (iPhone Safari has no WebXR AR). The town does not stick
                          to the table, but it looks as if it does while you hold still. With no tilt sensor, a drag turns the view.
     ?watch&ar=preview    no camera: the town on a pretend table, turned with a drag (a computer, or a phone that said no to the camera)

   How the picture is made (all three ways):
     - The game's camera is left alone. A second camera (V.cam) hangs from a "rig" whose matrix maps table space (metres in the room) to the
       game's world: world = focus + scale * turn * (room - anchor). So the town is drawn small without moving or scaling anything in the game,
       and every check, tap and audit that reads the world still reads it as it was.
     - The world is cut to a square box round the story (renderer.clippingPlanes), with a roof cut indoors so the room shows like a dolls' house,
       and it stands on a wooden base. The sky, fog and the game's extra picture passes are left out, so the room behind shows through.
     - In real AR the phone's own picture of the room is behind the town. The game's animation frames are run from the AR session's own frames
       (the switch below), because a page's frames may not come while an AR session is on.

     arSetup({
       focus: () => ({ at: [x, y, z], radius, cut }),   where the story is: the box's middle, its half width in metres, and the height of a roof
                                                         cut (null outdoors). Default: the game camera's spot, radius 22, no cut
       base: -0.6,                                       the height of the wooden base's top, under the ground and the sea floor
     });

   The pure parts (arQuery, rigMatrix, boxPlanes, tableScale, coverFit, phoneTurn) are tested in tests/ar.mjs. */
import * as THREE from 'three';
import { AU, audioInit } from './audio.js';
import { watchQuery } from './watch.js';   /* only engine/watch.js reads the watch part of the address (tests/watch.mjs) */

/* ?ar, ?ar=xr|window|preview. null when the page is not asking for AR. */
export function arQuery(search) {
  const q = new URLSearchParams(search || ''); if (!q.has('ar')) return null;
  const v = (q.get('ar') || '').toLowerCase(), w = watchQuery(search);
  if (w && w.film) return null;   /* the film cut is a recording of the plain story */
  return { mode: ['xr', 'window', 'preview'].includes(v) ? v : 'auto', watch: !!w };
}
export const TABLE = 0.6;   /* metres across the model on the table, at zoom 1 */
export const AR_DEFAULT = { radius: 22, cut: null, base: -0.6 };

/* metres of world for each metre of table: a box of half width radius fills TABLE metres, more with zoom */
export function tableScale(radius, zoom = 1) { return (2 * radius) / (TABLE * Math.max(0.05, zoom)); }
/* the rig: room (table) space to world space. focus and anchor are [x, y, z]; turn is the model's turn on the table, in radians */
export function rigMatrix(focus, anchor, scale, turn, out = new THREE.Matrix4()) {
  const t1 = new THREE.Matrix4().makeTranslation(focus[0], focus[1], focus[2]), s = new THREE.Matrix4().makeScale(scale, scale, scale);
  const r = new THREE.Matrix4().makeRotationY(-turn), t2 = new THREE.Matrix4().makeTranslation(-anchor[0], -anchor[1], -anchor[2]);
  return out.copy(t1).multiply(s).multiply(r).multiply(t2);
}
/* the four walls of the box round the focus, and a roof cut when cut is a height. three keeps what is on the plane's positive side */
export function boxPlanes(focus, radius, cut = null, out = []) {
  const P = (nx, ny, nz, c) => new THREE.Plane(new THREE.Vector3(nx, ny, nz), c);
  out.length = 0;
  out.push(P(1, 0, 0, radius - focus[0]), P(-1, 0, 0, radius + focus[0]), P(0, 0, 1, radius - focus[2]), P(0, 0, -1, radius + focus[2]));
  if (cut !== null && cut !== undefined) out.push(P(0, -1, 0, cut));
  return out;
}
/* a picture of aspect pa drawn to fill a screen of aspect sa with nothing stretched: the part of the picture to show, as repeat and offset */
export function coverFit(pa, sa) {
  if (!(pa > 0) || !(sa > 0)) return { repeat: [1, 1], offset: [0, 0] };
  if (pa > sa) { const rx = sa / pa; return { repeat: [rx, 1], offset: [(1 - rx) / 2, 0] }; }
  const ry = pa / sa; return { repeat: [1, ry], offset: [0, (1 - ry) / 2] };
}
/* the phone's turn in the room from its tilt sensor (degrees, as deviceorientation gives them) and the screen's turn: the usual sum */
const _zee = new THREE.Vector3(0, 0, 1), _eul = new THREE.Euler(), _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
export function phoneTurn(alpha, beta, gamma, screenDeg = 0, out = new THREE.Quaternion()) {
  const d = Math.PI / 180;
  _eul.set(beta * d, alpha * d, -gamma * d, 'YXZ'); out.setFromEuler(_eul); out.multiply(_q1); out.multiply(_q0.setFromAxisAngle(_zee, -screenDeg * d));
  return out;
}

const ASKED = typeof location !== 'undefined' ? arQuery(location.search) : null;
/* ?watch&ar watches the story on the table; a plain ?ar plays it there (owner, 14 December 2026: "It has to feel like more than just a way to watch the story"). */

export const AR = { asked: ASKED, play: !!(ASKED && !ASKED.watch), on: false, mode: null, started: false, ready: false, declined: false, placed: false, zoom: 1, turn: 0, err: '' };
export const arHolding = () => !!(ASKED && ASKED.watch && !AR.ready && !AR.declined);   /* engine/watch.js waits while the AR card is up and while the chosen way starts (permission prompts), so no story is missed */

const HOOKS = { focus: null, base: AR_DEFAULT.base, started: null, tap: null, hide: '', shake: null, lost: null };
/* arSetup also takes, for play on the table (?ar):
     started: () => true once the player has left the title screen (the AR card waits for it)
     tap: (x, y, camera) => true   a tap on the town at screen point x, y. camera sees the world as the table shows it, so the game's own
                                   pickPerson (engine/tap.js) and ground rays work with it: tap a person to talk, a spot to walk there
     hide: '#stick'                CSS selectors of the game's own controls that make no sense on a table (a joystick), hidden while it is on
   and, for a disaster on the table (Port Royal's earthquake, owner, 14 December 2026):
     shake: () => 0..1             how hard the ground shakes now (the game's own shake, already 0 or small for reduced motion). The model
                                   shakes on the table, which stays still, and a phone that can buzz (navigator.vibrate, Android) buzzes
     lost: () => null | { objects, before, after, words }   what the disaster took. While it is not null a "See the town before" button
                                   shows; pressed, before() puts the objects back as they were, they are drawn as pale shapes, and after()
                                   puts them back as they are now, all inside one frame, so the game never sees the change. words is the
                                   line shown when the shapes come up */
export function arSetup(opts = {}) { for (const k of ['focus', 'started', 'tap', 'shake', 'lost']) if (opts[k]) HOOKS[k] = opts[k]; if (typeof opts.base === 'number') HOOKS.base = opts.base; if (opts.hide) HOOKS.hide = opts.hide; }
/* the shake of the model on its table: a few millimetres of sway and a little tilt, never more than amp x 4 mm and amp x 0.014 rad.
   Sums of sines at unrelated rates, so it never settles into a rhythm. Pure, for the checks (tests/ar.mjs). */
export function shakeOffset(t, amp) {
  const a = Math.max(0, Math.min(1, amp || 0)), w = (f, p) => (Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4);
  return { x: 0.004 * a * w(31, 0), y: 0.0015 * a * w(43, 1.1), z: 0.004 * a * w(27, 2.3), rx: 0.014 * a * w(23, 0.4), rz: 0.014 * a * w(29, 3.1) };
}
/* how much bigger a game draws its marks (talk marks, the ring where you tapped) while the town is on a table, so a finger can find them */
export const arMark = () => (AR.on ? 3 : 1);

/* ---------- the page's frames, run from the AR session's frames while one is on ---------- */
/* Put in at load (before engine/watch.js wraps the clock), and only when the address asks for AR. Off a session it hands frames straight on. */
const XQ = []; let xrLive = false;
const FR = { nRAF: null, nCAF: null, pend: new Map(), alias: new Map(), id: 3e9 };
if (ASKED && typeof window !== 'undefined' && window.requestAnimationFrame) {
  FR.nRAF = window.requestAnimationFrame.bind(window); FR.nCAF = window.cancelAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    const id = ++FR.id;
    if (xrLive) XQ.push([id, cb]);
    else { const n = FR.nRAF((t) => { FR.pend.delete(id); cb(t); }); FR.pend.set(id, { n, cb }); }
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    const p = FR.pend.get(id); if (p) { FR.nCAF(p.n); FR.pend.delete(id); return; }
    const i = XQ.findIndex((e) => e[0] === id); if (i >= 0) { XQ.splice(i, 1); return; }
    FR.nCAF(id);
  };
}
function framesToSession(on) {
  if (on === xrLive || !FR.nRAF) return; xrLive = on;
  if (on) { for (const [id, p] of FR.pend) { FR.nCAF(p.n); XQ.push([id, p.cb]); } FR.pend.clear(); return; }
  for (const [id, cb] of XQ.splice(0)) { const n = FR.nRAF((t) => { FR.pend.delete(id); cb(t); }); FR.pend.set(id, { n, cb }); }
}

/* ---------- the view ---------- */
const V = {
  rig: null, cam: null, props: null, wet: null, water: null, sea: null, shake: 0, buzzAt: 0, buzzing: false, old: false, oldAt: 0, ref: null, plinth: null, reticle: null, table: null, bg: null, bgCam: null, bgMat: null, video: null,
  focus: null, radius: AR_DEFAULT.radius, cut: null, planes: [], last: 0, hideList: [], hideAt: 0, drew: false, lastArgs: null,
  anchor: [0, -0.35, -0.55], orbit: { yaw: 0, pitch: 0.62, dist: 0.85 }, phone: null, phoneZero: null, hit: null, hitSource: null, session: null,
};
const _m = new THREE.Matrix4(), _v = new THREE.Vector3();

function woodTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#7a5434'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${40 + (i * 37) % 50},${24 + (i * 13) % 20},10,${0.12 + (i % 5) * 0.04})`; g.lineWidth = 1 + (i % 3); g.beginPath(); const y = (i * 53) % 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 6 * Math.sin(i), 170, y - 6 * Math.cos(i), 256, y + 2); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function roomTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(256, 200, 30, 256, 256, 420); r.addColorStop(0, '#e9dcc6'); r.addColorStop(0.6, '#b7a487'); r.addColorStop(1, '#5d5143');
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function build() {
  if (V.rig) return;
  V.rig = new THREE.Group(); V.rig.name = 'ar rig'; V.rig.matrixAutoUpdate = false;
  V.cam = new THREE.PerspectiveCamera(60, 1, 0.01, 40); V.cam.name = 'ar camera'; V.rig.add(V.cam);
  V.props = new THREE.Scene();
  V.props.add(new THREE.HemisphereLight(0xfff4e6, 0x6b5a48, 2.2)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(0.4, 1, 0.6); V.props.add(d);
  /* the wooden base under the cut world: wood on the sides, earth on top (seen through the sea and at the cut edge) */
  const wood = woodTex(), side = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }), top = new THREE.MeshStandardMaterial({ color: 0x5e4a33, roughness: 1 });
  V.plinth = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [side, side, top, side, side, side]); V.plinth.name = 'ar base'; V.props.add(V.plinth);
  /* the sea's side: the game's sea is a sheet, so where the box cuts it there is no water under it, only a gap down to the base. The table fills
     that with a clear blue-green block, like the resin of a model harbour, from the base to just under the sea (focus().sea), so its top never
     meets the game's sea at one depth (no flicker, owner rule 8) and only its sides show, drawn over the town so hulls show through */
  V.wet = new THREE.Scene(); V.wet.add(new THREE.HemisphereLight(0xe8f4ff, 0x40566a, 2.4));
  V.water = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x2f7d86, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.72, depthWrite: false }));
  V.water.name = 'ar sea'; V.water.renderOrder = 2; V.wet.add(V.water);
  /* room space things ride in V.ref, whose matrix is the rig's: the pretend table and the ring that shows where the town will go */
  V.ref = new THREE.Group(); V.ref.matrixAutoUpdate = false; V.props.add(V.ref);
  const tw = woodTex(); tw.repeat.set(3, 2);
  V.table = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.55 })); V.table.rotation.x = -Math.PI / 2; V.table.visible = false; V.ref.add(V.table);
  const ring = new THREE.Group();
  ring.add(new THREE.Mesh(new THREE.RingGeometry(0.07, 0.085, 48), new THREE.MeshBasicMaterial({ color: 0x301c08, side: THREE.DoubleSide, toneMapped: false })));
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.074, 0.081, 48), new THREE.MeshBasicMaterial({ color: 0xffe28c, side: THREE.DoubleSide, toneMapped: false })); inner.position.y = 0.0005; inner.rotation.x = 0; ring.add(inner);
  for (const m of ring.children) m.rotation.x = -Math.PI / 2;
  V.reticle = ring; ring.visible = false; V.ref.add(ring);
  /* the picture behind: the camera's or the pretend room */
  V.bg = new THREE.Scene(); V.bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  V.bgMat = new THREE.MeshBasicMaterial({ map: roomTex(), toneMapped: false, depthTest: false, depthWrite: false });
  V.bg.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), V.bgMat));
  for (const o of [V.rig, V.cam, V.plinth, V.water, V.table, V.reticle]) { o.userData.noAudit = true; o.raycast = () => {}; }
}

/* things the box cannot cut or that belong to the sky: left out of the picture while it is drawn (looked for again once a second) */
function hideables(scene) {
  const out = [];
  scene.traverse((o) => {
    if (!o.visible) return;
    const m = o.material, raw = m && !Array.isArray(m) && m.isShaderMaterial && !m.clipping;
    if (o.userData.sky || o.userData.far || o.name === 'sky' || o.name === 'clouds' || raw) out.push(o);
  });
  return out;
}

function storyAt(camera) {
  let f = null; try { f = HOOKS.focus ? HOOKS.focus() : null; } catch (e) { f = null; }
  const at = f && f.at ? f.at : [camera.position.x, 0, camera.position.z];
  return { at, radius: f && f.radius > 0 ? f.radius : AR_DEFAULT.radius, cut: f && f.cut != null ? f.cut : null, sea: f && typeof f.sea === 'number' ? f.sea : null };
}
/* the box eases after the story (it snaps when the story jumps to another place) */
function follow(camera, dt) {
  const s = storyAt(camera);
  if (!V.focus || Math.hypot(s.at[0] - V.focus[0], s.at[2] - V.focus[2]) > Math.max(s.radius, V.radius) * 1.5) { V.focus = s.at.slice(); V.radius = s.radius; }
  else { const k = 1 - Math.exp(-1.2 * dt); for (let i = 0; i < 3; i++) V.focus[i] += (s.at[i] - V.focus[i]) * k; V.radius += (s.radius - V.radius) * (1 - Math.exp(-2.5 * dt)); }
  V.cut = s.cut; V.sea = typeof s.sea === 'number' ? s.sea : null;
}
const _sj = new THREE.Matrix4(), _sr = new THREE.Matrix4(), _st = new THREE.Matrix4(), _se = new THREE.Euler();
function place(dt) {
  const scale = tableScale(V.radius, AR.zoom), top = HOOKS.base, depth = 0.05 * scale;
  /* the table's top is the bottom of the base, so the base stands on the table and the town on the base (with the focus's own height the
     base and the sea sat under the pretend table's top and only the town showed) */
  rigMatrix([V.focus[0], top - depth, V.focus[2]], V.anchor, scale, AR.turn, V.rig.matrix);
  /* the shake: the room is moved a little under the town, so the town and its base shake while the table (which rides with the rig) and,
     in real AR, the real table stay still */
  if (V.shake > 0.001) { const o = shakeOffset(performance.now() / 1000, V.shake), a = V.anchor;
    _sj.makeTranslation(a[0], a[1], a[2]).multiply(_sr.makeRotationFromEuler(_se.set(o.rx, 0, o.rz))).multiply(_st.makeTranslation(o.x - a[0], o.y - a[1], o.z - a[2]));
    V.rig.matrix.multiply(_sj); }
  V.rig.matrixWorldNeedsUpdate = true; V.rig.updateMatrixWorld(true);
  V.ref.matrix.copy(V.rig.matrix); V.ref.matrixWorldNeedsUpdate = true;
  /* the base: the box's own size, from its top down to a thickness of 5 cm on the table */
  const w = V.radius * 2 * 0.999;
  V.plinth.scale.set(w, depth, w); V.plinth.position.set(V.focus[0], top - depth / 2, V.focus[2]); V.plinth.updateMatrixWorld();
  if (V.sea !== null && V.sea - 0.03 > top) { const sy = V.sea - 0.03; V.water.scale.set(w, sy - top, w); V.water.position.set(V.focus[0], (sy + top) / 2, V.focus[2]); V.water.updateMatrixWorld(); }
  boxPlanes(V.focus, V.radius, V.cut, V.planes);
  /* the camera in room space, when this file moves it (in real AR the phone moves it) */
  if (AR.mode === 'xr') return;
  /* three leaves a camera's own scale out of its view (Camera.updateMatrixWorld), so off a session the view is in world metres and the near and far
     limits must be too. In real AR three's session camera keeps the rig's scale, and they stay in room metres (0.01 to 40). */
  if (Math.abs(V.cam.near - 0.01 * scale) > 1e-6 * scale) { V.cam.near = 0.01 * scale; V.cam.far = 40 * scale; V.cam.updateProjectionMatrix(); }
  const a = V.anchor;
  if (AR.mode === 'window' && V.phone) { V.cam.position.set(0, 0, 0); V.cam.quaternion.copy(V.phone); }
  else { const o = V.orbit, c = Math.cos(o.pitch); V.cam.position.set(a[0] + Math.sin(o.yaw) * c * o.dist, a[1] + Math.sin(o.pitch) * o.dist, a[2] + Math.cos(o.yaw) * c * o.dist); _m.lookAt(V.cam.position, _v.set(a[0], a[1], a[2]), V.cam.up); V.cam.quaternion.setFromRotationMatrix(_m); }   /* aimed in room space (Object3D.lookAt takes a world point) */
  V.cam.updateMatrixWorld(true);
}

/* draw(): engine/look.js hands over the frame while AR is on. run(paint) is the engine's own frame setup (light from the sky, contact
   shadows) with paint() in place of the screen picture. */
export function arDraw(renderer, scene, camera, run) {
  build();
  const now = performance.now(), dt = Math.min(0.1, (now - (V.last || now)) / 1000); V.last = now;
  V.lastArgs = [renderer, scene, camera, run]; V.drew = true;
  follow(camera, dt);
  let sh = 0; try { sh = HOOKS.shake ? Math.max(0, Math.min(1, +HOOKS.shake() || 0)) : 0; } catch (er) { sh = 0; }
  V.shake = sh; buzz(sh, now); oldButton();
  run(() => paint(renderer, scene));
}
/* a phone that can buzz does, in short pulses, while the ground shakes hard (Android Chrome; iPhones cannot) */
function buzz(a, now) {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;
  if (a > 0.3 && AR.on) { if (now - V.buzzAt > 260) { V.buzzAt = now; V.buzzing = true; try { navigator.vibrate(Math.round(60 + 140 * a)); } catch (er) { /* not allowed yet */ } } }
  else if (V.buzzing) { V.buzzing = false; try { navigator.vibrate(0); } catch (er) { /* fine */ } }
}
/* "See the town before": the button shows while the game says something was lost; the pale shapes are drawn in paint() */
let LOST = null;
function oldButton() {
  try { LOST = HOOKS.lost && AR.on ? HOOKS.lost() : null; } catch (er) { LOST = null; }
  const b = ui().tools.querySelector('.old'), want = !!LOST; if (b.hidden === want) b.hidden = !want;
  if (!want && V.old) V.old = false;
  const label = V.old ? 'Hide the town before' : 'See the town before'; if (b.textContent !== label) b.textContent = label;
}
/* front faces only, and it writes depth, so each house is one clean pale shape rather than every wall inside it stacked up */
const GHOST = new THREE.MeshBasicMaterial({ color: 0xffe7a8, transparent: true, opacity: 0.34, depthWrite: true, toneMapped: false });
const GHOST_LAYER = 29;   /* a spare layer: the lost pieces join it for one pass, drawn with one material and nothing else */
function ghosts(renderer, scene) {
  const L = LOST; if (!L || !L.objects || !L.objects.length) return;
  GHOST.opacity = 0.3 + 0.08 * Math.sin((performance.now() - V.oldAt) / 450);
  const mask = V.cam.layers.mask, over = scene.overrideMaterial; let n = 0;
  try {
    L.before();
    for (const o of L.objects) { o.updateMatrixWorld(true); o.traverse((m) => { if (m.isMesh) { m.layers.enable(GHOST_LAYER); n++; } }); }
    V.cam.layers.set(GHOST_LAYER); scene.overrideMaterial = GHOST;
    renderer.render(scene, V.cam);
  } finally {
    V.cam.layers.mask = mask; scene.overrideMaterial = over;
    for (const o of L.objects) o.traverse((m) => { if (m.isMesh) m.layers.disable(GHOST_LAYER); });
    L.after(); for (const o of L.objects) o.updateMatrixWorld(true);
  }
  V.ghostN = n;   /* for the checks: how many pieces were drawn pale */
}
function paint(renderer, scene) {
  const xr = AR.mode === 'xr';
  if (xr && !AR.placed && V.hit) V.anchor = V.hit.slice();
  place();
  if (!xr) { const el = renderer.domElement, w = el.clientWidth || 1, h = el.clientHeight || 1; if (Math.abs(V.cam.aspect - w / h) > 1e-3) { V.cam.aspect = w / h; V.cam.updateProjectionMatrix(); }
    if (V.video && V.bgMat.map && V.bgMat.map.isVideoTexture) { const f = coverFit((V.video.videoWidth || 16) / (V.video.videoHeight || 9), w / h); V.bgMat.map.repeat.set(...f.repeat); V.bgMat.map.offset.set(...f.offset); } }
  V.reticle.visible = xr && !AR.placed && !!V.hit; if (V.reticle.visible) V.reticle.position.set(...V.anchor);
  V.table.visible = AR.mode === 'preview' || (AR.mode === 'window' && !V.video); if (V.table.visible) V.table.position.set(V.anchor[0], V.anchor[1] - 0.002, V.anchor[2]);
  const showWorld = !xr || AR.placed || !!V.hit;
  const now = performance.now(); if (now - V.hideAt > 1000) { V.hideAt = now; V.hideList = hideables(scene); }
  const bg = scene.background, fog = scene.fog, f0 = fog && [fog.near, fog.far, fog.density], ac = renderer.autoClear, ca = renderer.getClearAlpha(), cp = renderer.clippingPlanes;
  const hidden = []; for (const o of V.hideList) if (o.visible) { o.visible = false; hidden.push(o); }
  try {
    scene.background = null; if (fog) { if (fog.isFog) { fog.near = 1e8; fog.far = 2e8; } else fog.density = 0; }
    renderer.setClearAlpha(0); renderer.autoClear = false; renderer.clear();
    if (!xr) renderer.render(V.bg, V.bgCam);
    V.plinth.visible = showWorld; renderer.clippingPlanes = []; renderer.render(V.props, V.cam);
    if (showWorld) { renderer.clippingPlanes = V.planes; renderer.render(scene, V.cam); }
    if (showWorld && V.sea !== null && V.sea - 0.03 > HOOKS.base) { renderer.clippingPlanes = []; renderer.render(V.wet, V.cam); }
    if (showWorld && V.old && LOST) { renderer.clippingPlanes = V.planes; ghosts(renderer, scene); }
  } finally {
    for (const o of hidden) o.visible = true;
    scene.background = bg; if (fog) { if (fog.isFog) { fog.near = f0[0]; fog.far = f0[1]; } else fog.density = f0[2]; }
    renderer.autoClear = ac; renderer.setClearAlpha(ca); renderer.clippingPlanes = cp;
  }
}

/* the camera a game uses to read a tap: where the table's camera is in the world, unscaled, with near and far in world metres */
const PICK = new THREE.PerspectiveCamera(), _pp = new THREE.Vector3(), _pq = new THREE.Quaternion(), _ps = new THREE.Vector3();
function pickCam() {
  V.cam.updateMatrixWorld(true); V.cam.matrixWorld.decompose(_pp, _pq, _ps);
  const el = RENDERER && RENDERER.domElement, w = (el && el.clientWidth) || innerWidth, h = (el && el.clientHeight) || innerHeight;
  PICK.position.copy(_pp); PICK.quaternion.copy(_pq); PICK.fov = V.cam.fov; PICK.aspect = AR.mode === 'xr' ? innerWidth / innerHeight : w / h;
  PICK.near = 0.01 * _ps.x; PICK.far = 40 * _ps.x; PICK.updateProjectionMatrix(); PICK.updateMatrixWorld(true);
  return PICK;
}

/* ---------- starting and stopping ---------- */
let RENDERER = null;
export function arRenderer(renderer) { RENDERER = renderer; }   /* look.js names the renderer the first time it draws */

async function canXR() { try { return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); } catch (e) { return false; } }
async function startXR() {
  const r = RENDERER; if (!r) throw new Error('the game has not drawn yet');
  const root = document.body;
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay', 'local-floor'], domOverlay: { root } });
  build(); V.cam.near = 0.01; V.cam.far = 40; V.cam.updateProjectionMatrix(); V.session = session; AR.mode = 'xr'; AR.placed = false; V.hit = null;
  session.addEventListener('end', () => stopXR());   /* first, so a session that fails while starting is still tidied away */
  r.xr.enabled = true; r.xr.setReferenceSpaceType('local'); try { r.xr.setFramebufferScaleFactor(0.8); } catch (e) { /* the default */ }
  await r.xr.setSession(session);
  document.body.classList.add('ar-xr'); r.domElement.style.visibility = 'hidden';   /* the overlay is the page: the canvas must not cover the room */
  const viewer = await session.requestReferenceSpace('viewer'); V.hitSource = await session.requestHitTestSource({ space: viewer });
  session.addEventListener('select', () => { if (!AR.placed && V.hit) { AR.placed = true; V.placedAt = performance.now(); V.anchor = V.hit.slice(); hint(AR.play ? 'Tap a spot to walk there. Tap a person to talk.' : 'The town is on the table. Drag to turn it. Pinch to change its size.'); } });
  framesToSession(true);
  r.setAnimationLoop((t, frame) => {
    if (frame && V.hitSource && !AR.placed) { const ref = r.xr.getReferenceSpace(), hits = frame.getHitTestResults(V.hitSource); if (hits.length) { const p = hits[0].getPose(ref); if (p) { const q = p.transform.position; V.hit = [q.x, q.y, q.z]; } } else V.hit = null; }
    V.drew = false; for (const [, cb] of XQ.splice(0)) { try { cb(t); } catch (e) { AR.err = String(e && e.message || e); } }
    if (!V.drew && V.lastArgs) arDraw(...V.lastArgs);   /* the story is paused: the town is still drawn, standing still */
  });
  AR.on = true; hint('Point your phone at a table. Move it slowly. Then tap.');
}
function stopXR(quiet = false) {
  const r = RENDERER; if (!V.session) return; V.session = null; V.hitSource = null;
  framesToSession(false); if (r) { r.setAnimationLoop(null); r.xr.enabled = false; r.domElement.style.visibility = ''; }
  V.cam.near = 0.01; V.cam.far = 40; V.cam.updateProjectionMatrix(); document.body.classList.remove('ar-xr'); AR.on = false; AR.mode = null; hint(''); buzz(0, 0);
  toolbar(false); if (AR.play) back(true); else if (!quiet) offer('AR has stopped. The story goes on here.');
}
async function startWindow() {
  /* both asked for inside the tap: Safari wants the tilt sensor asked for from a tap */
  const ori = typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  const cam = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }) : Promise.reject(new Error('no camera'));
  const [o, stream] = await Promise.all([ori, cam.catch(() => null)]);
  if (!stream) { startPreview('No camera here, so the town sits on a pretend table.'); return; }
  const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = stream; await v.play().catch(() => {});
  V.video = v; const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; build(); V.bgMat.map = t; V.bgMat.needsUpdate = true;
  AR.mode = 'window'; AR.on = true; V.anchor = [0, -0.35, -0.55];
  if (o === 'granted') {
    const screenDeg = () => (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (window.orientation || 0));
    const zero = new THREE.Quaternion(), raw = new THREE.Quaternion();
    addEventListener('deviceorientation', (e) => {
      if (e.alpha === null || e.beta === null) return;
      phoneTurn(e.alpha, e.beta, e.gamma || 0, screenDeg(), raw);
      if (!V.phoneZero) { _v.set(0, 0, -1).applyQuaternion(raw); zero.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(-_v.x, -_v.z)); V.phoneZero = zero; }
      V.phone = (V.phone || new THREE.Quaternion()).copy(V.phoneZero).multiply(raw);
    });
  }
  hint(o === 'granted' ? 'Hold your phone up and look down to find the town.' : 'Drag to look around the town. Pinch to change its size.');
}
function startPreview(why) {
  build(); AR.mode = 'preview'; AR.on = true; V.anchor = [0, 0, 0]; V.bgMat.map = V.bgMat.map && !V.bgMat.map.isVideoTexture ? V.bgMat.map : roomTex(); V.bgMat.needsUpdate = true;
  hint(why || 'Drag to look around the town. Use the wheel or pinch to change its size.');
}
function stopAR(quiet = false) { if (V.session) { const s = V.session; stopXR(quiet); s.end().catch(() => {}); return; }   /* tidied here, not left to the session's end event: a session that failed while starting may never send it */
  if (V.video && V.video.srcObject) { for (const t of V.video.srcObject.getTracks()) t.stop(); V.video = null; }
  AR.on = false; AR.mode = null; buzz(0, 0); toolbar(false); hint(''); if (AR.play && !quiet) back(true); }

/* the walk-round view starts far enough back for the whole table to fit: further on a screen held upright, which is narrow */
export function orbitStart(aspect) { return { yaw: 0, pitch: 0.62, dist: aspect >= 1 ? 0.85 : Math.min(1.6, 0.85 / Math.max(0.45, aspect) * 0.8) }; }
function resetOrbit() { const el = RENDERER && RENDERER.domElement, w = (el && el.clientWidth) || innerWidth, h = (el && el.clientHeight) || innerHeight; V.orbit = orbitStart(w / h); }

/* ---------- touch: one finger turns the town (or walks round it), two fingers change its size ---------- */
const PT = new Map(); let pinch0 = 0, zoom0 = 1;
function onUI(e) { const t = e.target; return !!(t && t.closest && t.closest('button, #arcard, #watchbar, #watchask, a, input')); }
/* a press on the town itself (the canvas, or the page in real AR, where the canvas is hidden), not on a button or a box of words */
function onWorld(e) { const t = e.target; return !!t && (t === (RENDERER && RENDERER.domElement) || t === document.body || t === document.documentElement || t.id === 'watchshield'); }
const TAP = { id: null, x: 0, y: 0, t: 0, moved: false };
function wireTouch() {
  /* play on the table: a press on the town belongs to the table, not to the game's look-round drag or its joystick. A short press that hardly
     moves is a tap, handed to the game with the table's camera (arSetup tap): a person to talk to, or a spot to walk to */
  if (AR.play) {
    const mine = (e) => AR.on && onWorld(e);
    addEventListener('pointerdown', (e) => { if (!mine(e)) return; e.stopImmediatePropagation(); if (TAP.id === null && PT.size === 0) Object.assign(TAP, { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false }); else TAP.id = null; }, true);
    addEventListener('pointermove', (e) => { if (e.pointerId === TAP.id && Math.hypot(e.clientX - TAP.x, e.clientY - TAP.y) > 10) TAP.moved = true; if (mine(e)) e.stopImmediatePropagation(); }, true);
    addEventListener('pointerup', (e) => {
      if (e.pointerId !== TAP.id) { if (mine(e)) e.stopImmediatePropagation(); return; }
      TAP.id = null; if (!AR.on) return; if (onWorld(e)) e.stopImmediatePropagation();
      if (TAP.moved || performance.now() - TAP.t > 400) return;
      if (AR.mode === 'xr' && (!AR.placed || performance.now() - (V.placedAt || 0) < 600)) return;   /* that tap put the town down */
      try { if (HOOKS.tap) HOOKS.tap(e.clientX, e.clientY, pickCam()); } catch (er) { AR.err = String(er && er.message || er); }
    }, true);
    for (const t of ['click', 'touchstart', 'touchmove', 'mousedown', 'contextmenu']) addEventListener(t, (e) => { if (AR.on && onWorld(e)) e.stopImmediatePropagation(); }, true);
  }
  addEventListener('pointerdown', (e) => { if (!AR.on || onUI(e)) return; PT.set(e.pointerId, [e.clientX, e.clientY]); if (PT.size === 2) { const [a, b] = [...PT.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = AR.zoom; } }, true);
  addEventListener('pointermove', (e) => { if (!AR.on || !PT.has(e.pointerId)) return; const p = PT.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; PT.set(e.pointerId, [e.clientX, e.clientY]);
    if (PT.size >= 2) { const [a, b] = [...PT.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0 > 0) AR.zoom = Math.max(0.35, Math.min(4, zoom0 * d / pinch0)); return; }
    if (AR.mode === 'preview' || (AR.mode === 'window' && !V.phone)) { V.orbit.yaw -= dx * 0.006; V.orbit.pitch = Math.max(0.12, Math.min(1.45, V.orbit.pitch + dy * 0.005)); }
    else AR.turn += dx * 0.006; }, true);
  const up = (e) => { PT.delete(e.pointerId); if (PT.size < 2) pinch0 = 0; };
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  addEventListener('wheel', (e) => { if (!AR.on) return; AR.zoom = Math.max(0.35, Math.min(4, AR.zoom * Math.exp(-e.deltaY * 0.0012))); }, { passive: true, capture: true });
}

/* ---------- the words on the screen: the start card, a hint line and two small buttons ---------- */
const CSS = `
#arcard{position:fixed;inset:0;z-index:2147483400;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.72);font-family:Georgia,'Times New Roman',serif;color:#f6efe2;padding:20px}
#arcard[hidden]{display:none}
#arcard .ac{max-width:460px;background:#2a2119;border:1px solid #8a6a43;border-radius:14px;padding:22px 22px 18px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#arcard h2{margin:0 0 10px;font-size:1.5rem;color:#ffe28c}
#arcard p{margin:0 0 10px;font-size:1.05rem;line-height:1.45}
#arcard .acb{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
#arcard button,#artools button{font:inherit;font-size:1rem;border-radius:10px;padding:10px 16px;cursor:pointer;border:1px solid #8a6a43;background:#3a2d21;color:#f6efe2}
#arcard button.go{background:#ffe28c;color:#301c08;border-color:#301c08;font-weight:bold}
#arhint{position:fixed;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));z-index:2147483150;max-width:min(88vw,520px);text-align:center;background:rgba(20,15,10,.72);color:#f6efe2;font:15px/1.35 Georgia,serif;padding:8px 14px;border-radius:10px;pointer-events:none;transition:opacity .6s}
#arhint[hidden]{display:none}
#artools{position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:2147483150;display:flex;gap:8px}
#artools[hidden]{display:none}
#artools button{font-size:.9rem;padding:7px 12px;background:rgba(42,33,25,.85)}
#artools .old{background:#d9a441;color:#2a1d10;border-color:#f3d48a;font-weight:600}
body.ar-xr,html:has(body.ar-xr){background:transparent!important}
body.ar-on #arhint{top:calc(max(12px,env(safe-area-inset-top)) + 46px)}
body.ar-play #artools,#arback{top:38%;flex-direction:column}
#arback{position:fixed;left:max(10px,env(safe-area-inset-left));z-index:2147483150;font:inherit;font-size:.9rem;border-radius:10px;padding:7px 12px;cursor:pointer;border:1px solid #8a6a43;background:rgba(42,33,25,.85);color:#f6efe2}
#arback[hidden]{display:none}
body.ar-play #arhint{top:auto;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 150px)}
`;
let EL = null;
function ui() {
  if (EL) return EL;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const card = document.createElement('div'); card.id = 'arcard'; card.hidden = true; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'arcardh');
  card.innerHTML = '<div class="ac"><h2 id="arcardh">' + (AR.play ? 'Play on your table' : 'See the story on your table') + '</h2><div class="acw"></div><div class="acb"><button type="button" class="go">Start</button><button type="button" class="no">Watch without AR</button></div></div>';
  const hintEl = document.createElement('div'); hintEl.id = 'arhint'; hintEl.hidden = true; hintEl.setAttribute('aria-live', 'polite');
  const tools = document.createElement('div'); tools.id = 'artools'; tools.hidden = true;
  tools.innerHTML = '<button type="button" class="old" hidden>See the town before</button><button type="button" class="move">Move it</button><button type="button" class="reset">Reset</button><button type="button" class="stop">Stop AR</button>';
  for (const b of tools.querySelectorAll('button')) b.addEventListener('beforexrselect', (e) => e.preventDefault());
  tools.querySelector('.move').onclick = () => { AR.placed = false; hint('Point your phone at a table. Then tap.'); };
  tools.querySelector('.reset').onclick = () => { AR.zoom = 1; AR.turn = 0; resetOrbit(); V.phoneZero = null; };
  tools.querySelector('.stop').onclick = () => stopAR();
  tools.querySelector('.old').onclick = () => { V.old = !V.old; if (V.old) { V.oldAt = performance.now(); if (LOST && LOST.words) hint(LOST.words); } oldButton(); };
  const backEl = document.createElement('button'); backEl.id = 'arback'; backEl.type = 'button'; backEl.hidden = true; backEl.textContent = 'Play on the table';
  backEl.onclick = () => { backEl.hidden = true; offer(''); };
  document.body.append(card, hintEl, tools, backEl);
  EL = { card, words: card.querySelector('.acw'), go: card.querySelector('.go'), no: card.querySelector('.no'), hint: hintEl, tools, back: backEl };
  return EL;
}
let hintT = 0;
function hint(text) { const e = ui(); clearTimeout(hintT); e.hint.textContent = text; e.hint.hidden = !text; e.hint.style.opacity = '1'; if (text) hintT = setTimeout(() => { e.hint.style.opacity = '0'; }, 7000); }
function toolbar(on) { const e = ui(); e.tools.hidden = !on; e.tools.querySelector('.move').hidden = AR.mode !== 'xr'; document.body.classList.toggle('ar-on', !!on); document.body.classList.toggle('ar-play', !!on && AR.play);
  if (HOOKS.hide) for (const el of document.querySelectorAll(HOOKS.hide)) el.style.visibility = on ? 'hidden' : ''; }
function back(on) { const e = ui(); e.back.hidden = !on; }
const PLAY = 'Then tap a spot to walk there. Tap a person to talk.';
const WORDS = {
  xr: ['Point your phone at a table or the floor.', 'Tap the screen to put the town there.', 'Keep a clear space around you.'],
  window: ['Your camera shows the room behind the town.', 'Hold your phone up and look down to find it.', 'Stay in one place while you watch.'],
  preview: ['The town sits on a small table.', 'Drag to walk round it. Use the wheel to change its size.'],
};
function offer(note) {
  const e = ui(); e.card.hidden = false;
  const words = AR.play ? [...WORDS[AR.want].slice(0, 2), AR.want === 'xr' ? PLAY : PLAY.replace(/^Then t/, 'T'), ...WORDS[AR.want].slice(2)] : WORDS[AR.want];
  e.words.innerHTML = (note ? `<p>${note}</p>` : '') + words.map((t) => `<p>${AR.play ? t.replace('while you watch', 'while you play') : t}</p>`).join('');
  e.no.textContent = AR.play ? 'Play on the screen' : AR.started ? 'Not now' : 'Watch without AR';
  e.go.focus();
}

async function arInit() {
  if (!ASKED || typeof document === 'undefined') return;
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  AR.want = ASKED.mode !== 'auto' ? ASKED.mode : (await canXR()) ? 'xr' : (touch && navigator.mediaDevices) ? 'window' : 'preview';
  if (AR.want === 'xr' && !(await canXR())) AR.want = touch ? 'window' : 'preview';
  const e = ui(); wireTouch();
  /* play: the card comes once the player has left the title screen (Start or a chapter), so the title's own buttons stay as they are */
  /* a game that plays on the table gives arSetup both started and tap; until it has, and has started, there is no card */
  if (AR.play) await new Promise((ok) => { const t = setInterval(() => { let on = false; try { on = !!(HOOKS.tap && HOOKS.started && HOOKS.started()); } catch (er) { on = false; } if (on) { clearInterval(t); ok(); } }, 300); });
  offer('');
  e.go.onclick = async () => {
    try { audioInit(); AU.ctx && AU.ctx.resume(); } catch (er) { /* the story plays without sound */ }
    e.card.hidden = true; AR.started = true; AR.zoom = 1; AR.turn = 0; resetOrbit();
    back(false);
    try { if (AR.want === 'xr') await startXR(); else if (AR.want === 'window') await startWindow(); else startPreview(); toolbar(true); if (AR.play && AR.want !== 'xr') hint('Tap a spot to walk there. Tap a person to talk.'); }
    catch (er) { AR.err = String(er && er.message || er); stopAR(true); startPreview('AR would not start here, so the town sits on a pretend table.'); toolbar(true); }
    finally { AR.ready = true; }   /* the story starts once the town can be seen */
  };
  e.no.onclick = () => { try { audioInit(); AU.ctx && AU.ctx.resume(); } catch (er) { /* no sound */ } e.card.hidden = true; AR.declined = true; AR.started = true; if (AR.play) back(true); };
}
if (ASKED && typeof document !== 'undefined') { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', arInit); else arInit(); }
if (typeof window !== 'undefined' && ASKED) window.__ar = { AR, V, pick: pickCam, ghost: GHOST };   /* for the checks (tests/ar-view.mjs) */
