/* tools/people/facelib.mjs: the standard face, put on a packed body (docs/TALKING_FACES.md).

   graftFace(doc, field, standard) takes a body as tools/people/pack.mjs leaves it (compressed, in its own number space) and the body's face field
   (tools/people/facefield.py: where the bare head's points are and how each moves for MakeHuman's expression units) and gives the body the face
   shapes of tools/people/face-shapes.json:
   - the skin of the face that moves becomes one piece of its own, "Face", with one shape key per standard shape. Every other piece of the body is
     left as it was, and no point of the face moves at rest: with every shape at 0 the body is the body it was (checked here, point by point);
   - "Teeth": the two rows of teeth and the dark inside of the mouth, which follow the jaw;
   - the eyes get two shapes, LookX and LookY, that turn each eyeball about its own centre;
   - a moustache or beard rides the skin it lies on.
   The same call serves a body just packed and a body that has been in a game for weeks, so every game's people get one face model (rule 10). */

const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const tp = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
const td = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]];
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function inv3(m) {   /* the inverse of the 3 by 3 part of a 4 by 4 (column-major), as a 4 by 4 with no shift */
  const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C, k = 1 / det;
  return [A * k, B * k, C * k, 0, -(b * i - c * h) * k, (a * i - c * g) * k, -(a * h - b * g) * k, 0, (b * f - c * e) * k, -(a * f - c * d) * k, (a * e - b * d) * k, 0, 0, 0, 0, 1];
}
function invAffine(m) { const r = inv3(m), t = td(r, [m[12], m[13], m[14]]); r[12] = -t[0]; r[13] = -t[1]; r[14] = -t[2]; return r; }
const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], len = (u) => Math.hypot(u[0], u[1], u[2]);
/* the nearest point of triangle abc to p, as weights on a, b and c (Ericson) */
export function closestBary(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [0, 1 - w, w]; }
  const dn = 1 / (va + vb + vc), v = vb * dn, w = vc * dn; return [1 - v - w, v, w];
}

/* every skinned piece with where its points are at rest in the world, and the matrix that takes its own numbers there */
export function restPieces(doc) {
  const out = [];
  for (const node of doc.getRoot().listNodes()) { const mesh = node.getMesh(), skin = node.getSkin(); if (!mesh || !skin) continue;
    const joints = skin.listJoints(), ibm = skin.getInverseBindMatrices(), JM = joints.map((j, k) => mul(j.getWorldMatrix(), ibm ? ibm.getElement(k, []) : ID));
    const head = joints.findIndex((j) => /(?:^|:)Head$/.test(j.getName()));
    for (const prim of mesh.listPrimitives()) { const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0'); if (!P || !J || !W) continue;
      const n = P.getCount(), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), main = new Uint16Array(n), v = [], nn = [], j = [], w = [];
      for (let i = 0; i < n; i++) { P.getElement(i, v); J.getElement(i, j); W.getElement(i, w); if (N) N.getElement(i, nn); let sw = 0, bw = -1; const o = [0, 0, 0], on = [0, 0, 0];
        for (let k = 0; k < 4; k++) { if (!w[k]) continue; const t = tp(JM[j[k]], v); for (let c = 0; c < 3; c++) o[c] += t[c] * w[k]; if (N) { const tn = td(JM[j[k]], nn); for (let c = 0; c < 3; c++) on[c] += tn[c] * w[k]; } sw += w[k]; if (w[k] > bw) { bw = w[k]; main[i] = j[k]; } }
        const l = len(on) || 1; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = o[c] / (sw || 1); nor[i * 3 + c] = on[c] / l; } }
      out.push({ node, mesh, skin, prim, mat: prim.getMaterial() ? prim.getMaterial().getName() : '', pos, nor, main, JM, head, joints }); } }
  return out;
}

/* a grid over points, to find the ones near a place */
function gridOf(pts, cell) { const g = new Map(), key = (x, y, z) => x + ',' + y + ',' + z;
  pts.forEach((p, i) => { const k = key(Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell)); (g.get(k) || g.set(k, []).get(k)).push(i); });
  return (p, r) => { const out = [], n = Math.ceil(r / cell), cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell), cz = Math.floor(p[2] / cell);
    for (let x = cx - n; x <= cx + n; x++) for (let y = cy - n; y <= cy + n; y++) for (let z = cz - n; z <= cz + n; z++) { const l = g.get(key(x, y, z)); if (l) for (const i of l) out.push(i); } return out; }; }

/* the field, ready to ask: unit movements by point, the skin's triangles by point */
function readField(field) {
  const n = field.pos.length, units = {}; for (const [u, list] of Object.entries(field.units)) { const m = new Map(); for (const [i, x, y, z] of list) m.set(i, [x, y, z]); units[u] = m; }
  const skin = []; for (let i = 0; i < n; i++) if (field.kind[i] === 0) skin.push(i);
  const near = gridOf(field.pos, 0.006), trisAt = Array.from({ length: n }, () => []);
  field.tris.forEach((t, k) => { if (field.kind[t[0]] === 0 && field.kind[t[1]] === 0 && field.kind[t[2]] === 0) for (const i of t) trisAt[i].push(k); });
  /* the inside of the mouth: the head's own lining, a closed pocket of skin behind the lips. Found from its deepest point, going from point to point
     over the skin without crossing the lips. depth: how many steps each of its points is from the lips (1 at the lips' inner edge). */
  const adj = Array.from({ length: n }, () => []); for (const t of field.tris) { if (field.kind[t[0]] || field.kind[t[1]] || field.kind[t[2]]) continue; for (let k = 0; k < 3; k++) { adj[t[k]].push(t[(k + 1) % 3]); adj[t[(k + 1) % 3]].push(t[k]); } }
  const lips = new Set(field.lips), lining = new Map(); let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const i of lips) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], field.pos[i][c]); hi[c] = Math.max(hi[c], field.pos[i][c]); }
  let seed = -1; for (const i of skin) { const p = field.pos[i]; if (lips.has(i) || Math.abs(p[0]) > hi[0] || p[1] < lo[1] - 0.008 || p[1] > hi[1] + 0.016 || p[2] > hi[2] - 0.012 || p[2] < hi[2] - 0.09) continue; if (seed < 0 || p[2] < field.pos[seed][2]) seed = i; }
  if (seed >= 0) { const all = new Set([seed]), q = [seed]; while (q.length) { const a = q.pop(); for (const b of adj[a]) if (!all.has(b) && !lips.has(b)) { all.add(b); q.push(b); } }
    if (all.size < n * 0.2) { let ring = [...all].filter((i) => adj[i].some((b) => lips.has(b))), dpt = 1; for (const i of ring) lining.set(i, 1); while (ring.length) { dpt++; const next = []; for (const a of ring) for (const b of adj[a]) if (all.has(b) && !lining.has(b)) { lining.set(b, dpt); next.push(b); } ring = next; } for (const i of all) if (!lining.has(i)) lining.set(i, 9); } }   /* a "lining" that is a fifth of the head is not one: the lips did not close it off */
  /* how much of the lip colour each point takes: the lips themselves fully, their outer edge a little less, and the skin just outside them a touch, so the
     colour fades in over a couple of millimetres instead of stopping at a line */
  const lipW = new Map(); for (const i of lips) lipW.set(i, adj[i].some((b) => !lips.has(b) && !lining.has(b)) ? 0.7 : 1);
  for (const i of lips) for (const b of adj[i]) if (!lips.has(b) && !lining.has(b) && !lipW.has(b)) lipW.set(b, 0.28);
  /* the lower lip goes down with the jaw; the rest of the lips are the upper lip. Its top edge (the border with the skin) is the line the bow is drawn on. */
  const open = units['mouth-open'], lower = new Set(); for (const i of lips) { const d = open && open.get(i); if (d && d[1] < -0.004 * (field.upscale || 1)) lower.add(i); }
  const upperEdge = [...lips].filter((i) => !lower.has(i) && adj[i].some((b) => !lips.has(b) && !lining.has(b) && field.pos[b][1] > field.pos[i][1])).map((i) => field.pos[i]);
  const lipHalf = Math.max(0.01, ...[...lips].map((i) => Math.abs(field.pos[i][0])));
  return { ...field, n, units, skin, near, trisAt, lining, lipW, lowerLip: lower, upperEdge, lipK: lipHalf / 0.026, lipLow: field.lips.length ? Math.min(...field.lips.map((i) => field.pos[i][1])) : -Infinity };
}
/* what a standard shape moves a field point by: the sum of its units, each by its weight */
function shapeAt(F, spec, i, out = [0, 0, 0]) { out[0] = out[1] = out[2] = 0; for (const [u, w] of spec) { const m = F.units[u]; if (!m) throw new Error('no expression unit called ' + u); const d = m.get(i); if (d) { out[0] += d[0] * w; out[1] += d[1] * w; out[2] += d[2] * w; } } return out; }

/* where a point of the packed body sits on the bare head: the same point (the packer moves no point of the skin, it only takes some away), or, for a
   point that is not one of the head's own, the nearest place on the skin as weights on three of its points. null when the skin is further than `reach`. */
function seat(F, p, nrm, reach, sameOnly) {
  const cand = F.near(p, Math.max(0.0012, reach)); let best = -1, bd = Infinity;
  for (const i of cand) { if (F.kind[i] !== 0) continue; const q = F.pos[i], d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d > 0.0006) continue;
    const agree = nrm ? dot(nrm, F.nor[i]) : 1, score = d + (1 - agree) * 0.0004; if (score < bd) { bd = score; best = i; } }   /* the two lips touch: of two points at one place, the one that faces the same way */
  if (best >= 0 && (!nrm || dot(nrm, F.nor[best]) > 0.2)) return { at: [[best, 1]], d: Math.hypot(F.pos[best][0] - p[0], F.pos[best][1] - p[1], F.pos[best][2] - p[2]), exact: true };
  if (sameOnly) return null;
  let hit = null, hd = reach; const seen = new Set();
  for (const i of cand) { if (F.kind[i] !== 0) continue; for (const k of F.trisAt[i]) { if (seen.has(k)) continue; seen.add(k); const t = F.tris[k], a = F.pos[t[0]], b = F.pos[t[1]], c = F.pos[t[2]], w = closestBary(p, a, b, c);
    const q = [a[0] * w[0] + b[0] * w[1] + c[0] * w[2], a[1] * w[0] + b[1] * w[1] + c[1] * w[2], a[2] * w[0] + b[2] * w[1] + c[2] * w[2]]; let d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    if (nrm) { const fn = [F.nor[t[0]][0] * w[0] + F.nor[t[1]][0] * w[1] + F.nor[t[2]][0] * w[2], F.nor[t[0]][1] * w[0] + F.nor[t[1]][1] * w[1] + F.nor[t[2]][1] * w[2], F.nor[t[0]][2] * w[0] + F.nor[t[1]][2] * w[1] + F.nor[t[2]][2] * w[2]]; if (dot(nrm, fn) < 0) d += 0.004; }   /* skin that faces the other way (the other lip, the inside of the mouth) is a last resort */
    if (d < hd) { hd = d; hit = { at: [[t[0], w[0]], [t[1], w[1]], [t[2], w[2]]], d, exact: false }; } } }
  return hit;
}

const FLOOR = 5e-5;   /* a point that moves less than a twentieth of a millimetre in every shape does not move */
/* a movement (in the piece's own numbers, where 1 is the whole of its number space) as stored: whole steps of STEP, about a tenth of a millimetre on a
   grown body. Finer steps only add noise to the file: the points themselves are stored no finer. */
const STEP = 4, stored = (v) => Math.max(-32764, Math.min(32764, Math.round(v * 32767 / STEP) * STEP));
const RIDES = /Moustache|Beard|Brow|Lash|Whisker|Stubble|Sideburn/i;   /* pieces that grow from the face's skin: they follow it from further off than a hat's edge does */
const LIP_TINT = [0.88, 0.7, 0.7], LIP_LOWER = [0.95, 0.8, 0.78];   /* upper and lower lip: red kept, green and blue lowered; the lower lip lighter */   /* red kept, green and blue lowered: a warmer, slightly darker lip on any skin */
const RIDE_FLOOR = 3e-4;   /* a piece rides the face only if some point of it would move a third of a millimetre */
/* where a point that is not skin rides the skin: the nearest place on it, and how much of its movement the point takes (all of it close to, none at `reach`).
   Hair on the face (by the piece's name, or anything below the nose on a body with a beard or moustache) follows from 2 cm; anything else only from 5 mm. */
const CLOTHES = /Shirt|Tie|Collar|Coat|Jacket|Waistcoat|Bands|Scarf|Yoke|Lining|Neck|Blouse|Dress|Lapel|Button/i;   /* cloth at the neck stays where it is when the jaw moves */
function rideSeat(F, p, name, noseY) {
  if (CLOTHES.test(name)) return null;
  const k = F.upscale || 1, lipLow = F.lipLow, hairy = RIDES.test(name) || (!name.trim() && F.beard && p[1] < noseY && p[1] > lipLow - 0.05 * k);   /* (a joined body's pieces have no names: there a beard is told by where it is) */
  if (!hairy && p[1] < lipLow - 0.004 * k) return null;   /* below the mouth only a beard rides */
  const reach = hairy ? 0.02 : 0.005, at = seat(F, p, null, reach); if (!at) return null;
  at.fade = Math.max(0, Math.min(1, (reach - at.d) / (reach * 0.45))); at.floor = hairy ? RIDE_FLOOR : 2.5e-3;   /* a hairline or a hat's edge is left alone unless the skin under it moves a good 2 mm (brows built as hair do) */ return at.fade > 0 ? at : null;
}

function shapeLip(F, s, q, used, C, store) {
  if (!F.upperEdge.length) return; const k = F.lipK, mm = 0.001 * k, P = q.getAttribute('POSITION'), arr = P.getArray(), isInt = arr.constructor === Int16Array && P.getNormalized(), back = s.JM.map((m) => inv3(m)), el = [];
  const edgeY = (x) => { let best = null, bd = Infinity; for (const e of F.upperEdge) { const d = Math.abs(e[0] - x); if (d < bd) { bd = d; best = e; } } return bd < 3 * mm ? best[1] : null; };
  const g = (v, sd) => Math.exp(-(v * v) / (2 * sd * sd));
  const top = Math.max(...F.upperEdge.map((e) => e[1])), z0 = Math.max(...F.upperEdge.map((e) => e[2]));
  for (const [i, o] of used) { const at = s.seat[i]; if (!at || !at.exact) continue; const fi = at.at[0][0]; if (F.lining.has(fi) || F.lowerLip.has(fi)) continue;
    const p = F.pos[fi], n = F.nor[fi], x = p[0], ax = Math.abs(x); if (ax > 12 * mm || n[2] < 0.25 || p[2] < z0 - 9 * mm) continue;
    const by = edgeY(x); if (by === null) continue; const dy = p[1] - by;   /* above the edge (skin) is positive, below it (the lip) negative */
    const d = [0, 0, 0];
    /* the bow: the edge comes down about a millimetre at the middle and rises half a millimetre at the two peaks, 5 mm out; felt for 2 mm either side of the edge */
    const near = g(dy, 1.3 * mm), bow = (-0.95 * g(x, 1.8 * mm) + 0.5 * g(ax - 5.2 * mm, 2.0 * mm)) * mm * near; d[1] += bow;
    /* the groove: from the edge up to about 11 mm, deepest just above the lip; 0.7 mm in at the middle, the two ridges 0.2 mm out at 3.6 mm */
    let groove = 0; if (dy > -0.5 * mm && dy < 13 * mm && p[1] < top + 13 * mm) { const along = Math.min(1, Math.max(0, dy / (2 * mm))) * Math.max(0, 1 - Math.max(0, dy - 3 * mm) / (10 * mm)); groove = (-0.7 * g(x, 1.6 * mm) + 0.22 * g(ax - 3.6 * mm, 1.1 * mm)) * mm * along; for (let c = 0; c < 3; c++) d[c] += n[c] * groove; }
    if (Math.hypot(d[0], d[1], d[2]) > 1e-6) { const l = td(back[s.main[i]], d); for (let c = 0; c < 3; c++) arr[o * 3 + c] = isInt ? Math.max(-32767, Math.min(32767, arr[o * 3 + c] + Math.round(l[c] * 32767))) : arr[o * 3 + c] + l[c]; }
    /* the colour: the groove a shade darker, a faint darker line along the lip's edge */
    if (C) { const shade = 1 + (groove < 0 ? groove / mm * 0.12 : 0) - 0.08 * g(dy + 0.25 * mm, 0.45 * mm) * (1 - 0.5 * g(x, 1.5 * mm)); if (Math.abs(shade - 1) > 0.002) { C.getElement(o, el); for (let c = 0; c < 3; c++) el[c] *= shade; C.setElement(o, el); } } }
  P.setArray(arr); void store;
}
export function graftFace(doc, field, standard, { log = () => {}, teeth = true } = {}) {
  const root = doc.getRoot(), F = readField(field), names = Object.keys(standard.shapes), specs = names.map((s) => Object.entries(standard.shapes[s]));
  if (root.listNodes().some((n) => n.getName() === 'Face' && n.getMesh())) throw new Error('this body already has a face: start again from the body without one');
  /* the skin is the material Skin; on a body joined into one painted piece (material Crowd: the crowd, phone and focus copies) it is the points that are the
     bare head's own points, and nothing else of that piece is touched */
  const pieces = restPieces(doc), skins = pieces.filter((x) => /^(Skin|Crowd)$/.test(x.mat) && x.node.getName() !== 'Face');
  if (!skins.length) throw new Error('no Skin piece on this body');
  const joined = !skins.some((x) => x.mat === 'Skin');
  const yLow = Math.min(...F.skin.map((i) => F.pos[i][1])) + 0.004, noseY = F.lips.length ? Math.max(...F.lips.map((i) => F.pos[i][1])) + 0.012 * (F.upscale || 1) : Infinity;
  /* 1. seat every skin point of the head on the bare head, and measure how well the body fits its field */
  const fit = { n: 0, exact: 0, off: 0, max: 0, sum: 0 }, tmp = [0, 0, 0];
  for (const s of skins) { const n = s.pos.length / 3; s.seat = new Array(n).fill(null); s.moves = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const p = [s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]]; if (p[1] < yLow) continue;
      let at = seat(F, p, [s.nor[i * 3], s.nor[i * 3 + 1], s.nor[i * 3 + 2]], 0.012, joined);
      if (joined && !at) at = seat(F, p, [s.nor[i * 3], s.nor[i * 3 + 1], s.nor[i * 3 + 2]], 0.0008);   /* a point lying on the skin is skin, though it is not one of the head's own points (joining a body welds some together) */
      if (joined && !at) { const r = rideSeat(F, p, '', noseY); if (r) { s.seat[i] = r; for (const spec of specs) { const acc = [0, 0, 0]; for (const [fi, w] of r.at) { shapeAt(F, spec, fi, tmp); acc[0] += tmp[0] * w; acc[1] += tmp[1] * w; acc[2] += tmp[2] * w; } if (len(acc) * r.fade > r.floor) { s.moves[i] = 1; break; } } } continue; }   /* a joined body's brows, moustache and beard are points of the same piece: they ride the skin they lie on */
      fit.n++; if (!at) { fit.off++; continue; }
      s.seat[i] = at; fit.sum += at.d; fit.max = Math.max(fit.max, at.d); if (at.exact) fit.exact++;
      if (at.exact && F.lining.has(at.at[0][0])) { s.moves[i] = 1; continue; }   /* the inside of the mouth goes with the face, to be painted dark, whether it moves or not */
      for (const spec of specs) { let m = 0; const acc = [0, 0, 0]; for (const [fi, w] of at.at) { shapeAt(F, spec, fi, tmp); acc[0] += tmp[0] * w; acc[1] += tmp[1] * w; acc[2] += tmp[2] * w; } m = len(acc); if (m > FLOOR) { s.moves[i] = 1; break; } } } }
  fit.mean = fit.n ? fit.sum / fit.n : 0;
  const lipsFound = new Set(); for (const s of skins) for (const at of s.seat) if (at && at.exact) lipsFound.add(at.at[0][0]);
  fit.lips = field.lips.filter((i) => lipsFound.has(i)).length / Math.max(1, field.lips.length);   /* how much of the bare head's lips this body still has, point for point */
  if (joined && (fit.lips < 0.04 || fit.exact < 250)) throw new Error(`the body does not fit its face field (${fit.exact} of the head's points found, ${(fit.lips * 100).toFixed(0)}% of the lips'): is this the body's own recipe?`);   /* a crowd or phone copy keeps about an eighth of the lips' points; a body built from another recipe keeps none */
  if (!fit.n || fit.off > fit.n * 0.02 || fit.mean > 0.0012) throw new Error(`the body does not fit its face field (${fit.n} head points, ${fit.off} off the skin, mean ${(fit.mean * 1000).toFixed(2)} mm): is this the body's own recipe?`);
  /* 2. the triangles with a point that moves leave their piece and become the Face piece */
  const first = skins[0], buffer = first.prim.getIndices().getBuffer(), faceMesh = doc.createMesh('Face'), made = [];
  for (const s of skins) { const idx = s.prim.getIndices().getArray(), face = [], rest = [];
    for (let t = 0; t < idx.length; t += 3) (s.moves[idx[t]] || s.moves[idx[t + 1]] || s.moves[idx[t + 2]] ? face : rest).push(idx[t], idx[t + 1], idx[t + 2]);
    if (!face.length) continue;
    const used = new Map(); for (const i of face) if (!used.has(i)) used.set(i, used.size);
    const q = doc.createPrimitive().setMaterial(s.prim.getMaterial()).setMode(s.prim.getMode());
    const take = (A, map) => { const B = A.clone(), size = A.getElementSize(), src = A.getArray(), dst = new src.constructor(map.size * size); for (const [i, k] of map) for (let c = 0; c < size; c++) dst[k * size + c] = src[i * size + c]; return B.setArray(dst); };
    for (const sem of s.prim.listSemantics()) q.setAttribute(sem, take(s.prim.getAttribute(sem), used));
    q.setIndices(doc.createAccessor().setType('SCALAR').setArray((used.size > 65535 ? Uint32Array : Uint16Array).from(face, (i) => used.get(i))).setBuffer(buffer));
    /* the shapes, in the piece's own numbers: a movement in the world, taken back through the bind matrix of the bone the point follows most */
    const P = s.prim.getAttribute('POSITION'), norm = P.getNormalized(), Ctor = P.getArray().constructor, isInt = Ctor !== Float32Array, full = isInt ? (Ctor === Int16Array ? 32767 : Ctor === Int8Array ? 127 : 0) : 1;
    if (isInt && (!norm || !full)) throw new Error('a skin piece is stored in numbers this tool does not know (' + Ctor.name + ')');
    const back = s.JM.map((m) => inv3(m));
    names.forEach((name, k) => { const arr = new (isInt ? Int16Array : Float32Array)(used.size * 3), spec = specs[k];
      for (const [i, o] of used) { const at = s.seat[i]; if (!at) continue; const acc = [0, 0, 0]; for (const [fi, w] of at.at) { shapeAt(F, spec, fi, tmp); acc[0] += tmp[0] * w; acc[1] += tmp[1] * w; acc[2] += tmp[2] * w; }
        if (len(acc) <= FLOOR) continue; const fd = at.fade === undefined ? 1 : at.fade, d = td(back[s.main[i]], acc); for (let c = 0; c < 3; c++) arr[o * 3 + c] = isInt ? stored(d[c] * fd) : d[c] * fd; }
      q.addTarget(doc.createPrimitiveTarget(name).setAttribute('POSITION', doc.createAccessor(name).setType('VEC3').setArray(arr).setNormalized(isInt).setBuffer(buffer))); });
    /* the inside of the mouth is dark: it was skin-coloured, which nobody saw while the mouth could not open */
    { const C = q.getAttribute('COLOR_0'), store = storeColour(doc), el = []; if (C) for (const [i, o] of used) { const at = s.seat[i]; if (!at || !at.exact) continue; const dpt = F.lining.get(at.at[0][0]); if (!dpt) continue;
        const t = Math.min(1, (dpt - 1) / 2), c = [0.16 + (0.035 - 0.16) * t, 0.055 + (0.012 - 0.055) * t, 0.05 + (0.011 - 0.05) * t]; C.getElement(o, el); for (let k = 0; k < 3; k++) el[k] = store(c[k]); C.setElement(o, el); }
      /* the lips a little warmer and darker than the skin round them (owner, 29 November 2026: "a little different colour for the lips for details"): each lip
         takes its own skin's colour times LIP_TINT, so the change suits every skin tone */
      if (C) for (const [i, o] of used) { const at = s.seat[i]; if (!at || !at.exact) continue; const fi = at.at[0][0], w = F.lipW.get(fi); if (!w || F.lining.has(fi)) continue;
        const tint = F.lowerLip.has(fi) ? LIP_LOWER : LIP_TINT;   /* the upper lip a little darker than the lower, as lips are (the owner's photograph) */
        C.getElement(o, el); for (let k = 0; k < 3; k++) el[k] *= 1 - w * (1 - tint[k]); C.setElement(o, el); }
      /* the curve of the upper lip (owner, 29 November 2026: "a little cleft above the lip too.. not dramatic", "the top of the lip has a little cleft", and a
         photograph of the curve): a soft groove from the nose to the lip (the philtrum), the lip's top edge drawn into two low peaks with a dip between them
         (the bow), and a faint darker line along that edge. A fraction of a millimetre in the skin, a little in the colour. */
      shapeLip(F, s, q, used, C, store); }
    faceMesh.addPrimitive(q); made.push({ q, n: used.size, t: face.length / 3, piece: s });
    /* the piece it came from keeps the rest, with the points it no longer uses dropped */
    const drop = (A) => { if (A && A.listParents().every((x) => x.propertyType === 'Root')) A.dispose(); };   /* a list of numbers nothing uses any more must not stay in the file */
    if (!rest.length) { const olds = [...s.prim.listSemantics().map((k) => s.prim.getAttribute(k)), s.prim.getIndices()]; s.mesh.removePrimitive(s.prim); s.prim.dispose(); olds.forEach(drop); continue; }
    const keep = new Map(); for (const i of rest) if (!keep.has(i)) keep.set(i, keep.size);
    for (const sem of s.prim.listSemantics()) { const A = s.prim.getAttribute(sem); s.prim.setAttribute(sem, take(A, keep)); drop(A); }
    { const I = s.prim.getIndices(); s.prim.setIndices(I.clone().setArray((keep.size > 65535 ? Uint32Array : Uint16Array).from(rest, (i) => keep.get(i)))); drop(I); } }
  if (!made.length) throw new Error('no point of this face moves: is the field empty?');
  const lashes = addLashes(doc, F, made[0].q, names, specs, made[0].piece);
  faceMesh.setExtras({ targetNames: names }).setWeights(names.map(() => 0));
  const faceNode = doc.createNode('Face').setMesh(faceMesh).setSkin(first.skin), parent = first.node.getParentNode() || root.listScenes()[0];
  parent.addChild(faceNode);
  /* 3. whatever lies on the face's skin goes where the skin goes: a moustache, a beard, brows built as hair, the edge of a head wrap on the brow.
     A piece gets the shapes only if some point of it really moves; every other piece is left exactly as it was. */
  const riders = [];
  for (const mesh of new Set(pieces.map((x) => x.mesh))) { const parts = pieces.filter((x) => x.mesh === mesh); if (parts.some((x) => skins.includes(x) || (x.prim.getMaterial() && x.prim.getMaterial().getBaseColorTexture()))) continue;
    if (parts.some((x) => { const P = x.prim.getAttribute('POSITION'), C = P.getArray().constructor; return !(C === Float32Array || (C === Int16Array && P.getNormalized())); }) || parts.length !== mesh.listPrimitives().length) continue;
    const name = parts[0].node.getName(); let any = false;
    for (const x of parts) { const n = x.pos.length / 3; x.ride = new Array(n).fill(null); for (let i = 0; i < n; i++) { const p = [x.pos[i * 3], x.pos[i * 3 + 1], x.pos[i * 3 + 2]]; if (p[1] < yLow) continue; const r = rideSeat(F, p, name + ' ' + x.mat, noseY); if (!r) continue; x.ride[i] = r;
        if (!any) for (const spec of specs) { const acc = [0, 0, 0]; for (const [fi, w] of r.at) { shapeAt(F, spec, fi, tmp); acc[0] += tmp[0] * w; acc[1] += tmp[1] * w; acc[2] += tmp[2] * w; } if (len(acc) * r.fade > r.floor) { any = true; break; } } } }
    if (!any) continue;
    for (const x of parts) { const n = x.pos.length / 3, isInt = x.prim.getAttribute('POSITION').getArray().constructor !== Float32Array, back = x.JM.map((m) => inv3(m));
      names.forEach((nm, k) => { const arr = new (isInt ? Int16Array : Float32Array)(n * 3), spec = specs[k];
        for (let i = 0; i < n; i++) { const at = x.ride[i]; if (!at) continue; const acc = [0, 0, 0]; for (const [fi, w] of at.at) { shapeAt(F, spec, fi, tmp); acc[0] += tmp[0] * w; acc[1] += tmp[1] * w; acc[2] += tmp[2] * w; }
          if (len(acc) * at.fade <= FLOOR) continue; const d = td(back[x.main[i]], acc); for (let c = 0; c < 3; c++) arr[i * 3 + c] = isInt ? stored(d[c] * at.fade) : d[c] * at.fade; }
        x.prim.addTarget(doc.createPrimitiveTarget(nm).setAttribute('POSITION', doc.createAccessor(nm).setType('VEC3').setArray(arr).setNormalized(isInt).setBuffer(buffer))); }); }
    mesh.setExtras({ ...mesh.getExtras(), targetNames: names }).setWeights(names.map(() => 0)); riders.push(name); }
  /* 4. the teeth and the inside of the mouth */
  const teethRep = teeth ? addTeeth(doc, F, names, specs, first, parent, buffer) : null;
  /* 5. the eyes turn */
  const eyes = addGaze(doc, pieces, buffer);
  const scene = root.listScenes()[0]; if (scene) scene.setExtras({ ...scene.getExtras(), face: { standard: standard.version, shapes: names } });
  const liningHas = new Set(); for (const s of skins) for (const at of s.seat) if (at && at.exact && F.lining.has(at.at[0][0])) liningHas.add(at.at[0][0]);
  const rep = { joined, lining: +(liningHas.size / Math.max(1, F.lining.size)).toFixed(2), fit: { points: fit.n, same: fit.exact, off: fit.off, lips: +fit.lips.toFixed(2), meanMm: +(fit.mean * 1000).toFixed(3), maxMm: +(fit.max * 1000).toFixed(2) }, face: { points: made.reduce((a, m) => a + m.n, 0), tris: made.reduce((a, m) => a + m.t, 0) }, shapes: names.length, riders, teeth: teethRep, lashes, eyes };
  log(rep); return rep;
}

/* ---------- eyelashes ----------
   A short dark line of lashes along each upper lid, and a fainter, shorter one under the eye (owner, 29 November 2026: "the characters don't have any
   eyelashes.. just add a little accent set for details"). MakeHuman's head carries a guide strip for each of the four rows, which every expression unit moves
   with its lid, so the lashes blink with the eye. The guide is the full length of a painted lash (5 mm); drawn solid that is a visor, so each point is
   brought in towards the lid it grows from: a third to a half of the length, a little longer on a woman or a child. They are points of the Face piece
   itself, in their own dark colour, so they cost no extra drawing. */
function grow(prim, m) {   /* room for m more points in every list of the piece; returns the number of the first new one */
  const n = prim.getAttribute('POSITION').getCount(), re = (A) => { const size = A.getElementSize(), src = A.getArray(), dst = new src.constructor((n + m) * size); dst.set(src); A.setArray(dst); };
  for (const sem of prim.listSemantics()) re(prim.getAttribute(sem)); for (const t of prim.listTargets()) for (const sem of t.listSemantics()) re(t.getAttribute(sem));
  return n;
}
/* the lashes of a lash guide: a strip of points, a few rows deep and a dozen long, that wraps the lid's edge and stands out from it. Its outline has
   two long edges, one under the lid and one at the lashes' tips; the tips are the outline points furthest from the middle of the eyeball. From each tip
   the strip is walked back towards the eye, point by point; the last point before the edge under the lid is where that lash leaves the lid.
   Returns [{ root, tip }] along the lid. */
function lashColumns(F, ids, centre) {
  const set = new Set(ids), adj = new Map(ids.map((i) => [i, new Set()])), edges = new Map();
  for (const t of F.tris) { if (!set.has(t[0]) || !set.has(t[1]) || !set.has(t[2])) continue; for (let a = 0; a < 3; a++) { const x = t[a], y = t[(a + 1) % 3]; adj.get(x).add(y); adj.get(y).add(x); const k = x < y ? x + '_' + y : y + '_' + x; edges.set(k, (edges.get(k) || 0) + 1); } }
  const rim = new Set(); for (const [k, c] of edges) if (c === 1) k.split('_').forEach((v) => rim.add(+v));
  if (rim.size < 8) return [];
  const rho = (i) => Math.hypot(F.pos[i][0] - centre[0], F.pos[i][1] - centre[1], F.pos[i][2] - centre[2]), r = [...rim].map(rho);
  let lo = Math.min(...r), hi = Math.max(...r); for (let n = 0; n < 8; n++) { let a = 0, an = 0, b = 0, bn = 0; for (const v of r) { if (Math.abs(v - lo) < Math.abs(v - hi)) { a += v; an++; } else { b += v; bn++; } } if (an) lo = a / an; if (bn) hi = b / bn; }
  const isTip = (i) => Math.abs(rho(i) - hi) < Math.abs(rho(i) - lo), under = new Set([...rim].filter((i) => !isTip(i))), cols = [], seen = new Set();
  for (const tip of [...rim].filter(isTip)) { const path = [tip]; let cur = tip;
    for (let n = 0; n < 8 && !under.has(cur); n++) { let best = -1; for (const v of adj.get(cur)) if (best < 0 || rho(v) < rho(best)) best = v; if (best < 0 || rho(best) >= rho(cur)) break; path.push(best); cur = best; }
    if (!under.has(cur) || path.length < 3) continue; const root = path[path.length - 2]; if (seen.has(root)) continue; seen.add(root); cols.push({ root, tip }); }
  return cols.sort((x, y) => F.pos[x.root][0] - F.pos[y.root][0]);
}
function addLashes(doc, F, q, names, specs, piece) {
  const rows = [6, 7, 8, 9].map((k) => ({ upper: k === 7 || k === 9, ids: [] })); for (let i = 0; i < F.n; i++) { const k = F.kind[i]; if (k >= 6 && k <= 9) rows[k - 6].ids.push(i); }
  if (rows.every((r) => !r.ids.length)) return 0;
  const P = q.getAttribute('POSITION'); if (!(P.getNormalized() && P.getArray().constructor === Int16Array) && P.getArray().constructor !== Float32Array) return 0;
  const soft = F.gender < 0.5 || F.upscale > 1 ? 1.25 : 1, mm = 0.001 * (F.upscale || 1);   /* a woman's and a child's lashes are a little longer */
  const nearSkin = (p) => { let b = -1, bd = Infinity; for (const j of F.near(p, 0.012)) { if (F.kind[j] !== 0 || F.lining.has(j)) continue; const o = F.pos[j], d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (d < bd) { bd = d; b = j; } } return [b, bd]; };
  const pts = [], cols = [], nrm = [], idx = [], src = [], store = storeColour(doc);
  const eyeAt = (k) => { const c = [0, 0, 0]; let n = 0; for (let i = 0; i < F.n; i++) if (F.kind[i] === k) { n++; for (let e = 0; e < 3; e++) c[e] += F.pos[i][e]; } return n ? c.map((v) => v / n) : null; }, eyes = [eyeAt(4), eyeAt(4), eyeAt(5), eyeAt(5)];
  for (const [ri, row] of rows.entries()) { if (!eyes[ri] || !row.ids.length) continue; const colsOf = lashColumns(F, row.ids, eyes[ri]); if (colsOf.length < 4) continue;
    const longest = (row.upper ? 1.7 : 0.7) * soft * mm, col = row.upper ? [0.014, 0.010, 0.009] : [0.085, 0.05, 0.038], n = colsOf.length, base = pts.length;
    colsOf.forEach((c, k) => { const r = F.pos[c.root], t = F.pos[c.tip], dv = sub(t, r), dl = len(dv) || 1, u = k / (n - 1), taper = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)) ** 0.9), reach = Math.min(dl, longest * taper), kk = reach / dl;
      const [sk] = nearSkin(r), up = sk >= 0 ? F.nor[sk] : [0, 0, 1], lift = 0.00018;
      pts.push([r[0] + up[0] * lift, r[1] + up[1] * lift, r[2] + up[2] * lift]); src.push([c.root, c.root, 0]); nrm.push(up); cols.push(col);
      pts.push([r[0] + up[0] * lift + dv[0] * kk, r[1] + up[1] * lift + dv[1] * kk, r[2] + up[2] * lift + dv[2] * kk]); src.push([c.tip, c.root, kk]); nrm.push(up); cols.push(col); });
    for (let k = 0; k < n - 1; k++) { const a = base + k * 2, b = a + 1, c = a + 2, e = a + 3; idx.push(a, c, e, a, e, b, a, e, c, a, b, e); } }   /* both sides: a lash is seen from above and from below */
  if (!idx.length) return 0;
  const head = piece.head >= 0 ? piece.head : 0, M = piece.JM[head], back = invAffine(M), back3 = inv3(M), n0 = grow(q, pts.length);
  const N = q.getAttribute('NORMAL'), C = q.getAttribute('COLOR_0'), J = q.getAttribute('JOINTS_0'), W = q.getAttribute('WEIGHTS_0'), a = [0, 0, 0], b2 = [0, 0, 0];
  pts.forEach((p, i) => { const o = n0 + i; P.setElement(o, tp(back, p)); if (N) { const ln = td(back3, nrm[i]), l = len(ln) || 1; N.setElement(o, [ln[0] / l, ln[1] / l, ln[2] / l]); }
    if (C) C.setElement(o, C.getElementSize() === 4 ? [store(cols[i][0]), store(cols[i][1]), store(cols[i][2]), 1] : cols[i].map(store)); if (J) J.setElement(o, [head, 0, 0, 0]); if (W) W.setElement(o, [1, 0, 0, 0]); });
  q.listTargets().forEach((t, k) => { const T = t.getAttribute('POSITION'), spec = specs[k]; pts.forEach((_, i) => { const [pi, si, kk] = src[i]; shapeAt(F, spec, pi, a); shapeAt(F, spec, si, b2);   /* the lid's own movement, and as much of the guide's beyond it as the lash is long */
    T.setElement(n0 + i, td(back3, [b2[0] + (a[0] - b2[0]) * kk, b2[1] + (a[1] - b2[1]) * kk, b2[2] + (a[2] - b2[2]) * kk])); }); });
  const I = q.getIndices(), old = I.getArray(), all = new (n0 + pts.length > 65535 ? Uint32Array : old.constructor)(old.length + idx.length); all.set(old); idx.forEach((v, i) => { all[old.length + i] = n0 + v; }); I.setArray(all);
  void names; return idx.length / 6;
}

/* ---------- the teeth ----------
   Two rows of separate teeth with their gums, and a tongue (material "Teeth"), made here for each head and following its head bone.
   MakeHuman's head carries only rough guides for them (two blocks and a tongue shape). The guides say where the rows stand and how the lower jaw moves
   in each expression unit; the teeth themselves are drawn tooth by tooth along the guide's arch, each a little rounded with a groove between it and the
   next, so an open mouth shows teeth and not a white bar (owner, 29 November 2026: "The teeth look like a solid block. A little definition" and
   "it looks like he doesn't have top teeth"). The upper front teeth end 2 mm below where the lips meet, so they show as soon as the lips part. */
const UPPER = { w: [8.6, 6.8, 7.6, 7.0, 6.6, 10.0, 9.5], h: [10.0, 8.6, 9.8, 7.6, 7.0, 6.4, 6.0], rise: [0, 0.7, 0.2, 0.9, 1.1, 1.5, 1.9], deep: [2.4, 2.4, 4.0, 6.0, 6.5, 8.5, 8.5] };   /* millimetres, from the middle tooth back: width, crown height, how far its edge sits above the front teeth's, thickness */
const LOWER = { w: [5.3, 5.8, 6.8, 7.0, 7.0, 10.5, 10.0], h: [8.4, 8.6, 9.4, 7.6, 7.0, 6.2, 5.8], rise: [0, 0, 0.2, 0.9, 1.1, 1.5, 1.9], deep: [2.2, 2.2, 3.8, 6.0, 6.5, 8.5, 8.5] };
const ENAMEL = [0.69, 0.64, 0.52], GUM = [0.44, 0.17, 0.165], TONGUE = [0.13, 0.04, 0.037];
function solve4(A, b) { const n = 4, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; if (Math.abs(M[c][c]) < 1e-14) return [0, 0, 0, 0]; for (let r = 0; r < n; r++) { if (r === c) continue; const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; } } return M.map((r, i) => r[n] / r[i]); }
/* how the lower jaw moves in a shape, as one smooth rule for every point of it (a small turn about the jaw's hinge is a straight-line rule):
   fitted to the movement of the lower-teeth guide, so every lower tooth, the gum under it and the tongue move as one piece */
function jawRule(F, spec, lo) {
  const c = [0, 0, 0]; for (const i of lo) for (let k = 0; k < 3; k++) c[k] += F.pos[i][k] / lo.length;
  const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], B = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], d = [0, 0, 0]; let any = false;
  for (const i of lo) { const r = [1, F.pos[i][0] - c[0], F.pos[i][1] - c[1], F.pos[i][2] - c[2]]; shapeAt(F, spec, i, d); if (len(d) > 1e-6) any = true; for (let a = 0; a < 4; a++) { for (let b2 = 0; b2 < 4; b2++) A[a][b2] += r[a] * r[b2]; for (let k = 0; k < 3; k++) B[k][a] += r[a] * d[k]; } }
  if (!any) return null; for (let a = 1; a < 4; a++) A[a][a] += 1e-9;
  const X = [0, 1, 2].map((k) => solve4(A.map((r) => r.slice()), B[k]));
  return (p) => { const r = [1, p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return X.map((x) => x[0] * r[0] + x[1] * r[1] + x[2] * r[2] + x[3] * r[3]); };
}
/* the arch of a row of teeth: the outer edge of its guide, as a line from the back on one side, round the front, to the back on the other */
function archOf(F, list, z0, grow) {
  const N = 48, pol = list.map((i) => [Math.atan2(F.pos[i][0], F.pos[i][2] - z0), Math.hypot(F.pos[i][0], F.pos[i][2] - z0)]), raw = [];
  for (let k = 0; k <= N; k++) { const th = -Math.PI / 2 + Math.PI * k / N; let r = 0; for (const [a, rr] of pol) if (Math.abs(a - th) < Math.PI / 14) r = Math.max(r, rr); raw.push(r); }
  const sm = raw.map((_, k) => { let s2 = 0, n = 0; for (let j = -3; j <= 3; j++) { const r = raw[Math.min(N, Math.max(0, k + j))]; if (r > 0) { s2 += r; n++; } } return n ? s2 / n + grow : 0; });
  /* behind the eye teeth the row stands a little in from its guide, as real back teeth stand clear of the cheek (the dark space at the corners of a smile) */
  const sym = sm.map((r, k) => (r + sm[N - k]) / 2), pts = sym.map((r, k) => { const th = -Math.PI / 2 + Math.PI * k / N, a = Math.abs(th), inK = 1 - 0.07 * Math.max(0, Math.min(1, (a - 0.6) / 0.6)); return [Math.sin(th) * r * inK, z0 + Math.cos(th) * r]; });
  const cum = [0]; for (let k = 1; k <= N; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const mid = cum[N / 2], half = cum[N] - mid;
  /* the point s metres along the arch from its middle (to the person's left when s is positive), and the way out of the mouth there */
  const at = (s) => { const t = Math.max(0, Math.min(cum[N], mid + s)); let k = 1; while (k < N && cum[k] < t) k++; const u = (t - cum[k - 1]) / Math.max(1e-9, cum[k] - cum[k - 1]), a = pts[k - 1], b = pts[k];
    const tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1; return { x: a[0] + tx * u, z: a[1] + tz * u, nx: -tz / tl, nz: tx / tl }; };   /* (nx, nz) points out of the mouth, towards the lips and cheeks */
  return { at, half };
}
function buildTeeth(F, names, specs, fit = { up: 0, lo: 0 }) {   /* fit: how far each row is drawn in from its guide, metres (fitTeeth) */
  const up = [], lo = [], tongue = []; for (let i = 0; i < F.n; i++) { if (F.kind[i] === 1) up.push(i); else if (F.kind[i] === 2) lo.push(i); else if (F.kind[i] === 3) tongue.push(i); }
  if (up.length < 8 || lo.length < 8) return null;
  const z0 = Math.min(...up.map((i) => F.pos[i][2])), archU0 = archOf(F, up, z0, 0.0008), k = Math.max(0.78, Math.min(1.18, archU0.half / 0.0700)), mm = 0.001 * k, archU = fit.up ? archOf(F, up, z0, 0.0008 - fit.up) : archU0;
  const jawSpec = Object.entries({ 'mouth-open': 1 }), d = [0, 0, 0];
  /* where the lips meet at the middle: the top of the lip that goes down with the jaw */
  let seam = -Infinity; for (const i of F.lips) { if (Math.abs(F.pos[i][0]) > 5 * mm) continue; shapeAt(F, jawSpec, i, d); if (d[1] < -0.008 * k) seam = Math.max(seam, F.pos[i][1]); }
  if (!isFinite(seam)) seam = (Math.min(...up.map((i) => F.pos[i][1])) + Math.max(...lo.map((i) => F.pos[i][1]))) / 2;
  const edge = seam - 2.0 * mm;   /* the biting edge of the upper front teeth */
  const pts = [], cols = [], idx = [], jaw = [];   /* jaw[i]: how much of the lower jaw's movement the point takes */
  const put = (x, y, z, col, j) => { pts.push([x, y, z]); cols.push(col); jaw.push(j); return pts.length - 1; }, quad = (a, b, c, e) => idx.push(a, b, c, a, c, e);
  const shade = (c, f) => [c[0] * f, c[1] * f, c[2] * f], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  /* a row is one closed strip round the arch: each tooth is four columns of points (its two rounded edges set back, to make the groove between it and the
     next), and every column is joined to the next one, across the grooves too, so nothing can be seen between two teeth or behind them */
  const row = (T, arch, lower) => { const dir = lower ? -1 : 1, first = {};   /* an upper tooth hangs down from its gum, a lower one stands up from it */
    const strip = (a, b, flip) => { const Q = (p, q2, r, t) => (flip ? quad(p, q2, r, t) : quad(p, t, r, q2)); Q(a, b, b + 1, a + 1); Q(a + 1, b + 1, b + 2, a + 2); Q(a + 3, b + 3, b, a); Q(a + 4, b + 4, b + 3, a + 3); Q(a + 5, b + 5, b + 6, a + 6); };
    for (const side of [1, -1]) { let s = 0; const columns = [], flip = (side === 1) === !lower;
      for (let t = 0; t < T.w.length - (fit.drop || 0); t++) { const w = T.w[t] * mm, h = T.h[t] * mm, s0 = s, s1 = s + w; s = s1; if (s1 > arch.half - 0.5 * mm) break;
        const yEdge = (lower ? edge + 1.2 * mm * (t < 3 ? 1 : 0) : edge) + T.rise[t] * mm, yGum = yEdge + dir * h, yTop = yGum + dir * 5.5 * mm, deep = T.deep[t] * mm, front = t < 3;
        const U = [0.0, 0.2, 0.8, 1.0], inset = [0.95, 0, 0, 0.95], g = 0.12 * mm, jw = lower ? 1 : 0;
        const P = (u, y, back, col) => { const a = arch.at(side * (s0 + g + u * (w - 2 * g))); return put(a.x - a.nx * back, y, a.z - a.nz * back, col, jw); };
        for (let c = 0; c < U.length; c++) { const e = inset[c] * mm, groove = e ? 0.6 : 1, round = front && e ? 0.7 * mm : e ? 0.35 * mm : 0; columns.push(pts.length);
          P(U[c], yEdge + dir * round, e + 0.45 * mm, shade(ENAMEL, groove * 0.96));                 /* 0 the biting edge, rounded back a little */
          P(U[c], yEdge + dir * (h * 0.45), e - 0.25 * mm, shade(ENAMEL, groove));                    /* 1 the fullest part of the crown */
          P(U[c], yGum, e + 0.35 * mm, shade(mix(ENAMEL, [0.56, 0.47, 0.33], 0.55), groove));          /* 2 the neck of the tooth, a little darker */
          P(U[c], yEdge + dir * 0.15 * mm, e + deep, shade(ENAMEL, 0.3 * groove));                    /* 3 the back of the biting surface */
          P(U[c], yGum, e + deep + 0.6 * mm, shade(ENAMEL, 0.14));                                    /* 4 the inner side at the gum */
          P(U[c], yGum, e + 0.30 * mm, GUM);                                                          /* 5 the gum's edge on the tooth */
          P(U[c], yTop, 0.9 * mm, shade(GUM, 0.8));                                                   /* 6 the gum, up to where the lip covers it */
        } }
      for (let i = 0; i + 1 < columns.length; i++) strip(columns[i], columns[i + 1], flip);
      first[side] = columns[0]; }
    if (first[1] !== undefined && first[-1] !== undefined) strip(first[-1], first[1], !lower); };   /* the two middle teeth meet */
  row(UPPER, archU, false);
  row(LOWER, archOf(F, up, z0, 0.0008 - 1.5 * mm - Math.max(fit.lo, fit.up)), true);   /* the lower row stands just inside the upper, as teeth do when they close */
  const teethPts = pts.length;
  /* the tongue: MakeHuman's own tongue shape, lying in the lower jaw and going with it */
  /* (the guide is a fat tongue that fills the mouth to the palate: here it is flattened to lie below the lower teeth's edge, and set back behind them) */
  const tLow = Math.min(...tongue.map((i) => F.pos[i][1])), tTop = edge + 1.2 * mm - 2.4 * mm, tK = Math.min(1, (tTop - tLow) / Math.max(1e-6, Math.max(...tongue.map((i) => F.pos[i][1])) - tLow));
  const num = new Map(); for (const i of tongue) { num.set(i, pts.length); const p = F.pos[i]; put(p[0] * 0.92, tLow + (p[1] - tLow) * tK * (0.5 + 0.5 * Math.max(0, Math.min(1, (p[2] - z0 - 0.004) / 0.03))), p[2] - 3.0 * mm, shade(TONGUE, 0.22 + 0.78 * Math.max(0, Math.min(1, (p[2] - z0 - 0.008) / 0.034)) ** 1.5), 1); }
  for (const t of F.tris) if (num.has(t[0]) && num.has(t[1]) && num.has(t[2])) idx.push(num.get(t[0]), num.get(t[1]), num.get(t[2]));
  /* normals from the faces */
  const nor = pts.map(() => [0, 0, 0]);
  for (let t = 0; t < idx.length; t += 3) { const a = pts[idx[t]], b = pts[idx[t + 1]], c = pts[idx[t + 2]], u = sub(b, a), v = sub(c, a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of [idx[t], idx[t + 1], idx[t + 2]]) for (let q = 0; q < 3; q++) nor[i][q] += n[q]; }
  /* each shape: the lower jaw's rule for it, by how much of the jaw each point takes */
  const moves = specs.map((spec) => { const rule = jawRule(F, spec, lo); return rule ? pts.map((p, i) => (jaw[i] ? rule(p).map((v) => v * jaw[i]) : null)) : null; });
  /* how far inside the face the teeth stand at rest: from each tooth point a line straight out of the mouth must meet the outer skin, and the nearest such
     meeting is the clearance. A line that meets no skin is a tooth outside the face (reported as a negative number). */
  const outer = F.tris.filter((t) => !F.kind[t[0]] && !F.kind[t[1]] && !F.kind[t[2]] && !(F.lining.has(t[0]) && F.lining.has(t[1]) && F.lining.has(t[2])) && Math.abs(F.pos[t[0]][1] - edge) < 0.05 && F.pos[t[0]][2] > z0 - 0.03);
  const hitAt = (o, dv, t) => { const a = F.pos[t[0]], e1 = sub(F.pos[t[1]], a), e2 = sub(F.pos[t[2]], a), pv = [dv[1] * e2[2] - dv[2] * e2[1], dv[2] * e2[0] - dv[0] * e2[2], dv[0] * e2[1] - dv[1] * e2[0]], det = dot(e1, pv); if (Math.abs(det) < 1e-12) return -1;
    const tv = sub(o, a), u = dot(tv, pv) / det; if (u < 0 || u > 1) return -1; const qv = [tv[1] * e1[2] - tv[2] * e1[1], tv[2] * e1[0] - tv[0] * e1[2], tv[0] * e1[1] - tv[1] * e1[0]], v = dot(dv, qv) / det; if (v < 0 || u + v > 1) return -1; return dot(e2, qv) / det; };
  let clear = Infinity, outside = 0; for (let i = 0; i < teethPts; i++) { const p = pts[i], dv0 = [p[0], 0, p[2] - z0 - 0.015], dl = len(dv0) || 1, dv = [dv0[0] / dl, 0, dv0[2] / dl]; let far = -1, nearest = Infinity;
    for (const t of outer) { const h = hitAt(p, dv, t); if (h > 0) { far = Math.max(far, h); nearest = Math.min(nearest, h); } }
    if (far < 0) outside++; else clear = Math.min(clear, far); }   /* the furthest meeting is the outside of the lip or cheek */
  if (outside) clear = -outside;
  void names; return { pts, nor, cols, idx, moves, teethPts, clear, jaw, z0, edge };
}
/* The teeth must stay behind the lips and cheeks in every face, not only at rest: a smile or a wide "ee" pulls the lips back over them, and a row placed
   from the guides alone then stood in front of the lips (owner, 29 November 2026: "it makes the upper teeth look like it's coming out of their mouth").
   For each pose below, the skin and the teeth are moved by the pose's shapes, and from the middle of the mouth a line is drawn out through every tooth
   point: the first skin it meets (the lips or cheeks, not the mouth's own lining) must be at least MARGIN beyond the tooth. A row that fails anywhere is
   drawn in a little and tried again. Returns the teeth and how many points still fail (0 when they fit). */
const FIT_POSES = [{}, { JawOpen: 1 }, { JawOpen: 0.5 }, { Wide: 1 }, { Wide: 0.7, JawOpen: 0.35 }, { Smile: 1 }, { Smile: 0.8, Part: 0.8 }, { Smile: 0.6, JawOpen: 0.5 }, { Part: 1, Wide: 0.6 }, { LipUp: 1 }, { Frown: 1 }, { Round: 1 }, { Round: 0.8, JawOpen: 0.4 }, { Press: 1 }];
const MARGIN = 0.0008;
export function fitTeeth(F, names, specs) {
  const byName = Object.fromEntries(names.map((n, k) => [n, k])), skinTris = F.tris.filter((t) => !F.kind[t[0]] && !F.kind[t[1]] && !F.kind[t[2]] && !(F.lining.has(t[0]) || F.lining.has(t[1]) || F.lining.has(t[2])));
  /* when only the back-most teeth still come through (the corners of the mouth, where the cheek meets the lips), a row one tooth shorter is tried, then two:
     the whole row drawn further in would put the front teeth too far back */
  let best = null;
  for (let drop = 0; drop <= 2; drop++) { const r = fitRows(F, names, specs, byName, skinTris, drop); if (!best || r.bad < best.bad || (r.bad === best.bad && r.fit.up + r.fit.lo < best.fit.up + best.fit.lo)) best = r; if (!r.bad) break; }
  return best;
}
function fitRows(F, names, specs, byName, skinTris, drop) {
  let fit = { up: 0, lo: 0, drop }, T = null, bad = 0, through = 0;   /* bad: within MARGIN of the lips (steers the fit); through: at or in front of them (reported) */
  for (let round = 0; round < 12; round++) {
    T = buildTeeth(F, names, specs, fit); if (!T) return { T: null, bad: 0, fit };
    const near = skinTris.filter((t) => Math.abs(F.pos[t[0]][1] - T.edge) < 0.04 && F.pos[t[0]][2] > T.z0 - 0.04);
    let worst = { up: 0, lo: 0 }; bad = 0; through = 0; const d = [0, 0, 0];
    for (const pose of FIT_POSES) { const ws = Object.entries(pose).filter(([n]) => byName[n] !== undefined);
      const posed = new Map(); const P = (i) => { let q = posed.get(i); if (q) return q; q = F.pos[i].slice(); for (const [n, w] of ws) { shapeAt(F, specs[byName[n]], i, d); q[0] += d[0] * w; q[1] += d[1] * w; q[2] += d[2] * w; } posed.set(i, q); return q; };
      for (let i = 0; i < T.teethPts; i++) { const p = T.pts[i].slice(); for (const [n, w] of ws) { const mv = T.moves[byName[n]]; if (mv && mv[i]) for (let c = 0; c < 3; c++) p[c] += mv[i][c] * w; }
        const o = [0, p[1], T.z0 - 0.012], dv0 = sub(p, o); dv0[1] = 0; const dist = len(dv0); if (dist < 1e-6) continue; const dv = dv0.map((v) => v / dist);
        let hit = Infinity; for (const t of near) { const a = P(t[0]), b = P(t[1]), c = P(t[2]); if (Math.abs(a[1] - p[1]) > 0.012) continue; const e1 = sub(b, a), e2 = sub(c, a), pv = [dv[1] * e2[2] - dv[2] * e2[1], dv[2] * e2[0] - dv[0] * e2[2], dv[0] * e2[1] - dv[1] * e2[0]], det = dot(e1, pv); if (Math.abs(det) < 1e-12) continue;
          const tv = sub(o, a), u = dot(tv, pv) / det; if (u < 0 || u > 1) continue; const qv = [tv[1] * e1[2] - tv[2] * e1[1], tv[2] * e1[0] - tv[0] * e1[2], tv[0] * e1[1] - tv[1] * e1[0]], v = dot(dv, qv) / det; if (v < 0 || u + v > 1) continue; const h = dot(e2, qv) / det; if (h > 0 && h < hit) hit = h; }
        const over = dist + MARGIN - hit; if (dist + 0.0002 > hit) through++; if (over > 0) { bad++; const r = T.jaw[i] ? 'lo' : 'up'; worst[r] = Math.max(worst[r], Math.min(over, 0.004)); } } }
    if (!bad) break;
    if (fit.up + fit.lo > 0.009) break;   /* drawn in 9 mm and still not clear: leave it for a person to look at (reported) */
    fit = { up: fit.up + (worst.up ? worst.up + 0.0002 : 0), lo: fit.lo + (worst.lo ? worst.lo + 0.0002 : 0), drop }; }
  return { T, bad: through, fit };
}
const FIT_CACHE = new Map();   /* one fit per face field: every copy of a body shares it */
function addTeeth(doc, F, names, specs, first, parent, buffer) {
  const ck = (F.name || '') + '|' + names.join(','); let fr = FIT_CACHE.get(ck); if (!fr) { fr = fitTeeth(F, names, specs); FIT_CACHE.set(ck, fr); }
  const T = fr.T; if (!T) return null;
  const P0 = first.prim.getAttribute('POSITION'), isInt = P0.getArray().constructor === Int16Array && P0.getNormalized(); if (!isInt && P0.getArray().constructor !== Float32Array) return null;
  const head = first.head >= 0 ? first.head : 0, M = first.JM[head], back = invAffine(M), back3 = inv3(M), n = T.pts.length;
  const pos = new (isInt ? Int16Array : Float32Array)(n * 3), nor = new Int8Array(n * 3), col = new Uint8Array(n * 4), jn = new Uint8Array(n * 4), wt = new Uint8Array(n * 4), store = storeColour(doc);
  for (let i = 0; i < n; i++) { const l = tp(back, T.pts[i]), ln = td(back3, T.nor[i]), ll = len(ln) || 1;
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = isInt ? Math.round(l[k] * 32767) : l[k]; nor[i * 3 + k] = Math.round(ln[k] / ll * 127); col[i * 4 + k] = Math.round(store(T.cols[i][k]) * 255); }
    col[i * 4 + 3] = 255; jn[i * 4] = head; wt[i * 4] = 255; }
  const acc = (name, type, arr, normd) => doc.createAccessor(name).setType(type).setArray(arr).setNormalized(!!normd).setBuffer(buffer);
  let mat = doc.getRoot().listMaterials().find((m) => m.getName() === 'Teeth'); if (!mat) mat = doc.createMaterial('Teeth').setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.45).setMetallicFactor(0).setDoubleSided(true);
  const prim = doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('', 'VEC3', pos, isInt)).setAttribute('NORMAL', acc('', 'VEC3', nor, true)).setAttribute('COLOR_0', acc('', 'VEC4', col, true)).setAttribute('JOINTS_0', acc('', 'VEC4', jn, false)).setAttribute('WEIGHTS_0', acc('', 'VEC4', wt, true)).setIndices(acc('', 'SCALAR', Uint16Array.from(T.idx), false));
  names.forEach((name, k) => { const arr = new (isInt ? Int16Array : Float32Array)(n * 3), mv = T.moves[k];
    if (mv) for (let i = 0; i < n; i++) { if (!mv[i]) continue; const dl = td(back3, mv[i]); for (let q = 0; q < 3; q++) arr[i * 3 + q] = isInt ? stored(dl[q]) : dl[q]; }
    prim.addTarget(doc.createPrimitiveTarget(name).setAttribute('POSITION', acc(name, 'VEC3', arr, isInt))); });
  const mesh = doc.createMesh('Teeth').addPrimitive(prim).setExtras({ targetNames: names }).setWeights(names.map(() => 0));
  parent.addChild(doc.createNode('Teeth').setMesh(mesh).setSkin(first.skin).setExtras({ hidden: true }));   /* not drawn until the mouth opens (engine/loader.js, engine/face.js) */
  return { tris: T.idx.length / 3, clearMm: T.clear < 0 ? T.clear : +(T.clear * 1000).toFixed(1), fitMm: [+(fr.fit.up * 1000).toFixed(1), +(fr.fit.lo * 1000).toFixed(1)], dropped: fr.fit.drop || 0, stillOut: fr.bad };   /* a negative number: that many tooth points stand outside the skin */
}
/* a colour (linear light, 0 to 1) as this body stores its colours: an older body's are read through one more curve when it loads (engine/colours.js) */
function storeColour(doc) { const linear = (doc.getRoot().listScenes()[0]?.getExtras() || {}).vertexColorSpace === 'linear'; return (v) => (linear ? v : (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); }

/* The eyes: each eyeball turns about its own centre. LookX at 1 looks GAZE to the person's left (the viewer's right when they face you), at -1 to their right;
   LookY at 1 looks up. A shape key moves points in straight lines, so a turn is only near enough true while it is small: GAZE is the most either may be asked for. */
export const GAZE = 0.3;   /* radians, about 17 degrees: further, and the edge of the drawn eyeball shows */
function addGaze(doc, pieces, buffer) {
  let done = 0;
  for (const x of pieces) { if (!x.prim.getMaterial() || !x.prim.getMaterial().getBaseColorTexture() || !/low-poly|Eye/i.test(x.node.getName() + ' ' + x.mat)) continue;
    const P = x.prim.getAttribute('POSITION'), Ctor = P.getArray().constructor, isInt = Ctor === Int16Array && P.getNormalized(); if (!isInt && Ctor !== Float32Array) continue;
    const n = x.pos.length / 3, side = [[], []]; for (let i = 0; i < n; i++) side[x.pos[i * 3] > 0 ? 0 : 1].push(i); if (side[0].length < 6 || side[1].length < 6) continue;
    const back = x.JM.map((m) => inv3(m)), ax = new (isInt ? Int16Array : Float32Array)(n * 3), ay = new (isInt ? Int16Array : Float32Array)(n * 3), s = Math.sin(GAZE), c = Math.cos(GAZE);
    for (const list of side) { const cen = [0, 0, 0]; for (const i of list) for (let k = 0; k < 3; k++) cen[k] += x.pos[i * 3 + k] / list.length;
      /* the ball's centre is behind the middle of what is drawn (the front of the ball): take the ball's radius from its width */
      let w = 0; for (const i of list) w = Math.max(w, Math.abs(x.pos[i * 3] - cen[0])); let zMax = -9; for (const i of list) zMax = Math.max(zMax, x.pos[i * 3 + 2]); const centre = [cen[0], cen[1], zMax - w];
      for (const i of list) { const r = [x.pos[i * 3] - centre[0], x.pos[i * 3 + 1] - centre[1], x.pos[i * 3 + 2] - centre[2]];
        const dx = [r[0] * c + r[2] * s - r[0], 0, -r[0] * s + r[2] * c - r[2]], dy = [0, r[1] * c + r[2] * s - r[1], -r[1] * s + r[2] * c - r[2]];   /* a turn about the up axis (to the person's left), and about the side axis (up) */
        const lx = td(back[x.main[i]], dx), ly = td(back[x.main[i]], dy); for (let k = 0; k < 3; k++) { ax[i * 3 + k] = isInt ? Math.round(lx[k] * 32767) : lx[k]; ay[i * 3 + k] = isInt ? Math.round(ly[k] * 32767) : ly[k]; } } }
    for (const [name, arr] of [['LookX', ax], ['LookY', ay]]) x.prim.addTarget(doc.createPrimitiveTarget(name).setAttribute('POSITION', doc.createAccessor(name).setType('VEC3').setArray(arr).setNormalized(isInt).setBuffer(buffer)));
    /* every piece of one mesh must carry the same shapes: on a joined body the eyes share a mesh with the painted body, so they move to a mesh of their own */
    let mesh = x.mesh; if (mesh.listPrimitives().length > 1) { mesh.removePrimitive(x.prim); mesh = doc.createMesh('Eyes').addPrimitive(x.prim); (x.node.getParentNode() || doc.getRoot().listScenes()[0]).addChild(doc.createNode('Eyes').setMesh(mesh).setSkin(x.skin)); }
    mesh.setExtras({ ...mesh.getExtras(), targetNames: ['LookX', 'LookY'] }).setWeights([0, 0]); done++; }
  return done;
}
