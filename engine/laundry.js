/* engine/laundry.js: washing that looks like washing (owner, 30 November 2026: "if these are clothes, they need to look so.. or if they are towels.. give them some definition";
   the Back-o-Wall lines and the balcony rails had flat coloured slabs). One shared builder, so every game's washing is the same kind of thing.

     garment(kind, colour, seed)   a Group hanging from its top edge (the origin is the middle of the line it hangs on): the cloth, with its two pegs.
                                   kind: 'shirt' | 'trousers' | 'dress' | 'towel' | 'sheet'
     hangLine(parent, { x, y, z, length, along = 'x', seed, colours, kinds, gap })
                                   garments side by side along a rope at height y, from x (or z) for `length`; returns how many were hung
     clothesLine(parent, { x, z, length, along = 'x', height = 2.05, sag = 0.12, wires = 3, bar = 0.9, seed, hang = [0, 2], kinds, colours, wood = false })
                                   a Jamaican yard line (owner, 3 December 2026: "our clothes lines are usual metal T and wire", "the line should have a little
                                   bend in it"): a galvanised pipe T-post at each end set in the ground, `wires` wires strung between the crossbars, each sagging
                                   `sag` metres at the middle, and washing pegged along the wires named in `hang` (it follows the sag). x, z is the first post;
                                   the line runs `length` metres along x or z. Returns { group, posts: [[x, z], [x, z]], cloths: [garment groups], wireY(u, w) }.
                                   Use this, not a box rope on two sticks, for every washing line.
     laidGarment(kind, colour, seed, { on, x, z, ry, scale, lift })
                                   a garment spread out to dry on a rock, a bush or a wall top (no pegs): the cloth settles onto `on` (an Object3D, in world space)
                                   wherever it lies over it, and droops down over its edge where it runs off (owner, 17 December 2026, Golden Table: "the clothes
                                   on the rock needs to be fixed": line garments laid flat floated over the round rock with their pegs on). Returns the mesh.
     washBasin({ r, h, colour })   an open washing pan with a little soapy water in it
     bundle(colour, seed)          a bundle of clothes tied up in a cloth, with its knot, for a handcart or a doorway (origin on the ground under it)
     LAUNDRY_COLOURS               the cloth colours, as hex numbers

   The cloth is a thin, double-sided sheet cut to the garment's outline (sleeves, legs, straps, a neck) with a few soft folds in it, woven-cloth lines, and the details that
   say what it is: a collar, buttons and a check on a shirt, a belt and a fly on trousers, spots and a waist on a dress, coloured end bands and a fringe on a towel, a stitched
   hem on a sheet. It casts no shadow of its own (a cut-out sheet would cast a rectangle). */
import * as THREE from 'three';
import { smoothRocks } from './rocks.js';

export const LAUNDRY_COLOURS = [0xd04a3a, 0x3a6ac0, 0xf0ece0, 0xe0c030, 0x4a9a5a, 0xe08ab0];
const D = {   /* size in metres (w, h), outline in 0..1 of that box (top left origin), and where the pegs hold it */
  shirt: { w: 0.62, h: 0.7, pegs: [0.3, 0.7], poly: [[0.38, 0], [0.5, 0.09], [0.62, 0], [0.74, 0], [0.97, 0.14], [1, 0.4], [0.86, 0.43], [0.79, 0.2], [0.79, 1], [0.21, 1], [0.21, 0.2], [0.14, 0.43], [0, 0.4], [0.03, 0.14], [0.26, 0]] },
  trousers: { w: 0.36, h: 0.78, pegs: [0.1, 0.9], poly: [[0, 0], [1, 0], [0.96, 1], [0.56, 1], [0.5, 0.3], [0.44, 1], [0.04, 1]] },
  dress: { w: 0.5, h: 0.85, pegs: [0.3, 0.7], poly: [[0.25, 0], [0.35, 0], [0.4, 0.12], [0.6, 0.12], [0.65, 0], [0.75, 0], [0.72, 0.28], [1, 1], [0, 1], [0.28, 0.28]] },
  towel: { w: 0.42, h: 0.8, pegs: [0.2, 0.8], poly: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  sheet: { w: 0.95, h: 0.8, pegs: [0.1, 0.9], poly: [[0, 0], [1, 0], [1, 1], [0, 1]] },
};
const rngOf = (s) => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const rgb = (col, f = 1, a = 1) => `rgba(${Math.min(255, Math.round(col.r * 255 * f))},${Math.min(255, Math.round(col.g * 255 * f))},${Math.min(255, Math.round(col.b * 255 * f))},${a})`;
const cache = new Map();
let pegGeo = null, pegMat = null;

function paint(kind, colour, cut) {   /* the cloth's picture: weave, folds, and what makes it this garment */
  const W = 96, H = 128, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), col = new THREE.Color(colour), pale = col.r + col.g + col.b > 2.1;
  if (cut) { c.beginPath(); D[kind].poly.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.save(); c.clip(); }
  c.fillStyle = rgb(col, kind === 'trousers' ? 0.55 : 1); c.fillRect(0, 0, W, H);
  const dark = rgb(col, kind === 'trousers' ? 0.3 : 0.55), light = pale ? 'rgba(255,255,255,0.9)' : rgb(col, 1.5);
  if (kind === 'shirt' || kind === 'bundle') {   /* a check */
    c.fillStyle = rgb(col, 0.62, 0.55); for (let x = 6; x < W; x += 24) c.fillRect(x, 0, 8, H); for (let y = 8; y < H; y += 24) c.fillRect(0, y, W, 8);
    c.fillStyle = rgb(col, 1.35, 0.35); for (let x = 18; x < W; x += 24) c.fillRect(x, 0, 2, H);
  }
  if (kind === 'dress') { c.fillStyle = pale ? rgb(col, 0.6, 0.6) : 'rgba(255,248,230,0.8)'; for (let y = 6; y < H; y += 14) for (let x = (y / 14) % 2 ? 4 : 11; x < W; x += 14) { c.beginPath(); c.arc(x, y, 2.6, 0, 6.283); c.fill(); } c.fillStyle = dark; c.fillRect(0, 0.28 * H, W, 4); }
  for (let y = 0; y < H; y += 2) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, y, W, 1); }                 /* woven cloth: fine threads both ways */
  for (let x = 0; x < W; x += 2) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x, 0, 1, H); }
  const g = c.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.12)'); c.fillStyle = g; c.fillRect(0, 0, W, H);   /* soft folds */
  if (kind === 'towel') {
    c.fillStyle = pale ? rgb(new THREE.Color(0x3a6ac0)) : 'rgba(250,246,236,0.95)'; c.fillRect(0, 0.78 * H, W, 7); c.fillRect(0, 0.88 * H, W, 3); c.fillRect(0, 0.07 * H, W, 4);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1; for (let x = 2; x < W; x += 4) { c.beginPath(); c.moveTo(x, H - 7); c.lineTo(x, H); c.stroke(); }   /* the fringe */
  }
  if (kind === 'sheet') { c.strokeStyle = dark; c.setLineDash([4, 3]); c.lineWidth = 1; c.strokeRect(5, 5, W - 10, H - 10); c.setLineDash([]); }   /* a stitched hem */
  if (kind === 'shirt') {
    c.fillStyle = light; c.beginPath(); c.moveTo(0.36 * W, 0); c.lineTo(0.5 * W, 0.12 * H); c.lineTo(0.64 * W, 0); c.lineTo(0.58 * W, 0); c.lineTo(0.5 * W, 0.07 * H); c.lineTo(0.42 * W, 0); c.fill();   /* the collar */
    c.fillStyle = 'rgba(255,255,255,0.95)'; for (let y = 0.2 * H; y < 0.95 * H; y += 16) { c.beginPath(); c.arc(0.5 * W, y, 2, 0, 6.283); c.fill(); }   /* buttons */
    c.strokeStyle = dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0.5 * W, 0.1 * H); c.lineTo(0.5 * W, H); c.stroke();
    c.fillStyle = dark; c.fillRect(0.21 * W, 0.94 * H, 0.58 * W, 3);
    c.beginPath(); c.moveTo(0.21 * W, 0.2 * H); c.lineTo(0.14 * W, 0.43 * H); c.moveTo(0.79 * W, 0.2 * H); c.lineTo(0.86 * W, 0.43 * H); c.stroke();   /* the seams at the arms */
  }
  if (kind === 'trousers') {
    c.fillStyle = 'rgba(20,16,12,0.85)'; c.fillRect(0, 0, W, 0.07 * H); c.fillStyle = 'rgba(210,190,140,0.9)'; c.fillRect(0.46 * W, 0, 0.08 * W, 0.07 * H);   /* the waistband and its buckle */
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0.5 * W, 0.07 * H); c.lineTo(0.5 * W, 0.3 * H); c.moveTo(0.25 * W, 0.07 * H); c.lineTo(0.27 * W, H); c.moveTo(0.75 * W, 0.07 * H); c.lineTo(0.73 * W, H); c.stroke();   /* the fly and the creases */
  }
  if (kind === 'bundle') { c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 20 + i * 24); c.quadraticCurveTo(W / 2, 40 + i * 24, W, 20 + i * 24); c.stroke(); } }
  if (cut) { c.restore(); c.strokeStyle = rgb(col, 0.45, 0.8); c.lineWidth = 1.2; c.beginPath(); D[kind].poly.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.stroke(); }   /* the hem all round */
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* thin cloth lets the sun through: the side of a hanging shirt or sheet turned away from the sun still shows its colour, more softly (owner,
   14 December 2026: "all the clothes on the line look the same", every colour gone dark brown with the sun behind the line). Only real light
   does this, so nothing glows at night. One shader for every laundry cloth in every game. */
const THROUGH = 0.6;
/* the shader change on its own, for a game that gives the cloth a shader of its own as well (call it inside that onBeforeCompile) */
export function thinClothShader(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', THIN_CHUNK()); }
let thinChunk = null;
const THIN_CHUNK = () => thinChunk || (thinChunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  `float dotNL = max( saturate( dot( geometryNormal, directLight.direction ) ), ${THROUGH.toFixed(2)} * saturate( - dot( geometryNormal, directLight.direction ) ) );`));
function thinCloth(m) {
  m.onBeforeCompile = thinClothShader;
  m.customProgramCacheKey = () => 'thinCloth';
  m.userData.thinCloth = true;
  return m;
}
function material(kind, colour, cut = true) {
  const key = kind + ':' + colour + ':' + cut; let m = cache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: paint(kind, colour, cut), roughness: 0.95, side: cut ? THREE.DoubleSide : THREE.FrontSide, alphaTest: cut ? 0.5 : 0 }); if (cut) thinCloth(m); cache.set(key, m); }
  return m;
}

export function garment(kind = 'shirt', colour = LAUNDRY_COLOURS[0], seed = 1) {
  const d = D[kind] || D.towel, r = rngOf(seed * 7919 + kind.length), g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(d.w, d.h, 10, 12), p = geo.attributes.position, folds = 2 + r() * 2, ph = r() * 6.283, amp = 0.018 + r() * 0.02;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (d.h / 2 - y) / d.h; p.setZ(i, Math.sin(x / d.w * 6.283 * folds / 2 + ph) * amp * (0.25 + 0.75 * k)); }   /* folds that grow towards the hem, none at the pegs */
  geo.translate(0, -d.h / 2, 0); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material(kind, colour)); m.userData.noAudit = true; m.userData.laundry = kind; m.userData.noReceive = true; m.castShadow = true;   /* throws a shadow, takes none (engine/sunshadow.js) */ g.add(m);
  if (!pegGeo) { pegGeo = new THREE.BoxGeometry(0.032, 0.1, 0.045); pegMat = new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.8 }); }
  for (const u of d.pegs) { const pg = new THREE.Mesh(pegGeo, pegMat); pg.position.set((u - 0.5) * d.w, -0.01, 0); pg.userData.noAudit = true; g.add(pg); }
  g.rotation.set(0, (r() - 0.5) * 0.18, (r() - 0.5) * 0.06); g.userData.size = [d.w, d.h];
  return g;
}

const MIX = ['shirt', 'towel', 'trousers', 'dress', 'shirt', 'sheet', 'towel'];
export function hangLine(parent, { x = 0, y = 2, z = 0, length = 4, along = 'x', seed = 1, colours = LAUNDRY_COLOURS, kinds = MIX, gap = 0.12, sag = 0, span = length, from = 0 } = {}) {   /* sag: the wire dips sag metres at the middle of a span of `span` metres; the first garment is `from` metres along it */
  const r = rngOf(seed); let at = 0, n = 0, i = 0;
  while (true) {
    const kind = kinds[(i + Math.floor(r() * kinds.length)) % kinds.length], w = D[kind].w;
    if (at + w > length + 0.001) break;
    const colour = kind === 'sheet' ? [0xf4f2ec, 0xc9dceb, 0xefd3d0, 0xe8dcc0, 0xd6e6c8][(i + seed) % 5] : colours[(i * 5 + Math.floor(r() * colours.length)) % colours.length];   /* a sheet is pale */
    const g = garment(kind, colour, seed * 31 + i);
    const s = at + w / 2, u = (from + s) / span, dy = sag ? -4 * sag * u * (1 - u) : 0;
    g.position.set(along === 'x' ? x + s : x, y + dy, along === 'x' ? z : z + s); if (along === 'z') g.rotation.y += Math.PI / 2;
    if (sag) g.rotateZ(-4 * sag * (1 - 2 * u) / span * (along === 'z' ? -1 : 1) * 0.8);   /* a peg on a sloping wire tips the cloth a little with it */
    parent.add(g); at += w + gap + r() * 0.1; n++; i++;
  }
  return n;
}

let METAL = null;
export function clothesLine(parent, { x = 0, z = 0, length = 5, along = 'x', height = 2.05, sag = 0.12, wires = 3, bar = 0.9, seed = 1, hang = [0, 2], kinds = MIX, colours = LAUNDRY_COLOURS, wood = false } = {}) {
  if (!METAL) METAL = { pipe: new THREE.MeshStandardMaterial({ color: 0x8e9498, roughness: 0.5, metalness: 0.55 }), wire: new THREE.MeshStandardMaterial({ color: 0xb4b8ba, roughness: 0.45, metalness: 0.6 }) };
  const g = new THREE.Group(); parent.add(g);
  const AX = along === 'x', at = (s, o, y) => (AX ? new THREE.Vector3(x + s, y, z + o) : new THREE.Vector3(x + o, y, z + s));
  const posts = [], WD = wood ? new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 0.95 }) : null;   /* wood: forked wooden posts, for a period before galvanised pipe was common (Bog Walk, 1904) */
  for (const s of [0, length]) {   /* a pipe post (about 5 cm) set in a small concrete foot, a crossbar of the same pipe welded across its top */
    const p = at(s, 0, 0); posts.push([p.x, p.z]);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, height + 0.04, 10), WD || METAL.pipe); post.position.set(p.x, (height + 0.04) / 2, p.z); g.add(post);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xa8a297, roughness: 0.95 })); foot.position.set(p.x, 0.03, p.z); g.add(foot);
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bar, 10), WD || METAL.pipe); cross.position.set(p.x, height, p.z); cross.rotation.set(AX ? Math.PI / 2 : 0, 0, AX ? 0 : Math.PI / 2); g.add(cross);
    for (const e of [-bar / 2, bar / 2]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), METAL.pipe); cap.position.copy(at(s, e, height)); g.add(cap); }
  }
  const offs = wires === 1 ? [0] : Array.from({ length: wires }, (_, w) => -bar / 2 + 0.06 + (bar - 0.12) * w / (wires - 1));
  const wireY = (u, w = 0) => height + 0.02 - 4 * sag * u * (1 - u) * (1 + 0.06 * w);   /* each wire hangs a touch differently */
  offs.forEach((o, w) => {   /* each wire: a thin tube along its own curve, tied on at each crossbar */
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(at(u * length, o, wireY(u, w))); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.0045, 5), METAL.wire); g.add(tube);
  });
  const cloths = [];
  hang.forEach((w, k) => {
    if (w >= offs.length) return; const before = g.children.length, sg = sag * (1 + 0.06 * w), o = offs[w];
    hangLine(g, { x: AX ? x + 0.25 : x + o, y: height - 0.01, z: AX ? z + o : z + 0.25, length: length - 0.5, along, seed: seed + k * 17, sag: sg, span: length, from: 0.25, kinds, colours });
    cloths.push(...g.children.slice(before));
  });
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { group: g, posts, cloths, wireY };
}

export function bundle(colour = LAUNDRY_COLOURS[0], seed = 3) {   /* clothes tied up in a cloth: a round heap with its corners knotted on top */
  const r = rngOf(seed), g = new THREE.Group(), mat = material('bundle', colour, false);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), mat); body.scale.set(1.15, 0.78, 0.95); body.position.y = 0.22; g.add(body);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat); knot.scale.set(1, 0.8, 1); knot.position.y = 0.48; g.add(knot);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), mat); ear.position.set(s * 0.07, 0.56, 0); ear.rotation.z = -s * (0.7 + r() * 0.3); g.add(ear); }   /* the two tied corners */
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 14), new THREE.MeshStandardMaterial({ color: 0x3a2c20, roughness: 0.9 })); band.rotation.x = Math.PI / 2; band.position.y = 0.45; g.add(band);   /* the string round the knot */
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* a tin trunk, the kind a family moves with: body, domed lid, two bands, corner caps, a clasp and a handle (origin on the ground, about 72 cm long) */
export function tinTrunk() {
  const M = (c, r, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), g = new THREE.Group(), tin = M(0x4f6272, 0.55, 0.35), band = M(0x2d3640, 0.6, 0.5), brass = M(0xc9a24a, 0.4, 0.7);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.44), tin); tb.position.y = 0.17; g.add(tb);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.72, 14, 1, false, 0, Math.PI), tin); lid.rotation.z = Math.PI / 2; lid.position.y = 0.34; g.add(lid);
  for (const x of [-0.26, 0.26]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.46), band); b.position.set(x, 0.18, 0); g.add(b); const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 14, 1, false, 0, Math.PI), band); bl.rotation.z = Math.PI / 2; bl.position.set(x, 0.34, 0); g.add(bl); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const cap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), brass); cap.position.set(sx * 0.35, 0.03, sz * 0.2); g.add(cap); }
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), brass); clasp.position.set(0, 0.3, 0.23); g.add(clasp);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), brass); handle.position.set(0.37, 0.2, 0); handle.rotation.y = Math.PI / 2; g.add(handle);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* a garment spread out on something to dry: see the list at the top. Every vertex is dropped straight down onto `on`; one that misses it is found
   from the nearest point that does lie on it, and droops below that, more the further it hangs out, never under the ground (y = 0.01). */
export function laidGarment(kind = 'shirt', colour = LAUNDRY_COLOURS[0], seed = 1, { on, x = 0, z = 0, ry = 0, scale = 1, lift = 0.008 } = {}) {
  const d = D[kind] || D.towel, r = rngOf(seed * 7919 + kind.length);
  const geo = new THREE.PlaneGeometry(d.w, d.h, 18, 22); geo.rotateX(-Math.PI / 2); geo.scale(scale, 1, scale); geo.rotateY(ry + (r() - 0.5) * 0.2); geo.translate(x, 0, z);
  const p = geo.attributes.position, ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), hit = new Array(p.count).fill(null);
  if (on) { smoothRocks(on); on.updateMatrixWorld(true); }   /* a rock takes its final, rounded shape first (engine/rocks.js, which engine/batch.js would give it later), so the cloth lies on the stone that is drawn, not inside it */
  for (let i = 0; i < p.count; i++) { o.set(p.getX(i), 50, p.getZ(i)); ray.set(o, down); const h = on ? ray.intersectObject(on, true)[0] : null; if (h) hit[i] = h.point.y + lift; }
  for (let i = 0; i < p.count; i++) {
    if (hit[i] !== null) { p.setY(i, hit[i] + Math.sin(p.getX(i) * 9 + p.getZ(i) * 7 + seed) * 0.004); continue; }   /* a few soft rumples */
    let best = 1e9, by = 0.01; for (let j = 0; j < p.count; j++) if (hit[j] !== null) { const dd = Math.hypot(p.getX(i) - p.getX(j), p.getZ(i) - p.getZ(j)); if (dd < best) { best = dd; by = hit[j]; } }
    p.setY(i, Math.max(0.01, by - best * 1.6));   /* hangs down over the edge */
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material(kind, colour)); m.userData.noAudit = true; m.userData.laundry = kind; m.userData.rests = true; m.userData.noReceive = true; m.userData.noBatch = true;   /* kept whole, so it is still found by its kind */
  return m;
}

/* washBasin({ r, h, colour, water }): an open washing pan of tin or enamel, hollow, with a rolled rim, a flat floor and a little soapy water in it
   (owner, 17 December 2026, of The Golden Table's washing rock: "the pan also reads as solid": it had been a closed cylinder). One group, the
   water marked to rest in it. */
export function washBasin({ r = 0.3, h = 0.16, colour = 0x9aa4a6, water = 0x9fb4ae } = {}) {
  const g = new THREE.Group(), t = 0.012, b = r * 0.68;
  const prof = [[0, 0], [b, 0], [r - t * 0.3, h - t], [r + t, h], [r + t, h + t * 1.2], [r - t, h + t * 0.6], [b - t, t], [0, t]].map(([x, y]) => new THREE.Vector2(x, y));
  const tin = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.45, metalness: 0.55, side: THREE.DoubleSide }));
  tin.castShadow = true; g.add(tin);
  const wy = h * 0.55, wr = b + (r - b) * (wy / h) - t * 1.2;
  const w = new THREE.Mesh(new THREE.CircleGeometry(wr, 28), new THREE.MeshStandardMaterial({ color: water, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }));
  w.rotation.x = -Math.PI / 2; w.position.y = wy; w.userData.rests = true; g.add(w);
  const suds = new THREE.Mesh(new THREE.CircleGeometry(wr * 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xf2f1ea, roughness: 0.9, transparent: true, opacity: 0.7 }));
  suds.rotation.x = -Math.PI / 2; suds.position.set(wr * 0.25, wy + 0.004, -wr * 0.15); suds.userData.rests = true; g.add(suds);
  return g;
}
