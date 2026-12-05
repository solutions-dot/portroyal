/* engine/audit-course.js: boats in a camera scene point the way they go (owner, 26 November 2026: "the canoe direction to the boat to trade is
   completely off.. and so is the rowing out to east.. boats point in wrong direction"). Xaymaca's canoes slid sideways along the coast and the
   trading canoe crossed the bay turned 70 degrees off its course; nothing checked it.

   auditCourse(Q, { films, from = 0, to = 40, step = 1, tol = 25 }) -> lines.
   Every object in the place marked userData.bow ('x', '-x', 'z' or '-z': the local axis its bow points along; engine/boats.js dugOut sets 'x')
   is followed through each of the place's camera scenes (Q.films[id](t, Q), t from `from` to `to`). Whenever it moves more than 8 cm in half a second
   its bow must point within `tol` degrees of the way it moves. A boat that only drifts or bobs is not judged. Each scene is reset with t = -1 after.
   Boats hidden at the audit's story step are shown while the scenes run, then hidden again (the scene itself may not show them). */
import * as THREE from 'three';

const AXIS = { x: [1, 0, 0], '-x': [-1, 0, 0], z: [0, 0, 1], '-z': [0, 0, -1] };

/* auditBoatShell(root) -> lines. The timbers inside a planked boat (engine/boats.js rowBoat: ribs, riser, thwarts, knees, bottom boards) stay inside
   its planking (owner, 5 December 2026: "what are those jagged stilts coming up on the edges of the boat"). The ribs' corners, the bow thwart's
   forward corner, the riser's lower edge and the outer bottom boards all came out through the hull, each a few millimetres to 2 cm, because each
   was fitted to the hull's width at one height or one point while the hull leans in and narrows toward the bow. Every timber point below the
   rubbing strake and away from the keel must lie inside the hull's own section (userData.halfAt); one more than 1 mm out is reported. */
export function auditBoatShell(root) {
  const out = [], v = new THREE.Vector3(), M = new THREE.Matrix4(), L = new THREE.Matrix4();
  root.traverse((boat) => { const u = boat.userData; if (!u || typeof u.halfAt !== 'function' || typeof u.rubY !== 'function') return;
    const worst = new Map();
    boat.traverse((m) => { if (!m.isMesh || m.name !== 'boatTimber' || !m.geometry.attributes.position) return;
      const chain = []; for (let q = m; q && q !== boat; q = q.parent) chain.unshift(q); M.identity(); for (const q of chain) { L.compose(q.position, q.quaternion, q.scale); M.multiply(L); }
      const P = m.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); const z = Math.abs(v.z); if (z < 0.05 || v.y > u.rubY(v.x) - 0.03) continue;
        const h = u.halfAt(v.x, v.y); if (!(h > 0)) continue; const e = z - h; if (e > 0.001) { const k = v.x.toFixed(1) + ',' + v.y.toFixed(2); if (!worst.has(k) || worst.get(k) < e) worst.set(k, e); } } });
    for (const [k, e] of worst) out.push((boat.name || 'a boat') + ': a timber comes out through the planking by ' + Math.round(e * 1000) + ' mm at x,y ' + k);
  });
  return out;
}

/* auditBoatClear(root) -> lines. Nothing solid from outside a rowBoat stands inside its hull (5 December 2026: the Pirates of Negril boat at the
   landing steps lay across the stairs, the treads inside its hull, and no check saw it). Points on a grid inside the hull, from the bottom boards
   to just under the gunwale, are tested against every mesh in the place that is not part of the boat itself (its own gear and crew are inside on
   purpose), merged meshes included: a point is inside a mesh when a ray straight up and a ray straight down from it each cross its surface an odd
   number of times (an open sheet above or below crosses only one). A mesh holding three or more points is reported. The sky, the sea, the ground and
   anything over 40 m across, skinned bodies and anything marked userData.soft are left out. */
export function auditBoatClear(root) {
  const out = [], V3 = THREE.Vector3, cands = [];
  root.updateMatrixWorld(true);
  root.traverse((m) => { if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
    for (let q = m; q; q = q.parent) if (!q.visible || (q.userData && (q.userData.soft || typeof q.userData.rubY === 'function'))) return;
    const g = m.geometry; g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(m.matrixWorld), sz = bb.getSize(new V3()); if (sz.x > 40 || sz.y > 40 || sz.z > 40) return;
    cands.push({ m, bb }); });
  const tris = (m) => { if (m.__tris) return m.__tris; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, t = new Float32Array(n * 3), v = new V3();
    for (let k = 0; k < n; k++) { v.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(m.matrixWorld); t[k * 3] = v.x; t[k * 3 + 1] = v.y; t[k * 3 + 2] = v.z; } return (m.__tris = t); };
  /* crossings of the vertical ray from p, up (dir 1) or down (dir -1): the triangle's footprint holds p's x,z and the crossing lies on that side */
  const cross = (t, p, dir) => { let c = 0; for (let k = 0; k < t.length; k += 9) { const ax = t[k], az = t[k + 2], bx = t[k + 3], bz = t[k + 5], cx = t[k + 6], cz = t[k + 8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-12) continue;
      const l1 = ((bz - cz) * (p.x - cx) + (cx - bx) * (p.z - cz)) / d, l2 = ((cz - az) * (p.x - cx) + (ax - cx) * (p.z - cz)) / d, l3 = 1 - l1 - l2; if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      const y = l1 * t[k + 1] + l2 * t[k + 4] + l3 * t[k + 7]; if ((y - p.y) * dir > 0) c++; } return c; };
  root.traverse((boat) => { const u = boat.userData; if (!u || typeof u.halfAt !== 'function' || typeof u.rubY !== 'function') return;
    for (let q = boat; q; q = q.parent) if (!q.visible) return;
    let x0 = 1e9, x1 = -1e9; boat.traverse((m) => { if (m.isMesh && m.name === 'boatHull') { m.geometry.computeBoundingBox(); x0 = Math.min(x0, m.geometry.boundingBox.min.x); x1 = Math.max(x1, m.geometry.boundingBox.max.x); } });
    if (!(x1 > x0)) return;
    const pts = [], floor = (u.boards || 0.12) + 0.05;
    for (let x = x0 + 0.3; x <= x1 - 0.3; x += 0.25) { const top = u.rubY(x) - 0.04; for (let y = floor; y <= top; y += 0.12) { const h = u.halfAt(x, y); if (!(h > 0.1)) continue; for (const f of [-0.7, -0.35, 0, 0.35, 0.7]) pts.push(boat.localToWorld(new V3(x, y, f * h))); } }
    for (const c of cands) { const near = pts.filter((pt) => c.bb.containsPoint(pt)); if (near.length < 3) continue; const t = tris(c.m); let n = 0, at = null;
      for (const pt of near) if (cross(t, pt, 1) % 2 === 1 && cross(t, pt, -1) % 2 === 1) { n++; at = at || pt; }
      if (n >= 3) out.push((boat.name || 'a boat') + ': a solid (' + (c.m.name || c.m.geometry.type) + ', ' + c.bb.getSize(new V3()).toArray().map((v) => v.toFixed(1)).join('x') + ' m) stands inside its hull (' + n + ' points, first at ' + at.toArray().map((v) => v.toFixed(1)).join(',') + ')'); }
  });
  return out;
}

export function auditCourse(Q, { films = null, from = 0, to = 40, step = 1, tol = 25 } = {}) {
  const out = [...auditBoatShell(Q.group), ...auditBoatClear(Q.group)], F = films || Q.films || {}, boats = [];   /* the boats' planking is checked first, still or not */
  Q.group.traverse((o) => { if (o.userData && AXIS[o.userData.bow]) boats.push(o); });
  if (!boats.length) return out;
  const p = new THREE.Vector3(), f = new THREE.Vector3(), frozen = new Set();
  /* straight from position and rotation: a built place may have stopped updating its matrices (matrixAutoUpdate off), and stale matrices
     showed no movement at all */
  const M = new THREE.Matrix4(), L = new THREE.Matrix4();
  const world = (o) => { const chain = []; for (let q = o; q; q = q.parent) chain.unshift(q); M.identity(); for (const q of chain) { L.compose(q.position, q.quaternion, q.scale); M.multiply(L); } return M; };
  const state = () => boats.map((o) => { const m = world(o); p.setFromMatrixPosition(m); f.fromArray(AXIS[o.userData.bow]).transformDirection(m); return [p.x, p.z, f.x, f.z, visible(o, Q.group), !!o.userData.backing]; });
  /* a boat may be hidden at the story step the audit runs in (the place shows it only in its own chapter): show every boat while its scenes run */
  const hidden = [];
  for (const o of boats) for (let q = o; q && q !== Q.group; q = q.parent) if (!q.visible) { hidden.push(q); q.visible = true; }
  for (const [id, film] of Object.entries(F)) {
    if (typeof film !== 'function') continue;
    const seen = new Set();
    for (let t = from; t <= to; t += step) {
      film(t, Q); const a = state();   /* films take the place as their second argument, as the directors call them (Morant Bay's riot reads Q.extras) */
      film(t + 0.5, Q); const b = state();
      boats.forEach((o, i) => {
        if (!a[i][4] || seen.has(i)) return;
        const dx = b[i][0] - a[i][0], dz = b[i][1] - a[i][1], d = Math.hypot(dx, dz), fl = Math.hypot(a[i][2], a[i][3]);
        if (d < 0.08 || fl < 0.1) return;
        if (!frozen.has(i) && !isDynamic(o)) { frozen.add(i); out.push(`frozen: ${o.name || 'a boat'} moves in the scene "${id}" but is not marked noBatch, so the place's merge (batchStatic) baked it in where it first stood and only its crew moves (mark it dynamic)`); }
        const sign = a[i][5] ? -1 : 1;   /* userData.backing: moving stern first (back-paddling), so the bow should point the opposite way */
        const err = Math.acos(Math.max(-1, Math.min(1, sign * (a[i][2] * dx + a[i][3] * dz) / (d * fl)))) * 180 / Math.PI;
        if (err > tol) { seen.add(i); out.push(`course: in the scene "${id}" at ${t} s, ${o.name || 'a boat'} at (${a[i][0].toFixed(1)}, ${a[i][1].toFixed(1)}) moves ${err.toFixed(0)} degrees off the way its bow points`); }
      });
    }
    film(-1, Q);
  }
  for (const q of hidden) q.visible = false;
  return out;
}
/* dynamic: the boat or something above it is marked userData.noBatch, so the merge left it alone */
function isDynamic(o) { for (let q = o; q; q = q.parent) if (q.userData && q.userData.noBatch) return true; return false; }
function visible(o, root) { for (let q = o; q && q !== root; q = q.parent) if (!q.visible) return false; return true; }   /* up to the place: the audit shows one place at a time */
