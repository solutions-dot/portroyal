/* The Watch button on a game card (menu/watch.js, docs/PLATFORM.md "The Watch button on a card"): one way for every card.
   A card whose story can be watched says data-watch; a press goes to the game in Watch mode through the card's own link.
   Only a game with a Watch adapter (engine/watch.js) may say it, and no card makes a Watch button of its own. No browser is needed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { watchQuery } from '../engine/watch.js';

const page = readFileSync('menu/index.html', 'utf8'), js = readFileSync('menu/watch.js', 'utf8'), css = readFileSync('menu/library.css', 'utf8');
const cards = [...page.matchAll(/<a class="game[^"]*"([^>]*)>/g)].map((m) => m[1]).filter((a) => /data-game=/.test(a));
const attr = (a, name) => (a.match(new RegExp('data-' + name + '="([^"]*)"')) || [])[1];
const watchable = cards.filter((a) => /\bdata-watch\b/.test(a)).map((a) => attr(a, 'game'));
const adapter = (g) => existsSync(`games/${g}/src`) && readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).some((f) => /createWatch\(\{/.test(readFileSync(`games/${g}/src/${f}`, 'utf8')));

test('menu watch: the shared button is loaded, after the library and the trailers', () => {
  assert.match(page, /<script src="library\.js"><\/script>\s*<script src="trailers\.js"><\/script>\s*<script src="watch\.js"><\/script>/);
});

test('menu watch: Port Royal can be watched from its card', () => {
  assert.ok(watchable.includes('port-royal'), 'the Port Royal card says data-watch (owner, 13 December 2026)');
});

test('menu watch: only a game with a Watch adapter says data-watch', () => {
  for (const g of watchable) assert.ok(adapter(g), g + ': the card says data-watch, but the game has no createWatch({ ... }) adapter (docs/ENGINE.md, "Watch mode")');
});

test('menu watch: no card makes a Watch button or a Watch address of its own', () => {
  assert.doesNotMatch(page, /watch-pill|watch-key/, 'the pill and its button are made by menu/watch.js');
  for (const a of cards) assert.doesNotMatch(a, /href="[^"]*[?&]watch/, attr(a, 'game') + ': the card links to the game; menu/watch.js adds ?watch on a press');
  for (const f of ['menu/library.js', 'menu/trailers.js', 'menu/site.js', 'menu/intro.js']) assert.doesNotMatch(readFileSync(f, 'utf8'), /[?&]watch\b|watch-pill/, f + ': the Watch button lives in menu/watch.js');
});

test('menu watch: the button says Watch, has a real button for the keyboard, and leaves through the card', () => {
  assert.match(js, /pill\.textContent = 'Watch'/, 'the button says Watch');
  assert.match(js, /querySelectorAll\('a\.game\[data-watch\]'\)/, 'every card with data-watch, and only those');
  assert.match(js, /createElement\('button'\)/, 'a real button for the keyboard and for screen readers');
  assert.match(js, /'Watch the story: ' \+ name/, 'the real button names the story');
  assert.match(js, /c\.click\(\)/, 'the keyboard button leaves through the card, so the library\'s rules apply');
  assert.doesNotMatch(js, /stopImmediatePropagation|stopPropagation|preventDefault/, 'a press on the pill goes on to the card\'s own listeners and its link');
  assert.doesNotMatch(js, /location\.(href|assign|replace)\s*[=(]/, 'the browser follows the card\'s link: nothing is sent there by hand');
  assert.doesNotMatch(js, /fetch\(|prefetch|autoplay|mouseenter|IntersectionObserver/, 'nothing is fetched or played before a press');
});

test('menu watch: the pill looks like the Trailer pill, and both share one row with Go there', () => {
  assert.match(css, /\.trailer-pill,\.watch-pill\{display:inline-flex[^}]*min-height:56px/, 'a finger-sized pill, the same as the Trailer');
  assert.match(css, /\.game\.watch-focus \.watch-pill\{outline:/, 'the pill lights when its keyboard button has the focus');
  assert.match(css, /@media \(max-width:760px\)\{\.acts\{[^}]*\}\.watch-pill\{order:2\}\.trailer-pill\{order:3\}\}/, 'phones: Go there first, where it has always been');
  for (const f of ['menu/watch.js', 'menu/trailers.js']) assert.match(readFileSync(f, 'utf8'), /go\.parentNode\.classList\.contains\('acts'\) \? go\.parentNode : null/, f + ': reuses the row when the other pill made it');
});

/* run menu/watch.js on a made-up page, to try the address and the one-press aim */
function fakeMenu(href, search = '') {
  const timers = [];
  const el = (tag) => ({ tag, className: '', textContent: '', kids: [], attrs: {}, dataset: {}, listeners: {}, parentNode: null, classList: { contains() { return false; }, add() {}, remove() {} },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, appendChild(k) { k.parentNode = this; this.kids.push(k); return k; },
    insertBefore(k, ref) { k.parentNode = this; const i = this.kids.indexOf(ref); this.kids.splice(i < 0 ? this.kids.length : i, 0, k); return k; }, addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); } });
  const go = el('span'); go.className = 'play'; const text = el('div'); text.appendChild(go);
  const card = el('a'); card.dataset.game = 'port-royal'; card.attrs.href = href; card.clicks = [];
  Object.defineProperty(card, 'href', { get() { return new URL(this.attrs.href, 'https://example.test/' + search).href; } });
  card.querySelector = (q) => (q === '.play' ? go : q === 'h2' ? { textContent: ' Port Royal Earthquake ' } : null);
  card.after = (k) => { card.key = k; }; card.click = () => card.clicks.push(card.getAttribute('href'));
  const document = { readyState: 'complete', querySelectorAll: (q) => (q === 'a.game[data-watch]' ? [card] : []), createElement: el, addEventListener() {} };
  const window = {}; const ctx = { document, window, location: { href: 'https://example.test/' + search }, URL, setTimeout: (fn) => { timers.push(fn); return timers.length; } };
  vm.runInNewContext(js, ctx);
  return { card, go, text, window, runTimers: () => { for (const fn of timers.splice(0)) fn(); } };
}

test('menu watch: the Watch address is the card\'s own, with ?watch, and the game reads it as the whole story', () => {
  const { window } = fakeMenu('games/port-royal/site/');
  const at = window.PastPortWatch.address;
  assert.equal(at('https://example.test/games/port-royal/site/'), 'https://example.test/games/port-royal/site/?watch');
  assert.equal(at('https://example.test/games/port-royal/site/?testing=1'), 'https://example.test/games/port-royal/site/?watch&testing=1', 'other words in the address are kept');
  assert.equal(at('https://example.test/games/port-royal/site/?watch=film'), 'https://example.test/games/port-royal/site/?watch', 'never the film cut from the menu');
  assert.deepEqual(watchQuery(new URL(at('https://example.test/games/port-royal/site/')).search), { film: false, from: 0 }, 'the viewer\'s Watch mode, from the start');
});

test('menu watch: a press aims the card at the Watch address for that one press, then back at the game', () => {
  const { card, go, text, runTimers } = fakeMenu('games/port-royal/site/');
  const acts = text.kids[0]; assert.equal(acts.className, 'acts', 'Go there is wrapped in the row');
  assert.deepEqual(acts.kids.map((k) => k.className), ['watch-pill', 'play'], 'Watch, then Go there');
  assert.equal(acts.kids[0].textContent, 'Watch'); assert.equal(go.parentNode, acts);
  assert.equal(card.key.textContent, 'Watch the story: Port Royal Earthquake');
  /* a press on Go there leaves the card alone */
  for (const fn of card.listeners.click) fn({ target: { closest: () => null } });
  assert.equal(card.getAttribute('href'), 'games/port-royal/site/');
  /* a press on the pill */
  for (const fn of card.listeners.click) fn({ target: { closest: (q) => (q === '.watch-pill' ? {} : null) } });
  assert.equal(card.getAttribute('href'), 'https://example.test/games/port-royal/site/?watch', 'the link the browser follows is the Watch address');
  runTimers(); assert.equal(card.getAttribute('href'), 'games/port-royal/site/', 'and it goes back to the game for the next press');
  /* the keyboard button: through the card */
  for (const fn of card.key.listeners.click) fn();
  assert.deepEqual(card.clicks, ['https://example.test/games/port-royal/site/?watch'], 'the card is pressed while it points at the Watch address');
  runTimers(); assert.equal(card.getAttribute('href'), 'games/port-royal/site/');
  /* a middle press opens a new tab on the Watch address too */
  assert.ok(card.listeners.auxclick && card.listeners.auxclick.length === 1, 'the middle mouse button is heard');
});
