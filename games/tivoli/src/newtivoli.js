/* games/tivoli/src/newtivoli.js: the place for chapter 2, the new Tivoli Gardens in the 1960s, through Ivy's memory.
   What is sourced (docs/games/tivoli.md, Research, "Tivoli Gardens was built in the 1960s"): new homes were built where Back-o-Wall had stood, by the Ministry of Housing,
   and the West Kingston Trust paid for a clinic, a creche, schools and a community centre (with drama, singing and a steel band).
   What is NOT sourced: how the 1960s estate looked. This is a GENERAL PICTURE (new blocks of flats round open courts, paths, young trees, a community centre and a clinic),
   not a copy of the real streets, and the journal says so. Metres. The courtyard runs along x; the community centre is at the east end (+x), the clinic at the west end. */
import { grassOnGround } from '../../../engine/grass.js';
import * as THREE from 'three';
import * as TX from './textures.js';
import { bake } from './bake.js';
import { hillRange } from '../../../engine/hills.js';
import { mangoTree as floraMango, tree as floraTree, palm as floraPalm, leafify, leafCrownGeo, leafMat } from '../../../engine/flora.js';
import { addSky } from './sky.js';
import { clothesLine, garment, LAUNDRY_COLOURS, bundle, tinTrunk } from '../../../engine/laundry.js';   /* washing that looks like washing */
import { makeDoor } from '../../../engine/door.js';
import { placeProp } from '../../../engine/propmodels.js';

const rngOf = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const M = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const W = (map, tile, r = 0.95, bright = 1.15) => { const m = new THREE.MeshStandardMaterial({ map, roughness: r }); m.color.setScalar(bright); m.userData.tile = tile; return m; };

export function buildNewTivoli(opts = {}) {
  const year = opts.year || 1965, old = year >= 1980 && year < 2016;   /* the same courtyard in later chapters: about 1980 (chapter 3) and 2010 (6) with older paint; 2016 (7) and today (8) are cared-for paint, grown trees and murals today.
     The walls of 2016 and today are never shown stained or cracked (owner, 22 November 2026: "in modern tivoli today, dont make the buildings look so weathered, the residents may find that offensive"; "fix 2016 as well") */
  const rnd = rngOf(19650101), g = new THREE.Group(), walls = [], green = [], warm = [];   /* green, warm: clumps for the flower beds' bushes (one mesh each, below) */
  const solids = [], SO = (kind, name, x0, x1, z0, z1, y0, y1) => solids.push({ kind, name, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1 });
  const X = {
    grass: W(TX.grass(), TX.TILE.grass), paving: W(TX.paving(), TX.TILE.paving, 0.95, 1.2),
    cream: old ? W(TX.stucco(0xe2d4b0, 61), TX.TILE.stucco, 0.95, 1.15) : W(TX.fresh(0xeee0bc, 61), TX.TILE.stucco, 0.9, 1.05), green: old ? W(TX.stucco(0xbccca8, 62), TX.TILE.stucco, 0.95, 1.15) : W(TX.fresh(0xc8dcb6, 62), TX.TILE.stucco, 0.9, 1.05), blue: old ? W(TX.stucco(0xb4c6d0, 63), TX.TILE.stucco, 0.95, 1.15) : W(TX.fresh(0xc0d6e2, 63), TX.TILE.stucco, 0.9, 1.05),
    white: old ? W(TX.stucco(0xe8e4d8, 64), TX.TILE.stucco, 0.95, 1.15) : W(TX.fresh(0xf4f0e6, 64), TX.TILE.stucco, 0.9, 1.05), band: M(0xfaf8f0, 0.8), pipe: M(0x8a8a84, 0.5, 0.3), bed: M(0x6a5038, 1), croton: [M(0xc8502a), M(0xd8b030), M(0x3e7e3a)], lamp: new THREE.MeshStandardMaterial({ color: 0xf4f0dc, emissive: 0x3a3a30 }), roofc: W(TX.stucco(0x9a9a94, 65), TX.TILE.stucco), plinth: W(TX.block(0xb4b0a4, 66), TX.TILE.block),
    frame: M(0xf0ece2), win: M(0x3a4650, 0.5), slat: M(0x9aaab4, 0.35, 0.1), rail: M(0x2e3a44, 0.6, 0.3), door: M(0x6a4a30), kerb: M(0xc0bcb0),
    trunk: M(0x5d4a35), leaf1: M(0x5a8a40), leaf2: M(0x6c9a48), leaf3: M(0x4a7a3a), hill: M(0x5d7a5a, 1), bench: M(0x7a5a3a), post: M(0x5a5a5a, 0.6, 0.4), rope: M(0x2a2a2a),
    cloth: [M(0xd04a3a), M(0x3a6ac0), M(0xf0ece0), M(0xe0c030)], tank: M(0x20262a, 0.5, 0.3),
  };
  const door = (o, x, z, ry) => { const d = makeDoor(o); d.position.set(x, 0.05, z); d.rotation.y = ry; g.add(d); return d; };   /* engine/door.js: framed, panelled, with a handle */
  const box = (mat, w, h, d, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.rotation.y = ry; g.add(m); return m; };
  const cyl = (mat, r, h, x, y, z, seg = 10, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
  const wall = (x0, z0, x1, z1) => walls.push([x0, z0, x1, z1]);
  const sign = (text, w, x, y, z, ry, bg = 0xf0ece2) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.8), new THREE.MeshStandardMaterial({ map: TX.sign(text, bg, '#1d3a5a'), roughness: 0.7 })); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); };

  /* ground: grass, with paved paths along the courtyard and to each door */
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), X.grass); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; g.add(grass);
  box(X.paving, 78, 0.06, 3.2, 0, 0, 0); box(X.paving, 3.2, 0.06, 15, 0, 0, 0);                                           /* the main path, east to west, and one across */
  for (const sz of [-1, 1]) box(X.kerb, 78, 0.1, 0.14, 0, 0, sz * 1.67);

  /* blocks of flats: three storeys, open balconies with rails, louvred windows, a door at the foot of the stair. facing +1: the front is on +z. */
  function block(x, z, w, d, mat, facing) {
    const floors = 3, h = floors * 3, fz = z + facing * (d / 2 + 0.02), cols = Math.floor(w / 3);
    box(mat, w, h, d, x, 0, z); box(X.plinth, w + 0.05, 0.6, d + 0.05, x, 0, z); box(X.roofc, w + 0.3, 0.25, d + 0.3, x, h, z);
    for (let f = 1; f < floors; f++) box(X.band, w + 0.06, 0.18, d + 0.06, x, f * 3 - 0.2, z);   /* a white band at each floor */
    { const n = 1 + ((x * 3 + z * 7 + w) % 2 > 0.9 ? 1 : 0); for (let t = 0; t < n; t++) { const tx = x - w / 4 + t * (w / 2), tz = z - facing * (d / 4); cyl(X.tank, 0.62, 1.05, tx, h + 0.25, tz, 12); box(X.pipe, 0.5, 0.25, 0.5, tx, h + 0.25, tz); } }   /* black roof water tanks on a stand (Kingston roofs have them: street.js too); no dishes in this game */
    for (const sx of [-1, 1]) box(X.pipe, 0.1, h, 0.1, x + sx * (w / 2 - 0.25), 0, fz + facing * 0.06);   /* downpipes at the corners */
    for (let k = 0; k < Math.floor(w / 2.2); k++) { const bx = x - w / 2 + 1.1 + k * 2.2; if (Math.abs(bx - x) < 1.3) continue; box(X.bed, 1.8, 0.25, 0.7, bx, 0, fz + facing * 0.37);
      for (let p = 0; p < 3; p++) green.push([bx - 0.55 + p * 0.55, 0.52 + (p % 2) * 0.08, fz + facing * (0.3 + (p % 2) * 0.1), 0.3 + rnd() * 0.08, 0.9]);   /* a flower bed along the front: bush crowns made of leaf cards (engine/flora.js), not coloured balls */
      for (let p = 0; p < 2; p++) warm.push([bx - 0.3 + p * 0.65, 0.5, fz + facing * 0.4, 0.2 + rnd() * 0.05, 0.9]); }   /* and crotons, in warm colours */
    for (let f = 0; f < floors; f++) {
      const y0 = f * 3;
      if (f) { box(X.frame, w, 0.16, 1.3, x, y0 - 0.08, fz + facing * 0.65); box(X.rail, w, 0.05, 0.05, x, y0 + 0.9, fz + facing * 1.26); for (let b = 0; b <= w / 1.5; b++) box(X.rail, 0.04, 0.9, 0.04, x - w / 2 + 0.05 + b * 1.5, y0, fz + facing * 1.26); }
      for (let c = 0; c < cols; c++) {
        const wx = x - w / 2 + (c + 0.5) * (w / cols), wy = y0 + 1.0;
        box(X.frame, 1.4, 1.5, 0.08, wx, wy - 0.1, fz); box(X.win, 1.2, 1.3, 0.1, wx, wy, fz + facing * 0.01);
        for (let s = 0; s < 4; s++) box(X.slat, 1.15, 0.05, 0.05, wx, wy + 0.15 + s * 0.28, fz + facing * 0.07);
        if (f && rnd() < 0.25) for (let k = 0; k < 3; k++) { const c = (rnd() * 4) | 0, gm = garment(['shirt', 'towel', 'trousers'][k], LAUNDRY_COLOURS[c], c * 5 + k); gm.position.set(wx - 0.6 + k * 0.6, y0 + 0.88, fz + facing * 1.29); g.add(gm); }   /* washing on the balcony rail */
      }
    }
    door({ w: 1.0, h: 2.15, kind: 'flush', color: 0x6a4a30, frame: 0xf0ece2, handle: 'lever' }, x, z + facing * d / 2, facing > 0 ? 0 : Math.PI);   /* the door at the foot of a block's stair: a plain flush timber door (a stand-in: docs/games/tivoli.md) */
    { const zEnd = facing > 0 ? -1.6 : 1.6, len = Math.abs(zEnd - fz); box(X.paving, 1.6, 0.05, len, x, 0, (zEnd + fz) / 2); }   /* a paved path from the door to the main path */
    SO('building', 'block@' + x + ',' + z, x - w / 2 - 0.15, x + w / 2 + 0.15, z - d / 2 - 0.15, z + d / 2 + 0.15, 0, h + 0.3); SO('building', 'balconies@' + x + ',' + z, x - w / 2, x + w / 2, facing > 0 ? z + d / 2 : z - d / 2 - 1.35, facing > 0 ? z + d / 2 + 1.35 : z - d / 2, 2.8, h);
    wall(x - w / 2 - 0.3, z - d / 2 - 0.3, x + w / 2 + 0.3, z + d / 2 + 0.3);
  }
  /* north row faces the courtyard (south, +z); south row faces north (-z); a gap in the middle for the cross path */
  block(-24, -13, 16, 8, X.cream, 1); block(-6, -13, 14, 8, X.green, 1); block(12, -13, 16, 8, X.blue, 1);
  block(-24, 13, 16, 8, X.green, -1); block(-6, 13, 8, 8, X.blue, -1); block(12, 13, 16, 8, X.cream, -1);

  /* the community centre at the east end: a wide hall with a flat roof, open louvres, a covered porch on posts, and a sign. The door faces west (-x). */
  const cx = 38, cw = 10, cd = 16;
  box(X.white, cw, 5.4, cd, cx, 0, 0); box(X.plinth, cw + 0.05, 0.6, cd + 0.05, cx, 0, 0); box(X.roofc, cw + 0.6, 0.3, cd + 0.6, cx, 5.4, 0); box(X.band, cw + 0.06, 0.2, cd + 0.06, cx, 3.6, 0);
  const fx = cx - cw / 2 - 0.02; door({ w: 2.0, h: 2.4, kind: 'louvre', leaves: 2, color: 0x6a5038, frame: 0xf0ece2, handle: 'pull' }, cx - cw / 2, 0, -Math.PI / 2);   /* a public hall: a wide pair of louvred timber doors that let the air through, matching its open louvres (a stand-in: docs/games/tivoli.md) */
  for (const zz of [-5.5, -3, 3, 5.5]) { box(X.frame, 0.08, 1.6, 1.8, fx, 1.2, zz); for (let s = 0; s < 5; s++) box(X.slat, 0.06, 0.05, 1.7, fx - 0.04, 1.35 + s * 0.28, zz); }
  box(X.roofc, 2.4, 0.2, 6, fx - 1.2, 3.2, 0); for (const zz of [-2.85, 2.85]) box(X.frame, 0.22, 3.2, 0.22, fx - 2.25, 0, zz);   /* the porch roof on two posts */
  sign('COMMUNITY CENTRE', 6.4, fx - 0.01, 4.55, 0, -Math.PI / 2);
  SO('building', 'centre', cx - cw / 2 - 0.3, cx + cw / 2 + 0.3, -cd / 2 - 0.3, cd / 2 + 0.3, 0, 5.7); SO('building', 'porch', fx - 2.45, fx, -3, 3, 3.2, 3.45);
  for (const zz of [-2.85, 2.85]) SO('post', 'porchpost', fx - 2.36, fx - 2.14, zz - 0.11, zz + 0.11, 0, 3.2);
  wall(cx - cw / 2 - 0.3, -cd / 2 - 0.3, cx + cw / 2 + 0.3, cd / 2 + 0.3); for (const zz of [-2.85, 2.85]) wall(fx - 2.5, zz - 0.25, fx - 2.0, zz + 0.25);

  /* the clinic at the west end: a smaller building with a sign. The door faces east (+x). */
  const kx = -40, kw = 7, kd = 10;
  box(X.white, kw, 3.6, kd, kx, 0, 0); box(X.plinth, kw + 0.05, 0.6, kd + 0.05, kx, 0, 0); box(X.roofc, kw + 0.5, 0.25, kd + 0.5, kx, 3.6, 0);
  const kf = kx + kw / 2 + 0.02; door({ w: 0.95, h: 2.1, kind: 'glazed', leaves: 1, color: 0xe8e4da, frame: 0xd8d4ca, glass: 0x34424c, metal: 0x9a9a96, handle: 'lever', step: 0.12 }, kx + kw / 2, 0, Math.PI / 2);   /* a clinic: one white half-glazed door, so staff can see who is waiting, up one step (a stand-in: docs/games/tivoli.md) */ for (const zz of [-3, 3]) { box(X.frame, 0.08, 1.4, 1.6, kf, 1.1, zz); box(X.win, 0.1, 1.2, 1.4, kf + 0.01, 1.2, zz); }
  sign('CLINIC', 3, kf + 0.01, 2.9, 0, Math.PI / 2);
  SO('building', 'clinic', kx - kw / 2 - 0.25, kx + kw / 2 + 0.25, -kd / 2 - 0.25, kd / 2 + 0.25, 0, 3.9); wall(kx - kw / 2 - 0.3, -kd / 2 - 0.3, kx + kw / 2 + 0.3, kd / 2 + 0.3);

  /* young trees in the courtyard (the estate is new) and benches, with a washing line between two posts by the south row */
  const tree = (x, z, s) => { const t = floraTree(4.1 * s, Math.round(Math.abs(x * 7 + z * 3)) + 1, 0, { spread: 0.8 }); t.position.set(x, 0, z); g.add(t); green.push([x + 0.9 * s, 0.38, z + 0.7 * s, 0.45 * s, 0.8], [x - 0.8 * s, 0.34, z - 0.9 * s, 0.4 * s, 0.8]);   /* shrubs at its foot */
    wall(x - 0.3, z - 0.3, x + 0.3, z + 0.3); SO('tree', 'tree@' + x + ',' + z, x - 1.8 * s, x + 1.8 * s, z - 1.6 * s, z + 1.6 * s, 1.6 * s, 4.4 * s); SO('tree', 'trunk@' + x + ',' + z, x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0, 2.4 * s); };
  for (const [x, z, s] of [[-28, -5.5, 1], [-17, 5.5, 0.9], [-12, -5.6, 1], [6, 5.6, 1.1], [18, -5.5, 0.9], [24, 5.6, 1]]) tree(x, z, year >= 2010 ? Math.min(s * 1.3, 1.25) : old ? s * 1.15 : s);   /* young trees in the 1960s, grown by 2010 */

  /* coconut and royal palms at the two ends of the courtyard, a mango by the benches: more kinds than one young tree, as a Kingston estate has (engine/flora.js; sizes are real: a palm 7 to 10 m) */
  const palmAt = (x, z, h, seed) => { const t = floraPalm(h, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.3, z - 0.3, x + 0.3, z + 0.3); SO('tree', 'trunk@' + x + ',' + z, x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0, 3.0); SO('tree', 'palm@' + x + ',' + z, x - 1.6, x + 1.6, z - 1.6, z + 1.6, 4.0, h); };
  for (const [x, z, h, sd] of year >= 2010 ? [[-34, -6.8, 9, 3], [-34, 6.8, 8, 4]] : [[-34, -6.8, 6.5, 3], [-34, 6.8, 6, 4]]) palmAt(x, z, h, sd);  const bench = (x, z) => { box(X.bench, 1.8, 0.08, 0.45, x, 0.37, z); for (const dx of [-0.75, 0.75]) box(X.bench, 0.08, 0.37, 0.4, x + dx, 0, z);   /* seat 45 cm high, as a park bench is (at 50 cm older people's feet hung off the ground) */ wall(x - 1, z - 0.3, x + 1, z + 0.3); SO('prop', 'bench@' + x, x - 0.95, x + 0.95, z - 0.25, z + 0.25, 0, 0.45); };
  bench(-20, -3.4); bench(2, 3.4); bench(20, -3.4);
  clothesLine(g, { x: -30, z: 6.5, length: 8, along: 'x', height: 2.2, sag: 0.14, wires: 1, bar: 0.3, hang: [0], seed: 41 });
  SO('prop', 'line', -30.1, -21.9, 6.4, 6.6, 1.3, 2.2); wall(-30.2, 6.3, -29.8, 6.7); wall(-22.2, 6.3, -21.8, 6.7);

  /* lamp posts along the main path: a pole, an arm and a lamp under it */
  for (const lx of [-34, -16, 4, 22]) { cyl(X.post, 0.07, 4.2, lx, 0, -2.1, 8); box(X.post, 0.06, 0.06, 0.9, lx, 4.1, -1.7); box(X.lamp, 0.3, 0.14, 0.4, lx, 3.96, -1.35); wall(lx - 0.25, -2.35, lx + 0.25, -1.85); SO('post', 'lamp@' + lx, lx - 0.1, lx + 0.1, -2.2, -2.0, 0, 4.2); }

  /* murals, today only: on the end walls of the two north blocks that face each other across the gap, and on both long sides of the community centre (our own designs) */
  if (year >= 2022) {
    const wall2 = (kind, w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: TX.mural(kind), roughness: 0.85 })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
    wall2('sunrise', 7, 7, 1 + 0.03, 4.6, -13, Math.PI / 2); wall2('bloom', 7, 7, 4 - 0.03, 4.6, -13, -Math.PI / 2);
    for (const [k, dx, sz] of [['play', -2.4, 1], ['bloom', 2.4, 1], ['sunrise', -2.4, -1], ['play', 2.4, -1]]) wall2(k, 4.4, 4.4, cx + dx, 2.8, sz * (cd / 2 + 0.07), sz > 0 ? 0 : Math.PI);   /* two square panels on each 10 m end of the hall, 7 cm off the wall (in front of the white band) */
  }

  /* a low block wall round the estate: the edge you cannot pass */
  const edge = (x0, z0, x1, z1) => { const w = Math.abs(x1 - x0) || 0.3, d = Math.abs(z1 - z0) || 0.3; box(X.plinth, w, 1.0, d, (x0 + x1) / 2, 0, (z0 + z1) / 2); wall(Math.min(x0, x1) - 0.3, Math.min(z0, z1) - 0.3, Math.max(x0, x1) + 0.3, Math.max(z0, z1) + 0.3); };
  edge(-46, -20, 46, -20); edge(-46, 20, 46, 20); edge(-46, -20, -46, 20); edge(46, -20, 46, 20);
  g.add(hillRange({ radius: 205, depth: 120, height: 46, seed: 23, tone: [0.13, 0.2, 0.12], shape: (x, z) => Math.max((0.3 - z) * 4, (-x - 0.5) * 4), y: -2 }));   /* the hills round Kingston as one hazy range (engine/hills.js); they were green cones */

  /* moving day (chapter 2 only; owner, 29 November 2026): the estate is still being finished. Timber scaffolding on the front of the west north block,
     a concrete mixer, a sand pile, cement bags, a wheelbarrow and a stack of planks by it; Ivy and her gran's handcart by the main path with their trunk
     and bundle. The mixer, sand, bags, barrow and cart are real models (engine/propmodels.js, CC BY, credited); the scaffolding is built here. */
  if (opts.moving) {
    const pole = M(0x7a6244, 0.95), plank = M(0x9a7a52, 0.95), fz = -13 + 4.02 + 1.6;   /* outside the balconies (they reach z -7.7) */
    for (let px = -24; px <= -17.5 + 0.01; px += 2.17) for (const dz of [0, 1.0]) cyl(pole, 0.05, 9.6, px, 0, fz + dz, 6);
    for (let f = 1; f <= 3; f++) { box(plank, 6.9, 0.05, 1.2, -20.75, f * 3 - 0.2, fz + 0.5); for (const dz of [0, 1.0]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6.9, 6), pole); r.rotation.z = Math.PI / 2; r.position.set(-20.75, f * 3 + 0.8, fz + dz); g.add(r); } }
    for (const dz of [0, 1.0]) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 7.4, 6), pole); br.rotation.z = Math.atan2(6.9, 9) ; br.position.set(-20.75, 4.6, fz + dz + 0.04); g.add(br); }   /* a diagonal brace */
    SO('building', 'scaffold', -24.1, -17.4, fz - 0.1, fz + 1.1, 0, 9.6); wall(-24.3, fz - 0.3, -17.2, fz + 1.3);
    const prop = (key, x, z, ry, w, d) => { placeProp(g, key, x, z, ry); SO('prop', key, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, 1.6); wall(x - w / 2 - 0.2, z - d / 2 - 0.2, x + w / 2 + 0.2, z + d / 2 + 0.2); };
    prop('mixer', -22.5, -4.6, 0.3, 1.8, 1.2); prop('sand', -15, -6.2, 0, 3.2, 3.2); prop('bags', -19, -5.2, 0.2, 1.4, 1.3); prop('barrow', -24.6, -5.2, 2.2, 1.5, 0.6);
    for (let k = 0; k < 5; k++) box(plank, 2.4, 0.05, 0.22, -26.2, k * 0.055, -3.0 + (k % 2) * 0.03, 0.05 * (k % 2)); SO('prop', 'planks', -27.4, -25.0, -3.2, -2.8, 0, 0.3); wall(-27.6, -3.4, -24.8, -2.6);   /* in the open (by the bags they closed off a pocket of ground) */
    prop('handcart', -1.9, -3.7, 0.25, 2.4, 1.5);
    const tt = tinTrunk(); tt.position.set(-0.2, 0, -4.6); tt.rotation.y = 0.3; g.add(tt); const bn = bundle(0xc84a3a, 5); bn.position.set(0.6, 0, -3.9); bn.rotation.y = -0.4; g.add(bn);   /* their tin trunk and a bundle tied in cloth */
    SO('prop', 'trunk', -0.6, 0.2, -4.9, -4.3, 0, 0.42); SO('prop', 'bundle', 0.25, 0.95, -4.2, -3.6, 0, 0.42); wall(-0.8, -5.0, 1.1, -3.4);
  }

  const npcs = opts.cast || [
    { id: 'ivy', name: 'Ivy', look: 'ivyGirl', x: -4.5, z: -2.6, ry: 0.4, anim: 'Idle' },
    { id: 'pearl', name: 'Miss Pearl', look: 'pearl', x: 12, z: 7.6, ry: Math.PI, anim: 'Idle' },
    { id: 'clarke', name: 'Mr Clarke', look: 'clarke', x: 29.2, z: 3.8, ry: -Math.PI / 2, anim: 'Idle' },
  ];
  for (const n of npcs) SO('person', n.id, n.x - 0.3, n.x + 0.3, n.z - 0.3, n.z + 0.3, 0, 1.7);
  const f0 = npcs[0], start = { x: f0.x - 3.5, z: 1.2, yaw: Math.atan2(-3.5, -(f0.z - 1.2)) };   /* facing the first person in the cast */
  SO('person', 'start', start.x - 0.3, start.x + 0.3, start.z - 0.3, start.z + 0.3, 0, 1.7);

  /* the flower beds' bushes and the shrubs at the trees' feet: one mesh of leaf cards for the green ones and one for the crotons (engine/flora.js leafCrownGeo), so every bed costs no extra draw */
  { const m1 = new THREE.Mesh(leafCrownGeo(green, { seed: 3 }), leafMat()), m2 = new THREE.Mesh(leafCrownGeo(warm, { seed: 5, tint: [1.0, 0.62, 0.34] }), leafMat()); for (const m of [m1, m2]) { m.userData.floraPart = true; m.userData.noAudit = true; g.add(m); } }
  const out = bake(g, [X.grass]);
  grassOnGround(out, { h: 0.25, flowers: 0.05 });   /* blades on the grass ground only, nothing moved (engine/grass.js) */
  const sun = addSky(out, rnd, { shadows: opts.shadows, target: [0, 0, 0], extent: [48, 22] });
  const DOORS = [-24, -6, 12];   /* door paths run from each block door to the main path */
  const groundAt = (x, z) => ((Math.abs(z) <= 1.6 && Math.abs(x) <= 39) || (Math.abs(x) <= 1.6 && Math.abs(z) <= 7.5) || (DOORS.some((d) => Math.abs(x - d) <= 0.8) && Math.abs(z) > 1.6 && Math.abs(z) < 8.5) ? 0.06 : 0);   /* paths 6 cm, grass 0 */
  return { group: out, walls, sun, raw: g, groundAt, solids, start, npcs, endSpot: { x: fx - 1.6, z: 0, r: 1.6 }, bounds: { x0: -46, x1: 46, z0: -20, z1: 20 } };
}
