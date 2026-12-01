/* Every story person has a face that can speak (30 November 2026: Pastor Grant talked with a closed mouth, because a story person on a face variant,
   man_elder_c, was packed with no face: tools/people/face.mjs gives a "_b/_c/_d" variant none unless it is named). This reads each game's cast file, finds the
   people who use a variant body and checks that the body, and its "_lo" copy, carry the standard face shapes (JawOpen). Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const shapes = (file) => {   /* the morph target names of a packed model (models/<name>.js holds a base64 glb) */
  const m = fs.readFileSync(file, 'utf8').match(/="([A-Za-z0-9+/=]+)";?\s*$/); if (!m) return null;
  const b = Buffer.from(m[1], 'base64'); if (b.toString('latin1', 0, 4) !== 'glTF') return null;
  const j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
  return new Set((j.meshes || []).flatMap((me) => (me.extras && me.extras.targetNames) || []));
};
/* games whose story people (cast.js) name a face variant */
const GAMES = ['tivoli'];

for (const g of GAMES) test(`${g}: every story person on a face variant has a face that can speak`, () => {
  const src = fs.readFileSync(`games/${g}/src/cast.js`, 'utf8'), people = [...src.matchAll(/^\s*(\w+): \{ base: '(\w+)', variant: '(_\w)'/gm)];
  assert.ok(people.length > 0, 'no variant people found: the pattern needs updating');
  for (const [, id, base, v] of people) for (const copy of ['', '_lo']) {
    const f = `games/${g}/site/models/${base}${v}${copy}.js`, s = shapes(f);
    assert.ok(s && s.has('JawOpen'), `${id} (${base}${v}${copy}) has no face: node tools/people/face.mjs --game ${g} ${base}${v}${copy}`);
  }
});
