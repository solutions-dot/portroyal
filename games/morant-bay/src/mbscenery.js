/* The things of St Thomas-in-the-East in 1865 that the shared scenery does not have. What each is modelled on is in docs/games/morant-bay.md
   ("Places and looks"); where no source was found it says "a general picture" there.
   - A wattle-and-daub house with a thatched hip roof: the country houses of the 1865 album photographs and the later prints. General picture.
   - The Native Baptist chapel at Stony Gut: no picture of it is known. A long thatched house of the same build, with benches inside. General picture.
   - The court-house at Morant Bay: after the Illustrated London News engraving of 9 December 1865 (from a naval officer's sketch), "a long low
     building with a row of round arches". Its exact look is not known; this is that engraving's building.
   - The temporary court-house where courts-martial sat: after the second engraving: an open shed on posts under a shingle roof.
   - Market sheds, a two-storey house with a louvred upper floor (the engraving), a school-house of boards. */
import * as THREE from "three";
import { T, std, solid, mesh, box, cyl, plane, grp, rng, cv } from "./gfx.js";
import { groundTex } from "../../../engine/ground.js";
let _ash = null; const ASH = () => _ash || (_ash = new THREE.MeshStandardMaterial({ map: groundTex("gravel", [2, 2], [62, 58, 54]), roughness: 1 }));
import { dugOut, rowBoat } from "../../../engine/boats.js";
import { candleFlame } from "../../../engine/flame.js";
import { hangingNoose } from "../../../engine/rope-wind.js";
import * as W from "./world.js";
import { M, roof as hipRoofS } from "./scenery.js";

const DAUB = () => M.daub(),
  THATCH = () => M.thatch(),
  SHINGLE = () => M.shingle(),
  CHAR = solid(0x1d1814, 1),
  WOOD = W.WM.wood,
  DARKW = W.WM.woodDark;

/* a thatched hip roof (four slopes) over a w by d box at height h: a pyramid stretched, with a short ridge */
function thatchRoof(w, d, h, rise, g, over = 0.5) {
  const geo = new THREE.BufferGeometry(),
    X = w / 2 + over,
    Z = d / 2 + over,
    rx = Math.max(0, (w - d) / 2),
    v = [-X, 0, -Z, X, 0, -Z, X, 0, Z, -X, 0, Z, -rx, rise, 0, rx, rise, 0],
    idx = [0, 4, 5, 0, 5, 1, 1, 5, 2, 2, 5, 4, 2, 4, 3, 3, 4, 0];
  const pos = [],
    uv = [];
  for (const i of idx) {
    pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    uv.push((v[i * 3] + v[i * 3 + 2]) * 0.4, v[i * 3 + 1] * 0.8);
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, THATCH());
  m.material.side = THREE.DoubleSide;
  m.position.y = h;
  m.castShadow = true;
  g.add(m);
  /* a thick thatch edge, so the roof does not read as paper */
  for (const [len, x, z, ry] of [[2 * X, 0, -Z, 0], [2 * X, 0, Z, 0], [2 * Z, -X, 0, Math.PI / 2], [2 * Z, X, 0, Math.PI / 2]]) box(len, 0.16, 0.22, THATCH(), x, h - 0.02, z, g).rotation.y = ry;
  return m;
}

/* The doors and windows of every building here were flat black rectangles (owner, 7 December 2026: "should these doors and windows show more
   definition"). An opening now has a deep casing (jambs, lintel, sill) standing proud of the wall, a dim room behind it that is not black (a
   warm dark wall, a paler floor band and a glow from a far window), and, for a window, glass in a sash with bars. */
const ROOM_A = new THREE.MeshBasicMaterial({ color: 0x2b2118 }),
  ROOM_B = new THREE.MeshBasicMaterial({ color: 0x4a3b2a }),
  GLASS = new THREE.MeshStandardMaterial({ color: 0x2c3a44, roughness: 0.15, metalness: 0.2 });
function casing(g, x, cy, z, ow, oh, M, depth = 0.12, bar = 0.09) {
  for (const sx of [-1, 1]) box(bar, oh + bar, depth, M, x + sx * (ow / 2 + bar / 2), cy, z + depth / 2, g);
  box(ow + 2 * bar + 0.06, bar, depth + 0.04, M, x, cy + oh / 2 + bar / 2, z + depth / 2 + 0.02, g);   /* the lintel */
  box(ow + 2 * bar + 0.12, 0.06, depth + 0.1, M, x, cy - oh / 2 - 0.03, z + (depth + 0.1) / 2, g);   /* the sill */
}
function room(g, x, cy, z, ow, oh) {
  box(ow, oh, 0.04, ROOM_A, x, cy, z, g);
  box(ow * 0.5, oh * 0.5, 0.02, ROOM_B, x + ow * 0.12, cy + oh * 0.08, z + 0.03, g);   /* the light of a far window on the back wall */
  box(ow, Math.min(0.14, oh * 0.1), 0.02, ROOM_B, x, cy - oh / 2 + 0.07, z + 0.03, g);   /* the floor, paler */
}
function sash(g, x, cy, z, ow, oh, M) {   /* glass in a window with a cross of bars */
  box(ow, oh, 0.03, GLASS, x, cy, z, g);
  box(0.035, oh, 0.05, M, x, cy, z + 0.03, g);
  for (const f of [-1 / 6, 1 / 6]) box(ow, 0.03, 0.05, M, x, cy + oh * f * 1.5, z + 0.03, g);
}
/* a country house of wattle and daub: one or two rooms, a thatched roof, a plank door and a window with a board shutter.
   burnt: the roof gone, the walls blackened and broken down, the door posts charred (after the soldiers came, 19 October 1865) */
export function wattleHouse(w = 4.6, d = 3.4, { h = 2.1, seed = 1, burnt = false, open = 1.1 } = {}) {
  const g = grp(),
    r = rng(seed);
  if (!burnt) {
    box(w, h, d, DAUB(), 0, h / 2, 0, g);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) cyl(0.08, 0.09, h + 0.1, DARKW, x, h / 2 + 0.05, z, g, 6);
    thatchRoof(w, d, h, 1.7 + r() * 0.3, g);
    room(g, w * 0.18, 0.875, d / 2 + 0.01, 0.86, 1.75);
    casing(g, w * 0.18, 0.875, d / 2, 0.86, 1.75, DARKW);
    box(1.0, 0.07, 0.3, solid(0x7a6a52, 1), w * 0.18, 0.035, d / 2 + 0.15, g);   /* the door step */
    const leaf = box(0.84, 1.72, 0.05, WOOD, w * 0.18 + 0.42, 0.87, d / 2 + 0.03, g);
    leaf.geometry.translate(0.42, 0, 0);
    leaf.position.x = w * 0.18 - 0.42;
    leaf.rotation.y = -open;
    g.userData.door = leaf;
    for (const k of [0.21, 0.42, 0.63]) for (const pz of [0.027, -0.027]) box(0.012, 1.7, 0.008, DARKW, k, 0, pz, leaf);   /* the plank seams */
    for (const py of [-0.6, 0.6]) {
      box(0.84, 0.08, 0.012, DARKW, 0.42, py, 0.03, leaf);   /* the ledges across the planks */
      box(0.1, 0.03, 0.02, solid(0x2a2a2c, 0.5), 0.05, py, 0.036, leaf);   /* the hinge straps */
    }
    room(g, -w * 0.25, 1.25, d / 2 + 0.01, 0.5, 0.46);
    casing(g, -w * 0.25, 1.25, d / 2, 0.5, 0.46, DARKW, 0.1, 0.07);
    const shut = box(0.5, 0.46, 0.04, WOOD, -w * 0.25 - 0.44, 1.25, d / 2 + 0.05, g);
    shut.rotation.y = 0.15;
    for (const k of [-0.12, 0.12]) box(0.5, 0.025, 0.012, DARKW, 0, k, 0.025, shut);   /* battens on the shutter */
    box(w + 0.1, 0.18, d + 0.1, solid(0x6e5c46, 1), 0, 0.09, 0, g);   /* the beaten earth footing */
  } else {
    const wallM = solid(0x4a3f34, 1);
    for (const [len, x, z, ry, k] of [[w, 0, -d / 2, 0, 0.9], [d, -w / 2, 0, Math.PI / 2, 0.55], [d, w / 2, 0, Math.PI / 2, 0.7], [w * 0.4, -w * 0.3, d / 2, 0, 0.45]]) {
      const hh = h * (k - r() * 0.2);
      box(len, hh, 0.16, wallM, x, hh / 2, z, g).rotation.y = ry;
    }
    for (const x of [-w / 2, w / 2]) cyl(0.07, 0.09, h * 0.8, CHAR, x, h * 0.4, d / 2, g, 5);
    for (let i = 0; i < 5; i++) {
      const p = cyl(0.05, 0.06, 2.4, CHAR, (r() - 0.5) * w * 0.8, 0.12, (r() - 0.5) * d * 0.7, g, 5);
      p.rotation.z = Math.PI / 2 - 0.15 + r() * 0.3;
      p.rotation.y = r() * 3;
    }
    const ash = mesh(new THREE.CircleGeometry(1, 14), ASH(), 0, 0.02, 0, g);   /* grey ash and grit (the shared gravel picture, dark) */
    ash.rotation.x = -Math.PI / 2;
    ash.scale.set(w * 0.5, d * 0.5, 1);
  }
  return g;
}

/* the chapel at Stony Gut: no picture is known. A long wattle house with a thatched roof, its door in the gable end, benches inside */
export function bushChapel(w = 5.4, d = 10, { burnt = false, seed = 3 } = {}) {
  const g = grp(),
    h = 2.5;
  if (burnt) {
    const b = wattleHouse(w, d, { h, seed, burnt: true });
    g.add(b);
    return g;
  }
  /* the walls stop short of the eaves (an open band for air and light, as country chapels were built), the posts carry the roof */
  box(w, 1.5, 0.14, DAUB(), 0, 0.75, -d / 2, g);
  for (const s of [-1, 1]) box(0.14, 1.5, d, DAUB(), s * w / 2, 0.75, 0, g);
  for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) box(w / 2 - 1.2 > 0 ? (w - 2) / 2 : 0.8, 1.5, 0.14, DAUB(), x * 0.85, 0.75, d / 2, g);
  for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) cyl(0.08, 0.1, h, DARKW, s * w / 2, h / 2, -d / 2 + (i * d) / 5, g, 6);
  thatchRoof(w, d, h, 2.2, g, 0.6);
  for (let i = 0; i < 5; i++) {   /* benches: planks on stakes, facing the far end */
    const z = -d / 2 + 2.2 + i * 1.4;
    for (const s of [-1, 1]) {
      box(1.7, 0.06, 0.3, WOOD, s * 1.15, 0.44, z, g);
      for (const dx of [-0.7, 0.7]) box(0.07, 0.42, 0.07, DARKW, s * 1.15 + dx, 0.21, z, g);
    }
  }
  box(1.0, 0.95, 0.6, WOOD, 0, 0.475, -d / 2 + 0.9, g);   /* the leader's table */
  return g;
}

/* a field of sugar cane, about three metres high, as one instanced set of stalks with their leaves. area: [x0, z0, x1, z1] in the group */
export function caneField(area, { seed = 5, step = 0.55, h = 3.0, clear = [] } = {}) {
  const g = grp(),
    r = rng(seed),
    pts = [];
  for (let x = area[0]; x < area[2]; x += step)
    for (let z = area[1]; z < area[3]; z += step * 0.8) {
      const px = x + (r() - 0.5) * step * 0.7,
        pz = z + (r() - 0.5) * step * 0.5;
      if (clear.some(([a, b, c, d]) => px > a && px < c && pz > b && pz < d)) continue;
      pts.push([px, pz, h * (0.8 + r() * 0.35), r() * 6.28, (r() - 0.5) * 0.12]);
    }
  const stalk = new THREE.CylinderGeometry(0.022, 0.03, 1, 5);
  stalk.translate(0, 0.5, 0);
  const leafG = new THREE.PlaneGeometry(0.12, 1.5);
  leafG.translate(0, 0.75, 0);
  const sM = solid(0x8a9a52, 0.9),
    lM = new THREE.MeshStandardMaterial({ color: 0x6f8f3a, roughness: 0.9, side: THREE.DoubleSide });
  const S = new THREE.InstancedMesh(stalk, sM, pts.length),
    L = new THREE.InstancedMesh(leafG, lM, pts.length * 4),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler();
  let li = 0;
  pts.forEach(([x, z, hh, a, lean], i) => {
    m.compose(new THREE.Vector3(x, 0, z), q.setFromEuler(e.set(lean, a, lean * 0.6)), new THREE.Vector3(1, hh, 1));
    S.setMatrixAt(i, m);
    for (let k = 0; k < 4; k++) {
      const y = hh * (0.55 + k * 0.12),
        ang = a + k * 1.7;
      m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0.9 + r() * 0.5, ang, 0, "YXZ")), new THREE.Vector3(1, 0.8 + r() * 0.4, 1));
      L.setMatrixAt(li++, m);
    }
  });
  L.count = li;
  for (const o of [S, L]) {
    o.castShadow = true;
    o.receiveShadow = true;
    o.userData.noBatch = true;
    g.add(o);
  }
  g.userData.cane = true;
  return g;
}

/* yam hills: heaped earth with a tall stick for the vine, as provision grounds were planted. dry: the vines withered (the drought of 1865) */
export function yamHills(n, area, { seed = 9, dry = true } = {}) {
  /* yam hills as they are made in Jamaica: a heap of loosened earth about knee high, hoed up into a cone with clods on it, a tall stick
     (a "yam stick") pushed in, and the yam vine twining up it with heart-shaped leaves on short stalks. In the dry year of 1865 the leaves
     are few, yellowed and brown, thinner toward the top. (owner, 23 November 2026: "they just look like dirt mounds") */
  const g = grp(),
    r = rng(seed),
    earth = std(T.dirt([1, 1], dry ? [140, 106, 74] : [104, 78, 54]), 1),
    clod = solid(dry ? 0x7a5c3e : 0x5a4430, 1),
    leafCols = dry ? [0x8a8a3a, 0xa08a3a, 0x7a6a3a, 0x6f7a34] : [0x4f7a32, 0x5a8a36, 0x466e2c];
  const heart = new THREE.Shape();   /* a yam leaf: a heart, pointed at the tip */
  heart.moveTo(0, 0);
  heart.bezierCurveTo(-0.05, 0.02, -0.06, 0.07, 0, 0.12);
  heart.bezierCurveTo(0.06, 0.07, 0.05, 0.02, 0, 0);
  const leafG = new THREE.ShapeGeometry(heart, 4),
    leafM = leafCols.map((c) => solid(c, 0.9, 0, { side: THREE.DoubleSide }));
  const cols = Math.ceil(Math.sqrt(n * ((area[2] - area[0]) / (area[3] - area[1]))));
  for (let i = 0; i < n; i++) {
    const x = area[0] + ((i % cols) + 0.5) * ((area[2] - area[0]) / cols) + (r() - 0.5) * 0.3,
      z = area[1] + (Math.floor(i / cols) + 0.5) * 1.3 + (r() - 0.5) * 0.3;
    if (z > area[3]) break;
    /* the hill: a hoed cone, lumpy, wider than tall, its top a little flattened */
    const hg = new THREE.SphereGeometry(0.5, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), hp = hg.attributes.position;
    for (let k = 0; k < hp.count; k++) {
      const hx = hp.getX(k), hy = hp.getY(k), hz = hp.getZ(k), f = 1 + (r() - 0.5) * 0.16 * (hy > 0.02 ? 1 : 0);
      hp.setXYZ(k, hx * f, Math.min(hy * (0.9 + r() * 0.15), 0.42), hz * f);
    }
    hg.computeVertexNormals();
    const hill = mesh(hg, earth, x, 0, z, g);
    hill.scale.set(1, 0.85, 1);
    for (let c = 0; c < 4; c++) {   /* clods of hoed earth on its sides */
      const a = r() * 6.28, d = 0.22 + r() * 0.2, cl = mesh(new THREE.DodecahedronGeometry(0.05 + r() * 0.04, 0), clod, x + Math.cos(a) * d, 0.18 - d * 0.35, z + Math.sin(a) * d, g);
      cl.rotation.set(r() * 3, r() * 3, 0);
    }
    const lean = (r() - 0.5) * 0.12,
      H = 1.6 + r() * 0.4,
      st = cyl(0.014, 0.022, H, DARKW, x + 0.04, 0.3 + H / 2, z, g, 5);
    st.rotation.z = lean;
    /* the vine: a thin stem spiralling up the stick, and leaves on it, more and bigger low down */
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24, y = 0.32 + t * (H * 0.85), a = t * 9 + i;
      pts.push(new THREE.Vector3(x + 0.04 - Math.sin(lean) * (y - 0.3) + Math.cos(a) * 0.03, y, z + Math.sin(a) * 0.03));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.005, 4), solid(dry ? 0x7a6a3a : 0x3e6a2a, 1), 0, 0, 0, g);
    const nl = dry ? 10 : 14;
    for (let k = 0; k < nl; k++) {
      const t = Math.pow(k / nl, 1.3), p = pts[Math.min(24, Math.round(t * 24))], a = r() * 6.28,
        lf = mesh(leafG, leafM[Math.floor(r() * leafM.length)], p.x + Math.cos(a) * 0.04, p.y, p.z + Math.sin(a) * 0.04, g),
        sc = 2.0 - t * 0.9;
      lf.scale.setScalar(sc);
      lf.rotation.set(-0.9 + r() * 0.5, a + Math.PI / 2, (r() - 0.5) * 0.6, "YXZ");   /* hanging out and down from the stem, as a leaf on a stalk does */
    }
  }
  return g;
}
/* a plantain: a soft trunk and a few big leaves, torn by the wind; dry ones browner */
export function plantain(h = 3.2, seed = 1, dry = false) {
  const g = grp(),
    r = rng(seed);
  cyl(0.1, 0.13, h * 0.6, solid(0x7c8a4a, 1), 0, h * 0.3, 0, g, 7);
  const lm = new THREE.MeshStandardMaterial({ color: dry ? 0x8c8a48 : 0x5f8a3a, roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const L = plane(0.5, 1.8, lm, 0, 0, 0, g);
    L.geometry.translate(0, 0.9, 0);
    L.position.y = h * 0.58;
    L.rotation.set(0.7 + r() * 0.5, i * 1.05 + r() * 0.3, 0, "YXZ");
  }
  return g;
}

/* a guinep tree, broad and dense: the meeting of 12 August 1865 was held in the market place in front of the court-house "under a gynnep tree" (Report p.32) */
export function guinep(h = 8, seed = 2) {
  const g = grp(),
    r = rng(seed),
    bark = solid(0x5a4a3c, 1),
    leaf = solid(0x3f6a2e, 0.95);
  cyl(0.28, 0.4, h * 0.45, bark, 0, h * 0.225, 0, g, 8);
  /* the limbs grow out of the top of the trunk and lean out into the crown (owner, 23 November 2026: placed by their middles, their lower ends
     stuck out below the leaves as cut stumps) */
  for (let i = 0; i < 4; i++) {
    const L = h * 0.34, pv = grp(g, 0, h * 0.43, 0), b = cyl(0.09, 0.17, L, bark, 0, L / 2, 0, pv, 6);
    pv.rotation.set(0.5 + r() * 0.15, i * 1.57 + r() * 0.4, 0, "YXZ");
  }
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28,
      d = r() * h * 0.28;
    const c = mesh(new THREE.IcosahedronGeometry(h * (0.16 + r() * 0.08), 1), leaf, Math.cos(a) * d, h * (0.68 + r() * 0.2), Math.sin(a) * d, g);
    c.scale.y = 0.7;
  }
  return g;
}

/* the court-house at Morant Bay as the engraving of 1865 shows it from the sea: a long low building of masonry with a row of round arches
   along its front (an open arcade), a hipped roof. state: "whole", "burnt" (the roof gone, the arches blackened) */
export function courthouse({ w = 22, d = 9, h = 4.6, arches = 7, state = "whole" } = {}) {
  const g = grp(),
    burnt = state === "burnt",
    wallM = burnt ? std(T.plaster([120, 112, 100], [4, 1]), 1) : std(T.plaster([222, 214, 192], [4, 1]), 1),
    trim = burnt ? solid(0x3a332c, 1) : solid(0xd2c8ae, 0.95),
    inner = burnt ? solid(0x221d18, 1) : solid(0x6a5e4e, 1);
  const D = 2.4;   /* the depth of the arcade in front of the rooms */
  box(w + 0.6, 0.45, d + 0.6, std(T.stone([170, 164, 150], [6, 2]), 1), 0, 0.225, 0, g);   /* the stone platform, three steps up */
  for (let i = 0; i < 3; i++) box(w * 0.3, 0.15, 0.4, std(T.stone([176, 170, 156], [3, 1]), 1), 0, 0.079 + i * 0.15, d / 2 + 0.3 + (2 - i) * 0.4 - 0.4, g);
  box(w, h, 0.3, inner, 0, 0.45 + h / 2, d / 2 - D, g);   /* the inner wall behind the arcade */
  for (const [len, z] of [[w, -d / 2]]) box(len, h, 0.4, wallM, 0, 0.45 + h / 2, z, g);
  for (const s of [-1, 1]) box(0.4, h, d, wallM, (s * w) / 2, 0.45 + h / 2, 0, g);
  /* the arcade front: piers and round arches */
  const span = w / arches,
    ah = h * 0.72,
    pierW = span * 0.28;
  for (let i = 0; i <= arches; i++) box(pierW, h, 0.5, wallM, -w / 2 + i * span, 0.45 + h / 2, d / 2, g);
  for (let i = 0; i < arches; i++) {
    const x = -w / 2 + (i + 0.5) * span,
      rr = (span - pierW) / 2;
    const top = new THREE.Shape();
    top.moveTo(-span / 2, 0);
    top.lineTo(span / 2, 0);
    top.lineTo(span / 2, -(h - ah));
    top.lineTo(rr, -(h - ah));
    top.absarc(0, -(h - ah), rr, 0, Math.PI, false);
    top.lineTo(-span / 2, -(h - ah));
    const sp = mesh(new THREE.ExtrudeGeometry(top, { depth: 0.5, bevelEnabled: false, curveSegments: 10 }), wallM, x, 0.45 + h, d / 2 - 0.25, g);
    sp.position.y = 0.45 + h;
    sp.geometry.translate(0, 0, 0);
  }
  box(w + 0.5, 0.3, 0.6, trim, 0, 0.45 + h + 0.15, d / 2, g);   /* the cornice */
  /* the doors and windows of the rooms inside the arcade: each opening has a plain frame, and its leaves stand open against the wall (panelled doors,
     board shutters), with the dark room behind. They were flat black squares (owner, 29 November 2026, film review) */
  const leafM = burnt ? CHAR : W.WM.wood, zf = d / 2 - D + 0.15;
  for (let i = 0; i < arches; i++) {
    const x = -w / 2 + (i + 0.5) * span, door = !(i % 2), ow = door ? 1.4 : 1.1, oh = door ? 2.5 : 1.3, cy = (burnt ? 0.457 : 0.454) + (door ? 1.25 : 1.9);
    room(g, x, cy, zf, ow, oh);   /* the room beyond, dim but not black */
    casing(g, x, cy, zf, ow, oh, trim, 0.14, 0.11);   /* the frame stands proud of the wall */
    if (door) box(ow + 0.3, 0.1, 0.46, std(T.stone([176, 170, 156], [3, 1]), 1), x, 0.5, zf + 0.23, g);   /* the doorstep */
    else sash(g, x, cy, zf + 0.04, ow, oh, trim);   /* glass and bars in the window */
    for (const sx of [-1, 1]) {   /* the leaves, opened back against the wall either side */
      const lf = box(ow / 2, oh - 0.04, 0.05, leafM, 0, 0, 0, g); lf.geometry.translate(-sx * ow / 4, 0, 0);
      lf.position.set(x + sx * (ow / 2 + 0.1), cy, zf + 0.08); lf.rotation.y = Math.PI + sx * 0.22;   /* swung right round, lying back against the wall beside the opening */
      if (door) for (const py of [-0.55, 0.45]) for (const pz of [0.03, -0.03]) box(ow / 2 - 0.16, 0.6, 0.02, W.WM.dark2 || solid(0x9a764c, 0.9), -sx * ow / 4, py, pz, lf);   /* two raised panels on each face of each door leaf */
      else for (let k = 0; k < 4; k++) for (const pz of [0.03, -0.03]) box(ow / 2 - 0.08, 0.025, 0.02, trim, -sx * ow / 4, -oh / 2 + 0.2 + k * (oh - 0.4) / 3, pz, lf);   /* battens across each shutter */
    }
  }
  /* arched end windows */
  for (const s of [-1, 1]) for (const z of [-d / 4, d / 8]) box(0.05, 1.8, 1.0, W.WM.dark, s * (w / 2 + 0.21), 2.2, z, g);
  if (!burnt) {
    const rf = hipRoofS(w + 0.6, d + 0.6, 2.4, 0.4);
    rf.position.y = 0.45 + h + 0.3;
    g.add(rf);
  } else {
    for (let i = 0; i < 6; i++) {   /* a few charred roof beams fallen across the walls */
      const b = box(0.2, 0.22, d * 0.9, CHAR, -w / 2 + 2 + i * (w - 4) / 5, 0.45 + h - 0.6 - (i % 2) * 1.2, 0, g);
      b.rotation.x = (i % 2 ? 0.3 : -0.2);
    }
    for (let i = 0; i <= arches; i++) box(pierW + 0.02, 1.2, 0.52, solid(0x2a241e, 1), -w / 2 + i * span, 0.45 + h - 0.6, d / 2, g);   /* soot over the arches */
  }
  g.userData.size = { w, d, h: 0.45 + h, ridge: 0.45 + h + 2.7, arcade: D };
  return g;
}

/* the school-house beside the court-house: a building of boards on a stone footing, a shingle roof. It was set alight first (Report p.12). */
export function schoolhouse(w = 9, d = 6, { burnt = false } = {}) {
  const g = grp(),
    h = 3.4;
  if (burnt) {
    g.add(wattleHouse(w, d, { h, burnt: true, seed: 11 }));
    return g;
  }
  const boards = std(T.plank([150, 120, 88], 6, [3, 1], true), 0.95);
  box(w + 0.3, 0.5, d + 0.3, std(T.stone([168, 160, 146], [4, 2]), 1), 0, 0.25, 0, g);
  box(w, h, d, boards, 0, 0.5 + h / 2, 0, g);
  const sTrim = solid(0xd8ceb4, 0.95);
  for (let i = 0; i < 4; i++) {
    room(g, -w / 2 + 1.4 + i * 2.1, 2.3, d / 2 + 0.01, 0.8, 1.2);
    casing(g, -w / 2 + 1.4 + i * 2.1, 2.3, d / 2, 0.8, 1.2, sTrim, 0.08, 0.07);
    sash(g, -w / 2 + 1.4 + i * 2.1, 2.3, d / 2 + 0.03, 0.8, 1.2, sTrim);
  }
  room(g, 0, 1.55, d / 2 + 0.02, 1.0, 2.1);
  casing(g, 0, 1.55, d / 2, 1.0, 2.1, sTrim, 0.1, 0.09);
  box(1.3, 0.1, 0.4, std(T.stone([176, 170, 156], [3, 1]), 1), 0, 0.55, d / 2 + 0.2, g);   /* the doorstep */
  const rf = hipRoofS(w + 0.4, d + 0.4, 2.0, 0.4);
  rf.position.y = 0.5 + h;
  g.add(rf);
  g.userData.size = { w, d, h: 0.5 + h, ridge: 0.5 + h + 2 };
  return g;
}

/* a market shed: a shingle roof on posts over a row of stall boards. Under the boards a child can hide (chapter 4). */
export function marketShed(w = 10, d = 4, { stalls = 4 } = {}) {
  const g = grp(),
    h = 2.6;
  for (let i = 0; i <= stalls; i++) for (const s of [-1, 1]) cyl(0.08, 0.1, h, DARKW, -w / 2 + (i * w) / stalls, h / 2, (s * d) / 2, g, 6);
  const rf = hipRoofS(w + 0.4, d + 0.8, 1.2, 0.4);
  rf.position.y = h;
  g.add(rf);
  for (let i = 0; i < stalls; i++) {
    const x = -w / 2 + (i + 0.5) * (w / stalls);
    box(w / stalls - 0.4, 0.07, 1.3, WOOD, x, 0.9, -0.4, g);   /* the stall board */
    for (const dx of [-0.45, 0.45]) for (const dz of [-0.58, 0.58]) box(0.08, 0.9, 0.08, DARKW, x + dx * (w / stalls - 0.4), 0.45, -0.4 + dz, g);
    box(w / stalls - 0.4, 0.55, 0.04, solid(0x8a7656, 1), x, 0.6, 0.27, g);   /* a sacking curtain hung along the front of the board */
  }
  return g;
}

/* a two-storey house: a masonry ground floor, a boarded upper floor with louvred windows all round, a hip roof (the engraving's house on the rise) */
export function louvreHouse(w = 9, d = 7) {
  const g = grp();
  box(w, 3, d, std(T.plaster([214, 204, 182], [3, 1]), 1), 0, 1.5, 0, g);
  box(w + 0.6, 2.8, d + 0.6, std(T.plank([200, 190, 168], 6, [3, 1], true), 0.95), 0, 4.4, 0, g);
  for (let i = 0; i < 5; i++) box(1.1, 1.5, 0.06, solid(0x4a5a46, 0.9), -w / 2 + 1 + i * ((w - 2) / 4), 4.4, d / 2 + 0.32, g);
  for (let i = 0; i < 3; i++) box(0.9, 1.6, 0.05, W.WM.dark, -w / 3 + i * (w / 3), 1.5, d / 2 + 0.01, g);
  const rf = hipRoofS(w + 1, d + 1, 2.4, 0.5);
  rf.position.y = 5.8;
  g.add(rf);
  return g;
}

/* the temporary court-house of the engraving: an open shed on squared posts under a steep shingle roof, a long table and benches under it */
export function courtShed(w = 12, d = 6) {
  const g = grp(),
    h = 2.8;
  for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) box(0.16, h, 0.16, solid(0xd8cfb8, 0.95), -w / 2 + (i * w) / 5, h / 2, (s * d) / 2, g);
  const rf = hipRoofS(w + 0.8, d + 1.2, 2.8, 0.5);
  rf.position.y = h;
  g.add(rf);
  box(5, 0.08, 1.1, WOOD, 0, 0.82, -1.2, g);
  for (const dx of [-2.3, 2.3]) for (const dz of [-0.45, 0.45]) box(0.08, 0.8, 0.08, DARKW, dx, 0.4, -1.2 + dz, g);
  for (const z of [0.6, 1.8]) {
    box(6, 0.06, 0.32, WOOD, 0, 0.45, z, g);
    for (const dx of [-2.6, 0, 2.6]) box(0.07, 0.43, 0.07, DARKW, dx, 0.215, z, g);
  }
  return g;
}
/* a boardwalk on short posts, as in the engraving */
export function boardwalk(len = 8) {
  const g = grp();
  box(len, 0.06, 1.0, solid(0x9a8462, 1), 0, 0.42, 0, g);
  for (let x = -len / 2 + 0.4; x < len / 2; x += 1.4) for (const z of [-0.4, 0.4]) box(0.12, 0.4, 0.12, DARKW, x, 0.2, z, g);
  return g;
}
/* a flagpole */
export function flagpole(h = 12) {
  const g = grp();
  cyl(0.06, 0.1, h, solid(0xd8d2c0, 0.9), 0, h / 2, 0, g, 6);
  return g;
}
/* a far gallows, a dark frame only, seen against the dawn (chapter 6). Never anyone on it. */
export function farGallows() {
  const g = grp(),
    m = W.WM.dark;
  box(3.4, 0.25, 2.2, m, 0, 1.6, 0, g);
  for (const [x, z] of [[-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1]]) box(0.16, 1.6, 0.16, m, x, 0.8, z, g);
  for (const x of [-1.4, 1.4]) box(0.2, 3.6, 0.2, m, x, 3.4, 0, g);
  box(3.2, 0.2, 0.2, m, 0, 5.2, 0, g);
  /* the rope, with its noose, hanging empty from the beam (owner, 23 November 2026). Nobody is on it: the game never shows a hanging. It sways gently in the wind (engine/rope-wind.js, owner, 7 December 2026). */
  const noose = hangingNoose({ drop: 1.3 });
  noose.position.set(0.3, 5.1, 0);
  g.add(noose);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
/* a cave mouth in a limestone face: a dark hollow framed by rock, ferns at its lip (chapter 5) */
export function caveMouth(seed = 4) {
  const g = grp(),
    r = rng(seed),
    rock = solid(0x8c8676, 1, 0, { flatShading: true });
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI,
      R = 2.1 + r() * 0.5;
    const b = mesh(new THREE.DodecahedronGeometry(1.1 + r() * 0.6, 0), rock, Math.cos(a) * R, Math.sin(a) * R * 1.05, -0.3, g);
    b.scale.set(1, 0.9, 1.2);
  }
  for (let i = 0; i < 6; i++) mesh(new THREE.DodecahedronGeometry(1.4 + r() * 0.8, 0), rock, (r() - 0.5) * 7, 3.4 + r() * 1.6, -1 - r(), g);
  const hole = mesh(new THREE.CircleGeometry(1.75, 16, 0, Math.PI), W.WM.dark, 0, 0.02, -0.2, g);
  hole.scale.y = 1.15;
  const inner = mesh(new THREE.CylinderGeometry(1.7, 1.7, 3.2, 14, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x15120f, side: THREE.BackSide, roughness: 1 }), 0, 0, -1.8, g);
  inner.userData.plain = 'the dark inside of a cave, seen only as a shadow';
  inner.rotation.x = Math.PI / 2;
  g.userData.cave = true;
  return g;
}

/* the Rodney Memorial on the north side of the square at Spanish Town (built 1783 to 1789, so there in 1865): a temple of white stone with
   columns and a domed roof over the statue of Admiral Rodney, joined by an arcade on each side to a small end pavilion. A general picture of
   its parts, not a measured model. The front faces +z. */
export function rodneyMemorial() {
  const g = grp(),
    stone = std(T.stone([226, 222, 210], [3, 2]), 1),
    dark = W.WM.dark;
  box(8, 0.8, 7, stone, 0, 0.4, 0, g);
  box(7, 6.2, 5.4, stone, 0, 3.9, -0.6, g);
  box(3.6, 4.2, 0.06, dark, 0, 3.1, 2.12, g);
  for (const x of [-2.6, -0.9, 0.9, 2.6]) cyl(0.32, 0.34, 5.6, stone, x, 3.6, 2.9, g, 14);
  box(7.6, 0.8, 1.8, stone, 0, 6.8, 2.2, g);
  const ped = mesh(new THREE.CylinderGeometry(0, 4.2, 1.6, 3, 1), stone, 0, 7.9, 2.2, g);
  ped.rotation.set(Math.PI / 2, 0, 0);
  ped.scale.set(1, 0.35, 0.55);
  cyl(2.3, 2.5, 1.4, stone, 0, 7.9, -0.6, g, 20);
  mesh(new THREE.SphereGeometry(2.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), stone, 0, 8.6, -0.6, g);
  /* the statue inside, white marble, seen through the columns */
  const marble = solid(0xeeeae2, 0.6);
  cyl(0.5, 0.6, 1.4, marble, 0, 1.5, 0.6, g, 10);
  cyl(0.28, 0.36, 1.6, marble, 0, 3.0, 0.6, g, 10);
  mesh(new THREE.SphereGeometry(0.2, 10, 8), marble, 0, 4.0, 0.6, g);
  for (const s of [-1, 1]) {
    box(10, 4.4, 2.4, stone, s * 9, 2.2, 0.2, g);
    for (let i = 0; i < 4; i++) box(1.5, 2.8, 0.06, dark, s * (5.6 + i * 2.3), 1.6, 1.42, g);
    box(4, 6, 4, stone, s * 16, 3, 0, g);
    box(1.2, 2.6, 0.06, dark, s * 16, 1.5, 2.02, g);
  }
  return g;
}
/* a fishing canoe hauled up on the beach: the engine's dug-out (engine/boats.js), tilted a little on the sand */
export function canoe(L = 4.2, seed = 1) {
  const g = grp(),
    c = dugOut({ L, beam: 0.78, depth: 0.42 });
  c.rotation.z = 0.04 * ((seed % 3) - 1);
  g.add(c);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
/* a rowing boat drawn up on the beach (engine/boats.js), oars shipped */
export function beachBoat(seed = 2) {
  const g = grp(),
    b = rowBoat({ L: 4.6, beam: 1.5, depth: 0.6, wood: std(T.plank([118, 96, 72], 6, [1, 1])), timber: std(T.plank([92, 72, 52], 1, [1, 1])), oars: "shipped", rudder: false });
  b.rotation.z = 0.06;
  g.add(b);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
/* beach sand: pale, fine, with a few shells and darker grains, no ruts (the dirt texture's wheel ruts read as tracks on a beach) */
const sandTexes = {};
export function sandTex(repeat = [20, 4], rgb = [214, 200, 164]) {
  const k = repeat + "" + rgb;
  if (sandTexes[k]) return sandTexes[k];
  const t = cv(256, 256, (x, w, h) => {
    x.fillStyle = `rgb(${rgb})`;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const d = (Math.random() - 0.5) * 34;
      x.fillStyle = `rgb(${rgb.map((c) => Math.max(0, Math.min(255, c + d))).join(",")})`;
      x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    x.strokeStyle = "rgba(150,130,100,0.12)";
    for (let i = 0; i < 9; i++) {   /* faint ripples left by the wind */
      x.beginPath();
      const y0 = Math.random() * h;
      for (let px = 0; px <= w; px += 8) x.lineTo(px, y0 + Math.sin(px * 0.05 + i) * 4);
      x.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  return (sandTexes[k] = t);
}
export function oldCanoe(L = 4.2, seed = 1) {
  const g = grp(),
    r = rng(seed),
    wood = solid(0x6a5038, 0.95);
  const hull = mesh(new THREE.CylinderGeometry(0.42, 0.42, L, 12, 1, false, Math.PI * 0.08, Math.PI * 0.84), new THREE.MeshStandardMaterial({ color: 0x6a5038, roughness: 0.95, side: THREE.DoubleSide }), 0, 0.42, 0, g);
  hull.rotation.set(0, 0, Math.PI / 2);
  hull.rotation.x = Math.PI;
  hull.scale.set(1, 1, 0.7);
  box(0.06, 0.04, 0.5, wood, L * 0.2, 0.36, 0, g);
  const pad = box(1.3, 0.03, 0.12, wood, -0.3, 0.3, 0.1 + r() * 0.05, g);
  pad.rotation.y = 0.2;
  return g;
}
/* a tin lantern of the 1860s: a round tin base and a pierced tin cap with a ring, wire guards, and a glass chimney round a burning candle
   (the horn lantern of the 1770s, which this game first borrowed, is a century too early). Origin: the bottom centre; userData.handleY: the ring. */
export function tinLantern() {
  const g = grp(),
    tin = new THREE.MeshStandardMaterial({ color: 0x8e8b84, roughness: 0.5, metalness: 0.6 }),
    glass = new THREE.MeshStandardMaterial({ color: 0xfff1d0, roughness: 0.1, transparent: true, opacity: 0.32, emissive: 0xffb050, emissiveIntensity: 0.35 });
  cyl(0.075, 0.08, 0.04, tin, 0, 0.02, 0, g, 16);
  const chim = cyl(0.06, 0.065, 0.17, glass, 0, 0.125, 0, g, 16);
  chim.userData.noAudit = true;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    cyl(0.004, 0.004, 0.17, tin, Math.cos(a) * 0.072, 0.125, Math.sin(a) * 0.072, g, 4);   /* the wire guards */
  }
  cyl(0.012, 0.012, 0.05, solid(0xeee4cc, 0.9), 0, 0.065, 0, g, 8);   /* the candle */
  const fl = candleFlame({ s: 0.5, seed: 3, glowSize: 0.12 });
  fl.position.set(0, 0.092, 0);
  g.add(fl);
  mesh(new THREE.ConeGeometry(0.085, 0.07, 16), tin, 0, 0.245, 0, g);
  cyl(0.015, 0.02, 0.025, tin, 0, 0.29, 0, g, 8);
  const ring = mesh(new THREE.TorusGeometry(0.035, 0.005, 5, 16), tin, 0, 0.33, 0, g);
  ring.rotation.y = Math.PI / 2;
  g.userData.handleY = 0.36;
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}
