/* engine/landscape.js: real land for any game (owner, 9 December 2026, of Kemp's Hill: "we need rich backgrounds and nice scenery that dont look like recycled versions of the previous").
   A place used to be a flat plane with a ring of copied hills. This gives any game land that rises and falls, with colour that changes across it, a road or river that follows it,
   and woods of the engine's own trees drawn by instancing.

     const L = landscape(parent, { x0, z0, x1, z1, cell, h, color, map })
        h(x, z)           the height of the ground at that point (your own function: flat where people walk, rolling beyond)
        color(x, z, y)    [r, g, b] multipliers for the ground picture at that point (1 leaves it as it is), so the land changes colour: red soil, straw, wood, sand, a river
        map               a ground texture (engine/ground.js groundTex), repeated over the whole mesh: set its repeat to size / tile
        returns the mesh; mesh.userData.h is h
     ribbon(parent, h, points, width, material, { lift, step })    a road, path or stream laid on the land, following h
     plantTrees(parent, { kind, h, seed, spots, tint, name, shadow, far })   the engine's trees (engine/flora.js treeParts) drawn at every spot, many for the cost of a few
     spotsOn(n, area, seed, ok)   up to n places { x, y, z, s, ry, k } in area [x0, z0, x1, z1] where ok(x, z, r) is true
     sm(a, b, v)       a smooth step from 0 (v <= a) to 1 (v >= b) */
import * as THREE from 'three';
import { treeParts, leafMat, barkMat } from './flora.js';
import { instanceForest } from './forest.js';

export const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function rngOf(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296); }

export function landscape(parent, { x0, z0, x1, z1, cell = 3, h, color = () => [1, 1, 1], map = null, name = 'terrain', rough = 1 } = {}) {
  const nx = Math.max(2, Math.ceil((x1 - x0) / cell)), nz = Math.max(2, Math.ceil((z1 - z0) / cell));
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx, z = p.getZ(i) + cz, y = h(x, z), c = color(x, z, y);
    p.setXYZ(i, x, y, z);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: rough, metalness: 0 }));
  m.name = name;
  m.receiveShadow = true;
  m.userData.noBatch = true;
  m.userData.h = h;
  parent.add(m);
  return m;
}

/* a strip along a list of [x, z] points, laid on the land: width metres across, a texture along it */
export function ribbon(parent, h, points, width, material, { lift = 0.03, step = 2, name = 'terrain', uvLen = 6 } = {}) {
  const pts = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  pts.push(points[points.length - 1]);
  const pos = [], uv = [], idx = [];
  let run = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    if (i) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    for (const s of [-1, 1]) {
      const x = pts[i][0] - dz * s * width / 2, z = pts[i][1] + dx * s * width / 2;
      pos.push(x, h(x, z) + lift, z);
      uv.push(s < 0 ? 0 : 1, run / uvLen);
    }
    if (i < pts.length - 1) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material);
  m.name = name;
  m.receiveShadow = true;
  m.userData.noBatch = true;
  m.renderOrder = 1;
  parent.add(m);
  return m;
}

export function spotsOn(n, area, seed, ok = () => true, { smin = 0.75, smax = 1.35, tries = 14, h = () => 0 } = {}) {
  const r = rngOf(seed), out = [];
  let t = 0;
  while (out.length < n && t++ < n * tries) {
    const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]);
    if (!ok(x, z)) continue;
    out.push({ x, y: h(x, z), z, s: smin + r() * (smax - smin), ry: r() * 6.283, k: r() });
  }
  return out;
}

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3();
/* the engine's trees at every spot: a wood shape and a leaf shape each, a lighter tree from `far` metres on, drawn in patches that are skipped when out of view */
export function plantTrees(parent, { kind = 'broad', h = 7, seed = 1, spots = [], tint = null, name = '', shadow = true, far = 45, cell = 70, sink = 0.15, vary = 0.14, cards = 1, opts = {} } = {}) {
  if (!spots.length) return [];
  const P = treeParts({ kind, h, seed, cards, ...opts }), L = kind === 'bush' || kind === 'palm' ? P : treeParts({ kind, h, seed, cards: 0.3, lite: true, ...opts }), nm = name || kind, out = [];
  const place = (v) => (p, M, C) => {
    M.compose(V.set(p.x, p.y - sink * p.s, p.z), Q.setFromEuler(E.set(0, p.ry, 0)), S.set(p.s, p.s * (0.9 + p.k * 0.25), p.s));
    C.set(tint || 0xffffff).offsetHSL((p.k - 0.5) * 0.05, 0, (p.k - 0.5) * v * 2);
  };
  if (P.wood) {
    const f = instanceForest(parent, [{ dist: 0, parts: [{ geo: P.wood, mat: barkMat(P.barkKind), name: nm }] }, { dist: far, parts: [{ geo: L.wood || P.wood, mat: barkMat(P.barkKind), name: nm }] }], spots, { name: nm, shadow, place: place(0.06), cell });
    out.push(...f.meshes);
  }
  if (P.leaves) {
    const f = instanceForest(parent, [{ dist: 0, parts: [{ geo: P.leaves, mat: leafMat(), name: nm + ' leaves' }] }, { dist: far, parts: [{ geo: L.leaves || P.leaves, mat: leafMat(), name: nm + ' leaves' }] }], spots, { name: nm + ' leaves', shadow, place: place(vary), cell });
    for (const im of f.meshes) im.userData.leaves = true;
    out.push(...f.meshes);
  }
  return out;
}
