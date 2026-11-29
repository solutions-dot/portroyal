/* engine/face.js and its use in the dialogue model (docs/TALKING_FACES.md): the speaker's lips take the shape of each sound of their recording, the look
   of the line's mood comes and goes on speaker and listener, faces blink and glance, and every mouth is shut when nobody's recording plays. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFaces, readTrack, soundAt, mouthAt, faceIssues, SHAPES, VISEMES, LOOKS } from '../engine/face.js';
import { createDialogueCast, MOODS } from '../engine/gesture.js';
import fs from 'node:fs';

const mesh = (names, extra = {}) => ({ morphTargetDictionary: Object.fromEntries(names.map((n, i) => [n, i])), morphTargetInfluences: names.map(() => 0), visible: true, ...extra });
const person = (silent) => { const face = mesh(SHAPES, { name: 'Face' }), teeth = mesh(SHAPES, { name: 'Teeth', material: { name: 'Teeth' }, visible: false }), eyes = mesh(['LookX', 'LookY'], { name: 'Eyes' });
  const body = { userData: { silent, anim: { get: () => ({}), play() {}, rest() {} } }, scale: { y: 1 }, traverse: (f) => [face, teeth, eyes].forEach(f) };
  return { body, face, teeth, eyes, w: (k) => face.morphTargetInfluences[SHAPES.indexOf(k)] }; };
const seeded = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const run = (F, s, step) => { for (let i = 0; i < Math.round(s * 60); i++) { if (step) step(1 / 60); F.tick(1 / 60); } };

test('the standard shapes are the ones the face tool puts on a body, in its order', () => {
  const std = JSON.parse(fs.readFileSync(new URL('../tools/people/face-shapes.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(std.shapes), SHAPES);
  for (const v of Object.values(VISEMES)) for (const k of Object.keys(v)) assert.ok(SHAPES.includes(k), 'a mouth shape the bodies do not have: ' + k);
  for (const m of MOODS) { assert.ok(LOOKS[m], 'no look for the mood ' + m); for (const side of ['speak', 'listen']) for (const k of Object.keys(LOOKS[m][side])) assert.ok(SHAPES.includes(k), k); }
});

test('a lip track: each sound in its time, the lips shut on m, b and p right up to the next sound', () => {
  const tr = readTrack('X0P10A22U50X80'); assert.deepEqual(tr, [[0, 'X'], [0.1, 'P'], [0.22, 'A'], [0.5, 'U'], [0.8, 'X']]);
  assert.equal(soundAt(tr, 0.05).code, 'X'); assert.equal(soundAt(tr, 0.15).code, 'P'); assert.equal(soundAt(tr, 0.3).code, 'A'); assert.equal(soundAt(tr, 2).code, 'X');
  const p = mouthAt(tr, 0.215); assert.ok(p.Press > 0.9 && p.JawOpen === 0, 'still shut five thousandths before the vowel');
  const a = mouthAt(tr, 0.35); assert.ok(a.JawOpen > 0.85 && a.Press === 0);
  const u = mouthAt(tr, 0.6); assert.ok(u.Round > 0.9);
  const lean = mouthAt(tr, 0.49); assert.ok(lean.Round > 0.1 && lean.JawOpen < 0.92, 'a vowel leans into the next sound at its end');
});

test('the speaker mouths the sounds of their recording; nobody else moves; it shuts when the clip ends', () => {
  let t = -1, loud = 0.5; const voice = { playing: () => (t >= 0 && t < 0.85 ? { file: 'voices/gran-01.mp3', t, dur: 0.85 } : null), level: () => (t >= 0 && t < 0.85 ? loud : 0) };
  const F = createFaces({ voice, lips: { 'gran-01.mp3': 'X0P10A22U50X80' }, raf: null, rnd: seeded() }), a = person(), b = person();
  F.speak(a.body, { mood: 'calm' }); F.listen(b.body, { mood: 'calm' }); t = 0; const seen = { press: 0, jaw: 0, round: 0, other: 0 };
  run(F, 0.85, (dt) => { t += dt; seen.press = Math.max(seen.press, a.w('Press')); seen.jaw = Math.max(seen.jaw, a.w('JawOpen')); seen.round = Math.max(seen.round, a.w('Round')); seen.other = Math.max(seen.other, b.w('JawOpen'), b.w('Press'), b.w('Round')); });
  assert.ok(seen.press > 0.7, 'the lips shut on the p: ' + seen.press); assert.ok(seen.jaw > 0.6, 'the mouth opens on the ah: ' + seen.jaw); assert.ok(seen.round > 0.7, 'the lips round on the oo: ' + seen.round);
  assert.equal(seen.other, 0, 'the listener\'s mouth never moves');
  t = 5; run(F, 0.5); for (const k of ['JawOpen', 'Press', 'Round', 'Wide', 'Part', 'LipUp']) assert.ok(a.w(k) < 0.01, 'shut after the clip: ' + k);
  assert.equal(a.teeth.visible, false, 'the teeth are not drawn in a shut mouth');
});

test('the teeth are drawn only while the mouth is open', () => {
  let on = true; const F = createFaces({ voice: { playing: () => (on ? { file: 'a.mp3', t: 0.3, dur: 1 } : null), level: () => (on ? 0.5 : 0) }, lips: { 'a.mp3': 'A0X90' }, raf: null, rnd: seeded() }), a = person();
  F.speak(a.body); run(F, 0.3); assert.equal(a.teeth.visible, true); on = false; run(F, 0.6); assert.equal(a.teeth.visible, false);
});

test('a clip with no lip track opens the mouth with the loudness of the voice; no clip, no movement', () => {
  let loud = 0.8, on = true; const F = createFaces({ voice: { playing: () => (on ? { file: 'x.mp3', t: 0.2, dur: 1 } : null), level: () => loud }, lips: {}, raf: null, rnd: seeded() }), a = person();
  F.speak(a.body); run(F, 0.4); assert.ok(a.w('JawOpen') > 0.4, 'open with the voice: ' + a.w('JawOpen'));
  loud = 0; run(F, 0.5); assert.ok(a.w('JawOpen') < 0.01, 'a pause shuts it');
  loud = 0.9; on = false; run(F, 0.5); assert.ok(a.w('JawOpen') < 0.01, 'nothing playing (no recording, sound off, blocked audio): shut, however loud the room');
});

test('someone who never speaks (Nanny) never moves their mouth, but still blinks', () => {
  const F = createFaces({ voice: { playing: () => ({ file: 'a.mp3', t: 0.3, dur: 1 }), level: () => 0.9 }, lips: { 'a.mp3': 'A0X90' }, raf: null, rnd: seeded() }), n = person(true);
  F.speak(n.body, { mood: 'calm' }); let mouth = 0, blink = 0; run(F, 8, () => { mouth = Math.max(mouth, n.w('JawOpen'), n.w('Part')); blink = Math.max(blink, n.w('Blink')); });
  assert.equal(mouth, 0); assert.ok(blink > 0.9, 'she blinks');
});

test('the look of the mood comes on speaker and listener and goes when the line is over; no bright smile in a sad scene', () => {
  const F = createFaces({ voice: { playing: () => null, level: () => 0 }, raf: null, rnd: seeded() }), a = person(), b = person();
  F.speak(a.body, { mood: 'happy' }); F.listen(b.body, { mood: 'happy' }); run(F, 1.5);
  assert.ok(a.w('Smile') > 0.5 && a.w('Squint') > 0.15, 'the speaker smiles with the eyes too'); assert.ok(b.w('Smile') > 0.3 && b.w('Smile') < a.w('Smile'), 'the listener smiles back, more quietly');
  F.quiet(); run(F, 5); assert.ok(a.w('Smile') < 0.03 && b.w('Smile') < 0.03, 'and lets it go');
  F.speak(a.body, { mood: 'angry' }); run(F, 1.5); assert.ok(a.w('BrowDown') > 0.7); F.speak(a.body, { mood: 'afraid' }); run(F, 1.5); assert.ok(a.w('EyesWide') > 0.6 && a.w('BrowDown') < 0.1);
  F.speak(a.body, { mood: 'sad' }); run(F, 1.5); assert.ok(a.w('BrowSad') > 0.6 && a.w('Frown') > 0.3);
  F.speak(a.body, { mood: 'happy', scene: 'sad' }); run(F, 1.5); assert.ok(a.w('Smile') <= 0.11, 'a sad scene: ' + a.w('Smile'));
});

test('faces blink and the eyes move: nobody stares; a blink opens again', () => {
  const F = createFaces({ voice: { playing: () => null, level: () => 0 }, raf: null, rnd: seeded() }), a = person();
  F.listen(a.body, { mood: 'calm' }); let shut = 0, blinks = 0, was = false; const looks = new Set();
  run(F, 20, () => { const b = a.w('Blink'); shut = Math.max(shut, b); if (b > 0.8 && !was) blinks++; was = b > 0.8; looks.add(a.eyes.morphTargetInfluences[0].toFixed(2)); });
  assert.ok(shut > 0.95, 'the lids close fully'); assert.ok(blinks >= 3 && blinks <= 10, 'a few blinks in twenty seconds: ' + blinks); assert.ok(looks.size > 5, 'the eyes glance about');
  assert.ok(Math.abs(a.eyes.morphTargetInfluences[0]) <= 1 && Math.abs(a.eyes.morphTargetInfluences[1]) <= 1);
});

test('after the talk the face settles and is left exactly at rest', () => {
  const F = createFaces({ voice: { playing: () => null, level: () => 0 }, raf: null, rnd: seeded() }), a = person();
  F.speak(a.body, { mood: 'happy' }); run(F, 2); F.stop(); run(F, 12);
  assert.ok(a.face.morphTargetInfluences.every((v) => v === 0), 'every shape back to 0'); assert.ok(a.eyes.morphTargetInfluences.every((v) => v === 0)); assert.equal(F.state(a.body), null, 'asleep');
});

test('in the dialogue model: their own line moves their lips; the player\'s line, a told line and the end of the talk shut them; the look follows the line', () => {
  let lv = 0.6; const DC = createDialogueCast({ level: () => lv, raf: null, now: () => 0, rnd: seeded(), lips: {} }), p = person();
  /* (in a test there is no audio: the cast is given a loudness, and with no clip playing the loudness alone must not move a mouth) */
  DC.line({ who: 'Gran', text: 'Come here, child.' }, { body: p.body }); run(DC.faces, 0.5); assert.equal(p.w('JawOpen'), 0, 'no recording playing: shut');
  assert.equal(DC.faces.speaking(), p.body, 'she is the one speaking');
  DC.line({ who: 'You', text: 'Yes?' }, { body: p.body, isMe: true }); assert.equal(DC.faces.speaking(), null, 'the player speaks: nobody\'s lips move'); assert.equal(DC.faces.state(p.body).role, 'listen');
  DC.line({ who: 'Gran', text: 'Ha! You made it!', mood: 'happy' }, { body: p.body }); run(DC.faces, 1.5); assert.ok(p.w('Smile') > 0.4, 'a happy line smiles');
  DC.line({ who: '', text: 'The rain stops.' }, { body: p.body }); assert.equal(DC.faces.speaking(), null, 'a told line'); run(DC.faces, 4); assert.ok(p.w('Smile') < 0.05);
  DC.line({ who: 'Gran', text: 'No, child.' }, { body: p.body }); assert.equal(DC.faces.state(p.body).mood, 'no', 'the mood read from the words reaches the face');
  DC.end(); assert.equal(DC.faces.speaking(), null); run(DC.faces, 12); assert.ok(p.face.morphTargetInfluences.every((v) => v === 0), 'the talk ends: the face is at rest');
});

test('the face audit: a floating head, a mouth open in silence, teeth in a shut mouth, a speaker with no face', () => {
  const a = person(); const shirt = { isMesh: true, visible: true, layers: { mask: 1 } }; const body = { ...a.body, traverse: (f) => [a.face, a.teeth, a.eyes, shirt].forEach(f) };
  assert.deepEqual(faceIssues(body, { speaking: true }), []);
  shirt.layers.mask = 0; assert.match(faceIssues(body).join(), /floating head/); shirt.layers.mask = 1;
  a.face.morphTargetInfluences[SHAPES.indexOf('JawOpen')] = 0.5; assert.match(faceIssues(body).join(), /mouth is open/); assert.deepEqual(faceIssues(body, { speaking: true }), []);
  a.face.morphTargetInfluences.fill(0); a.teeth.visible = true; assert.match(faceIssues(body).join(), /teeth are drawn/);
  const bare = { traverse: (f) => f({ isMesh: true, visible: true, layers: { mask: 1 } }) }; assert.match(faceIssues(bare, { speaking: true }).join(), /no face/);
});
