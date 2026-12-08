/* Building and street detail shared by the three places: louvre windows, panelled doors, fretwork valances, gutters and downpipes, utility poles with wires,
   the flag of Jamaica, water drums, ribbed roll shutters and shop signs. Drawn from the shared engine's window, fretwork and glass pictures
   (engine/house-detail.js). A general picture of 1970 Kingston, not a copy of any one building (CLAUDE.md rule 3: still to be checked against photographs). */
import * as THREE from 'three';
import { jalousie, fretMat, glassMat } from '../../../engine/house-detail.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { windCloth } from '../../../engine/cloth-wind.js';   /* the shared breeze: flags and bunting stir the same way in every game (engine/cloth-wind.js) */

const cache = new Map();
export const solid = (c, r = 0.85, extra = {}) => { const k = c + ':' + r + ':' + JSON.stringify(extra); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra })); return cache.get(k); };
const bx = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };

/* a louvred (jalousie) window with a sill and a lintel; it looks toward +z, so turn it with rotation.y; it is thin and sits against a wall */
export function louvreWindow(w = 1.1, h = 1.0, { color = 0xe9e4d2, frame = 0x4a6b52, open = 0.55 } = {}) {
  const g = new THREE.Group(); const j = jalousie(w, h, { color, open, frame }); g.add(j);
  bx(w + 0.18, 0.06, 0.16, solid(0xd8d2bd), 0, -h / 2 - 0.07, 0.04, g);   /* the sill */
  bx(w + 0.14, 0.07, 0.1, solid(0xd0cab5), 0, h / 2 + 0.09, 0.02, g);     /* the lintel */
  return g;
}
/* a four-panel door in a frame, with a knob */
export function panelDoor(w = 0.95, h = 2.1, color = 0x3f6b4a) {
  const g = new THREE.Group(), m = solid(color, 0.7), p = solid(new THREE.Color(color).multiplyScalar(0.8).getHex(), 0.75);
  bx(w, h, 0.07, m, 0, 0, 0, g);
  for (const [dx, dy, pw, ph] of [[-w * 0.22, h * 0.24, w * 0.34, h * 0.36], [w * 0.22, h * 0.24, w * 0.34, h * 0.36], [-w * 0.22, -h * 0.22, w * 0.34, h * 0.4], [w * 0.22, -h * 0.22, w * 0.34, h * 0.4]]) bx(pw, ph, 0.02, p, dx, dy, 0.04, g);
  bx(0.05, 0.05, 0.05, solid(0xb8a050, 0.4, { metalness: 0.7 }), w * 0.36, -0.05, 0.07, g);
  bx(w + 0.12, 0.07, 0.1, solid(0xd0cab5), 0, h / 2 + 0.05, 0.0, g);
  return g;
}
/* the flag of Jamaica (gold saltire, green triangles above and below, black triangles at the hoist and the fly) on a tall pole */
export function jamaicaFlag(height = 6.2, w = 1.3) {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 400; c.height = 200; const x = c.getContext('2d');
  x.fillStyle = '#009b3a'; x.fillRect(0, 0, 400, 200);   /* green */
  x.fillStyle = '#000'; x.beginPath(); x.moveTo(0, 0); x.lineTo(200, 100); x.lineTo(0, 200); x.closePath(); x.fill(); x.beginPath(); x.moveTo(400, 0); x.lineTo(200, 100); x.lineTo(400, 200); x.closePath(); x.fill();
  x.strokeStyle = '#fed100'; x.lineWidth = 34; x.beginPath(); x.moveTo(0, 0); x.lineTo(400, 200); x.moveTo(400, 0); x.lineTo(0, 200); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, height, 10), solid(0xcfcfcf, 0.5, { metalness: 0.5 })); pole.position.y = height / 2; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), solid(0xd9b64a, 0.4, { metalness: 0.7 })); ball.position.y = height + 0.05; g.add(ball);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2, 16, 2), windCloth(new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), { width: w, amp: 0.2 })); flag.position.set(w / 2 + 0.04, height - 0.5, 0); g.add(flag);
  flag.userData.wave = () => {};   /* the cloth stirs on the graphics card (windCloth), also while it is raised or lowered */
  g.userData.flag = flag; return g;
}
/* a gutter along an eave with a downpipe at one end */
export function gutter(len, drop, { x = 0, y = 3.6, z = 0 } = {}) {
  const g = new THREE.Group(), m = solid(0x8a8f92, 0.5, { metalness: 0.4 });
  bx(len, 0.09, 0.12, m, 0, 0, 0, g);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, drop, 8), m); pipe.position.set(len / 2 - 0.05, -drop / 2, 0.02); g.add(pipe);
  g.position.set(x, y, z); return g;
}
/* a fretwork valance (cut wood, scalloped) on a flat plane */
export function fretValance(w, color = '#eee6d0', kind = 'scallop') {
  const m = fretMat({ color, kind }).clone(); m.map = m.map.clone(); m.map.repeat.set(Math.max(1, Math.round(w / 0.6)), 1); m.map.needsUpdate = true;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.3), m); return o;
}
/* a wooden utility pole with a crossarm and three insulators; returns the group and the three wire points (local) */
export function utilityPole(h = 8.2) {
  const g = new THREE.Group(), wood = solid(0x5a4632, 0.95);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, h, 10), wood); tr.position.y = h / 2; g.add(tr);
  bx(1.5, 0.1, 0.1, wood, 0, h - 0.5, 0, g);
  const pts = [-0.65, 0, 0.65].map((dx) => { const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 8), solid(0x6a7a6a, 0.4)); ins.position.set(dx, h - 0.41, 0); g.add(ins); return new THREE.Vector3(dx, h - 0.33, 0); });
  g.userData.pts = pts; return g;
}
/* a wire with a sag between two world points, drawn as a thin line (not a mesh: no audit, no shadow) */
export function wire(parent, a, b, sag = 0.35) {
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - sag * Math.sin(Math.PI * t), a.z + (b.z - a.z) * t)); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1b1b1b })); parent.add(l); return l;
}
/* a blue water drum (a 44 gallon drum, common in yards) */
export function waterDrum(color = 0x2f5f86) {
  const g = new THREE.Group(), m = solid(color, 0.5, { metalness: 0.3 });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16), m); d.position.y = 0.44; g.add(d);
  for (const y of [0.16, 0.44, 0.72]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.012, 6, 18), solid(0x1f4766, 0.5)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  return g;
}
/* a ribbed metal roll shutter, closed to the share `closed` (1 = fully down) */
export function rollShutter(w, h, closed = 1) {
  const g = new THREE.Group(), n = Math.round(h / 0.07), parts = [], ph = h * closed;
  for (let i = 0; i < Math.max(1, Math.round(n * closed)); i++) { const b = new THREE.BoxGeometry(w, 0.055, 0.03); b.translate(0, h / 2 - 0.04 - i * 0.07, 0); parts.push(b); }
  const m = new THREE.Mesh(mergeGeometries(parts), solid(0x8d9496, 0.55, { metalness: 0.45 })); g.add(m);
  bx(w + 0.1, 0.12, 0.14, solid(0x6c7274, 0.6), 0, h / 2 + 0.05, 0, g);   /* the box the shutter rolls into */
  return g;
}
/* a blank painted shop sign board (no words: no shop names are invented) with a border */
export function shopSign(w = 2.6, h = 0.5, color = 0xd9c27a) {
  const g = new THREE.Group(); bx(w, h, 0.06, solid(0x3b2e22, 0.8), 0, 0, 0, g); bx(w - 0.1, h - 0.1, 0.02, solid(color, 0.8), 0, 0, 0.035, g); return g;
}
/* a shop window: glass, a frame and a few goods on a shelf behind it */
export function shopWindow(w = 2.0, h = 1.3) {
  const g = new THREE.Group(), fr = solid(0x3a3028, 0.8);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat({ tint: 0x9fb4b8, opacity: 0.35 })); glass.position.z = 0.07; glass.userData.shopGlass = true; glass.userData.noBatch = true; glass.material = glass.material.clone(); g.add(glass);   /* a shop's window glows at dusk (setLight in main.js) */
  for (const s of [-1, 1]) bx(0.07, h + 0.1, 0.1, fr, s * (w / 2), 0, 0.02, g); for (const s of [-1, 1]) bx(w + 0.14, 0.07, 0.1, fr, 0, s * (h / 2), 0.02, g);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), solid(0x1f1b17, 0.9)); back.position.z = -0.05; g.add(back);   /* the dark inside of the shop, so the glass is not a hole onto the wall (the goods and shelf sat inside the wall before, 4 December 2026) */
  bx(w - 0.1, 0.04, 0.12, solid(0x7a5c3a), 0, -h * 0.15, 0.0, g);
  for (let i = 0; i < 5; i++) bx(0.18, 0.18 + (i % 2) * 0.1, 0.18, solid([0xb0362e, 0xd8b04a, 0x56805a, 0x46557a, 0xe8e0c8][i], 0.7), -w * 0.4 + i * w * 0.2, -h * 0.15 + 0.12 + (i % 2) * 0.05, 0.0, g);   /* tins and boxes */
  return g;
}

/* a painted shop sign: a trade word only (no business names are invented and no real brands are shown), hand-painted letters on a coloured board with a border */
export function tradeSign(w, h, color, word) {
  const g = new THREE.Group(); const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const c = cv.getContext('2d');
  const hex = '#' + color.toString(16).padStart(6, '0'); c.fillStyle = hex; c.fillRect(0, 0, cv.width, cv.height);
  c.strokeStyle = '#2a2018'; c.lineWidth = 10; c.strokeRect(9, 9, cv.width - 18, cv.height - 18); c.lineWidth = 3; c.strokeRect(22, 22, cv.width - 44, cv.height - 44);
  const fs = Math.round(cv.height * 0.5); c.font = `bold ${fs}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillText(word, cv.width / 2 + 3, cv.height / 2 + 4); c.fillStyle = '#231a12'; c.fillText(word, cv.width / 2, cv.height / 2 + 1, cv.width - 70);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; c.fillRect(Math.random() * cv.width, Math.random() * cv.height, 2 + Math.random() * 6, 1 + Math.random() * 2); }   /* sun-faded paint */
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  bx(w, h, 0.06, solid(0x3b2e22, 0.8), 0, 0, 0, g); const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); face.position.z = 0.032; g.add(face); return g;
}
/* a shop awning: a sloping corrugated zinc sheet with a painted fascia board along its front edge and timber brackets back to the wall; faces +z, the wall is at z 0 */
export function zincAwning(w, depth, color, zincMat) {
  const g = new THREE.Group(), drop = depth * 0.2, slope = Math.atan2(drop, depth);
  const n = Math.round(w / 0.076), parts = []; for (let i = 0; i < n; i++) { const b = new THREE.CylinderGeometry(0.02, 0.02, depth + 0.05, 6, 1, true, 0, Math.PI); b.rotateZ(Math.PI / 2); b.rotateY(Math.PI / 2); b.translate(-w / 2 + (i + 0.5) * (w / n), 0, 0); parts.push(b); }
  const sheet = new THREE.Mesh(mergeGeometries(parts), zincMat); const flat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, depth + 0.05), zincMat);
  const tilt = new THREE.Group(); tilt.rotation.x = slope; tilt.position.set(0, -drop / 2, depth / 2); tilt.add(sheet, flat); g.add(tilt);
  bx(w + 0.04, 0.2, 0.04, solid(color, 0.75), 0, -drop - 0.08, depth + 0.02, g);   /* the fascia board */
  for (const sx of [-w / 2 + 0.15, 0, w / 2 - 0.15]) { const br = bx(0.06, 0.06, Math.hypot(depth * 0.55, 0.55), solid(0x5b4a38, 0.85), sx, -0.32, depth * 0.27, g); br.rotation.x = -Math.atan2(0.55, depth * 0.55); }   /* brackets back to the wall */
  return g;
}

/* the Union Jack on a pole, for the lowering at the stadium (chapter 5): a flag of the right look, drawn on a canvas (the stripes are simplified, as docs/games/independence/models.md says) */
export function unionJackFlag(height = 9.0, w = 2.4) {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 600; c.height = 300; const x = c.getContext('2d');
  x.fillStyle = '#012169'; x.fillRect(0, 0, 600, 300);
  x.strokeStyle = '#ffffff'; x.lineWidth = 60; x.beginPath(); x.moveTo(0, 0); x.lineTo(600, 300); x.moveTo(600, 0); x.lineTo(0, 300); x.stroke();
  x.strokeStyle = '#c8102e'; x.lineWidth = 20; x.beginPath(); x.moveTo(0, 0); x.lineTo(600, 300); x.moveTo(600, 0); x.lineTo(0, 300); x.stroke();
  x.fillStyle = '#ffffff'; x.fillRect(0, 105, 600, 90); x.fillRect(255, 0, 90, 300); x.fillStyle = '#c8102e'; x.fillRect(0, 126, 600, 48); x.fillRect(276, 0, 48, 300);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, height, 10), solid(0xcfcfcf, 0.5, { metalness: 0.5 })); pole.position.y = height / 2; g.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2, 16, 2), windCloth(new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), { width: w, amp: 0.2 })); flag.position.set(w / 2 + 0.05, height - 0.6, 0); g.add(flag);
  flag.userData.wave = () => {};   /* the cloth stirs on the graphics card (windCloth), also while it is raised or lowered */
  g.userData.flag = flag; return g;
}
/* a string of bunting in the flag's colours, as one textured strip: black, gold and green pennants (the street's, the yard's, the stadium's) */
let buntTex = null;
export function buntingStrip(length = 8.6, drop = 0.66) {
  if (!buntTex) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const x = c.getContext('2d'), cols = ['#111111', '#fed100', '#009b3a'], sag = (u) => 8 + 22 * 4 * u * (1 - u);
    x.strokeStyle = '#2b2b2b'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 64; k++) { const u = k / 64; k ? x.lineTo(u * 1024, sag(u)) : x.moveTo(0, sag(u)); } x.stroke();
    for (let n = 0; n < 24; n++) { const u0 = (n + 0.15) / 24, u1 = (n + 0.85) / 24, um = (u0 + u1) / 2; x.fillStyle = cols[n % 3]; x.beginPath(); x.moveTo(u0 * 1024, sag(u0)); x.lineTo(u1 * 1024, sag(u1)); x.lineTo(um * 1024, sag(um) + 46); x.closePath(); x.fill(); }
    buntTex = new THREE.CanvasTexture(c); buntTex.colorSpace = THREE.SRGBColorSpace;
  }
  /* the string is the top edge (y = 0) and the pennants hang from it, so the whole strip sways from the string in the breeze (windCloth, free: 'down'); the group keeps the old centre */
  const geo = new THREE.PlaneGeometry(length, drop, 24, 1); geo.translate(0, -drop / 2, 0);
  const strip = new THREE.Mesh(geo, windCloth(new THREE.MeshStandardMaterial({ map: buntTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 }), { width: drop, amp: 0.3, speed: 1.6, free: 'down' }));
  strip.position.y = drop / 2; strip.userData.noBatch = true; const grp = new THREE.Group(); grp.add(strip); return grp;
}
