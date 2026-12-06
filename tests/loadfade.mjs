import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
/* No flicker on load, the same way in every game (owner, 6 December 2026): each game's page loads shared/loadfade.js in <head>, straight after
   the fonts stylesheet and before any game code, and the build copies it. No game keeps its own copy of the font wait or the stage fade. */
const games = readdirSync('games').filter((g) => existsSync(`games/${g}/site/index.html`));
test('every game page loads shared/loadfade.js in its head, after the fonts and before the game code', () => {
  for (const g of games) {
    const h = readFileSync(`games/${g}/site/index.html`, 'utf8'), at = h.indexOf('<script src="loadfade.js"></script>');
    assert.ok(at > 0, `${g}: no <script src="loadfade.js"></script>`);
    assert.ok(at < h.indexOf('</head>'), `${g}: loadfade.js is not in <head>`);
    const fonts = h.search(/<link[^>]*fonts\.googleapis\.com\/css/); if (fonts >= 0) assert.ok(fonts < at, `${g}: loadfade.js comes before the fonts stylesheet`);
    assert.ok(/<button id="start"[^>]*disabled/.test(h), `${g}: the Start button must start disabled (loadfade shows the 3D view when it turns on)`);
    assert.ok(!/fontwait|stagewait/.test(h), `${g}: its own copy of the load fade (use shared/loadfade.js)`);
  }
});
test('the build copies loadfade.js and the shared title styles hold its classes', () => {
  assert.match(readFileSync('tools/build.mjs', 'utf8'), /cpSync\('shared\/loadfade\.js'/);
  const css = readFileSync('shared/title.css', 'utf8');
  for (const k of ['html.fontwait #title > *', 'html.stagewait canvas']) assert.ok(css.includes(k), `shared/title.css lacks ${k}`);
});
