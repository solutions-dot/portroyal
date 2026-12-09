/* Scenery that belongs to Clarendon in 1694 (Kemp's Hill), made in code from the engine's own plants, bark and rocks.
   Nothing here is copied from another game's places: the dry south coast of the island (red soil, thorn and cactus, logwood and cotton trees, mangrove at the river mouth),
   a sugar works, a palisade and an earth breastwork. No plan or picture of Mr Hubbard's estate or of the breastwork at Carlisle Bay is known, so each is a general picture
   of the time (docs/games/kemps-hill/looks.md). Plants named here were growing in Jamaica before 1694: turk's cap and prickly pear (native), Spanish bayonet (yucca),
   mangrove, logwood, cotton tree, sea grape, coconut palm and sugar cane. Mango, breadfruit, ackee and the poinciana came later and are not used. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { mesh, box, cyl, grp, rng, solid, std } from "./gfx.js";
import * as W from "./world.js";
import { brickTex } from "./scenery.js";
import { groundTex } from "../../../engine/ground.js";
import { tree as floraTree } from "../../../engine/flora.js";


/* ---------- plants of the dry coast ---------- */
const GREEN = [0x5b7f4a, 0x66884f, 0x587a46];
/* turk's cap (Melocactus): a ribbed round body with a red cap. Native to the dry coast. */
export function turksCap(seed = 1) {
  const g = grp(),
    r = rng(seed),
    s = 0.8 + r() * 0.6,
    body = solid(GREEN[seed % 3], 0.9),
    rib = solid(0x3f5e36, 0.95);
  const b = mesh(new THREE.SphereGeometry(0.3 * s, 16, 12), body, 0, 0.26 * s, 0, g);
  b.scale.y = 0.95;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      ribM = box(0.03 * s, 0.5 * s, 0.06 * s, rib, Math.cos(a) * 0.29 * s, 0.27 * s, Math.sin(a) * 0.29 * s, g);
    ribM.rotation.y = -a;
  }
  cyl(0.13 * s, 0.16 * s, 0.2 * s, solid(0xb23a44, 0.9), 0, 0.57 * s, 0, g, 10);
  cyl(0.1 * s, 0.13 * s, 0.05 * s, solid(0xd9c9b0, 0.95), 0, 0.69 * s, 0, g, 10);
  return g;
}
/* prickly pear (Opuntia): paddles of flat green on paddles, red fruit along the top edges */
export function pricklyPear(seed = 1, pads = 7) {
  const g = grp(),
    r = rng(seed),
    padM = solid(0x6c9460, 0.9),
    fruit = solid(0xa8323a, 0.8),
    list = [[0, 0.3, 0, 0, 1]];
  for (let i = 1; i < pads; i++) {
    const p = list[Math.floor(r() * list.length)],
      tilt = (r() - 0.5) * 1.5,
      s = p[4] * (0.82 + r() * 0.1);
    list.push([p[0] + Math.sin(p[3] + tilt) * 0.34 * p[4], p[1] + Math.cos(p[3] + tilt) * 0.34 * p[4] + 0.06, p[2] + (r() - 0.5) * 0.18, p[3] + tilt, s]);
  }
  for (const [x, y, z, rz, s] of list) {
    const pad = mesh(new THREE.SphereGeometry(1, 10, 8), padM, x, y, z, g);
    pad.scale.set(0.27 * s, 0.34 * s, 0.045 * s);
    pad.rotation.z = -rz;
    pad.rotation.y = (x * 3.1) % 1.2;
    if (r() < 0.55) {
      const f = mesh(new THREE.SphereGeometry(0.05, 7, 5), fruit, x + Math.sin(rz) * 0.3 * s, y + Math.cos(rz) * 0.34 * s, z, g);
      f.scale.y = 1.3;
    }
  }
  return g;
}
/* Spanish bayonet (Yucca aloifolia): a rough stem with a crown of stiff, sharp leaves */
export function yucca(h = 1.2, seed = 1) {
  const g = grp(),
    r = rng(seed),
    leaf = solid(0x4e7347, 0.85),
    parts = [];
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2,
      out = 0.25 + (i / 40) * 1.25 + r() * 0.2,
      len = 0.55 + r() * 0.3,
      c = new THREE.ConeGeometry(0.035, len, 4);
    c.translate(0, len / 2, 0);
    c.rotateZ(-out);
    c.rotateY(a);
    parts.push(c);
  }
  const crown = mesh(mergeGeometries(parts, false), leaf, 0, h, 0, g);
  crown.castShadow = true;
  const st = cyl(0.07, 0.11, h, solid(0x6a5a42, 1), 0, h / 2, 0, g, 7);
  st.rotation.z = (r() - 0.5) * 0.14;
  return g;
}
/* a mangrove: arching prop roots down into the mud, a low dense crown */
export function mangrove(seed = 1) {
  const g = grp(),
    r = rng(seed),
    rootM = solid(0x4a3a2c, 1);
  const crown = floraTree(3.4 + r() * 1.2, seed, 0, { spread: 1.5 });
  crown.position.y = 1.0;
  g.add(crown);
  const n = 7 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5,
      out = 1.1 + r() * 1.3,
      curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.12, 1.5 + r() * 0.5, Math.sin(a) * 0.12),
        new THREE.Vector3(Math.cos(a) * out * 0.55, 1.2 + r() * 0.3, Math.sin(a) * out * 0.55),
        new THREE.Vector3(Math.cos(a) * out, 0.05, Math.sin(a) * out),
      ]),
      t = new THREE.TubeGeometry(curve, 8, 0.045 + r() * 0.03, 5, false);
    g.add(new THREE.Mesh(t, rootM));
  }
  return g;
}
/* a log thrown up by the sea, with the stub of a root and a branch */
export function driftwood(seed = 1) {
  const g = grp(),
    r = rng(seed),
    L = 1.8 + r() * 2.2,
    m = solid(0x9a8e7c, 1),
    log = cyl(0.14 + r() * 0.08, 0.16 + r() * 0.1, L, m, 0, 0.16, 0, g, 8);
  log.rotation.z = Math.PI / 2;
  const br = cyl(0.04, 0.07, 0.6, m, L * 0.2, 0.34, 0, g, 5);
  br.rotation.z = -0.7;
  const root = mesh(new THREE.DodecahedronGeometry(0.34, 0), m, -L / 2, 0.24, 0, g);
  root.scale.set(1, 0.8, 1.1);
  return g;
}

/* ---------- a sugar works (the record: "fifty sugar works" were burnt in 1694) ---------- */
const brickMat = (rx = 3, ry = 1) => std(brickTex([156, 84, 62], [rx, ry]), 1);
/* the boiling house: a brick furnace along the back wall with a row of copper kettles of falling size, a tall brick chimney, an open timber frame under a shingled hip roof.
   L along x, open to +z. */
export function boilingHouse(L = 9.6, D = 5.2) {
  const g = grp(),
    copper = new THREE.MeshStandardMaterial({ color: 0xb0643a, roughness: 0.45, metalness: 0.55 }),
    post = W.WM.woodDark;
  box(L, 1.3, 1.5, brickMat(L / 2.4, 1), 0, 0.65, -D / 2 + 0.85, g);   /* the furnace, the long flue */
  for (let i = 0; i < 4; i++) {
    const r = 0.8 - i * 0.09,
      x = -L / 2 + 1.5 + i * 2.15,
      bowl = mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), copper, x, 1.46, -D / 2 + 0.85, g);
    bowl.scale.y = 0.8;
    mesh(new THREE.TorusGeometry(r, 0.035, 6, 20), copper, x, 1.4 + 0.0, -D / 2 + 0.85, g).rotation.x = Math.PI / 2;
  }
  box(L, 0.1, D, solid(0x6a5846, 1), 0, 0.05, 0, g);   /* the floor: trodden earth and flag */
  for (const x of [-L / 2, -L / 6, L / 6, L / 2]) for (const z of [-D / 2, D / 2]) cyl(0.12, 0.14, 3.4, post, x, 1.7, z, g, 6);
  box(L + 0.2, 0.18, 0.2, post, 0, 3.35, D / 2, g);
  box(L + 0.2, 0.18, 0.2, post, 0, 3.35, -D / 2, g);
  box(L, 1.9, 0.18, brickMat(L / 2.4, 1), 0, 0.95, -D / 2, g);   /* the back wall, brick */
  const roof = W.hipRoof(L, D, 1.9, 0.5);
  roof.position.y = 3.43;
  g.add(roof);
  const ch = cyl(0.46, 0.64, 6.2, brickMat(1, 5), L / 2 - 0.9, 3.1, -D / 2 - 0.2, g, 4);
  ch.rotation.y = Math.PI / 4;
  ch.userData.chimney = true;
  g.userData.chimneyTop = [L / 2 - 0.9, 6.3, -D / 2 - 0.2];
  /* a trough and a heap of trash (crushed cane) for the furnace */
  box(2.2, 0.35, 0.5, W.WM.wood, -L / 2 + 1.8, 0.2, D / 2 - 0.7, g);
  return g;
}
/* a cattle mill: three upright rollers in a timber frame, a long sweep that oxen walk round. Along x about 2.4 m, the sweep 6.5 m. */
export function cattleMill() {
  const g = grp(),
    wood = W.WM.wood,
    dark = W.WM.woodDark;
  box(2.6, 0.3, 1.9, dark, 0, 0.15, 0, g);
  for (const x of [-0.62, 0, 0.62]) cyl(0.27, 0.27, x ? 1.5 : 2.5, wood, x, x ? 1.05 : 1.55, 0, g, 12);
  for (const x of [-1.1, 1.1]) box(0.2, 2.0, 1.6, dark, x, 1.15, 0, g);
  box(2.6, 0.22, 0.4, dark, 0, 2.1, 0, g);
  const sweep = box(0.2, 0.2, 6.6, dark, 0, 2.55, 3.1, g);
  sweep.rotation.x = 0.04;
  box(0.9, 0.15, 0.15, dark, 0.2, 2.5, 6.3, g);   /* the yoke bar */
  box(2.2, 0.4, 0.6, wood, 0, 0.22, -1.2, g);   /* the trough for the juice */
  return g;
}

/* ---------- earthworks ---------- */
/* a row of sharpened posts, as round the brick house: n posts along z, a rail near the top and one low, tips cut to points */
export function palisade(len = 8, h = 2.0, seed = 1) {
  const g = grp(),
    r = rng(seed),
    n = Math.max(3, Math.round(len / 0.22)),
    post = new THREE.CylinderGeometry(0.075, 0.085, 1, 6),
    tip = new THREE.ConeGeometry(0.078, 0.34, 6),
    mat = solid(0x6b5036, 1),
    posts = new THREE.InstancedMesh(post, mat, n),
    tips = new THREE.InstancedMesh(tip, mat, n),
    M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const hh = h * (0.9 + r() * 0.2),
      z = -len / 2 + ((i + 0.5) * len) / n,
      lean = (r() - 0.5) * 0.04;
    M.compose(new THREE.Vector3((r() - 0.5) * 0.04, hh / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, lean)), new THREE.Vector3(1, hh, 1));
    posts.setMatrixAt(i, M);
    M.compose(new THREE.Vector3(0, hh + 0.12, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    tips.setMatrixAt(i, M);
  }
  posts.castShadow = tips.castShadow = true;
  posts.userData.noBatch = tips.userData.noBatch = true;
  g.add(posts, tips);
  for (const y of [h * 0.28, h * 0.72]) box(0.1, 0.1, len, W.WM.wood, 0.1, y, 0, g);
  return g;
}
/* the breastwork: a trapezoid of earth with a row of casks on the crest (filled with earth), fascines (bundles of brush) at the foot and a screen of cut thorn-branches pointing out.
   len along z; the enemy is on +x. */
export function breastwork(len = 18, h = 1.3) {
  const g = grp(),
    shape = new THREE.Shape();
  shape.moveTo(-1.6, 0);
  shape.lineTo(1.4, 0);
  shape.lineTo(0.55, h);
  shape.lineTo(-0.55, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  const earth = new THREE.MeshStandardMaterial({ map: groundTex("dirt", [Math.max(2, len / 3), 1], [138, 100, 70]), roughness: 1 });
  mesh(geo, earth, 0, 0, 0, g);
  const cask = solid(0x6b5236, 0.95),
    hoop = W.WM.iron;
  const n = Math.max(2, Math.round(len / 1.25));
  for (let i = 0; i < n; i++) {
    const z = -len / 2 + ((i + 0.5) * len) / n;
    const c = cyl(0.3, 0.3, 0.8, cask, 0.1, h + 0.38, z, g, 12);
    c.userData.rests = true;
    for (const y of [-0.22, 0.22]) {
      const ring = mesh(new THREE.TorusGeometry(0.3, 0.018, 5, 14), hoop, 0.1, h + 0.38 + y, z, g);
      ring.rotation.x = Math.PI / 2;
      ring.userData.rests = true;
    }
  }
  const fas = solid(0x7a6a3c, 1),
    rope = W.WM.rope;
  const nf = Math.max(2, Math.round(len / 1.6));
  for (let i = 0; i < nf; i++) {
    const z = -len / 2 + ((i + 0.5) * len) / nf,
      f = cyl(0.17, 0.17, 1.5, fas, 1.65, 0.2, z, g, 8);
    f.rotation.x = Math.PI / 2;
    f.userData.rests = true;
    for (const dz of [-0.45, 0.45]) {
      const band = mesh(new THREE.TorusGeometry(0.17, 0.015, 4, 10), rope, 1.65, 0.2, z + dz, g);
      band.userData.rests = true;
    }
  }
  const thorn = solid(0x5a4a34, 1),
    spikes = [];
  const r = rng(11);
  for (let i = 0; i < Math.round(len * 3); i++) {
    const c = new THREE.ConeGeometry(0.03, 0.9 + r() * 0.5, 4);
    c.translate(0, 0.5, 0);
    c.rotateZ(-1.0 - r() * 0.35);
    c.rotateY((r() - 0.5) * 0.7);
    c.translate(2.0 + r() * 0.7, 0.05, -len / 2 + r() * len);
    spikes.push(c);
  }
  const abatis = mesh(mergeGeometries(spikes, false), thorn, 0, 0, 0, g);
  abatis.castShadow = true;
  return g;
}
