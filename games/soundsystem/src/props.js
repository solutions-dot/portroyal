/* Small things of the sound-system story: what the player carries, what people hold, and the things the story looks at.
   Every one is a reconstruction of a common kind of object; none copies a museum piece. Where no picture of the thing was found
   (a 1950s lane speaker box, a valve amplifier, a 78 label) it is a named stand-in: docs/games/soundsystem.md, "Look sources". */
import * as THREE from "three";
import { cv, std, solid, mesh, box, cyl, plane, grp } from "./gfx.js";
export const WOOD = solid(0x826247),
  WOOD_DARK = solid(0x4a3626, 0.9),
  PAPER = solid(0xe7dcc2),
  IRON = solid(0x2b2d31, 0.6, 0.3),
  BRASS = solid(0xb8963c, 0.35, 0.8),
  SILVER = solid(0xc9c9c2, 0.3, 0.85),
  VINYL = solid(0x15130f, 0.35, 0.1),
  SHELLAC = solid(0x1c1a17, 0.25, 0.15);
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
/* a glass valve (a vacuum tube): a clear bulb over a black base, a warm glow inside when it is alight */
export function valve(lit = false) {
  const g = grp();
  cyl(0.03, 0.03, 0.03, solid(0x1c1a18, 0.5), 0, 0.015, 0, g, 12);
  const glass = new THREE.MeshStandardMaterial({ color: 0xc8d4d0, transparent: true, opacity: 0.35, roughness: 0.1 });
  mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 12), glass, 0, 0.08, 0, g);
  mesh(new THREE.SphereGeometry(0.026, 12, 8), glass, 0, 0.13, 0, g);
  const core = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: lit ? 0xff9a40 : 0x000000, emissiveIntensity: lit ? 1.1 : 0, roughness: 0.4 });
  cyl(0.008, 0.008, 0.08, core, 0, 0.08, 0, g, 6);
  g.userData.core = core;
  return g;
}
/* a home-built valve amplifier: a pressed-steel chassis with four valves standing on top, two knobs on the front, a mains lead.
   A STAND-IN: no photograph of a 1950s Kingston lane amplifier was found; its general shape follows how amplifiers of the time were built. */
export function amp({ lit = false } = {}) {
  const g = grp(),
    chassis = solid(0x7d8080, 0.55, 0.45);
  box(0.46, 0.09, 0.3, chassis, 0, 0.045, 0, g);
  box(0.46, 0.003, 0.3, solid(0x2a2c2c, 0.6, 0.3), 0, 0.0915, 0, g);
  const tubes = [];
  for (const [x, z] of [[-0.15, -0.06], [-0.05, -0.06], [0.05, -0.06], [0.15, -0.06]]) {
    const v = valve(lit);
    v.position.set(x, 0.09, z);
    g.add(v);
    tubes.push(v);
  }
  for (const x of [-0.14, 0.14]) {
    box(0.07, 0.1, 0.07, solid(0x1c1a18, 0.6), x, 0.14, 0.08, g);   /* the two transformers, black cans */
  }
  for (const x of [-0.1, 0.1]) cyl(0.02, 0.02, 0.025, BRASS, x, 0.045, 0.151, g, 10).rotation.x = Math.PI / 2;   /* the knobs on the front */
  g.userData.tubes = tubes;
  g.userData.light = (k) => tubes.forEach((v) => { v.userData.core.emissive.set(k > 0 ? 0xff9a40 : 0x000000); v.userData.core.emissiveIntensity = k * 1.1; });
  return g;
}
/* a lane speaker box: a plywood cabinet, a cloth front with a round hole for the cone, a small horn on top. A STAND-IN: see the note above. */
export function speakerBox(s = 1, name = "") {
  const g = grp();
  box(0.9 * s, 1.1 * s, 0.55 * s, solid(0x7a5a3a, 0.85), 0, 0.55 * s, 0, g);
  box(0.82 * s, 1.0 * s, 0.02 * s, solid(0x4a3a2a, 1), 0, 0.55 * s, 0.285 * s, g);
  cyl(0.26 * s, 0.26 * s, 0.02, solid(0x2a2622, 1), 0, 0.5 * s, 0.3 * s, g, 20).rotation.x = Math.PI / 2;
  cyl(0.08 * s, 0.08 * s, 0.02, solid(0x2a2622, 1), 0, 0.92 * s, 0.3 * s, g, 12).rotation.x = Math.PI / 2;
  if (name) { const nm = label(name, 0.7 * s, 0.17 * s, "#2a1f16", "#f3ecd8", "italic bold"); nm.position.set(0, 0.17 * s, 0.298 * s); g.add(nm); }   /* the name hand-painted on the box front in white script, as on the boxes in the photographs of Reid's, Tom's and Sir Coxson's sounds (sent by the owner, 4 December 2026) */
  return g;
}
/* a shellac disc: black, a paper label in the middle, in a plain paper sleeve beside it */
export function disc(label = "#d9c58a") {
  const g = grp();
  cyl(0.15, 0.15, 0.006, SHELLAC, 0, 0.003, 0, g, 28);
  cyl(0.05, 0.05, 0.007, solid(parseInt(label.slice(1), 16), 0.8), 0, 0.0035, 0, g, 16);
  return g;
}
/* a hand-written label card for a record: a blank paper label with a title written on it, no brand (the invented record, "Yard Light") */
export function blankLabel(text = "YARD LIGHT") {
  return label(text, 0.12, 0.06, "#efe6cf", "#2a2218", "bold");
}
/* what a person holds in the right hand (main.js holdThing): the thing, where its handle is, and how the arm carries it */
export function held(kind) {
  if (kind === "disc") return { obj: dynamic(disc()), handleY: 0.0, scale: 1, lift: 0.4, straighten: 0.4, label: "record" };
  return null;
}
/* a thing the player picks up and carries (steps.js TASKS) */
export function item(id) {
  if (id === "amp") {
    const o = amp();
    o.scale.setScalar(0.95);
    return dynamic(o);
  }
  if (id === "disc") return dynamic(disc());
  const g = grp();
  box(0.2, 0.012, 0.13, PAPER, 0, 0.006, 0, g);
  return dynamic(g);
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

/* a wooden record crate with a turntable on its lid, and records standing in the open end (a 1950s selector's box: the crate carried the discs, the
   deck played them). Sizes in metres. */
export function recordCrate() {
  const g = new THREE.Group(), wood = solid(0x8a6a48, 0.9), dark = solid(0x3a2c20, 0.9), iron = solid(0x2f3234, 0.5, 0.5), steel = solid(0xb8b8b0, 0.3, 0.8);
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  b(0.62, 0.03, 0.42, wood, 0, 0.015, 0); b(0.62, 0.34, 0.025, wood, 0, 0.19, -0.2); b(0.62, 0.22, 0.025, wood, 0, 0.12, 0.2);
  b(0.025, 0.34, 0.42, wood, -0.3, 0.19, 0); b(0.025, 0.34, 0.42, wood, 0.3, 0.19, 0);
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.006, 20), i % 3 ? iron : solid(0x6a1f1a, 0.6)); d.rotation.x = Math.PI / 2; d.position.set(-0.24 + i * 0.06, 0.22, 0.19); g.add(d); }
  b(0.62, 0.03, 0.42, wood, 0, 0.365, 0);   /* the lid */
  b(0.5, 0.05, 0.36, dark, 0, 0.405, 0);   /* the deck */
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.014, 28), iron); pl.position.set(-0.04, 0.44, 0); g.add(pl);
  const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.004, 28), solid(0x151515, 0.4)); rec.position.set(-0.04, 0.45, 0); g.add(rec);
  const cen = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 16), solid(0xd9c58a, 0.7)); cen.position.set(-0.04, 0.453, 0); g.add(cen);
  b(0.012, 0.012, 0.2, steel, 0.19, 0.46, -0.04).rotation.y = 0.5;   /* the arm */
  return g;
}
/* a 1950s microphone on a straight stand: a round iron base, a thin chrome pole, a clip and a ball-grille head */
export function standMic() {
  const g = new THREE.Group(), iron = solid(0x25272a, 0.5, 0.5), chrome = solid(0xc4c4be, 0.25, 0.9), grille = solid(0x9a9a94, 0.35, 0.7);
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.19, 0.21, 0.035, 20), iron, 0.0175);
  add(new THREE.CylinderGeometry(0.014, 0.014, 1.38, 8), chrome, 0.72);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10), iron, 1.4);
  add(new THREE.SphereGeometry(0.058, 16, 12), grille, 1.48);
  add(new THREE.TorusGeometry(0.05, 0.006, 6, 18), chrome, 1.48).rotation.x = Math.PI / 2;
  const cord = add(new THREE.CylinderGeometry(0.004, 0.004, 0.7, 4), iron, 0.01); cord.rotation.z = Math.PI / 2; cord.position.x = 0.4;
  return g;
}
