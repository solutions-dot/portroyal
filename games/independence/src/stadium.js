/* games/independence/src/stadium.js: the National Stadium, Kingston, the night of 5 August 1962 (chapters 4 and 5). A general picture built for the game: an oval cinder
   track round a grass field, four raked stands full of people, a roofed main stand with the Royal Box, four floodlight masts, a flagstaff on the field and the bunting of
   the week. It is NOT a copy of the real stadium (rule 3: its drawings and photographs are still to be read; docs/games/independence.md, "Stand-ins"). What the sources say
   (Neita, Gleaner 2026; NLJ; Observer 2022): the stadium filled "with people from all over the island and all over the world"; the Royal Box held the Princess, the Governor-General,
   the Prime Minister and the Leader of the Opposition; at 11.59 pm the stadium went dark for a minute with only the flagstaff lit; the flag rose and the lights came back at midnight.
   The crowd is two instanced meshes (bodies and heads) so five thousand people cost two draws. x east, z south, y up. People walk the south straight of the track,
   x -34..34, z 11.8..18.3, in front of the main stand. */
import * as THREE from 'three';
import { groundTex, groundShape } from '../../../engine/ground.js';
import { createFireworks } from '../../../engine/fireworks.js';
import { buildingMat, worldUV, kitMat } from '../../../engine/building-tex.js';
import { jamaicaFlag, unionJackFlag, buntingStrip, solid } from './details.js';

const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
/* a stadium shape (a rectangle with a half circle at each end): the track and the field are rings of it */
function stadiumShape(hx, rz) { const s = new THREE.Shape(); s.moveTo(-hx, -rz); s.lineTo(hx, -rz); s.absarc(hx, 0, rz, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-hx, rz); s.absarc(-hx, 0, rz, Math.PI / 2, Math.PI * 1.5, false); return s; }
function flatShape(shape, hole, m, y) {
  if (hole) { const h = new THREE.Path(); h.setFromPoints(hole.getPoints(48).reverse()); shape.holes.push(h); }
  const geo = new THREE.ShapeGeometry(shape, 24); geo.rotateX(-Math.PI / 2);   /* the shape lies flat, facing up (its y becomes world -z; the shapes are the same each side) */
  const o = new THREE.Mesh(geo, m); o.position.y = y; o.receiveShadow = true; return o;
}

export function buildStadium(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const HX = 26, RI = 11, RO = 18;   /* the field's half length and end radius; the track's outer end radius (a 7 m track) */
  /* the ground outside is dark packed earth; the track is red cinder; the field is cut grass with its white lines */
  const out = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), mat(0x3a3a38, 1, { map: groundTex('gravel', [60, 40], [96, 94, 88]) })); out.rotation.x = -Math.PI / 2; out.position.y = -0.02; g.add(out);
  const cinder = mat(0xffffff, 1, { map: groundTex('dirt', [14, 6], [168, 84, 64], { ruts: false }) });
  g.add(groundShape(stadiumShape(HX, RO), stadiumShape(HX, RI), cinder, 0.01));   /* groundShape: the texture repeat means tiles across the shape, not per metre (engine/ground.js; the old flatShape blurred both grounds to one flat colour) */
  const grass = mat(0xffffff, 1, { map: groundTex('lawn', [16, 6], [74, 132, 66]) });
  g.add(groundShape(stadiumShape(HX, RI), null, grass, 0.012));
  for (const r of [12.6, 14.2, 15.8, 17.4]) { const ln = flatShape(stadiumShape(HX, r + 0.05), stadiumShape(HX, r - 0.05), mat(0xf2ede0, 1), 0.016); g.add(ln); }   /* the lane lines */
  { const white = mat(0xf2ede0, 1); box(52, 0.01, 0.12, 0, 0.018, 0, white); box(0.12, 0.01, 22, 0, 0.018, 0, white); box(0.12, 0.01, 22, -26, 0.018, 0, white); box(0.12, 0.01, 22, 26, 0.018, 0, white); }
  /* the stands: a stepped concrete bank for each side, with rows of seats (the crowd sits on them) */
  const concrete = buildingMat('render', { tint: 0xcfc9bb }), STEPS = 12, ROW = 0.95, RISE = 0.5;
  /* each step is its own box (the audit and the batcher read exact boxes; one extruded shape would claim the whole bank as its box) */
  /* a side: the steps' profile runs along local +x (away from the field), the length along local z. side 'S' faces north (toward the field). */
  const sides = [
    { id: 'S', x: 0, z: 19.4, ry: -Math.PI / 2, len: 92, ends: 0 }, { id: 'N', x: 0, z: -19.4, ry: Math.PI / 2, len: 92, ends: 0 },
    { id: 'E', x: 38.6, z: 0, ry: 0, len: 30, ends: 1 }, { id: 'W', x: -38.6, z: 0, ry: Math.PI, len: 30, ends: 1 },
  ];
  const seats = [], r = rngOf(11);
  for (const sd of sides) {
    const st = new THREE.Group(); st.position.set(sd.x, 0, sd.z); st.rotation.y = sd.ry; g.add(st);
    for (let k = 0; k < STEPS; k++) { const stp = new THREE.Mesh(new THREE.BoxGeometry(ROW, (k + 1) * RISE, sd.len), concrete); stp.geometry = worldUV(stp.geometry, 2); stp.position.set((k + 0.5) * ROW, (k + 1) * RISE / 2, 0); st.add(stp); }
    const front = box(sd.id === 'S' || sd.id === 'N' ? sd.len : sd.len, 0.9, 0.3, 0, 0, 0, solid(0x8a8478, 0.9));   /* a low wall in front, with its rail above */
    front.position.set(sd.x + (sd.id === 'E' ? -0.35 : sd.id === 'W' ? 0.35 : 0), 0.45, sd.z + (sd.id === 'S' ? -0.35 : sd.id === 'N' ? 0.35 : 0)); if (sd.id === 'E' || sd.id === 'W') front.rotation.y = Math.PI / 2;
    /* seats: one place every 0.62 m along each row; the stand's local x is the row direction */
    const cos = Math.cos(sd.ry), sin = Math.sin(sd.ry);
    for (let k = 0; k < STEPS; k++) { const n = Math.floor(sd.len / 0.62) - 2;
      for (let j = 0; j < n; j++) { if (r() < 0.07 + k * 0.012) continue; const lx = (k + 0.5) * ROW, lz = (j - n / 2) * 0.62 + 0.3, lw = (k + 1) * RISE;
        const wx = sd.x + lx * cos + lz * sin, wz = sd.z - lx * sin + lz * cos; if (sd.id === 'S' && Math.abs(wx) < 5.9 && wz > 21.0 && wz < 26.4) continue;   /* the Royal Box takes its place in the main stand */
        seats.push([wx, lw, wz, sd.ry, k]); } }
  }
  /* the crowd: bodies and heads in two instanced meshes (the people in festive colours; the heads in four browns). They stand up at midnight (reveal.crowd). */
  const bodyGeo = new THREE.BoxGeometry(0.4, 0.52, 0.26); bodyGeo.translate(0, 0.26 + 0.18, 0);
  const headGeo = new THREE.OctahedronGeometry(0.115, 0); headGeo.translate(0, 0.98, 0);
  const bodies = new THREE.InstancedMesh(bodyGeo, mat(0xffffff, 0.9), seats.length), heads = new THREE.InstancedMesh(headGeo, mat(0xffffff, 0.8), seats.length);
  const FEST = [0xf2ede0, 0xc8393a, 0x2f66a8, 0xe6b422, 0x3f8a4a, 0xf0a0a8, 0x6a4a8a, 0xf2ede0, 0x2a2a30, 0xd8c8a0, 0xe0702c, 0x9ac0e0], SKIN = [0x8a5a3c, 0x6a4028, 0x9c6a48, 0x4e2e1c, 0xb07c56];
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p4 = new THREE.Vector3(), cc = new THREE.Color();
  seats.forEach((s, i) => { cc.setHex(FEST[(r() * FEST.length) | 0]); bodies.setColorAt(i, cc); cc.setHex(SKIN[(r() * SKIN.length) | 0]); heads.setColorAt(i, cc); s.push(0.92 + r() * 0.16); });
  const place = (k) => {   /* k 0 sitting, 1 standing: the head rises and the body stretches */
    seats.forEach((s, i) => { const h = s[5], up = k * (0.16 + (i % 7) * 0.02), sy = 1 + k * 0.28; q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s[3] + Math.PI / 2);   /* face the field */
      p4.set(s[0], s[1], s[2]); sc.set(1, h * sy, 1); m4.compose(p4, q4, sc); bodies.setMatrixAt(i, m4);
      p4.set(s[0], s[1] + up * 1.0, s[2]); sc.set(1, 1, 1); m4.compose(p4, q4, sc); heads.setMatrixAt(i, m4); });
    bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
  };
  place(0); bodies.frustumCulled = false; heads.frustumCulled = false; bodies.userData.noBatch = heads.userData.noBatch = true; g.add(bodies, heads);
  /* the main stand (south): a roof on posts, and the Royal Box at the middle of the third row, with a red carpet, a canopy and a row of chairs */
  const roofY = 9.2; { const rf = box(70, 0.25, 11.6, 0, roofY, 25.6, kitMat('skin', 0xd8d6cc, { rough: 0.7, metal: 0.2, normal: 0.35 })); rf.geometry = worldUV(rf.geometry, 3); }   /* sheet roofing in panels (engine/building-tex.js) */ box(70, 0.5, 0.2, 0, roofY - 0.2, 19.9, mat(0x2f5f86, 0.8));   /* the roof and its fascia, in the flag week's blue */
  for (const px of [-34, -17, 0, 17, 34]) box(0.34, roofY, 0.34, px, roofY / 2, 31.2, solid(0xbfb8a8, 0.8));
  { const rb = new THREE.Group(); rb.position.set(0, 2.0, 23.4); g.add(rb); { const cp = box(10, 0.18, 4.4, 0, 0, 0, kitMat('drape', 0x6a1a20, { rough: 0.95, normal: 0.3 }), rb); cp.geometry = worldUV(cp.geometry, 1.2); } for (const o of [box(10.4, 2.6, 0.12, 0, 1.4, 2.2, kitMat('faint', 0xf0e8d0, { normal: 0.25 }), rb), box(10.4, 0.2, 4.6, 0, 2.8, 0.1, kitMat('drape', 0xf4f0e0, { rough: 0.85, normal: 0.3 }), rb)]) o.geometry = worldUV(o.geometry, 2);
    for (const bx of [-5.1, 5.1]) box(0.14, 2.8, 0.14, bx, 1.4, -1.9, solid(0xf0e8d0, 0.8), rb);
    for (let c = 0; c < 9; c++) { const ch = box(0.5, 0.45, 0.5, -4.0 + c * 1.0, 0.315, 0.4, mat(0xe8dcc0, 0.8), rb); ch.userData.rests = true; }
    const fl = jamaicaFlag(2.6, 1.1); fl.position.set(-5.1, 2.9, -1.9); rb.add(fl); wall(-5.2, 21.4, 5.2, 25.6);   /* the box is up on the stand: no one walks into it */
    g.userData.royalBox = rb; }
  /* a figure for each person in the Royal Box: seven dark and white shapes in the front row, far off and small: no faces of the real people are modelled (rule 3, docs/games/independence.md) */
  { const fig = (x, col, i) => { const o = new THREE.Mesh(bodyGeo, mat(col, 0.9)); o.position.set(x, 2.27, 24.2); g.add(o); const hd = new THREE.Mesh(headGeo, mat(i % 3 === 0 ? 0xd9b090 : 0x8a5a3c, 0.8)); hd.position.set(x, 2.27, 24.2); g.add(hd); };
    [-3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0].forEach((x, i) => fig(x, [0x1c1c24, 0xe8e4dc, 0x1c1c24, 0x20263a, 0x1c1c24, 0xd8c0c0, 0x1c1c24][i], i)); }
  /* the bunting of the week, along the front of the stands, and a banner on the north stand */
  for (let k = 0; k < 9; k++) { const s = buntingStrip(8.6, 0.66); s.position.set(-34.4 + k * 8.6, 1.4, 18.7); g.add(s); }
  for (let k = 0; k < 9; k++) { const s = buntingStrip(8.6, 0.66); s.position.set(-34.4 + k * 8.6, 1.4, -18.7); g.add(s); }
  /* floodlight masts at the four corners: a lattice mast and a bank of lamps, which go dark in the minute without lights */
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 2.2, roughness: 0.5 }), masts = [];
  for (const [mx, mz] of [[-48, -34], [48, -34], [-48, 34], [48, 34]]) { const m = new THREE.Group(); m.position.set(mx, 0, mz); g.add(m); box(0.5, 24, 0.5, 0, 12, 0, solid(0x8c8f93, 0.6, { metalness: 0.4 }), m);
    const bank = box(3.4, 2.2, 0.4, 0, 24.5, 0, kitMat('skin', 0x35373b, { rough: 0.6, metal: 0.3, normal: 0.4 }), m); bank.geometry = worldUV(bank.geometry, 2); bank.rotation.y = Math.atan2(-mx, -mz);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.1), lampMat); l.position.set(-1.2 + b * 0.8, 24.5 - 0.7 + a * 0.7, 0.28); bank.add(l); } masts.push(m); }
  const lampLight = new THREE.PointLight(0xfff0d8, 0, 120, 1.4); lampLight.position.set(0, 20, 6); g.add(lampLight);
  /* the flagstaff on the field, in front of the main stand: the Union Jack comes down it and the black, green and gold goes up (chapter 5) */
  const POLE_Z = 9.0, H = 9.5;
  const pole = new THREE.Group(); pole.position.set(0, 0, POLE_Z); g.add(pole);
  box(0.12, H, 0.12, 0, H / 2, 0, solid(0xe8e8e8, 0.4, { metalness: 0.5 }), pole); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), solid(0xd9b64a, 0.4, { metalness: 0.7 })); ball.position.y = H + 0.1; pole.add(ball);
  box(2.4, 0.2, 2.4, 0, 0.1, 0, solid(0xcfc9bb, 0.9), pole);
  const clothW = 2.8;
  const clothU = unionJackFlag(1, clothW).userData.flag, clothJ = jamaicaFlag(1, clothW).userData.flag;   /* only their cloths are used: both ride the one flagstaff */
  for (const c of [clothU, clothJ]) { c.position.set(clothW / 2 + 0.08, 0.6, 0); pole.add(c); }
  const spot = new THREE.PointLight(0xfff4e0, 0, 16, 1.3); spot.position.set(0, H - 1.5, POLE_Z + 4); g.add(spot);   /* the only light in the dark minute: on the flag */
  const fire = createFireworks({ seed: 9, bursts: 9, sparks: 56, size: 2.7, speed: 14 }); fire.group.position.set(0, 0, 0); g.add(fire.group);
  /* what a film moves */
  const reveal = { bunting: () => {}, flag: () => {}, radio: () => {}, paper: () => {},
    union: (k) => { clothU.visible = k > 0.001; clothU.position.y = 0.6 + (H - 1.3) * k; },   /* 1 at the top, 0 at the foot */
    jamaica: (k) => { clothJ.visible = k > 0.001; clothJ.position.y = 0.6 + (H - 1.3) * k; },
    lamps: (k) => { lampMat.emissiveIntensity = 2.2 * k; lampLight.intensity = 7.0 * k; },
    spot: (k) => { spot.intensity = 3.0 * k; },
    crowd: (k) => place(k),
    fireworks: (on) => fire.show(on) };
  /* the ticket Cliff holds out (chapter 4's look): words from the National Library of Jamaica's ticket, "Jamaica's National Parade, Flag Raising Ceremony and Fireworks Display", 5 August 1962. Drawn for the game; hidden except in the look. */
  { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const x = c.getContext('2d'); x.fillStyle = '#f1e6c4'; x.fillRect(0, 0, 512, 288); x.strokeStyle = '#7a2a1a'; x.lineWidth = 8; x.strokeRect(10, 10, 492, 268);
    x.fillStyle = '#7a2a1a'; x.textAlign = 'center'; x.font = 'bold 30px serif'; x.fillText('JAMAICA\'S NATIONAL PARADE,', 256, 62); x.fillText('FLAG RAISING CEREMONY', 256, 100); x.fillText('AND FIREWORKS DISPLAY', 256, 138);
    x.font = '26px serif'; x.fillStyle = '#2a2a2a'; x.fillText('National Stadium', 256, 188); x.fillText('Sunday, 5 August 1962', 256, 224); x.font = 'bold 28px serif'; x.fillStyle = '#7a2a1a'; x.fillText('No. 12956', 256, 262);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    var ticket = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.2025), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide })); ticket.position.set(-29.6, 1.25, 15.2); ticket.rotation.y = -Math.PI / 2; ticket.visible = false; g.add(ticket); }
  reveal.ticket = (k) => { ticket.visible = k > 0.001; };
  reveal.union(1); reveal.jamaica(0); reveal.lamps(1); reveal.spot(0);
  let burstT = 0;   /* the sky shows fireworks when asked: launch(), and tick keeps them moving */
  const flagWave = (t) => { if (clothU.visible) clothU.userData.wave(t); if (clothJ.visible) clothJ.userData.wave(t); fire.tick(t); void burstT; };
  /* the walls of the place: the stands' front walls, the masts, the flagstaff base, and the infield beyond the track's inner edge */
  wall(-40, 18.4, 40, 20.2); wall(-40, -20.2, 40, -18.4); wall(-40.2, -20, -38.4, 20); wall(38.4, -20, 40.2, 20); wall(-1.4, POLE_Z - 1.4, 1.4, POLE_Z + 1.4);
  wall(-34, 0, 34, 11.4);   /* the field is shut to the people of the story: they stand and walk on the track, as the Scouts did */
  const launch = (x, y, z, c) => fire.launch(x, y, z, c);
  return { group: g, wires: [], trees: [], ground: out, WALLS, spots: { start: [-31.5, 15.0] }, reveal, dog: { userData: {} }, flagWave, launch, bounds: { x0: -35, x1: 35, z0: 11.7, z1: 18.2 }, ROAD: 99, WALL_Z: 99, yards: [], rails: masts };
}
