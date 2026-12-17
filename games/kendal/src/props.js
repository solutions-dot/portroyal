import { bonnetLorry } from '../../../engine/roadcars.js';
import { loftSkin as skin } from '../../../engine/loft.js';
/* games/kendal/src/props.js: plants, hills, houses, animals and the many small things that fill a scene.
   Each builder returns a THREE.Group sitting on y = 0 at its own origin. */
import * as THREE from 'three';
import { flowerField } from '../../../engine/plants.js';
import { makeSack } from '../../../engine/sack.js';
import { makeDoor } from '../../../engine/door.js';
import { T, std, solid, flat, glow, mesh, box, cyl, plane, grp, rng, cv } from './gfx.js';
import { buildWaterTower } from '../../../engine/water-tower.js';
/* trees, palms and bushes are the engine's (engine/flora.js, 28 November 2026): real leaves and bark, one builder for every game */
import { tree, palm, bush, bananaLeafMat } from '../../../engine/flora.js';
export { tree, palm, bush };
/* the hills round a place are the engine's too (engine/hills.js): one connected wooded range, not a ring of half balls */
import { hillRing } from '../../../engine/hills.js';
import { buildCask } from "../../../engine/cask.js";
import { groundTex } from '../../../engine/ground.js';
export { hillRing };

const M = {
  trunk: solid(0x6a4c33, 1), palmTrunk: solid(0x8a7156, 1), wood: solid(0x7a5a3c, 0.95), woodDark: solid(0x3d2d20, 0.95), iron: solid(0x2b2d31, 0.6, 0.3), steel: solid(0x8c8f93, 0.4, 0.6),
  white: solid(0xece4d0, 0.9), red: solid(0xb9382e, 0.85), green: solid(0x2f6a3f, 0.9), blue: solid(0x2f5f93, 0.85), straw: solid(0xcfb06a, 1), sack: solid(0xb09a6a, 1), basket: solid(0xa8803c, 1),
  lanternGlass: new THREE.MeshBasicMaterial({ color: 0xffd78a }), tin: solid(0x9aa09a, 0.5, 0.5), black: solid(0x17181a, 0.7),
};
export { M as PM };

/* ---------- plants ---------- */
const leafMat = () => new THREE.MeshBasicMaterial({ map: T.leaf(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
let _leaf, _bleaf; const LM = () => (_leaf = _leaf || leafMat()), BLM = () => (_bleaf = _bleaf || bananaLeafMat());
export function banana(seed = 1, fruit = false) {   /* a banana plant; with fruit = true it carries a hanging bunch and the purple flower bud */
  const r = rng(seed), g = grp(); cyl(0.11, 0.17, 2.6, solid(0x6f8f3a, 1), 0, 1.3, 0, g, 8);
  if (fruit) { const h = grp(g, 0, 0, 0); h.rotation.y = r() * 6.28; const fr = bananaBunch(1.15); fr.position.set(0.36, 1.66, 0); h.add(fr); const arm = cyl(0.03, 0.03, 0.4, solid(0x7a8440, 1), 0.18, 2.535, 0, h, 5); arm.rotation.z = -1.82; const bud = mesh(new THREE.SphereGeometry(0.1, 8, 6), solid(0x6a2a58, 0.6), 0.36, 1.56, 0, h); bud.scale.set(0.8, 1.5, 0.8); }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.7, 1, 4), BLM()); const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + 1.35; p.setZ(k, -(y * y) * 0.09); } f.geometry.translate(0, 1.3, 0); f.position.y = 2.5; f.rotation.order = 'YXZ'; f.rotation.y = i / 6 * Math.PI * 2 + r() * 0.5; f.rotation.x = -0.55 - r() * 0.5; f.userData.leaves = true; g.add(f); }   /* leaves: grass still grows under them (engine/grass.js grassOnGround) */
  return g;
}
/* a real-looking bunch of green bananas: a curved stalk with six "hands", each hand two rows of five-sided fingers that leave the stalk
   pointing out and down, then curve up. Built once as a single vertex-coloured mesh and shared by every bunch in the game (about 1.7k triangles).
   Bananas are cut green for the ship, so green is right. The stalk runs from y = 0 (the bud end) to y = 0.72 (the cut end). */
let _bunchGeo, _bunchMat;
function bunchGeometry() {
  if (_bunchGeo) return _bunchGeo;
  const r = rng(11), pos = [], col = [], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h);
  const tri = (a, b, c, ca, cb, cc) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b); };
  const tube = (P, rad, colAt, sides, ref) => {   /* a tube along the points P, its radius and colour set along its length, closed at the far end */
    const rings = P.map((p, i) => { const t = V().subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]).normalize(), n = V().crossVectors(t, ref).normalize(), sd = V().crossVectors(n, t).normalize(), k = i / (P.length - 1), q = rad(k), ring = [];
      for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2; ring.push(V().copy(p).addScaledVector(sd, Math.cos(a) * q).addScaledVector(n, Math.sin(a) * q * 0.92)); } return { ring, c: colAt(k), p }; });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < sides; j++) { const j2 = (j + 1) % sides, A = rings[i], B = rings[i + 1]; tri(A.ring[j], B.ring[j], B.ring[j2], A.c, B.c, B.c); tri(A.ring[j], B.ring[j2], A.ring[j2], A.c, B.c, A.c); }
    const E = rings[rings.length - 1]; for (let j = 0; j < sides; j++) tri(E.p, E.ring[j], E.ring[(j + 1) % sides], E.c, E.c, E.c);
  };
  const lerpC = (a, b, k) => a.clone().lerp(b, k);
  const stalkX = (y) => 0.025 * Math.sin(Math.PI * (y / 0.72));
  /* the stalk: pale cut end at the top, a thin dark tail where the flower was, at the bottom */
  const sp = []; for (let i = 0; i <= 6; i++) { const y = 0.72 - i * 0.12; sp.push(V(stalkX(y), y, 0)); }
  const cut = C(0xd6d39a), stalkC = C(0x7a8440), tail = C(0x3a3522);
  tube(sp, (k) => 0.03 - 0.016 * k, (k) => (k < 0.04 ? cut : lerpC(stalkC, tail, Math.max(0, (k - 0.6) / 0.4))), 6, V(0, 0, 1));
  const HANDS = [[6, 0.27, 0.64], [6, 0.26, 0.555], [5, 0.245, 0.47], [5, 0.23, 0.385], [4, 0.2, 0.3], [3, 0.17, 0.225]];
  const stem = C(0xaabd68), tip = C(0x4a4824);
  HANDS.forEach(([m, len, y0], h) => {
    const az = h * 2.2 + 0.4, sx = stalkX(y0);
    for (let row = 0; row < 2; row++) for (let j = 0; j < m; j++) {
      const a = az + (j - (m - 1) / 2) * 0.27 + (row ? 0.13 : 0), L = len * (row ? 1.0 : 0.88) * (0.92 + r() * 0.16), y = y0 + (row ? -0.024 : 0.014) + (r() - 0.5) * 0.008, u = V(Math.cos(a), 0, Math.sin(a));
      const root = V(sx, y, 0).addScaledVector(u, 0.05), th0 = -0.5 + (r() - 0.5) * 0.12, bend = 1.75 + (r() - 0.5) * 0.3, pts = [root.clone()], p = root.clone();
      for (let k = 1; k <= 3; k++) { const th = th0 + bend * (k - 0.5) / 3; p.addScaledVector(u, Math.cos(th) * L / 3); p.y += Math.sin(th) * L / 3; pts.push(p.clone()); }
      const g1 = lerpC(C(0x7aa63a), C(0x93bb4c), r()).multiplyScalar(0.9 + r() * 0.16);
      tube(pts, (k) => (k < 0.3 ? 0.011 + 0.014 * (k / 0.3) : k < 0.78 ? 0.025 : 0.025 - 0.012 * ((k - 0.78) / 0.22)), (k) => (k < 0.12 ? lerpC(stem, g1, k / 0.12) : k > 0.9 ? lerpC(g1, tip, (k - 0.9) / 0.1) : g1), 5, V(-Math.sin(a), 0, Math.cos(a)));
    }
    const arc = []; for (let i = 0; i <= 3; i++) { const aa = az + (i - 1.5) * 0.32; arc.push(V(sx + Math.cos(aa) * 0.05, y0 - 0.006, Math.sin(aa) * 0.05)); }   /* the cushion the hand grows from */
    tube(arc, () => 0.03, () => C(0x6b7a38), 5, V(0, 1, 0));
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();   /* flat faces: the five ridges of each finger show */
  return (_bunchGeo = geo);
}
export function bananaBunch(scale = 1) {
  _bunchMat = _bunchMat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  const g = grp(), m = new THREE.Mesh(bunchGeometry(), _bunchMat); m.scale.setScalar(scale); g.add(m); return g;
}
export function flowers(seed = 1) { const g = grp(); flowerField(g, [-0.38, -0.38, 0.38, 0.38], 12, { seed: seed * 7 + 1, clumps: false, scale: 0.9 }); mesh(new THREE.SphereGeometry(0.4, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), flat(0x3d7a38), 0, 0, 0, g).scale.y = 0.2; return g; }   /* a little bed of wild flowers on a low mound of leaves: the engine's flowers (engine/plants.js), not balls on sticks (6 December 2026) */

/* scatter: place items made by make(i) at random spots, skipping any that fall inside the keep-clear boxes */
export function scatter(parent, make, n, area, clear = [], seed = 5) {
  const r = rng(seed); let placed = 0, tries = 0; const out = [];
  while (placed < n && tries++ < n * 30) { const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]); if (clear.some((c) => x > c[0] && x < c[2] && z > c[1] && z < c[3])) continue; const o = make(placed, r); o.position.set(x, 0, z); o.rotation.y = r() * 6.28; o.userData.decor = true; parent.add(o); out.push(o); placed++; }   /* decor: main.js (declutter) drops one that cuts into something else */
  return out;
}

/* ---------- hills: a ring of rounded green hills around the play area, built as one coloured mesh each ---------- */
const HILLM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });

/* ---------- houses and sheds ---------- */
const TM2 = solid(0x4a4c50, 0.6, 0.3);
export function boardHouse(w = 5, d = 4, h = 2.8, { wall = [188, 160, 110], roof = [140, 90, 70], porch = true, seed = 1, door = {} } = {}) {   /* a Jamaican board house: walls of boards, a zinc roof, a front veranda, a framed door (engine/door.js; `door` changes its kind or size) */
  const g = grp(), r = rng(seed); const wt = T.plank(wall, 8, [w / 2, 1]).clone(); wt.needsUpdate = true; wt.repeat.set(w / 2, 1);
  box(w, h, d, std(wt, 0.9), 0, h / 2, 0, g);
  const zt = T.zinc(roof).clone(); zt.needsUpdate = true; zt.repeat.set(2, d / 2);
  const rise = 1.3, Ls = Math.hypot(d / 2 + 0.4, rise), th = Math.atan2(rise, d / 2 + 0.4);
  for (const s of [-1, 1]) { const p = box(w + 0.7, 0.08, Ls, std(zt, 0.75), 0, h + rise / 2 + 0.04, s * (d / 4 + 0.2), g); p.rotation.x = s * th; }
  for (const s of [-1, 1]) { const gable = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)])), std(wt, 0.9), s * (w / 2 + 0.005), h, 0, g); gable.rotation.y = s * Math.PI / 2; gable.material.side = THREE.DoubleSide; }
  const shut = solid(0x2f6a3f, 0.9); for (const x of [-w * 0.28, w * 0.28]) { box(0.9, 0.9, 0.06, M.woodDark, x, h * 0.62, d / 2 + 0.02, g); box(0.4, 0.8, 0.07, shut, x - 0.62, h * 0.62, d / 2 + 0.04, g); box(0.4, 0.8, 0.07, shut, x + 0.62, h * 0.62, d / 2 + 0.04, g); }
  const wf = solid(0xe8e0cc, 0.8); for (const x of [-w * 0.28, w * 0.28]) { box(1.14, 0.06, 0.07, wf, x, h * 0.62 + 0.47, d / 2 + 0.05, g); box(1.14, 0.06, 0.07, wf, x, h * 0.62 - 0.47, d / 2 + 0.05, g); box(1.2, 0.05, 0.14, wf, x, h * 0.62 - 0.52, d / 2 + 0.1, g); for (const s of [-0.54, 0, 0.54]) box(0.05, 0.94, 0.07, wf, x + s, h * 0.62, d / 2 + 0.05, g); }
  if (door) { const dr = makeDoor({ w: 0.9, h: 1.95, kind: ['plank', 'panel', 'plank'][seed % 3], color: [0x5a3a24, 0x2f5a6a, 0x3a6a46, 0x7a3a2a][seed % 4], frame: 0xe8e0cc, ...door }); dr.position.set(0, porch ? 0.27 : 0, d / 2); g.add(dr); }   /* a country board house's own door: most were ledged boards, some panelled, painted blue, green or red-brown, set in a white frame, its foot on the veranda boards (0.27 m up). It was a flat brown board (owner, 17 November 2026). door: false leaves the wall for a door of another kind */
  for (const [x, z] of [[-w / 2 + 0.2, -d / 2 + 0.2], [w / 2 - 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2 - 0.2], [w / 2 - 0.2, d / 2 - 0.2], [0, d / 2 - 0.2], [0, -d / 2 + 0.2]]) cyl(0.13, 0.16, 0.3, solid(0x9a968a, 1), x, 0.1, z, g, 8);
  box(w + 0.8, 0.1, 0.2, TM2, 0, h + rise + 0.04, 0, g); box(0.5, 0.16, 0.12, wf, 0, h + 0.5, d / 2 + 0.02, g);
  if (porch) { box(1.5, 0.18, 0.5, M.woodDark, 0, 0.09, d / 2 + 1.85, g); box(1.2, 0.18, 0.4, M.woodDark, 0, 0.24, d / 2 + 1.6, g); for (let x = -w / 2 + 0.2; x < w / 2; x += 0.28) box(0.04, 0.22, 0.04, wf, x, 2.44, d / 2 + 1.5, g); }
  if (porch) { box(w + 0.4, 0.14, 1.6, M.woodDark, 0, 0.2, d / 2 + 0.8, g); for (const x of [-w / 2, -0.95, 0.95, w / 2]) box(0.12, 2.4, 0.12, M.wood, x, 1.4, d / 2 + 1.5, g); const pz = box(w + 0.6, 0.06, 1.9, std(zt, 0.75), 0, 2.65, d / 2 + 0.9, g); pz.rotation.x = 0.12; }
  return g;
}
export function shed(w = 6, d = 3, h = 2.6, wall = [150, 120, 84]) { const g = boardHouse(w, d, h, { wall, porch: true, door: false }); const s = slidingDoor(1.8, 2.3, 0x6a4a2e); s.position.set(0, 0.27, d / 2); g.add(s); return g; }   /* a country station's goods shed: a wide sliding door of boards */
/* a goods-shed sliding door, as railway goods sheds and banana sheds had: one wide leaf of upright boards, ledged and braced, hung from wheels on an iron
   track above the opening, slid half open so the dark shed shows behind. The origin is the middle of the foot of the opening on the wall face; it faces +z. */
export function slidingDoor(w = 1.8, h = 2.3, color = 0x6a4a2e, open = 0.42) {
  const g = grp(), dark = solid(0x16120e, 1), lf = solid(color, 0.9), lf2 = solid(new THREE.Color(color).multiplyScalar(0.7).getHex(), 0.9), iron = M.iron;
  box(w, h, 0.01, dark, 0, h / 2, 0.005, g);   /* the dark inside of the shed, seen through the opening */
  box(0.1, h + 0.1, 0.06, M.white, -w / 2 - 0.05, (h + 0.1) / 2, 0.03, g); box(0.1, h + 0.1, 0.06, M.white, w / 2 + 0.05, (h + 0.1) / 2, 0.03, g); box(w + 0.2, 0.1, 0.06, M.white, 0, h + 0.05, 0.03, g);   /* the white-painted frame */
  const lw = w + 0.1, L = grp(g, open * w, 0, 0.11); const n = Math.round(lw / 0.15);
  for (let i = 0; i < n; i++) box(lw / n - 0.01, h, 0.03, i % 2 ? lf : lf2, -lw / 2 + (i + 0.5) * lw / n, h / 2 + 0.02, 0, L);   /* upright boards */
  for (const y of [0.25, h / 2, h - 0.2]) box(lw - 0.04, 0.12, 0.03, lf2, 0, y, 0.03, L);   /* ledges */
  for (const [y0, y1] of [[0.25, h / 2], [h / 2, h - 0.2]]) { const len = Math.hypot(lw - 0.2, y1 - y0), b = box(len, 0.1, 0.025, lf2, 0, (y0 + y1) / 2, 0.03, L); b.rotation.z = Math.atan2(y1 - y0, lw - 0.2); }   /* braces */
  box(0.04, 0.24, 0.03, iron, -lw / 2 + 0.12, 1.05, 0.05, L); box(0.18, 0.025, 0.025, iron, -lw / 2 + 0.12, 1.2, 0.06, L);   /* a pull handle */
  box(w * 2.2, 0.06, 0.05, iron, w * 0.5, h + 0.2, 0.13, g); for (const x of [-lw / 2 + 0.15, lw / 2 - 0.15]) { cyl(0.05, 0.05, 0.03, iron, x, h + 0.14, 0.1, L, 10).rotation.x = Math.PI / 2; box(0.03, 0.16, 0.02, iron, x, h + 0.04, 0.1, L); }   /* the track, and the hanger wheels */
  for (const x of [-w / 2 - 0.2, w * 1.55]) box(0.06, 0.2, 0.08, iron, x, h + 0.16, 0.06, g);   /* track brackets */
  return g;
}

/* ---------- small things ---------- */
/* skin(): a smooth skin over a row of rings, for bodies, legs, necks and handles. Each ring is [x, y, z, w, h, colour, colour underneath]:
   w is the half width sideways and h the half height (for a limb that runs up and down, h is front to back). `ref` is the direction that h follows. Both ends are closed. */
const SKIN = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
/* a handle a hand can close round: a bar on two posts (the origin is the middle of the bar) */
function barHandle(parent, y, len, m, across = false, drop = 0.1) { const g = grp(parent, 0, y, 0); const b = cyl(0.0125, 0.0125, len, m, 0, 0, 0, g, 8); b.rotation.z = Math.PI / 2; for (const s of [-1, 1]) cyl(0.009, 0.009, drop, m, s * (len / 2 - 0.006), -drop / 2, 0, g, 6); if (across) g.rotation.y = Math.PI / 2; return g; }
/* a bail: a wire hoop over the top, from one side of a rim to the other, with a grip in the middle. r is the rim's radius, top the height of the grip above the rim. */
function bail(parent, y, r, top, m, grip) { const g = grp(parent, 0, y, 0), t = mesh(new THREE.TorusGeometry(1, 0.011 / r, 5, 14, Math.PI), m, 0, 0, 0, g); t.scale.set(r, top, r); if (grip) { const k = cyl(0.016, 0.016, 0.1, grip, 0, top, 0, g, 8); k.rotation.z = Math.PI / 2; } return g; }

export function crate(s = 0.6, c = 0x8a6a42) {   /* a slatted crate: boards with gaps, and a batten at each corner */
  const g = grp(), m = solid(c, 0.95), dk = solid(0x5a4228, 0.95), h = s * 0.8; box(s * 0.94, h * 0.94, s * 0.94, dk, 0, h / 2, 0, g);
  for (let i = 0; i < 3; i++) { const y = h * (0.17 + i * 0.33); for (const sg of [-1, 1]) { box(s, h * 0.27, 0.02, m, 0, y, sg * s / 2, g); box(0.02, h * 0.27, s, m, sg * s / 2, y, 0, g); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(0.05, h, 0.05, m, x * (s / 2 - 0.01), h / 2, z * (s / 2 - 0.01), g); box(s, 0.02, s, m, 0, h, 0, g); return g;
}
export function sack(c = 0xb09a6a) { return makeSack({ material: solid(c, 1), seed: (c >> 4) & 7 }); }   /* the engine's cloth sack (engine/sack.js): it was a cylinder with a cap */
/* a picnic hamper: a woven basket wider than it is deep, a flat woven lid with a strap, and a bail handle over the top. Its handle is 0.52 above the ground. */
/* a load of red earth heaped in a wheelbarrow's tray (the same red as the railway bank), in the barrow's own frame (engine/propmodels.js 'barrow': long side along +x) */
export function earthHeap() {   /* a heaped load in engine/barrow.js navvyBarrow's tray (owner, 13 December 2026: the barrow looked "sketchy"): a lumpy mound to the brim, clods and a few stones on top */
  const g = new THREE.Group(), r = rng(31), mound = new THREE.IcosahedronGeometry(1, 2), p = mound.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.86 + 0.28 * Math.abs(Math.sin(x * 7.1 + z * 5.3) * Math.cos(y * 4.7 + x * 2.9)); p.setXYZ(i, x * k, y < 0 ? y * 0.1 : y * k, z * k); }
  mound.computeVertexNormals(); const earth = new THREE.MeshStandardMaterial({ color: 0x9a5a38, roughness: 1, flatShading: true }), wetter = new THREE.MeshStandardMaterial({ color: 0x7e4a2e, roughness: 1, flatShading: true });
  const h = new THREE.Mesh(mound, earth); h.scale.set(0.4, 0.17, 0.25); h.position.set(-0.04, 0.34, 0); h.castShadow = true; g.add(h);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), i % 3 ? earth : wetter), sc = 0.035 + r() * 0.04; c.scale.set(sc, sc * 0.7, sc); c.rotation.set(r() * 3, r() * 3, 0);
    const a = r() * Math.PI * 2, d = r() * 0.7; c.position.set(-0.04 + Math.cos(a) * 0.3 * d, 0.34 + 0.15 * (1 - d * d) + sc * 0.3, Math.sin(a) * 0.18 * d); c.castShadow = true; g.add(c); }
  const stone = new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.022 + r() * 0.015, 0), stone); s.position.set(-0.2 + r() * 0.34, 0.4 + r() * 0.08, -0.12 + r() * 0.24); g.add(s); }
  g.userData.noBatch = true; return g;
}
export function hamper(c = 0xa8803c) {
  const g = grp(), wv = std(T.weave([3, 1]), 0.95, { color: new THREE.Color(c).multiplyScalar(1.5) }), rim = solid(new THREE.Color(c).multiplyScalar(0.7).getHex(), 1), b = cyl(0.3, 0.26, 0.3, wv, 0, 0.15, 0, g, 14); b.scale.z = 0.72;
  const r1 = mesh(new THREE.TorusGeometry(0.3, 0.016, 5, 16), rim, 0, 0.3, 0, g); r1.rotation.x = Math.PI / 2; r1.scale.y = 0.72; const lid = cyl(0.3, 0.305, 0.05, wv, 0, 0.325, 0, g, 14); lid.scale.z = 0.72; box(0.04, 0.012, 0.44, solid(0x5a3a22, 0.9), 0, 0.354, 0, g);
  bail(g, 0.3, 0.3, 0.22, rim, solid(0x5a3a22, 0.9)); g.userData.handleY = 0.52; return g;
}
/* a suitcase of the 1950s: a box with a lid seam, leather corners, two straps and clasps, and a bar handle on top. Its handle is 0.5 above the ground. */
export function suitcase(c = 0x6b4a30) {
  const g = grp(), m = solid(c, 0.75), dk = solid(new THREE.Color(c).multiplyScalar(0.55).getHex(), 0.8), W = 0.62, Hh = 0.4, D = 0.19; box(W, Hh, D, m, 0, Hh / 2, 0, g); box(W + 0.006, 0.012, D + 0.006, dk, 0, Hh * 0.72, 0, g);
  for (const x of [-0.17, 0.17]) { box(0.035, Hh + 0.006, D + 0.008, dk, x, Hh / 2, 0, g); box(0.03, 0.035, 0.01, M.steel, x, Hh * 0.72, D / 2 + 0.006, g); }
  for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) box(0.05, 0.05, 0.05, dk, x * (W / 2 - 0.02), 0.022 + y * (Hh - 0.044), z * (D / 2 - 0.02), g);
  barHandle(g, 0.5, 0.15, dk); g.userData.handleY = 0.5; return g;
}
/* a tin bucket: sides that open upward, a rolled rim, an ear each side and a wire bail that stands up, with a wooden grip. Its handle is 0.49 above the ground. */
export function bucket(c = 0x9aa09a) {
  const g = grp(), m = solid(c, 0.4, 0.5, { side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14, 1, true), m, 0, 0.15, 0, g); cyl(0.15, 0.15, 0.012, solid(c, 0.4, 0.5), 0, 0.006, 0, g, 14);
  const rim = mesh(new THREE.TorusGeometry(0.2, 0.01, 5, 16), solid(c, 0.4, 0.5), 0, 0.3, 0, g); rim.rotation.x = Math.PI / 2; const wl = mesh(new THREE.CircleGeometry(0.19, 14), solid(0x4a6a78, 0.2, 0.1), 0, 0.25, 0, g); wl.rotation.x = -Math.PI / 2;   /* water near the top */
  for (const s of [-1, 1]) box(0.012, 0.05, 0.04, M.iron, s * 0.205, 0.28, 0, g); bail(g, 0.29, 0.205, 0.2, M.iron, M.wood); g.userData.handleY = 0.49; return g;
}
/* a hurricane lamp: a tank for the oil, a burner, a glass globe in a wire guard, a cap with a chimney, two side tubes and a wire bail to carry it by.
   Its handle is 0.32 above the ground. userData.flame is the glow. */
export function lantern() {
  const o = grp(), g = grp(o); g.scale.setScalar(0.8); cyl(0.075, 0.085, 0.05, M.tin, 0, 0.025, 0, g, 10); cyl(0.04, 0.07, 0.03, M.tin, 0, 0.065, 0, g, 10); cyl(0.045, 0.045, 0.02, M.iron, 0, 0.09, 0, g, 8);
  const gl = mesh(new THREE.SphereGeometry(0.058, 10, 8), M.lanternGlass, 0, 0.16, 0, g); gl.scale.y = 1.25; cyl(0.03, 0.05, 0.03, M.tin, 0, 0.235, 0, g, 8); cyl(0.022, 0.03, 0.04, M.tin, 0, 0.27, 0, g, 8); cyl(0.04, 0.04, 0.008, M.tin, 0, 0.292, 0, g, 8);
  for (const s of [-1, 1]) { cyl(0.008, 0.008, 0.22, M.tin, s * 0.075, 0.16, 0, g, 5); box(0.05, 0.012, 0.012, M.tin, s * 0.052, 0.262, 0, g); }   /* the side tubes */
  for (const y of [0.13, 0.19]) { const w = mesh(new THREE.TorusGeometry(0.066, 0.003, 4, 12), M.iron, 0, y, 0, g); w.rotation.x = Math.PI / 2; }
  bail(g, 0.27, 0.078, 0.13, M.iron); o.userData.handleY = 0.32;
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.flame(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flame.scale.set(0.5, 0.5, 1); flame.position.y = 0.14; o.add(flame); o.userData.flame = flame; return o;
}
export function torch() { const g = grp(); cyl(0.03, 0.04, 1.1, M.woodDark, 0, 0.55, 0, g, 6); mesh(new THREE.SphereGeometry(0.06, 8, 6), solid(0x2a1c12, 1), 0, 1.12, 0, g).scale.y = 1.5; const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.flame(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(0.9, 1.1, 1); f.position.y = 1.2; g.add(f); g.userData.flame = f; return g; }
/* a bench: three seat slats and two back slats on iron ends with arm rests. The seat top is 0.485 high and the back is at z = -0.24 (seated people rely on both). */
export function bench(L = 2, c = 0x6b4a30) {
  const g = grp(), m = solid(c, 0.95); for (const z of [-0.17, 0, 0.17]) box(L, 0.07, 0.15, m, 0, 0.45, z, g); for (const y of [0.64, 0.86]) box(L, 0.17, 0.045, m, 0, y, -0.245, g);
  for (const x of [-L / 2 + 0.1, L / 2 - 0.1]) { box(0.06, 0.42, 0.06, M.iron, x, 0.21, 0.19, g); box(0.06, 0.96, 0.06, M.iron, x, 0.48, -0.25, g); box(0.06, 0.05, 0.5, M.iron, x, 0.4, -0.02, g); box(0.06, 0.05, 0.48, M.iron, x, 0.66, 0.0, g); box(0.06, 0.24, 0.05, M.iron, x, 0.54, 0.2, g); }
  return g;
}
export function pole(h = 7) { const g = grp(); cyl(0.09, 0.12, h, M.woodDark, 0, h / 2, 0, g, 6); box(1.6, 0.08, 0.08, M.woodDark, 0, h - 0.4, 0, g); for (const x of [-0.7, -0.25, 0.25, 0.7]) cyl(0.03, 0.03, 0.16, solid(0xc9d6d0, 0.4), x, h - 0.3, 0, g, 6); return g; }
export function lampPost(h = 3.6, lit = true) { const g = grp(); cyl(0.06, 0.09, h, M.iron, 0, h / 2, 0, g, 8); box(0.34, 0.34, 0.34, lit ? M.lanternGlass : M.iron, 0, h + 0.1, 0, g); box(0.46, 0.06, 0.46, M.iron, 0, h + 0.32, 0, g); return g; }
export function signBoard(text, w = 2.2, h = 0.6, opts = {}) { const g = grp(); const tx = T.sign(text, 512, Math.round(512 * h / w), opts.bg, opts.fg, opts.font); plane(w, h, std(tx, 0.8), 0, 0, 0.04, g); plane(w, h, std(tx, 0.8), 0, 0, -0.04, g).rotation.y = Math.PI; box(w + 0.1, h + 0.1, 0.06, M.woodDark, 0, 0, 0, g); return g; }
export function milestone(text) { const g = grp(); const m = mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.9, 3), solid(0xcfc9b6, 0.9), 0, 0.45, 0, g); m.rotation.y = 0.3; plane(0.5, 0.5, std(T.sign(text, 256, 256, '#cfc9b6', '#2a2a2a', '700 54px Georgia, serif', false), 0.9), 0, 0.5, 0.2, g); return g; }
export function standpipe() { const g = grp(); cyl(0.1, 0.12, 1.1, M.iron, 0, 0.55, 0, g, 8); box(0.3, 0.1, 0.1, M.iron, 0.12, 1.0, 0, g); cyl(0.04, 0.04, 0.3, M.iron, 0.26, 0.9, 0, g, 6); box(0.7, 0.14, 0.7, solid(0x888274, 0.9), 0, 0.07, 0, g); return g; }
export function waterTower(o) { return buildWaterTower({ grp, cyl, box, solid, M }, o); }   /* one water tower for every game (engine/water-tower.js) */
export function barrel() {
  return buildCask({ h: 0.8, r: 0.3, hoops: M.iron });   /* one cask for every game (engine/cask.js) */
}

const PI2 = Math.PI / 2;
/* things to load: a basket of yams, a sack of provisions, a bunch of bananas bound with rope */
/* The road's loading place (owner, 6 December 2026: "the items to be picked up to load the mule need to be in the cleared out section with the bushes moved back a bit so its
   obvious what needs to be done"). [x0, z0, x1, z1] on the road: no grass, flowers, stones, bushes, banana plants or trees stand in it (places1.js road() and decor.js road()),
   so the basket, the sack, the bananas, the mat and the mule stand in plain sight from the road and from the start. */
export const LOADING_AREA = [-33.5, 3.0, -19.5, 9.6];
/* a patch of trodden bare earth with soft, worn edges, w by d metres, lying on the grass (the loading place; a yard, a well-used corner) */
export function earthPatch(w, d, base = [150, 98, 62]) {
  const alpha = cv(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, '#fff'); g.addColorStop(0.62, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, null, false);
  const m = new THREE.MeshStandardMaterial({ map: groundTex('dirt', [Math.max(1, w / 2.5), Math.max(1, d / 2.5)], base), alphaMap: alpha, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.userData.noAudit = true; return o;
}
/* The three loads are made to sit INSIDE the mule's panniers (engine/mule.js: open woven baskets, floor 0.89 m up, rim 1.31 m, mouth 0.21 m across at the rim
   and 0.18 m at the foot, in the mule's build space) when the game scales them by 0.8 (main.js loadItem). Origin: the middle of the foot, so the slot's y is the floor.
   Each stays 2 cm or more inside the pannier wall and the rim all the way up (checked in the model views and by tools/review/pannier-check.mjs). */
export function yamBasket() {   /* a tall woven basket of yams, filled to near the top: its rim stands a few centimetres above the pannier's rim */
  const g = grp(), wv = std(T.weave([3, 1]), 0.95, { side: THREE.DoubleSide }), H = 0.55;
  mesh(new THREE.CylinderGeometry(0.235, 0.2, H, 16, 1, true), wv, 0, H / 2, 0, g);   /* open ended: the inside shows, and the yams sit down in it */
  mesh(new THREE.CircleGeometry(0.2, 16), solid(0x4a3a24, 1), 0, 0.03, 0, g).rotation.x = -PI2;   /* the floor */
  mesh(new THREE.CircleGeometry(0.226, 16), solid(0x6a5230, 1), 0, 0.44, 0, g).rotation.x = -PI2;   /* a cloth over what lies below, so the yams rest on something */
  const rim = mesh(new THREE.TorusGeometry(0.235, 0.014, 5, 18), solid(0x7a5a2a, 1), 0, H, 0, g); rim.rotation.x = PI2;
  const tones = [0x8a5a30, 0x9a6a3a, 0x7a4a28];
  for (let i = 0; i < 9; i++) {   /* long tubers lying along the basket's curve (each fits inside its wall), a ring of six, then three on top */
    const ring = i < 6, a = ring ? i / 6 * Math.PI * 2 + 0.3 : (i - 6) / 3 * Math.PI * 2, rho = ring ? 0.1 : 0.035, y = ring ? 0.495 : 0.565;
    const m = mesh(new THREE.SphereGeometry(0.068, 9, 6), solid(tones[i % 3], 1), Math.cos(a) * rho, y, Math.sin(a) * rho, g); m.scale.set(1.9, 0.9, 0.95); m.rotation.y = -a + PI2 + (ring ? 0 : 0.6); m.userData.rests = true;
  }
  return g;
}
export function provisionSack() {   /* a cloth sack of provisions: round in the belly, gathered and tied at the neck, the cloth above the string falling in a loose frill. Its belly stays inside the pannier wall; the tied neck stands above the rim. */
  const g = grp(), prof = [[0, 0], [0.09, 0.008], [0.16, 0.04], [0.205, 0.12], [0.22, 0.24], [0.21, 0.36], [0.195, 0.46], [0.185, 0.52], [0.15, 0.58], [0.09, 0.625], [0.068, 0.655], [0.09, 0.7], [0.115, 0.735], [0.1, 0.76]];
  const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 20), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), lump = 1 + 0.04 * Math.sin(a * 3 + y * 9) * Math.min(1, y * 5), frill = y > 0.66 ? 1 + 0.28 * Math.sin(a * 7 + 1) * Math.min(1, (y - 0.66) * 10) : 1, k = lump * frill; P.setX(i, x * k); P.setZ(i, z * k * 0.94); if (y > 0.66) P.setY(i, y + 0.02 * Math.sin(a * 7 + 1)); }   /* lumpy, a little flatter one way, the mouth ruffled */
  geo.computeVertexNormals(); mesh(geo, solid(0xc2ad78, 1, 0, { side: THREE.DoubleSide }), 0, 0, 0, g);
  const tie = mesh(new THREE.TorusGeometry(0.07, 0.014, 5, 12), solid(0x6a4a28, 1), 0, 0.65, 0, g); tie.rotation.x = PI2;   /* the string round the neck */
  return g;
}
/* Three bunches lying along the mule's back, tied round with rope, as they ride on the pack frame: stalks run fore and aft, between the frame's two
   crossed forks (engine/mule.js: forks at x -0.35 and 0.15 in the mule's space, side bars at y 1.43), the two lower bunches on the pad between the side
   bars and the third lying in the groove on top of them. Origin: 8 cm over the pad (1.54 m up), midway between the forks, so the lowest fingers rest on the pad. Scaled 0.9 by main.js loadItem. */
export function bananaLoad() {
  const g = grp(); [[0.0, -0.1, 0.1, 1.2], [0.0, 0.1, 0.1, 2.9], [0.02, 0.0, 0.3, 0.4]].forEach(([dx, z, y, spin], i) => { const b = bananaBunch(0.66); b.rotation.order = 'ZXY'; b.rotation.set(0, spin, -PI2); b.position.set(-0.24 + dx, y, z); g.add(b); b.userData.rests = true; });
  const rope = mesh(new THREE.TorusGeometry(0.2, 0.012, 5, 18), solid(0xb8a070, 1), 0, 0.2, 0, g); rope.rotation.y = PI2; rope.scale.set(1, 0.9, 1); rope.userData.rests = true; return g; }
/* a wide round market basket for carrying on the head, heaped with produce and covered at one side by a cloth. Its origin is the middle of its bottom. */
export function marketBasket(c = 0xb08a48) {
  const g = grp(), wv = std(T.weave([4, 1]), 0.95, { color: new THREE.Color(c).multiplyScalar(1.5) }); cyl(0.3, 0.2, 0.17, wv, 0, 0.085, 0, g, 16); const rim = mesh(new THREE.TorusGeometry(0.3, 0.018, 5, 18), solid(0x7a5a2a, 1), 0, 0.17, 0, g); rim.rotation.x = Math.PI / 2;
  const heap = mesh(new THREE.SphereGeometry(0.27, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), solid(0x6a8a3a, 1), 0, 0.15, 0, g); heap.scale.y = 0.35;
  [[0.1, 0.05, 0xe0a030], [-0.08, 0.1, 0xd8662a], [0.0, -0.12, 0xe8c040], [-0.14, -0.05, 0x8ab040], [0.15, -0.08, 0xd8662a], [0.03, 0.15, 0x8ab040]].forEach(([x, z, col], i) => mesh(new THREE.SphereGeometry(0.06, 8, 6), solid(col, 0.8), x, 0.23 + (i % 2) * 0.012, z, g));
  return g;
}

/* the mule is shared by every game: engine/mule.js (rigged, walks by itself; owner, 27 November 2026) */
export { mule, loadedMule } from "../../../engine/mule.js";
/* a spoked cart wheel in the x-y plane: a wooden rim with an iron tyre, a hub and spokes */
function cartWheel(r = 0.62, n = 10) {
  const g = grp(); const rim = mesh(new THREE.TorusGeometry(r - 0.04, 0.04, 6, 22), M.wood, 0, 0, 0, g); rim.scale.z = 0.8; const ty = mesh(new THREE.TorusGeometry(r, 0.014, 4, 22), M.iron, 0, 0, 0, g); ty.scale.z = 2.6;
  cyl(0.08, 0.08, 0.2, M.woodDark, 0, 0, 0, g, 10).rotation.x = Math.PI / 2; cyl(0.03, 0.03, 0.26, M.iron, 0, 0, 0, g, 6).rotation.x = Math.PI / 2;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = box(r - 0.1, 0.045, 0.035, M.wood, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0, g); sp.rotation.z = a; } return g;
}
/* a two-wheeled country cart: a boarded bed with side rails on stakes, an axle, two shafts for the mule and a prop leg so it stands level when nobody pulls it */
export function cart(L = 2.6, W = 1.4) {
  const g = grp(), pl = std(T.plank([122, 90, 60], 5, [1, 1], true), 0.95); box(L, 0.08, W, pl, 0, 0.72, 0, g);
  for (const s of [-1, 1]) { box(L, 0.06, 0.08, M.woodDark, 0, 0.66, s * (W / 2 - 0.2), g); for (const y of [0.9, 1.08]) box(L, 0.1, 0.035, M.wood, 0, y, s * (W / 2 - 0.02), g); for (let x = -L / 2 + 0.1; x <= L / 2; x += (L - 0.2) / 3) box(0.06, 0.44, 0.05, M.woodDark, x, 0.95, s * (W / 2 + 0.01), g); }
  for (const y of [0.9, 1.08]) box(0.035, 0.1, W, M.wood, -L / 2 + 0.02, y, 0, g);
  for (const s of [-1, 1]) { const w = cartWheel(); w.position.set(-0.2, 0.63, s * (W / 2 + 0.14)); g.add(w); }
  cyl(0.035, 0.035, W + 0.36, M.iron, -0.2, 0.63, 0, g, 8).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const sh = box(2.3, 0.06, 0.06, M.wood, L / 2 + 1.05, 0.72, s * 0.42, g); cyl(0.03, 0.03, 0.72, M.woodDark, L / 2 - 0.1, 0.36, s * 0.42, g, 6); }   /* the shafts, and a prop leg under the front of the bed on each side */
  return g;
}
export function surveyPole(c = 0xc03a2a) { const g = grp(); for (let i = 0; i < 6; i++) cyl(0.035, 0.035, 0.34, i % 2 ? M.white : solid(c, 0.8), 0, 0.17 + i * 0.34, 0, g, 6); return g; }


/* ---------- a country truck of the early 1950s, for the road above the crash site: a rounded bonnet, a cab with a split windscreen, mudguards,
   round head lamps and a wooden stake bed. It faces +x. A general picture of trucks of that time, not a copy of one make. ---------- */
/* a country lorry: the engine's (engine/roadcars.js bonnetLorry: a long bonnet, rounded wings, a split windscreen, a wooden stake body). This
   game's own copy of the older truck is gone (rule 10; 28 November 2026). It faces +x and keeps the old one's place: from x = -2.9 to 2.35. */
export function truck(c = 0x2f5f6a) { const g = grp(), l = bonnetLorry({ colour: c }); l.position.x = -0.28; g.add(l); return g; }

/* ---------- a stretcher: a door or board with a blanket, carried by two people (no one lies on it, and nothing is shown) ---------- */
export function board(len = 1.9) { const g = grp(); box(len, 0.06, 0.62, M.wood, 0, 0.9, 0, g); box(len * 0.8, 0.05, 0.5, solid(0xb86a3c, 1), 0, 0.96, 0, g); return g; }

/* ---------- people's accessories: props held or worn, parented to a character's bones ---------- */
export function attach(model, boneName, obj, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {   /* pos in metres, in the bone's own directions; scale is the size you want in the world */
  const b = model.getObjectByName('mixamorig' + boneName); if (!b) return null; model.updateMatrixWorld(true);
  const sw = new THREE.Vector3(); b.getWorldScale(sw); const k = sw.x || 1; const wrap = new THREE.Group();
  wrap.position.set(pos[0] / k, pos[1] / k, pos[2] / k); wrap.rotation.set(...rot); wrap.scale.setScalar(scale / k); wrap.add(obj); b.add(wrap); return wrap;
}

/* hold(): carry an item in a hand (or on the head) so it hangs upright whatever the body's own hand axes are.
   The character must already be posed (its mixer updated once). The item's origin is its bottom centre; handleY is the height of its handle above that origin.
   For a hand: the handle goes at the hand, pushed `out` metres away from the body so the item clears the hip and thigh. For the head: the item rests `dy` above the head bone.
   (engine/audit.js, auditHeld, checks the result: at the hand, upright, clear of the body.) */
export function hold(model, boneName, obj, { handleY = 0.4, scale = 1, out = 0.14, dy = null, yaw = 0 } = {}) {
  const bone = model.getObjectByName('mixamorig' + boneName); if (!bone) return null; model.updateMatrixWorld(true);
  const bp = bone.getWorldPosition(new THREE.Vector3()), bq = bone.getWorldQuaternion(new THREE.Quaternion()), bs = bone.getWorldScale(new THREE.Vector3()).x || 1, mq = model.getWorldQuaternion(new THREE.Quaternion());
  const hips = model.getObjectByName('mixamorigHips'), hp = hips ? hips.getWorldPosition(new THREE.Vector3()) : bp.clone(); const away = new THREE.Vector3(bp.x - hp.x, 0, bp.z - hp.z); if (away.lengthSq() < 1e-4) away.set(1, 0, 0).applyQuaternion(mq); away.normalize();
  const world = bp.clone().addScaledVector(away, dy === null ? out : 0); world.y += dy === null ? -handleY * scale : dy;   /* where the item's origin goes */
  const wrap = new THREE.Group(); bone.add(wrap); wrap.position.copy(bone.worldToLocal(world.clone())); wrap.quaternion.copy(bq).invert().multiply(mq); wrap.scale.setScalar(scale / bs); obj.rotation.y = yaw; wrap.add(obj); return wrap;
}

/* ---------- the mento band's instruments: the engine's (engine/instruments.js), a guitar, a banjo and the rumba box, modelled on 1950s mento bands,
   with the players' hands on them (playInstrument). Until 6 December 2026 these were a figure eight of two discs and a disc on a stick, and the owner
   said "the band is not holding the instruments properly". ---------- */
export { guitar, banjo, rumbaBox } from '../../../engine/instruments.js';
