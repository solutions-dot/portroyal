/* engine/quiz.js: one quiz for every game, current and future (owner, 21 November 2026: "If a wrong answer is selected, it must advise and highlight the right
   answer. Show the right one, pause and move on." Quizzes are 3 or 4 questions; docs/STANDARD.md, "Story first").
   runQuiz({ title, items, sound, done }) shows a panel over the game. Each item: { q, note?, opts: [{ t, ok, say? }], why? }.
   - A right pick turns green and its line shows, "Correct." then o.say or item.why; the next question comes after a short pause.
   - A wrong pick turns red, the right answer turns green, the line says why, and the next question comes after a longer pause.
   - Nobody can fail and nobody tries again. "Next" lets a quick reader go on at once.
   - At the end: "You got 3 of 4." and a button that calls done({ right, of }).
   Everything is read aloud by the game's Narrator (owner, 30 November 2026: "the question title should be read as well", "wrong responses should be read
   aloud too", "correct answers too.. but they should say Correct.. then the line", "the Well Done at the end should be narrated", "in all games"): the
   question as it shows, then the reply as two clips, its opening ("Correct.", "Not that one." or the option's own words) and then the line, then the
   score. The quiz waits for the voice before it moves on. The clips are keyed by their words like every Narrator line; "Correct.", "Not that one." and
   the score lines are the same in every game (tools/audio/quiz-lines.mjs copies them in; quizLines() lists every line a quiz can say).
   The kinds of quiz games use are built here too, so no game builds its own (owner, same day: "the quizzes also must be standard in the engine for future
   games.. too much scattered code"): sortItems() for cards sorted into bins (Bog Walk, Eventide), orderItems() for "what came next" (Eventide).
   Pure helpers (readTime, judge, trimQuiz, scoreLine, replyClips, quizLines, sortItems, orderItems) are tested in node by tests/story-first.mjs. */
import { speakStory } from './storyvoice.js';
import { sharedVoice } from './filmvoice.js';

export const QUIZ_MAX = 4;
/* how long a line stays before the quiz moves on: long enough for a slow young reader */
export function readTime(text, { base = 1600, perWord = 300, min = 2200, max = 6500 } = {}) {
  const words = String(text || '').split(/\s+/).filter(Boolean).length;
  return Math.max(min, Math.min(max, base + words * perWord));
}
/* what a pick means: was it right, which answer is right, and the line to show */
export const RIGHT = 'Correct.', WRONG = 'Not that one.';
const whyOf = (item) => String(item.why || (item.opts.find((o) => o.ok) || {}).say || '').replace(/^(yes|correct|right|good)[!.,]?\s+/i, '');   /* a game may put the reason on the right option (Melissa's kit); its "Yes!" is not said after a wrong pick, nor twice after a right one */
/* the two clips a reply is read as: its opening, then the line */
export function replyClips(item, i) {
  const right = item.opts.findIndex((o) => o.ok), picked = item.opts[i] || {}, good = item.opts[right] || {}, why = whyOf(item);
  if (picked.ok) { const body = String((picked.say && picked.say !== (item.opts.find((o) => o.ok) || {}).say ? picked.say : why) || '').replace(/^(yes|correct|right|good)[!.,]?\s+/i, ''); return [RIGHT, body].filter(Boolean); }
  return [picked.say || WRONG, why || ('The answer is: ' + good.t + '.')];
}
export function judge(item, i) {
  const right = item.opts.findIndex((o) => o.ok), ok = !!(item.opts[i] || {}).ok;
  return { ok, right, line: replyClips(item, i).join(' ').trim(), clips: replyClips(item, i) };
}
/* keep the first n questions (the game lists its best ones first) */
export function trimQuiz(items, n = QUIZ_MAX) { return items.slice(0, Math.max(1, n)); }
export function scoreLine(right, of) { return right === of ? `You got all ${of}. Well done!` : `You got ${right} of ${of}. Well done for trying!`; }
/* every line a quiz can say, for the recording tool and the voice check: each question, each reply line, the openings and the score lines */
export function quizLines(items, max = QUIZ_MAX) {
  const list = trimQuiz(items || [], max), out = new Set([RIGHT, WRONG]);
  for (const it of list) { out.add(it.q); it.opts.forEach((o, i) => replyClips(it, i).forEach((t) => out.add(t))); }
  for (let r = 0; r <= list.length; r++) out.add(scoreLine(r, list.length));
  return [...out].filter(Boolean);
}
/* cards sorted into bins: { prompt, bins: [[key, label]], cards: [[text, key, reply]], pick: [card indexes] } (Bog Walk's "what did you see", Eventide's
   fact, opinion or rumour) */
export function sortItems({ prompt = '', bins, cards, pick = null }) {
  return (pick || cards.map((_, i) => i)).map((i) => cards[i]).filter(Boolean).map(([text, key, reply]) => ({ q: text, note: prompt, opts: bins.map(([k, label]) => ({ t: label, ok: k === key })), why: reply }));
}
/* what came next: steps [{ year, text }] in order; three choices at a time, from step `from`, `count` questions (Eventide's story in order) */
export function orderItems(steps, { from = 0, count = 4 } = {}) {
  const items = [];
  for (let i = from; i < Math.min(steps.length - 2, from + count); i++) {
    const opts = [i, i + 1, i + 2].filter((j) => j < steps.length), order = i % 2 ? opts.slice().reverse() : opts.length > 2 ? [opts[1], opts[0], opts[2]] : opts;
    items.push({ q: i ? 'What came next?' : 'What came first?', note: i ? 'So far: ' + steps[i - 1].year + '. ' + steps[i - 1].text : 'Tap the thing that happened first.', opts: order.map((j) => ({ t: steps[j].text, ok: j === i })), why: steps[i].year + ': ' + steps[i].text });
  }
  return items;
}

const CSS = `#quizpanel{position:fixed;inset:0;z-index:8500;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px}
#quizpanel[hidden]{display:none}
#quizpanel .qz{background:var(--paper,#f1e7d3);color:var(--paper-ink,#2a2418);border-radius:12px;padding:18px 20px;max-width:30rem;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#quizpanel .qp{font-size:.85rem;opacity:.75;margin:0 0 .3em;font-weight:700;letter-spacing:.02em}
#quizpanel h2{margin:0 0 .25em;font-family:var(--display,inherit);font-size:1.3rem;line-height:1.25}
#quizpanel .qn{margin:0 0 .7em;font-size:.95rem;opacity:.85}
#quizpanel .qo{display:flex;flex-direction:column;gap:8px}
#quizpanel .qo button{min-height:48px;text-align:left;padding:.55em .9em;border-radius:8px;font:inherit;font-size:1.02rem;cursor:pointer;border:2px solid var(--paper-ink,#2a2418);background:transparent;color:inherit}
#quizpanel .qo button.yes{background:#2f7d3a;border-color:#2f7d3a;color:#fff}
#quizpanel .qo button.no{background:#b23a2e;border-color:#b23a2e;color:#fff}
#quizpanel .qo button.dim{opacity:.45}
#quizpanel .qo button:disabled{cursor:default}
#quizpanel .ql{margin:.8em 0 0;font-size:1.02rem;line-height:1.4;min-height:1.4em;font-weight:600}
#quizpanel .qb{display:flex;justify-content:flex-end;margin-top:.7em}
#quizpanel .qb button{min-height:44px;min-width:7rem;padding:.45em 1em;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--paper-ink,#2a2418);background:var(--paper-ink,#2a2418);color:var(--paper,#f1e7d3)}
#quizpanel .qb button[hidden]{display:none}`;

let panel = null;
function ensure() {
  if (panel) return panel;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  panel = document.createElement('div'); panel.id = 'quizpanel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'quizq');
  panel.innerHTML = '<div class="qz"><p class="qp" id="quizprog"></p><h2 id="quizq"></h2><p class="qn" id="quiznote"></p><div class="qo" id="quizopts"></div><p class="ql" id="quizline" aria-live="polite"></p><div class="qb"><button type="button" id="quiznext" hidden>Next</button></div></div>';
  document.body.appendChild(panel);
  panel.addEventListener('keydown', (e) => e.stopPropagation());   /* the game's own keys stay quiet while the quiz is up */
  for (const t of ['pointerdown', 'touchstart']) panel.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  return panel;
}
export const quizOpen = () => !!panel && !panel.hidden;
let stopNow = null;
/* close the quiz at once without finishing it (test views and a chapter change); its promise does not resolve */
export function closeQuiz() { if (stopNow) stopNow(); if (panel) panel.hidden = true; }

/* runQuiz: returns a promise of { right, of }; done (if given) is called with the same */
export function runQuiz({ title = 'Quiz', items, max = QUIZ_MAX, sound = null, done = null, fast = false } = {}) {
  const P = ensure(), list = trimQuiz(items || [], max), $ = (id) => P.querySelector('#' + id);
  const snd = (k) => { try { if (sound) sound(k); } catch { /* no sound */ } };
  dispatchEvent(new Event('blur'));   /* let go of held keys and the joystick, as engine/exit.js does */
  P.hidden = false;
  return new Promise((resolve) => {
    let k = 0, right = 0, timer = 0, said = 0; stopNow = () => { clearTimeout(timer); said++; stopNow = null; };
    /* read lines one after another through the game's Narrator; a newer call ends an older one */
    let queued = 0;   /* the reading still has clips to start (the gap between two clips is not silence) */
    const FV = (() => { try { return sharedVoice(); } catch { return null; } })(), busy = () => queued === said || !!(FV && FV.active());
    const say = (clips) => { const g = ++said; let n = 0; queued = g; const step = () => { if (g !== said) return; if (n >= clips.length) { if (queued === g) queued = 0; return; } try { speakStory(clips[n++]); } catch { /* no voice */ } if (n < clips.length) setTimeout(function wait() { if (g !== said) return; if (FV && FV.active()) setTimeout(wait, 120); else step(); }, 250); else if (queued === g) queued = 0; }; step(); };
    const hush = () => { said++; try { FV && FV.stopVoice && FV.stopVoice(); } catch { /* no voice */ } };
    /* move on after the reading time, and never while the voice is still speaking */
    const later = (fn, ms) => { clearTimeout(timer); const cap = Date.now() + ms + 10000; timer = setTimeout(function go() { if (!fast && busy() && Date.now() < cap) timer = setTimeout(go, 150); else fn(); }, ms); };   /* never more than 10 s past the reading time: a voice that hangs cannot stall the quiz */
    const finish = () => { clearTimeout(timer); hush(); P.hidden = true; const r = { right, of: list.length }; if (done) done(r); resolve(r); };
    const end = () => {
      $('quizprog').textContent = title; $('quizq').textContent = scoreLine(right, list.length); $('quiznote').textContent = ''; $('quizopts').replaceChildren(); $('quizline').textContent = '';
      const nb = $('quiznext'); nb.textContent = 'Go on'; nb.hidden = false; nb.onclick = finish; nb.focus({ preventScroll: true }); snd('goal'); if (!fast) say([scoreLine(right, list.length)]);
    };
    const next = () => { clearTimeout(timer); hush(); k++; if (k >= list.length) end(); else show(); };
    const show = () => {
      const it = list[k]; $("quizprog").textContent = `Question ${k + 1} of ${list.length}`; $('quizq').textContent = it.q; $('quiznote').textContent = it.note || ''; $('quiznote').hidden = !it.note; $('quizline').textContent = '';
      const nb = $('quiznext'); nb.hidden = true; nb.textContent = 'Next'; nb.onclick = next;
      const box = $('quizopts'); box.replaceChildren();
      it.opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.t; b.onclick = () => pick(i); box.appendChild(b); });
      box.firstChild?.focus({ preventScroll: true }); if (!fast) say([it.q]);
    };
    const pick = (i) => {
      const it = list[k], r = judge(it, i), bs = [...$('quizopts').children];
      bs.forEach((b, j) => { b.disabled = true; if (j === r.right) b.classList.add('yes'); else if (j === i) b.classList.add('no'); else b.classList.add('dim'); });
      if (r.ok) right++; snd('card'); snd(r.ok ? 'goal' : 'tap');
      $('quizline').textContent = r.line; const nb = $('quiznext'); nb.hidden = false; nb.focus({ preventScroll: true }); if (!fast) say(r.clips);
      later(next, fast ? 30 : readTime(r.line) + (r.ok ? 0 : 900));   /* a wrong pick stays a little longer, so the right answer is seen */
    };
    if (!list.length) { finish(); return; }
    show();
  });
}

/* showRight: the same rule for a game's own puzzles (Garvey's colours, the timeline board, a page to lay out, type to set; Bog Walk's order game).
   A wrong pick shakes (its 'no' class), the right one gets a green ring, the message says what is right, and after a pause the game carries on
   with the right one as if it had been picked: then(right). While it waits, more taps do nothing (returns false). */
const MARK_CSS = '.qyes{outline:4px solid #2f7d3a!important;outline-offset:2px!important;box-shadow:0 0 0 8px rgba(47,125,58,.32)!important}';
let marked = false, waiting = false;
export function showRight({ picked = null, right, msg = null, text = '', then = null, delay = 2600, fast = false }) {
  if (waiting || !right) return false;
  if (!marked && typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = MARK_CSS; document.head.appendChild(st); marked = true; }
  if (picked) { picked.classList.add('no'); setTimeout(() => picked.classList.remove('no'), 400); }
  right.classList.add('qyes'); if (msg) msg.textContent = text; waiting = true;
  setTimeout(() => { waiting = false; right.classList.remove('qyes'); if (then && right.isConnected) then(right); }, fast ? 30 : delay);
  return true;
}
export const showingRight = () => waiting;
