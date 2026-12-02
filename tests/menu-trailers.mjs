/* The Trailer button on a game card (menu/trailers.js, docs/PLATFORM.md "Trailers on the cards"): one way for every card.
   A card names its film with data-trailer; the film is in menu/trailers/, named after the game, light enough to fetch on a press,
   and has a shot list in tools/trailer/games/ so it can be made again. No card plays a film in a way of its own. No browser is needed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';

const page = readFileSync('menu/index.html', 'utf8');
const cards = [...page.matchAll(/<a class="game[^"]*"([^>]*)>/g)].map((m) => m[1]).filter((a) => /data-game=/.test(a));
const attr = (a, name) => (a.match(new RegExp('data-' + name + '="([^"]*)"')) || [])[1];
const withFilm = cards.filter((a) => attr(a, 'trailer'));

test('menu trailers: the shared player is loaded, after the library', () => {
  assert.match(page, /<script src="library\.js"><\/script>\s*<script src="trailers\.js"><\/script>/);
  assert.ok(withFilm.length >= 1, 'no card has a trailer');
});

test('menu trailers: each film is where its card says, named after the game, small, and can be made again', () => {
  for (const a of withFilm) {
    const id = attr(a, 'game'), src = attr(a, 'trailer');
    assert.equal(src, 'trailers/' + id + '.mp4', id + ': the film is menu/trailers/<game>.mp4');
    assert.ok(existsSync('menu/' + src), id + ': menu/' + src + ' is missing');
    const kb = statSync('menu/' + src).size / 1024;
    assert.ok(kb > 20 && kb <= 6000, id + ': the menu film is ' + Math.round(kb) + ' KB; keep it under 6000 KB for phones');
    assert.ok(existsSync('tools/trailer/games/' + id + '.json'), id + ': no shot list in tools/trailer/games/');
  }
});

test('menu trailers: no film without a card, and no card with a video of its own', () => {
  const ids = withFilm.map((a) => attr(a, 'game'));
  for (const f of existsSync('menu/trailers') ? readdirSync('menu/trailers') : []) assert.ok(ids.includes(f.replace(/\.mp4$/, '')), 'menu/trailers/' + f + ' is on no card');
  assert.doesNotMatch(page, /<video\b/i, 'cards do not carry their own <video>: menu/trailers.js makes it');
});

test('menu trailers: a film plays only after a press on Trailer, in a viewer that can be closed', () => {
  const js = readFileSync('menu/trailers.js', 'utf8'), css = readFileSync('menu/library.css', 'utf8');
  assert.match(js, /pill\.textContent = 'Trailer'/, 'the button says Trailer');
  assert.match(js, /preload="none"/, 'nothing is fetched before a press');
  assert.doesNotMatch(js, /autoplay|mouseenter|IntersectionObserver|addEventListener\('scroll'/, 'no film starts by itself');
  for (const need of [/createElement\('dialog'\)/, /<video controls playsinline/, /createElement\('button'\)/, /stopImmediatePropagation/, /removeAttribute\('src'\)/]) assert.match(js, need);
  for (const need of [/\.trailer-pill\{/, /\.trailer-box\{/, /\.game\.trailer-focus \.trailer-pill/]) assert.match(css, need);
});

test('menu trailers: an admin setting, off by default', () => {
  const js = readFileSync('menu/trailers.js', 'utf8'), api = readFileSync('api/pastport.mjs', 'utf8');
  const form = readFileSync('admin/index.html', 'utf8'), dash = readFileSync('admin/dashboard.js', 'utf8');
  assert.match(js, /let SHOW_TRAILERS = false;/, 'the menu starts with trailers off');
  assert.match(js, /\.trailers === true/, 'only a saved true turns them on');
  assert.match(js, /if \(!SHOW_TRAILERS\) return;\s*for/, 'start() honours the setting');
  assert.match(api, /DEFAULTS = \{[^}]*trailers: false/, 'the server default is off');
  assert.match(api, /trailers: body\.trailers === true/, 'the server saves only true or false');
  assert.match(form, /<input type="checkbox" name="trailers">/, 'the admin Settings tab has the switch');
  assert.match(dash, /trailers: settingsForm\.elements\.trailers\.checked/, 'the admin form saves it');
});

test('menu trailers: views are counted and shown on the dashboard', () => {
  const js = readFileSync('menu/trailers.js', 'utf8'), pt = readFileSync('engine/playtest.js', 'utf8'), api = readFileSync('api/pastport.mjs', 'utf8');
  const form = readFileSync('admin/index.html', 'utf8'), dash = readFileSync('admin/dashboard.js', 'utf8');
  assert.doesNotMatch(js, /window\.PastPortTrailerViews = /, 'the list belongs to the tracker, not the menu');
  assert.match(js, /Array\.isArray\(views\)/, 'a view is recorded only while the tracker has made the list');
  assert.match(pt, /window\.PastPortTrailerViews = \[\]/, 'the tracker starts a fresh list');
  assert.match(pt, /delete window\.PastPortTrailerViews/, 'and removes it when analytics stop');
  assert.match(js, /addEventListener\('pagehide', \(\) => quiet\(false\)\)/, 'leaving the page sends no second, reason-less save');
  assert.match(api, /'progress' \? 12_288/, 'room in the progress request for the trailer views');
  assert.match(js, /pastport:trailer/, 'closing a trailer asks for a send');
  assert.match(pt, /trailers: Array\.isArray\(window\.PastPortTrailerViews\)/, 'the visit record carries the views');
  assert.match(pt, /addEventListener\('pastport:trailer'/, 'the visit is sent when a trailer closes');
  assert.match(api, /const trailers = Array\.isArray\(body\.trailers\)/, 'the server cleans the views');
  assert.match(form, /data-tab="trailers"/, 'the dashboard has a Trailers tab');
  assert.match(dash, /function drawTrailers\(/, 'the dashboard draws it');
});

