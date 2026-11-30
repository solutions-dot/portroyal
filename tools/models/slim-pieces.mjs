/* Thin out over-dense clothing pieces in the packed bodies (owner, 30 November 2026: a head wrap of 12,000 to 13,500 triangles, "that seems well bloated.
   Lets fix that"). The body builder (tools/garvey/era.py) cuts a head tie from the scalp, triangulates it and subdivides it once (sub=True), so a wrap
   came out denser than a whole outfit. This simplifies any piece whose name matches PIECES and has more than MAX triangles, with meshoptimizer, to
   about a quarter, keeping its outline, its seams and its skinning (joints and weights stay on the vertices that remain).
     node tools/models/slim-pieces.mjs [game ...] [--dry]     every games/<game>/site/models/*.js body; --dry only reports
   Run it again after the bodies are rebuilt: era.py still subdivides the wrap (sub=True), and it is left so until a rebuild can be checked by eye in Blender. */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { WebIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { simplifyPrimitive, weldPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const PIECES = /Wrap$/, MAX = 5000, RATIO = 0.25, ERROR = 0.002;
/* a light body (_lo, _b_lo, _c_lo: only ever seen from a distance) keeps its small pieces light too: a wrap, cap or hat, and the teeth, to about LO_TO
   triangles (the lo maroon woman's wrap was 3,375 of her 12,811, her teeth 1,548) */
const LO_PIECES = /(Wrap|Cap|Hat|Teeth)$/, LO_TO = 600, LO_ERROR = 0.004;
const args = process.argv.slice(2), dry = args.includes('--dry'), want = args.filter((a) => !a.startsWith('--'));
const games = want.length ? want : readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/site/models`));
await Promise.all([MeshoptSimplifier.ready, MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new WebIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });   /* the bodies are packed with EXT_meshopt_compression */
const tris = (prim) => { const ix = prim.getIndices(); return (ix ? ix.getCount() : prim.getAttribute('POSITION').getCount()) / 3; };
let changed = 0;
for (const g of games) for (const f of readdirSync(`games/${g}/site/models`).filter((x) => x.endsWith('.js'))) {
  const path = `games/${g}/site/models/${f}`, src = readFileSync(path, 'utf8'), m = src.match(/^(\(window\.__models=window\.__models\|\|\{\}\)\["[^"]+"\]=")([A-Za-z0-9+/=]+)(";?\s*)$/s);
  if (!m) continue;
  let doc; try { doc = await io.readBinary(new Uint8Array(Buffer.from(m[2], 'base64'))); } catch { continue; }
  /* the piece's name is on its node (HatWrap); its mesh is often unnamed (base.004) */
  const lo = /_lo\.js$/.test(f), re = lo ? LO_PIECES : PIECES, cap = lo ? LO_TO * 1.3 : MAX;
  const fat = doc.getRoot().listNodes().filter((n) => n.getMesh() && re.test(n.getName() || '') && n.getMesh().listPrimitives().reduce((s, p) => s + tris(p), 0) > cap);
  if (!fat.length) continue;
  const count = (n) => n.getMesh().listPrimitives().reduce((s, p) => s + tris(p), 0), before = fat.map(count);
  if (dry) { console.log(`${g}/${f}: ${fat.map((n, i) => `${n.getName()} ${before[i]}`).join(', ')}`); continue; }
  for (const n of fat) { const total = count(n); for (const prim of n.getMesh().listPrimitives()) { weldPrimitive(prim); simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: lo ? Math.min(1, LO_TO / total) : RATIO, error: lo ? LO_ERROR : ERROR, lockBorder: true }); } }
  const after = fat.map(count);
  const out = Buffer.from(await io.writeBinary(doc)).toString('base64'); writeFileSync(path, m[1] + out + m[3]); changed++;
  console.log(`${g}/${f}: ${fat.map((n, i) => `${n.getName()} ${before[i]} -> ${after[i]}`).join(', ')}`);
}
console.log(dry ? 'dry run' : `${changed} files slimmed`);
