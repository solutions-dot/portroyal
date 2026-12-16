/* Bog Walk: each talk moves the story on one step (review, 15 December 2026). onTalked() used to fall through, so finishing the Gleaner man's talk at
   stage 52 started the train at once, before Miss Ivy was spoken to, and finishing Kemar's talk at 62 opened the ordering game before Miss Grant's talk.
   This takes onTalked straight from the game's own file and plays both sequences with stand-ins for the rest of the game. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TALK_TARGETS } from '../games/bog-walk/src/content.js';

const src = readFileSync(new URL('../games/bog-walk/src/main.js', import.meta.url), 'utf8');
function fnSource(name) {
  const at = src.indexOf('function ' + name + '('); assert.ok(at >= 0, name + ' is in main.js');
  let i = src.indexOf('{', at), depth = 0;
  for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}' && --depth === 0) break; }
  return src.slice(at, i + 1);
}
function world(start) {
  const W = { stage: start, log: [], people: {} };
  for (const ids of Object.values(TALK_TARGETS)) for (const id of ids) W.people[id] = { id, talked: false };
  const setStage = (s) => { W.stage = s; W.log.push('stage ' + s); for (const p of Object.values(W.people)) p.talked = false; };
  /* stage is one variable that setStage changes, as in the game, so a branch that falls through sees the new stage */
  const make = new Function('W', 'TALK_TARGETS', 'setStage0', 'run', 'openOrder', 'refreshGoal', 'ctr', 'byId', 'AFTER',
    'let stage = W.stage; const setStage = (s) => { setStage0(s); stage = s; };\nreturn ' + fnSource('onTalked'));
  const onTalked = make(W, TALK_TARGETS, setStage, () => W.log.push('run'), () => W.log.push('order'), () => {}, {}, (id) => W.people[id], []);
  W.talk = (id) => { W.people[id].talked = true; onTalked(W.people[id]); };
  return W;
}

test('stage 52: the Gleaner man\'s talk goes to 53 and waits for Miss Ivy before the train', () => {
  const W = world(52);
  W.talk('reporter');
  assert.deepEqual(W.log, ['stage 53'], 'only the step to 53, no train yet');
  assert.equal(W.stage, 53);
  W.talk('ivy');
  assert.deepEqual(W.log, ['stage 53', 'run'], 'the train (stage 54) starts only after Miss Ivy\'s talk');
});

test('stage 62: Kemar\'s talk goes to 63 and waits for Miss Grant before the ordering game', () => {
  const W = world(62);
  W.talk('kemar');
  assert.deepEqual(W.log, ['stage 63'], 'only the step to 63, no ordering game yet');
  W.talk('grant');
  assert.deepEqual(W.log, ['stage 63', 'order'], 'the ordering game opens only after Miss Grant\'s talk');
});
