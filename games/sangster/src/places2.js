/* The places of chapters 2 to 7, 1965 to 1967 and today. Each is a general picture unless docs/games/sangster.md ("Places, clothes and the record")
   names a source for it: Mr Sangster's office at Jamaica House (1965 and 1967), a new school (1966), a party hall (1966 and 1967), Vale Royal
   (1967), a room at the Montreal Neurological Institute (March 1967), King Street by Kingston Parish Church (17 April 1967), and a Kingston veranda
   today. Built with the same kit as chapter 1 (place-kit.js), furniture as one group each (owner rule 8), flags that blow or say why not (rule 22). */
import * as THREE from "three";
import { T as TX, cv, std, solid, box, cyl, plane, grp } from "./gfx.js";
import * as P from "./props.js";
import * as W from "./world.js";
import * as O from "./office.js";
import { buildingMat } from "../../../engine/building-tex.js";
import { sashWindow, jalousie, paintedBoards, weatherZinc } from "../../../engine/house-detail.js";
import { flutter } from "../../../engine/cloth-wind.js";
import { vessel } from "../../../engine/vessel.js";
import { makeRidges } from "../../../engine/ridges.js";
import { car } from "../../../engine/cars.js";
import * as F from "../../../engine/flora.js";
import * as PL from "../../../engine/plants.js";
import { base, add, wall, solid1, person, crowd, ground, strip, face, dyn, sm, span, filmHold, hangingFlag, flagStand, tubeLight, wallClock } from "./place-kit.js";
import { toLips, armBones } from "../../../engine/grip.js";
import { puffTexture } from "../../../engine/cloud-tex.js";

const rests = (m) => ((m.userData.rests = true), m);
const lerp = (a, b, k) => a + (b - a) * k;
/* a sheet of writing on a surface: a canvas page with a title and lines */
function page(title, w = 0.21, d = 0.29, { lines = 9, seed = 1, ink = "#2a2620", paper = "#f2ecdc", big = 15 } = {}) {
  const tex = cv(256, Math.round(256 * (d / w)), (x, W, H) => {
    x.fillStyle = paper;
    x.fillRect(0, 0, W, H);
    x.fillStyle = ink;
    x.font = `bold ${big}px serif`;
    x.textAlign = "center";
    String(title).split("\n").forEach((t, i) => x.fillText(t, W / 2, 30 + i * (big + 5)));
    x.fillStyle = "rgba(40,36,30,0.55)";
    for (let i = 0; i < lines; i++) x.fillRect(22, 40 + String(title).split("\n").length * (big + 5) + i * 18, W - 44 - ((i * seed * 37) % 60), 3);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
/* a 1960s table radio: a wooden cabinet, a cloth grille and a dial that glows when it is on */
function radio() {
  const g = grp(), wood = solid(0x5a3a22, 0.5);
  box(0.42, 0.24, 0.2, wood, 0, 0.12, 0, g);
  box(0.2, 0.15, 0.005, solid(0xb8a888, 1), -0.08, 0.13, 0.1025, g);
  const dial = box(0.12, 0.05, 0.005, new THREE.MeshBasicMaterial({ color: 0x5a5040 }), 0.12, 0.16, 0.1025, g);
  for (const x of [0.08, 0.16]) cyl(0.014, 0.014, 0.02, solid(0x2a2420, 0.5), x, 0.08, 0.11, g, 10).rotation.x = Math.PI / 2;
  g.userData.on = (k) => dial.material.color.set(k > 0 ? 0xffd890 : 0x5a5040);
  return g;
}
/* a desk lamp with a green glass shade (a common office lamp of the time); userData.on(k) lights it */
function deskLamp() {
  const g = grp(), brass = solid(0xb8963c, 0.35, 0.75);
  cyl(0.07, 0.08, 0.025, brass, 0, 0.0125, 0, g, 18);
  cyl(0.008, 0.008, 0.34, brass, 0, 0.18, 0, g, 8);
  const shadeM = new THREE.MeshStandardMaterial({ color: 0x2f6a44, roughness: 0.3, emissive: 0xffe6a8, emissiveIntensity: 0 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.09, 18, 1, true), shadeM);
  sh.position.y = 0.36;
  g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0x8a8070 }));
  bulb.position.y = 0.33;
  g.add(bulb);
  g.userData.on = (k) => {
    shadeM.emissiveIntensity = 0.6 * k;
    bulb.material.color.set(k > 0.05 ? 0xfff2c8 : 0x8a8070);
  };
  return g;
}
/* a low sofa of the 1960s on splayed legs, with loose cushions (one group: owner rule 8) */
function sofa(w = 1.9, c = 0x6a7a5a) {
  const g = grp(), cloth = solid(c, 0.95), leg = solid(0x3a2a1c, 0.6);
  box(w, 0.2, 0.78, cloth, 0, 0.3, 0, g);
  box(w, 0.42, 0.14, cloth, 0, 0.55, -0.32, g);
  for (const s of [-1, 1]) box(0.12, 0.22, 0.78, cloth, s * (w / 2 - 0.06), 0.5, 0, g);
  for (let i = 0; i < 2; i++) rests(box(w / 2 - 0.14, 0.1, 0.6, solid(c + 0x060606, 0.95), (i - 0.5) * (w / 2 - 0.12), 0.45, 0.06, g));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.02, 0.012, 0.22, leg, sx * (w / 2 - 0.12), 0.1, sz * 0.3, g, 8); l.rotation.z = sx * 0.15; }
  g.userData.seat = 0.5;
  return g;
}
/* a low coffee table */
function coffeeTable(w = 1.0, d = 0.55) {
  const g = grp(), wood = solid(0x6a4228, 0.5);
  box(w, 0.04, d, wood, 0, 0.43, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.018, 0.012, 0.41, wood, sx * (w / 2 - 0.08), 0.205, sz * (d / 2 - 0.08), g, 8);
  return g;
}
/* a framed picture on a wall: a landscape of hills and sea, not any real painting */
function picture(w = 0.8, h = 0.55) {
  const g = grp();
  box(w + 0.06, h + 0.06, 0.03, solid(0x4a3220, 0.5), 0, 0, 0, g);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cv(128, 96, (x, W, H) => {
    x.fillStyle = "#9cc4d8"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#5f8a4e"; x.beginPath(); x.moveTo(0, H * 0.6); x.quadraticCurveTo(W * 0.3, H * 0.25, W * 0.6, H * 0.55); x.lineTo(W, H * 0.45); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.fillStyle = "#3f6a8a"; x.fillRect(0, H * 0.8, W, H * 0.2);
  }) }));
  art.position.z = 0.016;
  g.add(art);
  return g;
}
/* ---------- dressing a room (owner, 10 December 2026: "our environments need to be detailed") ----------
   rugs, shelves of books, plants in pots, framed pictures, curtains drawn back, a standard lamp, a vase of flowers. General pictures of the
   period, not copies of any real room. */
let _seed = 11;
const rnd = () => ((_seed = (_seed * 16807) % 2147483647) / 2147483647);
function rug(w, d, { ground = "#7a2a24", border = "#d8c08a", inner = "#2a3a5a" } = {}) {
  const t = cv(256, Math.max(64, Math.round(256 * d / w)), (x, W, H) => {
    x.fillStyle = border; x.fillRect(0, 0, W, H);
    x.fillStyle = ground; x.fillRect(12, 12, W - 24, H - 24);
    x.strokeStyle = border; x.lineWidth = 3; x.strokeRect(24, 24, W - 48, H - 48);
    x.fillStyle = inner; x.beginPath(); x.ellipse(W / 2, H / 2, W * 0.2, H * 0.22, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = border; x.lineWidth = 2; x.beginPath(); x.ellipse(W / 2, H / 2, W * 0.13, H * 0.14, 0, 0, Math.PI * 2); x.stroke();
    x.fillStyle = border; for (const [cx, cy] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) { x.beginPath(); x.moveTo(cx, cy - 10); x.lineTo(cx + 10, cy); x.lineTo(cx, cy + 10); x.lineTo(cx - 10, cy); x.fill(); }
  });
  const g = grp(), m = box(w, 0.012, d, std(t, 0.95), 0, 0.006, 0, g);
  m.name = "rug"; m.userData.still = "a rug on the floor";
  return g;
}
/* open shelves full of books of many heights and colours */
function bookshelf(w = 1.4, h = 2.0, d = 0.32, wood = 0x5a3a22) {
  const g = grp(), wm = solid(wood, 0.55), rows = Math.max(3, Math.round(h / 0.4));
  box(w, h, 0.02, wm, 0, h / 2, -d / 2 + 0.01, g);
  for (const sx of [-1, 1]) box(0.03, h, d, wm, sx * (w / 2 - 0.015), h / 2, 0, g);
  const BOOK = [0x7a2a24, 0x2a3a5a, 0x2f5a3a, 0x8a6a2a, 0x4a2a3a, 0xc8b890, 0x3a3a3a, 0x6a4a2a];
  for (let r = 0; r <= rows; r++) {
    const y = 0.06 + r * (h - 0.1) / rows;
    box(w - 0.06, 0.025, d - 0.02, wm, 0, y, 0, g);
    if (r === rows) continue;
    const room = (h - 0.1) / rows - 0.06;
    let x = -w / 2 + 0.05;
    while (x < w / 2 - 0.08) {
      const bw = 0.025 + rnd() * 0.035, bh = room * (0.62 + rnd() * 0.36);
      if (rnd() < 0.1) { x += 0.06; continue; }   /* a gap */
      const b = box(bw, bh, d * (0.7 + rnd() * 0.2), solid(BOOK[Math.floor(rnd() * BOOK.length)], 0.8), x + bw / 2, y + 0.0125 + bh / 2 + 0.001, 0.01, g);
      b.userData.rests = true;
      x += bw + 0.003;
    }
  }
  return g;
}
/* a plant in a clay pot: a croton, a hibiscus or a fern of long leaves */
function pottedPlant(kind = "croton", seed = 1, s = 1) {
  const g = grp(), pot = vessel([[0.13 * s, 0], [0.17 * s, 0.05 * s], [0.21 * s, 0.3 * s], [0.23 * s, 0.34 * s]], { mat: solid(0xa85a3a, 0.8), wall: 0.012, fill: { y: 0.3 * s, mat: solid(0x3a2a1c, 1) } });
  g.add(pot);
  if (kind === "fern") {
    const leaf = solid(0x3f7a34, 0.8);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39, L = (0.35 + rnd() * 0.25) * s, lf = grp(g, 0, 0.3 * s, 0);
      lf.rotation.set(0, a, 0);
      const piv = grp(lf); piv.rotation.x = -0.5 - rnd() * 0.5; box(0.05 * s, 0.006, L, leaf, 0, 0, L / 2, piv);   /* each frond springs from the soil, up over the rim */
    }
  } else {
    const pl = (kind === "hibiscus" ? PL.hibiscus : PL.croton)(seed);
    pl.scale.setScalar(0.42 * s);
    pl.position.y = 0.3 * s;
    g.add(pl);
  }
  return g;
}
/* a framed picture of a quiet landscape (hills and sea, a river, a harbour): not any real painting */
function landscape(w = 0.6, h = 0.45, kind = 0, frame = 0x4a3220) {
  const g = grp();
  box(w + 0.06, h + 0.06, 0.03, solid(frame, 0.5), 0, 0, 0, g);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cv(128, 96, (x, W, H) => {
    const sky = ["#a8c8dc", "#e8c898", "#b8d0c8"][kind % 3], hill = ["#4f7a44", "#6a5a3a", "#3f6a5a"][kind % 3];
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = hill; x.beginPath(); x.moveTo(0, H * 0.62); for (let i = 0; i <= 8; i++) x.lineTo(W * i / 8, H * (0.5 + 0.12 * Math.sin(i * 1.7 + kind))); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.fillStyle = kind % 2 ? "#3a6a8a" : "#6a8a4a"; x.fillRect(0, H * 0.8, W, H * 0.2);
    x.fillStyle = "rgba(255,255,255,0.5)"; x.beginPath(); x.ellipse(W * 0.3, H * 0.2, 14, 5, 0, 0, Math.PI * 2); x.fill();
  }) }));
  art.position.z = 0.016;
  g.add(art);
  return g;
}
/* a pair of curtains drawn back to each side of a window, in soft folds, on a rod (indoors: still) */
function drapes(w, h, color = "#c8a878", top = 0) {
  const g = grp(), m = std(cv(32, 64, (x, W, H) => { x.fillStyle = color; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < W; i += 6) x.fillRect(i, 0, 2, H); }), 0.95);
  m.side = THREE.DoubleSide;
  for (const sd of [-1, 1]) {
    const cg = new THREE.PlaneGeometry(0.34, h, 10, 1), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, 0.03 + Math.sin(cp.getX(i) * 55) * 0.028);
    cg.computeVertexNormals();
    const c = new THREE.Mesh(cg, m);
    c.position.set(sd * (w / 2 + 0.2), top - h / 2, 0.06);
    c.name = "curtain"; c.userData.still = "curtains drawn back indoors"; c.userData.fixed = true;
    g.add(c);
  }
  const rod = cyl(0.012, 0.012, w + 0.9, solid(0x8a6a3a, 0.4, 0.5), 0, top + 0.03, 0.06, g, 8); rod.rotation.z = Math.PI / 2;
  for (const sd of [-1, 1]) box(0.03, 0.03, 0.08, solid(0x8a6a3a, 0.4, 0.5), sd * (w / 2 + 0.38), top + 0.03, 0.03, g);
  return g;
}
/* a standard lamp with a cloth shade, lit */
function standardLamp() {
  const g = grp(), brass = solid(0xb8963c, 0.35, 0.7);
  cyl(0.16, 0.18, 0.03, brass, 0, 0.015, 0, g, 18);
  cyl(0.012, 0.012, 1.45, brass, 0, 0.75, 0, g, 8);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2e2c0, emissive: 0xffd8a0, emissiveIntensity: 0.35, roughness: 0.9, side: THREE.DoubleSide }));
  shade.position.y = 1.55; g.add(shade);
  return g;
}
/* flowers in a small vase, open at its mouth */
function vaseOfFlowers(colors = [0xc02a34, 0xf4f0ea, 0xe8b830], s = 1) {
  const g = grp(), vs = vessel([[0.04 * s, 0], [0.055 * s, 0.06 * s], [0.035 * s, 0.17 * s], [0.03 * s, 0.2 * s]], { mat: solid(0x2f5a7a, 0.3, 0.1), wall: 0.004 });
  g.add(vs);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = (0.03 + (i % 3) * 0.025) * s, fx = Math.cos(a) * r, fz = Math.sin(a) * r, fy = (0.34 + (i % 4) * 0.035) * s;
    const st = cyl(0.004, 0.004, fy - 0.16 * s, solid(0x3a6a32, 0.8), fx / 2, (fy + 0.16 * s) / 2, fz / 2, g, 4); st.lookAt(fx, fy, fz); st.rotateX(Math.PI / 2);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.028 * s, 8, 6), solid(colors[i % colors.length], 0.8)); fl.position.set(fx, fy, fz); fl.scale.y = 0.7; g.add(fl);
  }
  g.traverse((o) => (o.userData.rests = true));
  return g;
}

/* a plain school desk of the 1960s: a sloping wooden lid on a steel frame, with its bench for two */
function schoolDesk() {
  const g = grp(), wood = solid(0x9a7448, 0.7), steel = solid(0x3a4a42, 0.5, 0.4);
  const lid = box(1.1, 0.03, 0.42, wood, 0, 0.7, 0, g);
  lid.rotation.x = 0.08;
  box(1.1, 0.02, 0.36, wood, 0, 0.55, 0.02, g);   /* the shelf for books */
  box(1.1, 0.03, 0.3, wood, 0, 0.42, 0.52, g);   /* the bench */
  for (const s of [-1, 1]) {
    box(0.03, 0.68, 0.03, steel, s * 0.52, 0.34, -0.15, g);
    box(0.03, 0.68, 0.03, steel, s * 0.52, 0.34, 0.15, g);
    box(0.03, 0.4, 0.03, steel, s * 0.52, 0.2, 0.6, g);
    box(0.03, 0.03, 0.78, steel, s * 0.52, 0.05, 0.22, g);
  }
  return g;
}
/* a blackboard: userData.write(lines) chalks it */
function blackboard(w = 2.4, h = 1.2) {
  const g = grp();
  box(w + 0.1, h + 0.1, 0.04, solid(0x6a4a2e, 0.6), 0, 0, 0, g);
  const c = document.createElement("canvas");
  c.width = 512; c.height = Math.round(512 * (h / w));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  face.position.z = 0.022;
  g.add(face);
  let last = null;
  g.userData.write = (lines = []) => {
    const key = lines.join("|");
    if (key === last) return;
    last = key;
    const x = c.getContext("2d");
    x.fillStyle = "#26372e"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#ece8dc"; x.textAlign = "center";
    lines.forEach((t, i) => { x.font = (i ? "" : "bold ") + (i ? 30 : 34) + "px sans-serif"; x.fillText(t, c.width / 2, 48 + i * 44); });
    tex.needsUpdate = true;
  };
  g.userData.write([]);
  return g;
}
/* walk someone through a list of [time, x, z] points during a film: where they are at time t, and whether they are moving */
function along(path, t) {
  if (t <= path[0][0]) return { x: path[0][1], z: path[0][2], moving: false, ry: null };
  for (let i = 0; i < path.length - 1; i++) {
    const [t0, x0, z0] = path[i], [t1, x1, z1] = path[i + 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0), still = x0 === x1 && z0 === z1;
      return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), moving: !still, ry: still ? null : Math.atan2(x1 - x0, z1 - z0) };
    }
  }
  const e = path[path.length - 1];
  return { x: e[1], z: e[2], moving: false, ry: null };
}
/* play a clip only when it changes */
/* move someone for a camera scene: the people code (engine/ambient.js) puts each body on its n.x, n.z every frame, so both move */
const put = (n, x, z, y = 0) => { n.x = x; n.z = z; n.m.position.set(x, y, z); n.m.userData.ground = y; };   /* ground: the engine sets the feet on it (engine/anim.js groundFeet) */
const _fw = new THREE.Vector3();
const playOnce = (n, clip) => { if (n.userData_clip !== clip) { n.userData_clip = clip; n.ctl.play(clip); } };
const extrasOf = (Q, tag) => (Q.extras || []).filter((n) => n.tag === tag);
/* background people a camera scene moves to a clip for a while (they cheer, clap), held from their everyday life while it lasts */
function crowdClip(Q, tag, clip, on) {
  for (const n of extrasOf(Q, tag)) {
    if (n.amb?.kind === "sit") continue;   /* the seated stay seated: no standing clip on a chair */
    if (on) { Q.life?.hold(n, true); playOnce(n, clip); }
    else if (n.userData_clip) { n.userData_clip = null; Q.life?.hold(n, false); n.ctl.rest?.(); }
  }
}
/* a room's shell: floor, ceiling, four walls with their windows and doors, and the walking walls round it */
function shell(Q, { X0, X1, Z0, Z1, H, T = 0.3, floor, ceiling = solid(0xf2efe6, 0.95, 0, { userData: { noSurface: true, paint: true } }), wallM, gaps = {} }) {
  Q.group.add(W.room({ x0: X0, z0: Z0, x1: X1, z1: Z1, h: H, floor, ceiling, beams: false }));
  W.wallRun(Q.group, [X0, Z0, X1, Z0], H, wallM, gaps.n || [], T);
  W.wallRun(Q.group, [X1, Z0, X1, Z1], H, wallM, gaps.e || [], T);
  W.wallRun(Q.group, [X1, Z1, X0, Z1], H, wallM, gaps.s || [], T);
  W.wallRun(Q.group, [X0, Z1, X0, Z0], H, wallM, gaps.w || [], T);
  Q.walls.push([X0 - 0.3, Z0 - 0.3, X1 + 0.3, Z0 + 0.16], [X0 - 0.3, Z1 - 0.16, X1 + 0.3, Z1 + 0.3], [X0 - 0.3, Z0, X0 + 0.16, Z1], [X1 - 0.16, Z0, X1 + 0.3, Z1]);
}
const tileFloor = (a, b, rep) => std(cv(128, 128, (x, w, h) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * 64, j * 64, 64, 64); }
  x.strokeStyle = "rgba(60,55,45,0.3)"; x.strokeRect(0, 0, 64, 64); x.strokeRect(64, 64, 64, 64);
}, rep), 0.5);

/* ---------- 4. Mr Sangster's office at Jamaica House, 1965 and April 1967 ----------
   Jamaica House was built in 1963 (docs/games/sangster.md, "Vale Royal, Jamaica House, King's House"); no photograph of a room inside from these
   years was found, so the office is a general picture of a government office of the mid 1960s: pale walls, glass louvres, a polished floor. */
function office() {
  const X0 = -5.5, X1 = 5.5, Z0 = -5.0, Z1 = 4.5, H = 3.3;
  const Q = base("office", [X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4], [0, 3.6, 0]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.06 };
  Q.light = { top: 0x9ab8c8, hor: 0xece4cc, fog: [0xdcd8c8, 40, 200], sun: [0xfff2d8, 1.3, 10, 30, 10], hemi: [0xfffaf0, 0x9a927e, 2.6], fill: 1.5 };
  Q.view = { pos: [3.8, 2.4, 3.6], look: [-0.5, 1.2, -3] };
  const WIN = { w: 1.3, h: 1.45, sill: 0.9 }, east = [-2.0, 0.6, 3.0];
  shell(Q, { X0, X1, Z0, Z1, H, floor: std(TX.plank([150, 104, 66], 8, [5, 5]), 0.45), wallM: solid(0xe8e2cc, 0.9, 0, { userData: { noSurface: true, paint: true } }),
    gaps: { e: east.map((z) => ({ at: z - Z0, ...WIN })), n: [{ at: -2.6 - X0, ...WIN }, { at: 2.6 - X0, ...WIN }] } });
  for (const z of east) add(Q, O.louvreWindow(WIN.w, WIN.h), X1, z, WIN.sill + WIN.h / 2, -Math.PI / 2);
  for (const x of [-2.6, 2.6]) add(Q, O.louvreWindow(WIN.w, WIN.h), x, Z0, WIN.sill + WIN.h / 2, 0);
  add(Q, W.makeDoor({ w: 1.0, h: 2.15, kind: "panel", color: 0x5a3a24, frame: 0xe8e2d0, handle: "lever" }), -1.6, Z1 - 0.15, 0, Math.PI);
  for (const [x, z] of [[0, -2.4], [-3.0, 1.0], [3.0, 0.8]]) add(Q, tubeLight(), x, z, H - 0.04);
  const fan = dyn(O.ceilingFan(0.5));
  add(Q, fan, 0.6, -0.6, H);
  Q.tickers.push((t, dt) => (fan.userData.spin.rotation.y += (dt || 0.016) * 3.2));
  add(Q, picture(), -3.6, Z0 + 0.17, 1.75, 0);
  add(Q, wallClock(), 0, Z0 + 0.19, 2.55, 0);
  /* his desk, facing the room, his lamp at its left hand; the flag on its stand behind him */
  solid1(Q, O.pedestalDesk(1.6, 0.85), 0, -3.3, 1.6, 0.85, Math.PI);
  add(Q, O.swivelChair(), 0, -4.1, 0, 0);
  const lamp = dyn(deskLamp());
  add(Q, lamp, -0.6, -3.45, 0.764, 0);
  lamp.userData.on(1);
  add(Q, O.telephone(), 0.55, -3.55, 0.764, Math.PI - 0.3);
  add(Q, O.penSet(), -0.15, -3.55, 0.764, Math.PI);
  add(Q, O.pad(), -0.25, -3.2, 0.764, 0.1);
  solid1(Q, flagStand({ s: 0.6, pole: 1.85 }), -1.6, -4.45, 0.3, 0.3);
  solid1(Q, O.lawBookcase(1.3, 5), X1 - 0.35, -4.2, 1.3, 0.38, -Math.PI / 2);
  solid1(Q, O.hatStand(), 1.4, -4.55, 0.4, 0.4);
  /* Miss Patrick's desk by the door: her typewriter, her telephone, the files for him, and the radio */
  solid1(Q, O.clerkDesk(1.3, 0.7), -3.6, 1.7, 1.3, 0.7, -Math.PI / 2);
  add(Q, O.swivelChair(), -4.3, 1.7, 0, Math.PI / 2);
  add(Q, dyn(O.typewriter()), -3.65, 1.2, 0.76, -Math.PI / 2);
  add(Q, O.telephone(), -3.4, 2.2, 0.76, -Math.PI / 2 + 0.3);
  const set = dyn(radio());
  add(Q, set, X0 + 0.45, -0.35, 1.32, Math.PI / 2);
  solid1(Q, O.filingCabinet(), X0 + 0.45, -0.35, 0.62, 0.48, Math.PI / 2);   /* the radio stands on it */
  for (let i = 0; i < 2; i++) solid1(Q, O.filingCabinet(), X0 + 0.45, 3.0 + i * 0.55 - 0.55, 0.62, 0.48, Math.PI / 2);
  /* the sofa and the low table, with the papers for the Commonwealth meeting */
  solid1(Q, sofa(), 3.0, 1.65, 1.9, 0.8, Math.PI);
  solid1(Q, coffeeTable(), 3.0, 0.6, 1.0, 0.55);
  const folder = grp(), cover = solid(0x2f4a6a, 0.8);
  const back = box(0.24, 0.006, 0.32, cover, 0, 0.003, 0, folder);
  back.userData.rests = true;
  const agenda = page("COMMONWEALTH FINANCE\nMINISTERS' MEETING\nKINGSTON 1965", 0.22, 0.3, { seed: 3, big: 13 });
  agenda.position.y = 0.008;
  folder.add(rests(agenda));
  const lid = grp(folder, -0.12, 0.012, 0);   /* the cover, hinged along its left edge */
  const lidM = box(0.24, 0.006, 0.32, cover, 0.12, 0, 0, lid);
  rests(lidM);
  const lab = page("CONFIDENTIAL", 0.12, 0.04, { lines: 0, big: 22, paper: "#e8e2c8" });
  lab.position.set(0.12, 0.0035, -0.08);
  lid.add(rests(lab));
  add(Q, dyn(folder), 3.12, 0.6, 0.45, -0.15);
  Q.reveal.cecc = (k) => (lid.rotation.z = -Math.PI * 0.99 * span(+k, 0.15, 0.6));
  /* the room dressed: rugs, a bookcase, a sideboard with water and glasses, a visitor's chair, plants, curtains, pictures, a notice board */
  add(Q, rug(2.8, 2.0, { ground: "#6a2a24" }), 3.0, 1.0);
  add(Q, rug(2.6, 1.7, { ground: "#2a3a5a", inner: "#6a2a24" }), 0, -2.55);
  solid1(Q, bookshelf(1.6, 2.0), X0 + 0.32, -2.6, 1.6, 0.32, Math.PI / 2);
  const side = grp(), sw = solid(0x5a3a22, 0.5);
  box(1.6, 0.7, 0.44, sw, 0, 0.35, 0, side);
  box(1.64, 0.03, 0.48, sw, 0, 0.715, 0, side);
  for (const x of [-0.4, 0.4]) box(0.7, 0.55, 0.01, solid(0x6a4428, 0.5), x, 0.36, 0.225, side);
  const trayM = solid(0xb8b8b0, 0.3, 0.7);
  rests(box(0.4, 0.012, 0.28, trayM, -0.4, 0.736, 0, side));
  const gl = new THREE.MeshStandardMaterial({ color: 0xdfeaee, roughness: 0.1, transparent: true, opacity: 0.55 });
  rests(cyl(0.05, 0.06, 0.2, gl, -0.48, 0.842, 0, side, 16));
  for (const [x, z] of [[-0.3, -0.06], [-0.3, 0.07], [-0.36, 0.0]]) rests(cyl(0.03, 0.026, 0.09, gl, x, 0.787, z, side, 12));
  for (let i = 0; i < 4; i++) rests(box(0.24, 0.02, 0.32, solid([0xe8e2cc, 0x2f4a6a, 0xd8d0b8, 0x6a2a24][i], 0.8), 0.45, 0.74 + i * 0.02, 0, side)).rotation.y = i * 0.06;
  solid1(Q, side, 2.7, Z0 + 0.4, 1.6, 0.44);
  const vis = W.chair(solid(0x5a3a22, 0.6));
  add(Q, vis, -0.85, -2.25, 0, Math.PI + 0.25);
  wall(Q, -0.85, -2.25, 0.5, 0.5);
  solid1(Q, pottedPlant("croton", 4, 1.3), -4.9, -4.35, 0.5, 0.5);
  solid1(Q, pottedPlant("fern", 2, 1.2), X1 - 0.75, Z1 - 0.75, 0.5, 0.5);
  for (const x of [-2.6, 2.6]) add(Q, drapes(WIN.w, 2.3, "#b8a070", WIN.sill + WIN.h + 0.2), x, Z0 + 0.16, 0, 0);
  for (const z of east) add(Q, drapes(WIN.w, 2.3, "#b8a070", WIN.sill + WIN.h + 0.2), X1 - 0.16, z, 0, -Math.PI / 2);
  add(Q, landscape(0.55, 0.4, 1), X1 - 0.17, -0.7, 1.8, -Math.PI / 2);
  add(Q, landscape(0.55, 0.4, 2), X1 - 0.17, 1.8, 1.8, -Math.PI / 2);
  add(Q, landscape(0.7, 0.5, 0), X0 + 0.17, 1.7, 1.85, Math.PI / 2);
  const nb = grp();   /* a cork board with notices pinned to it, by Miss Patrick's desk */
  box(0.9, 0.6, 0.02, solid(0xa8845a, 0.95), 0, 0, 0, nb);
  box(0.94, 0.64, 0.015, solid(0x5a3a22, 0.5), 0, 0, -0.004, nb);
  for (const [x, y, w, h, r] of [[-0.25, 0.1, 0.2, 0.26, 0.05], [0.05, 0.12, 0.21, 0.28, -0.04], [0.3, 0.05, 0.18, 0.22, 0.08], [-0.1, -0.17, 0.26, 0.16, 0]]) {
    const pg = page("", w, h, { lines: 6, seed: Math.round(x * 100 + 50) });
    pg.rotation.x = 0; pg.rotation.z = r; pg.position.set(x, y, 0.012); pg.userData.fixed = true; nb.add(pg);
  }
  add(Q, nb, X0 + 0.17, 3.0, 1.75, Math.PI / 2);
  /* people: Mr Sangster at his desk; Miss Patrick at hers; Mr Neita by the window */
  person(Q, "sangster", "sangster", 0, -4.1, 0, { kind: "sit", seat: { top: 0.46, x: 0, z: -4.1, ry: 0 }, clips: ["SitIdle", "SitIdle2"] });
  person(Q, "patrick", "patrick", -4.3, 1.7, Math.PI / 2, { kind: "sit", seat: { top: 0.46, x: -4.3, z: 1.7, ry: Math.PI / 2 }, clips: ["SitIdle", "SitIdle2"] });
  person(Q, "neita", "neita", 2.6, -1.5, face(2.6, -1.5, 0, -3.3), { kind: "watch", at: [0, -3.3], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  Q.films.captain = filmHold(Q, ["sangster"]);
  /* Day 48: the radio is on (the news came at a quarter to one) and she bows her head */
  Q.films.news = filmHold(Q, ["patrick"], (t, ns) => {
    set.userData.on(t < 0 ? 0 : 1);
    const n = ns[0];
    if (n && t >= 0) playOnce(n, t > 7 ? "SitIdle2" : "SitIdle");
    if (n && t < 0) n.userData_clip = null;
  });
  Q.enter = (stage) => set.userData.on(stage >= 73 && stage <= 75 ? 1 : 0);
  Q.keepOff = [{ pts: [[0, 3.6], [-2.7, 1.6]], w: 0.8 }, { pts: [[-2.7, 1.6], [0.6, -2.4]], w: 0.8 }, { pts: [[0.6, -2.4], [1.8, 1.9]], w: 0.7 }];
  return Q;
}

/* ---------- 5. A new school, 1966 ----------
   A general picture: no one school is named (docs/games/sangster.md). A long single-storey block of concrete with a veranda, louvre windows and
   a low zinc roof, a flagpole with Jamaica's flag, a yard where the children stand in lines. */
function school() {
  const Q = base("school", [-16, -5.6, 16, 14], [0, 8, 0]);
  Q.floor = "dirt";
  Q.beds = { crowd: 0.03, wind: 0.04, bird: 0.06 };
  Q.light = { top: 0x4f9ed6, hor: 0xeaeee4, fog: [0xdce6e4, 120, 700], sun: [0xfff2d0, 2.6, 30, 60, 20], hemi: [0xffffff, 0x8a9a80, 2.5] };
  Q.view = { pos: [10, 4, 12], look: [0, 2, -6] };
  ground(Q, std(TX.grass([30, 30], [90, 120, 60]), 0.95));
  strip(Q, 24, 9, std(TX.dirt([6, 3], [170, 128, 90]), 0.95), -1, -0.5);   /* the yard, trodden bare */
  const R = makeRidges({ seed: 7, arc: [-Math.PI / 2 - 1.4, -Math.PI / 2 + 1.4], layers: [{ r: 200, base: 4, amp: 24, k: 0.3 }, { r: 300, base: 14, amp: 46, k: 0.55 }, { r: 420, base: 30, amp: 80, k: 0.8 }] });
  R.toneBy(Q.light, 0x52783f, 0xcfdde2);
  R.group.traverse((o) => (o.userData.far = true));
  Q.group.add(R.group);
  /* the block: x -11 to 11, front wall at z -6.5, a veranda in front under the roof */
  const BX = 11, FZ = -6.5, BZ = -12.0, BH = 3.0, concrete = buildingMat("plaster", { tint: 0xf0e8d0, repeat: [8, 2] });
  const WIN = { w: 1.6, h: 1.2, sill: 0.95 }, doors = [-4, 4], wins = [-9, -6.4, -1.6, 1.6, 6.4, 9];
  const gaps = [...doors.map((x) => ({ at: x + BX, w: 1.0, h: 2.1 })), ...wins.map((x) => ({ at: x + BX, ...WIN }))];
  W.wallRun(Q.group, [-BX, FZ, BX, FZ], BH, concrete, gaps, 0.2);
  W.wallRun(Q.group, [BX, BZ, -BX, BZ], BH, concrete, [], 0.2);
  W.wallRun(Q.group, [-BX, BZ, -BX, FZ], BH, concrete, [], 0.2);
  W.wallRun(Q.group, [BX, FZ, BX, BZ], BH, concrete, [], 0.2);
  for (const x of wins) add(Q, O.louvreWindow(WIN.w, WIN.h, 0xd8dcd6), x, FZ + 0.08, WIN.sill + WIN.h / 2, 0);
  for (const x of [-7, -1, 1, 7]) W.wallRun(Q.group, [x, FZ, x, BZ], BH, concrete, [], 0.15);   /* the classrooms' side walls */
  Q.group.add(W.room({ x0: -BX, z0: BZ, x1: BX, z1: FZ, h: BH, floor: std(TX.concrete([10, 3], [176, 170, 156]), 0.9), ceiling: solid(0xece6d4, 1), beams: false }));
  /* the veranda: a concrete floor a step up, square posts, and the roof over block and veranda: a low pitch of zinc, painted */
  const ver = grp();
  box(2 * BX + 0.4, 0.14, 1.8, solid(0xb8b2a4, 0.9), 0, 0.07, 0, ver);
  for (let x = -BX; x <= BX + 0.01; x += 2.75) box(0.2, BH - 0.14, 0.2, concrete, x, 0.14 + (BH - 0.14) / 2, 0.75, ver);
  add(Q, ver, 0, FZ + 0.9);
  const roof = W.hipRoof(2 * BX + 0.6, 7.5, 1.1, 0.35);
  roof.position.set(0, BH, (BZ + FZ + 1.8) / 2);
  roof.children[0].material.color.set(0x8a4a36);
  Q.group.add(roof);
  Q.walls.push([-BX - 0.2, BZ - 0.2, BX + 0.2, FZ + 0.1]);
  for (let x = -BX; x <= BX + 0.01; x += 2.75) wall(Q, x, FZ + 1.65, 0.3, 0.3);
  /* the first classroom (x -7 to -1): its door opens on the veranda, its desks in rows, the blackboard on the back wall */
  const door = W.makeDoor({ w: 1.0, h: 2.1, kind: "panel", color: 0x3f6a5a, frame: 0xe8e2d0, handle: "knob" });
  add(Q, door, -4, FZ + 0.1, 0, 0);
  add(Q, W.makeDoor({ w: 1.0, h: 2.1, kind: "panel", color: 0x3f6a5a, frame: 0xe8e2d0, handle: "knob" }), 4, FZ + 0.1, 0, 0);
  const leaves = door.children.filter((c) => c.isGroup && c.userData.side);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) add(Q, schoolDesk(), -5.2 + c * 2.4, -10.4 + r * 1.2, 0, 0);
  const bb = blackboard(2.2, 1.0);
  add(Q, bb, -4, BZ + 0.12, 1.45, 0);
  bb.userData.write(["Monday", "Welcome to your new school!"]);
  /* the reading corner: a shelf of new books */
  const shelf = grp();
  box(1.2, 0.9, 0.3, solid(0x8a6440, 0.7), 0, 0.45, 0, shelf);
  for (let i = 0; i < 9; i++) rests(box(0.06, 0.24, 0.2, solid([0xa83a2a, 0x2a5a8a, 0x3a7a3a, 0xc89a2a][i % 4], 0.8), -0.5 + i * 0.12, 1.02, 0, shelf));
  add(Q, shelf, -6.4, -8.0, 0, Math.PI / 2);
  Q.reveal.classroom = (k) => { const o = span(+k, 0.05, 0.45); for (const L of leaves) L.rotation.y = (L.userData.side || 1) * 1.45 * o; };
  /* the flag: Jamaica's, on a white pole, blowing (owner rule 22) */
  const pole = grp();
  cyl(0.05, 0.07, 7, solid(0xf0ece4, 0.6), 0, 3.5, 0, pole, 10);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8, 16, 6), new THREE.MeshStandardMaterial({ map: O.jamaicaFlagTex(), roughness: 0.85, side: THREE.DoubleSide }));
  fl.geometry.translate(0.8, 0, 0);
  fl.position.set(0.05, 6.4, 0);
  pole.add(fl);
  flutter(fl, { kind: "flag" });
  solid1(Q, pole, 6, -2.6, 0.3, 0.3);
  /* trees and a fence round the yard */
  for (const [x, z, s] of [[-14, 4, 1], [13, 6, 2], [-13, -3, 3], [14, -2, 4]]) add(Q, F.tree(6, s), x, z);
  for (const [x, z, s] of [[-9, 11, 5], [9, 12, 6]]) add(Q, F.palm(7, s), x, z);
  const fence = grp(), post = solid(0x6a5a44, 0.9);
  for (let x = -16; x <= 16; x += 2) if (Math.abs(x) > 1) box(0.1, 1.1, 0.1, post, x, 0.55, 0, fence);
  for (const sx of [-1, 1]) for (const y of [0.4, 0.9]) box(14.9, 0.04, 0.04, post, sx * 8.55, y, 0, fence);
  add(Q, fence, 0, 14.4);
  /* the gate: two whitewashed pillars, and a dirt path up to the yard lined with whitewashed stones, as country schools kept them */
  const lime = solid(0xf2f0e8, 0.9);
  for (const sx of [-1, 1]) { const pil = grp(); box(0.4, 1.4, 0.4, lime, 0, 0.7, 0, pil); box(0.5, 0.08, 0.5, lime, 0, 1.44, 0, pil); solid1(Q, pil, sx * 1.15, 14.4, 0.4, 0.4); }
  strip(Q, 1.6, 10.6, std(TX.dirt([1, 4], [170, 128, 90]), 0.95), 0, 9.2, 0.014);
  const stones = grp(), stoneG = new THREE.SphereGeometry(0.13, 8, 6);
  for (let z = 4.6; z < 14; z += 0.75) for (const sx of [-1, 1]) {
    const st = new THREE.Mesh(stoneG, lime); st.position.set(sx * (1.0 + rnd() * 0.06), 0.03, z + rnd() * 0.1); st.scale.set(1 + rnd() * 0.3, 0.45, 0.9); stones.add(st);
  }
  add(Q, stones, 0, 0);
  /* crotons in a bed along the veranda */
  for (const [x, sd] of [[-9.6, 1], [-8.2, 2], [1.6, 3], [3.0, 4], [5.6, 5], [8.0, 6], [9.6, 7]]) {
    const pl = PL.croton(sd); pl.scale.setScalar(0.62); add(Q, pl, x, FZ + 2.35); wall(Q, x, FZ + 2.35, 0.6, 0.6);
  }
  /* the school bell, hung in a little frame of wood by the first classroom, its rope tied off */
  const bel = grp(), bw = solid(0x5a4632, 0.85), bron = solid(0x9a7a3a, 0.35, 0.8);
  for (const sx of [-1, 1]) box(0.12, 2.6, 0.12, bw, sx * 0.4, 1.3, 0, bel);
  box(1.0, 0.12, 0.14, bw, 0, 2.62, 0, bel);
  const bell = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.26], [0.06, 0.25], [0.09, 0.18], [0.11, 0.06], [0.15, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 18), bron);
  bell.material.side = THREE.DoubleSide; bell.position.y = 2.3; bel.add(bell);
  cyl(0.008, 0.008, 1.3, solid(0xc8b88a, 0.9), 0.35, 1.65, 0, bel, 6);
  solid1(Q, bel, -10.2, -2.2, 1.0, 0.3);
  /* a standpipe for drinking and washing hands, on a little concrete pad */
  const sp = grp(), pipeM = solid(0x7a8288, 0.4, 0.7);
  box(0.7, 0.08, 0.7, solid(0xb8b2a4, 0.9), 0, 0.04, 0, sp);
  cyl(0.025, 0.025, 0.9, pipeM, 0, 0.53, 0, sp, 8);
  box(0.14, 0.04, 0.04, pipeM, 0.07, 0.95, 0, sp);
  cyl(0.02, 0.016, 0.1, pipeM, 0.13, 0.9, 0, sp, 8);
  solid1(Q, sp, 10.2, 1.2, 0.5, 0.5);
  /* two plank benches in the shade */
  for (const [x, z, ry] of [[11.6, 4.6, -0.4], [-11.6, -1.4, 0.5]]) {
    const bn = grp(), pw = solid(0x8a6a44, 0.8);
    box(1.8, 0.05, 0.34, pw, 0, 0.45, 0, bn);
    for (const sx of [-0.75, 0.75]) box(0.06, 0.43, 0.3, pw, sx, 0.215, 0, bn);
    solid1(Q, bn, x, z, 1.8, 0.34, ry);
  }
  /* the Ministry's car that brought Mr Dixon, parked by the fence (the shared real model, engine/carmodels.js) */
  add(Q, car("roverP4", { colour: 0x2a2e30 }), 8.5, 11.6, 0, 0.1);
  wall(Q, 8.5, 11.6, 4.9, 2.0);
  /* the children in a line, facing Mrs Clarke; Mr Dixon by the gate path */
  for (const [look, x] of [["sel_boy66", -7.2], ["sel_girl66", -5.9], ["sel_boy66", -4.6], ["sel_girl66", -3.3]])
    crowd(Q, look, x, 0.2, Math.PI, { kind: "watch", at: [-4.6, -2.8], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  crowd(Q, "girl", -6.5, 1.7, Math.PI, { kind: "watch", at: [-4.6, -2.8], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "clarke", "clarke", -4.6, -2.8, 0, { kind: "watch", at: [-5, 0.5], idles: ["Idle"], react: ["Nod", "HeadTurn"], every: [5, 9] });
  person(Q, "dixon", "dixon", 1.5, 2.0, face(1.5, 2.0, -4, -1), { kind: "watch", at: [-4, -1], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  Q.films.school = filmHold(Q, ["dixon", "clarke"]);
  Q.keepOff = [{ pts: [[0, 8], [-1.2, -3.6], [-4, -4.4]], w: 0.8 }];
  return Q;
}

/* ---------- 6. A party hall in Kingston, 1966 and 1967 ----------
   A general picture: where the 1966 conference sat, and where Mr Sangster heard the election result, is not known (docs/games/sangster.md).
   A plain hall with a stage, rows of folding chairs, a results board, and a lobby with doors that close while the members meet (April 1967). */
function hall() {
  const X0 = -8, X1 = 8, Z0 = -9.2, ZP = 6.5, Z1 = 10.2, H = 5;
  const Q = base("hall", [X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4], [0, 4.8, 0]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.06, crowd: 0.05 };
  Q.light = { top: 0x9ab8c8, hor: 0xe6dcc0, fog: [0xd6d0bc, 40, 200], sun: [0xfff0d0, 1.2, 10, 30, 10], hemi: [0xfff8ea, 0x8f8470, 2.6], fill: 1.5 };
  Q.view = { pos: [5, 3, 4], look: [-1, 1.4, -4] };
  const wallM = solid(0xe6dcc0, 0.9, 0, { userData: { noSurface: true, paint: true } }), HIGH = { w: 1.6, h: 1.3, sill: 2.9 }, sideZ = [-6, -2.5, 1, 4.5];
  shell(Q, { X0, X1, Z0, Z1, H, floor: std(TX.plank([140, 100, 64], 8, [8, 9]), 0.55), wallM,
    gaps: { w: sideZ.map((z) => ({ at: Z1 - z, ...HIGH })), e: sideZ.map((z) => ({ at: z - Z0, ...HIGH })), s: [{ at: X1 - 0, w: 1.8, h: 2.4 }] } });
  for (const z of sideZ) {
    add(Q, O.louvreWindow(HIGH.w, HIGH.h), X0, z, HIGH.sill + HIGH.h / 2, Math.PI / 2);
    add(Q, O.louvreWindow(HIGH.w, HIGH.h), X1, z, HIGH.sill + HIGH.h / 2, -Math.PI / 2);
  }
  add(Q, W.makeDoor({ w: 1.8, h: 2.4, kind: "glazed", leaves: 2, color: 0x5a3a24, frame: 0xe8e2d0, handle: "pull" }), 0, Z1 - 0.15, 0, Math.PI);
  /* the lobby wall, with the double doors into the hall */
  W.wallRun(Q.group, [X0, ZP, X1, ZP], H, wallM, [{ at: -X0, w: 2.0, h: 2.4 }], 0.2);
  Q.walls.push([X0, ZP - 0.12, -1.05, ZP + 0.12], [1.05, ZP - 0.12, X1, ZP + 0.12]);
  const inner = W.makeDoor({ w: 2.0, h: 2.4, kind: "panel", leaves: 2, color: 0x6a4a2e, frame: 0xe8e2d0, handle: "pull" });
  add(Q, inner, 0, ZP + 0.1, 0, 0);
  const innerLeaves = inner.children.filter((c) => c.isGroup && c.userData.side);
  const shut = [-1.05, ZP - 0.15, 1.05, ZP + 0.15];
  for (const [x, z] of [[-4, -5], [0, -5], [4, -5], [-4, -0.5], [0, -0.5], [4, -0.5], [-4, 4], [4, 4], [0, 8.4]]) add(Q, tubeLight(1.4), x, z, H - 0.04);
  /* the stage: raised 60 cm across the north end, with steps at each side, a table and chairs, a lectern */
  const SZ = -7.6, stage = grp(), boardsM = std(TX.plank([120, 84, 54], 6, [6, 2]), 0.6);
  box(12, 0.6, 3.0, boardsM, 0, 0.3, 0.1, stage);   /* its back stops at the face of the north wall */
  box(12, 0.6, 0.02, solid(0x4a3a2a, 0.7), 0, 0.3, 1.61, stage);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(1.0, 0.2 * (i + 1), 0.3, boardsM, s * 6.5, 0.1 * (i + 1), 1.3 - i * 0.3, stage);
  add(Q, stage, 0, SZ);
  wall(Q, 0, SZ, 12, 3.2);
  for (const s of [-1, 1]) wall(Q, s * 6.5, SZ + 0.9, 1.0, 1.0);
  const top = grp();
  box(3.2, 0.05, 0.8, solid(0x6a4228, 0.5), 0, 0.76, 0, top);
  box(3.2, 0.7, 0.03, solid(0x2f6a3a, 0.9), 0, 0.38, 0.38, top);   /* a green cloth hung down the front */
  for (const x of [-1.5, 1.5]) for (const z of [-0.34]) cyl(0.025, 0.025, 0.74, solid(0x3a2a1c, 0.6), x, 0.37, z, top, 8);
  add(Q, top, 0, -8.05, 0.6);
  for (const x of [-1.0, 0, 1.0]) add(Q, O.houseChair(0x2f5a3a), x, -8.68, 0.6, 0);
  const lect = grp();
  /* the speaker stands behind it on the stage side (-z) and the hall is in front (+z): the reading top rises toward the hall and slopes down to the
     speaker, as a lectern does (owner, 18 December 2026: "the podium is slanted the wrong way"; it tipped down toward the hall). The body's own top
     is cut on the same slope, so the board lies on it all along. */
  { const sh = new THREE.Shape([[0.225, 0], [-0.225, 0], [-0.225, 1.16], [0.225, 1.07]].map(([a, b]) => new THREE.Vector2(a, b)));   /* x here is -z of the lectern */
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }); bg.rotateY(Math.PI / 2); bg.translate(-0.3, 0, 0);
    const body = new THREE.Mesh(bg, solid(0x5a3a22, 0.6)); body.castShadow = body.receiveShadow = true; lect.add(body); }
  const lt = box(0.66, 0.04, 0.5, solid(0x5a3a22, 0.6), 0, 1.135, 0, lect); lt.rotation.x = -0.2; lt.userData.rests = true;
  add(Q, lect, 2.4, -7.0, 0.6, 0);
  /* a banner across the back of the stage, stretched on its frame (still: owner rule 22) */
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: cv(512, 72, (x, W, H) => {
    x.fillStyle = "#2f6a3a"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#f2ecd8"; x.font = "bold 40px sans-serif"; x.textAlign = "center"; x.fillText("JAMAICA LABOUR PARTY", W / 2, 52);
  }) }));
  banner.name = "banner";
  banner.userData.still = "stretched tight on a wooden frame on the wall";
  const bf = grp();
  bf.add(banner);
  box(6.5, 0.05, 0.04, solid(0x5a3a22, 0.6), 0, 0.47, -0.02, bf);
  box(6.5, 0.05, 0.04, solid(0x5a3a22, 0.6), 0, -0.47, -0.02, bf);
  add(Q, bf, 0, Z0 + 0.2, 3.4, 0);
  /* the results board on the stage, to the left */
  const bb = blackboard(2.4, 1.6);
  const bbs = grp();
  bbs.add(bb);
  bb.position.y = 1.7;
  for (const s of [-1, 1]) { const leg = box(0.06, 2.6, 0.06, solid(0x5a3a22, 0.6), s * 1.15, 1.3, -0.06, bbs); leg.rotation.x = -0.12; }
  add(Q, bbs, -3.4, -8.5, 0.6, 0.15);
  const deputyBoard = (k) => bb.userData.write(["DEPUTY LEADER", k ? "SANGSTER   808" : "SANGSTER", k ? "LIGHTBOURNE   303" : "LIGHTBOURNE"]);
  const electionBoard = (j, p) => bb.userData.write(["GENERAL ELECTION 1967", "SEATS", "J.L.P.   " + j, "P.N.P.   " + p]);
  /* the floor: rows of folding chairs facing the stage, a gangway down the middle */
  const seats = [];
  for (let r = 0; r < 5; r++) for (const side of [-1, 1]) for (let c = 0; c < 5; c++) {
    const x = side * (1.3 + c * 0.75), z = -4.6 + r * 1.3;
    const ch = grp(), steel = solid(0x6a6e6a, 0.5, 0.4), wd = solid(0x8a6a46, 0.7);
    box(0.44, 0.03, 0.42, wd, 0, 0.45, 0, ch);
    const bk = box(0.44, 0.3, 0.02, wd, 0, 0.75, -0.2, ch); bk.rotation.x = -0.08;
    for (const sx of [-0.2, 0.2]) { box(0.02, 0.9, 0.02, steel, sx, 0.45, -0.21, ch); box(0.02, 0.46, 0.02, steel, sx, 0.23, 0.19, ch); }
    add(Q, ch, x, z, 0, Math.PI);
    wall(Q, x, z, 0.45, 0.45);
    seats.push({ x, z, r, c, side });
  }
  /* the delegates and supporters: seated, and standing along the walls. tag "meeting": there in 1966 and on election night, not while the
     members meet behind closed doors in April 1967 */
  const LOOK = ["sg_mp63a", "sel_crowdman66", "sel_crowdwoman66", "sg_mp63b", "sel_crowdman66_b", "sel_crowdwoman66_b", "sg_mp63c", "ss_tubby", "sel_crowdwoman66_c", "sel_crowdman66_c", "woman_elder", "sel_crowdman66_d", "sel_crowdwoman66_d", "ss_worker"];
  let li = 0;
  for (const s of seats) {
    if ((s.r * 7 + s.c * 3 + (s.side > 0 ? 1 : 0)) % 3 === 0) continue;   /* some empty seats */
    crowd(Q, LOOK[li++ % LOOK.length], s.x, s.z, Math.PI, { kind: "sit", seat: { top: 0.46, x: s.x, z: s.z, ry: Math.PI }, clips: ["SitIdle", "SitIdle2"] }, { spare: true, tag: "meeting" });
  }
  for (const [x, z] of [[-7.2, -2], [-7.2, 1.6], [7.2, -1.2], [7.2, 2.6], [-6.4, 4.6], [6.0, 5.0]])
    crowd(Q, LOOK[li++ % LOOK.length], x, z, face(x, z, 0, -7.6), { kind: "watch", at: [0, -7.6], idles: ["Idle", "WeightShift"], react: ["HeadTurn", "Nod"], every: [6, 11] }, { spare: true, tag: "meeting" });
  /* the hall dressed for a party meeting: velvet curtains at the stage, a flag on its staff, the microphone, water for the top table,
     the party's bell on posters (the J.L.P.'s symbol), a tea table at the back and chairs stacked spare */
  const velvet = solid(0x7a1e24, 0.85, 0, { side: THREE.DoubleSide });
  const fold = (w, h, n) => { const gg = new THREE.PlaneGeometry(w, h, n * 4, 1), pp = gg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) / w * n * Math.PI * 2) * 0.05); gg.computeVertexNormals(); return gg; };
  for (const sd of [-1, 1]) { const c = new THREE.Mesh(fold(1.0, 4.3, 4), velvet); c.position.set(sd * 5.4, 0.6 + 2.15, -6.12); c.name = "curtain"; c.userData.still = "stage curtains drawn back, indoors"; c.userData.fixed = true; Q.group.add(c); }
  const val = new THREE.Mesh(fold(12, 0.6, 18), velvet); val.position.set(0, H - 0.35, -6.12); val.name = "valance"; val.userData.still = "a stage valance, indoors"; val.userData.fixed = true; Q.group.add(val);
  const staff = grp();
  cyl(0.16, 0.2, 0.06, solid(0x3a2a1c, 0.6), 0, 0.03, 0, staff, 14);
  cyl(0.02, 0.02, 2.6, solid(0x8a6a3a, 0.4, 0.4), 0, 1.33, 0, staff, 8);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), solid(0xc8a040, 0.3, 0.8)); sp.position.y = 2.69; staff.add(sp);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3, 12, 10), new THREE.MeshStandardMaterial({ map: O.jamaicaFlagTex(), roughness: 0.85, side: THREE.DoubleSide }));
  { const pp = hf.geometry.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, Math.sin(x * 9) * 0.04 * (0.6 - y / 1.3 + 0.4)); } hf.geometry.computeVertexNormals(); }
  hf.material.map.rotation = Math.PI / 2; hf.material.map.center.set(0.5, 0.5);
  hf.position.set(0.47, 1.95, 0); hf.name = "flag"; hf.userData.still = "indoors, hanging in folds from its staff on the stage";
  staff.add(hf);
  add(Q, staff, -5.0, -8.5, 0.6);
  const mic = grp(), chrome = solid(0xc8ccd0, 0.25, 0.85);
  cyl(0.006, 0.006, 0.3, chrome, 0, 0.15, 0, mic, 6);
  const head = cyl(0.025, 0.02, 0.07, solid(0x2a2a2a, 0.4, 0.5), 0, 0.32, -0.02, mic, 10); head.rotation.x = -0.6;   /* the head turned to the speaker */
  cyl(0.035, 0.04, 0.012, chrome, 0, 0.006, 0, mic, 10);
  mic.traverse((o) => (o.userData.rests = true));
  mic.position.set(0, 1.135 + 0.02 - 0.12 * 0.2, -0.12); mic.rotation.x = -0.25; lect.add(mic);   /* on the sloped top at its back edge, leaning toward the speaker */
  for (const [x, kind] of [[-0.7, "jug"], [-0.5, "g"], [0.5, "g"], [0.7, "g"]]) {
    const gl = new THREE.MeshStandardMaterial({ color: 0xdfe8ec, roughness: 0.1, transparent: true, opacity: 0.5 });
    const v = kind === "jug" ? vessel([[0.04, 0], [0.06, 0.06], [0.055, 0.18], [0.045, 0.22]], { mat: gl, wall: 0.004, fill: { y: 0.15, mat: new THREE.MeshStandardMaterial({ color: 0xc8dce4, roughness: 0.1, transparent: true, opacity: 0.6 }) } })
      : vessel([[0.025, 0], [0.032, 0.1]], { mat: gl, wall: 0.003 });
    v.position.set(x, 0.785, 0.1); v.traverse((o) => (o.userData.rests = true)); top.add(v);
  }
  const poster = (k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.85), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cv(150, 212, (x, W, H) => {
    x.fillStyle = "#f2ecd8"; x.fillRect(0, 0, W, H); x.fillStyle = "#2f6a3a"; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 34, W, 34);
    x.fillStyle = "#f2ecd8"; x.font = "bold 26px sans-serif"; x.textAlign = "center"; x.fillText("J.L.P.", W / 2, 30);
    x.fillStyle = "#c8a030"; x.beginPath(); x.moveTo(W / 2 - 40, 150); x.quadraticCurveTo(W / 2 - 38, 70, W / 2, 66); x.quadraticCurveTo(W / 2 + 38, 70, W / 2 + 40, 150); x.closePath(); x.fill();   /* the bell */
    x.fillStyle = "#8a6a20"; x.beginPath(); x.arc(W / 2, 156, 8, 0, Math.PI * 2); x.fill(); x.fillRect(W / 2 - 4, 54, 8, 14);
    x.fillStyle = "#f2ecd8"; x.font = "bold 20px sans-serif"; x.fillText(k ? "VOTE BELL" : "THE BELL", W / 2, H - 10);
  }) })); return m; };
  for (const [x, z, ry, k] of [[X0 + 0.16, -4.2, Math.PI / 2, 0], [X0 + 0.16, 2.75, Math.PI / 2, 1], [X1 - 0.16, -4.2, -Math.PI / 2, 1], [X1 - 0.16, 2.75, -Math.PI / 2, 0]]) add(Q, poster(k), x, z, 1.7, ry);
  const tea = grp(), cloth = solid(0xf4f2ea, 0.9);
  box(1.6, 0.04, 0.6, solid(0x6a4a2e, 0.6), 0, 0.74, 0, tea);
  box(1.64, 0.3, 0.64, cloth, 0, 0.6, 0, tea);   /* a white cloth to the knee */
  for (const sx of [-0.74, 0.74]) for (const sz of [-0.24, 0.24]) cyl(0.02, 0.02, 0.44, solid(0x6a4a2e, 0.6), sx, 0.22, sz, tea, 8);
  const urn = vessel([[0.1, 0], [0.13, 0.05], [0.13, 0.32], [0.1, 0.38]], { mat: solid(0xc8ccd0, 0.25, 0.85), wall: 0.01 }); urn.position.set(-0.5, 0.76, 0); urn.traverse((o) => (o.userData.rests = true)); tea.add(urn);
  for (let i = 0; i < 6; i++) { const cup = grp(tea, -0.1 + (i % 3) * 0.18, 0.76, -0.1 + Math.floor(i / 3) * 0.2); cyl(0.05, 0.045, 0.008, solid(0xf4f4f0, 0.3), 0, 0.004, 0, cup, 12); cyl(0.038, 0.03, 0.05, solid(0xf4f4f0, 0.3), 0, 0.033, 0, cup, 12); cup.traverse((o) => (o.userData.rests = true)); }
  const pl8 = cyl(0.13, 0.11, 0.015, solid(0xf4f4f0, 0.3), 0.6, 0.768, 0, tea, 16); pl8.userData.rests = true;
  for (let i = 0; i < 5; i++) { const bun = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), solid(0xa8642a, 0.8)); bun.scale.y = 0.6; bun.position.set(0.6 + (i - 2) * 0.045, 0.79, (i % 2) * 0.04 - 0.02); bun.userData.rests = true; tea.add(bun); }   /* buns on a plate */
  solid1(Q, tea, -5.6, 5.95, 1.6, 0.6);
  const stack = grp();
  for (let i = 0; i < 6; i++) {
    const steel = solid(0x6a6e6a, 0.5, 0.4), wd = solid(0x8a6a46, 0.7);
    box(0.44, 0.03, 0.42, wd, 0, 0.45 + i * 0.06, i * 0.015, stack);
    const bk = box(0.44, 0.3, 0.02, wd, 0, 0.75 + i * 0.06, -0.2 + i * 0.015, stack); bk.rotation.x = -0.08;
    if (i === 0) for (const sx of [-0.2, 0.2]) { box(0.02, 0.9, 0.02, steel, sx, 0.45, -0.21, stack); box(0.02, 0.46, 0.02, steel, sx, 0.23, 0.19, stack); }
  }
  solid1(Q, stack, 4.4, 5.95, 0.5, 0.5, Math.PI);
  /* in the lobby, April 1967: a notice board by the doors, where the count is pinned */
  const nb = grp();
  box(1.2, 0.9, 0.03, solid(0x8a6a46, 0.7), 0, 0, 0, nb);
  box(1.1, 0.8, 0.01, solid(0xb89a6a, 1), 0, 0, 0.02, nb);
  for (const [x, y] of [[-0.35, 0.22], [0.32, 0.25], [0.3, -0.24]]) rests(box(0.22, 0.28, 0.004, solid(0xeee8d8, 1), x, y, 0.027, nb));
  add(Q, nb, -3.2, ZP + 0.13, 1.5, 0);
  const slip = grp(), slipTex = cv(256, 320, (x, W, H) => {
    x.fillStyle = "#f4f0e2"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#222"; x.textAlign = "center"; x.font = "bold 22px serif";
    x.fillText("FIRST COUNT", W / 2, 34);
    x.font = "19px serif";
    ["Tavares 12", "Shearer 10", "Lightbourne 8", "Spoilt 1"].forEach((t, i) => x.fillText(t, W / 2, 64 + i * 26));
    x.font = "bold 22px serif"; x.fillText("SECOND COUNT", W / 2, 192);
    x.font = "19px serif";
    ["Shearer 16", "Tavares 15"].forEach((t, i) => x.fillText(t, W / 2, 222 + i * 26));
  });
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshStandardMaterial({ map: slipTex, roughness: 0.9, side: THREE.DoubleSide }));
  sl.position.y = -0.2;   /* hung from its pin at the top */
  sl.userData.fixed = true;
  slip.add(sl);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), solid(0xc03a2a, 0.5));
  pin.position.z = 0.006;
  pin.userData.fixed = true;
  slip.add(pin);
  add(Q, dyn(slip), -3.2, ZP + 0.165, 1.86, 0);
  slip.visible = false;
  Q.reveal.count = (k) => {
    k = +k;
    slip.visible = k > 0.08 || Q.stage >= 72;
    slip.rotation.x = -1.2 * (1 - span(k, 0.08, 0.5));   /* it is pinned up and falls flat against the board */
  };
  /* people. Mr Sangster stands before the stage to talk; Mr Neita at the back; Mr Dixon waits in the lobby (April 1967) */
  person(Q, "sangster", "sangster", 0, -5.4, 0, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: ["Nod"], every: [7, 12] });
  person(Q, "neita", "neita", 3.2, 4.0, face(3.2, 4.0, 0, -7), { kind: "watch", at: [0, -7], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  person(Q, "dixon", "dixon", 2.2, 8.4, face(2.2, 8.4, 0, ZP), { kind: "watch", at: [0, ZP], idles: ["IdleM"], react: ["HeadTurn"], every: [5, 9] });
  /* the camera scenes: he goes up on the stage; the hall cheers */
  const onStage = (t, ns, cheerAt, clips) => {
    const n = ns.find((p) => p.id === "sangster");
    if (!n) return;
    if (t < 0) { n.userData_clip = null; n.m.position.y = 0; n.m.userData.ground = 0; crowdClip(Q, "meeting", null, false); return; }
    put(n, 0, -7.0, 0.6);
    n.m.rotation.set(0, 0, 0);
    crowdClip(Q, "meeting", t > cheerAt + 4 ? "Clap" : "Cheer", t > cheerAt && t < cheerAt + 9);
  };
  Q.films.deputy = filmHold(Q, ["sangster"], (t, ns) => { onStage(t, ns, 18); if (t >= 0) deputyBoard(t >= 18); });
  Q.films.election = filmHold(Q, ["sangster"], (t, ns) => {
    onStage(t, ns, 12);
    if (t < 0) return;
    const j = t < 6 ? 0 : t < 12 ? Math.floor(span(t, 6, 12) * 33) : 33, p = t < 6 ? 0 : t < 18 ? Math.floor(span(t, 6, 18) * 20) : 20;
    electionBoard(j, p);
  });
  const HALL = Q.start, LOBBY = { x: -0.6, z: 9.2, yaw: 0 };
  Q.enter = (stage) => {
    Q.stage = stage;
    const april = stage >= 70;
    Q.start = april ? LOBBY : HALL;   /* April 1967: the doors are shut, so you come in at the street door, in the lobby */
    for (const n of extrasOf(Q, "meeting")) n.m.visible = !april;
    for (const L of innerLeaves) L.rotation.y = april ? 0 : (L.userData.side || 1) * 1.45;
    const i = Q.walls.indexOf(shut);
    if (april && i < 0) Q.walls.push(shut);
    if (!april && i >= 0) Q.walls.splice(i, 1);
    slip.visible = stage >= 72;
    if (stage < 50) deputyBoard(stage >= 47);
    else electionBoard(stage >= 52 ? 33 : 0, stage >= 52 ? 20 : 0);
  };
  Q.keepOff = [{ pts: [[0, 4.8], [0, -4.8]], w: 1.0 }, { pts: [[0, 9.0], [-3.2, 7.9]], w: 0.7 }];
  return Q;
}

/* ---------- 7. Vale Royal, Kingston, February and March 1967 ----------
   The official house of the Minister of Finance from December 1962 (docs/games/sangster.md). Only a modern photograph of its outside was found, so
   the rooms are a general picture of an old Jamaican great house: polished boards, white walls, sash windows, a staircase. */
function valeroyal() {
  const X0 = -6, X1 = 6, Z0 = -5, Z1 = 5, H = 3.4;
  const Q = base("valeroyal", [X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4], [0, 3.8, 0]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.05 };
  const EVE = { top: 0x5a6a8a, hor: 0xd8b890, fog: [0xc8b8a0, 40, 200], sun: [0xffd8a8, 0.9, 10, 20, 10], hemi: [0xfff0d8, 0x7a6a58, 2.3], fill: 1.7 };
  const NIGHT = { top: 0x1a2236, hor: 0x3a3a4a, fog: [0x2a2a32, 40, 200], sun: [0xffe0b0, 0.5, 10, 20, 10], hemi: [0xffe8c8, 0x5a4a3a, 1.9], fill: 2.0, stars: 0 };
  Q.light = EVE;
  Q.view = { pos: [3.2, 1.8, 2.6], look: [-2, 1.4, -2] };
  const WIN = { w: 1.0, h: 1.8, sill: 0.6 };
  const floor = std(TX.plank([120, 78, 46], 7, [6, 5]), 0.4), wallM = solid(0xf0ebdc, 0.9, 0, { userData: { noSurface: true, paint: true } });
  /* the ceiling has a well over the stairs */
  Q.group.add(W.room({ x0: X0, z0: Z0, x1: X1, z1: Z1, h: H, floor, ceiling: null, beams: false }));
  /* the ceiling, with a well over the stairs (x -6 to -3.6, z -5 to 3.4); a little light of its own so it reads pale in the lamplight */
  const ceil = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.95, emissive: 0x6a6458 });
  ceil.userData.noSurface = true; ceil.userData.paint = true;
  /* every piece of the ceiling and the well stops at the inside face of the outer walls (15 cm in), so nothing cuts into a wall */
  const IX0 = X0 + 0.15, IX1 = X1 - 0.15, IZ0 = Z0 + 0.15, IZ1 = Z1 - 0.15, WW = -3.6 - IX0, WX = (IX0 - 3.6) / 2;
  box(IX1 + 3.6, 0.1, IZ1 - IZ0, ceil, (IX1 - 3.6) / 2, H + 0.05, 0, Q.group);
  box(WW, 0.1, IZ1 - 3.4, ceil, WX, H + 0.05, (IZ1 + 3.4) / 2, Q.group);
  const trimM = solid(0xe8e2d0, 0.7);
  box(0.08, 0.16, 3.4 - IZ0, trimM, -3.6, H - 0.04, (3.4 + IZ0) / 2, Q.group);   /* the moulding round the edge of the well */
  box(WW, 0.16, 0.08, trimM, WX, H - 0.04, 3.4, Q.group);
  /* the floor above: the well's walls, its own ceiling, a landing at the top of the stairs, a door off it and a window on the stair */
  const UP = 2.7;
  box(0.12, UP, 3.4 - IZ0, wallM, -3.6, H + UP / 2, (3.4 + IZ0) / 2, Q.group);
  box(WW, UP, 0.12, wallM, WX, H + UP / 2, 3.4, Q.group);
  box(WW, 0.1, 3.4 - IZ0, ceil, WX, H + UP + 0.05, (3.4 + IZ0) / 2, Q.group);
  box(WW, 0.03, -3.0 - IZ0, floor, WX, H - 0.015, (IZ0 - 3.0) / 2, Q.group);   /* the landing: boards on top, plastered like the ceiling beneath */
  box(WW, 0.1, -3.0 - IZ0, ceil, WX, H - 0.08, (IZ0 - 3.0) / 2, Q.group);
  const upDoor = W.makeDoor({ w: 0.95, h: 2.2, kind: "six", color: 0x3a2618, frame: 0xf0ebdc, handle: "knob", open: 0.7 });
  add(Q, upDoor, -4.8, Z0 + 0.16, H, 0);
  box(0.95, 2.2, 0.02, solid(0x1c1814, 1), -4.8, H + 1.1, Z0 + 0.155, Q.group);   /* the dark room beyond the open door */
  add(Q, sashWindow(0.9, 1.5, { paint: 0xf0ebdc, shutter: 0x3f5a44, mode: "shut" }), X0 + 0.16, 0.2, H + 1.25, Math.PI / 2);
  const pend = grp();   /* a lamp hanging in the well */
  cyl(0.008, 0.008, 1.3, solid(0x2a2420, 0.5), 0, -0.65, 0, pend, 6);
  const glob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe0a8, emissiveIntensity: 0.8, roughness: 0.4 }));
  glob.position.y = -1.42;
  pend.add(glob);
  add(Q, pend, -4.6, 0.4, H + UP);
  W.wallRun(Q.group, [X0, Z0, X1, Z0], H + 2.7, wallM, [{ at: 2.5 - X0, ...WIN }, { at: 4.4 - X0, ...WIN }], 0.3);
  W.wallRun(Q.group, [X1, IZ0, X1, Z1], H, wallM, [{ at: -2.2 - IZ0, ...WIN }, { at: 1.6 - IZ0, ...WIN }], 0.3);   /* starts at the tall north wall's face */
  W.wallRun(Q.group, [X1, Z1, IX0, Z1], H, wallM, [{ at: X1 - 0, w: 1.4, h: 2.5 }, { at: X1 - 3.6, ...WIN }], 0.3);
  W.wallRun(Q.group, [X0, Z1, X0, Z0], H + 2.7, wallM, [{ at: Z1 - 0.2, w: 0.9, h: 1.5, sill: H + 0.5 }], 0.3);
  Q.walls.push([X0 - 0.3, Z0 - 0.3, X1 + 0.3, Z0 + 0.16], [X0 - 0.3, Z1 - 0.16, X1 + 0.3, Z1 + 0.3], [X0 - 0.3, Z0, X0 + 0.16, Z1], [X1 - 0.16, Z0, X1 + 0.3, Z1]);
  for (const x of [2.5, 4.4]) add(Q, sashWindow(WIN.w, WIN.h, { paint: 0xf0ebdc, shutter: 0x3f5a44, mode: "shut" }), x, Z0 + 0.15, WIN.sill + WIN.h / 2, 0);
  for (const z of [-2.2, 1.6]) add(Q, sashWindow(WIN.w, WIN.h, { paint: 0xf0ebdc, shutter: 0x3f5a44, mode: "shut" }), X1 - 0.15, z, WIN.sill + WIN.h / 2, -Math.PI / 2);
  add(Q, sashWindow(WIN.w, WIN.h, { paint: 0xf0ebdc, shutter: 0x3f5a44, mode: "shut" }), 3.6, Z1 - 0.15, WIN.sill + WIN.h / 2, Math.PI);
  add(Q, W.makeDoor({ w: 1.4, h: 2.5, kind: "six", leaves: 2, color: 0x3a2618, frame: 0xf0ebdc, handle: "knob" }), 0, Z1 - 0.15, 0, Math.PI);
  /* the staircase along the west wall, up from the hall to the floor above */
  /* an open stair: treads and risers on two sloping strings, the plastered soffit under them, a handrail on banisters on the open side.
     It rises 3.4 m over 5.6 m from the hall (z 2.6) to the landing (z -3.0) */
  const stairs = grp(), tread = std(TX.plank([110, 70, 40], 3, [1, 1]), 0.45), riserM = solid(0xf0ebdc, 0.8), N = 17, RUN = 5.6, RISE = H, r = RISE / N, g = RUN / N;
  for (let i = 0; i < N; i++) {
    const y = (i + 1) * r, z0 = 2.6 - i * g;
    box(1.1, 0.045, g + 0.03, tread, 0, y - 0.0225, z0 - g / 2 - 0.015, stairs);
    box(1.04, r - 0.045, 0.025, riserM, 0, y - r / 2 - 0.0225, z0 - 0.012, stairs);
  }
  const slope = Math.atan2(RISE, RUN), len = Math.hypot(RUN, RISE), mid = [RISE / 2, 2.6 - RUN / 2];
  const strip2 = (w, h, x, drop, m) => { const b = box(w, h, len, m, x, mid[0] - drop, mid[1], stairs); b.rotation.x = slope; return b; };
  strip2(1.06, 0.04, 0, 0.2, riserM);   /* the soffit */
  for (const x of [-0.56, 0.56]) strip2(0.05, 0.3, x, 0.04, solid(0x3a2618, 0.5));   /* the strings */
  const rail = solid(0x3a2618, 0.5), hand = grp(stairs);
  const rl = box(0.06, 0.06, len, rail, 0.56, 0, 0, hand);
  hand.position.set(0, RISE / 2 + 0.9, 2.6 - RUN / 2);
  rl.rotation.x = slope;
  for (let i = 0; i < N; i++) cyl(0.012, 0.012, 0.9, rail, 0.56, (i + 1) * r + 0.45, 2.6 - (i + 0.5) * g, stairs, 6);
  cyl(0.06, 0.07, 1.15, rail, 0.56, 0.575, 2.62, stairs, 10);   /* the newel post */
  add(Q, stairs, -5.3, 0);
  /* the height of the floor anywhere in the hall: the tread under a point on the stairs, the landing at the top, the boards elsewhere */
  const stairAt = (x, z) => (x < -4.7 && z < 2.6 ? (z <= -3.0 ? RISE : Math.min(N, Math.ceil((2.6 - z) / g - 1e-6)) * r) : 0);
  Q.walls.push([X0, 2.6 - RUN, -4.6, 2.9]);
  /* the dining room: a long table and chairs, a sideboard */
  const tbl = grp(), mahog = solid(0x4a2a18, 0.4);
  box(2.4, 0.05, 1.0, mahog, 0, 0.76, 0, tbl);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.04, 0.03, 0.74, mahog, sx * 1.05, 0.37, sz * 0.38, tbl, 10);
  const tv = vaseOfFlowers([0xf4f0ea, 0xe8b830, 0xc02a34], 1.2); tv.position.y = 0.785; tbl.add(tv);   /* flowers from the garden */
  for (const x of [-0.7, 0.7]) { const cs = grp(tbl, x, 0.785, 0); cyl(0.045, 0.05, 0.02, solid(0xd8d8d0, 0.25, 0.8), 0, 0.01, 0, cs, 14); cyl(0.012, 0.016, 0.2, solid(0xd8d8d0, 0.25, 0.8), 0, 0.12, 0, cs, 10); cyl(0.011, 0.011, 0.12, solid(0xf6f2e4, 0.7), 0, 0.28, 0, cs, 8); cs.traverse((o) => (o.userData.rests = true)); }   /* silver candlesticks */
  solid1(Q, tbl, 2.6, -1.4, 2.4, 1.0);
  for (const [x, z, ry] of [[1.9, -2.2, 0], [3.3, -2.2, 0], [1.9, -0.6, Math.PI], [3.3, -0.6, Math.PI]]) add(Q, W.chair(mahog), x, z, 0, ry);
  wall(Q, 2.6, -2.2, 2.2, 0.5);
  wall(Q, 2.6, -0.6, 2.2, 0.5);
  /* his study corner: a desk with the lamp, the Budget papers, his pen and spectacles */
  solid1(Q, O.pedestalDesk(1.3, 0.7), 4.5, -4.0, 1.3, 0.7, Math.PI);
  add(Q, O.swivelChair(), 4.5, -4.62, 0, 0);
  const lamp = dyn(deskLamp());
  add(Q, lamp, 4.0, -4.1, 0.764, 0);
  const papers = grp();
  const pile = rests(box(0.24, 0.04, 0.32, solid(0xeee8d8, 1), 0, 0.02, 0, papers));
  pile.userData.rests = true;
  const est = page("ESTIMATES\n1967 to 1968", 0.22, 0.3, { seed: 5, big: 15 });
  est.position.y = 0.0415;
  papers.add(rests(est));
  add(Q, dyn(papers), 4.6, -3.95, 0.764, 0.12);
  const specs = grp();
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.003, 6, 16), solid(0x2a2420, 0.4, 0.4)); r.rotation.x = Math.PI / 2; r.position.set(s * 0.032, 0.003, 0); specs.add(r); }
  add(Q, rests(specs), 4.95, -3.8, 0.767, 0.4);
  add(Q, O.penSet(), 5.0, -4.15, 0.764, Math.PI);
  Q.reveal.desk = (k) => lamp.userData.on(span(+k, 0.1, 0.35));
  /* the sitting room: a sofa and chairs, a picture, the hall clock */
  solid1(Q, sofa(2.0, 0x7a5a3a), -1.4, -4.3, 2.0, 0.8);
  solid1(Q, coffeeTable(1.0, 0.55), -1.4, -3.2, 1.0, 0.55);
  add(Q, picture(0.9, 0.6), -1.4, Z0 + 0.17, 1.85, 0);
  add(Q, wallClock(), 1.2, Z0 + 0.19, 2.4, 0);
  const sb = grp();
  box(1.6, 0.86, 0.48, mahog, 0, 0.43, 0, sb);
  rests(box(0.5, 0.02, 0.3, solid(0xf2eee4, 0.9), 0.3, 0.87, 0, sb));
  solid1(Q, sb, X1 - 0.4, -0.2, 1.6, 0.48, -Math.PI / 2);
  /* the house dressed: rugs, the long-case clock, a hall table and mirror by the stairs, a standard lamp, plants, pictures, curtains, a
     chandelier over the dining table, the tea things on the sideboard */
  add(Q, rug(3.0, 2.0), -1.4, -3.45);
  add(Q, rug(1.1, 2.6, { ground: "#2a3a5a", inner: "#7a2a24" }), 0, 2.9);
  const gfc = grp(), cw = solid(0x4a2a18, 0.45);   /* a long-case clock */
  box(0.5, 0.5, 0.32, cw, 0, 0.25, 0, gfc); box(0.38, 1.1, 0.26, cw, 0, 1.05, 0, gfc); box(0.52, 0.55, 0.32, cw, 0, 1.875, 0, gfc);
  box(0.56, 0.06, 0.36, cw, 0, 2.18, 0, gfc);
  const face2 = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshStandardMaterial({ roughness: 0.6, map: cv(128, 128, (x, W) => {
    x.fillStyle = "#f2ead4"; x.fillRect(0, 0, W, W); x.strokeStyle = "#2a2420"; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 58, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.fillStyle = "#2a2420"; x.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 2, 4, 4); }
    x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + 30, 64 - 18); x.moveTo(64, 64); x.lineTo(60, 18); x.stroke();
  }) }));
  face2.position.set(0, 1.9, 0.162); gfc.add(face2);
  box(0.06, 0.5, 0.01, solid(0xb8963c, 0.3, 0.8), 0, 1.0, 0.132, gfc);   /* the pendulum behind its glass */
  solid1(Q, gfc, -3.2, Z0 + 0.32, 0.5, 0.32);
  const ht = grp(), htw = solid(0x4a2a18, 0.45);   /* the hall table, its mirror above */
  box(1.0, 0.04, 0.4, htw, 0, 0.8, 0, ht);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.02, 0.018, 0.78, htw, sx * 0.44, 0.39, sz * 0.16, ht, 8);
  const hv = vaseOfFlowers([0xe8b830, 0xf4f0ea], 1); hv.position.set(-0.25, 0.82, 0); ht.add(hv);
  rests(box(0.22, 0.012, 0.16, solid(0xb8b8b0, 0.3, 0.7), 0.25, 0.826, 0));
  solid1(Q, ht, X0 + 0.37, 3.9, 0.4, 1.0, Math.PI / 2);
  const mir = grp();
  box(0.66, 0.86, 0.03, solid(0x8a6a2a, 0.35, 0.6), 0, 0, 0, mir);
  const mg = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.76), new THREE.MeshStandardMaterial({ color: 0xc8d4dc, roughness: 0.05, metalness: 0.9 })); mg.position.z = 0.017; mir.add(mg);
  add(Q, mir, X0 + 0.17, 3.9, 1.6, Math.PI / 2);
  solid1(Q, standardLamp(), 0.1, -4.45, 0.36, 0.36);
  solid1(Q, pottedPlant("fern", 3, 1.3), X1 - 0.75, Z1 - 0.75, 0.5, 0.5);
  solid1(Q, pottedPlant("croton", 6, 1.2), -3.3, -1.6, 0.5, 0.5);
  add(Q, landscape(0.6, 0.45, 2), -2.3, Z1 - 0.17, 1.8, Math.PI);
  add(Q, landscape(0.6, 0.45, 0), 1.8, Z1 - 0.17, 1.8, Math.PI);
  const top = WIN.sill + WIN.h + 0.2;
  for (const x of [2.5, 4.4]) add(Q, drapes(WIN.w + 0.2, 2.5, "#7a3a2a", top), x, Z0 + 0.16, 0, 0);
  for (const z of [-2.2, 1.6]) add(Q, drapes(WIN.w + 0.2, 2.5, "#7a3a2a", top), X1 - 0.16, z, 0, -Math.PI / 2);
  add(Q, drapes(WIN.w + 0.2, 2.5, "#7a3a2a", top), 3.6, Z1 - 0.16, 0, Math.PI);
  const chand = grp(), brassC = solid(0xb8963c, 0.3, 0.8), bulbM = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe0a8, emissiveIntensity: 0.9, roughness: 0.4 });
  cyl(0.006, 0.006, 0.6, brassC, 0, -0.3, 0, chand, 6);
  cyl(0.05, 0.08, 0.14, brassC, 0, -0.66, 0, chand, 12);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, ax = Math.cos(a) * 0.3, az = Math.sin(a) * 0.3;
    const arm = box(0.3, 0.015, 0.015, brassC, ax / 2, -0.7, az / 2, chand); arm.rotation.y = -a;
    cyl(0.025, 0.02, 0.05, brassC, ax, -0.68, az, chand, 8);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bulbM); b.position.set(ax, -0.63, az); b.scale.y = 1.4; chand.add(b);
  }
  add(Q, chand, 2.6, -1.4, H);
  for (const [x, ry] of [[-0.4, 0], [0.05, 0.4], [0.3, -0.3]]) {   /* the tea things on the sideboard: a silver pot and cups */
    if (x < 0) { const tp = grp(sb, x, 0.86, 0); const pot = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.06, 0.005], [0.075, 0.06], [0.06, 0.13], [0.025, 0.15], [0.03, 0.17], [0.001, 0.18]].map(([r, y]) => new THREE.Vector2(r, y)), 18), solid(0xc8ccd0, 0.25, 0.85)); tp.add(pot); const sp = cyl(0.008, 0.014, 0.12, solid(0xc8ccd0, 0.25, 0.85), 0.09, 0.08, 0, tp, 8); sp.rotation.z = -0.9; tp.traverse((o) => (o.userData.rests = true)); continue; }
    const cup = grp(sb, x, 0.86, ry * 0.3);
    cyl(0.055, 0.045, 0.008, solid(0xf4f4f0, 0.3), 0, 0.004, 0, cup, 14);
    cyl(0.04, 0.03, 0.055, solid(0xf4f4f0, 0.3), 0, 0.036, 0, cup, 14);
    cup.traverse((o) => (o.userData.rests = true));
  }
  /* the people: Miss Maud the cook and Joyce, by the kitchen door; Mr Neita in the sitting room */
  person(Q, "maud", "maud", 4.2, 2.7, face(4.2, 2.7, 0, 0), { kind: "watch", at: [0, 0], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [6, 10] });
  person(Q, "neita", "neita", -0.6, -1.4, face(-0.6, -1.4, 2, 2), { kind: "watch", at: [2, 2], idles: ["IdleM"], react: ["Nod", "HeadTurn"], every: [6, 10] });
  person(Q, "sangster", "sangster", 1.4, 3.0, Math.PI, { kind: "watch", at: [0, 0], idles: ["IdleM"], react: ["Nod"], every: [7, 12] });
  crowd(Q, "ss_worker", 3.0, 3.6, face(3.0, 3.6, 0, 0), { kind: "watch", at: [0, 0], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10] }, { id: "joyce", tag: "staff" });
  /* coming home (22 February 1967, Hartley Neita's passage): in at the door, through to the staff, half an hour with his press secretary, then up the
     stairs reading. He has no body in the house before or after: he is shown only in this scene. */
  const PATH = [[0, 0, 4.4], [1.0, 0, 4.4], [5.5, 2.6, 2.4], [12, 2.6, 2.4], [16, 0.5, -0.9], [24, 0.5, -0.9], [25.5, -3.6, 2.2], [27.2, -5.3, 2.95], [34.4, -5.3, -3.0], [35.6, -4.8, -4.6]];
  Q.films.home = filmHold(Q, ["sangster", "neita", "maud"], (t, ns) => {
    const n = ns.find((p) => p.id === "sangster"), nt = ns.find((p) => p.id === "neita"), md = ns.find((p) => p.id === "maud");
    if (t < 0) {
      for (const p of ns) p.userData_clip = null;
      if (n) { n.m.visible = false; n.m.position.y = 0; n.m.userData.ground = 0; delete n.m.userData.groundAt; }
      crowdClip(Q, "staff", null, false);
      return;
    }
    if (!n) return;
    n.m.visible = t < 35.5;   /* gone through the door upstairs */
    const a = along(PATH, t);
    put(n, a.x, a.z, n.m.position.y);   /* keep the height the feet were stood at: the people tick (engine/anim.js groundFeet) runs before the film each frame, and a 0 here drew him at the hall floor, inside the stairs (owner, 17 December 2026) */
    /* up the stairs on the owner's Mixamo stair clip (StairsUp, 10 December 2026): the clip lifts the knees a step at a time and the body rises
       with the slope of the stair, so his feet meet the treads. Before and after it, the landing and the hall floor carry him (groundAt). */
    const climbing = t > 27.2 && t < 34.4;
    if (climbing) {
      /* the floor is the tread under the lower foot: the clip lifts the other foot onto the step above, so both soles meet the boards */
      delete n.m.userData.groundAt;
      const feet = ["mixamorigLeftFoot", "mixamorigRightFoot"].map((k) => n.m.getObjectByName(k)).filter(Boolean);
      n.m.userData.ground = feet.length ? Math.min(...feet.map((f) => { const w = f.getWorldPosition(_fw); return stairAt(w.x, w.z); })) : stairAt(a.x, a.z);
    }
    else n.m.userData.groundAt = stairAt;
    if (a.ry !== null) n.m.rotation.y = a.ry;
    else if (t < 12) n.m.rotation.y = face(a.x, a.z, 4.2, 2.7);
    else if (t < 24) n.m.rotation.y = face(a.x, a.z, -0.6, -1.4);
    else n.m.rotation.y = face(a.x, a.z, -0.6, -1.4);
    playOnce(n, climbing ? "StairsUp" : a.moving ? "WalkFormal" : t < 12 ? "Greet" : t < 24 ? "TalkM1" : "IdleM");
    if (climbing && n.ctl.cur) n.ctl.cur.timeScale = 1.6;   /* 17 treads in 7.2 seconds: the clip climbs 2 steps in 1.37 s */
    if (nt) { nt.m.rotation.y = t < 34 ? face(-0.6, -1.4, a.x, a.z) : face(-0.6, -1.4, 4.2, 2.7); playOnce(nt, t > 18 && t < 24 ? "Nod" : t > 35 ? "TalkM2" : "IdleM"); }
    if (md) { md.m.rotation.y = face(4.2, 2.7, t < 35 ? a.x : -0.6, t < 35 ? a.z : -1.4); playOnce(md, t > 36 ? "Clap" : t > 6 && t < 12 ? "Nod" : "Idle"); }
    crowdClip(Q, "staff", "Clap", t > 36);
  });
  Q.enter = (stage) => {
    Q.light = stage >= 60 ? NIGHT : EVE;
    lamp.userData.on(stage >= 60 && stage < 62 ? 0 : stage >= 62 ? 1 : 0);
    const n = Q.people?.find((p) => p.id === "sangster");
    if (n) n.m.visible = false;
  };
  Q.keepOff = [{ pts: [[0, 3.8], [1.2, 0.6], [3.4, -2.9]], w: 0.8 }];
  return Q;
}

/* ---------- 8. A room at the Montreal Neurological Institute, March 1967 ----------
   A general picture of a quiet single room (docs/games/sangster.md: the Neuro's 1966 to 1967 report for the nurse's white dress and cap; snow on the
   ground on 20 and 21 March). Seen only from the doorway: a still man in the bed, covered by a sheet to the chest (owner, 8 December 2026). */
function ward() {
  const X0 = -3.5, X1 = 3.5, Z0 = -4, Z1 = 4, H = 3;
  const IX0 = X0 + 0.15, IX1 = X1 - 0.15, IZ0 = Z0 + 0.15, IZ1 = Z1 - 0.15;   /* the inside faces of the walls */
  const Q = base("ward", [X0 + 0.4, Z0 + 0.4, X1 - 0.4, Z1 - 0.4], [0, 3.2, 0]);
  Q.floor = "stone";
  Q.indoor = true;
  Q.beds = { room: 0.05, wind: 0.03 };
  Q.light = { top: 0x8a98a8, hor: 0xd8dce0, fog: [0xd0d4d8, 40, 200], sun: [0xe8f0ff, 1.0, 20, 20, 0], hemi: [0xf4f6f8, 0x8a8e92, 2.4], fill: 1.4 };
  /* the window is in the bed wall, to the right of the bed, so the snow shows behind him from the door */
  const WIN = { w: 1.5, h: 1.55, sill: 0.85 }, WX = 1.9;
  const BX = -0.5, BZ = -2.6;   /* the bed's middle */
  /* walls: cream above, a hospital green below a wooden dado rail, a dark skirting; speckled linoleum tiles */
  const cream = solid(0xeeeadc, 0.9, 0, { userData: { noSurface: true, paint: true } }), green = solid(0xb4c8b0, 0.85, 0, { userData: { noSurface: true, paint: true } });
  const lino = std(cv(256, 256, (x, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? "#d6d2c4" : "#c4c8bc"; x.fillRect(i * 64, j * 64, 64, 64); }
    let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 2600; k++) { x.fillStyle = rnd() < 0.5 ? "rgba(90,86,76,0.35)" : "rgba(255,255,250,0.4)"; x.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    x.strokeStyle = "rgba(70,66,58,0.35)"; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); }
  }, [3.5, 4]), 0.45);
  shell(Q, { X0, X1, Z0, Z1, H, floor: lino, wallM: cream, gaps: { n: [{ at: WX - X0, ...WIN }], s: [{ at: X1 - 0.9, w: 1.2, h: 2.2 }] } });
  const DADO = 1.1, wood = solid(0x7a5a3c, 0.55), skirt = solid(0x5a4a3a, 0.6);
  const band = (x0, z0, x1, z1, y0, y1, m, d) => {   /* a thin panel laid on a wall face, between two points along it */
    const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), b = box(L, y1 - y0, d, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Q.group);
    b.rotation.y = ry; return b;
  };
  const runs = [   /* each wall face, broken where the window and the door are */
    [IX0, IZ0, WX - WIN.w / 2 - 0.1, IZ0, 0.006], [WX + WIN.w / 2 + 0.1, IZ0, IX1, IZ0, 0.006],
    [IX1, IZ0 + 0.01, IX1, IZ1 - 0.01, -0.006], [IX0, IZ0 + 0.01, IX0, IZ1 - 0.01, 0.006],
    [IX0 + 0.01, IZ1, 0.9 - 0.7, IZ1, -0.006], [0.9 + 0.7, IZ1, IX1 - 0.01, IZ1, -0.006],
  ];
  for (const [x0, z0, x1, z1, o] of runs) {
    const nx = z0 === z1 ? 0 : Math.sign(o), nz = z0 === z1 ? Math.sign(o) : 0;
    const off = (k) => [x0 + nx * k, z0 + nz * k, x1 + nx * k, z1 + nz * k];
    band(...off(0.006), 0.12, DADO, green, 0.01);
    band(...off(0.02), DADO - 0.02, DADO + 0.03, wood, 0.03);
    band(...off(0.012), 0, 0.12, skirt, 0.02);
  }
  /* outside the window: deep snow, the grey stone of the hospital's other wings, a white sky; snow on the sill */
  const out = grp();
  const snow = plane(60, 60, solid(0xf4f6f8, 0.9), 0, -2.5, 0, out);
  snow.rotation.x = -Math.PI / 2;
  const stoneM = std(TX.stone([140, 138, 132], [6, 4]), 0.95);
  /* the far wing stands back across the snowy grounds, so the deep snow shows below it through the window (12 December 2026: with the wing
     close, the window showed only a grey wall) */
  box(22, 9, 4, stoneM, -3, 2.0, 30, out);
  box(22.2, 0.4, 4.2, solid(0xf6f8fa, 0.9), -3, 6.7, 30, out);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) box(0.9, 1.3, 0.05, solid(0x3a4048, 0.3), -12 + i * 2.6, 0.4 + j * 3.0, 27.98, out);
  box(8, 4, 4, stoneM, 10, -0.5, 18, out);
  box(8.2, 0.4, 4.2, solid(0xf6f8fa, 0.9), 10, 1.7, 18, out);
  for (const [x, z, w, d] of [[-4, 14, 7, 2.4], [5, 22, 5, 2], [-10, 20, 4, 3]]) {   /* drifts heaped along paths and walls */
    const dr = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), solid(0xf6f8fa, 0.9)); dr.scale.set(w / 2, 0.55, d / 2); dr.position.set(x, -2.5, z); out.add(dr);
  }
  for (const [x, z, k] of [[4, 4, 1], [6.5, 6, 0.8], [-6, 5, 1.1]]) {   /* bare winter trees */
    const tr = grp(out, x, -2.5, z), bark = solid(0x4a4440, 0.9);
    cyl(0.08 * k, 0.14 * k, 4 * k, bark, 0, 2 * k, 0, tr, 7);
    for (let i = 0; i < 6; i++) { const br = cyl(0.02, 0.05 * k, 1.8 * k, bark, 0, 0, 0, tr, 5); br.position.set(Math.cos(i * 1.1) * 0.5 * k, (2.6 + (i % 3) * 0.6) * k, Math.sin(i * 1.1) * 0.5 * k); br.rotation.set(Math.sin(i * 1.1) * 0.8, 0, -Math.cos(i * 1.1) * 0.8); }
  }
  box(70, 40, 0.1, new THREE.MeshBasicMaterial({ color: 0xd4dae0 }), 0, 8, 40, out);
  out.traverse((o) => (o.userData.far = true));
  add(Q, out, WX, Z0 - 2, 0, Math.PI);
  const win = sashWindow(WIN.w, WIN.h, { paint: 0xe8ece8, mode: null, louvre: false, panes: [2, 3], room: false });
  add(Q, win, WX, IZ0, WIN.sill + WIN.h / 2, 0);
  box(WIN.w, 0.06, 0.2, solid(0xf6f8fa, 0.9), WX, WIN.sill + 0.03, Z0 - 0.2, Q.group);   /* snow on the outside sill */
  /* a venetian blind half down, and plain cotton curtains drawn back to each side */
  const blind = grp(), slat = solid(0xe8e4d6, 0.5);
  for (let i = 0; i < 16; i++) { const sl = box(WIN.w - 0.04, 0.005, 0.05, slat, 0, -i * 0.04, 0, blind); sl.rotation.x = 0.5; }
  box(WIN.w + 0.04, 0.05, 0.07, slat, 0, 0.04, 0, blind);
  for (const x of [-0.5, 0.5]) box(0.004, 0.66, 0.004, solid(0xd8d4c4, 0.8), x * WIN.w * 0.8, -0.3, 0.02, blind);
  add(Q, blind, WX, IZ0 + 0.16, WIN.sill + WIN.h - 0.02);
  const curtM = std(cv(64, 128, (x, w, h) => { x.fillStyle = "#c8d4c0"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 3, h); }), 0.95);
  for (const sd of [-1, 1]) {
    const cg = new THREE.PlaneGeometry(0.42, 2.0, 12, 1), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 52) * 0.035);   /* gathered in soft folds */
    cg.computeVertexNormals();
    const c = new THREE.Mesh(cg, curtM); c.material.side = THREE.DoubleSide;
    c.position.set(WX + sd * (WIN.w / 2 + 0.24), WIN.sill + WIN.h - 0.75, IZ0 + 0.09);
    c.name = "curtain"; c.userData.still = "curtains drawn back indoors, behind a shut window";
    Q.group.add(c);
  }
  cyl(0.012, 0.012, WIN.w + 1.1, solid(0xb8b0a0, 0.4, 0.5), WX, WIN.sill + WIN.h + 0.27, IZ0 + 0.09, Q.group, 8).rotation.z = Math.PI / 2;
  /* a cast-iron radiator under the window */
  const rad = grp(), radM = solid(0xe4e0d4, 0.45, 0.3);
  for (let i = 0; i < 14; i++) box(0.06, 0.6, 0.12, radM, -0.45 + i * 0.07, 0.4, 0, rad);
  box(0.98, 0.04, 0.04, radM, 0, 0.13, 0, rad); box(0.98, 0.04, 0.04, radM, 0, 0.68, 0, rad);
  for (const x of [-0.42, 0.42]) box(0.04, 0.1, 0.04, radM, x, 0.05, 0, rad);
  solid1(Q, rad, WX, IZ0 + 0.12, 1.0, 0.16);
  /* the light: two round glass bowls on the ceiling */
  for (const [x, z] of [[BX, -1.6], [0.6, 1.6]]) {
    const lp = grp();
    cyl(0.07, 0.07, 0.03, solid(0xd8d6ce, 0.4, 0.3), 0, -0.015, 0, lp, 16);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfffcf2, emissive: 0xfff2d8, emissiveIntensity: 0.55, roughness: 0.3 }));
    bowl.position.y = -0.03; lp.add(bowl);
    add(Q, lp, x, z, H);
  }
  /* the bed: a white enamelled iron hospital bed on casters, the head raised, a crank at the foot, his chart hung on the foot rail */
  const bed = grp(), iron = solid(0xeceae4, 0.4, 0.35), BT = 0.62, chrome = solid(0xc8ccd0, 0.25, 0.8);
  const matt = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.17, 1.96, 1, 1, 1), solid(0xf2f2ee, 0.9));
  matt.position.y = BT - 0.085; bed.add(matt);
  for (const x of [-0.47, 0.47]) box(0.045, 0.06, 2.02, iron, x, BT - 0.2, 0, bed);   /* the side rails under the mattress */
  box(0.9, 0.03, 1.96, solid(0x8a8a86, 0.6, 0.4), 0, BT - 0.185, 0, bed);   /* the spring base */
  const end = (z, hgt) => {   /* a head or foot end: two posts, top and bottom rails, upright bars */
    for (const x of [-0.48, 0.48]) { cyl(0.024, 0.024, hgt, iron, x, hgt / 2, z, bed, 10); cyl(0.032, 0.032, 0.04, iron, x, hgt + 0.02, z, bed, 10); }
    for (const y of [hgt - 0.04, BT + 0.04]) cyl(0.016, 0.016, 0.96, iron, 0, y, z, bed, 8).rotation.z = Math.PI / 2;
    for (let i = 0; i < 7; i++) cyl(0.008, 0.008, hgt - 0.04 - BT - 0.04, iron, -0.36 + i * 0.12, (hgt + BT) / 2, z, bed, 6);
  };
  end(-0.99, 1.15); end(0.99, 0.92);
  for (const x of [-0.48, 0.48]) for (const z of [-0.99, 0.99]) { const w = cyl(0.04, 0.04, 0.03, solid(0x2a2a2a, 0.7), x, 0.04, z, bed, 12); w.rotation.z = Math.PI / 2; }
  const crank = grp(bed, 0.3, 0.32, 1.02);
  cyl(0.01, 0.01, 0.12, chrome, 0, 0, 0.06, crank, 6).rotation.x = Math.PI / 2;
  box(0.012, 0.12, 0.012, chrome, 0, -0.06, 0.12, crank);
  cyl(0.014, 0.014, 0.06, solid(0x2a2a2a, 0.6), 0, -0.12, 0.15, crank, 8).rotation.x = Math.PI / 2;
  const chart = grp(bed, -0.15, 0.78, 1.02);   /* the clipboard: pale board, a sheet, a steel clip */
  box(0.24, 0.32, 0.008, solid(0xb08a5a, 0.6), 0, 0, 0, chart).userData.fixed = true;
  const cs = page("ST. 412\nSANGSTER D.\nMARCH 1967", 0.21, 0.28, { lines: 10, seed: 9, big: 11 });
  cs.rotation.x = 0; cs.position.z = 0.006; cs.userData.fixed = true; chart.add(cs);
  box(0.08, 0.025, 0.018, chrome, 0, 0.15, 0.008, chart).userData.fixed = true;
  /* two soft pillows, the top one tipped up against the raised head */
  const pillowG = (w, d, t) => { const g = new THREE.SphereGeometry(0.5, 20, 10); g.scale(w, t, d); return g; };
  const pM = solid(0xfafaf6, 0.95);
  for (const [y, z, rx] of [[BT + 0.08, -0.82, 0.12], [BT + 0.18, -0.8, 0.55]]) { const pl = new THREE.Mesh(pillowG(0.66, 0.4, 0.15), pM); pl.position.set(0, y, z); pl.rotation.x = rx; pl.userData.rests = true; bed.add(pl); }
  add(Q, bed, BX, BZ);
  wall(Q, BX, BZ, 1.1, 2.1);
  /* the bedclothes: a pale blue cotton blanket over him to the chest, the white top sheet turned down over its edge, both hanging down the sides and
     the foot of the bed. One draped sheet of cloth laid over the shape of a man lying with his head raised: chest, hips, knees, toes tenting it */
  const drape = (z0, z1, m, lift, name, foot = true) => {
    const NX = 40, NZ = 34, SIDE = 0.3, TOP = 0.49, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.attributes.position;
    const bodyH = (z) => {   /* how high the body lifts the cloth above the mattress at z (bed-local, head at -1) */
      const raise = Math.max(0, (0.84 - z) * 0.13);
      const k = (a, b, h) => (z > a && z < b ? h * Math.sin(Math.PI * (z - a) / (b - a)) : 0);
      return raise + Math.max(k(-0.74, 0.06, 0.24), k(-0.29, 0.46, 0.21), k(-0.02, 0.71, 0.2), k(0.48, 0.95, 0.25));   /* chest and folded hands, hips, knees, toes */
    };
    const across = (z) => (z < 0.46 ? 0.5 : 0.34);   /* wide enough over his hands at his sides */
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, v = p.getY(i) + 0.5;   /* u: -1 to 1 across, v: 0 (z0) to 1 (z1 and over the foot) */
      const span = TOP + SIDE, s = u * span;
      let x, y, z = z0 + (Math.min(z1, 0.95) - z0) * (foot ? Math.min(1, v / 0.88) : v);
      const body = bodyH(z), w = across(z);
      if (Math.abs(s) <= TOP) { x = s; y = BT + 0.012 + body * Math.max(0, Math.cos(Math.min(Math.PI / 2, Math.abs(x) / w * Math.PI / 2))) ** 0.6 + (0.5 - Math.abs(x) / TOP * 0.5) * 0.02; }
      else { x = Math.sign(s) * (TOP + 0.012); y = BT + 0.01 - (Math.abs(s) - TOP) * 1.0; }
      if (foot && v > 0.88) { const d = (v - 0.88) / 0.12; z = 0.95 - 0.02 * Math.sin(d * Math.PI); y = y - d * (y - BT + 0.1); }   /* falls from his toes and tucks in at the end of the mattress, inside the foot rail */   /* down over the foot */
      y += Math.sin(x * 23 + z * 7) * 0.004 + Math.sin(z * 31) * 0.003 + lift;   /* small creases */
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    const c = new THREE.Mesh(g, m); m.side = THREE.BackSide;   /* the laid-out plane faces down: its back is the outside of the cloth (drawn double-sided it shaded wrongly, see-through over him) */
    c.name = name; c.userData.rests = true; c.userData.still = "bedclothes indoors";
    c.position.set(BX, 0, BZ);
    Q.group.add(c);
    return c;
  };
  const blanketM = std(cv(64, 64, (x, w, h) => { x.fillStyle = "#b8c8d8"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1); }), 0.95);
  drape(-0.58, 0.99, blanketM, 0, "blanket");
  drape(-0.61, -0.47, solid(0xfafaf6, 0.9, 0, { side: THREE.BackSide }), 0.014, "turned sheet", false);
  /* Mr Sangster, still, lying in the bed (his own body, laid flat: no clip lies down); the nurse keeps watch */
  const lie = grp();   /* the body rides this pivot, turned to lie on its back, feet to the south, head on the pillow */
  lie.position.set(BX, BT - 0.07, BZ + 0.84);   /* his back on the mattress */
  lie.rotation.x = -Math.PI / 2 + 0.16;   /* the head of the bed is raised a little, as hospital beds are */
  dyn(lie);
  Q.group.add(lie);
  crowd(Q, "sangster1967", BX, BZ + 0.84, 0, null, { id: "patient", raw: true, ride: lie, lying: "ill in a hospital bed", seat: { x: 0, top: 0, z: 0, ry: 0 }, clip: "IdleM" });
  /* a cord with the call bell, hung from the wall above the bed */
  cyl(0.004, 0.004, 0.9, solid(0xe8e4d4, 0.8), BX + 0.42, 1.55, IZ0 + 0.03, Q.group, 4);
  rests(cyl(0.022, 0.018, 0.06, solid(0xd8d4c8, 0.4), BX + 0.42, 1.08, IZ0 + 0.03, Q.group, 10)).userData.fixed = true;
  /* the bedside cabinet: a drawer and a door, a jug and a glass, flowers in a vase, get-well cards from home */
  const cab = grp(), cabM = solid(0xe8e8e2, 0.45, 0.2);
  box(0.46, 0.74, 0.42, cabM, 0, 0.37, 0, cab);
  box(0.42, 0.14, 0.01, cabM, 0, 0.62, 0.215, cab); box(0.42, 0.44, 0.01, cabM, 0, 0.27, 0.215, cab);
  box(0.1, 0.015, 0.02, chrome, 0, 0.62, 0.225, cab); box(0.015, 0.08, 0.02, chrome, 0.16, 0.32, 0.225, cab);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xdfeaee, roughness: 0.1, transparent: true, opacity: 0.55 });
  const jug = rests(cyl(0.055, 0.065, 0.19, glassM, -0.13, 0.835, -0.06, cab, 16)); jug.name = "jug";
  rests(cyl(0.05, 0.058, 0.12, new THREE.MeshStandardMaterial({ color: 0xc8dce8, roughness: 0.2, transparent: true, opacity: 0.5 }), -0.13, 0.8, -0.06, cab, 14));   /* water in it */
  rests(cyl(0.032, 0.028, 0.09, glassM, 0.0, 0.785, 0.1, cab, 12));
  const vase = vessel([[0.04, 0], [0.052, 0.05], [0.04, 0.15], [0.03, 0.2]], { mat: solid(0x2f5a7a, 0.3, 0.1), wall: 0.004 });   /* open at the top: the stems go in */
  vase.position.set(0.13, 0.74, -0.08); vase.name = "vase"; vase.traverse((o) => (o.userData.rests = true)); cab.add(vase);
  for (let i = 0; i < 9; i++) {   /* carnations, red and white, on green stems */
    const a = i * 2.4, r = 0.03 + (i % 3) * 0.025, fx = 0.13 + Math.cos(a) * r, fz = -0.08 + Math.sin(a) * r, fy = 1.08 + (i % 4) * 0.035;
    const st = cyl(0.004, 0.004, fy - 0.9, solid(0x3a6a32, 0.8), (0.13 + fx) / 2, (fy + 0.9) / 2, (-0.08 + fz) / 2, cab, 4); st.lookAt(fx, fy, fz); st.rotateX(Math.PI / 2); st.userData.rests = true;
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), solid(i % 3 === 1 ? 0xf4f0ea : 0xc02a34, 0.8)); fl.position.set(fx, fy, fz); fl.scale.y = 0.7; fl.userData.rests = true; cab.add(fl);
  }
  for (const [x, z, ry, c] of [[0.0, -0.12, 0.2, "#f2e6c8"], [-0.06, -0.15, -0.3, "#d8e6f2"]]) {   /* two cards standing open */
    const cd = grp(cab, x, 0.74, z); cd.rotation.y = ry;
    for (const s of [-1, 1]) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.12), new THREE.MeshStandardMaterial({ color: new THREE.Color(c), side: THREE.DoubleSide, roughness: 0.9 })); leaf.position.set(s * 0.04, 0.06, s * 0.012); leaf.rotation.y = s * 0.3; leaf.userData.rests = true; cd.add(leaf); }
  }
  solid1(Q, cab, BX - 0.9, IZ0 + 0.3, 0.46, 0.42);
  /* the overbed table on its wheels, pushed aside: a tray with a cup and saucer, a folded newspaper from home */
  const ot = grp();
  box(0.8, 0.025, 0.38, solid(0xd8c8a8, 0.5), 0, 0.82, 0, ot);
  cyl(0.018, 0.018, 0.78, chrome, 0.36, 0.42, 0, ot, 8);
  box(0.06, 0.03, 0.55, chrome, 0.36, 0.05, 0.05, ot);
  for (const z of [-0.2, 0.3]) cyl(0.025, 0.025, 0.02, solid(0x2a2a2a, 0.6), 0.36, 0.025, z, ot, 10).rotation.z = Math.PI / 2;
  rests(box(0.36, 0.012, 0.26, solid(0xb8b8b0, 0.3, 0.6), -0.12, 0.839, 0, ot));
  rests(cyl(0.07, 0.06, 0.008, solid(0xf4f4f0, 0.3), -0.15, 0.849, 0.03, ot, 16));
  rests(cyl(0.04, 0.032, 0.07, solid(0xf4f4f0, 0.3), -0.15, 0.888, 0.03, ot, 14));
  rests(box(0.28, 0.01, 0.2, solid(0xe2dccc, 0.9), 0.15, 0.838, -0.02, ot)).rotation.y = 0.2;
  solid1(Q, ot, BX + 1.0, BZ + 0.6, 0.9, 0.45);
  /* a visitor's armchair by the window, a second plain chair by the wall */
  const arm = grp(), armWood = solid(0x6a4a30, 0.5), vinyl = solid(0x8a5a3a, 0.45);
  for (const x of [-0.3, 0.3]) for (const z of [-0.26, 0.26]) box(0.04, 0.42, 0.04, armWood, x, 0.21, z, arm);
  box(0.62, 0.05, 0.58, armWood, 0, 0.41, 0, arm);
  rests(box(0.54, 0.09, 0.5, vinyl, 0, 0.48, 0.02, arm));
  const ab = box(0.58, 0.5, 0.06, vinyl, 0, 0.78, -0.27, arm); ab.rotation.x = -0.15;
  for (const x of [-0.31, 0.31]) { box(0.05, 0.03, 0.58, armWood, x, 0.66, 0, arm); box(0.04, 0.24, 0.04, armWood, x, 0.54, 0.24, arm); }
  solid1(Q, arm, 2.6, -2.3, 0.65, 0.62, -Math.PI / 2 - 0.5);
  add(Q, W.chair(solid(0x6a4a30, 0.6)), IX0 + 0.35, 0.2, 0, Math.PI / 2);
  wall(Q, IX0 + 0.35, 0.2, 0.5, 0.5);
  /* a wash basin with a mirror, a towel on its rail, soap on the shelf */
  const wb = grp(), china = solid(0xf6f6f2, 0.2, 0.05);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.18, 20, 1, true), china); bowl.scale.z = 0.7; bowl.position.set(0, 0.8, 0.2); bowl.material.side = THREE.DoubleSide; wb.add(bowl);
  box(0.5, 0.03, 0.36, china, 0, 0.9, 0.18, wb).visible = true;
  cyl(0.05, 0.08, 0.72, china, 0, 0.36, 0.14, wb, 14);
  for (const x of [-0.1, 0.1]) { cyl(0.012, 0.012, 0.08, chrome, x, 0.95, 0.04, wb, 8); cyl(0.022, 0.022, 0.02, x < 0 ? solid(0xc03030, 0.4) : solid(0x3050c0, 0.4), x, 1.0, 0.04, wb, 8); }
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.6), new THREE.MeshStandardMaterial({ color: 0xc8d4dc, roughness: 0.05, metalness: 0.9 })); mir.position.set(0, 1.5, 0.012); wb.add(mir);
  box(0.5, 0.65, 0.01, chrome, 0, 1.5, 0.004, wb);
  box(0.5, 0.02, 0.1, china, 0, 1.15, 0.05, wb);
  rests(box(0.08, 0.025, 0.05, solid(0xe8d0a8, 0.6), 0.12, 1.172, 0.05, wb));
  cyl(0.008, 0.008, 0.5, chrome, 0.45, 0.95, 0.06, wb, 6).rotation.z = Math.PI / 2;
  const towel = box(0.36, 0.42, 0.012, solid(0xf2f0e8, 0.95), 0.45, 0.75, 0.07, wb); towel.name = "towel"; towel.userData.still = "a towel on its rail indoors";
  add(Q, wb, IX0, 2.0, 0, Math.PI / 2);
  wall(Q, IX0 + 0.25, 2.0, 0.45, 0.8);
  /* a tall wooden wardrobe in the corner by the door */
  const wd = grp(), wdM = solid(0x7a5a3c, 0.55);
  box(0.9, 1.9, 0.55, wdM, 0, 0.95, 0, wd);
  box(0.005, 1.7, 0.01, solid(0x3a2a1c, 0.6), 0, 1.0, 0.28, wd);
  for (const x of [-0.05, 0.05]) box(0.015, 0.12, 0.03, chrome, x, 1.05, 0.285, wd);
  solid1(Q, wd, IX1 - 0.3, 3.1, 0.55, 0.9, -Math.PI / 2);
  /* a nurse's trolley: steel, two shelves, a kidney dish, bottles, a thermometer in its glass */
  const tro = grp(), steel = solid(0xd0d4d6, 0.3, 0.7);
  for (const x of [-0.28, 0.28]) for (const z of [-0.18, 0.18]) cyl(0.012, 0.012, 0.86, steel, x, 0.47, z, tro, 6);
  box(0.62, 0.02, 0.42, steel, 0, 0.9, 0, tro); box(0.62, 0.02, 0.42, steel, 0, 0.35, 0, tro);
  for (const x of [-0.28, 0.28]) for (const z of [-0.18, 0.18]) cyl(0.025, 0.025, 0.02, solid(0x2a2a2a, 0.6), x, 0.03, z, tro, 8).rotation.z = Math.PI / 2;
  const kd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel); kd.scale.set(1.3, 0.35, 0.6); kd.position.set(-0.12, 0.945, 0); kd.rotation.x = Math.PI; kd.userData.rests = true; tro.add(kd);
  for (const [x, c] of [[0.08, 0x6a3a1a], [0.16, 0x2a4a6a], [0.23, 0xe8e8e2]]) rests(cyl(0.025, 0.025, 0.1, solid(c, 0.2), x, 0.96, -0.05, tro, 10));
  rests(cyl(0.02, 0.02, 0.08, glassM, 0.18, 0.95, 0.1, tro, 10));
  rests(box(0.4, 0.04, 0.3, solid(0xf2f2ee, 0.9), 0, 0.38, 0, tro));
  solid1(Q, tro, 2.7, 0.4, 0.62, 0.42, 0.3);
  /* a privacy curtain, pushed back against the wall at the head of the bed, on a rail from the ceiling */
  const pcM = std(cv(64, 128, (x, w, h) => { x.fillStyle = "#d8dcc8"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(120,140,110,0.3)"; for (let j = 0; j < h; j += 16) for (let i = (j / 16) % 2 * 8; i < w; i += 16) x.fillRect(i, j, 6, 6); }), 0.95);
  pcM.side = THREE.DoubleSide;
  const pg = new THREE.PlaneGeometry(0.7, 2.3, 18, 1), pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 40) * 0.05);
  pg.computeVertexNormals();
  const pc = new THREE.Mesh(pg, pcM); pc.rotation.y = Math.PI / 2; pc.position.set(BX - 0.62, H - 0.25 - 1.15, IZ0 + 0.5);
  pc.name = "curtain"; pc.userData.still = "a cubicle curtain pushed back, indoors";
  Q.group.add(pc);
  cyl(0.015, 0.015, 2.3, steel, BX - 0.62, H - 0.22, IZ0 + 1.15, Q.group, 8).rotation.x = Math.PI / 2;
  for (const z of [IZ0 + 0.02, IZ0 + 2.28]) box(0.02, 0.22, 0.02, steel, BX - 0.62, H - 0.11, z, Q.group);
  /* on the walls: a clock, a calendar for March 1967, a quiet picture of a winter lake */
  add(Q, wallClock(0.16), IX0 + 0.03, -1.0, 2.25, Math.PI / 2);
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cv(150, 210, (x, w, h) => {
    x.fillStyle = "#f4f0e4"; x.fillRect(0, 0, w, h); x.fillStyle = "#2a4a6a"; x.fillRect(0, 0, w, 40);
    x.fillStyle = "#f4f0e4"; x.font = "bold 18px serif"; x.textAlign = "center"; x.fillText("MARCH 1967", w / 2, 27);
    x.fillStyle = "#3a3a3a"; x.font = "11px sans-serif";
    for (let d = 1; d <= 31; d++) { const k = d + 2; x.fillText(String(d), 14 + (k % 7) * 20, 62 + Math.floor(k / 7) * 26); }
  }) }));
  cal.position.set(IX1 - 0.01, 1.6, -0.6); cal.rotation.y = -Math.PI / 2; Q.group.add(cal);
  const pic = picture(0.7, 0.5); add(Q, pic, IX1 - 0.03, 1.75, 1.4, -Math.PI / 2);
  /* the door, open into the corridor */
  add(Q, W.makeDoor({ w: 1.2, h: 2.2, kind: "panel", color: 0xd8d4c4, frame: 0xc8c4b4, handle: "knob", open: 0.85 }), 0.9, IZ1, 0, Math.PI);
  crowd(Q, "woman57", 1.2, -1.6, face(1.2, -1.6, BX, BZ), { kind: "watch", at: [BX, BZ], idles: ["Idle"], react: ["HeadTurn"], every: [9, 14] });
  Q.films.neuro = filmHold(Q, []);
  return Q;
}

/* ---------- 9. King Street, Kingston, by the Parish Church: 17 April 1967 ----------
   The procession is real (Gleaner, 18 April 1967: a gun carriage, bearers of the Jamaica Regiment in scarlet tunics). The church front and the
   street are a general picture, not a copy of Kingston Parish Church; the two men drawing the carriage on ropes are staged, and wear the scarlet
   tunics of another game's 1966 uniform as a stand-in (docs/games/sangster.md). The coffin is covered and seen at a distance (owner). */
function church() {
  const Q = base("church", [-20, -6.5, 20, 8.2], [4.6, 6.9, 0]);
  Q.floor = "stone";
  Q.beds = { crowd: 0.05, wind: 0.03, bird: 0.03 };
  Q.light = { top: 0x6a8eb0, hor: 0xe0e2dc, fog: [0xd8dcd8, 100, 600], sun: [0xfff0d8, 2.2, -30, 50, 20], hemi: [0xffffff, 0x8a8a80, 2.4] };
  Q.view = { pos: [7, 2.0, 6.8], look: [-4, 4, -14] };
  ground(Q, std(TX.grass([30, 30], [96, 116, 64]), 0.95));
  /* the street and its pavements run 200 m each way, into the haze: at 80 m long they stopped in plain grass in the film's view east (owner, 17 December 2026: "The end of the road ends abruptly") */
  strip(Q, 400, 8, std(TX.concrete([150, 3], [90, 90, 86]), 0.95), 0, 0);   /* the street, along x */
  strip(Q, 400, 2.6, std(TX.setts([176, 170, 156], [150, 1]), 0.9), 0, 5.3, 0.016);   /* the pavements */
  strip(Q, 400, 2.6, std(TX.setts([176, 170, 156], [150, 1]), 0.9), 0, -5.3, 0.016);
  /* the church: a gabled front to the street with tall arched windows and a big arched door, buttresses, a pitched roof, and a square clock tower
     with louvred belfry openings at its west corner, behind railings. A general picture (docs/games/sangster.md), not a copy of the real church */
  const ch = grp(), brick = buildingMat("brick", { tint: 0xc89a80, repeat: [8, 5] }), trim = solid(0xe8e2d0, 0.8), glassM = solid(0x26323c, 0.35);
  const NW = 13, ND = 22, NH = 8.5;
  box(NW, NH, ND, brick, 0, NH / 2, -ND / 2, ch);
  const rise = 4.2, half = NW / 2 + 0.3, sl = Math.hypot(half, rise), ra = Math.atan2(rise, half), roofM = solid(0x5a5e62, 0.8);
  for (const sd of [-1, 1]) { const r = box(sl, 0.18, ND + 0.6, roofM, sd * half / 2, NH + rise / 2, -ND / 2, ch); r.rotation.z = -sd * ra; }
  const gab = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-NW / 2, 0), new THREE.Vector2(NW / 2, 0), new THREE.Vector2(0, rise)])), brick);
  gab.position.set(0, NH, 0.001);
  ch.add(gab);
  const gabBack = gab.clone(); gabBack.rotation.y = Math.PI; gabBack.position.z = -ND - 0.001; ch.add(gabBack);
  const arch = (x, y, w, h, z = 0.05, m = glassM) => {   /* an arched opening: a dark panel with a round head and a pale stone surround */
    box(w + 0.24, h + 0.12, 0.06, trim, x, y + h / 2, z - 0.02, ch);
    box(w, h, 0.08, m, x, y + h / 2, z, ch);
    const head = new THREE.Mesh(new THREE.CircleGeometry(w / 2 + 0.12, 18, 0, Math.PI), trim);
    head.position.set(x, y + h + 0.06, z + 0.012); ch.add(head);
    const hd = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 18, 0, Math.PI), m);
    hd.position.set(x, y + h, z + 0.045); ch.add(hd);
  };
  arch(0, 0, 2.2, 3.4, 0.05, solid(0x3a2618, 0.6));   /* the great west door */
  for (const x of [-3.8, 3.8]) arch(x, 2.4, 1.2, 3.4);
  arch(0, 5.4, 1.6, 2.2);
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), glassM); rose.position.set(0, NH + 1.4, 0.03); ch.add(rose);
  for (const x of [-NW / 2, -2.2, 2.2, NW / 2]) box(0.6, 6.5, 0.7, brick, x, 3.25, 0.3, ch);   /* buttresses */
  for (let z = -3.5; z > -ND + 1; z -= 4) for (const sd of [-1, 1]) {   /* the side windows along the nave */
    const w = grp(ch, sd * (NW / 2 + 0.04), 0, z); w.rotation.y = sd * Math.PI / 2;
    box(1.4, 3.6, 0.06, trim, 0, 4.2, 0, w); box(1.1, 3.4, 0.08, glassM, 0, 4.2, 0.02, w);
  }
  /* the tower */
  const TX0 = -NW / 2 - 2.0, TW = 4.2, TH = 22;
  box(TW, TH, TW, brick, TX0, TH / 2, -1.6, ch);
  for (const y of [7, 14.5]) box(TW + 0.2, 0.3, TW + 0.2, trim, TX0, y, -1.6, ch);
  for (const sd of [-1, 1]) for (const sx of [-1, 1]) box(0.3, 0.9, 0.3, trim, TX0 + sx * (TW / 2 - 0.15), TH + 0.45, -1.6 + sd * (TW / 2 - 0.15), ch);   /* corner pinnacles */
  box(TW + 0.3, 0.35, TW + 0.3, trim, TX0, TH + 0.1, -1.6, ch);
  for (let k = 0; k < 4; k++) {   /* louvred belfry openings, one each side */
    const f = grp(ch, TX0, 0, -1.6); f.rotation.y = (k * Math.PI) / 2;
    box(1.0, 2.4, 0.08, solid(0x1c1c1e, 0.8), 0, 18.4, TW / 2 + 0.02, f);
    for (let i = 0; i < 7; i++) { const l = box(0.95, 0.06, 0.1, trim, 0, 17.4 + i * 0.32, TW / 2 + 0.06, f); l.rotation.x = 0.5; }
  }
  const clk = wallClock(0.85);
  clk.position.set(TX0, 12.4, -1.6 + TW / 2 + 0.03);
  ch.add(clk);
  arch(TX0, 0, 1.2, 2.4, 0.5, solid(0x3a2618, 0.6));
  add(Q, ch, -2, -15);
  wall(Q, -2, -15 - ND / 2, NW, ND);
  wall(Q, -2 + TX0, -16.6, TW, TW);
  /* downtown round the church: blocks of two and three storeys, shops and offices, with the Blue Mountains behind to the north */
  const R = makeRidges({ seed: 21, arc: [-Math.PI / 2 - 1.2, -Math.PI / 2 + 1.2], layers: [{ r: 260, base: 6, amp: 30, k: 0.3 }, { r: 360, base: 24, amp: 70, k: 0.55 }, { r: 480, base: 60, amp: 140, k: 0.8 }] });
  R.toneBy(Q.light, 0x4f7444, 0xc8d4dc);
  R.group.traverse((o) => (o.userData.far = true));
  Q.group.add(R.group);
  const tints = [0xe8dcc0, 0xd8c8b0, 0xdcd8c8, 0xc8d0c8, 0xe0d0c0, 0xd0c0b0, 0xe8e0d0];
  let bi = 0;
  const block = (x, z, w, d, h, ry = 0) => {
    const g = grp(), m = buildingMat("plaster", { tint: tints[bi++ % tints.length], repeat: [Math.max(1, w / 4), Math.max(1, h / 3)] });
    box(w, h, d, m, 0, h / 2, 0, g);
    box(w + 0.2, 0.25, d + 0.2, solid(0xe8e2d0, 0.8), 0, h + 0.12, 0, g);   /* the parapet */
    for (let fy = 1.6; fy < h - 0.8; fy += 3.1) for (let fx = -w / 2 + 1.2; fx < w / 2 - 0.6; fx += 2.0) box(0.9, 1.4, 0.06, glassM, fx, fy, d / 2 + 0.02, g);
    g.traverse((o) => (o.userData.far = true));
    add(Q, g, x, z, 0, ry);
  };
  for (const [x, z, w, d, h] of [[-22, -18, 9, 10, 7], [-32, -14, 10, 9, 10], [16, -16, 11, 10, 9], [27, -14, 9, 9, 6.5], [12, -38, 14, 10, 11], [-17, -41, 12, 10, 8], [26, -30, 10, 10, 12], [-30, -32, 10, 10, 7]]) block(x, z, w, d, h);
  for (const [x, z, w, h] of [[-28, 20, 10, 8], [-16, 20, 9, 6.5], [22, 20, 10, 9], [32, 18, 8, 7]]) block(x, z, w, 6, h, Math.PI);
  /* and the town goes on along the street both ways, a block every 11 to 13 m on each side, out past where the fog closes in */
  for (const sx of [-1, 1]) for (let i = 0, x = 42; x < 190; i++, x += 11 + (i % 3)) {
    const hS = [8, 11, 6.5, 9.5, 7, 12][i % 6], hN = [7, 9, 10.5, 6.5, 8.5][i % 5], wd = 9 + (i % 3);
    block(sx * x, -12.5, wd, 9, hS);
    block(sx * (x + 5), 11.5, wd, 6, hN, Math.PI);
  }
  const railing = grp(), ir = solid(0x1c1c1e, 0.5, 0.5);
  for (let x = -14; x <= 14; x += 0.25) if (Math.abs(x) > 1.6) box(0.025, 1.3, 0.025, ir, x, 0.65, 0, railing);
  for (const y of [0.15, 1.2]) for (const s of [-1, 1]) box(12.4, 0.04, 0.04, ir, s * 7.8, y, 0, railing);
  add(Q, railing, -2, -7.6);
  wall(Q, -2, -7.6, 30, 0.3);
  for (const [x, z, s] of [[-16, -10, 1], [10, -11, 2]]) add(Q, F.tree(7, s), x, z);
  /* across the street: two-storey shop fronts with balconies, shut for the day */
  for (const [x, w, paint, seed] of [[-13, 8, [214, 196, 160], 1], [-4.5, 8, [196, 210, 196], 2], [4, 8, [222, 206, 180], 3], [12.5, 8, [206, 192, 212], 4]]) {
    const s = grp(), m = buildingMat("plaster", { tint: (paint[0] << 16) | (paint[1] << 8) | paint[2], repeat: [3, 2] });
    box(w, 6.6, 5, m, 0, 3.3, 0, s);
    box(w + 0.2, 0.18, 1.4, solid(0xe8e2d0, 0.8), 0, 3.3, -3.1, s);   /* the balcony floor */
    for (let bx = -w / 2 + 0.1; bx <= w / 2 - 0.05; bx += 0.2) box(0.02, 0.9, 0.02, ir, bx, 3.85, -3.75, s);
    box(w + 0.2, 0.04, 0.04, ir, 0, 4.32, -3.75, s);
    for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) box(0.18, 3.3, 0.18, solid(0xe8e2d0, 0.8), px, 1.65, -3.7, s);
    for (const dx of [-w / 4, w / 4]) { const sh = W.shutterWindow(1.4, 2.2, 0); sh.position.set(dx, 1.2, -2.52); sh.rotation.y = Math.PI; s.add(sh); }
    const zm = weatherZinc({ seed });
    box(w + 0.3, 0.04, 5.6, zm, 0, 6.68, 0, s);
    add(Q, s, x, 11.0);
    wall(Q, x, 11.0, w, 5);
    for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) wall(Q, x + px, 7.3, 0.3, 0.3);
  }
  for (const x of [-15, -5, 5, 15]) { const p = grp(); cyl(0.07, 0.09, 4.6, solid(0x3a3a3a, 0.5, 0.5), 0, 2.3, 0, p, 8); box(0.3, 0.3, 0.3, solid(0xe8e2c8, 0.5), 0, 4.75, 0, p); solid1(Q, p, x, -6.4, 0.25, 0.25); }
  /* cars of the time parked in the side street, out of the procession's way (shared real models, engine/carmodels.js) */
  for (const [m, c, x, z, ry] of [["morrisOxford", 0x6a7a8a, -27, 3.0, 0], ["roverP4", 0x3a3a34, -33, 3.0, 0], ["vwBeetle", 0xd8cfa8, 29, -3.0, Math.PI]]) add(Q, car(m, { colour: c }), x, z, 0, ry);
  /* the gun carriage: two big wheels, the coffin on it under Jamaica's flag, drawn by two men on ropes */
  const gc = grp(), dark = solid(0x2a2e28, 0.5, 0.4), wood = solid(0x4a3a28, 0.6);
  box(2.6, 0.12, 1.1, dark, 0, 0.95, 0, gc);
  const WHEELS = [], WR = 0.67;   /* each wheel is its own group, turned as the carriage rolls (owner, 17 December 2026: "wheels dont spin"): the rim's outer edge is 0.67 m from the hub */
  for (const s of [-1, 1]) {
    const wg = grp(gc, -0.4, 0.68, s * 0.68);
    wg.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 24), dark));
    for (let i = 0; i < 8; i++) { const sp = box(0.04, 1.22, 0.04, wood, 0, 0, 0, wg); sp.rotation.z = (i / 8) * Math.PI; }
    WHEELS.push(wg);
  }
  /* the two drag ropes, thick enough to read (they were 2.5 cm boxes, unseen at the look's distance: 12 December 2026), each from the front of the carriage
     to the right hand of its man (the bearers walk 5.2 m ahead at z +-0.78, facing +x, so a right hand is 0.22 m to their -z side, holding a rope end: props.js "rope") */
  for (const [z0, z1] of [[0.5, 0.56], [-0.5, -1.0]]) {
    const a = new THREE.Vector3(1.3, 0.93, z0), b = new THREE.Vector3(5.12, 0.86, z1), mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 8), solid(0xd8d0b8, 0.9));
    rope.position.copy(mid); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); gc.add(rope);
  }
  cyl(0.05, 0.05, 1.4, dark, -0.4, 0.68, 0, gc, 8).rotation.x = Math.PI / 2;
  const coffin = grp(gc, 0, 1.01, 0);
  box(2.1, 0.5, 0.66, solid(0x4a2a1a, 0.4), 0, 0.25, 0, coffin);
  const drape = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.04, 0.9, 12, 1, 36), new THREE.MeshStandardMaterial({ map: O.jamaicaFlagTex(), roughness: 0.85 }));
  const dp = drape.geometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { const z = dp.getZ(i); if (Math.abs(z) > 0.35) dp.setY(i, dp.getY(i) - (Math.abs(z) - 0.35) * 1.2); }   /* folds down clear of the coffin's sides */
  drape.geometry.computeVertexNormals();
  drape.position.y = 0.535;   /* resting on the lid */
  drape.name = "flag";
  drape.userData.still = "draped over the coffin, its edges hanging down";
  coffin.add(drape);
  dyn(gc);
  gc.position.set(-40, 0, 0);
  gc.visible = false;
  Q.group.add(gc);
  /* the crowd along both pavements, facing the street; Miss Gayle among them */
  const LOOK = ["sel_crowdwoman66", "sel_crowdman66", "woman_elder", "sel_crowdwoman66_b", "sel_crowdman66_b", "sg_mp63a", "sel_crowdwoman66_c", "sel_crowdman66_c", "ss_tubby", "sel_crowdwoman66_d", "sel_crowdman66_d", "ss_worker", "sg_mp63b"];
  let li = 0;
  for (const z of [-5.2, 5.4]) for (let x = -17; x <= 17; x += 2.2) {   /* 2.2 m apart, not 1.7: a quarter fewer, for phones (owner, 16 December 2026: "where the scenes are people heavy, we can cut a few characters") */
    if (z > 0 && Math.abs(x - 3) < 2.2) continue;   /* room for Miss Gayle and you */
    if (z > 0 && Math.abs(x - 6) < 1.4) continue;
    const jx = x + ((li * 37) % 7) * 0.08;
    crowd(Q, LOOK[li++ % LOOK.length], jx, z, z > 0 ? Math.PI : 0, { kind: "watch", at: [jx, 0], idles: ["Idle", "WeightShift"], react: ["HeadTurn"], every: [7, 12] }, { spare: true });
  }
  crowd(Q, "sel_police66", -19, 2.5, Math.PI / 2, { kind: "watch", idles: ["IdleM"], at: [0, 0], every: [999, 999] }, { id: "bearer1", tag: "bearer", held: "rope" });
  crowd(Q, "sel_police66", -19, -2.5, Math.PI / 2, { kind: "watch", idles: ["IdleM"], at: [0, 0], every: [999, 999] }, { id: "bearer2", tag: "bearer", held: "rope" });
  person(Q, "gayle", "gayle", 3.0, 5.5, Math.PI, { kind: "watch", at: [3, 0], idles: ["Idle"], react: ["HeadTurn"], every: [6, 10] });
  /* ---- George VI Memorial Park (now National Heroes Park), the burial, Monday 17 April 1967 ----
     Built from the Gleaner's photographs of that day (Gleaner 2019 and 2025 retrospectives, docs/games/sangster.md "The burial"): flat open
     ground of dry, patchy grass; tall wispy casuarinas round about (the headline's "green willows"); a sunken vault lined in pale concrete with a
     flat slab edge, the flag-covered coffin resting on a metal lowering frame across it; clergy in white surplices over black cassocks at
     microphones at the head of the grave; the crowd held back behind rope lines, many of them schoolgirls in white; no tent. The Cenotaph, moved
     here in 1953, stands off to one side (NLJ photographs of 1955 and 1966). The film cuts here from the church street; the player never walks it. */
  const PZ = -140, pk = grp();
  pk.position.set(0, 0, PZ);
  Q.group.add(pk);
  const dryGrass = std(TX.grass([60, 60], [150, 140, 92]), 0.97);
  const pg = plane(230, 230, dryGrass, 0, 0.004, 0, pk); pg.rotation.x = -Math.PI / 2; pg.name = "terrain";
  for (const [x, z, w, d] of [[-6, 4, 9, 5], [8, -6, 12, 6], [3, 9, 7, 4], [-12, -8, 8, 7]]) {   /* bare, trodden patches of earth */
    const bp = plane(w, d, std(TX.dirt([2, 2], [168, 146, 112]), 0.97), x, 0.008, z, pk); bp.rotation.x = -Math.PI / 2; bp.name = "terrain";
  }
  /* the vault: a pale slab edge round a dark opening, the lining showing just inside */
  const vault = grp(pk), slabM = solid(0xdcd8cc, 0.85), liningM = solid(0x9a968c, 0.9), deepM = solid(0x1e1c1a, 1);
  box(3.4, 0.08, 0.5, slabM, 0, 0.04, -0.95, vault); box(3.4, 0.08, 0.5, slabM, 0, 0.04, 0.95, vault);
  box(0.5, 0.08, 1.4, slabM, -1.45, 0.04, 0, vault); box(0.5, 0.08, 1.4, slabM, 1.45, 0.04, 0, vault);
  box(2.4, 0.02, 1.4, deepM, 0, 0.012, 0, vault);
  box(2.4, 0.06, 0.04, liningM, 0, 0.05, -0.68, vault); box(2.4, 0.06, 0.04, liningM, 0, 0.05, 0.68, vault);
  /* the lowering frame: two steel rails along the opening, rollers across, the coffin on top under the flag */
  const steel = solid(0x8a8c8e, 0.4, 0.7);
  for (const z of [-0.5, 0.5]) box(3.1, 0.06, 0.06, steel, 0, 0.11, z, vault);
  for (const x of [-0.9, 0.9]) cyl(0.035, 0.035, 1.16, steel, x, 0.17, 0, vault, 8).rotation.x = Math.PI / 2;
  const coffin2 = coffin.clone(true);
  coffin2.position.set(0, 0.2, 0); coffin2.rotation.y = 0;
  vault.add(coffin2);
  /* wreaths laid on the ground beside the grave, and a floral tribute on an easel (the photographs) */
  const wreathCols = [0xf4f0e6, 0xe8d24a, 0xd85a4a, 0xf2f2f2, 0xc8486a, 0xf0e8a0];
  for (let i = 0; i < 9; i++) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 6, 16), solid(wreathCols[i % wreathCols.length], 0.8));
    w.rotation.x = -Math.PI / 2 + 0.1; w.position.set(-1.6 + i * 0.4, 0.07, 1.6 + (i % 2) * 0.25); pk.add(w);
    const leaves = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 6, 16), solid(0x2e5a2a, 0.9));
    leaves.rotation.copy(w.rotation); leaves.position.copy(w.position); leaves.position.y -= 0.025; leaves.scale.setScalar(1.12); pk.add(leaves);
  }
  const easel = grp(pk, 2.6, 0, 1.9);
  for (const sx of [-1, 1]) { const l = box(0.04, 1.5, 0.04, solid(0x3a2a1c, 0.7), sx * 0.3, 0.75, 0, easel); l.rotation.z = sx * 0.12; }
  box(0.7, 0.9, 0.05, solid(0xf2eee4, 0.8), 0, 1.25, 0.04, easel);
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), solid(wreathCols[(i + 2) % 6], 0.8)); f.position.set(-0.24 + (i % 3) * 0.24, 1.0 + Math.floor(i / 3) * 0.5, 0.08); easel.add(f); }
  /* microphones on stands at the head of the grave, for the Bishop's words */
  for (const [x, z] of [[-2.4, -0.4], [-2.4, 0.5]]) { const m = grp(pk, x, 0, z); cyl(0.012, 0.012, 1.5, solid(0x2a2a2a, 0.4, 0.6), 0, 0.75, 0, m, 6); box(0.05, 0.09, 0.05, solid(0x3a3a3a, 0.4, 0.6), 0, 1.52, 0, m); cyl(0.16, 0.18, 0.03, solid(0x2a2a2a, 0.4, 0.6), 0, 0.015, 0, m, 10); }
  /* the rope lines that hold the crowd back: iron posts and a slack rope */
  const ropeM = solid(0xd8d0b8, 0.9), postM = solid(0x2a2a28, 0.5, 0.5);
  for (const [z0, sd] of [[-6, -1], [6.5, 1]]) for (let x = -10; x <= 10; x += 2.5) {
    cyl(0.03, 0.03, 0.95, postM, x, 0.475, z0, pk, 6);
    if (x < 10) { const r = box(2.5, 0.018, 0.018, ropeM, x + 1.25, 0.86, z0, pk); r.rotation.z = 0; }
  }
  /* the Cenotaph off to the north-west: a cross on a shaft of pale dressed stone, a stepped base (NLJ 1955 and 1966) */
  const cen = grp(pk, -28, 0, -26), stoneM = std(TX.concrete([2, 4], [214, 208, 192]), 0.9);
  box(4.2, 0.3, 4.2, stoneM, 0, 0.15, 0, cen); box(3.2, 0.3, 3.2, stoneM, 0, 0.45, 0, cen);
  box(1.6, 5.4, 1.6, stoneM, 0, 3.3, 0, cen); box(1.9, 0.3, 1.9, stoneM, 0, 6.1, 0, cen);
  box(0.36, 2.6, 0.36, stoneM, 0, 7.5, 0, cen); box(1.5, 0.36, 0.36, stoneM, 0, 7.9, 0, cen);
  /* casuarinas round the ground, tall and wispy, and the Blue Mountains far to the north */
  for (const [x, z, h, sd] of [[-14, -4, 14, 11], [-9, -13, 12, 12], [6, -14, 15, 13], [15, -7, 13, 14], [17, 5, 12, 15], [-16, 8, 13, 16], [-4, 18, 11, 17], [10, 16, 14, 18], [-24, -22, 12, 19], [22, -20, 13, 20]]) { const t = F.casuarina(h, sd); t.position.set(x, 0, z); pk.add(t); }
  /* the people: the Bishop and clergy at the head of the grave; the bearers of the Jamaica Regiment in line on the far side, a bugler at their end;
     the Cabinet and the family's chief mourners beside the grave; the crowd behind the ropes, schoolgirls in white among them */
  const PW = (x, z) => [x, z + PZ];
  const CLERGY = { raw: true, hat: false, tint: { Jacket: "#f2f0ea", Shirt: "#f2f0ea", Breeches: "#18181c", Waistcoat: "#18181c", Tie: "#18181c", Shoes: "#141414" } };
  const CBODY = ["man_suit", "sg_mp63a", "sg_mp63b", "sg_mp63c", "sg_clerk63"];   /* five men, five faces, all robed alike */
  for (const [ci, [x, z]] of [[-3.0, -1.0], [-3.05, 0], [-3.0, 1.0], [-3.85, -0.5], [-3.85, 0.5]].entries()) { const [wx, wz] = PW(x, z); crowd(Q, CBODY[ci], wx, wz, Math.PI / 2, { kind: "watch", at: PW(0, 0), idles: ["IdleM"], every: [999, 999] }, { tag: "clergy", ...CLERGY }); }
  for (let i = 0; i < 6; i++) { const [wx, wz] = PW(-1.5 + i * 0.75, -2.2); crowd(Q, "sel_police66", wx, wz, 0, { kind: "watch", at: PW(-1.5 + i * 0.75, 0), idles: ["Idle"], every: [999, 999] }, { tag: "regiment", uniform: "regiment" }); }
  { const [wx, wz] = PW(3.6, -2.2); crowd(Q, "sel_police66", wx, wz, -0.4, { kind: "watch", at: PW(0, 0), idles: ["Idle"], every: [999, 999] }, { tag: "bugler", held: "bugle", uniform: "regiment" }); }
  const MOURN = ["sg_mp63a", "sg_mp63b", "sg_mp63c", "sel_crowdwoman66", "sg_marshal63", "sel_crowdman66_b"];
  MOURN.forEach((look, i) => { const [wx, wz] = PW(-1.4 + i * 0.7, 2.6); crowd(Q, look, wx, wz, Math.PI, { kind: "watch", at: PW(-1.4 + i * 0.7, 0), idles: ["Idle", "WeightShift"], every: [9, 14] }, { tag: "mourner" }); });
  const PCROWD = ["sel_crowdwoman66", "sel_girl66", "sel_crowdman66", "br_man33b", "woman57", "sel_crowdman66_c", "sel_boy66", "woman_elder", "sel_crowdwoman66_c", "br_man33a", "girl", "sel_crowdman66_d", "br_woman33", "sel_crowdwoman66_b", "ss_tubby", "sel_crowdman66_b", "sel_crowdwoman66_d", "ss_worker"];
  let pi2 = 0;
  for (const [z, ry] of [[-6.8, 0], [7.3, Math.PI]]) for (let x = -9.5; x <= 9.5; x += 1.6) {   /* 1.6 m apart, not 1.25: a quarter fewer, for phones (owner, 16 December 2026) */
    const jx = x + ((pi2 * 29) % 5) * 0.07, [wx, wz] = PW(jx, z + ((pi2 * 13) % 3) * 0.12);
    crowd(Q, PCROWD[pi2++ % PCROWD.length], wx, wz, ry, { kind: "watch", at: PW(jx * 0.6, 0), idles: ["Idle", "WeightShift"], react: ["HeadTurn"], every: [8, 14] }, { spare: true });
  }
  /* the saluting guns (the 56-gun salute, Gleaner 18 April 1967): two field guns of the Jamaica Regiment beyond the crowd, each with its gunner,
     a puff of white smoke from the muzzle with each shot of the film (12, 14, 16 s), so the salute the caption names is seen as well as heard.
     A general field gun, not a copy of a named type (docs/games/sangster.md, stand-ins). */
  const gunM = solid(0x4a4e3a, 0.6, 0.3), gunDark = solid(0x2a2c24, 0.7, 0.3), PUFFS = [];
  const smokeTex = puffTexture();
  [[-13.6, -10.0, 0.35], [-11.0, -10.8, 0.25]].forEach(([x, z, ry], gi) => {
    const gn = grp(pk, x, 0, z); gn.rotation.y = Math.PI + ry;
    for (const sx of [-0.55, 0.55]) { const wh = cyl(0.5, 0.5, 0.09, gunDark, sx, 0.5, 0, gn, 18); wh.rotation.z = Math.PI / 2; cyl(0.08, 0.08, 0.12, gunM, sx, 0.5, 0, gn, 10).rotation.z = Math.PI / 2; }
    cyl(0.04, 0.04, 1.2, gunM, 0, 0.5, 0, gn, 8).rotation.z = Math.PI / 2;
    box(0.7, 0.55, 0.05, gunM, 0, 0.82, 0.12, gn);   /* the shield */
    const br = cyl(0.06, 0.09, 1.7, gunM, 0, 0.72, 0.55, gn, 12); br.rotation.x = Math.PI / 2 - 0.3;
    const tr = box(0.16, 0.1, 1.5, gunM, 0, 0.27, -0.8, gn); tr.rotation.x = -0.3;
    const muzzle = new THREE.Vector3(0, 0.72 + Math.sin(0.3) * 0.85, 0.55 + Math.cos(0.3) * 0.85);
    const th = Math.PI + ry, [wx, wz] = PW(x + 1.1 * Math.cos(th) - 0.5 * Math.sin(th), z - 1.1 * Math.sin(th) - 0.5 * Math.cos(th));   /* the gunner beside the trail, on the gun's right */
    crowd(Q, "sel_police66", wx, wz, Math.PI + ry, { kind: "watch", at: PW(0, 0), idles: ["Idle"], every: [999, 999] }, { tag: "gunner", uniform: "regiment" });
    for (let k = 0; k < 4; k++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xdcd8d0, transparent: true, opacity: 0, depthWrite: false }));
      sp.userData.noBatch = true; sp.userData.noAudit = true; sp.visible = false;
      gn.add(sp); PUFFS.push({ sp, at: 12.1 + gi * 2 + (gi === 1 ? 0 : 0), again: gi === 0 ? 16.1 : null, k, muzzle });
    }
  });
  const salute = (t) => {
    for (const p of PUFFS) {
      const t0 = t >= (p.again ?? 1e9) ? p.again : p.at, u = (t - t0) / 3.2;
      if (t < 0 || u < 0 || u > 1) { p.sp.visible = false; continue; }
      p.sp.visible = true;
      p.sp.material.opacity = 0.9 * Math.min(1, u * 8) * (1 - u);
      p.sp.scale.setScalar(0.4 + u * (2.2 + p.k * 0.5));
      p.sp.position.copy(p.muzzle).add(new THREE.Vector3((p.k - 1.5) * 0.25 * u, u * (0.8 + p.k * 0.35), u * (0.6 + p.k * 0.4)));
    }
  };
  /* the procession moves along the street, west to east; x0 to x1 over the scene */
  const move = (x, on, walking = on) => {
    gc.visible = on;
    gc.position.x = x;
    for (const w of WHEELS) w.rotation.z = -x / WR;   /* rolling, not sliding: one turn for every 4.2 m */
    const b = extrasOf(Q, "bearer");
    b.forEach((n, i) => {
      Q.life?.hold(n, true);
      n.m.visible = on;
      put(n, x + 5.2, (i ? -1 : 1) * 0.78);
      n.m.rotation.set(0, Math.PI / 2, 0);
      playOnce(n, walking ? "WalkFormal" : "IdleM");
    });
  };
  /* the procession passes once (owner, 17 December 2026: "their seems to be repition in the scene"): in the close-up the carriage comes slowly up the street and
     halts in front of you, the bearers standing, while its lines are read (they name the scarlet tunics and the crowd, both in view); the film that follows
     starts from that spot and the procession moves on east, away down King Street. STOP is where it halts. A found look (true or false) hides it. */
  const STOP = -5.5;
  Q.reveal.carriage = (k) => { if (k === true || k === false) return move(-40, false); k = +k; const e = 1 - (1 - k) * (1 - k); move(lerp(-16, STOP, e), true, k < 0.97); };
  /* the bugler raises his bugle to his lips for the Last Post at 18 s and lowers it when the shot leaves him (engine/grip.js toLips) */
  let lipsW = 0;
  const bugle = (t) => {
    lipsW = t < 0 ? 0 : Math.max(0, Math.min(1, (t - 17.4) / 0.9, (29.5 - t) / 0.9));
    for (const n of extrasOf(Q, "bugler")) {
      Q.life?.pin?.(n, t >= 0);   /* pinned, he keeps his full body: beyond 55 m from the player a light copy stands in, without the bugle's raise */
      const it = n.m.userData.held?.[0]?.obj, gs = (n.m.userData.grips ||= []);
      if (it && !gs.some((g) => g.lips)) gs.push({ lips: true, bones: armBones(n.m), reach: (m) => toLips(m, "Right", it, lipsW) });
    }
  };
  Q.films.funeral = filmHold(Q, [], (t) => { move(STOP + Math.max(0, t) * 1.2, t >= 0 && t < 12); bugle(t); salute(t); });   /* on from where the close-up left it, 1.2 m/s, a slow march */
  Q.enter = () => move(-40, false);
  Q.keepOff = [{ pts: [[6, 8], [3, 4.8]], w: 0.8 }];
  return Q;
}

/* ---------- 10. A Kingston veranda, today ----------
   A general picture of a home of now: tiles, a railing, plants, a quiet street with cars of today. Shanice is fictional. */
function today() {
  const Q = base("today", [-4.6, -3.0, 4.6, 2.6], [1.8, 2.0, -0.6]);
  Q.floor = "stone";
  Q.beds = { wind: 0.03, bird: 0.06 };
  Q.light = { top: 0x4f9ed6, hor: 0xeaeee4, fog: [0xdce6e4, 120, 700], sun: [0xfff2d0, 2.6, 30, 60, 20], hemi: [0xffffff, 0x8a9a80, 2.5] };
  Q.view = { pos: [3.4, 1.8, 2.2], look: [-1, 1.0, -1] };
  ground(Q, std(TX.grass([30, 30], [84, 124, 58]), 0.95));
  strip(Q, 80, 7, std(TX.concrete([30, 3], [70, 72, 72]), 0.95), 0, 12);   /* the street */
  /* the veranda: a tiled floor a step up, the house wall behind with its door and windows, a railing along the front */
  const v = grp();
  const fl = box(10, 0.2, 7, tileFloor("#c8b8a0", "#b8a890", [10, 7]), 0, 0.1, 0, v);
  fl.name = "terrain";
  add(Q, v, 0, -0.2, -0.2);
  const wallM = buildingMat("plaster", { tint: 0xf2e6c8, repeat: [4, 2] });
  W.wallRun(Q.group, [-5, -3.5, 5, -3.5], 3.2, wallM, [{ at: 5, w: 1.0, h: 2.2 }, { at: 2.2, w: 1.4, h: 1.3, sill: 0.9 }, { at: 7.8, w: 1.4, h: 1.3, sill: 0.9 }], 0.3);
  add(Q, W.makeDoor({ w: 1.0, h: 2.2, kind: "panel", color: 0x6a3a22, frame: 0xf0ebdc, handle: "lever" }), 0, -3.35, 0, 0);
  for (const x of [-2.8, 2.8]) add(Q, jalousie(1.4, 1.3, { color: 0xe8e2d0 }), x, -3.33, 1.55, 0);
  box(10.4, 0.15, 7.4, solid(0xe8e2d0, 0.8), 0, 3.3, 0, Q.group);   /* the veranda roof */
  /* the rest of the house behind its front wall: the rooms under a hipped roof of painted zinc */
  const body = grp();
  box(10, 3.38, 6.0, wallM, 0, 1.69, 0, body);
  const hr = W.hipRoof(10.4, 6.4, 1.5, 0);
  hr.position.y = 3.38; hr.children[0].material.color.set(0x9a4a3a); body.add(hr);
  for (const z of [-1.4, 1.4]) for (const sx of [-1, 1]) { const j = jalousie(1.2, 1.1, { color: 0xe8e2d0 }); j.position.set(sx * 5.02, 1.55, z); j.rotation.y = sx * Math.PI / 2; body.add(j); }
  add(Q, body, 0, -6.7);
  for (const x of [-4.8, 4.8]) box(0.2, 3.2, 0.2, solid(0xf0ebdc, 0.8), x, 1.6, 3.2, Q.group);
  const rail = grp(), rm = solid(0xf0ebdc, 0.8);
  for (let x = -4.7; x <= 4.7; x += 0.18) if (Math.abs(x - 1.8) > 0.8) box(0.04, 0.85, 0.04, rm, x, 0.425, 0, rail);
  for (const s of [[-1.55, 6.3], [3.65, 2.1]]) box(s[1], 0.06, 0.08, rm, s[0], 0.88, 0, rail);
  add(Q, rail, 0, 3.0);
  Q.walls.push([-5.2, -3.8, 5.2, -3.3], [-5.2, 2.9, 1.0, 3.1], [2.6, 2.9, 5.2, 3.1], [-5.2, -3.5, -4.9, 3.1], [4.9, -3.5, 5.2, 3.1]);
  /* chairs and a small table; plants in pots */
  const tbl = grp(), tw = solid(0x8a6a48, 0.5);
  box(0.7, 0.04, 0.7, tw, 0, 0.62, 0, tbl);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.02, 0.02, 0.6, tw, sx * 0.3, 0.3, sz * 0.3, tbl, 8);
  solid1(Q, tbl, -0.2, -1.0, 0.7, 0.7);
  const chair = (x, z, ry) => { const c = W.chair(solid(0x6a4a30, 0.6)); add(Q, c, x, z, 0, ry); wall(Q, x, z, 0.5, 0.5); };
  chair(-1.15, -1.0, Math.PI / 2);
  chair(0.75, -1.0, -Math.PI / 2);
  for (const [x, z, f, s] of [[-4.2, -2.8, PL.hibiscus, 1], [4.2, -2.8, PL.croton, 2], [-4.2, 2.4, PL.croton, 3]]) {
    const pot = grp();
    cyl(0.22, 0.17, 0.36, solid(0xa85a3a, 0.8), 0, 0.18, 0, pot, 14);
    const pl = f(s);
    pl.scale.setScalar(0.5);
    pl.position.y = 0.34;
    pot.add(pl);
    solid1(Q, pot, x, z, 0.5, 0.5);
  }
  /* lived in: burglar bars over the windows, a mat at the door, a rocking chair, ferns hung from the roof, a calendar and a picture on the wall,
     a lamp by the door */
  for (const x of [-2.8, 2.8]) {
    const bars = grp(), iron = solid(0x2a2a2a, 0.5, 0.5);
    for (let i = 0; i <= 7; i++) box(0.02, 1.36, 0.02, iron, -0.7 + i * 0.2, 0, 0, bars);
    for (const y of [-0.66, 0, 0.66]) box(1.44, 0.025, 0.02, iron, 0, y, 0, bars);
    for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 4, 14), iron); c.position.set(-0.6 + i * 0.2, 0.33, 0); bars.add(c); }   /* the curls the welders liked */
    add(Q, bars, x, -3.2, 1.55, 0);
  }
  const mat = box(0.9, 0.015, 0.5, solid(0x8a6a3a, 1), 0, 0.208, -2.9, Q.group); mat.userData.rests = true;
  const rk = grp(), rw = solid(0x7a5434, 0.6);
  for (const sx of [-1, 1]) {
    const rocker = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 4, 18, 1.0), rw); rocker.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.5); rocker.position.set(sx * 0.24, 0.62, 0); rk.add(rocker);
    box(0.04, 0.42, 0.04, rw, sx * 0.24, 0.24, 0.2, rk); box(0.04, 1.0, 0.04, rw, sx * 0.24, 0.55, -0.22, rk); box(0.04, 0.04, 0.46, rw, sx * 0.24, 0.66, 0, rk);
  }
  box(0.48, 0.03, 0.44, solid(0xc8a870, 0.9), 0, 0.45, 0, rk);   /* a woven seat */
  const back = box(0.48, 0.5, 0.02, solid(0xc8a870, 0.9), 0, 0.8, -0.22, rk); back.rotation.x = -0.12;
  solid1(Q, rk, -3.3, 0.6, 0.6, 0.8, 0.5, 0.2);
  for (const x of [-3.6, 3.6]) {
    const hb = grp(), chain = solid(0x5a5a5a, 0.5, 0.6);
    cyl(0.004, 0.004, 0.7, chain, 0, -0.35, 0, hb, 4);
    const basket = vessel([[0.04, 0], [0.12, 0.04], [0.16, 0.14]], { mat: solid(0x7a5a34, 0.9), wall: 0.01, fill: { y: 0.12, mat: solid(0x3a2a1c, 1) } });
    basket.position.y = -0.86; hb.add(basket);
    const leaf = solid(0x3f7a34, 0.8);
    for (let i = 0; i < 12; i++) { const lf = grp(hb, 0, -0.74, 0); lf.rotation.y = i * 2.39; const pv = grp(lf); pv.rotation.x = 0.4 + rnd() * 0.9; box(0.04, 0.005, 0.32, leaf, 0, 0, 0.16, pv); }   /* the fronds fall over the edge */
    add(Q, hb, x, 2.4, 3.22);
  }
  add(Q, landscape(0.5, 0.38, 1), -1.3, -3.33, 1.7, 0);
  const cal = grp();
  box(0.3, 0.42, 0.006, solid(0xf4f2ec, 0.9), 0, 0, 0, cal);
  box(0.3, 0.16, 0.002, solid(0x2a6a9a, 0.8), 0, 0.12, 0.004, cal);
  add(Q, cal, 1.2, -3.33, 1.6, 0);
  const lamp = grp();
  box(0.12, 0.18, 0.04, solid(0x2a2a2a, 0.5, 0.5), 0, 0, 0.02, lamp);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0xf4ecd0, roughness: 0.3, transparent: true, opacity: 0.8 })); glass.position.set(0, 0.04, 0.12); lamp.add(glass);
  box(0.02, 0.02, 0.1, solid(0x2a2a2a, 0.5, 0.5), 0, 0.15, 0.08, lamp);
  add(Q, lamp, 0.85, -3.33, 2.3, 0);
  /* the front yard: a path from the steps to a gate in a low wall, crotons along it */
  strip(Q, 1.4, 5.2, std(TX.concrete([1, 4], [150, 146, 136]), 0.9), 1.8, 5.6, 0.014);
  const fw = grp(), fwM = buildingMat("plaster", { tint: 0xe8dcc0, repeat: [6, 1] });
  for (const [x0, x1] of [[-6, 1.0], [2.6, 6]]) box(x1 - x0, 0.9, 0.2, fwM, (x0 + x1) / 2, 0.45, 0, fw);
  for (const x of [-6, 1.0, 2.6, 6]) box(0.34, 1.1, 0.34, fwM, x, 0.55, 0, fw);
  const gate = grp(), gi = solid(0x2a2a2a, 0.5, 0.5);
  for (let i = 0; i < 9; i++) box(0.02, 0.9, 0.02, gi, -0.64 + i * 0.16, 0.5, 0, gate);
  for (const y of [0.1, 0.92]) box(1.36, 0.03, 0.02, gi, 0, y, 0, gate);
  gate.position.x = 1.8; fw.add(gate);
  add(Q, fw, 0, 8.2);
  for (const [x, z, sd] of [[0.7, 4.4, 8], [2.9, 4.6, 9], [0.7, 6.4, 10], [2.9, 6.8, 11]]) { const pl = PL.croton(sd); pl.scale.setScalar(0.55); add(Q, pl, x, z); }
  /* the street: houses across the road, a car parked, trees */
  for (const [x, c, s] of [[-12, 0xf0d8b0, 1], [-2, 0xd8e8d8, 2], [8, 0xe8d0d8, 3], [18, 0xd8d8f0, 4]]) {
    const h = grp();
    box(7, 3.2, 6, buildingMat("plaster", { tint: c, repeat: [3, 1] }), 0, 1.6, 0, h);
    const rf = W.hipRoof(7, 6, 1.4, 0.4);
    rf.position.y = 3.2;
    h.add(rf);
    for (const dx of [-1.8, 1.8]) { const j = jalousie(1.2, 1.1, { color: 0xe8e2d0 }); j.position.set(dx, 1.6, -3.02); j.rotation.y = Math.PI; h.add(j); }
    add(Q, h, x, 20, 0, 0);
    h.traverse((o) => (o.userData.far = true));
  }
  const parked = car("corolla2010", { colour: 0x8a9aa8 });
  add(Q, parked, -6, 10.4, 0, Math.PI / 2);
  for (const [x, z, s] of [[-9, 6, 1], [9, 6.5, 2]]) add(Q, F.tree(6, s), x, z);
  add(Q, F.palm(7, 3), 6.5, 7.0);
  /* An educational illustration of the older paper issue. Both leaves use one
     texture so they load together and meet exactly at the fold. */
  const note = grp();
  const paper = new THREE.TextureLoader().load("recap/sangster-specimen.jpg");
  paper.colorSpace = THREE.SRGBColorSpace;
  paper.anisotropy = 4;
  const half = (side) => {
    const geometry = new THREE.PlaneGeometry(0.075, 0.072);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (side > 0 ? 0.5 : 0));
    const leaf = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: paper, roughness: 0.9, side: THREE.DoubleSide }));
    leaf.rotation.x = -Math.PI / 2;
    leaf.position.x = side * 0.0375;
    return leaf;
  };
  const left = half(-1), rightHinge = grp(note, 0, 0, 0), right = half(1);
  note.add(left);
  rightHinge.add(right);
  left.userData.rests = right.userData.rests = true;
  add(Q, dyn(note), -0.2, -1.0, 0.643, 0.3);
  Q.reveal.note100 = (k) => (rightHinge.rotation.z = Math.PI * 0.97 * (1 - span(+k, 0.1, 0.55)));
  Q.reveal.note100(0);
  /* Shanice in her chair */
  person(Q, "shanice", "shanice", -1.15, -1.0, Math.PI / 2, { kind: "sit", seat: { top: 0.45, x: -1.15, z: -1.0, ry: Math.PI / 2 }, clips: ["SitIdle", "SitIdle2"] });
  return Q;
}

export const builders = { office, school, hall, valeroyal, ward, church, today };
