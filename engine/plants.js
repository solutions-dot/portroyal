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
export function hibiscus(seed = 1) {
  const r = rngOf(seed * 131 + 7), g = new THREE.Group(); g.name = 'hibiscus';
  const list = []; for (let i = 0; i < 4; i++) list.push([(r() - 0.5) * 0.6, 0.55 + r() * 0.5, (r() - 0.5) * 0.6, 0.5 + r() * 0.15, 0.8]);
  g.add(leafMesh(leafCrownGeo(list, { seed, tint: [0.72, 0.9, 0.62] }), 'hibiscus leaves'));
  flowers(g, r, 9, 0.75, 0.35, 1.25, [0xd8202a, 0xe23a52, 0xf08aa0]);
  return g;
}
export function croton(seed = 1) {
  const r = rngOf(seed * 173 + 9), g = new THREE.Group(); g.name = 'croton';
  /* three clumps, each its own colour: the photographed leaf, tinted gold, red-bronze and green */
  for (const [tint, k] of [[[1.25, 1.0, 0.3], 0], [[1.15, 0.52, 0.28], 1], [[0.78, 0.98, 0.5], 2]]) {
    const a = k * 2.1 + r(), list = [[Math.cos(a) * 0.18, 0.5 + r() * 0.15, Math.sin(a) * 0.18, 0.42, 0.85]];
    g.add(leafMesh(leafCrownGeo(list, { seed: seed * 3 + k, tint }), 'croton leaves'));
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
