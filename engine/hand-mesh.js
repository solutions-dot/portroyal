/* engine/hand-mesh.js: shared code for the modelled hands (Bog Walk's torch hand, the writing hand in engine/own-hand.js). Both are the real
   character hand "hl_worker", posed in Blender (tools/bog-walk/hand_blender.py, tools/hands/pen_hand_blender.py) and shipped as a coarse
   mesh of 16-bit positions, baked light per vertex and named parts; they are smoothed here once, so the files stay small.
   Moved here from games/bog-walk/src/hand.js (15 December 2026) so every modelled hand uses one copy. */
import * as THREE from 'three';

export const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/* One step of Loop subdivision: every triangle becomes four and the surface is smoothed (the mesh ships coarse and is made smooth here, so it stays small).
   pos: xyz per vertex, att: one more number per vertex carried along (the baked light), tri: three vertex numbers per triangle. Edges with only one
   triangle (the cut ends of the forearm and sleeve) are kept as curves. */
export function loopSubdivide(pos, att, tri) {
  const nv = pos.length / 3, nt = tri.length / 3, edges = new Map(), key = (a, b) => (a < b ? a * nv + b : b * nv + a);
  for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) {
    const a = tri[t * 3 + e], b = tri[t * 3 + (e + 1) % 3], c = tri[t * 3 + (e + 2) % 3], k = key(a, b); let E = edges.get(k);
    if (!E) { E = { a, b, opp: [], id: 0 }; edges.set(k, E); } E.opp.push(c); }
  const P = new Float32Array((nv + edges.size) * 3), A = new Float32Array(nv + edges.size);
  const sum = new Float32Array(nv * 3), cnt = new Uint16Array(nv), bsum = new Float32Array(nv * 3), bcnt = new Uint8Array(nv);
  for (const E of edges.values()) for (const [u, w] of [[E.a, E.b], [E.b, E.a]]) {
    for (let i = 0; i < 3; i++) sum[u * 3 + i] += pos[w * 3 + i]; cnt[u]++;
    if (E.opp.length !== 2) { for (let i = 0; i < 3; i++) bsum[u * 3 + i] += pos[w * 3 + i]; bcnt[u]++; } }
  for (let v = 0; v < nv; v++) {   /* the old vertices move toward the average of their neighbours (on a cut edge: toward their two neighbours along it) */
    A[v] = att[v];
    if (bcnt[v]) { for (let i = 0; i < 3; i++) P[v * 3 + i] = bcnt[v] === 2 ? 0.75 * pos[v * 3 + i] + 0.125 * bsum[v * 3 + i] : pos[v * 3 + i]; continue; }
    const n = cnt[v], beta = n > 3 ? 3 / (8 * n) : 3 / 16;
    for (let i = 0; i < 3; i++) P[v * 3 + i] = (1 - n * beta) * pos[v * 3 + i] + beta * sum[v * 3 + i];
  }
  let id = nv;   /* a new vertex on every edge */
  for (const E of edges.values()) { E.id = id; const inner = E.opp.length === 2;
    for (let i = 0; i < 3; i++) P[id * 3 + i] = inner ? 0.375 * (pos[E.a * 3 + i] + pos[E.b * 3 + i]) + 0.125 * (pos[E.opp[0] * 3 + i] + pos[E.opp[1] * 3 + i]) : 0.5 * (pos[E.a * 3 + i] + pos[E.b * 3 + i]);
    A[id] = 0.5 * (att[E.a] + att[E.b]); id++; }
  const T = new Uint32Array(nt * 12);
  for (let t = 0; t < nt; t++) {
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2], ab = edges.get(key(a, b)).id, bc = edges.get(key(b, c)).id, ca = edges.get(key(c, a)).id;
    T.set([a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca], t * 12); }
  return { pos: P, att: A, tri: T };
}

/* The parts of a hand mesh as [name, geometry] (each with position, normal and a grey vertex colour from the baked light).
   shift: [x, y, z] added to every position. keepOff: { r, y0, y1, k, from } keeps every vertex at least r (+ k per metre above y = from) from the y axis between y0 and y1, after
   smoothing (a held pen or handle: smoothing can pull a little skin back into it). */
export function handParts(H, { shift = [0, 0, 0], keepOff = null } = {}) {
  const pb = b64(H.pos), q = new Int16Array(pb.buffer, pb.byteOffset, pb.byteLength >> 1), ib = b64(H.idx);
  let pos = new Float32Array(q.length); for (let i = 0; i < q.length; i += 3) { pos[i] = q[i] * H.scale + shift[0]; pos[i + 1] = q[i + 1] * H.scale + shift[1]; pos[i + 2] = q[i + 2] * H.scale + shift[2]; }
  let att = Float32Array.from(b64(H.ao), (x) => x / 255), idx = new Uint16Array(ib.buffer, ib.byteOffset, ib.byteLength >> 1), per = 1;
  for (let k = 0; k < (H.smooth ?? 1); k++) { const r = loopSubdivide(pos, att, idx); pos = r.pos; att = r.att; idx = r.tri; per *= 4; }
  if (keepOff) for (let v = 0; v < pos.length; v += 3) {
    const y = pos[v + 1]; if (y < keepOff.y0 || y > keepOff.y1) continue;
    const want = keepOff.r + (keepOff.k || 0) * Math.max(0, y - (keepOff.from || 0)), r = Math.hypot(pos[v], pos[v + 2]);   /* a tapered pen grows by k per metre from y = from */
    if (r < want && r > 1e-6) { pos[v] *= want / r; pos[v + 2] *= want / r; } }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.BufferAttribute(pos, 3)); all.setIndex(new THREE.BufferAttribute(idx, 1)); all.computeVertexNormals();
  const nor = all.attributes.normal.array, out = [];
  for (const [name, t0, nt] of H.parts) {   /* a triangle's four children follow it, so each part is still one run of triangles */
    const map = new Map(), P = [], N = [], C = [], I = [];
    for (let k = t0 * 3 * per; k < (t0 + nt) * 3 * per; k++) { const v = idx[k]; let w = map.get(v);
      if (w === undefined) { w = map.size; map.set(v, w); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); const a = 0.3 + 0.7 * att[v]; C.push(a, a, a); }
      I.push(w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    out.push([name, g]); }
  return out;
}
