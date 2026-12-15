/* tools/people/hair-kinds.mjs: what kind of hair each body has, for the hair shader (engine/look.js addHair; docs/HAIR.md). Read from every recipe
   (tools/people/recipes.mjs), written to engine/hair-kinds.json as { body: kind }, so no body has to be packed again:
     coil      tightly coiled, African-textured hair (a recipe with african 0.5 or more and no straight hair): matte, a soft broken sheen, a fuzzy outline
     slick     combed smooth with oil or pomade ("slick"): long glossy bands that follow the comb
     straight  straight or wavy hair (every other recipe): a strand shine along the hair
   A body no recipe names keeps the in-between look the engine has always drawn. Run again after adding or changing a recipe:
     node tools/people/hair-kinds.mjs */
import { writeFileSync } from 'node:fs';
import { allRecipes } from './recipes.mjs';

export function hairKind(P) {
  const g = P.garments || {}, b = P.body || {};
  if (g.slick) return 'slick';
  if (g.hair === 'straight') return 'straight';
  if (g.hair === 'afro' || g.hair === 'puffs' || g.hair === 'plaits') return 'coil';
  return (b.african ?? 0) >= 0.5 ? 'coil' : 'straight';
}
const out = {}, n = {};
for (const r of allRecipes()) { const k = hairKind(r.P); out[r.name] = k; n[k] = (n[k] || 0) + 1; }
writeFileSync(new URL('../../engine/hair-kinds.json', import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 0) + '\n');
console.log(Object.keys(out).length, 'bodies', n);
