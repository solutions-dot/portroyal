/* The furniture and machines of a Kingston government office in 1963, and of the chamber of Gordon House.
   Sources (docs/games/sangster.md, "Places, clothes and the record"): the Lagomarsino Numeria mechanical calculator was common in Jamaican offices in the
   1960s (Gleaner, 1 June 2025); Sangster's own desk had a fountain pen, a pen set and a pad (JIS fact sheet portrait). The chamber: NLJ items 584 and 1966
   (desks with pale or dark tops and light fronts, a long curved desk with a raised edge, chairs with tubular arms, panelling) and the mace (JIS: silver,
   5 ft 6 in, 1787). Typewriter, telephone, filing cabinet and fan are general 1960s pictures, not copies of one known object.
   Every piece is one group with its own parts inside it (owner rule 8), and anything resting on another part of the same piece is marked rests. */
import * as THREE from "three";
import { cv, solid, box, cyl, plane, grp } from "./gfx.js";

const MAHOG = 0x5a2f1e, MAHOG_D = 0x40200f, BRASS = 0xb8963c;
const rests = (o) => ((o.userData.rests = true), o);
const restAll = (g) => (g.traverse((o) => o.isMesh && (o.userData.rests = true)), g);

/* a canvas label on a thin card */
export function card(text, w, h, { bg = "#efe6cf", fg = "#25211b", font = "bold", px = 64 } = {}) {
  const t = cv(512, Math.round((512 * h) / w), (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
    const lines = String(text).split("\n");
    let size = px;
    x.font = `${font} ${size}px Georgia, serif`;
    while (size > 12 && lines.some((l) => x.measureText(l).width > W * 0.9)) { size -= 2; x.font = `${font} ${size}px Georgia, serif`; }
    lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
}

/* a pedestal desk: a top 0.76 high, two pedestals of drawers with brass pulls, a modesty panel. Returns the group; g.userData.top is the top's height */
export function pedestalDesk(w = 1.5, d = 0.8, { wood = MAHOG, leather = 0x2f4a36 } = {}) {
  const g = grp(), m = solid(wood, 0.55), dk = solid(MAHOG_D, 0.6), br = solid(BRASS, 0.35, 0.7), top = 0.76;
  box(w, 0.04, d, m, 0, top - 0.02, 0, g);
  if (leather) rests(box(w - 0.24, 0.004, d - 0.2, solid(leather, 0.7), 0, top + 0.002, 0.02, g));
  for (const s of [-1, 1]) {
    const px = s * (w / 2 - 0.22);
    box(0.42, top - 0.06, d - 0.04, m, px, (top - 0.04) / 2, 0, g);
    for (let k = 0; k < 3; k++) {
      const y = 0.14 + k * 0.2;
      box(0.38, 0.17, 0.01, dk, px, y, d / 2 - 0.015, g);
      box(0.08, 0.012, 0.02, br, px, y + 0.03, d / 2, g);
    }
  }
  box(w - 0.88, 0.42, 0.02, m, 0, top - 0.27, -d / 2 + 0.06, g);   /* the modesty panel at the back */
  box(w - 0.88, 0.06, d - 0.06, m, 0, top - 0.07, 0, g);   /* the middle drawer, shallow as on a real pedestal desk, so a sitter's hands in the lap pass under it (?test=audit, reach) */
  box(0.12, 0.012, 0.02, br, 0, top - 0.07, d / 2 - 0.02, g);
  g.userData.top = top;
  return g;
}
/* a plain clerk's desk: a top, square legs, one drawer (the long room has rows of these) */
export function clerkDesk(w = 1.2, d = 0.7, wood = 0x7a5232, top = 0.76) {   /* top: 0.69 for a typist's desk, lower so the keys sit at her hands */
  const g = grp(), m = solid(wood, 0.6);
  box(w, 0.035, d, m, 0, top - 0.0175, 0, g);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.045, top - 0.035, 0.045, m, x * (w / 2 - 0.04), (top - 0.035) / 2, z * (d / 2 - 0.04), g);
  box(w - 0.12, 0.1, d - 0.1, m, 0, top - 0.09, 0, g);
  box(0.1, 0.012, 0.015, solid(BRASS, 0.35, 0.7), 0, top - 0.09, d / 2 - 0.045, g);
  g.userData.top = top;
  return g;
}
/* a wooden office chair with arms on a swivel post and four splayed feet (seat 0.46). Faces +z */
export function swivelChair(wood = MAHOG) {
  const g = grp(), m = solid(wood, 0.6), iron = solid(0x2a2a2c, 0.5, 0.6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, f = box(0.3, 0.03, 0.04, iron, Math.cos(a) * 0.14, 0.03, Math.sin(a) * 0.14, g);
    f.rotation.y = -a;
  }
  cyl(0.025, 0.025, 0.33, iron, 0, 0.2, 0, g, 10);   /* the screw column */
  box(0.2, 0.025, 0.2, iron, 0, 0.385, 0, g);   /* the iron plate under the seat */
  box(0.46, 0.04, 0.44, m, 0, 0.415, 0, g);   /* the seat frame */
  const pad = rests(box(0.4, 0.025, 0.38, solid(0x5a3424, 0.75), 0, 0.447, 0.01, g));   /* a leather pad on the seat (the seat top is 0.46) */
  /* the back: two posts from the seat frame up past the back, a rail under and over it, and the back itself bowed a little to the body */
  for (const s of [-1, 1]) box(0.04, 0.5, 0.04, m, s * 0.2, 0.64, -0.2, g);
  box(0.4, 0.04, 0.035, m, 0, 0.52, -0.2, g);
  box(0.44, 0.05, 0.04, m, 0, 0.88, -0.2, g);
  for (let i = 0; i < 5; i++) { const x = -0.16 + i * 0.08, b = box(0.08, 0.3, 0.025, m, x, 0.7, -0.2 + Math.abs(x) * 0.12, g); b.rotation.y = -x * 0.6; }   /* five staves make the bowed back */
  /* the arms: a front post, the arm rest running back into the back post */
  for (const s of [-1, 1]) { box(0.04, 0.22, 0.04, m, s * 0.21, 0.545, 0.14, g); box(0.05, 0.03, 0.4, m, s * 0.21, 0.67, -0.03, g); }
  g.userData.seat = 0.46;
  return g;
}
/* a steel filing cabinet, four drawers, civil-service green */
export function filingCabinet(c = 0x6e7a6a) {
  const g = grp(), m = solid(c, 0.5, 0.35), h = 1.32;
  box(0.46, h, 0.62, m, 0, h / 2, 0, g);
  for (let k = 0; k < 4; k++) {
    const y = 0.2 + k * 0.31;
    box(0.42, 0.28, 0.01, solid(0x7e8a7a, 0.45, 0.35), 0, y, 0.315, g);
    box(0.12, 0.02, 0.025, solid(0xb8b8b0, 0.3, 0.8), 0, y + 0.06, 0.325, g);
    rests(box(0.08, 0.035, 0.004, solid(0xefe6cf, 0.9), 0, y + 0.1, 0.322, g));   /* the card label */
  }
  return g;
}
/* a manual office typewriter (a general 1960s picture): body, three banks of keys, the carriage and its roller, a sheet of paper and the return lever.
   g.userData.paper is the sheet (it can rise as a line is typed); g.userData.carriage slides along x */
export function typewriter() {
  const g = grp(), body = solid(0x3a3d40, 0.45, 0.3), key = solid(0x1c1c1e, 0.5), cap = solid(0xe8e2d2, 0.6);
  /* the banks of keys stand low, as a real machine's do (about 5 to 8 cm off the desk): at 0.1 m up they stood so high that a typist's fingertips sank up to
     4 cm into the caps (owner, 17 December 2026: "analyse the fingers of the typist"). The body under them is lower to match */
  const KY = 0.072;
  box(0.42, 0.065, 0.3, body, 0, 0.0325, 0.02, g);
  const front = box(0.42, 0.026, 0.12, body, 0, 0.052, 0.17, g); front.rotation.x = 0.35;   /* the key deck is a thin plate, as a real machine's is (open underneath): 5 cm thick, a typist's resting fingers lay 3 cm inside it while she talked (the reach audit) */
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11 - (r === 3 ? 1 : 0); c++) {
    const k = cyl(0.011, 0.011, 0.012, cap, -0.15 + c * 0.03 + r * 0.008, KY + r * 0.012, 0.21 - r * 0.028, g, 10);
    k.rotation.x = 0.35;
    cyl(0.003, 0.003, 0.03, key, k.position.x, k.position.y - 0.018, k.position.z, g, 4);
  }
  box(0.22, 0.016, 0.03, cap, 0, KY - 0.01, 0.245, g);   /* the space bar */
  const car = grp(g, 0, 0.12, -0.06);
  box(0.52, 0.035, 0.1, body, 0, 0, 0, car);
  const roll = cyl(0.026, 0.026, 0.48, solid(0x111113, 0.6), 0, 0.035, 0.0, car, 16); roll.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const kb = cyl(0.03, 0.03, 0.02, body, s * 0.255, 0.035, 0, car, 16); kb.rotation.z = Math.PI / 2; }
  const lever = box(0.12, 0.012, 0.012, solid(0xb8b8b0, 0.3, 0.8), -0.3, 0.06, 0.02, car); lever.rotation.z = 0.4;
  const paper = rests(box(0.21, 0.28, 0.002, solid(0xf6f2e6, 0.9), 0, 0.17, -0.053, car));   /* behind the roller, as a sheet feeds round it */ paper.rotation.x = -0.18;
  /* the typed lines on the sheet, on its face towards the typist (the keys side, +z). Each row is a fixed run of letter marks; type(n, c) shows n
     whole rows and c marks of the next, and feed(s) shows the top s of the sheet above the roller (the rest is round the roller, out of sight) */
  const ROWS = [];
  for (let r = 0; r < 18; r++) { const row = []; let px = 14; const end = r % 6 === 5 ? 90 : 176; while (px < end) { const w = 3 + ((r * 7 + px) % 9); row.push([px, w]); px += w + 3; } ROWS.push(row); }
  const sheet = cv(192, 256, () => {});
  const draw = (n, c) => {
    const x = sheet.image.getContext("2d"), W = 192, H = 256;
    x.fillStyle = "#f6f2e6"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#2a2a2c";
    for (let r = 0; r < Math.min(18, n + 1); r++) ROWS[r].slice(0, r < n ? 99 : c).forEach(([px, w]) => x.fillRect(px, 18 + r * 12, w, 4));
    sheet.needsUpdate = true;
  };
  draw(18, 0);
  const typed = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.24), new THREE.MeshStandardMaterial({ roughness: 0.9, map: sheet }));
  typed.position.set(0, 0.0, 0.0012);
  rests(typed);
  paper.add(typed);
  let shown = "";
  g.userData.rows = ROWS.map((r) => r.length);
  g.userData.type = (n, c) => { const k = n + ":" + c; if (k !== shown) { shown = k; draw(n, c); } };
  /* a row r sits (18 + 12 r) / 256 of the 0.24 m print area below its top; the print area starts 0.02 s below the sheet's top edge */
  g.userData.rowFeed = (r) => Math.min(1, (0.03 + (18 + 12 * r) * 0.0009375) / 0.26);
  g.userData.feed = (s) => {
    paper.scale.y = s;
    paper.position.y = 0.035 + 0.14 * s;   /* the sheet's foot stays at the roller's middle */
    sheet.repeat.y = s; sheet.offset.y = 1 - s;
  };
  g.userData.paper = paper;
  g.userData.carriage = car;
  return g;
}
/* the adding machine: a Lagomarsino Numeria style hand-cranked calculator (Gleaner, 1 June 2025). Columns of keys, a window of number wheels on top, the crank at the right.
   g.userData.crank turns about x; g.userData.show(text) writes the total into the window */
export function addingMachine() {
  const g = grp(), body = solid(0x2f3a34, 0.4, 0.25), trim = solid(0xb8b8b0, 0.3, 0.8);
  box(0.3, 0.16, 0.36, body, 0, 0.08, 0, g);
  const slope = box(0.3, 0.02, 0.24, body, 0, 0.165, 0.06, g); slope.rotation.x = 0.28;
  const cols = 8, rows = 9, keys = [];
  const hue = (c) => (c < 2 ? 0xd8b24a : c < 4 ? 0xc8d0c8 : 0xe8e2d2);   /* pence, shillings, pounds: the £ s d columns painted apart */
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const k = box(0.022, 0.01, 0.018, solid(hue(c), 0.6), 0.1 - c * 0.029, 0.17 + r * 0.0062, 0.16 - r * 0.021, g);
    k.rotation.x = 0.28; k.userData.y0 = k.position.y; keys.push(k);
  }
  /* the window of number wheels */
  const tex = { c: null, t: null };
  const draw = (text) => {
    tex.t = tex.t || cv(256, 48, () => {});
    const x = tex.t.image.getContext("2d"), W = 256, H = 48;
    x.fillStyle = "#11140f"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff6dc"; x.font = "bold 38px monospace"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(text, W / 2, H / 2 + 2);
    tex.t.needsUpdate = true;
  };
  draw("£   0 . 0 . 0");
  const win = rests(new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.048), new THREE.MeshBasicMaterial({ map: tex.t, toneMapped: false })));
  /* the register: a raised housing that sits on the back of the machine body, its window of number wheels on its front, facing the user */
  box(0.3, 0.12, 0.12, body, 0, 0.22, -0.12, g);   /* spans y 0.16 to 0.28, z -0.18 to -0.06: it rests on the body top */
  box(0.27, 0.06, 0.004, trim, 0, 0.24, -0.0595, g);   /* the bright frame round the window */
  win.position.set(0, 0.24, -0.057); g.add(win);
  box(0.3, 0.012, 0.02, trim, 0, 0.276, -0.06, g);   /* a hood over the window */
  /* the crank on the right side */
  const crank = grp(g, 0.17, 0.09, 0.0);
  cyl(0.02, 0.02, 0.03, trim, 0, 0, 0, crank, 12).rotation.z = Math.PI / 2;
  box(0.012, 0.14, 0.02, trim, 0.02, 0.06, 0, crank);
  const knob = cyl(0.014, 0.014, 0.05, solid(0x1c1c1e, 0.5), 0.045, 0.13, 0, crank, 10); knob.rotation.z = Math.PI / 2;
  g.userData.crank = crank;
  g.userData.show = draw;
  g.userData.keys = keys;   /* column by column, nine rows each */
  return g;
}
/* a black desk telephone with a rotary dial */
export function telephone() {
  const g = grp(), bk = solid(0x111113, 0.35, 0.1);
  box(0.16, 0.07, 0.2, bk, 0, 0.035, 0, g);
  const dial = cyl(0.045, 0.045, 0.01, solid(0xd8d0bc, 0.6), 0, 0.072, 0.05, g, 20); dial.rotation.x = -0.35;
  const hs = grp(g, 0, 0.1, -0.02);
  box(0.2, 0.025, 0.04, bk, 0, 0, 0, hs);
  for (const s of [-1, 1]) cyl(0.025, 0.02, 0.04, bk, s * 0.09, -0.02, 0, hs, 12);
  for (const s of [-1, 1]) box(0.02, 0.03, 0.02, bk, s * 0.07, 0.075, -0.02, g);
  return g;
}
/* a pair of wire trays, IN and OUT, with buff folders in them */
export function trays() {
  const g = grp(), wire = solid(0x8a8a84, 0.4, 0.6);
  for (const [y, n] of [[0, 3], [0.1, 1]]) {
    box(0.27, 0.005, 0.34, wire, 0, y + 0.0025, 0, g);
    for (const s of [-1, 1]) box(0.005, 0.06, 0.34, wire, s * 0.135, y + 0.03, 0, g);
    for (const s of [-1, 1]) box(0.27, 0.06, 0.005, wire, 0, y + 0.03, s * 0.17, g);
    for (let i = 0; i < n; i++) rests(box(0.24, 0.008, 0.31, solid(0xd8c08a, 0.85), 0, y + 0.009 + i * 0.009, 0, g));
  }
  for (const s of [-1, 1]) for (const z of [-1, 1]) box(0.008, 0.1, 0.008, wire, s * 0.13, 0.05, z * 0.16, g);
  return g;
}
/* a stack of buff government folders tied with pink tape */
export function folders(n = 4, seed = 1) {
  const g = grp();
  for (let i = 0; i < n; i++) {
    const f = box(0.24, 0.012, 0.32, solid(i % 2 ? 0xd8c08a : 0xcdb27a, 0.85), Math.sin(seed + i) * 0.01, 0.006 + i * 0.012, Math.cos(seed * 2 + i) * 0.008, g);
    if (i) rests(f);
  }
  rests(box(0.02, n * 0.012 + 0.002, 0.322, solid(0xd88a8a, 0.8), 0.06, (n * 0.012) / 2, 0, g));
  return g;
}
/* Sangster's desk things (JIS fact sheet portrait): a desk pen set on a stand, and a writing pad with a fountain pen */
export function penSet() {
  const g = grp(), base = solid(0x2a1a12, 0.4);
  box(0.2, 0.025, 0.1, base, 0, 0.0125, 0, g);
  for (const s of [-1, 1]) {
    rests(cyl(0.012, 0.016, 0.03, solid(0x1c1c1e, 0.3, 0.4), s * 0.05, 0.04, 0, g, 10));
    const pen = rests(cyl(0.005, 0.004, 0.15, solid(0x111113, 0.3, 0.3), s * 0.05, 0.1, -0.02, g, 8)); pen.rotation.x = -0.35;
  }
  return g;
}
export function pad() {
  const g = grp();
  box(0.3, 0.008, 0.22, solid(0x3a5a44, 0.8), 0, 0.004, 0, g);
  rests(box(0.21, 0.004, 0.28, solid(0xf2ecdc, 0.9), 0.02, 0.01, 0, g)).rotation.y = 0.05;
  const pen = rests(cyl(0.006, 0.006, 0.14, solid(0x16161a, 0.3, 0.4), 0.06, 0.018, 0.04, g, 8)); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.6;
  return g;
}
/* a ceiling fan: rod, motor and four wooden blades. g.userData.spin is the part that turns (a ticker turns it) */
export function ceilingFan(drop = 0.5) {
  const g = grp(), iron = solid(0x3a3a38, 0.5, 0.5);
  cyl(0.015, 0.015, drop, iron, 0, -drop / 2, 0, g, 8);
  cyl(0.11, 0.09, 0.12, iron, 0, -drop - 0.06, 0, g, 16);
  const spin = grp(g, 0, -drop - 0.1, 0);
  for (let i = 0; i < 4; i++) { const b = box(0.62, 0.008, 0.12, solid(0x5e3e26, 0.6), 0.38, 0, 0, grp(spin)); b.parent.rotation.y = (i * Math.PI) / 2; b.rotation.x = 0.12; }
  g.userData.spin = spin;
  return g;
}
/* glass louvre windows in a steel frame (a general 1960s Kingston office window). Built facing +z on the wall's inner face */
export function louvreWindow(w = 1.1, h = 1.3, light = 0xdfe6e2) {
  const g = grp(), steel = solid(0x6a6e6a, 0.5, 0.4);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: light, toneMapped: false }));
  sky.position.z = -0.03; g.add(sky);
  for (const [bw, bh, x, y] of [[w, 0.05, 0, h / 2 - 0.025], [w, 0.05, 0, -h / 2 + 0.025], [0.05, h - 0.1, -w / 2 + 0.025, 0], [0.05, h - 0.1, w / 2 - 0.025, 0], [0.03, h - 0.1, 0, 0]])   /* the frame sits inside the wall opening */ box(bw, bh, 0.05, steel, x, y, 0, g);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfd2d0, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45 });
  const n = Math.floor(h / 0.1);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const l = box(w / 2 - 0.04, 0.095, 0.004, glass, s * (w / 4), -h / 2 + 0.06 + i * (h - 0.08) / (n - 1), 0, g);
    l.rotation.x = -0.6;
  }
  return g;
}
/* a wall calendar for April 1963 (1 April 1963 was a Monday) */
export function calendar1963() {
  const t = cv(200, 280, (x, W, H) => {
    x.fillStyle = "#f2ecdc"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#7a1f1a"; x.fillRect(0, 0, W, 56);
    x.fillStyle = "#f2ecdc"; x.font = "bold 30px Georgia"; x.textAlign = "center"; x.fillText("APRIL 1963", W / 2, 38);
    x.fillStyle = "#25211b"; x.font = "bold 15px Georgia";
    "MTWTFSS".split("").forEach((d, i) => x.fillText(d, 20 + i * 27, 80));
    x.font = "16px Georgia";
    for (let d = 1; d <= 30; d++) { const i = d - 1, c = i % 7, r = Math.floor(i / 7); x.fillStyle = d === 10 ? "#7a1f1a" : "#25211b"; x.fillText(String(d), 20 + c * 27, 110 + r * 32); }
    x.strokeStyle = "#7a1f1a"; x.lineWidth = 3; x.beginPath(); x.arc(20 + 2 * 27, 105 + 32, 13, 0, Math.PI * 2); x.stroke();   /* Budget Day ringed */
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
}
/* a hat stand with a man's hat on it */
export function hatStand() {
  const g = grp(), m = solid(MAHOG, 0.55);
  cyl(0.02, 0.025, 1.75, m, 0, 0.875, 0, g, 10);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const f = box(0.34, 0.03, 0.04, m, Math.cos(a) * 0.15, 0.02, Math.sin(a) * 0.15, g); f.rotation.y = -a; }
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; const h = cyl(0.01, 0.01, 0.16, m, Math.cos(a) * 0.06, 1.66, Math.sin(a) * 0.06, g, 6); h.rotation.z = Math.cos(a) * 0.8; h.rotation.x = -Math.sin(a) * 0.8; }
  const hat = grp(g, 0, 1.76, 0); restAll(hat);
  rests(cyl(0.16, 0.16, 0.01, solid(0x6a6458, 0.8), 0, 0, 0, hat, 20));
  rests(cyl(0.085, 0.095, 0.1, solid(0x6a6458, 0.8), 0, 0.055, 0, hat, 20));
  rests(cyl(0.097, 0.097, 0.02, solid(0x2a2622, 0.8), 0, 0.02, 0, hat, 20));
  return g;
}
/* a glass-fronted bookcase of law and finance books, three shelves */
export function lawBookcase(w = 1.2, seed = 3) {
  const g = grp(), m = solid(MAHOG, 0.55), h = 1.9;
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (const s of [-1, 1]) box(0.03, h, 0.36, m, s * (w / 2 - 0.015), h / 2, 0, g);
  box(w, h, 0.02, m, 0, h / 2, -0.17, g);
  box(w, 0.06, 0.36, m, 0, h - 0.03, 0, g);
  for (let k = 0; k < 4; k++) {
    const y = 0.08 + k * 0.45;
    box(w - 0.06, 0.025, 0.34, m, 0, y, 0, g);
    if (k === 3) continue;
    let x = -w / 2 + 0.05;
    while (x < w / 2 - 0.1) {
      const bw = 0.035 + rnd() * 0.035, bh = 0.26 + rnd() * 0.08;
      rests(box(bw, bh, 0.24, solid([0x6a2a22, 0x2a3a5a, 0x3a4a2a, 0x5a3a22, 0x7a6a4a][(rnd() * 5) | 0], 0.85), x + bw / 2, y + 0.0125 + bh / 2, 0.0, g));
      x += bw + 0.003;
    }
  }
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0e0, roughness: 0.1, transparent: true, opacity: 0.18 });
  box(w - 0.06, h - 0.12, 0.006, glass, 0, h / 2, 0.175, g);
  return g;
}
/* the Jamaican flag, adopted 6 August 1962: a gold saltire, green top and bottom, black at the hoist and the fly. A canvas texture for a flag mesh */
export function jamaicaFlagTex() {
  return cv(256, 128, (x, W, H) => {
    x.fillStyle = "#009b3a"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#000000";
    x.beginPath(); x.moveTo(0, 0); x.lineTo(W / 2, H / 2); x.lineTo(0, H); x.fill();
    x.beginPath(); x.moveTo(W, 0); x.lineTo(W / 2, H / 2); x.lineTo(W, H); x.fill();
    x.strokeStyle = "#fed100"; x.lineWidth = H / 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, H); x.moveTo(W, 0); x.lineTo(0, H); x.stroke();
  });
}
/* ---------- Gordon House ---------- */
/* the mace: silver, 5 ft 6 in (1.68 m), a crowned head (JIS). Lies along x */
export function mace() {
  const g = grp(), ag = solid(0xd8d8d0, 0.22, 0.9), gold = solid(0xd8b24a, 0.3, 0.8);
  const L = 1.68, shaft = cyl(0.022, 0.022, L - 0.3, ag, 0, 0, 0, g, 12); shaft.rotation.z = Math.PI / 2;
  for (const x of [-0.35, 0, 0.35]) { const k = cyl(0.032, 0.032, 0.05, ag, x, 0, 0, g, 12); k.rotation.z = Math.PI / 2; }
  const head = cyl(0.08, 0.05, 0.22, ag, L / 2 - 0.1, 0, 0, g, 16); head.rotation.z = -Math.PI / 2;
  const crown = cyl(0.085, 0.085, 0.05, gold, L / 2 + 0.03, 0, 0, g, 16); crown.rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, arch = box(0.09, 0.012, 0.012, gold, L / 2 + 0.08, Math.cos(a) * 0.05, Math.sin(a) * 0.05, g); arch.rotation.x = a; arch.rotation.z = 0.5 * Math.cos(a); }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), gold); orb.position.set(L / 2 + 0.13, 0, 0); g.add(orb);
  const foot = cyl(0.035, 0.02, 0.1, ag, -L / 2 + 0.05, 0, 0, g, 12); foot.rotation.z = Math.PI / 2;
  g.userData.length = L;
  return g;
}
/* a member's desk: a long curved desk with a pale top, a raised front edge and a light front (NLJ 1966, NLJ 584), for n seats along an arc of radius r.
   Faces the centre of its arc (+z at the middle) */
export function memberDesk(n = 4, r = 6, { top = 0xc8b48a, front = 0xe2d6b8 } = {}) {
  const g = grp(), seat = 0.72, span = (n * seat) / r, tm = solid(top, 0.5), fm = solid(front, 0.75), rail = solid(0x8a6a48, 0.5);
  const arcBox = (rad, w, h, d, y, m, k) => { const a = -span / 2 + (k + 0.5) * (span / n); const b = box(w, h, d, m, Math.sin(a) * rad, y, r - Math.cos(a) * rad, g); b.rotation.y = -a; return b; };
  for (let k = 0; k < n; k++) {
    arcBox(r, seat + 0.01, 0.035, 0.5, 0.74, tm, k);
    arcBox(r - 0.25, seat + 0.01, 0.06, 0.03, 0.78, rail, k);   /* the raised front edge */
    arcBox(r - 0.24, seat + 0.01, 0.72, 0.03, 0.36, fm, k);   /* the front panel, towards the floor of the House */
  }
  g.userData.seats = [...Array(n)].map((_, k) => { const a = -span / 2 + (k + 0.5) * (span / n); return { x: Math.sin(a) * (r + 0.62), z: r - Math.cos(a) * (r + 0.62), ry: -a }; });
  return g;
}
/* a chair with tubular steel arms and a padded seat and back (NLJ 1966). Faces +z */
export function houseChair(pad = 0x5e7a68) {
  const g = grp(), steel = solid(0xb8b8b0, 0.3, 0.8), p = solid(pad, 0.8);
  box(0.5, 0.08, 0.48, p, 0, 0.44, 0, g);
  const back = box(0.48, 0.5, 0.07, p, 0, 0.76, -0.22, g); back.rotation.x = -0.1;
  for (const s of [-1, 1]) {
    for (const z of [-0.2, 0.2]) cyl(0.012, 0.012, 0.42, steel, s * 0.23, 0.2, z, g, 8);
    const arm = cyl(0.014, 0.014, 0.46, steel, s * 0.27, 0.64, -0.02, g, 8); arm.rotation.x = Math.PI / 2;
    cyl(0.012, 0.012, 0.2, steel, s * 0.27, 0.54, 0.2, g, 8);
  }
  g.userData.seat = 0.48;
  return g;
}
/* the Table of the House, where the mace lies (NLJ 584: a wood top over pale panelled sides) and the brackets the mace rests on */
export function houseTable(w = 3.2, d = 1.1) {
  const g = grp(), top = solid(0x5a3422, 0.5), side = solid(0xd8ccb0, 0.7), trim = solid(0x8a6a48, 0.5);
  box(w, 0.05, d, top, 0, 0.8, 0, g);
  box(w - 0.1, 0.74, d - 0.1, side, 0, 0.4, 0, g);
  for (let i = -3; i <= 3; i++) box(0.02, 0.6, 0.012, trim, (i * (w - 0.2)) / 7, 0.42, d / 2 - 0.045, g);
  for (const s of [-1, 1]) box(0.08, 0.06, 0.1, solid(BRASS, 0.35, 0.7), s * 0.55, 0.855, 0.36, g);   /* the brackets: 1.1 m apart, so both hold the shaft between the head and the foot; near the Marshal's side, where he can reach */
  g.userData.top = 0.825;
  return g;
}
/* the Speaker's high seat under a canopy, with steps and a desk in front */
export function speakerChair() {
  const g = grp(), m = solid(MAHOG, 0.5), p = solid(0x2f5a3a, 0.8);
  box(2.0, 0.3, 1.6, m, 0, 0.15, 0, g);
  box(1.8, 0.15, 0.5, m, 0, 0.075, 1.0, g);
  box(0.8, 0.12, 0.65, p, 0, 0.78, -0.1, g);
  box(0.9, 0.62, 0.65, m, 0, 0.51, -0.1, g);
  box(0.9, 1.5, 0.12, m, 0, 1.25, -0.45, g);
  rests(box(0.7, 1.0, 0.03, p, 0, 1.35, -0.38, g));
  box(1.2, 0.12, 0.7, m, 0, 2.06, -0.2, g);   /* the canopy */
  for (const s of [-1, 1]) box(0.08, 1.1, 0.08, m, s * 0.55, 1.45, 0.1, g);
  box(1.6, 1.05, 0.45, m, 0, 0.675, 0.98, g);   /* the desk in front of the chair, standing on the step, clear of the seated Speaker's knees */
  box(1.6, 0.04, 0.5, solid(0xc8b48a, 0.5), 0, 1.22, 0.98, g);
  g.userData.seat = { y: 0.84, z: -0.1 };
  return g;
}
