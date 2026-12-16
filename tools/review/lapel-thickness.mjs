/* How thick a suited body's lapels are (15 December 2026). A lapel is two faces of cloth, 5 to 8 mm apart. When the builder pushed only the face nearest the
   shirt out from it (tools/people/outfit.py, "jacket clear of the shirt collar"), the underside was pressed against the front face, or out past it, and
   showed as pale flaps at the top of each lapel by the collar. This reads a packed body (games/<game>/site/models/<id>.js), looks along front-to-back lines
   every 4 mm over the top 12 cm of its Lapels piece, and gives the share of lines where the first two faces met are under 2.5 mm apart (thin), and
   where the first face met faces into the body (the underside in front).
     node tools/review/lapel-thickness.mjs games/sangster/site/models/sangster1967.js [more files]
   tests/lapels.mjs runs it on every suited body. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const req = createRequire(import.meta.url);
const { NodeIO } = await import(pathToFileURL(req.resolve('@gltf-transform/core')).href);
const { ALL_EXTENSIONS } = await import(pathToFileURL(req.resolve('@gltf-transform/extensions')).href);
const { MeshoptDecoder } = await import(pathToFileURL(req.resolve('meshoptimizer')).href);
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const mul = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
const ap = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];

/* the triangles of the Lapels piece as it rests (bind pose), in metres; null if the body has none */
async function lapelTriangles(file) {
  const src = readFileSync(file, 'utf8'), b64 = src.match(/="([A-Za-z0-9+/=]+)";/);
  if (!b64) return null;
  const doc = await io.readBinary(Buffer.from(b64[1], 'base64'));
  const n = doc.getRoot().listNodes().find((x) => x.getName() === 'Lapels' && x.getMesh());
  if (!n) return null;
  const sk = n.getSkin(), D = sk ? mul(sk.listJoints()[0].getWorldMatrix(), Array.from(sk.getInverseBindMatrices().getArray().slice(0, 16))) : n.getWorldMatrix(), T = [];
  for (const pr of n.getMesh().listPrimitives()) {
    const a = pr.getAttribute('POSITION'), ix = pr.getIndices(), e = [0, 0, 0], P = [];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); P.push(ap(D, e)); }
    for (let i = 0; i < ix.getCount(); i += 3) T.push([P[ix.getScalar(i)], P[ix.getScalar(i + 1)], P[ix.getScalar(i + 2)]]);
  }
  return T;
}
/* where a line from o straight back (-z) meets triangle t: [depth along the line, the triangle's facing toward the viewer] or null */
function meet(o, t) {
  const [a, b, c] = t, e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const p = [e2[1], -e2[0], 0], det = e1[0] * p[0] + e1[1] * p[1];   /* d = (0, 0, -1): p = d x e2 */
  if (Math.abs(det) < 1e-12) return null;
  const s = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], u = (s[0] * p[0] + s[1] * p[1]) / det;
  if (u < 0 || u > 1) return null;
  const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = -q[2] / det;
  if (v < 0 || u + v > 1) return null;
  return [(e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det, e1[0] * e2[1] - e1[1] * e2[0]];
}
export async function lapelThickness(file) {
  const T = await lapelTriangles(file);
  if (!T || !T.length) return null;
  const top = Math.max(...T.flat().map((p) => p[1])); let lines = 0, thin = 0, flipped = 0;
  for (let x = -0.14; x <= 0.1401; x += 0.004) for (let y = top - 0.12; y <= top + 1e-6; y += 0.004) {
    const o = [x, y, 0.5], hs = [];
    for (const t of T) { const h = meet(o, t); if (h && h[0] > 0) hs.push([0.5 - h[0], h[1]]); }
    hs.sort((a, b) => b[0] - a[0]);
    if (hs.length < 2 || hs[0][0] < 0) continue;      /* only lines that meet the front of the lapel and the face behind it */
    lines++; if (hs[0][0] - hs[1][0] < 0.0025) thin++; if (hs[0][1] < 0) flipped++;
  }
  return { lines, thin: lines ? thin / lines : 0, flipped: lines ? flipped / lines : 0 };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const f of process.argv.slice(2)) { const r = await lapelThickness(f); console.log(f, r ? `${r.lines} lines, thin ${(100 * r.thin).toFixed(1)}%, underside in front ${(100 * r.flipped).toFixed(1)}%` : 'no lapels'); }
}
