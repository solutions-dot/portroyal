/* Far people as simple stand-ins (owner, 16 December 2026: "draw the distant crowds as simple stand-ins", "but switch when closer").
   On a phone, a person past FAR metres from the camera is drawn as a small figure in their own colours (skin, top, bottom, hair), and every
   stand-in in the scene is one draw call together. Inside NEAR metres the real person is drawn again (the gap stops anyone flickering between
   the two). At 42 m a person is about 30 pixels tall on a phone, so the figure keeps their height, their facing and their colours.
   The real body is only kept off the camera (layers mask 0), as engine/joinbody.js and engine/lod.js do, so the game, its animation and
   every check see it as before. Seated, lying, riding and rowing people keep their real bodies (the figure stands), and so does anyone marked
   userData.noStandIn. Off with ?test, ?nostandin, or on a wide screen (isPhone() false). Called each frame from engine/perf.js. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { isPhone } from './perf.js';
import { farMeshes } from './lod.js';

export const STANDIN_STATS = { bodies: 0, standing: 0 };
const NEAR = 38, FAR = 42;
const ON = () => isPhone() && !(typeof location !== 'undefined' && /[?&](test|nostandin)\b/.test(location.search));
const NOT_STANDING = /Sit|Lie|Lying|Kneel|Crouch|Ride|Row|Paddle|Drive|Sleep|Pray|Squat/i;

/* the figure, one unit tall: each part carries its colour slot (0 skin, 1 top, 2 bottom, 3 hair) */
function figure() {
  const parts = [];
  const add = (g, slot, x, y, z, sx = 1, sy = 1, sz = 1, limb = 0) => { g.scale(sx, sy, sz); g.translate(x, y, z); const n = g.attributes.position.count; g.deleteAttribute('uv'); g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(slot * 8 + limb), 1)); parts.push(g.index ? g.toNonIndexed() : g); };   /* part: colour slot times 8, plus the limb */
  const cyl = (rt, rb, h, seg = 7) => new THREE.CylinderGeometry(rt, rb, h, seg, 1);
  for (const s of [-1, 1]) {   /* limbs: 1 the arm on +x, 2 on -x, 3 the leg on +x, 4 on -x (each turns about its own shoulder or hip) */
    const arm = s > 0 ? 1 : 2, leg = s > 0 ? 3 : 4;
    add(cyl(0.032, 0.026, 0.46), 2, s * 0.05, 0.25, 0, 1, 1, 1, leg);               /* a leg */
    add(new THREE.BoxGeometry(0.055, 0.03, 0.1), 2, s * 0.05, 0.015, 0.02, 1, 1, 1, leg);   /* a foot */
    add(cyl(0.026, 0.022, 0.29), 1, s * 0.128, 0.66, 0, 1, 1, 1, arm);              /* an arm */
    add(new THREE.SphereGeometry(0.022, 5, 4), 0, s * 0.13, 0.5, 0, 1, 1, 1, arm);  /* a hand */
  }
  add(cyl(0.095, 0.1, 0.13), 2, 0, 0.5, 0, 1, 1, 0.62);               /* the hips */
  add(cyl(0.11, 0.092, 0.27), 1, 0, 0.695, 0, 1, 1, 0.6);             /* the body */
  add(cyl(0.024, 0.026, 0.06), 0, 0, 0.84, 0);                        /* the neck */
  add(new THREE.SphereGeometry(0.06, 8, 6), 0, 0, 0.915, 0.004, 0.95, 1.1, 1);   /* the head */
  add(new THREE.SphereGeometry(0.063, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.45), 3, 0, 0.925, -0.004, 0.95, 1.05, 1);   /* the hair */
  const g = mergeGeometries(parts); g.computeVertexNormals();
  return g;
}
let GEO = null;
function material() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }); m.name = 'StandIn';
  /* its own colour line, not three.js's vertex colours (engine/look.js and others work on those); and each limb turned from hanging straight down
     to the way the real person's arm or leg points this frame (copied from their bones), so walkers stride and wavers raise their arms */
  m.onBeforeCompile = (s) => {
    const head = `attribute float part;\nattribute vec4 iC0;\nattribute vec4 iC1;\nattribute vec4 iC2;\nattribute vec4 iL0;\nattribute vec4 iL1;\nattribute vec4 iL2;\nvarying vec3 vSi;\nfloat slot, limb;
vec3 siTurn(vec3 p, vec3 piv, vec3 d) { d = normalize(d); vec3 r = vec3(0.0, -1.0, 0.0), ax = cross(r, d); float sn = length(ax), cs = dot(r, d);
  if (sn < 1e-4) { vec3 q0 = p - piv; return cs > 0.0 ? p : piv + vec3(q0.x, -q0.y, -q0.z); } ax /= sn; vec3 q = p - piv; return piv + q * cs + cross(ax, q) * sn + ax * dot(ax, q) * (1.0 - cs); }
vec3 siPiv() { return limb < 1.5 ? vec3(0.128, 0.805, 0.0) : limb < 2.5 ? vec3(-0.128, 0.805, 0.0) : limb < 3.5 ? vec3(0.05, 0.48, 0.0) : vec3(-0.05, 0.48, 0.0); }
vec3 siDir() { return limb < 1.5 ? iL0.xyz : limb < 2.5 ? vec3(iL0.w, iL1.xy) : limb < 3.5 ? vec3(iL1.zw, iL2.x) : iL2.yzw; }`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + head)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nslot = floor(part / 8.0 + 0.01); limb = part - slot * 8.0;\nif (limb > 0.5) objectNormal = siTurn(objectNormal + siPiv(), siPiv(), siDir()) - siPiv();')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (limb > 0.5) transformed = siTurn(transformed, siPiv(), siDir());\nvSi = slot < 0.5 ? iC0.xyz : slot < 1.5 ? vec3(iC0.w, iC1.xy) : slot < 2.5 ? vec3(iC1.zw, iC2.x) : iC2.yzw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSi;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vSi;');
  };
  m.customProgramCacheKey = () => 'standin5';
  return m;
}

/* the body a drawn piece belongs to: the object that holds the skeleton's hips */
const ROOT = new WeakMap();
function rootOf(m) {
  if (ROOT.has(m)) return ROOT.get(m);
  let r = m.parent; while (r && !r.children.some((c) => c.isBone && /Hips/.test(c.name))) r = r.parent;
  ROOT.set(m, r || null); return r || null;
}
/* a body's colours, from its own pieces (not the joined meshes made from them): the largest bare piece is the skin (the base body), the clothing piece
   that covers most of the chest gives the top, most of the legs the bottom, the one mostly above the brow the hair. Heights are banded in the
   pieces' own frame, along their tallest side. */
const LOOK = new WeakMap(), _c = new THREE.Color(), _k = new THREE.Color();
const NOT_PART = /Human\.low-poly|^Eyes?$|Teeth|Tongue|Mouth|Lash|Brow/i;
function lookOf(root) {
  if (LOOK.has(root)) return LOOK.get(root);
  const pieces = []; root.traverse((o) => { if (o.isSkinnedMesh && o.visible && !o.userData.joinedMesh && o.geometry && o.geometry.attributes.position && o.material && !Array.isArray(o.material) && o.material.visible && !NOT_PART.test(o.material.name || '') && !NOT_PART.test(o.name || '')) pieces.push(o); });
  if (!pieces.length) { LOOK.set(root, null); return null; }
  const bb = new THREE.Box3(); for (const o of pieces) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox); }
  const sz = bb.getSize(new THREE.Vector3()), axis = sz.y >= sz.z && sz.y >= sz.x ? 1 : sz.z >= sz.x ? 2 : 0, lo = bb.min.getComponent(axis), span = bb.max.getComponent(axis) - lo || 1;
  /* every sampled point: its band (0 hair, 1 top, 2 bottom) and its colour (vertex colour times material colour). Clothes are often painted onto
     one base body as vertex colours, so each band takes its most common colour that is not the skin. The skin is the face's own colour
     (the pieces with talking shapes), else a piece named for skin, else the most common colour at the neck. */
  const pts = [], faceC = [0, 0, 0, 0], skinC = [0, 0, 0, 0], neck = [];
  for (const o of pieces) {
    const mat = o.material, pos = o.geometry.attributes.position, col = mat.vertexColors && o.geometry.attributes.color, step = Math.max(1, Math.floor(pos.count / 500));
    const face = !!Object.keys(o.geometry.morphAttributes || {}).length, named = /skin/i.test(mat.name || '');
    for (let i = 0; i < pos.count; i += step) {
      _c.copy(mat.color || _k.set(1, 1, 1)); if (col) _c.multiply(_k.setRGB(col.getX(i), col.getY(i), col.getZ(i)));
      if (face) { faceC[0] += _c.r; faceC[1] += _c.g; faceC[2] += _c.b; faceC[3]++; continue; }
      if (named) { skinC[0] += _c.r; skinC[1] += _c.g; skinC[2] += _c.b; skinC[3]++; continue; }
      const f = (pos.getComponent(i, axis) - lo) / span; if (f > 0.8 && f < 0.88) neck.push([_c.r, _c.g, _c.b]);
      pts.push([f > 0.9 ? 0 : f > 0.5 ? 1 : f > 0.08 ? 2 : -1, _c.r, _c.g, _c.b]);
    }
  }
  const mode = (list, avoid) => { const bins = new Map(); for (const [r, g, b] of list) { if (avoid && Math.abs(r - avoid[0]) + Math.abs(g - avoid[1]) + Math.abs(b - avoid[2]) < 0.2) continue; const k = ((r * 7.99) | 0) * 64 + ((g * 7.99) | 0) * 8 + ((b * 7.99) | 0); const e = bins.get(k) || [0, 0, 0, 0]; e[0] += r; e[1] += g; e[2] += b; e[3]++; bins.set(k, e); }
    let top = null; for (const e of bins.values()) if (!top || e[3] > top[3]) top = e; return top && top[3] >= 3 ? [top[0] / top[3], top[1] / top[3], top[2] / top[3]] : null; };
  const avg = (S) => (S[3] ? [S[0] / S[3], S[1] / S[3], S[2] / S[3]] : null);
  const skin = avg(faceC) || avg(skinC) || mode(neck) || [0.55, 0.36, 0.25];
  const band = (k) => pts.filter((p) => p[0] === k).map((p) => [p[1], p[2], p[3]]);
  const top = mode(band(1), skin) || skin, bot = mode(band(2), skin) || top, hair = mode(band(0), skin) || [0.07, 0.05, 0.04];
  const look = { skin, top, bot, hair }; LOOK.set(root, look); return look;
}
/* the body's height now (its head bone, or its pieces' box) */
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function heightOf(root) {
  const top = root.getObjectByName('mixamorigHeadTop_End') || root.getObjectByName('mixamorig:HeadTop_End');
  root.getWorldPosition(_b);
  if (top) return top.getWorldPosition(_a).y - _b.y + 0.02;
  const head = root.getObjectByName('mixamorigHead'); if (head) return head.getWorldPosition(_a).y - _b.y + 0.14;
  return 1.7;
}

/* each limb's way this frame, in the body's own frame: shoulder to hand, hip to foot, read from the bones (the real body is still animated while
   it is off the camera). The figure's +x limb takes the bone on the body's +x side. */
const BONES = new WeakMap(), _l = new THREE.Vector3(), _h = new THREE.Vector3(), _inv = new THREE.Matrix4(), DOWN = [0, -1, 0];
function bonesOf(r) {
  if (BONES.has(r)) return BONES.get(r);
  const f = (n) => r.getObjectByName('mixamorig' + n) || r.getObjectByName('mixamorig:' + n);
  const pairs = [['LeftArm', 'LeftHand'], ['RightArm', 'RightHand'], ['LeftUpLeg', 'LeftFoot'], ['RightUpLeg', 'RightFoot']].map(([a, b]) => [f(a), f(b)]);
  const ok = pairs.every(([a, b]) => a && b) ? pairs : null; BONES.set(r, ok); return ok;
}
function limbs(r) {   /* twelve numbers: the +x arm, the -x arm, the +x leg, the -x leg */
  const B = bonesOf(r); if (!B) return [...DOWN, ...DOWN, ...DOWN, ...DOWN];
  _inv.copy(r.matrixWorld).invert();
  const dirs = B.map(([a, b]) => { _l.setFromMatrixPosition(a.matrixWorld).applyMatrix4(_inv); _h.setFromMatrixPosition(b.matrixWorld).applyMatrix4(_inv); return [_l.x, _h.x - _l.x, _h.y - _l.y, _h.z - _l.z]; });
  const out = [];
  for (const [j0, j1] of [[0, 1], [2, 3]]) { const [p, q] = dirs[j0][0] >= dirs[j1][0] ? [dirs[j0], dirs[j1]] : [dirs[j1], dirs[j0]]; out.push(p[1], p[2], p[3], q[1], q[2], q[3]); }
  return out;
}
const STATE = new Map();   /* root -> { out: true while drawn as a stand-in, hid: [[mesh, mask]] } */
let mesh = null, cap = 0, lastFrame = -1;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _cam = new THREE.Vector3();
function ensure(scene, n) {
  if (mesh && mesh.parent === scene && cap >= n) return;
  if (mesh) { mesh.parent?.remove(mesh); mesh.dispose(); }
  cap = Math.max(64, Math.ceil(n * 1.5)); GEO = GEO || figure();
  const g = GEO.clone(); for (const k of ['iC0', 'iC1', 'iC2', 'iL0', 'iL1', 'iL2']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4));
  mesh = new THREE.InstancedMesh(g, mesh ? mesh.material : material(), cap); mesh.name = 'stand-ins'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.count = 0;
  mesh.userData.noBatch = true; mesh.userData.standIns = true; mesh.raycast = () => {};
  scene.add(mesh);
}
function hide(root, st) { st.hid = []; root.traverse((o) => { if ((o.isMesh || o.isSkinnedMesh) && o.layers.mask !== 0 && o !== mesh) { st.hid.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
function show(st) { for (const [o, mask] of st.hid) if (o.layers.mask === 0) o.layers.mask = mask; st.hid = []; }
function standing(root) {
  if (root.userData.noStandIn) return false;
  const ac = root.userData.anim, clip = ac && ac.cur && ac.cur.getClip ? ac.cur.getClip().name : '';
  return !NOT_STANDING.test(clip) && !root.userData.ride && !root.userData.seat;
}
/* every body the detail switch knows (engine/lod.js), each frame */
export function standInTick(scene, camera, frame) {
  if (frame === lastFrame) return; lastFrame = frame;
  if (!ON() || !scene || !camera) { if (STATE.size) { for (const st of STATE.values()) { if (st.out) show(st); if (st.eyesOff) for (const [o, m] of st.eyes) o.layers.mask = m || 1; } STATE.clear(); } if (mesh) mesh.count = 0; return; }
  const roots = new Set(); for (const m of farMeshes()) { const r = rootOf(m); if (r) roots.add(r); }
  for (const [r, st] of STATE) if (!roots.has(r)) { if (st.out) show(st); if (st.eyesOff) for (const [o, m] of st.eyes) o.layers.mask = m || 1; STATE.delete(r); }
  camera.getWorldPosition(_cam);
  let n = 0; const list = [];
  for (const r of roots) {
    let st = STATE.get(r); if (!st) STATE.set(r, (st = { out: false, hid: [] }));
    let vis = true; for (let a = r; a; a = a.parent) if (!a.visible) { vis = false; break; }
    const d = r.getWorldPosition(_p).distanceTo(_cam);
    const want = vis && standing(r) && (st.out ? d > NEAR : d > FAR) && lookOf(r);
    if (want && !st.out) { hide(r, st); st.out = true; }
    else if (!want && st.out) { show(st); st.out = false; }
    eyesAt(r, st, d);
    if (st.out) { if ((frame & 15) === 0) hideNew(r, st); list.push(r); n++; }   /* now and then: a piece the game or the joiner put back on the camera goes off again */
  }
  STANDIN_STATS.bodies = roots.size; STANDIN_STATS.standing = n;
  if (!n) { if (mesh) mesh.count = 0; return; }
  ensure(scene, n);
  const A = mesh.geometry.attributes;
  list.forEach((r, i) => {
    const L = lookOf(r), H = heightOf(r); r.getWorldPosition(_p); r.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ'); _q.setFromEuler(_e.set(0, _e.y, 0));
    _m.compose(_p, _q, _s.set(H, H, H)); mesh.setMatrixAt(i, _m);
    const c = [...L.skin, ...L.top, ...L.bot, ...L.hair]; A.iC0.array.set(c.slice(0, 4), i * 4); A.iC1.array.set(c.slice(4, 8), i * 4); A.iC2.array.set(c.slice(8, 12), i * 4);
    const l = limbs(r); A.iL0.array.set(l.slice(0, 4), i * 4); A.iL1.array.set(l.slice(4, 8), i * 4); A.iL2.array.set(l.slice(8, 12), i * 4);
  });
  mesh.count = n; mesh.instanceMatrix.needsUpdate = true; for (const k of ['iC0', 'iC1', 'iC2', 'iL0', 'iL1', 'iL2']) A[k].needsUpdate = true;
}
/* the eyes of a person more than EYE_FAR (16) metres off are not drawn: on a phone an eye is under a pixel there, upright or on its side, and each pair is a draw of its own
   (16 December 2026: 41 of the 269 draws at Selassie's airport). They come back inside EYE_NEAR. */
const EYE_NEAR = 14, EYE_FAR = 16, EYE = /^Eyes?(\.|_|$)|Human\.low-poly/;
function eyesAt(r, st, d) {
  if (!st.eyes) { st.eyes = []; r.traverse((o) => { if (o.isMesh && o.geometry.attributes.position.count <= 400 && (EYE.test(o.name || '') || [].concat(o.material).some((m) => m && EYE.test(m.name || '')))) st.eyes.push([o, o.layers.mask]);   /* only a small piece: a pair of eyes is 96 points */ }); }
  if (!st.eyes.length) return;
  if (!st.eyesOff && d > EYE_FAR) { for (const e of st.eyes) { e[1] = e[0].layers.mask || e[1]; e[0].layers.mask = 0; } st.eyesOff = true; STANDIN_STATS.eyesOff = (STANDIN_STATS.eyesOff || 0) + 1; }
  else if (st.eyesOff && d < EYE_NEAR && !st.out) { for (const [o, m] of st.eyes) o.layers.mask = m || 1; st.eyesOff = false; }
  else if (st.eyesOff) for (const e of st.eyes) if (e[0].layers.mask) { e[1] = e[0].layers.mask; e[0].layers.mask = 0; }   /* another step can put the eyes back on the camera: kept off while far */
}
function hideNew(r, st) { r.traverse((o) => { if ((o.isMesh || o.isSkinnedMesh) && o.layers.mask !== 0 && o !== mesh) { st.hid.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
if (typeof window !== 'undefined') window.__standin = { lookOf, STATE, STANDIN_STATS };   /* for tools and tests */
