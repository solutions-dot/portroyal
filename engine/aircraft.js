/* engine/aircraft.js: how an aeroplane moves, for every game with one (15 December 2026; owner: "refine any airplane dynamics like takeoff, dips,
   lift etc so its realistic", and "does the front wheel on the plane turn?").
   A game gives only the plane's way: path(t) -> [x, h, z, yaw], h being the height of the main wheels above the ground (0 on the ground) and yaw its
   heading (rotation.y; the nose points along the plane's own +x). flight(path, o) works out the rest from that way alone, so a film that is seeked
   or played backwards shows the same picture at the same second:
   - in the air the nose sits above the way she is going by a small angle of attack (o.aoa); she banks into a turn as a real aircraft does
     (tan bank = speed x turn rate / g, at most o.maxBank); coming down near the ground she flares, the nose rising (o.flare metres, o.flareAoa);
   - on the ground she rotates before lift-off (o.rotate seconds, about her main wheels, to the pitch she climbs away at), and after touchdown the
     nose comes down over o.derotate seconds; the gear gives a little at touchdown; braking dips the nose; she leans a little out of a ground turn;
   - a tailwheel aircraft (o.tail: { sit, liftV }) sits tail down on the ground and lifts her tail as she gathers speed (o.tail.liftV m/s);
   - the wheels roll by the distance covered on the ground, and the nose wheel steers into a turn by as much as the turn needs over the
     wheelbase (o.base, nose to main wheels); a tailwheel castors behind (o.tailBase).
   Use: const F = flight(path, { t0, t1, mainX, base, ... }); each frame: const P = F.at(t); place(plane, P); gear(plane).drive(P).
   gear(plane, { nose, tail, wheels: [{ objs, r }] }) registers the steering pivots and the wheels (each obj centred on its axle; axles run
   across the plane, along its z). pivot(plane, objs, x, z) gathers loose nose-gear pieces into a group that turns about the strut at (x, z).
   splitWheels(mesh) cuts one joined tyre mesh (a packed model's) into one mesh per wheel, so each can roll. See docs/ENGINE.md, "engine/aircraft.js". */
import * as THREE from 'three';

const G = 9.81;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function flight(path, o = {}) {
  const O = { t0: 0, t1: 60, mainX: 0, base: 12, tailBase: 0, aoa: 0.085, maxBank: 0.42, flare: 9, flareAoa: 0.06, rotate: 2.4, derotate: 2.4,
    climbPitch: null, groundLean: 0.0025, brakeDip: 0.0035, give: 0.06, tail: null, ...o };
  const H = 0.1, DT = 1 / 30, ON = 0.04;
  const raw = (t) => path(clamp(t, O.t0, O.t1));
  const vel = (t) => { const a = raw(t - H), b = raw(t + H); return { vx: (b[0] - a[0]) / (2 * H), vy: (b[1] - a[1]) / (2 * H), vz: (b[2] - a[2]) / (2 * H), w: ang(b[3] - a[3]) / (2 * H) }; };
  /* one pass over the film: the ground distance (for the wheels), and when she leaves the ground and when she touches down */
  const N = Math.max(2, Math.ceil((O.t1 - O.t0) / DT) + 1), S = new Float32Array(N), lifts = [], downs = [];
  let prev = raw(O.t0), on = prev[1] <= ON;
  for (let i = 1; i < N; i++) {
    const t = O.t0 + i * DT, p = raw(t), now = p[1] <= ON;
    S[i] = S[i - 1] + (now && on ? Math.hypot(p[0] - prev[0], p[2] - prev[2]) : 0);
    if (on && !now) lifts.push(t); if (!on && now) downs.push(t);
    on = now; prev = p;
  }
  const sAt = (t) => { const f = clamp((t - O.t0) / DT, 0, N - 1), i = Math.floor(f), j = Math.min(N - 1, i + 1); return S[i] + (S[j] - S[i]) * (f - i); };
  const airPitch = (t) => { const v = vel(t), vh = Math.hypot(v.vx, v.vz), h = raw(t)[1];
    let a = O.aoa; if (v.vy < 0 && h < O.flare) a += O.flareAoa * (1 - h / O.flare);   /* the flare: the nose comes up as she nears the ground */
    return Math.atan2(v.vy, Math.max(vh, 1)) + a; };
  const climb = (L) => (O.climbPitch != null ? O.climbPitch : airPitch(L + 2.5));   /* the pitch she rotates to and climbs away at */
  const sitPitch = (vh) => (O.tail ? O.tail.sit * (1 - smooth(vh / O.tail.liftV)) : 0);
  function at(t) {
    const p = raw(t), v = vel(t), vh = Math.hypot(v.vx, v.vz), air = p[1] > ON;
    const L = lifts.find((x) => x >= t - 0.0001 && x - t <= O.rotate + 0.001), Lp = [...lifts].reverse().find((x) => x < t && t - x < 3);
    const D = [...downs].reverse().find((x) => x <= t);
    let pitch, roll, dy = 0;
    if (air) {
      pitch = airPitch(t);
      if (Lp != null) pitch = climb(Lp) + (pitch - climb(Lp)) * smooth((t - Lp) / 3);   /* just off the ground: on from the rotation, not a jump */
      roll = -clamp(Math.atan((vh * v.w) / G), -O.maxBank, O.maxBank);
    } else {
      pitch = sitPitch(vh);
      if (L != null) pitch = Math.max(pitch, climb(L) * smooth((t - (L - O.rotate)) / O.rotate));   /* the rotation, about the main wheels */
      if (D != null && t - D < O.derotate + 0.5) {   /* after touchdown the nose (or a tailwheel aircraft's tail) comes down */
        const td = airPitch(D - 0.05); pitch = sitPitch(vh) + (td - sitPitch(vh)) * (1 - smooth((t - D) / O.derotate));
        dy = -O.give * Math.exp(-(t - D) * 4) * Math.sin(Math.min(Math.PI, (t - D) * 9));   /* the gear gives, once */
      }
      if (!O.tail && L == null) { const a0 = vel(t - 0.25), a1 = vel(t + 0.25), acc = (Math.hypot(a1.vx, a1.vz) - Math.hypot(a0.vx, a0.vz)) / 0.5;
        pitch += clamp(acc * O.brakeDip, -0.02, 0); }   /* braking: the nose dips a little */
      roll = clamp(vh * v.w * O.groundLean, -0.03, 0.03);   /* a ground turn: she leans out of it a touch */
    }
    const k = vh > 0.3 ? v.w / vh : 0;
    const steer = air ? 0 : clamp(Math.atan(k * O.base), -1.2, 1.2);
    const caster = air ? 0 : clamp(-Math.atan(k * (O.tailBase || 0)), -1.2, 1.2);
    const y = p[1] - O.mainX * Math.sin(pitch) + dy;   /* the plane turns about her main wheels, which stay on the ground */
    return { x: p[0], y, z: p[2], h: p[1], yaw: p[3], pitch, roll, steer, caster, s: sAt(t), speed: vh, air };
  }
  return { at, lifts, downs };
}
/* put the plane where at(t) says */
export function place(plane, P) { plane.position.set(P.x, P.y, P.z); plane.rotation.set(P.roll, P.yaw, P.pitch, 'YXZ'); }

/* the gear: steering pivots and rolling wheels */
const _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
export function gear(plane, spec) {
  if (spec) {
    const wheels = (spec.wheels || []).map((w) => ({ r: w.r, objs: w.objs.map((o) => ({ o, q0: o.quaternion.clone() })) }));
    plane.userData.gearRig = { nose: spec.nose || null, tail: spec.tail || null, wheels };
  }
  const R = plane.userData.gearRig;
  return {
    rig: R,
    drive(P) {
      if (!R) return;
      if (R.nose) R.nose.rotation.y = P.steer;
      if (R.tail) R.tail.rotation.y = P.caster;
      for (const w of R.wheels) { _q.setFromAxisAngle(_z, -P.s / w.r); for (const e of w.objs) e.o.quaternion.copy(_q).multiply(e.q0); }
    },
  };
}
/* gather loose pieces into a group that turns about a strut at (x, z) of the plane, keeping where they are */
export function pivot(plane, objs, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); plane.add(g); plane.updateMatrixWorld(true);
  for (const o of objs) g.attach(o);
  return g;
}
/* one joined tyre mesh (a packed model's) cut into one mesh per wheel: pieces that share corners are one wheel; each new mesh sits at its wheel's
   centre with its shape moved round it, so it can roll in place. Returns the new meshes, in the old mesh's parent. */
export function splitWheels(mesh) {
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, pos = g.attributes.position, n = pos.count;
  const key = (i) => `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`;
  const par = new Int32Array(n / 3).map((_, i) => i), find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, seen = new Map();
  for (let t = 0; t < n / 3; t++) for (let k = 0; k < 3; k++) { const s = key(t * 3 + k), o = seen.get(s); if (o === undefined) seen.set(s, t); else { const a = find(o), b = find(t); if (a !== b) par[a] = b; } }
  const groups = new Map(); for (let t = 0; t < n / 3; t++) { const r = find(t); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); }
  const out = [], names = Object.keys(g.attributes);
  for (const tris of groups.values()) {
    const ng = new THREE.BufferGeometry(); const box = new THREE.Box3(), v = new THREE.Vector3();
    for (const t of tris) for (let k = 0; k < 3; k++) box.expandByPoint(v.fromBufferAttribute(pos, t * 3 + k));
    const c = box.getCenter(new THREE.Vector3());
    for (const nm of names) { const a = g.attributes[nm], sz = a.itemSize, arr = new Float32Array(tris.length * 3 * sz);
      tris.forEach((t, j) => { for (let k = 0; k < 3; k++) for (let q = 0; q < sz; q++) arr[(j * 3 + k) * sz + q] = a.getComponent(t * 3 + k, q) - (nm === 'position' ? c.getComponent(q) : 0); });
      ng.setAttribute(nm, new THREE.BufferAttribute(arr, sz)); }
    const m = new THREE.Mesh(ng, mesh.material); m.name = mesh.name + '_wheel'; m.position.copy(c).applyMatrix4(mesh.matrix);
    m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow;
    Object.assign(m.userData, mesh.userData);
    mesh.parent.add(m); m.updateMatrixWorld(true); const wb = new THREE.Box3().setFromObject(m); m.userData.radius = (wb.max.y - wb.min.y) / 2; out.push(m);   /* its radius as it stands in the world */
  }
  mesh.parent.remove(mesh);
  return out;
}
/* a gentle ride through the air for a plane in cruise: a slow heave and small pitch and roll, never the same twice in a minute */
export function airRide(t, seed = 0, k = 1) {
  const s = (a, b) => Math.sin(t * a + seed * b);
  return { heave: k * (0.35 * s(0.31, 1.3) + 0.15 * s(0.83, 2.1)), pitch: k * (0.008 * s(0.27, 0.7) + 0.004 * s(0.9, 1.9)), roll: k * (0.014 * s(0.21, 2.6) + 0.006 * s(0.7, 0.4)) };
}
/* a way through timed keys [t, x, z, yaw, h, ...] that keeps its speed through each key, as an aircraft taxiing round a corner does (an ease in and
   out of every key stopped her at each one). A key with the same place as the one before it is a stop. On the ground her nose points the way she
   is rolling; the key's yaw is used only while she stands still. Returns path(t) -> [x, h, z, yaw] for flight(). */
export function keyPath(K) {
  const n = K.length, same = (i, j) => i >= 0 && j < n && Math.hypot(K[i][1] - K[j][1], K[i][2] - K[j][2]) < 0.01 && Math.abs(K[i][4] - K[j][4]) < 0.01;
  const tan = (i, c) => {   /* a monotone tangent: no swing past a key, so a straight run stays straight */
    if (i === 0 || i === n - 1 || same(i - 1, i) || same(i, i + 1)) return 0;
    const d0 = (K[i][c] - K[i - 1][c]) / (K[i][0] - K[i - 1][0]), d1 = (K[i + 1][c] - K[i][c]) / (K[i + 1][0] - K[i][0]);
    if (d0 * d1 <= 0) return 0; const m = (d0 + d1) / 2; return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(d0), 3 * Math.abs(d1)); };
  const T = K.map((_, i) => [tan(i, 1), tan(i, 2), tan(i, 4)]);
  const herm = (t) => {
    let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], d = b[0] - a[0] || 1, u = clamp((t - a[0]) / d, 0, 1), u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const f = (c, j) => h00 * a[c] + h10 * d * T[i][j] + h01 * b[c] + h11 * d * T[i + 1][j];
    return { x: f(1, 0), z: f(2, 1), h: Math.max(0, f(4, 2)), i, u };
  };
  return (t) => {
    const p = herm(t), q = herm(t + 0.05), dx = q.x - p.x, dz = q.z - p.z;
    const a = K[p.i], b = K[p.i + 1];
    let yaw = a[3] + ang(b[3] - a[3]) * smooth(p.u);
    if (Math.hypot(dx, dz) > 0.02) { const mv = Math.atan2(-dz, dx); yaw = mv + Math.round((yaw - mv) / (2 * Math.PI)) * 2 * Math.PI; }   /* along the way she rolls, in the keys' own turn count */
    return [p.x, p.h, p.z, yaw];
  };
}
/* the face of a wheel hub: a ring of lightening holes and a circle of bolts, so a turning wheel can be seen to turn. One small shared picture for
   every plane in every game (put it on a hub's material as .map; the face is the cylinder's end cap) */
let _hub = null;
export function hubMap() {
  if (_hub || typeof document === 'undefined') return _hub;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), w = 128;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, w);
  x.fillStyle = '#5c605f'; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; x.beginPath(); x.arc(w / 2 + Math.cos(a) * w * 0.3, w / 2 + Math.sin(a) * w * 0.3, w * 0.08, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#3e4241'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; x.beginPath(); x.arc(w / 2 + Math.cos(a) * w * 0.16, w / 2 + Math.sin(a) * w * 0.16, w * 0.025, 0, Math.PI * 2); x.fill(); }
  _hub = new THREE.CanvasTexture(c); _hub.colorSpace = THREE.SRGBColorSpace; _hub.anisotropy = 4;
  return _hub;
}
/* a hub material: the plane's own metal with the hub picture on it */
export function hubMaterial(metal) { const m = metal.clone(); m.map = hubMap(); m.userData = { ...metal.userData, noGrain: true }; m.color.multiplyScalar(1); return m; }
