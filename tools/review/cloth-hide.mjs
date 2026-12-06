/* Turn the cloth audit's "X shows through Y" points into the per-body hide lists in engine/clothfix-hide.json (6 December 2026, audit F-27).
     node tools/review/cloth-teeth.mjs tivoli          # runs ?test=cloth and saves build/logs/cloth-hits-tivoli.json
     node tools/review/cloth-hide.mjs tivoli [--bodies soldier2010,police2010] [--min 2]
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
console.log(added + ' points added to ' + FILE);
