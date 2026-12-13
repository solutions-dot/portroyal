/* Watch mode (owner, 13 December 2026: "play through videos that persons can just watch .. with an intro and an ending .. featuring the entire
   story"). One model for every game: engine/watch.js does the watching, a game only hands it hooks. These tests hold the rules of the watcher
   (every line is heard, a question is answered, a viewer's save is never touched) and fail a game that goes its own way. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { READ, watchQuery, readTime, lineDone, nextStop, defaultButton, planPath, hiddenBy, createWatch, WATCHING } from '../engine/watch.js';

const games = readdirSync('games').filter((d) => !d.startsWith('_') && existsSync(`games/${d}/src`));
const src = (g) => readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(`games/${g}/src/${f}`, 'utf8')]);
const watchGames = games.filter((g) => src(g).some(([, s]) => /createWatch\(/.test(s)));

test('the page address turns Watch mode on, and ordinary play is never in it', () => {
  assert.equal(WATCHING, null, 'outside a browser there is no Watch mode');
  for (const off of ['', '?', '?test=audit', '?auto=1', '?watching=1', '?from=3']) assert.equal(watchQuery(off), null, `"${off}" is ordinary play`);
  assert.deepEqual(watchQuery('?watch'), { film: false, from: 0 });
  assert.deepEqual(watchQuery('?watch=1'), { film: false, from: 0 }, 'chapters count from 1 in the address');
  assert.deepEqual(watchQuery('?watch=3'), { film: false, from: 2 });
  assert.deepEqual(watchQuery('?watch=film'), { film: true, from: 0 });
  assert.deepEqual(watchQuery('?watch=FILM&from=4'), { film: true, from: 3 });
  assert.deepEqual(watchQuery('?watch=nonsense'), { film: false, from: 0 }, 'a bad value still watches the whole story');
});

test('a game without ?watch gets a watcher that does nothing', () => {
  const W = createWatch({ ready: () => { throw new Error('must not be asked'); } }, { query: null });
  assert.equal(W.on, false); assert.equal(W.done, false); assert.doesNotThrow(() => W.tick(0.016));
});

test('a line with no voice stays long enough to read, and never for ever', () => {
  assert.equal(readTime(''), READ.min); assert.equal(readTime('Yes.'), READ.min);
  const twelve = 'one two three four five six seven eight nine ten eleven twelve';
  assert.ok(readTime(twelve) > 5 && readTime(twelve) < 6, 'a twelve word line stays about five seconds: ' + readTime(twelve));
  assert.equal(readTime(Array(200).fill('word').join(' ')), READ.max);
  assert.ok(readTime('a b c d e f g h') > readTime('a b c d'), 'more words, more time');
});

test('a spoken line is never cut off, and a silent one is not skipped', () => {
  const text = 'A ship is in. Go and see who came.';
  assert.equal(lineDone({ shown: 60, spoke: 30, voice: true, text }), false, 'never while the voice is speaking, however long it runs');
  assert.equal(lineDone({ shown: 0.4, spoke: 0.2, voice: false, text }), false, 'a blip of sound is not a spoken line');
  assert.equal(lineDone({ shown: 2.5, spoke: 2.4, voice: false, text }), true, 'spoken, and the voice has ended');
  assert.equal(lineDone({ shown: readTime(text) - 0.1, spoke: 0, voice: false, text }), false, 'with no voice it waits the reading time');
  assert.equal(lineDone({ shown: readTime(text), spoke: 0, voice: false, text }), true);
});

test('the watcher sees each extra once, closes in on the story, and waits when there is nothing to go to', () => {
  const target = { key: 'abba', at: [10, 0], r: 2, go() {} };
  const near = { key: 'kofi', at: [1, 0], r: 2, go() {} }, far = { key: 'sam', at: [8, 0], r: 2, go() {} };
  const seen = new Set();
  let s = nextStop([0, 0], target, [far, near], seen);
  assert.equal(s.key, 'kofi', 'the extra farthest from the story target comes first, so the walk does not double back'); assert.equal(s.extra, true);
  seen.add('kofi'); s = nextStop([1, 0], target, [far, near], seen); assert.equal(s.key, 'sam');
  seen.add('sam'); s = nextStop([8, 0], target, [far, near], seen); assert.equal(s.key, 'abba'); assert.equal(s.extra, false);
  assert.equal(nextStop([0, 0], null, [], seen), null, 'no target and no extras: wait');
  assert.equal(nextStop([0, 0], null, [far, near], new Set()).key, 'kofi', 'with no target the nearest extra comes first');
  assert.equal(nextStop([0, 0], target, [null, { key: 'broken' }], new Set()).key, 'abba', 'an extra with no place is passed over');
});

test('on a card the film presses the button that goes on with the story', () => {
  assert.equal(defaultButton(['Begin']), 0);
  assert.equal(defaultButton(['Not now', 'Hear the story']), 1);
  assert.equal(defaultButton(['Stay', 'Go to the warehouse']), 1);
  assert.equal(defaultButton(['Another time']), 0, 'if every button is a way out, the first is pressed and the story is not left hanging');
});

/* a small world for the route finder: a pier 2.8 m wide along x, with boxes on it. step() is a collision like a game's: clamp to the pier, push out of each box */
function world(boxes, half = 1.4) {
  const r = 0.32;
  return (from, to) => {
    let x = to[0], z = Math.max(-half, Math.min(half, to[1]));
    for (const [x0, z0, x1, z1] of boxes) { const px = Math.max(x0, Math.min(x1, x)), pz = Math.max(z0, Math.min(z1, z)), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-4) { x = px + dx / d * r; z = pz + dz / d * r; } else { x = from[0]; z = from[1]; } } }
    return [x, z];
  };
}
/* walk a path the way a body would, in small steps through the same collision, and say where it ends */
function walk(from, pts, step) { let p = from; for (const pt of pts) for (let n = 0; n < 400 && Math.hypot(pt[0] - p[0], pt[1] - p[1]) > 0.05; n++) { const d = Math.hypot(pt[0] - p[0], pt[1] - p[1]), s = Math.min(0.05, d); p = step(p, [p[0] + (pt[0] - p[0]) / d * s, p[1] + (pt[1] - p[1]) / d * s]); } return p; }

test('the watcher finds its way round two crates that make a pocket on a narrow pier', () => {
  /* Port Royal's pier: the only way past is a strip 0.43 m wide on one side. A blind step to the side went into the pocket and stayed there. */
  const step = world([[37.45, -0.65, 38.35, 0.25], [37.1, 0.36, 38.1, 1.34]]), from = [38.67, 0], to = [20, 0.3];
  const pts = planPath(from, to, step);
  assert.ok(pts && pts.length >= 2, 'a way is found');
  assert.ok(pts.some((p) => p[1] < -0.97 && p[0] > 37 && p[0] < 38.7), 'it goes by the open side of the crates: ' + JSON.stringify(pts));
  const end = walk(from, pts, step);
  assert.ok(end[0] < 37.1 - 0.32, 'walking the points really gets past the crates: ended at ' + end.map((v) => v.toFixed(2)));
  assert.ok(pts.length <= 6, 'only the corners are kept, so the walk is smooth: ' + pts.length + ' points');
});

test('the route finder says so when there is no way, and does nothing when the way is clear', () => {
  const shut = world([[37, -2, 38, 2]]);
  assert.equal(planPath([38.67, 0], [20, 0.3], shut), null, 'a pier shut from side to side has no way round');
  const open = world([]);
  const pts = planPath([10, 0], [2, 0], open);
  assert.ok(pts && pts.length === 1, 'open ground: one straight leg, ' + JSON.stringify(pts));
  assert.deepEqual(planPath([10, 0], [10.2, 0], open), [], 'already there: nothing to walk');
  assert.equal(planPath([0, 0], [9, 0], () => { throw new Error('broken collision'); }), null, 'a collision that throws is no way, not a crash');
});

test('the route finder walks round a person standing in a doorway gap', () => {
  const step = world([[4.6, -0.4, 5.4, 0.4]], 3);   /* someone in the middle of a wide path */
  const from = [8, 0], pts = planPath(from, [0, 0], step);
  assert.ok(pts && pts.length >= 2);
  const end = walk(from, pts, step);
  assert.ok(end[0] <= 3.05, 'it ends past the person and nearer the goal: ' + end.map((v) => v.toFixed(2)));
});

test('a speaker hidden behind somebody else is found', () => {
  /* Port Royal's tavern: Will and Jack face each other along the room. From the end of the room Will stands in front of Jack. */
  const will = [-199, -0.7, 1.7], jack = [-198, 1.62, -0.7], willHead = [-199, 1.62, -0.7];
  assert.equal(hiddenBy([-200.26, 1.55, -0.9], jack, [will]), 0, 'from the end of the room Jack is behind Will');
  assert.equal(hiddenBy([-198.5, 1.55, -1.5], jack, [will]), -1, 'from the side, by the counter, Jack is seen');
  assert.equal(hiddenBy([-198.5, 1.55, -1.5], willHead, [[-198, -0.7, 1.7]]), -1, 'and so is Will');
  assert.equal(hiddenBy([0, 1.55, 0], [4, 1.62, 0], [[2, 0, 1.1]]), -1, 'a seated person or a child under the line of sight hides nobody');
  assert.equal(hiddenBy([0, 1.55, 0], [4, 1.62, 0], [[2, 0.5, 1.7]]), -1, 'a person half a metre to one side hides nobody');
  assert.equal(hiddenBy([0, 1.55, 0], [4, 1.62, 0], [[4, 0.05, 1.7], [-1, 0, 1.7], [6, 0, 1.7]]), -1, 'the speaker themselves, someone behind the eye and someone behind the speaker do not count');
  assert.equal(hiddenBy([0, 1.55, 0], [4, 1.62, 0], [null, [1, 0.1, 1.7]]), 1, 'it says who is in the way');
  assert.equal(hiddenBy([1, 1.5, 1], [1, 1.6, 1], [[1, 1, 1.7]]), -1, 'an eye at the head is no line at all');
});

test('the timings stay watchable', () => {
  assert.ok(READ.pick >= 0.8, 'a chosen answer stays lit long enough to be seen');
  const eng = readFileSync('engine/watch.js', 'utf8');
  assert.match(eng, /classList\.add\('watch-pick'\);[^\n]*btn\.focus\(/, 'the picked answer takes the focus ring too, so only one answer is lit (the first film sample lit two)');
  assert.ok(READ.intro >= 4 && READ.outro >= 6, 'the title card and the ending card can be read');
  assert.ok(READ.stall >= 15, 'a long quiet scene is not called a fault');
});

test('only the engine reads the watch address: no game has a watcher of its own', () => {
  for (const g of games) for (const [f, s] of src(g)) {
    assert.doesNotMatch(s, /\.(has|get)\(\s*['"]watch['"]\s*\)/, `${g}/${f}: read Watch mode from WATCHING (engine/watch.js), not from the page address`);
    assert.doesNotMatch(s, /function\s+createWatch\b|__WATCH\s*=/, `${g}/${f}: the watcher lives in engine/watch.js`);
    if (/createWatch\(/.test(s)) assert.match(s, /import\s*\{[^}]*\bcreateWatch\b[^}]*\}\s*from\s*'[./]+\/engine\/watch\.js'/, `${g}/${f}: import createWatch from engine/watch.js`);
  }
  for (const f of readdirSync('engine').filter((n) => n.endsWith('.js') && n !== 'watch.js' && n !== 'hud.js')) {
    assert.doesNotMatch(readFileSync(`engine/${f}`, 'utf8'), /\.(has|get)\(\s*['"]watch['"]\s*\)/, `engine/${f}: use WATCHING from engine/watch.js`);
  }
});

test('a game with Watch mode hands over every hook the watcher needs and ticks it', () => {
  assert.ok(watchGames.includes('port-royal'), 'Port Royal is the first game with Watch mode');
  for (const g of watchGames) {
    const all = src(g).map(([, s]) => s).join('\n');
    const at = all.indexOf('createWatch({'); assert.ok(at >= 0, `${g}: createWatch({ ...hooks })`);
    const end = all.indexOf('\n});', at); assert.ok(end > at, `${g}: close the createWatch call with }); on a line of its own`);
    const call = all.slice(at, end);
    for (const hook of ['title', 'years', 'ready', 'begin', 'pos', 'walk', 'step', 'target', 'holding', 'ended', 'chapter', 'voiceBusy']) assert.match(call, new RegExp(`\\b${hook}\\s*:`), `${g}: the watcher needs the "${hook}" hook`);
    assert.match(call, /voiceBusy:\s*\(\)\s*=>\s*SV\.busy\(\)|voiceBusy:\s*SV\.busy/, `${g}: the watcher waits on the shared story voice (SV.busy), the one voice channel`);
    assert.match(all, /WATCH\.tick\(/, `${g}: call WATCH.tick(dt) every frame`);
    assert.doesNotMatch(call, /setTimeout|setInterval/, `${g}: the watcher runs on the game clock only, so a recording stays in step`);
    assert.match(call, /\bspeaker\s*:/, `${g}: the "speaker" hook, so the check can tell when a speaker is hidden behind someone`);
  }
});

test('the template starts every new game with Watch mode', () => {
  const t = readFileSync('games/_template/src/main.js', 'utf8');
  assert.match(t, /import\s*\{[^}]*\bcreateWatch\b[^}]*\}\s*from\s*'\.\.\/\.\.\/\.\.\/engine\/watch\.js'/, 'games/_template imports createWatch');
  const at = t.indexOf('createWatch({'), call = t.slice(at, t.indexOf('\n});', at));
  for (const hook of ['title', 'years', 'ready', 'begin', 'pos', 'walk', 'step', 'target', 'holding', 'ended', 'chapter', 'voiceBusy']) assert.match(call, new RegExp(`\\b${hook}\\s*:`), `games/_template: the "${hook}" hook`);
  assert.match(t, /WATCH\.tick\(dt\)/, 'games/_template ticks the watcher');
  assert.match(call, /\bspeaker\s*:/, 'games/_template: the "speaker" hook');
});

test('watching never changes what a player has saved', () => {
  for (const g of watchGames) {
    const all = src(g).map(([, s]) => s).join('\n');
    if (!/\bSAVE_KEY\b/.test(all)) continue;   /* a game that saves nothing has nothing to protect */
    assert.match(all, /SAVE_KEY\s*=\s*WATCHING\s*\?/, `${g}: a Watch run keeps its own save key (SAVE_KEY = WATCHING ? ... : ...)`);
    assert.match(all, /if\s*\(WATCHING\)\s*saved\s*=\s*\{\}|WATCHING[^;\n]*removeItem\(SAVE_KEY\)/, `${g}: a Watch run starts from a clean story, never from the player's place`);
  }
  const hud = readFileSync('engine/hud.js', 'utf8'), once = hud.slice(hud.indexOf('export function onceWhenClear'));
  assert.match(once, /const watching = q\.has\('watch'\)/, 'engine/hud.js: onceWhenClear knows a Watch run');
  assert.match(once, /if \(!watching && localStorage\.getItem\(key\)\) return/, 'a once-card shows in every Watch run');
  assert.match(once, /if \(!watching\) localStorage\.setItem\(key, '1'\)/, 'and a Watch run does not mark it as seen for the player');
  assert.match(once, /if \(watching\) \{ if \(watchShown\.has\(key\)\) return; watchShown\.add\(key\); \}/, 'and it shows once in a Watch run, not at every chapter');
});

test('the film knows the second each chapter begins, for the YouTube chapter marks', () => {
  const eng = readFileSync('engine/watch.js', 'utf8'), rec = readFileSync('tools/film/watch.mjs', 'utf8');
  assert.match(eng, /W\.chapters\.push\(\{ t: /, 'the watcher keeps the time and the name of each chapter');
  assert.match(eng, /W\.t = 0;/, "the watcher's clock starts with the film, so a time in the log is a second of the film");
  assert.match(rec, /-chapters\.txt/, 'the recorder writes the chapter marks beside the film');
  assert.match(rec, /i \? c\.t : 0/, 'the first mark is 0:00, as YouTube asks');
});

test('the film recorder steps the game clock and the sound together', () => {
  const rec = readFileSync('tools/film/watch.mjs', 'utf8');
  assert.match(rec, /OfflineAudioContext/, 'the sound is rendered from the stepped clock, not recorded in real time');
  assert.match(rec, /__watchHold/, 'the recorder holds the start until it is ready for the first frame');
  assert.match(rec, /watch=film/, 'the recorder opens the film cut');
  assert.match(rec, /if \(!\(fps >= 20\)\)/, 'the recorder refuses fewer than 20 frames a second: a game caps a frame at 0.05 s, so the story would slow down');
  for (const g of games) for (const [f, s] of src(g)) { const m = /\bdt = Math\.min\((0?\.\d+)/.exec(s); if (f === 'main.js' && m) assert.ok(+m[1] >= 0.05, `${g}: a frame may be as long as 0.05 s, or the Watch check (20 frames a second) would run slow`); }
  assert.match(readFileSync('engine/watch.js', 'utf8'), /window\.__watchHold/, 'engine/watch.js honours the hold');
});
