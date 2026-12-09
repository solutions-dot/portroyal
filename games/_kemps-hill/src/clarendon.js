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
import { twoDecker, brig, sloopShip, sail as shipSail } from "../../pirates-negril/src/ships.js";   /* the ship builders of The Pirates of Negril (to move into engine/ when another game needs them) */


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
  const g = grp();
  /* an earth bank thrown up in a hurry: lumpy, a little lower in places where it slumped, darker where it is damp at the foot, dry and pale along the crest */
  const prof = [[-1.8, 0], [-1.45, 0.14], [-1.1, 0.42], [-0.8, 0.82], [-0.55, h], [0.55, h], [0.8, 0.9], [1.05, 0.55], [1.35, 0.2], [1.8, 0]];
  const NZ = Math.max(8, Math.round(len * 2.2)), rb = rng(Math.round(len * 10) + 3), pos = [], col = [], uv = [], idx = [];
  const wob = (z, k) => Math.sin(z * 1.7 + k) * 0.5 + Math.sin(z * 3.9 + k * 2.1) * 0.3 + Math.sin(z * 0.6 + k * 0.7) * 0.5;
  for (let j = 0; j <= NZ; j++) {
    const z = -len / 2 + (j * len) / NZ, slump = 0.08 + 0.12 * Math.max(0, wob(z, 1.3)), lean = 0.22 * wob(z, 4.1);
    for (let i = 0; i < prof.length; i++) {
      const [px, py] = prof[i], top = py / h, lump = (rb() - 0.5) * 0.3 * (i > 0 && i < prof.length - 1 ? 1 : 0.2) + 0.08 * wob(z * 1.3, i);
      const crest = i === 4 || i === 5;   /* the crest stays level: the casks and fascines stand on it */
      pos.push(px + lean * top + lump, crest ? py : Math.max(0, py * (1 - slump * top) + lump * 0.5), z);
      uv.push(px / 2.6, z / 2.6);   /* the earth photograph in metres along both ways, so it is not stretched into streaks */
      const damp = 1 - top, dry = top * top, n = 0.9 + 0.2 * Math.sin(z * 2.3 + i * 1.7);
      const grassy = Math.max(0, wob(z * 1.1, i * 0.5) + 0.25) * damp * 1.1;
      /* big soft patches (pale dry sand, dark damp clay) and the bands where one spade of soil was thrown on another, so the bank reads from far away as dug earth */
      const patch = Math.sin(z * 0.9 + px * 2.1) * Math.sin(z * 0.37 - px * 1.3 + 1.1), band = 0.07 * Math.sin(py * 13 + z * 0.8 + px);
      const pale = Math.max(0, patch) * 0.34, dark = Math.max(0, -patch) * 0.3;
      col.push(1.35 * n * (0.82 - 0.2 * damp + 0.2 * dry - 0.34 * grassy + pale - dark + band), 1.35 * n * (0.78 - 0.22 * damp + 0.18 * dry + 0.12 * grassy + pale * 0.92 - dark + band), 1.35 * n * (0.72 - 0.2 * damp + 0.12 * dry - 0.4 * grassy + pale * 0.75 - dark * 1.1 + band));
    }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < prof.length - 1; i++) { const a = j * prof.length + i, b = a + prof.length; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  /* close the ends so the bank is a solid when seen from the side */
  const cap = (j, flip) => { const base = pos.length / 3; for (let i = 0; i < prof.length; i++) { pos.push(pos[(j * prof.length + i) * 3], pos[(j * prof.length + i) * 3 + 1], pos[(j * prof.length + i) * 3 + 2]); col.push(1.0, 0.9, 0.76); uv.push(prof[i][0] / 2.6, prof[i][1] / 2.6); }   /* the cut end of the bank shows the same earth */ for (let i = 1; i < prof.length - 1; i++) flip ? idx.push(base, base + i + 1, base + i) : idx.push(base, base + i, base + i + 1); };
  cap(0, false); cap(NZ, true);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.computeVertexNormals();
  const earth = new THREE.MeshStandardMaterial({ map: groundTex("dirt", [1, 1], [158, 112, 78]), vertexColors: true, roughness: 1 });
  mesh(geo, earth, 0, 0, 0, g);
  /* sods and tufts of dry grass on the crest, and a few stones */
  const rr = rng(Math.round(len) + 9), tuftGeo = [];
  for (let i = 0; i < Math.round(len * 2.2); i++) {
    const t = new THREE.ConeGeometry(0.045, 0.22 + rr() * 0.12, 4); t.translate((rr() - 0.5) * 0.5, h + 0.11, (rr() - 0.5) * len); t.rotateZ((rr() - 0.5) * 0.4); tuftGeo.push(t);
  }
  mesh(mergeGeometries(tuftGeo, false), solid(0xa59a5c, 1), 0, 0, 0, g);
  /* dry grass and stones growing and lying on the slopes of the bank (the profile gives the ground height at each side) */
  {
    const slope = (x) => { for (let i = 0; i < prof.length - 1; i++) { const [x0, y0] = prof[i], [x1, y1] = prof[i + 1]; if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0); } return 0; };
    const gr = [], st = [], r2 = rng(Math.round(len * 7) + 21);
    for (let i = 0; i < Math.round(len * 7); i++) {
      const x = (r2() < 0.5 ? -1 : 1) * (0.62 + r2() * 1.1), z = (r2() - 0.5) * len, y = slope(Math.max(-1.78, Math.min(1.78, x)));
      for (let b = 0; b < 4; b++) {   /* a tuft: four thin blades leaning out */
        const hb = 0.16 + r2() * 0.2, t = new THREE.ConeGeometry(0.018, hb, 3); t.translate(0, hb / 2, 0); t.rotateZ((r2() - 0.5) * 0.9); t.rotateX((r2() - 0.5) * 0.9); t.translate(x + (r2() - 0.5) * 0.06, y - 0.01, z + (r2() - 0.5) * 0.06); gr.push(t);
      }
    }
    for (let i = 0; i < Math.round(len * 3.5); i++) {
      const x = (r2() < 0.5 ? -1 : 1) * (0.5 + r2() * 1.25), z = (r2() - 0.5) * len, y = slope(Math.max(-1.78, Math.min(1.78, x))), sz = 0.07 + r2() * 0.1;
      const t = new THREE.DodecahedronGeometry(sz, 0); t.scale(1, 0.6, 1.1); t.rotateY(r2() * 6); t.translate(x, y + sz * 0.15, z); st.push(t);
    }
    const tg = mesh(mergeGeometries(gr, false), solid(0x8c9a4c, 1), 0, 0, 0, g), sg = mesh(mergeGeometries(st, false), solid(0x8d8171, 1), 0, 0, 0, g);
    tg.userData.noAudit = true; sg.userData.noAudit = true;
  }
  /* spades stuck in the crest between the casks: the men dug this in a hurry */
  {
    const nsp = Math.max(1, Math.round(len / 6)), pole = solid(0x7a5a36, 0.9);
    for (let i = 0; i < nsp; i++) {
      const z = -len / 2 + ((i + 0.5) * len) / nsp + 0.62, sp = grp(g);
      sp.position.set(-0.34, h - 0.1, z); sp.rotation.z = 0.12; sp.userData.rests = true;
      cyl(0.022, 0.022, 1.05, pole, 0, 0.55, 0, sp, 6); box(0.2, 0.24, 0.02, W.WM.iron, 0, 0.1, 0, sp); box(0.14, 0.04, 0.04, pole, 0, 1.08, 0, sp);
    }
  }
  const cask = solid(0x6b5236, 0.95),
    hoop = W.WM.iron;
  const n = Math.max(2, Math.round(len / 1.25));
  for (let i = 0; i < n; i++) {
    const z = -len / 2 + ((i + 0.5) * len) / n;
    const c = cyl(0.3, 0.3, 0.8, cask, 0.1, h + 0.41, z, g, 12);
    c.userData.rests = true;
    for (const y of [-0.22, 0.22]) {
      const ring = mesh(new THREE.TorusGeometry(0.3, 0.018, 5, 14), hoop, 0.1, h + 0.41 + y, z, g);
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

/* ---------- the French fleet (STAND-INS: no plan of du Casse's ships is in the sources read; a general picture of a two-decker, a merchant brig and a sloop) ----------
   frenchShip(kind, sailsSet) -> a group whose origin is the waterline; the hull lies along z, bow toward -z. Under way (sailsSet) the square sails are hung from the yards;
   at anchor the yards carry their furled sails, as the builders draw them. */
const SQUARE = {
  deck: [[0.8, 17, [[13.5, 22], [24.5, 16]], true], [0.46, 19.5, [[15, 25], [27.5, 18]], true], [0.14, 14, [[21.2, 9]], true]],
  brig: [[0.74, 9.5, [[7.6, 10.5], [14, 8], [18.2, 5.6]], false], [0.34, 10.5, [[8.4, 11.5], [15.3, 8.6], [19.8, 6]], false]],
};
export function frenchShip(kind = "deck", sailsSet = false) {
  const hull = kind === "deck" ? twoDecker() : kind === "brig" ? brig(solid(0x7d6a4a, 1)) : sloopShip({ L: 16, B: 4.8, set: sailsSet ? "set" : "brailed" });
  const F = hull.userData.F, pivot = grp();
  hull.position.y = F.fb;
  pivot.add(hull);
  if (sailsSet && SQUARE[kind]) {
    for (const [at, h, yards, onDeck] of SQUARE[kind]) {
      const z = F.z(at), d = onDeck ? F.sheer(F.s(z)) : 0;
      yards.forEach(([y, len], i) => {
        const below = i > 0 ? yards[i - 1][0] : y - len * 0.62 - 0.8, drop = Math.min(len * 0.62, y - below - 0.9 + (i === 0 ? len * 0.62 : 0)), top = d + y - 0.15, bot = top - Math.max(2, drop);
        const zz = z - 0.2 - (y > h ? 0.4 : 0) - (y > h + 8 ? 0.3 : 0), sg = grp(hull);
        sg.position.z = zz;
        sg.rotation.y = Math.PI / 2;
        shipSail([[0, bot, -len * 0.44], [0, bot, len * 0.44], [0, top, len * 0.5], [0, top, -len * 0.5]], 0.5, sg, 5);
      });
    }
  }
  pivot.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  return pivot;
}
