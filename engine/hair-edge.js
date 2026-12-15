/* engine/hair-edge.js: where each head of hair ends, for every game (owner, 15 December 2026: "tune the hair first ... the afros and other recent styles").
   Every head of hair is one shell over the head, and where it ends (the hairline at the forehead and temples, round the ears, at the nape) it stopped in
   one hard line, so the hair sat on the head like a cap. Real hair thins out at its edge and the skin shows between the hairs. Once per hair geometry,
   when a skinned mesh is bound to its skeleton, each point of the hair is given one number (the attribute hairRim): 1 on the shell's open edge, then less
   for the rings of points inside it, 0 beyond. engine/look.js (addHair) leaves out small, fixed spots of the hair there, up close only, so the edge breaks up
   and the skin under it shows through, with no see-through drawing (nothing to sort, so nothing flickers). Points that sit at the same place (a seam in the
   file) count as one, so only a real edge counts. Only meshes whose material is hair (engine/look.js HAIR) are given it; ?nohairedge to compare (in look.js). */
import * as THREE from 'three';

const DONE = new WeakSet();
const HAIR = /^(Hair|HairLong|Moustache|Beard|Bun|Puffs|Locs)/;
const RINGS = [1, 0.45, 0.12];      /* the edge, then two rings in: on a head of hair a ring is about 1 to 2 cm, so the hairline softens over 2 to 4 cm (wider read as a pale band on the brow, aj_crew2) */
const isHair = (m) => Array.isArray(m) ? m.some(isHair) : !!(m && HAIR.test(m.name || ''));

export function hairRim(mesh) {
  const g = mesh.geometry;
  if (!g || DONE.has(g) || !isHair(mesh.material)) return;
  const P = g.attributes.position; if (!P) return;
  DONE.add(g);
  const n = P.count, key = new Map(), id = new Int32Array(n);      /* one id for each place: seams are one point */
  for (let v = 0; v < n; v++) { const k = Math.round(P.getX(v) * 1e4) + ',' + Math.round(P.getY(v) * 1e4) + ',' + Math.round(P.getZ(v) * 1e4); let i = key.get(k); if (i === undefined) { i = key.size; key.set(k, i); } id[v] = i; }
  const I = g.index, tri = I ? I.count / 3 : n / 3, at = (t) => (I ? I.getX(t) : t);
  const edges = new Map(), next = Array.from({ length: key.size }, () => new Set());
  for (let t = 0; t < tri; t++) { const a = id[at(t * 3)], b = id[at(t * 3 + 1)], c = id[at(t * 3 + 2)];
    for (const [x, y] of [[a, b], [b, c], [c, a]]) { if (x === y) continue; const k = x < y ? x + '_' + y : y + '_' + x; edges.set(k, (edges.get(k) || 0) + 1); next[x].add(y); next[y].add(x); } }
  const w = new Float32Array(key.size); let ring = new Set();
  for (const [k, c] of edges) if (c === 1) { const [x, y] = k.split('_').map(Number); ring.add(x); ring.add(y); }      /* an edge only one triangle uses: the shell's open edge */
  if (!ring.size) return;      /* a closed shape (a puff, a bun): no edge to soften */
  for (const r of RINGS) { const nx = new Set(); for (const p of ring) { if (w[p] >= r) continue; w[p] = r; for (const q of next[p]) if (w[q] < r) nx.add(q); } ring = nx; }
  const out = new Float32Array(n); for (let v = 0; v < n; v++) out[v] = w[id[v]];
  g.setAttribute('hairRim', new THREE.BufferAttribute(out, 1));
}

/* every skinned mesh, in every game, the moment it is bound to its skeleton (GLTFLoader, a clone) */
{ const bind = THREE.SkinnedMesh.prototype.bind; THREE.SkinnedMesh.prototype.bind = function (skeleton, bindMatrix) { bind.call(this, skeleton, bindMatrix); try { hairRim(this); } catch (e) { /* hair the edge test cannot read keeps its plain edge */ } }; }
