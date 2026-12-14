/* Small things of Star Ariel, 1949: what the player carries (a bunch of flowers), what people hold, and the things the story looks at (a written
   page and a sheet of paper). Every one is a reconstruction of a common kind of object; none copies a museum piece. */
import * as THREE from "three";
import { writtenPage } from "../../../engine/page.js";
import { T, cv, std, solid, mesh, box, cyl, plane, grp } from "./gfx.js";
export const WOOD = solid(0x826247),
  WOOD_DARK = solid(0x4a3626, 0.9),
  PAPER = solid(0xe7dcc2),
  IRON = solid(0x2b2d31, 0.6, 0.3),
  BRASS = solid(0xb8963c, 0.35, 0.8);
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
/* a written sheet: a heading in an ink hand and lines of writing too small to read (engine/page.js) */
export function sheet(text = "", w = 0.3, d = 0.22) {
  const g = grp();
  box(w, 0.006, d, PAPER, 0, 0.003, 0, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, d * 0.985), new THREE.MeshStandardMaterial({ map: writtenPage(text, { w, d, seed: Math.round(w * 100 + d * 37), rows: text ? null : 0 }), roughness: 0.9 }));
  p.rotation.x = -Math.PI / 2;
  p.position.y = 0.0065;
  g.add(p);
  return dynamic(g);
}
/* a ledger or log book, shut */
export function ledger() {
  const g = grp();
  box(0.3, 0.05, 0.22, solid(0x2c3a50, 0.8), 0, 0.025, 0, g);
  box(0.27, 0.04, 0.2, PAPER, 0.012, 0.025, 0, g);
  return dynamic(g);
}
/* a bunch of flowers wrapped in brown paper and tied with string: a few stems of red hibiscus, yellow and white, round a green leaf collar.
   The player carries it (steps.js TASKS); its handle is the paper at the foot. Lies on its side when set down. */
export function flowers() {
  const g = grp();
  const paper = solid(0xb89a6a, 0.95),
    leaf = solid(0x3f7a3a, 0.8),
    stem = solid(0x4a6a32, 0.9);
  const wrap = cyl(0.07, 0.025, 0.3, paper, 0, 0.15, 0, g, 10);
  wrap.name = "wrap";
  cyl(0.082, 0.082, 0.015, solid(0x6a4a2a, 0.9), 0, 0.12, 0, g, 10);   /* the string */
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const L = box(0.12, 0.012, 0.045, leaf, Math.cos(a) * 0.075, 0.33, Math.sin(a) * 0.075, g);
    L.rotation.y = -a;
    L.rotation.z = 0.5;
  }
  const cols = [0xd03a32, 0xe8b02a, 0xf2eee0, 0xc2417a, 0xd03a32, 0xe8b02a, 0xf2eee0];
  cols.forEach((c, i) => {
    const a = (i / cols.length) * Math.PI * 2 + 0.3;
    const r = i === 0 ? 0 : 0.07;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const st = grp(g, x * 0.7, 0.3, z * 0.7);   /* each stem turns at the wrap's mouth, so the bunch can droop (drooping below) */
    st.name = "stem";
    st.userData.out = [x, z];
    cyl(0.006, 0.006, 0.2, stem, 0, 0.1, 0, st, 4);
    const bloom = mesh(new THREE.SphereGeometry(0.052, 10, 8), solid(c, 0.7), x * 0.3, 0.22 + (i % 2) * 0.02, z * 0.3, st);
    bloom.scale.y = 0.62;
  });
  g.userData.handleY = 0.12;
  return dynamic(g);
}
/* drooping(bunch, k): the flowers wilt in the afternoon heat, k from 0 (fresh) to 1 (heads hanging over the wrap). Mum says "Look. The flowers are
   drooping already." at ten past two (step 30), so from then on the bunch on the bench droops (review, 13 December 2026: they stood fresh). */
export function drooping(g, k = 1) {
  g.traverse((o) => {
    if (o.name !== "stem") return;
    const [x, z] = o.userData.out, a = Math.atan2(z, x) || 0, tilt = (x || z ? 1.95 : 1.3) * k;   /* the heads hang down over the rim of the wrap */
    o.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    for (const c of o.children) {
      if (!c.material || c.geometry?.type !== "SphereGeometry") continue;
      c.userData.fresh ??= c.material.color.clone();   /* the petals fade and brown a little in the heat */
      if (!c.userData.own) { c.material = c.material.clone(); c.userData.own = true; }
      c.material.color.copy(c.userData.fresh).lerp(new THREE.Color(0x8a6a3a), 0.35 * k);
      c.scale.set(1 - 0.15 * k, 0.62 * (1 - 0.25 * k), 1 - 0.15 * k);
    }
  });
}
/* what a person holds in the right hand (main.js holdThing): the thing, where its handle is, and how the arm carries it */
export function held(kind) {
  if (kind === "ledger") return { obj: ledger(), handleY: 0.06, scale: 1, lift: 0.36, straighten: 0.3, label: "ledger" };
  if (kind === "flowers") return { obj: flowers(), handleY: 0.12, scale: 1, lift: 0.36, straighten: 0.5, label: "flowers" };
  return null;
}
/* a thing the player picks up and carries (steps.js TASKS) */
export function item(id) {
  if (id === "flowers") return flowers();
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
/* a printed or typed page: a heading and lines too small to read (engine/page.js) */
export function pageTex(title = "", paper = "#ece0c4") {
  return writtenPage(title, { w: 0.22, d: 0.3, seed: title.length * 7 + 3, paper });
}
void T;
void IRON;
void BRASS;
void WOOD;
