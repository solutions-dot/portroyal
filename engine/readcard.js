/* engine/readcard.js: read cards and chapter titles are written on the screen as they are SPOKEN (owner, 10 December 2026: "for cards that are information and are
   read we need the text and heading to be bigger, like half the screen, with reading effects, revealing the words as they are read, in a dramatic style", "it should
   go to the spoken word timing, exactly", "the chapter title needs writing effects too"). One module for every game; no game carries its own copy (rules 10, 18, 19).

   Two surfaces, both found by the module itself, so a game changes nothing:
     - a card read through SV.card (engine/storyvoice.js) in #card (#ctitle, #cbody, #cbtns) or Tivoli's #chcard (#chcardt, #chcardl, #chcardb):
       the heading and words are made large (fitted to about half the screen), and each word is written in when the voice says it;
     - the chapter title card #fade (#fadeT, #fadeS) and Tivoli's #chfade: the title and its line are written the same way when the card's text comes up
       (the class "txt"), from the same clock.
   The clock is the clip itself. engine/filmvoice.js says which clip is playing and how far in it is (sharedVoice().playing(): the audio clock), and
   voices/words.json (tools/audio/word-times.mjs: Vosk on the real clip) says when each on-screen word of that clip is said. So a word appears as its sound starts,
   slow or fast, and pausing or muting stops it with the voice. A clip with no entry spreads the words along its length by letters; with sound off, or no clip
   in the first 1.5 seconds, the words are written at a reading pace. A tap on the card writes the rest at once, and a button works at any time (rule 17:
   speech never traps the player). In dev test views (?auto, ?test, ?shot) every word is written at once.

   The look: the heading's words slam in out of focus with a gold glow, a gold rule draws under it, the words after it rise and sharpen one by one, the word
   being said glows gold and then cools to cream, the page glows a little with the voice's loudness, and the buttons come up when the reading ends. Reduced
   motion keeps the timing and the glow and drops the movement.
   Exports: dressCard(title, expected) called by SV.card; wordsFor(file); fitCard(root). */
import { sharedVoice } from './filmvoice.js';
import { AU } from './audio.js';
import { watchCaptions } from './capline.js';

const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
const quick = typeof location !== 'undefined' && typeof __DEV__ !== 'undefined' && __DEV__ && /[?&](auto|test|shot)\b/.test(location.search);
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const $id = (id) => document.getElementById(id);
/* every surface: its root, and finders for its heading, its words (a list of elements) and its buttons. Tivoli's aftermath and fight-read cards have a plain h2 and p
   children and no ids, so a surface is described by elements, not only by ids. */
const SETS = [
  { root: 'card', fit: true, title: () => $id('ctitle'), body: () => [$id('cbody')], btns: () => $id('cbtns') },
  { root: 'chcard', fit: true, title: () => $id('chcardt'), body: () => [$id('chcardl')], btns: () => $id('chcardb') },
  { root: 'aftercard', fit: true, title: (r) => r.querySelector(':scope > h2'), body: (r) => [...r.querySelectorAll(':scope > p')], btns: (r) => r.querySelector(':scope > .row') },
  { root: 'readcard', fit: true, title: (r) => r.querySelector(':scope > h2'), body: (r) => [...r.querySelectorAll(':scope > p')], btns: (r) => r.querySelector(':scope > .row') },
  { root: 'fade', fit: false, fade: true, title: () => $id('fadeT'), body: () => [$id('fadeS')] },
  { root: 'chfade', fit: false, fade: true, title: () => $id('chfadeT'), body: () => [$id('chfadeS')] },
];
const LEAD = 0.05;       /* a word is written a moment before its sound, so it is there as it is heard */
const PACE = 0.3, PACE_FADE = 0.09;   /* seconds a word takes with no voice (a chapter title card is on screen only a few seconds, so it writes faster), plus a pause after punctuation */
const WAIT = 1.5, WAIT_FADE = 0.9;   /* how long to wait for a clip to start before writing at reading pace */

/* ---------- the timings ---------- */
let words = null, wordsIn = false;
/* the timings are asked for as soon as this module loads, so they are there before the first card; a card that is read before they arrive refreshes its times when they do */
function loadWords() {
  if (words) return; words = {};
  try { fetch('voices/words.json').then((r) => (r.ok ? r.json() : {})).then((j) => { words = j || {}; wordsIn = true; }).catch(() => { wordsIn = true; }); } catch (e) { wordsIn = true; /* no timings: the words are spread along the clip */ }
}
if (typeof document !== 'undefined') loadWords();
export function wordsFor(file) {
  loadWords();
  const f = String(file || '').replace(/^\.?\/?voices\//, '');
  return words[f] && words[f].w;
}

/* ---------- the look ---------- */
const CSS = `
.rw{display:inline-block}
.rc-hide .rw:not(.on){opacity:0;transform:translateY(.18em);filter:blur(.05em)}
.rc-hide .rt .rw:not(.on){transform:translateY(.1em) scale(1.06);filter:blur(.06em);letter-spacing:.03em}
.rc-hide .rw{transition:opacity .5s ease-out,transform .6s cubic-bezier(.2,.8,.3,1),filter .5s ease-out,letter-spacing .6s ease-out,color 1.6s ease-out,text-shadow 1.6s ease-out}
.rc-hide .rw.now{color:#f4e2b4;text-shadow:0 0 .4em rgba(255,200,90,.22);transition:opacity .5s ease-out,transform .6s cubic-bezier(.2,.8,.3,1),filter .5s ease-out,letter-spacing .6s ease-out,color .25s,text-shadow .25s}
.rc-hide .rt .rw.now{text-shadow:0 0 .3em rgba(255,214,120,.3)}
.rc-still .rw{transition:none}
@media (prefers-reduced-motion:reduce){.rc-hide .rw:not(.on),.rc-hide .rt .rw:not(.on){transform:none;filter:none;letter-spacing:inherit}}
/* the heading's rule draws once the heading is written */
.rc-hide .rt{position:relative}
.rc-hide .rt::after{content:"";display:block;height:.055em;margin:.28em auto 0 0;width:min(100%,9em);background:linear-gradient(90deg,#e8b923,rgba(232,185,35,0));transform:scaleX(0);transform-origin:left;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
#fadeT.rt::after,#chfadeT.rt::after{margin-inline:auto;background:linear-gradient(90deg,rgba(232,185,35,0),#e8b923,rgba(232,185,35,0))}
.rc-hide .rt.rt-done::after{transform:scaleX(1)}
/* a read card: big, fitted to the screen (fitCard sets --u, the body size in px), left-aligned, with a glow that follows the voice */
html body :is(#card,#chcard,#aftercard,#readcard).rc{--u:26px}
html body :is(#card,#chcard,#aftercard,#readcard).rc::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 42%,rgba(232,185,35,calc(.03 + var(--rc-voice,0) * .05)),transparent 70%)}
html body :is(#card,#chcard).rc :has(>:is(#cbtns,#chcardb)){width:min(88vw,62rem)!important;max-width:none!important;min-width:0!important;gap:calc(var(--u) * .75)!important}
html body :is(#card,#chcard).rc :is(#ctitle,#chcardt),html body :is(#aftercard,#readcard).rc>h2{font-size:calc(var(--u) * 2.15)!important;line-height:1.02!important;text-align:left!important;max-width:none!important;margin:0!important;text-wrap:balance}
html body :is(#card,#chcard).rc :is(#cbody,#chcardl){width:100%!important;min-width:0!important}
html body :is(#card,#chcard).rc :is(#cbody,#chcardl) p,html body :is(#aftercard,#readcard).rc>p{font-size:var(--u)!important;line-height:1.5!important;max-width:none!important;margin:0 0 calc(var(--u) * .5)!important;text-align:left!important}
html body :is(#card,#chcard,#aftercard,#readcard).rc.rc-hide:not(.rc-done) :is(#cbtns,#chcardb,.row){opacity:.35;transition:opacity .7s}
html body :is(#card,#chcard,#aftercard,#readcard).rc.rc-done :is(#cbtns,#chcardb,.row){opacity:1;transition:opacity .7s}
html body :is(#card,#chcard,#aftercard,#readcard).rc.rc-hide{cursor:pointer}
/* the "Who you are" card is centred (owner, 22 November 2026): title, rule, words and button */
html body #card.youcard.rc :is(#ctitle,#cbody p){text-align:center!important}
html body #card.youcard.rc #ctitle::after{margin-inline:auto;background:linear-gradient(90deg,rgba(232,185,35,0),#e8b923,rgba(232,185,35,0))}
html body #card.youcard.rc #cbtns{justify-content:center}
/* the end screen is centred too, in every game (owner, 10 December 2026: "this text must be centered at the end"): title, rule, words and the
   "Three things you learned" line sit over the centred pictures and buttons (engine/recap.js); the rule grows from its middle, not from the left */
html body :is(#card,#chcard).recapcard.rc :is(#ctitle,#chcardt,#cbody p,#chcardl p,.recaphead){text-align:center!important}
html body :is(#card,#chcard).recapcard.rc :is(#ctitle,#chcardt)::after{margin-inline:auto;transform-origin:center;background:linear-gradient(90deg,rgba(232,185,35,0),#e8b923,rgba(232,185,35,0))}
`;
function css() {
  if (typeof document === 'undefined' || document.getElementById('readCardCss')) return;
  const st = document.createElement('style'); st.id = 'readCardCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
}

/* wrap each word of el in <span class="rw">, keeping its spaces and any inner markup; returns the spans in order */
function wrap(el) {
  el.querySelectorAll('.rw').forEach((s) => s.replaceWith(document.createTextNode(s.textContent))); el.normalize();   /* a card used again: take off the last reading's spans first */
  const out = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const parts = n.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
    for (const p of parts) {
      if (!p) continue;
      if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); continue; }
      const s = document.createElement('span'); s.className = 'rw'; s.textContent = p; frag.appendChild(s); out.push(s);
    }
    n.parentNode.replaceChild(frag, n);
  }
  return out;
}

/* ---------- fitting: the largest body size at which the card fits the screen ---------- */
/* how tall the card's content is: from its first child's top to its last child's bottom (Tivoli's card is the whole screen itself, so its own height says nothing) */
const extent = (el) => { const f = el.firstElementChild, l = el.lastElementChild; return f && l ? l.getBoundingClientRect().bottom - f.getBoundingClientRect().top : el.getBoundingClientRect().height; };
export function fitCard(root, set) {
  const btn = set.btns(root), inner = btn && btn.parentElement; if (!inner) return;
  const portrait = innerWidth < innerHeight;
  const hi = Math.min(44, innerHeight * 0.062, Math.max(innerWidth * 0.03, portrait ? innerWidth * 0.052 : 0, 16)), lo = 13, room = innerHeight * (portrait ? 0.7 : 0.66);   /* about half the screen, never more than two thirds */
  let a = lo, b = Math.max(lo, hi);
  for (let i = 0; i < 9; i++) {
    const m = (a + b) / 2; root.style.setProperty('--u', m.toFixed(1) + 'px');
    if (extent(inner) <= room) a = m; else b = m;
  }
  root.style.setProperty('--u', a.toFixed(1) + 'px');
}

/* ---------- one reveal at a time ---------- */
let active = null;
function stopActive() { if (active) { active.cancel(); active = null; } }
if (typeof addEventListener === 'function') addEventListener('resize', () => { if (active && active.root && active.fit && !active.root.hidden) fitCard(active.root, active.fit); });
/* when the card closes, it goes back to the game's own look */
function watchHide(root) {
  if (root.__rcHide) return; root.__rcHide = true;
  new MutationObserver(() => { if (root.hidden) { stopActive(); root.classList.remove('rc', 'rc-hide', 'rc-done', 'rc-still'); root.style.removeProperty('--rc-voice'); } }).observe(root, { attributes: true, attributeFilter: ['hidden'] });
}

function begin(set, root, { read }) {
  stopActive();
  const T = set.title(root), Bs = set.body(root).filter(Boolean);
  if (!T || !norm(T.textContent)) return;
  css();
  const FV = sharedVoice(), ts = wrap(T), bs = Bs.flatMap((e) => wrap(e)), all = [...ts, ...bs];
  if (!all.length) return;
  T.classList.add('rt');
  root.classList.add('rc-hide'); if (!set.fade) root.classList.add('rc');
  if (set.fit) { fitCard(root, set); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (active && active.root === root) fitCard(root, set); }); }
  const nT = ts.length;
  let shown = 0, t0 = performance.now(), file = null, spans = null, last = -1, ended = false, raf = 0, done = false, nowI = -1, pausedAt = 0;
  const show = (i) => { all[i].classList.add('on'); if (i === nT - 1 || (nT === 0 && i === 0)) T.classList.add('rt-done'); };
  const finish = () => {
    if (done) return; done = true; cancelAnimationFrame(raf);
    for (let i = shown; i < all.length; i++) all[i].classList.add('on');
    if (nowI >= 0) all[nowI].classList.remove('now');
    T.classList.add('rt-done'); root.classList.add('rc-done'); root.style.removeProperty('--rc-voice');
  };
  if (quick) { root.classList.add('rc-still'); finish(); active = { cancel() {}, root, fit: set.fit && set }; watchHide(root); return; }
  /* the times of every word, from the playing clip's entry, or spread along its length, or at reading pace (no voice) */
  const timesFor = (p) => {
    const w = wordsFor(p.file);
    if (w && w.length === all.length) return w;
    const wt = all.map((s) => s.textContent.length + 2 + (/[.!?]$/.test(s.textContent) ? 5 : /[,;:]$/.test(s.textContent) ? 2 : 0)), sum = wt.reduce((a, b) => a + b, 0), span = Math.max(0.5, p.dur - 0.3);
    let at = 0.12; return wt.map((x) => { const s = at; at += span * x / sum; return [s, at]; });
  };
  const paced = () => { const k = set.fade ? PACE_FADE : PACE; let at = 0; return all.map((s) => { const a = at; at += k + (/[.!?]$/.test(s.textContent) ? k * 1.5 : /[,;:]$/.test(s.textContent) ? k * 0.7 : 0); return [a, at]; }); };
  let pace = null, sawVoice = false, lastShow = 0, approx = false, heldAt = 0;
  const tick = () => {
    if (done) return;
    if (!root.isConnected || root.hidden || (set.fade && !root.classList.contains('txt') && !root.classList.contains('on'))) { finish(); return; }
    const p = FV.playing(), now = performance.now();
    let t = -1, tm = null;
    if (p && AU.on && !sawVoice && p.t < 0.05) heldAt ||= now; else if (p && p.t >= 0.05) heldAt = 0;
    const stuck = !!heldAt && (now - heldAt) / 1000 > (set.fade ? WAIT_FADE : WAIT);   /* a clip that has begun but not moved (still loading on a slow line): write at reading pace, never an empty card */
    if (p && AU.on && !stuck && (!pace || p.t >= 0.05)) {
      pace = null;   /* a clip that was slow to load and is now really playing takes over from the reading-pace fallback; words already written stay */
      if (p.file !== file) { file = p.file; spans = timesFor(p); approx = !wordsIn; }
      else if (approx && wordsIn) { spans = timesFor(p); approx = false; }   /* the timings arrived after this clip began: use them from now on */
      t = p.t; tm = spans; if (p.t >= 0.05) sawVoice = true; ended = false;
    } else if (sawVoice) {
      ended = true;   /* the clip is over: write whatever is left */
    } else if (stuck || pace || !AU.on || (now - t0) / 1000 > (set.fade ? WAIT_FADE : WAIT)) {
      pace ||= { at: now, w: paced() }; t = (now - pace.at) / 1000; tm = pace.w;
    }
    if (ended) { finish(); return; }
    if (tm) {
      /* a word is written when its sound starts; words already well behind the voice (the title card's voice starts a moment before its words come up) are written a few at a time, not all at once */
      while (shown < all.length && tm[shown][0] - LEAD <= t && (tm[shown][0] > t - 0.3 || now - lastShow >= 90)) { show(shown); shown++; lastShow = now; }
      /* the word being said glows, and cools after */
      let cur = -1; for (let i = Math.max(0, shown - 1); i >= 0 && i >= shown - 3; i--) if (tm[i][0] <= t && t < tm[i][1] + 0.08) { cur = i; break; }
      if (cur !== nowI) { if (nowI >= 0) all[nowI].classList.remove('now'); if (cur >= 0) all[cur].classList.add('now'); nowI = cur; }
      if (shown >= all.length && (!p || t >= tm[all.length - 1][1] + 0.4)) { finish(); return; }
    }
    if (!set.fade) { const lv = FV.level(); if (Math.abs(lv - last) > 0.02) { last = lv; root.style.setProperty('--rc-voice', lv.toFixed(2)); } }
    raf = requestAnimationFrame(tick);
  };
  const skip = (e) => { if (e.target.closest && e.target.closest('button,a,.btn')) return; finish(); };
  if (!set.fade) root.addEventListener('pointerdown', skip);
  active = { root, fit: set.fit && set, cancel() { finish(); root.removeEventListener('pointerdown', skip); } };
  raf = requestAnimationFrame(tick);
  watchHide(root);
}

/* a card that is read but not written out (the silent What happened card, a chapter-end card): bigger words, shown at once */
function plain(set, root) {
  css(); stopActive(); root.classList.add('rc', 'rc-still', 'rc-done'); if (set.fit) fitCard(root, set); watchHide(root);
}

/* SV.card calls this with the card's title and whether a clip is read; the game fills the card's words just after, so this waits for them (up to a few frames) */
export function dressCard(title, { read = true } = {}) {
  if (typeof document === 'undefined') return;
  const want = norm(title); let tries = 0;
  const go = () => {
    for (const set of SETS.filter((s) => !s.fade)) {
      const root = $id(set.root), T = root && set.title(root);
      if (root && T && !root.hidden && norm(T.textContent) === want) { (read ? begin : (s, r) => plain(s, r))(set, root, { read }); return; }
    }
    if (++tries < 6) requestAnimationFrame(go);
  };
  queueMicrotask(go);
}

/* the chapter title card: when its text comes up (the class "txt"), its title and line are written, whoever drives the fade */
function watchFades() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  const hook = () => {
    for (const set of SETS.filter((s) => s.fade)) {
      const root = $id(set.root); if (!root || root.__rcWatched) continue; root.__rcWatched = true;
      let was = false;
      new MutationObserver(() => {
        const on = root.classList.contains('txt');
        if (on && !was) { const T = set.title(root); if (T && norm(T.textContent)) begin(set, root, { read: true }); }
        if (!on && was) { stopActive(); for (const e of [set.title(root), ...set.body(root)]) e && e.classList.remove('rt', 'rt-done'); root.classList.remove('rc-hide', 'rc-done'); }
        was = on;
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  setTimeout(hook, 1500); setTimeout(hook, 5000);   /* a game that builds #fade late */
}
watchFades();
watchCaptions({ FV: { playing: () => sharedVoice().playing() }, wordsFor, quick });   /* the film caption: one line at a time (engine/capline.js) */
