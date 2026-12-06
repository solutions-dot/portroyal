/* Turn the cloth audit's "X shows through Y" points into the per-body hide lists in engine/clothfix-hide.json (6 December 2026, audit F-27).
     node tools/review/cloth-teeth.mjs tivoli          # runs ?test=cloth and saves build/logs/cloth-hits-tivoli.json
     node tools/review/cloth-hide.mjs tivoli [--bodies soldier2010,police2010] [--min 2] [--push]
   Each hit names the body, the inner piece (Body, Shirt...), its cover and the points of the inner piece that came out (engine/audit.js clHit). Those points are
   added to the body's list (only ever added); engine/clothfix.js hideCovered then leaves out every triangle with a listed point, at load. Rebuild and run the cloth
   test again, and look at the bodies in the game (rule 15): a hole that shows in some pose means the point was not really covered, so take it out of the list. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const games = args[0].split(','), only = opt('--bodies', '') ? new Set(opt('--bodies').split(',')) : null, min = +opt('--min', 0);
const FILE = 'engine/clothfix-hide.json', H = JSON.parse(readFileSync(FILE, 'utf8')); let added = 0;
/* never under these: a belt is a narrow open band, so a skirt triangle poking through it reaches past it and its hole would show; a text or badge decal has see-through letters */
const SKIP = /^(Belt|Sash|Waistband)$|Text$|Badge|Logo/;
for (const g of games) {
  const f = `build/logs/cloth-hits-${g}.json`; if (!existsSync(f)) { console.log('no hits for', g, '(run tools/review/cloth-teeth.mjs first)'); continue; }
  for (const [m, a, b, v0, v1, v2, mm] of JSON.parse(readFileSync(f, 'utf8'))) {
    if ((only && !only.has(m)) || mm < min || SKIP.test(b)) continue;
    const L = new Set(((H[m] ||= {})[a] ||= [])); for (const v of [v0, v1, v2]) if (!L.has(v)) { L.add(v); added++; }
    H[m][a] = [...L].sort((x, y) => x - y);
  }
}
writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.keys(H).sort().map((m) => [m, H[m]]))) + '\n');
/* --push: points that came out through a narrow band (a belt, an apron band) are moved in instead, by the amount the audit measured and 3 mm more, along the
   point's own sideways normal (engine/audit.js clHit writes build/logs/cloth-push-<game>.json): added to engine/clothfix-bodies.json. A point already
   moved is moved further by what is still out. */
if (args.includes('--push')) {
  const PF = 'engine/clothfix-bodies.json', B = JSON.parse(readFileSync(PF, 'utf8')); let moved = 0;
  for (const g of games) { const f = `build/logs/cloth-push-${g}.json`; if (!existsSync(f)) continue;
    for (const [m, meshes] of Object.entries(JSON.parse(readFileSync(f, 'utf8')))) { if (only && !only.has(m)) continue;
      for (const [mesh, pts] of Object.entries(meshes)) for (const [v, d] of Object.entries(pts)) { const L = ((B[m] ||= {})[mesh] ||= {}), o = L[v] || [0, 0, 0]; L[v] = o.map((x, k) => +(x + d[k]).toFixed(6)); moved++; } } }
  writeFileSync(PF, JSON.stringify(B) + '\n'); console.log(moved + ' points moved in, in ' + PF);
}
console.log(added + ' points added to ' + FILE);
