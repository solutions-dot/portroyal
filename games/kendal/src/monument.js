/* games/kendal/src/monument.js: the Kendal Train Crash Monument at Kendal, Manchester, unveiled in September 2025 (6 December 2026).
   Modelled on the owner's photographs of the real monument: free-standing thick walls of yellow-ochre render in a broken, staggered ring, each
   on a bed of white stone chips, on grey and charcoal pavers with terracotta-red bands. Each face carries a polished black granite panel with
   a thin gold border, the words and names in gold. The main panel (the narrow front end of the first wall) has the monument's own words.
   The names are the ones read from the photographs (docs/games/kendal.md, "The monument"); every name not read for certain is a fine gold line,
   a stand-in, until the list is checked against the monument or an official list. No name here is made up. */
import * as THREE from 'three';
import { mesh, box, grp, rng, cv, solid } from './gfx.js';
import { flowerBunch } from '../../../engine/plants.js';

const PI = Math.PI;
const SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif';
const GOLD = '#d8b25c';

/* ---------- the names, exactly as read from the photographs (6 December 2026). null is a stand-in line, '' a gap left on the stone ---------- */
const AH1 = ['Delores Abraham', 'Aubrey Alexander', 'Phillip Anderson', 'Norval Bailey', 'Oswald Bancroft', null, 'Gladys Barnaby', 'Madge Barnaby', 'Agnes Barnes', 'Dulles Barton', 'Blossom Baugh', 'Rudolph Bennett', 'Roland Beasley', 'Veronica Birmingham', 'Frank Blake', 'Leslie Boothe', 'Desmond Brooks', 'Anthony Brown', '', 'Hyacinth Brown', 'Rosetta Crosby'];
const AH2 = ['Vincent Crosby', 'Prince Cummings', 'Alphanso Davidson', 'Franklin Dunkley', 'Veronica East', 'Peter East', 'Phillip East', 'Constance East', 'John East', 'Joseph East', 'Adelia East', 'Olga East', 'Valerie Edmund', 'Ken Edwards', 'Evenlyn Escoffery', 'Verona Escoffery', 'Ocjael Evans', 'Ashley Fagan', '', '"Fatty"', 'Hensley Flash'];
const HP1 = ['Joy Hobson', 'Pauline Hobson', 'Kenneth Hoyes', 'Fernandez Hudson', 'Ronald Hutchinson', 'Altamont Johnson', 'Herbert Johnson', 'Hilda Johnson', 'Iris Johnson', 'Joyce Johnson', 'Vincent Johnson', 'Oswald Josephs', 'BIRD', '', '', 'Morris Kelly', 'Monica Lawrence', 'Venice Lawrence'];
const HP2 = ['Alfred Lightbody', 'Lola Lindo', 'Canute Lindsay', 'Sybil Little', 'Joscelyn Mannings', 'Byron Maylor', 'Rita McCormack', 'Enid McFarlane', 'Myra McKenzie', 'Janette McLaughlin', 'Norma Miles', 'Gertrude Miller', 'Clement Mullings', 'Leroy Murphy', 'Stanley Nelson', 'Son Oranes', 'Angela Patterson', 'Mariseta Pereira', 'Arthur Pinnock'];
const PS1 = ['Doreen Pope', 'Everald Powell', 'Beryl Reid', 'Hyacinth Reid', 'Lurline Reid', 'Karl Remikie', 'Roy Service Richards', 'Keith Richardson', 'Oswald Richardson', 'Mrs. Robertson'];
const PS2 = ['Veda Robinson', 'Leanna Rose', 'Alphaeus Roxton', 'Clarence Simmons', 'Lloyd Simmonds', 'Marie Skyers', 'Iolene Small', 'Calvin Smith', 'Lloyd Smith', 'Hugh Errol Speid'];
const HEAD = ['REMEMBERING 177 PRECIOUS SOULS', 'LOST IN THE', 'KENDAL TRAIN CRASH, MANCHESTER', 'SEPTEMBER 1, 1957'];

/* ---------- drawing on the granite ---------- */
function granite(x, w, h) {   /* polished black stone: near black with a faint mottle and a soft sheen down it */
  x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, w, h);
  const r = rng(w + h); for (let i = 0; i < (w * h) / 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '70,72,78' : '30,30,34'},${0.08 + r() * 0.12})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  const sh = x.createLinearGradient(0, 0, w, h); sh.addColorStop(0, 'rgba(255,255,255,0.0)'); sh.addColorStop(0.45, 'rgba(255,255,255,0.035)'); sh.addColorStop(0.55, 'rgba(255,255,255,0.0)'); x.fillStyle = sh; x.fillRect(0, 0, w, h);
  const m = Math.round(w * 0.03 / 1.1 * (w > 900 ? 0.5 : 1)) + 14; x.strokeStyle = GOLD; x.lineWidth = 3; x.strokeRect(m, m, w - 2 * m, h - 2 * m);   /* the thin gold border line, about 3 cm in */
}
function say(x, s, cx, y, size, maxW, weight = '700') {   /* centred gold capitals, made smaller until the line fits */
  let f = size; x.font = `${weight} ${f}px ${SERIF}`; while (x.measureText(s).width > maxW && f > 8) { f -= 1; x.font = `${weight} ${f}px ${SERIF}`; }
  x.fillStyle = GOLD; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(s, cx, y);
}
function standIn(x, lx, y, size, seed) { const r = rng(seed); x.fillStyle = 'rgba(216,178,92,0.55)'; x.fillRect(lx, y - size * 0.35, size * (5 + r() * 4.5), Math.max(2, size * 0.12)); }   /* a fine gold line the length of a name: a name not yet read for certain */
function column(x, list, lx, y0, dy, size, seed = 1) {
  x.textAlign = 'left'; x.fillStyle = GOLD; x.font = `400 ${size}px ${SERIF}`;
  list.forEach((n, i) => { const y = y0 + i * dy; if (n === null) standIn(x, lx, y, size, seed * 97 + i); else if (n && n !== 'BIRD') { x.fillStyle = GOLD; x.font = `400 ${size}px ${SERIF}`; x.textAlign = 'left'; x.fillText(n, lx, y); } });
}
function openBook(x, cx, y0, y1, hw) {   /* the gold line drawing of an open book */
  x.strokeStyle = GOLD; x.lineWidth = 5; x.lineJoin = 'round';
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, y0 + 20); x.quadraticCurveTo(cx + s * hw * 0.5, y0 - 18, cx + s * hw, y0); x.lineTo(cx + s * hw, y1 - 20); x.quadraticCurveTo(cx + s * hw * 0.5, y1 - 38, cx, y1); x.stroke(); }
  x.beginPath(); x.moveTo(cx, y0 + 20); x.lineTo(cx, y0 + 44); x.moveTo(cx, y1 - 26); x.lineTo(cx, y1); x.stroke();   /* the spine shows at the top and the foot, not through the words */
  x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * hw, y1 - 20); x.lineTo(cx + s * (hw + 14), y1 - 8); x.quadraticCurveTo(cx + s * hw * 0.5, y1 - 22, cx, y1 + 12); x.stroke(); }
}
function brassPlate(x, cx, y, w, h) {   /* the small brass unveiling plaque: its words are too small to read in the photographs, so only fine lines */
  const gr = x.createLinearGradient(cx - w / 2, y, cx + w / 2, y + h); gr.addColorStop(0, '#b8913e'); gr.addColorStop(0.5, '#e6c878'); gr.addColorStop(1, '#a98232'); x.fillStyle = gr; x.fillRect(cx - w / 2, y, w, h);
  x.strokeStyle = '#6e5420'; x.lineWidth = 4; x.strokeRect(cx - w / 2 + 6, y + 6, w - 12, h - 12);
  x.fillStyle = 'rgba(80,58,20,0.75)'; for (let i = 0; i < 7; i++) { const lw = (i === 0 ? 0.6 : 0.78 - (i % 3) * 0.08) * w; x.fillRect(cx - lw / 2, y + 26 + i * (h - 44) / 6.5, lw, i === 0 ? 5 : 3); }
}
function chiRho(x, cx, cy, s) {   /* the gold Chi-Rho (X and P crossed), with Alpha on the left and Omega on the right */
  x.strokeStyle = GOLD; x.lineWidth = s * 0.075; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s); x.stroke();   /* the stem of the P */
  x.beginPath(); x.moveTo(cx, cy - s); x.bezierCurveTo(cx + s * 0.62, cy - s * 1.0, cx + s * 0.62, cy - s * 0.38, cx, cy - s * 0.4); x.stroke();   /* its loop */
  const d = s * 0.55; x.beginPath(); x.moveTo(cx - d, cy - d * 0.6); x.lineTo(cx + d, cy + d * 1.1); x.moveTo(cx + d, cy - d * 0.6); x.lineTo(cx - d, cy + d * 1.1); x.stroke();   /* the X */
  x.fillStyle = GOLD; x.textAlign = 'center'; x.font = `400 ${s * 0.62}px ${SERIF}`; x.fillText('A', cx - s * 1.05, cy + s * 0.32); x.fillText('Ω', cx + s * 1.05, cy + s * 0.32);
}
function hummingbird(x, cx, cy, s) {   /* a doctor bird in fine gold lines, with a few green and gold feathers in its long tail */
  x.strokeStyle = GOLD; x.lineWidth = 2.5; x.lineCap = 'round';
  x.beginPath(); x.ellipse(cx, cy, s * 0.42, s * 0.2, -0.35, 0, PI * 2); x.stroke();   /* body */
  x.beginPath(); x.arc(cx + s * 0.42, cy - s * 0.24, s * 0.13, 0, PI * 2); x.stroke();   /* head */
  x.beginPath(); x.moveTo(cx + s * 0.54, cy - s * 0.28); x.lineTo(cx + s * 1.05, cy - s * 0.4); x.stroke();   /* the long beak */
  x.beginPath(); x.moveTo(cx - s * 0.05, cy - s * 0.12); x.quadraticCurveTo(cx - s * 0.3, cy - s * 0.95, cx + s * 0.25, cy - s * 1.0); x.quadraticCurveTo(cx + s * 0.1, cy - s * 0.5, cx + s * 0.2, cy - s * 0.15); x.stroke();   /* wing */
  for (const [k, c] of [[0, '#3f9a54'], [1, GOLD], [2, '#2f7d44']]) {   /* the two long tail streamers and a short feather */
    x.strokeStyle = c; x.lineWidth = k === 1 ? 2.5 : 3.5; x.beginPath(); x.moveTo(cx - s * 0.36, cy + s * 0.12); x.bezierCurveTo(cx - s * 0.8, cy + s * (0.3 + k * 0.08), cx - s * 1.3, cy + s * (0.45 + k * 0.1), cx - s * (1.9 + k * 0.1), cy + s * (0.55 + k * 0.14)); x.stroke(); }
  x.fillStyle = '#d8b25c'; x.beginPath(); x.arc(cx + s * 0.46, cy - s * 0.27, 2.5, 0, PI * 2); x.fill();
}
function wreckPhoto(x, px, py, w, h) {   /* the black and white photograph of the 1957 wreck: only a rough grey suggestion of it (the coach tilted to the right among timber, people in white shirts in front, hills behind) */
  const sky = x.createLinearGradient(0, py, 0, py + h); sky.addColorStop(0, '#9a9a96'); sky.addColorStop(0.5, '#7c7c78'); sky.addColorStop(1, '#4a4a48'); x.fillStyle = sky; x.fillRect(px, py, w, h);
  x.fillStyle = '#5c5c58'; x.beginPath(); x.moveTo(px, py + h * 0.42); x.quadraticCurveTo(px + w * 0.3, py + h * 0.22, px + w * 0.55, py + h * 0.36); x.quadraticCurveTo(px + w * 0.8, py + h * 0.2, px + w, py + h * 0.34); x.lineTo(px + w, py + h); x.lineTo(px, py + h); x.fill();   /* hills */
  x.fillStyle = '#8a8a86'; for (const [hx, hy] of [[0.12, 0.33], [0.22, 0.29], [0.7, 0.27], [0.82, 0.3]]) { x.fillRect(px + w * hx, py + h * hy, w * 0.035, h * 0.03); }   /* small houses on the hillside */
  x.strokeStyle = 'rgba(40,40,38,0.6)'; x.lineWidth = 1.5; for (const k of [0, 1]) { x.beginPath(); x.moveTo(px, py + h * (0.14 + k * 0.03)); x.quadraticCurveTo(px + w * 0.5, py + h * (0.22 + k * 0.03), px + w, py + h * (0.12 + k * 0.03)); x.stroke(); }   /* telegraph wires */
  x.save(); x.translate(px + w * 0.5, py + h * 0.55); x.rotate(0.32); x.fillStyle = '#2c2c2a'; x.fillRect(-w * 0.3, -h * 0.17, w * 0.6, h * 0.3); x.fillStyle = '#6a6a66'; for (let i = 0; i < 7; i++) x.fillRect(-w * 0.27 + i * w * 0.08, -h * 0.12, w * 0.05, h * 0.09); x.restore();   /* the overturned coach */
  const r = rng(11); x.strokeStyle = '#3a3a38'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { const sx = px + w * (0.15 + r() * 0.7), sy = py + h * (0.7 + r() * 0.12); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (r() - 0.5) * w * 0.15, sy - r() * h * 0.12); x.stroke(); }   /* broken timber */
  for (let i = 0; i < 11; i++) { const fx = px + w * (0.08 + i * 0.08 + r() * 0.03), fy = py + h * (0.8 + r() * 0.06); x.fillStyle = '#d8d8d2'; x.fillRect(fx - 5, fy - 14, 10, 15); x.fillStyle = '#2a2a28'; x.beginPath(); x.arc(fx, fy - 19, 4.5, 0, PI * 2); x.fill(); x.fillRect(fx - 4, fy + 1, 8, 13); }   /* people standing round */
  x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(px, py + h * 0.9, w, h * 0.1); x.strokeStyle = '#1a1a18'; x.lineWidth = 3; x.strokeRect(px, py, w, h);
}

/* ---------- the panels (canvas sizes keep the panel's own shape: about 480 pixels a metre for the names, 730 for the main panel) ---------- */
function mainPanel(w, h) {
  return cv(800, Math.round(800 * h / w), (x, W, H) => {
    granite(x, W, H); const mw = W - 110, cx = W / 2, y = (f) => Math.round(f * H);
    say(x, HEAD[0], cx, y(0.075), 40, mw); say(x, HEAD[1], cx, y(0.105), 36, mw); say(x, HEAD[2], cx, y(0.137), 40, mw); say(x, HEAD[3], cx, y(0.175), 44, mw);
    openBook(x, cx, y(0.215), y(0.43), W * 0.38);
    say(x, 'IN CHERISHED MEMORIES OF THE', cx, y(0.27), 28, W * 0.66); say(x, 'UNKNOWN', cx, y(0.335), 70, W * 0.62); say(x, 'REST IN PEACE', cx, y(0.385), 34, W * 0.56);
    brassPlate(x, cx, y(0.47), W * 0.36, y(0.075));
    chiRho(x, cx, y(0.70), H * 0.1);
    say(x, 'AND ACKNOWLEDGING THOSE', cx, y(0.905), 40, mw); say(x, 'WHO SURVIVED.', cx, y(0.94), 40, mw);
  }, null);
}
function namesPanel(kind, w, h) {
  return cv(1200, Math.round(1200 * h / w), (x, W, H) => {
    granite(x, W, H); const cx = W / 2, y = (f) => Math.round(f * H), mw = W - 160;
    if (kind === 'AH') {
      say(x, HEAD[0], cx, y(0.06), 44, mw); say(x, HEAD[1], cx, y(0.095), 34, mw); say(x, HEAD[2], cx, y(0.135), 40, mw); say(x, HEAD[3], cx, y(0.175), 40, mw);
      say(x, 'A - H', cx, y(0.235), 46, 400);
      const dy = (y(0.95) - y(0.29)) / 20, sz = 27; column(x, AH1, W * 0.065, y(0.29), dy, sz, 1); column(x, AH2, W * 0.375, y(0.29), dy, sz, 2);
      column(x, Array(21).fill(null), W * 0.69, y(0.29), dy, sz, 3);   /* the third column (F and G to H) is not readable in the photographs: stand-in lines */
    } else if (kind === 'HP') {
      say(x, 'H - P', cx, y(0.075), 50, 400);
      const dy = (y(0.95) - y(0.14)) / 18, sz = 32, x0 = W * 0.12; column(x, HP1, x0, y(0.14), dy, sz); column(x, HP2, W * 0.55, y(0.14), dy, sz);
      hummingbird(x, x0 + 150, y(0.14) + dy * 12.9, 52);   /* between Oswald Josephs and Morris Kelly, beside the left column */
    } else if (kind === 'PS') {
      wreckPhoto(x, W * 0.2, y(0.06), W * 0.6, y(0.3));
      say(x, 'P - S', cx, y(0.43), 50, 400);
      const dy = (y(0.95) - y(0.5)) / 9.2, sz = 32; column(x, PS1, W * 0.12, y(0.5), dy, sz); column(x, PS2, W * 0.55, y(0.5), dy, sz);
    } else {   /* the last panel: its letter range and names are not in the photographs: all stand-in lines */
      x.fillStyle = 'rgba(216,178,92,0.55)'; x.fillRect(cx - 70, y(0.07), 140, 6);
      const dy = (y(0.95) - y(0.14)) / 21; for (let c = 0; c < 3; c++) column(x, Array(22).fill(null), W * (0.08 + c * 0.31), y(0.14), dy, 27, 10 + c);
    }
  }, null);
}

/* ---------- render, gravel and pavers ---------- */
function noise(w, h, base, spread, n, seed, srgb = true) { return cv(w, h, (x) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rng(seed); for (let i = 0; i < n; i++) { const v = (r() - 0.5) * spread; x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); } }, null, srgb); }
export function pavers() {   /* interlocking concrete pavers, 20 by 10 cm, mid grey and charcoal in running bond, with terracotta-red bands and a diagonal strip (one tile is 4 m) */
  return cv(1024, 1024, (x, W) => {
    const px = W / 4, pw = 0.2 * px, ph = 0.1 * px, r = rng(41), greys = ['#8e8c87', '#7d7b76', '#6b6a67', '#56565a', '#4b4b4c'], reds = ['#9c4b35', '#a8573d', '#8c4231'];
    x.fillStyle = '#3a3836'; x.fillRect(0, 0, W, W);
    for (let row = 0; row < 40; row++) for (let c = -1; c < 21; c++) {
      const sx = c * pw + (row % 2) * pw / 2, sy = row * ph, mx = (sx + pw / 2) / px, my = (sy + ph / 2) / px, dg = ((mx - my) % 4 + 4) % 4;
      const red = (row >= 18 && row <= 21) || Math.abs(dg - 2) < 0.16;
      x.fillStyle = red ? reds[Math.floor(r() * 3)] : greys[Math.floor(r() * greys.length)]; x.beginPath(); x.roundRect(sx + 1.5, sy + 1.5, pw - 3, ph - 3, 3); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(sx + 3, sy + 2, pw - 6, 2);
      for (let k = 0; k < 6; k++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.06)`; x.fillRect(sx + r() * pw, sy + r() * ph, 2, 2); }
    }
  }, [4.5, 2.75]);
}
function gravelTex(seed) {   /* crushed white and pale grey stone chips, a few centimetres each (one tile is 1 m) */
  return cv(256, 256, (x, W) => {
    x.fillStyle = '#9c9a94'; x.fillRect(0, 0, W, W); const r = rng(seed);
    for (let i = 0; i < 900; i++) { const cx = r() * W, cy = r() * W, s = 3 + r() * 6, l = 190 + Math.floor(r() * 60); x.fillStyle = 'rgba(40,38,34,0.35)'; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.256 + r() * 0.5, rr = s * (0.6 + r() * 0.5); x.lineTo(cx + 1.5 + Math.cos(a) * rr, cy + 1.5 + Math.sin(a) * rr); } x.fill();
      x.fillStyle = `rgb(${l},${l - 2},${l - 6})`; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.256 + r() * 0.5, rr = s * (0.6 + r() * 0.5); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); }
  });
}

/* ---------- the monument ---------- */
/* Each wall is one group (grp) with its parts inside it: render, darker base, gravel bed, panels (CLAUDE.md rule 8). Walls are 2.85 m tall above the pavers.
   Returns the leaves on the gravel at the foot of the main panel (brushed off when you read it, main.js) and the main panel's centre. */
export function buildMonument(g, walls) {
  const PAVE = 0.06, H = 2.85;
  const st = noise(256, 256, '#dcb047', 0.28, 9000, 7), bump = noise(256, 256, '#808080', 0.9, 9000, 7, false);
  const render = (rx, ry) => { const m = st.clone(), b = bump.clone(); m.repeat.set(rx, ry); b.repeat.set(rx, ry); m.needsUpdate = b.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 0.6, roughness: 0.95 }); };
  const baseM = solid(0xb98f36, 0.95), edgeM = solid(0x111214, 0.3);
  const panelM = (tex) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.12 }); m.name = 'granite'; return [edgeM, edgeM, edgeM, edgeM, m, edgeM]; };
  /* a panel on a face: a thin slab set 6 mm into the render, 14 mm proud of it, about 15 cm of render round it (more at the foot, above the darker base) */
  const panel = (wg, tex, w, h, at, ry) => { const p = mesh(new THREE.BoxGeometry(w, h, 0.02), panelM(tex), at[0], PAVE + 0.28 + h / 2, at[1], wg); p.rotation.y = ry; return p; };
  const wall = (cx, cz, ry, len, dep, name) => {
    const wg = grp(g, cx, 0, cz); wg.rotation.y = ry; wg.name = name;
    box(len, H, dep, render(len / 1.2, H / 1.2), 0, PAVE + H / 2, 0, wg);
    box(len + 0.02, 0.18, dep + 0.02, baseM, 0, PAVE + 0.09, 0, wg);   /* slightly darker at the foot */
    const gt = gravelTex(len * 10 + dep); gt.repeat.set(len + 0.8, dep + 0.8); gt.needsUpdate = true;
    const gv = box(len + 0.8, 0.05, dep + 0.8, new THREE.MeshStandardMaterial({ map: gt, bumpMap: gt, bumpScale: 1.2, roughness: 1 }), 0, PAVE + 0.025, 0, wg); gv.userData.soft = true;   /* the white chips round its foot: loose stuff that lies over the pavers */
    const c = Math.cos(ry), s = Math.sin(ry), hx = len / 2 + 0.4, hz = dep / 2 + 0.4, ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz;
    walls.push([cx - ex, cz - ez, cx + ex, cz + ez]); return wg;
  };
  const PH = H - 0.28 - 0.15;   /* panel height, 2.42 m */
  /* the first wall: its narrow front end carries the main panel, its long right side the A - H names */
  const w1 = wall(1.2, -9.8, 0, 1.4, 2.6, 'monument-main');
  panel(w1, mainPanel(1.1, PH), 1.1, PH, [0, 1.3 + 0.004], 0);
  panel(w1, namesPanel('AH', 2.3, PH), 2.3, PH, [0.7 + 0.004, 0], PI / 2);
  /* then a staggered, broken line of walls turned a little toward you, each with its names on the long front face */
  const LONG = [['HP', 4.3, -10.9, -0.08], ['PS', 7.7, -10.8, -0.2], ['SZ', 10.7, -10.85, -0.35]];
  for (const [k, x, z, ry] of LONG) { const wg = wall(x, z, ry, 2.8, 0.6, 'monument-' + k); panel(wg, namesPanel(k, 2.5, PH), 2.5, PH, [0, 0.3 + 0.004], 0); }
  /* the low yellow wall round the back of the site, a green rail on it, and a band of cloth in Jamaica's colours (green, gold, black) along it, as in the photographs */
  const bw = grp(g, 5, 0, -12.45); bw.name = 'monument-boundary';
  box(18, 1.0, 0.2, render(15, 0.85), 0, 0.5, 0, bw);
  const band = cv(64, 96, (x, W, Hh) => { x.fillStyle = '#1f7a3a'; x.fillRect(0, 0, W, Hh / 3); x.fillStyle = '#f2c230'; x.fillRect(0, Hh / 3, W, Hh / 3); x.fillStyle = '#141414'; x.fillRect(0, (2 * Hh) / 3, W, Hh / 3); }, [12, 1]);
  box(17.6, 0.6, 0.02, new THREE.MeshStandardMaterial({ map: band, roughness: 0.9 }), 0, 0.62, 0.1 + 0.004, bw);
  const rail = solid(0x2f6a3a, 0.6, 0.3); for (let i = 0; i <= 9; i++) box(0.05, 0.5, 0.05, rail, -8.8 + i * 1.955, 1.25, 0, bw); box(17.7, 0.05, 0.05, rail, 0, 1.47, 0, bw); box(17.7, 0.04, 0.04, rail, 0, 1.2, 0, bw);
  walls.push([-4, -12.6, 14, -12.3]);
  /* a bunch of flowers wrapped in white with a peach ribbon, laid on the pavers at the foot of the main panel, as people leave them */
  const bq = grp(g, 2.15, PAVE, -7.8); bq.rotation.y = 0.5; bq.name = 'monument-bouquet';
  const wrap = mesh(new THREE.ConeGeometry(0.09, 0.42, 10), solid(0xf4f2ec, 0.8), 0, 0.09, 0, bq); wrap.rotation.z = PI / 2;
  mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), solid(0xf0b48c, 0.7), -0.05, 0.09, 0, bq).rotation.y = PI / 2;
  walls.push([1.65, -8.3, 2.75, -7.3]);
  for (const [dz, dy, c] of [[0, 0.1, 0xd9506a], [0.05, 0.07, 0xf0e8f0], [-0.05, 0.07, 0xe88a3a]]) mesh(new THREE.SphereGeometry(0.045, 8, 6), solid(c, 0.8), 0.24, dy, dz, bq);
  /* Miss Joy's basket of flowers by the path: you take one to lay at the monument (main.js takeFlower) */
  const bk = grp(g, 0.95, PAVE, -3.65); bk.name = 'flower basket';
  mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.26, 14), solid(0x9a7444, 0.95), 0, 0.13, 0, bk);
  const hd = mesh(new THREE.TorusGeometry(0.2, 0.014, 6, 16, PI), solid(0x7a5a34, 0.9), 0, 0.26, 0, bk); hd.userData.rests = true;
  for (const [i, [dx, dz]] of [[0.06, 0.04], [-0.07, 0.02], [0, -0.07]].entries()) { const f = flowerBunch(3 + i, 6); f.position.set(dx, 0.16, dz); f.rotation.z = dx * 3; bk.add(f); }   /* the bunches stand in the basket */
  walls.push([0.45, -4.15, 1.45, -3.15]);   /* with room for the player's body round it (?test=audit) */
  /* the four hibiscus bushes (decor.js) stand in round beds of earth with a low ochre kerb, not on the walkway (6 December 2026) */
  for (const [x, z] of [[-3.4, -7.6], [11.6, -7.6], [-3.4, -4.4], [11.6, -4.4]]) { const bd = grp(g, x, PAVE, z); bd.name = 'shrub bed';
    mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.012, 20), solid(0x5a3a26, 1), 0, 0.006, 0, bd);
    mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a040, roughness: 0.95, side: THREE.DoubleSide }), 0, 0.06, 0, bd); walls.push([x - 1.1, z - 1.1, x + 1.1, z + 1.1]); }
  /* a few dry leaves blown on to the chips at the foot of the main panel: you brush them off when you read it (main.js) */
  const leafM = solid(0x9a7438, 1), top = PAVE + 0.05;
  const leaves = [[0.75, -8.32], [1.05, -8.2], [1.4, -8.35], [1.7, -8.24]].map(([x, z], i) => { const l = mesh(new THREE.CircleGeometry(0.07, 6), leafM, x, top + 0.004, z, g); l.rotation.set(-PI / 2, 0, i); l.scale.set(1, 1.7, 1); l.userData.noBatch = true; l.userData.home = l.position.clone(); return l; });
  return { leaves, main: [1.2, -8.5] };
}
