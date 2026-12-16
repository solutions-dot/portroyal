/* the Activities section (engine/activities.js; owner, 5 December 2026: quizzes are optional, off the story) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { isOpen, lockLine, remember, statusLine, tidyList } from '../engine/activities.js';
import { END_BUTTONS } from '../engine/recap.js';

test('activities: all open together, when the story is finished or in Unlock All (never chapter by chapter)', () => {
  const a = { id: 'q', title: 'Quiz', chapter: 3 };
  assert.equal(isOpen(a, { best: 2 }), false); assert.equal(isOpen(a, { best: 3 }), false); assert.equal(isOpen(a, { best: 99 }), false);   /* reaching a chapter opens nothing */
  assert.equal(isOpen(a, { best: 0, finished: true }), true); assert.equal(isOpen(a, { best: 0, teacher: true }), true);
  assert.equal(isOpen({ id: 'z', title: 'Z' }, {}), false);   /* even chapter 0 stays shut until the end */
  assert.match(lockLine(a), /finish the story/);
});
test('activities: the best result is kept and nobody can fail', () => {
  let s = remember({}, 'q', { right: 2, of: 4 }); assert.equal(statusLine(s.q), 'Best: 2 of 4');
  s = remember(s, 'q', { right: 1, of: 4 }); assert.equal(s.q.right, 2);   /* a worse try does not replace it */
  s = remember(s, 'q', { right: 4, of: 4 }); assert.equal(statusLine(s.q), 'Best: 4 of 4');
  assert.equal(statusLine(undefined), 'Not tried yet'); assert.deepEqual(remember({}, 'q', null), {});
});
test('activities: a list is checked and tidied', () => {
  const L = tidyList([{ id: 'a', title: 'A', items: [{ q: 'q', opts: [] }], chapter: 2.6 }, { id: 'a', title: 'dup', items: [{}] }, { id: 'b', title: 'B', items: [] }, null, { title: 'x', items: [{}] }]);
  assert.equal(L.length, 1); assert.equal(L[0].chapter, 2);
});
test('activities: the end screen lists Activities after Chapters, before Start The Story Over and Exit', () => {
  assert.deepEqual(END_BUTTONS, ['Read your journey', 'Chapters', 'Activities', 'Start The Story Over', 'Exit']);
});
/* The owner kept these four games' own quizzes inside the story (5 December 2026: "those quizzes inside the story (except Beneba) should stay"): Mr Brown's and Bog Walk's sorts, Eventide's sort and timeline, Melissa's kit and storms. Every other game's multiple-choice quizzes are Activities. */
const KEPT_IN_STORY = new Set(['mr-brown', 'eventide', 'melissa']);   /* Bog Walk's two sorts moved to Activities (owner, 15 December 2026: "Move to Activities") */
test('activities: no other game asks a quiz inside the story; it lists its quizzes with registerActivities instead', () => {
  const bad = [];
  for (const g of readdirSync('games').filter((d) => !d.startsWith('.') && !KEPT_IN_STORY.has(d) && existsSync(`games/${d}/src`))) {
    for (const f of readdirSync(`games/${g}/src`).filter((x) => x.endsWith('.js'))) {
      const t = readFileSync(`games/${g}/src/${f}`, 'utf8');
      if (/\brunQuiz\s*\(/.test(t)) bad.push(`${g}/${f} calls runQuiz (use registerActivities)`);
    }
  }
  assert.deepEqual(bad, []);
});
