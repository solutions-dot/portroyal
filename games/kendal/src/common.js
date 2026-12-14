/* games/kendal/src/common.js: pieces shared by the places: times of day, the station base (a sunk track beside a raised platform),
   and the scrolling scenery that passes the windows of a moving train. */
import * as THREE from 'three';
import { T, std, solid, flat, mesh, box, cyl, plane, grp, rng, clamp01, batchStatic } from './gfx.js';
import { rails, RAIL_TOP } from './trains.js';
import { palm, tree, banana, bush, boardHouse, pole, hillRing, scatter, lampPost, signBoard, bench, hamper, suitcase } from './props.js';
import { woodedHill } from '../../../engine/hills.js';
import { waterMaterial } from '../../../engine/water.js';
import { createSea } from '../../../engine/sea.js';

/* ---------- times of day ---------- */
export const ENV = {
  morning: { top: 0x6fb0e2, hor: 0xf1dcb8, fog: 0xe4d6bd, fogN: 70, fogF: 260, hemi: [0xfff1d8, 0x7a6a50, 1.9], sun: [0xffdca8, 2.1, [-30, 20, -14]], stars: 0, moon: 0 },
  day: { top: 0x58a6e4, hor: 0xd6eaf0, fog: 0xcfe2e6, fogN: 80, fogF: 280, hemi: [0xeaf4ff, 0x8a7a5a, 2.1], sun: [0xfff2dc, 2.4, [20, 30, 10]], stars: 0, moon: 0 },
  gold: { top: 0x4c7cc0, hor: 0xf6c27c, fog: 0xe2b98a, fogN: 50, fogF: 230, hemi: [0xffe0b4, 0x6a5444, 1.7], sun: [0xffb464, 2.0, [-36, 10, 6]], stars: 0, moon: 0 },
  dusk: { top: 0x26356a, hor: 0xe08a62, fog: 0x8a6a6a, fogN: 30, fogF: 170, hemi: [0xe9b8a0, 0x3a3040, 1.1], sun: [0xff8a4a, 1.0, [-40, 5, 12]], stars: 0.35, moon: 0 },
  night: { top: 0x03050e, hor: 0x1b2744, fog: 0x0c1322, fogN: 4, fogF: 80, hemi: [0x5a6ca0, 0x161a24, 0.62], sun: [0x8ea8ff, 0.55, [30, 40, -20]], stars: 1, moon: 1 },
  dawn: { top: 0x44568a, hor: 0xf1b186, fog: 0xcfa790, fogN: 14, fogF: 170, hemi: [0xffdcc0, 0x54464a, 1.2], sun: [0xffa860, 1.1, [-40, 6, 0]], stars: 0.15, moon: 0 },
  hazy: { top: 0x7fa6c8, hor: 0xe6e2d2, fog: 0xdcd8c6, fogN: 50, fogF: 200, hemi: [0xf4f0e0, 0x8a7a5a, 1.9], sun: [0xfff0d0, 2.0, [14, 26, 12]], stars: 0, moon: 0 },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
export function mixEnv(a, b, k) {   /* between two times of day: used for dusk, dawn and sunrise */
  const lc = (x, y) => _c1.set(x).lerp(_c2.set(y), k).getHex(), ln = (x, y) => x + (y - x) * k;
  return { top: lc(a.top, b.top), hor: lc(a.hor, b.hor), fog: lc(a.fog, b.fog), fogN: ln(a.fogN, b.fogN), fogF: ln(a.fogF, b.fogF),
    hemi: [lc(a.hemi[0], b.hemi[0]), lc(a.hemi[1], b.hemi[1]), ln(a.hemi[2], b.hemi[2])], sun: [lc(a.sun[0], b.sun[0]), ln(a.sun[1], b.sun[1]), a.sun[2].map((v, i) => ln(v, b.sun[2][i]))], stars: ln(a.stars, b.stars), moon: ln(a.moon, b.moon) };
}

/* ---------- a station: a big ground plane at track level, a raised platform north of the track, and the track itself ---------- */
export const TRACK_Y = RAIL_TOP - 0.59;   /* ballast bottom, so rail tops sit at RAIL_TOP and a vehicle's floor is y = 0 */
export function groundPlane(parent, y, size = 900, tex = T.grass([180, 180]), tint) {
  const m = mesh(new THREE.PlaneGeometry(size, size), std(tex, 1, tint ? { color: tint } : undefined), 0, y, 0, parent); m.rotation.x = -Math.PI / 2; return m;
}
export function stationBase(g, { x0 = -60, x1 = 60, zc = -3, zEdge = 1.75, zBack = 14, wood = false, trackLen = 500, ground = [74, 112, 52] } = {}) {
  groundPlane(g, TRACK_Y - 0.01, 900, T.grass([200, 200], ground));
  const tr = rails(trackLen); tr.position.set((x0 + x1) / 2, TRACK_Y, zc); g.add(tr);
  const L = x1 - x0, W = zBack - (zc + zEdge), cx = (x0 + x1) / 2, cz = (zc + zEdge + zBack) / 2, depth = -TRACK_Y;
  const t = wood ? T.plank([128, 98, 66], 12, [L / 3, 1], true).clone() : T.concrete().clone(); t.needsUpdate = true; t.repeat.set(L / 3, W / 3);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(L, depth, W), [solid(0x5a5a50, 1), solid(0x5a5a50, 1), std(t, 0.95), solid(0x3a3a34, 1), solid(0x6a6a5e, 1), solid(0x6a6a5e, 1)]); slab.position.set(cx, -depth / 2, cz); g.add(slab);
  const edge = box(L, 0.02, 0.35, solid(0xe2c34a, 0.8), cx, 0.015, zc + zEdge + 0.25, g);
  const bp = mesh(new THREE.PlaneGeometry(900, 300), std(T.grass([200, 70], ground), 1), 0, 0, zBack + 150, g); bp.rotation.x = -Math.PI / 2; box(900, depth, 0.3, solid(0x4e6234, 1), 0, -depth / 2, zBack, g);   /* level ground behind the platform; its edge is a grassy bank, not a grey wall (owner, 21 Nov 2026) */
  return { top: 0, zc };
}

/* ---------- the scenery that scrolls past a train window. Strips repeat every S metres; far hills move slowly. ---------- */
const S = 100;
function stripSide(theme, side, seed) {   /* one strip of roadside things, on one side of the track, S metres long */
  const r = rng(seed), g = grp(); const z = (a, b) => side * (a + r() * (b - a)), x = () => (r() - 0.5) * S;
  const put = (o, a, b, s = 1) => { o.position.set(x(), 0, z(a, b)); o.rotation.y = r() * 6.28; o.scale.setScalar(s * (0.8 + r() * 0.5)); g.add(o); return o; };
  if (theme === 'coast') { for (let i = 0; i < 14; i++) put(palm(5 + r() * 3, seed + i), 5, side < 0 ? 13 : 26); for (let i = 0; i < 6; i++) put(bush(i), 4, 12); }
  else if (theme === 'plains') { for (let i = 0; i < 10; i++) put(tree(4 + r() * 3, seed + i), 6, 36); for (let i = 0; i < 6; i++) put(boardHouse(4 + r() * 2, 3.5, 2.6, { wall: [[190, 164, 110], [170, 190, 170], [200, 180, 150]][i % 3], seed: i }), 10, 30); for (let i = 0; i < 12; i++) put(bush(i + 9, 1.4), 4, 18); }
  else if (theme === 'cane') { for (let i = 0; i < 8; i++) put(tree(5 + r() * 3, seed + i), 8, 30); for (let i = 0; i < 18; i++) { const c = cyl(0.04, 0.05, 2.6, solid(0x8aa84a, 1), 0, 1.3, 0, null, 5); c.position.set(x(), 1.3, z(4, 22)); g.add(c); } }
  else if (theme === 'hills') { for (let i = 0; i < 12; i++) put(tree(5 + r() * 4, seed + i), 5, 40); for (let i = 0; i < 5; i++) put(banana(i), 6, 18); for (let i = 0; i < 8; i++) put(bush(i + 3, 1.6), 3, 12); }
  else if (theme === 'morass') { for (let i = 0; i < 12; i++) put(palm(5 + r() * 3, seed + i), 8, 30); for (let i = 0; i < 24; i++) { const c = cyl(0.025, 0.035, 1.6, solid(0x6f8f48, 1), 0, 0.8, 0, null, 4); c.position.set(x(), 0.8, z(3.5, 12)); c.rotation.z = (r() - 0.5) * 0.3; g.add(c); } }
  else if (theme === 'night') { for (let i = 0; i < 10; i++) put(tree(5 + r() * 4, seed + i), 5, 40); for (let i = 0; i < 4; i++) { const h = boardHouse(4.5, 3.5, 2.6, { seed: i }); put(h, 12, 34); const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd78a })); lp.position.set(h.position.x + 0.3, 1.6, h.position.z + (side > 0 ? -2.05 : 2.05)); lp.rotation.y = side > 0 ? Math.PI : 0; g.add(lp); } }
  for (let i = 0; i < 3; i++) { const p = pole(7); p.position.set(-S / 2 + i * (S / 3), 0, side * 5.4); g.add(p); }   /* telegraph poles, a few seconds apart */
  moreLife(theme, side, seed, g, r, put, x, z);
  return g;
}
/* more along the line (owner, 13 December 2026: "The train ride scenery looks boring and blank"): what each caption names is there to see.
   marsh ("Out across wet, marshy land, on a raised bank"): pools, reed beds, mangroves and egrets; plains ("The towns roll by"): a row of houses with
   fences and a church in one strip of two, banana walks and pasture trees; hills ("Now the hills"): wooded hills close by and a rock cutting beside the
   line; coast ("Down toward the sea"): the beach on the sea side (the sea itself is in makeRig), canoes drawn up, a fishing village on the land side. */
const egret = (() => { let g0 = null; return () => { if (!g0) { g0 = grp(); const w = solid(0xf4f2ea, 0.7), y = solid(0xd8b040, 0.6), k = solid(0x2a2620, 0.8);
  const b = mesh(new THREE.SphereGeometry(0.16, 10, 8), w, 0, 0.62, 0, g0); b.scale.set(1.5, 0.85, 0.75); const n = cyl(0.035, 0.045, 0.34, w, 0.18, 0.82, 0, g0, 6); n.rotation.z = -0.45;
  mesh(new THREE.SphereGeometry(0.06, 8, 6), w, 0.28, 0.98, 0, g0); const bk = cyl(0.002, 0.016, 0.16, y, 0.38, 0.97, 0, g0, 5); bk.rotation.z = -Math.PI / 2 + 0.1;
  for (const zz of [-0.05, 0.05]) cyl(0.01, 0.01, 0.5, k, 0, 0.25, zz, g0, 4); } return g0.clone(); }; })();
function reeds(g, cx, cz, n, r, h = 1.5) { const m = solid(0x6f8f48, 1), m2 = solid(0x9aa45a, 1); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * 1.6, c = cyl(0.018, 0.03, h * (0.6 + r() * 0.6), i % 3 ? m : m2, 0, 0, 0, g, 4); c.position.set(cx + Math.cos(a) * d, c.geometry.parameters.height / 2, cz + Math.sin(a) * d); c.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); } }
function fence(g, x0, x1, z, m) { for (let x = x0; x <= x1; x += 1.2) box(0.07, 0.9, 0.07, m, x, 0.45, z, g); box(x1 - x0, 0.06, 0.04, m, (x0 + x1) / 2, 0.75, z, g); box(x1 - x0, 0.06, 0.04, m, (x0 + x1) / 2, 0.4, z, g); }
function church(g, x, z, side) { const wall = solid(0xe8e2d2, 0.9), roof = solid(0x6a6e70, 0.7), dk = solid(0x3a3028, 0.8), c = grp(g, x, 0, z); c.rotation.y = side > 0 ? 0 : Math.PI;
  box(9, 4.6, 5.4, wall, 0, 2.3, 0, c); for (const s of [-1, 1]) { const p = box(9.6, 0.1, 3.4, roof, 0, 5.5, s * 1.45, c); p.rotation.x = s * 0.72; }
  box(2.4, 8.5, 2.4, wall, -5.4, 4.25, 0, c); const sp = mesh(new THREE.ConeGeometry(1.8, 3, 4), roof, -5.4, 10, 0, c); sp.rotation.y = Math.PI / 4;
  for (let i = 0; i < 3; i++) { box(0.8, 1.8, 0.06, dk, -2.2 + i * 2.4, 2.6, -2.72, c); mesh(new THREE.CircleGeometry(0.4, 12, 0, Math.PI), dk, -2.2 + i * 2.4, 3.5, -2.73, c).rotation.y = Math.PI; }
  box(1.2, 2.4, 0.06, dk, -5.4, 1.2, -1.22, c); }
function canoe(g, x, z, ry, r) { const c = grp(g, x, 0, z); c.rotation.y = ry; const hull = solid([0x2f6a8a, 0xb8483a, 0x3a7a4a, 0xe0c060][(r() * 4) | 0], 0.7), in_ = solid(0x6a4a30, 0.9);
  const h = mesh(new THREE.CylinderGeometry(0.42, 0.42, 5.2, 12, 1, true, 0, Math.PI), hull, 0, 0.42, 0, c); h.rotation.set(0, 0, Math.PI / 2); h.rotation.x = Math.PI; h.scale.set(1, 1, 0.9);
  for (const sx of [-2.6, 2.6]) { const e = mesh(new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hull, sx, 0.42, 0, c); e.scale.set(0.9, 1, 0.9); }
  for (const sx of [-1, 0.6]) box(0.18, 0.04, 0.78, in_, sx, 0.36, 0, c); }
function cutting(g, x, side, r) {   /* a rock cutting beside the line: a steep face of layered rock, cut straight, bush along its top */
  const L = 30 + r() * 14, H = 3.2 + r() * 1.4, nx = 60, ny = 28, geo = new THREE.PlaneGeometry(L, H, nx, ny), p = geo.attributes.position, col = [];
  const bands = [[0.78, 0.7, 0.62], [0.6, 0.52, 0.44], [0.92, 0.84, 0.72], [0.52, 0.45, 0.38], [0.84, 0.74, 0.62]];   /* multipliers over the stone map: darker and lighter beds */
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), k = (py + H / 2) / H, b = bands[Math.floor(k * 9 + Math.sin(px * 0.21) * 1.2 + 10) % 5];
    p.setZ(i, Math.sin(px * 1.7 + py * 2.3) * 0.16 + Math.sin(px * 0.43) * 0.3 + (r() - 0.5) * 0.14 - k * 0.9);   /* rough face, leaning back */
    const n = 0.8 + r() * 0.3, moss = k > 0.75 || r() < 0.06 ? 0.35 : 0; col.push(b[0] * n * (1 - moss) + 0.3 * moss, b[1] * n * (1 - moss) + 0.5 * moss, b[2] * n * (1 - moss) + 0.2 * moss); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const st = T.stone([132, 110, 88], [1, 1]).clone(); st.needsUpdate = true; st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(L / 3, H / 3);
  const face = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: st, vertexColors: true, roughness: 1, side: THREE.DoubleSide })); face.position.set(x, H / 2 - 0.2, side * 5.4); face.rotation.y = side > 0 ? Math.PI : 0; g.add(face); face.userData.noRock = true;
  const rockM = [solid(0x6b5a48, 1), solid(0x584a3c, 1), solid(0x7a6a56, 1)];   /* fallen stones along the foot of the face */
  for (let i = 0; i < 18; i++) { const s = 0.15 + r() * 0.35, sn = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM[i % 3]); sn.position.set(x - L / 2 + r() * L, s * 0.5, side * (5.0 - r() * 0.5)); sn.rotation.set(r() * 3, r() * 3, r() * 3); sn.scale.y = 0.6; g.add(sn); }
  for (let i = 0; i < 9; i++) { const b = bush(i + 90, 0.55 + r() * 0.35), k = 0.35 + r() * 0.5; b.position.set(x - L / 2 + r() * L, H * k - 0.2, side * (5.4 - k * 0.9 - 0.15)); g.add(b); }   /* scrub growing on the ledges */
  for (let i = 0; i < 10; i++) { const b = bush(i + 70, 0.9); b.position.set(x - L / 2 + r() * L, 0, side * (4.2 + r() * 0.5)); g.add(b); }
  const topM = solid(0x557a3c, 1); const top = box(L, 0.25, 6, topM, x, H - 0.25, side * 8.6, g); top.userData.noRock = true;   /* the ground on top of the cutting */
  for (let i = 0; i < 8; i++) { const b = bush(i + 50, 1.5); b.position.set(x - L / 2 + 2 + r() * (L - 4), H - 0.15, side * (6.4 + r() * 3)); g.add(b); } }
function bamboo(g, cx, cz, r) { const m = solid(0x8aa84a, 0.8), m2 = solid(0x6f9040, 0.8); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = r() * 0.8, h = 6 + r() * 4, c = cyl(0.05, 0.06, h, i % 2 ? m : m2, cx + Math.cos(a) * d, h / 2, cz + Math.sin(a) * d, g, 5); c.rotation.set((r() - 0.5) * 0.3 + Math.cos(a) * 0.12, 0, (r() - 0.5) * 0.3 + Math.sin(a) * 0.12); }
  const tuft = bush(cx * 7 | 0, 2.6); tuft.position.set(cx, 6.5, cz); g.add(tuft); }
function moreLife(theme, side, seed, g, r, put, x, z) {
  if (theme === 'morass') {
    const wm = waterMaterial({ color: 0x5a7a62, deep: 0x2e4a3a, repeat: [3, 3], opacity: 0.95 });
    for (let i = 0; i < 5; i++) { const px = x(), pz = z(5, 26), pool = mesh(new THREE.CircleGeometry(3 + r() * 4, 20), wm, px, 0.03, pz, g); pool.rotation.x = -Math.PI / 2; pool.scale.set(1.6 + r(), 1, 1); pool.receiveShadow = true;
      reeds(g, px - 4, pz + side * 2, 26, r); reeds(g, px + 3, pz - side * 1.5, 18, r, 1.2); if (r() < 0.7) { const e = egret(); e.position.set(px + (r() - 0.5) * 3, 0, pz + (r() - 0.5) * 2); e.rotation.y = r() * 6.28; g.add(e); } }
    for (let i = 0; i < 6; i++) put(tree(3 + r() * 2, seed * 3 + i, 1), 9, 30, 0.9);   /* low mangrove and logwood */
    for (let i = 0; i < 10; i++) put(bush(i + 30, 1.2), 3.5, 14);
  } else if (theme === 'plains') {
    if (seed % 2 === 0 || side > 0) {   /* a roadside town: houses in a row behind a fence, a church */
      const z0 = side * (13 + r() * 3), house = [[190, 164, 110], [170, 190, 170], [200, 180, 150], [214, 196, 160], [160, 176, 196]];
      for (let i = 0; i < 6; i++) { const h = boardHouse(4 + r() * 1.5, 3.4, 2.6, { wall: house[(i + seed) % house.length], seed: i + seed }); h.position.set(-38 + i * 9 + r() * 2, 0, z0 + side * r() * 2); h.rotation.y = side > 0 ? Math.PI : 0; g.add(h); }
      fence(g, -42, 18, side * 10.4, solid(0xe8e2d2, 0.9)); if (seed % 3 === 0) church(g, 32, side * 20, side);
      for (let i = 0; i < 5; i++) put(banana(i + seed, i % 2 === 0), 8, 12);
    } else { for (let i = 0; i < 10; i++) put(banana(i + seed), 6, 20); for (let i = 0; i < 6; i++) put(tree(6 + r() * 3, seed * 5 + i), 18, 40, 1.2); }
  } else if (theme === 'hills') {
    for (let i = 0; i < 2; i++) { const hl = woodedHill(18 + r() * 10, 9 + r() * 4, seed * 11 + i); hl.position.set(-30 + i * 55 + r() * 10, -0.5, side * (30 + r() * 12)); g.add(hl); }
    if ((seed + (side > 0 ? 1 : 0)) % 2 === 0) cutting(g, (r() - 0.5) * 40, side, r);
    for (let i = 0; i < 3; i++) bamboo(g, x(), z(7, 16), r);
    for (let i = 0; i < 6; i++) put(banana(i + seed * 2, i % 3 === 0), 6, 14);
  } else if (theme === 'coast') {
    if (side < 0) { for (let i = 0; i < 4; i++) canoe(g, x(), side * (15.5 + r() * 2), Math.PI / 2 + (r() - 0.5) * 0.5, r); for (let i = 0; i < 8; i++) put(palm(6 + r() * 3, seed * 7 + i), 12, 17); }
    else { const house = [[214, 196, 160], [170, 190, 170], [200, 160, 130]]; for (let i = 0; i < 4; i++) { const h = boardHouse(4, 3.2, 2.5, { wall: house[i % 3], seed: i + seed }); h.position.set(-34 + i * 20 + r() * 4, 0, side * (14 + r() * 6)); h.rotation.y = Math.PI; g.add(h); } }
  }
}
/* 'station': the train is at Kingston's platform when the ride begins (owner, 6 December 2026: "the scenery we see when we first move off should be the platform we
   just entered the train from"). A cheap copy of the platform as it stands in places2.js buildKingston57, seen from the last coach (rig x = station x - 33, rig z =
   station z + 3): the platform at floor height on the north side, the zinc roof on iron posts, the red brick range with its doors and the pale pavilion at the
   east end, the KINGSTON board, lamps, benches, luggage and people waiting and waving (simple figures: they pass at a distance through a window). It stays
   where it is and slides away behind as the train speeds up; beyond it the plains begin. y: rig y of the coach floor (the platform's top). */
const STATION_X0 = -62, STATION_X1 = 13;
function stationStrip(y) {
  const g = grp(), r = rng(57), L = STATION_X1 - STATION_X0, cx = (STATION_X0 + STATION_X1) / 2;
  const ct = T.concrete().clone(); ct.needsUpdate = true; ct.repeat.set(L / 3, 4); box(L, y, 12.3, std(ct, 0.95), cx, y / 2, 1.75 + 6.15, g);
  box(L, 0.02, 0.35, solid(0xe2c34a, 0.8), cx, y + 0.015, 2.0, g);
  const zt = T.zinc([140, 146, 142]).clone(); zt.needsUpdate = true; zt.repeat.set(L / 3, 3); const roof = box(L - 4, 0.12, 12, std(zt, 0.8), cx, y + 4.1, 7.2, g); roof.rotation.x = -0.05;
  for (let x = STATION_X0 + 3; x <= STATION_X1 - 2; x += 8) box(0.22, 4.1, 0.22, solid(0x34403a, 0.8), x, y + 2.05, 12.3, g);
  const bt = T.brick([146, 72, 52]).clone(); bt.needsUpdate = true; bt.repeat.set(52, 6.2); box(STATION_X1 - 12 - STATION_X0, 7.5, 9, std(bt, 0.95), (STATION_X0 + STATION_X1 - 12) / 2, y + 3.75, 21.5, g);
  const dk = solid(0x24323a, 0.6), trim = solid(0xe8dcc0, 0.8);
  for (let x = STATION_X0 + 4; x < STATION_X1 - 13; x += 7) { box(2.2, 3.0, 0.08, solid(0x4a3626, 0.8), x, y + 1.5, 16.98, g); box(2.2, 0.55, 0.06, dk, x, y + 3.3, 16.97, g); box(2.6, 0.22, 0.2, trim, x, y + 3.7, 16.93, g); box(1.1, 1.7, 0.08, dk, x + 1.75, y + 5.5, 16.98, g); }
  box(14, 8.4, 10.4, solid(0xe4ddc8, 0.9), STATION_X1 - 3, y + 4.2, 21.3, g); box(14.4, 0.3, 10.8, trim, STATION_X1 - 3, y + 3.95, 21.3, g);   /* the pale pavilion */
  for (let i = 0; i < 4; i++) for (const y0 of [0.4, 4.6]) box(1.7, 2.6, 0.06, dk, STATION_X1 - 8.2 + i * 3.4, y + y0 + 1.3, 16.08, g);   /* its arches, as dark openings */
  const sg = signBoard('KINGSTON', 5.2, 0.75, { bg: '#244a3a', fg: '#f4ecd0', font: '700 58px Georgia, serif' }); sg.position.set(-33, y + 3.4, 12.1); g.add(sg);
  for (let x = STATION_X0 + 6; x < STATION_X1; x += 14) { const lp = lampPost(3.4, false); lp.position.set(x, y, 13.4); g.add(lp); }
  for (const x of [-47, -7]) { const b = bench(2.4); b.position.set(x, y, 13.5); b.rotation.y = Math.PI; g.add(b); }
  for (const [x, z, k] of [[-43, 6.2, 0], [-41.8, 6.6, 1], [-11, 5, 0], [-6, 6, 1], [3, 5.4, 0]]) { const o = k ? suitcase() : hamper(); o.position.set(x, y, z); o.rotation.y = x; g.add(o); }
  /* people on the platform: a figure is a coat or dress, legs, arms, a head and often a hat, in the 1950s colours of the crowd (cast.js crowd57) */
  const cloth = [0xe9e2d0, 0x3a4a6a, 0xb8483a, 0x6a8a5a, 0xd8c070, 0x5a4a3a, 0xf0ece0, 0x8a5aa0], skin = [0x8a5a3e, 0x7a4e36, 0x96664a, 0x6e4630];
  const fig = (x, z, h, ry, wave) => { const f = grp(g, x, y, z); f.rotation.y = ry; const s = h / 1.7, c = solid(cloth[(r() * cloth.length) | 0], 0.9), sk = solid(skin[(r() * skin.length) | 0], 0.8), dress = r() < 0.45;
    for (const sx of [-0.09, 0.09]) cyl(0.055 * s, 0.05 * s, 0.82 * s, dress ? sk : solid(0x2a2a30, 0.9), sx * s, 0.41 * s, 0, f, 6);
    cyl(0.17 * s, dress ? 0.26 * s : 0.19 * s, (dress ? 0.75 : 0.62) * s, c, 0, (dress ? 0.86 : 1.13) * s, 0, f, 8); cyl(0.13 * s, 0.17 * s, 0.22 * s, c, 0, 1.36 * s, 0, f, 8);
    for (const sx of [-1, 1]) { const up = wave && sx > 0; const a = cyl(0.045 * s, 0.04 * s, 0.6 * s, c, sx * 0.22 * s, (up ? 1.62 : 1.18) * s, 0, f, 6); if (up) a.rotation.z = -0.35; }
    mesh(new THREE.SphereGeometry(0.11 * s, 10, 8), sk, 0, 1.58 * s, 0, f); if (r() < 0.6) { cyl(0.17 * s, 0.17 * s, 0.02 * s, solid(r() < 0.5 ? 0xd8c8a0 : 0x3a3028, 0.9), 0, 1.68 * s, 0, f, 12); cyl(0.09 * s, 0.1 * s, 0.1 * s, solid(0xd8c8a0, 0.9), 0, 1.73 * s, 0, f, 10); } };
  for (let i = 0; i < 26; i++) { const x = STATION_X0 + 4 + r() * (L - 8), z = 3.2 + r() * 8, kid = r() < 0.2; fig(x, z, kid ? 1.2 : 1.6 + r() * 0.2, Math.PI + (r() - 0.5) * 1.2, r() < 0.3); }
  return g;
}
export function makeRig(theme, { far = 0x3e6a44, farTop = 0x5d8a58, floorY = 1.79 } = {}) {   /* returns { group, update(dt, speed) } to place under the train, at the track's ground level */
  const group = grp(), strips = []; group.userData.noBatch = true; let station = theme === 'station' ? stationStrip(floorY) : null; if (station) { batchStatic(station); group.add(station); theme = 'plains'; }
  for (const side of [-1, 1]) for (let k = 0; k < 2; k++) { const s = stripSide(theme, side, 11 + side * 3); batchStatic(s); s.position.x = -k * S;   /* each strip moves as one: its trees, bushes and houses merged into a few meshes (about 800 draw calls down to a few dozen) */ s.userData.side = side; group.add(s); strips.push(s); }
  const gt = T.grass([60, 8], theme === 'night' ? [34, 52, 36] : theme === 'coast' ? [96, 130, 62] : [74, 112, 52]).clone(); gt.needsUpdate = true; const ground = mesh(new THREE.PlaneGeometry(S * 3, 120), std(gt, 1), 0, 0, 0, group); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02;
  const farG = hillRing(210, 14, 70, { seed: 9, base: theme === 'night' ? [0.07, 0.11, 0.1] : [0.2, 0.42, 0.22] }); group.add(farG);
  let sandT = null;
  if (theme === 'coast') {   /* the sea on one side: the grass stops at a beach, and the Caribbean lies beyond (engine/sea.js); it needs no scrolling, it is the same everywhere */
    ground.scale.y = 0.6; ground.position.z = 12; sandT = T.sand([60, 2]).clone(); sandT.needsUpdate = true; const sand = mesh(new THREE.PlaneGeometry(S * 3, 14), std(sandT, 1), 0, 0.01, -18, group); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true;
    createSea(group, { kind: 'caribbean', y: -0.15, at: [0, -70], size: 140, swell: 0.25, far: 3000, farAt: [0, -1525] }); }
  if (theme === 'morass') {   /* "on a raised bank": the line runs on an earth bank about a metre above the marsh; the ground and everything on it sit lower */
    ground.position.y = -0.9; for (const st of strips) st.position.y = -0.9;
    const bt = T.grass([60, 1], [96, 122, 62]).clone(); bt.needsUpdate = true; const sl = Math.hypot(2.9, 0.92), ang = Math.atan2(0.92, 2.9);
    for (const sd of [-1, 1]) { const b = mesh(new THREE.PlaneGeometry(S * 3, sl), std(bt, 1), 0, -0.47, sd * 3.35, group); b.rotation.x = -Math.PI / 2 + sd * ang; b.receiveShadow = true; }   /* the bank's two grassy slopes, scrolling like the ground */
    const top = mesh(new THREE.PlaneGeometry(S * 3, 3.8), std(bt, 1), 0, -0.03, 0, group); top.rotation.x = -Math.PI / 2; group.userData.bank = bt; }
  const marks = [];   /* landmarks: one-off things that pass once (the Rio Cobre bridge at the water stop) */
  const track = rails(S * 3); group.add(track);
  const light = theme === 'night' ? 0.3 : 1;
  const onStation = (s) => station && station.parent && s.userData.side > 0 && s.position.x + S / 2 > station.position.x + STATION_X0 - 6 && s.position.x - S / 2 < station.position.x + STATION_X1 + 6;   /* the roadside on the platform's side waits until the platform has gone by */
  for (const s of strips) s.visible = !onStation(s);
  return { group, theme: station ? 'station' : theme, tex: gt, track, far: farG, get station() { return station; },
    adopt(st) { station = st; group.add(st); for (const s of strips) s.visible = !onStation(s); },
    landmark(o, x) { o.position.x = x; group.add(o); marks.push(o); },   /* something that slides past once, from x (it is dropped 200 m behind) */   /* the platform carries on sliding away after the scenery changes (main.js setRigTheme) */
    update(dt, v) { for (const s of strips) { s.position.x += v * dt; if (s.position.x > S) s.position.x -= 2 * S; s.visible = !onStation(s); }
    for (let i = marks.length - 1; i >= 0; i--) { const o = marks[i]; o.position.x += v * dt; if (o.position.x > 200) { group.remove(o); marks.splice(i, 1); } }
    if (sandT) sandT.offset.x -= v * dt / (S * 3) * 60; if (group.userData.bank) group.userData.bank.offset.x -= v * dt / (S * 3) * 60;
    if (station && station.parent) { station.position.x += v * dt; if (station.position.x + STATION_X0 > 140) group.remove(station); } track.position.x = (track.userData.pos = ((track.userData.pos || 0) + v * dt) % 0.72); gt.offset.x -= v * dt / (S * 3) * 60; farG.rotation.y += v * dt * 0.0005; } };
}
export function lamps(parent, xs, z, h = 3.6) { for (const x of xs) { const l = lampPost(h, true); l.position.set(x, 0, z); parent.add(l); } }
/* the Rio Cobre crossing for the 1845 water stop ("At the new bridge over the Rio Cobre, the engine stops for water"), a landmark in the marsh rig
   (makeRig().landmark) that slides in under the train as it stops: the river either side of the bank, iron lattice parapets along the line, stone
   abutments and piers, mud banks with reeds. The look of the 1845 bridge is not known from a source here: this is a general picture of an early
   railway river bridge, listed as a stand-in in docs/games/kendal.md. */
export function riverBridge() {
  const g = grp(), r = rng(1845), wm = waterMaterial({ color: 0x55704a, deep: 0x2e4630, repeat: [2, 8], opacity: 0.97 }), mud = solid(0x6a5a40, 1), stone = solid(0x8f877a, 0.95), stone2 = solid(0x7e776a, 0.95), iron = solid(0x2c3034, 0.6, 0.3);
  for (const sd of [-1, 1]) {
    const w = mesh(new THREE.PlaneGeometry(14, 80), wm, 0, -0.84, sd * 44.8, g); w.rotation.x = -Math.PI / 2;
    for (const ex of [-8.4, 8.4]) { const m = mesh(new THREE.PlaneGeometry(3, 76), mud, ex, -0.86, sd * 42.8, g); m.rotation.x = -Math.PI / 2; for (let i = 0; i < 6; i++) reeds(g, ex + (r() - 0.5) * 2, sd * (8 + r() * 60), 14, r, 1.3); }
    /* the lattice parapet: top and bottom booms, posts and crossed bars */
    const z = sd * 1.95, L = 26; box(L, 0.14, 0.12, iron, 0, 2.55, z, g); box(L, 0.18, 0.14, iron, 0, 0.3, z, g);   /* the booms: the top one stands about 0.85 m above the carriage floor */
    for (let i = 0; i <= 20; i++) { const x = -L / 2 + i * (L / 20); box(0.09, 2.3, 0.09, iron, x, 1.42, z, g); if (i < 20) for (const s of [-1, 1]) { const d = box(0.045, 2.0, 0.03, iron, x + L / 40, 1.42, z, g); d.rotation.z = s * 0.55; } }
    for (let i = 0; i <= 20; i++) mesh(new THREE.SphereGeometry(0.035, 6, 4), iron, -L / 2 + i * (L / 20), 2.55, z + sd * 0.07, g);   /* rivet heads along the top boom */
    /* stone abutments at both ends, and piers in the water */
    for (const ex of [-L / 2 - 1, L / 2 + 1]) box(2.2, 1.3, 10, ex < 0 ? stone : stone2, ex, -0.45, 0, g);
    for (const px of [-4.4, 4.4]) { const p = box(1.4, 1.1, 1.3, stone, px, -0.4, sd * 2.6, g); const c = box(1.6, 0.14, 1.5, stone2, px, 0.17, sd * 2.6, g); }
  }
  g.userData.noBatch = true; return g;
}
