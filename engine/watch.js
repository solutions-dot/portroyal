/* engine/watch.js: Watch mode. The story plays itself at true speed, so a person can sit back and watch it like a film
   (owner, 13 December 2026: "play through videos that persons can just watch .. with an intro and an ending .. featuring the entire story").
   One model for every game (CLAUDE.md rule 10): the game hands over a few hooks, the engine does the watching. docs/ENGINE.md, "Watch mode".

   The page address decides it (WATCHING is null in ordinary play, and then nothing here runs):
     ?watch           the whole story, with a small bar: Pause, and Play it yourself
     ?watch=3         the same, from chapter 3 (counting from 1)
     ?watch=film      the film cut, for a recording: a title card first, read aloud with the game's own opening narration, an ending card
                      last, and nothing on the screen but the story
     &from=3          with film: start at chapter 3

   What the watcher does, the same in every game:
     1. It follows the gold arrow. It walks, at the game's own walking speed, to what the story needs next (hooks.target), by the game's own way
        round walls (hooks.route), and uses it when it gets there, as a tap would.
     2. On the way it stops once for each person or thing the game says is worth seeing (hooks.extras), the one farthest from the story's
        next stop first, so the walk closes in and never doubles back.
     3. Every line is heard. A spoken line stays until its voice has ended and a breath has passed (voiceBusy). A line with no voice stays as
        long as it takes to read (readTime).
     4. A question is answered the way the game says a film should answer it (hooks.choice, hooks.cardButton). The pick lights up for a moment
        before it is pressed, so the viewer sees what was chosen.
     5. A scene that plays by itself (a look, a cinematic, a chapter title) is never touched: the watcher waits (hooks.holding).
     6. If it ever stands still, cannot reach a place, has to be moved there, or a speaker is hidden behind somebody else (hooks.speaker,
        hiddenBy), it says so in W.faults. A fault is found by a check, not in a film.

   Watching never changes what a player has saved: a game keeps its Watch run under its own key (see the game's use of WATCHING), and the
   once-per-device cards (engine/hud.js onceWhenClear) show every time in a Watch run and are not marked as seen.

     const WATCH = createWatch({
       title: 'Port Royal', years: '1690 to 1692',     the film's title card and ending card
       ready: () => true,                               the game has loaded enough to begin
       begin: (chapter) => {},                          start the story (chapter 0), or open that chapter (0-based)
       pos: () => [x, z],                               where the player stands
       walk: (to) => {},                                walk toward [x, z] with the game's own movement; null stops
       route: (to) => [x, z],                           the next step on the way to `to` (default: straight there)
       step: (from, to) => [x, z],                      the game's own collision: where a body at `from` ends up if it tries to go to `to`
                                                        (the watcher uses it to find a way round a crate or a person: planPath)
       target: () => ({ key, at: [x, z], r, go }),      what the story needs now. No `go` means "walk there". null means "wait".
                                                        `stand: [x, z]` is where a viewer should stand to see it (two men who face each other
                                                        are seen from the side, not from behind one of them); without it, anywhere within reach
       extras: () => [{ key, at, r, go }],              people and things worth seeing once, offered when it suits the story
       holding: () => false,                            a scene is playing by itself
       tidy: () => {},                                  close anything a viewer should not see open (the journal, the chapter list)
       choice: (texts) => 0,                            which answer to give in a talk (default: the first)
       cardButton: (title, texts) => 0,                 which button to press on a card (default: the first that is not a way out)
       ended: () => false,                              the story is over (its last card is on the screen, or its last words have gone)
       speaker: () => ({ eye, head, others }),          who is speaking now, for the check that nobody stands in front of them: eye and head
                                                        are [x, y, z], others are the other bodies in the place, each [x, z, top]. null: no check
       chapter: () => '1690: Arrival',                  the name of the chapter now playing: W.chapters keeps the second each one began
                                                        (the film recorder prints them as the YouTube chapter marks)
       jump: (to) => {},                                last resort when stuck: put the player there (logged as a fault)
       voiceBusy: SV.busy,                              a voice is speaking, or in the breath after it
     });
     ...in the frame loop:  WATCH.tick(dt)

   The pure parts (watchQuery, readTime, lineDone, nextStop, defaultButton, planPath, hiddenBy) are tested in tests/watch.mjs. */
import { AU, audioInit } from './audio.js';

export const READ = {
  base: 1.2, word: 0.34, min: 1.8, max: 10,   /* a line with no voice: seconds on screen = base + word * words, kept between min and max */
  spoken: 0.9,   /* a voice heard for at least this long counts as "the line was spoken" */
  beat: 0.5,     /* a breath between a line ending and the press that moves on */
  pick: 1.1,     /* how long a chosen answer stays lit before it is pressed */
  settle: 0.5,   /* standing still in front of a person or a thing before using it */
  end: 2.5,      /* the last card stays this long after it has been read */
  intro: 5.5,    /* the film's title card, when it has no narration (with one, it stays until the voice has ended) */
  outro: 8,      /* the film's ending card */
  stall: 25,     /* nothing to do and nothing changing for this long is a fault */
  stuck: 3.5,    /* walking and not getting anywhere for this long is a fault */
};

/* ?watch, ?watch=3, ?watch=film (&from=3). null when the page is not in Watch mode. */
export function watchQuery(search) {
  const q = new URLSearchParams(search || ''); if (!q.has('watch')) return null;
  const v = (q.get('watch') || '').toLowerCase(), film = v === 'film';
  const n = parseInt(q.get('from') ?? v, 10);
  return { film, from: Number.isFinite(n) && n > 1 ? n - 1 : 0 };
}
export const WATCHING = typeof location !== 'undefined' ? watchQuery(location.search) : null;

/* seconds a line with no voice stays on the screen */
export function readTime(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(READ.min, Math.min(READ.max, READ.base + READ.word * words));
}

/* May the watcher move on from this line or card?  shown: seconds it has been up; spoke: seconds a voice was heard over it; voice: speaking now */
export function lineDone({ shown, spoke, voice, text }) {
  if (voice) return false;
  if (spoke >= READ.spoken) return true;   /* it was spoken, and the voice (with its breath) has ended */
  return shown >= readTime(text);
}

/* Where next: an extra not yet seen, else the story's own target. With a target to end at, the extra farthest from it comes first, so the walk
   closes in on the target and does not double back; with no target, the nearest comes first. */
export function nextStop(pos, target, extras, seen) {
  const end = target && target.at ? target.at : null;
  let best = null, bs = Infinity;
  for (const e of extras || []) {
    if (!e || !e.at || seen.has(e.key)) continue;
    const score = end ? -Math.hypot(end[0] - e.at[0], end[1] - e.at[1]) : Math.hypot(pos[0] - e.at[0], pos[1] - e.at[1]);
    if (score < bs) { bs = score; best = e; }
  }
  if (best) return { ...best, extra: true };
  return end ? { ...target, extra: false } : null;
}

/* Is a speaker's head hidden from the eye by somebody who stands between? eye and head are [x, y, z]; each other body is [x, z, top] (where
   it stands and how tall it is). The line of sight to the middle of the head must pass more than `body` metres from the middle of every other
   body, or over its top. Returns the place in `others` of the one in the way, or -1. (A head half seen past a shoulder is not called hidden.) */
export function hiddenBy(eye, head, others, { body = 0.2 } = {}) {
  const dx = head[0] - eye[0], dz = head[2] - eye[2], L2 = dx * dx + dz * dz; if (L2 < 1e-6) return -1;
  for (let i = 0; i < (others || []).length; i++) {
    const o = others[i]; if (!o) continue;
    const t = ((o[0] - eye[0]) * dx + (o[1] - eye[2]) * dz) / L2; if (t <= 0.04 || t >= 0.96) continue;   /* beside the eye, or standing where the speaker stands */
    const y = eye[1] + (head[1] - eye[1]) * t;
    if (Math.hypot(eye[0] + dx * t - o[0], eye[2] + dz * t - o[1]) < body && y < (o[2] ?? 1.75)) return i;
  }
  return -1;
}

const WAY_OUT = /^(not now|another time|maybe another time|stay|stay here|cancel|later|no,? keep playing|back)$/i;
/* the button a film presses on a card when the game does not say: the first that is not a way out */
export function defaultButton(texts) { const i = texts.findIndex((t) => !WAY_OUT.test(String(t).trim())); return i < 0 ? 0 : i; }

/* A way round what stands in the way (a crate on a pier, a man with a load, a table). `step(from, to)` is the game's own collision: where a body
   standing at `from` ends up if it tries to go to `to`. The search (A*) is over spots a body can stand on, a `cell` apart, and ends at the first
   spot that is `gain` metres nearer to `to` than the start, or within `reach` of it. It never looks farther than `gain + margin` metres from the
   start. Returns the corner points to walk through, in order, or null when there is no way (the watcher then says so: a fault, not a guess). */
export function planPath(from, to, step, { cell = 0.3, reach = 0.6, gain = 5, margin = 4, max = 4000 } = {}) {
  const at = (i, j) => [from[0] + i * cell, from[1] + j * cell];
  const free = (a, b) => { let p; try { p = step(a, b); } catch (e) { return false; } return !!p && Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.06; };
  const D = Math.hypot(to[0] - from[0], to[1] - from[1]), goal = Math.max(reach, D - gain), far = gain + margin;
  if (D <= goal) return [];
  const h = (p) => Math.max(0, Math.hypot(to[0] - p[0], to[1] - p[1]) - goal);
  const open = [{ i: 0, j: 0, g: 0, f: h(from), prev: null }], best = new Map([['0,0', 0]]);
  let end = null, seen = 0;
  while (open.length && seen++ < max) {
    let k = 0; for (let n = 1; n < open.length; n++) if (open[n].f < open[k].f) k = n;
    const cur = open.splice(k, 1)[0], p = at(cur.i, cur.j);
    if (cur.g > (best.get(cur.i + ',' + cur.j) ?? Infinity)) continue;
    if (Math.hypot(to[0] - p[0], to[1] - p[1]) <= goal) { end = cur; break; }
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue;
      const i = cur.i + di, j = cur.j + dj, q = at(i, j), key = i + ',' + j, g = cur.g + (di && dj ? 1.4142 : 1) * cell;
      if (Math.hypot(q[0] - from[0], q[1] - from[1]) > far || g >= (best.get(key) ?? Infinity) || !free(p, q)) continue;
      if (di && dj && (!free(p, at(cur.i + di, cur.j)) || !free(p, at(cur.i, cur.j + dj)))) continue;   /* never cut a corner */
      best.set(key, g); open.push({ i, j, g, f: g + h(q), prev: cur });
    }
  }
  if (!end) return null;
  const pts = []; for (let n = end; n; n = n.prev) pts.unshift(at(n.i, n.j));
  /* keep only the corners: from each point, go straight to the farthest later point that can be walked to in a straight line */
  const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / (cell / 2))); let p = a; for (let s = 1; s <= n; s++) { const q = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]; if (!free(p, q)) return false; p = q; } return true; };
  const out = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clear(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  return out;
}

const CSS = `
body.watching #stick,body.watching #hint,body.watching #talk,body.watching .tbub,body.watching #act,body.watching #nudge,body.watching .cine-skip{display:none!important}
body.watching :is(#topr,#fbexit,#jrow,#exitbtn,#sound){display:none!important}
body.watching.watchfilm #goal{opacity:0!important}
#watchshield{position:fixed;inset:0;z-index:2147483000;background:transparent;touch-action:none}
#watchbar{position:fixed;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:2147483200;display:flex;flex-direction:row-reverse;gap:8px;align-items:center;font:600 15px/1 system-ui,sans-serif}
@media (max-width:560px){#watchbar .wb-tag{display:none}}
#watchbar button,#watchbar a{appearance:none;border:1px solid rgba(255,226,140,.55);background:rgba(20,14,8,.72);color:#ffe9b0;border-radius:999px;min-height:44px;padding:0 16px;font:inherit;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
#watchbar button:focus-visible,#watchbar a:focus-visible{outline:3px solid #ffe28c;outline-offset:2px}
#watchbar .wb-tag{color:#fff;opacity:.85;padding:0 6px;text-shadow:0 1px 3px #000}
#watchcard{position:fixed;inset:0;z-index:2147483100;background:#0b0906;color:#f6ecd4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2.2vh;padding:6vh 6vw;opacity:0;pointer-events:none;transition:opacity 900ms ease}
#watchcard.on{opacity:1;pointer-events:auto}
#watchcard.cut{transition:none}
#watchcard>*{animation:watchin 1.1s ease both}
@keyframes watchin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#watchcard img{width:min(46vw,62vh);height:auto;max-height:44vh;object-fit:contain}
#watchcard h1{font:400 clamp(30px,6.2vw,84px)/1.08 "IM Fell English",Georgia,"Times New Roman",serif;margin:0}
#watchcard p{font:italic 400 clamp(18px,2.7vw,36px)/1.25 "IM Fell English",Georgia,"Times New Roman",serif;margin:0;opacity:.92}
#watchcard .wc-words{font:400 clamp(15px,2.05vw,27px)/1.45 Georgia,"Times New Roman",serif;max-width:36em;opacity:.95;margin-top:1vh}
#watchcard .wc-small{font:600 clamp(13px,1.5vw,20px)/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.7}
#watchcard .wc-btns{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:1vh}
#watchcard .wc-btns a,#watchcard .wc-btns button{appearance:none;border:0;border-radius:12px;min-height:52px;padding:0 26px;background:#e2b657;color:#241505;font:700 18px/1 system-ui,sans-serif;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
#watchcard .wc-btns a.ghost{background:transparent;color:#f6ecd4;border:1px solid rgba(246,236,212,.5)}
.watch-pick{outline:4px solid #ffe28c!important;outline-offset:3px;box-shadow:0 0 0 8px rgba(255,226,140,.28)!important}
@media (prefers-reduced-motion:reduce){#watchcard{transition:none}#watchcard>*{animation:none}}
`;

export function createWatch(hooks, opts = {}) {
  const Q = opts.query === undefined ? WATCHING : opts.query;
  if (!Q || typeof document === 'undefined') return { on: false, film: false, done: false, tick() {} };
  const ids = { dialogue: 'dialogue', line: 'line', who: 'who', choices: 'choices', next: 'next', card: 'card', ctitle: 'ctitle', cbody: 'cbody', cbtns: 'cbtns', ...(opts.ids || {}) };
  const $ = (k) => document.getElementById(ids[k]);
  const W = { on: true, film: !!Q.film, from: Q.from, done: false, paused: false, phase: 'load', t: 0, log: [], faults: [], seen: new Set(), walked: 0, chapters: [] };
  const note = (what) => { W.log.push(W.t.toFixed(1) + 's ' + what); if (W.log.length > 4000) W.log.shift(); };
  const fault = (what) => { W.faults.push(W.t.toFixed(1) + 's ' + what); note('FAULT ' + what); };
  if (typeof window !== 'undefined') window.__WATCH = W;

  /* ----- what a viewer sees of Watch mode itself: a shield over the game, a small bar, and the film's two cards. The game's own buttons
     (Journal, Exit, sound) are hidden: nobody can press them through the shield, and the bar takes their place at the top right, clear of
     the talk box and the goal on a phone. ----- */
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  document.body.classList.add('watching'); if (W.film) document.body.classList.add('watchfilm');
  const shield = document.createElement('div'); shield.id = 'watchshield'; shield.setAttribute('aria-hidden', 'true'); document.body.appendChild(shield);   /* a viewer's tap never reaches the game: it would end a talk or skip a scene */
  const playUrl = () => { const u = new URL(location.href); u.searchParams.delete('watch'); u.searchParams.delete('from'); return u.pathname + (u.searchParams.toString() ? '?' + u.searchParams : ''); };
  const cardEl = document.createElement('div'); cardEl.id = 'watchcard'; cardEl.setAttribute('role', 'status'); document.body.appendChild(cardEl);
  const logo = opts.logo === undefined ? '../../../menu/pastport-logo.webp' : opts.logo;
  function showCard(html, cut) { cardEl.classList.toggle('cut', !!cut); cardEl.innerHTML = html; void cardEl.offsetWidth; cardEl.classList.add('on'); for (const im of cardEl.querySelectorAll('img')) im.onerror = () => { im.remove(); }; }
  function hideCard() { cardEl.classList.remove('cut'); cardEl.classList.remove('on'); }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const titleCard = () => (logo ? `<img alt="PastPort, Jamaica" src="${esc(logo)}">` : '') + `<h1>${esc(hooks.title || document.title)}</h1>` + (hooks.years ? `<p>${esc(hooks.years)}</p>` : '');
  let bar = null, pauseBtn = null;
  if (!W.film) {
    bar = document.createElement('div'); bar.id = 'watchbar';
    pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.textContent = 'Pause'; pauseBtn.onclick = () => setPaused(!W.paused);
    const play = document.createElement('a'); play.href = playUrl(); play.textContent = 'Play it yourself';
    const tag = document.createElement('span'); tag.className = 'wb-tag'; tag.textContent = 'Watching';
    bar.append(pauseBtn, play, tag); document.body.appendChild(bar);
  }
  function setPaused(on) { W.paused = !!on; if (pauseBtn) { pauseBtn.textContent = on ? 'Carry on' : 'Pause'; pauseBtn.setAttribute('aria-pressed', String(!!on)); } if (on) hooks.walk?.(null); note(on ? 'paused' : 'carry on'); }
  /* the keys belong to the watcher: Space pauses and carries on, and nothing reaches the game (a stray Escape would end a talk) */
  addEventListener('keydown', (e) => { if (W.done && W.phase !== 'outro') return; if (e.target && e.target.closest && e.target.closest('#watchbar,#watchcard')) return; e.stopImmediatePropagation(); if ((e.key === ' ' || e.key === 'k') && !e.repeat && !W.film) { e.preventDefault(); setPaused(!W.paused); } }, true);
  addEventListener('keyup', (e) => { if (W.done) return; e.stopImmediatePropagation(); }, true);

  /* the game's own title screen is never part of a Watch run: the film opens on black, and a viewer sees the story's name while it loads */
  showCard(W.film ? '' : titleCard() + '<p class="wc-small">Getting the story ready</p>', true);
  { const a = document.getElementById('intro-audio'); if (a) { a.muted = true; try { a.pause(); } catch (e) { /* ignore */ } a.addEventListener('play', () => { try { a.pause(); } catch (e) { /* ignore */ } }); } }   /* the title screen's own narration (shared/intro-audio.js) stays silent: its screen is not shown */

  /* ----- the watcher ----- */
  let cur = null;          /* the line or card on screen now: { key, text, shown, spoke, picked } */
  let stop = null;         /* where it is walking to */
  let arrived = 0, idle = 0, phaseT = 0, endT = 0; const tries = new Map();
  let probe = { t: 0, x: 0, z: 0 }, waitWalk = 0, hard = 0, way = null, rounds = 0; const dodge = { t: 0, side: 1, at: null };
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const xz = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  /* walk through a corner point without slowing at it: aim a little past it */
  const past = (pos, pt) => { const d = near(pos, pt) || 1; return d >= 1.2 ? pt : [pos[0] + (pt[0] - pos[0]) / d * 1.2, pos[1] + (pt[1] - pos[1]) / d * 1.2]; };
  const voice = () => { try { return !!hooks.voiceBusy?.(); } catch (e) { return false; } };
  const visible = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
  const buttonsOf = (box) => (box ? [...box.querySelectorAll('button')].filter((b) => !b.disabled && visible(b)) : []);
  const textOf = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  /* The film's title card is read aloud: the game's own opening narration (the clip its title screen plays, shared/intro-audio.js), with its
     words on the card. The clip is fetched and decoded before the film begins and is played through the game's own sound, so "sound off" is
     silent. With no clip, or one that will not load, the card stays READ.intro seconds and the film goes on. */
  const intro = { state: 'none', bytes: null, buf: null, t: 0, len: 0, words: '' };
  if (W.film && opts.intro !== false) {
    const el = document.getElementById('intro-audio'), src = el && el.getAttribute('src');
    intro.words = textOf(document.querySelector('#title .intro'));
    if (src && typeof fetch === 'function') { intro.state = 'fetch'; fetch(new URL(src, location.href)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('no clip')))).then((ab) => { intro.bytes = ab; intro.state = 'bytes'; }, () => { intro.state = 'none'; }); }
  }
  function startIntro() {
    W.phase = 'intro'; phaseT = 0; intro.len = 0;
    if (intro.buf) { try { const src = AU.ctx.createBufferSource(); src.buffer = intro.buf; src.connect(AU.master); src.start(AU.ctx.currentTime + 0.9); intro.len = 0.9 + intro.buf.duration + 1; } catch (e) { intro.len = 0; } }
    showCard(titleCard() + (intro.len && intro.words ? `<p class="wc-words">${esc(intro.words)}</p>` : '')); note('title card' + (intro.len ? ', read aloud for ' + intro.buf.duration.toFixed(1) + ' s' : ''));
  }
  /* A press or a use happens between two frames, as a real tap does, never in the middle of one: a game's frame may have queued a camera move or
     a sound for this frame that a talk begun half way through would upset. */
  let saidGo = '', chap = '';
  let pressing = false;   /* a press is on its way: the watcher does nothing more until it has landed */
  const later = (fn, what) => { pressing = true; queueMicrotask(() => { pressing = false; try { fn(); } catch (e) { fault((what || 'a press') + ' threw: ' + e.message); } }); };
  /* press a button the way a film should: light it, hold, press. The game's own focus ring moves to it too: left on the first answer, it lit two
     answers at once (seen in the first film sample, 13 December 2026). */
  function press(btn, dt, what) {
    if (!btn) return;
    if (cur.picked !== btn) { cur.picked = btn; cur.pickT = 0; btn.classList.add('watch-pick'); try { btn.focus({ preventScroll: true }); } catch (e) { /* not focusable: the light alone shows it */ } return; }
    cur.pickT += dt; if (cur.pickT < READ.pick) return;
    btn.classList.remove('watch-pick'); note('press: ' + what); cur = null; later(() => btn.click(), 'press');
  }

  function begin() {
    note('begin chapter ' + (W.from + 1)); W.phase = 'play'; phaseT = 0;
    try { hooks.begin(W.from); } catch (e) { fault('begin threw: ' + e.message); }
    hideCard();
  }
  function finish() {
    W.phase = 'outro'; phaseT = 0; hooks.walk?.(null); note('the end');
    if (W.film) showCard(titleCard().replace('<h1>', '<p class="wc-small">The End</p><h1>') + '<p>Play it now in your browser</p>');
    else { showCard(titleCard() + `<p>That is the whole story. Now walk through it yourself.</p><div class="wc-btns"><a href="${esc(playUrl())}">Play it yourself</a><a class="ghost" href="${esc(opts.menu || '../../../menu/')}">More stories</a></div>`); W.done = true; if (bar) bar.remove(); cardEl.querySelector('a')?.focus(); }
  }

  let audioAsked = false, audioWait = 0;
  function tick(dt) {
    if (!W.on) return;
    dt = Math.max(0, Math.min(0.1, dt || 0));
    if (W.phase === 'outro') { phaseT += dt; if (W.film && phaseT >= READ.outro && !W.done) { W.done = true; document.title = 'WATCH DONE'; note('film done'); } return; }
    if (W.done || W.paused) return;
    W.t += dt; phaseT += dt;
    if (pressing) return;
    if (W.phase === 'load') {
      hooks.walk?.(null);
      if (!hooks.ready()) return;
      if (!audioAsked) { audioAsked = true; try { audioInit(); } catch (e) { /* no sound: the film still plays */ } audioWait = 0; }
      /* the film waits for its opening narration (a file takes real time to come, and a moment to decode) */
      if (intro.state === 'bytes') { if (AU.ctx && AU.on) { intro.state = 'decode'; const ok = (b) => { intro.buf = b; intro.state = 'ready'; }, no = () => { intro.state = 'none'; }; try { const p = AU.ctx.decodeAudioData(intro.bytes, ok, no); if (p && p.catch) p.catch(no); } catch (e) { no(); } } else intro.state = 'none'; }
      if (intro.state === 'fetch' || intro.state === 'decode') { intro.t += dt; if (intro.t < 8) return; intro.state = 'none'; }
      W.ready = true; if (typeof window !== 'undefined' && window.__watchHold) return;   /* the film recorder (tools/film/watch.mjs) holds the start until it is ready to take the first frame */
      /* sound needs one tap in a browser that has not been touched yet: ask once, on a plain card, and wait for it */
      if (AU.on && AU.ctx && AU.ctx.state !== 'running') {
        audioWait += dt;
        if (audioWait > 0.6 && W.phase === 'load' && !cardEl.querySelector('.wc-go')) {
          showCard(titleCard() + '<div class="wc-btns"><button type="button" class="wc-go">Start watching</button></div>', true);
          const go = cardEl.querySelector('.wc-go'); go.onclick = () => { try { audioInit(); AU.ctx.resume(); } catch (e) { /* ignore */ } go.remove(); audioWait = -1e9; }; go.focus();
        }
        if (audioWait > 0) return;
      }
      W.t = 0;   /* the film's clock starts here: every time in the log and in W.chapters is a second of the film */
      if (W.film) { startIntro(); return; }
      begin(); return;
    }
    if (W.phase === 'intro') { if (phaseT >= Math.max(READ.intro, intro.len)) begin(); return; }
    if (hooks.chapter) { let c = ''; try { c = String(hooks.chapter() || ''); } catch (e) { c = ''; } if (c && c !== chap) { chap = c; W.chapters.push({ t: Math.round(W.t * 10) / 10, name: c }); note('chapter: ' + c); } }

    /* 1. a card */
    const card = $('card');
    if (visible(card)) {
      hooks.walk?.(null); stop = null; idle = 0;
      const title = textOf($('ctitle')), body = textOf($('cbody')), btns = buttonsOf($('cbtns')), key = 'card|' + title + '|' + body;
      if (!cur || cur.key !== key) { cur = { key, text: title + '. ' + body, shown: 0, spoke: 0, picked: null, pickT: 0 }; note('card: ' + title); }
      if (cur.picked) { press(cur.picked, dt, cur.what); return; }
      cur.shown += dt; const v = voice(); if (v) cur.spoke += dt;
      if (!lineDone({ shown: cur.shown, spoke: cur.spoke, voice: v, text: cur.text })) { cur.after = 0; return; }
      cur.after = (cur.after || 0) + dt;
      if (hooks.ended?.()) { if (cur.after >= READ.end) finish(); return; }
      if (cur.after < READ.beat || !btns.length) return;
      const texts = btns.map(textOf); let i = hooks.cardButton ? hooks.cardButton(title, texts) : null; if (!(i >= 0 && i < btns.length)) i = defaultButton(texts);
      cur.what = title + ' -> ' + texts[i]; press(btns[i], dt, cur.what); return;
    }
    /* 2. a talk */
    const dlg = $('dialogue');
    if (visible(dlg)) {
      hooks.walk?.(null); stop = null; idle = 0;
      const who = textOf($('who')), line = textOf($('line')), ch = buttonsOf($('choices')), key = 'line|' + who + '|' + line + '|' + ch.length;
      if (!cur || cur.key !== key) { cur = { key, text: line, shown: 0, spoke: 0, picked: null, pickT: 0 }; note('line: ' + who + ': ' + line.slice(0, 70)); }
      if (cur.picked) { if (!cur.picked.isConnected) { cur = null; return; } press(cur.picked, dt, cur.what); return; }
      cur.shown += dt; const v = voice(); if (v) cur.spoke += dt;
      /* once the view has turned to the speaker: can they be seen? (somebody else standing in front of them is a fault, found by the check) */
      if (hooks.speaker && !cur.looked && cur.shown >= 1.2) { cur.looked = true; let sp = null; try { sp = hooks.speaker(); } catch (e) { sp = null; } if (sp && sp.eye && sp.head && hiddenBy(sp.eye, sp.head, sp.others) >= 0) fault('the speaker is hidden behind someone: ' + who + ': ' + line.slice(0, 60)); }
      if (!lineDone({ shown: cur.shown, spoke: cur.spoke, voice: v, text: line })) { cur.after = 0; return; }
      cur.after = (cur.after || 0) + dt; if (cur.after < READ.beat) return;
      if (ch.length) { const texts = ch.map(textOf); let i = hooks.choice ? hooks.choice(texts) : 0; if (!(i >= 0 && i < ch.length)) i = 0; cur.what = line.slice(0, 40) + ' -> ' + texts[i]; press(ch[i], dt, cur.what); return; }
      const next = $('next'); if (visible(next)) { note('next'); cur = null; later(() => next.click(), 'next'); }
      return;
    }
    cur = null;
    hooks.tidy?.();
    /* 3. a scene that plays by itself */
    if (hooks.holding?.()) { hooks.walk?.(null); stop = null; idle = 0; arrived = 0; return; }
    /* the story is over and its last words have gone (a game whose ending is not a card): the ending card */
    if (hooks.ended?.()) { hooks.walk?.(null); stop = null; endT += dt; if (endT >= READ.end) finish(); return; }
    endT = 0;
    /* 4. go to what the story needs */
    const pos = hooks.pos();
    /* once it has set off for an extra it keeps to it while the game still offers it: a story target that shifts as the player walks (the nearest
       of several people) must not send the watcher to and fro between two extras */
    const target = hooks.target ? hooks.target() : null, extras = hooks.extras ? hooks.extras() || [] : [];
    const kept = stop && stop.extra && !W.seen.has(stop.key) ? extras.find((e) => e && e.key === stop.key && e.at) : null;
    const s = kept ? { ...kept, extra: true } : nextStop(pos, target, extras, W.seen);
    if (!s) {
      hooks.walk?.(null); stop = null; arrived = 0; idle += dt;
      if (idle > READ.stall) { idle = 0; fault('nothing to do for ' + READ.stall + ' s: ' + (hooks.where?.() || '')); }
      return;
    }
    idle = 0;
    if (!stop || stop.key !== s.key) { stop = s; arrived = 0; probe = { t: 0, x: pos[0], z: pos[1] }; waitWalk = 0; hard = 0; dodge.t = 0; way = null; rounds = 0; if (s.key !== saidGo) { saidGo = s.key; note((s.extra ? 'go (extra): ' : 'go: ') + s.key); } }
    else { stop.at = s.at; stop.r = s.r; stop.go = s.go; stop.stand = s.stand; }
    /* where to walk to: the spot the game says a viewer should stand on, or anywhere within reach of the thing itself */
    const goal = stop.stand || stop.at;
    const d = Math.hypot(pos[0] - goal[0], pos[1] - goal[1]), reach = stop.stand ? 0.4 : Math.max(0.5, (stop.r || 2) * 0.8);
    if (d <= reach) {
      hooks.walk?.(null); arrived += dt;
      if (arrived < READ.settle) return;
      if (!stop.go) { waitWalk += dt; if (waitWalk > 8) { waitWalk = -1e9; fault('stood at ' + stop.key + ' and nothing happened'); } return; }
      const n = (tries.get(stop.key) || 0) + 1; tries.set(stop.key, n);
      if (stop.extra) W.seen.add(stop.key);
      if (n > 3) { if (n === 4) fault('used ' + stop.key + ' three times and the story did not move'); if (!stop.extra) W.seen.add(stop.key); stop = null; return; }
      note('use: ' + stop.key); const go = stop.go; stop = null; arrived = 0; later(go, 'use');
      return;
    }
    arrived = 0;
    let step = goal; try { if (hooks.route) step = hooks.route(goal) || goal; } catch (e) { step = goal; }
    /* Someone or something in the way (two crates on a narrow pier, a man carrying a load): find a way round it with the game's own collision
       (hooks.step, planPath) and walk it. A game with no hooks.step gets a plain step to one side and then the other. Only when neither has
       worked for a good while is it a fault, and the player is moved there so the story goes on. */
    const moved = Math.hypot(pos[0] - probe.x, pos[1] - probe.z);
    if (moved > 0.3) { W.walked += moved; probe = { t: 0, x: pos[0], z: pos[1] }; hard = 0; }
    else { probe.t += dt; hard += dt; }
    if (way) {
      while (way.i < way.pts.length - 1 && near(pos, way.pts[way.i]) < 0.45) way.i++;
      if (near(pos, way.pts[way.i]) < 0.45 || probe.t >= 0.8) way = null;   /* walked it, or met something new on the way: look again */
      else step = way.i < way.pts.length - 1 ? past(pos, way.pts[way.i]) : way.pts[way.i];
    }
    if (!way) {
      if (dodge.t > 0) { dodge.t -= dt; step = dodge.at; }
      else if (probe.t >= 0.8) {
        probe.t = 0; rounds++;
        const pts = hooks.step ? planPath(pos, step, hooks.step, { reach: near(step, goal) < 0.05 ? reach : 0.6 }) : null;
        if (pts && pts.length) { way = { pts, i: 0 }; step = past(pos, pts[0]); note('way round from ' + xz(pos) + ': ' + pts.map(xz).join(' '));
        } else {
          const dx = step[0] - pos[0], dz = step[1] - pos[1], l = Math.hypot(dx, dz) || 1; dodge.side = -dodge.side;
          dodge.at = [pos[0] + (dx / l) * 1.2 - (dz / l) * 1.9 * dodge.side, pos[1] + (dz / l) * 1.2 + (dx / l) * 1.9 * dodge.side]; dodge.t = 1.5; step = dodge.at; note('step round at ' + xz(pos));
        }
      }
    }
    if (hard >= READ.stuck * 2 || rounds > 8) {
      const why = rounds > 8 ? 'went round and round at ' : 'stuck at '; hard = 0; rounds = 0; way = null; dodge.t = 0;
      if (hooks.jump) { fault(why + xz(pos) + ' on the way to ' + stop.key + ': moved there'); try { hooks.jump(goal, stop.stand ? 0 : stop.r || 2); } catch (e) { /* ignore */ } }
      else fault(why + xz(pos) + ' on the way to ' + stop.key);
    }
    hooks.walk?.([step[0], step[1]]);
  }
  W.tick = tick; W.pause = setPaused; W.note = note;
  return W;
}
