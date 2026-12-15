/* The chapter title card goes in and out smoothly, and its voice starts on the beat its words come up (owner, 11 December 2026: "some have the narration
   start and the screen is still black .. then the fade out .. we need a smooth in and out"). One engine function (engine/cine.js playChapterFade), so a
   game never starts the title voice before the fade. node --test tests/chapter-fade.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const games = readdirSync('games').filter((d) => !d.startsWith('_'));
const src = (g) => readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(`games/${g}/src/${f}`, 'utf8')]);

test('the shared fade eases in and out, then speaks once the place is built', () => {
  const c = readFileSync('engine/cine.js', 'utf8');
  assert.match(c, /export const FADE_IN = \d+, FADE_OUT = \d+/);
  assert.match(c, /opts\.speak\(\)/, 'the title voice is started by the fade, on the beat the words come up');
  assert.match(c, /raf2\(/, 'two frames pass after the place is built before the words and voice start');
  const e = readFileSync('engine/chapter-end.js', 'utf8');
  assert.match(e, /speak: \(\) => speakTitle\(/, 'titleFade reads the title through the held title voice, from the fade');
  assert.doesNotMatch(e, /^\s*speakStory\(title/m, 'titleFade no longer speaks before the fade starts');
});

test('no game starts a chapter title voice before its fade', () => {
  for (const g of games) for (const [f, s] of src(g)) {
    if (!/playChapterFade\(/.test(s)) continue;
    assert.doesNotMatch(s, /NARR\.title\([^)]*\);\s*chapterChime/, `${g}/${f}: NARR.title before the fade; pass it as { speak } to playChapterFade`);
    assert.doesNotMatch(s, /function chapterFade\([^)]*\) \{[^\n]*\n\s*NARR\.title\(/, `${g}/${f}: NARR.title before the fade`);
  }
  const bog = readFileSync('games/bog-walk/src/main.js', 'utf8');
  assert.match(bog, /playChapterFade\(f, fn,/, 'Bog Walk uses the shared chapter title card');
  assert.doesNotMatch(bog, /async function chapterFade/, 'Bog Walk no longer has its own copy of the title code');
});

test('a straight-on chapter covers the screen when Next is pressed, and the cover can never stay up', () => {
  const e = readFileSync('engine/chapter-end.js', 'utf8');
  assert.match(e, /export function goingStraight\(\) \{\s*straight = true;/);
  assert.match(e, /COVER_MAX/, 'a cover that no title fade follows lifts by itself');
  assert.match(e, /clearTimeout\(coverTimer\); coverTimer = 0;\s*\/\*[^*]*\*\/\s*\n\s*if \(quick/, 'titleFade takes over from the cover, and a quick run lifts it');
});

test('lines the new place speaks while it is built wait behind the title voice', () => {
  const n = readFileSync('engine/narrator.js', 'utf8');
  assert.match(n, /hold\(\) \{ held = true;/, 'the narrator can hold lines for a title that is about to come');
  const c = readFileSync('engine/cine.js', 'utf8');
  assert.match(c, /if \(opts\.hold\) opts\.hold\(\);/, 'playChapterFade holds before the place is built');
  const e = readFileSync('engine/chapter-end.js', 'utf8');
  assert.match(e, /hold: holdTitle, speak:/, 'titleFade holds too');
  assert.match(e, /straight = true;\s*holdTitle\(\);/, 'and so does the Next chapter button');
  for (const g of ['bog-walk', 'eventide', 'garvey', 'kendal', 'melissa', 'nanny', 'port-royal']) {
    assert.match(readFileSync(`games/${g}/src/main.js`, 'utf8'), /hold: [^,]*NARR\.hold\(\)/, `${g}: passes hold with speak`);
  }
});

test('Tivoli speaks its chapter title on the fade, not before it', () => {
  const t = readFileSync('games/tivoli/src/main.js', 'utf8');
  assert.match(t, /const speak = \(\) => \{\s*const spoke = NARR\.title\(/, 'the title voice sits inside speak()');
  assert.doesNotMatch(t, /function cardWords\([^)]*\) \{[^]*?\n  const spoke = NARR\.title\(/, 'cardWords no longer speaks at call time');
  assert.equal((t.match(/speak: words\.speak/g) || []).length, 2, 'both Tivoli chapter fades pass speak');
});

test('Tivoli reads the opening lines straight after the title, with no extra pauses', () => {
  const t = readFileSync('games/tivoli/src/main.js', 'utf8');
  assert.doesNotMatch(t, /await NARR\.done\(\); await nap\(350\)/, 'no done() tail plus 350 ms before the opening lines');
  assert.match(t, /body\.classList\.add\('show'\);\s*const said = NARR\.speak\(lines\.join/, 'the lines show and speak together');
});

test('the words come up before the place is built, not after', () => {
  const c = readFileSync('engine/cine.js', 'utf8');
  assert.match(c, /SETUP_AFTER_WORDS = \d+/, 'the build waits a short beat after the words');
  assert.match(c, /fade\.classList\.add\('txt'\); if \(opts\.speak\) opts\.speak\(\);\s*after\(SETUP_AFTER_WORDS, \(\) => \{[^]*?\n        FV\.shield\(apply\);/, 'words and voice first, then setup');
  assert.doesNotMatch(c, /opts\.cover\(\);\s*apply\(\);\s*raf2/, 'setup no longer runs before the words');
});

test('a setup that stops the voice does not cost the player the title', () => {
  const c = readFileSync('engine/cine.js', 'utf8');
  assert.match(c, /p0 = opts\.speak && !applied \? FV\.playing\(\) : null/, 'the title clip is noted before the setup runs');
  assert.match(c, /p0\.dur - 0\.25\) opts\.speak\(\)/, 'and spoken again if the setup cut it short');
});

test('a chapter title asked for again plays again (the cut-title restart is not swallowed by the double-call guard)', () => {
  const n = readFileSync('engine/narrator.js', 'utf8');
  assert.match(n, /title\(text\) \{\s*held = false; last = \{ f: '', t: 0 \};/);
});

test('the setup runs shielded, so its own stop cannot cut the title', () => {
  const f = readFileSync('engine/filmvoice.js', 'utf8');
  assert.match(f, /stopVoice: \(\) => \{ if \(!shielded\) stopVoice\(\); \}/);
  assert.match(f, /shield\(fn\) \{ shielded\+\+; try \{ return fn\(\); \} finally \{ shielded--; \} \}/);
});

test('every game shows a chapter title card (owner, 15 December 2026: Mr Brown and Independence had the card in the page but never showed it)', () => {
  for (const g of games) {
    if (!readdirSync(`games/${g}`).includes('src')) continue;
    const all = src(g).map(([, s]) => s).join('\n');
    if (!/export const CHAPTERS\b/.test(all)) continue;
    assert.match(all, /\b(titleFade|playChapterFade|chapterFade|startIntro)\(/, `${g}: no chapter title card (engine/chapter-end.js titleFade or engine/cine.js playChapterFade)`);
  }
});
