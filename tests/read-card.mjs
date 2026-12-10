/* Read cards and chapter titles are written as they are spoken (owner, 10 December 2026): one engine module, one timing file per game (engine/readcard.js,
   tools/audio/word-times.mjs). node --test tests/read-card.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { tokensOf, align, screenTimes, spokenOf } from '../tools/audio/word-times.mjs';

const games = readdirSync('games').filter((d) => !d.startsWith('_') && existsSync(`games/${d}/site/voices/index.json`));

test('SV.card dresses every card it reads, and the silent ones too', () => {
  const s = readFileSync('engine/storyvoice.js', 'utf8');
  assert.match(s, /import \{ dressCard \} from '\.\/readcard\.js'/);
  assert.equal((s.match(/dressCard\(title/g) || []).length, 3, 'the read card, the chapter-end card and the What happened card');
});

test('no game writes its own word reveal: the effect, the sizes and the timing are the engine\'s', () => {
  for (const g of readdirSync('games').filter((d) => !d.startsWith('_'))) for (const f of readdirSync(`games/${g}/src`).filter((x) => x.endsWith('.js'))) {
    const s = readFileSync(`games/${g}/src/${f}`, 'utf8');
    assert.doesNotMatch(s, /className\s*=\s*['"]rw['"]|classList\.add\(['"]rw['"]\)/, `${g}/${f}: use engine/readcard.js`);
    assert.doesNotMatch(s, /readcard\.js/, `${g}/${f}: a game does not import readcard.js; SV.card and the chapter fade use it for you`);
  }
});

test('the film caption is one line at a time for every game: the engine takes it over, a game never styles or splits it', () => {
  const r = readFileSync('engine/readcard.js', 'utf8');
  assert.match(r, /import \{ watchCaptions \} from '\.\/capline\.js'/);
  assert.match(r, /watchCaptions\(\{ FV: \{ playing: \(\) => sharedVoice\(\)\.playing\(\) \}, wordsFor, quick \}\)/);
  for (const g of readdirSync('games').filter((d) => !d.startsWith('_'))) for (const f of readdirSync(`games/${g}/src`).filter((x) => x.endsWith('.js'))) {
    assert.doesNotMatch(readFileSync(`games/${g}/src/${f}`, 'utf8'), /capline\.js/, `${g}/${f}: a game does not import capline.js; readcard.js loads it`);
  }
});

test('every Narrator clip has word times that match its words, in order', () => {
  for (const g of games) {
    const dir = `games/${g}/site/voices`, idx = JSON.parse(readFileSync(`${dir}/index.json`, 'utf8'));
    assert.ok(existsSync(`${dir}/words.json`), `${g}: run node tools/audio/word-times.mjs ${g}`);
    const w = JSON.parse(readFileSync(`${dir}/words.json`, 'utf8'));
    for (const [key, file] of Object.entries(idx)) {
      if (key.includes('|') || !existsSync(`${dir}/${file}`)) continue;
      const e = w[file];
      assert.ok(e, `${g}: no word times for ${file} (${key.slice(0, 40)}): node tools/audio/word-times.mjs ${g}`);
      assert.equal(e.w.length, tokensOf(key).length, `${g}: ${file} has ${e.w.length} times for ${tokensOf(key).length} words: node tools/audio/word-times.mjs ${g} --all`);
      for (let i = 0; i < e.w.length; i++) {
        assert.ok(e.w[i][1] >= e.w[i][0], `${g}: ${file} word ${i} ends before it starts`);
        if (i) assert.ok(e.w[i][0] >= e.w[i - 1][0], `${g}: ${file} word ${i} starts before the one before it`);
      }
    }
  }
});

test('a number or a name that is said as several words keeps its one on-screen word', () => {
  assert.deepEqual(tokensOf('In  1694, Mr Hubbard'), ['In', '1694,', 'Mr', 'Hubbard']);
  assert.deepEqual(spokenOf('Mr'), ['mister']);
  assert.ok(spokenOf('1694,').length >= 3);
  const heard = [['in', 0, 0.2], ['sixteen', 0.3, 0.7], ['ninety', 0.7, 1.0], ['four', 1.0, 1.2], ['mister', 1.4, 1.8], ['hubbard', 1.8, 2.3]];
  const t = screenTimes('In 1694, Mr Hubbard', heard);
  assert.deepEqual(t.map((x) => x[0]), [0, 0.3, 1.4, 1.8]);
  assert.equal(t[1][1], 1.2, '1694 lasts from "sixteen" to "four"');
});

test('a word the recogniser did not know starts where speech resumes, not at the end of the word before', () => {
  const heard = [['the', 0, 0.2], ['french', 0.2, 0.6], ['are', 2.2, 2.4]];
  const a = align(['the', 'french', 'kwasi', 'are'], heard, (t) => (t < 1.4 ? 1.4 : t));
  assert.equal(a[2][0], 1.4);
  assert.ok(a[2][1] <= 2.2);
});
