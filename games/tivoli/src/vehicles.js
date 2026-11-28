/* games/tivoli/src/vehicles.js: code-built vehicles for the street scene (no model files, so no licences to track). Two everyday Jamaican vehicles, general shapes only
   (a small saloon car like the Toyota Corolla, and a Hiace-style minibus, the common route taxi), not copies of any real vehicle or number plate.
   Each is built from a SIDE PROFILE extruded to the vehicle's width (so it has a real silhouette: sloped bonnet, windscreen, boot, and wheel arches cut into it),
   then the details: wheels (a rounded tyre, a rim, spokes or a steel disc with holes), window frames and pillars, windscreen and wipers, bumpers, grille,
   headlights, indicators, tail lights, door lines and handles, mirrors, number plates, and a plain underside (floor, axles, exhaust) for the ones that lie rolled over.
   A vehicle faces +x, sits on the ground (y = 0) and is centred on x and z; its left side is -z (Jamaica drives on the left, so the minibus's sliding door is there). Metres.
   Every part is a plain mesh on one of a few shared materials, because street.js merges the whole street into one mesh per material (bake.js): a detail costs
   triangles, not draw calls. Keep the outer size as it is (saloon 4.5 x 1.93 x 1.455, minibus 4.86 x 1.96 x 2.035): the cover spots and the audits are set to it.
   Plates carry grey blocks, not letters: private cars white, the minibuses red (the plate colour of a public passenger vehicle in Jamaica).
   overturned(v) lays a vehicle on its side (for the barricade). No police or military vehicles: the sources read did not mention any (docs/games/tivoli.md "Not found"). */
import * as THREE from 'three';
import { car as engineCar, carFor } from '../../../engine/cars.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = (c, r = 0.55, m = 0.15) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const GLASS = M(0x26333d, 0.15, 0.5), TYRE = M(0x151517, 0.95, 0), HUB = M(0xa9adb0, 0.4, 0.7), DARK = M(0x26262a, 0.8, 0.1), CHROME = M(0xc8ccd0, 0.3, 0.8),
  HEAD = new THREE.MeshStandardMaterial({ color: 0xf2eed8, emissive: 0x6a6650, roughness: 0.3 }), TAIL = new THREE.MeshStandardMaterial({ color: 0xa8201c, emissive: 0x3a0806, roughness: 0.4 }),
  AMBER = new THREE.MeshStandardMaterial({ color: 0xe08a1e, emissive: 0x4a2a04, roughness: 0.4 }), LINE = M(0x15151a, 0.9, 0);
const PAINTS = new Map(), paintOf = (c, r, m) => { const k = c + '/' + r + '/' + m; return PAINTS.get(k) || PAINTS.set(k, M(c, r, m)).get(k); };   /* one paint material per colour, shared by every vehicle of that colour */
const PLATES = {};
function plateMat(red) {   /* a number plate: a border and six grey blocks where the letters would be (no real number). White for a private car, red for a public passenger vehicle. */
  const k = red ? 'red' : 'white'; if (PLATES[k]) return PLATES[k];
  const m = M(red ? 0xb3261f : 0xe8e5d8, 0.6, 0); PLATES[k] = m; if (typeof document === 'undefined') return m;
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'); g.fillStyle = red ? '#b3261f' : '#e8e5d8'; g.fillRect(0, 0, 64, 32);
  g.strokeStyle = g.fillStyle = red ? '#f0ece0' : '#22242a'; g.lineWidth = 2; g.strokeRect(2, 2, 60, 28); for (let i = 0; i < 6; i++) g.fillRect(8 + i * 8 + (i > 3 ? 3 : 0), 10, 5, 12);
  m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; m.color.set(0xffffff); return m;
}

function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
function extrude(pts, width, mat, bevel = 0.035) {   /* a side profile (x along the vehicle, y up) pushed out to the vehicle's width (z) */
  const g = new THREE.ExtrudeGeometry(shape(pts), { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -(width - bevel * 2) / 2); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function panel(g, mat, pts, holes, z0, z1) {   /* a flat cut-out sheet standing along the vehicle's side, from z0 to z1 (a window frame with its pillars, or a pane of an odd shape) */
  const s = shape(pts); for (const h of holes) s.holes.push(shape(h)); const ge = new THREE.ExtrudeGeometry(s, { depth: Math.abs(z1 - z0), bevelEnabled: false, curveSegments: 1 });
  ge.translate(0, 0, Math.min(z0, z1)); const m = new THREE.Mesh(ge, mat); m.castShadow = true; g.add(m); return m;
}
function box(g, mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; }
function rod(g, mat, r, len, x, y, z, axis = 'x', seg = 8) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); if (axis === 'x') m.rotation.z = Math.PI / 2; else if (axis === 'z') m.rotation.x = Math.PI / 2; m.position.set(x, y, z); g.add(m); return m; }
/* a strip lying on a sloped line of the profile (a windscreen, a wiper, a bonnet line, a roof rib). The line runs from (x0, y0) to (x1, y1) with x1 > x0;
   the strip is `wz` wide across the vehicle, `th` thick, centred at z, covers the part t0 to t1 of the line and sits `lift` off it (the body's bevel is 0.035). */
function along(g, mat, x0, y0, x1, y1, wz, th, z = 0, lift = 0.035, t0 = 0, t1 = 1) {
  const dx = x1 - x0, dy = y1 - y0, a = Math.atan2(dy, dx), tm = (t0 + t1) / 2, off = lift + th / 2 - 0.002;
  return box(g, mat, Math.hypot(dx, dy) * (t1 - t0), th, wz, x0 + dx * tm - Math.sin(a) * off, y0 + dy * tm + Math.cos(a) * off, z, 0, 0, a);
}
const arch = (cx, R, n = 8) => Array.from({ length: n + 1 }, (_, i) => [cx + R * Math.cos(Math.PI * i / n), 0.3 + R * Math.sin(Math.PI * i / n)]);   /* a wheel arch cut up into the bottom edge of a profile, front to back */

/* ---------- wheels: the shapes are made once for each size and kind, and every wheel shares them ---------- */
const WHEELS = {}, TW = 0.2;   /* TW: tyre width */
function wheelParts(r, kind) {
  const k = r + kind; if (WHEELS[k]) return WHEELS[k];
  const h = TW / 2, turn = (ge, z, ry = 0) => { if (ry) ge.rotateY(ry); ge.translate(0, 0, z); return ge; };
  const tyre = new THREE.LatheGeometry([[0.6, -h + 0.012], [0.9, -h], [0.975, -h + 0.02], [1, -h + 0.05], [1, h - 0.05], [0.975, h - 0.02], [0.9, h], [0.62, h - 0.012]].map(([rr, y]) => new THREE.Vector2(rr * r, y)), 20);
  tyre.rotateX(Math.PI / 2);   /* the lathe's axis becomes the axle (z); +z is the outer face */
  const bright = [], dark = [turn(new THREE.CircleGeometry(r * 0.62, 16), -h + 0.012, Math.PI)];   /* the plain inner face */
  const cap = (r0, r1, d, z) => { const c = new THREE.CylinderGeometry(r0, r1, d, 10); c.rotateX(Math.PI / 2); return turn(c, z); };
  if (kind === 'alloy') {   /* a car's wheel: a bright rim, five spokes and a centre cap over a dark well */
    dark.push(turn(new THREE.CircleGeometry(r * 0.62, 16), h - 0.045)); bright.push(turn(new THREE.RingGeometry(r * 0.5, r * 0.64, 20), h - 0.012), cap(r * 0.14, r * 0.16, 0.03, h - 0.02));
    for (let i = 0; i < 5; i++) { const s = new THREE.BoxGeometry(r * 0.5, r * 0.15, 0.02); s.translate(r * 0.3, 0, 0); s.rotateZ(i * Math.PI * 0.4 + 0.3); bright.push(turn(s, h - 0.03)); }
  } else {   /* a minibus's wheel: a pressed steel disc with a ring of holes and a dark centre */
    bright.push(turn(new THREE.CircleGeometry(r * 0.63, 16), h - 0.03), cap(r * 0.26, r * 0.3, 0.03, h - 0.02)); dark.push(cap(r * 0.12, r * 0.12, 0.034, h - 0.02));
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; dark.push(turn(new THREE.CircleGeometry(r * 0.075, 6), h - 0.028).translate(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, 0)); }
  }
  return (WHEELS[k] = { tyre, bright: mergeGeometries(bright), dark: mergeGeometries(dark) });
}
function wheel(g, r, x, z, kind) {   /* tyre, rim and the dark parts: three meshes, the outer face away from the vehicle */
  const p = wheelParts(r, kind), w = new THREE.Group(); w.position.set(x, r, z); if (z < 0) w.rotation.y = Math.PI;
  for (const [ge, mat] of [[p.tyre, TYRE], [p.bright, HUB], [p.dark, DARK]]) { const m = new THREE.Mesh(ge, mat); m.castShadow = true; w.add(m); }
  g.add(w);
}

/* ---------- the saloon cars of a West Kingston street in 2010 ----------
   The engine's named cars (engine/cars.js, 28 November 2026; owner: "the cars look like crap.. they could look better and more accurate"): a Toyota
   Corolla of 2006 to 2013 or a Toyota Probox, picked by colour so each car keeps its model. The old sedan here was a flat-sided car of no make. */
export function sedan(color = 0x8a9aa0) { return engineCar('hiace', { colour: color }); }   /* a Toyota Hiace, the van of every West Kingston street (owner, 28 November 2026: "instead of the corolla.. put a hiace") */

/* ---------- the route minibus: a Toyota Hiace ----------
   A real model of the Hiace of 2004 on (engine/carmodels.js, CC BY: shared/sources/vehicles/LICENSE.md), its picture washed with the bus's colour.
   It was a box drawn in code. The stripe is no longer drawn: route buses carried many liveries, and none is sourced here. */
export function minibus(color = 0xe9ecee) { return engineCar('hiace', { colour: color }); }

/* lay a vehicle on its side (rolled about its length) so the wheels face along the street; `side` is +1 or -1. Wrap it so its position and turn still work. */
export function overturned(v, side = 1, height = 1.7) {
  const w = new THREE.Group(); v.rotation.x = side * Math.PI / 2; v.position.y = height / 2 + 0.02; w.add(v); return w;
}
