/* Watch mode (owner, 13 December 2026: "play through videos that persons can just watch .. with an intro and an ending .. featuring the entire
   story"). One model for every game: engine/watch.js does the watching, a game only hands it hooks. These tests hold the rules of the watcher
   (every line is heard, a question is answered, a viewer's save is never touched) and fail a game that goes its own way. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { READ, watchQuery, readTime, lineDone, writeLimit, cardWriting, pauseClock, covered, nextStop, defaultButton, planPath, hiddenBy, createWatch, WATCHING } from '../engine/watch.js';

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

test('a card that is still writing its words is never pressed (found by a review, 13 December 2026)', () => {
  /* Port Royal's "What happened next" card: with sound off its 47 words take about 17 seconds to write, and the watcher pressed its button at about 11.6 */
  const long = Array(47).fill('word').join(' ');
  assert.equal(readTime(long), READ.max, 'the reading time of a long card is capped');
  assert.equal(lineDone({ shown: READ.max + 1, spoke: 0, voice: false, text: long, writing: true }), false, 'it waits while words are still to come');
  assert.equal(lineDone({ shown: 17, spoke: 0, voice: false, text: long, writing: false }), true, 'and moves on when the last word is written');
  assert.equal(lineDone({ shown: 6, spoke: 5, voice: false, text: long, writing: true }), false, 'a voice that ended early does not hide the rest');
  /* the wait always ends by itself: it is longer than the slowest writing in engine/readcard.js, and it is not for ever */
  const rc = readFileSync('engine/readcard.js', 'utf8'), pace = +/const PACE = ([\d.]+)/.exec(rc)[1], wait = +/const WAIT = ([\d.]+)/.exec(rc)[1];
  for (const n of [1, 12, 47, 120]) { const slowest = wait + n * pace * 2.5; assert.ok(writeLimit(Array(n).fill('End.').join(' ')) > slowest, `${n} words: the limit is past the slowest writing (${slowest.toFixed(1)} s)`); }
  assert.equal(lineDone({ shown: writeLimit(long), spoke: 0, voice: false, text: long, writing: true }), true, 'a card whose writing broke never traps the film');
  /* what "still writing" means on the page: the card hides its words (rc-hide) and one of them is not written yet (a span "rw" without "on") */
  const card = (cls, left) => ({ classList: { contains: (c) => cls.includes(c) }, querySelector: (q) => (q === '.rw:not(.on)' && left ? {} : null) });
  assert.equal(cardWriting(card(['rc', 'rc-hide'], true)), true);
  assert.equal(cardWriting(card(['rc', 'rc-hide', 'rc-done'], false)), false, 'every word is written');
  assert.equal(cardWriting(card([], true)), false, 'a card that hides no words is read at once');
  assert.equal(cardWriting(null), false);
  assert.match(rc, /s\.className = 'rw'/, 'engine/readcard.js still wraps each word in a span "rw"');
  assert.match(rc, /\.rc-hide \.rw:not\(\.on\)\{opacity:0/, 'and hides a word until it has the class "on"');
  assert.match(readFileSync('engine/watch.js', 'utf8'), /lineDone\(\{[^}]*writing: cardWriting\(card\)/, 'the watcher asks the card itself');
});

/* a page's clock for the tests: time moves only when step() says so; a step runs the timers that fall due, in order, then one animation frame */
function fakePage() {
  let t = 0, n = 0; const rafs = new Map(), tos = new Map(), cleared = [];
  const g = {
    performance: { now: () => t },
    requestAnimationFrame: (cb) => { rafs.set(++n, cb); return n; }, cancelAnimationFrame: (i) => { rafs.delete(i); },
    setTimeout: (fn, ms = 0, ...a) => { tos.set(++n, { at: t + ms, fn, a }); return n; }, clearTimeout: (i) => { cleared.push(i); tos.delete(i); },
    setInterval: (fn, ms = 0, ...a) => { const i = ++n; const go = () => { tos.set(i, { at: t + ms, fn: () => { go(); fn(...a); }, a: [] }); }; go(); return i; }, clearInterval: (i) => { cleared.push(i); tos.delete(i); },
  };
  const step = (ms) => {
    const end = t + ms;
    for (;;) { let best = null; for (const [i, x] of tos) if (x.at <= end && (!best || x.at < best[1].at)) best = [i, x]; if (!best) break; t = Math.max(t, best[1].at); tos.delete(best[0]); best[1].fn(...best[1].a); }
    t = end; const fr = [...rafs.values()]; rafs.clear(); for (const cb of fr) cb(t);
  };
  return { g, step, cleared };
}

test('Pause stops the whole story, and it carries on from the same moment (found by a review, 13 December 2026)', () => {
  const { g, step, cleared } = fakePage(), C = pauseClock(g);
  /* a game's loop: every frame asks for the next, and keeps its own clock from the time it is handed */
  const seen = []; const loop = (ts) => { seen.push(ts); g.requestAnimationFrame(loop); }; g.requestAnimationFrame(loop);
  let rang = 0, ticks = 0, late = 0; g.setTimeout(() => { rang = g.performance.now(); }, 1000); const iv = g.setInterval(() => { ticks++; }, 100);
  for (let i = 0; i < 25; i++) step(16);   /* 400 ms of the story */
  assert.equal(seen.length, 25); assert.equal(ticks, 4); assert.equal(rang, 0);
  C.set(true); const at = g.performance.now();
  g.setTimeout(() => { late++; }, 50);   /* a timer asked for while paused waits too */
  const held = g.requestAnimationFrame(() => { late += 100; }); g.cancelAnimationFrame(held);   /* and a frame asked for while paused can still be taken back */
  for (let i = 0; i < 300; i++) step(16);   /* nearly five seconds go by on the wall */
  assert.equal(seen.length, 25, 'no frame is handed out while paused: the picture, and every clock a game keeps from its frames, stands still');
  assert.equal(g.performance.now(), at, 'performance.now() does not move');
  assert.equal(ticks, 4, 'no timer counts down'); assert.equal(rang, 0); assert.equal(late, 0);
  C.set(false);
  step(16);
  assert.equal(seen.length, 26, 'the loop goes on');
  assert.ok(Math.abs((seen[25] - seen[24]) - 16) < 1e-6, `the next frame is one step after the last, not five seconds: ${seen[25] - seen[24]}`);
  for (let i = 0; i < 40; i++) step(16);
  assert.equal(late, 1, 'the timer set while paused ran after carrying on, and the frame that was taken back never did');
  assert.ok(Math.abs(rang - 1000) <= 16, `the one second timer rang at one second of the story, not earlier or later: ${rang}`);
  assert.ok(ticks >= 9 && ticks <= 11, `the interval carried on at its own beat: ${ticks}`);
  g.clearInterval(iv); const was = ticks; for (let i = 0; i < 20; i++) step(16); assert.equal(ticks, was, 'an interval can be stopped');
  /* pausing twice, or carrying on twice, changes nothing; and a number from before the clock still reaches the page's own cancel */
  C.set(false); C.set(true); C.set(true); const a2 = g.performance.now(); step(500); C.set(false); C.set(false); assert.ok(Math.abs(g.performance.now() - a2) < 1e-6);
  g.clearTimeout(7); assert.ok(cleared.includes(7), "a timer the clock does not know goes to the page's own clearTimeout");
});

test('Pause holds the sound, and a tap does not wake it (found by a review, 13 December 2026)', () => {
  const au = readFileSync('engine/audio.js', 'utf8'), eng = readFileSync('engine/watch.js', 'utf8');
  assert.match(au, /export function holdSound\(on\) \{ AU\.hold = !!on;[^\n]*AU\.ctx\.suspend\(\) : AU\.ctx\.resume\(\)/, 'engine/audio.js: holdSound puts the sound to sleep and wakes it');
  assert.match(au, /AU\.wake = \(\) => \{ if \(AU\.ctx && !AU\.hold && /, 'the wake on a tap or a key leaves a held sound alone');
  assert.match(au, /if \(AU\.hold\) AU\.ctx\.suspend\(\); else AU\.ctx\.resume\(\);/, 'and so does a sound made ready while it is held');
  const sp = eng.slice(eng.indexOf('function setPaused(on)'), eng.indexOf('/* the keys belong to the watcher'));
  assert.match(sp, /if \(on\) \{ if \(clock\) clock\.set\(true\); holdSound\(true\); return; \}/, 'Pause stops the clock and the sound');
  assert.match(sp, /const woke = holdSound\(false\); if \(woke && clock\) \{ woke\.then\(go\); clock\.wall\(go, \d+\); \} else go\(\);/, 'carrying on wakes the sound first and starts the clocks when it is awake, or after a short wait if it does not answer');
  assert.match(sp, /const go = \(\) => \{ if \(mine === turn && clock\) clock\.set\(false\); \};/, 'a Pause pressed again in that moment is not undone');
  assert.match(au, /return p && p\.then \? p\.then\(/, 'holdSound says when the sound has really started');
  assert.match(eng, /const clock = !W\.film && [^\n]*pauseClock\(window\)/, 'only the viewer has a Pause: the film cut keeps the clock the recorder steps');
});

test('a gap a body only just fits is found by a finer look, so the watcher mends its way and does not turn back (13 December 2026)', () => {
  /* Port Royal's corner into the market street, as the game's own collision gives it (tools/film/watch.mjs map=): a brick building to the south-west
     (x up to 18.2, from z 4.73), a net frame to the north-east (x from 18.37, z up to 4.57), and the street going south between the building and a
     pen (x 18.2 to 19.9). The middle of a body must pass between the two corners: 0.2 m to spare. */
  const blocked = (x, z) => (x <= 18.2 && z >= 4.73) || (x >= 18.37 && x <= 20.4 && z >= 3.2 && z <= 4.57) || (x >= 19.95 && z >= 4.75) || x >= 21.6;
  const step = (a, b) => (blocked(b[0], b[1]) ? a : b);
  const stuck = [18.1, 4.7], on = [18.3, 8.2];   /* where the walk stuck, pressed against the building, and the point its way was making for */
  assert.equal(blocked(...stuck), false); assert.equal(blocked(...on), false);
  const fine = planPath(stuck, on, step, { cell: 0.15, reach: 0.3, gain: 6 });
  assert.ok(fine && fine.length, 'the finer look finds the way through');
  let p = stuck; for (const q of fine) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05); for (let i = 1; i <= n; i++) assert.equal(blocked(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n), false, `the mended way never crosses a wall: ${p} to ${q}`); p = q; }
  assert.ok(fine.every((q) => q[1] >= 4.5), 'and it goes on south through the gap; it does not turn back north: ' + JSON.stringify(fine));
  assert.ok(Math.hypot(p[0] - on[0], p[1] - on[1]) <= 0.31, 'it ends at the point the way was making for');
  const eng = readFileSync('engine/watch.js', 'utf8');
  assert.match(eng, /const fix = !way\.mended && hooks\.step \? planPath\(pos, way\.pts\[way\.i\], hooks\.step, \{ cell: 0\.15, reach: 0\.3, gain: 6 \}\) : null;/, 'the watcher mends a way once before it looks again from nothing');
  assert.match(eng, /way = \{ pts: \[\.\.\.fix, \.\.\.way\.pts\.slice\(way\.i \+ 1\)\], i: 0, mended: true \}/, 'and keeps the rest of the way it had');
});

test("the viewer's bar never lies over a card's or a talk's words (seen at a small phone's size, 13 December 2026)", () => {
  const box = (left, top, w, h) => ({ left, top, right: left + w, bottom: top + h });
  /* a phone on its side, 568 by 320: the bar at the top right, and the last card's heading, "The End", in the middle of the top */
  const pause = box(514, 10, 44, 44), play = box(330, 10, 176, 44), heading = box(222, 26, 128, 40), body = box(60, 80, 448, 18);
  assert.equal(covered([pause, play], [body, heading]), 1, 'the whole bar lay over the heading: the second box');
  assert.equal(covered([pause], [body, heading]), -1, 'with the bar down to its Pause button the heading is clear');
  assert.equal(covered([pause], [box(100, 20, 416, 30)]), -1, 'a touch of two pixels is not a cover');
  assert.equal(covered([pause], [box(100, 20, 440, 30)]), 0, 'a long heading that runs under the button is');
  assert.equal(covered([pause], [box(520, 20, 0, 0)]), -1, 'an empty box covers nothing');
  const eng = readFileSync('engine/watch.js', 'utf8');
  assert.match(eng, /@media \(max-width:900px\),\(max-height:480px\)\{body\.watchwords #watchbar a,body\.watchwords #watchbar \.wb-tag\{display:none\}\}/, 'while words fill a small screen the bar keeps to its Pause button');
  assert.match(eng, /barCovers\(\[\$\('ctitle'\), \$\('cbody'\)\]/, 'every card is looked at once');
  assert.match(eng, /barCovers\(\[\$\('who'\), \$\('line'\), \$\('choices'\)\]/, 'and every line of a talk, with its answers');
  assert.match(eng, /fault\('the Watch bar covers words on the screen: '/, 'a covered word is a fault of the check');
  assert.match(eng, /cur = null; setWords\(false\);/, 'the whole bar comes back when the words have gone');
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

test('Watch mode is a show: subtitles, no buttons to press, no goal, and an Exit in the bar (owner, 13 December 2026)', () => {
  const eng = readFileSync('engine/watch.js', 'utf8');
  assert.match(eng, /body\.watching :is\(#goal,#goalline,#goalbanner\)\{opacity:0!important;visibility:hidden!important\}/, 'the goal, its line and its banner are never on the screen in Watch mode');
  assert.doesNotMatch(eng, /body\.watching\.watchfilm #goal/, 'not only in the film cut');
  assert.match(eng, /body\.watching #dialogue button,body\.watching #card button:not\(\.watch-show\)\{position:absolute!important;width:1px!important;height:1px!important/, 'Next, the X, the answers and a card\'s buttons are hidden but stay in the page for the watcher to press');
  assert.doesNotMatch(eng, /body\.watching #dialogue button[^{]*\{display:none/, 'never display:none: the watcher presses only buttons that have a box');
  assert.match(eng, /body\.watching #dialogue\{background:rgba\(0,0,0,\.62\)!important/, 'the talk box is drawn as subtitles');
  assert.match(eng, /const ask = i >= 0 && i < btns\.length && texts\.filter\(\(t\) => !WAY_OUT\.test\(t\)\)\.length >= 2;/, 'only a card the game names an answer for, with two real answers, keeps them on the screen');
  assert.match(eng, /if \(cur\.say\) say\(cur\.say\);/, 'the chosen answer in a talk is shown as your own subtitle before it is pressed');
  assert.match(eng, /cur\.hold = cur\.say \? Math\.max\(READ\.pick, readTime\(cur\.say\)\) : READ\.pick;/, 'for as long as it takes to read');
  assert.match(eng, /exitBtn\.textContent = 'Exit'/, 'the bar has an Exit');
  assert.match(eng, /bar\.append\(exitBtn, pauseBtn, play, tag\)/, 'at the far right (the bar is laid out right to left), as in every game');
  assert.match(eng, /exitBtn\.onclick = \(\) => \{ wasPaused = W\.paused; setPaused\(true\); ask\.hidden = false;/, 'with an "are you sure", and the story stands still while it is asked');
  assert.match(eng, /if \(!wasPaused\) setPaused\(false\)/, 'Keep watching carries on only if it was playing');
  assert.match(eng, /ask\.addEventListener\('keydown', \(e\) => \{ e\.stopPropagation\(\); if \(e\.key === 'Escape'\)/, 'a key on the Exit question never reaches the game (an Escape ended the talk on screen)');
  assert.match(eng, /#watchbar\{opacity:0;pointer-events:none;/, 'the bar is out of sight, and takes no taps, until the screen is touched');
  assert.match(eng, /for \(const t of \['pointerdown', 'pointermove', 'touchstart', 'keydown'\]\) addEventListener\(t, wake/, 'a touch, a mouse move or a key brings it up');
  assert.match(eng, /barT = wallSet\(sleep, BAR_SHOW\)/, 'for a few seconds, on the page\'s own timer, so it works while the story is paused');
  assert.match(eng, /const keep = \(\) => W\.paused \|\| !ask\.hidden \|\| bar\.matches\(':hover'\) \|\| !!bar\.querySelector\(':focus-visible'\)/, 'it stays while paused, while Exit asks, and while the pointer or a key is on it');
});

test('Watch mode shows no guide arrow, no ring and no talk signs, in every game (owner, 13 December 2026)', async () => {
  const marks = readFileSync('engine/marks.js', 'utf8'), guide = readFileSync('engine/guide.js', 'utf8');
  assert.match(marks, /export const showTalkMark = \(needed, isNear\) => !WATCHING && /, 'no gold talk mark while watching');
  assert.match(marks, /export const showTalkBubble = \(needed\) => !WATCHING && /, 'no talk bubble while watching');
  assert.match(guide, /root\.visible = !WATCHING && /, 'no guide arrow while watching');
  assert.match(guide, /ring\.visible = !WATCHING && /, 'no guide ring while watching');
  const { showTalkMark, showTalkBubble } = await import('../engine/marks.js');
  assert.equal(showTalkMark(true, false), !WATCHING, 'out of Watch mode the mark still shows over the person the story needs');
  assert.equal(showTalkBubble(true), !WATCHING);
  for (const g of games) {
    const all = src(g).map(([, s]) => s).join('\n');
    assert.match(all, /showTalkMark/, `${g}: its talk marks are asked of the engine, so Watch mode hides them`);
    assert.match(all, /createGuide/, `${g}: its arrow and ring come from the engine guide`);
  }
});
