/* engine/hills.js: wooded hills for every game (owner, 28 November 2026: "the square trees and red trees have to go and the mountain piles in some shots").
   The "piles" were rings of separate green half balls set down on flat ground (each game's own hillRing(), the cockpit hills of the Mad Master game and
   Morant Bay). A real range is one connected body: summits joined by saddles, spurs running down, a lumpy cover of tree crowns. So:

     hillRange({ radius, depth, height, seed, tone, shape, gaps, gapWidth, tile })
         one connected range round the place, as one mesh. radius: how far off its crest runs. depth: how wide the range is, foot to foot. height: its
         highest summits. tone: [r, g, b] the forest's colour (multiplied into the canopy picture). shape(x, z): optional, takes the unit direction from
         the middle and gives 0 to 1: the range sinks to nothing at 0 (the sea side of a place). gaps: directions (radians, atan2(z, x)) kept open,
         such as a road running out. Returns a THREE.Mesh named "terrain".
     hillRing(radius, count, hMax, { seed, base })      the old call every game used, now a hillRange (count is no longer needed)
     woodedHill(r, h, seed, { tone })                     one hill standing alone: an uneven foot, a summit off the middle, a shoulder, spurs

   The cover is a photograph of leaves (the canopy picture in shared/textures/tex_flora.js, made by tools/flora/make-tex.py from the same CC0 leaf scans
   as the trees), laid in metres and tinted by vertex colours: lighter on the tops, darker in the folds. Far ridges that fade into the haze are a
   different thing: engine/ridges.js. Each range is 1,500 to 3,000 triangles and one draw. */
import * as THREE from 'three';
import { vnoise, fbm } from './ridges.js';
import { floraTex } from './flora.js';

const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
let _mat = null;
export function hillMat() {
  if (_mat) return _mat; const map = floraTex('canopy');
  _mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 1, metalness: 0 }); _mat.name = 'wooded hill'; _mat.userData.noGrain = _mat.userData.noSurface = true; return _mat;
}
/* colour a hill: the canopy picture's own mean is about [0.12, 0.2, 0.06] in linear light; tone is the colour the game asked for, so the vertex colour
   is tone over that mean, shaded by height (tops catch the light), by a slow patchwork of lighter and darker woods, and by the folds between spurs */
const MEAN = [0.12, 0.2, 0.065];
function shadeHill(geo, tone, hMax, seed, fold) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = clamp(y / (hMax || 1), 0, 1), patch = 0.82 + 0.36 * fbm(x * 0.035 + 7, z * 0.035 + 3, 3, seed + 5), k = 0.8 * (0.62 + 0.5 * up) * patch * (fold ? fold[i] : 1);   /* faces look up now and take the full sun: kept dark enough to read as forest */
    for (let j = 0; j < 3; j++) col[i * 3 + j] = clamp(tone[j] / MEAN[j], 0.2, 6) * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

export function hillRange({ radius = 150, depth = 110, height = 50, seed = 3, tone = [0.2, 0.42, 0.22], shape = null, gaps = [], gapWidth = 0.2, tile = 34, segments = 0, y = -1.5, sink = -6 } = {}) {   /* sink: how far below its place the hidden part of the ring (a gap, or where shape is 0) is drawn: deeper where the sea lies far below */
  const N = segments || clamp(Math.round(radius * 0.9), 96, 220), M = 9, pos = new Float32Array((N + 1) * (M + 1) * 3), uv = new Float32Array((N + 1) * (M + 1) * 2), fold = new Float32Array((N + 1) * (M + 1)), idx = [];
  const open = (a) => { let k = 1; for (const g of gaps) { const d = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))); k = Math.min(k, sm((d - gapWidth * 0.5) / gapWidth)); } return k; };
  for (let i = 0; i <= N; i++) {
    const a = (i % N) / N * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
    /* the crest's height along the range: broad swells, with rounded summits standing out of them, and low saddles between */
    const swell = fbm(cx * 1.7 + 11, sz * 1.7 + 5, 3, seed), peaks = 1 - Math.abs(2 * vnoise(cx * 4.3 + 2, sz * 4.3 + 9, seed + 13) - 1), knobs = vnoise(cx * 11 + 4, sz * 11 + 1, seed + 29);
    const keep = (shape ? clamp(shape(cx, sz), 0, 1) : 1) * open(a), crest = height * (0.3 + 0.42 * swell + 0.3 * peaks * peaks + 0.1 * knobs) * keep;
    const wob = (fbm(cx * 3.1 + 1, sz * 3.1 + 8, 2, seed + 41) - 0.5) * depth * 0.5, spur = vnoise(cx * 17 + 6, sz * 17 + 2, seed + 53);   /* the range wanders nearer and farther; spurs run down its near side */
    for (let j = 0; j <= M; j++) {
      const t = j / M, q = i * (M + 1) + j, rad = radius + wob + (t - 0.42) * depth * (0.85 + 0.3 * spur * (t < 0.42 ? 1 : 0.3));
      const prof = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.8), x = cx * rad, z = sz * rad;
      const lump = (fbm(x * 0.05, z * 0.05, 3, seed + 67) - 0.5) * height * 0.22 * prof, rib = (spur - 0.5) * height * 0.16 * prof * (1 - prof) * 4;   /* crowns and hollows on the slopes */
      pos[q * 3] = x; pos[q * 3 + 1] = keep <= 0.001 ? sink : crest * prof + (lump + rib) * keep - (1 - keep) * 4; pos[q * 3 + 2] = z;
      uv[q * 2] = (i / N) * Math.PI * 2 * radius / tile; uv[q * 2 + 1] = (rad + pos[q * 3 + 1]) / tile; fold[q] = 0.86 + 0.28 * spur;   /* the picture runs along the range and up its slopes, so it never smears down a steep side */
      if (i < N && j < M) idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2);   /* wound so each face looks up and out (it looked down: the near slopes were culled) */
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  /* the first and last columns are the same place: give them the same normal so no seam shows */
  geo.computeVertexNormals(); const nr = geo.attributes.normal; for (let j = 0; j <= M; j++) { const a = j, b = N * (M + 1) + j, nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1; nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l); }
  shadeHill(geo, tone, height, seed, fold);
  const m = new THREE.Mesh(geo, hillMat()); m.position.y = y; m.name = 'terrain'; m.userData.soft = true; m.userData.noBatch = true; m.userData.hills = true; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
  return m;
}
/* the call every game made: a ring of `count` half balls up to hMax high, centred `radius` away. The same place in the world, as one wooded range. */
export function hillRing(radius = 150, count = 18, hMax = 60, { seed = 3, base = [0.2, 0.42, 0.22], shape = null, gaps = [] } = {}) {
  return hillRange({ radius: radius + 20, depth: Math.min(170, radius * 0.9), height: hMax * 0.95, seed: seed * 7 + 1, tone: base, shape, gaps });
}

/* one hill standing alone. r: its foot's radius. h: its height. */
export function woodedHill(r = 30, h = 26, seed = 1, { tone = [0.27, 0.36, 0.19], tile = 26, flat = 0 } = {}) {   /* flat: the radius in metres of a level top in the middle, for something that stands on the hill (a castle); the hill's userData.top is its height */
  h = Math.min(h, r * 0.42);   /* never a steep pile: a hill standing alone is broad and low, with a soft foot */
  const rr = rngOf(seed * 131 + 7), N = 40, M = 12, pos = new Float32Array((N + 1) * (M + 1) * 3 + 3), uv = new Float32Array((N + 1) * (M + 1) * 2 + 2), fold = new Float32Array((N + 1) * (M + 1) + 1), idx = [];
  let p1 = rr() * 6.28, p2 = rr() * 6.28, long = 0.75 + rr() * 0.6, turn = rr() * 3.14, ox = (rr() - 0.5) * 0.36, oz = (rr() - 0.5) * 0.36, sa = rr() * 6.28, sd = 0.42 + rr() * 0.2, sh = 0.45 + rr() * 0.3;
  const fr = flat > 0 ? Math.min(0.6, flat / r) : 0; if (fr) { long = 1; ox = oz = 0; sh = 0; }   /* a level top: the summit in the middle, round, no shoulder (a castle hung off the edge of the dome: owner, 29 November 2026) */   /* the summit sits off the middle; a shoulder stands to one side */
  for (let i = 0; i <= N; i++) {
    const a = (i % N) / N * Math.PI * 2, ca = Math.cos(a), sn = Math.sin(a), foot = 1 + 0.2 * Math.sin(a * 2 + p1) + 0.13 * Math.sin(a * 3 + p2) + 0.08 * Math.sin(a * 7 + p1 * 2) + 0.05 * Math.sin(a * 13 + p2), spur = vnoise(ca * 3.2 + p1, sn * 3.2 + p2, seed + 3);
    for (let j = 0; j <= M; j++) {
      const t = j / M, q = i * (M + 1) + j, rho = 1 - t, ux = ca * rho * foot, uz = sn * rho * foot;   /* j = 0 is the foot, j = M the middle */
      const d0 = Math.hypot(ux - ox, uz - oz), dd = fr ? Math.max(0, (d0 - fr) / (1 - fr)) : d0, main = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, dd / (1 + Math.hypot(ox, oz) * 0.6)), 1.7)), 0.85), onTop = fr ? sm((d0 - fr) / 0.12) : 1;
      const d1 = Math.hypot(ux - Math.cos(sa) * sd, uz - Math.sin(sa) * sd), side = sh * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, d1 / 0.5), 2)), 1.2);
      const edge = sm(t * 1.7), lumps = (fbm(ux * 2.6 + p1, uz * 2.6 + p2, 3, seed + 9) - 0.5) * 0.2 * edge * onTop, ribs = (spur - 0.5) * 0.22 * edge * (1 - main) * onTop;
      const yy = Math.max(main, side * (0.6 + 0.4 * main) + main * 0.35) * edge + lumps + ribs;
      const x0 = ux * r * long, z0 = uz * r, x = x0 * Math.cos(turn) - z0 * Math.sin(turn), z = x0 * Math.sin(turn) + z0 * Math.cos(turn);
      pos[q * 3] = x; pos[q * 3 + 1] = Math.max(0, yy) * h - 0.6 * (1 - edge); pos[q * 3 + 2] = z; uv[q * 2] = x / tile; uv[q * 2 + 1] = z / tile; fold[q] = 0.84 + 0.3 * spur;   /* laid flat from above: a lone hill is never steeper than 0.42, so it does not smear */
      if (i < N && j < M) idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);   /* wound so each face looks up and out */
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, (N + 1) * (M + 1) * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv.subarray(0, (N + 1) * (M + 1) * 2), 2)); geo.setIndex(idx);
  geo.computeVertexNormals(); const nr = geo.attributes.normal; for (let j = 0; j <= M; j++) { const a = j, b = N * (M + 1) + j, nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1; nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l); }
  shadeHill(geo, tone, h, seed, fold);
  const m = new THREE.Mesh(geo, hillMat()); m.name = 'terrain'; m.userData.soft = true; m.userData.hills = true; m.castShadow = false; m.receiveShadow = true; m.userData.top = h;   /* a hill is ground: trees and rocks on its slopes stand into it (engine/audit.js auditOverlap) */
  return m;
}

/* farHaze(root, color, haze): scenery set beyond the place's fog (a far shore, a town across a harbour, a range of hills) is drawn outside the
   fog and given a fixed haze instead, so it reads as far and pale but still shows. Without it a game's fog (Selassie's ends at 280 m) turns
   everything past its far edge into one flat sheet of the fog colour, and a town the words name cannot be seen (12 December 2026). Each
   material is copied once, fog switched off, its colour scaled by 1 - haze and the haze colour added as glow, which is a blend toward the
   haze colour in any light. */
export function farHaze(root, color, haze = 0.4) {
  const c = new THREE.Color(color), done = new Map();
  const one = (m) => {
    if (!m || m.fog === false) return m;
    if (done.has(m)) return done.get(m);
    const n = m.clone(); n.fog = false;
    if (n.color) n.color.multiplyScalar(1 - haze);
    if (n.emissive) n.emissive.copy(c).multiplyScalar(haze);
    done.set(m, n); return n;
  };
  root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
  return root;
}
