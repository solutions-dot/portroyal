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
  assert.match(chooseGesture({}, { say: 'No.' }, { has, rnd }).speak, /^Shake/, 'a no shakes the head');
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

test('the dialogue model: narration that says what the person does (act) makes them do it, but never a clip they cannot play', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const log = [], ship = new Set(['Talk1', 'Nod', 'Speech', 'SitTalk', 'Punch']), ctl = { get: (c) => (ship.has(c) ? {} : null), play: (c, once) => log.push(c), rest: () => log.push('rest') }, body = { userData: { anim: ctl }, scale: { y: 1 } };
  const DC = createDialogueCast({ raf: null, now: () => 0 });
  assert.equal(DC.line({ who: '', text: 'Marcus Garvey nods.', act: 'Nod' }, { body }).speak, 'Nod'); assert.equal(log.at(-1), 'Nod', 'he nods while the words show');
  assert.equal(DC.line({ who: '', text: 'He waves.', act: 'Wave' }, { body }), null, 'a clip the game does not ship: he settles instead');
  assert.equal(DC.line({ who: '', text: 'x', act: 'Punch' }, { body }), null, 'never a rule 4 clip');
  assert.equal(DC.line({ who: '', text: 'x', act: 'Speech' }, { body, seated: true }), null, 'never a standing clip for someone seated');
  assert.equal(DC.line({ who: '', text: 'x', act: 'Nod' }, { body, pose: 'Kneel' }), null, 'a kneel is kept');
  const quiet = { userData: { anim: ctl, silent: true }, scale: { y: 1 } };
  assert.equal(DC.line({ who: '', text: 'x', act: 'Speech' }, { body: quiet }), null, 'someone who never speaks makes no talking gesture');
  assert.equal(DC.line({ who: '', text: 'Nanny nods.', act: 'Nod' }, { body: quiet }).speak, 'Nod', 'but may nod');
});

/* every spoken line of a game that uses the dialogue model has a mood: in its LINE_MOOD table, or a mood: or anim: of its own (docs/CAST_MOTION.md, "Next", step 3).
   The player's lines (You), narration (NAR, the narrator) and test stubs in dev.js and checks.js are left out. A line built with ${...} cannot be keyed by its text: give it a mood: field. */
const UNTAGGED_OK = {   /* lines that rightly have no mood, with the reason */
  'port-royal': [
    'I am Emmanuel Heath, the minister. My church fell down.', 'Now I sleep on a ship.', 'I come ashore to help the sick.',
    'Some say God was angry with this town. Pray for us.', 'God keep you, Mr Galdy.',   /* the minister talks from his kneeling pose and makes no gesture (main.js, setSpeaker) */
  ],
};
test('every spoken line has a mood: tagged in LINE_MOOD, or a mood or clip of its own', async () => {
  const { readdirSync, readFileSync, existsSync } = await import('node:fs');
  const unq = (q, s) => Function(`return ${q}${s}${q}`)();
  const games = readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/src`));
  for (const g of games) {
    const src = readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js') && !/^(dev|checks)\.js$/.test(f)).map((f) => readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    if (!/createDialogueCast\(/.test(src) && !/\bLINE_MOOD\b/.test(src)) continue;
    const table = src.match(/LINE_MOOD\s*=\s*\{([\s\S]*?)\n?\s*\};/), keys = new Set();
    if (table) for (const k of table[1].matchAll(/(["'`])((?:\\.|(?!\1).)*)\1\s*:\s*["'][a-z]+["']/g)) keys.add(unq(k[1], k[2]));
    const missing = [];
    for (const k of src.matchAll(/\{\s*who:\s*([^,]+?),\s*(?:text|say):\s*(["'`])((?:\\.|(?!\2).)*)\2([^}]*)\}/g)) {
      const who = k[1].trim(), quote = k[2], raw = k[3], rest = k[4];
      if (/^(Y|YOU|NAR|NARR|['"`](You|x|)['"`])$/.test(who) || /\b(mood|anim):/.test(rest)) continue;
      if (quote === '`' && raw.includes('${')) { missing.push(`${raw} (built with \${...}: give it a mood: field)`); continue; }
      const text = unq(quote, raw);
      if (!keys.has(text) && !(UNTAGGED_OK[g] || []).includes(text)) missing.push(text);
    }
    assert.deepEqual(missing, [], `${g}: spoken lines with no mood. Tag them in LINE_MOOD (or give the line a mood: field)`);
  }
});

test('a laugh needs a line that laughs: a warm, quiet happy line gets a warm gesture instead', () => {
  const has = (c) => ['Laugh', 'HappyIdle', 'Talk2', 'Talk1', 'Talk3'].includes(c);
  for (let i = 0; i < 40; i++) {
    const r = seeded(i + 1);
    assert.notEqual(chooseGesture({}, { say: 'The river sings here.', mood: 'happy' }, { has, rnd: r }).speak, 'Laugh');
    assert.notEqual(chooseGesture({}, { say: 'In 1969 he was named a National Hero.', mood: 'happy' }, { has, rnd: r }).speak, 'Laugh');
  }
  const laughs = new Set(Array.from({ length: 40 }, (_, i) => chooseGesture({}, { say: 'Ha! Not every page, I think.', mood: 'happy' }, { has, rnd: seeded(i + 1) }).speak));
  assert.ok(laughs.has('Laugh'), '"Ha!" may laugh');
  assert.equal(chooseGesture({}, { say: 'The river sings here.', mood: 'happy' }, { has: (c) => c === 'Laugh' || c === 'Talk3' }).speak, 'Talk3', 'with no warm clip shipped, a calm talk, not a laugh');
});

/* the gesture audit (docs/CAST_MOTION.md, section 5): no line's mood is contradicted by its own words, in any game */
test('the gesture audit: no line is tagged with a mood its own words contradict', async () => {
  const { moodClash } = await import('../engine/gesture.js');
  assert.match(moodClash('He died two years ago.', 'happy'), /died/); assert.equal(moodClash('Do not be afraid.', 'greet'), '');
  assert.match(moodClash('That is all I know.', 'question'), /asks nothing/); assert.match(moodClash('No. I am a free man.', 'yes'), /no/);
  const { readdirSync, readFileSync, existsSync } = await import('node:fs'), unq = (q, s) => Function(`return ${q}${s}${q}`)();
  for (const g of readdirSync('games').filter((d) => !d.startsWith('_') && existsSync(`games/${d}/src`))) {
    const src = readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js') && !/^(dev|checks)\.js$/.test(f)).map((f) => readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    const t = src.match(/LINE_MOOD\s*=\s*\{([\s\S]*?)\n?\s*\};/), bad = [];
    if (t) for (const k of t[1].matchAll(/(["'`])((?:\\.|(?!\1).)*)\1\s*:\s*["']([a-z]+)["']/g)) { const why = moodClash(unq(k[1], k[2]), k[3]); if (why) bad.push(`${why}: ${unq(k[1], k[2])}`); }
    for (const k of src.matchAll(/text:\s*(["'`])((?:\\.|(?!\1).)*)\1[^}]*?\bmood:\s*["']([a-z]+)["']/g)) { const why = moodClash(unq(k[1], k[2]), k[3]); if (why) bad.push(`${why}: ${unq(k[1], k[2])}`); }
    assert.deepEqual(bad, [], `${g}: retag these lines in LINE_MOOD`);
  }
});

/* owner, 29 November 2026: "Diego Mendez mouth is moving to the words said by the interpreter". A line by someone else in the scene is spoken by THEIR
   body, and the person you tapped only listens; a line by a voice with no body here gives the person you tapped no talking gesture. */
test('the dialogue model: each line plays on its own speaker, not on the person you tapped', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const mk = () => { const log = [], ctl = { get: () => ({}), play: (c) => log.push(c), rest: () => log.push('rest') }; return { log, body: { userData: { anim: ctl }, scale: { y: 1 } } }; };
  const mendez = mk(), interp = mk(), DC = createDialogueCast({ raf: null, now: () => 0 });
  const speakers = (who) => (who === 'Diego Mendez' ? mendez.body : who === 'The interpreter' ? interp.body : null);
  DC.line({ who: 'The interpreter', text: 'Mendez. He is brave, they say.' }, { body: mendez.body, speakers });
  assert.ok(interp.log.some((c) => /Talk|Greet|Wave|Point|Speech|Nod|Shrug|Explain|Argue|Yes|No/i.test(c)), 'the interpreter gestures his own line: ' + interp.log);
  assert.ok(!mendez.log.some((c) => /^Talk|Speech|Argue|Explain/.test(c)), 'Diego Mendez does not talk on the interpreter\'s line: ' + mendez.log);
  mendez.log.length = 0; DC.line({ who: 'A voice', text: 'Look over there.' }, { body: mendez.body, speakers });
  assert.ok(!mendez.log.some((c) => /^Talk|Speech|Argue|Explain/.test(c)), 'a voice with no body: nobody here talks: ' + mendez.log);
  mendez.log.length = 0; DC.line({ who: 'Diego Mendez', text: 'I will go in the canoe.' }, { body: mendez.body, speakers });
  assert.ok(mendez.log.length > 0, 'his own line: he speaks it');
});

test('another speaker is brought beside the person you tapped, once, and put back when the talk ends (owner, 1 December 2026)', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const body = (x, z, ry = 0) => ({ position: { x, y: 0, z }, rotation: { y: ry }, userData: {} });
  const DC = createDialogueCast({ raf: null });
  const garvey = body(-0.2, -2.8), pressman = body(2.0, -0.4, 1.5), bystander = body(-6, -0.4);
  const o = { body: garvey, speakers: (who) => ({ Pressman: pressman, Bystander: bystander, Garvey: garvey })[who] || null, walls: [] };
  DC.line({ who: 'Garvey', text: 'Hello.' }, o);
  assert.equal(pressman.position.x, 2.0, 'nobody moves for the tapped person\'s own line');
  DC.line({ who: 'Pressman', text: 'Five cents.' }, o);
  assert.ok(Math.hypot(pressman.position.x - garvey.position.x, pressman.position.z - garvey.position.z) < 1.6, 'the Pressman now stands beside Garvey');
  const at = { x: pressman.position.x, z: pressman.position.z };
  DC.line({ who: 'Pressman', text: 'Again.' }, o);
  assert.deepEqual({ x: pressman.position.x, z: pressman.position.z }, at, 'placed once for the talk');
  DC.line({ who: 'Bystander', text: 'Hi.' }, o);
  assert.equal(bystander.position.x, -6, 'a speaker out of the scene (over FOCUS_FAR away) is not moved');
  DC.end();
  assert.deepEqual([pressman.position.x, pressman.position.z, pressman.rotation.y], [2.0, -0.4, 1.5], 'put back when the talk ends');
});

test('a spot inside a wall is never chosen, and a seated speaker stays seated', async () => {
  const { createDialogueCast } = await import('../engine/gesture.js');
  const body = (x, z, u = {}) => ({ position: { x, y: 0, z }, rotation: { y: 0 }, userData: u });
  const DC = createDialogueCast({ raf: null });
  const garvey = body(0, 0), far = body(3, 0), sitter = body(3, 1, { seatAnchor: {} });
  const walls = [[-1.6, -1.6, 1.6, 0.4]];   /* the nearest spots round Garvey are blocked */
  const o = { body: garvey, speakers: (who) => ({ Far: far, Sitter: sitter })[who], walls };
  DC.line({ who: 'Far', text: 'Hi.' }, o);
  const x = far.position.x, z = far.position.z;
  if (x !== 3 || z !== 0) assert.ok(!walls.some((w) => x > w[0] && x < w[2] && z > w[1] && z < w[3]), `not placed inside the wall (${x.toFixed(2)}, ${z.toFixed(2)})`);
  DC.line({ who: 'Sitter', text: 'Hi.' }, o);
  assert.deepEqual([sitter.position.x, sitter.position.z], [3, 1], 'a seated person is not moved');
  DC.end();
});
