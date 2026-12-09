/* engine/profile.js and engine/profile-clips.js: the clip registry, the person profile and the choosing (docs/MOCAP_INGAME.md).
   Run with npm test (tests/regressions.mjs imports this file). No models are loaded: what is tested is the table, who a person is, which clips they may play,
   the name lists engine/anim.js adds to its own, and the gesture chooser reading the registry. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CLIPS, VOCAB, MEASURE, NAMES, TOLERANCE, CUT_AT, profileOf, choose, why, needsOf, hipsYOf, pickOne } from '../engine/profile.js';
import { HIPS_Y, SEATED, WALKS, RUNS, HAND_TALK, STRIDE, isSeated } from '../engine/anim.js';
import { chooseGesture, MOODS, GESTURES } from '../engine/gesture.js';

const DIR = 'tools/anims/mocap/manifests/', manifests = readdirSync(DIR).filter((f) => /^(locomotion-(pilot|batch\d)|cmu-batch\d)\.json$/.test(f));
const fromManifests = {}; for (const f of manifests) for (const c of JSON.parse(readFileSync(DIR + f, 'utf8')).clips) fromManifests[c.name] = { ...c, file: f };
const all = Object.values(CLIPS), ok = (list, v) => list.includes(v);
const shipAll = () => true;

test('the registry has a row for every clip in the manifests, and none the manifests do not make', () => {
  assert.deepEqual(Object.keys(CLIPS).filter((n) => !fromManifests[n]), [], 'rows with no clip behind them');
  assert.deepEqual(Object.keys(fromManifests).filter((n) => !CLIPS[n]), [], 'clips with no row');
  for (const [n, m] of Object.entries(fromManifests)) {
    assert.equal(CLIPS[n].status, m.status === 'rejected' ? 'rejected' : CLIPS[n].status, `${n}: rejected in the manifest, rejected here`);
    assert.equal(CLIPS[n].src, /^cmu/.test(m.file) ? 'cmu' : '100style', `${n}: its source decides its credit`);
    assert.equal(CLIPS[n].kind, m.action === 'act' ? 'act' : CLIPS[n].kind === 'step' ? 'step' : m.action, `${n}: kind follows the manifest's action`);
  }
});

test('every tag is a word from the vocabulary, and the tags agree with each other', () => {
  for (const c of all) {
    const at = (m) => `${c.name}: ${m}`;
    assert.ok(ok(VOCAB.kind, c.kind), at('kind ' + c.kind)); assert.ok(ok(VOCAB.role, c.role), at('role')); assert.ok(ok(VOCAB.posture, c.posture), at('posture'));
    assert.ok(ok(VOCAB.energy, c.energy), at('energy')); assert.ok(ok(VOCAB.hands, c.hands), at('hands ' + c.hands)); assert.ok(ok(VOCAB.stance, c.stance), at('stance'));
    assert.ok(ok(VOCAB.src, c.src), at('src')); assert.ok(ok(VOCAB.status, c.status), at('status')); assert.ok(ok(VOCAB.voice, c.voice), at('voice'));
    for (const a of c.age || []) assert.ok(ok(VOCAB.age, a), at('age ' + a)); if (c.sex) assert.ok(ok(VOCAB.sex, c.sex), at('sex'));
    for (const v of c.social) assert.ok(ok(VOCAB.social, v), at('social ' + v)); for (const v of c.scene) assert.ok(ok(VOCAB.scene, v), at('scene ' + v));
    for (const v of c.place) assert.ok(ok(VOCAB.place, v), at('place ' + v)); for (const v of c.mood) assert.ok(ok(VOCAB.mood, v), at('mood ' + v));
    if (c.trait) assert.ok(ok(VOCAB.trait, c.trait), at('trait')); if (c.sensitive) assert.ok(ok(VOCAB.sensitive, c.sensitive), at('sensitive'));
    if (c.prop) assert.ok(ok(VOCAB.prop, c.prop), at('prop'));
    for (const n of c.needs) assert.ok(ok(VOCAB.needs, n) || (n.startsWith('prop:') && ok(VOCAB.prop, n.slice(5))), at('needs ' + n));
    assert.equal(c.hands === 'hold', !!c.prop, at('a clip that holds something names the prop, and only those do'));
    if (c.prop) assert.ok(c.needs.includes('prop:' + c.prop), at('it needs its prop in the scene'));
    assert.equal(c.role === 'none', c.status === 'rejected', at('rejected and never used go together'));
    assert.ok(c.mood.length === 0 || c.hands === 'gesture' || c.kind !== 'idle', at('a mood belongs to a gesture or a one-off'));
    assert.ok(c.note, at('a note says what it is'));
  }
  for (const m of MOODS) assert.ok(VOCAB.mood.includes(m), `gesture mood ${m} is a registry mood`); assert.deepEqual([...VOCAB.mood].sort(), [...MOODS].sort(), 'the same moods as engine/gesture.js');
});

test('the tiers: close and talking clips are the plain ones, everything else is background, the rejected are never used (owner, 6 December 2026)', () => {
  const talk = all.filter((c) => c.role === 'talk').map((c) => c.name);
  for (const n of ['McIdleNeutral', 'McWalkNeutral', 'McWaveHello', 'McShrug', 'McShrug2', 'McShrug3', 'McExplain', 'McHandshake', 'McIdleOld', 'McWalkOld']) assert.ok(talk.includes(n), n + ' is close and talking');
  for (const n of ['McPickUpBox', 'McPushHeavy', 'McPullHeavy', 'McDig', 'McHammer', 'McSweep', 'McWipeWindow', 'McStairsUp', 'McStepOver', 'McDuckUnder', 'McFlinch', 'McWalkBalance', 'McCarryLight', 'McWalkLimpL', 'McWalkCrouch', 'McJump', 'McCry', 'McScared', 'McQuarrel', 'McSkip'])
    assert.equal(CLIPS[n].role, 'background', n + ' is background only');
  for (const n of ['McSitGround', 'McCrouchLook', 'McMopeWalk', 'McWalkDark', 'McWalkMarch']) assert.equal(CLIPS[n].role, 'none', n + ' is not used');
  for (const c of all) if (c.role === 'talk') assert.ok(c.kind === 'idle' || c.kind === 'walk' || c.hands === 'gesture', c.name + ': a close clip is a plain idle, a plain walk or a gesture');
});

test('every clip has a measure, and the measured flags follow it', () => {
  assert.deepEqual(Object.keys(CLIPS).filter((n) => !MEASURE[n]), [], 'run: node tools/anims/mocap/measure.mjs (after importing every manifest)');
  for (const c of all) {
    const k = MEASURE[c.name];
    if (c.kind === 'act') assert.equal(needsOf(c.name).includes('cut'), k.reach > CUT_AT, `${c.name}: an action that gets more than ${CUT_AT} m from where it started needs cutting (reach ${k.reach} m)`);
    if (c.kind === 'idle') assert.ok(k.reach < CUT_AT, `${c.name}: an idle stays where it is`);
    if (c.pace) assert.ok(k.net > 0.3 && c.kind !== 'idle', `${c.name}: a paced clip is a walk or run that really moves`);
  }
  assert.ok(hipsYOf('McSitStand') && hipsYOf('McStairsUp') && hipsYOf('McPickUpBox') && hipsYOf('McFlinch'), 'a sit, stairs, a bend and a duck keep their hips height');
  assert.ok(!hipsYOf('McIdleNeutral') && !hipsYOf('McWalkNeutral') && !hipsYOf('McShrug') && !hipsYOf('McCry'), 'a plain stand, a plain walk and a shrug do not');
});

/* ---------- who someone is ---------- */
test('profileOf reads every shape of person the engine has, the same way', () => {
  const kendal = profileOf({ base: 'man_elder', scale: 1, props: [] }), kid = profileOf({ base: 'girl', scale: 0.8 }), suit = profileOf({ base: 'man_suit' }), woman = profileOf({ base: 'woman57', props: [{}] });
  assert.deepEqual([kendal.age, kendal.sex], ['old', 'm']); assert.deepEqual([kid.age, kid.sex], ['child', 'f']); assert.deepEqual([suit.age, suit.sex, suit.risks], ['adult', 'm', ['cuff']]);
  assert.equal(woman.hangs, true, 'a bag in the hand'); assert.equal(profileOf({ base: 'woman_elder' }).age, 'old'); assert.equal(profileOf({ base: 'galdy' }).risks[0], 'skirt');
  const amb = profileOf({ id: 'p1', base: 'boy', sex: 'm', kid: true, m: { scale: { y: 0.8 }, userData: { elder: false } } }), gest = profileOf({ sex: 'f', kid: false, old: true, seated: true, holds: true, uniform: true });
  assert.equal(amb.age, 'child'); assert.deepEqual([gest.age, gest.sex, gest.seated, gest.hangs, gest.traits.has('proud')], ['old', 'f', true, true, true]);
  const body = profileOf({ userData: { grips: [{ wrap: true, hangs: true, prop: 'basket' }], elder: true }, scale: { y: 1 } }); assert.equal(body.hangs, true); assert.equal(body.age, 'old'); assert.ok(body.have.has('prop:basket'), 'what a body holds is what the scene already has');
  assert.equal(profileOf({}).sex, null, 'unknown stays unknown: never guessed from a name (rule: no guessing)');
});

/* ---------- may it play ---------- */
const man = (o = {}) => profileOf({ base: 'man_shirt', ...o }), woman57 = (o = {}) => profileOf({ base: 'woman57', ...o }), elder = (o = {}) => profileOf({ base: 'man_elder', ...o }), kidP = (o = {}) => profileOf({ base: 'boy', scale: 0.8, ...o });
test('a close talk takes only close clips; the background takes both; a clip the game does not ship is never chosen', () => {
  const close = choose(man(), { role: 'talk', kind: 'idle', has: shipAll }), back = choose(man(), { role: 'background', kind: ['idle', 'walk'], has: shipAll });
  assert.ok(close.every((n) => CLIPS[n].role === 'talk') && close.includes('McIdleNeutral'));
  assert.ok(back.includes('McWalkNeutral') && !back.includes('McWalkDark') && !back.includes('McWalkMarch'), 'the rejected are never chosen');
  assert.deepEqual(choose(man(), { kind: 'walk', has: (n) => n === 'McWalkNeutral' }), ['McWalkNeutral']); assert.deepEqual(choose(man(), { kind: 'walk', has: () => false }), []);
  assert.equal(why('McCry', man(), { has: () => false }), 'the game does not ship it');
});
test('age, sex and traits: an old person gets the old clips first, a child the child clips, and nobody gets a clip made for someone else', () => {
  assert.equal(choose(elder(), { kind: 'walk', has: shipAll })[0], 'McWalkOld', 'the old walk comes first for the old');
  assert.ok(!choose(man(), { kind: 'walk', has: shipAll }).includes('McWalkOld'), 'a man in his prime does not shuffle');
  assert.ok(choose(kidP(), { kind: 'run', has: shipAll }).includes('McSkip') && !choose(man(), { kind: 'run', has: shipAll }).includes('McSkip'), 'a skip is a child\'s');
  assert.equal(why('McPickUpLady', man(), { has: shipAll, have: ['prop:box'], cut: true }), 'not for a man'); assert.equal(why('McPickUpLady', woman57(), { has: shipAll, have: ['prop:box'], cut: true }), '');
  assert.equal(why('McIdleHeavy', man(), { has: shipAll }), 'for heavy people only'); assert.equal(why('McIdleHeavy', man({ build: 'heavy' }), { has: shipAll }), '');
  assert.equal(why('McIdleProud', man(), { has: shipAll }), 'for proud people only'); assert.equal(why('McIdleProud', man({ uniform: true }), { has: shipAll }), '');
  assert.equal(why('McIdleHandsBack', kidP(), { has: shipAll }), 'not for child', 'an elder\'s stroll is not a child\'s');
});
test('hands: a hand that holds a case or a basket never plays a gesture, and a person with a stick plays the stick clips', () => {
  const bag = woman57({ props: [{}] });
  for (const n of NAMES.gestures) assert.notEqual(why(n, bag, { has: shipAll, have: ['prop:box'], cut: true }), '', n + ' waves the hands: not with a bag in one');
  assert.equal(why('McWalkNeutral', bag, { has: shipAll }), '', 'a plain walk is fine');
  assert.equal(why('McWalkStickL', elder(), { has: shipAll }), 'needs prop:cane', 'the stick is a prop the game adds');
  assert.equal(why('McWalkStickL', elder({ holding: ['cane'] }), { has: shipAll }), '', 'a person who has the cane plays it');
  assert.equal(why('McWalkAkimbo', elder({ holding: ['cane'] }), { has: shipAll }), 'a hand is full', 'hands on the hips with a stick in one');
});
test('needs: a seat, stairs, a prop, a partner and pockets must be in the scene; a take that walks and acts needs cutting', () => {
  assert.equal(why('McSitStand', man(), { has: shipAll }), 'needs seat'); assert.equal(why('McSitStand', man(), { has: shipAll, have: ['seat'] }), '');
  assert.equal(why('McStairsUp2', man(), { has: shipAll, have: ['stairs'] }), 'needs cut', 'stairs alone are not enough: the take walks up to them');
  assert.equal(why('McStairsUp2', man(), { has: shipAll, have: ['stairs'], cut: true }), '', 'with the cut piece (or the engine moving the body) it plays');
  assert.equal(why('McDig', man(), { has: shipAll }), 'needs prop:spade'); assert.equal(why('McHandshake', man(), { has: shipAll, role: 'talk' }), 'needs partner');
  assert.equal(why('McIdlePockets', man(), { has: shipAll }), 'needs pockets', 'no body has pocket geometry yet: held back (docs/MOCAP_LOCOMOTION.md, batch 3)');
});
test('scene and rule 4: a sad scene gets no lively clip; fear, a quarrel, grief and hurt are never played by chance; a hat is not worn against a bowed head', () => {
  assert.ok(!choose(man(), { scene: 'sad', kind: ['walk', 'run', 'act'], has: shipAll, have: ['prop:spade'] }).some((n) => ['McWalkHappy', 'McSkip', 'McJump', 'McLaugh', 'McLaugh2', 'McWaveHello'].includes(n)), 'nothing lively in a sad scene');
  assert.ok(choose(woman57(), { scene: 'sad', kind: 'idle', has: shipAll }).includes('McIdleSad') && !choose(woman57(), { scene: 'lively', kind: 'idle', has: shipAll }).includes('McIdleSad'), 'the sad idle is for sad scenes only');
  for (const n of ['McScared', 'McQuarrel', 'McFlinch', 'McCry', 'McWalkLimpL']) assert.match(why(n, man(), { has: shipAll, scene: 'sad', have: ['startle'], cut: true }), /sensitive/, n + ' needs the game to allow it');
  assert.equal(why('McCry', woman57(), { has: shipAll, scene: 'sad', allow: ['grief'] }), '');
  assert.equal(why('McCry', woman57({ hat: true }), { has: shipAll, scene: 'sad', allow: ['grief'] }), 'a hat is in the way');
  assert.ok(!all.some((c) => c.sensitive && !c.sensitive.length), 'sensitive is a word');
});
test('the cloth measure: a clip that sends the hands more than the limit into this body\'s cloth is left out for that body only', () => {
  const galdy = profileOf({ base: 'galdy' }), work = profileOf({ base: 'man_work' });
  assert.match(why('McDuckUnder', galdy, { has: shipAll, have: ['low'], cut: true }), /5\.8 cm into galdy/); assert.equal(why('McDuckUnder', work, { has: shipAll, have: ['low'], cut: true }), '');
  assert.match(why('McCry', work, { has: shipAll, allow: ['grief'], scene: 'sad' }), /6 cm into man_work/);
  assert.ok(TOLERANCE.talk < TOLERANCE.background, 'a close clip is held to the tighter limit');
});
test('the order is the same everywhere: soft tags rank, ties go by name, and a pick never repeats the last clip when there is a choice', () => {
  const a = choose(man(), { kind: 'walk', has: shipAll }), b = choose(man(), { kind: 'walk', has: shipAll }); assert.deepEqual(a, b);
  const lively = choose(man(), { kind: 'walk', energy: 'lively', has: shipAll }); assert.ok(CLIPS[lively[0]].energy === 'lively', 'energy ranks');
  assert.equal(pickOne(['a'], 'a', () => 0), 'a'); for (let i = 0; i < 20; i++) assert.notEqual(pickOne(['a', 'b'], 'a', () => i / 20), 'a');
  assert.equal(pickOne([], null), null);
});

/* ---------- the name lists engine/anim.js adds to its own ---------- */
test('engine/anim.js knows every registry clip by the lists the registry builds', () => {
  for (const n of NAMES.walks) assert.ok(WALKS.test(n), n + ' is in WALKS: paced to the ground'); for (const n of NAMES.runs) assert.ok(RUNS.test(n) && STRIDE.test(n), n + ' is a run');
  for (const n of NAMES.hipsY) assert.ok(HIPS_Y.test(n), n + ' keeps its hips height'); for (const n of NAMES.gestures) assert.ok(HAND_TALK.test(n), n + ' waves the hands');
  for (const c of all) { if (!c.pace) assert.ok(!WALKS.test(c.name), c.name + ' is not a walk'); assert.equal(isSeated(c.name), c.posture === 'seated', c.name + ': only a seated clip locks to a seat'); }
  for (const n of ['Walk', 'WalkM', 'Run', 'CarryBagWalk']) assert.ok(WALKS.test(n), 'the old walks are still walks'); for (const n of ['Sit', 'SitIdle', 'Kneel', 'Duck', 'TalkM3']) assert.ok(HIPS_Y.test(n), 'the old low clips still keep their hips');
  assert.ok(SEATED.test('SitIdle') && SEATED.test('TalkM3') && !SEATED.test('TalkM1'), 'the seat lock is as it was'); assert.ok(HAND_TALK.test('Wave') && HAND_TALK.test('TalkM1') && !HAND_TALK.test('Idle'), 'and so is HAND_TALK');
  assert.ok(!WALKS.test('McIdleOld') && !HAND_TALK.test('McIdleOld') && !HIPS_Y.test('McWalkNeutral'), 'a name only matches what it is');
});

/* ---------- gestures read the registry ---------- */
const GROUP = new Set(['Talk1', 'Talk2', 'Talk3', 'TalkM1', 'TalkM2', 'Shrug', 'Nod', 'Wave', 'Greet']);
test('a dialogue gesture offers the shipped motion capture clips first, only on the person\'s own side and mood, and never when the game ships none', () => {
  const ship = (extra = []) => { const s = new Set([...GROUP, ...extra]); return (c) => s.has(c); };
  const none = chooseGesture({}, { say: 'Where?' }, { has: ship(), rnd: () => 0, registry: true }); assert.equal(none.speak, 'Shrug', 'no mocap shipped: the Mixamo shrug, as before');
  const some = chooseGesture({}, { say: 'Where?' }, { has: ship(['McShrug']), rnd: () => 0, registry: true }); assert.equal(some.speak, 'McShrug', 'shipped: the mocap shrug comes first');
  assert.equal(chooseGesture({}, { say: 'Where?' }, { has: ship(['McShrug']), rnd: () => 0 }).speak, 'Shrug', 'a direct call that does not ask for the registry gets what it always did');
  assert.equal(chooseGesture({}, { say: 'Hello.' }, { has: ship(['McWaveHello', 'McExplain']), rnd: () => 0, registry: true }).speak, 'McWaveHello', 'a greeting waves hello');
  assert.notEqual(chooseGesture({}, { say: 'x', mood: 'greet' }, { has: ship(['McExplain']), rnd: () => 0, registry: true }).speak, 'McExplain', 'an explanation is not a greeting');
  assert.notEqual(chooseGesture({ holds: true }, { say: 'Hello.' }, { has: ship(['McWaveHello']), rnd: () => 0, registry: true }).speak, 'McWaveHello', 'a hand that holds a bag does not wave');
  assert.notEqual(chooseGesture({ seated: true }, { say: 'Hello.' }, { has: ship(['McWaveHello', 'SitTalk']), rnd: () => 0, registry: true }).speak, 'McWaveHello', 'a seated person stays seated');
  assert.notEqual(chooseGesture({}, { say: 'x', mood: 'greet' }, { has: ship(['McWaveHello']), rnd: () => 0, registry: true, scene: 'sad' }).speak, 'McWaveHello', 'no wave in a sad scene');
  assert.equal(chooseGesture({}, { say: 'x', mood: 'question' }, { listener: {}, has: ship(['McShrug']), rnd: () => 0, registry: true }).listen, 'McShrug', 'a shrug is also a listener\'s reaction');
  assert.equal(chooseGesture({ silent: true }, { say: 'x' }, { has: ship(['McShrug']), registry: true }).speak, null, 'Nanny never speaks');
  for (const m of MOODS) { const g = chooseGesture({}, { say: 'x', mood: m }, { has: shipAll, rnd: () => 0, registry: true }); for (const c of [g.speak, g.listen].filter(Boolean)) assert.ok(!CLIPS[c] || CLIPS[c].role === 'talk', `${m}: ${c} is a close clip`); }
  assert.ok(GESTURES.greet.speak.length, 'the table is as it was');
});

test('personal: a crowd walk is calm, needs nothing, has no hands on hips, and is the same for the same person', async () => {
  const { personal, profileOf } = await import('../engine/profile.js');
  const p = profileOf({ id: 'x', old: false, sex: 'm' }, { role: 'background', scene: 'lively' });
  const a = personal(p, 'walk', { scene: 'lively' }, 7), b = personal(p, 'walk', { scene: 'lively' }, 7);
  assert.equal(a, b); assert.ok(/^McWalk/.test(a), a); assert.ok(!/Akimbo|Happy|Limp/.test(a), a);
  const i = personal(p, 'idle', { scene: 'calm' }, 3); assert.ok(/^McIdle/.test(i) && !/Akimbo/.test(i), i);
});
