/* engine/clothfix.js: pull back the few skin points that poke through a garment (3 December 2026).
   The shared bodies were built with a handful of points of the body that show through the shirt at the armhole in some poses (a boy's armhole 25.7 mm, a man's 13.5 mm;
   found by engine/audit.js auditCloth). Rebuilding the bodies needs Blender and touches every game; this moves just those points inward at load time instead, by the
   amount the audit measured plus 3 mm. The list for a body is made once, in a dev build, and saved as JSON: { meshName: { vertexIndex: [dx, dy, dz] } }, offsets in the
   mesh's own units (the game's `__mb.clothFix(id, poses)` writes it). applyClothFixes(body, fixes) is safe to call on every copy of the body: copies share their geometry,
   so each shared geometry is changed once. The list for the Selassie 1966 bodies (the boy and the crowd man) is engine/clothfix-bodies.json, used by Mr Brown and Selassie. */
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
export function relaxRims(root, passes = 2, force = null) {   /* force: { meshName: { point: 1 } }, the points found jagged on this very body (engine/clothfix-teeth.json) */
  if (!root || (typeof location !== 'undefined' && /[?&]norelax\b/.test(location.search))) return 0;
  let changed = 0;
  root.traverse((o) => {
    const outer = OUTER.test(o.name || '') || OUTER.test(o.material && o.material.name || ''), listed = !!(force && force[o.name]);
    if (!o.isSkinnedMesh || !(outer || listed) || o.geometry.userData.rimRelaxed) return;   /* any other garment only for the points listed for it */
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
       weights change gradually along it is left as it is: smoothing every point pulled a light copy's sparse jacket hem off the legs (Kendal man_suit_lo, breeches through the jacket). 0.35 is the setting that made no garment worse in any game; a lower one (0.12) took more teeth
       out but let Port Royal's breeches and linings show through coats (6 December 2026). */
    const TOOTH = 0.35, gap = (m, a, b) => { let d = 0; const ks = new Set([...m.keys(), ...a.keys(), ...b.keys()]); for (const k of ks) d += Math.abs((m.get(k) || 0) - ((a.get(k) || 0) + (b.get(k) || 0)) / 2); return d; };
    const mine = force && force[o.name] ? new Set(Object.keys(force[o.name]).filter((i) => /^\d+$/.test(i)).map((i) => canon[+i])) : null, strong = !!(mine && force[o.name]._strong), teeth = new Set(rim.filter(([v, l]) => (outer && gap(W.get(v), W.get(l[0]), W.get(l[1])) > TOOTH) || (mine && mine.has(v))).map(([v]) => v)); if (!teeth.size) return;
    if (strong) for (const [v, l] of rim) if (mine.has(v)) { teeth.add(l[0]); teeth.add(l[1]); }   /* "_strong" in a body's list: each listed point and its two neighbours are evened out five times (one tooth is often two points pulling apart). Only where that made the body better: it made Benning's coat worse (6 December 2026) */
    const times = (force && force[o.name] && force[o.name]._passes) || (strong ? Math.max(passes, 5) : passes);   /* "_passes": how many times to even the listed points out, without their neighbours (Benning's coat: 4) */
    for (let p = 0; p < times; p++) {
      const next = new Map();
      for (const [v, l] of rim) { if (!teeth.has(v)) continue; const m = new Map(); const put = (src, f) => { for (const [b, w] of src) m.set(b, (m.get(b) || 0) + w * f); };
        put(W.get(v), 0.5); put(W.get(l[0]), 0.25); put(W.get(l[1]), 0.25); next.set(v, m); }
      for (const [v, m] of next) W.set(v, m);
    }
    const rimSet = teeth, done = new Set();
    for (let i = 0; i < n; i++) { const c = canon[i]; if (!rimSet.has(c)) continue;
      const top = [...W.get(c)].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
      for (let k = 0; k < 4; k++) { const e = top[k]; si.setComponent(i, k, e ? e[0] : 0); sw.setComponent(i, k, e ? e[1] / sum : 0); } done.add(c); }
    si.needsUpdate = true; sw.needsUpdate = true; changed += done.size;
  });
  return changed;
}

/* Hide the bits of an inner layer that come out through the layer over it (6 December 2026, audit F-27, the "X shows through Y" lines: Tivoli's 2010 soldier's shirt
   through his vest, Benning's body through his shirt). Games draw only the outside of clothes, and what is under a garment is never seen, so the few triangles of skin
   or shirt that the cloth audit finds coming out through their cover in a pose are simply not drawn: { meshName: [point, ...] } per body, in engine/clothfix-hide.json,
   made by tools/review/cloth-hide.mjs from the audit's own hit list. A triangle goes when any of its points is listed (with two, a point that came out on its own stayed drawn by the triangles round it). The audit already leaves out points within
   12 mm of a cover's open edge (a cuff, a hem, a neckline), so nothing that can be seen in another pose is listed. Once per shared geometry; `?nohide` turns it off. */
export function hideCovered(root, list) {
  if (!root || !list || (typeof location !== 'undefined' && /[?&]nohide\b/.test(location.search))) return 0;
  let gone = 0;
  if (list._drop) root.traverse((o) => { if (o.isMesh && list._drop.includes(o.name)) o.visible = false; });   /* "_drop": a whole part the body should not have, left off until it is rebuilt without it (Nanny Town's elder woman, 18 December 2026: her shirt was built with a band collar that dipped inside the neckline at the throat, and the dark V read as a tear in Nanny's chest; owner rule 12, plain necklines) */
  if (list._double) root.traverse((o) => { if (o.isSkinnedMesh && list._double.includes(o.name) && o.material) o.material.side = 2; });   /* "_double": a hanging garment drawn from both sides, where it folds over itself in a stride (the fold showed a hole onto the legs: Amy Jacques Garvey's skirt, 6 December 2026). 2 is THREE.DoubleSide */
  root.traverse((o) => { if (!o.isSkinnedMesh || !list[o.name] || !Array.isArray(list[o.name]) || o.geometry.userData.hidCovered) return; const g = o.geometry, idx = g.index; if (!idx) return; g.userData.hidCovered = true;
    const hide = new Set(list[o.name]), I = idx.array, keep = [];
    if (/^(Face|Body|Skin|base|Head)/.test(o.name) && o.skeleton && g.attributes.skinIndex) {   /* skin bound to the head or neck is never hidden: a hat comes off indoors and a collar opens, and the hole showed (Benning's neck, seen on the sheet, 6 December 2026) */
      const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = o.skeleton.bones;
      for (const v of [...hide]) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > bw) { bw = w; bi = si.getComponent(v, k); } } if (/Head|Neck/.test((B[bi] || {}).name || '')) hide.delete(v); } }
    for (let t = 0; t < I.length; t += 3) { if (hide.has(I[t]) || hide.has(I[t + 1]) || hide.has(I[t + 2])) { gone++; continue; } keep.push(I[t], I[t + 1], I[t + 2]); }
    if (keep.length !== I.length) { g.userData.fullIndex = Uint32Array.from(I); g.setIndex(keep); for (const k of ['clSamples', 'clEdges', 'clAdj']) delete g.userData[k]; } });
  return gone;
}
