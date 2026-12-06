/* engine/clothfix.js: pull back the few skin points that poke through a garment (3 December 2026).
   The shared bodies were built with a handful of points of the body that show through the shirt at the armhole in some poses (a boy's armhole 25.7 mm, a man's 13.5 mm;
   found by engine/audit.js auditCloth). Rebuilding the bodies needs Blender and touches every game; this moves just those points inward at load time instead, by the
   amount the audit measured plus 3 mm. The list for a body is made once, in a dev build, and saved as JSON: { meshName: { vertexIndex: [dx, dy, dz] } }, offsets in the
   mesh's own units (the game's `__mb.clothFix(id, poses)` writes it). applyClothFixes(body, fixes) is safe to call on every copy of the body: copies share their geometry,
   so each shared geometry is changed once. The list for the Selassie 1966 bodies (the boy and the crowd man) is engine/clothfix-bodies.json, used by Mr Brown and Selassie. */
import * as THREE from 'three';
export function applyClothFixes(body, fixes) {
  if (!body || !fixes) return 0; let n = 0;
  body.traverse((o) => { if (!o.isSkinnedMesh || !fixes[o.name]) return; const g = o.geometry; if (g.userData.clFixed) return; g.userData.clFixed = true; const pa = g.attributes.position;
    for (const [vi, d] of Object.entries(fixes[o.name])) { const i = +vi; pa.setXYZ(i, pa.getX(i) + d[0], pa.getY(i) + d[1], pa.getZ(i) + d[2]); n++; }
    pa.needsUpdate = true; if (g.boundingSphere) g.computeBoundingSphere(); });
  return n;
}

/* Smooth the open edges of garments (6 December 2026, audit F-27: jagged jacket, coat and lapel edges in Garvey, Port Royal, Tivoli, Nanny Town and Kendal, worst 70 mm).
   An open edge (a hem, a jacket front, a collar rim, a skirt's top) tears into teeth when one point of it is sent after the arm and the next after the chest. Rebuilding every body
   needs Blender; this evens the skin weights of each edge point with its two neighbours along the edge, at load time, once per shared geometry. Standing in the bind pose nothing
   moves (skinning is the identity there), so only posed cloth changes. `?norelax` in the address turns it off, to compare. */
/* only the outer garments whose edges the cloth audit found torn into teeth: a shirt, waistcoat or skirt edge is left alone, as it sits under or against other cloth and moves with it (smoothing every edge made shirts show through waistcoats) */
const OUTER = /^(Jacket|Lapels|Coat|CoatButtons|VestPouch|ScarfEnds)(_\d+)?$/;   /* by mesh or material name: Tivoli's vest pouches are mesh VestPouch, material Pouch */
export function relaxRims(root, passes = 3) {
  if (!root || (typeof location !== 'undefined' && /[?&]norelax\b/.test(location.search))) return 0;
  let changed = 0; const moved = [];   /* each smoothed point: where it is in the bind pose (true units) and its new weights by bone, so the layers that meet it can follow */
  const V = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isSkinnedMesh || !(OUTER.test(o.name || '') || OUTER.test(o.material && o.material.name || '')) || o.geometry.userData.rimRelaxed) return;
    const g = o.geometry; g.userData.rimRelaxed = true;
    const pa = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index; if (!pa || !si || !sw || !idx) return;
    const n = pa.count, I = idx.array; let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = k === 0 ? pa.getX(i) : k === 1 ? pa.getY(i) : pa.getZ(i); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    const q = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2e4 || 1, key = new Map(), canon = new Int32Array(n);   /* seams split by the file format are joined by position */
    for (let i = 0; i < n; i++) { const k = Math.round(pa.getX(i) / q) + ',' + Math.round(pa.getY(i) / q) + ',' + Math.round(pa.getZ(i) / q); if (!key.has(k)) key.set(k, i); canon[i] = key.get(k); }
    const ec = new Map(), add = (a, b) => { a = canon[a]; b = canon[b]; if (a === b) return; const k = a < b ? a + ',' + b : b + ',' + a; ec.set(k, (ec.get(k) || 0) + 1); };
    for (let t = 0; t < I.length; t += 3) { add(I[t], I[t + 1]); add(I[t + 1], I[t + 2]); add(I[t + 2], I[t]); }
    const nb = new Map(); for (const [k, c] of ec) { if (c !== 1) continue; const [a, b] = k.split(',').map(Number); (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); }
    const rim = [...nb].filter(([, l]) => l.length === 2); if (!rim.length) return;
    const W = new Map(); const read = (v) => { const m = new Map(); for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > 0) m.set(si.getComponent(v, k), (m.get(si.getComponent(v, k)) || 0) + w); } return m; };
    for (const [v] of rim) W.set(v, read(v)); for (const [, l] of rim) for (const u of l) if (!W.has(u)) W.set(u, read(u));
    /* only a tooth is smoothed: a point whose weights differ from the mean of its two neighbours by more than TOOTH (the sum of the differences, 0 to 2). A hem whose
       weights change gradually along it is left as it is: smoothing every point pulled a light copy's sparse jacket hem off the legs (Kendal man_suit_lo, breeches through the jacket). */
    const TOOTH = 0.12, gap = (m, a, b) => { let d = 0; const ks = new Set([...m.keys(), ...a.keys(), ...b.keys()]); for (const k of ks) d += Math.abs((m.get(k) || 0) - ((a.get(k) || 0) + (b.get(k) || 0)) / 2); return d; };
    const teeth = new Set(rim.filter(([v, l]) => gap(W.get(v), W.get(l[0]), W.get(l[1])) > TOOTH).map(([v]) => v)); if (!teeth.size) return;
    for (let p = 0; p < passes; p++) {
      const next = new Map();
      for (const [v, l] of rim) { if (!teeth.has(v)) continue; const m = new Map(); const put = (src, f) => { for (const [b, w] of src) m.set(b, (m.get(b) || 0) + w * f); };
        put(W.get(v), 0.5); put(W.get(l[0]), 0.25); put(W.get(l[1]), 0.25); next.set(v, m); }
      for (const [v, m] of next) W.set(v, m);
    }
    const rimSet = teeth, done = new Set();
    for (let i = 0; i < n; i++) { const c = canon[i]; if (!rimSet.has(c)) continue;
      const top = [...W.get(c)].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
      for (let k = 0; k < 4; k++) { const e = top[k]; si.setComponent(i, k, e ? e[0] : 0); sw.setComponent(i, k, e ? e[1] / sum : 0); }
      if (!done.has(c)) { V.fromBufferAttribute(pa, i).applyMatrix4(o.bindMatrix); moved.push({ x: V.x, y: V.y, z: V.z, w: top.map(([b, w]) => [o.skeleton.bones[b], w / sum]) }); } done.add(c); }
    si.needsUpdate = true; sw.needsUpdate = true; changed += done.size;
  });
  /* the layers that meet a smoothed edge (a coat's lining, its skirt at the waist seam, a collar on a coat's neck) take the same new weights at the points that touch it,
     so the two keep moving together: Port Royal's Benning showed his lining through his coat, and the constable's coat skirt tore at the seam, when only the coat changed */
  if (moved.length) {
    const cell = 0.02, grid = new Map(), K = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
    for (const m of moved) { const k = K(m.x, m.y, m.z); (grid.get(k) || grid.set(k, []).get(k)).push(m); }
    const near = (x, y, z) => { let best = null, bd = 0.008; const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const m of grid.get((cx + a) + ',' + (cy + b) + ',' + (cz + c)) || []) { const d = Math.hypot(m.x - x, m.y - y, m.z - z); if (d < bd) { bd = d; best = m; } }
      return best; };
    root.traverse((o) => {
      if (!o.isSkinnedMesh || o.geometry.userData.rimFollowed || o.geometry.userData.rimRelaxed || /^(Body|Skin)$|Hair|Eye|Brow|Lash|Teeth|Tongue/.test(o.material && o.material.name || '')) return;
      const g = o.geometry, pa = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (!pa || !si || !sw) return; g.userData.rimFollowed = true;
      const index = new Map(o.skeleton.bones.map((b, i) => [b, i])); let n = 0;
      for (let i = 0; i < pa.count; i++) { V.fromBufferAttribute(pa, i).applyMatrix4(o.bindMatrix); const m = near(V.x, V.y, V.z); if (!m || m.w.some(([b]) => !index.has(b))) continue;
        for (let k = 0; k < 4; k++) { const e = m.w[k]; si.setComponent(i, k, e ? index.get(e[0]) : 0); sw.setComponent(i, k, e ? e[1] : 0); } n++; }
      if (n) { si.needsUpdate = true; sw.needsUpdate = true; changed += n; }
    });
  }
  return changed;
}
