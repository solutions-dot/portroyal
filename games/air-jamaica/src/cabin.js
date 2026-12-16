/* The cabin of a single-aisle Air Jamaica jet in the 2000s, for chapter 3, "The flying chef" (docs/games/air-jamaica.md, "Scene B").
   WHAT IS A GENERAL PICTURE: the source says the flying chef flew on several flights a week, talked to passengers and asked how they liked the dishes (JIS,
   21 March 2004); it does not say he cooked on board, and he was on some flights, not all (owner, 26 November 2026), so the game says neither. And
   no photograph of the cabin of those years has been looked at. The cabin follows the common layout of a single-aisle jet of the time (an Airbus A320
   is 3.7 m wide inside, with three seats each side of one aisle); the seat cloth, the panels and the galley are general, and the aisle is a little
   wider than a real one so the player can pass. Do not call it a copy of Air Jamaica's own cabin.
   Local axes: the nose is toward -z, the floor is y = 0, the aisle runs along x = 0. */
import * as THREE from "three";
import { grp, mesh, box, cyl, solid, cv } from "./gfx.js";
import { drawBird } from "./planes.js";
import { kitDress } from "../../../engine/building-tex.js";

export const CABIN = {
  half: 1.95, // the side walls: 3.9 m across, a little wider than a real A320's 3.7 m, so the aisle can be wider (owner, 25 November 2026: "the cabin needs a bit more space to move")
  aisle: 0.56, // half the aisle's width (1.12 m; a real one is about half that: a game's allowance, so you can walk past people)
  rows: [-2.8, -1.7, -0.6, 0.5, 1.6], // 1.1 m apart (owner, 25 November 2026: more space between one row and the next); // each row's seat cushion centre, along z: 95 cm apart, so a passenger has room for knees, hands and a tray (at 80 cm, with these thick seats, the seat ahead was against his chest: owner, 24 November 2026)
  seatX: [0.8, 1.25, 1.7], // the three seats of a side, from the aisle out
  seatTop: 0.48,
  front: -4.7, // the front wall of the galley
  back: 3.75, // the curtain at the back: 0.8 m more room behind the last row
  trolley: { x: -0.32, z: -4.05 },   /* to the left of the opening (its left edge in line with the left-hand screen; owner, 26 November 2026: "move the cart over a little to the left"), so the chef stands clear at its handle end, in view from the aisle */
  counter: { z0: -4.7, z1: -4.28, top: 1.0 },
};
const M = {
  seat: solid(0x2b4a8c, 0.9),
  seatDark: solid(0x1e3566, 0.9),
  head: solid(0xe9e6dc, 0.9),
  wall: solid(0xdedcd4, 0.8),
  ceiling: solid(0xeceae2, 0.8),
  bin: solid(0xd6d4cc, 0.75),
  binDoor: (() => { const m = solid(0xe2e0d8, 0.7); m.side = THREE.DoubleSide; return m; })(),
  floor: solid(0x56607a, 0.95),
  metal: solid(0xb8bcbc, 0.35, 0.7),
  steel: solid(0xc9cdcf, 0.25, 0.85),
  dark: solid(0x2a2d30, 0.7),
  tray: solid(0x9a9c98, 0.7),
  cloth: solid(0xf4f2ec, 0.9),
  plate: solid(0xf7f7f2, 0.4),
  curtain: solid(0x2f4f8f, 0.95),
};
/* the sky outside each window: bright blue going pale at the bottom, with a few clouds below */
function skyTexture(dusk) {
  if (dusk) /* evening over the sea near Kingston (owner, 30 November 2026: "better visuals out the window"): a deep blue sky going violet, pink and gold to
     the horizon, long cloud streaks lit from below, the sun low over the sea with its glittering path, the Blue Mountains dark against the glow with the
     lights of Kingston and the coast at their foot, the sea darkening toward the plane. It wraps left to right, so it can drift past the window. */
    return cv(512, 512, (x, W, H) => {
      const HZ = H * 0.6, wrap = (fn) => { for (const dx of [0, -W, W]) { x.save(); x.translate(dx, 0); fn(); x.restore(); } };
      const g = x.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, "#1c2a55"); g.addColorStop(0.45, "#5a4f86"); g.addColorStop(0.75, "#d07c78"); g.addColorStop(0.93, "#f4b15c"); g.addColorStop(1, "#fbd08a");
      x.fillStyle = g; x.fillRect(0, 0, W, HZ);
      const sx = W * 0.28, sy = HZ - 10;   /* the sun, half down into the haze */
      wrap(() => { const sg = x.createRadialGradient(sx, sy, 2, sx, sy, 120); sg.addColorStop(0, "rgba(255,240,200,1)"); sg.addColorStop(0.12, "rgba(255,214,140,.9)"); sg.addColorStop(0.4, "rgba(250,170,100,.35)"); sg.addColorStop(1, "rgba(250,150,100,0)"); x.fillStyle = sg; x.fillRect(sx - 130, sy - 130, 260, 260); });
      let r = 11; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
      for (let k = 0; k < 26; k++) {   /* cloud streaks: long, thin, lit pink and gold on their undersides */
        const cx = R() * W, cy = H * 0.12 + R() * HZ * 0.7, len = 60 + R() * 160, th = 3 + R() * 7, warm = cy / HZ;
        wrap(() => { const cg = x.createLinearGradient(0, cy - th, 0, cy + th); cg.addColorStop(0, `rgba(${Math.round(90 + 120 * warm)},${Math.round(80 + 70 * warm)},${Math.round(130 - 30 * warm)},.55)`); cg.addColorStop(1, `rgba(255,${Math.round(150 + 60 * warm)},${Math.round(120 + 20 * warm)},.75)`);
          x.fillStyle = cg; x.beginPath(); x.ellipse(cx, cy, len, th, 0, 0, Math.PI * 2); x.fill(); });
      }
      /* the Blue Mountains along the horizon, layered: a far pale ridge and a nearer dark one */
      for (const [base, amp, col, seed] of [[HZ - 2, 34, "#6a4f6e", 3], [HZ + 1, 22, "#2f2840", 7]]) {
        x.fillStyle = col; x.beginPath(); x.moveTo(0, HZ + 4);
        for (let px = 0; px <= W; px += 4) { const t = (px / W) * Math.PI * 2, h = amp * (0.55 + 0.25 * Math.sin(t * 2 + seed) + 0.15 * Math.sin(t * 5 + seed * 2) + 0.05 * Math.sin(t * 13 + seed)) * (px > W * 0.42 ? 1 : 0.25 + 0.75 * (px / (W * 0.42))); x.lineTo(px, base - h); }
        x.lineTo(W, HZ + 4); x.closePath(); x.fill();
      }
      /* the sea: dark blue going darker toward the plane, a glitter path under the sun */
      const sg2 = x.createLinearGradient(0, HZ, 0, H); sg2.addColorStop(0, "#3c3d5c"); sg2.addColorStop(0.3, "#23284a"); sg2.addColorStop(1, "#0f1428"); x.fillStyle = sg2; x.fillRect(0, HZ + 2, W, H - HZ);
      for (let k = 0; k < 160; k++) { const y = HZ + 4 + Math.pow(R(), 1.6) * (H - HZ) * 0.8, spread = 6 + (y - HZ) * 0.35, px = sx + (R() - 0.5) * 2 * spread, w = 3 + R() * 10 * (1 - (y - HZ) / H);
        wrap(() => { x.fillStyle = `rgba(255,${Math.round(190 + R() * 50)},140,${(0.25 + R() * 0.5) * (1 - (y - HZ) / (H - HZ))})`; x.fillRect(px - w / 2, y, w, 1.5); }); }
      /* the lights of Kingston and the coast at the mountains' foot: warm points with a soft glow, in clusters, the city the brightest */
      for (let k = 0; k < 120; k++) { const cl = R(), px = W * (0.5 + 0.45 * cl) + (R() - 0.5) * 30, py = HZ + 1 + R() * 3, a = cl > 0.6 ? 0.95 : 0.7;
        wrap(() => { const lg = x.createRadialGradient(px, py, 0, px, py, 4); lg.addColorStop(0, `rgba(255,226,150,${a})`); lg.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = lg; x.fillRect(px - 4, py - 4, 8, 8); }); }
    });
  /* by day, high over the sea on the way to Toronto: deep blue overhead, pale at the horizon, a soft haze, the sea far below, and banks of cloud at several heights,
     brighter on top and grey-blue underneath; it wraps left to right so it can drift past like the evening one */
  return cv(512, 512, (x, W, H) => {
    const HZ = H * 0.55, wrap = (fn) => { for (const dx of [0, -W, W]) { x.save(); x.translate(dx, 0); fn(); x.restore(); } };
    const g = x.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, "#2f6fc2"); g.addColorStop(0.6, "#6fa8e0"); g.addColorStop(1, "#cfe3f3"); x.fillStyle = g; x.fillRect(0, 0, W, HZ);
    const sea = x.createLinearGradient(0, HZ, 0, H); sea.addColorStop(0, "#9ec0d8"); sea.addColorStop(0.3, "#3d7fa6"); sea.addColorStop(1, "#1e5a82"); x.fillStyle = sea; x.fillRect(0, HZ, W, H - HZ);
    let r = 5; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 46; k++) {   /* clouds: flat-bottomed puffs, lit on top, shaded underneath; the lower ones are bigger and nearer */
      const cy = HZ - 10 + R() * (H - HZ) * 0.9, cx = R() * W, sc = 0.5 + ((cy - HZ) / (H - HZ)) * 1.6;
      wrap(() => { for (let b = 0; b < 6; b++) { const bx = cx + (b - 2.5) * 16 * sc + (R() - 0.5) * 10, by = cy - R() * 8 * sc, br = (9 + R() * 10) * sc;
        const cg = x.createRadialGradient(bx, by - br * 0.3, br * 0.2, bx, by, br); cg.addColorStop(0, "rgba(255,255,255,.95)"); cg.addColorStop(0.7, "rgba(232,240,248,.85)"); cg.addColorStop(1, "rgba(190,206,224,0)"); x.fillStyle = cg; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); }
        x.fillStyle = "rgba(150,170,196,.35)"; x.fillRect(cx - 50 * sc, cy + 2 * sc, 100 * sc, 3 * sc); });
    }
    const hz = x.createLinearGradient(0, HZ - 14, 0, HZ + 10); hz.addColorStop(0, "rgba(255,255,255,0)"); hz.addColorStop(0.5, "rgba(255,255,255,.55)"); hz.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = hz; x.fillRect(0, HZ - 14, W, 24);
  });
}
/* one seat: a cushion, a back with a pale head cover, arms between, and a fold-down tray on the back */
/* a rounded, padded block: the corners eased and the edges bevelled, so a seat reads as upholstery and not a box (owner, 30 November 2026: "make the
   interior of the plane look detailed as well.. more polished") */
const _pad = new Map();
function padGeo(w, h, d, r = 0.03, bv = 0.012) {
  const key = [w, h, d, r, bv].join(","); if (_pad.has(key)) return _pad.get(key);
  const sh = new THREE.Shape(), a = w / 2, b = h / 2;
  sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b); sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.005, d - 2 * bv), bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: bv > 0.015 ? 4 : 2, curveSegments: 4 }); geo.translate(0, 0, -(d - 2 * bv) / 2);
  _pad.set(key, geo); return geo;
}
const pad = (parent, w, h, d, mat, x, y, z, r, bv) => { const m = new THREE.Mesh(padGeo(w, h, d, r, bv), mat); m.position.set(x, y, z); parent.add(m); return m; };
const cloth = solid(0xf3f1ea, 0.95), seamMat = solid(0x14264e, 0.9);
const SOFT = new THREE.SphereGeometry(1, 16, 10), ROLL = new THREE.CapsuleGeometry(0.05, 0.32, 4, 10);   /* the seats' soft swellings and rolls, shared */
const RECLINE = 0.24;   /* the seat back's lean, rad: an economy seat upright for landing sits about 14 degrees back from vertical */
function seat(g, x, z, trayDown = false, firstInBlock = false) {
  const s = grp(g, x, 0, z);
  /* a puffy economy seat of about 1970 (owner, 15 December 2026: "do they look like plane seats? Puffy? pillows etc?"): a deep cushion with a rolled
     front edge, a back that swells at the small of the back and the shoulders, a rolled top, and a soft headrest under its white cover, with the
     cover's flap hanging over the top at the back. The swellings are part of the upholstery, so they sit into the back on purpose */
  const soft = (parent, sx, sy, sz, mat, x, y, z) => { const m = new THREE.Mesh(SOFT, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
  const roll = (parent, r, len, mat, x, y, z) => { const m = new THREE.Mesh(ROLL, mat); m.scale.set(r / 0.05, len / 0.42, r / 0.05); m.rotation.z = Math.PI / 2; m.position.set(x, y, z); parent.add(m); return m; };
  const cush = pad(s, 0.4, 0.46, 0.13, M.seat, 0, CABIN.seatTop - 0.065, 0, 0.06, 0.035); cush.rotation.x = Math.PI / 2;   /* the cushion, soft at every edge */
  roll(s, 0.05, 0.36, M.seat, 0, CABIN.seatTop - 0.07, -0.205);   /* its rolled front edge under the knees */
  /* the back leans back, about 14 degrees off upright, turning about its foot at the back of the cushion; everything on it goes with it
     (owner, 15 December 2026: "are they leaning the right way?": it was tipped 7 degrees forward, over the cushion and the person sitting on it) */
  const bk = grp(s, 0, CABIN.seatTop, 0.25); bk.rotation.x = RECLINE;
  pad(bk, 0.4, 0.66, 0.1, M.seat, 0, 0.34, 0, 0.08, 0.03);   /* the back: 40 cm on 45 cm spacing, so a gap shows between one seat and the next (owner, 15 December 2026: "without a line inbetween, it reads like a bench") */
  soft(bk, 0.17, 0.13, 0.03, M.seat, 0, 0.2, -0.045);   /* the swell at the small of the back */
  soft(bk, 0.18, 0.12, 0.022, M.seat, 0, 0.44, -0.045);   /* and at the shoulders */
  roll(bk, 0.055, 0.38, M.seat, 0, 0.67, 0);   /* the rolled top */
  pad(bk, 0.3, 0.17, 0.06, cloth, 0, 0.6, -0.055, 0.06, 0.025);   /* the headrest, a soft pillow under its white cover */
  const flap = box(0.26, 0.1, 0.008, cloth, 0, 0.66, 0.059, bk); flap.userData.rests = true;   /* the cover's flap, hanging over the top at the back */
  box(0.006, 0.44, 0.004, seamMat, 0, 0.32, -0.051, bk);   /* the seam down the back's middle */
  for (const sx of firstInBlock ? [-1, 1] : [1]) {   /* a padded arm in the gap on each side, on its post: neighbours share the arm between them, so each seat draws the one on its +x side and the first in a block also its -x one (two arms in one place flickered) */
    const arm = pad(s, 0.045, 0.4, 0.05, M.seatDark, sx * 0.225, CABIN.seatTop + 0.14, 0.04, 0.02); arm.rotation.x = Math.PI / 2;
    box(0.03, 0.2, 0.05, M.dark, sx * 0.225, CABIN.seatTop + 0.02, 0.06, s);
  }
  box(0.36, 0.42, 0.11, M.seatDark, 0, 0.21, 0.02, s);   /* the pedestal under the cushion */
  box(0.4, 0.04, 0.34, M.dark, 0, 0.02, 0.02, s);   /* its foot on the floor rails */
  const belt = box(0.05, 0.012, 0.3, solid(0x6a7488, 0.6), -0.1, CABIN.seatTop + 0.005, -0.02, s); belt.rotation.y = 0.15;   /* the seat belt lying across the cushion */
  box(0.05, 0.016, 0.07, M.metal, 0.1, CABIN.seatTop + 0.008, -0.1, s);   /* its buckle */
  box(0.36, 0.24, 0.012, M.seatDark, 0, 0.02, 0.051, bk);   /* the seat pocket on the back, where the magazine is kept */
  box(0.36, 0.012, 0.05, M.seatDark, 0, -0.095, 0.031, bk);
  if (trayDown) { box(0.38, 0.02, 0.26, M.tray, 0, 0.84, 0.42, s); box(0.38, 0.022, 0.012, M.metal, 0, 0.84, 0.552, s); }   /* 84 cm up: over the thighs and the hands resting on them, with room; a bright rim at its edge */
  else { box(0.34, 0.26, 0.02, M.tray, 0, 0.42, 0.055, bk); box(0.05, 0.02, 0.012, M.metal, 0, 0.52, 0.067, bk); }   /* the stowed tray and its latch, on the back */
  return s;
}
/* one overhead bin door: a curved face from its foot at (xi, bot) up to the ceiling's edge at the top, bulging toward the aisle (the -x side; mirrored for the
   other side), len long along z, with a little uv for the surface picture */
function binDoor(xi, bot, top, len, side = 1, mat = M.binDoor) {
  const N = 10, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = xi + 0.18 * t * t - 0.05 * Math.sin(Math.PI * t), y = bot + (top - bot) * t;
    for (const [zz, u] of [[-len / 2, 0], [len / 2, 1]]) { pos.push(side * x, y, zz); uv.push(u * len, t * (top - bot)); } }
  for (let i = 0; i < N; i++) { const a = i * 2; if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }   /* the faces turned toward the aisle on both sides */
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
/* a plate of food: a white plate and the dish on it, made of small soft pieces in the dish's colours */
function dish(kind) {
  const d = grp();
  mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.012, 24), M.plate, 0, 0.006, 0, d);
  const piece = (c, r, x, z, sy = 0.5, y = 0.016) => { const m = mesh(new THREE.SphereGeometry(r, 10, 7), solid(c, 0.75), x, y, z, d); m.scale.y = sy; return m; };
  const R = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  if (kind === "ackee") { /* ackee and saltfish: soft yellow ackee, pale flakes of fish, a few red and green peppers */
    for (let i = 0; i < 9; i++) piece(0xf0c63a, 0.016, (R(i) - 0.5) * 0.07, (R(i + 9) - 0.5) * 0.07, 0.6);
    for (let i = 0; i < 6; i++) piece(0xece2c8, 0.012, (R(i + 20) - 0.5) * 0.08, (R(i + 30) - 0.5) * 0.08, 0.5);
    for (let i = 0; i < 3; i++) piece(i ? 0x3f8a2e : 0xc8322a, 0.007, (R(i + 40) - 0.5) * 0.06, (R(i + 50) - 0.5) * 0.06, 0.6, 0.024);
  } else if (kind === "calaloo") { /* calaloo and saltfish: dark green leaves with flakes of fish */
    for (let i = 0; i < 10; i++) piece(0x2f6a2a, 0.017, (R(i + 3) - 0.5) * 0.08, (R(i + 13) - 0.5) * 0.08, 0.4);
    for (let i = 0; i < 4; i++) piece(0xe8dcc0, 0.011, (R(i + 23) - 0.5) * 0.06, (R(i + 33) - 0.5) * 0.06, 0.5, 0.022);
  } else if (kind === "rundung") { /* run dung: fish cooked down in a creamy coconut sauce */
    const s = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 20), solid(0xe8d6a8, 0.6), 0, 0.016, 0, d); void s;
    for (let i = 0; i < 3; i++) piece(0xd9b98a, 0.02, (i - 1) * 0.03, 0.005, 0.45, 0.022);
    for (let i = 0; i < 4; i++) piece(0xd8452e, 0.006, (R(i + 60) - 0.5) * 0.06, (R(i + 70) - 0.5) * 0.06, 0.6, 0.026);
  } else if (kind === "festival") { /* festival: sweet fried dumplings, long and golden */
    for (let i = 0; i < 3; i++) { const f = piece(0xd49a3c, 0.016, (i - 1) * 0.032, 0, 0.7, 0.02); f.scale.z = 2.4; f.scale.x = 0.9; f.rotation.y = 0.2 * (i - 1); }
  } else if (kind === "jerk") { /* jerk chicken: dark, spiced pieces */
    for (let i = 0; i < 5; i++) { const p = piece(0x5a2e18, 0.019, (R(i + 80) - 0.5) * 0.07, (R(i + 90) - 0.5) * 0.07, 0.6, 0.02); p.scale.x = 1.3; }
    for (let i = 0; i < 4; i++) piece(0x8a3a1c, 0.008, (R(i + 100) - 0.5) * 0.08, (R(i + 110) - 0.5) * 0.08, 0.6, 0.03);
  }
  return d;
}
/* a silver dome that covers a plate */
function cloche() {
  const c = grp();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.074, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
  dome.material.side = THREE.DoubleSide;
  c.add(dome);
  mesh(new THREE.SphereGeometry(0.012, 8, 6), M.steel, 0, 0.078, 0, c);
  return c;
}
export const DISHES = ["ackee", "calaloo", "rundung", "festival", "jerk"];
export function buildCabin(opts = {}) {
  const g = grp();
  const H = CABIN.half, L = CABIN.front, B = CABIN.back + 0.05, len = B - L, mid = (B + L) / 2;
  /* the floor: carpet with a pattern (small diamonds in two blues, a darker runner down the aisle), and a lit strip along each side of the aisle */
  { const ct = cv(256, 256, (x, W, Hh) => { x.fillStyle = "#4c5a78"; x.fillRect(0, 0, W, Hh); x.strokeStyle = "#5b6b8c"; x.lineWidth = 3;
      for (let a = -Hh; a < W + Hh; a += 32) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a + Hh, Hh); x.stroke(); x.beginPath(); x.moveTo(a + Hh, 0); x.lineTo(a, Hh); x.stroke(); }
      x.fillStyle = "#3d4b69"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(i * 32 + 16, j * 32 + 10); x.lineTo(i * 32 + 22, j * 32 + 16); x.lineTo(i * 32 + 16, j * 32 + 22); x.lineTo(i * 32 + 10, j * 32 + 16); x.closePath(); x.fill(); } });
    ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(H * 2, len);
    const carpet = new THREE.MeshStandardMaterial({ map: ct, roughness: 0.98 }); carpet.userData.noGrain = true;
    box(H * 2, 0.04, len, carpet, 0, -0.02, mid, g);
    box(CABIN.aisle * 2 - 0.12, 0.006, len - 0.1, solid(0x2c3858, 0.98), 0, 0.002, mid, g);
    for (const sg of [-1, 1]) { const strip = box(0.018, 0.012, len - 0.3, new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), sg * (CABIN.aisle - 0.04), 0.012, mid, g); strip.userData.glow = true; strip.userData.noGlow = false; } }
  /* the side walls: a lower panel, the window belt, and the curve up to the bins */
  const skyTex = skyTexture(opts.dusk); skyTex.wrapS = THREE.RepeatWrapping; skyTex.repeat.set(0.5, 1);
  const sky = new THREE.MeshBasicMaterial({ map: skyTex }), blinds = {};
  sky.userData.noGlow = true;
  for (const s of [-1, 1]) {
    box(0.06, 2.18, len, M.wall, s * H, 1.09, mid, g);
    /* the side wall dressed: a darker kick panel along the foot, a pale rail above it, a soft vertical seam between each pair of windows, and a lining
       above the windows that curves in toward the bins */
    box(0.02, 0.5, len, solid(0x8a8f98, 0.8), s * (H - 0.04), 0.27, mid, g);
    box(0.03, 0.04, len, M.metal, s * (H - 0.045), 0.54, mid, g);
    for (let r2 = 0; r2 <= CABIN.rows.length; r2++) box(0.012, 1.0, 0.012, solid(0xc4c2ba, 0.8), s * (H - 0.034), 1.1, (r2 === 0 ? CABIN.rows[0] - 0.6 : CABIN.rows[r2 - 1] + 0.55), g);
    box(0.05, 0.3, len, M.wall, s * (H - 0.06), 1.62, mid, g).rotation.z = s * 0.35;
    for (const [r, z] of CABIN.rows.entries()) {
      /* each window beside the seated passenger's head, forward of his seat back and above the one in front: they sat behind the seat backs, at their
         height, so the seats hid every window (owner, 25 November 2026: "no windows") */
      const WY = 1.18, WZ = z - 0.08;
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.135, 28), sky); w.scale.y = 1.35;   /* an oval that fits inside the frame: a rectangle's corners stood out past it as dark triangles */
      w.position.set(s * (H - 0.032), WY, WZ);
      w.rotation.y = -s * Math.PI / 2;
      g.add(w);
      const rim = new THREE.Mesh(new THREE.RingGeometry(0.155, 0.19, 28), solid(0xc9c7bf, 0.7)); rim.scale.y = 1.35; rim.position.set(s * (H - 0.037), WY, WZ); rim.rotation.y = -s * Math.PI / 2; g.add(rim);   /* the outer surround, a second step out from the frame */
      const fr = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.16, 24), M.bin);
      fr.scale.y = 1.35;
      fr.position.set(s * (H - 0.034), WY, WZ);
      fr.rotation.y = -s * Math.PI / 2;
      g.add(fr);
      blinds[s + ":" + r] = (b => (b.userData.fixed = true, b))(box(0.012, 0.1, 0.26, M.bin, s * (H - 0.04), WY + 0.2, WZ, g)); /* the blind, pushed up; fixed in its track in the wall (audit-reveal) */
    }
    /* the overhead bins, as on a single-aisle jet of the 2000s: deep enough to reach over all three seats, a door to each row that bulges out toward the
       aisle with a latch handle at its foot, the seams between the doors, and the service strip set flush into the bins' underside, with a reading light,
       an air nozzle and a call button over each seat and the row's number on a plate (owner, 15 December 2026: the units hung in the air past a shallow bin) */
    const XI = 0.68, BOT = 1.62, TOP = 2.15, z0 = mid + 0.4 - (len - 1.6) / 2, z1 = mid + 0.4 + (len - 1.6) / 2;
    box(H - 0.02 - XI - 0.1, TOP - BOT, z1 - z0, M.bin, s * ((H - 0.02 + XI + 0.1) / 2), (BOT + TOP) / 2, (z0 + z1) / 2, g);   /* the bin's body against the wall */
    box(H - 0.02 - XI, 0.02, z1 - z0, M.wall, s * ((H - 0.02 + XI) / 2), BOT + 0.01, (z0 + z1) / 2, g);   /* the service strip under it, pale */
    const edges = [z0, ...CABIN.rows.slice(0, -1).map((z, k) => (z + CABIN.rows[k + 1]) / 2 + 0.1), z1];
    for (let k = 0; k < edges.length - 1; k++) {
      const a0 = edges[k] + 0.006, a1 = edges[k + 1] - 0.006;   /* a 12 mm seam between doors */
      const door = binDoor(XI, BOT, TOP, a1 - a0, s); door.position.set(0, 0, (a0 + a1) / 2); g.add(door);
      const zc = (a0 + a1) / 2;
      box(0.022, 0.03, 0.16, M.dark, s * (XI - 0.012), BOT + 0.06, zc, g);   /* the latch handle, a dark grip at the door's foot */
      box(0.006, 0.012, 0.1, M.metal, s * (XI - 0.026), BOT + 0.06, zc, g);
    }
    for (const e of edges.slice(1, -1)) { const gap = binDoor(XI + 0.006, BOT, TOP, 0.016, s, M.dark); gap.position.z = e; gap.castShadow = false; g.add(gap); }   /* the dark gap seen through each seam: the door's own curve, set just behind it (straight bars cut across the curve: owner, 16 December 2026) */
    for (const [r, z] of CABIN.rows.entries()) {
      const plate = cv(64, 32, (x, W, Hh) => { x.fillStyle = "#e8e6de"; x.fillRect(0, 0, W, Hh); x.fillStyle = "#2a2c30"; x.font = "bold 20px sans-serif"; x.textAlign = "center"; x.fillText(String(r + 1) + (s < 0 ? " ABC" : " DEF"), W / 2, 23); });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), new THREE.MeshBasicMaterial({ map: plate })); pl.rotation.x = Math.PI / 2; pl.position.set(s * (XI + 0.08), BOT - 0.002, z + 0.2); pl.userData.noGlow = true; g.add(pl);
      for (const sx of CABIN.seatX) {   /* over each seat, set into the strip */
        const px = s * sx;
        const lamp = cyl(0.016, 0.016, 0.006, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), px - 0.05, BOT - 0.002, z - 0.05, g, 10); lamp.userData.glow = true;
        cyl(0.014, 0.016, 0.018, M.metal, px + 0.04, BOT - 0.008, z - 0.06, g, 10);   /* the air nozzle */
        cyl(0.008, 0.008, 0.006, new THREE.MeshBasicMaterial({ color: 0xe8e6dc }), px + 0.05, BOT - 0.002, z + 0.06, g, 8);   /* the call button */
      }
    }
  }
  box(H * 2, 0.06, len, M.ceiling, 0, 2.18, mid, g);
  /* the ceiling's centre: a long lit panel with a seam either side, and the overhead signs lit over the aisle (a seat-belt sign and an exit sign) */
  { const panel = box(0.34, 0.012, len - 0.8, new THREE.MeshBasicMaterial({ color: 0xd8d1bd }), 0, 2.145, mid, g); panel.userData.noGlow = true;
    for (const sg of [-1, 1]) box(0.02, 0.014, len - 0.6, solid(0xb9b7af, 0.8), sg * 0.22, 2.147, mid, g);
    for (const z of [CABIN.rows[0] - 0.4, CABIN.rows[2], CABIN.rows[4] + 0.2]) { box(0.34, 0.1, 0.08, M.dark, 0, 2.08, z, g);
      const sign = cv(128, 40, (x, W, Hh) => { x.fillStyle = "#101214"; x.fillRect(0, 0, W, Hh); x.fillStyle = "#ffcf5a"; x.font = "bold 13px sans-serif"; x.textAlign = "center"; x.fillText("FASTEN SEAT BELT", W / 2, 17); x.fillStyle = "#7fe08a"; x.fillText("EXIT  ←  →", W / 2, 34); });
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.08), new THREE.MeshBasicMaterial({ map: sign })); sp.position.set(0, 2.08, z + 0.042); g.add(sp); sp.userData.noGlow = true; } }
  /* the seats: five rows, three each side; the tray is down in front of Mr Clarke (row 2, aisle seat on the right), for his plate, and in front of Tia's seat (row 5, aisle seat on the left), for the magazine */
  for (const [r, z] of CABIN.rows.entries())
    for (const s of [-1, 1]) for (const x of CABIN.seatX) seat(g, s * x, z, x === CABIN.seatX[0] && ((r === 0 && s === 1) || (r === 3 && s === -1)), s * x === Math.min(...CABIN.seatX.map((v) => s * v))); /* trays down: Mr Clarke's, and Tia's (the magazine is read on it) */
  /* the front: a bulkhead wall with the galley, a counter and lockers, ovens; the trolley stands in front of it */
  box(H * 2, 2.2, 0.06, M.wall, 0, 1.1, L, g);
  const C = CABIN.counter;
  box(3.2, C.top, C.z1 - C.z0, M.bin, 0, C.top / 2, (C.z0 + C.z1) / 2, g);
  box(3.2, 0.03, C.z1 - C.z0 + 0.02, M.steel, 0, C.top + 0.015, (C.z0 + C.z1) / 2, g);
  box(3.2, 0.6, 0.34, M.bin, 0, 1.75, C.z0 + 0.17, g);
  for (let i = 0; i < 6; i++) { box(0.48, 0.5, 0.01, solid(0xc9c7bf, 0.7), -1.25 + i * 0.5, 1.75, C.z0 + 0.345, g); box(0.1, 0.02, 0.02, M.metal, -1.25 + i * 0.5, 1.6, C.z0 + 0.36, g); }
  for (let i = 0; i < 6; i++) box(0.48, 0.84, 0.01, solid(0xcfcdc5, 0.7), -1.25 + i * 0.5, 0.45, C.z1 + 0.006, g);
  /* a seat row's screen wall behind the galley: a low partition each side, so the galley is its own little room at the front */
  for (const s of [-1, 1]) box(1.3, 1.6, 0.06, M.wall, s * (CABIN.aisle + 0.75), 0.8, CABIN.rows[0] - 0.62, g);   /* the galley's side screens, clear of the front row's knees */
  /* the back: a curtain across the cabin */
  const ct = box(H * 2, 2.12, 0.03, M.curtain, 0, 1.06, CABIN.back, g);
  void ct;
  const plates = {}, lids = {};
  g.userData.parts = { plates, lids, blinds };
  g.userData.sky = skyTex;   /* the view drifts slowly past the windows (places.js): the plane is moving */
  if (opts.trolley !== false) {
  /* the chef's trolley: a steel cart with a white cloth on top, the five dishes of the menu, each under a silver dome */
  const T = CABIN.trolley, cart = grp(g, T.x, 0, T.z);
  box(0.82, 0.96, 0.32, M.steel, 0, 0.5, 0, cart);
  box(0.84, 0.02, 0.34, M.cloth, 0, 0.99, 0, cart);
  box(0.84, 0.12, 0.012, M.cloth, 0, 0.93, 0.172, cart); /* the cloth hangs a little over the front */
  for (const x of [-0.36, 0.36]) for (const z of [-0.12, 0.12]) cyl(0.025, 0.025, 0.02, M.dark, x, 0.012, z, cart, 10);
  box(0.06, 0.03, 0.03, M.metal, 0.44, 0.92, 0, cart); /* the handle */
  DISHES.forEach((k, i) => {
    const x = -0.32 + i * 0.16;
    const p = dish(k);
    p.position.set(T.x + x, 1.0, T.z);
    g.add(p);
    plates[k] = p;
    const c = cloche();
    c.position.set(T.x + x, 1.012, T.z);
    g.add(c);
    lids[k] = c;
  });
  }
  /* soft light from the reading lights and the ceiling */
  const lamp = new THREE.PointLight(0xfff0d8, opts.dusk ? 1.1 : 0.8, 7, 1.6);
  lamp.position.set(0, 2.0, -3.6);
  g.add(lamp);
  g.userData.noSurface = true;   /* a plastic lining, not plastered walls (the engine's plaster picture speckled them: engine/surfaces.js) */
  dressCabin(g);
  for (const o of [...Object.values(plates), ...Object.values(lids), ...Object.values(blinds)]) o.userData.noBatch = true;   /* the dishes, their domes and the blinds move: they stay apart when the room is merged (places.js mergeRoom) */   /* here, at the end: the trolley's dishes and domes are made after the parts list */
  return g;
}
/* the cabin's surfaces (owner, 15 December 2026: "if you can add more detail to the interior plane, please do"): the lining, the racks and the
   bulkheads in an embossed vinyl, the ceiling in perforated panels, the curtain in soft folds, from the shared texture kit, each keeping its own
   colour on average. Each plain material gets one textured copy, so the merged cabin still draws one piece per material */
const DRESS = [[M.wall, "vinyl", 0.45, { normal: 0.22 }], [M.bin, "vinyl", 0.45, { normal: 0.22 }], [M.binDoor, "vinyl", 0.45, { normal: 0.22 }], [M.ceiling, "perforated", 0.6, { normal: 0.45 }], [M.curtain, "drape", 0.9, { normal: 0.45 }]];
const dressCabin = (g) => kitDress(g, DRESS);   /* the shared dresser (engine/building-tex.js) */
/* where each lid goes when it is lifted: off the plate, up, and set down in a row on the galley counter behind */
export function lidPlace(i, k) {
  const T = CABIN.trolley, C = CABIN.counter;
  const x0 = T.x - 0.32 + i * 0.16, y0 = 1.012, z0 = T.z;
  const x1 = -0.62 + i * 0.31, y1 = C.top + 0.03, z1 = (C.z0 + C.z1) / 2;
  const t = Math.max(0, Math.min(1, k * 1.25 - i * 0.06));
  const e = t * t * (3 - 2 * t);
  return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e + Math.sin(e * Math.PI) * 0.22, z0 + (z1 - z0) * e];
}

/* SkyWritings, Air Jamaica's in-flight magazine (docs/games/air-jamaica.md, "SkyWritings"). The name and the cover's layout are real (a 2008
   cover the owner sent); the cover painting and the two story pages are made for this game, and the journal page says so. The facts on the page are the sourced ones of the earlier chapters. */
/* the magazine's places follow the seats: the pocket and the tray on the back of the aisle seat of row 4 on the left (it was fixed to the old seat positions) */
const _X0 = CABIN.seatX[0], _RZ = CABIN.rows[3];
export const MAG = { page: [0.19, 0.25], tray: [-_X0, 0.852, _RZ + 0.42], pocket: [-(_X0 + 0.095), 0.549, _RZ + 0.307] };   /* in the pocket of the leaning seat back (seat: RECLINE) */
function magTexture(kind) {
  return cv(608, 800, (x, W, H) => {
    const text = (t, px, py, size, color = "#1d2a44", weight = "bold", align = "left", font = "Georgia, serif") => { x.fillStyle = color; x.font = weight + " " + size + "px " + font; x.textAlign = align; x.fillText(t, px, py); };
    const bird = (cx, cy, r) => { /* the Love Bird as on the tails (owner, 30 November 2026: "the graphic needs to look like the love bird"): the airline's own drawing, the Doctor Bird with its two looping tail ribbons (planes.js drawBird), in white on an orange roundel */
      x.fillStyle = "#e0662b"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      x.save(); x.translate(cx - r * 0.86, cy - r * 0.86); drawBird(x, r * 1.72, "#ffffff", "#e0662b", 11); x.restore();
    };
    if (kind === "cover") {
      /* laid out as on a real cover of July/August 2008, "Our Music Issue", that the owner sent (24 November 2026), the nearest in time to this chapter
         (the airline's look of 2004 may have differed a little): a picture to every edge, the airJamaica logo with its roundel at the top left, the
         issue line at the top right, "SkyWritings" in big letters shading from yellow-orange to pink and purple, and the cover lines at the foot in
         yellow and pink. That cover's picture is a real musician; this one is a Jamaican river and waterfall in the forest, like the scene behind
         him. An older cover the owner sent (white, with periwinkle letters and a painting of a hillside village; year not known) is noted in the doc. */
      const R = (n) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#5d8f4a"); sky.addColorStop(0.5, "#3f6f36"); sky.addColorStop(1, "#2c4f2a");
      x.fillStyle = sky; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 500; k++) { x.fillStyle = ["#4f8a3c", "#6aa04a", "#356b2e", "#88b85a", "#2d5a28"][k % 5]; x.beginPath(); x.ellipse(R(k) * W, R(k + 600) * H * 0.75, 10 + R(k + 50) * 22, 5 + R(k + 70) * 9, R(k + 90) * 3, 0, 7); x.fill(); }
      x.fillStyle = "#8d8676"; for (let k = 0; k < 26; k++) { x.beginPath(); x.ellipse(R(k + 200) * W, H * (0.62 + R(k + 300) * 0.3), 30 + R(k + 400) * 40, 14 + R(k + 450) * 14, 0, 0, 7); x.fill(); }
      const fall = (fx, fw, top, bot) => { /* water spilling over a ledge: widening as it falls, in streaks, with mist at its foot */
        x.fillStyle = "rgba(230,245,245,0.5)"; x.beginPath(); x.moveTo(fx, top); x.lineTo(fx + fw, top); x.lineTo(fx + fw * 1.4, bot); x.lineTo(fx - fw * 0.4, bot); x.fill();
        x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 3;
        for (let k = 0; k < 14; k++) { const t = k / 13, x0 = fx + fw * t, x1 = fx - fw * 0.4 + fw * 1.8 * t; x.beginPath(); x.moveTo(x0, top + R(k + 1000) * 20); x.lineTo(x1, bot - R(k + 1100) * 30); x.stroke(); }
        x.fillStyle = "rgba(255,255,255,0.55)"; for (let k = 0; k < 8; k++) { x.beginPath(); x.arc(fx + fw / 2 + (R(k + 1200) - 0.5) * fw * 2.2, bot - 6, 14 + R(k + 1250) * 18, 0, 7); x.fill(); }
      };
      fall(W * 0.68, 70, H * 0.18, H * 0.6); fall(W * 0.2, 40, H * 0.42, H * 0.7);
      const pool = x.createLinearGradient(0, H * 0.66, 0, H); pool.addColorStop(0, "#7fc4c0"); pool.addColorStop(1, "#3f8f8c");
      x.fillStyle = pool; x.beginPath(); x.moveTo(0, H * 0.72); x.quadraticCurveTo(W * 0.5, H * 0.62, W, H * 0.7); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.strokeStyle = "rgba(255,255,255,0.6)"; x.lineWidth = 3; for (let k = 0; k < 14; k++) { const yy = H * (0.74 + R(k + 800) * 0.22), xx = R(k + 850) * W; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 50, yy); x.stroke(); }
      /* the logo: a purple roundel with a small bird, and "airJamaica" in white */
      x.fillStyle = "#5a2d82"; x.beginPath(); x.arc(46, 46, 22, 0, 7); x.fill();
      x.strokeStyle = "#ffd23f"; x.lineWidth = 4; x.beginPath(); x.arc(46, 46, 14, 0, 7); x.stroke();
      text("airJamaica", 76, 56, 30, "#ffffff", "bold italic", "left", "Arial, sans-serif");
      text("A story of the airline", W - 24, 54, 24, "#ffffff", "bold", "right", "Arial, sans-serif");
      /* the title, shading from yellow-orange to pink to purple, with a dark edge */
      x.font = "bold italic 116px Georgia, serif"; x.textAlign = "center"; x.lineJoin = "round";
      x.lineWidth = 12; x.strokeStyle = "#3a1f4a"; x.strokeText("SkyWritings", W / 2, 190);
      const tg = x.createLinearGradient(0, 110, 0, 200); tg.addColorStop(0, "#ffc531"); tg.addColorStop(0.5, "#f0548f"); tg.addColorStop(1, "#8a3fc0");
      x.fillStyle = tg; x.fillText("SkyWritings", W / 2, 190);
      /* the cover lines */
      x.lineWidth = 6; x.strokeStyle = "#3a1f4a"; x.textAlign = "left";
      x.font = "bold 50px Arial, sans-serif"; x.strokeText("Our Own Wings", 36, H - 110); x.fillStyle = "#ffd23f"; x.fillText("Our Own Wings", 36, H - 110);
      x.font = "bold 36px Arial, sans-serif"; x.strokeText("From 1969 to the flying chef", 36, H - 58); x.fillStyle = "#ff7fbf"; x.fillText("From 1969 to the flying chef", 36, H - 58);
    } else if (kind === "left") {
      /* the left page of the two-page story (owner, 30 November 2026: "give the sky writing magazine a bit more detail"): a masthead, the title, a picture of the
         first jet over the sea, a pull quote, the Love Bird roundel with its caption, and a folio. Facts are the game's own (docs/games/air-jamaica.md). */
      x.fillStyle = "#fbf8ef"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#e0662b"; x.fillRect(0, 0, W, 6);
      text("SKYWRITINGS", 40, 50, 20, "#e0662b", "bold", "left", "Arial, sans-serif");
      text("AIR JAMAICA'S IN-FLIGHT MAGAZINE", 40, 74, 12, "#8a8f9c", "normal", "left", "Arial, sans-serif");
      text("Our Own", 40, 170, 90); text("Wings", 40, 256, 90);
      text("The story of Air Jamaica", 44, 296, 28, "#5a6478", "italic");
      x.fillStyle = "#e0662b"; x.fillRect(44, 312, 70, 4);
      /* the picture: sea and sky, the sun low, the first jet climbing away with its yellow and orange bands and the roundel on its tail */
      { const px = 40, py = 334, pw = W - 80, ph = 200;
        x.save(); x.beginPath(); x.rect(px, py, pw, ph); x.clip();
        const sk = x.createLinearGradient(0, py, 0, py + ph * 0.66); sk.addColorStop(0, "#5f9fdc"); sk.addColorStop(0.7, "#f6d9a0"); sk.addColorStop(1, "#fbe7b8"); x.fillStyle = sk; x.fillRect(px, py, pw, ph * 0.66);
        const sea = x.createLinearGradient(0, py + ph * 0.66, 0, py + ph); sea.addColorStop(0, "#3d86a8"); sea.addColorStop(1, "#1f5d84"); x.fillStyle = sea; x.fillRect(px, py + ph * 0.66, pw, ph * 0.34);
        x.fillStyle = "rgba(255,246,214,.9)"; x.beginPath(); x.arc(px + pw * 0.78, py + ph * 0.6, 22, 0, 7); x.fill();
        x.fillStyle = "rgba(255,255,255,.8)"; for (const [cx, cy, r] of [[0.2, 0.3, 18], [0.34, 0.26, 24], [0.46, 0.31, 16], [0.62, 0.2, 20], [0.7, 0.26, 26]]) { x.beginPath(); x.ellipse(px + pw * cx, py + ph * cy, r * 1.8, r * 0.7, 0, 0, 7); x.fill(); }
        x.translate(px + pw * 0.5, py + ph * 0.42); x.rotate(-0.16);   /* the jet, nose up */
        x.fillStyle = "#f4f2ea"; x.beginPath(); x.moveTo(-150, 6); x.quadraticCurveTo(-150, -10, -128, -12); x.lineTo(110, -12); x.quadraticCurveTo(160, -10, 168, 4); x.quadraticCurveTo(150, 16, 110, 16); x.lineTo(-128, 16); x.quadraticCurveTo(-150, 16, -150, 6); x.fill();
        x.fillStyle = "#f2c230"; x.fillRect(-130, -12, 240, 6); x.fillStyle = "#e8742b"; x.fillRect(-130, -5, 240, 6); x.fillStyle = "#d94a52"; x.fillRect(-130, 2, 240, 2);
        x.fillStyle = "#f4f2ea"; x.beginPath(); x.moveTo(-140, -10); x.lineTo(-166, -62); x.lineTo(-138, -62); x.lineTo(-100, -10); x.fill();   /* the tail */
        x.fillStyle = "#d9531b"; x.beginPath(); x.arc(-146, -42, 9, 0, 7); x.fill();
        x.fillStyle = "#c9c7bf"; x.beginPath(); x.moveTo(-30, 12); x.lineTo(40, 46); x.lineTo(66, 46); x.lineTo(30, 12); x.fill();   /* the wing */
        x.fillStyle = "#b8bcbc"; x.beginPath(); x.ellipse(8, 32, 22, 8, 0.4, 0, 7); x.fill();   /* an engine */
        x.fillStyle = "#1e3566"; for (let k = 0; k < 14; k++) x.fillRect(-100 + k * 14, -9, 5, 5);   /* the windows */
        x.restore(); x.strokeStyle = "#d8d3c4"; x.lineWidth = 2; x.strokeRect(px, py, pw, ph); }
      text("Air Jamaica's first jet leaves Kingston, 1 April 1969.", 40, 556, 15, "#5a6478", "italic");
      /* a pull quote and the Love Bird */
      x.fillStyle = "#e0662b"; x.fillRect(40, 590, 5, 70);
      text("A little bit of Jamaica", 58, 616, 30, "#1d2a44", "italic"); text("in a whole lot of plane.", 58, 652, 30, "#1d2a44", "italic");
      text("from a 1969 Air Jamaica advertisement", 58, 676, 13, "#8a8f9c", "italic");
      bird(120, 735, 44); text("The Love Bird: the Doctor Bird,", 186, 722, 16, "#5a6478", "italic"); text("Jamaica's national bird.", 186, 744, 16, "#5a6478", "italic");
      text("14", 40, 786, 14, "#8a8f9c", "normal", "left", "Arial, sans-serif");
    } else {
      x.fillStyle = "#fbf8ef"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#e0662b"; x.fillRect(0, 0, W, 6);
      text("SKYWRITINGS", W - 40, 50, 20, "#e0662b", "bold", "right", "Arial, sans-serif");
      text("FROM 1969 TO TODAY", W - 40, 74, 12, "#8a8f9c", "normal", "right", "Arial, sans-serif");
      /* the timeline: a year in a tab, a small picture for each, two lines of words */
      const rows = [
        ["1969", "Air Jamaica first flies,", "on 1 April.", "jet"],
        ["Jets", "One DC-8 and", "three DC-9s.", "wing"],
        ["Bird", "The Doctor Bird on the", "tail is our Love Bird.", "bird"],
        ["1994", "New owners, and new", "colours on the planes.", "colours"],
        ["Now", "Jamaican food, served", "by our flying chef.", "hat"],
      ];
      x.strokeStyle = "#e0662b"; x.lineWidth = 3; x.beginPath(); x.moveTo(44, 110); x.lineTo(44, 540); x.stroke();
      rows.forEach(([h, a, b, ic], i) => {
        const y = 140 + i * 88;
        x.fillStyle = "#e0662b"; x.beginPath(); x.arc(44, y - 10, 9, 0, 7); x.fill(); x.fillStyle = "#fbf8ef"; x.beginPath(); x.arc(44, y - 10, 4, 0, 7); x.fill();
        text(h, 66, y, 34, "#e0662b"); text(a, 66, y + 28, 22, "#1d2a44", "normal"); text(b, 66, y + 54, 22, "#1d2a44", "normal");
        const ix = W - 86, iy = y - 18; x.save(); x.translate(ix, iy);   /* the little picture */
        x.fillStyle = "#f1ece0"; x.beginPath(); x.arc(0, 0, 32, 0, 7); x.fill(); x.strokeStyle = "#e0d8c4"; x.lineWidth = 2; x.stroke();
        if (ic === "jet") { x.fillStyle = "#f4f2ea"; x.strokeStyle = "#9aa0a8"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-22, 2); x.lineTo(20, -4); x.lineTo(24, 0); x.lineTo(-22, 6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#f2c230"; x.fillRect(-20, -1, 36, 3); x.fillStyle = "#e8742b"; x.fillRect(-20, 2, 36, 2); }
        if (ic === "wing") { x.fillStyle = "#f4f2ea"; x.strokeStyle = "#9aa0a8"; x.lineWidth = 1.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-18, -14 + k * 9); x.lineTo(16, -17 + k * 9); x.lineTo(18, -13 + k * 9); x.lineTo(-18, -10 + k * 9); x.closePath(); x.fill(); x.stroke(); } }
        if (ic === "bird") { x.fillStyle = "#e0662b"; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.fill(); x.save(); x.translate(-17, -17); drawBird(x, 34, "#ffffff", "#e0662b", 11); x.restore(); }
        if (ic === "colours") { ["#f2c230", "#e8742b", "#e0457f", "#2a3a8a"].forEach((c, k) => { x.fillStyle = c; x.fillRect(-22, -16 + k * 9, 44, 8); }); }
        if (ic === "hat") { x.fillStyle = "#ffffff"; x.strokeStyle = "#9aa0a8"; x.lineWidth = 1.5; x.beginPath(); x.arc(-8, -8, 9, 0, 7); x.arc(0, -12, 10, 0, 7); x.arc(8, -8, 9, 0, 7); x.fill(); x.stroke(); x.fillRect(-12, -4, 24, 16); x.strokeRect(-12, -4, 24, 16); }
        x.restore();
      });
      /* a sidebar: did you know? */
      x.fillStyle = "#f6ecd8"; x.fillRect(40, 580, W - 80, 170); x.strokeStyle = "#e0662b"; x.lineWidth = 2; x.strokeRect(40, 580, W - 80, 170);
      text("DID YOU KNOW?", 60, 612, 16, "#e0662b", "bold", "left", "Arial, sans-serif");
      text("Fifty-eight stewardesses started work", 60, 646, 19, "#1d2a44", "normal"); text("on the first day, in yellow, hot pink and", 60, 672, 19, "#1d2a44", "normal"); text("lime green. A former Miss Jamaica,", 60, 698, 19, "#1d2a44", "normal"); text("Marguerite Kirkpatrick, designed them.", 60, 724, 19, "#1d2a44", "normal");
      text("15", W - 40, 786, 14, "#8a8f9c", "normal", "right", "Arial, sans-serif");
    }
  });
}
/* the magazine: the right-hand page as its base, and the cover as a leaf on a hinge at the spine (x = 0). Closed, the cover shows; opened (the leaf
   turned over to the left), the two pages of the story show. Its origin is the spine, at the middle of the page's height. */
export function buildMagazine() {
  const [w, h] = MAG.page, mag = grp(), paper = solid(0xfbf8ef, 0.8);
  const right = new THREE.MeshStandardMaterial({ map: magTexture("right"), roughness: 0.8 });
  box(w, 0.004, h, [paper, paper, right, paper, paper, paper], w / 2, 0.002, 0, mag);
  const pivot = grp(mag, 0, 0.004, 0);
  const lt = magTexture("left"); lt.center.set(0.5, 0.5); lt.rotation = Math.PI; /* the leaf's underside is read after the leaf is turned over */
  const cover = new THREE.MeshStandardMaterial({ map: magTexture("cover"), roughness: 0.6 }), left = new THREE.MeshStandardMaterial({ map: lt, roughness: 0.8 });
  box(w, 0.004, h, [paper, paper, cover, left, paper, paper], w / 2, 0.002, 0, pivot);
  mag.userData.pivot = pivot;
  mag.userData.fixed = true; /* in the seat pocket it is held from the side, between the seat back and the pocket */
  return mag;
}
/* k from 0 (in the pocket, closed, upright) to 1 (open on the tray). It slides back out of the pocket under the tray (to 0.25), rises past the tray's
   edge and turns flat (to 0.45), settles onto the tray (to 0.6), then the cover turns over (to 1). It never passes through the tray. */
export function magazineAt(mag, k) {
  const P = MAG.pocket, T = MAG.tray, sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const out = [P[0], 0.62, CABIN.rows[3] + 0.62], up = [P[0] + 0.05, 1.0, CABIN.rows[3] + 0.62];
  const lerp = (A, B, t) => A.map((v, i) => v + (B[i] - v) * t);
  let pos, flat = 0;
  if (k < 0.25) pos = lerp(P, out, sm(k / 0.25));
  else if (k < 0.45) { const t = sm((k - 0.25) / 0.2); pos = lerp(out, up, t); flat = t; }
  else { pos = lerp(up, T, sm((k - 0.45) / 0.15)); flat = 1; }
  mag.position.set(...pos);
  mag.rotation.set((Math.PI / 2 + RECLINE) * (1 - flat), 0, 0);   /* in the pocket it leans back with the seat */
  mag.userData.pivot.rotation.z = Math.PI * sm((k - 0.6) / 0.4);
}
