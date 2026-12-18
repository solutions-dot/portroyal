/* tools/people/coat-kinds.mjs: which bodies wear a jacket or coat with sleeves, for the shoulder fit (engine/coat-fit.js; owner, 15 December 2026:
   "check other characters and fix it"). The fitted suit's sleeve caps sit high, so when the arms come forward (sitting, talking) the shoulder rises in a
   hump beside the neck. engine/coat-fit.js lowers it for the bodies this list names. The list is read from the full bodies of every game, because their
   phone and crowd copies merge the clothes into one piece and can no longer be told apart; the copies take their family's entry.
   A body is listed when it has a Jacket, or a Coat that reaches down the arms (a sleeveless coat, as Benning's, has no sleeve cap), and no CoatNeck or
   CoatCollar of its own (those are fitted already). Run again after adding or changing a body:
     node tools/people/coat-kinds.mjs */
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { Box3, Vector3, Matrix4 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) if (!(k in globalThis)) globalThis[k] = v;      /* no pictures are needed: shapes only */
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const COPY = /_(phone|crowd|lo|focus|mid|far)\.js$/;

/* how far the garment reaches from the middle of the body, in the rest pose, against the shoulder's own reach: a sleeve goes well past the shoulder */
function reach(mesh) {
  const p = mesh.geometry.attributes.position, s = mesh.skeleton, m = new Matrix4().multiplyMatrices(s.bones[0].matrixWorld, s.boneInverses[0]), v = new Vector3();
  let x = 0; for (let i = 0; i < p.count; i++) x = Math.max(x, Math.abs(v.fromBufferAttribute(p, i).applyMatrix4(m).x)); return x;
}
/* the names in a body's file, read from its table of contents without opening the shapes */
function names(file) { const m = readFileSync(file, 'utf8').match(/Z2xU[A-Za-z0-9+/=]+/); if (!m) return []; const b = Buffer.from(m[0], 'base64'); if (b.readUInt32LE(0) !== 0x46546c67) return [];
  try { return (JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()).nodes || []).map((x) => x.name || ''); } catch { return []; } }
/* suits modelled with square shoulders, which the fit must leave as they are (owner, 18 December 2026: "i prefered the shoulders and body of the suit 2 guy";
   the fit, made for the old suit's high sleeve caps, pulled these down and in). A body counts when its Jacket's mesh is one of these garments. */
const SQUARE = /^male_elegantsuit01\b/;
function jacketGarment(json) { const n = (json.nodes || []).find((x) => /^Jacket/.test(x.name || '') && x.mesh != null); if (n?.extras?.squareshoulder) return 'male_elegantsuit01 (shoulders fixed by the builder: outfit "shoulderfix")'; return n ? (json.meshes?.[n.mesh]?.name || '') : ''; }
export async function coatKind(file) {
  const src = readFileSync(file, 'utf8'), m = src.match(/Z2xU[A-Za-z0-9+/=]+/); if (!m) return null;
  { const b = Buffer.from(m[0], 'base64'); try { if (SQUARE.test(jacketGarment(JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString())))) return 'square'; } catch {} }
  const { scene } = await loader.parseAsync(Uint8Array.from(Buffer.from(m[0], 'base64')).buffer, '');
  if (scene.getObjectByName('CoatNeck') || scene.getObjectByName('CoatCollar')) return null;
  scene.updateMatrixWorld(true);
  const sh = scene.getObjectByName('mixamorigLeftArm') || scene.getObjectByName('mixamorigRightArm'); if (!sh) return null;
  const shoulder = Math.abs(sh.getWorldPosition(new Vector3()).x);
  let kind = null;
  scene.traverse((o) => { if (kind || !o.isSkinnedMesh) return; const n = o.name.replace(/[._]\d+$/, '');
    if (n === 'Jacket' || (n === 'Coat' && reach(o) > shoulder * 1.6)) kind = 'suit'; });      /* past the shoulder by more than half again: the garment has sleeves */
  return kind;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = {}, seen = new Set();
  for (const g of readdirSync('games').sort()) { const d = `games/${g}/site/models`; if (!existsSync(d)) continue;
    for (const f of readdirSync(d).sort()) { if (!f.endsWith('.js') || COPY.test(f) || /^(anims|tex_)/.test(f)) continue; const n = f.slice(0, -3); if (seen.has(n)) continue; seen.add(n);
      if (!names(`${d}/${f}`).some((x) => /^(Jacket|Coat)/.test(x))) continue;      /* only bodies that name a jacket or coat are opened */
      try { const k = await coatKind(`${d}/${f}`); if (k) out[n] = k; } catch (e) { console.log('could not read', g, f, e.message); } } }
  writeFileSync(new URL('../../engine/coat-kinds.json', import.meta.url), JSON.stringify(out, null, 0) + '\n');
  console.log(Object.keys(out).length, 'bodies with sleeved jackets or coats:', Object.keys(out).join(' '));
}
