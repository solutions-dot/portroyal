/* engine/instruments.js: a band's instruments, and players whose hands are really on them, for every game (Kendal 1957's mento band first,
   owner, 6 December 2026: "the band is not holding the instruments properly", "he is playing something that doesn't exist").

   Modelled on general pictures of 1950s Jamaican mento bands and of the instruments themselves, not on one photographed instrument:
     guitar()     a steel-string acoustic guitar: a waisted body about 48 cm long and 10 cm deep, a round sound hole with a ring round it,
                  a bridge, a neck with frets and six strings to a headstock with its tuning pegs. About a metre long in all.
     banjo()      a five-string banjo: a round pot about 28 cm across with a pale skin head, a metal hoop and its brackets, a tailpiece and
                  bridge, a long thin neck with a short fifth string and its peg halfway up. Open back, as country banjos were.
     rumbaBox()   the rumba box (a big thumb piano, the bass of a mento band): a wooden box about 60 by 48 by 42 cm. The player sits on its
                  top; on the front face a round sound hole, and above it, high up between his knees, a bar holding a row of steel tongues (old clock or gramophone
                  springs) that hang down over the hole and are plucked with the fingers.
   Each is built in its own frame: guitar and banjo with the neck along +x and the face toward +z, the origin where the strumming hand plays
   (the sound hole, or the middle of the banjo head); the rumba box with its origin at the middle of its bottom and its front face toward +z.

   playInstrument(model, item, { box })  puts the instrument where a player holds it and the hands on it, every frame after the mixer
     (it rides on engine/grip.js gripTick, as a { reach, bones } entry):
       guitar, banjo  held across the body on its strap: the body of it in front of the belly, measured on the posed body so it never cuts
                      in; the neck up and to the left. The left hand closes round the neck near the nut (engine/oarhands.js fistOn), the right
                      hand strums over the sound hole, down and up about twice a second (in time with a mento tune of about 118 beats a minute).
       rumba box      item is the box itself, standing in the place, the player seated on its top: he leans forward and both hands go down
                      between his knees to the steel tongues on the front face, plucking in turn.
   The clip under it (PlayGuitar, PlayGuitar2, PlayPiano) still moves the legs, the trunk and the head. */
import * as THREE from 'three';
import { reachTo, palmTo, relaxHand, armBones, palmNormal } from './grip.js';
import { fistOn, armTo } from './oarhands.js';

const PI = Math.PI;
const mat = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const M = { spruce: mat(0xc99a58, 0.5), side: mat(0x6e3f1e, 0.5), neck: mat(0x7a4a24, 0.55), board: mat(0x2a1a10, 0.7), metal: mat(0xc8c8c0, 0.3, 0.7), fret: mat(0xd8d2c0, 0.35, 0.6), dark: mat(0x120c08, 0.9),
  ring: mat(0x3a2414, 0.6), skin: mat(0xeee2c4, 0.85), rim: mat(0x8a5a2c, 0.55), peg: mat(0xe8e0cc, 0.4), box: mat(0x8a5e34, 0.8), boxDark: mat(0x5a3c20, 0.8), steel: mat(0xb0b4b8, 0.35, 0.8) };
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
const bx = (g, w, h, d, m, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cylZ = (g, r, d, m, x, y, z, seg = 20, open = false) => { const o = add(g, new THREE.CylinderGeometry(r, r, d, seg, 1, open), m, x, y, z); o.rotation.x = PI / 2; return o; };

/* the waisted outline of a guitar, as half widths along its length (metres, the sound hole at x = 0) */
const GUITAR_HALF = [[-0.36, 0.0], [-0.356, 0.07], [-0.342, 0.128], [-0.31, 0.166], [-0.26, 0.184], [-0.2, 0.18], [-0.145, 0.158], [-0.1, 0.124], [-0.07, 0.118], [-0.03, 0.128], [0.02, 0.137], [0.065, 0.128], [0.1, 0.1], [0.12, 0.062], [0.125, 0.03]];
function outline(half) {
  const s = new THREE.Shape(), top = half.map(([x, y]) => new THREE.Vector2(x, y)), bot = half.slice().reverse().map(([x, y]) => new THREE.Vector2(x, -y));
  s.moveTo(top[0].x, 0); s.splineThru(top.slice(1)); s.lineTo(bot[0].x, bot[0].y); s.splineThru(bot.slice(1)); s.closePath(); return s;
}
function neck(g, { x0, x1, w0, w1, nutAt, frets, strings, head, pegs, depth = 0.022 }) {   /* a tapered neck along +x, its fretboard top at z = 0.014 */
  const len = x1 - x0, ng = new THREE.Group(); g.add(ng); g.userData.neck = { x0, x1, w0, w1, back: 0.003 - depth + 0.008, top: 0.0145 };   /* for the fretting hand: the neck's width along it, the back of the neck and the top of the frets (z) */
  const n = bx(ng, len, 1, depth, M.neck, (x0 + x1) / 2, 0, 0.003 - depth / 2 + 0.008); n.scale.y = (w0 + w1) / 2;
  const fb = bx(ng, nutAt - x0, (w0 + w1) / 2, 0.006, M.board, (x0 + nutAt) / 2, 0, 0.011);
  for (let i = 1; i <= frets; i++) { const fx = nutAt - (nutAt - x0) * (1 - Math.pow(2, -i / 12)) * 1.6; if (fx > x0) bx(ng, 0.0025, (w0 + w1) / 2 + 0.002, 0.0025, M.fret, fx, 0, 0.0145); }
  bx(ng, 0.006, (w0 + w1) / 2, 0.004, M.peg, nutAt, 0, 0.015);   /* the nut */
  const hd = bx(ng, head[0], head[1], 0.016, M.board, nutAt + head[0] / 2 + 0.004, 0, 0.004); hd.rotation.y = -0.18;   /* the headstock, tipped back */
  pegs.forEach(([px, side]) => { add(ng, new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 6), M.metal, px, side * (head[1] / 2 + 0.006), 0.002); add(ng, new THREE.BoxGeometry(0.012, 0.006, 0.01), M.peg, px, side * (head[1] / 2 + 0.014), 0.002);   /* a short shaft and a small button */ });
  return ng;
}
function stringsAlong(g, from, to, ys, z) {   /* thin strings, each a box from one x to another at its own height across the neck */
  for (const [y0, y1] of ys) { const dx = to - from, dy = y1 - y0, L = Math.hypot(dx, dy), s = bx(g, L, 0.0012, 0.0012, M.metal, (from + to) / 2, (y0 + y1) / 2, z); s.rotation.z = Math.atan2(dy, dx); }
}

export function guitar() {
  const g = new THREE.Group(); g.name = 'guitar';
  const depth = 0.095, body = new THREE.ExtrudeGeometry(outline(GUITAR_HALF), { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 10 });
  body.translate(0, 0, -depth - 0.002); add(g, body, [M.spruce, M.side]);
  add(g, new THREE.CircleGeometry(0.043, 24), M.dark, 0, 0, 0.0025);                                                   /* the sound hole */
  add(g, new THREE.RingGeometry(0.047, 0.057, 28), M.ring, 0, 0, 0.0028);                                              /* its rosette */
  bx(g, 0.026, 0.1, 0.009, M.board, -0.21, 0, 0.006); bx(g, 0.004, 0.07, 0.004, M.peg, -0.203, 0, 0.012);             /* bridge and saddle */
  neck(g, { x0: 0.115, x1: 0.5, w0: 0.054, w1: 0.046, nutAt: 0.5, frets: 12, head: [0.17, 0.072], pegs: [0.55, 0.6, 0.645].flatMap((x) => [[x, 1], [x, -1]]) });
  stringsAlong(g, -0.203, 0.5, [-0.0225, -0.0135, -0.0045, 0.0045, 0.0135, 0.0225].map((y) => [y * 1.25, y]), 0.017);
  g.userData.instrument = 'guitar'; g.userData.clear = 0.021; g.userData.strum = [-0.03, 0, 0.035]; g.userData.fret = [0.4, 0, -0.004]; g.userData.back = depth + 0.006; g.userData.reachX = [-0.36, 0.67];
  return g;
}

export function banjo() {
  const g = new THREE.Group(); g.name = 'banjo'; const R = 0.14, D = 0.07;
  const rim = cylZ(g, R, D, M.rim, 0, 0, -D / 2, 28, true); rim.material = M.rim.clone(); rim.material.side = THREE.DoubleSide;   /* an open-backed pot */
  add(g, new THREE.CircleGeometry(R - 0.004, 28), M.skin, 0, 0, 0.001);                                                  /* the skin head */
  add(g, new THREE.TorusGeometry(R - 0.002, 0.005, 6, 32), M.metal, 0, 0, 0.002);                                        /* the tension hoop */
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, h = add(g, new THREE.BoxGeometry(0.008, 0.008, 0.05), M.metal, Math.cos(a) * (R + 0.005), Math.sin(a) * (R + 0.005), -0.024); h.rotation.z = a; }   /* brackets round the rim */
  bx(g, 0.075, 0.026, 0.006, M.metal, -0.11, 0, 0.006);                                                             /* the tailpiece */
  bx(g, 0.006, 0.04, 0.012, M.peg, -0.045, 0, 0.007);                                                                    /* the bridge */
  neck(g, { x0: R - 0.01, x1: 0.62, w0: 0.036, w1: 0.03, nutAt: 0.62, frets: 17, head: [0.15, 0.06], pegs: [[0.66, 1], [0.7, 1], [0.66, -1], [0.7, -1]] });
  add(g, new THREE.CylinderGeometry(0.005, 0.005, 0.03, 8), M.peg, 0.4, -0.03, 0.004);                                   /* the fifth string's peg, halfway up the neck */
  stringsAlong(g, -0.06, 0.62, [-0.012, -0.004, 0.004, 0.012].map((y) => [y * 1.4, y]), 0.0165); stringsAlong(g, -0.06, 0.4, [[-0.022, -0.018]], 0.0165);
  g.userData.instrument = 'banjo'; g.userData.clear = 0.02; g.userData.strum = [-0.02, 0, 0.035]; g.userData.fret = [0.5, 0, -0.004]; g.userData.back = D + 0.004; g.userData.reachX = [-R, 0.77];
  return g;
}

export const RUMBA = { w: 0.6, h: 0.48, d: 0.42 };
export function rumbaBox() {
  const g = new THREE.Group(); g.name = 'rumba box'; const { w, h, d } = RUMBA, f = d / 2;
  const b = bx(g, w, h, d, M.box, 0, h / 2, 0); b.name = 'rumba box';
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(g, 0.03, h, 0.03, M.boxDark, x * (w / 2 - 0.012), h / 2, z * (f - 0.012));   /* corner battens */
  bx(g, w + 0.004, 0.025, d + 0.004, M.boxDark, 0, h - 0.0125, 0);                                                        /* the rim round the seat */
  add(g, new THREE.CircleGeometry(0.075, 24), M.dark, 0, 0.25, f + 0.002);                                                /* the sound hole */
  add(g, new THREE.RingGeometry(0.075, 0.085, 24), M.boxDark, 0, 0.25, f + 0.0025);
  bx(g, 0.36, 0.03, 0.02, M.boxDark, 0, 0.43, f + 0.01); bx(g, 0.34, 0.014, 0.012, M.steel, 0, 0.407, f + 0.026);       /* the wooden bar and the steel clamp that hold the tongues */
  const keys = [0.075, 0.095, 0.115, 0.13, 0.12, 0.1, 0.08];   /* seven tongues, longest (lowest note) in the middle, hanging down over the hole */
  keys.forEach((L, i) => { const x = (i - 3) * 0.042, t = bx(g, 0.014, L, 0.0025, M.steel, x, 0.405 - L / 2, f + 0.034); t.rotation.x = -0.12; t.position.z += Math.sin(0.12) * L / 2; });
  g.userData.instrument = 'rumba'; g.userData.keys = [[-0.07, 0.36, f + 0.06], [0.07, 0.36, f + 0.06]]; g.userData.top = h;
  return g;
}

/* ---------- players ---------- */
const V = () => new THREE.Vector3(), wp = (o, v = V()) => o.getWorldPosition(v), wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
const bone = (m, n) => m.getObjectByName('mixamorig' + n);

/* the front of the body at a height: the furthest skinned vertex forward of the hips, within w of the middle (the belly, a jacket, a waistcoat) */
function frontAt(model, y0, band = 0.07, w = 0.14) {
  model.updateMatrixWorld(true); const hips = bone(model, 'Hips'), H = wp(hips), q = wq(model), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(q), lf = new THREE.Vector3(1, 0, 0).applyQuaternion(q), v = V();
  let best = 0.1;
  model.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; const pos = o.geometry.attributes.position, step = Math.max(1, (pos.count / 6000) | 0);
    for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (Math.abs(v.y - y0) > band) continue; const dx = v.x - H.x, dz = v.z - H.z; if (Math.abs(dx * lf.x + dz * lf.z) > w) continue; best = Math.max(best, dx * fw.x + dz * fw.z); } });
  return best;
}
const SPINE = ['Spine', 'Spine1', 'Spine2'];
function spreadKnees(model, a) {   /* turn each thigh outward about the upright by a (radians), on top of the clip, the shins and feet following */
  const mq = wq(model), upW = new THREE.Vector3(0, 1, 0).applyQuaternion(mq);
  for (const [side, sg] of [['Left', 1], ['Right', -1]]) { const b = bone(model, side + 'UpLeg'); if (!b) continue; model.updateMatrixWorld(true);
    const Q = new THREE.Quaternion().setFromAxisAngle(upW, sg * a).multiply(wq(b)); b.quaternion.copy(wq(b.parent).invert().multiply(Q)); }
  model.updateMatrixWorld(true);
}
/* armLegGap(model): the smallest clearance between a forearm or hand and a thigh, each taken as a rod round its bones (a seated rumba box player reaches down
   between his knees: owner, 6 December 2026, "his hands cut through his pants"). Negative means the arm is inside the trouser leg. */
const _sd = (p, A, B) => { const ab = B.clone().sub(A), t = Math.max(0, Math.min(1, p.clone().sub(A).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(A.clone().addScaledVector(ab, t)); };
export function armLegGap(model, rLeg = 0.075, rArm = 0.035, info = null) {
  model.updateMatrixWorld(true); const s = model.scale.x || 1; let gap = Infinity;
  for (const leg of ['Left', 'Right']) { const A = bone(model, leg + 'UpLeg'), B = bone(model, leg + 'Leg'); if (!A || !B) continue; const a = wp(A), b = wp(B);
    for (const arm of ['Left', 'Right']) { const F = bone(model, arm + 'ForeArm'), H = bone(model, arm + 'HandMiddle1') || bone(model, arm + 'Hand'); if (!F || !H) continue; const f = wp(F), h = wp(H);
      for (let k = 0; k <= 8; k++) { const p = f.clone().lerp(h, k / 8), g = _sd(p, a.clone().lerp(b, 0.12), b) - (rLeg + rArm) * s; if (g < gap) { gap = g; if (info) Object.assign(info, { arm, leg, k: k / 8, legLen: a.distanceTo(b), t: p.clone().sub(a).dot(b.clone().sub(a).normalize()) / a.distanceTo(b) }); } } } }   /* from just past the hip (where the thigh meets the seat) to the knee */
  return gap;
}
function lean(model, a) {   /* bend the trunk forward by a (radians) over the spine, on top of the clip (gripTick's pose correction starts each frame from the clip's own pose) */
  const d = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a / SPINE.length);
  for (const n of SPINE) { const b = bone(model, n); if (b) b.quaternion.multiply(d); }
  model.updateMatrixWorld(true);
}
const palmOffset = (model, side) => { const h = bone(model, side + 'Hand'), k = bone(model, side + 'HandMiddle1'); return k ? wp(k).sub(wp(h)).multiplyScalar(0.7) : V(); };
function handTo(model, side, T, pole, palm) {   /* the middle of the palm to T, the elbow toward pole, the palm facing palm */
  for (let it = 0; it < 3; it++) { reachTo(model, side, T.clone().sub(palmOffset(model, side)), pole); if (palm) palmTo(model, side, palm); }
}

/* how far the lowest point of a hand's own skin is inside the margin above a face (a point on the face and its outward normal); 0 when all are clear.
   It measures the skin, not the joints: a finger is about 1.5 cm thick, and joints held clear of the strings still let the skin round them pass through
   (owner, 6 December 2026: "right hand still cutting through"). The hand's skin points are found once per body and side and kept. */
const HANDPTS = new WeakMap();
function handPoints(model, side) {
  let rec = HANDPTS.get(model); if (!rec) HANDPTS.set(model, (rec = {})); if (rec[side]) return rec[side];
  const list = [], re = new RegExp(side + 'Hand');
  model.traverse((o) => { if (!o.isSkinnedMesh || !o.skeleton) return; const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; if (!si) return;
    const B = o.skeleton.bones, idx = [];
    for (let i = 0; i < pos.count; i++) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } } if (re.test((B[bi] || {}).name || '')) idx.push(i); }
    if (idx.length) list.push({ o, idx }); });
  return (rec[side] = list);
}
export function handDip(model, side, face, out, margin = 0.012) {
  model.updateMatrixWorld(true); let low = Infinity; const v = V();
  for (const { o, idx } of handPoints(model, side)) { if (!o.visible) continue; const pos = o.geometry.attributes.position;
    for (const i of idx) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); low = Math.min(low, v.sub(face).dot(out)); } }
  return low === Infinity ? 0 : Math.max(0, margin - low);
}
/* How many points of a hand's own skin lie inside an object (an instrument, a box): the skin points carried mostly by that hand's bones, posed, each tested by
   a ray straight up the object's own z: hitting the object's surface from behind first means the point is inside it. Every face is tested from both sides for this.
   Returns { n, deep } (deep: the furthest any point lies inside, in metres, along the ray). Expect n = 0. */
const _ray = new THREE.Raycaster(), HAND_RE = { Left: /LeftHand/, Right: /RightHand/ };
export function handInside(model, side, obj, { step = 2, list = null, arm = false } = {}) {
  model.updateMatrixWorld(true); obj.updateMatrixWorld(true);
  const meshes = [], sides = []; obj.traverse((o) => { if (o.isMesh && o.visible && o.geometry && !o.userData.noHit) { meshes.push(o); sides.push(o.material.side); o.material.side = THREE.DoubleSide; } });
  const dirs = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0)].map((d) => d.transformDirection(obj.matrixWorld));
  let n = 0, deep = 0; const v = V();
  model.traverse((o) => { if (!o.isSkinnedMesh || !o.visible || !o.skeleton) return; const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; if (!si) return;
    const B = o.skeleton.bones, re = arm ? new RegExp(side + '(Hand|ForeArm)') : HAND_RE[side];
    for (let i = 0; i < pos.count; i += step) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
      if (!re.test((B[bi] || {}).name || '')) continue;
      v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld);
      let inside = 0, d = 9;   /* inside only when all three rays first meet the surface from behind (a ray that slips out through a gap would otherwise count a point outside as in) */
      for (const dir of dirs) { _ray.set(v, dir); _ray.far = 0.6; const h = _ray.intersectObjects(meshes, false)[0]; if (!h || !h.face) break; const nrm = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (nrm.dot(dir) <= 0) break; inside++; d = Math.min(d, h.distance); }
      if (inside === dirs.length) { n++; deep = Math.max(deep, d); if (list) list.push(obj.worldToLocal(v.clone()).toArray().map((x) => +x.toFixed(4))); } } });
  meshes.forEach((m, i) => { m.material.side = sides[i]; });
  return { n, deep };
}
/* The fretting hand on a guitar or banjo neck, as players hold it: the palm under the neck (its treble edge), facing up toward it; the knuckles along the neck;
   the thumb behind it; the fingers curled round the lower edge and down onto the strings. Not a fist round a bar from above, which hooked the hand over the top
   of the neck with the fingers hanging down across the strings (owner, 6 December 2026: "the top by strings is bad"). The hand's own axes, the line of its
   fingers and its palm's side, are read once from its rest pose and the hand is turned so that they lie along the neck's own (engine/grip.js palmNormal for the side). */
const HANDAX = new WeakMap();
function handAxes(model, side) {
  let rec = HANDAX.get(model); if (!rec) HANDAX.set(model, (rec = {})); if (rec[side]) return rec[side];
  const hand = bone(model, side + 'Hand'), mid = bone(model, side + 'HandMiddle1'), M3 = bone(model, side + 'HandMiddle2'); model.updateMatrixWorld(true);
  const iq = wq(hand).invert(), H = wp(hand), a = wp(mid).sub(H).normalize(), n = palmNormal(model, side).clone().normalize(); n.addScaledVector(a, -n.dot(a)).normalize();
  const palm = wp(mid).sub(H).multiplyScalar(0.55).addScaledVector(n, 0.012);   /* the middle of the palm, a little out from the bones on the palm's side */
  return (rec[side] = { a: a.applyQuaternion(iq), n: n.applyQuaternion(iq), palm: palm.applyQuaternion(iq), len: wp(mid).distanceTo(H) });
}
/* A wrist turned far round its own line pinches the skin like a wrung cloth (one wrist bone, no twist bones): hand part of that roll to the forearm, which turns
   round its own length without moving the wrist, then set the hand back to the same turn in the world. */
function spreadTwist(model, side, frac = 0.6) {
  const fore = bone(model, side + 'ForeArm'), hand = bone(model, side + 'Hand'); if (!fore || !hand) return;
  model.updateMatrixWorld(true); const Qh = wq(hand), ax = hand.position.clone().normalize(), r = hand.quaternion;
  const p = new THREE.Vector3(r.x, r.y, r.z), d = p.dot(ax), tw = new THREE.Quaternion(ax.x * d, ax.y * d, ax.z * d, r.w).normalize();   /* swing-twist: the roll of the hand about the forearm's line */
  let ang = 2 * Math.acos(Math.min(1, Math.abs(tw.w))); if (ang < 0.05) return; const sign = (tw.w < 0 ? -1 : 1) * Math.sign(d || 1);
  fore.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(ax, sign * ang * frac)); model.updateMatrixWorld(true);
  hand.quaternion.copy(wq(hand.parent).invert().multiply(Qh)); model.updateMatrixWorld(true);
}
function handTurnTo(model, side, aW, nW) {   /* turn the hand so its finger line lies along aW and its palm faces nW (both world, at right angles) */
  const ax = handAxes(model, side), hand = bone(model, side + 'Hand');
  const Ml = new THREE.Matrix4().makeBasis(ax.a, ax.n, ax.a.clone().cross(ax.n)), Mw = new THREE.Matrix4().makeBasis(aW, nW, aW.clone().cross(nW));
  const Qw = new THREE.Quaternion().setFromRotationMatrix(Mw.multiply(Ml.transpose()));
  hand.quaternion.copy(wq(hand.parent).invert().multiply(Qw)); model.updateMatrixWorld(true); return Qw;
}
export function fretHand(model, side, item, { at = null, push = 0, curl = 0.9, pole = null, bend = 0.6 } = {}) {
  const nk = item.userData.neck; if (!nk) return;
  item.updateMatrixWorld(true);
  const x = at != null ? at : item.userData.fret[0], k = Math.max(0, Math.min(1, (x - nk.x0) / (nk.x1 - nk.x0))), hw = (nk.w0 + (nk.w1 - nk.w0) * k) / 2, s = item.getWorldScale(V()).x;
  const zf = new THREE.Vector3(0, 0, 1).transformDirection(item.matrixWorld), yt = new THREE.Vector3(0, 1, 0).transformDirection(item.matrixWorld); if (yt.y < 0) yt.negate();   /* yt: across the neck toward its upper (bass) edge */
  const C = new THREE.Vector3(x, 0, (nk.back + nk.top) / 2).applyMatrix4(item.matrixWorld);
  /* the knuckles sit just in front of the fretboard, a little below the middle of the neck; the back of the hand runs up across the neck from a wrist below it,
     the palm faces the neck, and the curled fingers come down onto the strings from the front */
  const ax0 = handAxes(model, side), K = C.clone().addScaledVector(zf, (nk.top - (nk.back + nk.top) / 2) * s + 0.022 * s + push).addScaledVector(yt, -hw * s * 0.35);
  const aW = yt.clone().addScaledVector(zf, -0.25).normalize(), nW = zf.clone().negate().addScaledVector(aW, aW.dot(zf)).normalize();
  /* the wrist may not fold at a sharp angle: the hand's line is turned part of the way toward the forearm's, the knuckles staying where they are */
  const fore = bone(model, side + 'ForeArm'), hand = bone(model, side + 'Hand'), a = aW.clone(), n = nW.clone();
  for (let it = 0; it < 4; it++) {
    const palmAt = K.clone().addScaledVector(a, -ax0.len * 0.45).addScaledVector(n, 0.012);
    const Qw = handTurnTo(model, side, a, n), W = palmAt.clone().sub(ax0.palm.clone().applyQuaternion(Qw));
    if (pole) armTo(model, side, W, pole); else reachTo(model, side, W); model.updateMatrixWorld(true);
    const f = wp(hand).sub(wp(fore)).normalize(); a.copy(aW).lerp(f, bend).normalize(); n.copy(nW).addScaledVector(a, -nW.dot(a)).normalize();
    handTurnTo(model, side, a, n);
  }
  spreadTwist(model, side);
  relaxHand(model, side, curl, { fist: true }); model.updateMatrixWorld(true);
}
export function playInstrument(model, item, { box = null, tempo = 118 } = {}) {
  const kind = item.userData.instrument; if (!kind) return null;
  model.updateMatrixWorld(true);
  const s = model.scale.x || 1, q = wq(model), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(), left = new THREE.Vector3(1, 0, 0).applyQuaternion(q).setY(0).normalize(), up = new THREE.Vector3(0, 1, 0);
  const beat = (tempo / 60) * PI * 2, t0 = Math.random() * 10;
  let reach;
  if (kind === 'guitar' || kind === 'banjo') {
    const H = wp(bone(model, 'Hips')), y = H.y + (kind === 'banjo' ? 0.1 : 0.13) * s, front = frontAt(model, y);
    const tilt = 0.38, face = 0.2;   /* the neck rises about 22 degrees to the left; the face tips up a little toward the player's eyes */
    const x = left.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(up, Math.sin(tilt)).normalize(), z0 = fw.clone().applyAxisAngle(x, -face), yv = z0.clone().cross(x).normalize(), z = x.clone().cross(yv).normalize();
    item.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, yv, z)); item.scale.setScalar(s);
    const back = item.userData.back * s, clear = (front + 0.018 * s) + back * Math.cos(face);
    item.position.copy(H).setY(y).addScaledVector(fw, clear).addScaledVector(left, -0.05 * s);
    item.updateMatrixWorld(true); const sp = bone(model, 'Spine') || model; sp.attach(item);
    item.userData.player = model;
    const local = (a) => new THREE.Vector3(...a), strum = local(item.userData.strum), fret = local(item.userData.fret), neckDir = new THREE.Vector3(1, 0, 0);
    reach = (m) => {
      item.updateMatrixWorld(true); const t = performance.now() / 1000 + t0, mq = wq(m), F = new THREE.Vector3(0, 0, 1).applyQuaternion(mq), L = new THREE.Vector3(1, 0, 0).applyQuaternion(mq);
      /* the fretting hand: closed round the neck, the elbow down and out to the left */
      const nd = neckDir.clone().transformDirection(item.matrixWorld), P = fret.clone().applyMatrix4(item.matrixWorld);
      fretHand(m, 'Left', item, { push: item.userData.fretPush || 0, pole: L.clone().multiplyScalar(0.6).addScaledVector(up, -1).addScaledVector(F, -0.2).normalize() });
      /* the strumming hand over the sound hole, down and up across the strings, the elbow out and back, the palm toward the strings */
      const st = strum.clone(); st.y += Math.sin(t * beat) * 0.035; const S = st.applyMatrix4(item.matrixWorld), n = new THREE.Vector3(0, 0, -1).transformDirection(item.matrixWorld);
      const pole = L.clone().multiplyScalar(-0.8).addScaledVector(F, -0.5).addScaledVector(up, -0.3).normalize();
      handTo(m, 'Right', S, pole, n); relaxHand(m, 'Right', 0.55);
      /* the curled fingers reach lower than the palm: lift the hand until every finger joint is clear of the face (owner, 6 December 2026: "hand cuts through the guitar") */
      const out = n.clone().negate(), face = local([0, 0, 0]).applyMatrix4(item.matrixWorld);
      for (let it = 0; it < 3; it++) { const dip = handDip(m, 'Right', face, out, item.userData.clear * s); if (dip <= 0.001 * s) break; S.addScaledVector(out, dip); handTo(m, 'Right', S, pole, n); relaxHand(m, 'Right', 0.55); }
    };
  } else if (kind === 'rumba' && box) {
    item = box; box.updateMatrixWorld(true);
    const keys = box.userData.keys.map((k) => new THREE.Vector3(...k));
    reach = (m) => {
      const t = performance.now() / 1000 + t0, mq = wq(m), L = new THREE.Vector3(1, 0, 0).applyQuaternion(mq), F = new THREE.Vector3(0, 0, 1).applyQuaternion(mq);
      spreadKnees(m, (box.userData.knees || 0.5) + (box.userData.kneesExtra || 0));   /* knees wide, as players sit astride the box, so his arms reach the tongues between them and not through his legs (owner, 6 December 2026: "check his hands too"); widened at setup until the arms clear (armLegGap) */
      lean(m, box.userData.leanBy || 0.5);   /* forward over his knees, so the forearms come down in front of the thighs to the tongues on the front of the box */
      [['Right', 0], ['Left', 1]].forEach(([side, i]) => {
        const k = keys[i].clone(); const pl = Math.max(0, Math.sin(t * beat + i * PI)); k.y += pl * 0.012; k.z += pl * 0.008 + (box.userData.reachOut || 0);   /* reachOut: set at setup so the forearm clears the box's top edge */   /* each hand plucks on its own beat, the root and the fifth */
        const T = k.applyMatrix4(box.matrixWorld), out = side === 'Left' ? 1 : -1;
        handTo(m, side, T, L.clone().multiplyScalar(out * -0.15).addScaledVector(F, -0.6).addScaledVector(up, 0.5).normalize(), new THREE.Vector3(0, 0, -1).transformDirection(box.matrixWorld));   /* the palm toward the box; the elbows up and back, a little in, so the forearms hang down between the knees rather than slanting in across the thighs */
        relaxHand(m, side, 0.6);
      });
      /* every frame: if a forearm still meets a thigh on this frame of the clip, open the knees a little more, and keep the widest needed so they never twitch */
      for (let it = 0; it < 6 && armLegGap(m) < 0.015 * (m.scale.x || 1); it++) { spreadKnees(m, 0.05); box.userData.kneesExtra = Math.max(box.userData.kneesExtra || 0, (it + 1) * 0.05); }
    };
  } else return null;
  const g = { reach, bones: [...armBones(model), ...SPINE.map((n) => bone(model, n)).filter(Boolean), ...(kind === 'rumba' ? ['LeftUpLeg', 'RightUpLeg'].map((n) => bone(model, n)).filter(Boolean) : [])] };
  (model.userData.grips = model.userData.grips || []).push(g); model.userData.instrument = item;
  reach(model);
  /* move the fretting hand out from the neck in small steps until none of its skin is inside the instrument (handInside), once: the arms come from here, not the clip */
  if (kind === 'rumba') for (let i = 0; i < 10 && (handInside(model, 'Left', box, { arm: true }).n + handInside(model, 'Right', box, { arm: true }).n) > 0; i++) { box.userData.reachOut = (box.userData.reachOut || 0) + 0.01; reach(model); }
  if (kind === 'rumba') { box.userData.reachOut = (box.userData.reachOut || 0) + 0.02; reach(model); }   /* and 2 cm more, so the forearm passes clear in front of the box's top edge, not grazing it (the skin test counts a graze as outside) */   /* the hands come out from the face until no forearm or hand skin is inside the box (owner, 6 December 2026: "it clips it a bit here") */
  if (kind === 'rumba') for (let i = 0; i < 10 && armLegGap(model) < 0.025 * s; i++) { box.userData.knees = Math.min(0.95, (box.userData.knees || 0.5) + 0.05); reach(model); }   /* a 2.5 cm margin: the clip under him (PlayPiano) moves the shoulders a little from frame to frame */   /* widen the knees and lean on until the forearms clear the trouser legs */
  if (kind === 'guitar' || kind === 'banjo') for (let i = 0; i < 12 && handInside(model, 'Left', item, { step: 1 }).n > 0; i++) { item.userData.fretPush = (item.userData.fretPush || 0) + 0.002 * s; reach(model); }
  if (kind === 'guitar' || kind === 'banjo') { item.userData.fretPush = (item.userData.fretPush || 0) + 0.006 * s; reach(model); }   /* and a little more, for the breath of the idle clip under it */
  return item;
}

/* blowHorn(model, item): a person holds a horn or a conch shell to the mouth with the right hand and blows (owner, 7 December 2026: the Morant Bay look
   said "a shell, blown like a horn" and nobody held one). item is built with its apex (the end that is blown) at the local point item.userData.apex
   (default [0.13, 0, 0]) and its body along -x, away from the mouth. It rides on the head, a hand's width in front of the face and tipped a little
   up; the right hand closes round it a few centimetres behind the opening, the elbow down and out, every frame after the mixer (a gripTick
   { reach, bones } entry, as playInstrument). The left arm is left as the clip has it. Every game may use it: the abeng, a bugle, a shell. */
export function blowHorn(model, item) {
  const head = bone(model, 'Head'); if (!head) return null;
  model.updateMatrixWorld(true);
  const s = model.scale.x || 1, q = wq(model), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(-1, 0, 0).applyQuaternion(q).setY(0).normalize();
  const apex = new THREE.Vector3(...(item.userData.apex || [0.13, 0, 0]));
  const dir = fw.clone().multiplyScalar(0.94).addScaledVector(up, 0.34).normalize();   /* the way the horn points: forward, tipped up */
  const xAxis = dir.clone().negate(), zAxis = new THREE.Vector3().crossVectors(xAxis, up).normalize(), yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
  item.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis)); item.scale.setScalar(s);
  const mouth = wp(head).addScaledVector(fw, 0.1 * s).addScaledVector(up, 0.0 * s);   /* the lips: a little in front of the head bone, which sits at the base of the skull */
  item.position.copy(mouth).sub(apex.clone().multiplyScalar(s).applyQuaternion(item.quaternion));
  item.updateMatrixWorld(true); head.attach(item);
  const hold = new THREE.Vector3(...(item.userData.hold || [0.0, -0.04, 0]));
  const reach = (m) => {
    item.updateMatrixWorld(true);
    const T = hold.clone().applyMatrix4(item.matrixWorld), mq = wq(m), F = new THREE.Vector3(0, 0, 1).applyQuaternion(mq), R = new THREE.Vector3(-1, 0, 0).applyQuaternion(mq);
    const pole = R.clone().multiplyScalar(0.7).addScaledVector(up, -1).addScaledVector(F, -0.25).normalize();
    handTo(m, 'Right', T, pole, up.clone().negate().addScaledVector(R, -0.3).normalize());
    relaxHand(m, 'Right', 0.8, { fist: true });
  };
  const g = { reach, bones: armBones(model) };
  (model.userData.grips = model.userData.grips || []).push(g); model.userData.horn = item;
  reach(model);
  return item;
}
