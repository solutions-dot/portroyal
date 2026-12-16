/* Fingerprints of the pieces the per-body cloth lists were made for (15 December 2026). engine/clothfix-hide.json, clothfix-teeth.json and
   clothfix-bodies.json name points by their number in one piece of one packed body (the Breeches of garvey1914, say). Rebuilding the body numbers
   its points afresh, and then the old list hides or moves the wrong points: Garvey's and the delegate's trousers showed torn holes when they walked
   after their rebuild for the lapel fix, from lists made for the old meshes. engine/clothfix-prints.json keeps, for each listed piece, a short print
   of its points as they were when the list was made; tests/clothfix-fresh.mjs fails a piece whose print no longer matches.
     node tools/review/clothfix-prints.mjs                 # report the pieces whose lists are stale
     node tools/review/clothfix-prints.mjs --record a,b    # record the prints of bodies a and b, once their lists are made again and looked at
   A list is made again with tools/review/cloth-teeth.mjs and cloth-hide.mjs, or taken out if the rebuilt body does not need it. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url);
const { NodeIO } = await import(pathToFileURL(req.resolve('@gltf-transform/core')).href);
const { ALL_EXTENSIONS } = await import(pathToFileURL(req.resolve('@gltf-transform/extensions')).href);
const { MeshoptDecoder } = await import(pathToFileURL(req.resolve('meshoptimizer')).href);
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const ROOT = process.cwd() + '/';      /* run from the repository root, as every tool and test is */
export const LISTS = ['hide', 'teeth', 'bodies'].map((k) => `engine/clothfix-${k}.json`);
export const PRINTS = 'engine/clothfix-prints.json';

/* every packed copy of a body, in any game (not _template or a scratch folder) */
export function copiesOf(id) {
  const out = [];
  for (const g of readdirSync(ROOT + 'games')) { if (g.startsWith('_')) continue; const f = `games/${g}/site/models/${id}.js`; if (existsSync(ROOT + f)) out.push(f); }
  return out;
}

/* the pieces of a packed body by the name three.js gives them (the names engine/clothfix.js matches) */
const cache = new Map();
async function pieces(file) {
  if (cache.has(file)) return cache.get(file);
  const m = readFileSync(ROOT + file, 'utf8').match(/="([A-Za-z0-9+/=]+)";/), P = new Map();
  if (m) {
    const doc = await io.readBinary(Buffer.from(m[1], 'base64'));
    for (const n of doc.getRoot().listNodes()) {
      const mesh = n.getMesh(); if (!mesh) continue;
      const prs = mesh.listPrimitives();      /* three.js: one primitive takes the node's name; several are named after the mesh, then _1, _2 */
      prs.forEach((pr, i) => { const k = prs.length > 1 ? (i ? `${mesh.getName()}_${i}` : mesh.getName()) : n.getName(); if (!P.has(k)) P.set(k, pr); });
    }
  }
  cache.set(file, P); return P;
}

/* a short print of one piece: how many points and triangles, and a hash of the points' places and the triangles' corners */
function print(pr) {
  let h = 0x811c9dc5;
  const mix = (x) => { h ^= x & 0xffff; h = Math.imul(h, 0x01000193) >>> 0; h ^= (x >>> 16) & 0xffff; h = Math.imul(h, 0x01000193) >>> 0; };
  const a = pr.getAttribute('POSITION').getArray(), ix = pr.getIndices()?.getArray() || [];
  for (const v of a) mix(Math.round(v * 1000));
  for (const v of ix) mix(v);
  return `${pr.getAttribute('POSITION').getCount()}:${ix.length / 3}:${h.toString(16)}`;
}

/* each listed piece of each body: { id: { piece: true } } across the three lists */
export function listed() {
  const L = {};
  for (const f of LISTS) {
    const d = JSON.parse(readFileSync(ROOT + f, 'utf8'));
    for (const [id, e] of Object.entries(d)) for (const k of Object.keys(e)) if (!k.startsWith('_')) (L[id] ||= {})[k] = true;
  }
  return L;
}

/* the pieces whose lists no longer fit the body: [ "game/id piece: why" ] */
export async function stale() {
  const P = existsSync(ROOT + PRINTS) ? JSON.parse(readFileSync(ROOT + PRINTS, 'utf8')) : {}, bad = [];
  for (const [id, ks] of Object.entries(listed())) {
    const files = copiesOf(id);
    if (!files.length) { bad.push(`${id}: listed, but no game has this body (take its lists out)`); continue; }
    for (const k of Object.keys(ks)) {
      const want = P[id]?.[k];
      for (const f of files) {
        const pr = (await pieces(f)).get(k), got = pr ? print(pr) : 'none';
        if (!pr) bad.push(`${f} ${k}: listed, but the body has no such piece`);
        else if (!want) bad.push(`${f} ${k}: no print recorded for its list`);
        else if (got !== want) bad.push(`${f} ${k}: the piece has changed since its list was made (rebuilt?), ${want} then, ${got} now`);
      }
    }
  }
  return bad;
}

export async function record(ids) {
  const P = existsSync(ROOT + PRINTS) ? JSON.parse(readFileSync(ROOT + PRINTS, 'utf8')) : {}, L = listed();
  for (const id of ids) {
    if (!L[id]) { delete P[id]; continue; }
    const f = copiesOf(id)[0]; if (!f) continue;
    P[id] = {}; for (const k of Object.keys(L[id]).sort()) { const pr = (await pieces(f)).get(k); if (pr) P[id][k] = print(pr); }
  }
  for (const id of Object.keys(P)) if (!L[id]) delete P[id];
  writeFileSync(ROOT + PRINTS, JSON.stringify(Object.fromEntries(Object.keys(P).sort().map((k) => [k, P[k]])), null, 0).replace(/\},"/g, '},\n"') + '\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const i = process.argv.indexOf('--record');
  if (i >= 0) { const ids = process.argv[i + 1] === 'all' ? Object.keys(listed()) : (process.argv[i + 1] || '').split(',').filter(Boolean); await record(ids); console.log('recorded', ids.length, 'bodies'); }
  else { const b = await stale(); console.log(b.length ? b.join('\n') : 'every cloth list fits its body'); }
}
