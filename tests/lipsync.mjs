/* tools/audio/sounds.mjs and tools/audio/lipsync.mjs (docs/TALKING_FACES.md): words to mouth shapes, the shapes laid along a recording, and every game's
   recorded character lines having a lip track. Run with npm test. (No audio is decoded here: the laying-out is tested on a clip described by hand.) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { soundsOf, wordUnits, numberWords } from '../tools/audio/sounds.mjs';
import { align, alignAnchored, toTrack, linesOf } from '../tools/audio/liptrack.mjs';
import { readTrack, VISEMES } from '../engine/face.js';

const codes = (w) => wordUnits(w).map((u) => u.code).join('');
test('spelling to mouth shapes: the lips shut on m, b and p, teeth on f and v, round on oo and w', () => {
  assert.equal(codes('mother'), 'PETR'); assert.equal(codes('people'), 'PIPED'); assert.equal(codes('boats'), 'PODS'); assert.equal(codes('wharf'), 'UARF');
  assert.equal(codes('ship'), 'CIP'); assert.equal(codes('the'), 'TE'); assert.equal(codes('food'), 'FUD'); assert.equal(codes('lamb'), 'DEP', 'a silent b is not a second closing');
  assert.equal(codes('night'), 'DAID', 'gh is silent'); assert.equal(codes('walked'), 'UOKD'); assert.equal(codes('Jamaica'), 'CEPEIKE');
  for (const w of ['a', 'I', 'rhythm', 'hm', 'Xaymaca', 'earthquake', "mother's"]) { const u = wordUnits(w); assert.ok(u.length && u.some((x) => x.kind === 'v'), 'every word has a voiced sound: ' + w); for (const x of u) assert.ok(VISEMES[x.code], 'a shape the face has: ' + x.code); }
});
test('numbers are read as the voice says them', () => {
  assert.equal(numberWords(1692), 'sixteen ninety two'); assert.equal(numberWords(1904), 'nineteen oh four'); assert.equal(numberWords(1900), 'nineteen hundred'); assert.equal(numberWords(2010), 'twenty ten'); assert.equal(numberWords(250), 'two hundred and fifty'); assert.equal(numberWords(7), 'seven');
  assert.deepEqual(soundsOf('In 1692, at noon.').map((w) => w.word), ['In', 'sixteen', 'ninety', 'two', 'at', 'noon']);
  assert.equal(soundsOf('Good day, Lewis. Come.')[1].pause, true, 'a comma is a likely breath'); assert.equal(soundsOf('Good day, Lewis. Come.')[0].pause, false);
});

/* a clip described by hand, in hundredths of a second: [length, loudness, hiss] */
const clip = (parts) => { const e = [], h = []; for (const [n, le, hi] of parts) for (let i = 0; i < n; i++) { e.push(le); h.push(hi); } return { n: e.length, e: Float32Array.from(e), h: Float32Array.from(h) }; };
test('the sounds are laid where the clip looks like them: words between the pauses, the hiss on the s, the closure on the b', () => {
  /* "See. A bee."  silence, s (hiss), ee, a pause, a, the closure of b, ee, silence */
  const feat = clip([[10, 0, 0], [12, 0.6, 0.9], [20, 0.95, 0.05], [30, 0, 0], [10, 0.9, 0.05], [7, 0.1, 0], [22, 0.95, 0.05], [15, 0, 0]]), segs = align(feat, soundsOf('See. A bee.'));
  assert.ok(segs, 'it fits'); const at = (code, nth = 0) => segs.filter((s) => s.code === code && s.kind !== 'x')[nth];
  assert.ok(Math.abs(at('S').a - 10) <= 2 && Math.abs(at('S').b - 22) <= 3, 'the s on the hiss: ' + JSON.stringify(at('S')));
  assert.ok(Math.abs(at('P').a - 82) <= 3 && Math.abs(at('P').b - 89) <= 3, 'the b on the dip: ' + JSON.stringify(at('P')));
  const pause = segs.find((s) => s.kind === 'x' && s.a > 30 && s.a < 60); assert.ok(pause && pause.b - pause.a >= 24, 'the pause between the sentences is kept as silence');
  const tr = toTrack(segs, feat.n), list = readTrack(tr); assert.match(tr, /^X0([A-Z]\d+)+$/, tr); assert.equal(list[list.length - 1][1], 'X', 'the mouth is shut at the end');
  for (let i = 1; i < list.length; i++) assert.ok(list[i][0] > list[i - 1][0], 'times go forward');
  const p = list.findIndex((x) => x[1] === 'P'); assert.ok(list[p + 1][0] - list[p][0] >= 0.069, 'a closed sound is held long enough to be seen');
});
test('far too many words for a clip is reported, not forced', () => {
  assert.equal(align(clip([[20, 0.9, 0]]), soundsOf('This is a very long line that could never be said in a fifth of a second.')), null);
});
test('every game: each recorded character line has a lip track, and no track is left for a clip that is gone', () => {
  for (const game of fs.readdirSync('games')) { const dir = `games/${game}/site/voices`; if (game.startsWith('_') || !fs.existsSync(dir)) continue; const lines = linesOf(game); if (!lines.length) continue;
    assert.ok(fs.existsSync(`${dir}/lips.json`), `${game}: no voices/lips.json (node tools/audio/lipsync.mjs ${game})`); const lips = JSON.parse(fs.readFileSync(`${dir}/lips.json`, 'utf8'));
    const missing = lines.filter((l) => !lips[l.file]).map((l) => l.file); assert.deepEqual(missing, [], `${game}: recorded lines with no lip track (node tools/audio/lipsync.mjs ${game})`);
    for (const [f, tr] of Object.entries(lips)) { assert.ok(fs.existsSync(`${dir}/${f}`), `${game}: a lip track for ${f}, which is not there`); assert.match(tr, /^[A-Z]0([A-Z]\d+)*$/, `${game}: ${f}`); for (const [, c] of readTrack(tr)) assert.ok(VISEMES[c], `${game}: ${f} uses a shape the face does not have`); } }
});

test('word times from the recogniser: a word that cannot fit, or a missed word, never loses its mouth movements', () => {
  const voiced = clip([[90, 0.9, 0.05]]), words = soundsOf('a ship'), codes = (segs) => segs.filter((x) => x.kind !== 'x').map((x) => x.code).join('');
  assert.match(codes(alignAnchored(voiced, words, [['a', 0, 0.3], ['ship', 0.3, 0.32]])), /C.*I.*P/, 'ship is still mouthed when its time is too short');
  const bee = alignAnchored(clip([[80, 0.9, 0.05]]), soundsOf('a bee'), [['bee', 0.5, 0.8]]), first = bee.find((x) => x.code === 'E'), gap = bee.find((x) => x.kind === 'x' && x.a < 40 && x.b > 10);
  assert.ok(first && first.b - first.a > 5, 'the missed word keeps its time'); assert.ok(!gap, 'no silence laid over it');
});
