/* games/tivoli/src/hall.js: inside the community centre (owner, 30 November 2026: "too much back and forth with people in the community centre.. we need a different
   scene.. perhaps in the community centre"; chapters 3, 6, 7 and 8 were all walks across the same courtyard). A hall for chapters 3 (about 1980) and 7 (2016): the
   scenes are indoors, close together, and each has its own things to see.

   One room, 20 m by 12 m and 4.4 m high: a boarded floor, cream walls with a green wainscot, windows along both long sides letting the daylight in, tube lights, two
   ceiling fans, a low stage with a curtain at the west end, and a door at the south-east corner (the end of the chapter).
     1980  the dance troupe and the football club use the hall: a shelf of cups and a club banner on the north wall, drums by the stage, the floor clear for rehearsal,
           a few chairs along the wall. (Facts: docs/games/tivoli.md: Tivoli Gardens Football Club started in 1970, the dance troupe in 1976, the community centre had
           drama, singing and a steel band. No claim is made about the cups, banner colours or drums: they are the game's own picture.)
     2016  the hall is set out for people to read the Commission's report together: rows of chairs in two blocks, a long table at the front with the printed report and
           folders, and a notice board. The report is the real one (15 June 2016); what is on the table is a stack of paper.
   Everyone in it is fictional (docs/games/tivoli.md). Returns the same shape as newtivoli.js: { group, walls, raw, solids, start, npcs, endSpot, bounds, groundAt, chairs }. */
import * as THREE from 'three';
import * as TX from './textures.js';
import { bake } from './bake.js';

const M = (c, r = 0.9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const W = (map, tile, r = 0.95, bright = 1.15) => { const m = new THREE.MeshStandardMaterial({ map, roughness: r }); m.color.setScalar(bright); m.userData.tile = tile; return m; };
export const HALL = { x0: -10, x1: 10, z0: -6, z1: 6, h: 4.4 };

export function buildHall(opts = {}) {
  const year = opts.year || 1980, modern = year >= 2016, g = new THREE.Group(), walls = [], solids = [], H = HALL.h;
  const SO = (kind, name, x0, x1, z0, z1, y0, y1) => solids.push({ kind, name, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1 });
  const wall = (x0, z0, x1, z1) => walls.push([x0, z0, x1, z1]);
  const X = {
    floor: W(TX.boards(0xb28f5e, 71), TX.TILE.boards, 0.8, 1.1), wall: modern ? W(TX.fresh(0xf0e4c4, 61), TX.TILE.stucco, 0.9, 1.05) : W(TX.stucco(0xe2d4b0, 61), TX.TILE.stucco, 0.95, 1.15),
    band: M(0x4f7a5a, 0.8), ceil: M(0xf2eee4, 0.9), beam: M(0x6a4a30, 0.8), frame: M(0xf4f0e6, 0.7), door: M(0x4a6a4a, 0.8), wood: M(0x7a5a3a, 0.85), dark: M(0x3a2a1c, 0.85),
    glass: new THREE.MeshStandardMaterial({ color: 0xcfe6ff, emissive: 0xbcdcff, emissiveIntensity: 0.95, roughness: 0.4 }), tube: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }),
    curtain: [M(0x8f2a2a, 0.95), M(0xa83a3a, 0.95)], metal: M(0x8a8f94, 0.4, 0.6), gold: M(0xd2a83a, 0.35, 0.8), paper: M(0xf4f0e6, 0.9), folder: [M(0x2f5a9a), M(0x9a3a2a), M(0x3a7a4a)], black: M(0x1d1d1f, 0.7),
    seat: M(0x3a5a8a, 0.8), skin: M(0xe8dcc0, 0.9), cork: M(0xb08a5a, 1),
  };
  const box = (mat, w, h, d, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.rotation.y = ry; g.add(m); return m; };
  const cyl = (mat, r, h, x, y, z, seg = 12, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
  const sign = (text, w, x, y, z, ry, bg = 0xf0ece2, fg = '#1d3a5a') => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: TX.sign(text, bg, fg), roughness: 0.7 })); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); };

  /* the shell: floor, four walls, ceiling and beams, a green wainscot, tube lights and fans */
  box(X.floor, 20.6, 0.1, 12.6, 0, -0.1, 0);
  box(X.wall, 21, H, 0.3, 0, 0, 6.15); box(X.wall, 21, H, 0.3, 0, 0, -6.15); box(X.wall, 0.3, H, 12.6, -10.15, 0, 0); box(X.wall, 0.3, H, 12.6, 10.15, 0, 0);
  box(X.ceil, 20.6, 0.2, 12.6, 0, H, 0); for (let x = -8; x <= 8; x += 4) box(X.beam, 0.25, 0.3, 12, x, H - 0.3, 0);
  for (const [w, d, x, z] of [[20, 0.05, 0, 5.975], [20, 0.05, 0, -5.975], [0.05, 12, -9.975, 0], [0.05, 12, 9.975, 0]]) box(X.band, w, 1.0, d, x, 0, z);
  wall(-10.8, -6.8, 10.8, -6.0); wall(-10.8, 6.0, 10.8, 6.8); wall(-10.8, -6.8, -10.0, 6.8); wall(10.0, -6.8, 10.8, 6.8);
  SO('building', 'hall north', -10.3, 10.3, 6.0, 6.3, 0, H); SO('building', 'hall south', -10.3, 10.3, -6.3, -6.0, 0, H); SO('building', 'hall west', -10.3, -10.0, -6.3, 6.3, 0, H); SO('building', 'hall east', 10.0, 10.3, -6.3, 6.3, 0, H);
  const win = (x, z, ry) => { box(X.frame, 1.7, 1.7, 0.1, x, 1.5, z, ry); const gl = box(X.glass, 1.5, 1.5, 0.12, x, 1.6, z, ry); void gl; box(X.frame, 0.05, 1.5, 0.14, x, 1.6, z, ry); box(X.frame, 1.5, 0.05, 0.14, x, 2.3, z, ry); };
  for (const x of [-7, -2.5, 2.5, 7]) win(x, 5.96, 0); for (const x of [-7, -2.5, 2.5]) win(x, -5.96, 0);
  box(X.frame, 1.4, 2.45, 0.1, 7.4, 0, -5.97); box(X.door, 1.15, 2.3, 0.14, 7.4, 0, -5.96); box(X.metal, 0.05, 0.16, 0.18, 7.85, 1.0, -5.9);   /* the door, with its handle */
  for (const x of [-6, 0, 6]) for (const z of [-3, 3]) box(X.tube, 0.1, 0.06, 2.0, x, H - 0.16, z);
  for (const [fx, fz] of [[-3.5, 0], [3.5, 0]]) { cyl(X.metal, 0.02, 0.5, fx, H - 0.5, fz, 6); cyl(X.dark, 0.12, 0.14, fx, H - 0.64, fz, 10); for (let k = 0; k < 3; k++) box(X.wood, 0.9, 0.02, 0.16, fx + Math.cos(k * 2.09) * 0.55, H - 0.6, fz + Math.sin(k * 2.09) * 0.55, -k * 2.09); }

  /* the stage and its curtain, and the community centre's name over it */
  box(X.wood, 3.2, 0.6, 9, -8.4, 0, 0); SO('building', 'stage', -10, -6.8, -4.5, 4.5, 0, 0.6);
  for (const sz of [-5.25, 5.25]) { box(X.wood, 0.2, 0.9, 1.5, -6.7, 0, sz); SO('prop', 'stage side@' + sz, -6.8, -6.6, sz - 0.75, sz + 0.75, 0, 0.9); }   /* low side boards close the 1.5 m passages beside the stage: nobody goes behind it */
  wall(-10.8, -6.8, -6.6, 6.8);   /* the stage and the passages beside it: the room you walk in starts at x -6.6 */
  for (let k = -4; k <= 4; k++) box(X.curtain[(k + 4) % 2], 0.9, 3.4, 0.12, -9.88, 0.6, k * 0.95);
  sign('COMMUNITY CENTRE', 5.2, -9.8, 4.15, 0, Math.PI / 2);

  /* a table, chairs, the things that say what this room is used for in this year */
  const chairs = [];
  const chair = (x, z, ry = -Math.PI / 2, name = 'chair') => {   /* a hall chair: seat 45 cm high, a back and four legs; faces ry (-PI/2: facing west, the stage) */
    const c = Math.cos(ry), s = Math.sin(ry), at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    const [sx, sz] = at(0, 0); box(X.seat, 0.42, 0.04, 0.42, sx, 0.43, sz, ry); const [bx, bz] = at(0, -0.2); box(X.seat, 0.42, 0.4, 0.04, bx, 0.47, bz, ry);
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const [lx, lz] = at(dx, dz); box(X.metal, 0.03, 0.43, 0.03, lx, 0, lz); }
    chairs.push({ x, z, ry, name }); };
  const block = (x0, x1, z0, z1, name) => { wall(x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3); SO('prop', name, x0 - 0.25, x1 + 0.25, z0 - 0.25, z1 + 0.25, 0, 0.9); };
  if (modern) {   /* 2016: set out to read the report together */
    for (const xr of [-2.4, -1.5, -0.6]) for (const zr of [3.0, 3.8, 4.6, -3.0, -3.8, -4.6]) chair(xr, zr, -Math.PI / 2, 'chair@' + xr + ',' + zr);
    block(-2.7, -0.3, 2.7, 4.9, 'chairs north'); block(-2.7, -0.3, -4.9, -2.7, 'chairs south');
    box(X.wood, 3.4, 0.06, 0.95, -5.2, 0.72, 0, Math.PI / 2); for (const [dx, dz] of [[-0.35, -1.5], [0.35, -1.5], [-0.35, 1.5], [0.35, 1.5]]) box(X.wood, 0.06, 0.72, 0.06, -5.2 + dx, 0, dz);   /* the long table at the front */
    block(-5.8, -4.6, -1.8, 1.8, 'table'); wall(-5.8, -1.8, -4.6, 1.8);
    for (let k = 0; k < 3; k++) { box(X.paper, 0.3, 0.1 + k * 0.03, 0.42, -5.2, 0.78, -0.9 + k * 0.9, 0.1 * k); box(X.folder[k], 0.31, 0.012, 0.43, -5.2, 0.78 + 0.1 + k * 0.03, -0.9 + k * 0.9, 0.1 * k); }   /* the printed report in three stacks, with a coloured folder on each */
    box(X.cork, 0.05, 1.3, 2.6, -9.95, 1.0, -5.0); for (let k = 0; k < 4; k++) box(X.paper, 0.012, 0.34, 0.26, -9.9, 1.2 + (k % 2) * 0.5, -5.9 + k * 0.62);   /* a notice board with papers pinned to it */
  } else {   /* about 1980: the football club and the dance troupe */
    for (let k = 0; k < 5; k++) chair(-1.5 + k * 0.95, 5.55, Math.PI, 'wall chair ' + k);   /* a few chairs along the north wall, backs to it */
    SO('prop', 'wall chairs', -1.75, 2.55, 5.2, 5.8, 0, 0.9); wall(-1.8, 5.1, 2.6, 5.9);
    box(X.wood, 4.2, 0.05, 0.4, 5.6, 1.6, 5.8); box(X.wood, 0.05, 1.6, 0.4, 3.6, 0, 5.8); box(X.wood, 0.05, 1.6, 0.4, 7.6, 0, 5.8); SO('prop', 'cup shelf', 3.5, 7.7, 5.6, 6.0, 0, 1.8);   /* the shelf of cups */
    for (let k = 0; k < 5; k++) { const x = 4.2 + k * 0.7; cyl(X.gold, 0.05, 0.04, x, 1.65, 5.8, 10, 0.1); cyl(X.gold, 0.035, 0.14, x, 1.69, 5.8, 8); cyl(X.gold, 0.12, 0.16, x, 1.83, 5.8, 12, 0.04); }
    sign('TIVOLI GARDENS FOOTBALL CLUB', 5.6, 9.94, 2.7, 0, -Math.PI / 2, 0xf0ece2, '#1d3a2a');   /* the club banner on the east wall, which has no windows (the club started in 1970) */
    for (const [dx, dz, r] of [[-5.9, 3.4, 0.3], [-5.5, 2.5, 0.26], [-5.95, 1.7, 0.22]]) { cyl(X.black, r, 0.7, dx, 0, dz, 14); cyl(X.skin, r * 0.98, 0.02, dx, 0.7, dz, 14); wall(dx - r, dz - r, dx + r, dz + r); SO('prop', 'drum@' + dz, dx - r, dx + r, dz - r, dz + r, 0, 0.72); }   /* drums by the stage */
  }

  const npcs = opts.cast || [
    { id: 'ivy', name: 'Ivy', look: 'ivyMum', x: -5.4, z: 1.4, ry: 0, anim: 'Idle' },
    { id: 'roy', name: 'Mass Roy', look: 'roy', x: -0.6, z: -0.9, ry: Math.PI, anim: 'Idle' },
    { id: 'coach', name: 'Coach Davis', look: 'coach', x: 5.2, z: 1.0, ry: -Math.PI / 2, anim: 'Idle' },
  ];
  for (const n of npcs) SO('person', n.id, n.x - 0.3, n.x + 0.3, n.z - 0.3, n.z + 0.3, 0, 1.7);
  const start = { x: 7.4, z: -2.6, yaw: Math.atan2(-(npcs[0].x - 7.4), -(npcs[0].z + 2.6)) };   /* in from the door, facing the first person (more than the end spot's 1.3 m from the door, so a finished chapter does not end the moment it starts) */
  SO('person', 'start', start.x - 0.3, start.x + 0.3, start.z - 0.3, start.z + 0.3, 0, 1.7);

  const out = bake(g, []);
  return { group: out, walls, sun: null, raw: g, solids, start, npcs, endSpot: { x: 7.4, z: -4.8, r: 1.3 }, bounds: { x0: -6.3, x1: HALL.x1 - 0.4, z0: HALL.z0 + 0.4, z1: HALL.z1 - 0.4 }, groundAt: () => 0, chairs, indoors: true };
}
