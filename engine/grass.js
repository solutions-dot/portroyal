/* engine/grass.js: grass of separate blades for every game (owner, 16 December 2026: "Build shared grass for the games, like the video").
   Each game drew its grass as tufts of two or three crossed flat cards with a photograph on them, standing still, and the code was copied into six
   games (Bog Walk, Eventide, Kendal, Melissa, Kemp's Hill, The Mad Master). Now there is one grass, here, and every game and games/_template use it.

     grassField(parent, area, n, opts) -> the grass mesh (already added to parent)
        area   [x0, z0, x1, z1] in parent's space. clear: [[x0, z0, x1, z1], ...] left bare. round: [cx, cz, r] keeps only a disc.
        n      how many tufts the old code put on the area: more makes the grass thicker (within a half and one and a half times), it is not a count to draw.
        h      blade height in metres (default 0.5: knee high). w: how wide a clump spreads (default 0.6, as the old tuft width).
        tint   multiplies the grass's own green (rgb 104, 150, 62, the old tuft picture's), as the old tufts' tint did, so a game keeps its colours:
               a hex colour, or [r, g, b] factors (linear, may pass 1). vary: how much it changes clump to clump, y: the ground's height.
        heads  'panicle' (default: the open, nodding seed head of Guinea grass, in Jamaica by the 1790s) or 'spike' (a slim upright head, as the
               island's native grasses have: for stories before Guinea grass is sure to have come, Port Royal 1690, Kemp's Hill 1694, Xaymaca 1503).
        flowers share of clumps with a seed head or a flower (default 0.1). The flowers are two that grow wild in Jamaica: Spanish needle (Bidens
               pilosa, small white petals round a yellow middle) and shame-old-lady (Mimosa pudica, a pink powder-puff). No European wheat or poppies.
        lie    0 standing (default) .. 1 beaten down: the blades lean far over, one way, low to the ground, and sway less (a storm's aftermath:
               Hurricane Melissa's village the morning after, owner, 17 December 2026).

   How it is drawn: one draw call a field. A clump is a few curved blades of mixed heights (each a tapered strip of three sections), plus one stem
   with a seed head or flower that only some clumps show. Every clump is placed on the graphics card in a ring round the camera that moves with it
   (each clump stays put in the world: it wraps round the ring's square as the camera walks), so a field of any size costs the same. Clumps thin out
   and shrink towards the ring's edge, so the grass fades into the textured ground beyond. Where grass may grow is a small mask picture of the area
   (clear patches, a disc), read on the graphics card. Colour runs from a dark root to a light tip, and changes a little from blade to blade.
   The wind is engine/flora.js's breeze (WIND, the same one that moves leaves and flags: engine/cloth-wind.js): gusts roll across the field and the
   blades bend with them, more at the tip. Still for ?shot, ?test, ?nowind and for people who ask for less motion, so pictures repeat exactly.
   The blades within a step of the camera bend away from it, so they part round you as you walk through (the camera stands where the player's eyes are).
   Phones (engine/perf.js isPhone) draw fewer blades in a smaller ring. All the grass seen in one frame shares one budget of clumps (GRASS.budget),
   so a place with three fields costs no more than one. No full-screen pass is added.
   grassAt(x, z) and groundStep(kind, x, z) (below) say whether you stand in grass, so every game's footsteps sound like grass there.
   The mesh is userData.grass and .veg, noBatch, frustumCulled false; the audits leave it out (its blades stand into everything, as grass does),
   and engine/flicker.js draws it with its own blade shapes (userData.vertexHook on the material). */
import * as THREE from 'three';
import { WIND, startWind } from './flora.js';
import { lookHaze } from './look.js';
import { isPhone } from './perf.js';

/* the two sizes. A computer draws the full grass: twenty-two thin blades of three sections in a clump, six or seven clumps a square metre, a near ring 20 m
   round and a far ring of wider clumps to 52 m. A phone draws twelve blades, about four clumps a square metre, a 12 m ring and a far ring to 28 m.
   Blades are 10 to 20 mm wide, near the owner's reference video's are (17 December 2026: "the blades in our game look much thicker than the version in the
   video"): fuller grass comes from more thin blades, not wider ones. Both have every feature: wind, seed heads, flowers, colour, sunlight. */
export const GRASS = (typeof window !== 'undefined' && isPhone())
  ? { R: 12, far: 2.3, blades: 12, segs: 3, dense: 4.2, cap: 2600, farCap: 450, budget: 3400, phone: true }
  : { R: 20, far: 2.6, blades: 22, segs: 3, dense: 6.5, cap: 8000, farCap: 1800, budget: 12000, phone: false };

/* a small seeded random, so a field looks the same every time */
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/* one clump's shape, shared by every field on this device. Attributes:
     gA (vec4)  t: 0 root .. 1 tip, side: -1 | 0 | 1, part: 0 blade, 1 stem, 2 flower, 3 seed head, random 0..1
     gB (vec4)  blade: root x, root z (clump units), lean direction (radians), height share. head: rim angle, rim length share, -, -
   Positions are made on the graphics card, so the position attribute is only zeros, and the bounding box is set by grassField. */
let CLUMP = null;
function clumpGeo() {
  if (CLUMP) return CLUMP;
  const r = rng(7), A = [], B = [], idx = []; let v = 0;
  const strip = (segs, part, b, rnd) => {
    const first = v;
    for (let j = 0; j < segs; j++) { const t = j / segs; A.push(t, -1, part, rnd, t, 1, part, rnd); B.push(...b, ...b); v += 2; }
    A.push(1, 0, part, rnd); B.push(...b); v += 1;
    for (let j = 0; j < segs - 1; j++) { const a = first + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const a = first + (segs - 1) * 2; idx.push(a, a + 1, a + 2);
  };
  for (let i = 0; i < GRASS.blades; i++) {
    const ang = (i / GRASS.blades) * 6.2832 + r() * 0.8, rad = Math.sqrt(r()) * 0.6, hs = 0.4 + 0.6 * Math.pow(r(), 0.6);   /* mixed heights: a few tall, more short */
    strip(GRASS.segs, 0, [Math.cos(ang) * rad, Math.sin(ang) * rad, ang + (r() - 0.5) * 0.9, hs], r());
  }
  strip(2, 1, [0, 0, r() * 6.28, 1], r());   /* the stem of the seed head or flower */
  strip(3, 3, [0, 0, 0, 1], r());   /* the seed head: a narrow strip that arcs over and hangs */
  const c = v; A.push(0, 0, 2, 0.5); B.push(0, 0, 0, 0); v++;   /* the head: a fan of six triangles round its middle, shaped on the graphics card */
  const RIM = 6; for (let k = 0; k <= RIM; k++) { A.push(1, 0, 2, r()); B.push(k / RIM, k % 2 ? 0.22 : 0.75 + 0.25 * r(), 0, 0); v++; }   /* long and short points by turns: a spray of fine rays, a star of petals */
  for (let k = 0; k < RIM; k++) idx.push(c, c + 1 + k, c + 2 + k);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(v * 3), 3));
  g.setAttribute('gA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('gB', new THREE.Float32BufferAttribute(B, 4));
  g.setIndex(idx); CLUMP = g; return g;
}

/* the shared vertex code (also given to engine/flicker.js through userData.vertexHook). grassShape() makes one vertex: where it is, its normal, its colour and
   how much sun shines through it. Instances with gOff.z >= 500 belong to the far ring. */
const HEAD = `
attribute vec4 gA; attribute vec4 gB; attribute vec4 gOff;
uniform float uGw; uniform vec4 uCen; uniform vec2 uEye; uniform vec2 uPush; uniform float uR; uniform float uFar; uniform vec4 uSpan; uniform sampler2D uMask; uniform vec4 uArea; uniform sampler2D uHgt; uniform vec2 uHy;
uniform float uH; uniform float uLie; uniform float uW; uniform float uFlow; uniform float uHeads; uniform vec3 uTint; uniform float uVary; uniform vec3 uSun; uniform float uBw;
varying vec3 vGc; varying float vGlow;
float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void grassShape(out vec3 P, out vec3 N, out vec3 col, out float glow) {
  float far = step(500.0, gOff.z), R = mix(uR, uR * uFar, far); vec2 span = far > 0.5 ? uSpan.zw : uSpan.xy;   /* a ring no wider than the field */
  vec2 cen = far > 0.5 ? uCen.zw : uCen.xy;   /* the ring's middle: the camera's spot, kept inside the field */
  vec2 rel = mod(gOff.xy - cen + span * 0.5, span) - span * 0.5; vec2 wp = cen + rel;
  vec2 tile = floor((gOff.xy - cen + span * 0.5) / span);
  float h1 = gh(gOff.zw + tile * 0.731), h2 = gh(gOff.wz * 1.37 + tile.yx * 0.53), h3 = gh(gOff.zw * 2.11 + 3.1), h4 = gh(gOff.wz * 3.7 + tile * 0.17);
  vec2 muv = (wp - uArea.xy) * uArea.zw;
  float mk = texture2D(uMask, muv).r * step(0.0, muv.x) * step(muv.x, 1.0) * step(0.0, muv.y) * step(muv.y, 1.0);
  float dist = length(wp - uEye);
  float ring = far > 0.5 ? smoothstep(uR * 0.6, uR * 0.95, dist) * (1.0 - smoothstep(R * 0.7, R, dist)) : 1.0 - smoothstep(uR * 0.75, uR, dist);
  float keep = step(0.35 + 0.4 * h1, mk) * step(0.02, ring);
  float sc = keep * (0.7 + 0.6 * h2) * mix(0.5, 1.0, ring);
  float t = gA.x, side = gA.y, part = gA.z, rnd = gA.w;
  float ca = h3 * 6.2832; mat2 rot = mat2(cos(ca), sin(ca), -sin(ca), cos(ca));
  vec2 wd = normalize(vec2(0.83, 0.56));
  float gust = 0.5 + 0.5 * sin(uGw * 1.05 - dot(wp, wd) * 0.21) * (0.75 + 0.25 * sin(uGw * 2.6 + h1 * 6.2832));
  float flick = 0.06 * sin(uGw * 4.3 + h2 * 6.2832 + rnd * 9.0);   /* each blade trembles a little of its own */
  vec3 p = vec3(0.0); N = vec3(0.0, 1.0, 0.0);
  float hue = h4 - 0.5;
  vec3 tint = uTint * (1.0 + vec3(hue * 0.5, hue * 0.1, -hue * 0.5) * uVary * 2.0);   /* clump to clump: a little yellower or bluer */
  vec3 root = tint * 0.3, tip = tint * vec3(1.22, 1.16, 0.92) + vec3(0.05, 0.05, 0.0);
  glow = 0.0;
  if (part < 0.5) {
    float wide = mix(1.0, 2.3, far);
    vec2 rp = rot * gB.xy * uW * 0.8 * wide; float bh = uH * sc * gB.w; float la = gB.z + ca; vec2 ld = normalize(mix(vec2(cos(la), sin(la)), normalize(vec2(0.94, -0.34)), uLie * 0.75));   /* uLie: blades beaten down one way by a storm */
    float lean0 = (0.3 + 0.6 * rnd) * bh * (1.0 + 1.4 * uLie);
    { float mr = texture2D(uMask, (wp + rp - uArea.xy) * uArea.zw).r, mt = texture2D(uMask, (wp + rp + ld * lean0 - uArea.xy) * uArea.zw).r;
      bh *= step(0.75, min(mr, mt)); }   /* each blade's own root and the spot its tip leans over must both be grass: the clump's middle alone let blades spill onto a path's edge (owner, 16 December 2026: "grass is on the walkway") */
    float lean = (0.3 + 0.6 * rnd) * bh * (1.0 + 1.4 * uLie); float bw = (0.005 + 0.005 * rnd) * uBw * wide * (0.6 + 0.4 * sc) * pow(1.0 - t, 0.6) * step(0.001, bh);   /* a blade not drawn has no width either: a flat sliver left lying on the ground flickered as dark specks */
    float bk = (0.08 + 0.3 * gust + flick) * bh * (1.0 - 0.7 * uLie);
    vec2 bend = wd * bk * t * t;
    { vec2 dp = wp + rp - uPush; float dl = length(dp); bend += (dp / max(dl, 0.01)) * bh * 0.55 * pow(max(0.0, 1.0 - dl / 0.9), 2.0) * t * t; }   /* blades part round you as you walk through */
    vec2 wdir = vec2(-ld.y, ld.x);
    p.xz = rp + ld * lean * pow(t, 1.6) + bend + wdir * side * bw;
    p.y = (bh * t * (1.0 - 0.2 * (lean / max(bh, 0.01)) * t) - 0.35 * dot(bend, bend) / max(bh, 0.01)) * (1.0 - 0.72 * uLie);
    vec2 dxz = ld * lean * 1.6 * pow(max(t, 0.05), 0.6) + wd * bk * 2.0 * t;
    vec3 T = normalize(vec3(dxz.x, bh + 0.001, dxz.y));
    N = normalize(mix(vec3(0.0, 1.0, 0.0), normalize(cross(T, vec3(wdir.x, 0.0, wdir.y))), 0.6));
    col = mix(root, tip, pow(t, 0.7)) * (0.82 + 0.36 * rnd);
    col = mix(col, vec3(0.64, 0.54, 0.3) * (0.6 + 0.7 * t), step(1.0 - 0.18 * uVary * 2.0, rnd) * 0.6);   /* a few dry blades of straw */
    glow = t * t;
  } else {
    float kind = gh(gOff.zw * 5.3 + tile * 1.9);
    sc *= step(0.75, mk);   /* a head or flower stands only well inside the grass */   /* under 0.6 a seed head, under 0.82 Spanish needle, else shame-old-lady */
    float show = step(h4, uFlow) * keep * (1.0 - far); float seed = step(kind, 0.6);
    float sh = uH * (seed > 0.5 ? 1.3 : (kind < 0.82 ? 0.85 : 0.55)) * show * (0.8 + 0.4 * h2);
    vec2 sd = rot * vec2(1.0, 0.0); vec2 bend = wd * (0.1 + 0.3 * gust + flick) * sh;
    float nod = seed * (1.0 - uHeads) * 0.25 * sh;   /* a panicle nods over at the top */
    vec3 top = vec3(sd * nod + bend, sh - 0.35 * dot(bend, bend) / max(sh, 0.01)).xzy;
    if (part < 1.5) {
      p.xz = sd * nod * t * t + bend * t * t + vec2(-sd.y, sd.x) * side * 0.0035 * show;
      p.y = (sh - 0.35 * dot(bend, bend) / max(sh, 0.01)) * t;
      col = mix(root, tint * 0.8, t);
    } else {
      float a = gB.x * 6.2832, L = gB.y;
      vec2 hd = normalize(sd * nod * 4.0 + bend + vec2(0.0001)); vec3 sideH = vec3(-hd.y, 0.0, hd.x);
      if (part > 2.5) {   /* the seed head: Guinea grass's nods over and hangs; a native grass's stands up, slim */
        float len = (uHeads > 0.5 ? 0.11 : 0.19) * show * seed, wid = (uHeads > 0.5 ? 0.004 : 0.009) * show * seed * pow(sin(3.1416 * min(t, 0.97) + 0.12), 0.6);
        p = uHeads > 0.5 ? top + vec3(0.0, len * t, 0.0) + sideH * side * wid
                         : top + vec3(hd.x, 0.0, hd.y) * len * (0.55 * t) + vec3(0.0, len * (0.35 * t - 1.05 * t * t), 0.0) + sideH * side * wid;
        col = mix(vec3(0.5, 0.42, 0.27), vec3(0.84, 0.75, 0.56), t) * (0.8 + 0.35 * fract(t * 4.0 + rnd)) * (uHeads > 0.5 ? vec3(0.85, 0.8, 0.7) : vec3(1.0, 0.93, 0.96));
        glow = 0.6 + 0.4 * t;
      } else if (seed > 0.5) { p = top; col = root;   /* a clump with a seed head shows no petals */
      } else if (kind < 0.82) {
        float r5 = 0.026 * show * L;
        p = top + vec3(cos(a) * r5, 0.35 * r5 * t, sin(a) * r5) * t;
        col = mix(vec3(0.95, 0.78, 0.12), vec3(0.96, 0.95, 0.9), t);
      } else {
        float r6 = 0.02 * show * (0.85 + 0.3 * rnd);
        vec3 u = normalize(vec3(sd.x, 0.6, sd.y)); vec3 w = normalize(cross(u, vec3(0.0, 1.0, 0.0)) + vec3(0.0001));
        p = top + (w * cos(a) + cross(u, w) * sin(a)) * r6 * t;
        col = mix(vec3(0.86, 0.4, 0.62), vec3(0.98, 0.72, 0.86), t * rnd);
      }
    }
  }
  p.xz += wp; vec4 hg = texture2D(uHgt, clamp(muv, 0.0, 1.0)); p.y += (hg.r * 65280.0 + hg.g * 255.0) / 65535.0 * uHy.y + uHy.x;   /* the ground's own height there (grassOnGround), else flat */
  P = p;
  /* sunlight through the blade: strongest at the tips, when you look towards the sun */
  vec3 vd = normalize((modelMatrix * vec4(p, 1.0)).xyz - cameraPosition);
  glow *= pow(max(dot(vd, uSun), 0.0), 3.0) * 0.55 * step(0.001, sc + 0.001);
}
`;
function vertex(sh, U) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
    .replace('#include <beginnormal_vertex>', 'vec3 gP; vec3 gC; float gG; vec3 objectNormal; grassShape(gP, objectNormal, gC, gG);\n#define GRASS_DONE\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(1.0, 0.0, 0.0);\n#endif')
    .replace('#include <begin_vertex>', '#ifndef GRASS_DONE\nvec3 gP; vec3 gC; float gG; vec3 gN0; grassShape(gP, gN0, gC, gG);\n#endif\nvec3 transformed = gP; vGc = gC; vGlow = gG;');
}

/* the mask: where grass may grow over the area, one texel about every half metre, with a bare edge so nothing grows past it */
function maskOf(area, clear, round, keep, probe, cover = []) {
  const [x0, z0, x1, z1] = area, W = x1 - x0, D = z1 - z0, cell = Math.max(0.4, Math.max(W, D) / 400);
  const nx = Math.min(512, Math.ceil(W / cell) + 2), nz = Math.min(512, Math.ceil(D / cell) + 2), px = W / (nx - 2), pz = D / (nz - 2);
  const data = new Uint8Array(nx * nz), hy = probe ? new Float32Array(nx * nz).fill(NaN) : null; let open = 0;
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const x = x0 + (i - 0.5) * px, z = z0 + (j - 0.5) * pz;
    if (clear.some((c) => x > c[0] && x < c[2] && z > c[1] && z < c[3])) continue;
    if (cover.some((c) => x + px / 2 > c[0] && x - px / 2 < c[2] && z + pz / 2 > c[1] && z - pz / 2 < c[3])) continue;   /* a stone or a log smaller than a cell: any cell it touches is bare */
    if (round && Math.hypot(x - round[0], z - round[1]) > round[2]) continue;
    if (keep && !keep(x, z)) continue;
    if (probe) { const [ok, gy] = probe(x, z); hy[j * nx + i] = gy; if (!ok) continue; }
    data[j * nx + i] = 255; open++;
  }
  const H = probe ? heightTex(hy, nx, nz) : null;
  const t = new THREE.DataTexture(data, nx, nz, THREE.RedFormat, THREE.UnsignedByteType);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true;
  /* uv = (p - origin) * scale lands texel centres on the cells: origin is one texel before x0 */
  return { tex: t, data, nx, nz, H, open: open * px * pz, uv: [x0 - px, z0 - pz, 1 / (nx * px), 1 / (nz * pz)] };
}

/* the ground's height over the mask (grassOnGround): cells with no ground take their neighbours', so the edge of a field does not dip */
function heightTex(hy, nx, nz) {
  for (let pass = 0; pass < 6; pass++) { let left = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i; if (!Number.isNaN(hy[c])) continue; let s = 0, n = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < nx && b < nz && !Number.isNaN(hy[b * nx + a])) { s += hy[b * nx + a]; n++; } }
      if (n) hy[c] = s / n; else left++; }
    if (!left) break; }
  let lo = Infinity, hi = -Infinity; for (const v of hy) if (!Number.isNaN(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  if (!Number.isFinite(lo)) lo = hi = 0;
  const range = Math.max(1e-3, hi - lo), d = new Uint8Array(nx * nz * 4);
  for (let c = 0; c < nx * nz; c++) { const v = Math.round(((Number.isNaN(hy[c]) ? lo : hy[c]) - lo) / range * 65535); d[c * 4] = v >> 8; d[c * 4 + 1] = v & 255; }
  const t = new THREE.DataTexture(d, nx, nz, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return { tex: t, lo, range };
}
let FLAT = null;
const flatTex = () => FLAT || (FLAT = Object.assign(new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat), { needsUpdate: true }));

/* the grass the old tufts were tuned against: groundTex's grass at the colour most games give it, as their blades' base */
const GROUND_MEAN = new THREE.Color().setRGB(98 / 255, 134 / 255, 70 / 255, THREE.SRGBColorSpace);
const GREEN = new THREE.Color().setRGB(104 / 255, 150 / 255, 62 / 255, THREE.SRGBColorSpace);
export const tintOf = (t) => (Array.isArray(t) ? new THREE.Color().setRGB(t[0], t[1], t[2]) : new THREE.Color(t)).multiply(GREEN);
/* one budget of clumps for all the grass drawn in a frame (GRASS.budget): when several fields are seen at once, each draws its share, from what they all
   wanted the frame before */
const FR = { frame: -1, sum: 0, last: 0 };
function share(rd, geo, full) {
  const f = rd.info.render.frame; if (f !== FR.frame) { if (FR.sum) FR.last = FR.sum; FR.sum = 0; FR.frame = f; }   /* a draw with no grass in it (a full-screen pass) leaves the count alone */
  FR.sum += full; if (!FR.last) for (const f of FIELDS) if (shown(f.m)) FR.last += f.full;   /* the first frame: guess from every field in view, so it is never drawn over budget */
  const k = FR.last > GRASS.budget ? GRASS.budget / FR.last : 1; geo.instanceCount = Math.max(1, Math.floor(full * k));
}
/* the sun: the brightest directional light in the scene, looked up again now and then (a place's light can change) */
const SUNS = new WeakMap(), _s = new THREE.Vector3(), _t = new THREE.Vector3();
function sunOf(scene, U) {
  let e = SUNS.get(scene); const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!e || now - e.at > 2000) { let best = null; scene.traverse((o) => { if (o.isDirectionalLight && o.visible && (!best || o.intensity > best.intensity)) best = o; }); SUNS.set(scene, (e = { at: now, light: best })); }
  const l = e.light; if (!l) { U.uSunC.value.setRGB(0, 0, 0); return; }
  l.getWorldPosition(_s); (l.target ? l.target.getWorldPosition(_t) : _t.set(0, 0, 0)); U.uSun.value.copy(_s).sub(_t).normalize();
  U.uSunC.value.copy(l.color).multiplyScalar(Math.min(2, l.intensity) * 0.6);
}
const _p = new THREE.Vector3(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _m = new THREE.Matrix4();
export function grassField(parent, area, n, { seed = 1, clear = [], cover = [], round = null, keep = null, probe = null, h = 0.5, w = 0.6, tint = 0xb0cc88, vary = 0.25, y = 0, heads = 'panicle', flowers = 0.1, name = 'grass', lie = 0 } = {}) {
  const M = maskOf(area, clear, round, keep, probe, cover), R = GRASS.R, span = 2 * R;
  /* how thick: GRASS.dense clumps a square metre for a field the old code filled with 0.4 tufts a square metre (Kendal's plains), thicker where it
     put more (Bog Walk's site) and thinner where it put fewer, within a half and one and a half times */
  const per = n / Math.max(1, (area[2] - area[0]) * (area[3] - area[1])), thick = Math.min(1.5, Math.max(0.5, Math.sqrt(per / 0.4)));
  const W = area[2] - area[0], D = area[3] - area[1], r = rng(seed * 13 + 5), off = []; let k = 0;
  const lay = (sx, sz, dens, cap, z0) => {   /* clumps on a jittered grid over sx by sz metres */
    const K = Math.max(9, Math.min(cap, Math.round(dens * sx * sz))), a = Math.sqrt(K * sx / sz), gx = Math.max(1, Math.round(a)), gz = Math.max(1, Math.round(K / gx));
    for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++, k++) off.push((i + r()) * sx / gx, (j + r()) * sz / gz, z0 + r() * 97, r() * 97);
  };
  const sx = Math.min(span, W), sz = Math.min(span, D), fx = Math.min(span * GRASS.far, W), fz = Math.min(span * GRASS.far, D);
  lay(sx, sz, GRASS.dense * thick, GRASS.cap, 0);
  if (fx > sx + 1 || fz > sz + 1) lay(fx, fz, GRASS.dense * thick / 5.3, GRASS.farCap, 600);   /* far clumps are 2.3 times as wide, so about a fifth as many */
  const geo = new THREE.InstancedBufferGeometry(); const base = clumpGeo();
  for (const key of ['position', 'gA', 'gB']) geo.setAttribute(key, base.attributes[key]);
  for (let i = k - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (let c = 0; c < 4; c++) { const t = off[i * 4 + c]; off[i * 4 + c] = off[j * 4 + c]; off[j * 4 + c] = t; } }   /* random order: drawing fewer of them thins the field evenly */
  geo.setIndex(base.index); geo.setAttribute('gOff', new THREE.InstancedBufferAttribute(new Float32Array(off), 4)); geo.instanceCount = k;
  geo.boundingBox = new THREE.Box3(new THREE.Vector3(area[0], M.H ? M.H.lo : 0, area[1]), new THREE.Vector3(area[2], (M.H ? M.H.lo + M.H.range : 0) + h * 1.4, area[3]));
  geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
  const U = {
    uGw: WIND, uCen: { value: new THREE.Vector4() }, uEye: { value: new THREE.Vector2() }, uPush: { value: new THREE.Vector2(1e5, 1e5) }, uR: { value: R }, uFar: { value: GRASS.far }, uSpan: { value: new THREE.Vector4(sx, sz, fx, fz) }, uBw: { value: GRASS.phone ? 1.25 : 1 }, uSun: { value: new THREE.Vector3(0.3, 0.8, 0.5).normalize() },
    uMask: { value: M.tex }, uHgt: { value: M.H ? M.H.tex : flatTex() }, uHy: { value: new THREE.Vector2(M.H ? M.H.lo : 0, M.H ? M.H.range : 0) }, uArea: { value: new THREE.Vector4(...M.uv) }, uH: { value: h }, uLie: { value: Math.min(1, Math.max(0, lie)) }, uW: { value: w }, uFlow: { value: flowers },
    uHeads: { value: heads === 'spike' ? 1 : 0 }, uTint: { value: tintOf(tint) }, uVary: { value: vary }, uSunC: { value: new THREE.Color(1, 0.95, 0.8) },
  };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh, rr) => { lookHaze(sh, rr, mat); vertex(sh, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGc;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * vGc, opacity );')
      .replace('#include <common>\nvarying vec3 vGc;', '#include <common>\nvarying vec3 vGc; varying float vGlow; uniform vec3 uSunC;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vGc * uSunC * vGlow;'); };
  mat.customProgramCacheKey = () => 'grass-blades';
  mat.userData.vertexHook = (sh) => vertex(sh, U);   /* engine/flicker.js: its own flat material keeps the blades where they are */
  const m = new THREE.Mesh(geo, mat);
  m.name = name; m.position.y = y; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false;
  m.userData.grass = true; m.userData.veg = true; m.userData.noBatch = true; m.userData.noAudit = true; m.userData.grassArea = area; m.userData.grassOpen = Math.round(M.open);
  /* the ring follows the camera, a little ahead of it, so most of the blades are where you look */
  m.onBeforeRender = (rd, sc, cam) => {
    if (!cam || !cam.isPerspectiveCamera) return;
    cam.getWorldPosition(_c); _p.copy(_c).applyMatrix4(_m.copy(m.matrixWorld).invert());
    if (Math.hypot(Math.max(area[0] - _p.x, 0, _p.x - area[2]), Math.max(area[1] - _p.z, 0, _p.z - area[3])) > R * GRASS.far + 2) { underFrame(rd); geo.instanceCount = 0; return; }   /* a field out of reach draws nothing and takes none of the budget */
    sunOf(sc, U); share(rd, geo, k);
    underFrame(rd); UGF.any = 1;
    if (!m.userData.underDone) { m.userData.underDone = true; let top = m; while (top.parent) top = top.parent; top.traverse((o) => { if (!o.isMesh || o === m) return; for (const gm of (Array.isArray(o.material) ? o.material : [o.material])) if (gm && gm.map && gm.map.userData && gm.map.userData.groundKind === 'grass') shadeUnder(gm); }); }
    cam.getWorldPosition(_c); _p.copy(_c).applyMatrix4(_m.copy(m.matrixWorld).invert()); U.uPush.value.set(_p.x, _p.z); cam.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() > 1e-6) _f.normalize().multiplyScalar(R * 0.4); _c.add(_f);
    _m.copy(m.matrixWorld).invert(); _c.applyMatrix4(_m); U.uEye.value.set(_c.x, _c.z);
    const cl = (v, a, b, s) => (b - a <= s ? (a + b) / 2 : Math.min(b - s / 2, Math.max(a + s / 2, v)));
    U.uCen.value.set(cl(_c.x, area[0], area[2], sx), cl(_c.z, area[1], area[3], sz), cl(_c.x, area[0], area[2], fx), cl(_c.z, area[1], area[3], fz));
  };
  FIELDS.add({ m, M, h, full: k }); m.userData.grassAt = (lx, lz) => maskAt(M, lx, lz) ? h : 0;
  parent.add(m); startWind(); return m;
}

/* footsteps in the grass (owner, 16 December 2026: "footstep sounds should be adjusted for walking in grassy sections").
     grassAt(x, z)            the height of the grass growing at that point of the world (0 where none), from every grass field shown now
     groundStep(kind, x, z)   the step sound to play: 'grass' where you stand in grass, else the game's own kind. Floors that are not the open
                              ground (wood, stone, tile, concrete, water) are never changed. Every game passes its footstep through this. */
const FIELDS = new Set(), _w = new THREE.Vector3(), _inv = new THREE.Matrix4();
function maskAt(M, lx, lz) { const i = Math.floor((lx - M.uv[0]) * M.uv[2] * M.nx), j = Math.floor((lz - M.uv[1]) * M.uv[3] * M.nz); return i >= 0 && j >= 0 && i < M.nx && j < M.nz && M.data[j * M.nx + i] > 127; }
function shown(o) { let top = o; for (let a = o; a; a = a.parent) { if (!a.visible) return false; top = a; } return !!top.isScene; }
export function grassAt(x, z) {
  let best = 0;
  for (const f of FIELDS) { if (!shown(f.m)) continue; f.m.updateWorldMatrix(true, false); _w.set(x, f.m.matrixWorld.elements[13], z).applyMatrix4(_inv.copy(f.m.matrixWorld).invert()); if (maskAt(f.M, _w.x, _w.z)) best = Math.max(best, f.h); }
  return best;
}
const OPEN = new Set([undefined, null, '', 'sand', 'dirt', 'gravel', 'grass', 'drysand']);
export function groundStep(kind, x, z) { return OPEN.has(kind) && grassAt(x, z) > 0.1 ? 'grass' : kind; }

/* kept grass (owner, 16 December 2026: "These areas would have been manicured and cared for by these monuments, so the wild high grass effect would not
   work here"): a mown lawn, short and even, with no seed heads or flowers. For heritage sites, monuments, schools, churchyards, parks and lawns today,
   and for airfields and sports grounds. */
export const LAWN = Object.freeze({ h: 0.12, w: 0.45, flowers: 0, vary: 0.15 });

/* grass on a place's grass ground (owner, 16 December 2026: "add the grass in the correct places", without moving the environment).
     grassOnGround(root, opts) -> the grass mesh, or null where the place has no grass ground
   Call it once the place is built, before it is merged (batchStatic) and before its people are added. It finds the meshes under root whose picture
   is grass ground (groundTex('grass'), every game's T.grass()), and grows grass on them only where, looking straight down, the grass ground is the
   topmost surface: so never on a path, road, yard, floor, rug, step or water laid over it, never under a roof or a table, and on slopes and hills at
   the ground's own height. Trees, bushes and plants (userData.veg) and see-through things do not hide the ground. Nothing in the place is moved.
   opts are grassField's (h, w, tint, vary, heads, flowers, seed, n), plus clear boxes in root's space, and area to limit where it looks.
   Mown grass (a stadium, an airfield, a lawn): h about 0.12 and flowers: 0. */
const _bb = new THREE.Box3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _mw = new THREE.Matrix4(), _mi = new THREE.Matrix4();
function under(o, root, f) { for (let a = o; a && a !== root.parent; a = a.parent) if (f(a)) return true; return false; }
/* the ground under the blades, in the ring where they grow, is shaded darker, as the shade at the foot of grass is: so the gaps between thin blades
   read as more grass, not as bare earth (owner, 17 December 2026: "the grass looked more fuller" in the reference video). Only the grass ground is
   shaded (a path or a floor is another ground and stays as it is). It keeps the ground's own
   hue (a dry farm stays dry), and fades back to the plain ground at the ring's edge, where the blades fade too. One small change to the ground's own
   material, made once: no extra draw call and no full-screen effect. */
export const UNDER = { shade: 0.5 };
/* whether grass was drawn last frame: the shade is only there while blades are */
const UG = { uUgOn: { value: 0 }, uUgR: { value: GRASS.R }, uUgK: { value: 1 - UNDER.shade } };
const UGF = { frame: -1, any: 0 };
function underFrame(rd) { const f = rd.info.render.frame; if (f !== UGF.frame) { UG.uUgOn.value = UGF.any; UGF.any = 0; UGF.frame = f; } }
export function shadeUnder(mat) {
  if (!mat || mat.userData.underGrass) return; mat.userData.underGrass = true;
  const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : null;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    Object.assign(sh.uniforms, UG);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUgW;').replace('#include <project_vertex>', '#include <project_vertex>\nvUgW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUgW; uniform float uUgOn, uUgR, uUgK;')
      .replace('#include <map_fragment>', `#include <map_fragment>
if (uUgOn > 0.5) diffuseColor.rgb *= 1.0 - uUgK * (1.0 - smoothstep(uUgR * 0.6, uUgR * 0.95, length(vUgW.xz - cameraPosition.xz)));`);
  };
  mat.customProgramCacheKey = () => (key ? key() : '') + '|under-grass';
  mat.needsUpdate = true;
}

export function grassOnGround(root, { area = null, clear = [], n = null, ...look } = {}) {
  if (!root || !root.isObject3D) return null;
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const isGrassMat = (m) => !!(m && m.map && m.map.userData && m.map.userData.groundKind === 'grass');
  const hidden = (o) => under(o, root, (a) => a !== root && !a.visible);   /* a place is often hidden while it is built: only what is hidden inside it counts */
  const grounds = [], tris = [], cols = [], covers = [];   /* tris: [ax, ay, az, bx, by, bz, cx, cy, cz, isGround] in root's space */
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position || hidden(o)) return;
    if (under(o, root, (a) => a.userData && (a.userData.grass || a.userData.veg || a.userData.floraPart || a.userData.leaves))) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const ground = mats.some(isGrassMat);
    if (!ground && mats.every((m) => !m || m.visible === false || m.colorWrite === false || (m.transparent && m.opacity < 0.6) || m.blending === THREE.AdditiveBlending)) return;   /* see-through: a shadow disc, a glow (a dirt yard laid at 85% still covers the grass) */
    const pos = o.geometry.attributes.position, idx = o.geometry.index, cnt = idx ? idx.count : pos.count;
    const inst = o.isInstancedMesh ? o.count : 1; if (cnt / 3 * inst > 400000) return;
    if (!ground && !o.isInstancedMesh) { _bb.setFromObject(o); _bb.applyMatrix4(inv); const fw = _bb.max.x - _bb.min.x, fd = _bb.max.z - _bb.min.z;
      if (_bb.max.y - _bb.min.y > 0.05 && fw * fd < 30 && fw < 8 && fd < 8) covers.push([_bb.min.x, _bb.min.z, _bb.max.x, _bb.max.z, _bb.min.y]); }   /* a thing standing on the ground, small enough that a look straight down at a cell's middle can miss it */
    if (ground) { grounds.push(o); const gm = mats.find(isGrassMat), b = gm.map.userData.base; if (b) cols.push(new THREE.Color().setRGB(b[0] / 255, b[1] / 255, b[2] / 255, THREE.SRGBColorSpace).multiply(gm.color || new THREE.Color(1, 1, 1))); }
    for (let q = 0; q < inst; q++) {
      _mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, _mi); _mw.multiply(_mi); } _mw.premultiply(inv);
      for (let t = 0; t + 2 < cnt; t += 3) {
        const ia = idx ? idx.getX(t) : t, ib = idx ? idx.getX(t + 1) : t + 1, ic = idx ? idx.getX(t + 2) : t + 2;
        _a.fromBufferAttribute(pos, ia).applyMatrix4(_mw); _b.fromBufferAttribute(pos, ib).applyMatrix4(_mw); _d.fromBufferAttribute(pos, ic).applyMatrix4(_mw);
        const ny = (_b.z - _a.z) * (_d.x - _a.x) - (_b.x - _a.x) * (_d.z - _a.z);   /* twice the triangle's area seen from above: a wall has none */
        if (Math.abs(ny) < 1e-6) continue;
        tris.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _d.x, _d.y, _d.z, ground ? 1 : 0);
      }
    }
  });
  if (!grounds.length) return null;
  /* where to look: the grass ground's own extent (within 250 m of the place's middle: a far backdrop is never walked on), or the area given */
  let A = area;
  if (!A) { const bb = new THREE.Box3(); for (let i = 0; i < tris.length; i += 10) if (tris[i + 9]) for (let v = 0; v < 9; v += 3) bb.expandByPoint(_a.set(tris[i + v], tris[i + v + 1], tris[i + v + 2]));
    A = [Math.max(-250, bb.min.x), Math.max(-250, bb.min.z), Math.min(250, bb.max.x), Math.min(250, bb.max.z)]; }
  if (A[2] - A[0] < 1 || A[3] - A[1] < 1) return null;
  /* the triangles in 2 m buckets, so a look down only tests the few near it */
  const B = 2, bx = Math.ceil((A[2] - A[0]) / B) + 1, bz = Math.ceil((A[3] - A[1]) / B) + 1, cells = new Map();
  for (let i = 0; i < tris.length; i += 10) {
    const x0 = Math.min(tris[i], tris[i + 3], tris[i + 6]), x1 = Math.max(tris[i], tris[i + 3], tris[i + 6]), z0 = Math.min(tris[i + 2], tris[i + 5], tris[i + 8]), z1 = Math.max(tris[i + 2], tris[i + 5], tris[i + 8]);
    if (x1 < A[0] || x0 > A[2] || z1 < A[1] || z0 > A[3]) continue;
    const i0 = Math.max(0, Math.floor((x0 - A[0]) / B)), i1 = Math.min(bx - 1, Math.floor((x1 - A[0]) / B)), j0 = Math.max(0, Math.floor((z0 - A[1]) / B)), j1 = Math.min(bz - 1, Math.floor((z1 - A[1]) / B));
    for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) { const key = j * bx + ii; let c = cells.get(key); if (!c) cells.set(key, (c = [])); c.push(i); }
  }
  /* looking straight down at (x, z): is the topmost surface grass ground, and how high is the ground there */
  const probe = (x, z) => {
    const c = cells.get(Math.floor((z - A[1]) / B) * bx + Math.floor((x - A[0]) / B)); if (!c) return [false, NaN];
    let top = -Infinity, topG = false, gy = -Infinity;
    for (const i of c) {
      const ax = tris[i], az = tris[i + 2], ex = tris[i + 3] - ax, ez = tris[i + 5] - az, fx = tris[i + 6] - ax, fz = tris[i + 8] - az, px = x - ax, pz = z - az;
      const den = ex * fz - fx * ez; if (Math.abs(den) < 1e-9) continue;
      const u = (px * fz - fx * pz) / den, v = (ex * pz - px * ez) / den; if (u < -1e-4 || v < -1e-4 || u + v > 1 + 1e-4) continue;
      const y = tris[i + 1] + u * (tris[i + 4] - tris[i + 1]) + v * (tris[i + 7] - tris[i + 1]), g = tris[i + 9] === 1;
      if (g) gy = Math.max(gy, y);
      if (y > top + (g ? 0.004 : -0.004)) { top = y; topG = g; }   /* a surface level with the grass, laid on it, wins over it */
    }
    return [topG, gy > -Infinity ? gy : NaN];
  };
  /* the blades take the ground's own colour (a dry farm's grass is dry), unless the game gives a tint; an array tint is a further shift on it */
  let tint = look.tint;
  if (tint == null || Array.isArray(tint)) {
    const c = cols.reduce((a, x) => a.add(x), new THREE.Color(0, 0, 0)).multiplyScalar(1 / Math.max(1, cols.length)), d = tintOf(0xb0cc88);
    const f = (k) => Math.min(1.8, Math.max(0.45, Math.pow(c[k] / Math.max(1e-4, GROUND_MEAN[k]), 0.8))) * d[k] / GREEN[k] * (tint ? tint['rgb'.indexOf(k)] : 1);
    tint = cols.length ? [f('r'), f('g'), f('b')] : tint || 0xb0cc88;
  }
  const W = A[2] - A[0], D = A[3] - A[1];
  /* only what stands on the ground covers it: its foot within 0.4 m of the ground under its middle (not a lamp hung high, not a roof) */
  const cover = covers.filter((c) => { const g = probe((c[0] + c[2]) / 2, (c[1] + c[3]) / 2)[1]; return Number.isFinite(g) && c[4] < g + 0.4; }).map((c) => c.slice(0, 4));
  const m = grassField(root, A, n == null ? W * D * 0.4 : n, { clear, cover, probe, ...look, tint, y: 0 });
  if (m.userData.grassOpen >= 2) for (const g of grounds) for (const gm of (Array.isArray(g.material) ? g.material : [g.material])) if (isGrassMat(gm)) shadeUnder(gm);
  if (m.userData.grassOpen < 2) { m.removeFromParent(); for (const f of FIELDS) if (f.m === m) FIELDS.delete(f); return null; }   /* every bit of the grass ground is covered */
  return m;
}
