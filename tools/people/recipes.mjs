/* tools/people/recipes.mjs: every person's recipe, by the name of the body it builds (one place: tools/people/face.mjs and the checks read it).
   A recipe's "variants" build more bodies with other faces, <name>_b, <name>_c, <name>_d: the same sums as tools/people/rebuild.mjs and the games' own
   build-people.mjs scripts, which is where a variant's body really comes from (keep the three in step). */
import fs from 'node:fs';
const SUF = ['_b', '_c', '_d'];
export function variantOf(P, vi, entry, game) {
  const V = JSON.parse(JSON.stringify(P)), [face, sg] = Array.isArray(entry) ? entry : [entry, [1, -1, 0.4][vi]]; V.name = P.name + SUF[vi]; V.face = face; delete V.variants;   /* an entry is a face name, or [face, build] to say how far the build moves */
  V.body.weight = Math.max(0.2, Math.min(0.85, (V.body.weight ?? 0.5) + 0.07 * sg)); const sel = game === 'selassie';   /* tools/selassie/build-people.mjs lets a child be younger and makes its third variant taller */
  V.body.age = Math.max(sel ? 0.15 : 0.2, Math.min(0.9, (V.body.age ?? 0.4) + 0.05 * sg)); V.body.height = Math.max(0.3, Math.min(0.7, (V.body.height ?? 0.5) - 0.03 * sg + (sel && vi === 2 ? 0.05 : 0)));
  if (V.garments && V.garments.hairvol !== undefined) V.garments.hairvol = +(V.garments.hairvol * [1.5, 0.6, 1.2][vi]).toFixed(2);
  return V;
}
let all = null;
export function allRecipes() {
  if (all) return all; all = [];
  const dirs = ['tools/people', ...fs.readdirSync('tools').map((g) => `tools/${g}/people`).filter((p) => fs.existsSync(p) && p !== 'tools/people/people')];
  for (const d of dirs) for (const f of fs.readdirSync(d)) { if (!f.endsWith('.json') || f === 'faces.json') continue; let P; try { P = JSON.parse(fs.readFileSync(`${d}/${f}`, 'utf8')); } catch (e) { continue; } if (!P.name || !P.body) continue;
    const game = d === 'tools/people' ? 'port-royal' : d.split('/')[1];
    all.push({ name: P.name, P, file: `${d}/${f}`, game }); (P.variants || []).forEach((entry, vi) => { if (vi < 3) all.push({ name: P.name + SUF[vi], P: variantOf(P, vi, entry, game), file: `${d}/${f}`, game, variant: true }); }); }
  return all;
}
/* the recipe of a body called `name`, as game `game` uses it: that game's own recipe first, else any game's (bodies are copied between games) */
export function recipeFor(name, game) { const list = allRecipes().filter((r) => r.name === name); return list.find((r) => r.game === game) || list[0] || null; }
export function recipesFor(name) { return allRecipes().filter((r) => r.name === name); }
/* someone who can be talked with, and so gets a face (tools/people/face.mjs, tools/people/pack.mjs): not a background body ("crowd": true) nor a face variant */
export const storyPerson = (r) => !!r && !r.variant && !r.P.crowd;
