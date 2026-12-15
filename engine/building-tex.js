/* engine/building-tex.js: Port Royal's building surfaces (brick, plaster, cut stone, timber, clay tile, shingle, each with its normal map),
   for any game that builds houses in code (22 November 2026: the owner asked that The Shark Papers' buildings match Port Royal's detail,
   using its assets, not its town).
   The pictures are a subset of Port Royal's town atlas (games/port-royal/site/models/tex_town.js), copied by tools/subset_tex.py into
   shared/textures/tex_1700.js. A game lists "tex_1700" in games/<game>/shared-tex.json and tools/build.mjs copies it into its models.

   buildingMat(kind, opts)      a MeshStandardMaterial with that surface: kind is brick | plaster | stone | wood | clay | shingle, or one drawn in code: render | stucco | block | ashlar | rubble | clapboard | carvel | grain | faint | vinyl (a cabin's embossed lining) | perforated (an acoustic ceiling panel) | drape (a curtain's folds) | facade (a far building's face, a window a storey) | skin (an aircraft's or vehicle's painted metal: panel seams and rivets) | rock (the face of a stone, for engine/rocks.js).
                                opts: { tint (a colour multiplied in), rough, side, repeat: [x, y] for a surface with its own 0..1
                                coordinates (a room's floor) }. It can be made before the file has loaded:
                                its pictures appear when they arrive.
   worldUV(geo, tile)           texture coordinates in metres: one repeat of the picture per `tile` metres on every face, so a long
                                wall and a short one show bricks of one size (as Port Royal's second street does). Returns a new geometry. */
import * as THREE from 'three';
import { textureSource } from './loader.js';

const FILE = 'tex_1700';
const pics = {};   /* key -> { tex: [every texture made for it], image } */
function decode(key) {
  const p = pics[key];
  p.image = 'loading';
  textureSource(FILE, key).then((src) => {
    if (!src) return;
    const im = new Image();
    im.onload = () => { p.image = im; for (const t of p.tex) { t.dispose(); t.image = im; t.needsUpdate = true; } };   /* dispose first: a texture already drawn with its 2 by 2 stand-in has storage of that size, and the real picture would be refused (GL_INVALID_VALUE, the wall left a flat colour) */
    im.src = src;
  });
}
/* until the pictures arrive, each shows as its own mean colour (a normal map as flat), so a surface is never drawn black while the file loads */
const MEANC = { brick: [172, 99, 67], plaster: [209, 198, 173], stone: [171, 165, 149], wood: [105, 89, 73], clay: [115, 54, 33], shingle: [83, 77, 68] };
const holders = {};
function holder(key) {
  if (holders[key] || typeof document === 'undefined') return holders[key] || null;
  const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'), m = key.endsWith('_n') ? [128, 128, 255] : MEANC[key] || [128, 128, 128];
  x.fillStyle = `rgb(${m[0]},${m[1]},${m[2]})`; x.fillRect(0, 0, 2, 2); return (holders[key] = c);
}
function tex(key, color) {
  const p = (pics[key] ||= { tex: [], image: null });
  const t = new THREE.Texture(holder(key) || undefined);
  if (t.image) t.needsUpdate = true;
  t.flipY = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  if (p.image && p.image !== 'loading') { t.image = p.image; t.needsUpdate = true; }
  p.tex.push(t);
  if (!p.image && typeof document !== 'undefined') decode(key);
  return t;
}

/* more wall surfaces, drawn in code (4 December 2026, owner: "we need more wall textures for the buildings ... this look is used far too much"): the
   stained limewash picture above is the only plaster the town atlas has, and it was on nearly every wall. These six are pale and neutral, so a tint
   colours them truly: render (smooth cement render with trowel marks and faint stains), stucco (a rough sand finish), block (concrete hollow blocks
   in running bond, 20 by 40 cm), ashlar (cut pale limestone), rubble (rough laid stone, deep joints), clapboard (painted lapped boards, 15 cm) and carvel (a ship's flush planking, 22 cm strakes, caulked seams, staggered butts).
   One tile covers 2.4 m by worldUV's default, so blocks and boards come out at their real size. Seamless: nothing crosses the tile's edge. */
const PROC = new Set(['render', 'stucco', 'block', 'ashlar', 'rubble', 'clapboard', 'carvel', 'grain', 'faint', 'vinyl', 'perforated', 'drape', 'facade', 'skin', 'rock']);
const procCache = {};
function procCanvas(key) {
  if (procCache[key]) return procCache[key];
  const normal = key.endsWith('_n'), kind = normal ? key.slice(0, -2) : key, N = 256;
  const A = procCache['@' + kind] || (procCache['@' + kind] = drawProc(kind, N));   /* the picture and its height, made once, kept apart from the canvases
     (until 14 December 2026 both shared one key: once the picture was made, the normal map was built from the canvas instead of the heights and came
     out black, which lit every code-drawn surface from behind) */
  if (!normal) return (procCache[key] = A.canvas);
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), h = A.height, k = A.bump;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], dy = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i], l = Math.hypot(dx * k, dy * k, 1), o = (j * N + i) * 4;
    im.data[o] = 128 + 127 * (-dx * k / l); im.data[o + 1] = 128 + 127 * (-dy * k / l); im.data[o + 2] = 128 + 127 * (1 / l); im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return (procCache[key] = c);
}
function drawProc(kind, N) {
  let sd = kind.length * 7919 + 13; const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), h = new Float32Array(N * N);
  const grey = (v) => `rgb(${v | 0},${v | 0},${(v * 0.97) | 0})`;
  const bump = (x0, y0, w, hh, v) => { for (let j = y0; j < y0 + hh; j++) for (let i = x0; i < x0 + w; i++) h[((j + N) % N) * N + ((i + N) % N)] += v; };
  const speckle = (n, lo, hi, amt) => { for (let q = 0; q < n; q++) { const i = (rnd() * N) | 0, j = (rnd() * N) | 0, v = lo + rnd() * (hi - lo); x.fillStyle = grey(v); x.fillRect(i, j, 1 + ((rnd() * 2) | 0), 1 + ((rnd() * 2) | 0)); h[j * N + i] += (v - 225) * amt; } };
  const base = (v) => { x.fillStyle = grey(v); x.fillRect(0, 0, N, N); };
  let bumpK = 1.2;
  if (kind === 'render') {
    base(232); speckle(5200, 196, 248, 0.006); speckle(500, 170, 190, 0.01);
    for (let q = 0; q < 22; q++) { const i = (rnd() * (N - 60)) | 0, j = (rnd() * (N - 20)) | 0, w = 30 + rnd() * 30; const g = x.createLinearGradient(i, 0, i + w, 0); g.addColorStop(0, 'rgba(120,110,90,0)'); g.addColorStop(0.5, 'rgba(110,100,80,0.16)'); g.addColorStop(1, 'rgba(120,110,90,0)'); x.fillStyle = g; x.fillRect(i, j, w, 10 + rnd() * 30); }   /* soft rain stains */
    for (let q = 0; q < 40; q++) { const i = (rnd() * (N - 50)) | 0, j = (rnd() * N) | 0, w = 20 + rnd() * 30; x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(i, j, w, 2); bump(i, j, w, 1, 0.5); }   /* trowel marks */
    bumpK = 0.9;
  } else if (kind === 'stucco') {
    base(226); speckle(9000, 196, 250, 0.012); speckle(900, 170, 190, 0.02); bumpK = 2.2;
  } else if (kind === 'block' || kind === 'ashlar' || kind === 'rubble') {
    const rows = kind === 'block' ? 12 : kind === 'ashlar' ? 6 : 7, rh = N / rows, mortar = kind === 'block' ? 3 : kind === 'ashlar' ? 2 : 6;
    base(kind === 'rubble' ? 120 : 108);   /* the joints show where nothing is laid over them */
    for (let r = 0; r < rows; r++) {
      const y0 = Math.round(r * rh), y1 = Math.round((r + 1) * rh); let xp = kind === 'block' ? (r % 2 ? -N / 12 : 0) : -rnd() * 40;
      const bw = kind === 'block' ? N / 6 : kind === 'ashlar' ? N / 3.2 : N / 3;
      while (xp < N) {
        const w = kind === 'block' ? bw : bw * (0.7 + rnd() * 0.7), x0 = Math.round(xp), x1 = Math.round(xp + w), tone = kind === 'rubble' ? 150 + rnd() * 80 : 226 + rnd() * 20 - 8;
        x.fillStyle = grey(tone); const inset = kind === 'rubble' ? mortar / 2 + rnd() * 2 : mortar / 2;
        x.fillRect(x0 + inset, y0 + inset, x1 - x0 - 2 * inset, y1 - y0 - 2 * inset);
        for (let j = y0 + inset; j < y1 - inset; j++) for (let i = Math.max(0, x0 + inset); i < Math.min(N, x1 - inset); i++) h[j * N + i] += 1 + (kind === 'rubble' ? rnd() * 0.8 : 0);
        for (let q = 0; q < (kind === 'block' ? 40 : 18); q++) { const i = x0 + inset + rnd() * (x1 - x0 - 2 * inset), j = y0 + inset + rnd() * (y1 - y0 - 2 * inset); x.fillStyle = grey(tone - 14 - rnd() * 18); x.fillRect(i, j, 1.5, 1.5); }
        xp += w;
      }
    }
    bumpK = kind === 'rubble' ? 1.8 : 1.4;
    speckle(1600, 180, 235, 0.004);
  } else if (kind === 'clapboard') {
    const bh = N / 16;   /* 15 cm boards on a 2.4 m tile */
    for (let b = 0; b < 16; b++) { const y0 = Math.round(b * bh); x.fillStyle = grey(232 + rnd() * 10 - 5); x.fillRect(0, y0, N, Math.round(bh)); x.fillStyle = 'rgba(70,60,50,0.34)'; x.fillRect(0, y0 + Math.round(bh) - 3, N, 3); x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(0, y0, N, 2);
      for (let j = y0; j < y0 + bh; j++) for (let i = 0; i < N; i++) h[j * N + i] = (j - y0) / bh * 2;   /* each board stands out at its lower edge */
      for (let q = 0; q < 6; q++) { x.fillStyle = 'rgba(90,80,70,0.07)'; x.fillRect(rnd() * N, y0 + 2 + rnd() * (bh - 5), 20 + rnd() * 80, 1); }   /* faint grain along it */ }
    speckle(500, 205, 240, 0.003); bumpK = 1.6;
  } else if (kind === 'carvel') {   /* a ship's side, planked flush (carvel): strakes about 22 cm wide laid fore and aft, caulked seams between them, butt joints staggered
       from strake to strake, a little grain and a few treenail heads, all under paint, so a hull drawn in bands of colour still reads as planks (owner, 14 December 2026) */
    const rows = 11, rh = N / rows;
    base(226);
    for (let r = 0; r < rows; r++) {
      const y0 = Math.round(r * rh), y1 = Math.round((r + 1) * rh), tone = 222 + rnd() * 16 - 6;
      x.fillStyle = grey(tone); x.fillRect(0, y0, N, y1 - y0);
      for (let q = 0; q < 9; q++) { x.fillStyle = `rgba(80,70,60,${0.04 + rnd() * 0.05})`; x.fillRect(rnd() * N, y0 + 2 + rnd() * (y1 - y0 - 4), 30 + rnd() * 110, 1); }   /* grain along the plank */
      x.fillStyle = 'rgba(30,24,20,0.8)'; x.fillRect(0, y1 - 2, N, 2);   /* the caulked seam under it */
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(0, y0, N, 1);
      for (let j = y1 - 2; j < y1; j++) for (let i = 0; i < N; i++) h[(j % N) * N + i] -= 1.2;
      const butt = ((r * 3) % 7) / 7 * N + rnd() * 10, seg = N / 2;   /* two butts per tile on each strake, staggered */
      for (const bx of [butt, butt + seg]) { const xb = Math.round(bx) % N; x.fillStyle = 'rgba(30,24,20,0.7)'; x.fillRect(xb, y0, 2, y1 - y0);
        for (let j = y0; j < y1; j++) for (let i = xb; i < xb + 2; i++) h[j * N + (i % N)] -= 1;
        for (const dy of [0.3, 0.7]) { x.fillStyle = 'rgba(50,40,32,0.35)'; x.fillRect((xb + 5) % N, y0 + Math.round((y1 - y0) * dy), 2, 2); x.fillRect((xb + N - 6) % N, y0 + Math.round((y1 - y0) * dy), 2, 2); } }   /* treenails by the butt */
    }
    speckle(400, 200, 240, 0.003); bumpK = 1.8;
  } else if (kind === 'grain') {   /* plain wood grain running up the tile, pale so a tint colours it: for one board or piece, a door leaf, a frame, a
       table top, laid one tile to the piece (a box's own UVs); 14 December 2026, the plain-surface audit (owner: "flat plain surfaces dont help with the realism") */
    base(244);
    for (let q = 0; q < 70; q++) { const i = rnd() * N, w = 1 + rnd() * 2.5, a = 0.04 + rnd() * 0.09, wob = rnd() * 6, ph = rnd() * 6.28;
      x.fillStyle = `rgba(92,72,50,${a})`;
      for (let j = 0; j < N; j += 2) { const xi = (i + Math.sin(j / N * 6.283 * 2 + ph) * wob + N) % N; x.fillRect(xi, j, w, 2); h[j * N + (xi | 0)] -= a * 4; } }   /* the lines of the grain, a little wavy, seamless top to bottom */
    for (let q = 0; q < 3; q++) { const cx = rnd() * N, cy = rnd() * N; for (let r = 7; r > 1; r -= 1.5) { x.strokeStyle = 'rgba(90,66,44,0.12)'; x.beginPath(); x.ellipse(cx, cy, r * 0.6, r * 1.8, 0, 0, 6.283); x.stroke(); } }   /* a knot or two */
    speckle(600, 215, 245, 0.003); bumpK = 1.1;
  } else if (kind === 'faint') {   /* a gentle finish for a big surface that is neither wall nor wood: a roof face, a painted hull or body, a curved shape. Broad soft
       weathering and fine speckle, low in contrast, so it keeps its colour and still never reads as one flat colour (the owner wanted roofs "almost solid", 24 November 2026) */
    base(236);
    for (let q = 0; q < 26; q++) { const i = rnd() * N, j = rnd() * N, r = 14 + rnd() * 40, g = x.createRadialGradient(i, j, 0, i, j, r), a = 0.04 + rnd() * 0.05, d = rnd() < 0.5;
      g.addColorStop(0, d ? `rgba(110,100,86,${a})` : `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g;
      for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { x.save(); x.translate(ox, oy); x.fillRect(i - r, j - r, 2 * r, 2 * r); x.restore(); } }   /* drawn again across each edge, so the tile has no seam */
    speckle(3200, 214, 250, 0.004); bumpK = 0.8;
  } else if (kind === 'vinyl') {   /* the embossed vinyl of a vehicle's or an aircraft cabin's lining: a fine pebbled grain, even and pale so a tint colours
       it (owner, 15 December 2026: "add more detail to the interior plane") */
    base(238);
    for (let q = 0; q < 5200; q++) { const i = rnd() * N, j = rnd() * N, r = 0.5 + rnd() * 0.7, v = rnd() < 0.5 ? 0.05 : -0.04;
      x.fillStyle = v > 0 ? 'rgba(255,255,255,0.07)' : 'rgba(80,76,70,0.05)'; x.beginPath(); x.arc(i, j, r, 0, 6.283); x.fill(); bump(i | 0, j | 0, 2, 2, v * 9); }
    speckle(600, 226, 246, 0.002); bumpK = 0.9;
  } else if (kind === 'perforated') {   /* an acoustic ceiling panel: rows of small holes in a pale sheet, a seam at the tile's edge */
    base(240);
    const step = N / 16;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const cx = (i + 0.5) * step, cy = (j + 0.5) * step; x.fillStyle = 'rgba(70,66,60,0.45)'; x.beginPath(); x.arc(cx, cy, 1.6, 0, 6.283); x.fill(); bump((cx - 1) | 0, (cy - 1) | 0, 3, 3, -1); }
    x.fillStyle = 'rgba(90,86,80,0.35)'; x.fillRect(0, 0, N, 2); for (let i = 0; i < N; i++) { h[i] -= 1; h[N + i] -= 1; }
    speckle(500, 222, 248, 0.002); bumpK = 1.2;
  } else if (kind === 'drape') {   /* a hanging curtain's soft folds, running up the tile and seamless across it, with a fine weave */
    base(232);
    const folds = 8;
    for (let i = 0; i < N; i++) { const f = Math.sin(i / N * folds * 6.283), v = 232 + f * 18; x.fillStyle = grey(v); x.fillRect(i, 0, 1, N); for (let j = 0; j < N; j++) h[j * N + i] = f * 2.4; }
    for (let j = 0; j < N; j += 2) { x.fillStyle = 'rgba(0,0,0,0.035)'; x.fillRect(0, j, N, 1); }   /* the weave */
    speckle(600, 200, 240, 0.002); bumpK = 1.6;
  } else if (kind === 'facade') {   /* a far building's face, for a skyline seen from a distance: one window to the tile (lay it a storey, about 3 m, to the tile
       with worldUV), a dark pane with a pale sill and a lintel's shadow, over rendered wall with a little weathering (15 December 2026, the plain-surface audit) */
    base(230); speckle(2200, 206, 246, 0.004);
    for (let q = 0; q < 10; q++) { const i = rnd() * N; x.fillStyle = `rgba(110,100,86,${0.03 + rnd() * 0.04})`; x.fillRect(i, 0, 3 + rnd() * 10, N); }   /* rain streaks */
    const wx = N * 0.3, ww = N * 0.4, wy = N * 0.22, wh = N * 0.46;
    x.fillStyle = 'rgba(40,44,48,0.92)'; x.fillRect(wx, wy, ww, wh);
    x.fillStyle = 'rgba(120,130,135,0.35)'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * 0.45, ww, 3);   /* the glazing bars */
    x.fillStyle = 'rgba(250,248,240,0.85)'; x.fillRect(wx - 6, wy + wh, ww + 12, 7);   /* the sill */
    x.fillStyle = 'rgba(60,54,46,0.30)'; x.fillRect(wx - 3, wy - 6, ww + 6, 6);   /* under the lintel */
    for (let j = wy; j < wy + wh; j++) for (let i = wx | 0; i < (wx + ww) | 0; i++) h[(j | 0) * N + i] -= 1.5;
    bumpK = 1.2;
  } else if (kind === 'skin') {   /* an aircraft's or a vehicle's painted metal skin: faint panel seams, staggered, with a row of rivets along each,
       low in contrast so a livery keeps its colour (lay it about 2 m to the tile: panels about half a metre); 15 December 2026, the plain-surface audit */
    base(240);
    const cols = 4, rows = 4, pw = N / cols, ph = N / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = Math.round(r * ph); x.fillStyle = 'rgba(70,74,80,0.20)'; x.fillRect(0, y0, N, 1); for (let i = 0; i < N; i++) h[y0 * N + i] -= 0.8;
      for (let i = 3; i < N; i += 6) { x.fillStyle = 'rgba(90,94,100,0.16)'; x.fillRect(i, (y0 + 3) % N, 1.4, 1.4); }
      const off = (r % 2) * pw / 2;
      for (let c2 = 0; c2 < cols; c2++) { const xs = Math.round((c2 * pw + off) % N); x.fillStyle = 'rgba(70,74,80,0.18)'; x.fillRect(xs, y0, 1, Math.round(ph)); for (let j = y0; j < y0 + ph; j++) h[(j % N) * N + xs] -= 0.8;
        for (let j = y0 + 3; j < y0 + ph; j += 6) { x.fillStyle = 'rgba(90,94,100,0.14)'; x.fillRect((xs + 3) % N, j, 1.4, 1.4); } }
    }
    speckle(500, 228, 250, 0.002); bumpK = 1.0;
  } else if (kind === 'rock') {   /* the face of a stone: mottled light and dark, fine grit, a few hairline cracks and a little lichen-grey; for engine/rocks.js
       (15 December 2026: shaped rocks still read as plain clay without a picture) */
    base(214);
    for (let q = 0; q < 60; q++) { const i = rnd() * N, j = rnd() * N, r = 8 + rnd() * 28, g2 = x.createRadialGradient(i, j, 0, i, j, r), a = 0.08 + rnd() * 0.12, d = rnd() < 0.55;
      g2.addColorStop(0, d ? `rgba(70,64,58,${a})` : `rgba(255,252,244,${a})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2;
      for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) x.fillRect(i - r + ox, j - r + oy, 2 * r, 2 * r); bump(i | 0, j | 0, 4, 4, d ? -0.6 : 0.6); }
    for (let q = 0; q < 14; q++) { let i = rnd() * N, j = rnd() * N; x.strokeStyle = 'rgba(40,36,32,0.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(i, j);
      for (let k = 0; k < 8; k++) { i += (rnd() - 0.5) * 18; j += rnd() * 10; x.lineTo(i, j); h[((((j | 0) % N) + N) % N) * N + ((((i | 0) % N) + N) % N)] -= 1.5; } x.stroke(); }   /* hairline cracks */
    speckle(7000, 150, 250, 0.01); bumpK = 2.0;
  }
  return { canvas: c, height: h, bump: bumpK };
}
function procTex(key, color) {
  const t = new THREE.CanvasTexture(procCanvas(key)); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t;
}
const ROUGH = { rock: 0.95, skin: 0.4, facade: 0.92, vinyl: 0.7, perforated: 0.85, drape: 1, faint: 0.9, grain: 0.75, render: 0.95, stucco: 1, block: 0.95, ashlar: 0.9, rubble: 0.95, clapboard: 0.85, carvel: 0.8, brick: 0.95, plaster: 1, stone: 0.92, wood: 0.9, clay: 0.9, shingle: 0.95 };
/* procMaps(kind): one of the pictures drawn in code and its normal map, made once and shared by every material that asks (so meshes that use them still
   merge in engine/batch.js); procMean(kind): its mean colour, in linear, to tint by so a surface keeps the game's own colour on average */
const _pm = {}, _pmean = {};
export function procMaps(kind) { if (typeof document === 'undefined' || !PROC.has(kind)) return {}; return _pm[kind] || (_pm[kind] = { map: procTex(kind, true), normalMap: procTex(kind + '_n', false) }); }
export function procMean(kind) {
  if (_pmean[kind]) return _pmean[kind]; if (typeof document === 'undefined') return [1, 1, 1];
  const c = procCanvas(kind), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, t = [0, 0, 0], lin = (v) => Math.pow(v / 255, 2.2);
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) t[k] += lin(d[i + k]);
  return (_pmean[kind] = t.map((v) => v / (d.length / 4)));
}
/* kitMat(kind, colour, opts): a material in one of the drawn surfaces that keeps `colour` on average (its picture's mean is divided out), made once per
   kind, colour and options so every mesh that asks shares it and still merges (engine/batch.js). opts: { rough, normal (normal-map strength), side, metal (metalness) } */
const _kit = new Map();
export function kitMat(kind, colour, { rough = ROUGH[kind] ?? 0.9, normal = 0.5, side = THREE.FrontSide, metal = 0, vertex = false } = {}) {
  const key = [kind, colour, rough, normal, side, metal, vertex].join('|'); if (_kit.has(key)) return _kit.get(key);
  const { map, normalMap } = procMaps(kind), c = new THREE.Color(colour);
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, side, vertexColors: vertex });   /* vertex: keep a merged model's own painted colours (engine/boats.js) under the picture */
  if (map) { const mean = procMean(kind); m.map = map; m.normalMap = normalMap; m.normalScale = new THREE.Vector2(normal, normal); m.color.setRGB(c.r / mean[0], c.g / mean[1], c.b / mean[2]); }
  _kit.set(key, m); return m;
}
/* skinRoot(root, { kind, tile, minLight }): gives every plain, light, solid part under root (an aircraft's or a vehicle's painted panels) the shared
   `skin` surface in its own colour, laid `tile` metres to the picture; glass, tyres, lights and anything already textured keep theirs. One shared
   material per colour, so the parts still merge (15 December 2026, the plain-surface audit: Air Jamaica's wings, tails and engine pods) */
export function skinRoot(root, { kind = 'skin', tile = 2, minLight = 0.35, normal = 0.3 } = {}) {
  if (typeof document === 'undefined' || !root) return 0; let n = 0; const uv = new Map();
  root.traverse((o) => {
    const m = o.material; if (!o.isMesh || o.isSkinnedMesh || Array.isArray(m) || !m || m.map || !m.color || (m.transparent && m.opacity < 0.95) || o.userData.noSurface) return;
    if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05) return;
    const hsl = {}; m.color.getHSL(hsl); if (hsl.l < minLight) return;
    if (!uv.has(o.geometry)) uv.set(o.geometry, worldUV(o.geometry, tile));
    o.geometry = uv.get(o.geometry); o.material = kitMat(kind, m.color.getHex(), { rough: m.roughness ?? 0.4, metal: m.metalness || 0, normal, side: m.side, vertex: !!m.vertexColors }); n++;
  });
  return n;
}
/* kitDress(root, list): list of [material, kind, tile, opts]; every plain mesh under root wearing that material takes the kit surface `kind` in the
   material's own colour, laid `tile` metres to the picture (an interior's lining, a ceiling, a curtain) */
export function kitDress(root, list) {
  if (typeof document === 'undefined' || !root) return 0; let n = 0; const uv = new Map();
  root.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material) || o.material.map) return;
    const d = list.find(([b]) => b === o.material); if (!d) return;
    const [b, kind, tile = 2, opts = {}] = d, k = o.geometry.uuid + '|' + tile;
    if (!uv.has(k)) uv.set(k, worldUV(o.geometry, tile));
    o.geometry = uv.get(k); o.material = kitMat(kind, b.color.getHex(), { rough: b.roughness ?? 0.9, side: b.side, ...opts }); n++;
  });
  return n;
}
export const grainMaps = () => procMaps('grain');   /* the wood grain, for builders that make their own materials (engine/door.js) */
export function buildingMat(kind, { tint = 0xffffff, rough = ROUGH[kind] ?? 0.95, side = THREE.FrontSide, repeat = null } = {}) {
  const isProc = PROC.has(kind) && typeof document !== 'undefined', map = isProc ? procTex(kind, true) : tex(kind, true), normalMap = isProc ? procTex(kind + '_n', false) : tex(kind + '_n', false);
  if (repeat) for (const t of [map, normalMap]) t.repeat.set(repeat[0], repeat[1]);
  return new THREE.MeshStandardMaterial({ map, normalMap, color: tint, roughness: rough, side });
}
/* a roof made in code (a hip or a gable) dressed in tiles or shingles: rows of tiles run level (a line of one height on any slope is
   parallel to its eave), across along the eave, each triangle by its own slope */
export function roofUV(geo, tile = 1.4, slope = 1.6) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); uv[(i + k) * 2] = (Math.abs(n.x) > Math.abs(n.z) ? z : x) / tile; uv[(i + k) * 2 + 1] = (y * slope) / tile; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
export function worldUV(geo, tile = 2) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [a, b] = ax > 0.5 ? [p.getZ(i), p.getY(i)] : ay > 0.5 ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = a / tile; uv[i * 2 + 1] = b / tile;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
