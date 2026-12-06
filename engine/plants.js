/* engine/plants.js: garden and roadside plants for every game, made from the engine's photographed leaves and bark (rule 10; owner, 29 November 2026:
   "more plants"). Each game kept its own copy of these, built from green balls on sticks; bamboo kept its balls even after the leaf pass.
     bamboo(seed)        a clump of a dozen culms, 6 to 11 m, arching outward, ringed at the nodes, long narrow leaves along their upper third
     hibiscus(seed)      a shrub about 1.4 m of leaves with red and pink flowers (five petals and a pale centre) set on the outside of the crown
     croton(seed)        a shrub about 1 m of leaves in the croton's yellows, reds and greens
     breadfruit(h, seed) the engine's broad tree, darker, with round green fruit hanging in the lower crown
     ackee(h, seed)      the engine's broad tree, smaller and lighter, with red pods in the leaves
     bougainvillea(len, seed)  a vine grown over the top of a garden wall, len metres long: green leaves on the coping, lobes hanging down the street
                         side, and clusters of magenta bracts (the papery "flowers") over them. Stand it on the wall top (y = 0 is the coping, +z the street side).
   Each returns a Group standing on y = 0. Leaves are one mesh in leafMat (it sways in the wind and takes the look's haze). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeTree, leafCrownGeo, leafMat, barkMat } from './flora.js';

const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const leafMesh = (geo, name) => { const m = new THREE.Mesh(geo, leafMat()); m.name = name; m.castShadow = true; m.userData.leaves = m.userData.floraPart = m.userData.veg = true; return m; };

export function bamboo(seed = 1) {
  const r = rngOf(seed * 97 + 3), g = new THREE.Group(); g.name = 'bamboo';
  const culmM = new THREE.MeshStandardMaterial({ color: 0x8ea64e, roughness: 0.6 }), nodeM = new THREE.MeshStandardMaterial({ color: 0x5f7a32, roughness: 0.8 }), clumps = [];
  for (let i = 0; i < 12; i++) {
    const h = 6 + r() * 5, a = r() * 6.283, d = r() * 0.6, lean = 0.12 + r() * 0.22, bx = Math.cos(a) * d, bz = Math.sin(a) * d, segs = 5;
    let px = bx, py = 0, pz = bz;
    for (let k = 0; k < segs; k++) {   /* each culm in five pieces, leaning further out as it rises */
      const t1 = (k + 1) / segs, out = lean * t1 * t1 * h, nx = bx + Math.cos(a) * out, nz = bz + Math.sin(a) * out, ny = h * t1 * (1 - 0.08 * t1);
      const len = Math.hypot(nx - px, ny - py, nz - pz), rad = 0.055 * (1 - 0.55 * k / segs);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.88, rad, len, 7), culmM); c.position.set((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx - px, ny - py, nz - pz).normalize()); g.add(c);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.12, rad * 1.12, 0.04, 7), nodeM); ring.position.set(nx, ny, nz); ring.quaternion.copy(c.quaternion); g.add(ring);
      if (k >= 2) clumps.push([nx, ny, nz, 0.8 + 0.25 * (k - 2), 0.75]);   /* leaves on the upper pieces */
      px = nx; py = ny; pz = nz;
    }
  }
  g.add(leafMesh(leafCrownGeo(clumps, { seed, tiles: 'long', tint: [0.86, 0.98, 0.62] }), 'bamboo leaves'));
  return g;
}

function flowers(g, r, n, rw, y0, y1, cols) {   /* five-petal flowers on the outside of a round crown */
  const petal = new THREE.CircleGeometry(0.05, 6); petal.scale(1, 1.7, 1); petal.translate(0, 0.06, 0);
  const mats = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, side: THREE.DoubleSide })), eye = new THREE.MeshStandardMaterial({ color: 0xf2e6a0, roughness: 0.6 });
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, y = y0 + r() * (y1 - y0), k = Math.sin(Math.PI * (y - y0) / (y1 - y0 || 1)), rr = rw * (0.55 + 0.4 * k), f = new THREE.Group();
    f.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); f.lookAt(Math.cos(a) * rr * 3, y + 0.4, Math.sin(a) * rr * 3);
    const m = mats[i % mats.length]; for (let p = 0; p < 5; p++) { const pm = new THREE.Mesh(petal, m); pm.rotation.z = p * 1.2566; f.add(pm); }
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), eye); c.position.z = 0.01; f.add(c); g.add(f);
  }
}
/* a shrub's stems: from a tight base on the ground, one woody stem into the middle of each leaf clump, and a short low shoot, so a bush stands on the ground */
let _shrubStem;
function shrubStems(g, list) {
  const m = _shrubStem || (_shrubStem = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 })), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const [x, y, z] of list) {
    a.set(x * 0.15, 0, z * 0.15); b.set(x * 0.8, y * 0.85, z * 0.8); const d = b.clone().sub(a), len = d.length();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, len, 5), m); st.position.copy(a).addScaledVector(d, 0.5); st.quaternion.setFromUnitVectors(up, d.normalize()); st.userData.floraPart = true; g.add(st);
  }
}
export function hibiscus(seed = 1) {
  const r = rngOf(seed * 131 + 7), g = new THREE.Group(); g.name = 'hibiscus';
  const list = []; for (let i = 0; i < 4; i++) list.push([(r() - 0.5) * 0.6, 0.42 + r() * 0.45, (r() - 0.5) * 0.6, 0.5 + r() * 0.15, 0.8]);
  g.add(leafMesh(leafCrownGeo(list, { seed, tint: [0.72, 0.9, 0.62] }), 'hibiscus leaves'));
  shrubStems(g, list);   /* woody stems from the ground into each clump: the leaves alone hung in the air (owner, 6 December 2026: "flowers floating in the air") */
  flowers(g, r, 9, 0.75, 0.35, 1.25, [0xd8202a, 0xe23a52, 0xf08aa0]);
  return g;
}
export function croton(seed = 1) {
  const r = rngOf(seed * 173 + 9), g = new THREE.Group(); g.name = 'croton';
  /* three clumps, each its own colour: the photographed leaf, tinted gold, red-bronze and green */
  for (const [tint, k] of [[[1.25, 1.0, 0.3], 0], [[1.15, 0.52, 0.28], 1], [[0.78, 0.98, 0.5], 2]]) {
    const a = k * 2.1 + r(), list = [[Math.cos(a) * 0.18, 0.5 + r() * 0.15, Math.sin(a) * 0.18, 0.42, 0.85]];
    g.add(leafMesh(leafCrownGeo(list, { seed: seed * 3 + k, tint }), 'croton leaves'));
    shrubStems(g, list);
  }
  return g;
}
export function breadfruit(h = 8, seed = 3) {
  const g = makeTree({ kind: 'broad', h, seed, tone: -0.06 }), r = rngOf(seed * 7 + 1), fm = new THREE.MeshStandardMaterial({ color: 0x8fa648, roughness: 0.8 });
  for (let i = 0; i < 8; i++) { const a = r() * 6.283, rr = h * (0.1 + r() * 0.16), f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), fm); f.position.set(Math.cos(a) * rr, h * (0.5 + r() * 0.1), Math.sin(a) * rr); f.scale.y = 1.15; g.add(f); }
  return g;
}
export function ackee(h = 6, seed = 5) {
  const g = makeTree({ kind: 'broad', h, seed, tone: 0.05 }), r = rngOf(seed * 11 + 2), pm = new THREE.MeshStandardMaterial({ color: 0xc8402a, roughness: 0.7 });
  for (let i = 0; i < 18; i++) { const a = r() * 6.283, rr = h * (0.2 + r() * 0.14), p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), pm); p.position.set(Math.cos(a) * rr, h * (0.52 + r() * 0.28), Math.sin(a) * rr); g.add(p); }
  return g;
}
void barkMat;

let _bract = null, _stem = null;
export function bougainvillea(len = 3, seed = 1) {
  const r = rngOf(seed * 977 + 3), g = new THREE.Group(); g.name = 'bougainvillea';
  const list = [], lobes = [];
  for (let x = -len / 2 + 0.3; x <= len / 2 - 0.2; x += 0.55 + r() * 0.2) {
    list.push([x, 0.22 + r() * 0.18, 0.02 + r() * 0.1, 0.42 + r() * 0.14, 0.7]);
    if (r() < 0.7) { const l = [x + (r() - 0.5) * 0.3, -0.3 - r() * 0.35, 0.32, 0.3 + r() * 0.1, 1.5]; list.push(l); lobes.push(l); }
  }
  g.add(leafMesh(leafCrownGeo(list, { seed, tint: [0.66, 0.86, 0.56] }), 'bougainvillea leaves'));
  /* bracts: three papery petals round a pale centre, in loose clusters on the outside of the leaves and down the hanging lobes */
  const q = new THREE.PlaneGeometry(0.06, 0.05), parts = [], cols = [[0.85, 0.12, 0.52], [0.9, 0.3, 0.62], [0.74, 0.08, 0.44]], tmp = new THREE.Object3D();
  const n = Math.round(len * 150);
  for (let i = 0; i < n; i++) {
    const L = list[(r() * list.length) | 0], a = r() * 6.283, b = (r() - 0.3) * 2.4, rad = L[3] * (0.85 + r() * 0.2), sq = L[4];
    const nx = Math.cos(b) * Math.cos(a), ny = Math.sin(b), nz = Math.cos(b) * Math.sin(a);
    if (nz < -0.5) continue;   /* none on the garden side where nobody sees them */
    const c = cols[(r() * 3) | 0];
    for (let k = 0; k < 3; k++) {
      const geo = q.clone(); tmp.position.set(L[0] + nx * rad + (r() - 0.5) * 0.06, L[1] + ny * rad * sq + (r() - 0.5) * 0.06, L[2] + nz * rad + (r() - 0.5) * 0.06);
      tmp.lookAt(tmp.position.x + nx, tmp.position.y + ny, tmp.position.z + nz); tmp.rotateZ(k * 2.09 + r()); tmp.rotateX(0.5); tmp.updateMatrix(); geo.applyMatrix4(tmp.matrix);
      const v = 0.85 + r() * 0.3, col = new Float32Array(geo.attributes.position.count * 3); for (let j = 0; j < col.length; j += 3) { col[j] = c[0] * v; col[j + 1] = c[1] * v; col[j + 2] = c[2] * v; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(geo);
    }
  }
  _bract = _bract || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, name: 'bougainvillea bracts' });
  if (parts.length) { const m = new THREE.Mesh(mergeGeometries(parts), _bract); m.name = 'bougainvillea bracts'; m.userData.floraPart = m.userData.veg = true; g.add(m); }
  /* the woody stems that carry it up from the garden side */
  for (let x = -len / 2 + 0.6; x < len / 2; x += 1.4 + r() * 0.6) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 5), _stem || (_stem = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 }))); st.position.set(x, 0.2, -0.1); st.rotation.x = 0.4; st.userData.floraPart = true; g.add(st); }
  return g;
}

/* ---------- wild flowers in the grass (rule 10; owner, 6 December 2026: "these flowers shape need to be changed as we had upgraded it") ----------
   Every game drew these as a thin cone with a faceted ball on top (an icosahedron in one colour), a copy in each game's detail.js. They are the engine's now.
     flowerField(parent, area, n, { seed, clear, colors, y, clumps, scale })
         n small plants scattered over area = [x0, z0, x1, z1] (clear = [[x0, z0, x1, z1], ...] left bare), in loose clumps of one colour, as wild flowers grow.
         Two kinds, built once and drawn as instanced meshes (four draw calls a field): a five-petal cup flower and a daisy. Each plant is a thin stem with
         a curve of its own, three pointed leaves with a pale mid-rib at its foot, petals that overlap and tilt up into a cup (or lie flat, for the daisy),
         and a yellow centre. Petals take the colour; leaves, stem and centre keep theirs. Returns the meshes (all userData.veg, noBatch).
     flowerBunch(seed, n)   a handful of cut flowers with their stems tied together, to lay or hold: the same two kinds, standing on y = 0, about 0.45 m tall. */
const WILD = {};
function accum() {
  const pos = [], col = [];
  return {
    pos, col,
    tri(a, b, c, ca, cb = ca, cc = ca) { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]); },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; },
  };
}
const lin = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const tmpV = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(), tmpC = new THREE.Color();
const at = (M, x, y, z) => { tmpV.set(x, y, z).applyMatrix4(M); return [tmpV.x, tmpV.y, tmpV.z]; };
function petal(acc, M, len, wid, c0, c1) {   /* a rounded petal in the local x, y plane, its foot on the origin, pointing up y (matrix M puts it in place) */
  const P = [[0, 0], [-wid * 0.5, len * 0.3], [-wid * 0.42, len * 0.76], [0, len], [wid * 0.42, len * 0.76], [wid * 0.5, len * 0.3]], V = P.map(([x, y]) => at(M, x, y, 0));
  const C = P.map(([, y]) => c0.map((v, i) => v + (c1[i] - v) * (y / len)));
  for (let i = 1; i < 5; i++) acc.tri(V[0], V[i], V[i + 1], C[0], C[i], C[i + 1]);
}
function blade(acc, M, len, wid, bend, edge, rib) {   /* a pointed leaf along local +x, rising then drooping, with a lighter mid-rib */
  const rows = 4, R = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, w = (wid / 2) * Math.sin(Math.PI * Math.pow(t, 0.75)), x = t * len, y = len * (0.55 * t - bend * t * t);
    R.push([at(M, x, y, -w), at(M, x, y + 0.003, 0), at(M, x, y, w)]);
  }
  for (let i = 0; i < rows; i++) for (const s of [0, 1]) { const a = R[i], b = R[i + 1]; acc.tri(a[s], a[s + 1], b[s], s ? rib : edge, s ? edge : rib, s ? rib : edge); acc.tri(a[s + 1], b[s + 1], b[s], s ? edge : rib, s ? edge : rib, s ? rib : edge); }
}
function wildKind(kind) {
  if (WILD[kind]) return WILD[kind];
  const leafy = accum(), petals = accum();
  const h = kind === 'daisy' ? 0.27 : 0.3, green = lin(0x4f8238, 1.25), pale = lin(0x8cb45c, 1.2), stemC = lin(0x5a8a3a, 1.2);
  /* the stem: a three-sided blade of grass that bows a little, thinner toward the head */
  const sx = (y) => 0.02 * Math.sin(Math.PI * y / h);
  for (let i = 0; i < 4; i++) {
    const y0 = h * i / 4, y1 = h * (i + 1) / 4, r0 = 0.0075 * (1 - 0.45 * i / 4), r1 = 0.0075 * (1 - 0.45 * (i + 1) / 4);
    const ring = (y, rad) => [0, 1, 2].map((k) => [sx(y) + Math.cos(k * 2.094) * rad, y, Math.sin(k * 2.094) * rad]);
    const A = ring(y0, r0), B = ring(y1, r1);
    for (let k = 0; k < 3; k++) { const k2 = (k + 1) % 3; leafy.tri(A[k], B[k], B[k2], stemC); leafy.tri(A[k], B[k2], A[k2], stemC); }
  }
  /* three leaves low on the stem, leaving it at different heights and sides */
  [[0.012, 0.3, 0.13, 0.05, 0.7], [0.045, 2.5, 0.11, 0.045, 0.8], [0.09, 4.4, 0.085, 0.036, 0.9]].forEach(([y, az, len, wid, bend]) => {
    tmpM.makeRotationY(az).setPosition(sx(y), y, 0); blade(leafy, tmpM.clone(), len, wid, bend, green, pale);
  });
  /* the head, at the top of the stem */
  const top = [sx(h), h, 0];
  if (kind === 'daisy') {
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; tmpM.makeRotationY(-a).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.2)).setPosition(top[0], top[1], top[2]); petal(petals, tmpM.clone(), 0.062, 0.026, [0.78, 0.78, 0.78], [1, 1, 1]); }
  } else {
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; tmpM.makeRotationY(-a).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.62)).setPosition(top[0], top[1], top[2]); petal(petals, tmpM.clone(), 0.06, 0.06, [0.7, 0.7, 0.7], [1, 1, 1]); }
  }
  /* the centre: a small raised disc in the middle of the petals, yellow, kept with the leaves so it is not tinted */
  const eyeC = kind === 'daisy' ? lin(0xe8b62a, 1.3) : lin(0xf2d86a, 1.3), er = kind === 'daisy' ? 0.02 : 0.014, ey = top[1] + (kind === 'daisy' ? 0.006 : 0.004);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, b = (i + 1) / 6 * 6.2832; leafy.tri([top[0], ey + 0.004, top[2]], [top[0] + Math.cos(a) * er, ey, top[2] + Math.sin(a) * er], [top[0] + Math.cos(b) * er, ey, top[2] + Math.sin(b) * er], eyeC); }
  return (WILD[kind] = { leafy: leafy.geo(), petals: petals.geo(), h });
}
let _wildLeafM, _wildPetalM;
const wildMats = () => ({
  leafy: _wildLeafM || (_wildLeafM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, name: 'wild flower leaves' })),
  petals: _wildPetalM || (_wildPetalM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, name: 'wild flower petals' })),
});
const WILD_COLORS = [0xe8505b, 0xf5c542, 0xffffff, 0xe27ad8, 0xff8a3a];
const inBox = (x, z, boxes) => boxes.some((c) => x > c[0] && x < c[2] && z > c[1] && z < c[3]);
export function flowerField(parent, area, n, { seed = 2, clear = [], colors = WILD_COLORS, y = 0, clumps = true, scale = 1 } = {}) {
  const r = rngOf(seed * 61 + 5), kinds = ['cup', 'daisy'], list = [[], []];
  const centres = []; const per = clumps ? 5 : 1, nc = Math.max(1, Math.ceil(n / per));
  for (let tries = 0; centres.length < nc && tries < nc * 30; tries++) { const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]); if (!inBox(x, z, clear)) centres.push({ x, z, col: colors[(r() * colors.length) | 0], kind: r() < 0.5 ? 0 : 1 }); }
  for (let k = 0, tries = 0; k < n && centres.length && tries++ < n * 8;) {
    const c = centres[(r() * centres.length) | 0], a = r() * 6.2832, d = clumps ? Math.sqrt(r()) * 0.4 : 0, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
    if (inBox(x, z, clear) || x < area[0] || x > area[2] || z < area[1] || z > area[3]) continue;
    list[c.kind].push({ x, z, col: r() < 0.75 ? c.col : colors[(r() * colors.length) | 0], s: scale * (0.75 + r() * 0.7), w: 0.85 + r() * 0.35, yaw: r() * 6.2832, lx: (r() - 0.5) * 0.3, lz: (r() - 0.5) * 0.3 }); k++;
  }
  const M = wildMats(), out = [];
  kinds.forEach((kind, ki) => {
    const L = list[ki]; if (!L.length) return; const G = wildKind(kind), tint = new THREE.InstancedMesh(G.petals, M.petals, L.length), leafy = new THREE.InstancedMesh(G.leafy, M.leafy, L.length);
    L.forEach((p, i) => { tmpM.compose(tmpV.set(p.x, y, p.z), tmpQ.setFromEuler(tmpE.set(p.lx, p.yaw, p.lz, 'YXZ')), tmpS.set(p.s * p.w, p.s, p.s * p.w)); leafy.setMatrixAt(i, tmpM); tint.setMatrixAt(i, tmpM); tint.setColorAt(i, tmpC.set(p.col)); });
    for (const o of [leafy, tint]) { o.name = 'wild flowers ' + kind; o.userData.noBatch = true; o.userData.veg = true; o.userData.decorInst = true; o.frustumCulled = false; parent.add(o); out.push(o); }
  });
  return out;
}
/* a handful of cut flowers, stems tied with grass, standing on y = 0: for a bunch to leave at a memorial or carry */
export function flowerBunch(seed = 1, n = 7, colors = WILD_COLORS) {
  const r = rngOf(seed * 37 + 11), g = new THREE.Group(), M = wildMats(); g.name = 'flower bunch';
  const per = [[], []]; for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = 0.02 + r() * 0.07, lean = 0.25 + r() * 0.5; per[i % 2].push({ x: Math.cos(a) * d * 0.4, z: Math.sin(a) * d * 0.4, a, lean, col: colors[(r() * colors.length) | 0], s: 1.15 + r() * 0.35 }); }
  ['cup', 'daisy'].forEach((kind, ki) => {
    const L = per[ki]; if (!L.length) return; const G = wildKind(kind), tint = new THREE.InstancedMesh(G.petals, M.petals, L.length), leafy = new THREE.InstancedMesh(G.leafy, M.leafy, L.length);
    L.forEach((p, i) => { tmpM.compose(tmpV.set(p.x, 0.05, p.z), tmpQ.setFromEuler(tmpE.set(Math.sin(p.a) * p.lean * 0.6, p.a, -Math.cos(p.a) * p.lean * 0.6, 'YXZ')), tmpS.setScalar(p.s)); leafy.setMatrixAt(i, tmpM); tint.setMatrixAt(i, tmpM); tint.setColorAt(i, tmpC.set(p.col)); });
    for (const o of [leafy, tint]) { o.userData.noBatch = true; o.userData.veg = true; o.frustumCulled = false; g.add(o); }
  });
  return g;
}
