/* Collect the garment edge points the cloth audit still finds jagged, per body, into engine/clothfix-teeth.json (6 December 2026, audit F-27).
     node tools/review/cloth-teeth.mjs kendal,garvey,port-royal [--secs 900] [b=benning]
   Serve the repository root (python3 -m http.server 8765) and build each game with --dev first. Each game's ?test=cloth runs with globalThis.__clTeeth set, so
   engine/audit.js notes every tooth it reports as { model: { mesh: { point: 1 } } }; the lists are merged into the JSON (points are only ever added), and
   engine/loader.js hands each body its list so engine/clothfix.js relaxRims smooths those points too. Rebuild and run the cloth test again after: a body whose
   list makes any of its garments worse is taken out of the JSON by hand (docs/ENGINE.md, "Garment edges"). */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('build/logs', { recursive: true });
import { createRequire } from 'node:module';
const args = process.argv.slice(2), extra = args.filter((a) => a.includes('=')), secs = +(args[args.indexOf('--secs') + 1] || 900), games = args[0].split(',');
const FILE = 'engine/clothfix-teeth.json', T = {};
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const g of games) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { globalThis.__clTeeth = {}; globalThis.__clHits = []; globalThis.__clPush = {}; });
  await p.goto(`${process.env.REVIEW_BASE || 'http://localhost:8765'}/games/${g}/site/?test=cloth${extra.length ? '&' + extra.join('&') : ''}`);
  await p.waitForFunction(() => /^[A-Z]+ -?\d+|^ERROR/.test(document.title), null, { timeout: secs * 1000 });
  const got = await p.evaluate(() => globalThis.__clTeeth); let n = 0;
  writeFileSync(`build/logs/cloth-hits-${g}.json`, JSON.stringify(await p.evaluate(() => globalThis.__clHits)));   /* every 'shows through' point, for tools/review/cloth-hide.mjs */
  for (const [m, meshes] of Object.entries(got)) for (const [mesh, pts] of Object.entries(meshes)) for (const i of Object.keys(pts)) { ((T[m] ||= {})[mesh] ||= {})[i] = 1; n++; }
  writeFileSync(`build/logs/cloth-push-${g}.json`, JSON.stringify(await p.evaluate(() => globalThis.__clPush)));   /* points through a narrow band, and how far in to move them: add with tools/review/cloth-hide.mjs --push */
  writeFileSync(`build/logs/test-${g}-cloth.txt`, (await p.title()) + '\n' + await p.evaluate(() => (document.getElementById('autolog') || {}).textContent || ''));   /* the same log run-test.mjs writes */
  console.log(g, await p.title(), n + ' points noted'); await p.close();
}
await b.close();
const old = JSON.parse(readFileSync(FILE, 'utf8'));   /* read at the end, so runs side by side for different games each add their own */
for (const [m, meshes] of Object.entries(T)) for (const [mesh, pts] of Object.entries(meshes)) { const L = (old[m] ||= {})[mesh] ||= {}; if (!L._keep) Object.assign(L, pts); }   /* "_keep": this list is final (more points made it worse); "_strong": smooth these harder (engine/clothfix.js) */
const sorted = Object.fromEntries(Object.keys(old).sort().map((m) => [m, Object.fromEntries(Object.keys(old[m]).sort().map((k) => [k, old[m][k]]))]));
writeFileSync(FILE, JSON.stringify(sorted) + '\n');
