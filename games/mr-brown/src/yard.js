/* The school yard and the road outside it (Chapter 1, "The Word at the Gate"). A first stand-in built from boxes: a low concrete-block
   classroom, a zinc fence with a gate, a hibiscus hedge, a school bell on a post, and the road. It is NOT yet modelled on a real school
   or a 1970 photograph (CLAUDE.md rule 3); docs/games/mr-brown/script.md lists that as work to do. Nothing here is political: no slogans,
   no party colours. Coordinates: x east, z south, y up; the player starts near the gate and looks north (-z).

   buildYard(scene) returns { ground, WALLS, spots, bell, crow }:
     WALLS  [x0, z0, x1, z1] boxes the player and people cannot enter
     spots  named places: gate, steps, bench, bell, crowPost, start
     bell   the bell Group (swings for the Bell film)
     crow   a John Crow, perched, as an Object3D (its parts are plain meshes) */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { weatherZinc, paintedBoards } from '../../../engine/house-detail.js';
import { groundTex } from '../../../engine/ground.js';
import { mangoTree, palm, bush } from '../../../engine/flora.js';
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid } from './details.js';
import { batchStill } from '../../../engine/batch.js';

const mat = (color, rough = 0.95, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const box = (scene, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; };

/* a tall steel-framed window of small panes (as in the 1976 photograph of the Calabar All-Age School block): dark frame, dark glass, a grid of bars, a sill */
function steelWindow(w, h) {
  const g = new THREE.Group(), fm = new THREE.MeshStandardMaterial({ color: 0x707a80, roughness: 0.6, metalness: 0.3 }), gm = new THREE.MeshStandardMaterial({ color: 0x5f7a86, roughness: 0.25, metalness: 0.2 });
  const add = (bw, bh, bd, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); g.add(o); };
  add(w, h, 0.03, 0, 0, 0, gm); add(w + 0.1, 0.06, 0.07, 0, h / 2, 0.02, fm); add(w + 0.1, 0.06, 0.07, 0, -h / 2, 0.02, fm); add(0.06, h, 0.07, -w / 2, 0, 0.02, fm); add(0.06, h, 0.07, w / 2, 0, 0.02, fm);
  for (let i = 1; i < 4; i++) add(0.025, h, 0.04, -w / 2 + i * w / 4, 0, 0.03, fm); for (let j = 1; j < 5; j++) add(w, 0.025, 0.04, 0, -h / 2 + j * h / 5, 0.03, fm);
  add(w + 0.2, 0.05, 0.14, 0, -h / 2 - 0.05, 0.07, new THREE.MeshStandardMaterial({ color: 0xb9b2a0, roughness: 0.95 })); return g;
}
/* the front page of the made-up newspaper, drawn on a canvas */
function pageTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 724; const g = c.getContext('2d');
  g.fillStyle = '#eee6cf'; g.fillRect(0, 0, 512, 724); g.fillStyle = '#2a2418'; g.textAlign = 'center';
  g.font = 'bold 46px Georgia, serif'; g.fillText('THE MORNING POST', 256, 62); g.fillRect(24, 78, 464, 4);
  g.font = 'italic 17px Georgia, serif'; g.fillText('A newspaper made up for this game', 256, 106);
  g.font = 'bold 40px Georgia, serif'; ['THOUSANDS HUNT', 'A COFFIN THAT', 'NOBODY SAW'].forEach((t, i) => g.fillText(t, 256, 170 + i * 46));
  g.fillStyle = '#6a655a'; for (let col = 0; col < 3; col++) for (let r = 0; r < 20; r++) g.fillRect(28 + col * 156, 330 + r * 17, 134 - (r % 5) * 9, 6);
  g.strokeStyle = '#2a2418'; g.lineWidth = 3; g.strokeRect(24, 640, 464, 56); g.fillStyle = '#2a2418'; g.font = 'italic 22px Georgia, serif'; g.fillText('Who is Mr Brown? Nobody knows.', 256, 676);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* a John Crow (turkey vulture): black body, bare red-grey head, pale beak. A stand-in made of simple shapes, shared by the yard and the tale. */
/* The John Crow is a museum specimen scan of a turkey vulture (Carnegie Museum of Natural History, CC BY 4.0: shared/sources/mr-brown/LICENSE.md), packed by
   tools/mrbrown/pack_props.mjs. makeCrow() hands back a Group; the real bird is put into every one as soon as the model has loaded (setCrowModel). It faces +z.
   The model is one solid mesh: a scene turns or tilts the whole bird, it has no wings to move. makeFlier() below is the old built-from-solids bird, kept only
   for the high, far silhouettes in "The Sky". */
const crowGroups = [], crowWait = []; let crowTpl = null, crowShape = null;
/* The scan's lowest part (the feet, the tail and bits of the museum mount, ragged up to a fifth of the bird's height) came out shredded. A dressed crow (makeCrow({ dressed: true }), the three on the
   coffin) uses a copy cut off at CUT, hidden inside its coat; its legs and feet are built in src/parade.js. Bare crows keep the whole scan. */
const CUT = 0.2, SHOULDER = 0.5;   /* the scan is ragged up to about 0.2 of its height at the front */   /* the scan's folded wings stand as high as the head; a dressed bird's are trimmed at SHOULDER inside the coat, so the coat can have shoulders */
const crowCuts = {};
function cutCopy(trim) {
  if (crowCuts[trim]) return crowCuts[trim];
  const c = crowTpl.clone(true); c.updateMatrixWorld(true); const v = new THREE.Vector3();
  c.traverse((m) => { if (!m.isMesh) return; const g = m.geometry.clone(), p = g.attributes.position, idx = g.index ? g.index.array : [...Array(p.count).keys()], keep = [];
    const y = new Float32Array(p.count); for (let i = 0; i < p.count; i++) y[i] = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y;
    const P = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    const ok = (i) => y[i] >= CUT && (!trim || y[i] <= SHOULDER || crowShape.inNeck(P[i * 3], y[i], P[i * 3 + 2], 0.07));
    for (let t = 0; t < idx.length; t += 3) if (ok(idx[t]) && ok(idx[t + 1]) && ok(idx[t + 2])) keep.push(idx[t], idx[t + 1], idx[t + 2]);
    g.setIndex(keep); m.geometry = g; });
  return (crowCuts[trim] = c);
}
/* the bird's outline, measured once from the scan in the crow's own space (x right, y up from the feet, z forward; the bird is 0.62 tall): for each height
   from 0.1 to 0.58 every 2 cm, the middle of that slice and how far the body reaches in 24 directions round it (0 is forward, 6 is +x), leaving out the head
   and neck (inNeck below); the crown of the head, where a hat sits; where the neck leaves the body; and the height of the back. src/parade.js cuts each coat to this. */
function measure() {
  const c = crowTpl.clone(true); c.updateMatrixWorld(true); const v = new THREE.Vector3(), pts = [];
  c.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); pts.push(v.x, v.y, v.z); } });
  let n = 0; const crown = new THREE.Vector3(), hi = new THREE.Vector3(0, -9, 0);
  for (let i = 0; i < pts.length; i += 3) if (pts[i + 2] > 0.08 && pts[i + 1] > 0.5) { if (pts[i + 1] > hi.y) hi.set(pts[i], pts[i + 1], pts[i + 2]); }
  for (let i = 0; i < pts.length; i += 3) if (pts[i + 2] > 0.08 && pts[i + 1] > hi.y - 0.025) { crown.x += pts[i]; crown.z += pts[i + 2]; n++; }
  crown.set(crown.x / n, hi.y, crown.z / n);
  /* the head and neck: a capsule from the middle of the head (just under the crown) down to where the neck meets the body; inside it is not body, so the
     coat leaves it out and opens round it. (The neck is not found by "high and forward": the folded wings reach up there too and must stay inside.) */
  const A = new THREE.Vector3(crown.x, crown.y - 0.035, crown.z - 0.012), B = new THREE.Vector3(0, 0.45, 0.07), AB = new THREE.Vector3().subVectors(B, A), L2 = AB.lengthSq(), q = new THREE.Vector3();
  { let bx = 0, m = 0; for (let i = 0; i < pts.length; i += 3) if (pts[i + 1] > 0.3 && pts[i + 1] < 0.4) { bx += pts[i]; m++; } B.x = (bx / (m || 1) + crown.x) / 2; AB.subVectors(B, A); }
  const inNeck = (x, y, z, rad = 0.056) => { if (y < 0.42) return false; q.set(x - A.x, y - A.y, z - A.z); const t = Math.max(0, Math.min(1, q.dot(AB) / L2)); return Math.hypot(q.x - AB.x * t, q.y - AB.y * t, q.z - AB.z * t) < rad || (y > A.y - 0.01 && q.length() < 0.075); };   /* the whole head, back and crown included, is kept */
  const neck = A.clone().lerp(B, Math.max(0, Math.min(1, (0.48 - A.y) / (B.y - A.y))));
  /* how thick the neck is where the collar goes (0.5 to 0.53 up): the median distance from the neck's line of the points round it */
  const nd = []; for (let i = 0; i < pts.length; i += 3) { const y = pts[i + 1]; if (y < 0.5 || y > 0.53) continue; q.set(pts[i] - A.x, y - A.y, pts[i + 2] - A.z); const t = Math.max(0, Math.min(1, q.dot(AB) / L2)), d = Math.hypot(q.x - AB.x * t, q.y - AB.y * t, q.z - AB.z * t); if (d < 0.07) nd.push(d); }
  nd.sort((a, b) => a - b); const neckR = nd.length ? nd[Math.floor(nd.length * 0.7)] : 0.04;
  const NS = 24, rows = [];
  for (let y = 0.1; y <= 0.581; y += 0.02) { let x0 = 9, x1 = -9, z0 = 9, z1 = -9; const S = [];
    for (let i = 0; i < pts.length; i += 3) { const py = pts[i + 1]; if (py < y - 0.01 || py >= y + 0.01 || inNeck(pts[i], py, pts[i + 2])) continue; S.push(i); x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); z0 = Math.min(z0, pts[i + 2]); z1 = Math.max(z1, pts[i + 2]); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = new Array(NS).fill(0);
    for (const i of S) { const a = Math.atan2(pts[i] - cx, pts[i + 2] - cz), k = ((Math.round(a / (2 * Math.PI) * NS) % NS) + NS) % NS, d = Math.hypot(pts[i] - cx, pts[i + 2] - cz); if (d > r[k]) r[k] = d; }
    rows.push({ y, cx, cz, r }); }
  /* the height of the back at every point (a 2 cm grid over x and z from -0.2 to 0.2, head and neck left out, a little spread so a coat laid over it clears every feather) */
  const N = 21, top = new Float32Array(N * N).fill(-1), topF = new Float32Array(N * N).fill(-1), cell = (x) => Math.max(0, Math.min(N - 1, Math.round((x + 0.2) / 0.02)));
  for (let i = 0; i < pts.length; i += 3) { const py = pts[i + 1]; if (py < CUT || inNeck(pts[i], py, pts[i + 2])) continue; const k = cell(pts[i + 2]) * N + cell(pts[i]), hy = Math.min(py, SHOULDER); if (hy > top[k]) top[k] = hy; if (py > topF[k]) topF[k] = py; }
  const H = new Float32Array(N * N); for (let zi = 0; zi < N; zi++) for (let xi = 0; xi < N; xi++) { let m = -1; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = zi + dz, b = xi + dx; if (a >= 0 && b >= 0 && a < N && b < N) m = Math.max(m, top[a * N + b]); } H[zi * N + xi] = m; }
  const spread = (T) => { const O = new Float32Array(N * N); for (let zi = 0; zi < N; zi++) for (let xi = 0; xi < N; xi++) { let m = -1; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = zi + dz, b = xi + dx; if (a >= 0 && b >= 0 && a < N && b < N) m = Math.max(m, T[a * N + b]); } O[zi * N + xi] = m; } return O; };
  const HF = spread(topF);
  const backAt = (x, z, full = false) => (full ? HF : H)[cell(z) * N + cell(x)];   /* full: the wings as they are (a cape lies over them); otherwise as trimmed for a coat */
  return { rows, crown, neck, neckR, cut: CUT, backAt, inNeck };
}
const fillCrow = (g) => { if (!g.userData.filled && crowTpl) { g.userData.filled = true; g.add((g.userData.dressed ? cutCopy(g.userData.trim) : crowTpl).clone(true)); } };
export function makeCrow({ dressed = false, trim = false } = {}) { const g = new THREE.Group(); g.name = 'john crow'; g.userData.dressed = dressed; g.userData.trim = trim;   /* trim: cut the folded wings down inside a coat (a cape lies over them as they are) */ crowGroups.push(g); fillCrow(g); return g; }
/* The rebuilt underside and feet every crow gets in place of the scan's shredded ones: the scan is cut off at CUT (cutCopy), a rounded belly of the scan's own
   feathers closes it and comes down over the tops of the legs, and pale pinkish legs with three long front toes and a short back one, each with a dark claw, stand
   on the ground the bird sits on. (Used by the coffin crows in src/parade.js, and by the yard crow and the dusk crows.) */
export function mendCrow(c, S) {
  const rows = S.rows, NS = 24;
  const at = (y, th) => { const yy = Math.max(S.cut + 0.01, Math.min(rows[rows.length - 1].y, y)); let j = rows.findIndex((R) => R.y > yy); if (j < 1) j = j < 0 ? rows.length - 1 : 1;
    const A = rows[j - 1], B = rows[j], f = Math.max(0, Math.min(1, (yy - A.y) / (B.y - A.y))), u = ((th / (2 * Math.PI)) * NS % NS + NS) % NS, k0 = Math.floor(u), k1 = (k0 + 1) % NS, g = u - k0;
    const rA = A.r[k0] * (1 - g) + A.r[k1] * g, rB = B.r[k0] * (1 - g) + B.r[k1] * g;
    return { r: rA * (1 - f) + rB * f, cx: A.cx * (1 - f) + B.cx * f, cz: A.cz * (1 - f) + B.cz * f }; };
  /* the underside: the scan is cut off above its shredded feet, so a rounded belly of dark feathers closes it and comes down over the tops of the legs,
     as a perched vulture's does (without it the legs looked like stilts) */
  { const B = at(S.cut, 0), rs = [0, 1, 2, 3].map((k) => at(S.cut + 0.01, k * Math.PI / 2).r), bg = new THREE.SphereGeometry(1, 22, 14);
    /* dressed in the scan's own feathers: every point of the underside takes its texture from a small patch of the breast (the scan point nearest the
       front of the breast, a fifth of the way up), so it has the same colour and grain; a dark tint stands for the shade under the body */
    let fm = mat(0x2e2832, 1); const scan = []; c.traverse((o) => { if (o.isMesh && o.material && o.material.map && o.geometry.attributes.uv) scan.push(o); });
    if (scan.length) { const m = scan[0], pos = m.geometry.attributes.position, uv = m.geometry.attributes.uv, v = new THREE.Vector3(), inv = new THREE.Matrix4(); c.updateMatrixWorld(true); inv.copy(c.matrixWorld).invert();
      const F = at(0.26, 0), want = new THREE.Vector3(F.cx, 0.26, F.cz + F.r); let best = 9, bi = 0; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); const d = v.distanceToSquared(want); if (d < best) { best = d; bi = i; } }
      const u0 = uv.getX(bi), v0 = uv.getY(bi), U = bg.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, u0 + (U.getX(i) - 0.5) * 0.07, v0 + (U.getY(i) - 0.5) * 0.05);
      fm = m.material.clone(); fm.color = new THREE.Color(0.3, 0.28, 0.32); }
    const belly = new THREE.Mesh(bg, fm);
    belly.scale.set((rs[1] + rs[3]) / 2 * 0.7, 0.11, (rs[0] + rs[2]) / 2 * 0.68); belly.position.set(B.cx, S.cut - 0.005, B.cz - 0.01); c.add(belly); }   /* a whole rounded underside, its top inside the body, its bottom just above the toes */
  /* legs and feet: the pale, pinkish legs of a turkey vulture, three long front toes and a short back one, each with a dark claw, gripping the lid */
  const legM = mat(0xcdb5a8, 0.85), claw = mat(0x2a2422, 0.5), B0 = at(S.cut + 0.02, 0);
  for (const sd of [-1, 1]) { const fx = B0.cx + sd * 0.038, fz = B0.cz + 0.03;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.012, 0.13, 8), legM); leg.position.set(fx, 0.065, fz - 0.01); leg.rotation.x = 0.12; c.add(leg);
    for (const [a, len] of [[-0.5, 0.06], [0, 0.07], [0.5, 0.06], [Math.PI, 0.035]]) { const ya = a + sd * 0.12, toe = new THREE.Group(); toe.position.set(fx, 0.008, fz); toe.rotation.y = ya; c.add(toe);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0075, len, 6), legM); t.rotation.x = Math.PI / 2 - 0.12; t.position.set(0, 0.002 + Math.sin(0.12) * len / 2, len / 2); toe.add(t);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.018, 6), claw); cl.rotation.x = Math.PI / 2 + 0.6; cl.position.set(0, -0.001, len + 0.004); toe.add(cl); } }}
/* run cb(shape) once the scan has loaded (at once if it has) */
export function whenCrow(cb) { if (crowShape) cb(crowShape); else crowWait.push(cb); }
export function setCrowModel(scene) { crowTpl = scene; crowShape = measure(); for (const g of crowGroups) fillCrow(g); for (const cb of crowWait.splice(0)) cb(crowShape); }
export function makeFlier() {
  /* A turkey vulture, the Jamaican John Crow: a small bare red head with a grey nape, a pale hooked bill, dark brown-black plumage, silvery flight feathers
     along the back of each wing, a longish tail, pinkish-grey legs. Built from simple solids (no photograph or model has been used yet: rule 3, to do).
     Parts the scenes move: 'head', 'neck', 'wingL', 'wingR' (each wing is hinged at the shoulder and extends outward; rotation.z -1.25 is folded, about -0.1 spread). */
  const crow = new THREE.Group();
  const plume = mat(0x1f1915, 0.9), plume2 = mat(0x2c241e, 0.9), flight = mat(0x8a8580, 0.8), skin = mat(0xb04a3c, 0.8), nape = mat(0x8c8a88, 0.8), beak = mat(0xefe6cf, 0.6), leg = mat(0xc9a19a, 0.8), dark = mat(0x0b0b0b, 0.5);
  const ell = (r, sx, sy, sz, m, x, y, z, parent = crow) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); parent.add(o); return o; };
  const bx = (w, h, d, m, x, y, z, parent = crow) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  ell(0.2, 1.0, 0.95, 1.7, plume, 0, 0.3, 0.02); ell(0.16, 0.95, 0.8, 1.2, plume2, 0, 0.26, -0.12);   /* the body and the breast */
  ell(0.1, 1.5, 0.9, 1.0, plume2, 0, 0.4, -0.27);   /* the ruff of dark feathers at the base of the neck */
  for (let i = -2; i <= 2; i++) { const f = bx(0.055, 0.015, 0.3, i % 2 ? plume : plume2, i * 0.045, 0.2, 0.46); f.rotation.y = i * 0.09; f.rotation.x = 0.12; }   /* the tail, a fan of five feathers */
  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(0, 0.42, -0.3); crow.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.22, 10), nape); nk.position.set(0, 0.09, -0.04); nk.rotation.x = 0.5; neck.add(nk);
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.2, -0.1); neck.add(head);
  ell(0.055, 0.9, 0.95, 1.25, skin, 0, 0, 0, head);   /* the small bare head */
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 8), beak); bk.rotation.x = -Math.PI / 2 - 0.1; bk.position.set(0, -0.012, -0.095); head.add(bk);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.035, 6), beak); tip.rotation.x = -Math.PI / 2 + 0.8; tip.position.set(0, -0.03, -0.15); head.add(tip);   /* the hook */
  for (const sx of [-1, 1]) ell(0.011, 1, 1, 1, dark, 0.034 * sx, 0.012, -0.045, head);   /* the eyes */
  for (const s2 of [-1, 1]) {   /* the wings: coverts, then the silvery flight feathers, each hinged at the shoulder */
    const w = new THREE.Group(); w.name = s2 < 0 ? 'wingL' : 'wingR'; w.position.set(0.17 * s2, 0.36, -0.02); w.scale.x = s2; w.rotation.z = -1.25; crow.add(w);
    /* a shaped wing, drawn flat (x out from the shoulder, y forward) and laid in the wing's plane: dark coverts along the leading edge over silvery flight feathers
       with a ragged trailing edge, and six long fingered primaries at the tip, spread like a soaring John Crow's (the two-tone underwing is how it is told apart in the sky) */
    const flat = (pts) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (const [px, py] of pts.slice(1)) sh.lineTo(px, py); const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2); return geo; };
    const trail = []; for (let j = 0; j <= 12; j++) { const tx = 0.62 - j * 0.052; trail.push([tx, -0.2 + 0.04 * (tx / 0.62) - (j % 2 ? 0.025 : 0)]); }
    const fl = new THREE.Mesh(flat([[0, 0.05], [0.64, 0.04], [0.66, -0.14], ...trail, [0, -0.17]]), flight); fl.position.y = -0.006; w.add(fl);
    const cov = new THREE.Mesh(flat([[0, 0.08], [0.68, 0.075], [0.63, -0.02], [0.45, -0.05], [0.2, -0.07], [0, -0.06]]), plume); w.add(cov);
    for (let i = 0; i < 6; i++) { const a0 = 0.06 - i * 0.038, len = 0.3 - Math.abs(i - 2) * 0.03, sp = (i - 2.5) * 0.11; const pf = new THREE.Mesh(flat([[0, 0.018], [len * 0.7, 0.014], [len, 0], [len * 0.7, -0.014], [0, -0.018]]), i < 2 ? plume : flight); pf.position.set(0.6, -0.003, -a0); pf.rotation.y = -sp; w.add(pf); }
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.2, 6), leg); lg.position.set(0.07 * s2, 0.08, 0.04); lg.rotation.z = s2 * 0.05; crow.add(lg);   /* the leg */
    bx(0.06, 0.012, 0.11, leg, 0.075 * s2, -0.012, -0.015);
  }
  plume.side = THREE.DoubleSide; flight.side = THREE.DoubleSide;
  return crow;
}

let flagG = null;
export const flagWave = (t) => { if (flagG) flagG.userData.wave(t); };
export function buildYard(root) {
  const scene = new THREE.Group(); root.add(scene);   /* the whole place in one group, so the audits can snapshot it without the people */
  const WALLS = [];
  const wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);

  /* ground: dry packed earth in the yard, grass edges, asphalt road beyond the fence */
  const earth = new THREE.MeshStandardMaterial({ map: groundTex('dirt', [28, 28], [205, 185, 143]), roughness: 1 });   /* photographs of earth and asphalt from the shared engine (engine/ground.js) */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), earth);
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [9, 6], [221, 203, 163]), roughness: 1 }));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.01, -2); scene.add(yard);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 7), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [28, 1.4], [74, 74, 78]), roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 16.5); scene.add(road);
  box(scene, 140, 0.18, 0.4, 0, 0.09, 12.9, mat(0xb8b2a4));   /* kerb */
  const line = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.14), mat(0xe9e2c8));
  line.rotation.x = -Math.PI / 2; line.position.set(0, 0.02, 16.5); scene.add(line);

  /* the classroom block along the north side: cream walls, green louvre doors and shutters, a zinc roof, three steps */
  const cream = buildingMat('plaster', { tint: 0xf6e7b4 }), green = mat(0x3f7a4f), zinc = weatherZinc({ tint: [162, 166, 162], rust: 0.4, seed: 2 });   /* plaster from the shared building pictures, weathered corrugated zinc (engine/building-tex.js, engine/house-detail.js) */
  const blk = box(scene, 24, 3.6, 7, -3, 1.8, -13.5, cream); blk.geometry = worldUV(blk.geometry, 2.4);
  wall(-15.3, -17.3, 9.3, -9.7);
  const dado = box(scene, 24.04, 1.0, 7.04, -3, 0.5, -13.5, mat(0x4d8f86)); dado.geometry = worldUV(dado.geometry, 2.4);   /* a painted blue-green band along the foot of the wall, the way school blocks were painted */
  /* the main roof: a real gabled zinc roof (two slopes meeting at a ridge 4.9 m up, eaves 0.4 m past the walls, plaster gables at both ends), not a tilted slab (owner, 3 December 2026) */
  { const RZ = -13.5, ridge = 4.9, half = 3.9, drop = 1.3, ang = Math.atan2(drop, half), len = Math.hypot(half, drop);
    for (const sd of [-1, 1]) { const r = box(scene, 25.6, 0.07, len, -3, ridge - drop / 2 + 0.035, RZ + sd * half / 2, zinc); r.rotation.x = sd * ang; r.geometry = roofUV(r.geometry, 0.8, 1.2); }
    box(scene, 25.7, 0.06, 0.5, -3, ridge + 0.04, RZ, mat(0x7f858a, 0.5, { metalness: 0.5 }));   /* the ridge cap */
    const gs = new THREE.Shape(); gs.moveTo(-3.5, 0); gs.lineTo(3.5, 0); gs.lineTo(3.5, 0.13); gs.lineTo(0, drop); gs.lineTo(-3.5, 0.13); gs.lineTo(-3.5, 0);
    for (const ex of [-15.02, 9.02]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gs), new THREE.MeshStandardMaterial({ color: 0xf3e8cc, roughness: 0.95, side: THREE.DoubleSide })); gm.position.set(ex, 3.6, RZ); gm.rotation.y = Math.PI / 2; scene.add(gm); }
    box(scene, 0.06, 0.12, 8.2, -15.1, 3.62, RZ, mat(0x5a4632)); box(scene, 0.06, 0.12, 8.2, 9.1, 3.62, RZ, mat(0x5a4632)); }
  for (let i = 0; i < 6; i++) { const x = -12 + i * 4; if (x === 4) continue; if (x === -12 || x === 8) { const sw = steelWindow(1.6, 1.5); sw.position.set(x, 2.0, -9.93); scene.add(sw); continue; } const lw = louvreWindow(1.5, 1.1); lw.position.set(x, 2.0, -9.9); scene.add(lw); }   /* real louvre windows (engine/house-detail.js) */
  /* three different classroom doors (owner, 3 December 2026): a green four-panel door (Grade 3), a brown louvred door under a plaster lintel (Grade 2), and a pair of
     brown doors thrown open on a dark room (Grade 4); each has its own steps */
  const sdoor = panelDoor(1.3, 2.3, 0x3f6b4a); sdoor.position.set(2.8, 1.15, -9.92); scene.add(sdoor);
  const ldoor = louvreWindow(1.0, 2.15, { frame: 0x6a4a2a }); ldoor.position.set(-6, 1.1, -9.9); scene.add(ldoor); box(scene, 1.5, 0.16, 0.18, -6, 2.4, -9.94, mat(0xe9dcb8)); box(scene, 0.09, 0.09, 0.05, -5.6, 1.05, -9.84, mat(0xb08d3c, 0.4, { metalness: 0.6 }));
  box(scene, 1.9, 2.3, 0.02, 6.2, 1.15, -9.99, mat(0x1c1814, 1)); box(scene, 2.1, 0.16, 0.18, 6.2, 2.55, -9.94, mat(0xe9dcb8));   /* the dark doorway and its lintel */
  for (const sg of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(6.2 + sg * 0.95, 1.15, -9.9); piv.rotation.y = sg * 1.35; const lf = panelDoor(0.9, 2.3, 0x7a5a38); lf.position.set(-sg * 0.45, 0, 0); piv.add(lf); scene.add(piv); }
  for (const dx of [-6, 6.2]) for (let i = 0; i < 2; i++) box(scene, 1.9 - i * 0.2, 0.12, 0.4, dx, 0.06 + i * 0.1, -9.62 + (1 - i) * -0.0, mat(0xc4baa0));
  /* a covered veranda along the front: a lower zinc roof on posts with a fretwork valance, a concrete floor strip, and a gutter along the main eave */
  const vroof = box(scene, 25, 0.1, 2.0, -3, 3.08, -9.0, zinc); vroof.rotation.x = 0.09; vroof.geometry = roofUV(vroof.geometry, 0.8, 1.2);
  for (const px of [-13.4, -9.6, -5.8, -2.0, 6.4, 9.8]) { box(scene, 0.17, 3.04, 0.17, px, 1.52, -8.1, mat(0xece3c8)); wall(px - 0.1, -8.2, px + 0.1, -8.0); }
  const val = fretValance(24, '#f1ead6'); val.position.set(-3, 2.88, -8.05); scene.add(val);
  box(scene, 25, 0.06, 2.0, -3, 0.03, -9.0, mat(0xb9b2a0, 0.95));   /* the veranda floor */
  const gut = gutter(25.6, 0.01, { x: -3, y: 3.5, z: -9.55 }); scene.add(gut);
  /* from the National Library of Jamaica's photographs of the Calabar All-Age School, Kingston (items 11101, 11097, 11099 and 11117, March 1976 to May 1981, looked at 3 December
     2026): a long plaster building with an arcade of four round arches closed by an iron grille at one end, a raised ventilation gable along the roof, tall steel-framed windows
     of small panes, a downpipe at the corner, and bare marl underfoot. This school is made up; its look is taken from that real one (docs/games/mr-brown.md). */
  {
    const plain = mat(0xf0e3bd), dark = mat(0x2a2622), wx0 = 9.0, wx1 = 17.0, wW = wx1 - wx0, zf = -10.35, zb = -15.6, H = 3.3;
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(wW, 0); sh.lineTo(wW, H); sh.lineTo(0, H); sh.lineTo(0, 0);
    const AW = 1.3, pier = (wW - 4 * AW) / 5;
    for (let k = 0; k < 4; k++) { const h = new THREE.Path(), x0 = pier + k * (AW + pier); h.moveTo(x0, 0); h.lineTo(x0, 1.6); h.absarc(x0 + AW / 2, 1.6, AW / 2, Math.PI, 0, true); h.lineTo(x0 + AW, 0); h.lineTo(x0, 0); sh.holes.push(h); }
    const face = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false }), plain); face.position.set(wx0, 0, zf); scene.add(face);
    box(scene, wW, H, 0.3, (wx0 + wx1) / 2, H / 2, zb + 0.15, plain);   /* the back wall */
    box(scene, 0.3, H, zf - zb, wx1 - 0.15, H / 2, (zf + zb) / 2, plain);   /* the east end */
    box(scene, wW - 0.4, 0.05, zf - zb - 0.4, (wx0 + wx1) / 2, 0.03, (zf + zb) / 2, mat(0x8d8574, 0.95));   /* the floor inside, grey cement */
    box(scene, wW, 0.14, 0.5, (wx0 + wx1) / 2, 0.07, zf + 0.34, mat(0xb9b2a0, 0.95));   /* the step along the front */
    /* the iron grille in each arch: upright bars and two rails */
    const bars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.013, 1.0, 5), dark, 4 * 8), M4 = new THREE.Matrix4(); let n = 0;
    for (let k = 0; k < 4; k++) { const x0 = wx0 + pier + k * (AW + pier); for (let q = 0; q < 8; q++) { const bx = x0 + 0.1 + q * (AW - 0.2) / 7, top = 1.6 + Math.sqrt(Math.max(0, (AW / 2) ** 2 - (bx - (x0 + AW / 2)) ** 2)) - 0.05; M4.makeScale(1, top, 1); M4.setPosition(bx, top / 2 + 0.12, zf + 0.12); bars.setMatrixAt(n++, M4); } box(scene, AW, 0.03, 0.03, x0 + AW / 2, 1.0, zf + 0.12, dark); box(scene, AW, 0.03, 0.03, x0 + AW / 2, 1.6, zf + 0.12, dark); }
    bars.userData.noAudit = true; scene.add(bars);
    /* the wing's own gabled zinc roof */
    const rise = 1.1, run = (zf - zb) / 2 + 0.4, ang = Math.atan2(rise, run), len = Math.hypot(rise, run);
    for (const sd of [-1, 1]) { const r = box(scene, wW + 0.5, 0.06, len, (wx0 + wx1) / 2, H + rise / 2 + 0.04, (zf + zb) / 2 + sd * run / 2, zinc); r.rotation.x = -sd * ang; r.geometry = roofUV(r.geometry, 0.8, 1.2); }
    wall(wx0 + 0.2, zf - 0.1, wx1, zf + 0.4); wall(wx0, zb, wx1, zf);
    /* a raised ventilation gable along the roof's ridge, as on the long building in the photograph: a plaster box astride the ridge with louvred openings and its own zinc cap */
    box(scene, 12, 0.55, 1.5, -3, 5.1, -13.5, plain);
    for (const sd of [-1, 1]) { const cp = box(scene, 12.6, 0.05, 1.2, -3, 5.52, -13.5 + sd * 0.42, zinc); cp.rotation.x = sd * 0.38; cp.geometry = roofUV(cp.geometry, 0.8, 1.2); }
    for (let i = 0; i < 9; i++) { box(scene, 0.55, 0.3, 0.05, -7.6 + i * 1.15, 5.1, -12.73, dark); box(scene, 0.55, 0.3, 0.05, -7.6 + i * 1.15, 5.1, -14.27, dark); }   /* its louvred openings, both sides */
    /* more of what the photographs show of such a block (3 December 2026): a dark grimy foot to the walls, a timber
       fascia, grade signs hanging from the veranda, a notice board with pinned papers, and a standpipe with a concrete trough */
    box(scene, 24.06, 0.32, 7.06, -3, 0.16, -13.5, mat(0x3b5f58, 0.97));   /* the grimy foot of the wall, damp and dirty */
    box(scene, 25.2, 0.16, 0.06, -3, 3.02, -8.0, mat(0x5a4632));   /* the timber fascia along the veranda roof */
    const sign = (txt, sx) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g2 = c.getContext('2d'); g2.fillStyle = '#f2ead2'; g2.fillRect(0, 0, 256, 96); g2.strokeStyle = '#2f5a3a'; g2.lineWidth = 6; g2.strokeRect(5, 5, 246, 86); g2.fillStyle = '#2a2418'; g2.font = 'bold 44px Georgia, serif'; g2.textAlign = 'center'; g2.fillText(txt, 128, 62);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.34, 0.03), [mat(0x5a4632), mat(0x5a4632), mat(0x5a4632), mat(0x5a4632), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), mat(0x5a4632)]); m.position.set(sx, 2.66, -8.03); scene.add(m); };
    sign('Grade 2', -6.0); sign('Grade 3', 2.8); sign('Grade 4', 6.2);
    box(scene, 1.3, 0.9, 0.04, -10.0, 1.7, -9.94, mat(0x9a7a4a)); for (let i = 0; i < 6; i++) box(scene, 0.22, 0.28, 0.01, -10.45 + (i % 3) * 0.45, 1.95 - Math.floor(i / 3) * 0.4, -9.91, mat([0xf2ead2, 0xe9d97a, 0xcfe0d2, 0xf0c4b8, 0xf2ead2, 0xc4d4e8][i]));   /* the notice board */
    box(scene, 1.5, 0.3, 0.5, 15.0, 0.15, -8.6, mat(0xa8a291, 0.95)); box(scene, 1.3, 0.05, 0.3, 15.0, 0.325, -8.6, mat(0x4f7d86, 0.2)); wall(14.2, -8.9, 15.8, -8.3);   /* the concrete trough with water in it */
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), mat(0x5b5b5e)); sp.position.set(15.5, 0.8, -8.85); scene.add(sp); box(scene, 0.18, 0.05, 0.05, 15.42, 1.28, -8.78, mat(0x5b5b5e));   /* the standpipe and its tap */
    /* a downpipe at the west corner of the block */
    const dp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.6, 8), mat(0x6e6a62)); dp.position.set(-14.85, 1.8, -9.95); scene.add(dp);
  }
  /* the flag of Jamaica on a pole in the yard (the national flag since 1962), with the water drums by the school's east end */
  const flagPole = jamaicaFlag(6.4, 1.3); flagPole.position.set(-8.5, 0, -5.2); scene.add(flagPole); wall(-8.65, -5.35, -8.35, -5.05); flagG = flagPole.userData.flag;
  for (const [dx, dz, col] of [[10.9, -8.9, 0x2f5f86], [11.6, -8.5, 0x7a2f2a]]) { const dr = waterDrum(col); dr.position.set(dx, 0, dz); scene.add(dr); wall(dx - 0.3, dz - 0.3, dx + 0.3, dz + 0.3); }
  for (let i = 0; i < 3; i++) box(scene, 3.4, 0.16, 0.5, 2.8, 0.08 + i * 0.16, -9.4 + (2 - i) * 0.5 - 0.5, mat(0xc4baa0));   /* steps */

  /* the fence along the road: zinc sheets with a gate gap at x -1.8 to 3.0 */
  const sheet = weatherZinc({ tint: [170, 174, 170], rust: 0.55, seed: 5 });
  /* as in the 1974 photograph of a Kingston yard gate (National Library of Jamaica item 3357): corrugated zinc to about 1.25 m, then a row of weathered wooden pickets above it, and a plank gate leaf (owner, 4 December 2026: "fence and roof detail from the photos"). The sign in the photograph is not copied. */
  const picketMat = paintedBoards({ paint: [222, 218, 205], boards: 12, seed: 7 });
  const picketGeo = new THREE.BoxGeometry(0.09, 0.62, 0.03), picketTip = new THREE.ConeGeometry(0.0636, 0.1, 4);
  const fenceRun = (x0, x1) => {
    const w = x1 - x0, lowH = 1.25;
    const fs = box(scene, w, lowH, 0.1, (x0 + x1) / 2, lowH / 2, 10, sheet); fs.geometry = worldUV(fs.geometry, 0.8); wall(x0, 9.9, x1, 10.1);
    const n = Math.floor(w / 0.16), im = new THREE.InstancedMesh(picketGeo, picketMat, n), it = new THREE.InstancedMesh(picketTip, picketMat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 4, 0));
    for (let i = 0; i < n; i++) { const x = x0 + 0.08 + i * 0.16, dh = (i % 7 === 3 ? -0.08 : 0); m4.compose(new THREE.Vector3(x, lowH + 0.31 + dh / 2, 10.0), new THREE.Quaternion(), new THREE.Vector3(1, 1 + dh / 0.62, 1)); im.setMatrixAt(i, m4); m4.compose(new THREE.Vector3(x, lowH + 0.62 + dh + 0.05, 10.0), q, new THREE.Vector3(1, 1, 0.5)); it.setMatrixAt(i, m4); }
    scene.add(im, it); box(scene, w, 0.06, 0.05, (x0 + x1) / 2, lowH + 0.08, 10.04, mat(0x6a5a46)); box(scene, w, 0.06, 0.05, (x0 + x1) / 2, lowH + 0.5, 10.04, mat(0x6a5a46));   /* two rails behind the pickets */
    for (let x = x0; x <= x1; x += 2.5) box(scene, 0.14, 2.1, 0.14, x, 1.05, 10, mat(0x5b4a38));
  };
  fenceRun(-19, -1.8); fenceRun(3.0, 19);
  box(scene, 0.16, 2.4, 0.16, -1.8, 1.2, 10, mat(0x4a3a2a)); box(scene, 0.16, 2.4, 0.16, 3.0, 1.2, 10, mat(0x4a3a2a));   /* gate posts */
  { const leaf = new THREE.Group(), planks = paintedBoards({ paint: [150, 138, 118], boards: 3, wear: 0.7, seed: 9 }); for (let i = 0; i < 7; i++) { const pl = box(leaf, 0.17, 1.75 - (i % 2) * 0.04, 0.04, 0.09 + i * 0.17, 0.9, 0, planks); pl.rotation.z = ((i * 37) % 5 - 2) * 0.004; } box(leaf, 1.2, 0.08, 0.05, 0.6, 0.3, 0.03, mat(0x4a3a2a)); box(leaf, 1.2, 0.08, 0.05, 0.6, 1.5, 0.03, mat(0x4a3a2a));
    leaf.position.set(-1.8 + 0.08, 0, 10.06); leaf.rotation.y = -Math.PI / 2 + 0.25; scene.add(leaf); }   /* the plank gate leaf, swung open outward against the post */
  { const f1 = box(scene, 0.1, 1.9, 24, -19, 0.95, -2, sheet); f1.geometry = worldUV(f1.geometry, 0.8); } wall(-19.1, -14, -18.9, 10);                                       /* side fences */
  { const f2 = box(scene, 0.1, 1.9, 24, 19, 0.95, -2, sheet); f2.geometry = worldUV(f2.geometry, 0.8); } wall(18.9, -14, 19.1, 10);

  /* a low hedge inside the fence, from the shared engine's leafy bush (engine/flora.js). Hibiscus flowers are still to do. */
  const blooms = []; let seedF = 11; const rf = () => { seedF = (seedF * 16807) % 2147483647; return seedF / 2147483647; };
  for (let x = -17.5, i = 1; x < 18; x += 1.9, i++) { if (x > -2.9 && x < 4.2) continue; const hh = 1.0 + 0.35 * Math.abs(Math.sin(x * 1.7)), bh = bush(i, hh); bh.position.set(x, 0, 9.1); scene.add(bh); [[-0.55, 0.7], [-0.28, 0.95], [0, 0.62], [0.28, 0.9], [0.55, 0.72]].forEach(([dx, fy], k) => blooms.push([x + dx, hh * fy, 8.75 + (k % 2) * 0.08, 0.85 + rf() * 0.2])); }   /* five blooms spaced so none touch */
  /* red hibiscus flowers on the hedge: one instanced mesh of small blooms (yard side) */
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc4281f, roughness: 0.7 }), blooms.length), fm = new THREE.Matrix4();
  blooms.forEach((b, i) => { fm.makeScale(b[3], b[3] * 0.7, b[3]).setPosition(b[0], b[1], b[2]); flowers.setMatrixAt(i, fm); }); flowers.instanceMatrix.needsUpdate = true; scene.add(flowers);
  wall(-17.9, 8.6, -2.6, 9.6); wall(3.8, 8.6, 17.9, 9.6);

  /* shade trees: two mangoes in the yard (a mango is 6 to 9 m) and coconut palms along the far side of the road. Trunks are solid. */
  for (const [x, z, h, seed] of [[-13.5, -3.5, 7.5, 3], [14.5, -2.5, 6.8, 5]]) { const t = mangoTree(h, seed); t.position.set(x, 0, z); scene.add(t); wall(x - 0.5, z - 0.5, x + 0.5, z + 0.5); }
  for (const [x, seed] of [[-17, 2], [-6, 4], [9, 6], [19, 8]]) { const t = palm(8 + (seed % 3), seed); t.position.set(x, 0, 21.5); scene.add(t); }
  /* the school bell: a post with a brass bell, swung by hand or by a rope */
  const post = box(scene, 0.2, 3.0, 0.2, -1.5, 1.5, -2, mat(0x5b4a38)); wall(-1.7, -2.2, -1.3, -1.8);
  box(scene, 1.3, 0.14, 0.14, -1.5, 3.0, -2, mat(0x5b4a38));
  const bell = new THREE.Group(); bell.position.set(-0.95, 2.93, -2); scene.add(bell);   /* hangs from the crossbeam, clear of the post */
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 0.42, 20, 1, true), mat(0xb08a2c, 0.35, { metalness: 0.8, side: THREE.DoubleSide }));
  cup.position.y = -0.3; bell.add(cup);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), mat(0x6a5a3a, 0.6)); yoke.position.y = -0.04; bell.add(yoke);   /* the bracket the bell hangs from, from the crossbeam to its top */

  /* a long bench in the shade of the block, where Granny Ivy sits */
  const wood = mat(0x7a5c3a);
  box(scene, 2.6, 0.1, 0.5, 7.2, 0.5, -7.6, wood); box(scene, 2.6, 0.5, 0.08, 7.2, 0.8, -7.9, wood);
  box(scene, 0.1, 0.5, 0.45, 6.1, 0.25, -7.6, wood); box(scene, 0.1, 0.5, 0.45, 8.3, 0.25, -7.6, wood);
  wall(5.8, -8.1, 8.6, -7.1);

  /* a John Crow (turkey vulture) perched on a fence post: black body, bare red-grey head, pale beak. A stand-in made of simple shapes. */
  const crow = makeCrow({ dressed: true }); whenCrow((S) => mendCrow(crow, S));   /* the cut scan with rebuilt feet */
  crow.position.set(5.5, 2.0, 10);   /* on the fence post at x 5.5 */ crow.rotation.y = Math.PI * 1.12; scene.add(crow);

  /* Chapter 5: a newsboy's crate by the gate with a stack of papers. The page is a MADE-UP newspaper, "The Morning Post" (it is not the Gleaner and
     its headline is not a real one: the real 1970 front pages have not been read yet, docs/games/mr-brown.md). A flock of John Crows circles high above
     the yard for "The Sky"; hidden until that look plays. */
  const news = new THREE.Group(); news.visible = false; scene.add(news);   /* the newsboy's crate belongs to Chapter 5 only: hidden (and not a wall) before then */
  const newsWall = [-1.1, 4.0, -0.1, 4.8];
  const setNews = (on) => { news.visible = on; const i = WALLS.indexOf(newsWall); if (on && i < 0) WALLS.push(newsWall); if (!on && i >= 0) WALLS.splice(i, 1); };
  box(news, 0.9, 0.6, 0.6, -0.6, 0.3, 4.4, mat(0x7a5c3a));
  box(news, 0.55, 0.06, 0.4, -0.6, 0.63, 4.4, mat(0xe8e0c8, 1));   /* the stack */
  const paperSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshStandardMaterial({ map: pageTexture(), roughness: 1 }));
  const pivot = new THREE.Group(); pivot.position.set(-0.6, 0, 4.4); pivot.rotation.y = Math.PI; pivot.add(paperSheet); news.add(pivot);   /* turned to face the yard (north), so the page reads the right way round for the camera in front of it */
  const flock = new THREE.Group(); flock.visible = false; scene.add(flock);
  const birds = []; for (let i = 0; i < 7; i++) { const c = makeFlier(); c.scale.setScalar(1.15); flock.add(c); birds.push(c); }
  /* what the looks move (engine/lookshot.js: k runs 0 as found to 1 changed): the crow turns its bare head toward you and shakes out its wings,
     the bell swings on its post and settles */
  const reveal = {
    crow: (k) => { const e = Math.sin(Math.min(1, k) * Math.PI); crow.rotation.y = Math.PI * 1.12 + 0.5 * Math.min(1, k * 1.4); crow.rotation.z = 0.06 * e; crow.position.y = 2.0 + 0.03 * e; },   /* it turns to look at you and ruffles up a little (the model is one piece) */
    paper: (k) => { const u = Math.min(1, k * 1.4); paperSheet.position.set(0, 0.67 + 0.55 * u, 0.25 * u); paperSheet.rotation.x = (-Math.PI / 2) * (1 - u); },
    sky: (k) => { flock.visible = k > 0.005 && k < 0.995; birds.forEach((c, i) => { const a = k * Math.PI * 2.4 + i * 0.9, r = 7 + (i % 3) * 2.8; c.position.set(r * Math.cos(a), 14 + (i % 4) * 1.4, -3 + r * Math.sin(a)); c.rotation.y = -a + Math.PI; c.rotation.z = 0.12 * Math.sin(k * 9 + i); const f = Math.sin(k * 7 + i * 1.7) * 0.07;   /* John Crows soar and hardly flap: the wings stay out and only teeter */ const wl = c.getObjectByName('wingL'), wr = c.getObjectByName('wingR'); if (wl) wl.rotation.z = -0.12 + f * 0.8; if (wr) wr.rotation.z = -0.12 + f * 0.8; }); },
    bell: (k) => { bell.rotation.z = Math.sin(k * Math.PI * 7) * 0.55 * (1 - k * 0.7); },
  };
  const spots = {
    start: [0.6, 8.0], gate: [0.6, 7.2], paper: [-0.6, 3.2], steps: [2.8, -7.4], bench: [7.2, -6.6],
    bell: [-0.95, -2], crowPost: [5.5, 10],
  };
  reveal.paper(0); reveal.sky(0);
  /* still scenery drawn in few pieces for phones (engine/batch.js); not in test views, so the audits still see each part */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { scene.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(scene, [bell, crow, news, flock]); }
  return { ground, WALLS, spots, bell, crow, reveal, group: scene, setNews };
}
