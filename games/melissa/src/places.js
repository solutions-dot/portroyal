/* games/melissa/src/places.js: the places of the game. Coordinates are metres; yaw 0 looks toward -z, and +x is east.
   The village of Breadnut Corner (made up) is built four times from one function, so it is the same place in each telling:
     yard88    1988, the day before Gilbert (chapter 1)
     yard25    October 2025, the days before Melissa (chapter 2)
     after     the morning after Melissa, and the days that follow (chapters 4 and 5)
     today     the village rebuilding (chapter 6)
   plus two rooms: room88 (Mass Clifford's block house, where the family shelters from Gilbert) and hall (the church hall used as a shelter in 2025).
   Each builder returns the group, walking bounds, walls, people, background figures and the spots the game's actions use. */
import { muddy } from '../../../engine/mud.js';
import { dishPlate } from '../../../engine/dishes.js';
import * as THREE from 'three';
import { hangLine, clothesLine } from '../../../engine/laundry.js';   /* washing that looks like washing, one builder for every game */
import { makeDoor } from '../../../engine/door.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSea } from '../../../engine/sea.js';
import { T, std, solid, mesh, box, cyl, plane, grp, rng } from './gfx.js';
import { palm, tree, banana, bush, hillRing, scatter, pole, lantern, bucket, crate, barrel, sack } from './props.js';
import { house, shop, shopGoods, zincSheet, plank, branch, mattress, bareTree, snappedPalm, fallenTree, cutLogs, leaningPole, tarpOnGround, clothes, kerosene, tankOnStand, waterDrum, jug, standpipeTap, plywood, goBag, radio, roofOf, bread, tins, tarpMesh, bigDish, waterTruck, car, zincFence, flattenedHouse, WIND_LEAN, zincHeap } from './houses.js';
import { makeTree, barkMat, bananaDryLeafMat } from '../../../engine/flora.js';
import { bougainvillea, breadfruit } from '../../../engine/plants.js';
import { cv } from './gfx.js';
import { mangoTree, flameTree, hibiscus, croton, stump, flowerField, rockField, blotches, fence, bamboo, dugOut } from './detail.js';
import { grassOnGround } from '../../../engine/grass.js';   /* grass only where the grass ground shows */
import { swayable } from './storm.js';
/* the room's printed things: a framed picture (a landscape, flowers, a family photograph), the calendar for the storm's month, the woven mat */
const PIC = {};
function picTex(year, k) { const key = year + '|' + k; return PIC[key] || (PIC[key] = cv(128, 160, (x, w, h) => {
  if (k === 0) { const sk = x.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#9ac0d8'); sk.addColorStop(0.55, '#e8e0c0'); sk.addColorStop(0.56, '#5a8a4a'); sk.addColorStop(1, '#3a5a2a'); x.fillStyle = sk; x.fillRect(0, 0, w, h); x.fillStyle = '#4a6a7a'; x.beginPath(); x.moveTo(0, 90); x.lineTo(40, 60); x.lineTo(80, 82); x.lineTo(128, 55); x.lineTo(128, 92); x.fill(); x.fillStyle = '#2a4a1a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(20 + i * 24, 112, 10, 0, Math.PI * 2); x.fill(); } }
  else if (k === 1) { x.fillStyle = '#efe6cc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.fillStyle = ['#c83a3a', '#e8a020', '#d86a9a'][i % 3]; x.beginPath(); x.arc(30 + (i % 3) * 34, 40 + Math.floor(i / 3) * 34, 13, 0, Math.PI * 2); x.fill(); } x.fillStyle = '#3a6a2a'; x.fillRect(60, 110, 8, 40); }
  else { x.fillStyle = year === 51 ? '#8a7a64' : '#9a8a78'; x.fillRect(0, 0, w, h); x.fillStyle = year === 51 ? '#3a3026' : '#4a3a30'; for (const [cx, r] of [[44, 22], [86, 20]]) { x.beginPath(); x.arc(cx, 62, r * 0.6, 0, Math.PI * 2); x.fill(); x.fillRect(cx - r * 0.8, 80, r * 1.6, 80); } }
  if (year === 51) { x.fillStyle = 'rgba(120,90,40,0.18)'; x.fillRect(0, 0, w, h); } }, null)); }
function calTex(year) { return PIC['cal' + year] || (PIC['cal' + year] = cv(128, 180, (x, w, h) => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h); x.fillStyle = year === 51 ? '#7a3a2a' : '#2a5a8a'; x.fillRect(0, 0, w, 64);
  x.fillStyle = '#f4f0e4'; x.font = 'bold 16px serif'; x.textAlign = 'center'; x.fillText(year === 51 ? 'AUGUST 1951' : 'SEPTEMBER 1988', w / 2, 40); x.fillStyle = '#2a2622'; x.font = '9px sans-serif';
  const first = year === 51 ? 3 : 4, days = year === 51 ? 31 : 30; ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => x.fillText(d, 12 + i * 17, 80));
  for (let d = 1; d <= days; d++) { const c = (first + d - 1) % 7, r = Math.floor((first + d - 1) / 7); x.fillText(String(d), 12 + c * 17, 96 + r * 16); } }, null)); }
function matTex(year) { return PIC['mat' + year] || (PIC['mat' + year] = cv(128, 80, (x, w, h) => { const cs = year === 51 ? ['#b8964a', '#8a6a32', '#c8a860'] : ['#c84a3a', '#3a6a9a', '#e8c050', '#5a8a4a']; for (let i = 0; i < 16; i++) { x.fillStyle = cs[i % cs.length]; x.fillRect(0, i * 5, w, 5); } x.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < w; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } }, null)); }
/* a folded newspaper page: a masthead bar, a headline, columns of grey lines and a photo block */
let NEWS = null;
function newsprint() { return NEWS || (NEWS = cv(128, 176, (x, w, h) => { x.fillStyle = '#e4dfd0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e1e1e'; x.fillRect(6, 6, w - 12, 14); x.fillRect(6, 26, w - 12, 8);
  x.fillStyle = '#8a8680'; x.fillRect(8, 40, 52, 40); for (let c = 0; c < 3; c++) for (let r = 0; r < 26; r++) { const X = 6 + c * 40, Y = (c === 0 && r < 8) ? -1 : 42 + r * 5; if (Y > 0 && Y < h - 6) x.fillRect(X, Y, 34 - (r % 7 === 6 ? 14 : 0), 2); } }, null)); }
import { ENV, groundPlane } from './common.js';
import { person, extra, folk, walkers } from './cast.js';

const PI = Math.PI;
const WOOD = solid(0x7a5a3c, 0.95), WOODD = solid(0x3d2d20, 0.95), IRON = solid(0x2b2d31, 0.6, 0.3);
/* where things are in the village, the same in every telling */
export const SPOT = { home: [-26, -8.5], hyacinth: [-4, 8.5], raymond: [16, -8.8], shop: [30, 8.8], church: [44, -10], standpipe: [8, 3.6], mango: [-12, -0.5] };
const lane = (g, x0, x1, z, w, kind) => { const t = T.dirt([1, Math.abs(x1 - x0) / 5], kind === 'tar' ? [86, 88, 90] : [150, 98, 62]); const m = mesh(new THREE.PlaneGeometry(w, Math.abs(x1 - x0)), std(t, 1), 0, 0, 0); m.rotation.x = -PI / 2; const h = grp(g, (x0 + x1) / 2, 0.02, z); h.rotation.y = PI / 2; h.add(m); return h; };

/* ============ the village ============ */
/* a soft, uneven edge for water and mud lying on the ground: an alpha picture made from numbers (a plain disc is a hard oval laid on the grass) */
let _soft = null;
function softEdge() { if (_soft) return _soft; const n = 96, d = new Uint8Array(n * n * 4), h = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x - n / 2 + 0.5) / (n / 2), dy = (y - n / 2 + 0.5) / (n / 2), a = Math.atan2(dy, dx), rr = Math.hypot(dx, dy), edge = 0.74 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7 + 2) + 0.04 * (h(x, y) - 0.5), k = Math.max(0, Math.min(1, (edge - rr) / 0.16)); d.set([255, 255, 255, Math.round(k * k * (3 - 2 * k) * 255)], (y * n + x) * 4); }
  _soft = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); _soft.magFilter = _soft.minFilter = THREE.LinearFilter; _soft.needsUpdate = true; return _soft; }
const wetPatch = (hex, rough, metal, opacity) => { const m = solid(hex, rough, metal, { transparent: true, opacity }); m.map = softEdge(); m.depthWrite = false; return m; };
/* a home-cooked plate (engine/dishes.js): rice and peas, stew chicken, boiled dumplings and green banana, from a neighbour's pot
   (owner, 17 December 2026, of the three plain blobs: "What are these. Need more detailed model") */
export function makeMeal() {
  return dishPlate('home', { r: 0.13, seed: 3 });
}

function bucketStation(parent, x, y, z, count, base = 0) {
  const group = grp(parent, x, base, z);
  group.userData.noBatch = true;
  group.userData.soft = true;
  const buckets = Array.from({ length: count }, (_, i) => {
    const pail = bucket();
    pail.position.x = i * 0.52;
    pail.userData.handle.rotation.x = -Math.PI / 2;
    pail.userData.water.visible = false;
    group.add(pail);
    return pail;
  });
  const stream = cyl(0.017, 0.022, 1, solid(0x91bdce, 0.3), 0, 0, 0, group, 8);
  stream.visible = false;
  return { group, buckets, stream, spout: y - base };
}

function village({ id, year, phase }) {
  const g = grp(), walls = [], people = [], extras = [], y88 = year === 88, y51 = year === 51, old = y88 || y51, after = phase === 'after', today = phase === 'today', r = rng(y51 ? 51 : y88 ? 88 : after ? 7 : today ? 9 : 25);
  const wall = (x0, z0, x1, z1) => walls.push([x0, z0, x1, z1]), trunk = (x, z, rr = 0.55) => wall(x - rr, z - rr, x + rr, z + rr), swayAmp = after ? 0 : 1;
  groundPlane(g, 0, 900, T.grass([200, 200], after ? [118, 102, 70] :   /* brown and grey, not green: mud and dead leaf (the photographs) */ today ? [84, 122, 56] : [78, 116, 54]));
  lane(g, -70, 70, 0, 5.2, old ? 'dirt' : 'tar');
  const stationClear = !after && !today ? [[5.8, 2.65, 10.3, 4.7]] : [];
  if (after) { blotches(g, [-46, -13, 52, 13], 46, { seed: 3, colors: [0x6a5a3a, 0x7a6a44, 0x5a4a30, 0x6a6040] }); for (const [x, z, s] of [[-18, 0.6, 3], [22, -1.2, 2.6], [36, 1.4, 3.2], [-34, -0.4, 2.4], [-6, 1.7, 1.8], [8, -1.6, 2.2], [-26, 1.3, 1.6], [47, -0.9, 2]]) { const m = mesh(new THREE.CircleGeometry(s * 0.6, 20), wetPatch(0x9aa7b0, 0.05, 0.3, 0.8), x, 0.03, z, g);   /* still, muddy water that mirrors the sky (it was dull, and there were four) */ m.rotation.x = -PI / 2; m.scale.y = 0.55; } }
  else { flowerField(g, [-44, -12, 50, 12], today ? 120 : 220, { seed: 5, clear: [[-70, -2.8, 70, 2.8], ...stationClear] }); }
  rockField(g, [-46, -13, 52, 13], 22, { seed: 6, clear: [[-70, -2.4, 70, 2.4], [34, -12, 54, -6], [24.8, -4.8, 27.2, -2.6]], size: 0.3, skip: [[21.9, 5.4, 23.7, 7.2]] });   /* skip: a neighbour's walk in the last chapter crossed a stone here (the audit) */   /* no stones in the road, in the houses along the far side or at the post (the audit found stones inside them) */
  g.add(hillRing(150, 16, 52, { seed: 4, base: after ? [0.4, 0.34, 0.24] :   /* the hills browned: the leaves are gone (NASA, "A Direct Hit on Jamaican Forests", 3 November 2025) */ [0.2, 0.42, 0.22], shape: y51 ? (x, z) => (-z - 0.13) * 5 : null }));   /* 1951: the hills stand only inland (z under -20), the other side is open */
  if (y51) {   /* the sea to the south: a strip of sand, then water */
    const sand = mesh(new THREE.PlaneGeometry(160, 5.5), std(T.sand([32, 1]), 1), 3, 0.015, 14.6, g); sand.rotation.x = -PI / 2;
    createSea(g, { kind: 'caribbean', y: 0.06, at: [0, 17.4 + 150], size: 300, farAt: [0, 17.4 + 3000], farDrop: 0.05, swell: 0.3 }); }   /* the engine's sea (engine/sea.js): moving, and out to the horizon. The yard's ground runs on under it at 0, so the swell is kept low enough that no trough reaches the grass */
  const sw = (o, a) => swayable(o, a * 0.018), put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  const tone = [[226, 196, 150], [200, 228, 214], [244, 226, 176], [212, 182, 206]];

  /* ---- the family's house: a board house in 1988, painted block in 2025 ---- */
  const home = house({ w: 6.4, d: 4.4, style: old ? 'board' : 'block', wall: old ? [186, 152, 104] : tone[0], roofRgb: old ? [150, 124, 108] : today ? [196, 200, 198] : [150, 154, 150], roof: after ? 'half' : 'on', shutters: after ? 'boarded' : 'open', seed: 11, tarp: false, door: y51 ? ['boardDoor51', { color: 0x6e5236 }] : y88 ? ['jalousieBoard88', { color: 0x5e7e56 }] : ['scrollGrille25', { color: 0x7a4a30, grilleCol: 0xf0eee8 }] });   /* the family's door: bare boards in 1951; the same door painted, with a jalousie let into it, in 1988; a new door behind a white scrolled grille in 2025 */
  put(home, SPOT.home[0], SPOT.home[1]); wall(-29.8, -10.8, -22.2, -4.55); g.userData.home = home;
  /* ---- Miss Hyacinth's old board house ---- */
  const hy = house({ w: 5.2, d: 4, style: 'board', wall: [198, 176, 130], roofRgb: after ? [140, 140, 136] : [144, 120, 104], roof: after ? 'off' : 'on', shutters: after ? 'closed' : 'open', seed: 12, shutCol: 0x3a6a8a, damaged: after ? 1 : 0, door: ['pairBoard', { color: 0x4e7a8a, w: 1.0 }] });   /* Miss Hyacinth's old house: a pair of narrow board doors with jalousie tops, painted to match her shutters */
  put(hy, SPOT.hyacinth[0], SPOT.hyacinth[1], PI); wall(-6.8, 4.75, -1.2, 10.7); wall(-7.4, 10.7, -0.9, 12.6);   /* the strip behind her house, against the edge of the place: closed (you could only squeeze in through a 0.5 m gap; engine/audit-passage.js) */
  /* ---- the block house of the neighbour (Mass Clifford in 1988, his son Raymond in 2025) ---- */
  const bl = house({ w: 6, d: 4.4, style: 'block', wall: old ? [236, 224, 196] : tone[2], roofRgb: after ? [150, 154, 150] : [150, 154, 150], roof: after ? 'half' : 'on', shutters: after ? 'boarded' : 'open', seed: 13, tank: !old, tarp: after, shutCol: 0x2a5a8a, door: y51 ? ['jalousiePair51', { color: 0x3f6e4a }] : y88 ? ['panelGrille88', { color: 0x5a3220 }] : ['panelGrille88', { color: 0x4a2a1c, grilleCol: 0x2a2c2e }] });   /* Miss Ivy's 1951 block house: a pair of jalousie doors; Mass Clifford's and Raymond's: a hardwood door behind burglar bars */
  put(bl, SPOT.raymond[0], SPOT.raymond[1]); wall(12.8, -11.1, 19.2, -4.55); if (!old) wall(20.6, -9.9, 22.3, -8.4);   /* the tank stand */
  /* ---- the shop ---- */
  const sh = shop({ name: y51 ? "MISS ADA'S SHOP" : y88 ? "DORRIT'S SHOP" : "BEV'S SHOP", roof: after ? 'off' : 'on', seed: 14 }); put(sh, SPOT.shop[0], SPOT.shop[1], PI); wall(27.2, 5.7, 32.8, 10.9);
  if (!after) { const gd = shopGoods(); gd.position.set(SPOT.shop[0], 0, SPOT.shop[1]); gd.rotation.y = PI; g.add(gd); }
  /* ---- the church and its hall, at the east end ---- */
  const ch = house({ w: 11, d: 7, h: 3.5, style: 'block', wall: [238, 232, 214], roofRgb: after ? [140, 146, 148] : today ? [196, 200, 198] : [138, 146, 150], roof: after ? 'half' : 'on', shutters: after ? 'closed' : 'open', seed: 15, porch: true, shutCol: 0x3a5a7a, door: ['churchDoors', { w: 1.5, h: 2.2, step: 0 }] });   /* the church: a pair of board doors under a pointed arch */
  put(ch, SPOT.church[0], SPOT.church[1]); wall(38.3, -13.7, 49.7, -4.3);
  { const bt = grp(g, 40.2, 0, -5.5); box(1.2, 3.2, 1.2, std(T.plaster([236, 230, 214], [1, 1]), 0.9), 0, 1.6, 0, bt); const rf = box(1.5, 0.12, 1.5, solid(0x8a8e90, 0.6, 0.3), 0, 3.3, 0, bt); box(0.1, 0.8, 0.1, WOODD, 0, 3.8, 0, bt); box(0.5, 0.1, 0.1, WOODD, 0, 3.95, 0, bt); wall(39.5, -6.3, 40.9, -4.7); }
  { const s = plane(3.4, 0.95, std(T.sign(y51 ? 'BAY CHURCH' : 'BREADNUT CORNER\nCOMMUNITY CHURCH', 1024, 286, '#f3ecd8', '#1c2a40', '700 84px Georgia, serif'), 0.9), 44, 4.13, -6.45, g);   /* the long name on two lines (on one line it ran off both ends of the board) */ s.rotation.y = 0; s.material = s.material.clone(); s.material.side = THREE.DoubleSide; box(0.06, 0.4, 0.06, WOODD, 43, 3.6, -6.5, g); box(0.06, 0.4, 0.06, WOODD, 45, 3.6, -6.5, g); }

  /* ---- the standpipe at the lane's edge, and the poles with wires ---- */
  if (!old && !after && !today) {
    box(3.12, 0.102, 0.63, solid(0x8a8a82), SPOT.standpipe[0] - 0.1, 0.051, SPOT.standpipe[1], g);
    g.userData.bucketStation = bucketStation(g, SPOT.standpipe[0] + 0.14, 0.75, SPOT.standpipe[1], 3, 0.102);
  }
  { const sp = standpipeTap(); put(sp, SPOT.standpipe[0], SPOT.standpipe[1], 0); wall(SPOT.standpipe[0] - 0.4, SPOT.standpipe[1] - 0.35, SPOT.standpipe[0] + 0.4, SPOT.standpipe[1] + 0.35); }
  const poleXs = y51 ? [] : [-44, -30, -16, -2, 12, 26, 40];   /* no poles or wires by the sea in 1951 */ poleXs.forEach((x, i) => { if (after && (i === 3 || i === 4)) return; const p = pole(7.2); put(p, x, -3.6, 0.1); p.rotation.y = PI / 2; if (after) p.rotation.x = 0.1 + (i % 3) * 0.05;   /* the poles left standing lean the way the wind blew */ wall(x - 0.2, -3.8, x + 0.2, -3.4); });

  /* ---- trees and plants ---- */
  const mango = after ? fallenTree({ len: 8.5, seed: 4 }) : mangoTree(6.6, 3);
  if (after) {
    mango.rotation.y = PI / 2;
    mango.position.set(SPOT.mango[0], 0, SPOT.mango[1] + 1);
    mango.userData.noBatch = true;
    g.add(mango);
    wall(-13.2, -5.3, -10.8, 4.4);
    const treeWall = walls.at(-1);
    wall(-13.55, 3.7, -10.35, 5.76);
    Object.assign(g.userData, { fallen: mango, treeWall, treeRootWall: walls.at(-1) });

    const logs = cutLogs({ seed: 3 });
    logs.position.set(-14, 0, 5.6);
    Object.assign(logs.userData, { noBatch: true, soft: true });
    logs.visible = false;
    g.add(logs);

    const log = grp(g, -11.6, 0.27, 0.8);
    const radius = 0.27;
    const wood = solid(0xc8a070, 1);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 1.55, 16),
      [barkMat(), wood, wood],
    );
    trunk.rotation.z = PI / 2;
    log.add(trunk);
    // A rough strip of bark makes the rotation legible as the log rolls.
    box(1.34, 0.04, 0.09, solid(0x463122, 1), 0, radius, 0, log);
    Object.assign(log.userData, { noBatch: true, soft: true });
    log.visible = false;
    Object.assign(g.userData, { logs, roadLog: log, roadLogRadius: radius, roadLogWall: [-12.42, 0.5, -10.78, 1.1] });
  }
  else { sw(put(mango, SPOT.mango[0], SPOT.mango[1] - 3.2), swayAmp); trunk(SPOT.mango[0], SPOT.mango[1] - 3.2, 0.5); }
  if (today && !after) { const st = stump(); put(st, -12, -0.5); }
  const veg = [[-34, -9, 'palm'], [-33, 9, 'palm'], [8, -9, 'tree'], [22, 10, 'palm'], [-14, 10, 'tree'], [26, -9, 'palm'], [-40, 4, 'tree'], [35, -4.8, 'palm'], [47, 7, 'palm'], [2, 11, 'banana'], [3, -9, 'banana'], [-18, -9, 'banana'], [-20, 8, 'banana'], [11, 10, 'banana'], [-37, -8.5, 'banana'], [-38, -6.5, 'banana'], [34, -9, 'banana'], [49, -2, 'tree']];
  veg.forEach(([x, z, k], i) => {
    if (after) {
      if (k === 'palm') { const o = i % 2 ? snappedPalm(6, i) : bareTree(5, i); put(o, x, z, r() * 6); if (!(i % 2)) { o.rotation.y = WIND_LEAN.ry; o.rotation.z = -(WIND_LEAN.lean + r() * 0.12); } if (i % 2) wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); else trunk(x, z, 0.45); }
      else if (k === 'tree') { const o = put(bareTree(5.5, i), x, z, WIND_LEAN.ry); o.rotation.z = -(WIND_LEAN.lean + r() * 0.12); trunk(x, z, 0.5); }   /* stripped, and leaning the way the wind blew */
      else { const b = banana(i, false); b.userData.noBatch = true; b.traverse((o) => { o.userData.noBatch = true; if (o.isMesh && o.material && o.material.name === 'flora banana leaf') { o.material = bananaDryLeafMat();   /* torn and browned (engine/flora.js) */ } else if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.lerp(new THREE.Color(0x7a6a3a), 0.88); }   /* the stalk too, yellowed and bruised */ });   /* (kept out of the merge, which put back the shared green leaf) */   /* torn and browned by the wind, not fresh green (the owner's photographs) */
        b.rotation.z = (i % 2 ? 1 : -1) * (1.2 + r() * 0.3); b.position.set(x, 0.3, z); b.rotation.y = r() * 6; g.add(b); }
    } else {
      const o = k === 'palm' ? palm(6 + r() * 3, i) : k === 'tree' ? tree(5 + r() * 3, i) : banana(i, i % 3 === 0 && !today);
      if (today && k === 'banana') o.scale.setScalar(0.65); if (today && k === 'palm') o.scale.setScalar(0.85);
      put(sw(o, k === 'banana' ? 2.2 : 1), x, z, r() * 6); if (k !== 'banana') trunk(x, z, 0.4); }
  });
  const bushKeep = [];
  scatter(g, (i) => { const b = bush(i, 1.0); return b; }, after ? 6 : 28, [-46, -13, 52, 13], [[-70, -3.4, 70, 3.4], [-30, -11, -22, -4], [12, -11, 20, -4], [-7, 4, -1, 11], [26, 5, 33, 11], [37, -14, 51, -4], [-14, -6, -10, 4], ...stationClear], 9).forEach((b) => bushKeep.push([b.position.x, b.position.z, 0.85]));   /* each bush is about 0.8 m round: its footprint keeps the crowd and anyone following you out of it (P.keepOut; ?test=audit, auditBodies) */
  if (!after) for (const [x, z, s] of [[-16.5, -11.5, 1], [24, 11.5, 2], [-1.5, -10, 3]]) put(hibiscus(s), x, z);
  if (!after && !today) put(flameTree(6.5, 5), 4, -11.5);
  if (!old || after) for (let i = 0; i < 2; i++) put(croton(i + 1), -31 + i * 1.5, -4.6 + i * 0.2);
  /* yard fences: the sides of the family yard and Miss Hyacinth's */
  if (!after) { fence(g, -33.5, -12.4, -33.5, -4.8); fence(g, -21.5, -12.4, -21.5, -4.8); fence(g, -7.5, 5.4, -7.5, 12); fence(g, -0.5, 5.4, -0.5, 12); wall(-7.6, 5.3, -7.4, 12); wall(-0.6, 5.3, -0.4, 12); }   /* the two yard fences north of the lane are solid: nobody walks through them */
  else { fence(g, -33.5, -12.4, -33.5, -4.8); }

  /* ---- things people do or find, by chapter ---- */
  if (!after) {
    /* the standpipe's drums and the plywood for the windows: shown in the 'before' places only */
    const drum = waterDrum(undefined, old);
    drum.userData.noBatch = true;
    const drumX = SPOT.standpipe[0] + (g.userData.bucketStation ? 1.95 : 1);
    const drumZ = SPOT.standpipe[1] + (g.userData.bucketStation ? 0.48 : 0.1);
    put(drum, drumX, drumZ);
    wall(drumX - 0.38, drumZ - 0.3, drumX + 0.38, drumZ + 0.3);
    g.userData.drum = drum;
    if (old) {
      // A hose feeds the open drum from the standpipe.
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(SPOT.standpipe[0] + 0.14, 0.75, SPOT.standpipe[1]),
        new THREE.Vector3(drumX - 0.6, 0.66, drumZ - 0.03),
        new THREE.Vector3(drumX - 0.22, 1.04, drumZ),
        new THREE.Vector3(drumX, 1.01, drumZ),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 16, 0.025, 8, false), solid(0x34423d)));
      const stream = cyl(0.015, 0.018, 1, solid(0x91bdce, 0.25), 0, 0, 0, drum, 8);
      stream.visible = false;
      drum.userData.stream = stream;
    }
    const ply = grp(g);
    ply.userData.noBatch = true;
    g.userData.boards = [-27.92, -24.08].map((x) => {
      const board = grp(ply, x, 1.62, SPOT.home[1] + 2.34);
      board.visible = false;
      board.userData.noBatch = true;
      const panel = plywood(1.25, 1.12);
      panel.position.y = 0;
      board.add(panel);
      box(1.28, 0.07, 0.04, WOOD, 0, 0, 0.04, board);
      box(0.025, 0.025, 0.012, solid(0x424449), 0.35, 0, 0.063, board);
      return board;
    });
    const lean = plywood(1.2, 2.2);
    lean.position.set(-31.2, 0, -5.6);
    lean.rotation.set(-0.3, 0.5, 0);
    g.add(lean);
    wall(-31.9, -6.0, -30.5, -5.0);
    if (!old) {
    const ladder = grp(g, SPOT.raymond[0] - 1.3, 0, SPOT.raymond[1] + 2.3); for (const s of [-0.22, 0.22]) { const rl = box(0.05, 3.4, 0.05, WOOD, s, 1.55, 0.7, ladder); rl.rotation.x = -0.28; } for (let k = 0; k < 7; k++) box(0.44, 0.04, 0.04, WOOD, 0, 0.35 + k * 0.42, 0.7 - (0.35 + k * 0.42) * 0.28 + 0.06, ladder);
    wall(SPOT.raymond[0] - 1.6, SPOT.raymond[1] + 2.4, SPOT.raymond[0] - 1.0, SPOT.raymond[1] + 3.1);
    const bag = goBag(); bag.userData.noBatch = true; put(bag, -22.7, -4.35); g.userData.bag = bag;
    /* the little yard table the radio stands on (13 December 2026: it was a slab on four sticks): a painted top with a lip, an apron under it,
       turned legs with a stretcher, and an enamel mug and the folded newspaper beside the radio */
    const radioStand = grp(g, 34, 0, -3.25), paint = solid(0x3e7a76, 0.8), paintD = solid(0x2e5e5a, 0.85);
    box(0.85, 0.035, 0.52, paint, 0, 0.8825, 0, radioStand); box(0.87, 0.012, 0.54, paintD, 0, 0.859, 0, radioStand);
    for (const [w, d, x, z] of [[0.74, 0.02, 0, -0.21], [0.74, 0.02, 0, 0.21], [0.02, 0.4, -0.36, 0], [0.02, 0.4, 0.36, 0]]) box(w, 0.08, d, paintD, x, 0.81, z, radioStand);   /* the apron */
    for (const x of [-0.36, 0.36]) for (const z of [-0.21, 0.21]) { cyl(0.022, 0.016, 0.62, paintD, x, 0.31, z, radioStand, 10); cyl(0.028, 0.028, 0.1, paintD, x, 0.7, z, radioStand, 10); cyl(0.026, 0.02, 0.05, paintD, x, 0.635, z, radioStand, 10); }
    box(0.7, 0.02, 0.02, paintD, 0, 0.16, 0, radioStand); box(0.02, 0.02, 0.4, paintD, -0.36, 0.16, 0, radioStand); box(0.02, 0.02, 0.4, paintD, 0.36, 0.16, 0, radioStand);   /* the stretcher */
    { const mug = grp(radioStand, -0.3, 0.9, 0.12), en = solid(0xf2f0e8, 0.35, 0.1), rim = solid(0x1e3a6a, 0.4);
      const cup = cyl(0.04, 0.036, 0.085, en, 0, 0.0425, 0, mug, 18); cup.userData.rests = true; { const r0 = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.0035, 6, 24), rim); r0.rotation.x = PI / 2; r0.position.y = 0.085; r0.userData.rests = true; mug.add(r0); } cyl(0.034, 0.034, 0.002, solid(0x5a3a1e, 0.2), 0, 0.075, 0, mug, 16).userData.rests = true;
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 12, PI), en); h.rotation.z = -PI / 2; h.position.set(0.045, 0.045, 0); h.userData.rests = true; mug.add(h); }
    { const ppr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.3), new THREE.MeshStandardMaterial({ map: newsprint(), roughness: 0.95 })); ppr.position.set(0.27, 0.906, 0.04); ppr.rotation.y = 0.25; ppr.userData.rests = true; radioStand.add(ppr); }
    wall(33.53, -3.57, 34.47, -2.94);
    const rd = radio();
    rd.position.set(-0.03, 0.9, -0.08);
    radioStand.add(rd);
    g.userData.radio = rd;

    const roof = bl.userData.roof;
    const sheet = roof.userData.sheets.find((entry) => entry.side > 0 && entry.i === 2).m;
    sheet.userData.noBatch = true;
    const work = grp(sheet.parent, sheet.position.x, 0, 0.89);
    work.userData.noBatch = true;
    const nail = cyl(0.013, 0.013, 0.17, solid(0x454d52, 0.45, 0.45), 0, 0.105, 0, work, 8);
    cyl(0.029, 0.029, 0.015, nail.material, 0, 0.083, 0, nail, 8);
    nail.visible = false;
    const hammer = grp(work, 0.22, 0.36, 0);
    box(0.41, 0.045, 0.045, WOOD, 0, 0, 0, hammer);
    box(0.11, 0.12, 0.105, nail.material, -0.22, 0, 0, hammer);
    hammer.visible = false;
    // Keep both hands in the small work area so the nail reads as a handoff.
    const hands = [1, -1].map((side) => {
      const hand = grp(work);
      const skin = solid(side > 0 ? 0x865e46 : 0x78523e);
      const palm = mesh(new THREE.SphereGeometry(1, 10, 7), skin, 0, 0, 0, hand);
      palm.scale.set(0.061, 0.035, 0.049);
      const thumb = mesh(new THREE.SphereGeometry(1, 8, 6), skin, -side * 0.04, 0.022, 0, hand);
      thumb.scale.set(0.034, 0.023, 0.027);
      const sleeve = cyl(0.043, 0.052, 0.79, solid(side > 0 ? 0x3f617a : 0x835747), side * 0.43, 0, 0.008, hand, 10);
      sleeve.rotation.z = -side * Math.PI / 2;
      hand.visible = false;
      return hand;
    });
    g.userData.roofRepair = { sheet, work, nail, hammer, hands };
    }
    if (y51) { const cn = dugOut(); cn.userData.noBatch = true; put(cn, 10, 13.4, 0); g.userData.canoe = cn; }   /* a canoe on the sand, to be hauled up the beach */
    if (y88) { const cl = grp(g, -20, 0, -9); clothesLine(cl, { x: -1.6, z: 0, length: 3.2, along: 'x', height: 1.95, sag: 0.09, wires: 1, bar: 0.3, hang: [] }); const rag = grp(cl); rag.userData.noBatch = true; hangLine(rag, { x: -1.35, y: 1.94, z: 0, length: 2.7, seed: 7, sag: 0.09, span: 3.2, from: 0.25 }); g.userData.washing = rag; wall(-21.8, -9.3, -18.2, -8.7); }
  }
  if (after) {
    /* wreckage: loose zinc, planks, branches, clothes, a mattress, a leaning pole with wires down */
    const keep = [[-30, -11, -22, -4.5], [-7, 4.7, -1, 10.8], [12.8, -11, 19.4, -4.5], [27, 5.6, 33, 11], [38, -14, 50, -4], [-13.4, -5.4, -10.6, 4.5], [-4.5, -4.2, 3.6, 3.2], [2.2, 3.2, 6.2, 6.6]];   /* the last box keeps the lane edge clear where the walkers cross */
    const free = (x, z) => !keep.some((k) => x > k[0] - 0.8 && x < k[2] + 0.8 && z > k[1] - 0.8 && z < k[3] + 0.8) && !walls.some((w) => x > w[0] - 0.7 && x < w[2] + 0.7 && z > w[1] - 0.7 && z < w[3] + 0.7);
    const laneDebris = [
      { item: grp(g), early: true, count: 0 },
      { item: grp(g), early: false, count: 0 },
    ];
    const roadMud = [];
    const placeDebris = (item, x, z, yaw) => {
      put(item, x, z, yaw);
      if (Math.abs(z) < 3.1) {
        const batch = laneDebris[Math.abs(z) < 1.05 ? 0 : 1];
        batch.item.add(item);
        batch.count++;
      }
    };
    let n = 0, tries = 0;
    while (n < 84 && tries++ < 900) {
      const x = -44 + r() * 94, z = -12.5 + r() * 25;
      if (!free(x, z)) continue;
      const k = r();
      const item = k < 0.5
        ? zincSheet({ len: 1.8 + r() * 1.6, curl: 0.1 + r() * 0.6, seed: n + 1, rgb: r() < 0.5 ? [150, 154, 150] : [160, 160, 100] })
        : k < 0.78 ? plank(1 + r() * 1.5, n) : branch(1.6 + r() * 1.6, n);
      placeDebris(item, x, z, r() * 6);
      n++;
    }
    for (const [x, z] of [[-26.8, -3], [-31.8, -1.2], [35, 3.4], [-2.8, 5.5]]) placeDebris(clothes(), x, z, r() * 6);

    // Hand-placed scraps make the cleanup visible from the log and along the player's route.
    placeDebris(branch(1.85, 11), -8.1, 0.2, 0.4);
    placeDebris(zincSheet({ len: 1.45, curl: 0.14, seed: 31 }), -14.9, 1.9, 0.45);
    placeDebris(plank(1.7, 18), -16.6, 0.7, 0.86);
    placeDebris(zincSheet({ len: 1.6, curl: 0.12, seed: 51 }), 9.4, -0.9, 0.58);
    const piles = grp(g);
    piles.userData.soft = true;
    piles.visible = false;
    for (const [x, z, seed] of [[-17.6, 5.1, 9], [5, 8.4, 12]]) {
      const pile = zincHeap({ seed, n: 7, spread: 0.95 });
      pile.position.set(x, 0, z);
      piles.add(pile);
    }
    Object.assign(g.userData, { laneDebris, roadMud, cleanupPiles: piles });
    /* mud across the lane where the water ran (Black River's roads were "thick with mud": Gleaner, 2 November 2025), torn branches and leaves over
       everything, and one board house flat on the ground beside its floor (Gleaner, 29 October 2025: "wooden houses had been flattened") */
    for (const [x, z, sx, sz, ry] of [[-38, 0.4, 9, 3.6, 0.1], [-6, -0.6, 12, 4.2, -0.06], [15, 0.8, 8, 3.2, 0.12], [41, -0.3, 10, 4, -0.1], [-24, 1.6, 6, 2.6, 0.3]]) { const m = mesh(new THREE.CircleGeometry(0.5, 22), wetPatch(0x5c4630, 0.5, 0, 0.85), x, 0.026, z, g); m.rotation.x = -PI / 2; m.rotation.z = ry; m.scale.set(sx, sz, 1); m.userData.wets = true; m.userData.noBatch = true; roadMud.push({ patch: m, width: sx, length: sz }); }
    const nearFolk = (x, z, d) => [[38.4, 1.4], [2.7, 5.4], [40.4, 5.1], [-16.3, 8.5], ...people.map((q) => [q.x, q.z])].some(([px, pz]) => Math.hypot(px - x, pz - z) < d);   /* nothing lies where people stand or walk (the audit, 29 November 2026) */
    { let k = 0, t2 = 0; while (k < 54 && t2++ < 900) { const x = -44 + r() * 94, z = -12.5 + r() * 25; if (!free(x, z) || Math.abs(z) < 3.3 || nearFolk(x, z, 3.2) || (Math.abs(x + 37.9) < 1.6 && Math.abs(z - 5.5) < 3.2) || (Math.abs(x + 7.8) < 1.6 && Math.abs(z + 7.8) < 3.2)) continue;   /* and clear of the two low garden walls the audit found limbs through */ const br = makeTree({ kind: 'broad', h: 1.6 + r() * 1.6, seed: k + 40, bare: true }); br.position.set(x, 0.12, z); br.rotation.set((r() - 0.5) * 0.4, r() * 6, 1.35 + r() * 0.3); g.add(br); k++; } }   /* torn limbs lying where they fell, bare like the trees */
    { let k = 0, t2 = 0; while (k < 16 && t2++ < 400) { const x = -44 + r() * 94, z = -12.5 + r() * 25; if (!free(x, z) || !free(x + 2.2, z) || !free(x - 2.2, z) || !free(x, z + 2.2) || !free(x, z - 2.2) || Math.abs(z) < 3.2 || nearFolk(x, z, 3) || veg.some((v) => Math.hypot(v[0] - x, v[1] - z) < 2.6)) continue; const hp = zincHeap({ seed: k + 3, n: 5 + (k % 4), spread: 1.4 + r() }); hp.position.set(x, 0, z); hp.rotation.y = r() * 6; g.add(hp); k++; } }   /* heaps of twisted zinc and broken timber */
    /* brown water standing in the yards (the photographs show it among the houses for days): shallow sheets off the lane, to walk through */
    for (const [x, z, sx, sz, ry] of [[-37, 8.5, 15, 7, 0.2], [20, -8.6, 16, 6.5, -0.1], [3, 9.6, 12, 5.5, 0.05], [-17, -9.4, 11, 5, 0.15], [45, -9.5, 10, 5, 0]]) { const m = mesh(new THREE.CircleGeometry(0.5, 28), wetPatch(0xa8a595, 0.04, 0.35, 0.94), x, 0.06, z, g); m.rotation.x = -PI / 2; m.rotation.z = ry; m.scale.set(sx, sz, 1); }
    { const fh = flattenedHouse({ w: 4.6, d: 3.8, seed: 5 }); put(fh, 46, 10.6, 0.12); wall(42.8, 7.9, 49.2, 13.2); for (const [x, z] of [[43.4, 7.6], [48.2, 7.8]]) put(clothes(), x, z, r() * 6); }   /* clothes laid out to dry on the wreck (Gleaner: residents dried clothes on the rubble) */
    placeDebris(mattress(0xd8c8a0), -31.4, -2.4, 0.4); put(mattress(0xc8d8d0), 15, 4.2, -0.5);
    { const lp = leaningPole({ lean: 0.38, seed: 3 }); put(lp, -2, -3.6, 0); lp.rotation.y = 0; wall(-9.4, -4.0, 0.4, -3.0); }   /* the wire's side of the lane edge: it lies along the north verge */
    put(tarpOnGround(), 24.5, -6.7, 0.3);
    { const tm = tarpMesh(6.4, 4.4, 2.7, 1.25); tm.position.set(SPOT.home[0], 0, SPOT.home[1]); tm.visible = false; tm.userData.noBatch = true; g.add(tm); g.userData.tarpHome = tm; }
    { const hang = grp(g, SPOT.home[0] + 1.6, 2.74, SPOT.home[1] + 2.42); hang.userData.noBatch = true; const zs = zincSheet({ len: 1.1, curl: 0.12, seed: 7 }); zs.rotation.x = PI / 2; zs.position.set(0, -0.62, 0.02); hang.add(zs); hang.rotation.x = 0.12; g.userData.hang = hang; }   /* a sheet of zinc torn loose, hanging from the front eave by its last nail: it swings when you look at the house */
    { const hl = new THREE.PointLight(0xffd08a, 0, 9, 1.7); hl.position.set(SPOT.home[0], 2.0, SPOT.home[1] + 3.6); hl.visible = false; g.add(hl); g.userData.homeLamp = hl;
      /* the porch bulb the light-switch close-up turns on (review, 13 December 2026: the light came on with nothing to see) */
      const bulb = mesh(new THREE.SphereGeometry(0.065, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf4efe0, emissive: 0xffd08a, emissiveIntensity: 0, roughness: 0.3 }), SPOT.home[0], 2.06, SPOT.home[1] + 3.6, g); bulb.scale.y = 1.25; bulb.userData.noBatch = true;
      cyl(0.008, 0.008, 0.3, solid(0x1a1a1a, 0.6), SPOT.home[0], 2.27, SPOT.home[1] + 3.6, g, 6); g.userData.homeBulb = bulb; }
    // Root and trunk footprints interrupt the south-side detour around the fallen tree.
    wall(0.22, -5.68, 2.78, -3.58);
    trunk(-7.3, -7.3, 0.65);
    wall(-8.72, 3.05, -7.05, 5.05);
    wall(-16.65, -6, -13.55, -3.44);
    const foodDrop = grp(g, -4.8, 0.78, 3.6);
    box(0.52, 0.06, 0.48, WOOD, 0, -0.05, 0, foodDrop);
    for (const x of [-0.19, 0.19]) for (const z of [-0.16, 0.16]) box(0.055, 0.7, 0.055, WOODD, x, -0.43, z, foodDrop);
    wall(-5.12, 3.3, -4.48, 3.9);
    const delivered = makeMeal();
    delivered.visible = false;
    delivered.userData.noBatch = true;
    foodDrop.add(delivered);
    const foodSource = grp(g, 44.75, 0.82, -3.54);
    box(0.65, 0.055, 0.55, WOOD, 0, -0.025, 0, foodSource);
    for (const x of [-0.26, 0.26]) for (const z of [-0.2, 0.2]) box(0.06, 0.8, 0.06, WOODD, x, -0.42, z, foodSource);
    wall(44.4, -3.85, 45.1, -3.24);
    const available = makeMeal();
    available.userData.noBatch = true;
    foodSource.add(available);
    g.userData.meal = { available, delivered };
    const tk = waterTruck();
    tk.position.set(26, 0, 1.1);
    g.add(tk);
    wall(22.5, -0.1, 29.5, 2.3);
    const outlet = new THREE.CatmullRomCurve3([
      new THREE.Vector3(22.64, 1.22, 0.8),
      new THREE.Vector3(22.23, 1.19, 0.8),
      new THREE.Vector3(21.92, 0.95, 0.8),
      new THREE.Vector3(21.92, 0.71, 0.8),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(outlet, 12, 0.04, 8, false), solid(0x303538)));
    g.userData.bucketStation = bucketStation(g, 21.92, 0.71, 0.8, 2);
  }
  if (today) { const bd = grp(g, 36, 0, 3.4); box(0.12, 1.6, 0.12, WOODD, -0.9, 0.8, 0, bd); box(0.12, 1.6, 0.12, WOODD, 0.9, 0.8, 0, bd); const PLAN = ['1  Know your risk', '2  Make a family plan', '3  Keep a kit', '4  Fix the roof early', '5  Listen, and leave early'], pc = document.createElement('canvas'); pc.width = 512; pc.height = 270;
    const drawPlan = (lit) => { const x = pc.getContext('2d'); x.fillStyle = '#f3ecd8'; x.fillRect(0, 0, 512, 270); x.strokeStyle = '#1c2a40'; x.lineWidth = 6; x.strokeRect(5, 5, 502, 260); x.fillStyle = '#1c2a40'; x.textAlign = 'center'; x.font = '700 34px Georgia, serif'; x.fillText('BREADNUT CORNER READY PLAN', 256, 48); x.textAlign = 'left'; x.font = '600 30px Georgia, serif';
      PLAN.forEach((t, i) => { const a = Math.max(0, Math.min(1, lit - i)); if (a > 0 && a < 1) { x.fillStyle = 'rgba(240,190,70,' + (0.5 * (1 - Math.abs(a - 0.5) * 2)) + ')'; x.fillRect(30, 70 + i * 38, 452, 34); } x.fillStyle = 'rgba(28,42,64,' + (lit >= 9 ? 1 : 0.3 + 0.7 * a) + ')'; x.fillText(t, 48, 97 + i * 38); }); };
    drawPlan(9); const ptx = new THREE.CanvasTexture(pc); ptx.colorSpace = THREE.SRGBColorSpace;
    const s = plane(1.9, 1.0, std(ptx, 0.9), 0, 1.35, -0.08, bd); s.rotation.y = PI; s.material = s.material.clone(); s.material.side = THREE.DoubleSide;   /* it faces the lane (-z), where you read it: it faced away, so the words read backwards (22 November 2026) */
    g.userData.planLit = (k) => { drawPlan(k >= 1 ? 9 : k * 5.4); ptx.needsUpdate = true; };   /* the plan look (main.js): each line lights as you read it */ wall(34.9, 3.0, 37.1, 3.9); g.userData.planBoard = [36, 3.4]; for (const [x, z] of [[-31, -1.5], [30, -1]]) { const lg = cutLogs({ seed: x }); put(lg, x, z, 0.3); } }

  /* ---- people ---- */
  const A = { people, extras };
  if (y51) {
    people.push(person('papa51', 'papa51', 'Papa', -27.6, -3.3, 0.1, { h: 1.8 }), person('mama51', 'mama51', 'Mama', -23.3, -3.2, -0.2, { h: 1.7 }), person('cyril', 'cyril', 'Mass Cyril', 7.6, 9.6, -0.6, { h: 1.75 }), person('ivy', 'ivy51', 'Miss Ivy', 14.6, -3.4, 0.2, { h: 1.6 }));
    extras.push(extra('mama51', 4.4, 6.6, PI, 'Talk1', { skin: 1.1 }), extra('papa51', 31, 4.4, PI, 'Talk2', { skin: 0.95 }));
    const fl = folk(4, 51, [-8, 4.2, 40, 5.2], { kids: 0.25, modern: false }); extras.push(...walkers(fl, 5, [-40, 3.8, 46, 6.2], 0.5, 6));
  } else if (y88) {
    people.push(person('dad', 'dad88', 'Dad', -27.6, -3.3, 0.1, { h: 1.85 }), person('mama', 'mama88', 'Mama', -23.3, -3.2, -0.2, { h: 1.75 }), person('delroy', 'delroy88', 'Delroy', -30.4, -1.6, 0.5, { h: 1.2 }), person('clifford', 'clifford88', 'Mass Clifford', 14.6, -3.4, 0.2, { h: 1.75 }));
    extras.push(extra('mama88', 4.4, 6.6, PI, 'Talk1', { skin: 1.1 }), extra('dad88', 31, 4.4, PI, 'Talk2', { skin: 0.95 }));
    const fl = folk(5, 31, [-8, 4.2, 40, 5.2], { kids: 0.25, modern: false, era: 1988 }); extras.push(...walkers(fl, 5, [-40, 3.8, 46, 6.2], 0.5, 6));
  } else if (!after && !today) {
    people.push(person('pearl', 'pearl', 'Mum', -27.6, -3.3, 0.1, { h: 1.75 }), person('winston', 'winston', 'Grandpa', -23.2, -3.0, -0.3, { h: 1.7 }), person('bev', 'bev', 'Miss Bev', 30, 4.9, PI, { h: 1.78 }), person('raymond', 'raymond', 'Mr. Raymond', 14.2, -3.2, 0.1, { h: 1.84 }), person('hyacinth', 'hyacinth', 'Miss Hyacinth', -3.8, 4.2, PI, { h: 1.6 }));
    extras.push(extra('marlon', -30.4, -1.6, 0.5, 'Idle', { skin: 1.05 }), extra('youth', 8.2, 5.4, PI * 0.8, 'Talk1', { skin: 1.0 }));
    const fl = folk(5, 41, [-8, 4.2, 40, 5.4], { kids: 0.2 }); extras.push(...walkers(fl, 6, [-40, 3.8, 46, 6.4], 0.55, 6));
  } else if (after) {
    people.push(person('pearlA', 'pearl', 'Mum', 33.6, -1.4, PI * 0.5, { h: 1.75 }), person('winstonA', 'winston', 'Grandpa', 38.4, 1.4, -PI * 0.5, { h: 1.7 }), person('hyacinthA', 'hyacinth', 'Miss Hyacinth', -3.8, 4.2, PI, { h: 1.6 }), person('raymondA', 'raymond', 'Mr. Raymond', 17.5, -3.4, 0.3, { h: 1.84 }),
      person('soldier', 'soldier', 'The soldier', 27.8, -2.2, 0.3, { h: 1.8, hidden: true, stage5: true }), person('youth', 'youth', 'Jordan', -2.3, 1.2, -0.4, { h: 1.65, hidden: true, stage5: true }));
    extras.push(...walkers(folk(6, 51, [-10, 4.2, 46, 6.2], { kids: 0.15, anims: ['Idle', 'Talk1', 'Sad1', 'Idle'] }), 8, [-8, 3.9, 46, 6.4], 0.5, 5));
    extras.push(extra('lineman', 4.8, -2.4, PI * 0.5, 'Idle'), extra('soldier', 25.6, 3.4, PI, 'Talk2', { skin: 1.1 }));
  } else {
    const kit = grp(g, 31, 0.85, 3.1);
    kit.userData.noBatch = true;
    box(1.65, 0.08, 0.72, WOOD, 0, -0.04, 0, kit);
    for (const x of [-0.72, 0.72]) for (const z of [-0.28, 0.28]) box(0.07, 0.8, 0.07, WOODD, x, -0.45, z, kit);
    wall(30.1, 2.68, 31.9, 3.5);
    const bag = goBag();
    bag.position.set(-0.54, 0, -0.06);
    kit.add(bag);
    const contents = grp(kit);
    contents.visible = false;
    const torch = grp();
    cyl(0.038, 0.037, 0.22, solid(0x263541), 0, 0.02, 0, torch, 10).rotation.x = Math.PI / 2;
    cyl(0.058, 0.046, 0.045, solid(0x526170), 0, 0.02, 0.115, torch, 12).rotation.x = Math.PI / 2;
    const items = [jug(), tins(3), torch, radio()];
    items.forEach((item, index) => {
      item.position.set(-0.19 + index * 0.25, 0, -0.13);
      item.scale.setScalar(0.72);
      contents.add(item);
    });
    box(0.23, 0.035, 0.14, solid(0xe2dbc3), 0.24, 0.02, 0.19, contents);
    box(0.065, 0.025, 0.12, solid(0x222b35), 0.51, 0.018, 0.18, contents);
    box(0.085, 0.07, 0.08, solid(0xefe8dc), -0.015, 0.035, 0.18, contents);
    g.userData.familyKit = { kit, contents };
    people.push(person('teacher', 'teacher', 'Miss Campbell', 33.4, 4.4, PI, { h: 1.7 }), person('student', 'student', 'Andre', 38.6, 4.3, PI * 1.2, { h: 1.55 }), person('winstonT', 'winston', 'Grandpa', -23.2, -3.0, -0.3, { h: 1.7 }));
    extras.push(...walkers(folk(6, 61, [-10, 4.2, 40, 6.2], { kids: 0.25 }), 9, [-8, 3.9, 40, 6.4], 0.55, 6));
  }
  /* grass on the village's grass ground, grown once everything standing on it is built, so it keeps off the yards, the lane, the sand and small things (engine/grass.js) */
  if (!after) grassOnGround(g, { area: [-46, -13, 52, 13], n: 1600, seed: 2, clear: [[-70, -2.8, 70, 2.8], [-29.8, -11, -22, -4.5], [13, -11, 19, -4.5], [-6.8, 4.8, -1.2, 10.7], ...stationClear], h: today ? 0.35 : 0.6, w: 0.8, tint: 0xb0cc88, vary: 0.3 });
  else grassOnGround(g, { area: [-46, -13, 52, 13], n: 1100, seed: 2, clear: [[-70, -2.8, 70, 2.8], [-29.8, -11, -22, -4.5], [13, -11, 19, -4.5], [-6.8, 4.8, -1.2, 10.7]], h: 0.42, w: 0.8, tint: new THREE.Color().setRGB(1.08, 0.62, 0.5), vary: 0.35, flowers: 0, lie: 0.85 });   /* after the storm (owner, 17 December 2026: "flattened, I guess, from the hurricane"): the grass beaten flat one way, browned and muddied, no flowers; bare where the mud lies */
  /* the wires between the poles, built after the grass: a wire overhead would hide the strip of ground under it from the look down */
  const wireM = solid(0x1a1a1c, 0.6);
  for (let i = 0; i < poleXs.length - 1; i++) { if (after && (i >= 2 && i <= 4)) continue; for (const dz of [-0.45, 0, 0.45]) { const L = poleXs[i + 1] - poleXs[i], w = box(L, 0.02, 0.02, wireM, (poleXs[i] + poleXs[i + 1]) / 2, 6.75, -3.6 + dz, g); } }
  const env = after ? ENV.after : today ? ENV.day : y88 ? ENV.calm : ENV.calm;
  if (after) muddy(g, 1, { puddles: 0.45 });   /* the morning after Melissa (owner, 17 December 2026): the lane's ruts dark with washed-down mud and puddles that hold the sky (engine/mud.js) */
  return { id, keepOut: bushKeep, group: g, tarpHome: g.userData.tarpHome, homeLamp: g.userData.homeLamp, walls, bounds: { x0: -46, x1: 51, z0: -12.6, z1: 12.4 }, start: { x: !after ? -35 : 36, z: 0.4, yaw: -PI / 2 }, people, extras, env, eye: 1.58,
    spots: { standpipe: [SPOT.standpipe[0], SPOT.standpipe[1] - 1.1], shop: [SPOT.shop[0], SPOT.shop[1] - 3.2], boards: [-26, -3.7], bag: [-22.7, -3.6], ladder: [SPOT.raymond[0] - 1.3, SPOT.raymond[1] + 3.6], washing: [-20, -7.6], home: [-26, -3.4], hyacinth: [-4.2, 2.4], clifford: [SPOT.raymond[0], -3.6], church: [44, -3.8], radio: [34, -2.35], wire: [-4, -2.0], tree: [-12, 5.0], tarp: [-26, -3.6], truck: [21.5, -0.45], plan: [36, 2.2], canoe: [10, 10.4] },
    titleView: { x: -33, y: 1.5, z: 3, pitch: 0.02, yaw: -PI / 2 + 0.15 }, tick: () => {} };
}
export const buildYard51 = () => village({ id: 'yard51', year: 51, phase: 'before' });
export const buildYard88 = () => village({ id: 'yard88', year: 88, phase: 'before' });
export const buildYard25 = () => village({ id: 'yard25', year: 25, phase: 'before' });
export const buildAfter = () => village({ id: 'after', year: 25, phase: 'after' });
export const buildToday = () => village({ id: 'today', year: 25, phase: 'today' });

/* ============ a room with a zinc roof (Mass Clifford's block house, 1988) ============ */
export function buildRoom88(year = 88) {
  const g = grp(), walls = [], people = [], extras = [], W = 5.8, D = 4.2, H = 2.6, t = 0.16;
  const wm = std(T.plaster([228, 214, 176], [1, 1], 'rgba(120,100,80,0.2)').clone(), 0.92), fl = std(T.plank([120, 84, 56], 8, [3, 2]), 0.9), dark = solid(0x1c1a18, 0.9);
  const floor = box(W + 0.6, 0.1, D + 0.6, fl, 0, -0.05, 0, g);
  box(W, H, t, wm, 0, H / 2, -D / 2, g); box(t, H, D, wm, -W / 2, H / 2, 0, g); box(t, H, D, wm, W / 2, H / 2, 0, g);
  box(W / 2 - 0.55, H, t, wm, -(W / 4 + 0.275), H / 2, D / 2, g); box(W / 2 - 0.55, H, t, wm, (W / 4 + 0.275), H / 2, D / 2, g); box(1.1, H - 2.05, t, wm, 0, 2.05 + (H - 2.05) / 2, D / 2, g);   /* the doorway is in the middle of the front wall */
  const door = makeDoor({ w: 1.1, h: 2.05, kind: year === 51 ? 'louvre' : 'six', leaves: year === 51 ? 2 : 1, color: year === 51 ? 0x536952 : 0x71513a, frame: 0x68513d, recess: 0.04 });
  door.position.z = D / 2 - t / 2; door.rotation.y = PI; g.add(door); door.children.filter((c) => c.isMesh && c.material.color.getHex() === 0x1c1a18).forEach((c) => door.remove(c)); door.userData.noBatch = true; door.userData.autoOpts = { inward: false, blocked: (x, z) => z < D / 2 - 0.3 && walls.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) }; (g.userData.doors = g.userData.doors || []).push(door);   /* opens by itself (engine/door.js autoDoor) */
  for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, 1.1)])), wm.clone(), s * (W / 2), H, 0, g); gb.rotation.y = -s * PI / 2; gb.material.side = THREE.DoubleSide; }
  const roof = roofOf(W, D, H, { rise: 1.1, rgb: [150, 140, 128], over: 0.25 }); g.add(roof); g.userData.roof = roof; roof.userData.noBatch = true;
  walls.push([-W / 2 - 0.1, -D / 2 - 0.2, W / 2 + 0.1, -D / 2 + 0.1], [-W / 2 - 0.1, -D / 2, -W / 2 + 0.1, D / 2], [W / 2 - 0.1, -D / 2, W / 2 + 0.1, D / 2], [-W / 2, D / 2 - 0.1, W / 2, D / 2 + 0.2]);
  /* a back window with its shutters closed and a plank across */
  box(0.9, 1.0, 0.04, dark, -1.2, 1.5, -D / 2 + t / 2 + 0.01, g); for (const s of [-0.22, 0.22]) box(0.44, 1.0, 0.05, solid(0x3a5a8a, 0.9), -1.2 + s, 1.5, -D / 2 + t / 2 + 0.05, g); box(1.1, 0.1, 0.05, WOOD, -1.2, 1.5, -D / 2 + t / 2 + 0.1, g);
  /* the furniture of a two-room board house (13 December 2026: it was a table, two chairs, a box bed and a box cupboard; the owner asked for the room
     to look lived in, with nothing cutting into anything). Each piece is one group with its parts inside it (rule 8); things resting on a piece are
     marked rests. The front left corner is kept clear: in 1988 the mattress is leaned against the wall there in the storm. */
  const paintW = solid(year === 51 ? 0x5e7f6a : 0x8a5a3a, 0.8), cloth = (c) => solid(c, 0.95), R = (m) => { m.userData.rests = true; return m; };
  /* the table, 0.80 m high, its lamp and (1988) its radio */
  const TH = 0.8, table = grp(g, 1.0, 0, -0.6); box(1.5, 0.05, 0.9, WOOD, 0, TH - 0.025, 0, table); box(1.38, 0.08, 0.78, WOODD, 0, TH - 0.09, 0, table);
  for (const [x, z] of [[-0.65, -0.38], [0.65, -0.38], [-0.65, 0.38], [0.65, 0.38]]) { box(0.06, TH - 0.05, 0.06, WOODD, x, (TH - 0.05) / 2, z, table); }
  if (year === 51) { const tc = R(box(0.7, 0.004, 0.5, cloth(0xf2ecdc), 0.25, TH + 0.002, 0, table)); tc.userData.still = 'a crocheted runner lying flat'; }
  const lamp = kerosene(); lamp.position.set(0.3, TH + 0.004, 0); table.add(lamp); lamp.traverse((o) => { if (o.isMesh) o.userData.rests = true; });
  if (year === 88) { const rd = radio(); rd.position.set(-0.35, TH, 0.05); table.add(rd); rd.traverse((o) => { if (o.isMesh) o.userData.rests = true; }); }
  walls.push([0.1, -1.1, 1.9, -0.1]);
  /* two chairs with turned legs and a rail back */
  for (const [x, z, ry] of [[-0.2, 0.3, 0.8], [2.3, -0.9, -1.6]]) { const c = grp(g, x, 0, z); c.rotation.y = ry; box(0.44, 0.04, 0.42, WOOD, 0, 0.45, 0, c);
    for (const [a, b2] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) cyl(0.022, 0.018, 0.43, WOODD, a, 0.215, b2, c, 8);
    for (const a of [-0.19, 0.19]) cyl(0.02, 0.02, 0.5, WOODD, a, 0.72, -0.18, c, 8); for (const y of [0.62, 0.8, 0.95]) box(0.4, 0.05, 0.025, WOOD, 0, y, -0.18, c);
    box(0.36, 0.02, 0.02, WOODD, 0, 0.16, 0.18, c); box(0.36, 0.02, 0.02, WOODD, 0, 0.16, -0.18, c); }
  /* the bed: a painted iron bedstead, posts with brass knobs, a rail head and foot with bars, a spring base; the mattress, sheet, blanket and pillow
     are the bed top, which lifts out (bedTop) */
  const bed = grp(g, -2.15, 0, -0.5), iron = solid(year === 51 ? 0x2e3a34 : 0xe8e4dc, 0.5, 0.4), brass = solid(0xc8a040, 0.35, 0.8);
  for (const [x, z, h] of [[-0.52, -0.97, 1.05], [0.52, -0.97, 1.05], [-0.52, 0.97, 0.8], [0.52, 0.97, 0.8]]) { cyl(0.022, 0.022, h, iron, x, h / 2, z, bed, 10); { const _m = R(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), brass)); _m.position.set(x, h + 0.027, z); bed.add(_m); } }
  for (const [z, h] of [[-0.97, 1.0], [0.97, 0.75]]) { box(1.04, 0.03, 0.03, iron, 0, h, z, bed); box(1.04, 0.03, 0.03, iron, 0, 0.45, z, bed); for (let i = 1; i < 8; i++) cyl(0.009, 0.009, h - 0.45, iron, -0.52 + i * 0.13, (h + 0.45) / 2, z, bed, 6); }
  for (const x of [-0.52, 0.52]) box(0.03, 0.05, 1.94, iron, x, 0.32, 0, bed); box(1.0, 0.02, 1.9, solid(0x6a6a66, 0.6, 0.5), 0, 0.33, 0, bed);   /* side rails and the spring base */
  const bedTop = grp(bed, 0, 0, 0); box(1.0, 0.16, 1.88, cloth(0xd8c8a0), 0, 0.42, 0, bedTop);
  for (let i = 0; i < 5; i++) R(box(0.004, 0.161, 1.88, cloth(0xb8a880), -0.4 + i * 0.2, 0.42, 0, bedTop));   /* ticking stripes */
  R(box(1.02, 0.02, 1.3, cloth(0xf4f0e4), 0, 0.51, 0.25, bedTop)); R(box(1.04, 0.05, 1.0, cloth(year === 51 ? 0x9a3a3a : 0x3ba0a0), 0, 0.54, 0.4, bedTop));
  { const pil = R(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.11, 0.34, 3, 0.05), cloth(0xf4f2ea))); pil.position.set(0, 0.565, -0.72); bedTop.add(pil); }
  g.userData.bedTop = bedTop; g.userData.table = table; table.userData.noBatch = true; bedTop.userData.noBatch = true;
  walls.push([-2.75, -1.55, -1.55, 0.55]);
  /* the press (a cupboard) with two panelled doors, knobs, a cornice and short legs */
  const cup = grp(g, -2.3, 0, -D / 2 + 0.36); box(0.9, 1.6, 0.42, paintW, 0, 0.9, 0, cup); box(0.98, 0.06, 0.48, paintW, 0, 1.73, 0, cup); box(0.94, 0.04, 0.46, WOODD, 0, 1.68, 0, cup);
  for (const x of [-0.42, 0.42]) for (const z of [-0.18, 0.18]) box(0.05, 0.1, 0.05, WOODD, x, 0.05, z, cup);
  for (const x of [-0.215, 0.215]) { box(0.41, 1.4, 0.015, paintW, x, 0.92, 0.215, cup); box(0.3, 1.2, 0.01, solid(year === 51 ? 0x4e6e5a : 0x7a4a2e, 0.85), x, 0.92, 0.225, cup); { const _m = R(new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), brass)); _m.position.set(x > 0 ? 0.03 : -0.03, 0.95, 0.235); cup.add(_m); } }
  walls.push([-2.8, -D / 2 + 0.05, -1.8, -D / 2 + 0.62]);
  /* a wooden trunk under the back window, a folded cloth on it */
  const tr = grp(g, -1.2, 0, -D / 2 + 0.33); box(0.9, 0.42, 0.42, solid(0x6a4a2e, 0.85), 0, 0.21, 0, tr); for (const x of [-0.3, 0.3]) box(0.04, 0.43, 0.43, solid(0x3a3028, 0.5, 0.5), x, 0.21, 0, tr); R(box(0.5, 0.04, 0.3, cloth(0xd8b070), 0.1, 0.44, 0, tr));
  walls.push([-1.7, -D / 2 + 0.05, -0.7, -D / 2 + 0.6]);
  /* curtains either side of the closed back window, on a rod */
  { const cr = grp(g, -1.2, 0, -D / 2 + t / 2 + 0.12); box(1.4, 0.02, 0.02, solid(0x3a2a1e, 0.5, 0.4), 0, 2.08, 0, cr); for (const x of [-0.6, 0.6]) { const cu = R(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.18, 6, 1), new THREE.MeshStandardMaterial({ color: year === 51 ? 0xe8d8a8 : 0xd8907a, roughness: 0.95, side: THREE.DoubleSide }))); cu.position.set(x, 1.48, 0); const pp = cu.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 31) * 0.018); cu.geometry.computeVertexNormals(); cu.userData.still = 'a curtain inside a closed room'; cr.add(cu); } }
  /* the sideboard on the back wall: drawers, an enamel jug and basin, a Bible, and a vase of flowers */
  const sb = grp(g, 2.0, 0, -D / 2 + 0.32); box(1.2, 0.86, 0.4, paintW, 0, 0.45, 0, sb); box(1.26, 0.04, 0.44, WOODD, 0, 0.9, 0, sb);
  for (const x of [-0.3, 0.3]) { box(0.56, 0.22, 0.012, solid(year === 51 ? 0x4e6e5a : 0x7a4a2e, 0.85), x, 0.72, 0.2, sb); { const _m = R(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), brass)); _m.position.set(x, 0.72, 0.212); sb.add(_m); } }
  for (const x of [-0.42, 0.42]) for (const z of [-0.15, 0.15]) box(0.05, 0.1, 0.05, WOODD, x, 0.05, z, sb);
  { const en = solid(0xf2f0e8, 0.35, 0.1), rim = solid(0x1e3a6a, 0.4); const bas = R(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.09, 24, 1, true), en)); bas.material = en.clone(); bas.material.side = THREE.DoubleSide; bas.position.set(-0.32, 0.965, 0); sb.add(bas); R(cyl(0.11, 0.11, 0.006, en, -0.32, 0.923, 0, sb, 20));
    const jg = R(new THREE.Mesh(new THREE.LatheGeometry([[0.06, 0], [0.075, 0.06], [0.07, 0.14], [0.05, 0.2], [0.055, 0.24], [0.06, 0.25]].map(([r, y]) => new THREE.Vector2(r, y)), 18), en)); jg.position.set(-0.32, 0.93, 0); sb.add(jg);
    { const _m = R(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.004, 6, 18), rim)); _m.position.set(-0.32, 1.18, 0); _m.rotation.x = PI / 2; sb.add(_m); }
    R(box(0.16, 0.05, 0.22, solid(0x2a1e18, 0.7), 0.1, 0.945, 0.02, sb)); R(box(0.15, 0.04, 0.21, solid(0xe8e0c8, 0.9), 0.1, 0.945, 0.02, sb)).scale.set(1, 1, 0.98);   /* the Bible */
    const vase = R(new THREE.Mesh(new THREE.LatheGeometry([[0.03, 0], [0.05, 0.05], [0.035, 0.14], [0.03, 0.16], [0.04, 0.18]].map(([r, y]) => new THREE.Vector2(r, y)), 16), solid(year === 51 ? 0x3a6a8a : 0xc8d8e8, 0.3, 0.2))); vase.position.set(0.42, 0.92, 0); sb.add(vase);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2, st = R(cyl(0.004, 0.004, 0.22, solid(0x3a6a2a, 0.8), 0.42 + Math.cos(a) * 0.02, 1.18, Math.sin(a) * 0.02, sb, 4)); st.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); { const _m = R(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), solid([0xd83a4a, 0xf0c040, 0xe86aa0][i % 3], 0.8))); _m.position.set(0.42 + Math.cos(a) * 0.065, 1.29, Math.sin(a) * 0.065); sb.add(_m); } } }
  walls.push([1.35, -D / 2 + 0.05, 2.65, -D / 2 + 0.6]);
  /* a wash stand on the right wall with a towel */
  const ws = grp(g, W / 2 - 0.36, 0, 0.1); box(0.42, 0.04, 0.5, WOOD, 0, 0.78, 0, ws); for (const x of [-0.17, 0.17]) for (const z of [-0.21, 0.21]) box(0.04, 0.76, 0.04, WOODD, x, 0.38, z, ws); box(0.36, 0.03, 0.44, WOOD, 0, 0.2, 0, ws);
  box(0.04, 0.03, 0.5, WOODD, 0.17, 0.95, 0, ws); R(box(0.02, 0.3, 0.3, cloth(0xf0e8d8), 0.19, 0.82, 0, ws));   /* towel rail and towel */
  R(cyl(0.12, 0.09, 0.08, solid(0xf2f0e8, 0.35, 0.1), 0, 0.84, 0, ws, 20)); R(cyl(0.1, 0.1, 0.004, solid(0x8ab0c8, 0.2), 0, 0.875, 0, ws, 20));
  walls.push([W / 2 - 0.62, -0.2, W / 2 - 0.05, 0.4]);
  /* a small table by the door with a crocheted mat and a plant in a tin */
  const st2 = grp(g, 1.7, 0, D / 2 - 0.35); box(0.6, 0.03, 0.36, WOOD, 0, 0.72, 0, st2); for (const x of [-0.26, 0.26]) for (const z of [-0.14, 0.14]) box(0.035, 0.7, 0.035, WOODD, x, 0.35, z, st2);
  R(cyl(0.12, 0.12, 0.004, cloth(0xf4f0e2), 0, 0.737, 0, st2, 20)); R(cyl(0.07, 0.06, 0.12, solid(0xb8a040, 0.4, 0.5), 0, 0.8, 0, st2, 14));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2, lf = R(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), solid(0x3a7a3a, 0.8))); lf.scale.set(0.4, 0.12, 1); lf.position.set(Math.cos(a) * 0.06, 0.92 + (i % 2) * 0.04, Math.sin(a) * 0.06); lf.rotation.set(0.5, -a, 0); st2.add(lf); }
  walls.push([1.35, D / 2 - 0.6, 2.05, D / 2 - 0.1]);
  /* clothes on nails on the right wall: a shirt and a hat */
  { const hk = grp(g, W / 2 - t / 2 - 0.04, 0, 1.25); R(box(0.04, 0.6, 0.42, cloth(year === 51 ? 0xd8d0b8 : 0x6a8ab0), 0, 1.45, 0, hk)); R(box(0.045, 0.06, 0.06, cloth(year === 51 ? 0xd8d0b8 : 0x6a8ab0), 0, 1.72, 0, hk));
    const hat = R(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 20), solid(0xc8b07a, 0.9))); hat.rotation.z = PI / 2; hat.position.set(-0.02, 1.62, -0.42); hk.add(hat); const crown = R(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 16), solid(0xc8b07a, 0.9))); crown.rotation.z = PI / 2; crown.position.set(-0.07, 1.62, -0.42); hk.add(crown); }
  /* pictures on the walls, a calendar for the month of the storm, and a woven mat on the floor */
  const frame = (w, h, tex, x, y, z, ry) => { const f = grp(g, x, y, z); f.rotation.y = ry; box(w + 0.06, h + 0.06, 0.02, solid(0x4a3020, 0.6), 0, 0, 0, f); R(box(w, h, 0.004, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0.012, f)); return f; };
  frame(0.34, 0.44, picTex(year, 0), -W / 2 + t / 2 + 0.02, 1.55, -0.5, PI / 2);
  frame(0.4, 0.3, picTex(year, 1), 2.0, 1.55, -D / 2 + t / 2 + 0.02, 0);
  frame(0.26, 0.34, picTex(year, 2), W / 2 - t / 2 - 0.02, 1.6, -0.85, -PI / 2);
  { const cal = grp(g, 0.5, 1.5, -D / 2 + t / 2 + 0.012); R(box(0.3, 0.42, 0.006, new THREE.MeshStandardMaterial({ map: calTex(year), roughness: 0.9 }), 0, 0, 0, cal)); }
  { const mat = R(box(1.6, 0.008, 1.0, new THREE.MeshStandardMaterial({ map: matTex(year), roughness: 1 }), 0.5, 0.004, 0.9, g)); mat.userData.still = 'a mat on the floor'; }
  const lampL = new THREE.PointLight(0xffc878, 5, 9, 1.6); lampL.position.set(1.3, 1.2, -0.6); g.add(lampL);
  const inside = [[-2.4, 0.5, 0.6, 'dad'], [0, 0.3, 0.8, 'mama']];
  if (year === 51) people.push(person('papaR51', 'papa51', 'Papa', -1.7, 1.1, PI * 0.5, { h: 1.8 }), person('mamaR51', 'mama51', 'Mama', -0.8, 0.1, -0.5, { h: 1.7 }), person('ivyR51', 'ivy51', 'Miss Ivy', 2.2, 0.9, -1.2, { h: 1.6 }));
  else people.push(person('dadR', 'dad88', 'Dad', -1.7, 1.1, PI * 0.5, { h: 1.85 }), person('mamaR', 'mama88', 'Mama', -0.8, 0.1, -0.5, { h: 1.75 }), person('delroyR', 'delroy88', 'Delroy', -1.3, -1.3, 0.6, { h: 1.2 }), person('cliffordR', 'clifford88', 'Mass Clifford', 2.2, 0.9, -1.2, { h: 1.75 }));
  return { id: year === 51 ? 'room51' : 'room88', group: g, walls, bounds: { x0: -W / 2 + 0.4, x1: W / 2 - 0.4, z0: -D / 2 + 0.4, z1: D / 2 - 0.1 }, start: { x: 0, z: D / 2 - 0.5, yaw: 0.0 }, people, extras, env: ENV.room, eye: 1.58,
    spots: { door: [0, D / 2 - 0.4], radio: [1.0, 0.5], lamp: [1.3, 0.3], window: [-1.2, -D / 2 + 0.8] }, lampLight: lampL, titleView: null, tick: () => {} };
}

export const buildRoom51 = () => buildRoom88(51);

/* ============ the church hall, used as a shelter in 2025 ============ */
export function buildHall() {
  const g = grp(), walls = [], people = [], extras = [], W = 14, D = 8, H = 3.4, t = 0.2, seat = 0.42;
  const wm = std(T.plaster([232, 226, 206], [1, 1], 'rgba(110,100,80,0.25)').clone(), 0.92), fl = std(T.concrete([6, 3], [150, 146, 136]), 0.95), dark = solid(0x1c1a18, 0.9), blue = solid(0x3a5a8a, 0.9);
  box(W + 0.8, 0.1, D + 0.8, fl, 0, -0.05, 0, g);
  box(W, H, t, wm, 0, H / 2, -D / 2, g); box(W, H, t, wm, 0, H / 2, D / 2, g); box(t, H, D, wm, W / 2, H / 2, 0, g);
  box(t, H - 2.3, D, wm, -W / 2, 2.3 + (H - 2.3) / 2, 0, g);   /* the west wall: the double doors are in it */
  const doorWidth = 2, flank = (D - doorWidth) / 2;
  for (const side of [-1, 1]) box(t, 2.3, flank, wm, -W / 2, 1.15, side * (D - flank) / 2, g);
  const door = makeDoor({ w: doorWidth, h: 2.3, leaves: 2, kind: 'panel', color: 0x704f34, frame: 0x695541, handle: 'lever', recess: 0.05 });
  door.position.x = -W / 2 + t / 2; door.rotation.y = PI / 2; g.add(door); door.children.filter((c) => c.isMesh && c.material.color.getHex() === 0x1c1a18).forEach((c) => door.remove(c)); door.userData.noBatch = true; door.userData.autoOpts = { inward: false, blocked: (x, z) => x > -W / 2 + 0.3 && walls.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) }; (g.userData.doors = g.userData.doors || []).push(door);
  walls.push([-W / 2 - 0.1, -D / 2 - 0.2, W / 2 + 0.2, -D / 2 + 0.1], [-W / 2 - 0.1, D / 2 - 0.1, W / 2 + 0.2, D / 2 + 0.2], [W / 2 - 0.1, -D / 2, W / 2 + 0.2, D / 2], [-W / 2 - 0.2, -D / 2, -W / 2 + 0.1, D / 2]);
  for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, 1.5)])), wm.clone(), s * (W / 2), H, 0, g); gb.rotation.y = -s * PI / 2; gb.material.side = THREE.DoubleSide; }
  const roof = roofOf(W, D, H, { rise: 1.5, rgb: [140, 146, 150], over: 0.3 }); g.add(roof); g.userData.roof = roof; roof.userData.noBatch = true;
  /* windows on the long walls, shutters closed with a bar across */
  for (const s of [-1, 1]) for (const x of [-4.6, -1.5, 1.6, 4.6]) { box(1.1, 1.1, 0.05, dark, x, 1.8, s * (D / 2 - t / 2 - 0.0), g); for (const q of [-0.27, 0.27]) box(0.54, 1.12, 0.06, blue, x + q, 1.8, s * (D / 2 - t / 2 - 0.04), g); box(1.3, 0.1, 0.06, WOOD, x, 1.8, s * (D / 2 - t / 2 - 0.09), g); }
  /* a platform with a lectern at the east end, a cross on the wall, a table with food and water at the side */
  box(2.2, 0.35, D - 1.2, WOOD, W / 2 - 1.4, 0.175, 0, g); walls.push([W / 2 - 2.5, -D / 2 + 0.6, W / 2, D / 2 - 0.6]);
  const lec = grp(g, W / 2 - 1.0, 0.35, 0); box(0.7, 1.0, 0.5, WOODD, 0, 0.5, 0, lec); const cross = grp(g, W / 2 - 0.12, 2.3, 0); box(0.1, 1.2, 0.5, WOODD, 0, 0, 0, cross); box(0.1, 0.5, 1.0, WOODD, 0, 0.2, 0, cross);
  const tableX = 3.15, tableZ = -D / 2 + 0.85;
  const tbl = grp(g, tableX, 0, tableZ); box(1.8, 0.07, 0.8, WOOD, 0, 0.78, 0, tbl); for (const x of [-0.8, 0.8]) for (const z of [-0.32, 0.32]) box(0.07, 0.76, 0.07, WOODD, x, 0.38, z, tbl); const brd = bread(); brd.position.set(-0.28, 0.815, -0.21); tbl.add(brd); for (let i = 0; i < 3; i++) { const j = jug(); j.position.set(-0.2 + i * 0.25, 0.815, 0.05); tbl.add(j); } const kt = grp(tbl, 0.63, 0.815, 0); cyl(0.14, 0.17, 0.26, solid(0xc8c8c0, 0.4, 0.5), 0, 0.13, 0, kt, 10); walls.push([tableX - .95, tableZ - .45, tableX + .95, tableZ + .45]);
  const supplies = grp(g, tableX, 0.815, tableZ);
  supplies.userData.noBatch = true;
  const blanket = grp(supplies, -0.65, 0, -0.21);
  box(0.37, 0.065, 0.27, solid(0x9f5345), 0, 0.0325, 0, blanket);
  box(0.34, 0.055, 0.25, solid(0x456274), 0, 0.0925, 0, blanket);
  const cups = [-0.1, 0.13].map((x) => {
    const cup = grp(supplies, x, 0, 0.26);
    const tin = solid(0x999da1, 0.52, 0.35, { side: THREE.DoubleSide });
    mesh(new THREE.CylinderGeometry(0.074, 0.057, 0.13, 12, 1, true), tin, 0, 0.065, 0, cup);
    cyl(0.057, 0.057, 0.012, tin, 0, 0.006, 0, cup, 12);
    const water = cyl(0.066, 0.066, 0.004, solid(0x6ca2b7, 0.28), 0, 0.015, 0, cup, 12);
    water.visible = false;
    return water;
  });
  const stream = cyl(0.011, 0.015, 1, solid(0x91bdce, 0.3), 0, 0, 0.26, supplies, 8);
  stream.visible = false;
  const pitcher = grp();
  const enamel = solid(0xd3dcd2, 0.45, 0.12, { side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(0.095, 0.068, 0.25, 14, 1, true), enamel, 0, 0.125, 0, pitcher);
  cyl(0.068, 0.068, 0.012, enamel, 0, 0.006, 0, pitcher, 14);
  const handle = mesh(new THREE.TorusGeometry(0.059, 0.012, 6, 14), enamel, 0.09, 0.135, 0, pitcher);
  handle.scale.x = 0.65;
  pitcher.position.set(0.57, 0, 0.25);
  supplies.add(pitcher);
  g.userData.hallSupplies = { supplies, blanket, cups, stream, pitcher };
  const dr = waterDrum(); dr.position.set(3.87, 0, -1.75); g.add(dr); walls.push([3.52, -2.10, 4.22, -1.4]);
  /* the pews: rows of benches facing the platform. Each pew is a bench with a back; people sit on it at the heights the audit expects. */
  const pew = (x, z, n) => { const p = grp(g, x, 0, z); p.rotation.y = PI / 2; const L = n * 0.78 + 0.2; for (const zz of [-0.17, 0, 0.17]) box(L, 0.06, 0.16, WOOD, 0, seat - 0.03, zz, p); box(L, 0.4, 0.05, WOOD, 0, seat + 0.3, -0.25, p); for (const sx of [-L / 2 + 0.1, L / 2 - 0.1]) { box(0.07, seat, 0.5, WOODD, sx, seat / 2, 0, p); box(0.07, 0.62, 0.06, WOODD, sx, seat + 0.2, -0.26, p); } return { x, z, n }; };
  const rows = [[-3.2, -2.45], [-3.2, 2.45], [-0.8, -2.45], [-0.8, 2.45], [1.6, -2.45], [1.6, 2.45]], seats = [];
  rows.forEach(([x, z]) => { pew(x, z, 3); walls.push([x - 0.4, z - 1.3, x + 0.4, z + 1.3]); for (let k = 0; k < 3; k++) seats.push({ x: x + .095, z: z - (k - 1) * 0.78, taken: false }); });
  /* mattresses, blankets and bags on the floor between the rows */
  for (const [x, z, c] of [[-5.9, -2.7, 0xd8c8a0], [-5.9, 2.7, 0xc8d8d0], [-5.9, 1.5, 0xd8c0b0]]) { const m = mattress(c); m.position.set(x, 0, z); m.rotation.y = PI / 2; g.add(m); }
  /* sleepers for the night film (ON[42]: "the hall is full of sleeping people"; review, 13 December 2026, the film showed only the supply table): a body
     under a blanket and a head on a folded cloth on each floor mattress. Hidden until the night; the storm wakes everyone. */
  const sleepers = grp(g); sleepers.visible = false; sleepers.userData.noBatch = true; g.userData.sleepers = sleepers;
  [[-5.9, -2.7, 0x7a4a3a, 1], [-5.9, 2.7, 0x3a5a7a, -1], [-5.9, 1.5, 0x5a6a3a, 1]].forEach(([x, z, c, d], i) => {
    const s1 = grp(sleepers, x, 0, z); s1.rotation.y = d > 0 ? 0 : PI;
    const body = mesh(new THREE.CapsuleGeometry(0.17, 1.0, 6, 12), solid(c, 1), 0.06 * (i % 2 ? 1 : -1), 0.33, -0.08, s1); body.rotation.x = PI / 2; body.scale.set(1.15, 1, 0.62); body.userData.rests = true;
    const cloth = box(0.42, 0.07, 0.28, solid(0xece4d0, 1), 0, 0.25, 0.68, s1); cloth.userData.rests = true;
    const head = mesh(new THREE.SphereGeometry(0.105, 14, 10), solid(new THREE.Color().setRGB(0.6, 0.42, 0.31).getHex(), 0.7), 0, 0.36, 0.62, s1); head.scale.set(0.9, 0.85, 1.05); head.userData.rests = true;
    const hair = mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, PI * 2, 0, PI / 2), solid(0x1a1410, 0.9), 0, 0.37, 0.64, s1); hair.rotation.x = -0.9; hair.userData.rests = true;
  });
  for (const [x, z] of [[-5.2, -1.8], [-1.6, 1.8], [2.8, -0.4], [3.4, 2.4], [-5.6, 2.6]]) { const b = goBag([0x3a5a8a, 0x8a3a3a, 0x3a6a4a, 0x6a5a3a, 0x4a4a6a][(Math.abs(x * 3 | 0)) % 5]); b.position.set(x, 0, z); b.rotation.y = x; g.add(b); }
  /* lamps: two real lights, a few glowing bulbs */
  const lights = []; for (const x of [-3.5, 3.5]) { const l = new THREE.PointLight(0xffd8a0, 7, 13, 1.5); l.position.set(x, 2.8, 0); g.add(l); lights.push(l); box(0.18, 0.18, 0.18, new THREE.MeshBasicMaterial({ color: 0xffeac0 }), x, 3.0, 0, g); cyl(0.01, 0.01, 0.3, dark, x, 3.2, 0, g, 4); box(0.05, 0.5, 0.05, dark, x, 3.35, 0, g); box(0.5, 0.06, 0.06, WOODD, x, 3.4, 0, g); }
  g.userData.noBatchLights = true;
  const place = (who, look, label, x, z, extra2 = {}) => person(who, look, label, x, z, PI / 2, { h: 1.7, ...extra2 });
  /* the supper table stands 55 cm from the front pew: whoever sat there had its top 6 cm over their knees (audit, 6 December 2026), so those seats stay empty */
  seats.forEach((st) => { if (st.x < tableX - 0.9 && tableX - 0.9 - st.x < 0.8 && Math.abs(st.z - tableZ) < 0.85) st.taken = true; });
  const sat = (i, who, look, label, o = {}) => { const s = seats[i]; s.taken = true; return person(who, look, label, s.x, s.z, PI / 2, { anim: 'SitIdle', seat, h: 1.35, ...o }); };
  people.push(sat(2, 'gloria', 'gloria', 'Gran', { h: 1.4 }), sat(4, 'winstonH', 'winston', 'Grandpa', { h: 1.4 }), sat(7, 'hyacinthH', 'hyacinth', 'Miss Hyacinth', { h: 1.3 }),
    person('pearlH', 'pearl', 'Mum', -3.2, 0.3, PI / 2, { h: 1.75 }), person('pastor', 'pastor', 'Pastor Gayle', -4.65, -0.45, PI / 2, { h: 1.85 }), person('simone', 'simone', 'Nurse Simone', 0.3, -1.3, 0.5, { h: 1.72 }),
    person('keisha', 'keisha', 'Keisha', -4.6, 0.4, PI / 2, { h: 1.0, anim: 'Idle' }), person('marlonH', 'marlon', 'Marlon', -3.9, -1.5, PI * 0.5, { h: 1.45 }));
  const crowd = folk(26, 77, [0, 0, 1, 1], { anims: ['SitIdle', 'SitTalk'], kids: 0, elders: 0.28 }); let ci = 0;
  for (let i = 0; i < seats.length && ci < crowd.length; i++) { if (seats[i].taken || i % 4 === 1) continue; const e = crowd[ci++]; Object.assign(e, { x: seats[i].x, z: seats[i].z, ry: PI / 2, anim: ['SitIdle', 'SitTalk'][i % 2], seated: true, seat, props: undefined }); extras.push(e); }
  const st = folk(6, 78, [-4.2, -0.9, 3.4, 0.9], { anims: ['Idle', 'Talk1', 'Talk2'], kids: 0.35 }); extras.push(...st);
  return { id: 'hall', group: g, walls, bounds: { x0: -W / 2 + 0.5, x1: W / 2 - 2.6, z0: -D / 2 + 0.5, z1: D / 2 - 0.5 }, start: { x: -6.2, z: 0.2, yaw: -PI / 2 }, people, extras, env: ENV.room, eye: 1.58, lights,
    spots: { table: [tableX, tableZ + .85], blankets: [-4.6, 0.3], drum: [3.4, -1.0], seat: [-0.8, 1.0], door: [-W / 2 + 1.0, 0], window: [4.6, D / 2 - 0.8] }, roofG: roof, titleView: null, tick: () => {} };
}

/* ============ Kingston, about midday on 12 September 1988: uptown and downtown across one street ============
   North of the street (z < 0): a walled compound, a big concrete house with a tile roof, a lawn, a car and the ONE big satellite dish of the game (on its post in the garden).
   South of the street (z > 0): a zinc fence and rows of small board houses with zinc roofs, packed close together.
   Nobody walks here: the storm scene uses it as a cutaway (stormRun's kingstonCutaway), with the camera director. */
const atPos = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/* a pierced breeze-block band: each block a square with four round-cornered openings round a cross, cut out of the picture */
let _breeze = null;
function breezeMat() {
  if (_breeze) return _breeze;
  const t = cv(128, 128, (x, w, h) => { x.fillStyle = '#ece6d6'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
    for (const [cx, cy] of [[34, 34], [94, 34], [34, 94], [94, 94]]) { x.beginPath(); x.ellipse(cx, cy, 20, 20, 0, 0, 6.283); x.fill(); }
    x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(90,84,70,0.55)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3); });
  return (_breeze = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
}
function frontWall(g, cx, z, w, WL, h = 2.3) {
  const BM = breezeMat(), band = 0.84, base = h - band - 0.08;
  box(w, base, 0.3, WL, cx, base / 2, z, g);
  const b = box(w, band, 0.2, BM.clone(), cx, base + band / 2, z, g); b.material.map = BM.map.clone(); b.material.map.repeat.set(w / 0.42, 2); b.material.map.needsUpdate = true;
  box(w + 0.08, 0.08, 0.42, WL, cx, h - 0.04, z, g);
  const n = Math.max(1, Math.round(w / 3.4)); for (let i = 0; i <= n; i++) { const x = cx - w / 2 + (w * i) / n; box(0.42, h + 0.12, 0.42, WL, x, (h + 0.12) / 2, z, g); box(0.52, 0.08, 0.52, WL, x, h + 0.16, z, g); }
  box(w, 0.18, 0.31, solid(0x9a9282, 1), cx, 0.09, z, g);   /* rain splash at the foot */
}
/* the rest of Gilbert's street: a concrete verge on the uptown side, a dirt one downtown, poles and wires, and the neighbours on to the ends of the road */
function streetEdges88(g, r, wall) {
  const flat = (w, d, tex, x, z, y = 0.025) => { const m = mesh(new THREE.PlaneGeometry(w, d), std(tex, 1), x, y, z, g); m.rotation.x = -PI / 2; return m; };
  flat(160, 1.2, T.concrete([60, 1], [176, 170, 158]), 0, -3.82);
  box(160, 0.03, 0.14, solid(0xbab4a6, 0.95), 0, 0.03, -3.25, g);
  flat(160, 1.25, T.dirt([60, 1], [138, 108, 78]), 0, 3.85, 0.02);
  /* wooden poles on the downtown side, carrying three wires each way */
  const xs = [-62, -46, -30, -14, 2, 18, 34, 50, 66], PZ = 4.15, PH = 7.4, tops = [];
  for (const x of xs) { const p = pole(PH); p.rotation.y = PI / 2; p.position.set(x, 0, PZ); g.add(p); if (x > -36 && x < 32) wall(x - 0.18, PZ - 0.18, x + 0.18, PZ + 0.18); tops.push(x); }
  const wm = solid(0x18181a, 0.6), segs = [];
  for (let i = 0; i < tops.length - 1; i++) for (const dz of [-0.7, -0.25, 0.25]) {
    const a = new THREE.Vector3(tops[i], PH - 0.22, PZ + dz), b = new THREE.Vector3(tops[i + 1], PH - 0.22, PZ + dz), m = a.clone().lerp(b, 0.5); m.y -= 0.45;
    segs.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 10, 0.012, 3, false)); }
  /* a service wire across the road to the big house, and one to a yard on this side */
  for (const [a, b] of [[[2, PH - 0.3, PZ - 0.7], [-8.5, 3.2, -11]], [[-14, PH - 0.3, PZ + 0.25], [-11, 2.6, 6.9]]]) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().lerp(B, 0.5); M.y -= 0.6; segs.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 10, 0.01, 3, false)); }
  for (const t of segs) mesh(t, wm, 0, 0, 0, g);
  /* the neighbours: more walled houses uptown, more board houses and zinc downtown, so the road does not end in an empty field */
  const WC = [[236, 226, 200], [232, 214, 206], [222, 228, 214], [240, 232, 214]];
  for (const [cx, w, k] of [[-46, 29, 0], [-71, 19, 1], [17.6, 28.4, 2], [43, 22, 3]]) {
    const M = std(T.plaster(WC[k], [1, 1]), 0.9); frontWall(g, cx, -4.6, w, M);
    const hz = -12 - r() * 3, hx = cx + (r() - 0.5) * w * 0.3;
    const hh = house({ w: 9 + r() * 3, d: 6.5, h: 3.1, style: 'block', wall: WC[(k + 1) % 4], roofRgb: [[176, 84, 64], [120, 124, 128], [160, 96, 70], [150, 70, 60]][k], roof: 'on', shutters: 'open', seed: 60 + k, shutCol: [0x3a6a4a, 0x7a3a2a, 0x2a4a7a, 0x5a5a3a][k] });
    hh.position.set(hx, 0, hz); g.add(hh);
    const t = k % 2 ? breadfruit(8 + r() * 2, 10 + k) : mangoTree(8 + r() * 2, 20 + k); t.position.set(cx + w * 0.35 * (k % 2 ? -1 : 1), 0, -9 - r() * 3); g.add(t);
    const p = palm(7 + r() * 1.5, 30 + k); p.position.set(cx - w * 0.3, 0, -7.5); g.add(p);
    if (k === 1 || k === 2) g.add(atPos(bougainvillea(3 + r() * 2, 40 + k), cx + (r() - 0.5) * w * 0.5, 2.3, -4.6));
  }
  g.add(zincFence(-80, 4.6, -34, 4.6, 1.9, 11), zincFence(30, 4.6, 80, 4.6, 1.9, 12));
  const tones = [[186, 152, 104], [198, 176, 130], [170, 150, 120], [200, 170, 140], [176, 160, 110], [150, 170, 160]];
  [-42, -50, -58, -66, 34, 42, 50, 58].forEach((x, i) => { const hb = house({ w: 4.2, d: 3.2, h: 2.4, style: 'board', wall: tones[i % 6], roofRgb: [[150, 110, 90], [144, 142, 138], [160, 120, 96]][i % 3], roof: 'on', shutters: i % 2 ? 'closed' : 'open', porch: false, seed: 80 + i }); hb.position.set(x, 0, 8.4 + (i % 3) * 0.4); g.add(hb); });
  for (const [x, z, k] of [[-38, 11, 0], [-10, 11.8, 1], [22, 11.5, 2], [44, 12, 3]]) { const t = k % 2 ? breadfruit(7.5, 50 + k) : mangoTree(7, 55 + k); t.position.set(x, 0, z); g.add(t); }
  for (const [x, z] of [[-36, 6.2], [6, 6.0], [30.5, 6.3]]) { const b = bamboo(70 + x | 0); b.scale.setScalar(0.7); b.position.set(x, 0, z); g.add(b); }
}

export function buildKingston88() {
  const g = grp(), walls = [], people = [], extras = [], r = rng(1988), wall = (x0, z0, x1, z1) => walls.push([x0, z0, x1, z1]);
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  groundPlane(g, 0, 900, T.grass([200, 200], [92, 124, 58]));
  lane(g, -80, 80, 0, 6.4, 'tar');
  g.add(hillRing(160, 16, 60, { seed: 7, base: [0.2, 0.42, 0.22] }));
  /* ---- uptown ---- */
  const lawn = mesh(new THREE.PlaneGeometry(33, 15), std(T.grass([14, 6], [112, 150, 70]), 1), -14, 0.03, -12.3, g); lawn.rotation.x = -PI / 2;
  const drive = box(4.2, 0.05, 6.0, std(T.concrete([2, 3]), 0.95), -14, 0.03, -7.6, g);   /* the drive stops at the front of the house (it ran 1.3 m under it) */
  const WL = std(T.plaster([240, 236, 224], [1, 1]), 0.9);
  /* the front wall as uptown Kingston built them in the 1980s: a plastered block base, a band of pierced breeze blocks, pillars and a coping (it was one plain slab) */
  for (const [cx, w] of [[-24.4, 13.4], [-3.6, 13.4]]) { frontWall(g, cx, -4.6, w, WL); wall(cx - w / 2, -4.8, cx + w / 2, -4.4); }
  g.add(atPos(bougainvillea(5.2, 3), -26.5, 2.3, -4.6), atPos(bougainvillea(3.6, 8), -1.2, 2.3, -4.6));
  for (const x of [-17.5, -10.5]) { box(0.75, 2.9, 0.75, WL, x, 1.45, -4.6, g); box(0.95, 0.12, 0.95, WL, x, 2.95, -4.6, g); }
  box(0.35, 2.3, 15.4, WL, -31.1, 1.15, -12.3, g); wall(-31.3, -20, -30.9, -4.6); box(0.35, 2.3, 15.4, WL, 3.1, 1.15, -12.3, g); wall(2.9, -20, 3.3, -4.6); box(34.2, 2.3, 0.35, WL, -14, 1.15, -19.9, g); wall(-31.2, -20.1, 3.2, -19.7);
  const villa = house({ w: 12, d: 7, h: 3.4, style: 'block', wall: [244, 236, 214], roofRgb: [176, 84, 64], roof: 'on', shutters: 'open', seed: 21, shutCol: 0x2a5a8a, door: ['villaDoors', { step: 0 }] });   /* the uptown house: a pair of carved hardwood doors behind a white grille */ put(villa, -14, -14.2); wall(-20.2, -17.9, -7.8, -10.3);
  const cr = car(); cr.userData.noBatch = false; put(cr, -9.3, -7.0, 0.25); wall(-11.8, -8.3, -6.8, -5.7);
  for (const [x, z, s] of [[-27, -9, 1], [-27.5, -16, 2], [-1.5, -10, 3], [-1, -16.5, 4]]) { const o = palm(6.5 + s * 0.3, s); o.userData.noBatch = true; swayable(o, 0.02); put(o, x, z); wall(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  for (const [x, z, s] of [[-22.5, -7.2, 1], [-5.8, -8.2, 2], [-17.2, -9.6, 3]]) put(hibiscus(s), x, z);   /* the third bush stands beside the drive, not on it */
  const dish = bigDish(); dish.userData.noBatch = true; put(dish, -24.5, -10.2, 0); wall(-25.5, -11.2, -23.5, -9.2); g.userData.dish = dish;   /* the one dish */
  /* ---- downtown ---- */
  g.add(Object.assign(zincFence(-34, 4.6, 30, 4.6, 1.9, 5), {}));
  const tones = [[186, 152, 104], [198, 176, 130], [170, 150, 120], [200, 170, 140], [176, 160, 110]], roofs = [[150, 110, 90], [144, 142, 138], [160, 120, 96], [138, 112, 98]];
  [[8.4, [-26, -18.5, -11, -3.5, 4, 11.5, 19, 26]], [14.8, [-22, -14, -6, 2, 10, 18, 25]]].forEach(([z, xs], row) => xs.forEach((x, i) => {
    const h = house({ w: 4.2, d: 3.2, h: 2.4, style: 'board', wall: tones[(i + row) % 5], roofRgb: roofs[(i * 3 + row) % 4], roof: 'on', shutters: i % 2 ? 'closed' : 'open', porch: false, seed: 40 + i + row * 9, door: ['boardDoor51', { color: [0x6e5236, 0x5a6e7a, 0x7a5a3a, 0x6a7a5a, 0x7a4a3a][(i * 2 + row) % 5], braced: i % 2 === 0, lock: i % 3 === 0 }] });   /* downtown yards: old board doors, some painted, some padlocked */ put(h, x, z, PI); wall(x - 2.2, z - 1.8, x + 2.2, z + 1.8); }));
  put(standpipeTap(), -1.6, 5.4); wall(-2.0, 5.0, -1.2, 5.8);
  streetEdges88(g, r, wall);
  const cl = grp(g, 12.5, 0, 5.8); for (const x of [-2, 2]) box(0.08, 1.9, 0.08, WOOD, x, 0.95, 0, cl); box(4, 0.02, 0.02, solid(0xd8d0b8, 1), 0, 1.8, 0, cl); for (let k = 0; k < 4; k++) box(0.5, 0.6, 0.03, solid([0xe8505b, 0x3ba0a0, 0xf0c040, 0xf0ece0][k], 1), -1.4 + k * 0.9, 1.45, 0, cl); wall(10.4, 5.6, 14.6, 6.0);
  return { id: 'kingston88', group: g, walls, bounds: { x0: -34, x1: 30, z0: -3.6, z1: 3.6 }, start: { x: 0, z: 0, yaw: 0 }, people, extras, env: ENV.gale, eye: 1.5, spots: {}, dish, tick: () => {} };
}
