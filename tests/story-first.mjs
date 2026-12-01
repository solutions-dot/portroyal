/* the story-first engine pieces (docs/STANDARD.md, "Story first"; docs/plans/story_first_plan.md, Phase 1) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTime, judge, trimQuiz, scoreLine, QUIZ_MAX, replyClips, quizLines, sortItems, orderItems } from '../engine/quiz.js';
import { yawTo, angleDiff, easeAngle, talkAim, createTalkCam, speakerHead } from '../engine/talk-cam.js';
import { recapItems, RECAP_MAX } from '../engine/recap.js';
import { bannerWanted, BANNER_MS, BUSY_IDS } from '../engine/hud.js';

const item = { q: 'Which storm came first?', opts: [{ t: 'Gilbert', say: 'Gilbert was in 1988.' }, { t: 'The 1780 storm', ok: true }, { t: 'Melissa' }], why: 'The 1780 storm came first.' };

test('quiz: a wrong pick names the right answer and says why; a right pick says why', () => {
  const w = judge(item, 0); assert.equal(w.ok, false); assert.equal(w.right, 1); assert.match(w.line, /Gilbert was in 1988\. The 1780 storm came first\./);
  const w2 = judge(item, 2); assert.match(w2.line, /^Not that one\. The 1780 storm came first\.$/);
  const noWhy = { ...item, why: undefined }; assert.match(judge(noWhy, 2).line, /The answer is: The 1780 storm\./, 'with no why, the line still names the right answer');
  const r = judge(item, 1); assert.equal(r.ok, true); assert.equal(r.line, 'Correct. The 1780 storm came first.');
});

test('quiz: every reply is read as two clips, its opening then the line; quizLines lists all a quiz can say', () => {
  assert.deepEqual(replyClips(item, 1), ['Correct.', 'The 1780 storm came first.']);
  assert.deepEqual(replyClips(item, 0), ['Gilbert was in 1988.', 'The 1780 storm came first.']);
  assert.deepEqual(replyClips(item, 2), ['Not that one.', 'The 1780 storm came first.']);
  const kit = { q: 'Which goes in the kit?', opts: [{ t: 'A torch', ok: true, say: 'Yes! A torch works when the power is off.' }, { t: 'A TV', say: 'Not quite. A TV needs power.' }] };
  assert.deepEqual(replyClips(kit, 0), ['Correct.', 'A torch works when the power is off.'], 'the reason can sit on the right option; a leading Yes! is not said twice');
  assert.deepEqual(replyClips(kit, 1), ['Not quite. A TV needs power.', 'A torch works when the power is off.']);
  const L = quizLines([item]); for (const t of ['Which storm came first?', 'Correct.', 'Not that one.', 'Gilbert was in 1988.', 'The 1780 storm came first.', 'You got all 1. Well done!', 'You got 0 of 1. Well done for trying!']) assert.ok(L.includes(t), t);
});

test('quiz: the shared builders make sorting and ordering quizzes', () => {
  const s = sortItems({ prompt: 'Saw or heard?', bins: [['saw', 'I saw it'], ['heard', 'I heard it']], cards: [['Water', 'saw', 'You saw it.'], ['A rumour', 'heard', 'You heard it.']], pick: [1] });
  assert.equal(s.length, 1); assert.equal(s[0].q, 'A rumour'); assert.equal(s[0].opts.findIndex((o) => o.ok), 1); assert.equal(s[0].why, 'You heard it.');
  const steps = [1, 2, 3, 4, 5].map((n) => ({ year: String(1900 + n), text: 'Step ' + n }));
  const o = orderItems(steps); assert.equal(o.length, 3); assert.equal(o[0].q, 'What came first?'); for (const [i, it] of o.entries()) assert.equal(it.opts.find((x) => x.ok).t, 'Step ' + (i + 1));
});

test('quiz: 3 or 4 questions at most, a reading pause long enough for a young reader, a kind score line', () => {
  assert.equal(QUIZ_MAX, 4); assert.equal(trimQuiz([1, 2, 3, 4, 5, 6]).length, 4); assert.equal(trimQuiz([1, 2, 3, 4, 5, 6], 3).length, 3);
  assert.ok(readTime('Yes!') >= 2200, 'never shorter than 2.2 s'); assert.ok(readTime('one two three four five six seven eight nine ten eleven twelve') > readTime('Yes!'));
  assert.ok(readTime('word '.repeat(200)) <= 6500, 'never longer than 6.5 s');
  assert.equal(scoreLine(4, 4), 'You got all 4. Well done!'); assert.match(scoreLine(2, 4), /You got 2 of 4\. Well done for trying!/);
});

test('talk camera: turns the short way to the speaker and aims a little below the head', () => {
  assert.ok(Math.abs(yawTo(0, 0, 0, -5)) < 1e-9, 'straight ahead (-z) is yaw 0');
  assert.ok(Math.abs(yawTo(0, 0, -5, 0) - Math.PI / 2) < 1e-9, 'to the left (-x) is +90 degrees');
  assert.ok(Math.abs(angleDiff(3.0, -3.0) - (2 * Math.PI - 6)) < 1e-9, 'across the back, the short way');
  assert.ok(Math.abs(easeAngle(3.0, -3.0, 1) - (3.0 + 2 * Math.PI - 6)) < 1e-9);
  const a = talkAim({ x: 0, y: 1.32, z: 0 }, { x: 0, y: 1.6, z: -2 });
  assert.ok(Math.abs(a.yaw) < 1e-9); assert.ok(a.pitch < Math.atan2(0.28, 2) - 0.1, 'aimed at the upper chest, well below the head, so the hands show above the dialogue box');
  const T2 = createTalkCam(), hd = { x: 0, y: 1.5, z: -1.4 }; T2.eye(1.6, null, 0.016); T2.begin(); for (let i = 0; i < 90; i++) T2.eye(1.6, hd, 1 / 60);
  assert.ok(Math.abs(T2.eye(1.6, hd, 1 / 60) - (1.5 - 0.14)) < 0.02, 'during a talk the camera comes down to just below the speaker\'s eyes');
  const model = { isObject3D: true, position: { x: 2, y: 0.5, z: -3 }, scale: { y: 1 } }, mh = speakerHead(model);
  assert.ok(mh && mh.x === 2 && Math.abs(mh.y - (0.5 + 1.62 * 0.93)) < 1e-9, 'a model passed directly (Port Royal) gives its head');
  T2.end(); const y1 = T2.eye(1.6, null, 1 / 60); let y = y1; for (let i = 0; i < 60; i++) y = T2.eye(1.6, null, 1 / 60);
  assert.ok(y - y1 < 0.17 && y < 1.6 - 0.02, 'after it, the way back up is slow: still on its way after a second');
  for (let i = 0; i < 240; i++) y = T2.eye(1.6, null, 1 / 60); assert.ok(Math.abs(y - 1.6) < 0.01, 'and back at standing height within a few seconds');
  assert.equal(talkAim({ x: 0, z: 0 }, { x: 1, z: 1 }).pitch, null, 'no heights: pitch is left alone');
});

test('talk camera: eases in, stops when the player drags to look, and does nothing when not talking', () => {
  const T = createTalkCam(), s = { yaw: Math.PI / 2, pitch: 0 }, eye = { x: 0, y: 1.3, z: 0 }, head = { x: 0, y: 1.6, z: -3 };
  assert.equal(T.step(s, eye, head, 0.016), false, 'not talking'); assert.equal(s.yaw, Math.PI / 2);
  T.begin(); for (let i = 0; i < 120; i++) T.step(s, eye, head, 1 / 60); assert.ok(Math.abs(s.yaw) < 0.02, 'turned to face the speaker in two seconds');
  s.yaw = 1; T.cancel(); T.step(s, eye, head, 0.1); assert.equal(s.yaw, 1, 'the player looked away: leave the view alone');
  T.end(); T.begin(); T.step(s, eye, head, 0.1); assert.ok(s.yaw < 1, 'a new talk turns again');
});

test('recap: three items at most, the ones whose pages the player has', () => {
  const items = [{ icon: 'A', label: 'a', page: 'p1' }, { label: 'b', page: 'p2' }, { label: 'c', page: 'p3' }, { label: 'd', page: 'p4' }, { label: 'no page' }];
  assert.equal(RECAP_MAX, 3); assert.deepEqual(recapItems(items).map((i) => i.page), ['p1', 'p2', 'p3']);
  assert.deepEqual(recapItems(items, ['p2', 'p4']).map((i) => i.page), ['p2', 'p4']);
  assert.deepEqual(recapItems(items, ['zzz']).map((i) => i.page), ['p1', 'p2', 'p3'], 'none unlocked: show the game\'s three');
});

test('goal banner: new words only, never empty, waits for every modal the games use', () => {
  assert.equal(bannerWanted('Plant three yams.', ''), true); assert.equal(bannerWanted('Plant three yams.', 'Plant three yams.'), false);
  assert.equal(bannerWanted('Talk to Gran: 1 of 2.', 'Talk to Gran: 0 of 2.'), false);
  assert.equal(bannerWanted('Carry the bucket (1 of 3 jobs)', 'Fill the drum (0 of 3 jobs)'), true);
  assert.equal(bannerWanted('Well done! Chapter 2 is finished.', 'Talk to Gran.'), false);
  assert.equal(bannerWanted('   ', ''), false); assert.ok(BANNER_MS >= 2500 && BANNER_MS <= 4000);
  for (const id of ['title', 'card', 'dialogue', 'journal', 'chapters', 'quizpanel']) assert.ok(BUSY_IDS.includes(id), id);
});

test('talk camera: a head from a person, and nothing from a voice with no body', () => {
  const h = speakerHead({ m: { position: { x: 1, y: 0.2, z: -2 }, scale: { y: 1 } }, h: 1.5 }); assert.deepEqual([h.x, +h.y.toFixed(3), h.z], [1, +(0.2 + 1.5 * 0.93).toFixed(3), -2]);
  assert.equal(speakerHead({ who: 'The radio' }), null); assert.equal(speakerHead(null), null);
  const T = createTalkCam(), s = { yaw: 0.5, pitch: 0 }; T.begin(); T.step(s, { x: 0, y: 1.3, z: 0 }, speakerHead({ who: 'radio' }), 0.1); assert.equal(s.yaw, 0.5);
});
