/* games/melissa/src/houses.js: houses whose roofs can be whole, half gone or off; the wreckage a hurricane leaves; and the things people use to get ready.
   Each builder returns a THREE.Group standing on y = 0 at its own origin. A house faces +z (its door and veranda are on the +z side).
   Roofs are made of separate zinc sheets on rafters, so the storm can lift them one by one and the "after" places can leave some missing. */
import { groundTex } from '../../../engine/ground.js';
import * as THREE from 'three';
import { T, std, solid, flat, mesh, box, cyl, plane, grp, rng, cv } from './gfx.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { candleFlame } from '../../../engine/flame.js';
import { PM, pole } from './props.js';
import { saloonCar, lorry } from '../../../engine/roadcars.js';
import { makeTree, barkMat, leafCrownGeo, dryLeafMat } from '../../../engine/flora.js';
import * as DOORS from './doors.js';

const PI = Math.PI;
const WOOD = solid(0x7a5a3c, 0.95), WOODD = solid(0x3d2d20, 0.95), RAW = solid(0xc8a874, 0.95), TRIM = solid(0xe8e0cc, 0.8), DARKM = solid(0x1c1a18, 0.9), IRON = solid(0x2b2d31, 0.6, 0.3);
const tex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
const zincMat = (rgb, rx = 1, ry = 3) => std(tex(T.zinc(rgb), rx, ry), 0.7, { side: THREE.DoubleSide });

/* ---------- roofs: two slopes of zinc sheets on rafters ---------- */
export function roofOf(w, d, h, { rise = 1.25, rgb = [150, 154, 150], state = 'on', seed = 1, over = 0.35, sheets = true } = {}) {
  const g = grp(), r = rng(seed), run = d / 2 + over, Ls = Math.hypot(run, rise), th = Math.atan2(rise, run), n = Math.ceil((w + 0.7) / 0.82), sm = zincMat(rgb), list = [];
  for (const s of [-1, 1]) {
    const sl = grp(g, 0, h + rise / 2 + 0.04, s * (run / 2 - over / 2 + 0.02)); sl.rotation.x = s * th;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.82;
      box(0.07, 0.1, Ls, WOOD, x, -0.07, 0, sl);   /* a rafter under every sheet joint */
      const gone = state === 'off' ? i % 5 !== 2 || s < 0 : state === 'half' ? (s > 0 ? i % 3 !== 0 && i > 1 && i < n - 1 : r() < 0.55) : false;
      if (sheets && !gone) { const sh = box(0.8, 0.035, Ls, sm, x, 0, 0, sl); sh.userData.sheet = true; list.push({ m: sh, side: s, i }); } }
    for (const q of [-0.36, 0.0, 0.36]) box(w + 0.7, 0.06, 0.08, WOODD, 0, -0.14, q * Ls, sl);   /* purlins across the rafters */
  }
  box(w + 0.7, 0.1, 0.22, solid(0x4a4c50, 0.6, 0.3), 0, h + rise + 0.05, 0, g).visible = state !== 'off';   /* ridge cap */
  if (state === 'off' || state === 'half') for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) box(0.09, 0.09, d + 0.9, WOODD, x, h + 0.04, 0, g);   /* wall plates left standing */
  g.userData.sheets = list; g.userData.rise = rise; return g;
}

/* ---------- a house ----------
   style: 'board' (timber walls) or 'block' (painted concrete block, with window grills)
   roof: 'on' | 'half' | 'off'. shutters: 'open' | 'closed' | 'boarded' (plywood nailed across). tank: a black water tank on a stand. tarp: a blue tarpaulin over bare rafters. */
export function house({ w = 6, d = 4.4, h = 2.7, style = 'board', wall = [188, 160, 110], roofRgb = [150, 154, 150], roof = 'on', shutters = 'open', porch = true, seed = 1, tank = false, tarp = false, shutCol = 0x2f6a3f, doorCol = null, damaged = 0, door = null } = {}) {
  const g = grp(), r = rng(seed), block = style === 'block';
  const wt = block ? tex(T.plaster(wall, [1, 1], 'rgba(120,100,80,0.18)'), w / 3, 1) : tex(T.plank(wall, 8, [w / 2, 1]), w / 2, 1), dt = block ? tex(T.plaster(wall, [1, 1], 'rgba(120,100,80,0.18)'), d / 3, 1) : tex(T.plank(wall, 8, [d / 2, 1]), d / 2, 1);
  const wm = std(wt, 0.92), dm = std(dt, 0.92);
  box(w, h, d, [dm, dm, wm, wm, wm, wm], 0, h / 2, 0, g);   /* +x, -x, top, bottom, +z (front), -z (back) */
  const rise = 1.25, sh = [-1, 1];
  for (const s of sh) { const gb = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)])), dm, s * (w / 2 + 0.005), h, 0, g); gb.rotation.y = s * PI / 2; gb.material = gb.material.clone(); gb.material.side = THREE.DoubleSide; }
  const roofG = roofOf(w, d, h, { rise, rgb: roofRgb, state: roof, seed }); g.add(roofG); g.userData.roof = roofG;
  /* windows and a door on the front, one window on each end */
  const fr = TRIM, win = (x, y, z, ry) => { const wg = grp(g, x, y, z); wg.rotation.y = ry;
    box(0.96, 0.96, 0.05, DARKM, 0, 0, 0, wg);
    if (shutters === 'boarded') { for (const dy of [-0.3, 0, 0.3]) box(1.2, 0.26, 0.05, RAW, 0, dy, 0.07, wg); for (const a of [0.7, -0.7]) { const b = box(1.5, 0.07, 0.04, WOOD, 0, 0, 0.11, wg); b.rotation.z = a; } }
    else if (shutters === 'closed') { for (const sx of [-0.25, 0.25]) box(0.5, 0.98, 0.06, solid(shutCol, 0.9), sx, 0, 0.05, wg); }
    else { for (const sx of [-1, 1]) { const o = box(0.46, 0.92, 0.05, solid(shutCol, 0.9), sx * 0.74, 0, 0.1, wg); o.rotation.y = sx * -0.9; o.position.z = 0.12; o.position.x = sx * 0.72; } for (const sx of [-0.3, 0, 0.3]) box(0.04, 0.9, 0.04, DARKM, sx, 0, 0.04, wg); if (block) for (const sx of [-0.36, -0.12, 0.12, 0.36]) box(0.03, 0.96, 0.03, IRON, sx, 0, 0.08, wg); }
    box(1.1, 0.06, 0.07, fr, 0, 0.52, 0.04, wg); box(1.1, 0.06, 0.07, fr, 0, -0.52, 0.04, wg); box(1.2, 0.05, 0.12, fr, 0, -0.56, 0.08, wg); return wg; };
  const wy = h * 0.6;
  for (const x of [-w * 0.3, w * 0.3]) win(x, wy, d / 2 + 0.02, 0);
  win(0, wy, -d / 2 - 0.02, PI); win(w / 2 + 0.02, wy, 0, PI / 2); win(-w / 2 - 0.02, wy, 0, -PI / 2);
  /* the front door (doors.js): each house names its own, made for its building and year: door: [builder name, options]. With no veranda it stands on a step. */
  { const [kind, o] = door || [block ? 'panelGrille88' : 'boardDoor51', {}], dr = DOORS[kind]({ ...(doorCol ? { color: doorCol } : {}), step: porch ? 0 : 0.16, ...o }); dr.position.set(0, porch ? 0.27 : 0, d / 2); g.add(dr); }
  for (const [x, z] of [[-w / 2 + 0.2, -d / 2 + 0.2], [w / 2 - 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2 - 0.2], [w / 2 - 0.2, d / 2 - 0.2]]) cyl(0.13, 0.16, 0.3, solid(0x9a968a, 1), x, 0.1, z, g, 8);   /* concrete piers */
  if (block) box(w + 0.06, 0.1, d + 0.06, solid(0xb6b2a6, 0.9), 0, 0.05, 0, g);
  if (porch) {
    box(w + 0.4, 0.14, 1.6, WOODD, 0, 0.2, d / 2 + 0.8, g); for (const x of [-w / 2, -0.95, 0.95, w / 2]) box(0.12, 2.4, 0.12, WOOD, x, 1.4, d / 2 + 1.5, g);
    box(1.2, 0.18, 0.4, WOODD, 0, 0.09, d / 2 + 1.7, g);
    if (roof === 'on') { const pz = box(w + 0.6, 0.05, 1.9, zincMat(roofRgb), 0, 2.66, d / 2 + 0.9, g); pz.rotation.x = 0.1; }
    else { box(w + 0.5, 0.08, 0.1, WOODD, 0, 2.62, d / 2 + 1.5, g); box(w + 0.5, 0.08, 0.1, WOODD, 0, 2.62, d / 2 + 0.1, g); for (const x of [-w / 2, 0, w / 2]) { const rf = box(0.07, 0.1, 1.9, WOOD, x, 2.64, d / 2 + 0.8, g); rf.rotation.x = 0.1; } }
  }
  if (tank) { const t = tankOnStand(); t.position.set(w / 2 + 1.3, 0, -d / 2 + 0.2); g.add(t); }
  if (tarp) g.add(tarpMesh(w, d, h, rise));
  if (damaged > 0) { const sg = grp(g); for (let i = 0; i < 3; i++) { const p = box(0.9, 0.05, 0.16, RAW, (r() - 0.5) * w * 0.8, h * 0.45 + r() * h * 0.2, d / 2 + 0.07, sg); p.rotation.z = (r() - 0.5) * 0.5; } }
  g.userData.w = w; g.userData.d = d; g.userData.h = h; return g;
}

/* a blue tarpaulin tied over the bare rafters of the front slope (the same slope as roofOf's s = +1) */
export function tarpMesh(w, d, h, rise = 1.25) {
  const g = grp(), over = 0.35, run = d / 2 + over, Ls = Math.hypot(run, rise), th = Math.atan2(rise, run), sl = grp(g, 0, h + rise / 2 + 0.04, run / 2 - over / 2 + 0.02); sl.rotation.x = th;
  box(w * 0.82, 0.03, Ls * 0.96, solid(0x2a6ab0, 0.7), 0, 0.09, 0, sl); for (const x of [-w * 0.3, 0, w * 0.3]) box(0.05, 0.05, Ls * 0.98, solid(0x6a5a40, 0.9), x, 0.12, 0, sl); return g;
}

/* a big backyard satellite dish of the 1980s: a pale bowl about 2 m across on a post, tilted up toward the sky, with its arm and receiver. Only Gilbert (1988) has them in this game. */
export function bigDish(r = 1.15) {
  const g = grp(), m = solid(0xd8d8d2, 0.6), dk = solid(0x2b2d31, 0.6, 0.3), R = r * 1.25; cyl(0.07, 0.09, 1.7, dk, 0, 0.85, 0, g, 8);
  const tilt = grp(g, 0, 1.7, 0); tilt.rotation.x = 0.95;   /* faces south and up: in Jamaica the satellites are to the south */
  const geo = new THREE.SphereGeometry(R, 28, 10, 0, PI * 2, PI - 0.78, 0.78); geo.translate(0, R, 0); const bowl = new THREE.Mesh(geo, m.clone()); bowl.material.side = THREE.DoubleSide; tilt.add(bowl);   /* the bowl opens up, its middle on the post */
  cyl(0.02, 0.02, R * 0.5, dk, 0, R * 0.25, 0, tilt, 6); mesh(new THREE.SphereGeometry(0.07, 8, 6), dk, 0, R * 0.52, 0, tilt);
  for (const a of [0, 2.1, 4.2]) { const sx = Math.cos(a) * R * 0.7, sz = Math.sin(a) * R * 0.7, st = cyl(0.012, 0.012, R * 0.62, dk, sx / 2, R * 0.33, sz / 2, tilt, 4); st.rotation.set(sz / (R * 0.62) * -1, 0, sx / (R * 0.62)); }
  return g;
}
/* a family car of the 1980s: a boxy saloon (front toward +x) */
/* a 1980s saloon car, front toward +x: no make, no badge, a blank plate (engine/roadcars.js) */
export function car(c = 0x8a2a2a) { return saloonCar({ era: '1980s', colour: c }); }
/* a fence of zinc sheets standing on end, from (x0, z0) to (x1, z1) along x or z */
export function zincFence(x0, z0, x1, z1, h = 1.9, seed = 1) {
  const g = grp(), r = rng(seed), alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0), L = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0), n = Math.ceil(L / 0.8), m = zincMat([150, 150, 146]), m2 = zincMat([150, 110, 90]);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, hh = h * (0.9 + r() * 0.15), sh = box(alongX ? 0.8 : 0.04, hh, alongX ? 0.04 : 0.8, r() < 0.3 ? m2 : m, x, hh / 2, z, g); }
  for (let i = 0; i <= Math.ceil(L / 2.4); i++) { const t = Math.min(1, i * 2.4 / L), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; box(0.1, h + 0.1, 0.1, WOOD, x, (h + 0.1) / 2, z, g); }
  box(alongX ? L : 0.1, 0.08, alongX ? 0.1 : L, WOOD, (x0 + x1) / 2, h * 0.85, (z0 + z1) / 2, g);
  return g;
}

/* a modern water tanker: a white cab on a dark chassis with a blue tank, the front toward +x */
export function waterTruck() { return lorry({ body: 'tank', colour: 0xe8e8e4, bodyColour: 0x2a6ab0, L: 6.8, W: 2.2 }); }   /* a white cab and a blue tank with bands, a hatch, a ladder, an outlet and a hose. It carries no name (engine/roadcars.js) */

/* ---------- water: a black tank on a stand, a drum with a tap, a standpipe with a bucket under it ---------- */
export function tankOnStand() {
  const g = grp(), m = solid(0x1e2226, 0.55); for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) { box(0.2, 1.45, 0.2, solid(0xa8a49a, 0.95), x, 0.72, z, g); }
  box(1.4, 0.12, 1.4, solid(0x8a8a82, 0.9), 0, 1.5, 0, g);
  cyl(0.62, 0.62, 1.15, m, 0, 2.15, 0, g, 18); cyl(0.5, 0.58, 0.12, m, 0, 2.78, 0, g, 18); cyl(0.14, 0.14, 0.08, solid(0x1a1c20, 0.5), 0, 2.88, 0, g, 10);
  cyl(0.04, 0.04, 0.5, solid(0x4a6a8a, 0.5), 0.62, 1.72, 0, g, 6).rotation.z = PI / 2; return g;
}
export function waterDrum(c = 0x2a6ab0, open = false) { const g = grp();
  if (open) {
    const body = solid(c, 0.55, 0, { side: THREE.DoubleSide });
    mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.88, 20, 1, true), body, 0, 0.44, 0, g);
    cyl(0.29, 0.29, 0.025, body, 0, 0.017, 0, g, 20);
    const rim = mesh(new THREE.TorusGeometry(0.3, 0.015, 6, 20), body, 0, 0.88, 0, g);
    rim.rotation.x = Math.PI / 2;
    const water = cyl(0.288, 0.288, 0.006, solid(0x6294a5, 0.3), 0, 0.05, 0, g, 20);
    water.visible = false;
    g.userData.water = water;
  } else {
    cyl(0.3, 0.3, 0.88, solid(c, 0.55), 0, 0.44, 0, g, 14);
    cyl(0.31, 0.31, 0.06, solid(0x1a2a4a, 0.6), 0, 0.9, 0, g, 14);
  } cyl(0.31, 0.31, 0.05, solid(0x1a2a4a, 0.6), 0, 0.05, 0, g, 14); for (const y of [0.3, 0.6]) cyl(0.31, 0.31, 0.03, solid(0x1a2a4a, 0.6), 0, y, 0, g, 14); cyl(0.025, 0.025, 0.14, solid(0xb0b0b0, 0.4, 0.6), 0.34, 0.2, 0, g, 6).rotation.z = PI / 2; return g; }
export function jug(c = 0x6ab4e8) { const g = grp(); box(0.22, 0.3, 0.16, solid(c, 0.4, 0, { transparent: true, opacity: 0.85 }), 0, 0.15, 0, g); cyl(0.04, 0.04, 0.05, solid(0x2a6ab0, 0.5), 0, 0.325, 0, g, 8); return g; }
export function standpipeTap() { const g = grp(); cyl(0.06, 0.07, 0.95, solid(0x3a4a5a, 0.5, 0.4), 0, 0.48, 0, g, 8); box(0.2, 0.07, 0.07, solid(0x3a4a5a, 0.5, 0.4), 0.06, 0.92, 0, g); cyl(0.02, 0.02, 0.14, solid(0xb8b8b8, 0.4, 0.6), 0.14, 0.82, 0, g, 6); box(0.7, 0.1, 0.6, solid(0x8a8a82, 0.95), 0, 0.05, 0, g); return g; }

/* ---------- ready-to-go things ---------- */
export function plywood(w = 1.2, h = 2.4) { return box(w, h, 0.02, RAW, 0, h / 2, 0); }
export function goBag(c = 0x3a5a8a) { const g = grp(); box(0.3, 0.38, 0.16, solid(c, 0.8), 0, 0.19, 0, g); box(0.26, 0.12, 0.04, solid(0x2a2e3a, 0.8), 0, 0.28, 0.1, g); box(0.04, 0.2, 0.02, solid(0xd8d0b8, 0.8), 0, 0.14, 0.09, g); return g; }
/* a portable battery radio, the kind still on a yard table in 2025 and on a kitchen table in 1988 (13 December 2026: it was a box with a grey
   panel and a disc; the owner asked for the detail of the radios in other games). A rounded case, a perforated speaker grille, a printed tuning
   dial with its needle behind glass, a ridged tuning knob and a volume knob, band buttons, a maker's badge, a carry handle and a telescopic aerial
   in four sections with a ball tip. userData.knob, dial and aerial are what the radio look turns, lights and pulls up. All one group (rule 8). */
let RADIO_TEX = null;
function radioTex() {
  if (RADIO_TEX) return RADIO_TEX;
  const grille = cv(256, 256, (x, w, h) => { x.fillStyle = '#5c5e60'; x.fillRect(0, 0, w, h); x.fillStyle = '#16171a';
    for (let r = 0; r < 18; r++) for (let c = 0; c < 18; c++) { const cx = 10 + c * 13.2 + (r % 2) * 6.6, cy = 10 + r * 13.2; if (Math.hypot(cx - w / 2, cy - h / 2) < 122) { x.beginPath(); x.arc(cx, cy, 3.6, 0, Math.PI * 2); x.fill(); } }
    x.strokeStyle = '#8a8c8e'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h / 2, 124, 0, Math.PI * 2); x.stroke(); });
  const dial = cv(256, 96, (x, w, h) => { x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2622'; x.strokeStyle = '#2a2622'; x.lineWidth = 2;
    x.font = 'bold 13px sans-serif'; x.fillText('FM', 6, 26); x.fillText('AM', 6, 70);
    for (let i = 0; i <= 20; i++) { const X = 34 + i * 10.5; x.beginPath(); x.moveTo(X, 32); x.lineTo(X, i % 5 ? 38 : 44); x.stroke(); x.beginPath(); x.moveTo(X, 76); x.lineTo(X, i % 5 ? 82 : 88); x.stroke(); }
    x.font = '10px sans-serif'; ['88', '92', '96', '100', '108'].forEach((t, i) => x.fillText(t, 30 + i * 52, 18)); ['53', '70', '90', '120', '160'].forEach((t, i) => x.fillText(t, 30 + i * 52, 62));
    x.fillStyle = '#b02a20'; x.fillRect(0, 46, w, 2); }, null);
  RADIO_TEX = { grille, dial }; return RADIO_TEX;
}
export function radio() {
  const g = grp(), tx = radioTex(), rest = (m) => { m.userData.rests = true; return m; };
  const caseM = solid(0x26272b, 0.45), trim = solid(0xb8bcc0, 0.3, 0.7), black = solid(0x111214, 0.6);
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.2, 0.1, 3, 0.025), caseM); body.position.y = 0.1; body.castShadow = true; g.add(body);
  rest(box(0.33, 0.006, 0.096, trim, 0, 0.003, 0, g));   /* a chrome band round the foot */
  for (const x of [-0.13, 0.13]) for (const z of [-0.03, 0.03]) rest(cyl(0.012, 0.012, 0.006, black, x, -0.001, z, g, 10));   /* rubber feet */
  const gr = rest(new THREE.Mesh(new THREE.CircleGeometry(0.068, 32), new THREE.MeshStandardMaterial({ map: tx.grille, roughness: 0.55, metalness: 0.3 }))); gr.position.set(-0.075, 0.098, 0.0505); g.add(gr);
  const ring = rest(new THREE.Mesh(new THREE.TorusGeometry(0.069, 0.004, 6, 32), trim)); ring.position.set(-0.075, 0.098, 0.051); g.add(ring);
  const dial = new THREE.MeshStandardMaterial({ map: tx.dial, emissive: 0xffb050, emissiveMap: tx.dial, emissiveIntensity: 0, roughness: 0.3 });
  const win = rest(new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.045), dial)); win.position.set(0.09, 0.148, 0.0518); g.add(win);
  for (const [w, h, x, y] of [[0.128, 0.004, 0.09, 0.1725], [0.128, 0.004, 0.09, 0.1235], [0.004, 0.053, 0.026, 0.148], [0.004, 0.053, 0.154, 0.148]]) rest(box(w, h, 0.004, trim, x, y, 0.0515, g));   /* the window's chrome frame */
  const needle = rest(box(0.002, 0.04, 0.002, solid(0xc02a1e, 0.4), 0.06, 0.148, 0.0527, g)); needle.userData.fixed = true;
  const knob = cyl(0.026, 0.028, 0.022, solid(0xc8c4b8, 0.35, 0.4), 0.115, 0.075, 0.06, g, 24); knob.rotation.x = PI / 2; rest(knob);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; rest(box(0.004, 0.022, 0.004, solid(0x9a968c, 0.4, 0.4), Math.cos(a) * 0.027, 0, Math.sin(a) * 0.027, knob)); }   /* the ridges you grip */
  rest(box(0.004, 0.006, 0.02, black, 0, 0.012, 0.014, knob));   /* the pointer line on its face */
  const vol = cyl(0.016, 0.017, 0.016, solid(0xc8c4b8, 0.35, 0.4), 0.045, 0.075, 0.057, g, 18); vol.rotation.x = PI / 2; rest(vol);
  for (let i = 0; i < 3; i++) { const bt = rest(new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.012, 0.01, 1, 0.003), i === 0 ? solid(0xd84a2a, 0.5) : solid(0x3a3c40, 0.5))); bt.position.set(0.04 + i * 0.026, 0.202, 0.02); g.add(bt); }   /* band buttons on top */
  rest(box(0.05, 0.012, 0.003, trim, -0.075, 0.18, 0.0505, g));   /* the maker's badge */
  for (const x of [-0.14, 0.14]) rest(cyl(0.008, 0.008, 0.03, trim, x, 0.212, 0, g, 8));   /* the handle's two posts */
  const handle = rest(new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.014, 0.022, 2, 0.006), black)); handle.position.set(0, 0.232, 0); g.add(handle);
  const aerial = grp(g, 0.145, 0.205, -0.035); aerial.userData.noBatch = true;
  rest(cyl(0.009, 0.009, 0.012, trim, 0, 0.006, 0, aerial, 8));   /* the swivel */
  [0.0055, 0.0045, 0.0037, 0.003].forEach((r0, i) => rest(cyl(r0, r0, 0.1, trim, 0, 0.06 + i * 0.095, 0, aerial, 8)));
  { const tip = rest(new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), trim)); tip.position.set(0, 0.395, 0); aerial.add(tip); }
  aerial.scale.y = 0.35;
  g.userData = { knob, dial, aerial, needle }; g.userData.noBatch = true; return g;
}
export function tins(n = 6, seed = 3) { const g = grp(), r = rng(seed), cols = [0xc84a3a, 0x3a7a4a, 0xd8b030, 0x4a6aa8]; for (let i = 0; i < n; i++) cyl(0.045, 0.045, 0.1, solid(cols[i % 4], 0.5, 0.3), (i % 3) * 0.1 - 0.1, 0.05 + Math.floor(i / 3) * 0.1, (r() - 0.5) * 0.04, g, 8); return g; }
export function bread() { const g = grp(); for (let i = 0; i < 3; i++) box(0.26, 0.14, 0.14, solid(0xd0a060, 0.95), 0, 0.07 + i * 0.145, 0, g).rotation.y = i * 0.2; return g; }
export function candle() { const g = grp(); cyl(0.02, 0.02, 0.14, solid(0xf0e8d0, 0.9), 0, 0.07, 0, g, 6); const f = candleFlame({ seed: 3 }); f.position.y = 0.14; g.add(f); return g; }   /* a real flame (engine/flame.js); it was a yellow ball */

/* ---------- the shop: a small block building with a counter hatch, goods and a sign ---------- */
export function shop({ name = "BEV'S SHOP", roof = 'on', seed = 5 } = {}) {
  const g = house({ w: 5.4, d: 4, h: 2.7, style: 'block', wall: [236, 214, 150], roofRgb: [160, 80, 70], roof, shutters: roof === 'on' ? 'open' : 'closed', seed, porch: false, door: ['shopDoor', { step: 0 }] });   /* a board door barred for the night, behind the counter (no step: the counter stands in front of it) */
  box(5.0, 0.1, 1.0, solid(0x5a4a3a, 0.9), 0, 1.06, 2.5, g); for (const x of [-2.3, 0, 2.3]) box(0.1, 1.0, 0.9, WOOD, x, 0.5, 2.5, g);   /* the counter on the street side */
  const sw = Math.max(2.6, Math.min(4.2, 0.25 * name.length));   /* the board is as long as its name needs (MISS ADA'S SHOP ran off a board made for BEV'S SHOP) */
  const sg = plane(sw, 0.62, std(T.sign(name, 512, Math.round(512 * 0.62 / sw), '#f2c43a', '#3a1a10', `700 ${Math.round(78 * 2.6 / sw)}px Georgia, serif`), 0.9), 0, 2.4, 2.05, g); sg.material = sg.material.clone(); sg.material.side = THREE.DoubleSide;
  for (const x of [-1.2, 1.2]) box(0.07, 0.4, 0.07, WOODD, x, 2.2, 2.05, g);   /* the sign's two posts, standing on the counter's front */
  box(0.07, 1.4, 0.07, WOODD, -1.2, 1.7, 2.05, g); box(0.07, 1.4, 0.07, WOODD, 1.2, 1.7, 2.05, g);
  return g;
}
export function shopGoods() { const g = grp(); for (let i = 0; i < 5; i++) { const t = tins(6, i + 1); t.position.set(-2 + i * 0.42, 1.11, 2.5); g.add(t); } const b = bread(); b.position.set(1.0, 1.11, 2.4); g.add(b); for (let i = 0; i < 4; i++) { const j = jug(); j.position.set(0.3 + i * 0.26, 1.11, 2.7); g.add(j); } return g; }

/* ---------- wreckage ---------- */
export function zincSheet({ len = 2.4, curl = 0.4, seed = 1, rgb = [150, 154, 150] } = {}) {   /* a loose sheet, bent and curled. Lies on the ground, or leans on something. */
  const r = rng(seed), geo = new THREE.PlaneGeometry(0.8, len, 3, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / len + 0.5), u = p.getX(i) / 0.8; p.setZ(i, curl * t * t * (1.2 + u * 0.5) + Math.sin(t * 9 + seed) * 0.03); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, zincMat(rgb, 1, len / 0.9)); m.rotation.x = -PI / 2; const g = grp(); g.add(m); m.position.y = 0.06 + curl * 0.35; m.position.z = 0; m.rotation.z = (r() - 0.5) * 0.3;
  const sk = mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), solid(0x6a5a4a, 1), 0, 0.06, -len * 0.3, g); sk.visible = true; return g;
}
export function plank(len = 1.6, seed = 1) { const r = rng(seed), g = grp(); const b = box(0.14, 0.04, len, RAW, 0, 0.04, 0, g); b.rotation.y = (r() - 0.5) * 3; b.rotation.z = (r() - 0.5) * 0.1; return g; }
export function branch(len = 2.2, seed = 1) {   /* a limb torn off by the wind, its leaves gone dry and brown (engine leaf cards, browned) */
  const r = rng(seed), g = grp(); const c = cyl(0.05, 0.08, len, solid(0x6a4c33, 1), 0, 0.14, 0, g, 6); c.rotation.z = PI / 2; c.rotation.y = r() * 3;
  const list = []; for (let i = 0; i < 3; i++) list.push([(r() - 0.5) * len * 0.6, 0.22, (r() - 0.5) * 0.7, 0.32 + r() * 0.16, 0.45]);
  const lv = new THREE.Mesh(leafCrownGeo(list, { seed, tint: [1, 1, 1] }), dryLeafMat('leaf')); lv.userData.leaves = lv.userData.floraPart = lv.userData.veg = true; g.add(lv); return g; }
export function mattress(c = 0xd8c8a0) { const g = grp(), m = box(1.9, 0.18, 0.95, solid(c, 1), 0, 0.12, 0, g); m.rotation.y = 0; box(1.9, 0.02, 0.95, solid(0x6a5a4a, 1), 0, 0.02, 0, g); return g; }
/* the way the wind blew: every tree and pole that still stands leans this way (the Gleaner, 2 November 2025, of Black River: trees and light poles
   "stood frozen, tilted in the direction of the wind that broke them") */
export const WIND_LEAN = { ry: 0.5, lean: 0.2 };
/* a tree stripped by the wind: the engine's tree (a real trunk and bent limbs in bark) with no leaves at all, as the photographs of the west after Melissa show. It was a post and five sticks. */
export function bareTree(h = 5.5, seed = 1) { const g = grp(), t = makeTree({ kind: 'broad', h, seed: seed + 3, bare: true }); g.add(t); return g; }
export function snappedPalm(h = 6, seed = 1) {   /* a palm broken half way: a jagged stump and the top lying where it fell */
  const r = rng(seed), g = grp(), M = solid(0x8a7156, 1); const s = cyl(0.17, 0.26, h * 0.5, M, 0, h * 0.25, 0, g, 8); mesh(new THREE.ConeGeometry(0.2, 0.5, 5), solid(0xb89a70, 1), 0.05, h * 0.5 + 0.15, 0, g).rotation.z = 0.2;
  const top = grp(g, 0.8, 0.28, 0.3); top.rotation.y = r() * 6; const t = cyl(0.15, 0.17, h * 0.5, M, h * 0.25, 0, 0, top, 8); t.rotation.z = PI / 2;
  for (let i = 0; i < 6; i++) { const f = box(1.5 + r(), 0.02, 0.5, solid(0x5a6a2a, 1), h * 0.5 + 0.8, 0.12, (r() - 0.5) * 1.6, top); f.rotation.y = (r() - 0.5) * 1.4; } return g;
}
export function fallenTree({ len = 7.5, seed = 1 } = {}) {   /* a big tree on its side with the root plate standing up at one end. Its centre is the middle of the trunk; it lies along x. */
  const r = rng(seed), g = grp(), bark = barkMat();
  /* the engine's tree laid on its side: a real trunk and limbs, its crown torn thin (it was a plain log with sticks and green balls) */
  const t = makeTree({ kind: 'broad', h: len * 1.25, seed: seed + 11, bare: true, spread: 0.75 }); t.rotation.z = -PI / 2; t.position.set(-len / 2, 0.55, 0); g.add(t);
  /* the root plate (review, 13 December 2026: it was a flat brown disc with a few sticks): a torn, lumpy mass of wet earth standing on edge, thicker at
     the bottom, with roots of every size coming out of its face and rim, and the dark pit it was pulled from beside it */
  const RX = -len / 2 - 0.35, RY = 1.42;
  const pg = new THREE.IcosahedronGeometry(1.45, 4), pp = pg.attributes.position, v = new THREE.Vector3(), cols = [], cA = new THREE.Color(0x3e2b1c), cB = new THREE.Color(0x6a4a30), cC = new THREE.Color(0x7d5232);
  for (let i = 0; i < pp.count; i++) {
    v.fromBufferAttribute(pp, i); const u = v.clone().normalize();
    const n = 0.86 + 0.1 * Math.sin(u.y * 5.3 + seed) * Math.cos(u.z * 4.1) + 0.06 * Math.sin(u.z * 11.7 + u.y * 7.3) + 0.04 * Math.cos(u.y * 17.1 - u.z * 13.3);
    v.copy(u).multiplyScalar(1.45 * n); v.x *= 0.3 + 0.12 * Math.max(0, -u.y); if (v.y < -1.38) v.y = -1.38;   /* a plate, thicker low down, flat where it meets the lane */
    pp.setXYZ(i, v.x, v.y, v.z);
    const m = 0.5 + 0.5 * Math.sin(u.y * 9.1 + u.z * 6.7); cols.push(...cA.clone().lerp(m > 0.8 ? cC : cB, m * 0.8).toArray());
  }
  pg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); pg.computeVertexNormals();
  const plate = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); plate.position.set(RX, RY, 0); g.add(plate); plate.castShadow = true;
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 0.95 });
  const rootOut = (len0, r0, from, dir) => { const L = len0, c = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.25, r0, L, 6, 3), rootMat); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); c.quaternion.copy(q); c.position.copy(from).addScaledVector(dir.clone().normalize(), L / 2); g.add(c); };
  /* roots (13 December 2026: long straight spikes all round made it a sea urchin): most of a root plate's roots are torn off short at its face and
     rim; a few thick ones trail from the bottom edge back into the pit, and thin ones hang down from the rim */
  const bent = (pts, r0) => { const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, r0, 6, false), rootMat); g.add(c); return c; };
  for (let i = 0; i < 16; i++) {   /* thin roots from the rim, curling back towards the trunk and drooping */
    const a = (i / 16) * PI * 2 + r() * 0.3; if (Math.sin(a) < -0.6) continue;
    const rr = 1.1 + r() * 0.1, y0 = RY + Math.sin(a) * rr, z0 = Math.cos(a) * rr, L = 0.25 + r() * 0.35;
    bent([new THREE.Vector3(RX + 0.05, y0, z0), new THREE.Vector3(RX + 0.1 + L * 0.3, y0 + Math.sin(a) * L * 0.35 - L * 0.2, z0 + Math.cos(a) * L * 0.35), new THREE.Vector3(RX + 0.15 + L * 0.6, y0 + Math.sin(a) * L * 0.4 - L * 0.55, z0 + Math.cos(a) * L * 0.45)], 0.012 + r() * 0.012);
  }
  for (let i = 0; i < 4; i++) {   /* thick main roots torn from the bottom edge, running down into the pit */
    const z0 = (i - 1.5) * 0.45 + (r() - 0.5) * 0.15, y0 = RY - 1.05 - r() * 0.15;
    bent([new THREE.Vector3(RX - 0.15, y0 + 0.1, z0), new THREE.Vector3(RX - 0.5, y0 - 0.15, z0 * 1.1), new THREE.Vector3(RX - 0.85 - r() * 0.3, 0.06, z0 * 1.2)], 0.05 + r() * 0.03);
  }
  for (let i = 0; i < 18; i++) {   /* broken root ends in the face, short and pointing a little down */
    const a = r() * PI * 2, rr = Math.sqrt(r()) * 1.0, from = new THREE.Vector3(RX - 0.3, RY + Math.sin(a) * rr * 0.9, Math.cos(a) * rr);
    rootOut(0.06 + r() * 0.16, 0.015 + r() * 0.03, from, new THREE.Vector3(-1, -0.25 + (r() - 0.5) * 0.4, (r() - 0.5) * 0.4));
  }
  for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + r() * 0.07, 0), solid(0x8a8478, 0.9)); st.position.set(RX - 0.32 - r() * 0.1, RY - 0.4 + r() * 1.2, (r() - 0.5) * 1.8); g.add(st); }   /* stones in the earth */
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1.0, 20), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [1, 1], [70, 52, 38]), roughness: 1 }));   /* wet dark earth (engine/ground.js) */ pit.rotation.x = -PI / 2; pit.scale.set(0.75, 1.35, 1); pit.position.set(RX - 0.95, 0.025, 0); g.add(pit);   /* the hole it came out of */
  /* clods of wet earth still clinging to the root face: the tree look shakes them loose and they drop to the ground (userData.clods; each has its .top and .bottom height) */
  const soil = solid(0x4a3422, 1); g.userData.clods = [[-0.35, 0.5], [0.2, -0.6], [-0.1, 0.9], [0.4, 0.2]].map(([dy, dz]) => { const c = mesh(new THREE.IcosahedronGeometry(0.12, 0), soil, RX - 0.36, RY + dy, dz, g); c.userData.top = c.position.y; c.userData.x0 = c.position.x; c.userData.bottom = 0.08; return c; });
  return g;
}
export function cutLogs({ seed = 1 } = {}) { const r = rng(seed), g = grp(), M = solid(0x6a4c33, 1), E = solid(0xc8a070, 1); for (let i = 0; i < 6; i++) { const L = 0.7 + r() * 0.5, c = cyl(0.5 - i * 0.03, 0.52 - i * 0.03, L, M, (r() - 0.5) * 2, 0.45, i * 0.8 - 2, g, 10); c.rotation.z = PI / 2; c.rotation.y = r() * 0.6; mesh(new THREE.CircleGeometry(0.48, 10), E, c.position.x + L / 2 + 0.01, 0.45, c.position.z, g).rotation.y = PI / 2; } return g; }
/* a leaning pole with its wires down: the wires lie on the ground (never touch fallen wires, the game says) */
export function leaningPole({ lean = 0.35, seed = 1, wires = true } = {}) {
  const r = rng(seed), g = grp(); const p = pole(7.2); p.rotation.z = lean; g.add(p);
  if (wires) for (const dz of [-0.4, 0.4]) { const tx = -Math.sin(lean) * 7, ty = Math.cos(lean) * 7, L = 8 + r() * 3, w = box(L, 0.025, 0.025, solid(0x1a1a1c, 0.6), tx - L / 2 - 0.1, 0.03, dz, g); w.rotation.y = (r() - 0.5) * 0.15; const hang = cyl(0.012, 0.012, ty - 0.1, solid(0x1a1a1c, 0.6), tx, ty / 2, dz, g, 4); hang.rotation.z = Math.atan2(0.3, 1) * 0.1; }
  return g;
}
export function tarpOnGround() { const g = grp(); const t = box(2.4, 0.04, 1.8, solid(0x2a6ab0, 0.7), 0, 0.03, 0, g); t.rotation.y = 0.3; return g; }
export function clothes() { const g = grp(), cols = [0xe8505b, 0x3ba0a0, 0xf0c040, 0xf0ece0]; for (let i = 0; i < 4; i++) { const c = box(0.4, 0.02, 0.3, solid(cols[i], 1), (i - 1.5) * 0.35, 0.03 + i * 0.01, (i % 2) * 0.2, g); c.rotation.y = i * 0.9; } return g; }
export function kerosene() { const g = grp(); cyl(0.07, 0.09, 0.12, solid(0x7a8088, 0.5, 0.5), 0, 0.06, 0, g, 10); cyl(0.05, 0.065, 0.2, solid(0xe8e0c8, 0.2, 0, { transparent: true, opacity: 0.55 }), 0, 0.22, 0, g, 10); mesh(new THREE.SphereGeometry(0.03, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffd078 }), 0, 0.2, 0, g); return g; }

/* a board house the wind flattened (Westmoreland's MP, Gleaner, 29 October 2025: "wooden houses had been flattened"; the Gleaner's pictures of Retirement
   district show board houses flat). The floor still stands on its blocks; the walls lie outward as whole panels of boards, one propped on the floor's
   edge; roof timbers and zinc lie across them; the door and a window frame are in the heap. w by d is the floor. */
export function flattenedHouse({ w = 5, d = 4, wall = [196, 172, 128], seed = 1 } = {}) {
  const r = rng(seed), g = grp(), boards = std(T.plank(wall, 7, [2, 1]), 0.9), dark = solid(0x4a3a2a, 1), timber = solid(0x7a5c3e, 1);
  box(w, 0.14, d, std(T.plank([120, 92, 62], 8, [2, 2]), 0.95), 0, 0.42, 0, g); for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) box(0.3, 0.36, 0.3, solid(0x8a8a84, 1), x, 0.18, z, g);   /* the floor on its blocks */
  const panel = (len, x, z, ry, tilt, y = 0.08) => { const pnl = grp(g, x, y, z); pnl.rotation.y = ry; const m = box(len, 0.06, 2.3, boards, 0, 0, 1.15, pnl); pnl.rotation.x = tilt; for (const k of [-1, 1]) box(0.08, 0.08, 2.3, dark, k * (len / 2 - 0.1), 0.05, 1.15, pnl); return m; };
  panel(w, 0, d / 2 + 0.1, 0, 0.06); panel(d, w / 2 + 0.1, 0, PI / 2, 0.1); panel(d, -w / 2 - 0.1, 0, -PI / 2, 0.04); panel(w, 0, -d / 2 + 0.2, PI, -0.55, 0.5);   /* three walls flat on the ground, the back one fallen in across the floor */
  for (let i = 0; i < 6; i++) { const t = box(0.07, 0.1, 2.6 + r() * 1.2, timber, (r() - 0.5) * w * 1.1, 0.55 + r() * 0.35, (r() - 0.5) * d * 0.9, g); t.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.3); }   /* rafters */
  for (let i = 0; i < 5; i++) { const z = zincSheet({ len: 1.8 + r() * 0.8, curl: 0.15 + r() * 0.5, seed: seed * 7 + i, rgb: [150, 132, 118] }); z.position.set((r() - 0.5) * (w + 2.5), 0.3 + r() * 0.5, (r() - 0.5) * (d + 2.5)); z.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.4); g.add(z); }
  return g;
}

/* a heap of roofing: twisted grey zinc sheets and splintered timber thrown together (the photographs show these heaps everywhere) */
export function zincHeap({ seed = 1, n = 7, spread = 1.6 } = {}) {
  const r = rng(seed), g = grp(), timber = solid(0x7a644a, 1);
  for (let i = 0; i < n; i++) { const z = zincSheet({ len: 1.6 + r() * 1.4, curl: 0.35 + r() * 0.6, seed: seed * 13 + i, rgb: r() < 0.75 ? [150, 154, 152] : [128, 112, 100] }); z.position.set((r() - 0.5) * spread, 0.12 + i * 0.07, (r() - 0.5) * spread); z.rotation.set((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.6); g.add(z); }
  for (let i = 0; i < n; i++) { const t = box(0.06, 0.09, 1.4 + r() * 1.8, timber, (r() - 0.5) * spread * 1.3, 0.1 + r() * 0.5, (r() - 0.5) * spread * 1.3, g); t.rotation.set((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.5); }
  return g;
}
