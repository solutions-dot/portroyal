/* engine/ground.js: real ground under every game (owner, 28 November 2026: "lets improve the game details.. ground sky", and of a Kendal roadside,
   "what about the grass blades and bush"). Each game drew its grass, earth and sand on a small canvas as scattered rectangles, which showed as coloured
   blocks up close, and its grass tufts as bright flat blades. Now the pictures are photographs (shared/textures/tex_ground.js and the tuft in tex_flora.js,
   made by tools/flora/make-tex.py from CC0 photographs: Poly Haven grass_ground, dirt, red_laterite_soil_stones, sand_01, coast_sand_01, asphalt_02,
   rocky_trail), tinted to the colour the game asked for, so every place keeps its own colours.

     groundTex(kind, repeat, base, { ruts })   kind: grass | dirt | sand | redsoil | gravel | asphalt | drysand. base: [r, g, b] 0..255, the mean colour wanted.
                                              ruts: two soft wheel ruts along the picture's height, as the old dirt road had. Returns a texture at once:
                                              it shows the plain base colour until the photograph arrives. The same arguments give the same texture.
     tuftTex()                                a tuft of grass with see-through gaps, for the instanced grass

   A game's own T.grass(), T.dirt(), T.sand() and T.tuft() call these (rule 10: one place to change the ground for every game). */
import * as THREE from 'three';
import { script } from './loader.js';
import { floraTex } from './flora.js';

const HAS_DOC = typeof document !== 'undefined';
const FILE = 'tex_ground', SIZE = 512;
/* each photograph's own mean colour (printed by tools/flora/make-tex.py) */
const MEAN = { grass: [110, 96, 62], dirt: [99, 82, 63], sand: [165, 149, 111], drysand: [130, 114, 91], asphalt: [90, 89, 85], redsoil: [101, 62, 46], gravel: [147, 128, 107] };
const SRC = { grass: 'lawn' };   /* the key in the file, where it differs */
const made = new Map(), images = {};
let loading = null;
function photo(kind) {
  if (images[kind]) return images[kind];
  return (images[kind] = (loading ||= script(FILE).catch(() => {})).then(() => new Promise((res) => { const src = window.__tex?.[SRC[kind] || kind]; if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; })));
}
export function groundTex(kind = 'grass', repeat = [30, 30], base = null, { ruts = false, detail = 1 } = {}) {
  if (!MEAN[kind]) kind = 'grass'; base = base || MEAN[kind];
  const key = kind + '|' + repeat + '|' + base + '|' + ruts + '|' + detail; if (made.has(key)) return made.get(key);
  if (!HAS_DOC) { const t = new THREE.Texture(); made.set(key, t); return t; }
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const x = c.getContext('2d'); x.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`; x.fillRect(0, 0, SIZE, SIZE);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat[0], repeat[1]); t.userData.groundKind = kind;   /* engine/wet.js finds the ground by this */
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
export function tuftTex() { return floraTex('tuft'); }
