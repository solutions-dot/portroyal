/* engine/crowd.js: a crowd of small people for stands and sidelines, for every game (owner, 9 December 2026: the Helsinki crowd was "blocks with diamond heads").
   A person is a rounded torso, a neck and round head, hair or a cap (with a peak), and for some a pair of raised arms that sway (sleeves in the coat's colour, a forearm and a hand in
   the person's own skin); each part is one InstancedMesh, so a stand of thousands of people costs a handful of draws. (9 December 2026, second pass: the raised arms were one dark
   piece that read as detached against the sky.) The old crowd (a box and an octahedron) read as fake from any near camera, which is every race film.

     const crowd = makeCrowd(seats, { rng, cols, skins, hair, capShare, cheer });
     seats:  [[x, y, z, yaw], ...], the point a person sits at and the way the row faces (the old bowl() list; extra items are ignored)
     rng:    a () => 0..1 random (so a place always gets the same crowd)
     cols:   clothes colours; skins: skin colours; hair: hair colours (all hex numbers; each has a default)
     capShare: the share of people in flat caps or hats (0.3 for 1948, 0 for a summer crowd); cheer: the share with both arms up (0 to 1)
     returns { bodies, heads, hair, arms, hands, peaks, meshes } and add crowd.meshes to a group.
   The arms sway on the graphics card with the same breeze as the leaves and flags (engine/flora.js: still for ?shot and ?test, so a picture is the same every run). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WIND, startWind } from './flora.js';

const SKINS = [0xe8c4a2, 0xd9ad8a, 0xefcfb0, 0xc99a78, 0xb98a68, 0x8a5a3c, 0x6a4430];
const HAIR = [0x15110e, 0x241810, 0x3a281a, 0x5a3e24, 0x8a6a3a, 0xc8a860, 0xa8a8a4, 0x15110e];
const COLS = [0x2d2a30, 0x3a3f4a, 0x5a4a40, 0x44505a, 0x6a6258];

/* three levels of detail (performance, 9 December 2026: the first version drew about 2.2 million triangles in a stadium, five times the phone budget).
   Level 0, the front rows by the track where the camera looks: a neck, a rounded head, hair and a cap peak, about 136 triangles. Level 1, the middle of the bank: a rounded torso and a
   round head, about 50. Level 2, the back, a few pixels high: an open four-sided column and a small head, about 16. Raised arms are low-poly for everyone (a thin shape against the sky). */
function parts() {
  const mk = (lv) => {
    const torso = lv === 0 ? new THREE.CapsuleGeometry(0.12, 0.3, 2, 6) : lv === 1 ? new THREE.CapsuleGeometry(0.12, 0.3, 1, 5) : new THREE.CylinderGeometry(0.115, 0.15, 0.56, 4, 1, true).rotateY(Math.PI / 4);
    torso.scale(1.4, 1, 0.85); torso.translate(0, lv === 2 ? 0.32 : 0.37, 0);   /* the body comes down to the seat: it stopped 22 cm above it, so the stand looked full of floating heads and blobs (owner, 14 December 2026) */
    const lap = lv < 2 ? new THREE.BoxGeometry(0.3, 0.11, 0.34, 1, 1, 1).translate(0, 0.065, 0.13) : null;   /* the thighs of a seated person, forward over the step (a person faces +z) */
    const skull = new THREE.SphereGeometry(0.115, [6, 5, 4][lv], [4, 3, 2][lv]).translate(0, 0.82, 0);
    const head = lv === 0 ? mergeGeometries([skull, new THREE.CylinderGeometry(0.042, 0.05, 0.08, 5, 1, true).translate(0, 0.68, 0)]) : skull;
    const hair = lv === 0 ? new THREE.SphereGeometry(0.123, 6, 3, 0, Math.PI * 2, 0, 1.45).translate(0, 0.835, 0) : null;
    return { torso, head, hair, lap };
  };
  const peak = new THREE.BoxGeometry(0.13, 0.012, 0.075); peak.translate(0, 0.868, 0.125);   /* the peak of a flat cap, over the brow (a person faces +z) */
  const limb = (r, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, 4, 1, true);
    g.rotateZ(Math.atan2(d.x, d.y) * -1); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); return g; };
  /* a raised arm, a cheer: the upper arm out and up from the shoulder, the forearm nearly upright, a fist at the end */
  const arm = (sx) => ({ sleeve: limb(0.042, [sx * 0.165, 0.62], [sx * 0.27, 0.745]), skin: mergeGeometries([limb(0.034, [sx * 0.27, 0.745], [sx * 0.295, 0.89]), new THREE.SphereGeometry(0.04, 4, 2).translate(sx * 0.3, 0.925, 0)]) });
  const L = arm(-1), R = arm(1);
  return { levels: [mk(0), mk(1), mk(2)], peak, sleeves: mergeGeometries([L.sleeve, R.sleeve]), hands: mergeGeometries([L.skin, R.skin]) };
}

/* seats: [x, y, z, yaw, ...]; options.lod(seat) gives 0 (detailed), 1 (middle) or 2 (light, the default) for each seat */
export function makeCrowd(seats, { rng = Math.random, cols = COLS, skins = SKINS, hair = HAIR, capShare = 0, cheer = 0.2, lod = () => 2 } = {}) {
  const G = parts(), n = seats.length, std = () => new THREE.MeshStandardMaterial({ roughness: 0.88 });
  const col = (list) => new THREE.Color(list[(rng() * list.length) | 0]);
  const lv = seats.map((s) => Math.max(0, Math.min(2, lod(s) | 0))), cnt = [0, 1, 2].map((l) => lv.filter((v) => v === l).length), nN = cnt[0];
  const tier = (T, c) => ({ bodies: new THREE.InstancedMesh(T.torso, std(), Math.max(1, c)), heads: new THREE.InstancedMesh(T.head, std(), Math.max(1, c)), hairs: T.hair ? new THREE.InstancedMesh(T.hair, std(), Math.max(1, c)) : null, laps: T.lap ? new THREE.InstancedMesh(T.lap, std(), Math.max(1, c)) : null, k: 0 });
  const TT = G.levels.map((T, l) => tier(T, cnt[l])), TN = TT[0];
  const up = []; seats.forEach((_, i) => { if (rng() < cheer) up.push(i); });
  const armMat = () => {
    const m = std();
    m.onBeforeCompile = (sh) => {   /* the raised arms sway and bob, each person on his own beat (from where he sits) */
      sh.uniforms.uCw = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCw;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { float ph = instanceMatrix[3].x * 1.9 + instanceMatrix[3].z * 2.7; float h = clamp((position.y - 0.62) / 0.4, 0.0, 1.0);
            transformed.x += sin(uCw * 5.0 + ph) * 0.09 * h; transformed.y += (0.5 + 0.5 * sin(uCw * 4.0 + ph * 1.3)) * 0.07 * h; }`);
    };
    m.customProgramCacheKey = () => 'crowd-arms';
    return m;
  };
  const arms = new THREE.InstancedMesh(G.sleeves, armMat(), Math.max(1, up.length)); arms.count = up.length;
  const hands = new THREE.InstancedMesh(G.hands, armMat(), Math.max(1, up.length)); hands.count = up.length;
  const capped = []; const peaks = new THREE.InstancedMesh(G.peak, std(), Math.max(1, nN));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const place = (mesh, k, s, yawJit, sc) => { Q.setFromAxisAngle(Y, s[3] + yawJit); M.compose(P.set(s[0] + sc.dx, s[1] + sc.dy, s[2] + sc.dz), Q, S.set(sc.w, sc.h, sc.w)); mesh.setMatrixAt(k, M); };
  const keep = [], slot = [];
  seats.forEach((s, i) => {
    const sc = { dx: (rng() - 0.5) * 0.14, dy: 0, dz: (rng() - 0.5) * 0.14, w: 0.9 + rng() * 0.22, h: 0.88 + rng() * 0.26 }, jit = (rng() - 0.5) * 0.7;
    const T = TT[lv[i]], k = T.k++, cap = lv[i] === 0 && rng() < capShare; keep.push([sc, jit]); slot.push([T, k]); if (cap) capped.push(i);
    place(T.bodies, k, s, jit, sc); place(T.heads, k, s, jit, sc); if (T.hairs) place(T.hairs, k, s, jit, cap ? { ...sc, w: sc.w * 1.16, h: sc.h * 0.85 } : sc);
    if (T.laps) place(T.laps, k, s, jit, sc);
    const c = col(cols); T.bodies.setColorAt(k, c); if (T.laps) T.laps.setColorAt(k, rng() < 0.6 ? new THREE.Color(0x2e2c30).lerp(c, 0.25) : c.clone().multiplyScalar(0.85));   /* trousers mostly dark; a skirt or a dress in the top's colour */ T.heads.setColorAt(k, col(skins)); if (T.hairs) T.hairs.setColorAt(k, cap ? col(cols).multiplyScalar(0.75) : col(hair));
  });
  up.forEach((i, k) => { const s = seats[i], [T, kk] = slot[i]; place(arms, k, s, keep[i][1], keep[i][0]); place(hands, k, s, keep[i][1], keep[i][0]); const c = new THREE.Color(); T.bodies.getColorAt(kk, c); arms.setColorAt(k, c); T.heads.getColorAt(kk, c); hands.setColorAt(k, c); });
  capped.forEach((i, k) => { const s = seats[i], [T, kk] = slot[i], c = new THREE.Color(); place(peaks, k, s, keep[i][1], { ...keep[i][0], w: keep[i][0].w * 1.16, h: keep[i][0].h * 0.85 }); T.hairs.getColorAt(kk, c); peaks.setColorAt(k, c); });
  peaks.count = capped.length; TT.forEach((T, l) => { T.bodies.count = T.heads.count = cnt[l]; if (T.hairs) T.hairs.count = cnt[l]; if (T.laps) T.laps.count = cnt[l]; });
  const meshes = [...TT.flatMap((T) => [T.bodies, T.heads, T.hairs, T.laps]), arms, hands, peaks].filter((m) => m && m.count > 0);
  for (const m of meshes) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; }
  startWind();
  /* soft: a person's hair or cap is meant to cover the head, and a packed stand's shoulders touch; the place audit must not read that as a cut (engine/audit.js leaves soft shapes out of the overlap check) */
  for (const m of meshes) m.userData.soft = true;
  return { bodies: TN.bodies, heads: TN.heads, hair: TN.hairs, arms, hands, peaks, meshes };
}
