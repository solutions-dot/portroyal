/* engine/flora.js: the trees, palms and bushes of every game (owner, 28 November 2026: "The trees need to look a bit more realistic and detailed while
   being efficient for mobile and desktop.. the square trees and red trees have to go").
   Before this each game carried its own copy of tree(), palm(), flameTree() and mangoTree(): a trunk and five faceted green balls. Now a tree is a real
   trunk with a flared foot, bent limbs and twigs in photographed bark, and a crown of a few dozen flat cards, each a spray of photographed leaves with
   see-through gaps (shared/textures/tex_flora.js, made by tools/flora/make-tex.py from CC0 photographs: ambientCG leaf scans, Poly Haven bark). It reads as
   thousands of leaves and costs 500 to 1,500 triangles and two draws a tree (trunk, leaves), fewer once engine/batch.js has merged a place.

     tree(h, seed, tone)        a broad spreading tree (guango, breadfruit, almond): the default
     mangoTree(h, seed)         a dense, dark, rounded crown of long hanging leaves, with a few mangoes
     poinciana(h, seed)         a wide flat umbrella of fine feathery leaves. In leaf, not in flower: the red balls are gone (the owner's words above)
     cottonTree(h, seed)        the silk cotton (ceiba): a tall grey trunk on buttress roots, level limbs, a high open crown
     planeTree(h, seed)         a tall street tree with a pale trunk (London plane, Windrush)
     palm(h, seed)              a coconut palm: a ringed, leaning, curved trunk and a crown of arching fronds, with coconuts
     bush(seed, s)              a low shrub of leaf sprays
     makeTree({ kind, h, seed, tone, cards })   any of the above by name; returns a THREE.Group standing on y = 0
     treeParts(opts)            the same as bare geometries { wood, leaves, fruit }, for a game that draws a forest as instances (Nanny Town)
     leafMat(), barkMat(kind), fruitMat()       the shared materials
     leafify(root)              turn every other faceted green ball of leaves in a place into a clump of leaf cards, in place (engine/batch.js calls it)

   How a crown is lit: every card's normals point out from the middle of the crown, not along the card, so the crown takes light like one round mass and
   no card goes dark edge-on. Each triangle is wound both ways with the same normal, so both faces take the same light (a material's own double side
   turns the normal over and the back goes black under a sky light). Cards are darker inside and underneath, lighter on top.
   The leaves stir a little in the wind (a few centimetres, done on the graphics card; off with ?nowind and for people who ask for less motion).
   Phones get three quarters of the cards, each a little bigger. */
import * as THREE from 'three';
import { textureSource } from './loader.js';
import { isPhone } from './perf.js';
import { lookHaze } from './look.js';

const HAS_DOC = typeof document !== 'undefined';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const PHONE = typeof window !== 'undefined' && isPhone();
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

/* ---------- the pictures ---------- */
const FILE = 'tex_flora';
const pics = {};   /* key -> { tex, image } */
function decode(key, src) {
  const p = pics[key];
  if (!src) { standIn(key); return; }
  p.image = 'loading'; const im = new Image();
  im.onload = () => { p.image = im; p.tex.dispose(); p.tex.image = im; p.tex.needsUpdate = true; };
  im.onerror = () => { p.image = null; standIn(key); };
  im.src = src;
}
/* if the pictures cannot be fetched or read, leaves become plain dabs of green with gaps and bark a plain brown: never a black or missing tree */
function standIn(key) {
  const p = pics[key]; if (!p || !HAS_DOC || (p.image && p.image !== 'loading')) return;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = rngOf(7);
  if (key === 'leaf') { for (let i = 0; i < 420; i++) { x.fillStyle = `rgb(${40 + r() * 30 | 0},${88 + r() * 40 | 0},${34 + r() * 20 | 0})`; x.beginPath(); x.ellipse(r() * 64, r() * 64, 1.6, 0.9, r() * 3.14, 0, 6.3); x.fill(); } }
  else { x.fillStyle = key === 'palmbark' ? '#7b7369' : key === 'canopy' ? '#617a44' : '#555145'; x.fillRect(0, 0, 64, 64); }
  p.image = c; p.tex.dispose(); p.tex.image = c; p.tex.needsUpdate = true;
}
function tex(key) {
  if (pics[key]) return pics[key].tex;
  let holder; if (HAS_DOC) { holder = document.createElement('canvas'); holder.width = holder.height = 2; if (key !== 'leaf' && key !== 'tuft' && key !== 'banana') { const x = holder.getContext('2d'); x.fillStyle = key === 'palmbark' ? '#7b7369' : key === 'canopy' ? '#617a44' : '#555145'; x.fillRect(0, 0, 2, 2); } }   /* until the picture arrives: bark its mean colour, leaves nothing at all */
  const t = new THREE.Texture(holder); if (holder) t.needsUpdate = true;
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (key !== 'leaf' && key !== 'tuft' && key !== 'banana') t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (key === 'tuft' || key === 'banana') t.flipY = true;   /* the blades grow from the bottom of the picture, as a game's own canvas tuft did */
  pics[key] = { tex: t, image: null };
  if (HAS_DOC) { const go = () => textureSource(FILE, key).then((src) => decode(key, src)); if (hold) held.push(go); else go(); }
  return t;
}

/* a game may hold the leaf and bark pictures until its Start button is ready, so a phone's first load stays small (Selassie, owner's size budget, 6 Dec 2026); the trees show plain green until they arrive */
let hold = false, held = [];
export function holdFlora(on = true) { hold = !!on; if (!hold) releaseFlora(); }
export function releaseFlora() { hold = false; const h = held; held = []; for (const f of h) f(); }
export const floraTex = tex;   /* 'leaf', 'bark', 'palmbark', 'canopy' (engine/hills.js uses the canopy) */

/* ---------- the materials ---------- */
const WIND = { value: 0 };
if (typeof window !== 'undefined') window.__WIND = WIND;   /* so a check can set the breeze to a chosen second and look (the test views leave it still) */
let windOn = false;
function startWind() {
  if (windOn || typeof requestAnimationFrame === 'undefined' || Q.has('nowind') || Q.has('shot') || Q.has('test')) return; windOn = true;   /* still for test views and checks, so a picture is the same on every run */
  if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const step = (t) => { WIND.value = t / 1000; requestAnimationFrame(step); }; requestAnimationFrame(step);
}
export { WIND, startWind };   /* the same breeze moves cloth (engine/cloth-wind.js) */
let _leaf = null, _fruit = null; const _bark = {};
export function leafMat() {
  if (_leaf) return _leaf;
  _leaf = new THREE.MeshStandardMaterial({ map: tex('leaf'), alphaTest: 0.4, vertexColors: true, roughness: 0.9, metalness: 0 });
  _leaf.name = 'flora leaves'; _leaf.userData.noGrain = _leaf.userData.noSurface = true;
  _leaf.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, _leaf);   /* the haze and the colour conversion every material gets from engine/look.js: an own onBeforeCompile replaces that hook */
    sh.uniforms.uFloraWind = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFloraWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 fw = modelMatrix * vec4(position, 1.0); float fa = uFloraWind * 1.3 + fw.x * 0.83 + fw.z * 1.17 + fw.y * 0.6;
          transformed += vec3(sin(fa) * 0.035, sin(fa * 1.31 + 1.7) * 0.022, cos(fa * 0.87) * 0.035); }`);
    /* light comes through leaves. A card facing away from a low sun was lit by nothing and drew as a black square against the dusk sky (seen at the
       quarters in the Mad Master game, 28 November 2026). Each leaf now also takes a share of the sky's light as if it faced up, and a share of the
       sun's as if it shone through, so the shaded side of a crown is dark green, never black. It follows the scene's own lights, so nothing glows at night. */
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 fl = ambientLightColor * 0.5;
        #if NUM_HEMI_LIGHTS > 0
          fl += getHemisphereLightIrradiance(hemisphereLights[0], normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) * 0.5;
        #endif
        #if NUM_DIR_LIGHTS > 0
          fl += directionalLights[0].color * 0.22;
        #endif
        reflectedLight.indirectDiffuse += fl * material.diffuseColor * RECIPROCAL_PI; }`);
  };
  _leaf.customProgramCacheKey = () => 'flora-leaf-2';
  startWind();
  return _leaf;
}
/* blossoms (owner, 18 December 2026: "we need more variety of indigenous trees.. including some with Flora.. not just this scene in this game, but all").
   A picture drawn here: little five-petalled flowers in loose clusters, white on clear, so each tree's own colour tints them in its vertices.
   Lit like the leaves (the same breeze, the same light through them), so blossoms never glow at night. */
let _bloomTex = null, _bloom = null;
function bloomTex() {
  if (_bloomTex) return _bloomTex;
  let c = null; if (HAS_DOC) { c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rngOf(31);
    for (let k = 0; k < 90; k++) { const cx = 16 + r() * 224, cy = 16 + r() * 224, R = 8 + r() * 5, turn = r() * 6.3;   /* small flowers, many to a card (owner, 18 December 2026: "the blossoms are too big now") */
      for (let i = 0; i < 5; i++) { const a = turn + i / 5 * Math.PI * 2, px = cx + Math.cos(a) * R * 0.62, py = cy + Math.sin(a) * R * 0.62, g = 228 + r() * 27 | 0;
        x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(px, py, R * 0.62, R * 0.4, a, 0, 6.3); x.fill(); }
      x.fillStyle = 'rgb(150,140,110)'; x.beginPath(); x.arc(cx, cy, R * 0.22, 0, 6.3); x.fill(); } }
  const t = c ? new THREE.CanvasTexture(c) : new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (_bloomTex = t);
}
export function bloomMat() {
  if (_bloom) return _bloom;
  _bloom = leafMat().clone(); _bloom.map = bloomTex(); _bloom.alphaTest = 0.42; _bloom.name = 'flora blossoms'; _bloom.userData.noGrain = _bloom.userData.noSurface = true;
  _bloom.onBeforeCompile = leafMat().onBeforeCompile; _bloom.customProgramCacheKey = () => 'flora-bloom-1';
  return _bloom;
}
export function barkMat(kind = 'bark') {
  if (_bark[kind]) return _bark[kind];
  const m = new THREE.MeshStandardMaterial({ map: tex(kind), vertexColors: true, roughness: 1, metalness: 0 });
  m.name = 'flora ' + kind; m.userData.noGrain = m.userData.noSurface = true; return (_bark[kind] = m);
}
/* a banana plant's leaf: every game's banana() draws its leaves with this (they were unlit, a flat bright green that glowed in shade and at night) */
let _banana = null;
/* dryLeafMat(kind): a dead leaf, torn off and browned (a storm's aftermath). The photographed leaf ('leaf' or 'banana') with its colour drained and a
   dry brown laid over its brightness: a tint alone cannot do it, the photo is so green that green x brown stays green (Melissa, 29 November 2026). */
const _dry = {};
export function dryLeafMat(kind = 'leaf') {
  if (_dry[kind]) return _dry[kind];
  const m = new THREE.MeshStandardMaterial({ map: tex(kind), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.95, metalness: 0, vertexColors: false }); m.name = 'flora dry ' + kind; m.userData.noGrain = m.userData.noSurface = true;
  m.onBeforeCompile = (sh, r) => { lookHaze(sh, r, m); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = vec3(lum) * vec3(1.55, 1.12, 0.62); }'); };
  m.customProgramCacheKey = () => 'flora-dry-' + kind;
  return (_dry[kind] = m);
}
export function bananaLeafMat() { return _banana || (_banana = Object.assign(new THREE.MeshStandardMaterial({ map: tex('banana'), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.75, metalness: 0, color: new THREE.Color(1.5, 1.5, 1.4) }), { name: 'flora banana leaf' })); }
export function fruitMat() { return _fruit || (_fruit = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 }), { name: 'flora fruit' })); }

/* ---------- building shapes ---------- */
class Acc {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = []; }
  get n() { return this.pos.length / 3; }
  v(p, n, u, v, c) { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(u, v); this.col.push(c[0], c[1], c[2]); return this.n - 1; }
  geo() {
    if (!this.idx.length) return null; const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}
const V = () => new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), _a = V(), _b = V(), _c = V(), _d = V(), _t = V(), _s = V();
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* a limb: a tube along pts [{ p: Vector3, r }], `sides` round. Bark runs up it: one picture every `vLen` metres, wrapped `uRep` times round.
   shade(i, pt) gives the colour at each ring. */
function tube(acc, pts, sides, shade, { vLen = 1.7, uRep = 1, cap = true } = {}) {
  let len = 0; const first = acc.n, ref = V();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]; if (i) len += p.p.distanceTo(pts[i - 1].p);
    _t.copy(pts[Math.min(i + 1, pts.length - 1)].p).sub(pts[Math.max(i - 1, 0)].p).normalize();
    if (!i) ref.set(1, 0, 0).addScaledVector(_t, -_t.x).normalize(); else ref.addScaledVector(_t, -ref.dot(_t)).normalize();   /* carry the frame along, so the bark does not twist */
    if (!isFinite(ref.x) || ref.lengthSq() < 0.5) ref.set(0, 0, 1).addScaledVector(_t, -_t.z).normalize();
    _s.crossVectors(_t, ref);
    const c = shade(i, p);
    for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), rr = p.r * (p.lobe ? 1 + p.lobe * Math.pow(Math.max(0, Math.cos(a * p.lobes + (p.turn || 0))), p.sharp || 1) : 1);   /* sharp: thin root walls (a silk cotton's buttresses), not round lobes */
      _a.copy(ref).multiplyScalar(ca).addScaledVector(_s, sa); _b.copy(p.p).addScaledVector(_a, rr); acc.v(_b, _a, k / sides * uRep, len / vLen, c); }
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sides; k++) { const q = first + i * (sides + 1) + k, q2 = q + sides + 1; acc.idx.push(q, q + 1, q2, q + 1, q2 + 1, q2); }   /* faces look outward (they looked in: trunks drew their far inside) */
  if (cap) { const last = pts[pts.length - 1], c = shade(pts.length - 1, last), tip = acc.v(_b.copy(last.p).addScaledVector(_t, last.r * 0.6), _t, 0.5, len / vLen, c), q = first + (pts.length - 1) * (sides + 1); for (let k = 0; k < sides; k++) acc.idx.push(q + k, q + k + 1, tip); }
}
/* a bent path from a to b with n points, bowed by `bow` (a vector), radii r0 to r1 */
function path(a, b, n, r0, r1, bow) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, p = V().lerpVectors(a, b, t); if (bow) p.addScaledVector(bow, Math.sin(t * Math.PI)); out.push({ p, r: lerp(r0, r1, Math.pow(t, 0.8)) }); } return out; }

/* the squares of the leaf sheet: [u0, v0, u1, v1], v measured from the top (the picture is not flipped), a few pixels in from each edge */
const SQ = 0.25, IN = 5 / 1024;
const square = (col, row, wide = 1) => [col * SQ + IN, row * SQ + IN, (col + wide) * SQ - IN, (row + 1) * SQ - IN];
const TILES = { broad: [square(0, 0), square(1, 0), square(2, 0), square(3, 0)], long: [square(0, 1), square(1, 1)], fine: [square(2, 1), square(3, 1)], frond: [square(0, 2, 2), square(2, 2, 2)], banana: [square(0, 3, 2)], bush: [square(2, 3), square(0, 0), square(3, 0)], tuft: [square(3, 3)] };

/* one card of leaves: a square of side s at c, facing along f, turned by roll, bent a little down its middle so it is never a hairline edge-on.
   Its normals point out from the crown's middle `mid`, lifted toward the sky. Both faces are drawn. */
function card(acc, c, f, roll, s, uv, mid, tint, bend = 0.28) {
  _a.copy(Math.abs(f.y) > 0.95 ? _d.set(1, 0, 0) : UP).cross(f).normalize(); _b.crossVectors(f, _a);
  const cr = Math.cos(roll), sr = Math.sin(roll); _c.copy(_a).multiplyScalar(cr).addScaledVector(_b, sr); _d.copy(_b).multiplyScalar(cr).addScaledVector(_a, -sr);   /* _c: across, _d: up the card */
  const base = acc.n, h = s / 2, P = V(), N = V();
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const x = (i - 1) * h, y = (j * 2 - 1) * h;
    P.copy(c).addScaledVector(_c, x).addScaledVector(_d, y).addScaledVector(f, -Math.abs(i - 1) * h * bend);
    N.copy(P).sub(mid); const l = N.length() || 1; N.multiplyScalar(1 / l).addScaledVector(UP, 0.45).normalize();
    acc.v(P, N, lerp(uv[0], uv[2], i / 2), lerp(uv[3], uv[1], j), tint);
  }
  for (let i = 0; i < 2; i++) { const q = base + i; acc.idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q, q + 3, q + 1, q + 1, q + 3, q + 4); }
}
const randUnit = (r, out) => { const z = r() * 2 - 1, a = r() * 6.283, k = Math.sqrt(1 - z * z); return out.set(k * Math.cos(a), z, k * Math.sin(a)); };

/* a small ball (a mango, a coconut) */
function ball(acc, c, rad, col, sy = 1) {
  const base = acc.n, W = 6, H = 4, P = V(), N = V();
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const th = j / H * Math.PI, ph = i / W * Math.PI * 2; N.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); P.copy(c).addScaledVector(_a.set(N.x, N.y * sy, N.z), rad); const k = 0.78 + 0.3 * (N.y * 0.5 + 0.5); acc.v(P, N, 0.5, 0.5, [col[0] * k, col[1] * k, col[2] * k]); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = base + j * (W + 1) + i, q2 = q + W + 1; acc.idx.push(q, q + 1, q2, q + 1, q2 + 1, q2); }
}

/* ---------- the kinds of tree ----------
   trunk: how far up the height the limbs begin. wide, tall: the crown's half width and half height, as shares of h. lift: where the crown's middle sits.
   limbs: how many. rise: how steeply they climb (radians). tiles: which leaf sprays. tint: the crown's colour (the pictures are multiplied by it).
   dense: how thickly the cards are laid. cardS: a card's size in metres. bark: [r, g, b] multiplied into the bark picture. girth: trunk radius as a share of h. */
const KINDS = {
  broad:     { trunk: 0.40, wide: 0.56, tall: 0.30, lift: 0.74, limbs: 5, rise: 0.62, tiles: 'broad', tint: [0.80, 0.92, 0.72], dense: 1.0, cardS: 1.1, bark: [1.7, 1.5, 1.3], girth: 0.058 },
  mango:     { trunk: 0.30, wide: 0.50, tall: 0.36, lift: 0.66, limbs: 5, rise: 0.75, tiles: 'long', tint: [0.62, 0.80, 0.60], dense: 1.25, cardS: 1.05, bark: [1.5, 1.3, 1.1], girth: 0.062, fruit: [0.92, 0.5, 0.12] },
  poinciana: { trunk: 0.38, wide: 0.78, tall: 0.17, lift: 0.80, limbs: 6, rise: 0.38, tiles: 'fine', tint: [0.92, 1.0, 0.70], dense: 1.05, cardS: 1.15, bark: [1.9, 1.8, 1.6], girth: 0.055 },
  cotton:    { trunk: 0.58, wide: 0.42, tall: 0.22, lift: 0.84, limbs: 6, rise: 0.3, tiles: 'broad', tint: [0.74, 0.88, 0.66], dense: 1.3, cardS: 1.25, bark: [2.1, 2.05, 1.95], girth: 0.05, buttress: true },
  casuarina: { trunk: 0.3, wide: 0.24, tall: 0.42, lift: 0.62, limbs: 7, rise: 0.95, tiles: 'fine', tint: [0.58, 0.68, 0.5], dense: 1.4, cardS: 1.2, bark: [1.5, 1.4, 1.25], girth: 0.03 },   /* tall and narrow, fine grey-green needles in drooping sprays */
  /* three flowering trees native to Jamaica (sources in docs/ENGINE.md, "Flowering native trees"). bloom: n, the share of leaf cards that get a
     blossom card as well; s, its size as a share of a leaf card; cols, the flower colours ([r, g, b], picked per card). */
  mahoe:     { trunk: 0.36, wide: 0.40, tall: 0.38, lift: 0.69, limbs: 5, rise: 0.85, tiles: 'broad', tint: [0.70, 0.86, 0.68], dense: 1.1, cardS: 1.05, bark: [1.45, 1.38, 1.25], girth: 0.05,
               bloom: { n: 0.6, s: 0.6, cols: [[1.0, 0.86, 0.22], [1.0, 0.62, 0.16], [0.86, 0.3, 0.12], [0.7, 0.12, 0.12]] } },   /* blue mahoe: flowers open bright yellow, then orange red, then crimson */
  cedar:     { trunk: 0.44, wide: 0.48, tall: 0.28, lift: 0.77, limbs: 5, rise: 0.68, tiles: 'broad', tint: [0.78, 0.92, 0.68], dense: 0.75, cardS: 1.05, bark: [1.8, 1.7, 1.5], girth: 0.045,
               bloom: { n: 0.85, s: 0.62, cols: [[1.0, 0.86, 0.92], [1.0, 0.94, 0.96], [0.96, 0.78, 0.88]] } },   /* white cedar (Tabebuia heterophylla): pale pink to nearly white trumpets at the branch ends, few leaves while in flower */
  lignum:    { trunk: 0.26, wide: 0.52, tall: 0.40, lift: 0.62, limbs: 6, rise: 0.7, tiles: 'fine', tint: [0.58, 0.76, 0.52], dense: 1.45, cardS: 0.9, bark: [1.3, 1.24, 1.14], girth: 0.07,
               bloom: { n: 0.7, s: 0.55, cols: [[0.34, 0.42, 0.98], [0.48, 0.38, 0.94], [0.3, 0.38, 0.92]] } },   /* lignum vitae: a small, dense, rounded tree with blue to purple flowers */
  plane:     { trunk: 0.42, wide: 0.42, tall: 0.36, lift: 0.72, limbs: 5, rise: 0.85, tiles: 'broad', tint: [0.86, 0.98, 0.70], dense: 1.0, cardS: 1.1, bark: [2.3, 2.25, 2.0], girth: 0.045 },
};
const N_MAX = PHONE ? 150 : 260;   /* small cards close up read as leaves; big ones showed square edges (owner, 28 November 2026, the Mad Master cotton tree) */
/* the games light a place more softly than a bare test scene, and leaves in shade went nearly black: every leaf colour is lifted by this (judge it in a game picture, as with skin) */
const LEAF_LIGHT = 2.3, BARK_LIGHT = 1.25;

export function treeParts({ kind = 'broad', h = 5.5, seed = 1, tone = 0, cards = 1, girth = 0, plainStem = false, spread = 1, bare = false, lite = false, bloom: opts_bloom = true } = {}) {   /* lite: the same tree with fewer sides on its trunk and limbs (about half the wood's triangles), for the far tier of plantTrees: the shape and every limb stay where they were, so the tree does not change as it is swapped */   /* bare: no leaves at all, a tree stripped by a hurricane (the photographs of Hurricane Melissa's west show grey skeletons) */   /* girth: the trunk's radius in metres. plainStem: a buttressed trunk is round again by chest height (something hangs on it) */
  if (kind === 'palm') return palmParts({ h, seed });
  if (kind === 'bush') return bushParts({ s: h, seed });
  const K = KINDS[kind] || KINDS.broad, r = rngOf(seed * 7919 + 13), wood = new Acc(), leaves = new Acc(), fruit = new Acc(), bloom = new Acc();
  const H = h * 1.08, th = H * K.trunk * (0.92 + r() * 0.16), r0 = girth || clamp(h * K.girth + 0.06, 0.16, K.buttress ? 1.6 : 0.46);
  const bark = (k) => [K.bark[0] * k * BARK_LIGHT, K.bark[1] * k * BARK_LIGHT, K.bark[2] * k * BARK_LIGHT];
  /* the trunk: a flared foot, then a slightly bent stem */
  const lean = V().set((r() - 0.5) * 0.12 * th, th, (r() - 0.5) * 0.12 * th), bowT = V().set((r() - 0.5) * 0.1 * th, 0, (r() - 0.5) * 0.1 * th);
  const tp = path(V().set(0, -0.15, 0), lean, 5, r0, r0 * 0.74, bowT);
  tp[0].r = r0 * (K.buttress ? 2.6 : 1.3); tp[1].r = r0 * (K.buttress ? 1.25 : 1.0);
  if (K.buttress && !plainStem) {   /* the silk cotton's buttress roots (owner, 13 December 2026: "the roots spread like walls"): five thin walls running out from the foot and curving up into
       the trunk, reaching as far as the old round lobes did (4.9 trunk radii) but thin, with the trunk between them */
    const turn = r() * 6, at = (t) => V().lerpVectors(tp[0].p, tp[1].p, t);
    Object.assign(tp[0], { r: r0 * 1.3, lobe: 2.8, lobes: 5, sharp: 6, turn });
    tp.splice(1, 0, { p: at(0.12), r: r0 * 1.2, lobe: 1.9, lobes: 5, sharp: 6, turn }, { p: at(0.38), r: r0 * 1.08, lobe: 1.05, lobes: 5, sharp: 5, turn });
    Object.assign(tp[3], { r: r0 * 1.0, lobe: 0.4, lobes: 5, sharp: 4, turn });
  } else if (K.buttress) { tp[0].lobe = 0.9; tp[0].lobes = 5; tp[0].turn = r() * 6; tp[0].r = r0 * 2.0; }
  else { tp[0].lobe = 0.28; tp[0].lobes = 4; tp[0].turn = r() * 6; }   /* low roots */
  const topI = tp.length - 1;   /* the limbs start at the trunk's top two points, as before */
  /* the trunk narrows into a neck the limbs grow out of (owner, 14 December 2026: "tree looks disjointed at the top"): it used to stop open and flat at
     three quarters of its girth, with much thinner limbs coming out of the cut */
  { const up = V().copy(lean).sub(tp[topI - 1].p).normalize(); tp.push({ p: V().copy(lean).addScaledVector(up, th * 0.07), r: r0 * 0.62 }, { p: V().copy(lean).addScaledVector(up, th * 0.15), r: r0 * 0.46 }); }
  tube(wood, tp, lite ? (K.buttress ? 20 : 5) : K.buttress ? 45 : 9, (i) => bark(0.62 + 0.38 * Math.min(1, i / 2)), { uRep: Math.max(1, Math.round(r0 * 6.3 / 0.9)), cap: false });
  /* the crown: an ellipsoid the limbs reach into */
  const mid = V().set(lean.x, H * K.lift, lean.z), RW = h * K.wide * spread, RT = h * K.tall;   /* spread: a narrower or wider crown than the kind's own (a clipped street tree) */
  const tips = [];
  const grow = (from, rFrom, az, rise, len, depth) => {
    const dir = V().set(Math.cos(az) * Math.cos(rise), Math.sin(rise), Math.sin(az) * Math.cos(rise)), end = V().copy(from).addScaledVector(dir, len);
    const bow = V().set((r() - 0.5) * 0.2 * len, (0.06 + r() * 0.1) * len * (depth ? 0.6 : 1), (r() - 0.5) * 0.2 * len), pts = path(from, end, depth ? 2 : 3, rFrom, Math.max(0.025, rFrom * (depth ? 0.3 : 0.36)), bow);
    tube(wood, pts, lite ? (depth ? 3 : 4) : depth ? 5 : 7, () => bark(0.9 + r() * 0.12), { uRep: 1, cap: true });
    tips.push(end);
    if (depth < 2) { const n = depth ? 1 + (r() < 0.5) : 2 + (r() < 0.6); for (let i = 0; i < n; i++) { const t = 0.4 + r() * 0.45, at = pts[Math.min(pts.length - 1, Math.round(t * (pts.length - 1)))]; grow(at.p, at.r * 0.62, az + (r() - 0.5) * 2.0, clamp(rise + (r() - 0.4) * 0.7, -0.1, 1.2), len * (0.5 + r() * 0.2), depth + 1); } }
  };
  const a0 = r() * 6.283;
  for (let i = 0; i < K.limbs; i++) { const from = tp[topI - (i % 2)].p, az = a0 + i / K.limbs * 6.283 + (r() - 0.5) * 0.5; grow(from, r0 * (0.42 + r() * 0.12), az, K.rise * (0.75 + r() * 0.5), RW * (0.72 + r() * 0.3), 0); }
  { const top = V().set(mid.x + (r() - 0.5) * RW * 0.2, mid.y + RT * 0.55, mid.z + (r() - 0.5) * RW * 0.2); tube(wood, path(lean, top, 3, r0 * 0.5, 0.03, V().set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5)), lite ? 4 : 6, () => bark(0.95), { cap: true }); tips.push(top); }   /* the leader: the stem carries on up through the crown */
  /* the leaves: a shell of cards over the crown, a few deeper in, and one at every twig's end so no limb ends bare */
  const area = 2 * Math.PI * RW * (RW + RT) * 0.5 + Math.PI * RW * RW * 0.5, want = area * 2.3 * K.dense * cards * (PHONE ? 0.75 : 1);
  let s = K.cardS * (PHONE ? 1.12 : 1), n = Math.round(want / (s * s)); if (n > N_MAX) { n = N_MAX; s = Math.sqrt(want / n); } n = bare ? 0 : Math.max(12, n);
  const tiles = TILES[K.tiles], f = V(), c = V(), o = V(), warm = tone ? 0.1 : 0;
  const put = (at, inner, size) => {
    o.copy(at).sub(mid); o.x /= RW; o.y /= RT; o.z /= RW; const rad = o.length(), up = clamp(o.y * 0.5 + 0.5, 0, 1);
    randUnit(r, f).multiplyScalar(0.95).addScaledVector(_a.copy(at).sub(mid).normalize(), 0.65).normalize();
    const k = LEAF_LIGHT * (0.62 + 0.38 * up) * (inner ? 0.78 : 1) * (0.9 + r() * 0.2) * (0.82 + 0.18 * Math.min(1, rad)), hue = (r() - 0.5) * 0.12;
    card(leaves, at, f, r() * 6.283, size * (0.85 + r() * 0.3), tiles[(r() * tiles.length) | 0], mid, [K.tint[0] * k * (1 + hue + warm), K.tint[1] * k, K.tint[2] * k * (1 - hue - warm)]);
  };
  for (let i = 0; i < n; i++) {
    const inner = i % 4 === 3, y = inner ? r() * 0.8 - 0.25 : Math.pow(r(), 0.75) * 1.3 - 0.36, a = r() * 6.283, yy = clamp(y, -0.45, 1), ring = Math.sqrt(Math.max(0.05, 1 - yy * yy)) * (yy < 0 ? 1 - 0.5 * -yy : 1), rad = inner ? 0.35 + r() * 0.3 : 0.82 + r() * 0.2;
    c.set(mid.x + Math.cos(a) * ring * RW * rad, mid.y + yy * RT * rad, mid.z + Math.sin(a) * ring * RW * rad); put(c, inner, s);
  }
  if (!bare) for (const t of tips) { c.copy(t); c.y += s * 0.12; put(c, false, s * 0.92); }
  if (K.bloom && !bare && opts_bloom !== false) {   /* blossoms on the outside of the crown and at the twig ends, its own random stream so the leaves stay where they were */
    const B = K.bloom, rb = rngOf(seed * 104729 + 7), nb = Math.round(n * B.n * (PHONE ? 0.7 : 1)), uvB = [0.02, 0.02, 0.98, 0.98];
    const putB = (at, size) => { randUnit(rb, f).multiplyScalar(0.8).addScaledVector(_a.copy(at).sub(mid).normalize(), 0.9).normalize(); const cc = B.cols[(rb() * B.cols.length) | 0], k = 1.15 + rb() * 0.2; card(bloom, at, f, rb() * 6.283, size * (0.8 + rb() * 0.4), uvB, mid, [cc[0] * k, cc[1] * k, cc[2] * k], 0.15); };
    for (let i = 0; i < nb; i++) { const a = rb() * 6.283, yy = clamp(Math.pow(rb(), 0.6) * 1.2 - 0.25, -0.3, 0.98), ring = Math.sqrt(Math.max(0.05, 1 - yy * yy)), rad = 1.06 + rb() * 0.08;
      c.set(mid.x + Math.cos(a) * ring * RW * rad, mid.y + yy * RT * rad, mid.z + Math.sin(a) * ring * RW * rad); putB(c, s * B.s); }
    for (const t of tips) { c.copy(t); c.y += s * 0.35; putB(c, s * B.s); }
  }
  if (K.fruit) for (let i = 0; i < 9; i++) { const a = r() * 6.283, rad = 0.35 + r() * 0.5; c.set(mid.x + Math.cos(a) * RW * rad, mid.y - RT * (0.25 + r() * 0.3) * Math.sqrt(1 - rad * rad * 0.8), mid.z + Math.sin(a) * RW * rad); ball(fruit, c, 0.075 + r() * 0.02, K.fruit, 1.3); }
  return { wood: wood.geo(), leaves: bare ? null : leaves.geo(), fruit: bare ? null : fruit.geo(), bloom: bare ? null : bloom.geo(), barkKind: 'bark', height: H, crown: { mid, RW, RT } };
}

/* a coconut palm. h: the height of the trunk. */
function palmParts({ h = 6.5, seed = 1 } = {}) {
  const r = rngOf(seed * 4201 + 5), wood = new Acc(), leaves = new Acc(), fruit = new Acc();
  const lean = (r() - 0.5) * 0.36, az = r() * 6.283, off = Math.sin(lean) * h, top = V().set(Math.cos(az) * off, Math.cos(lean) * h, Math.sin(az) * off), r0 = clamp(0.11 + h * 0.012, 0.13, 0.22);
  const pts = []; for (let i = 0; i <= 7; i++) { const t = i / 7, k = t * t * (1.5 - 0.5 * t); pts.push({ p: V().set(top.x * k, -0.12 + (top.y + 0.12) * t, top.z * k), r: r0 * (i === 0 ? 1.75 : i === 1 ? 1.2 : lerp(1.02, 0.72, t)) }); }   /* a coconut trunk leaves the ground at a lean and curves upright */
  tube(wood, pts, 8, (i) => { const k = 0.82 + 0.18 * Math.min(1, i / 2) + (i % 2) * 0.05; return [k * BARK_LIGHT, k * 0.97 * BARK_LIGHT, k * 0.92 * BARK_LIGHT]; }, { vLen: 0.9, uRep: 1, cap: true });
  const mid = V().copy(top), L0 = clamp(h * 0.58, 2.6, 4.4), tiles = TILES.frond, P = V(), N = V(), dir = V(), side = V(), nrm = V();
  const n = PHONE ? 13 : 17;
  for (let fI = 0; fI < n; fI++) {
    const a = fI / n * 6.283 * 2.618 + r() * 0.4, age = fI / (n - 1), el0 = lerp(1.25, -0.05, Math.pow(age, 0.85)) + (r() - 0.5) * 0.15, L = L0 * (0.8 + 0.3 * (1 - Math.abs(age - 0.45) * 1.4)) * (0.92 + r() * 0.16), W = L * 0.44, uv = tiles[fI % 2], SEG = 5;
    const k = LEAF_LIGHT * (0.7 + 0.3 * (1 - age)) * (0.92 + r() * 0.16), tint = [0.86 * k, 0.98 * k, 0.74 * k], old = age > 0.86 ? [1.25, 1.02, 0.6] : [1, 1, 1];   /* the lowest fronds are yellowing */
    let el = el0; P.copy(top); P.y += 0.05; const rings = [];
    for (let s = 0; s <= SEG; s++) {
      const t = s / SEG; dir.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); side.set(-Math.sin(a), 0, Math.cos(a)); nrm.crossVectors(side, dir).normalize();
      rings.push({ p: P.clone(), side: side.clone(), nrm: nrm.clone(), t }); P.addScaledVector(dir, L / SEG); el -= (0.13 + 0.17 * age + 0.07 * t) * (L / L0);   /* the frond arches over under its own weight */
    }
    for (const half of [-1, 1]) {
      const base = leaves.n;
      for (const g of rings) { const w = W * 0.5 * (0.55 + 0.45 * Math.sin(Math.min(1, g.t * 1.4 + 0.15) * Math.PI * 0.5)); for (let e = 0; e < 2; e++) {
        _b.copy(g.p).addScaledVector(g.side, half * e * w).addScaledVector(g.nrm, -e * w * 0.42);   /* leaflets hang either side of the rib: an upside-down V */
        N.copy(g.nrm).multiplyScalar(0.8).addScaledVector(UP, 0.6).addScaledVector(g.side, half * e * 0.3).normalize();
        leaves.v(_b, N, lerp(uv[0], uv[2], g.t), lerp(uv[1], uv[3], 0.5 + half * e * 0.5), [tint[0] * old[0] * (1 - e * 0.12), tint[1] * old[1] * (1 - e * 0.12), tint[2] * old[2] * (1 - e * 0.12)]); } }
      for (let s = 0; s < SEG; s++) { const q = base + s * 2; leaves.idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
  }
  for (let i = 0; i < 5; i++) { const a = r() * 6.283; _c.set(top.x + Math.cos(a) * 0.2, top.y - 0.2 - r() * 0.14, top.z + Math.sin(a) * 0.2); ball(fruit, _c, 0.115 + r() * 0.02, i % 3 ? [0.36, 0.44, 0.16] : [0.42, 0.33, 0.18], 1.15); }
  return { wood: wood.geo(), leaves: leaves.geo(), fruit: fruit.geo(), barkKind: 'palmbark', height: top.y + L0 * 0.7, crown: { mid, RW: L0, RT: L0 * 0.6 } };
}

/* one cut coconut frond, for a cart, a doorway or a held welcome (owner, 6 December 2026: "he speaks about palm fronds, but we dont see them"). The base is at the origin and the
   rib runs along +x, rising and then arching over under its weight; leaflets hang either side, from the same picture as palm(). L: the length in metres (a coconut frond is 3 to 4). */
export function cutFrond(L = 3, seed = 1) {
  const r = rngOf(seed * 977 + 13), leaves = new Acc(), wood = new Acc(), SEG = 6, W = L * 0.4, uv = TILES.frond[seed % 2], N = V(), side = V(0, 0, 1);
  const k = LEAF_LIGHT * (0.9 + r() * 0.16), tint = [0.86 * k, 0.98 * k, 0.74 * k];
  const rings = []; let x = 0, y = 0, el = 0.5 + r() * 0.25;
  for (let sg = 0; sg <= SEG; sg++) { const t = sg / SEG; rings.push({ p: V().set(x, y, 0), t, nrm: V().set(-Math.sin(el), Math.cos(el), 0) }); x += Math.cos(el) * L / SEG; y += Math.sin(el) * L / SEG; el -= 0.2 + 0.1 * t; }
  tube(wood, rings.map((g) => ({ p: g.p, r: 0.022 * (1 - g.t * 0.7) + 0.004 })), 5, () => [1.0, 0.95, 0.8], { vLen: 0.9, uRep: 1, cap: false });
  for (const half of [-1, 1]) {
    const base = leaves.n;
    for (const g of rings) { const w = W * 0.5 * (0.55 + 0.45 * Math.sin(Math.min(1, g.t * 1.4 + 0.15) * Math.PI * 0.5)); for (let e = 0; e < 2; e++) {
      _b.copy(g.p).addScaledVector(side, half * e * w).addScaledVector(g.nrm, -e * w * 0.42);
      N.copy(g.nrm).multiplyScalar(0.8).addScaledVector(UP, 0.6).addScaledVector(side, half * e * 0.3).normalize();
      leaves.v(_b, N, lerp(uv[0], uv[2], g.t), lerp(uv[1], uv[3], 0.5 + half * e * 0.5), [tint[0] * (1 - e * 0.12), tint[1] * (1 - e * 0.12), tint[2] * (1 - e * 0.12)]); } }
    for (let sg = 0; sg < SEG; sg++) { const q = base + sg * 2; leaves.idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  }
  const g = new THREE.Group(); g.name = 'palm frond';
  const mw = new THREE.Mesh(wood.geo(), barkMat('palmbark')); mw.userData.floraPart = true; mw.castShadow = true; g.add(mw);
  const ml = new THREE.Mesh(leaves.geo(), leafMat()); ml.name = 'palm frond leaves'; ml.userData.leaves = ml.userData.floraPart = ml.userData.veg = true; ml.castShadow = true; g.add(ml);
  g.userData.veg = true; return g;
}

/* a low shrub: sprays of leaves on a few thin stems. s: its size (1 is about a metre across and 0.9 m high). */
function bushParts({ s = 1, seed = 1 } = {}) {
  const r = rngOf(seed * 2713 + 3), wood = new Acc(), leaves = new Acc(), mid = V().set(0, 0.25 * s, 0), tiles = TILES.bush, f = V(), c = V();
  for (let i = 0; i < 3; i++) { const a = r() * 6.283, e = V().set(Math.cos(a) * 0.3 * s, (0.45 + r() * 0.25) * s, Math.sin(a) * 0.3 * s); tube(wood, path(V().set(0, -0.05, 0), e, 2, 0.03 * s, 0.012 * s), 4, () => [1.1, 0.95, 0.8], { cap: false }); }
  const n = PHONE ? 9 : 13;
  for (let i = 0; i < n; i++) { const a = r() * 6.283, y = Math.pow(r(), 0.8), rad = Math.sqrt(1 - y * y * 0.8) * (0.3 + r() * 0.32) * s; c.set(Math.cos(a) * rad, (0.2 + y * 0.62) * s, Math.sin(a) * rad);
    randUnit(r, f).addScaledVector(_a.copy(c).sub(mid).normalize(), 0.8).normalize(); const k = LEAF_LIGHT * (0.62 + 0.38 * y) * (0.9 + r() * 0.2); card(leaves, c, f, r() * 6.283, (0.62 + r() * 0.3) * s, tiles[(r() * tiles.length) | 0], mid, [0.78 * k, 0.92 * k, 0.68 * k]); }
  return { wood: wood.geo(), leaves: leaves.geo(), fruit: null, barkKind: 'bark', height: 0.95 * s, crown: { mid, RW: 0.6 * s, RT: 0.5 * s } };
}

/* ---------- every other lump of leaves, in every game ----------
   Besides tree() and palm(), the games made leaves from faceted green balls in a hundred places (the silk cotton trees' crowns, hedges, shrubs by a
   door, a London plane, far woods): the "square trees". leafify(root) finds every one (an IcosahedronGeometry in a plain green material) and gives it,
   in place, a clump of leaf cards of the same size, so the piece keeps its name, place, parent and any animation. engine/batch.js calls it as each
   place is built, so no game sets anything up; a game that does not batch (Tivoli) calls it itself. Mark a mesh userData.noLeaf to leave it alone. */
const clumps = new Map();
function clumpGeo(rad, colour, bloomOrVariant, v2) {
  const bloom = bloomOrVariant === 9, variant = bloom ? v2 : bloomOrVariant;
  const key = Math.round(rad * 20) + ':' + colour.getHexString() + ':' + variant + ':' + bloom; if (clumps.has(key)) return clumps.get(key);
  const r = rngOf(variant * 977 + Math.round(rad * 100)), acc = new Acc(), mid = V(), f = V(), c = V(), small = rad < 0.75, tiles = small ? TILES.bush : TILES.broad;
  const lum = colour.r * 0.3 + colour.g * 0.6 + colour.b * 0.1, lift = clamp(Math.sqrt(lum / 0.1), 0.75, 1.3) * LEAF_LIGHT, warm = clamp((colour.r / (colour.g || 1) - 0.3) * 0.5, -0.08, 0.2);
  const s = clamp(rad * 1.15, 0.32, 1.9), n = Math.round(clamp(9 + rad * 7, 9, 22) * (PHONE ? 0.75 : 1));
  for (let i = 0; i < n; i++) {
    const inner = i % 5 === 4; randUnit(r, c); const up = c.y * 0.5 + 0.5; c.multiplyScalar(rad * (inner ? 0.3 + r() * 0.3 : 0.72 + r() * 0.22));
    randUnit(r, f).multiplyScalar(0.9).addScaledVector(_a.copy(c).normalize(), 0.7).normalize();
    const k = lift * (0.62 + 0.38 * up) * (inner ? 0.78 : 1) * (0.9 + r() * 0.2);
    const fl = bloom && r() < 0.55, col = fl ? [Math.min(2.4, colour.r * 5) * k * 0.7, colour.g * 3 * k * 0.7 + 0.1, Math.min(2.4, colour.b * 5) * k * 0.7] : [0.8 * k * (1 + warm), 0.92 * k, 0.72 * k * (1 - warm)];   /* a flowering shrub: over half its sprays take the flower colour */
    card(acc, c, f, r() * 6.283, s * (0.85 + r() * 0.3), tiles[(r() * tiles.length) | 0], mid, col);
  }
  const g = acc.geo(); clumps.set(key, g); return g;
}
const isBloom = (c) => c.r > c.g * 1.6 && c.r > 0.12 && (c.b > c.g * 0.9 || c.r > c.g * 3);   /* pink, magenta, red, orange flowering shrubs (bougainvillea, hibiscus): leaves with the flower colour through them */
const isLeafGreen = (c) => c.g > c.r * 1.12 && c.g > c.b * 1.2 && c.g > 0.02;   /* linear colour: clearly green, not grey stone, not olive drab cloth */
/* would leafify turn this mesh into leaves? (the audit's ball-of-leaves check asks, as it looks at a place before engine/batch.js runs leafify) */
export function leafable(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.noLeaf || o.userData.leaves) return false;
  const g = o.geometry, m = o.material; if (!g || g.type !== 'IcosahedronGeometry' || !m || Array.isArray(m) || !m.color || m.map || m.transparent || m.isMeshBasicMaterial) return false;
  const rad = g.parameters?.radius || 0; if (rad < 0.17 || !(o.userData.leafy || isLeafGreen(m.color) || isBloom(m.color))) return false;   /* userData.leafy: leaves of any colour (a croton's gold; Windrush, owner 18 December 2026: "these blocky plants were missed") */
  return !(m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.02);
}
export function leafify(root) {
  if (!root || Q.has('noleafify')) return 0; let n = 0;
  root.traverse((o) => {
    if (!leafable(o)) return;
    const g = o.geometry, m = o.material, rad = g.parameters?.radius || 0, bloom = isBloom(m.color);
    o.userData.floraPart = o.userData.veg = true; const vv = 1 + ((Math.abs(Math.round(o.position.x * 31 + o.position.z * 17 + o.position.y * 7)) + n) % 5); o.geometry = clumpGeo(rad, m.color, bloom ? 9 : vv, vv); o.material = leafMat(); o.userData.leaves = true; o.receiveShadow = false; if (!o.name) o.name = 'leaves'; n++;
  });
  return n;
}

/* a crown for a game's own tree: one geometry of leaf cards filling a list of round clumps [x, y, z, radius, squash] (Nanny Town's cotton trees keep
   their own winged trunks and take their leaves from here). Draw it with leafMat(). */
export function leafCrownGeo(list, { seed = 1, tint = [0.8, 0.92, 0.72], tiles = 'broad' } = {}) {
  const r = rngOf(seed * 613 + 11), acc = new Acc(), mid = V(), f = V(), c = V(), T_ = TILES[tiles] || TILES.broad; let w = 0;
  for (const [x, y, z, rad] of list) { mid.x += x * rad; mid.y += y * rad; mid.z += z * rad; w += rad; } mid.multiplyScalar(1 / (w || 1));
  let lo = Infinity, hi = -Infinity; for (const [, y, , rad, sq = 0.78] of list) { lo = Math.min(lo, y - rad * sq); hi = Math.max(hi, y + rad * sq); }
  for (const [x, y, z, rad, sq = 0.78] of list) {
    const s = clamp(rad * 0.95, 0.6, 2.6), n = Math.round(clamp(8 + rad * 5, 8, 26) * (PHONE ? 0.75 : 1));
    for (let i = 0; i < n; i++) { const inner = i % 5 === 4; randUnit(r, c); c.multiplyScalar(rad * (inner ? 0.3 + r() * 0.3 : 0.72 + r() * 0.24)); c.y *= sq; c.x += x; c.y += y; c.z += z;
      randUnit(r, f).multiplyScalar(0.9).addScaledVector(_a.copy(c).sub(mid).normalize(), 0.7).normalize(); const up = clamp((c.y - lo) / ((hi - lo) || 1), 0, 1), k = LEAF_LIGHT * (0.6 + 0.4 * up) * (inner ? 0.78 : 1) * (0.9 + r() * 0.2), hue = (r() - 0.5) * 0.1;
      card(acc, c, f, r() * 6.283, s * (0.85 + r() * 0.3), T_[(r() * T_.length) | 0], mid, [tint[0] * k * (1 + hue), tint[1] * k, tint[2] * k * (1 - hue)]); }
  }
  return acc.geo();
}

/* ---------- whole trees ---------- */
export function makeTree(opts = {}) {
  const P = treeParts(opts), g = new THREE.Group(), kind = opts.kind || 'broad'; g.name = kind === 'palm' ? 'palm' : kind === 'bush' ? 'bush' : 'tree';
  if (P.wood) { const m = new THREE.Mesh(P.wood, barkMat(P.barkKind)); m.userData.floraPart = true; m.userData.veg = true; m.userData.stem = 0.3; m.name = g.name + ' trunk'; m.castShadow = true; m.receiveShadow = true; g.add(m); }
  if (P.leaves) { const m = new THREE.Mesh(P.leaves, leafMat()); m.name = g.name + ' leaves'; m.castShadow = true; m.receiveShadow = false; m.userData.leaves = m.userData.floraPart = m.userData.veg = true; g.add(m); }
  if (P.bloom) { const m = new THREE.Mesh(P.bloom, bloomMat()); m.name = g.name + ' blossoms'; m.castShadow = false; m.receiveShadow = false; m.userData.leaves = m.userData.floraPart = m.userData.veg = true; g.add(m); }
  if (P.fruit) { const m = new THREE.Mesh(P.fruit, fruitMat()); m.userData.floraPart = true; m.name = g.name + ' fruit'; m.castShadow = false; g.add(m); }
  g.userData.veg = true; g.userData.flora = kind; g.userData.crown = P.crown; g.userData.height = P.height;
  /* the tree's own box (in its own space), kept because a game may batch its meshes away into one big mesh: a check that later measures the
     group itself (a tree touching a power line, for one) would find it empty and pass. treeBox(tree) gives it in world space. */
  g.userData.box = new THREE.Box3().setFromObject(g);
  return g;
}
/* the world-space box of a tree from makeTree (or any object that kept userData.box), even after its meshes were batched away */
export function treeBox(tree) {
  tree.updateWorldMatrix(true, false);
  return tree.userData.box ? tree.userData.box.clone().applyMatrix4(tree.matrixWorld) : new THREE.Box3().setFromObject(tree);
}
/* tree(): the everyday tree every game plants. Every game's tree() stands in Jamaica, so about one tree in three grows as one of the native flowering
   kinds, picked from the seed (the same tree every time): blue mahoe, white cedar, or (a small tree) lignum vitae. opts.plain keeps the plain broad tree;
   opts.kind names one. */
export const nativeKind = (h, seed) => { const k = ((Math.abs(seed | 0) * 2654435761) >>> 0) % 9; return k === 0 ? 'mahoe' : k === 3 ? 'cedar' : k === 7 ? (h <= 8 ? 'lignum' : 'mahoe') : 'broad'; };
export const tree = (h = 5.5, seed = 1, tone = 0, opts = {}) => makeTree({ kind: opts.plain ? 'broad' : nativeKind(h, seed), h, seed, tone, ...opts });
export const blueMahoe = (h = 9, seed = 1) => makeTree({ kind: 'mahoe', h, seed });
export const whiteCedar = (h = 8, seed = 1) => makeTree({ kind: 'cedar', h, seed });
export const lignumVitae = (h = 5, seed = 1) => makeTree({ kind: 'lignum', h, seed });
export const mangoTree = (h = 6.5, seed = 1) => makeTree({ kind: 'mango', h, seed });
export const poinciana = (h = 7, seed = 1) => makeTree({ kind: 'poinciana', h, seed });
export const cottonTree = (h = 13, seed = 3, opts = {}) => makeTree({ kind: 'cotton', h, seed, ...opts });
export const casuarina = (h = 13, seed = 1) => makeTree({ kind: 'casuarina', h, seed });
export const planeTree = (h = 7, seed = 2) => makeTree({ kind: 'plane', h, seed });
export const palm = (h = 6.5, seed = 1) => makeTree({ kind: 'palm', h, seed });
export const bush = (seed = 1, s = 1) => makeTree({ kind: 'bush', h: s, seed });
/* droughtTint(root, k): a dry season for every plant in a place (Morant Bay's "No rain for two years", 15 December 2026). Every leaf, by its
   colour (clearly green) or by being a cut-out leaf picture (alphaTest), is turned k of the way to a dusty olive and yellowed; people, water and
   anything already dry are left alone. Each material is cloned once, so the same plant elsewhere keeps its green. Call it once the place is built. */
const DRY_LEAF = new THREE.Color(0x8c8a4a);
export function droughtTint(root, k = 0.45) {
  if (!root) return 0; const done = new Map(); let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.userData.water) return; const m = o.material; if (!m || Array.isArray(m) || !m.color) return;
    if (done.has(m)) { o.material = done.get(m); return; }
    const leaf = isLeafGreen(m.color) || (m.map && m.alphaTest > 0); if (!leaf) return;
    const d = m.clone(); if (m.map && !isLeafGreen(m.color)) d.color.multiply(new THREE.Color(1, 0.92, 0.62).lerp(new THREE.Color(1, 1, 1), 1 - k)); else d.color.lerp(DRY_LEAF, k);
    done.set(m, d); o.material = d; n++;
  });
  return n;
}

/* ---------- the banana plant, one for every game (owner, 17 December 2026: "these banana trees dont match the look and texture of the other trees..
   make it more so"). It was copied into nineteen games as six flat bright cards on a plain green tube. Now:
     bananaPlant(seed, { fruit, bunch, h })   a pseudostem with its own picture (green with brown streaks and the papery edges of old leaf
       sheaths), eight leaves that rise from the top on a short stalk, fold a little along the midrib and arch over and down (the lower ones
       further), a young leaf still rolled upright in the middle, and two dead brown leaves hanging against the stem, as on any plant in a yard.
       The leaves use the photographed banana leaf, lit like the tree leaves (light through the leaf, the scene's own lights, the same breeze).
       fruit: a hanging bunch with its stalk and the purple bud; bunch: the game's own bunch maker, () => mesh, hung as before. h: stem height
       (2.6 m, as before, so a game's bunches and walls stay where they were). leaf: leaf size (a plantain's are smaller). dry: a drought year's
       plant, its lowest leaves browned and four dead ones hanging. Leaves are marked floraPart (grass still grows under them). */
let _bpStem = null;
/* the banana leaf's own picture, drawn here (owner, 17 December 2026: the photo leaf read as stripes and shreds): green across, a pale midrib down
   the middle, fine side veins running out and a little forward, a few clean splits from the edge toward the midrib as wind tears a real leaf.
   u runs across the leaf (0.5 is the midrib), v along it. dry: the same leaf gone brown and torn more. */
const _bpTex = {};
function bananaLeafTex(dry) {
  const k = dry ? 'dry' : 'green';
  if (_bpTex[k] !== undefined) return _bpTex[k];
  if (!HAS_DOC) return (_bpTex[k] = null);
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), r = rngOf(dry ? 41 : 17);
  const base = dry ? [150, 118, 70] : [74, 120, 42], edge = dry ? [118, 88, 50] : [58, 98, 34];
  const gr = x.createLinearGradient(0, 0, 128, 0);
  gr.addColorStop(0, `rgb(${edge})`); gr.addColorStop(0.42, `rgb(${base})`); gr.addColorStop(0.58, `rgb(${base})`); gr.addColorStop(1, `rgb(${edge})`);
  x.fillStyle = gr; x.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 18; i++) { const y = r() * 512, h = 20 + r() * 60, v = r() < 0.5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},0.04)`; x.fillRect(0, y, 128, h); }   /* soft patches of tone */
  x.lineWidth = 1;
  for (let y = 0; y < 512; y += 3) {   /* the side veins: from the midrib out to the edge, leaning toward the tip */
    const a = 0.05 + r() * 0.05; x.strokeStyle = dry ? `rgba(90,64,34,${a + 0.05})` : `rgba(30,60,18,${a})`;
    x.beginPath(); x.moveTo(64, y); x.lineTo(0, y - 10); x.moveTo(64, y); x.lineTo(128, y - 10); x.stroke();
  }
  x.fillStyle = dry ? 'rgb(176,146,96)' : 'rgb(170,186,96)'; x.fillRect(61, 0, 6, 512);   /* the midrib */
  x.fillStyle = dry ? 'rgba(110,80,44,0.5)' : 'rgba(40,70,24,0.35)'; x.fillRect(60, 0, 1, 512); x.fillRect(67, 0, 1, 512);
  x.globalCompositeOperation = 'destination-out';   /* the splits: thin cuts from an edge most of the way to the midrib */
  for (let i = 0; i < (dry ? 22 : 7); i++) {
    const y = 120 + r() * 380, left = r() < 0.5, d = 30 + r() * 26, w = dry ? 2.5 : 1.6;
    x.beginPath(); x.moveTo(left ? 0 : 128, y - w); x.lineTo(left ? d : 128 - d, y - 9); x.lineTo(left ? 0 : 128, y + w); x.fill();
  }
  if (dry) for (let i = 0; i < 10; i++) { x.beginPath(); x.ellipse(r() < 0.5 ? r() * 14 : 114 + r() * 14, r() * 512, 6 + r() * 8, 10 + r() * 16, 0, 0, 7); x.fill(); }   /* ragged dry edges */
  x.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (_bpTex[k] = t);
}
const _bpLeafM = {};
function bananaPlantLeafMat(dry = false) {
  const k = dry ? 'dry' : 'green';
  if (_bpLeafM[k]) return _bpLeafM[k];
  const t = bananaLeafTex(dry);
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true, roughness: dry ? 0.95 : 0.78, metalness: 0, color: t ? 0xffffff : (dry ? 0x96764a : 0x4a782a) });
  m.name = dry ? 'flora banana leaf dry' : 'flora banana leaf'; m.userData.noGrain = m.userData.noSurface = true;
  m.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, m);
    sh.uniforms.uFloraWind = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFloraWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 fw = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); float k = uv.y * uv.y, fa = uFloraWind * 1.1 + fw.x * 0.7 + fw.z * 0.9;
          transformed += vec3(sin(fa) * 0.09, sin(fa * 1.7 + uv.y * 2.0) * 0.06, cos(fa * 0.8) * 0.09) * k; }`);   /* the tip moves, the stalk end stays */
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 fl = ambientLightColor * 0.5;
        #if NUM_HEMI_LIGHTS > 0
          fl += getHemisphereLightIrradiance(hemisphereLights[0], normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) * 0.5;
        #endif
        #if NUM_DIR_LIGHTS > 0
          fl += directionalLights[0].color * 0.25;
        #endif
        reflectedLight.indirectDiffuse += fl * material.diffuseColor * RECIPROCAL_PI; }`);   /* light through the leaf, as the trees' leaves get */
  };
  m.customProgramCacheKey = () => 'flora-banana-plant-' + k;
  startWind();
  return (_bpLeafM[k] = m);
}
function bananaStemMat() {
  if (_bpStem) return _bpStem;
  let t = null;
  if (HAS_DOC) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), r = rngOf(5);
    x.fillStyle = '#5f7a34'; x.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 40; i++) { const g = 0.85 + r() * 0.3; x.fillStyle = `rgba(${(96 * g) | 0},${(122 * g) | 0},${(60 * g) | 0},0.3)`; x.fillRect(r() * 128, 0, 1 + r() * 2, 256); }   /* fine lengthwise lines, soft */
    for (let i = 0; i < 30; i++) {   /* the dark blotches a banana stem carries */
      x.fillStyle = `rgba(${60 + (r() * 30) | 0},${44 + (r() * 16) | 0},${30 + (r() * 10) | 0},${0.35 + r() * 0.35})`;
      x.beginPath(); x.ellipse(r() * 128, r() * 256, 2 + r() * 6, 4 + r() * 12, 0, 0, 7); x.fill();
    }
    for (let i = 0; i < 6; i++) {   /* the overlapping sheath edges, curving round the stem */
      const y = 20 + r() * 200; x.strokeStyle = 'rgba(70,86,40,0.45)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(0, y + 30); x.quadraticCurveTo(64, y - 10 - r() * 20, 128, y + 30); x.stroke();
    }
    const dry = x.createLinearGradient(0, 170, 0, 256); dry.addColorStop(0, 'rgba(150,120,76,0)'); dry.addColorStop(1, 'rgba(150,120,76,0.8)');
    x.fillStyle = dry; x.fillRect(0, 170, 128, 86);   /* dry, papery old sheath round the foot */
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  }
  const m = new THREE.MeshStandardMaterial({ map: t, color: t ? 0xffffff : 0x6f8f3a, roughness: 0.85, metalness: 0, vertexColors: true });
  m.name = 'flora banana stem'; m.userData.noGrain = m.userData.noSurface = true;
  return (_bpStem = m);
}
/* one leaf: a stalk (the petiole) that widens into a long blade with a rounded tip, the midrib a little above the edges and the halves sagging,
   arching out and over from the top of the stem. a0: how steeply it starts up (radians above level), droop: how far it bends over by the tip,
   L and W its length and widest width, shade its tone, stalk: the share of its length that is bare stalk. */
function bananaLeafGeo(L, W, a0, droop, fold, shade, stalk = 0.18) {
  const n = 16, pos = [], uv = [], col = [], idx = [];
  let y = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = a0 - droop * s * s, ds = L / n;
    if (i > 0) { y += Math.sin(a) * ds; z += Math.cos(a) * ds; }
    const ny = Math.cos(a), nz = -Math.sin(a);   /* the leaf's own up, square to its line */
    const tb = Math.max(0, (s - stalk) / (1 - stalk)), half = s <= stalk ? 0.035 : W * 0.5 * Math.pow(Math.max(0, 1 - Math.pow(2 * tb - 1, 4)), 0.45) + 0.02 * (1 - tb);
    for (let j = 0; j < 5; j++) {
      const u = j / 4, xo = (u - 0.5) * 2 * half, lift = j === 2 ? fold * W : -Math.abs(u - 0.5) * 2 * (Math.abs(u - 0.5) * 2) * W * 0.08 * tb;   /* the midrib up, the halves hang a little */
      pos.push(xo, y + ny * lift, z + nz * lift); uv.push(0.5 + xo / W, s);
      const c = shade * (0.88 + 0.12 * s); col.push(c, c, c * 0.97);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 1, c = a + 5, d = a + 6; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/* A banana or plantain plant for every game (owner, 16 and 17 December 2026: "these banana trees dont match the look and texture of the other trees",
   then "refine further"). A tapering stem with dark blotches and a dry foot; ten leaves on stalks, long blades with rounded tips, the young ones
   standing up, the old ones bent down to about level (never hanging in a curtain); a rolled new leaf; two dead brown leaves folded down against the
   stem (four in a dry year, when the lowest leaves go brown too). fruit: hangs the game's own bunch, stalk and purple bud from the top. */
/* the brown, torn banana leaf of a dry year or the morning after a storm (Melissa) */
export function bananaDryLeafMat() { return bananaPlantLeafMat(true); }
export function bananaPlant(seed = 1, { fruit = false, bunch = null, h = 2.6, leaf = 1, dry = false } = {}) {
  const r = rngOf(seed * 7919 + 3), g = new THREE.Group();
  const stemG = new THREE.CylinderGeometry(0.12, 0.18, h, 16, 8, true);
  { const p = stemG.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) {
      const v = (p.getY(i) + h / 2) / h, flare = 1 + 0.35 * Math.pow(1 - v, 6), bulge = 1 + 0.06 * Math.sin(v * Math.PI);   /* a wider foot, a slight swell */
      p.setX(i, p.getX(i) * flare * bulge); p.setZ(i, p.getZ(i) * flare * bulge);
      const k = 0.7 + 0.2 * v; c.push(k, k, k);
    }
    stemG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); stemG.computeVertexNormals(); }
  const stem = new THREE.Mesh(stemG, bananaStemMat()); stem.position.y = h / 2; stem.castShadow = true; g.add(stem);
  const leafM = bananaPlantLeafMat(false), dryM = bananaPlantLeafMat(true), top = h - 0.06;
  const N = 10;
  for (let i = 0; i < N; i++) {
    const old = i / (N - 1), L = (1.9 + r() * 0.5) * leaf * Math.sqrt(h / 2.6), W = (0.62 + r() * 0.14) * leaf * Math.sqrt(h / 2.6);
    const geo = bananaLeafGeo(L, W, 1.05 - old * 0.75 + r() * 0.12, 0.85 + old * 0.7 + r() * 0.25, 0.05, 0.9 + r() * 0.14);
    const f = new THREE.Mesh(geo, dry && old > 0.6 ? dryM : leafM); f.position.y = top - old * 0.22; f.rotation.y = i * 2.4 + r() * 0.4; f.castShadow = true; f.userData.floraPart = true; g.add(f);
  }
  { const young = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.8, 8, 1, true), leafM); young.geometry.translate(0, 0.4, 0); young.position.y = top; young.rotation.z = 0.1; young.userData.floraPart = true; g.add(young); }   /* the new leaf, still rolled */
  for (let i = 0; i < (dry ? 4 : 2); i++) {   /* dead leaves: out a little from the top, then folded down close against the stem */
    const geo = bananaLeafGeo((1.0 + r() * 0.3) * leaf, 0.3 * leaf, -1.2, 0.3, 0.0, 0.8, 0.08); geo.translate(0, 0, 0.13);   /* just outside the stem */
    const d = new THREE.Mesh(geo, dryM); d.position.y = top - 0.25 - i * 0.1; d.rotation.y = 1.2 + i * 2.4 + r() * 0.6; d.userData.floraPart = true; g.add(d);
  }
  if (fruit && bunch) {
    const hg = new THREE.Group(); hg.rotation.y = r() * 6.28; g.add(hg);
    const fr = bunch(); fr.position.set(0.36, 1.66 * h / 2.6, 0); hg.add(fr);
    const sm = new THREE.MeshStandardMaterial({ color: 0x7a8440, roughness: 1 });
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), sm); arm.position.set(0.18, top - 0.05, 0); arm.rotation.z = -1.82; hg.add(arm);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.34, 5), sm); st.position.set(0.36, 1.5 * h / 2.6, 0); hg.add(st);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: 0x6a2a58, roughness: 0.6 })); bud.position.set(0.36, 1.24 * h / 2.6, 0); bud.scale.set(0.8, 1.5, 0.8); hg.add(bud);
  }
  g.userData.banana = true;
  return g;
}
