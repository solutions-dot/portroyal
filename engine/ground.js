/* engine/ground.js: real ground under every game (owner, 28 November 2026: "lets improve the game details.. ground sky", and of a Kendal roadside,
   "what about the grass blades and bush"). Each game drew its grass, earth and sand on a small canvas as scattered rectangles, which showed as coloured
   blocks up close, and its grass tufts as bright flat blades. Now the pictures are photographs (shared/textures/tex_ground.js and the tuft in tex_flora.js,
   made by tools/flora/make-tex.py from CC0 photographs: Poly Haven grass_ground, dirt, red_laterite_soil_stones, sand_01, coast_sand_01, asphalt_02,
   rocky_trail), tinted to the colour the game asked for, so every place keeps its own colours.

     groundTex(kind, repeat, base, { ruts })   kind: grass | dirt | sand | redsoil | gravel | asphalt | drysand. base: [r, g, b] 0..255, the mean colour wanted.
                                              ruts: two soft wheel ruts along the picture's height, as the old dirt road had. Returns a texture at once:
                                              it shows the plain base colour until the photograph arrives. The same arguments give the same texture.
     pavementTex(length, width)               paving slabs for a pavement of that size in metres, the same in every game (src: procedural, no photograph)
     tuftTex()                                a tuft of grass with see-through gaps, for the instanced grass

   A game's own T.grass(), T.dirt(), T.sand() and T.tuft() call these (rule 10: one place to change the ground for every game). */
import * as THREE from 'three';
import { textureSource } from './loader.js';
import { floraTex } from './flora.js';

const HAS_DOC = typeof document !== 'undefined';
const FILE = 'tex_ground', SIZE = 512;
/* each photograph's own mean colour (printed by tools/flora/make-tex.py) */
const MEAN = { grass: [110, 96, 62], dirt: [99, 82, 63], sand: [165, 149, 111], drysand: [130, 114, 91], asphalt: [90, 89, 85], redsoil: [101, 62, 46], gravel: [147, 128, 107] };
const SRC = { grass: 'lawn' };   /* the key in the file, where it differs */
const made = new Map(), images = {};
function photo(kind) {
  if (images[kind]) return images[kind];
  return (images[kind] = textureSource(FILE, SRC[kind] || kind).then((src) => new Promise((res) => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; })));
}
export function groundTex(kind = 'grass', repeat = [30, 30], base = null, { ruts = false, detail = 1 } = {}) {
  if (!MEAN[kind]) kind = 'grass'; base = base || MEAN[kind];
  const key = kind + '|' + repeat + '|' + base + '|' + ruts + '|' + detail; if (made.has(key)) return made.get(key);
  if (!HAS_DOC) { const t = new THREE.Texture(); t.userData.groundKind = kind; t.userData.ruts = !!ruts; t.userData.base = [...base]; made.set(key, t); return t; }
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const x = c.getContext('2d'); x.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`; x.fillRect(0, 0, SIZE, SIZE);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat[0], repeat[1]); t.userData.groundKind = kind; t.userData.ruts = !!ruts; t.userData.base = [...base];   /* engine/mud.js puts mud and puddles in these ruts */   /* engine/wet.js finds the ground by this */
  made.set(key, t);
  photo(kind).then((im) => {
    if (!im) return;
    /* the photograph, then the game's colour over it: "multiply" by base / mean keeps the photograph's light and dark and moves its average to the base */
    const m = MEAN[kind], k = base.map((b, i) => b / m[i]), top = Math.max(...k, 1);
    x.globalCompositeOperation = 'source-over'; x.drawImage(im, 0, 0, SIZE, SIZE);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${k.map((v) => Math.round(255 * v / top)).join(',')})`; x.fillRect(0, 0, SIZE, SIZE);
    if (top > 1.02) { x.globalCompositeOperation = 'lighter'; const extra = top - 1; x.globalAlpha = Math.min(1, extra); x.drawImage(c, 0, 0); x.globalAlpha = 1; }   /* a base lighter than the photograph: add the picture to itself */
    x.globalCompositeOperation = 'source-over';
    if (ruts) for (const cx of [SIZE * 0.28, SIZE * 0.72]) { const g = x.createLinearGradient(cx - 34, 0, cx + 34, 0); g.addColorStop(0, 'rgba(50,30,16,0)'); g.addColorStop(0.5, 'rgba(50,30,16,0.34)'); g.addColorStop(1, 'rgba(50,30,16,0)'); x.fillStyle = g; x.fillRect(cx - 34, 0, 68, SIZE); }
    t.needsUpdate = true;
  });
  return t;
}
/* groundShape(shape, hole, material, y): a flat patch of ground from a THREE.Shape (a stadium field, a track ring), lying face up at height y, with its texture laid out right.
   A ShapeGeometry's UVs are the shape's own coordinates in metres, so groundTex(kind, [16, 6]) came out sixteen tiles per metre: a 6 cm tile that blurs to one flat colour (owner, 10 December 2026: "the grass doesnt look like has any texture", "the track doesnt show any texture either"). The UVs are stretched over the shape's box here, so the repeat means that many tiles along the shape and across it, as it does on a PlaneGeometry in every other game. */
export function groundShape(shape, hole, material, y = 0) {
  if (hole) { const h = new THREE.Path(); h.setFromPoints(hole.getPoints(48).reverse()); shape.holes.push(h); }
  const geo = new THREE.ShapeGeometry(shape, 24), uv = geo.attributes.uv; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < uv.count; i++) { x0 = Math.min(x0, uv.getX(i)); x1 = Math.max(x1, uv.getX(i)); y0 = Math.min(y0, uv.getY(i)); y1 = Math.max(y1, uv.getY(i)); }
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - x0) / (x1 - x0 || 1), (uv.getY(i) - y0) / (y1 - y0 || 1));
  geo.rotateX(-Math.PI / 2);
  const o = new THREE.Mesh(geo, material); o.position.y = y; o.receiveShadow = true; return o;
}
/* pavements for every game (owner, 8 December 2026: "other games need sidewalk texture too"): paving slabs with joints, speckle, stains and the odd crack */
let _pave = null;
function slabCanvas() {
  if (_pave) return _pave;
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  c.fillStyle = '#b9b3a3'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {   // each slab a slightly different tone
    const t = 170 + ((i * 3 + j * 5) % 4) * 6; c.fillStyle = `rgb(${t + 14},${t + 8},${t - 6})`; c.fillRect(i * S / 2, j * S / 2, S / 2, S / 2);
  }
  for (let k = 0; k < 5200; k++) { const a = Math.random(); c.fillStyle = a < 0.5 ? `rgba(255,255,255,${Math.random() * 0.12})` : `rgba(40,34,26,${Math.random() * 0.14})`; c.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  for (let k = 0; k < 7; k++) { const x = Math.random() * S, y = Math.random() * S, r = 20 + Math.random() * 50, g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(60,50,38,0.22)'); g.addColorStop(1, 'rgba(60,50,38,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.strokeStyle = 'rgba(52,46,38,0.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(S / 2, 0); c.lineTo(S / 2, S); c.moveTo(0, S / 2); c.lineTo(S, S / 2); c.stroke();
  c.lineWidth = 2; c.strokeStyle = 'rgba(52,46,38,0.45)'; c.beginPath(); c.moveTo(0, 2); c.lineTo(S, 2); c.moveTo(2, 0); c.lineTo(2, S); c.stroke();
  c.strokeStyle = 'rgba(40,34,26,0.55)'; c.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) { let x = Math.random() * S, y = Math.random() * S; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (Math.random() - 0.4) * 34; y += (Math.random() - 0.5) * 34; c.lineTo(x, y); } c.stroke(); }
  _pave = cv; return cv;
}
/* pavementTex(length, width): the texture for a pavement of that size in metres (one tile is 2.4 m, four slabs of 1.2 m), same slabs in every game */
export function pavementTex(length = 2.4, width = 2.4) {
  const key = 'paving|' + length.toFixed(1) + '|' + width.toFixed(1); if (made.has(key)) return made.get(key);
  if (!HAS_DOC) { const t0 = new THREE.Texture(); made.set(key, t0); return t0; }
  const t = new THREE.CanvasTexture(slabCanvas()); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(length / 2.4, width / 2.4); t.userData.groundKind = 'paving'; made.set(key, t); return t;
}

export function tuftTex() { return floraTex('tuft'); }

/* Dry cracked mud, the floor of a pond or a field in a drought (owner, 17 December 2026: "there is a dry cracked earth scene ... needs to be
   revised too to look better"; the Mad Master's dry pond had flat plates outlined in black and hoof prints the size of a thumbnail). Drawn here,
   no photograph: plates of baked mud split by cracks that wander and vary in width, the plate edges curled up and paler where they dried first,
   the cracks dark and deep, fine grit, and cattle prints pressed into it in short tracks (cloven, two halves, about 12 cm long at the default
   size). Returns a material with a bump map from the same drawing, so the cracks have depth in a close-up.
     crackedMud({ repeat, base, tile, prints, seed })   repeat: tiles over the mesh's UVs; base: [r, g, b] plate colour; tile: metres one picture
                                                        covers (sets the print size); prints: how many short tracks; seed: the pattern */
const _mud = new Map();
export function crackedMud({ repeat = [2, 2], base = [176, 154, 116], tile = 2, prints = 5, seed = 5 } = {}) {
  const key = [repeat, base, tile, prints, seed].join('|');
  if (_mud.has(key)) return _mud.get(key);
  const mat = new THREE.MeshStandardMaterial({ color: HAS_DOC ? 0xffffff : new THREE.Color(base[0] / 255, base[1] / 255, base[2] / 255), roughness: 1, metalness: 0 });
  mat.name = 'cracked mud';
  _mud.set(key, mat);
  if (!HAS_DOC) return mat;
  const N = 512, G = 7, c = document.createElement('canvas'); c.width = c.height = N;
  const hC = document.createElement('canvas'); hC.width = hC.height = N;
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cell = N / G, pts = [];   /* one point in each cell of a G x G grid: plates of even size, found fast */
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) pts.push([(i + 0.15 + 0.7 * r()) * cell, (j + 0.15 + 0.7 * r()) * cell, 0.88 + r() * 0.2, r()]);
  const warp = (x, y) => [x + 5 * Math.sin(y * 0.045 + 1.3) + 3 * Math.sin(y * 0.13 + x * 0.05), y + 5 * Math.sin(x * 0.05 + 0.4) + 3 * Math.sin(x * 0.11 - y * 0.04)];   /* the cracks wander */
  const img = c.getContext('2d').createImageData(N, N), hImg = hC.getContext('2d').createImageData(N, N), d = img.data, hd = hImg.data;
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const [wx, wy] = warp(px, py), ci = Math.floor(wx / cell), cj = Math.floor(wy / cell);
    let d1 = 1e9, d2 = 1e9, p1 = null;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = ci + di, jj = cj + dj, p = pts[(((jj % G) + G) % G) * G + (((ii % G) + G) % G)];
      const qx = p[0] + Math.floor(ii / G) * N, qy = p[1] + Math.floor(jj / G) * N, dd = Math.hypot(wx - qx, wy - qy);
      if (dd < d1) { d2 = d1; d1 = dd; p1 = p; } else if (dd < d2) d2 = dd;
    }
    const edge = (d2 - d1) * 0.5, wide = 1.1 + 2.2 * p1[3], grit = 0.92 + 0.12 * Math.random();
    let tone, h;
    if (edge < wide) { const t = edge / wide; tone = 0.32 + 0.25 * t; h = 0.15 * t; }   /* in the crack: dark, deep */
    else if (edge < wide + 7) { const t = (edge - wide) / 7; tone = 1.13 - 0.1 * t; h = 1.0 - 0.18 * t; }   /* the curled, paler rim */
    else { tone = 1.0 - 0.04 * Math.min(1, (edge - wide - 7) / 30); h = 0.82; }
    tone *= p1[2] * grit;
    const i = (py * N + px) * 4;
    d[i] = Math.min(255, base[0] * tone); d[i + 1] = Math.min(255, base[1] * tone); d[i + 2] = Math.min(255, base[2] * tone); d[i + 3] = 255;
    const hv = Math.max(0, Math.min(255, h * 230 + (grit - 0.98) * 120)); hd[i] = hd[i + 1] = hd[i + 2] = hv; hd[i + 3] = 255;
  }
  const x = c.getContext('2d'), hx = hC.getContext('2d');
  x.putImageData(img, 0, 0); hx.putImageData(hImg, 0, 0);
  const px = N / tile;   /* pixels a metre */
  for (let t = 0; t < prints; t++) {   /* cattle tracks: a few prints a stride apart, each two crescents with a gap down the middle */
    let tx = r() * N, ty = r() * N; const a = r() * Math.PI * 2, stride = 0.62 * px, len = 0.12 * px;
    for (let k = 0; k < 3 + ((r() * 3) | 0); k++) {
      for (const side of [-1, 1]) for (const [ctx, col] of [[x, `rgba(${base[0] * 0.55 | 0},${base[1] * 0.52 | 0},${base[2] * 0.5 | 0},0.7)`], [hx, 'rgba(40,40,40,0.85)']]) {
        ctx.save(); ctx.translate(tx + Math.cos(a + Math.PI / 2) * side * len * 0.2, ty + Math.sin(a + Math.PI / 2) * side * len * 0.2); ctx.rotate(a);
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, len * 0.5, len * 0.17, side * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      tx = (tx + Math.cos(a) * stride + N) % N; ty = (ty + Math.sin(a) * stride + N) % N;
    }
  }
  const tex = new THREE.CanvasTexture(c), bump = new THREE.CanvasTexture(hC);
  for (const t of [tex, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 8; }
  tex.colorSpace = THREE.SRGBColorSpace;
  mat.map = tex; mat.bumpMap = bump; mat.bumpScale = 2.2; mat.needsUpdate = true;
  return mat;
}
