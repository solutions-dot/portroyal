import { dressHistoricalChild } from '../../../engine/child-looks.js';
/* People who live only inside one of this game's films (12 December 2026 review: two films told of crowds the picture never showed).
   filmFolk(spec, deps) -> { line(i), tick(dt), end(), bodies() }. A film calls line(i) as story line i starts (engine/lookshot.js onLine) and end()
   when it is over or skipped. From line spec.from to line spec.to the film's people stand in the place, today's people (deps.present) step out
   of the picture, and spec.filter (a CSS filter on the canvas, the warm old light of a memory) is on; then everything is put back.
     walk: [base, scale, x, z, speed (m/s along +x), holds]   people walking down the street
     stand: [base, scale, x, y, z, face, { line: clip }, holds]   people standing (y: a veranda floor), each with the clip they play from a line on
                 (a loop; [clip, true] plays it once)
     holds: 'sign' | 'broom' | 'cup' | 'bell' | 'tin' (a tin in the left hand and a stick in the right)
     lights: [x, y, z, colour, intensity, distance]   warm light from open doors and windows while the film plays (everyone is awake)
   A base may be a list: the first that is loaded is used (the period bodies come in their own small pack, main.js loadFolk; the 1966 crowd is the
   fallback if that pack failed). 1938 wears Sangster's Black River townsfolk of 1933 and Windrush's Kingston family of 1948; 1961 wears Kendal's
   Jamaicans of 1957: the nearest years any game has made (docs/games/independence.md, "Visual review"). */
import * as THREE from 'three';
import { grip, gripTick, handsOn, reachTo } from '../../../engine/grip.js';
import { flutter } from '../../../engine/cloth-wind.js';

const std = (c, r = 1, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
function signBoard() {   /* a board on a stick, lettered by hand in black paint; origin at the stick's foot */
  const g = new THREE.Group(), wood = std(0x7a5a36);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 1.55, 6), wood); stick.position.y = 0.775; g.add(stick);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d');
  x.fillStyle = '#efe6cf'; x.fillRect(0, 0, 256, 160);
  x.fillStyle = '#1d1a16'; x.font = 'bold 50px "Comic Sans MS", "Segoe Print", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(128, 56); x.rotate(-0.04); x.fillText('BETTER', 0, 0); x.restore();
  x.save(); x.translate(128, 112); x.rotate(0.03); x.fillText('PAY', 0, 0); x.restore();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = std(0xffffff, 1, { map: tex }), edge = std(0xd9ceb2);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.02), [edge, edge, edge, edge, face, face]); board.position.y = 1.5; g.add(board);
  return g;
}
function broom() {   /* a long yard broom: a pole and a bunch of twigs at its foot; origin at the twigs' foot */
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.3, 6), std(0x8a6a40)); pole.position.y = 0.85; g.add(pole);
  const twigs = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8, 1, true), std(0xb59a5a, 1, { side: THREE.DoubleSide })); twigs.position.y = 0.17; twigs.rotation.x = Math.PI; g.add(twigs);
  return g;
}
function cup() {   /* an enamel cup, white with a dark rim; origin at its foot */
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.09, 12), std(0xf2efe6, 0.5)); c.position.y = 0.045; g.add(c);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.005, 6, 16), std(0x23324a, 0.5)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.09; g.add(rim);
  return g;
}
function handBell() {   /* a brass hand bell under a turned wooden handle; origin at the bell's mouth */
  const g = new THREE.Group();
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.075, 0.12, 14, 1, true), std(0xc89a3a, 0.35, { metalness: 0.8, side: THREE.DoubleSide })); bell.position.y = 0.06; g.add(bell);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), std(0xc89a3a, 0.35, { metalness: 0.8 })); top.position.y = 0.12; g.add(top);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.12, 8), std(0x5a3a22, 0.8)); handle.position.y = 0.2; g.add(handle);
  return g;
}
function tin() {   /* an empty food tin, its label long gone; origin at its foot */
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 14), std(0xb8bcc0, 0.4, { metalness: 0.7 })); m.position.y = 0.06; g.add(m); return g;
}
function stick() {   /* a short stick to beat the tin; origin at its foot */
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.36, 6), std(0x7a5a36)); m.position.y = 0.18; g.add(m); return g;
}
function hold(m, what) {
  if (what === 'sign') grip(m, 'Right', signBoard(), { handleY: 0.75, lift: 0.25, hangs: false });
  if (what === 'broom') grip(m, 'Right', broom(), { handleY: 0.9, lift: 0.22, hangs: false });
  if (what === 'cup') grip(m, 'Right', cup(), { handleY: 0.05, lift: 0.1, hangs: false });
  if (what === 'bell') grip(m, 'Right', handBell(), { handleY: 0.2, lift: 0.15, hangs: true, wave: true });
  if (what === 'tin') { grip(m, 'Left', tin(), { handleY: 0.06, lift: 0.12, hangs: false }); grip(m, 'Right', stick(), { handleY: 0.12, lift: 0.12, hangs: false }); }
}

/* Grandma's memory of May 1938 (chapter 1, the "memory" film): "A street full of working people, dockworkers and street cleaners, and their children.
   A handwritten sign. A song. Young Cissie hands water down from the veranda." Line 1 brings the 1938 street, line 3 ("Then it is only the street
   again.") takes it away. The light goes warm and old. The sign's words, BETTER PAY, follow the journal page (workers struck for better pay); the
   memory itself is fictional and its page says so. Young Cissie stands on the veranda of Grandma's house (floor 0.2 m up) with a cup; a woman below the rail. */
export const MEMORY_1938 = {
  from: 1, to: 3, filter: 'sepia(0.7) saturate(0.75) contrast(0.96) brightness(1.04)',
  walk: [   /* every walker a different body, so no two alike walk side by side (docs/PEOPLE.md 5b; the audit measures each walker over the whole street) */
    [['br_man33a_crowd', 'sel_crowdman66_crowd'], 1.02, 1.0, -1.2, 0.95, 'sign'],
    [['wr_kman48_crowd', 'sel_crowdman66_c_crowd'], 1.0, 2.4, 0.4, 0.95, null],
    [['br_woman33_crowd', 'sel_crowdwoman66_crowd'], 0.98, 0.2, 1.3, 0.9, null],
    [['man_work_lo', 'sel_crowdman66_b_crowd'], 1.0, -0.8, -0.3, 0.92, 'broom'],   /* the street cleaner */
    [['wr_kwoman48_crowd', 'sel_crowdwoman66_b_crowd'], 0.96, -1.6, 1.0, 0.9, null],
    [['wr_kboy48_crowd', 'sel_boy66_crowd'], 0.86, -2.2, -1.0, 0.92, null],
    [['br_man33b_crowd', 'sel_crowdman66_d_crowd'], 1.0, -3.4, 0.6, 0.95, null],
    [['wr_kelder48_crowd', 'sel_crowdwoman66_c_crowd'], 0.96, 3.6, -0.6, 0.86, null],
  ],
  stand: [
    [['wr_kgirl48_crowd', 'sel_girl66_crowd'], 0.88, 9.35, 0.2, -7.55, 0, { 2: ['ReachOut', true] }, 'cup'],   /* young Cissie, on the veranda */
    [['br_woman33_crowd', 'sel_crowdwoman66_b_crowd'], 0.96, 9.35, 0, -6.5, Math.PI, { 2: ['Thankful', true] }, null],   /* the woman below the rail, taking the cup */
  ],
};

/* The night of 19 September 1961 downtown (chapter 2, the "bells" film): "Bells begin to ring ... Children beat tin cans with sticks ... the people
   who voted yes and the people who voted no are all awake." (Gleaner, 20 September 1961, as told in docs/games/independence.md.) A man rings a hand
   bell at the bank end, three children beat tins, and the street fills: some cheer, some only stand and watch. Every one of them is fictional. */
export const BELLS_1961 = {
  from: 0, to: 99,
  lights: [[-7.4, 2.4, 4.6, 0xffc27a, 6, 9], [3.6, 2.6, 3.6, 0xffc27a, 5, 9], [-2, 2.6, 4.6, 0xffb36a, 4, 8], [7, 2.6, -4.6, 0xffb36a, 4, 8]],
  walk: [
    [['man_shirt_b_lo', 'sel_crowdman66_c_crowd'], 1.0, -14, 1.6, 0.8, null],
    [['woman57_lo', 'sel_crowdwoman66_crowd'], 0.98, -15.2, 0.9, 0.78, null],
    [['man_work_lo', 'sel_crowdman66_crowd'], 1.0, 9.5, -1.2, -0.7, null],
  ],
  stand: [
    [['man_elder_lo', 'sel_crowdman66_crowd'], 1.0, -8.2, 0, 3.9, 1.2, { 1: 'Wave' }, 'bell'],   /* the bell ringer, an older man */
    [['girl_b_lo', 'sel_girl66_crowd'], 0.78, 3.0, 0, 1.5, 1.0, { 2: 'Clap' }, 'tin'],
    [['boy_b_lo', 'sel_boy66_crowd'], 0.8, 3.5, 0, 0.4, 1.1, { 2: 'Clap' }, 'tin'],
    [['girl_small_b_lo', 'sel_boy66_b_crowd'], 0.8, 4.3, 0, 1.1, 0.7, { 2: 'Clap' }, 'tin'],   /* not girl_small: her shirt shows the body in Clap (full-check, 12 December 2026) */
    [['woman57_b_lo', 'sel_crowdwoman66_b_crowd'], 0.96, -2.4, 0, 3.7, 2.6, { 3: 'Cheer' }, null],
    [['man_work_lo', 'sel_crowdman66_c_crowd'], 1.0, -1.6, 0, 4.1, -2.8, { 3: 'Clap' }, null],
    [['woman57_lo', 'sel_crowdwoman66_crowd'], 0.98, 6.8, 0, -3.6, 0.2, {}, null],   /* she voted no: she only watches */
    [['man_shirt_b_lo', 'sel_crowdman66_crowd'], 1.0, 7.6, 0, -3.9, -0.3, { 3: 'Cheer' }, null],
    [['woman57_b_lo', 'sel_crowdwoman66_b_crowd'], 0.96, -9.5, 0, -3.8, 0.4, { 3: 'Cheer' }, null],
  ],
};

/* 2027, the last look (chapter 8, "sings"): "The bell rings. The whole school lines up under the tree." Eight children stand in a row in front of the
   great blue mahoe, facing the yard, no two alike side by side. The bodies are stand-ins (the 2027 school's girls and two 1966 boys; no school uniform is made yet). */
const ROW = (n, cx, cz, dx, dz, gap) => Array.from({ length: n }, (_, i) => [cx + (i - (n - 1) / 2) * gap * dx, cz + (i - (n - 1) / 2) * gap * dz]);
export const SCHOOL_2027 = {
  from: 0, to: 99, keep: ['oldtrev'],   /* Grandpa stays in the picture (keep: story people who are not stepped out) */
  stand: ROW(8, 5.7, 3.0, 0.67, 0.74, 0.62).map(([x, z], i) => [['girl_small', 'sel_boy66_crowd', 'girl_small_b_lo', 'sel_girl66_crowd', 'girl_small_c_lo', 'sel_boy66_b_crowd', 'girl_b_lo', 'sel_boy66_c_crowd'][i], [0.8, 0.8, 0.78, 0.78, 0.82, 0.78, 0.8, 0.76][i], x, 0, z, -0.84, { 1: 'ListenMusic' }, null]),
};

/* Grandpa's hand on the trunk (the same look: "Old and young, side by side. Grandpa has his hand on the trunk."). handOn(body, { at, face, hand, from })
   -> { line(i), tick(dt), end() }: from line `from` he stands at `at` facing `face`, and his right hand reaches to the point `hand` (engine/grip.js
   reachTo, two bones, the elbow down) every frame after his clip; end() puts him back where he was. .target is the point (move it to move the hand). */
export function handOn(body, { at, face, hand, from = 2 }) {
  let on = false, prev = null; const T = new THREE.Vector3(...hand), pole = new THREE.Vector3(0, -1, 0);
  return {
    line(i) { if (i >= from && !on) { on = true; prev = [body.position.clone(), body.rotation.y]; body.position.set(at[0], 0, at[1]); body.rotation.y = face; body.updateMatrixWorld(true); } },
    tick() { if (on) reachTo(body, 'Right', T, pole); },
    end() { if (!on) return; on = false; body.position.copy(prev[0]); body.rotation.y = prev[1]; },
    target: T,
  };
}

export function filmFolk(spec, { group, BY, makeBody, cloneBody, animate, present, canvas }) {
  let walk = null, stand = null, on = false, hidden = [], t = 0;
  const lamps = (spec.lights || []).map(([x, y, z, c, k, d]) => { const l = new THREE.PointLight(c, 0, d, 1.6); l.position.set(x, y, z); l.userData.k = k; group.add(l); return l; });
  let childIndex = 0;
  const make = (want, scale, clip) => { const base = [].concat(want).find((b) => BY[b]); if (!base) return null; const m = makeBody(cloneBody(BY[base].scene)); dressHistoricalChild(m, {base,id:childIndex++}, 'independence'); m.scale.setScalar((scale) * (m.userData.childHeight || 1)); m.visible = false; group.add(m); animate(m, clip); m.userData.anim?.mx?.update?.(0.01); return m; };
  const play = (m, clip, once) => m && m.userData.anim && m.userData.anim.cue(clip, once);
  function build() {
    if (walk) return;
    walk = []; stand = [];
    for (const [base, scale, x, z, v, holds] of spec.walk || []) { const m = make(base, scale, 'Walk'); if (!m) continue; m.position.set(x, 0, z); m.rotation.y = v >= 0 ? Math.PI / 2 : -Math.PI / 2; m.updateMatrixWorld(true); if (holds) hold(m, holds); walk.push({ m, x0: x, z, v }); }
    for (const [base, scale, x, y, z, face, clips, holds] of spec.stand || []) { const m = make(base, scale, 'Idle'); if (!m) continue; m.position.set(x, y, z); m.rotation.y = face; m.userData.ground = y; m.updateMatrixWorld(true); if (holds) hold(m, holds); stand.push({ m, clips }); }
  }
  const all = () => (walk ? [...walk.map((w) => w.m), ...stand.map((s) => s.m)] : []);
  function start() {
    if (on) return; build(); on = true; t = 0;
    hidden = present().filter((m) => m && m.visible); hidden.forEach((m) => (m.visible = false));
    for (const w of walk) { w.m.position.x = w.x0; w.m.visible = true; }
    for (const s of stand) { s.m.visible = true; play(s.m, 'Idle'); }
    if (spec.filter) { canvas.style.transition = 'filter 0.9s ease'; canvas.style.filter = spec.filter; }
    lamps.forEach((l) => (l.intensity = l.userData.k));
  }
  function stop() {
    if (!on) return; on = false;
    all().forEach((m) => (m.visible = false));
    hidden.forEach((m) => (m.visible = true)); hidden = [];
    if (spec.filter) canvas.style.filter = '';
    lamps.forEach((l) => (l.intensity = 0));
  }
  return {
    line(i) {
      if (i >= spec.from && i < spec.to) start();
      if (on) for (const s of stand) { const c = s.clips[i]; if (c) play(s.m, ...(Array.isArray(c) ? c : [c, false])); }
      if (i >= spec.to) stop();
    },
    tick(dt) {
      if (!on) return; t += dt;
      for (const w of walk) w.m.position.set(w.x0 + w.v * t, 0, w.z);
      for (const m of all()) { m.userData.anim?.tick?.(dt); gripTick(m); }
    },
    end: stop,
    get on() { return on; },
    bodies: all,
  };
}

/* Cliff holds up the Scouts' song sheet in both hands (chapter 3, the "anthem" film: "Cliff holds up the Scouts' sheet. Trevor and Miss Ivy sing the
   first lines, out of tune."). sheetUp(body) -> { line(i), tick(dt), end() }: from line 1 a printed sheet stands in front of his chest and both palms
   go to its edges (engine/grip.js handsOn); end() takes it away. */
export function sheetUp(body, { from = 1 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 176; const x = cv.getContext('2d');
  x.fillStyle = '#f2ecdc'; x.fillRect(0, 0, 128, 176); x.fillStyle = '#2a2622'; x.fillRect(22, 14, 84, 7);
  for (let k = 0; k < 13; k++) x.fillRect(14, 34 + k * 10, 70 + ((k * 37) % 30), 3);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.33), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, side: THREE.DoubleSide }));
  /* handsOn puts the palms either side of the narrower of a thing's width and depth, made for boxes: a flat sheet would bring the hands together through
     its middle, so the hands take an unseen square the sheet's width, and the palms land on the sheet's two side edges */
  const edges = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.26), new THREE.MeshBasicMaterial({ visible: false })); edges.userData.noAudit = true;
  const holder = new THREE.Group(); holder.add(sheet, edges); holder.visible = false; let on = false;
  const sc = () => body.getWorldScale(new THREE.Vector3()).x || 1;
  return {
    line(i) { if (i >= from && !on) { on = true; body.add(holder); holder.scale.setScalar(1 / sc()); holder.position.set(0, 1.18 / sc(), 0.3 / sc()); holder.rotation.set(-0.25, 0, 0); holder.visible = true; } },
    tick() { if (on) handsOn(body, edges, 1); },
    end() { if (!on) return; on = false; holder.visible = false; body.remove(holder); },
  };
}

/* The JCF Band at midnight (chapter 5: "The band plays the British anthem as it falls"). NLJ photograph 1075, "The JCF Band at the flag raising", shows
   them in a row in front of the grandstand: white tunics and white trousers, dark peaked caps, each with a long fanfare trumpet held level at the mouth
   and a dark banner hanging from it; the bandmaster at the end of the row in a white tunic and dark trousers. jcfBand(group, deps) -> { show(on), tick(dt) }:
   seven trumpeters and the bandmaster from the 1966 police body (Selassie's game), dressed as in the photograph; the banners blow in the shared breeze
   (engine/cloth-wind.js, rule 22); both hands go to the trumpet every frame (engine/grip.js reachTo). Their faces are not anyone's (rule 3). */
function fanfare() {   /* a long straight herald trumpet, mouthpiece at the origin, the bell along +z, a banner hanging from the middle of the tube */
  const g = new THREE.Group(), brass = std(0xd6ad48, 0.3, { metalness: 0.85 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.92, 8), brass); tube.rotation.x = Math.PI / 2; tube.position.z = 0.46; g.add(tube);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.065, 0.16, 16, 1, true), std(0xd6ad48, 0.3, { metalness: 0.85, side: THREE.DoubleSide })); bell.rotation.x = Math.PI / 2; bell.position.z = 0.99; g.add(bell);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.04, 8), brass); mouth.rotation.x = Math.PI / 2; mouth.position.z = 0.0; g.add(mouth);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 96; const x = cv.getContext('2d');
  x.fillStyle = '#1e2a46'; x.fillRect(0, 0, 64, 96); x.strokeStyle = '#d6ad48'; x.lineWidth = 4; x.strokeRect(3, 3, 58, 90);
  x.fillStyle = '#d6ad48'; x.beginPath(); x.arc(32, 42, 13, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1e2a46'; x.beginPath(); x.arc(32, 42, 8, 0, Math.PI * 2); x.fill();
  for (let k = 0; k < 8; k++) x.fillStyle = '#d6ad48', x.fillRect(4 + k * 7.5, 90, 3, 6);   /* the fringe */
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32, 8, 4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
  banner.rotation.y = Math.PI / 2; banner.position.set(0, -0.17, 0.52); banner.userData.flagKind = 'banner'; g.add(banner);
  flutter(banner, { kind: 'banner', free: 'down' });
  return g;
}
export function jcfBand(group, { BY, makeBody, cloneBody, animate, base = 'sel_police66_lo', row = [-3.4, 13.2], gap = 1.0, n = 7, face = Math.PI, master = [-4.7, 12.6, Math.PI / 2] }) {
  if (!BY[base]) return null;
  const WHITE = 0xefeee8, CAP = 0x1b2233, DARK = 0x1d2233;
  const dress = (m, trousers) => m.traverse((o) => { if (!o.isMesh || !o.material) return; const nm = o.material.name, c = nm === 'Coat' || nm === 'Belt' ? WHITE : nm === 'Breeches' ? trousers : nm === 'Cap' || nm === 'CapBand' ? CAP : null;
    if (c === null) return; o.material = o.material.clone(); o.material.vertexColors = false; o.material.map = null; o.material.color.setHex(c); o.material.needsUpdate = true; });
  const people = [], horns = [];
  for (let i = 0; i < n; i++) {
    const m = makeBody(cloneBody(BY[base].scene)); m.scale.setScalar([1.0, 0.97, 1.02, 0.98, 1.03, 0.99, 1.01][i % 7]); m.position.set(row[0] + i * gap, 0, row[1]); m.rotation.y = face;
    dress(m, WHITE); m.visible = false; group.add(m); animate(m, 'Idle'); m.userData.anim?.mx?.update?.(0.3 * i);
    const h = fanfare(); h.visible = false; group.add(h); people.push(m); horns.push(h);
  }
  const bm = makeBody(cloneBody(BY[base].scene)); bm.position.set(master[0], 0, master[1]); bm.rotation.y = master[2]; dress(bm, DARK); bm.visible = false; group.add(bm); animate(bm, 'Idle');
  const head = (m) => m.getObjectByName('mixamorigHead'), _h = new THREE.Vector3(), _f = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3();
  let on = false;
  return {
    show(v) { on = v; for (const m of [...people, bm]) m.visible = v; for (const h of horns) h.visible = v; },
    tick(dt) {
      if (!on) return;
      bm.userData.anim?.tick?.(dt);
      people.forEach((m, i) => {
        m.userData.anim?.tick?.(dt); m.updateMatrixWorld(true);
        const hd = head(m); if (!hd) return; hd.getWorldPosition(_h); _f.set(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y));
        const h = horns[i], s = m.scale.x; h.position.copy(_h).addScaledVector(_f, 0.11 * s); h.position.y -= 0.035 * s;   /* at the lips, raised a little toward the stand */
        h.rotation.set(-0.12, m.rotation.y, 0, 'YXZ'); h.updateMatrixWorld(true);
        _a.set(0, -0.012, 0.12).applyMatrix4(h.matrixWorld); _b.set(0, -0.012, 0.36).applyMatrix4(h.matrixWorld);
        reachTo(m, 'Right', _a, down); reachTo(m, 'Left', _b, down);
      });
    },
  };
}
