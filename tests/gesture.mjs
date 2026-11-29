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

test('the gesture lasts as long as the line: it ends with the recording, or after the reading time when there is none', async () => {
  const { createLineCast, readTime } = await import('../engine/gesture.js');
  let t = 0, busy = false; const log = [], ctl = { play: (c, once) => log.push((once ? 'once ' : 'play ') + c), rest: () => log.push('rest') };
  const cast = createLineCast({ voiceBusy: () => busy, now: () => t, raf: null });
  cast.speak(ctl, 'Talk3', 'The water is rising fast now.'); busy = true;
  for (t = 0; t < 3; t += 0.1) cast.tick(); assert.deepEqual(log, ['play Talk3'], 'still talking while the voice speaks');
  busy = false; t += 0.1; cast.tick(); assert.deepEqual(log, ['play Talk3', 'rest'], 'and settles the moment the recording ends');
  log.length = 0; t = 10; cast.speak(ctl, 'Talk1', 'Yes.'); const r = readTime('Yes.');
  for (let k = 0; k < 10; k++) { t += r / 10 - 0.001; cast.tick(); } assert.deepEqual(log, ['play Talk1'], 'with no recording it keeps the gesture for the reading time');
  t += 0.05; cast.tick(); assert.deepEqual(log, ['play Talk1', 'rest']);
  log.length = 0; cast.speak(ctl, 'Talk2', 'Hello there.'); cast.stop(); assert.deepEqual(log, ['play Talk2', 'rest'], 'closing the talk settles the speaker at once');
  log.length = 0; const other = { play: (c) => log.push('other ' + c), rest: () => log.push('other rest') }; cast.speak(ctl, 'Talk1', 'One'); cast.speak(other, 'Talk2', 'Two'); assert.deepEqual(log, ['play Talk1', 'rest', 'other Talk2'], 'a new speaker: the last one settles first');
  assert.ok(readTime('') >= 1.6 && readTime('word '.repeat(40)) <= 6);
});

test('the dialogue model: the person gestures for their own lines, reacts to the player\'s, keeps a line\'s own clip, and settles at the end', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const log = [], ship = new Set(['Talk1', 'Talk2', 'Talk3', 'Nod', 'Sad1', 'Sad2', 'Point', 'Greet', 'Shrug']);
  const ctl = { get: (c) => (ship.has(c) ? {} : null), play: (c, once) => log.push((once ? 'once ' : '') + c), rest: () => log.push('rest') }, body = { userData: { anim: ctl }, scale: { y: 1 } };
  const DC = createDialogueCast({ moods: { 'They are gone.': 'sad' }, raf: null, now: () => 0 });
  assert.equal(DC.line({ who: 'Gran', text: 'They are gone.' }, { body }).mood, 'sad'); assert.match(log.at(-1), /^(Talk3|Sad1|Sad2)$/, 'the moods table gives a sad line a quiet gesture: ' + log.at(-1));
  DC.line({ who: 'You', text: 'Where did they go?' }, { body, isMe: true }); assert.equal(log.at(-1), 'once Shrug', 'the person reacts to the player\'s question');
  DC.line({ who: 'Gran', text: 'Look there.', anim: 'Point' }, { body }); assert.equal(log.at(-1), 'Point', 'a line that names its own clip keeps it');
  DC.end(); assert.equal(log.at(-1), 'rest', 'and the talk ending settles them');
  assert.equal(DC.line({ text: 'x' }, { body: { userData: {} } }), null, 'a body with no animation is left alone');
});

test('one standard model: no game picks or times gestures in its own code, and games that use it go through createDialogueCast', async () => {
  const { readdirSync, readFileSync, existsSync } = await import('node:fs');
  const games = readdirSync('games').filter((g) => existsSync(`games/${g}/src`)), files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []));
  for (const g of games) for (const f of files(`games/${g}/src`)) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /\b(chooseGesture|createLineCast)\s*\(/, `${f}: use createDialogueCast (engine/gesture.js), not the pieces inside it`);
  }
  for (const g of ['_template', 'xaymaca', 'port-royal']) assert.match(files(`games/${g}/src`).map((f) => readFileSync(f, 'utf8')).join('\n'), /createDialogueCast\(/, `${g}: makes its dialogue cast`);
});

test('the dialogue model: a seated person gets a seated gesture when the game says so, and a narrated line settles the speaker', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const log = [], ship = new Set(['Talk1', 'Talk2', 'Talk3', 'SitTalk', 'SitIdle']), ctl = { get: (c) => (ship.has(c) ? {} : null), play: (c) => log.push(c), rest: () => log.push('rest') }, body = { userData: { anim: ctl }, scale: { y: 1 } };
  const DC = createDialogueCast({ raf: null, now: () => 0 });
  DC.line({ who: 'Gran', text: 'Sit with me.' }, { body, seated: true }); assert.equal(log.at(-1), 'SitTalk');
  DC.line({ who: '', text: 'The rain stops.' }, { body }); assert.equal(log.at(-1), 'rest', 'narration: the speaker settles');
});

test('the dialogue model: someone kneeling, crying, playing or steadying a head load keeps that pose while they talk', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const log = [], ctl = { get: () => ({}), play: (c) => log.push(c), rest: () => log.push('rest') }, body = { userData: { anim: ctl }, scale: { y: 1 } };
  const DC = createDialogueCast({ raf: null, now: () => 0 });
  for (const pose of ['Kneel', 'Cry', 'PlayGuitar', 'CarryHeadIdle', 'ComfortGive']) { log.length = 0; DC.line({ who: 'A', text: 'Hello there.' }, { body, pose }); assert.ok(!log.some((c) => /Talk|Greet|Wave/.test(c)), pose + ' keeps the pose: ' + log); }
  log.length = 0; DC.line({ who: 'A', text: 'Hello there.' }, { body, pose: 'Idle' }); assert.match(log.at(-1), /Greet|Wave|Talk/, 'a standing person still gestures');
});

test('review fixes: a seated person goes back to their seat, a reaction is not cut short, and a protected pose is kept when listening', async () => {
  const { createLineCast, createDialogueCast } = await import('../engine/gesture.js');
  let t = 0, busy = false; const log = [], acts = {}, mk = (n) => (acts[n] ||= { getClip: () => ({ name: n }) });
  const ctl = { cur: mk('SitIdle'), base: mk('Idle'), get: () => ({}), play(c) { log.push(c); this.cur = mk(c); }, rest() { log.push('rest'); this.cur = this.base; } };
  const cast = createLineCast({ voiceBusy: () => busy, now: () => t, raf: null });
  cast.speak(ctl, 'SitTalk', 'Sit and listen.'); t = 10; cast.tick(); assert.equal(log.at(-1), 'SitIdle', 'back to the seat, not standing up');
  log.length = 0; t = 20; cast.speak(ctl, 'Talk1', 'One two three.'); busy = true; t = 21; cast.tick(); cast.hear(ctl, 'Nod'); busy = false; t = 22; cast.tick(); assert.deepEqual(log, ['Talk1', 'Nod'], 'the reaction plays on: ' + log);
  const DC = createDialogueCast({ raf: null, now: () => 0 }), log2 = [], c2 = { get: () => ({}), base: mk('CarryHeadIdle'), play: (c) => log2.push(c), rest: () => log2.push('rest') };
  DC.line({ who: 'You', text: 'Do you sell at the market?' }, { body: { userData: { anim: c2 }, scale: { y: 1 } }, isMe: true }); assert.deepEqual(log2, [], 'she keeps steadying her basket');
});
