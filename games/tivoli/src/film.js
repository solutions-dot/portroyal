/* games/tivoli/src/film.js: Tivoli's short films (owner, 29 November 2026: "Moving day, Granny Ivy's flat at night and the waterfront"; "I also like the short
   cinematic at the start of moving day. Since we only have 1 in the game"). Three, played the same way as every game's films: the camera glides between
   shots, short spoken lines each also on screen (the caption bar #fightcap, the story voice through env.speak), the quiet music bed and the Skip button
   (engine/cine.js showCinematicSkip), and the chapter's place hidden and put back after.

     MOVING     chapter 2 opens on it: Back-o-Wall being cleared (a bulldozer in the lane), the new flats going up beyond it, Ivy and her gran with their handcart.
                Sources (docs/games/tivoli.md, "Back-o-Wall and the clearance"): cleared from 1963, the last part bulldozed on 12 July 1966; about 2,300 huts
                bulldozed between 1963 and 1966 (Hutton); new homes built where it stood; people still disagree about it. Nobody is hurt or forced on screen.
     FLAT       chapter 4 ends on it: that night in Gran Ivy's flat, the radio, the lamp turned low, the curtain drawn (the state of emergency was declared on
                23 May 2010, the evening before the street scene of chapter 5).
     WATERFRONT chapter 8, the last chapter, ends on it: Gran Ivy and you by Kingston Harbour at sunset.

   playFilm(env, spec) -> Promise (resolves when the film ends or is skipped). env: { scene, camera, speak(text) }. filmTick(dt) and filmAfter() are called
   by the game's frame loop while FILM.on. The bulldozer, the handcart and the building-site things are real models (engine/propmodels.js, CC BY, credited). */
import * as THREE from 'three';
import { showCinematicSkip } from '../../../engine/cine.js';
import { advanceFilmTime, sharedVoice } from '../../../engine/filmvoice.js';
import { cineBars } from '../../../engine/cinebars.js';   /* the shared letterbox bars and caption bar */
import { createSea } from '../../../engine/sea.js';
import { palm as floraPalm } from '../../../engine/flora.js';
import { hillRange } from '../../../engine/hills.js';
import { groundFeet } from '../../../engine/anim.js';
import { placeProp, loadProps } from '../../../engine/propmodels.js';
import { roundDot } from '../../../engine/dot.js';
import { LOOKS, loadBase, makeBody, bodyOf } from './cast.js';
import { buildBackOWall } from './backowall.js';
import { pace } from './walk.js';
import { sfx, sfxCue } from '../../../engine/sfx.js';   /* the shared kit: a film's `sounds` list plays through it (10 December 2026) */
import { bundle, tinTrunk } from '../../../engine/laundry.js';

export const FILM = { on: false, T: 0 };
const $ = (id) => document.getElementById(id);
const ease = (k) => k * k * (3 - 2 * k);
const M = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
let env = null, set = null, spec = null, saved = null, capTimer = null, hideSkip = null, resolveDone = null;

export function playFilm(e, s) {
  env = e; spec = s; const { scene, camera } = env;
  return new Promise(async (res) => {
    resolveDone = res;
    saved = { hidden: scene.children.filter((c) => c.visible && !c.isLight), lights: scene.children.filter((c) => c.isLight).map((l) => [l, l.intensity]), bg: scene.background, fog: scene.fog, fov: camera.fov };
    set = await s.build();
    saved.hidden.forEach((c) => (c.visible = false));
    saved.lights.forEach(([l]) => (l.intensity = l.isDirectionalLight ? 0 : (set.ambient ?? 1.9)));
    scene.add(set.group); scene.background = new THREE.Color(set.sky[0]); scene.fog = new THREE.Fog(set.sky[1], set.fog ? set.fog[0] : 40, set.fog ? set.fog[1] : 260);
    FILM.T = 0; FILM.said = -1; FILM.shot = -1; FILM.snd = 0; FILM.beds = s.beds || null; FILM.on = true; FILM.set = set;
    cineBars(true); hideSkip = showCinematicSkip(() => { sharedVoice().stopVoice(); finish(); }, { bed: s.bed || 'story' });
  });
}
function finish() {
  if (!FILM.on) return; FILM.on = false; const { scene, camera } = env;
  cineBars(false); if (hideSkip) hideSkip(); hideSkip = null; clearTimeout(capTimer); $('fightcap').hidden = true;
  if (set.stop) set.stop(); scene.remove(set.group);
  saved.hidden.forEach((c) => (c.visible = true)); saved.lights.forEach(([l, v]) => (l.intensity = v)); scene.background = saved.bg; scene.fog = saved.fog; camera.fov = saved.fov; camera.updateProjectionMatrix();
  set = null; const r = resolveDone; resolveDone = null; if (r) r();
}
export function filmTick(dt) {
  if (!FILM.on || !set || FILM.freeze) return;
  const voice = sharedVoice();
  FILM.T = advanceFilmTime(FILM.T, FILM.T + dt, spec.caps, spec.dur, voice.active());
  const T = FILM.T;
  let k = -1; for (let i = 0; i < spec.caps.length; i++) if (T >= spec.caps[i][0]) k = i;
  if (k >= 0 && k !== FILM.said) { FILM.said = k; const text = spec.caps[k][1]; if (env.speak) env.speak(text); const c = $('fightcap'); c.textContent = text; c.hidden = false; clearTimeout(capTimer); capTimer = setTimeout(function hideWhenQuiet() { if (voice.active()) capTimer = setTimeout(hideWhenQuiet, 100); else c.hidden = true; }, 4600); }
  const SN = spec.sounds || []; while (FILM.snd < SN.length && T >= SN[FILM.snd][0]) { const [, w, o] = SN[FILM.snd++]; if (!sfxCue(w)) sfx(w, o); }   /* a cue word first, else a kit name */
  if (set.tick) set.tick(T, dt);
  if (T >= spec.dur) finish();
}
export function filmAfter() {
  if (!FILM.on || !set) return; const { camera } = env, T = FILM.T; let k = 0; for (let i = 0; i < spec.shots.length; i++) if (T >= spec.shots[i].t) k = i;
  const sh = spec.shots[k], nx = spec.shots[k + 1], len = (nx ? nx.t : spec.dur) - sh.t, e = ease(Math.min(1, Math.max(0, (T - sh.t) / (len || 1))));
  if (FILM.shot !== k) { FILM.shot = k; camera.fov = sh.fov || 50; camera.updateProjectionMatrix(); }
  const P = sh.to ? sh.pos.map((v, i) => v + (sh.to[i] - v) * e) : sh.pos, L = sh.lookTo ? sh.look.map((v, i) => v + (sh.lookTo[i] - v) * e) : sh.look;
  camera.position.set(P[0], P[1], P[2]); camera.lookAt(L[0], L[1], L[2]);
}

/* ---------- small helpers for the sets ---------- */
async function person(look, x, z, ry, anim = 'Idle') { const L = LOOKS[look]; await loadBase(bodyOf(L)).catch(() => {}); const b = makeBody({ ...L, x, z, ry, anim }); b.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return b; }
function sun(g, col, inten, dir, ambient = [0xbfd4e8, 0x6a5a48, 0.5]) {
  const s = new THREE.DirectionalLight(col, inten); s.position.set(...dir); s.target.position.set(0, 0, 0); g.add(s, s.target);
  g.add(new THREE.HemisphereLight(ambient[0], ambient[1], ambient[2])); return s;
}
let puffTex = null;
function puffs(g, n = 18) {   /* soft dust from the bulldozer's blade and tracks */
  if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(210,190,160,0.55)'); gr.addColorStop(1, 'rgba(210,190,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
  const list = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; g.add(s); list.push({ s, age: 9, life: 2.4 }); }
  let i = 0; return { emit(x, y, z) { const p = list[i++ % n]; p.age = 0; p.life = 1.8 + Math.random(); p.s.position.set(x + (Math.random() - 0.5) * 1.2, y, z + (Math.random() - 0.5) * 1.2); p.s.visible = true; },
    tick(dt) { for (const p of list) { if (p.age >= p.life) { p.s.visible = false; continue; } p.age += dt; const k = p.age / p.life; p.s.position.y += dt * 0.6; const sz = 1 + 2.4 * k; p.s.scale.set(sz, sz, sz); p.s.material.opacity = 0.5 * (1 - k); } } };
}
function shell(g, x, z, w, d, floors, scaffold = true) {   /* a block of flats going up: bare block walls, open floor slabs, timber scaffolding on the front */
  const raw = M(0xb8b0a0, 1), slab = M(0x9c968a, 1), pole = M(0x7a6244, 0.95), plank = M(0x9a7a52, 0.95);
  for (let f = 0; f < floors; f++) { const y = f * 3; const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, d), raw); m.position.set(x, y + 1.3, z); g.add(m); const s = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.25, d + 0.4), slab); s.position.set(x, y + 2.75, z); g.add(s); }
  if (!scaffold) return;
  const fz = z + d / 2 + 0.7; for (let px = x - w / 2; px <= x + w / 2 + 0.01; px += 2.2) for (const dz of [0, 1.0]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, floors * 3 + 1), pole); p.position.set(px, (floors * 3 + 1) / 2, fz + dz); g.add(p); }
  for (let f = 1; f <= floors; f++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.05, 1.2), plank); b.position.set(x, f * 3 - 0.2, fz + 0.5); g.add(b); for (const dz of [0, 1.0]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, w + 0.4), pole); r.rotation.z = Math.PI / 2; r.position.set(x, f * 3 + 0.8, fz + dz); g.add(r); } }
}
const camEnv = () => env;

/* ---------- MOVING: chapter 2 opens on Back-o-Wall being cleared ---------- */
export const MOVING = {
  bed: 'story', dur: 25,
  sounds: [[1, 'bulldozer'], [9, 'bulldozer'], [17, 'bulldozer']],   /* a bulldozer's engine and tracks, the kit loop in 8 s bursts (it is shown pushing from the first shot) */
  caps: [[0.6, 'In the 1960s, Back-o-Wall was cleared.'], [6.6, 'Bulldozers knocked down the huts.'], [12.6, 'New flats went up where it stood.'], [18.4, 'It is moving day for Ivy and her gran.']],
  shots: [
    { t: 0, pos: [4, 2.2, 2.6], look: [-30, 1.6, 0], fov: 52, to: [2, 2.0, 2.2] },                       /* along the lane to the west, the bulldozer at the far end */
    { t: 6, pos: [-13, 1.5, 1.6], look: [-32, 1.2, 0.4], fov: 40, to: [-15, 1.5, 1.4] },   /* closer, down the open lane end: the bulldozer pushing, dust */                  /* closer, from the side: the bulldozer pushing, dust */
    { t: 12, pos: [-6, 3.5, 3], look: [-44, 6, -2], fov: 40, lookTo: [-48, 4.5, 4] },                      /* up and beyond: the new flats with scaffolding */
    { t: 18, pos: [1.6, 1.45, -1.9], look: [4.7, 1.1, 1.7], fov: 46, to: [2.6, 1.4, -1.4] },   /* from across the lane, in front of them: Ivy, her gran, the handcart, the trunk and bundle (the washing-line post no longer stands in the shot) */
  ],
  async build() {
    await loadProps(['dozer', 'handcart', 'barrow']);
    const pl = buildBackOWall({ shadows: !matchMedia('(pointer: coarse)').matches }), g = new THREE.Group(); g.add(pl.group);
    shell(g, -48, -4, 14, 9, 3); shell(g, -48, 12, 12, 8, 2); shell(g, -66, 4, 14, 9, 3, false);   /* the new flats going up beyond the cleared ground, west of the lane */
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), M(0x9a8a70, 1)); ground.rotation.x = -Math.PI / 2; ground.position.set(-50, 0.01, 2); g.add(ground);   /* cleared, bare earth */
    const dozer = placeProp(g, 'dozer', -42, 0.6, Math.PI);   /* nose along +x: it comes east along the cleared ground toward the lane end */
    const dust = puffs(g);
    const cart = placeProp(g, 'handcart', 4.2, 1.6, Math.PI * 0.92);
    const gran = await person('pearl', 5.4, 1.0, -1.95)   /* beside the cart's wheel, not behind its rails, so her face shows in the last shot */, ivy = await person('ivyGirl', 3.6, 0.7, -0.5);
    const watch = await person('roy', -9.6, 1.2, -Math.PI / 2 - 0.2);
    g.add(gran, ivy, watch);
    /* a few belongings beside the cart: a tin trunk and a cloth bundle */
    const trunk = tinTrunk(); trunk.position.set(3.0, 0, 2.2); trunk.rotation.y = 0.15; g.add(trunk);   /* their tin trunk */
    const bun = bundle(0xc84a3a, 5); bun.position.set(3.75, 0, 2.7); bun.rotation.y = 0.4; g.add(bun);   /* clothes tied up in a cloth */
    let dT = 0;
    return { group: g, sky: [0xdbe6ea, 0xcfdde4], ambient: 1.9,
      tick(T, dt) { const k = Math.min(1, T / 22); dozer.position.x = -42 + 16 * k; dT -= dt; if (dT <= 0 && k < 1) { dT = 0.25; dust.emit(dozer.position.x + 2.8, 0.4, dozer.position.z); } dust.tick(dt); for (const b of [gran, ivy, watch]) groundFeet(b); } };
  },
};

/* ---------- FLAT: chapter 4 ends that night in Gran Ivy's flat ---------- */
export const FLAT = {
  bed: 'story', dur: 16.4,
  sounds: [[0.5, 'radio_static', { vol: 0.35 }], [6.4, 'latch', { vol: 0.8 }], [11.6, 'cloth', { pan: -0.2 }]],   /* the lamp switch and the curtain on its rail (kit) */
  beds: { wind: 0.04, crowd: 0.02, cricket: 0.1 },   /* a still night outside, insects */
  caps: [[0.6, 'That night, you stay inside with Gran Ivy.'], [6.0, 'Gran Ivy turns the lamp down low.'], [11.0, 'She draws the curtain across the window.']],
  shots: [
    { t: 0, pos: [1.85, 1.45, 1.9], look: [-0.6, 1.0, -0.8], fov: 56, to: [1.65, 1.4, 1.7] },              /* the room: Gran Ivy by the table, the lamp, the radio */
    { t: 5.8, pos: [0.15, 1.3, 0.1], look: [-1.0, 1.15, -1.25], fov: 36 },                                     /* the lamp goes down */
    { t: 10.8, pos: [0, 1.5, 1.1], look: [0, 1.45, -1.95], fov: 42, to: [0, 1.5, 0.9] },              /* the window and the curtain */
  ],
  async build() {
    const g = new THREE.Group(), wallM = M(0xd8c8a4, 0.95), floorM = M(0x6a4a32, 0.85), dark = M(0x2a2420, 0.8);
    const box = (mat, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    /* the room, 4.4 x 4.2 m, 2.7 m high; the window in the back wall (z -2.1) looks over the street at night */
    box(floorM, 4.4, 0.05, 4.2, 0, -0.05, 0); box(wallM, 4.4, 0.05, 4.2, 0, 2.7, 0);
    box(wallM, 0.1, 2.7, 4.2, -2.2, 0, 0); box(wallM, 0.1, 2.7, 4.2, 2.2, 0, 0); box(wallM, 4.4, 2.7, 0.1, 0, 0, 2.15);
    box(wallM, 1.55, 2.7, 0.1, -1.425, 0, -2.1); box(wallM, 1.55, 2.7, 0.1, 1.425, 0, -2.1); box(wallM, 1.3, 0.9, 0.1, 0, 0, -2.1); box(wallM, 1.3, 0.6, 0.1, 0, 2.1, -2.1);   /* round the window opening (x -0.65 to 0.65, y 0.9 to 2.1) */
    const night = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: 0x0e1626, fog: false })); night.position.set(0, 3, -9); g.add(night);
    const pts = []; for (let i = 0; i < 60; i++) pts.push((Math.random() - 0.5) * 26, Math.random() * 3.2 + 0.2, -8.8);   /* lit windows and street lamps across the way */
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: roundDot(), color: 0xffd9a0, size: 0.35, transparent: true, depthWrite: false, fog: false })));
    for (let s = 0; s < 5; s++) box(M(0x9aa6ae, 0.4, 0.1), 1.3, 0.05, 0.05, 0, 1.05 + s * 0.24, -2.06);   /* the window's louvres, open */
    /* the table with the radio and the lamp; two chairs; a picture on the wall */
    box(M(0x7a5236, 0.8), 1.1, 0.06, 0.7, -0.7, 0.72, -1.3); for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) box(M(0x6a4630, 0.8), 0.05, 0.72, 0.05, -0.7 + dx, 0, -1.3 + dz);
    const radio = box(M(0x6a4028, 0.5), 0.42, 0.24, 0.18, -0.55, 0.78, -1.35); const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.07), new THREE.MeshBasicMaterial({ color: 0xffc070 })); dial.position.set(-0.62, 0.93, -1.255); g.add(dial);
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), M(0x2a2018, 0.9)); grille.position.set(-0.44, 0.9, -1.255);   /* side by side on the radio's face: they overlapped by 4 cm at one depth and flickered (review, 14 December 2026) */ g.add(grille);
    box(M(0xb8a888, 0.6), 0.14, 0.04, 0.14, -1.0, 0.78, -1.25); box(M(0x8a7a5a, 0.5), 0.03, 0.34, 0.03, -1.0, 0.82, -1.25);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xf0e0b8, emissive: 0xffc878, emissiveIntensity: 0.8, side: THREE.DoubleSide })); shade.position.set(-1.0, 1.24, -1.25); g.add(shade);
    const lamp = new THREE.PointLight(0xffc27a, 3.2, 9, 1.6); lamp.position.set(-1.0, 1.25, -1.25); g.add(lamp);
    for (const [x, z, ry] of [[-0.7, -0.6, 0], [-1.6, -1.3, Math.PI / 2]]) { box(M(0x6a4630, 0.8), 0.42, 0.04, 0.42, x, 0.45, z); box(M(0x6a4630, 0.8), 0.42, 0.45, 0.04, x, 0.47, z + (ry ? 0 : 0.2)); }
    box(M(0x8a6a4a, 0.7), 0.5, 0.4, 0.03, 1.4, 1.5, -2.03); box(M(0x4a6a8a, 0.9), 0.42, 0.32, 0.03, 1.4, 1.5, -2.015);   /* a framed picture */
    g.add(new THREE.HemisphereLight(0x2a3a5a, 0x1a1410, 0.35)); const moon = new THREE.DirectionalLight(0x6a8ab8, 0.35); moon.position.set(0, 3, -6); g.add(moon);
    /* the curtain: two printed cotton panels on a rail inside the window, drawn together at the end */
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#c8a878'; c.fillRect(0, 0, 64, 128); for (let y = 8; y < 128; y += 22) for (let x = (y / 22) % 2 ? 10 : 0; x < 64; x += 20) { c.fillStyle = 'rgba(150,60,40,0.55)'; c.beginPath(); c.arc(x + 5, y, 4, 0, 6.283); c.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 2);
    const cloth = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 });
    const panel = (x) => { const geo = new THREE.PlaneGeometry(0.8, 1.45, 10, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.025); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, cloth); m.position.set(x, 1.48, -1.98); g.add(m); return m; };
    const L = panel(-1.05), R = panel(1.05); box(dark, 2.6, 0.03, 0.03, 0, 2.2, -1.97);
    const gran = await person('ivyGran', -1.6, -0.5, Math.PI * 0.75); g.add(gran);
    return { group: g, sky: [0x0e1626, 0x0e1626], fog: [30, 60], ambient: 0.15,
      tick(T) { const lo = ease(Math.min(1, Math.max(0, (T - 6.4) / 2.2))); lamp.intensity = 3.2 - 2.2 * lo; shade.material.emissiveIntensity = 0.8 - 0.55 * lo;
        const k = ease(Math.min(1, Math.max(0, (T - 11.6) / 3.2))); L.position.x = -1.05 + 0.65 * k; R.position.x = 1.05 - 0.65 * k; dial.material.color.setHex(T > 3 ? 0xffd090 : 0xffb060); groundFeet(gran); } };
  },
};

/* ---------- WATERFRONT: the last chapter ends by Kingston Harbour at sunset ---------- */
export const WATERFRONT = {
  bed: 'story', dur: 18,
  sounds: [[0.8, 'gull'], [5, 'wave'], [9.5, 'gull'], [12.5, 'wave']],   /* the harbour (kit) */
  beds: { sea: 0.16, wind: 0.05, crowd: 0.02 },   /* water lapping at the wall and a breeze */
  caps: [[0.6, 'Later, you and Gran Ivy walk down to the waterfront.'], [6.2, 'Gran Ivy remembers Back-o-Wall, and May 2010.'], [12, 'Then she smiles. This is still home.']],
  shots: [
    { t: 0, pos: [-8, 2.4, 6], look: [6, 1.2, -10], fov: 50, to: [-5, 2.2, 5] },                           /* along the promenade to the sea, palms and benches */
    { t: 6, pos: [1.6, 1.6, 3.4], look: [0.2, 1.45, 0.4], fov: 42, to: [1.2, 1.6, 3.0] },                  /* Gran Ivy at the rail */
    { t: 11.8, pos: [0.65, 1.56, 1.35], look: [0.2, 1.48, 0], fov: 34 },
    { t: 15, pos: [0.2, 1.7, 5.5], look: [0, 1.6, -30], fov: 52, to: [0.2, 2.6, 9] },                    /* behind her, the sea and the sun going down; the camera draws back */
  ],
  async build() {
    const g = new THREE.Group(), pave = M(0xc8bca4, 0.95), rail = M(0x2a3a44, 0.5, 0.4);
    const box = (mat, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    box(pave, 200, 0.4, 13.7, 0, -0.4, 6.15); box(M(0x8a8478, 1), 200, 1.2, 0.5, 0, -1.2, -0.95);   /* the deck stops where the wall begins (z -0.7): both tops at 0 over the same strip flickered at the pier's edge, owner 1 Dec 2026 */   /* the promenade and its sea wall; the water is to the north (-z) */
    for (let x = -100; x <= 100; x += 2) box(rail, 0.05, 1.0, 0.05, x, 0, -0.6); box(rail, 200, 0.05, 0.05, 0, 1.0, -0.6); box(rail, 200, 0.04, 0.04, 0, 0.55, -0.6);   /* a rail with a post at each end, longer than anything the camera sees */
    for (const x of [-12, 6, 20]) { box(M(0x7a5a3a, 0.8), 1.8, 0.06, 0.45, x, 0.42, 1.6); for (const dx of [-0.75, 0.75]) box(M(0x3a3a3a, 0.6, 0.3), 0.06, 0.42, 0.4, x + dx, 0, 1.6); }
    for (const [x, z, s] of [[-18, 4, 1], [-4, 4.5, 2], [10, 4, 3], [26, 4.5, 4]]) { const p = floraPalm(7 + s * 0.4, s + 11); p.position.set(x, 0, z); g.add(p); }
    for (const x of [-24, -8, 8, 24]) { box(rail, 0.08, 4.2, 0.08, x, 0, 2.2); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); gl.position.set(x, 4.25, 2.2); g.add(gl); }
    createSea(g, { kind: 'harbour', y: -0.9, at: [0, -60], size: 260, swell: 0.4, farDrop: 0.2 });
    /* the long spit of land across the harbour, low and far, and ships at anchor (silhouettes against the sunset) */
    box(M(0x4a5a42, 1), 900, 1.6, 10, 60, -0.9, -230);
    await loadProps(['ship']); for (const [x, z, ry] of [[-70, -150, 0.25], [40, -190, -0.15], [130, -160, 0.6]]) placeProp(g, 'ship', x, z, ry, -7.5);   /* three cargo ships at anchor, real models (engine/propmodels.js), sunk to their waterline */
    g.add(hillRange({ radius: 320, depth: 120, height: 70, seed: 31, tone: [0.16, 0.22, 0.15], shape: (x, z) => (z - 0.2) * 4, y: -2 }));   /* the hills behind the city */
    sun(g, 0xffb070, 1.6, [-60, 18, -100], [0xf0b890, 0x5a4a3a, 0.65]);
    const gran = await person('ivyGran', 0.2, 0.0, Math.PI); g.add(gran);
    return { group: g, sky: [0xf0a878, 0xe8b890], fog: [90, 520], ambient: 0.4, tick(T) {
      const ramp = (start, duration) => ease(Math.max(0, Math.min(1, (T - start) / duration)));
      const turn = ramp(10.3, 1.8) - ramp(14.1, 1.8);
      gran.rotation.y = Math.PI + (0.32 - Math.PI) * turn;
      const smile = ramp(12, 0.8) - ramp(14.4, 1.5);
      gran.traverse(o => {
        const d = o.morphTargetDictionary;
        if (d?.Smile !== undefined) o.morphTargetInfluences[d.Smile] = 0.7 * smile;
        if (d?.Squint !== undefined) o.morphTargetInfluences[d.Squint] = 0.2 * smile;
      });
      groundFeet(gran);
    } };
  },
};
