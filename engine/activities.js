/* engine/activities.js: the Activities section, one for every game, current and future (owner, 5 December 2026: "I want to remove these quizzes from the
   story and add to an 'activities' section for each game. That way the interactive story plays through, and if the user wants the quizzes, they can
   choose to do them from the journal screen when the chapters are unlocked, or at the end of the story" and "I don't want to bog down the story in
   activities in gameplay ... it's an optional task to reinforce the story").

   The story never stops for a question. A game lists its quizzes here, and a player reaches them from two places only:
   - the Journal screen: an "Activities" button next to "Chapters";
   - the end screen: an "Activities" button (engine/recap.js puts it there).
   registerActivities({ game, list, progress, sound, quick }) is called once by a game.
   - list: [{ id, title, blurb?, chapter, items }], where items are the questions runQuiz() takes (engine/quiz.js, built with sortItems/orderItems if
     the quiz sorts cards). chapter is the 0-based chapter the quiz is about; it is only a note, it opens nothing.
   - All the activities open together, once the story is finished (owner, 6 December 2026: "they dont unlock with each chapter.. all of them fully
     unlock at the end of the game"), or at once with the chapters screen's "Unlock All". The engine remembers a finished story on this device, so a
     reload keeps them open.
   - progress(): { best, teacher, finished }, the game's own record: teacher is the "Unlock All" switch, finished is true once the story's last card
     has been reached (best is no longer used).
   Nobody fails an activity and it changes nothing in the story: a result is only remembered (best score, on this device) so the list can say
   "Best: 3 of 4". Everything is read aloud through the game's Narrator by runQuiz, as before.
   Pure helpers (isOpen, lockLine, remember, statusLine, tidyList) are tested in node by tests/activities.mjs. */
import { runQuiz, closeQuiz, quizOpen, trimQuiz } from './quiz.js';

export const ACTIVITIES_LABEL = 'Activities';

/* is this activity open to play? */
export function isOpen(item, p = {}) { return !!(p.finished || p.teacher); }
/* the line on a closed activity */
export const LOCK_LINE = 'Opens when you finish the story';
export function lockLine() { return LOCK_LINE; }
/* keep the best result for an id: { right, of } */
export function remember(saved, id, r) {
  const out = { ...(saved || {}) }, old = out[id];
  if (r && r.of > 0 && (!old || r.right / r.of >= old.right / old.of)) out[id] = { right: r.right, of: r.of };
  return out;
}
export function statusLine(rec) { return rec ? `Best: ${rec.right} of ${rec.of}` : 'Not tried yet'; }
/* a game's list, checked: each needs an id, a title and questions; the chapter is a whole number */
export function tidyList(list) {
  const seen = new Set();
  return (list || []).filter((a) => a && a.id && a.title && Array.isArray(a.items) && a.items.length && !seen.has(a.id) && seen.add(a.id)).map((a) => ({ ...a, chapter: Math.max(0, a.chapter | 0) }));
}

const CSS = `#activities{position:fixed;inset:0;z-index:8400;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);padding:16px}
#activities[hidden]{display:none}
#activities .ac{background:var(--paper,#f1e7d3);color:var(--paper-ink,#2a2418);border-radius:12px;padding:18px 20px;max-width:34rem;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#activities h2{margin:0 0 .2em;font-family:var(--display,inherit);font-size:1.4rem;line-height:1.2}
#activities .acn{margin:0 0 .9em;font-size:.95rem;opacity:.85}
#activities ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
#activities li{display:flex;align-items:center;gap:12px;padding:10px 12px;border:2px solid var(--paper-ink,#2a2418);border-radius:10px}
#activities li.locked{opacity:.55;border-style:dashed}
#activities li > div{flex:1;min-width:0}
#activities .at{font-weight:700;font-size:1.05rem;line-height:1.25;overflow-wrap:anywhere}
#activities .ab{font-size:.9rem;opacity:.85;margin-top:.15em;overflow-wrap:anywhere}
#activities .as{font-size:.85rem;margin-top:.2em;font-weight:600}
#activities li button{min-height:44px;min-width:5.6rem;padding:.4em .9em;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--paper-ink,#2a2418);background:var(--paper-ink,#2a2418);color:var(--paper,#f1e7d3)}
#activities li button:disabled{background:transparent;color:inherit;cursor:default}
#activities .ax{display:flex;justify-content:flex-end;margin-top:.9em}
#activities .ax button{min-height:44px;min-width:7rem;padding:.4em 1em;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--paper-ink,#2a2418);background:transparent;color:inherit}
#activities button:focus-visible{outline:3px solid #ffd65c;outline-offset:2px}
.actbtn{cursor:pointer}`;

let G = null, panel = null, styled = false;   /* the current game's registration */
const key = () => (G ? G.game + '-activities' : '');
function load() { try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch { return {}; } }
const doneKey = () => (G ? G.game + '-activities-done' : '');
function wasFinished() { try { return localStorage.getItem(doneKey()) === '1'; } catch { return false; } }
function markFinished() { try { localStorage.setItem(doneKey(), '1'); } catch { /* no storage: it just stays shut after a reload */ } }
/* the game's record, with "finished" kept for good once it has been true */
function progressNow() { const p = { ...(G.progress() || {}) }; if (p.finished) markFinished(); else if (wasFinished()) p.finished = true; return p; }
function store(v) { try { localStorage.setItem(key(), JSON.stringify(v)); } catch { /* no storage: the result is just not kept */ } }

export function hasActivities() { return !!G && G.list.length > 0; }
export function activitiesOpen() { return !!panel && !panel.hidden; }
export function closeActivities() { if (panel) panel.hidden = true; }
/* every activity's state now, for the panel and the tests: [{ id, title, blurb, chapter, open, status, line }] */
export function activityStates() {
  if (!G) return [];
  const p = progressNow(), saved = load();
  return G.list.map((a) => ({ id: a.id, title: a.title, blurb: a.blurb || '', chapter: a.chapter, open: isOpen(a, p), status: statusLine(saved[a.id]), tried: !!saved[a.id], line: isOpen(a, p) ? '' : lockLine() }));
}

function ensure() {
  if (panel) return panel;
  if (!styled) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); styled = true; }
  panel = document.createElement('div'); panel.id = 'activities'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'acttitle');
  panel.innerHTML = '<div class="ac"><h2 id="acttitle">Activities</h2><p class="acn">Optional. Try a few questions about the story, any time. Nothing here changes the story, and nobody can fail.</p><ul id="actlist"></ul><div class="ax"><button type="button" id="actclose">Close</button></div></div>';
  document.body.appendChild(panel);
  panel.addEventListener('keydown', (e) => {
    e.stopPropagation();   /* the game's own keys stay quiet while this is up */
    if (e.key === 'Escape' && !quizOpen()) closeActivities();
  });
  document.addEventListener('keydown', (e) => {   /* Tab stays inside the dialog even if the focus fell to the page (a tap on its text): Tab from the last button goes to the first, Shift+Tab from the first to the last (Codex review, 6 Dec 2026) */
    if (e.key !== 'Tab' || panel.hidden) return;
    const b = [...panel.querySelectorAll('button:not(:disabled)')]; if (!b.length) { e.preventDefault(); return; }
    const first = b[0], last = b[b.length - 1], at = document.activeElement;
    if (!panel.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  }, true);

  for (const t of ['pointerdown', 'touchstart']) panel.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  panel.addEventListener('click', (e) => { if (e.target === panel) closeActivities(); });
  panel.querySelector('#actclose').onclick = closeActivities;
  return panel;
}
function render() {
  const P = ensure(), ul = P.querySelector('#actlist'); ul.replaceChildren();
  for (const s of activityStates()) {
    const li = document.createElement('li'); li.className = s.open ? '' : 'locked'; li.dataset.id = s.id;
    const d = document.createElement('div'), t = document.createElement('div'), st = document.createElement('div');
    t.className = 'at'; t.textContent = s.title; st.className = 'as'; st.textContent = s.open ? s.status : s.line; d.append(t);
    if (s.blurb) { const b = document.createElement('div'); b.className = 'ab'; b.textContent = s.blurb; d.append(b); }
    d.append(st);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = s.open ? (s.tried ? 'Try again' : 'Play') : 'Locked'; b.disabled = !s.open; b.setAttribute('aria-label', `${s.open ? (s.tried ? 'Try again' : 'Play') : 'Locked'}: ${s.title}`);
    b.onclick = () => play(s.id);
    li.append(d, b); ul.append(li);
  }
}
function play(id) {
  const a = G && G.list.find((x) => x.id === id); if (!a) return;
  panel.hidden = true;
  runQuiz({ title: a.title, items: a.items, sound: G.sound, fast: G.quick }).then((r) => {
    if (r) store(remember(load(), a.id, r));
    if (G && hasActivities()) openActivities();   /* back to the list, so the next one is a tap away */
  });
}
export function openActivities() {
  if (!hasActivities()) return false;
  dispatchEvent(new Event('blur'));   /* let go of held keys and the joystick */
  render(); panel.hidden = false;
  const b = panel.querySelector('li:not(.locked) button') || panel.querySelector('#actclose'); try { b.focus({ preventScroll: true }); } catch { /* no focus */ }
  return true;
}
export { closeQuiz };

/* the Activities button on the Journal screen, next to Chapters (every game's journal has the same footer) */
function journalButton() {
  const J = document.getElementById('journal'); if (!J || J.querySelector('.actbtn')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn actbtn'; b.id = 'jact'; b.textContent = ACTIVITIES_LABEL;
  b.addEventListener('click', (e) => { e.stopPropagation(); openActivities(); });
  const chap = J.querySelector('#jchap');
  if (chap && chap.parentNode) chap.parentNode.insertBefore(b, chap);
  else (J.querySelector('footer') || J.querySelector('header') || J).appendChild(b);
}

/* registerActivities: a game calls this once, after its content is loaded. A second call replaces the first (the page keeps one game). */
export function registerActivities({ game, list, progress, sound = null, quick = false, chapterNames = [], max = 4 }) {
  G = { game, list: tidyList(list).map((a) => ({ ...a, items: trimQuiz(a.items, a.max || max) })), progress: progress || (() => ({})), sound, quick, chapterNames };
  if (typeof setInterval !== 'undefined') { clearInterval(registerActivities.t); registerActivities.t = setInterval(() => { try { if (G && (G.progress() || {}).finished) markFinished(); } catch { /* the game is not ready yet */ } }, 1500); }   /* a story finished and then left at once still counts */
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', journalButton, { once: true }); else journalButton(); }
  return { open: openActivities, states: activityStates };
}
