/* Nobody wears two hats (owner, 15 December 2026: Grandpa Trevor in Independence showed elderman2025's straw hat and its cap at once).
   engine/audit.js hatIssue is the shared test; engine/checks.js (?test=all, "hats") and Independence's own ?test=audit run it on every person. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Group, Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
import { hatIssue, hiddenWith } from '../engine/audit.js';

const piece = (name) => { const m = new Mesh(new BoxGeometry(), new MeshBasicMaterial()); m.material.name = name; m.name = name; return m; };
const body = (...names) => { const g = new Group(); for (const n of names) g.add(piece(n)); return g; };

test('a body that shows one hat passes, two hats fail', () => {
  assert.equal(hatIssue(body('Skin', 'Hat', 'HatBand')), '');
  assert.match(hatIssue(body('Skin', 'Hat', 'HatBand', 'Cap', 'CapPeak')), /2 hats at once \(Hat, Cap\)/);
});

test('a hat hidden the way the games hide one does not count', () => {
  const b = body('Skin', 'Hat', 'HatBand', 'Cap', 'CapPeak');
  b.traverse((o) => { if (o.isMesh && hiddenWith(o.material.name, ['Cap'])) o.visible = false; });
  assert.equal(hatIssue(b), '');
});

test('Grandpa Trevor in Independence leaves the cap of his borrowed body off', () => {
  const src = readFileSync('games/independence/src/content.js', 'utf8');
  assert.match(src, /oldtrev: \{[^}]*base: 'elderman2025'[^}]*hide: \['Cap'\]/);
});
