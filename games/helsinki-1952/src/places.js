/* games/helsinki-1952/src/places.js: every place in Gold in Helsinki, 1952, each with its own ground, sky and silhouette so no two chapters look alike
   (docs/games/helsinki-1952/places-and-visuals.md). Two builders do the work: bowl() makes a stadium (a running track round a field, raked stands, an instanced
   crowd, then the landmarks of that one stadium), ground() makes a training ground (a track, a fence, trees, buildings, each with its own weather). The village
   at Kapyla is made by hand. Every one is a GENERAL picture built for the game (CLAUDE.md rule 3): what each real place looked like is in the places page
   (sources: Olympedia, Britannica, Wikipedia, stadion.fi) and the photographs and the two Official Reports are still to be read. Stand-ins are listed there.
   x east, z south, y up. Each builder returns { group, WALLS, bounds, spots, trees, wires, flagWave } as the audit in main.js expects. */
import * as THREE from 'three';
import { groundTex, groundShape } from '../../../engine/ground.js';
import { buildingMat, worldUV } from '../../../engine/building-tex.js';
import { makeStopwatch } from '../../../engine/stopwatch.js';
import { windCloth } from '../../../engine/cloth-wind.js';
import { makeCrowd } from '../../../engine/crowd.js';
import { makeTree } from '../../../engine/flora.js';
import { touchFirst } from '../../../engine/device.js';
const PHONE = touchFirst();   /* a phone draws fewer detailed people in the stands (the budget is 450,000 triangles a frame)*/
const T = (kind, extra = {}) => (h, seed) => makeTree({ kind, h, seed, ...extra });   /* a tree maker for scatterTrees: (height, seed) */
const mangoTree = T('mango'), cottonTree = T('cotton'), palm = T('palm'), planeTree = T('plane'), plainTree = T('broad'), bareTree = T('broad', { bare: true }), bush = (h, seed) => makeTree({ kind: 'bush', h: 1.2, seed });

const MAT = new Map();
export const solid = (c, r = 0.85, extra = {}) => { const k = c + ':' + r + ':' + JSON.stringify(extra); if (!MAT.has(k)) MAT.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra })); return MAT.get(k); };
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
function stadiumShape(hx, rz) { const s = new THREE.Shape(); s.moveTo(-hx, -rz); s.lineTo(hx, -rz); s.absarc(hx, 0, rz, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-hx, rz); s.absarc(-hx, 0, rz, Math.PI / 2, Math.PI * 1.5, false); return s; }
const flat = groundShape;   /* engine/ground.js: a flat patch of ground with its texture laid out by metres, not 6 cm tiles */
function mk(g) {
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (rt, rb, h, x, y, z, m, p = g, seg = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  return { WALLS, wall, box, cyl };
}
function flagCloth(c1, c2, w = 1.4) {   /* a plain two-colour flag that blows (rule 22); the real colours of the teams are still to be read (docs/games/helsinki-1952.md) */
  const cv = document.createElement('canvas'); cv.width = 300; cv.height = 150; const x = cv.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 300, 150); x.fillStyle = c2; x.fillRect(0, 50, 300, 50);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2, 16, 2), windCloth(new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), { width: w, amp: 0.2 }));
  f.userData.wave = () => {}; return f;
}
function pole(g, x, z, h, flag) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, h, 8), solid(0xd8d8d0, 0.5, { metalness: 0.4 })); p.position.set(x, h / 2, z); p.castShadow = true; g.add(p); if (flag) { flag.position.set(x + 0.7, h - 0.45, z); g.add(flag); } return p; }
const NONE = () => {};
function finish(g, WALLS, bounds, start, extra = {}) { return { group: g, WALLS, bounds, spots: { start }, trees: [], wires: [], flagWave: NONE, ...extra }; }
function scatterTrees(g, list, trees) { for (const [make, x, z, h, seed] of list) { const t = make(h, seed); t.position.set(x, 0, z); t.rotation.y = seed; g.add(t); trees.push(t); } }

/* ---- the details at the edges of a running track (owner, 10 December 2026: "are there any other details like the edges of the track and grass that are missing?"): a raised white kerb round the infield and one on the outer edge,
   a verge of trimmed grass between the track and the stand, mown stripes on the infield, lane numbers just past the finish line, the yellow marks of the relay exchange zone, and a scoreboard with a clock at the west end.
   GENERAL PICTURE: none of these is copied from a photograph of that stadium (docs/games/helsinki-1952/places-and-visuals.md). ---- */
function ringSolid(shapeOuter, shapeInner, h, mat, y = 0) {   /* a thin raised ring (a kerb): the ring's shape pushed up h metres */
  const hole = new THREE.Path(); hole.setFromPoints(shapeInner.getPoints(48).reverse()); shapeOuter.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shapeOuter, { depth: h, bevelEnabled: false, curveSegments: 24 }); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); m.position.y = y; m.receiveShadow = true; m.castShadow = false; return m;
}
function canvasTex(w, h, draw) {
  if (typeof document === 'undefined') return new THREE.Texture();
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function edgeDetails(g, box, o, { HX, RI, RO }) {
  const white = solid(0xf4f1e8, 0.8);
  g.add(ringSolid(stadiumShape(HX, RI + 0.16), stadiumShape(HX, RI), 0.07, white));   /* the inner kerb round the infield */
  g.add(ringSolid(stadiumShape(HX, RO), stadiumShape(HX, RO - 0.12), 0.04, white));   /* a lower kerb on the outer edge of the track */
  /* a verge of trimmed grass between the track and the first step of the stand, a little darker than the infield */
  const gr = o.grass || [74, 132, 66], verge = gr.map((v) => v * 0.82);
  g.add(groundShape(stadiumShape(HX, RO + 1.25), stadiumShape(HX, RO), solid(0xffffff, 1, { map: groundTex('grass', [30, 4], verge) }), 0.008));
  /* mown stripes: alternating bands along the infield, 2.2 m wide, a soft dark green over the grass */
  const stripe = canvasTex(4, 2, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(8,48,14,0.16)'; c.fillRect(0, h / 2, w, h / 2); });
  if (stripe.image) { stripe.magFilter = THREE.NearestFilter; stripe.minFilter = THREE.NearestFilter; stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping; stripe.repeat.set(1, RI * 2 / 4.4); stripe.generateMipmaps = false; }
  const st = groundShape(stadiumShape(HX, RI), null, new THREE.MeshStandardMaterial({ map: stripe, transparent: true, depthWrite: false, roughness: 1 }), 0.014); st.userData.still = 'stripes painted on the ground'; g.add(st);
  /* lane numbers painted on the track just past the finish line (lane 1 is the inner lane); the numbers read from behind a runner who runs +x */
  const T = { lane: 1.6, fx: 3, side: 1 };
  for (let i = 0; i < 4; i++) {
    const rr = RI + 0.9 + i * T.lane; if (rr > RO - 0.6) break;
    const tex = canvasTex(128, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(244,241,232,0.92)'; c.font = 'bold 120px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), w / 2, h / 2 + 6); });
    const num = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.88), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1 }));
    num.rotation.order = 'YXZ'; num.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); num.rotation.y = 0; num.position.set(T.fx + 1.6, 0.019, rr * T.side); g.add(num);
  }
  /* the relay exchange zone: a yellow mark 10 m either side of the finish line, across the whole track (a general picture) */
  if (o.zone) for (const dx of [-10, 10]) box(0.1, 0.012, RO - RI, T.fx + dx, 0.02, (RI + RO) / 2, solid(0xe8c64a, 0.9));
  /* the finish: two white posts with a dark band at each end of the line, and a photo-finish camera tower on the infield opposite the finish (the 1952 Report, p.58, names "a camera tower opposite the finish": its shape here is a stand-in) */
  { const post = solid(0xf4f1e8, 0.7), band = solid(0x1c1c1c, 0.8);
    for (const z of [RI - 0.45, RO + 0.35]) { box(0.1, 1.6, 0.1, T.fx, 0.8, z, post); box(0.11, 0.3, 0.11, T.fx, 1.25, z, band); }
    const wood = solid(0x7a6a52, 0.9), tz = RI - 9, ty = 3.1;   /* 9 m in, so the cameras that follow the relay on the infield (6 m in) stand in front of it, not behind it */
    for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) box(0.09, ty, 0.09, T.fx + dx, ty / 2, tz + dz, wood);
    box(1.5, 0.08, 1.5, T.fx, ty + 0.04, tz, wood); box(0.5, 0.42, 0.7, T.fx, ty + 0.34, tz + 0.05, solid(0x2c2e30, 0.7)); box(0.2, 0.2, 0.3, T.fx, ty + 0.36, tz + 0.5, solid(0x111111, 0.4)); }
  /* the finish tape: a thin white worsted tape across every lane between the posts, breast high; the game lifts it when the winner reaches it (src/main.js boardAt) */
  { const tape = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, RO - RI + 0.74), new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.9 })); tape.position.set(T.fx, 1.22, (RI + RO) / 2 - 0.05); tape.userData.still = 'a taut finish tape'; g.add(tape); o._tape = tape; }
  /* field events on the infield (general pictures): a long-jump runway and sand pit, and a shot-put and a discus circle */
  { const sand = buildingMat('stucco', { tint: 0xd8c898, rough: 1 }), wood = solid(0xf1eee6, 0.8), run = buildingMat('grain', { tint: 0x9a4a38, rough: 1 }), conc = buildingMat('render', { tint: 0xa3a39c, rough: 1 }), pz = -4.2;   /* raked sand, a cinder runway and a concrete circle, each with its grain (engine/building-tex.js) */
    { const r = box(28, 0.012, 1.22, -9, 0.022, pz, run); r.geometry = worldUV(r.geometry, 1.5); }   /* the runway */
    box(0.2, 0.014, 1.22, 5.9, 0.024, pz, wood);   /* the take-off board */
    { const p = box(9, 0.02, 2.75, 10.5, 0.02, pz, sand); p.geometry = worldUV(p.geometry, 1.2); }   /* the pit */
    for (const [w, d, x, z] of [[9.2, 0.1, 10.5, pz - 1.42], [9.2, 0.1, 10.5, pz + 1.42], [0.1, 2.95, 6, pz], [0.1, 2.95, 15, pz]]) box(w, 0.05, d, x, 0.025, z, wood);   /* the pit's edge boards */
    for (const [r, x, z] of [[1.0675, -19, 4.4], [1.25, -12.5, 4.4]]) { const d = new THREE.Mesh(worldUV(new THREE.CircleGeometry(r, 28), 1.2), conc); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.022, z); d.receiveShadow = true; g.add(d);
      const rg = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.06, 28), wood); rg.rotation.x = -Math.PI / 2; rg.position.set(x, 0.026, z); g.add(rg); } }
  /* worn lanes: the inner two lanes are a little darker and scuffed, and the line itself is trodden (soft, low contrast) */
  { const wear = canvasTex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(48,20,12,${0.05 + Math.random() * 0.09})`; c.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * 60, 1 + Math.random() * 2); } c.fillStyle = 'rgba(40,16,10,0.10)'; c.fillRect(0, 0, w, h); });
    if (wear.image) { wear.wrapS = wear.wrapT = THREE.RepeatWrapping; wear.repeat.set(3, 1); }
    const wr = groundShape(stadiumShape(HX, RI + 3.3), stadiumShape(HX, RI + 0.16), new THREE.MeshStandardMaterial({ map: wear, transparent: true, depthWrite: false, roughness: 1 }), 0.013); wr.userData.still = 'wear painted on the track'; g.add(wr);
    box(0.5, 0.012, RO - RI, T.fx - 0.4, 0.0215, (RI + RO) / 2, new THREE.MeshStandardMaterial({ color: 0x3a1a10, transparent: true, opacity: 0.14, depthWrite: false })).userData.still = 'a trodden patch'; }
  /* hurdles stored upright in a row on the infield, ready for the next race (a plain wooden hurdle: two uprights, a foot bar each and a white top plank) */
  if (o.hurdles) { const wood = solid(0x6a5a44, 0.9), pl = solid(0xf1eee6, 0.7);
    for (let i = 0; i < 6; i++) { const hx = -15 + i * 1.7, hz = 0.5;   /* deep in the infield, out of the way of the travelling cameras */ const h = new THREE.Group(); h.position.set(hx, 0, hz); h.rotation.y = 0.04 * (i % 3 - 1); g.add(h);
      for (const dz of [-0.55, 0.55]) { const u = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.04), wood); u.position.set(0, 0.475, dz); h.add(u); const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.035, 0.04), wood); f.position.set(0, 0.018, dz); h.add(f); }
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 1.3), pl); top.position.set(0, 0.9, 0); h.add(top); } }
  /* the tunnel the teams come out of, at the west end (a general picture). It is a short covered mouth built out from the stand, open toward the track: its inner walls,
     floor and ceiling darken from the light at the mouth to near black at the back, so it reads as a passage going in under the stand, not a flat black board
     (owner, 15 December 2026: the opening "reads as a flat black box"). The side walls are under the audit's plain-surface size; every face takes a texture. */
  if (o.tunnel) { const sf = -(HX + RO + 1.3), D = 1.05, W = 3.4, H = 2.6, mx = sf + D, fr = buildingMat('render', { tint: 0xf4f1e8 });
    const shade = (horiz) => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, '#0a0a0b'); gr.addColorStop(0.55, '#2a2826'); gr.addColorStop(1, horiz ? '#77726a' : '#8a857c'); x.fillStyle = gr; x.fillRect(0, 0, 128, 32);
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.08})`; x.fillRect(Math.random() * 128, Math.random() * 32, 2, 1); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }); };   /* its own light from the mouth to the dark: no sun falls this far in */ 
    const plane = (w, h, m, x, y, z, rx, ry) => { const o2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o2.position.set(x, y, z); o2.rotation.set(rx, ry, 0, 'YXZ'); o2.receiveShadow = true; g.add(o2); return o2; };
    const wallM = shade(false), flatM = shade(true);
    plane(D, H, wallM, sf + D / 2, H / 2, -W / 2 + 0.012, 0, 0);               /* the inner side walls: u runs from the back (dark) to the mouth (lit) */
    plane(D, H, wallM, sf + D / 2, H / 2, W / 2 - 0.012, 0, Math.PI).scale.x = -1;   /* each just inside the outer wall's face, never at its depth (z-fighting) */
    plane(D, W, flatM, sf + D / 2, H - 0.012, 0, Math.PI / 2, 0);             /* the ceiling, seen from below */
    plane(D, W, flatM, sf + D / 2, 0.012, 0, -Math.PI / 2, 0);          /* the floor */
    plane(W, H, new THREE.MeshBasicMaterial({ color: 0x050506 }), sf + 0.03, H / 2, 0, 0, Math.PI / 2);   /* the far dark where the passage goes on under the stand */
    box(D + 0.05, H, 0.22, sf + D / 2, H / 2, -W / 2 - 0.11, fr); box(D + 0.05, H, 0.22, sf + D / 2, H / 2, W / 2 + 0.11, fr);   /* the outer walls of the mouth */
    box(D + 0.25, 0.26, W + 0.7, sf + D / 2 + 0.1, H + 0.13, 0, fr);    /* the roof slab, a little proud of the walls */
    box(0.12, 0.2, W + 0.44, mx + 0.06, H - 0.1, 0, fr); }
  /* officials and press at the rail near the finish: positions [x, y, z, yaw, kind] for the game to fill with real bodies (main.js addFans) */
  o._staff = o.staffList || [[-2, 0, RO + 0.3, Math.PI, 'photo'], [3.5, 0, RO + 0.3, Math.PI, 'photo'], [9, 0, RO + 0.3, Math.PI, 'photo'], [14, 0, RO + 0.3, Math.PI, 'photo'], [6.4, 0, RO + 0.3, Math.PI, 'official'], [-5.2, 0, RO + 0.3, Math.PI, 'official'], [11.6, 0, RO + 0.3, Math.PI, 'official']];   /* a body's front is +z: yaw PI faces the track from the rail, 0 faces it from the infield */
  /* the scoreboard behind an end stand: the place and year, and a clock stopped at the start. Helsinki's is 12 m wide and 5.5 m high in the north bend (1952 Report, p.67 to 68); Wembley's stands at the east end behind the last tier on a scaffold frame (1948 Report, p.51; its size is not given, so it keeps a stand-in 11.5 x 3.6 m); Kingston's is a stand-in. */
  if (o.board) {
    const STEPS = (o.stand && o.stand.steps) || 12, ROW = (o.stand && o.stand.row) || 0.95, RISE = (o.stand && o.stand.rise) || 0.5, top = STEPS * RISE;
    /* the board's face is redrawn by the game (src/main.js boardAt): the place, the event or the result, and a clock that runs with the race.
       Three looks, each from what is known of that board: 'lamps' is Helsinki 1952, "a chemically blackened copper plate" with 7,000 lamps showing white letters (1952 Report, p.67 to 68); 'panel' is Wembley 1948, a scaffold frame with big white numerals on dark panels and no clock (1948 Report, p.51); 'led' is Kingston today, amber light dots. */
    const style = o.boardStyle || 'panel', es = style === 'panel' ? 1 : -1, bx = es * (HX + RO + 1.3 + STEPS * ROW + 0.5), BW = style === 'lamps' ? 12 : 11.5, BH = style === 'lamps' ? 5.5 : 3.6, CW = 96, TEXW = style === 'panel' ? 1024 : 768, CH = Math.round(CW * BH / BW), TH = Math.round(TEXW * BH / BW),   /* a representation: about 4,200 lamps, not the Report's 7,000, so the redraw stays cheap on a phone */ LAMP = { lamps: '#fff6df', led: '#ffb23a' }[style];
    const drawBoard = (c, w, h, top, mid, big) => {
      if (style === 'panel') {
        c.fillStyle = '#15181c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4f1e8'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.textAlign = 'center';
        c.fillStyle = '#f4f1e8'; c.font = 'bold 70px Georgia, serif'; c.fillText(top, w / 2, 100); c.fillStyle = '#d9d4c4'; c.font = 'bold 54px Georgia, serif'; c.fillText(mid, w / 2, 172); c.fillStyle = '#f4f1e8'; c.font = 'bold 104px Georgia, serif'; c.fillText(big, w / 2, 280); return;
      }
      /* a lamp matrix: the words are set small, then every lamp is lit or left dark (a dark bulb is faintly visible, a lit one glows) */
      const cell = w / CW, m = document.createElement('canvas'); m.width = CW; m.height = CH; const mc = m.getContext('2d');
      mc.fillStyle = '#000'; mc.fillRect(0, 0, CW, CH); mc.fillStyle = '#fff'; mc.textAlign = 'center'; mc.textBaseline = 'alphabetic';
      mc.font = 'bold ' + Math.min(0.25 * CH, 12) + 'px Arial, sans-serif'; mc.fillText(top, CW / 2, 0.275 * CH); mc.font = 'bold ' + Math.min(0.175 * CH, 7) + 'px Arial, sans-serif'; mc.fillText(mid, CW / 2, 0.525 * CH); mc.font = 'bold ' + Math.min(0.375 * CH, 20) + 'px "Courier New", monospace'; mc.fillText(big, CW / 2, 0.925 * CH);
      const px = mc.getImageData(0, 0, CW, CH).data;
      c.fillStyle = style === 'lamps' ? '#1c1814' : '#0c0c0e'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const on = px[(y * CW + x) * 4] > 110, cx = (x + 0.5) * cell, cy = (y + 0.5) * cell;
        if (on) { c.fillStyle = 'rgba(255,236,190,0.2)'; c.beginPath(); c.arc(cx, cy, cell * 0.78, 0, 6.2832); c.fill(); }   /* a cheap halo, no blur */
        c.beginPath(); c.arc(cx, cy, cell * (on ? 0.4 : 0.3), 0, 6.2832);
        c.fillStyle = on ? LAMP : (style === 'lamps' ? 'rgba(120,105,86,0.28)' : 'rgba(110,80,40,0.22)'); c.fill();
      }
    };
    const lit = style !== 'panel', blank = style === 'panel' ? '' : '0:00.0';
    const tex = canvasTex(TEXW, TH, (c, w, h) => drawBoard(c, w, h, o.board, '', blank));
    o._board = { set(mid, big) { const cv = tex.image; if (!cv || !cv.getContext) return; drawBoard(cv.getContext('2d'), TEXW, TH, o.board, mid, big); tex.needsUpdate = true; }, reset() { this.set('', blank); } };
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.4, BH, BW), [0, 1, 2, 3, 4, 5].map((f) => (f === (es < 0 ? 0 : 1) ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: lit ? tex : null, emissiveIntensity: lit ? 0.7 : 0 }) : solid(0x15181c, 0.8))));
    bd.position.set(bx, top + 2.8 + BH / 2, 0); bd.castShadow = true; g.add(bd);
    for (const z of [-(BW / 2 - 1.2), BW / 2 - 1.2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, top + 2.8, 0.35), solid(0x3a3d42, 0.6)); p.position.set(bx + es * 0.05, (top + 2.8) / 2, z); p.castShadow = true; g.add(p); }
    if (style === 'panel') {   /* Wembley 1948: a scaffold frame behind the dark panel (1948 Report, p.51): upright tubes, rails and cross braces */
      const tube = solid(0x6b6e72, 0.5), bxx = bx + es * 0.23, yb = top + 2.8, yt = yb + BH;
      for (const z of [-(BW / 2 - 0.4), -BW / 6, BW / 6, BW / 2 - 0.4]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, BH + 2.8, 0.08), tube); t.position.set(bxx, yb - 1.4 + (BH + 2.8) / 2, z); g.add(t); }
      for (const y of [yb + 0.05, yb + BH / 2, yt - 0.05]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, BW - 0.6), tube); t.position.set(bxx, y, 0); g.add(t); }
      for (const sgn of [-1, 1]) { const len = Math.hypot(BH / 2, BW / 3), t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), tube); t.position.set(bxx, yb + BH / 4, sgn * BW / 3); t.rotation.x = sgn * Math.atan2(BH / 2, BW / 3) * -1; g.add(t); }
    }
  }
}

/* ============================ bowl: a stadium ============================ */
/* opts: HX field half length, RI field end radius, RO track outer radius, track { kind, col }, grass, stand { col, steps, rise, row }, crowd { cols, fill }, sideLen, endLen, seed, extras(g, k) */
export function bowl(root, o) {
  const g = new THREE.Group(); root.add(g); const k = mk(g), { box } = k, r = rngOf(o.seed || 5);
  const HX = o.HX || 26, RI = o.RI || 11, RO = o.RO || 18;
  const out = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), solid(o.outside || 0x403f3b, 1, { map: groundTex('gravel', [70, 50], o.outsideRGB || [96, 94, 88]) })); out.rotation.x = -Math.PI / 2; out.position.y = -0.02; out.receiveShadow = true; g.add(out);
  const track = solid(0xffffff, o.track.rough ?? 1, { map: groundTex(o.track.kind || 'dirt', [30, 12], o.track.rgb, { ruts: false }) });   /* rough: wet cinders shine (Wembley) */
  g.add(flat(stadiumShape(HX, RO), stadiumShape(HX, RI), track, 0.01));
  g.add(flat(stadiumShape(HX, RI), null, solid(0xffffff, 1, { map: groundTex('grass', [24, 9], o.grass || [74, 132, 66]) }), 0.012));
  const line = solid(0xf2ede0, 1);
  for (const rr of [12.6, 14.2, 15.8, 17.4].filter((v) => v < RO - 0.5)) g.add(flat(stadiumShape(HX, rr + 0.05), stadiumShape(HX, rr - 0.05), line, 0.016));   /* the lane lines */
  box(0.14, 0.012, RO - RI, 3, 0.02, (RI + RO) / 2, solid(0xffffff, 0.9));   /* the finish line across the track in front of the main stand */
  { const w = solid(0xf2ede0, 1); box(2 * HX, 0.01, 0.12, 0, 0.018, 0, w); box(0.12, 0.01, 2 * RI, 0, 0.018, 0, w); }
  edgeDetails(g, box, o, { HX, RI, RO });
  /* stands: stepped concrete banks round the track */
  const S = o.stand || {}, STEPS = S.steps || 12, ROW = S.row || 0.95, RISE = S.rise || 0.5, conc = buildingMat(S.kind || 'render', { tint: S.col || 0xcfc9bb });
  const side = (o.sideLen || 92) / 2, END = o.endLen || 30, off = RO + 1.3;
  const sides = [{ id: 'S', x: 0, z: off, ry: -Math.PI / 2, len: side * 2 }, { id: 'N', x: 0, z: -off, ry: Math.PI / 2, len: side * 2 }, { id: 'E', x: HX + RO + 1.3, z: 0, ry: 0, len: END }, { id: 'W', x: -(HX + RO + 1.3), z: 0, ry: Math.PI, len: END }];
  const seats = [];
  for (const sd of sides) {
    const st = new THREE.Group(); st.position.set(sd.x, 0, sd.z); st.rotation.y = sd.ry; g.add(st);
    const steps = sd.id === 'S' ? (S.mainSteps || STEPS) : STEPS;
    for (let n = 0; n < steps; n++) { const stp = new THREE.Mesh(new THREE.BoxGeometry(ROW, (n + 1) * RISE, sd.len), conc); stp.geometry = worldUV(stp.geometry, 2); stp.position.set((n + 0.5) * ROW, (n + 1) * RISE / 2, 0); stp.receiveShadow = true; st.add(stp); }
    const cos = Math.cos(sd.ry), sin = Math.sin(sd.ry);
    for (let n = 0; n < steps; n++) { const cnt = Math.floor(sd.len / 0.62) - 2;
      for (let j = 0; j < cnt; j++) { if (r() > (o.crowd?.fill ?? 0.9) - n * 0.004) continue; const lx = (n + 0.5) * ROW, lz = (j - cnt / 2) * 0.62 + 0.3, lw = (n + 1) * RISE;
        if (o.tunnel && sd.id === 'W' && Math.abs(lz) < 2.4 && lw < 3.4) continue;   /* no one sits where the tunnel goes in under the stand (their knees came through its walls) */
        seats.push([sd.x + lx * cos + lz * sin, lw, sd.z - lx * sin + lz * cos, sd.ry, n]); } }
  }
  /* the crowd: small people (engine/crowd.js: torso, head, hair or cap, some with raised arms that sway), four instanced draws for thousands */
  /* the front row nearest the finish is real people (bodies from tools/helsinki-1952/people/hs_fan_*.json, put there by games/helsinki-1952/src/main.js addFans): their seats are taken out of the
     small-figure crowd, and listed as place.fans for the game (owner, 9 December 2026: "the crowd is still simple figures") */
  const fanSeats = seats.filter((s) => s[4] === 0 && Math.abs(s[0] - 3) < 30 && Math.abs(s[2]) > 12).filter((_, i) => i % 3 === 1), fanSet = new Set(fanSeats);
  const fans = fanSeats.map((s) => [s[0], s[1], s[2], s[3] - Math.PI / 2]);   /* a stand rises away from the track, so a person who looks at the track faces ry - PI/2 (owner, 10 December 2026: the crowd stood with their backs to the track) */
  const crowd = makeCrowd(seats.filter((s) => !fanSet.has(s)).map((s) => [s[0], s[1], s[2], s[3] - Math.PI / 2, s[4]]), { rng: r, lod: (s) => (PHONE ? (s[4] < 2 && Math.abs(s[0] - 3) < 22 ? 0 : s[4] < 5 && Math.abs(s[0] - 3) < 34 ? 1 : 2) : s[4] < 4 && Math.abs(s[0] - 3) < 32 ? 0 : s[4] < 8 && Math.abs(s[0] - 3) < 44 ? 1 : 2), cols: o.crowd?.cols, skins: o.crowd?.skins, hair: o.crowd?.hair, capShare: o.crowd?.caps ?? 0, cheer: o.crowd?.cheer ?? 0.2 });
  g.add(...crowd.meshes);
  /* a low wall with a rail in front of each bank, so the player never walks into the stand */
  k.wall(-HX - RO, RO + 0.5, HX + RO, RO + 1.0); k.wall(-HX - RO, -RO - 1.0, HX + RO, -RO - 0.5);
  const crowdOf = crowd;
  const extra = o.extras ? o.extras(g, k, { HX, RI, RO, off, back: HX + RO + 1.3 + STEPS * ROW, rngOf }) || {} : {};
  return finish(g, k.WALLS, { x0: -(HX + RO - 2), x1: HX + RO - 2, z0: -(RO - 0.8), z1: RO - 0.8 }, o.start || [-HX - 4, RI + 3], { crowd: crowdOf, fans, staff: o._staff, board: o._board, tape: o._tape, ...extra });
}

/* ---- Wembley, 5 August 1948: a grey, wet day; a black cinder track; the twin towers ---- */
export const buildWembley = (root) => bowl(root, { hurdles: true, tunnel: true, zone: true, board: 'LONDON 1948', boardStyle: 'panel', seed: 48, HX: 28, RI: 11, RO: 18.5, outside: 0x3a3a3c, outsideRGB: [70, 70, 72], grass: [62, 104, 56], track: { kind: 'gravel', rgb: [46, 42, 40], rough: 0.42 },
  stand: { col: 0xb7b3a9, steps: 13, rise: 0.52, mainSteps: 14 }, crowd: { cols: [0x4c4c58, 0x5a5a66, 0x6e6e7a, 0x7c7468, 0x5c626c, 0x8a8a92, 0x3a3f4a, 0x5a4a40, 0xcfc8b8, 0xb8b0a0, 0x9aa8b6, 0x6a5a48, 0xd8d4ca, 0x7a8a9a], fill: 0.97, caps: 0.4, cheer: 0.1, skins: [0xe8c4a2, 0xd9ad8a, 0xefcfb0, 0xe0b896, 0xd2a27e, 0xb98a68], hair: [0x15110e, 0x241810, 0x3a281a, 0x5a3e24, 0xa8a8a4, 0xc8c8c4] }, sideLen: 100, endLen: 34,
  extras(g, k, { back }) {   /* the two towers at the east end, with the arch between them: the shape everyone knows (photographs still to be read) */
    const sand = buildingMat('render', { tint: 0xc8bba2 }), ex = back + 5;
    for (const dz of [-8.5, 8.5]) { const t = k.box(6.5, 30, 6.5, ex, 15, dz, sand); t.geometry = worldUV(t.geometry, 3); k.box(8, 1.2, 8, ex, 30.6, dz, solid(0x9c9482)); k.cyl(0, 3.3, 3.4, ex, 32.9, dz, solid(0x77705f, 0.8), g, 8); k.wall(ex - 3.5, dz - 3.5, ex + 3.5, dz + 3.5); }
    k.box(7, 9, 11, ex, 12.5, 0, sand);   /* the wall between them, with the arch cut as a dark opening */
    const arch = k.box(0.4, 7, 4.4, ex - 3.72, 3.5, 0, solid(0x15130f, 1)); arch.castShadow = false;
    return {};
  } });

/* ---- Helsinki Olympic Stadium, 27 July 1952: a low white bowl and a tall slim tower (72.71 m in life; 1:1 here) ---- */
export const buildHelsinki = (root) => bowl(root, { hurdles: true, tunnel: true, zone: true, board: 'HELSINKI 1952', boardStyle: 'lamps', seed: 52, HX: 27, RI: 11, RO: 18, outside: 0x6a6a64, outsideRGB: [150, 146, 134], grass: [86, 138, 70], track: { kind: 'dirt', rgb: [150, 70, 52] },
  stand: { col: 0xf1eee6, steps: 11, rise: 0.46, mainSteps: 12 }, crowd: { cols: [0xe9e4d6, 0xd9cfae, 0x7a8aa0, 0xb9564a, 0x4d6a8a, 0xf0efe8], fill: 0.97, caps: 0.05, cheer: 0.2, skins: [0xe8c4a2, 0xd9ad8a, 0xefcfb0, 0xe0b896, 0xd2a27e, 0xefcfb0], hair: [0xc8a860, 0xdcc080, 0x8a6a3a, 0x5a3e24, 0x3a281a, 0xa8a8a4, 0xe0d0a0] }, sideLen: 96, endLen: 32,
  extras(g, k, { RO, off, back }) {
    const white = buildingMat('render', { tint: 0xf4f1ea }), tx = back + 6;
    const shaft = k.box(4.6, 72.71, 4.6, tx, 36.35, -6, white); shaft.geometry = worldUV(shaft.geometry, 4);   /* the tower: a tall, slim, plain shaft */
    k.box(5.4, 2.4, 5.4, tx, 70.2, -6, solid(0xe4dfd2)); k.box(2.2, 4.4, 2.2, tx, 74.6, -6, solid(0xe4dfd2)); k.wall(tx - 2.8, -8.8, tx + 2.8, -3.2);
    /* a curved white fascia on the main stand's roof, and flags on masts along it */
    const roof = k.box(104, 0.5, 13, 0, 9.5, off + 6.3, white), flags = [];
    for (let i = -4; i <= 4; i++) { k.box(0.5, 9.5, 0.5, i * 11, 4.75, off + 12 * 0.46 * 0 + 11 * 0.95 + 1.2 + 0.2, white); }   /* columns behind the stand hold the roof */
    for (let i = -4; i <= 4; i++) { const f = flagCloth(i % 2 ? '#1f4a8a' : '#c8302f', '#f4f1ea', 1.6); const p = pole(g, i * 11, off + 3, 6, f); p.position.y += 0; f.position.y += 0; flags.push(f); }
    { const tb = new THREE.Group(); tb.position.set(-27.2, 0, 3.2); g.add(tb); k.box(1.2, 0.06, 0.7, 0, 0.9, 0, solid(0x7a5a3a), tb); for (const [dx, dz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) k.box(0.06, 0.9, 0.06, dx, 0.45, dz, solid(0x5a4228), tb);
      const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 10), solid(0xd8a830, 0.4, { metalness: 0.5 })); bt.rotation.z = Math.PI / 2; bt.position.set(0, 0.97, 0); tb.add(bt); k.wall(-27.9, 2.8, -26.5, 3.6); }   /* a table and the baton; the real baton is still to be found */
    return { flags };
  } });

/* ---- the National Stadium, Kingston, in daylight today: green, black and gold, a Champs crowd ---- */
export const buildKingston = (root) => bowl(root, { hurdles: true, tunnel: true, board: 'KINGSTON', boardStyle: 'led', seed: 62, HX: 26, RI: 11, RO: 18, outside: 0x4a4a46, outsideRGB: [120, 116, 104], grass: [60, 150, 60], track: { kind: 'dirt', rgb: [176, 78, 56] },
  stand: { col: 0xd7d2c3, steps: 12, rise: 0.5 }, crowd: { cols: [0x1b9a3a, 0xfed100, 0x1a1a1a, 0xffffff, 0x2a8a4a, 0xf0b23a, 0xc2412a], fill: 0.97, cheer: 0.3, skins: [0x8a5a3c, 0x6a4430, 0xa06a48, 0x5a3a28, 0xb98a68, 0x7a4e34], hair: [0x15110e, 0x15110e, 0x241810, 0x3a281a] },
  extras(g, k, { RO }) {   /* flags of the day, and a flag staff on the field; the real stadium's drawings are still to be read (docs/games/independence.md) */
    const flags = [];
    for (let i = -6; i <= 6; i++) { const f = flagCloth(i % 2 ? '#1b9a3a' : '#1a1a1a', '#fed100', 1.5); pole(g, i * 9, RO + 0.65, 7.2, f); flags.push(f); }
    return { flags };
  } });

/* ============================ ground: a training ground ============================ */
export function ground(root, o) {
  const g = new THREE.Group(); root.add(g); const k = mk(g), { box } = k, trees = [];
  const W = o.W || 60, D = o.D || 44;
  const base = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), solid(0xffffff, 1, { map: groundTex(o.outKind || 'grass', [90, 90], o.outRGB || [80, 120, 60]) })); base.rotation.x = -Math.PI / 2; base.position.y = -0.02; base.receiveShadow = true; g.add(base);
  const HX = o.HX || 22, RI = 8.5, RO = o.RO || 14;
  g.add(flat(stadiumShape(HX, RO), stadiumShape(HX, RI), solid(0xffffff, 1, { map: groundTex(o.trackKind || 'dirt', [12, 5], o.trackRGB || [150, 96, 70]) }), 0.01));
  g.add(flat(stadiumShape(HX, RI), null, solid(0xffffff, 1, { map: groundTex(o.fieldKind || 'grass', [14, 5], o.fieldRGB || [96, 130, 64]) }), 0.012));
  const lines = solid(0xf2ede0, 1); for (const rr of [10.0, 11.5, 13.0].filter((v) => v < RO - 0.4)) g.add(flat(stadiumShape(HX, rr + 0.05), stadiumShape(HX, rr - 0.05), lines, 0.016));
  box(0.14, 0.012, RO - RI, 0, 0.02, -(RI + RO) / 2, solid(0xffffff, 0.9));   /* the chalked start and finish line */
  /* a rail or fence round it all */
  if (o.fence !== false) { const fm = solid(o.fenceCol || 0x8a6a46, 0.9); for (const z of [-(RO + 2.2), RO + 2.2]) { box(2 * HX + 2 * RO, 0.9, 0.08, 0, 0.55, z, fm); box(2 * HX + 2 * RO, 0.08, 0.14, 0, 1.02, z, fm); for (let x = -HX - RO; x <= HX + RO; x += 4) box(0.12, 1.1, 0.12, x, 0.55, z, fm); k.wall(-HX - RO, z - 0.15, HX + RO, z + 0.15); } }
  if (o.build) o.build(g, k, trees, { HX, RO, RI });
  if (o.trees) scatterTrees(g, o.trees, trees);
  const flags = []; if (o.flags) for (const [x, z, c1, c2] of o.flags) { const f = flagCloth(c1, c2); pole(g, x, z, 6, f); flags.push(f); }
  return finish(g, k.WALLS, { x0: -(HX + RO), x1: HX + RO, z0: -(RO + 1.6), z1: RO + 1.6 }, o.start || [-HX + 2, RO - 2], { trees, flags, fans: o.fans });
}
/* a small hip-roofed or gable building made of a box and a pitched roof */
function house(g, k, { x, z, w, d, h, wall, roof, ry = 0, tint, kind = 'render', windows = true, chim = false }) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat(kind, { tint: tint ?? wall })); b.geometry = worldUV(b.geometry, 2.4); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; grp.add(b);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(0, d * 0.32); sh.lineTo(d / 2 + 0.3, 0); sh.closePath();
  const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: w + 0.6, bevelEnabled: false }), solid(roof, 0.9)); rf.rotation.y = Math.PI / 2; rf.position.set(-(w + 0.6) / 2, h, 0); rf.castShadow = true; grp.add(rf);
  if (windows) { const n = Math.max(1, Math.floor((w - 1.4) / 2.8)); for (let i = 0; i < n; i++) for (const fz of [1, -1]) { const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.12), solid(0x1d2a34, 0.2, { metalness: 0.2 })); win.position.set((i - (n - 1) / 2) * 2.8, h * 0.55, fz * d / 2); grp.add(win); } }   /* windows are thin boxes sunk into the wall, so they sit on it */
  if (chim) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.7), solid(0x6a4a3c)); c.position.set(w * 0.3, h + 1.2, 0); c.castShadow = true; grp.add(c); }
  const wx = Math.abs(Math.cos(ry)) > 0.5 ? [w, d] : [d, w]; k.wall(x - wx[0] / 2, z - wx[1] / 2, x + wx[0] / 2, z + wx[1] / 2); return grp;
}


/* the school's sports day (chapter 1): a judges' table with the stopwatch, a long-jump pit, a high-jump mat, benches, a shade tent, a board, bunting and a crowd round the rope.
   A general picture of a Jamaican school sports day, not a copy of one real school (docs/games/helsinki-1952.md). */
function schoolFans() {   /* where the real people stand: two loose rows outside the rope on the long sides, and at each end */
  const f = []; let i = 0;
  for (const side of [1, -1]) for (let x = -17; x <= 17; x += 1.7) { const z = side * (13.9 + (i % 2) * 0.55); if (side < 0 && x > -2.6 && x < 2.6) { i++; continue; } f.push([x + ((i * 7) % 5) * 0.12, 0, z, side > 0 ? Math.PI : 0]); i++; }
  for (const e of [-1, 1]) for (const dz of [-5.4, -3.2, -1, 1.2, 3.4, 5.6]) f.push([e * (20 + 13.9 + (Math.abs(dz) > 4 ? -0.6 : 0)), 0, dz, e > 0 ? -Math.PI / 2 : Math.PI / 2]);
  return f;
}
function schoolDay(g, k) {
  const wood = solid(0x7a5a38, 0.9), pale = solid(0xe8e2cf, 0.95), sand = buildingMat('stucco', { tint: 0xd9c28a, rough: 1 }), grp = (x, z, ry = 0) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  /* a rope on posts round the outside of the track (the lane for the crowd), a post every 4 m on the straights and every 5 degrees round the bends */
  { const post = solid(0xf0ead6, 0.9), rope = solid(0x9a7a4a, 1); let last = null;
    const pts = []; for (let x = -20; x <= 20; x += 4) pts.push([x, 13.45]); for (let a = 8; a <= 172; a += 14) pts.push([20 + Math.sin(a * Math.PI / 180) * 13.45, Math.cos(a * Math.PI / 180) * 13.45]); for (let x = 20; x >= -20; x -= 4) pts.push([x, -13.45]); for (let a = 8; a <= 172; a += 14) pts.push([-20 - Math.sin(a * Math.PI / 180) * 13.45, -Math.cos(a * Math.PI / 180) * 13.45]);
    pts.forEach(([x, z], i) => { k.cyl(0.04, 0.05, 0.95, x, 0.475, z, post, g, 6); const n = pts[(i + 1) % pts.length], dx = n[0] - x, dz = n[1] - z, L = Math.hypot(dx, dz); if (L > 7) return; const r = k.box(L, 0.03, 0.03, (x + n[0]) / 2, 0.86, (z + n[1]) / 2, rope); r.rotation.y = -Math.atan2(dz, dx); r.castShadow = false; });
  }
  /* the judges' table in the infield, with the stopwatch (the look "stopwatch") */
  { const t = grp(-3, -6.8); k.box(1.6, 0.05, 0.7, 0, 0.8, 0, wood, t); for (const [dx, dz] of [[-0.7, -0.28], [0.7, -0.28], [-0.7, 0.28], [0.7, 0.28]]) k.box(0.06, 0.78, 0.06, dx, 0.39, dz, wood, t);
    const cloth = k.box(1.5, 0.012, 0.6, 0, 0.831, 0, pale, t); cloth.userData.rests = true;
    const watch = makeStopwatch(); watch.position.set(-0.2, 0.837, 0.03); watch.rotation.y = 0.35; watch.userData.rests = true; t.add(watch);   /* Mr Bennett's stopwatch (engine/stopwatch.js): it starts when you look at it */
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.22, 12), solid(0x6a8fa8, 0.5)); jug.position.set(0.45, 0.947, 0); jug.userData.rests = true; t.add(jug);
    const book = k.box(0.28, 0.025, 0.2, 0.1, 0.848, 0.12, solid(0x2c3f5f, 0.8), t); book.userData.rests = true;
    k.wall(-3.9, -7.2, -2.1, -6.4); }
  /* a long-jump runway and sand pit, and a high-jump mat with two posts and a bar */
  { k.box(9, 0.012, 1.1, 5.5, 0.018, 0.5, solid(0xb98a5e, 1)); const pit = k.box(3.2, 0.03, 1.8, 11.8, 0.02, 0.5, sand); pit.geometry = worldUV(pit.geometry, 1.2); pit.castShadow = false; for (const z of [-0.45, 1.45]) k.box(3.4, 0.08, 0.1, 11.8, 0.04, z, wood);
    const mat = k.box(3, 0.45, 2.2, -11, 0.225, -2.6, solid(0x3d5f8a, 0.85)); mat.castShadow = true;
    for (const z of [-3.9, -1.3]) { const po = grp(-11, z); k.cyl(0.025, 0.025, 1.6, 0, 0.8, 0, solid(0xd8d8d0, 0.5, { metalness: 0.4 }), po, 8); }
    const bar = k.box(0.03, 0.03, 2.6, -11, 1.2, -2.6, solid(0xf2ede0, 0.8)); bar.castShadow = false; k.wall(-12.6, -4.0, -9.4, -1.2); }
  /* two rows of benches along the south and north sides, a shade tent, a board */
  for (const [x, z, ry] of [[-12, 14.65, 0], [-4, 14.65, 0], [12, 14.65, 0], [-12, -14.65, Math.PI], [12, -14.65, Math.PI]]) { const b = grp(x, z, ry); k.box(2.4, 0.06, 0.4, 0, 0.45, 0, wood, b); k.box(2.4, 0.4, 0.05, 0, 0.72, -0.17 * (ry ? -1 : 1) * 0 - 0.17, wood, b); for (const dx of [-1, 1]) k.box(0.06, 0.45, 0.36, dx, 0.225, 0, wood, b); }
  { const t = grp(-15, -5.2); for (const [dx, dz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) k.cyl(0.04, 0.04, 2.4, dx, 1.2, dz, wood, t, 8); const roof = k.box(3.6, 0.05, 3, 0, 2.42, 0, solid(0xece6d2, 0.95), t); roof.rotation.z = 0.06; roof.castShadow = true; const tbl = k.box(1.8, 0.05, 0.6, 0, 0.72, -0.5, wood, t); for (const dx of [-0.8, 0.8]) k.box(0.05, 0.7, 0.05, dx, 0.35, -0.5, wood, t); k.wall(-16.8, -6.6, -13.2, -3.8); }
  { const bd = grp(15.5, -14.2), cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const c = cv.getContext('2d'); c.fillStyle = '#efe7cf'; c.fillRect(0, 0, 512, 192); c.fillStyle = '#2a2018'; c.font = '700 64px Georgia,serif'; c.textAlign = 'center'; c.fillText('SPORTS DAY', 256, 92); c.font = '700 34px Georgia,serif'; c.fillText('Boys and Girls · 440 yards', 256, 150);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; for (const dx of [-1.25, 1.25]) k.cyl(0.06, 0.06, 2.2, dx, 1.1, 0, wood, bd, 8); const face = new THREE.Mesh(new THREE.BoxGeometry(3, 1.12, 0.06), [solid(0x7a5a38), solid(0x7a5a38), solid(0x7a5a38), solid(0x7a5a38), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), solid(0x7a5a38)]); face.position.set(0, 1.55, 0); face.castShadow = true; bd.add(face); k.wall(14, -14.6, 17, -13.8); }
  /* bunting on a line between two tall poles over the finish: green, black and gold pennants that blow (rule 22) */
  for (const x of [-9, 9]) k.cyl(0.04, 0.05, 3.4, x, 1.7, -14.9, solid(0xd8d8d0, 0.5, { metalness: 0.4 }), g, 8);
  for (let i = 0; i < 12; i++) { const x = -8.4 + i * 1.5, c = [['#1f7a3a', '#1f7a3a'], ['#d9a800', '#d9a800'], ['#0b0b0b', '#0b0b0b']][i % 3], f = flagCloth(c[0], c[1], 0.7); f.rotation.z = -Math.PI / 2; f.position.set(x, 3.18, -14.9); f.rotation.y = 0; g.add(f); }
}

/* 1. A school ground in Jamaica, the 1930s: red earth, a rope for the lane, a zinc-roofed pavilion, mango trees, a green hill (stand-in until the real ground is found) */
export const buildSchool = (root) => ground(root, { outKind: 'redsoil', outRGB: [150, 96, 66], trackKind: 'redsoil', trackRGB: [178, 108, 74], fieldKind: 'grass', fieldRGB: [128, 138, 66], fenceCol: 0xc9bd9a, HX: 20, RO: 13, start: [-18, 8],
  build(g, k) {
    house(g, k, { x: -4, z: -22, w: 14, d: 5, h: 3, wall: 0xe9e2c8, roof: 0x8a6a3a, windows: true });   /* the pavilion: whitewashed wood, a zinc roof gone brown */
    house(g, k, { x: 24, z: -26, w: 18, d: 6, h: 3.4, wall: 0xd7d0b4, roof: 0x9a9890 });   /* the schoolroom */
    const bell = solid(0x6a5a2a, 0.5, { metalness: 0.6 }); k.cyl(0.05, 0.05, 3.2, -14, 1.6, -19.5, solid(0x5a4630)); k.cyl(0.0, 0.3, 0.4, -14, 3.0, -19.5, bell);   /* the school bell on its post */
    schoolDay(g, k);
  },
  fans: schoolFans(),
  trees: [[mangoTree, -26, -16, 8.5, 3], [mangoTree, 6, -24, 9, 5], [cottonTree, 32, -14, 14, 2], [palm, -30, 6, 8, 4], [palm, 34, 12, 8, 6], [mangoTree, 16, 20, 8, 8]],
  flags: [[8, -21, '#d9a800', '#0b0b0b']] });   /* a flag stand-in: the colony's flag of the day is to be checked */

/* 2. London, 1948: a club ground after work: wet black cinders, brick terraces, a gas lamp, smoke from a chimney */
export const buildHarriers = (root) => ground(root, { outKind: 'grass', outRGB: [72, 104, 60], trackKind: 'gravel', trackRGB: [126, 90, 70], fieldKind: 'grass', fieldRGB: [78, 118, 62], fenceCol: 0xf0ece0, HX: 18, RO: 12.5, start: [-16, 8],
  fans: [[-13, 0, -13.5, 0], [-9.5, 0, -13.5, 0.1], [-4, 0, -13.5, -0.1], [2, 0, -13.5, 0], [6.5, 0, -13.5, 0.1], [12, 0, -13.5, -0.05], [15.5, 0, -13.5, 0]],   /* club members at the rail, watching (a general picture: the real ground, the Quintin Hogg Memorial Ground at Chiswick, is still to be found in photographs, docs/games/helsinki-1952/notes/grounds.md) */
  build(g, k) {
    for (let i = 0; i < 6; i++) house(g, k, { x: -34 + i * 14, z: -26, w: 12, d: 6.4, h: 7.2, wall: i % 2 ? 0xa86a50 : 0x9a5a44, kind: 'brick', roof: 0x4a4650, chim: true, windows: true });   /* terraced houses with chimneys and lit windows along the north side */
    house(g, k, { x: 2, z: 23, w: 22, d: 6, h: 3.6, wall: 0xe8e0cc, kind: 'clapboard', roof: 0x5a4a44, windows: true });   /* the clubhouse: a long white weatherboard pavilion */
    { const wood = solid(0x6a5a46, 0.9), ve = k.box(22, 0.16, 2.6, 2, 3.0, 19.1, solid(0x5a4a44, 0.9)); for (let x = -8; x <= 12; x += 4) k.box(0.14, 3.0, 0.14, x, 1.5, 17.9, wood);   /* its veranda */
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 20), solid(0xf4f1e6, 0.5)); clock.rotation.x = Math.PI / 2; clock.position.set(2, 3.38, 19.98); g.add(clock);
      for (let i = 0; i < 4; i++) k.box(1.8, 0.45, 0.5, -6 + i * 4.6, 0.23, 17.2, solid(0x8a6a44, 0.9));   /* benches under it */
      for (let i = 0; i < 5; i++) { const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 10), solid([0x2a4a6a, 0x6a2a2a, 0x3a5a3a, 0x7a6a3a, 0x3a3a44][i], 1)); bag.rotation.z = Math.PI / 2; bag.position.set(-4.5 + i * 0.5, 0.2, 16.4 + (i % 2) * 0.4); g.add(bag); } }   /* kit bags */
    for (const dx of [-0.35, 0.25]) { const hole = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), solid(0x120f0e, 1)); hole.rotation.x = -Math.PI / 2; hole.position.set(-11 + dx, 0.022, 10 + dx * 0.4); g.add(hole); }   /* the start holes, dug by hand */
    for (const x of [-16, 0, 16]) { k.cyl(0.07, 0.09, 4.4, x, 2.2, -17.4, solid(0x1d1d1d, 0.5)); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), solid(0xfff0b8, 0.3, { emissive: 0xffc860, emissiveIntensity: 1.8 })); lamp.position.set(x, 4.6, -17.4); g.add(lamp); }
    k.box(56, 1.0, 0.7, 0, 0.5, 31, solid(0x3a5a34, 1));   /* a clipped hedge behind the clubhouse */
  },
  trees: [[planeTree, -28, 18, 9, 2], [planeTree, 30, 20, 9, 4], [planeTree, -12, 30, 8, 6]] });

/* The three training grounds of chapter 3 are real stadiums, so they are built as stadiums (bowl()) and not as a bare oval with a hut (owner, 10 December 2026: "this doesnt look like a stadium ... look up the correct places and model correctly").
   What the sources say (docs/games/helsinki-1952/notes/grounds.md): Memorial Stadium, Illinois (1923): a U of concrete stands, double-decked on the east and west sides, about 200 war-memorial columns along those sides; Ratcliffe Stadium, Fresno (1926): a concrete stadium for about 13,000;
   Tunavallen, Eskilstuna (1924): about 22,000 on mostly uncovered terraces, only 874 seats under a roof. NOT found: the track surface of any of the three in the 1940s, fences, trees, and the crowds. Those are stand-ins and say so. */
const COLS = [0x8a8a92, 0x6e6a60, 0x7a6a58, 0x5c626c, 0x9a8a78, 0x4c4c58], SKINS = [0xe8c4a2, 0xd9ad8a, 0xefcfb0, 0xe0b896, 0xd2a27e], HAIRS = [0x15110e, 0x241810, 0x3a281a, 0x5a3e24, 0xa8a8a4];
const colonnade = (k, g, back, n, h, sideZ) => { const cm = buildingMat('render', { tint: 0xd8d0bc }); for (let i = 0; i < n; i++) { const x = -((n - 1) * 3.4) / 2 + i * 3.4; k.box(0.7, h, 0.7, x, h / 2, sideZ, cm); } k.box(n * 3.4, 0.5, 1.6, 0, h + 0.25, sideZ, cm); };
const treesOf = (g, list) => { const trees = []; scatterTrees(g, list, trees); return trees; };
export const buildIllinois = (root) => bowl(root, { seed: 46, HX: 26, RI: 11, RO: 17.5, outside: 0x5a5648, outsideRGB: [112, 100, 70], grass: [112, 124, 62], track: { kind: 'dirt', rgb: [118, 78, 58] }, board: null,
  stand: { col: 0xeeeadc, steps: 17, rise: 0.55, mainSteps: 19 }, crowd: { cols: COLS, fill: 0.32, caps: 0.5, cheer: 0.04, skins: SKINS, hair: HAIRS }, sideLen: 118, endLen: 40,
  staffList: [[14.6, 0, 10.0, -0.42, 'coach'], [-7, 0, 17.8, Math.PI, 'official']],   /* Coach Leo Johnson at the rail by the start, with his stopwatch */
  extras(g, k, { off, back }) {   /* the colonnade along the top of the long stands (Memorial Stadium: about 200 memorial columns), bare autumn trees outside, and the red-brick field house beside the stadium (a general picture) */
    for (const sz of [off + 19 * 0.95 + 0.9, -(off + 19 * 0.95 + 0.9)]) colonnade(k, g, back, 31, 5.2, sz);
    house(g, k, { x: -64, z: -8, w: 26, d: 14, h: 11, wall: 0x9a4a38, kind: 'brick', roof: 0x4a4a4c, windows: true });
    return { trees: treesOf(g, [[bareTree, -46, 24, 11, 7], [bareTree, 50, 26, 12, 9], [bareTree, -50, -26, 11, 2], [bareTree, 54, -24, 12, 3], [bareTree, 0, 46, 12, 5]]) };
  } });

export const buildFresno = (root) => bowl(root, { seed: 47, HX: 26, RI: 11, RO: 17.5, outside: 0x9a8a62, outsideRGB: [196, 170, 120], grass: [150, 150, 78], track: { kind: 'dirt', rgb: [182, 104, 66] }, board: null,
  stand: { col: 0xf6efdd, steps: 14, rise: 0.5, mainSteps: 16 }, crowd: { cols: COLS, fill: 0.28, caps: 0.2, cheer: 0.04, skins: SKINS, hair: HAIRS }, sideLen: 104, endLen: 34,
  staffList: [[4.2, 0, 17.8, Math.PI, 'official'], [-7, 0, 17.8, Math.PI, 'official']],
  extras(g, k, { off, back }) {   /* a concrete stadium in the dry valley: palms outside the wall, low stucco buildings, a hot orange sky (stand-ins for what the sources do not describe) */
    house(g, k, { x: 62, z: -14, w: 22, d: 8, h: 4.4, wall: 0xe8d4a8, roof: 0xb86a3a, windows: true, kind: 'stucco' });
    return { trees: treesOf(g, [[palm, -44, 22, 11, 3], [palm, -44, -22, 10, 5], [palm, 46, 26, 11, 7], [palm, 50, -28, 9.5, 9], [palm, 0, 48, 12, 2], [palm, -20, -50, 11, 6], [palm, 30, -50, 10, 8]]) };
  } });

export const buildEskilstuna = (root) => bowl(root, { seed: 50, HX: 26, RI: 11, RO: 17.5, outside: 0x6a6a58, outsideRGB: [96, 98, 80], grass: [86, 132, 72], track: { kind: 'gravel', rgb: [134, 96, 80] }, board: null,
  stand: { col: 0xd2ccbc, steps: 7, rise: 0.42, mainSteps: 8 }, crowd: { cols: COLS, fill: 0.5, caps: 0.5, cheer: 0.12, skins: [0xefcfb0, 0xe8c4a2, 0xf1d6bc, 0xe0b896], hair: [0xc8a860, 0xdcc080, 0x8a6a3a, 0x5a3e24, 0xa8a8a4], }, sideLen: 90, endLen: 30,
  staffList: [[4.2, 0, 17.8, Math.PI, 'official'], [-7, 0, 17.8, Math.PI, 'official']],
  extras(g, k, { off }) {   /* Tunavallen, 1950: low terraces, mostly uncovered; only the main stand has a roof (874 seats); birches round the ground. No towers: those were built in 2002. */
    const rm = solid(0x5a4a3a, 0.9), zc = off + 8 * 0.95 * 0.5;
    k.box(56, 0.3, 5.5, 0, 6.4, off + 4.2, rm); for (const x of [-26, -13, 0, 13, 26]) k.box(0.3, 6.2, 0.3, x, 3.1, off + 6.4, rm);
    return { trees: treesOf(g, [[plainTree, -44, 24, 12, 3], [plainTree, 46, 26, 13, 5], [plainTree, -46, -24, 12, 7], [plainTree, 50, -26, 11, 9], [plainTree, 0, -46, 12, 2], [plainTree, -20, 46, 12, 4]]) };
  } });

/* ============================ the Olympic village at Kapyla, July 1952 (a general picture): pastel blocks, young trees, many flags ============================ */
export function buildVillage(root) {
  const g = new THREE.Group(); root.add(g); const k = mk(g), { box } = k, trees = [], flags = [];
  const base = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), solid(0xffffff, 1, { map: groundTex('grass', [70, 50], [110, 142, 82]) })); base.rotation.x = -Math.PI / 2; base.position.y = -0.02; base.receiveShadow = true; g.add(base);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(90, 5), solid(0xffffff, 1, { map: groundTex('gravel', [20, 2], [170, 160, 140]) })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, 2.5); g.add(path);
  const cols = [0xe9d8a6, 0xdfb7a0, 0xb7d0c4, 0xe6c6c0, 0xc9d6e6, 0xefe4c0];
  for (let i = 0; i < 6; i++) { const gp = new THREE.Group(); gp.position.set(-40 + i * 16, 0, -14); g.add(gp);
    const w = 13, h = 15, d = 8, b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat('plaster', { tint: cols[i % cols.length] })); b.geometry = worldUV(b.geometry, 2.6); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; gp.add(b);
    for (let f = 0; f < 4; f++) for (let c = -2; c <= 2; c++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), solid(0x2b3a46, 0.2)); win.position.set(c * 2.3, 2.6 + f * 3.3, d / 2 + 0.02); gp.add(win); const bal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.5), solid(0xf0ece0)); bal.position.set(c * 2.3, 1.9 + f * 3.3, d / 2 + 0.28); gp.add(bal); }
    k.wall(-40 + i * 16 - w / 2, -14 - d / 2, -40 + i * 16 + w / 2, -14 + d / 2); }
  const flagCols = [['#1f4a8a', '#f4f1ea'], ['#c8302f', '#f4f1ea'], ['#1b9a3a', '#fed100'], ['#2a2a2a', '#c8302f'], ['#f4f1ea', '#c8302f'], ['#2a5a9a', '#fed100']];
  for (let i = 0; i < 12; i++) { const [a, b] = flagCols[i % flagCols.length], f = flagCloth(a, b, 1.5); pole(g, -44 + i * 8, 8.5, 8, f); flags.push(f); }   /* many flags: 4,800 athletes from many countries (Olympics.com) */
  scatterTrees(g, [[plainTree, -34, 8, 3.4, 2], [plainTree, -18, 9, 3.2, 3], [plainTree, 0, 10, 3.6, 4], [plainTree, 16, 9, 3.2, 5], [plainTree, 34, 8, 3.5, 6], [plainTree, -6, -4, 3.4, 7]], trees);
  { const bd = new THREE.Group(); bd.position.set(-7, 0, 6.6); g.add(bd); box(0.1, 2.2, 0.1, -1.1, 1.1, 0, solid(0x5a4630), bd); box(0.1, 2.2, 0.1, 1.1, 1.1, 0, solid(0x5a4630), bd);
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 280; const x = cv.getContext('2d'); x.fillStyle = '#e9e1c8'; x.fillRect(0, 0, 400, 280); x.fillStyle = '#1b1b1b'; x.textAlign = 'center'; x.font = 'bold 30px Georgia, serif'; x.fillText('4 x 400 m RELAY', 200, 50); x.font = '26px Georgia, serif';
    ['1  Wint', '2  Laing', '3  McKenley', '4  Rhoden'].forEach((t, i) => x.fillText(t, 200, 110 + i * 40)); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); pl.position.set(0, 1.5, -0.06); pl.rotation.y = Math.PI; bd.add(pl);   /* the order of the relay: Wint, Laing, McKenley, Rhoden (Olympedia); a drawn sheet, not a real one */
    k.wall(-8.2, 6.4, -5.8, 6.8); }
  for (let i = 0; i < 5; i++) { const bk = new THREE.Group(); bk.position.set(14 + i * 1.2, 0, 4.2); g.add(bk); box(1.7, 0.05, 0.05, 0, 0.4, 0, solid(0x222222, 0.6), bk); const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 16), solid(0x222222)); w1.position.set(-0.55, 0.36, 0); bk.add(w1); const w2 = w1.clone(); w2.position.x = 0.55; bk.add(w2); }   /* bicycles leaning in a row */
  return finish(g, k.WALLS, { x0: -45, x1: 45, z0: -6, z1: 11 }, [-30, 4], { trees, flags });
}
