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
/* Both cacti are drawn with shapes that read at a few metres and at a few centimetres (owner, 9 December 2026: "plants need to be fixed"): real ribs and grooves on the globe,
   spines in tufts along each rib, and the woolly cap with its pink fruits for the turk's cap; thick oval pads edged with pale spines, yellow flowers and pear-shaped fruits for the prickly pear. */
const vcol = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
const SPINE = () => solid(0xe4dcc0, 0.8);
/* turk's cap (Melocactus): a ribbed round body with a woolly red and white cap. Native to the dry coast. */
export function turksCap(seed = 1) {
  const g = grp(), r = rng(seed * 7 + 1), s = 0.75 + r() * 0.55, RIBS = 13;
  const geo = new THREE.SphereGeometry(0.3, 28, 18), pos = geo.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ny = y / 0.3, az = Math.atan2(z, x), rib = Math.cos(az * RIBS), k = 1 + 0.085 * rib * (1 - Math.pow(Math.abs(ny), 3));
    pos.setXYZ(i, x * k, y * (ny < 0 ? 0.8 : 0.96), z * k);
    const v = 0.78 + 0.28 * rib, n = 0.94 + 0.12 * Math.sin(az * 5 + y * 11 + seed);
    col.push(0.3 * v * n, 0.5 * v * n, 0.26 * v * n);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, vcol()); body.position.y = 0.2 * s; body.scale.setScalar(s); body.castShadow = true; g.add(body);
  /* spines in tufts down every rib */
  const sp = [];
  for (let i = 0; i < RIBS; i++) for (let j = 0; j < 5; j++) {
    const az = (i / RIBS) * Math.PI * 2, ph = 0.28 + j * 0.2, rr = 0.3 * 1.085 * Math.sin(ph * 1.2 + 0.1) * 0.96;
    for (let t = 0; t < 3; t++) {
      const c = new THREE.ConeGeometry(0.0045, 0.05, 3); c.translate(0, 0.025, 0); c.rotateZ(-Math.PI / 2 + (t - 1) * 0.5 + (j ? 0 : 0)); c.rotateY(-az + (t - 1) * 0.12);
      c.translate(Math.cos(az) * rr, 0.3 * Math.cos(ph * 1.25) * 0.96 + 0.0, Math.sin(az) * rr); sp.push(c);
    }
  }
  const spines = new THREE.Mesh(mergeGeometries(sp, false), SPINE()); spines.position.y = 0.2 * s; spines.scale.setScalar(s); g.add(spines);
  /* the cap (cephalium): a woolly column, white wool with red bristles, with pink fruits at its top */
  const cg = new THREE.CylinderGeometry(0.1, 0.125, 0.2, 14, 4), cp = cg.attributes.position, cc = [];
  for (let i = 0; i < cp.count; i++) {
    const y = cp.getY(i), a = Math.atan2(cp.getZ(i), cp.getX(i)), wool = 0.5 + 0.5 * Math.sin(a * 9 + y * 40 + seed * 3), red = Math.min(1, 0.35 + (y + 0.1) * 3.5) * wool;
    cc.push(0.95 - 0.22 * red, 0.88 - 0.62 * red, 0.8 - 0.62 * red);
    cp.setXYZ(i, cp.getX(i) * (1 + 0.06 * Math.sin(a * 11 + y * 30)), y, cp.getZ(i) * (1 + 0.06 * Math.sin(a * 11 + y * 30)));
  }
  cg.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3)); cg.computeVertexNormals();
  const cap = new THREE.Mesh(cg, vcol()); cap.position.y = (0.2 + 0.3 * 0.94 + 0.08) * s; cap.scale.setScalar(s); g.add(cap);
  const top = mesh(new THREE.SphereGeometry(0.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), solid(0xa83a46, 0.95), 0, (0.2 + 0.3 * 0.94 + 0.18) * s, 0, g); top.scale.setScalar(s);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), f = mesh(new THREE.CapsuleGeometry(0.014, 0.04, 3, 6), solid(0xe0508c, 0.7), Math.cos(a) * 0.045 * s, (0.2 + 0.3 * 0.94 + 0.27) * s, Math.sin(a) * 0.045 * s, g); f.scale.setScalar(s); }
  return g;
}
/* prickly pear (Opuntia): thick oval pads that grow out of each other's edges, pale spines in rows, yellow flowers and pear-shaped red fruit on the rims. Native to the dry coast. */
export function pricklyPear(seed = 1, pads = 7) {
  const g = grp(), r = rng(seed * 13 + 5), fruit = solid(0x9a2e4a, 0.75), bloom = solid(0xe6c84a, 0.8), spines = [], list = [[0, 0.28, 0, 0, 1]];
  for (let i = 1; i < pads; i++) {
    const p = list[Math.floor(r() * list.length)], tilt = (r() - 0.5) * 1.5, s = p[4] * (0.8 + r() * 0.12);
    list.push([p[0] + Math.sin(p[3] + tilt) * 0.32 * p[4], p[1] + Math.cos(p[3] + tilt) * 0.32 * p[4] + 0.05, p[2] + (r() - 0.5) * 0.14, p[3] + tilt, s]);
  }
  const padGeo = (() => {
    const gg = new THREE.SphereGeometry(1, 18, 12), pp = gg.attributes.position, cc = [];
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), edge = Math.hypot(x, y), t = 0.5 + 0.5 * Math.sin(x * 6 + y * 5);
      pp.setXYZ(i, x, y * (y > 0 ? 1.08 : 0.95), z * (1 - 0.25 * edge));   /* a pad: thick in the middle, thinner at the rim, wider at the top */
      cc.push(0.34 + 0.1 * t + 0.1 * edge, 0.52 + 0.1 * t, 0.36 + 0.06 * t - 0.06 * edge);
    }
    gg.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3)); gg.computeVertexNormals(); return gg;
  })();
  for (const [x, y, z, rz, s] of list) {
    const pad = new THREE.Mesh(padGeo, vcol()); pad.position.set(x, y, z); pad.scale.set(0.27 * s, 0.34 * s, 0.07 * s); pad.rotation.z = -rz; pad.rotation.y = (x * 3.1) % 1.2; pad.castShadow = true; g.add(pad);
    /* rows of spines over both faces of the pad */
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 3; b++) {
      const u = a * 0.17, v = b * 0.14 - 0.02; if (u * u / 0.075 + v * v / 0.13 > 1) continue;
      for (const face of [-1, 1]) {
        const c = new THREE.ConeGeometry(0.006, 0.05 * s, 3); c.translate(0, 0.025 * s, 0); c.rotateX(face * (Math.PI / 2 - 0.3)); c.translate(u * s, v * s, face * 0.075 * s * (1 - 0.25 * Math.hypot(u / 0.27, v / 0.34)));
        c.rotateZ(-rz); c.rotateY((x * 3.1) % 1.2); c.translate(x, y, z); spines.push(c);
      }
    }
    /* a fruit or a bloom sits on the rim of a pad and is left out where another pad of the plant would swallow it (the audit: nothing cut into a pad by more than 1 cm) */
    const clear = (px, py) => list.every(([qx, qy, , qr, qs]) => { const dx = px - qx, dy = py - qy, c = Math.cos(qr), n = Math.sin(qr), u = dx * c - dy * n, v = dx * n + dy * c; return (u * u) / Math.pow(0.27 * qs + 0.07, 2) + (v * v) / Math.pow(0.37 * qs + 0.07, 2) > 1; });
    const fx = x + Math.sin(rz) * 0.4 * s + 0.05, fy = y + Math.cos(rz) * 0.44 * s, bx = x - Math.sin(rz) * 0.2 * s, by = y + Math.cos(rz) * 0.47 * s;
    if (r() < 0.6 && clear(fx, fy)) { const f = mesh(new THREE.CylinderGeometry(0.045, 0.02, 0.1, 8), fruit, fx, fy, z, g); f.rotation.z = -rz - 0.5; f.userData.rests = true; }
    if (r() < 0.35 && clear(bx, by)) { const f = mesh(new THREE.SphereGeometry(0.05, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), bloom, bx, by, z + 0.03, g); f.rotation.z = -rz; f.userData.rests = true; }
  }
  mesh(mergeGeometries(spines, false), SPINE(), 0, 0, 0, g);
  return g;
}
/* limestone boulders and outcrops: angular blocks with flat faces, pale weathered tops, darker bands (strata) and a little green at the foot, built as one shape each (owner, 9 December 2026:
   "boulders shapes look off": the shared smoothed balls read as melted lumps). Each is a displaced icosphere with flat shading; userData.noRock keeps the engine's smoothing off it. */
function block(seed, w, h, d) {
  const r = rng(seed * 31 + 7), ico = new THREE.IcosahedronGeometry(1, 2).toNonIndexed(), pos = ico.attributes.position, col = [], ph = [r() * 9, r() * 9, r() * 9];
  const key = (x, y, z) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`, moved = new Map();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = key(x, y, z);
    if (!moved.has(k)) {
      const n = 1 + 0.2 * Math.sin(x * 2.3 + ph[0]) * Math.cos(z * 2.1 + ph[1]) + 0.12 * Math.sin(y * 3.7 + x * 1.9 + ph[2]) + (r() - 0.5) * 0.08;
      const yy = y > 0.55 ? y * 0.82 + 0.12 : y;   /* a flatter, squarer top */
      moved.set(k, [x * n * w, Math.max(-0.25 * h, yy * n * h), z * n * d]);
    }
    const m = moved.get(k); pos.setXYZ(i, m[0], m[1], m[2]);
  }
  ico.computeVertexNormals();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / h, band = 0.9 + 0.1 * Math.sin(y * 17 + ph[0]) + 0.05 * Math.sin(y * 41 + ph[1]), top = Math.max(0, y - 0.45) * 0.5, foot = Math.max(0, 0.18 - y);
    col.push((0.42 + top * 0.5) * band + foot * 0.03, (0.38 + top * 0.45) * band + foot * 0.2, (0.31 + top * 0.4) * band - foot * 0.06);
  }
  ico.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(ico, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  m.castShadow = true; m.receiveShadow = true; m.userData.noRock = true; return m;
}
export function boulder(s = 1, seed = 1) {
  const g = grp(), r = rng(seed); const b = block(seed, 0.5 * s * (0.9 + r() * 0.3), 0.36 * s * (0.8 + r() * 0.3), 0.42 * s * (0.9 + r() * 0.3)); b.position.y = 0.06 * s; b.rotation.y = r() * 6; g.add(b); return g;
}
export function limestone(s = 2.4, h = 2.0, seed = 1) {
  const g = grp(), r = rng(seed);
  const parts = [[0, 0, 0, 0.5, 0.5, 0.45], [0.42, 0.05, 0.12, 0.34, 0.32, 0.32], [-0.38, 0.02, -0.1, 0.36, 0.38, 0.34], [0.1, 0.5, 0, 0.3, 0.3, 0.28], [-0.1, -0.02, 0.4, 0.28, 0.2, 0.26]];
  parts.forEach(([x, y, z, w, hh, d], i) => { const b = block(seed * 11 + i, w * s, hh * h * 1.3, d * s); b.position.set(x * s, y * h, z * s); b.rotation.y = r() * 6; g.add(b); });
  return g;
}
/* the watchman's glass: a brass spyglass of the 1690s (three draws, leather-bound, a brass eyepiece) lying in the fork of a stick driven into the ground, pointed at the bay
   (the look "glass" in chapter 2 sends you to it). No picture of this glass is known: a general picture of a seaman's telescope of the time. */
export function spyglass() {
  const g = grp(), brass = new THREE.MeshStandardMaterial({ color: 0xc09a3e, metalness: 0.7, roughness: 0.35 }), leather = solid(0x4a3320, 0.9);
  const stickM = solid(0x6a4a2c, 0.95);
  /* the stick and its two-pronged fork: the prongs leave the stick top at y 1.13 and open upward at 0.4 rad, and the tube (radius 0.022 where it sits) rests in the V
     exactly where the gap between them is its width (owner, 9 December 2026: "the sticks are not touching the thing properly") */
  cyl(0.025, 0.03, 1.13, stickM, 0, 0.565, 0, g, 6);
  for (const sx of [-1, 1]) { const f = cyl(0.016, 0.016, 0.22, stickM, sx * 0.05, 1.2, 0, g, 5); f.rotation.z = -sx * 0.4; }
  const tube = new THREE.Group(); tube.position.set(0, 1.18, 0); g.add(tube);
  const seg = (r0, r1, len, z, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 14), m); c.rotation.x = Math.PI / 2; c.position.z = z; c.castShadow = true; c.userData.rests = true; tube.add(c); return c; };
  seg(0.027, 0.024, 0.28, -0.3, leather); seg(0.022, 0.02, 0.26, -0.04, brass); seg(0.019, 0.017, 0.24, 0.2, brass); seg(0.016, 0.0145, 0.1, 0.37, brass);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.027, 0.1, 14), brass); bell.rotation.x = Math.PI / 2; bell.position.z = 0.48; tube.add(bell); bell.userData.rests = true;   /* the object end */
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.034, 14), new THREE.MeshStandardMaterial({ color: 0x9ec4d8, metalness: 0.9, roughness: 0.05 })); glass.position.z = 0.531; tube.add(glass);
  seg(0.024, 0.02, 0.05, -0.465, brass); seg(0.014, 0.014, 0.025, -0.5, leather);   /* the eyepiece, near end */
  tube.rotation.set(0.12, 0, 0);   /* aimed a little down at the bay */
  return g;
}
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

/* a camp seat: a split log laid on two sawn stumps, the flat face up (the camp of 1694 had no made benches); L along x */
export function logSeat(L = 1.9, seed = 1) {
  const g = grp(), r = rng(seed), bark = solid(0x5e4834, 1), grain = solid(0xa88a62, 0.95);
  for (const x of [-L * 0.32, L * 0.32]) { const st = cyl(0.15 + r() * 0.03, 0.17, 0.3, bark, x, 0.15, 0, g, 9); st.rotation.y = r() * 3; cyl(0.14, 0.14, 0.012, grain, x, 0.305, 0, g, 9); }
  const half = new THREE.CylinderGeometry(0.2, 0.21, L, 14, 1, false, Math.PI, Math.PI); half.rotateZ(Math.PI / 2);   /* half a log laid along x: after the turn the arc is the lower half, so the round side is down and the flat face up */
  const log = mesh(half, bark, 0, 0.5, 0, g); log.userData.rests = true;
  const endCap = (sx) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14, Math.PI, Math.PI), bark); d.rotation.y = sx * Math.PI / 2; d.position.set(sx * L / 2, 0.5, 0); g.add(d); d.userData.rests = true; };
  endCap(1); endCap(-1);   /* the sawn ends close the half log */
  const top = box(L - 0.02, 0.016, 0.39, grain, 0, 0.506, 0, g); top.userData.rests = true;   /* the split face, pale */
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

/* the French fleet is built in ships1694.js */
