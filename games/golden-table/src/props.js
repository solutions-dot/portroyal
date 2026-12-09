/* Small things of the Golden Table: what the player carries (a yoke, a lantern, an old book), what people hold, and the things the story looks at.
   Every one is a reconstruction of a common kind of object; none copies a museum piece. */
import * as THREE from "three";
import { writtenPage } from "../../../engine/page.js";
import { T, cv, std, solid, mesh, box, cyl, plane, grp } from "./gfx.js";
import { bucket as tinBucket } from "./period-props.js";
import { firePool } from "../../../engine/flame.js";
export const WOOD = solid(0x826247),
  WOOD_DARK = solid(0x4a3626, 0.9),
  PAPER = solid(0xe7dcc2),
  IRON = solid(0x2b2d31, 0.6, 0.3),
  BRASS = solid(0xb8963c, 0.35, 0.8),
  SILVER = solid(0xc9c9c2, 0.3, 0.85);
/* something that moves or is switched on and off: kept out of the place's merged scenery */
export function dynamic(o) {
  o.traverse((n) => (n.userData.noBatch = true));
  return o;
}
export function label(text, w = 2, h = 0.4, bg = "#e7dcc2", fg = "#2b2620", font = "bold") {
  const tex = cv(768, Math.max(64, Math.round((768 * h) / w)), (x, W, H) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, W, H);
    x.fillStyle = fg;
    x.font = font + " " + Math.round(H * 0.5) + "px Georgia, serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, W / 2, H / 2, W * 0.92);
  });
  return plane(w, h, std(tex));
}
export function table(w = 2, d = 1, h = 0.8, m = WOOD_DARK) {
  const g = grp();
  for (const x of [-w * 0.42, w * 0.42]) for (const z of [-d * 0.38, d * 0.38]) box(0.08, h, 0.08, m, x, h / 2, z, g);
  box(w, 0.06, d, m, 0, h, 0, g);
  return g;
}
/* a folded letter with a red wax seal */
export function letter() {
  const g = grp();
  box(0.2, 0.012, 0.13, PAPER, 0, 0.006, 0, g);
  cyl(0.018, 0.018, 0.006, solid(0x9a1f1a, 0.5), 0, 0.015, 0, g, 10);
  return dynamic(g);
}
/* a written sheet: a few lines of ink, and a title that can be read close up */
export function sheet(text = "", w = 0.3, d = 0.22) {
  const g = grp();
  box(w, 0.006, d, PAPER, 0, 0.003, 0, g);
  /* the face of the sheet: old paper, the heading in an ink hand and lines of writing too small to read (engine/page.js) */
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, d * 0.985), new THREE.MeshStandardMaterial({ map: writtenPage(text, { w, d, seed: Math.round(w * 100 + d * 37), rows: text ? null : 0 }), roughness: 0.95 }));
  p.rotation.x = -Math.PI / 2;
  p.position.y = 0.0065;
  g.add(p);
  return dynamic(g);
}
/* a wooden pail with iron hoops and a rope handle, water near the top */
export function pail() {
  const g = tinBucket(0x8a6a48);
  g.traverse((o) => {
    if (o.isMesh && o.material.metalness > 0.3 && o.material.color.getHex() === 0x8a6a48) o.material = solid(0x8a6a48, 0.9);
  });
  return dynamic(g);
}
/* a pocket watch: a round silver or gold case, a pale face, a short chain */
export function watch(gold = false) {
  const g = grp(),
    m = gold ? BRASS : SILVER;
  cyl(0.025, 0.025, 0.012, m, 0, 0.006, 0, g, 14);
  cyl(0.02, 0.02, 0.002, solid(0xf2ecdc, 0.4), 0, 0.013, 0, g, 12);
  cyl(0.005, 0.005, 0.012, m, 0, 0.006, -0.03, g, 6);
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.006, 0.0018, 4, 8), m, 0.004 * (i % 2), 0.003, -0.042 - i * 0.011, g).rotation.x = Math.PI / 2;
  return g;
}
/* a long gun of the time: a flintlock musket, plain */
export function musket() {
  const g = grp();
  box(0.05, 0.11, 0.36, WOOD_DARK, 0, 0, -0.18, g).rotation.x = 0.16;
  box(0.045, 0.055, 0.74, WOOD_DARK, 0, 0.03, 0.26, g);
  const b = cyl(0.012, 0.014, 1.0, IRON, 0, 0.065, 0.5, g, 8);
  b.rotation.x = Math.PI / 2;
  box(0.03, 0.05, 0.07, IRON, 0.03, 0.07, 0.02, g);
  return g;
}
/* a walking staff */
export function staff() {
  const g = grp();
  cyl(0.016, 0.02, 1.35, WOOD, 0, 0.675, 0, g, 6);
  return g;
}
export function ledger() {
  const g = grp();
  box(0.3, 0.05, 0.22, solid(0x4a2f24, 0.8), 0, 0.025, 0, g);
  box(0.27, 0.04, 0.2, PAPER, 0.012, 0.025, 0, g);
  return dynamic(g);
}
/* a hurricane lamp of today: a tin oil font, a glass chimney in a wire guard, a bail handle. Its flame throws a small warm pool of light (engine/flame.js). */
export function lantern() {
  const g = grp(),
    tin = solid(0x9a3a2a, 0.5, 0.4),
    wire = solid(0x2a2a2a, 0.5, 0.6);
  cyl(0.085, 0.095, 0.08, tin, 0, 0.04, 0, g, 14);
  cyl(0.05, 0.08, 0.03, tin, 0, 0.095, 0, g, 14);
  /* a clear globe with a small flame inside: the glass only catches the flame's colour, so the lantern reads as a lantern, not a ball of light (owner, 9 December 2026: "light looks like its on a rock") */
  const glass = new THREE.MeshStandardMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.22, roughness: 0.05, emissive: 0xffa040, emissiveIntensity: 0.18, depthWrite: false });
  mesh(new THREE.SphereGeometry(0.06, 12, 10), glass, 0, 0.17, 0, g).scale.y = 1.4;
  const flame = mesh(new THREE.ConeGeometry(0.014, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xffc860 }), 0, 0.16, 0, g);
  flame.userData.noAudit = true;
  cyl(0.004, 0.004, 0.025, wire, 0, 0.125, 0, g, 5);   /* the wick holder under the flame */
  for (const a of [0, 1.57, 3.14, 4.71]) box(0.006, 0.17, 0.006, wire, Math.cos(a) * 0.07, 0.18, Math.sin(a) * 0.07, g);
  cyl(0.06, 0.07, 0.03, tin, 0, 0.28, 0, g, 12);
  const bail = mesh(new THREE.TorusGeometry(0.08, 0.004, 4, 16, Math.PI), wire, 0, 0.29, 0, g);
  void bail;
  g.userData.handleY = 0.36;
  firePool(g, { intensity: 2.4, distance: 8, colour: 0xffa850, y: 0.17, decay: 1.5 });
  return dynamic(g);
}
/* an ox yoke: a bar of hardwood shaped to sit on two necks, with an iron ring in the middle for the chain and two bent bows of wood under it */
export function yoke(seat = 0.6) {   /* seat: half the distance between the two necks: a pair stands 1.2 m apart */
  /* an ox yoke as it is made by hand (owner, 9 December 2026, of a box with two rings under it: "doesnt look properly formed"): one beam of hardwood,
     arched along its top and carved out underneath into two neck seats; for each ox a bow of bent wood whose two ends pass up through holes in the beam
     and are pinned above it; an iron staple and ring in the middle for the chain. The beam's bottom ends sit at y 0; the bows hang to about y -0.33. */
  const g = grp(),
    wood = std(T.plank([128, 94, 60], 1, [1, 1]), 0.8),
    bent = solid(0x8a6a44, 0.85),
    sh = new THREE.Shape();
  const L = seat + 0.34, r = 0.22, bw = 0.29;   /* r: the neck hollow; bw: half the width of a bow, clear of an ox neck */
  sh.moveTo(-L, 0.02);
  sh.lineTo(-L, 0.1);
  sh.quadraticCurveTo(-L / 2, 0.17, 0, 0.15);   /* the top, arched, a little lower in the middle where the ring hangs */
  sh.quadraticCurveTo(L / 2, 0.17, L, 0.1);
  sh.lineTo(L, 0.02);
  for (const cx of [seat, -seat]) {   /* the bottom, right to left: a flat, then the hollow for the neck */
    sh.lineTo(cx + r, 0.0);
    sh.quadraticCurveTo(cx, -0.0 + 0.11, cx - r, 0.0);
  }
  sh.lineTo(-L, 0.02);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 10 });
  geo.translate(0, 0, -0.055);
  mesh(geo, wood, 0, 0, 0, g);
  for (const cx of [-seat, seat]) {   /* the bow: a U of bent wood, its ends through the beam, a peg through each end above it */
    const pts = [];
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI, x = cx + Math.cos(a) * bw, y = i === 0 || i === 16 ? 0.19 : 0.06 - Math.sin(a) * 0.52; pts.push(new THREE.Vector3(x, Math.min(0.19, y), 0)); }
    pts[1].y = 0.0; pts[15].y = 0.0;
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.018, 7), bent, 0, 0, 0, g);
    for (const s of [-1, 1]) { const peg = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), bent, cx + s * bw, 0.17, 0, g); peg.rotation.x = Math.PI / 2; }
  }
  const staple = mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 12, Math.PI), IRON, 0, 0.0, 0, g);   /* the iron staple under the middle, and the ring through it */
  staple.rotation.z = Math.PI;
  const ring = mesh(new THREE.TorusGeometry(0.055, 0.011, 6, 16), IRON, 0, -0.06, 0, g);
  ring.rotation.y = Math.PI / 2;
  return dynamic(g);
}
/* an old cloth-bound book: dark green cloth, a gilt title on the spine and cover, cream pages */
export function book() {
  const g = grp();
  const cover = cv(256, 192, (x, W, H) => {
    x.fillStyle = "#2f4a36"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#c9a54a"; x.lineWidth = 4; x.strokeRect(12, 12, W - 24, H - 24);
    x.fillStyle = "#d8b45a"; x.font = "bold 26px Georgia, serif"; x.textAlign = "center";
    x.fillText("BLACK ROADWAYS", W / 2, H / 2 - 6); x.font = "18px Georgia, serif"; x.fillText("BECKWITH", W / 2, H / 2 + 26);
  });
  box(0.24, 0.045, 0.17, solid(0x2f4a36, 0.9), 0, 0.0225, 0, g);
  box(0.228, 0.037, 0.16, PAPER, 0.006, 0.0225, 0, g);
  const top = plane(0.236, 0.166, std(cover, 0.85), 0, 0.0457, 0, g);
  top.rotation.x = -Math.PI / 2;
  return dynamic(g);
}
/* a cattle man's stick, and a canoe paddle */
export function paddle() {
  const g = grp();
  cyl(0.018, 0.02, 1.0, WOOD, 0, 0.5, 0, g, 6);
  box(0.16, 0.42, 0.025, WOOD, 0, -0.2, 0, g);
  return g;
}
/* what a person holds in the right hand (main.js holdThing): the thing, where its handle is, and how the arm carries it */
export function held(kind) {
  if (kind === "lantern") {
    const obj = lantern();
    return { obj, handleY: obj.userData.handleY || 0.36, scale: 1, lift: 0.34, straighten: 0.6, label: "lantern" };
  }
  if (kind === "stick") return { obj: dynamic(staff()), handleY: 1.0, scale: 1, lift: 0.5, straighten: 0.4, label: "stick" };
  if (kind === "paddle") return { obj: dynamic(paddle()), handleY: 0.8, scale: 1, lift: 0.45, straighten: 0.4, label: "paddle" };
  if (kind === "ledger") return { obj: ledger(), handleY: 0.06, scale: 1, lift: 0.36, straighten: 0.3, label: "ledger" };
  return null;
}
/* a thing the player picks up and carries (steps.js TASKS) */
export function item(id) {
  if (id === "lantern") return lantern();
  if (id === "yoke") return yoke();
  if (id === "book") return book();
  return sheet("");
}
let shadow;
export function shadowTexture() {
  return (
    shadow ||
    (shadow = cv(64, 64, (x) => {
      const a = x.createRadialGradient(32, 32, 2, 32, 32, 31);
      a.addColorStop(0, "rgba(25,29,25,.6)");
      a.addColorStop(1, "rgba(25,29,25,0)");
      x.fillStyle = a;
      x.fillRect(0, 0, 64, 64);
    }))
  );
}
/* an old printed page: a heading and lines of type too small to read (engine/page.js) */
export function pageTex(title = "", paper = "#ece0c4") {
  return writtenPage(title, { w: 0.22, d: 0.3, seed: title.length * 7 + 3, paper });
}
