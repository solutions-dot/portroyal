/* engine/gesture.js: the gesture a speaker makes and the listener's reaction match the line, the scene and the person (docs/CAST_MOTION.md). Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseGesture, moodOf, GESTURES, MOODS, LIVELY } from '../engine/gesture.js';
import { isBanned } from '../engine/rule4.js';
import { isSeated, HAND_TALK } from '../engine/anim.js';

/* a seeded random, so a test sees the same choices every run */
const seeded = (s = 7) => { const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 5; i++) r(); return r; };   /* warmed up: its first values are tiny for small seeds */
const ALL = [...new Set(Object.values(GESTURES).flatMap((g) => [...g.speak, ...g.listen, ...g.sitSpeak, ...g.sitListen])), 'Talk1', 'Talk2', 'Talk3', 'TalkM1', 'TalkM2', 'SitTalk', 'Nod', 'Punch', 'Sword1', 'BoxIdle', 'Defeated'];
const every = (f) => { for (const mood of MOODS) for (let i = 0; i < 25; i++) f(mood, i); };

test('a tag on the line always wins; without one the words are read carefully', () => {
  assert.equal(moodOf({ say: 'The water is rising.', mood: 'afraid' }), 'afraid');
  assert.equal(moodOf({ say: 'Yes, child. Come.' }), 'yes');
  assert.equal(moodOf({ say: 'No, not today.' }), 'no');
  assert.equal(moodOf({ say: 'Not far now.' }), 'calm', '"Not far now." is no refusal');
  assert.equal(moodOf({ say: 'Nobody came back.' }), 'calm');
  assert.equal(moodOf({ say: 'Where is the train?' }), 'question');
  assert.equal(moodOf({ say: 'Thank you for the lamp.' }), 'thanks');
  assert.equal(moodOf({ say: 'Good morning, Miss Cleo.' }), 'greet');
  assert.equal(moodOf({ say: 'I carry it all on my head.' }), 'calm');
  assert.equal(moodOf({ say: 'What a day!' }), 'calm', 'a guess never makes a line happy: that needs a tag');
  assert.equal(moodOf({ say: 'Ha!', mood: 'happy' }, 'sad'), 'sad', 'a happy tag in a sad scene is told quietly');
});

test('it only ever returns clips the game ships, never a rule 4 clip, seated for the seated and standing for the standing', () => {
  const rnd = seeded();
  every((mood) => {
    for (const seated of [false, true]) {
      const g = chooseGesture({ seated }, { say: 'x', mood }, { listener: { seated }, has: (c) => ALL.includes(c), rnd });
      for (const c of [g.speak, g.listen].filter(Boolean)) { assert.ok(!isBanned(c), mood + ': banned ' + c); assert.equal(isSeated(c), seated, `${mood}: ${c} for a ${seated ? 'seated' : 'standing'} person`); }
    }
    const few = chooseGesture({}, { say: 'x', mood }, { has: (c) => ['Idle', 'Talk2'].includes(c), rnd });
    assert.ok(few.speak === 'Talk2' || few.speak === null, mood + ': only what is shipped: ' + few.speak);
  });
  assert.deepEqual(chooseGesture({}, { say: 'x' }, { has: () => false }), { mood: 'calm', speak: null, listen: null }, 'nothing shipped: nothing played');
});

test('a sad scene never gets a lively clip, whatever the line', () => {
  const rnd = seeded(3);
  every((mood) => { const g = chooseGesture({}, { say: 'x', mood }, { has: () => true, rnd, scene: 'sad' }); for (const c of [g.speak, g.listen].filter(Boolean)) assert.ok(!LIVELY.has(c), `${mood} in a sad scene: ${c}`); });
});

test('a hand that holds a case or a basket does not gesture; the listener\'s own hands are judged on their own', () => {
  const rnd = seeded(5);
  every((mood) => {
    const g = chooseGesture({ holds: true }, { say: 'x', mood }, { listener: { holds: true }, has: () => true, rnd });
    for (const c of [g.speak, g.listen].filter(Boolean)) assert.ok(!HAND_TALK.test(c), `${mood}: ${c} with full hands`);
  });
  const free = chooseGesture({ holds: true }, { say: 'x', mood: 'happy' }, { listener: { holds: false }, has: () => true, rnd: () => 0 });
  assert.equal(free.listen, 'Laugh', 'a listener with free hands may still laugh');
});

test('who they are counts: a salute only in uniform, no crowd speech from a child, and someone who never speaks makes no talking gesture', () => {
  for (let i = 0; i < 40; i++) { const r = seeded(i + 1); assert.notEqual(chooseGesture({}, { say: 'x', mood: 'greet' }, { has: (c) => c === 'Salute' || c === 'Nod', rnd: r }).speak, 'Salute'); }
  assert.equal(chooseGesture({ uniform: true }, { say: 'x', mood: 'greet' }, { has: (c) => c === 'Salute', rnd: () => 0 }).speak, 'Salute');
  assert.notEqual(chooseGesture({ kid: true }, { say: 'x', mood: 'speech' }, { has: () => true, rnd: () => 0 }).speak, 'Speech');
  const nanny = chooseGesture({ silent: true }, { say: '...', mood: 'calm' }, { has: () => true }); assert.equal(nanny.speak, null, 'Nanny never speaks (docs/games/nanny.md)');
});

test('the same gesture does not come round on every line: a speaker gets a different clip from last time when the mood has one', () => {
  let last = null, repeats = 0; const rnd = seeded(11);
  for (let i = 0; i < 60; i++) { const g = chooseGesture({}, { say: 'x', mood: 'calm' }, { has: () => true, last, rnd }); if (g.speak === last) repeats++; last = g.speak; }
  assert.equal(repeats, 0);
  const seen = new Set(); for (let i = 0; i < 60; i++) seen.add(chooseGesture({}, { say: 'x', mood: 'calm' }, { has: () => true, rnd: seeded(i + 2) }).speak); assert.ok(seen.size >= 3, 'and the mood\'s clips are all used: ' + [...seen]);
});

test('the mood decides the gesture: a question is a question, a no is a shake of the head, thanks is a hand on the heart', () => {
  const has = () => true, rnd = () => 0;
  assert.equal(chooseGesture({}, { say: 'Where?' }, { has, rnd }).speak, 'Shrug');
  assert.equal(chooseGesture({}, { say: 'No.' }, { has, rnd }).speak, 'ShakeNo');
  assert.equal(chooseGesture({}, { say: 'Thank you.' }, { has, rnd }).speak, 'Thankful');
  assert.equal(chooseGesture({ seated: true }, { say: 'Where?' }, { has, rnd }).speak, 'AskQuestion');
  assert.equal(chooseGesture({}, { say: 'They are gone.', mood: 'sad' }, { listener: { seated: true }, has, rnd }).listen, 'SitDisbelief');
});
