/* Morant Bay in 2026 (the film "Back in 2026"): what the sources say and what is plain to see in any Jamaican town today.
   The court-house is the one rebuilt after 1865 and burned on 19 February 2007: the Jamaica National Heritage Trust says "all that remains ... are the brick
   walls of the structure"; a National Library of Jamaica photograph of the building records "a two storey building with staircases on both sides of the porch"
   (jnht.com/site_morant_bay_court_house.php; nljdigital.nlj.gov.jm/items/show/417 and 3243). Nothing found says what shape its windows were, so they are plain
   rectangles with frames, not the arches of the 1865 engraving's different building. Edna Manley's statue was taken down after the fire and the plinth stands
   empty (Lonely Planet: "ruins stand defiantly behind an empty plinth"). The street is a paved road with a kerb, concrete shops with flat roofs and a black
   water tank on top, a power pole line, and the cars of today (engine/cars.js: a Toyota Hiace route van and a Corolla). No signs with words: none is sourced. */
import * as THREE from "three";
import { T, std, solid, box, cyl, plane, grp, mesh } from "./gfx.js";
import { brickTex } from "./scenery.js";
import { label } from "./props.js";
import { car } from "../../../engine/cars.js";
import { groundTex } from "../../../engine/ground.js";

const DARK_ROOM = new THREE.MeshBasicMaterial({ color: 0x1f1a16 });
const brick = (rep = [8, 4]) => std(brickTex([152, 88, 66], rep), 1);
const noAudit = (o) => o.traverse((c) => (c.userData.noAudit = true));

/* one window or door opening in the front wall of the shell: a dark recess, a stone frame, a sill and a lintel, and soot above it */
function opening(g, x, y, w, h, z, { door = false, soot = true } = {}) {
  const frame = solid(0xd6ccb4, 0.95);
  box(w, h, 0.05, DARK_ROOM, x, y, z + 0.02, g);
  const t = 0.12;
  box(t, h + t, 0.16, frame, x - w / 2 - t / 2, y, z + 0.05, g);
  box(t, h + t, 0.16, frame, x + w / 2 + t / 2, y, z + 0.05, g);
  box(w + t * 3, t * 1.4, 0.2, frame, x, y + h / 2 + t * 0.7, z + 0.06, g);   /* the lintel */
  if (!door) box(w + t * 3, t, 0.24, frame, x, y - h / 2 - t * 0.5, z + 0.07, g);   /* the sill */
  if (soot) {
    const s = plane(w * 1.1, h * 0.9, new THREE.MeshBasicMaterial({ color: 0x14100c, transparent: true, opacity: 0.38, depthWrite: false }), x, y + h / 2 + h * 0.5, z + 0.03, g);
    s.userData.noAudit = true;
  }
}

export function ruinNow() {
  /* modelled on two photographs the owner supplied (7 December 2026): the court-house before the 2007 fire and its ruin after it. A projecting porch of red brick
     with two round arches above the stairs' landing; two cream limestone wings with red-brick quoins and openings, one with a white louvred shutter; a stair up
     each side with red-painted treads, white concrete sides and dark iron rails, over curved arches; a small doorway between them with the heritage plaque; broken
     wall tops and no roof (the pitched porch roof, the cupola and the shingle roof burned). */
  const g = grp(), FL = 3.3, Z = 4;
  const lime = (rep) => std(T.plaster([222, 206, 160], [Math.max(1, Math.round(rep[0] / 3)), Math.max(1, Math.round(rep[1] / 3))]), 1), red = brick([2, 2]), redM = solid(0x9a3e30, 0.95);
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const cream = std(T.plaster([226, 218, 188], [4, 2]), 1);
  /* a wing: cream limestone, red quoins up both outer ends, a jagged broken top, side and back walls */
  const wing = (x, w, h) => {
    box(w, h, 0.5, lime([Math.round(w * 0.7), Math.round(h * 0.7)]), x, h / 2, Z, g);
    for (const e of [-1, 1]) for (let k = 0; k * 0.45 < h; k++) box(k % 2 ? 0.32 : 0.5, 0.42, 0.56, redM, x + e * (w / 2 - 0.2), 0.22 + k * 0.45, Z, g);
    for (let cx = -w / 2 + 0.6; cx < w / 2 - 0.5;) { const bw = 0.6 + rnd() * 0.9, bh = 0.05 + rnd() * 0.28; box(bw, bh, 0.5, lime([1, 1]), x + cx + bw / 2, h + bh / 2, Z, g); cx += bw + 0.05 + rnd() * 0.5; }
    box(w + 0.1, 0.2, 0.62, solid(0xd8d0b8, 0.95), x, h - 0.1, Z + 0.02, g);   /* a cornice slab under the top */
    box(0.5, h * 0.96, 8, lime([3, 3]), x + (x < 0 ? -1 : 1) * (w / 2 - 0.25), h * 0.48, Z - 3.75, g);
    box(w, h * 0.9, 0.5, lime([5, 3]), x, h * 0.45, Z - 7.5, g);
  };
  const hole = (x, y, w, h, z, { shutter = false } = {}) => {
    /* the wall's front face is at z + 0.25: everything of the opening sits in front of it (a review found these inside the wall, so no window showed) */
    const F = z + 0.25, t = 0.3;
    box(w, h, 0.06, DARK_ROOM, x, y, F + 0.03, g);
    box(t, h + t, 0.12, red, x - w / 2 - t / 2, y, F + 0.06, g);
    box(t, h + t, 0.12, red, x + w / 2 + t / 2, y, F + 0.06, g);
    box(w + t * 2, t, 0.12, red, x, y + h / 2 + t / 2, F + 0.06, g);
    box(w + t * 2, t * 0.8, 0.16, red, x, y - h / 2 - t * 0.4, F + 0.08, g);
    if (shutter) {   /* a white louvred shutter in the opening */
      box(w * 0.85, h * 0.9, 0.05, solid(0xf0eee8, 0.7), x, y, F + 0.09, g);
      for (let i = 0; i < 12; i++) box(w * 0.8, 0.012, 0.055, solid(0xc4c0b6, 0.8), x, y - h * 0.4 + i * (h * 0.8 / 11), F + 0.125, g);
    }
  };
  wing(-6.6, 7.4, 6.6);
  wing(6.6, 7.4, 6.4);
  hole(-6.2, FL + 1.55, 1.7, 2.0, Z);
  hole(5.6, FL + 1.5, 1.4, 2.0, Z, { shutter: true });
  hole(8.6, FL + 1.5, 1.0, 2.0, Z, { shutter: true });
  /* a stair up each side to the landing: the white steps are a solid wedge (high at the porch, low at the outer end) with red-painted treads, white side walls and a dark iron rail */
  const PD = 2.2, N = 14, run = 5.4;
  for (const sg of [-1, 1]) {
    const zc = Z + 0.25 + PD / 2;
    for (let k = 0; k < N; k++) {
      const hk = FL - k * (FL / N), x = sg * (3.0 + (run / N) * (k + 0.5));
      box(run / N, hk, PD, solid(0xece8dc, 0.9), x, hk / 2, zc, g);
      box(run / N + 0.02, 0.06, PD + 0.04, solid(0x8e2e2a, 0.85), x, hk + 0.03, zc, g).userData.rests = true;
    }
    const front = Z + 0.25 + PD + 0.01;
    mesh(new THREE.CircleGeometry(0.95, 14, 0, Math.PI), DARK_ROOM, sg * 4.3, 1.1, front, g).userData.flat = true;   /* the arch under the flight */
    box(1.9, 1.1, 0.05, DARK_ROOM, sg * 4.3, 0.55, front, g);
    const ang = Math.atan2(FL, run);
    for (const dz of [-1, 1]) {
      const w = box(Math.hypot(run, FL), 0.12, 0.12, solid(0xece8dc, 0.9), sg * (3.0 + run / 2), FL / 2 + 0.55, zc + dz * (PD / 2 - 0.06), g);
      w.rotation.z = -sg * ang; w.userData.rests = true;
    }
    for (let k = 0; k < 9; k++) { const px = sg * (3.0 + k * 0.6 + 0.2), py = FL - (k * 0.6 / run) * FL; box(0.035, 1.0, 0.035, solid(0x1d3a30, 0.6), px, py + 0.62, zc + PD / 2 - 0.06, g).userData.rests = true; }
    const rail = box(Math.hypot(run, FL), 0.04, 0.05, solid(0x1d3a30, 0.6), sg * (3.0 + run / 2), FL / 2 + 1.12, zc + PD / 2 - 0.06, g); rail.rotation.z = -sg * ang; rail.userData.rests = true;
  }
  /* the porch: a red-brick block over a cream base with a small doorway; the landing; two round arches above; interior seen through them */
  box(6.0, FL, PD, cream, 0, FL / 2, Z + 0.25 + PD / 2, g);
  box(1.0, 1.9, 0.06, solid(0x2f6a5a, 0.85), 0, 0.95, Z + 0.25 + PD + 0.02, g);   /* the small green door */
  box(0.9, 0.7, 0.05, DARK_ROOM, 0, 1.3, Z + 0.25 + PD + 0.03, g);
  box(0.62, 0.8, 0.04, solid(0x20382c, 0.7, 0.3), 1.7, 1.5, Z + 0.25 + PD + 0.02, g);   /* the heritage plaque by the door */
  box(6.4, 0.22, PD + 0.3, solid(0xd2ccbc, 0.95), 0, FL + 0.11, Z + 0.25 + PD / 2, g);   /* the landing */
  const PH = 4.6, AR = 0.85, AY = 2.4;   /* the red brick block of the porch above the landing, with two round arches through it */
  const sh = new THREE.Shape();
  sh.moveTo(-3, 0); sh.lineTo(-3, PH); sh.lineTo(3, PH); sh.lineTo(3, 0);
  sh.lineTo(1.3 + AR, 0); sh.lineTo(1.3 + AR, AY); sh.absarc(1.3, AY, AR, 0, Math.PI, false); sh.lineTo(1.3 - AR, 0);
  sh.lineTo(-1.3 + AR, 0); sh.lineTo(-1.3 + AR, AY); sh.absarc(-1.3, AY, AR, 0, Math.PI, false); sh.lineTo(-1.3 - AR, 0);
  sh.lineTo(-3, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false });
  const portico = mesh(geo, red, 0, FL, Z + 0.25, g);
  portico.userData.flat = true;
  box(5.8, FL * 0.0 + 3.0, 0.06, DARK_ROOM, 0, FL + 1.5, Z + 0.33, g);   /* the dark inside, seen through the arches */
  box(4.9, 2.4, 0.05, cream, 0, FL + 1.3, Z + 0.4, g);
  box(6.4, 0.25, 1.7, solid(0xdcd4bc, 0.95), 0, FL + PH + 0.12, Z + 0.95, g);   /* the cap: the pitched roof is gone */
  for (const x of [-2.2, -0.6, 0.6, 2.2]) box(0.04, 0.9, 0.04, solid(0x1d3a30, 0.6), x, FL + 0.65, Z + 1.7, g);
  box(5.4, 0.04, 0.05, solid(0x1d3a30, 0.6), 0, FL + 1.1, Z + 1.7, g);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* the empty plinth where the statue of Paul Bogle stood: a cube of white-painted blocks (it is in both photographs), and the notice beside it */
export function plinth() {
  const g = grp();
  const m = std(T.plaster([240, 238, 232], [3, 3]), 1);
  box(1.7, 1.55, 1.7, m, 0, 0.775, 0, g);
  for (let k = 1; k < 6; k++) box(1.72, 0.02, 1.72, solid(0xb4b0a6, 0.9), 0, k * 0.26, 0, g);
  box(0.4, 0.28, 0.04, solid(0x808080, 0.5, 0.5), 0, 0.5, 0.86, g);
  /* the notice, with the wording it carries in the photograph */
  const sg = grp(g, 2.2, 0, 0.6);
  cyl(0.03, 0.03, 2.3, solid(0x7a7a7a, 0.6, 0.4), 0, 1.15, 0, sg, 8);
  const lines = [["NOTICE", 0.14, 0.34], ["THE STATUE", 0.09, 0.2], ["PAUL BOGLE HAS", 0.09, 0.1], ["BEEN REMOVED FOR", 0.09, 0], ["REPAIRS", 0.09, -0.1]];
  const board = box(0.75, 0.9, 0.03, solid(0xb3262a, 0.8), 0, 2.0, 0, sg);
  for (const [txt, h, y] of lines) { const l = label(txt, 0.66, h, "#b3262a", "#ffffff", "bold"); l.position.set(0, 2.0 + y, 0.018); sg.add(l); }
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* a flagpole stands in front of the court-house (it is in the photograph) */
export function flagpoleNow() {
  const g = grp();
  cyl(0.05, 0.08, 9.5, solid(0xc9c9c4, 0.5, 0.4), 0, 4.75, 0, g, 8);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* the small white booth at the left of the court-house: a pitched zinc roof, a door and a framed window */
export function boothNow() {
  const g = grp();
  box(3.0, 2.4, 2.2, std(T.plaster([236, 232, 220], [2, 1]), 1), 0, 1.2, 0, g);
  const roof = box(3.5, 0.08, 3.0, std(T.zinc([200, 204, 200], [3, 2]), 0.6), 0, 2.75, 0, g); roof.rotation.z = 0;
  for (const s of [-1, 1]) { const r = box(1.9, 0.07, 3.0, std(T.zinc([200, 204, 200], [2, 2]), 0.6), s * 0.85, 2.6, 0, g); r.rotation.z = s * -0.32; }
  box(0.8, 1.9, 0.05, solid(0x2a2622, 0.9), -0.8, 0.95, 1.12, g);
  box(0.9, 0.9, 0.05, solid(0xf4f4f0, 0.6), 0.7, 1.35, 1.12, g);
  box(0.7, 0.7, 0.04, solid(0x2a3a44, 0.2, 0.3), 0.7, 1.35, 1.15, g);
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* a shop of today: concrete, a flat roof with a parapet, a roller shutter and a window, and a black water tank on the roof */
function shop(w, d, colour, { tank = true, seed = 0 } = {}) {
  const g = grp(), h = 3.7;
  box(w, h, d, std(T.plaster([...colour], [2, 1]), 1), 0, h / 2, 0, g);
  box(w + 0.2, 0.18, d + 0.2, solid(0xcfcac0, 0.9), 0, h + 0.09, 0, g);   /* the roof slab */
  box(w + 0.1, 0.4, 0.14, solid(0xcfcac0, 0.9), 0, h + 0.3, d / 2 + 0.03, g);   /* the front parapet */
  const fz = d / 2 + 0.02;
  box(1.9, 2.3, 0.1, solid(0x8d9195, 0.5, 0.4), -w / 2 + 1.6, 1.15, fz, g);   /* a roller shutter */
  for (let i = 0; i < 9; i++) box(1.9, 0.02, 0.12, solid(0x707478, 0.5, 0.4), -w / 2 + 1.6, 0.2 + i * 0.25, fz + 0.01, g);
  box(1.5, 1.2, 0.08, solid(0x24363f, 0.2, 0.2), w / 2 - 1.5, 1.9, fz, g);   /* a window with a grille */
  for (let i = 0; i < 5; i++) box(0.03, 1.2, 0.1, solid(0x303030, 0.6), w / 2 - 2.1 + i * 0.3, 1.9, fz + 0.04, g);
  box(w - 0.6, 0.55, 0.08, solid(0xf0cc48, 0.8), 0, 3.15, fz, g);   /* a plain painted band where a shop's name would go (no words: none sourced) */
  if (tank) { cyl(0.6, 0.6, 1.1, solid(0x1c1c1e, 0.6), w / 4, h + 0.18 + 0.55, -d / 5, g, 16); box(1.1, 0.12, 1.1, solid(0x606060, 0.8), w / 4, h + 0.24, -d / 5, g); }
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* the street: asphalt with a kerb and a dashed centre line, a pavement in front of the ruin, shops, a line of power poles with wires, two cars */
export function streetNow() {
  const g = grp();
  /* the paving and the road lie flat above the sand */
  const asph = plane(96, 6.6, new THREE.MeshStandardMaterial({ map: groundTex("asphalt", [24, 2], [54, 56, 59]), roughness: 0.95 }), 0, 0.04, 4.6, g);   /* the shared asphalt (engine/ground.js) */ asph.rotation.x = -Math.PI / 2;
  const pave = plane(40, 9.6, std(T.concrete([20, 5], [182, 178, 166]), 1), 0, 0.035, -4.6, g); pave.rotation.x = -Math.PI / 2;
  for (const [z, c] of [[1.3, 0xe6b92e], [7.9, 0xb8b4a8]]) box(96, 0.16, 0.28, solid(c, 0.95), 0, 0.08, z, g);   /* the kerbs: the court-house side painted yellow, as in the photograph */
  for (let x = -44; x < 46; x += 4) { const d = box(2, 0.012, 0.13, solid(0xeeeeea, 0.8), x, 0.05, 4.6, g); d.userData.rests = true; }
  /* shops where the market had stood, and along the north side behind */
  const s1 = shop(8, 5.4, [78, 178, 170], { seed: 1 }); s1.position.set(-17, 0, -3.2); g.add(s1);
  const s2 = shop(6.4, 5.4, [236, 196, 92], { tank: false, seed: 2 }); s2.position.set(-23.5, 0, -3.2); g.add(s2);
  const s3 = shop(7, 5.4, [226, 126, 142], { seed: 3 }); s3.position.set(-10.2, 0, -3.2); s3.visible = false; g.add(s3);   /* kept for a wider shot; hidden: it would stand in the old shed's footprint */
  /* a power-pole line along the south kerb, with three wires */
  const poles = [-34, -20, -6, 8, 22, 36].map((x) => {
    const p = grp(g, x, 0, 9.4);
    cyl(0.1, 0.13, 8.2, solid(0x8e8a80, 0.95), 0, 4.1, 0, p, 10);
    box(1.6, 0.1, 0.1, solid(0x6b6358, 0.9), 0, 7.6, 0, p);
    for (const dx of [-0.7, 0, 0.7]) cyl(0.04, 0.04, 0.12, solid(0xdfe4e6, 0.4), dx, 7.72, 0, p, 6);
    return p;
  });
  const wireM = new THREE.LineBasicMaterial({ color: 0x151515 });
  for (let i = 0; i < poles.length - 1; i++) for (const dx of [-0.7, 0, 0.7]) {
    const a = poles[i].position, b = poles[i + 1].position, pts = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * u + dx, 7.72 - 0.9 * Math.sin(u * Math.PI), 9.4)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM); ln.userData.noAudit = true; g.add(ln);
  }
  /* a street lamp on the pavement edge */
  const lamp = grp(g, 13, 0, 1.9);
  cyl(0.06, 0.08, 6.4, solid(0x6d7074, 0.7, 0.3), 0, 3.2, 0, lamp, 8);
  box(1.4, 0.07, 0.07, solid(0x6d7074, 0.7, 0.3), 0.6, 6.35, 0, lamp);
  box(0.5, 0.14, 0.24, solid(0xe8e8e0, 0.5), 1.25, 6.3, 0, lamp);
  /* cars: a route van heading east in the near lane and a Corolla by the kerb, as a street of today has them */
  const van = car("hiace", { colour: 0xf2f2f0 }); van.position.set(-4, 0, 3.4); g.add(van);
  const sed = car("corolla2010", { colour: 0x2c5a8c }); sed.position.set(11, 0, 6.2); sed.rotation.y = Math.PI; g.add(sed);
  noAudit(g);
  return g;
}
