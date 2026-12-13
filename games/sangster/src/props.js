/* Small things of the 1790s: what the player carries, what people hold, and the things the story looks at.
   Every one is a reconstruction of a common kind of object; none copies a museum piece. */
import * as THREE from "three";
import { writtenPage } from "../../../engine/page.js";
import { cv, std, solid, mesh, box, cyl, plane, grp } from "./gfx.js";
import { bucket as tinBucket, lantern as stormLantern } from "./period-props.js";
import { mace as houseMace } from "./office.js";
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
/* a horn lantern with a candle: a tin frame, a warm glow */
export function lantern() {
  return dynamic(stormLantern());
}
/* what a person holds in the right hand (main.js holdThing): the thing, where its handle is, and how the arm carries it */
export function held(kind) {
  if (kind === "lantern") {
    const obj = lantern();
    return { obj, handleY: obj.userData.handleY || 0.32, scale: 1, lift: 0.34, straighten: 0.6, label: "lantern" };
  }
  if (kind === "pail") {
    const obj = pail();
    return { obj, handleY: obj.userData.handleY || 0.49, scale: 0.9, lift: 0.3, straighten: 0.85, label: "pail" };
  }
  if (kind === "staff") return { obj: dynamic(staff()), handleY: 1.0, scale: 1, lift: 0.5, straighten: 0.4, label: "staff" };
  if (kind === "ledger") return { obj: ledger(), handleY: 0.06, scale: 1, lift: 0.36, straighten: 0.3, label: "ledger" };
  if (kind === "mace") {
    /* the House's silver mace carried upright by the Marshal, the crown up (office.js mace lies along x, so it is stood on its foot) */
    const m = houseMace(), g = grp();
    m.rotation.z = Math.PI / 2;
    m.position.y = m.userData.length / 2;
    g.add(m);
    g.userData.worn = true;   /* it is in the Marshal's hand, not resting anywhere (engine/audit-reveal.js) */
    return { obj: dynamic(g), handleY: 0.62, scale: 1, lift: 0.32, straighten: 0.55, label: "mace" };
  }
  if (kind === "rope") {
    /* the end of a drag rope, held at the side by a man drawing the gun carriage (the rope itself runs from the carriage: places2.js) */
    const g = grp();
    cyl(0.022, 0.022, 0.3, solid(0xd8d0b8, 0.9), 0, 0.15, 0, g, 8);
    g.userData.worn = true;
    return { obj: dynamic(g), handleY: 0.22, scale: 1, lift: 0.3, straighten: 0.85, label: "rope" };
  }
  if (kind === "bugle") {
    /* a brass bugle: one wide loop of tube, the bell opening forward, the mouthpiece back; carried by its loop at the bugler's side (no clip plays one) */
    const g = grp(), brass = solid(0xc8a040, 0.3, 0.85);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.009, 6, 20), brass);
    loop.rotation.y = Math.PI / 2; loop.position.y = 0.075; g.add(loop);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.05, 0.13, 12, 1, true), brass);
    bell.rotation.x = Math.PI / 2; bell.position.set(0, 0.15, 0.1); g.add(bell);
    cyl(0.006, 0.006, 0.06, brass, 0, 0.0, -0.04, g, 6).rotation.x = Math.PI / 2;
    g.userData.worn = true;
    return { obj: dynamic(g), handleY: 0.075, scale: 1, lift: 0.3, straighten: 0.8, label: "bugle" };
  }
  return null;
}
/* a thing the player picks up and carries (steps.js TASKS) */
export function item(id) {
  if (id === "speech") {
    /* the Budget speech: a buff Ministry folder tied with pink tape, the typed sheets showing at the edge */
    const g = grp();
    box(0.24, 0.012, 0.32, solid(0xc9a86a, 0.85), 0, 0.006, 0, g);
    for (let i = 0; i < 3; i++) { const sh = box(0.22, 0.004, 0.3, PAPER, 0.004, 0.014 + i * 0.004, 0.003 * i, g); sh.userData.rests = true; }
    const top = box(0.24, 0.006, 0.32, solid(0xd2b276, 0.85), 0, 0.03, 0, g);
    top.userData.rests = true;
    const tape = box(0.012, 0.004, 0.322, solid(0xd48a8a, 0.8), 0.06, 0.035, 0, g);
    tape.userData.rests = true;
    const tag = writtenPage("BUDGET SPEECH 1963", { w: 0.14, d: 0.05, seed: 63, rows: 0 });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.05), new THREE.MeshStandardMaterial({ map: tag, roughness: 0.9 }));
    lab.rotation.x = -Math.PI / 2;
    lab.position.set(-0.03, 0.0335, -0.06);
    lab.userData.rests = true;
    g.add(lab);
    return dynamic(g);
  }
  if (id === "files") {
    /* 1965: three government files in green covers, tied with tape, the top one stamped */
    const g = grp(), cover = [0x4f6a4a, 0x5a7452, 0x46603f];
    for (let i = 0; i < 3; i++) {
      const f = box(0.25, 0.022, 0.33, solid(cover[i], 0.85), 0.006 * (i - 1), 0.011 + i * 0.022, 0.004 * i, g);
      f.rotation.y = (i - 1) * 0.04;
      if (i) f.userData.rests = true;
    }
    const tape = box(0.012, 0.004, 0.335, solid(0xd48a8a, 0.8), 0.07, 0.068, 0.008, g);
    tape.userData.rests = true;
    const tag = writtenPage("PRIME MINISTER'S OFFICE", { w: 0.15, d: 0.05, seed: 65, rows: 0 });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.05), new THREE.MeshStandardMaterial({ map: tag, roughness: 0.9 }));
    lab.rotation.x = -Math.PI / 2;
    lab.position.set(-0.03, 0.0675, -0.07);
    lab.userData.rests = true;
    g.add(lab);
    return dynamic(g);
  }
  if (id === "pail") return pail();
  if (id === "letter" || id === "warrant") return letter();
  if (id === "watch") return dynamic(watch(true));
  if (id === "lantern") return lantern();
  if (id === "pork") {
    const g = grp();
    box(0.2, 0.12, 0.14, solid(0xb86a5a, 0.8), 0, 0.06, 0, g);
    box(0.2, 0.03, 0.14, solid(0xe8d8c0, 0.8), 0, 0.135, 0, g);
    return dynamic(g);
  }
  if (/^sheet/.test(id)) {
    /* one leaf of the shark's papers: damp, with lines of faded ink */
    const g = grp(),
      n = Number(id.slice(5)) || 1;
    box(0.3, 0.006, 0.22, solid(0xd9cfae, 1), 0, 0.003, 0, g);
    for (let i = 0; i < 6; i++) box(0.2 + ((i * n * 7) % 5) * 0.012, 0.001, 0.006, solid(0x5a4a3a, 1), -0.02 + ((i + n) % 3) * 0.008, 0.0068, -0.075 + i * 0.03, g);
    return dynamic(g);
  }
  if (id === "box") {
    /* an officer's small deal box with rope handles, for carrying papers */
    const g = grp();
    box(0.5, 0.26, 0.32, WOOD_DARK, 0, 0.13, 0, g);
    box(0.52, 0.04, 0.34, WOOD, 0, 0.28, 0, g);
    for (const x of [-0.17, 0.17]) box(0.03, 0.27, 0.33, IRON, x, 0.135, 0, g);
    box(0.05, 0.06, 0.01, BRASS, 0, 0.2, 0.165, g);
    return dynamic(g);
  }
  if (id === "stack") {
    /* the shark's papers, dried and gathered: a small stack of stained sheets */
    const g = grp();
    for (let i = 0; i < 4; i++) box(0.27, 0.012, 0.2, solid(0xcabf96, 1), 0, 0.006 + i * 0.012, 0, g).rotation.y = i * 0.1;
    return dynamic(g);
  }
  if (id === "bundle") {
    const g = grp();
    for (let i = 0; i < 4; i++) box(0.26 - i * 0.01, 0.012, 0.19, solid(0xd9cfae, 1), 0, 0.006 + i * 0.012, 0, g).rotation.y = i * 0.08;
    box(0.012, 0.055, 0.2, solid(0x7a5a3c, 1), 0, 0.028, 0, g);
    return dynamic(g);
  }
  if (id === "stone") {
    const g = grp();
    mesh(new THREE.IcosahedronGeometry(0.11, 0), solid(0xa8a294, 1, 0, { flatShading: true }), 0, 0.08, 0, g).scale.y = 0.7;
    return dynamic(g);
  }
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
