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
  assert.match(bog, /caption\(title, sub\); NARR\.title\(/, 'Bog Walk has its own fade: the voice starts with the words, after the place is built');
});

test('a straight-on chapter covers the screen when Next is pressed, and the cover can never stay up', () => {
  const e = readFileSync('engine/chapter-end.js', 'utf8');
  assert.match(e, /export function goingStraight\(\) \{\s*straight = true;/);
  assert.match(e, /COVER_MAX/, 'a cover that no title fade follows lifts by itself');
  assert.match(e, /clearTimeout\(coverTimer\); coverTimer = 0;\s*\/\*[^*]*\*\/\s*\n\s*if \(quick/, 'titleFade takes over from the cover, and a quick run lifts it');
});
