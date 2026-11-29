/* The phone zoom guard in engine/device.js (owner, 29 November 2026: "I am playing on mobile, but it zoomed the dialogue box"): a double tap or two
   fingers must not zoom a game's page, one finger must still scroll, and every game must load the guard. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('the phone zoom guard stops a double tap and a pinch, and leaves one finger alone', async () => {
  const heard = {}, added = [];
  globalThis.addEventListener = (k, f, o) => { (heard[k] = heard[k] || []).push({ f, o }); };
  globalThis.document = { head: { appendChild: (el) => added.push(el) }, createElement: () => ({}) };
  await import('../engine/device.js?nozoom');
  const st = added.find((el) => el.id === 'nozoom'); assert.ok(st, 'the guard adds its style');
  assert.match(st.textContent, /touch-action:manipulation/, 'a double tap does not zoom');
  assert.match(st.textContent, /text-size-adjust:100%/, 'a phone on its side does not blow the words up');
  const move = heard.touchmove.find((h) => h.o && h.o.passive === false); assert.ok(move, 'the pinch guard can stop the browser');
  const ev = (n) => { const e = { touches: new Array(n).fill({}), cancelable: true, stopped: false, preventDefault() { e.stopped = true; } }; return e; };
  const two = ev(2); move.f(two); assert.equal(two.stopped, true, 'two fingers do not pinch the page');
  const one = ev(1); move.f(one); assert.equal(one.stopped, false, 'one finger still scrolls the journal');
  assert.ok(heard.gesturestart, "Safari's own pinch is stopped too");
  delete globalThis.document; delete globalThis.addEventListener;
});

test('every game loads the zoom guard, through the story voice', () => {
  assert.match(fs.readFileSync('engine/storyvoice.js', 'utf8'), /import '\.\/device\.js'/);
  for (const g of fs.readdirSync('games')) { const src = fs.readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    assert.match(src, /engine\/storyvoice\.js/, `${g} loads engine/storyvoice.js`); }
});
