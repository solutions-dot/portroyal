/* engine/recap.js: the end-of-game recap (owner, 21 November 2026). Three things you learned, each a button that opens its journal page.
   It sits on the game's final card only, so it adds no step and no time to the game.
   recapRow(items, open) returns an element to put inside the final card: items are [{ icon, label, page }] (the first three are used), and
   open(page) is the game's own openJournal. recapItems(items, unlocked) keeps the ones whose page the player has (or all, if none is known). */

import { askExit, askStartOver, endExitPressed } from './exit.js';
import { speakStory } from './storyvoice.js';
import { sharedVoice } from './filmvoice.js';
import { hasActivities, openActivities, ACTIVITIES_LABEL } from './activities.js';   /* the optional quizzes, off the story (owner, 5 December 2026) */
export const RECAP_MAX = 3;
export function recapItems(items, unlocked = null) {
  const list = (items || []).filter((it) => it && it.page && it.label);
  const have = unlocked ? list.filter((it) => unlocked.includes(it.page)) : list;
  return (have.length ? have : list).slice(0, RECAP_MAX);
}

const CSS = `.recaprow{display:flex;gap:clamp(6px,1.3vw,12px);justify-content:center;flex-wrap:nowrap;margin:.6em 0 .2em}
.recaprow .rc{display:flex;flex-direction:column;align-items:center;gap:6px;flex:0 1 8rem;min-width:0;min-height:44px;box-sizing:border-box;overflow-wrap:anywhere;padding:.5em .6em;border-radius:10px;font:inherit;font-size:.9rem;line-height:1.2;cursor:pointer;background:rgba(255,255,255,.08);border:2px solid currentColor;color:inherit}
.recaprow .rc .ri{font-size:1.7rem;line-height:1}
.recaprow .rc .rimg{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px;background:rgba(0,0,0,.25)}
@media(max-width:400px){.recaprow .rc{padding:6px 4px;font-size:.8rem}}
.recapcard{overflow:auto;text-align:center}
#card.recapcard{grid-template-columns:minmax(0,1fr);align-items:safe center}
.recapcard:is(#card,#chcard){justify-content:safe center}
#card.recapcard > div{width:min(56rem,100%);max-width:100%;box-sizing:border-box;margin-inline:auto}
.recapcard :is(#cbody,#chcardl) p{max-width:65ch;margin-inline:auto;text-align:center;font-size:clamp(1rem,2vw,1.25rem);line-height:1.45}
.recapcard :is(#ctitle,#chcardt){text-align:center;padding-inline:0}
.recapcard :is(#cbtns,#chcardb){justify-content:center}
.recaprow .rc:focus-visible{outline:3px solid #ffd65c;outline-offset:2px}
.recaphead{margin:.6em 0 0;font-weight:700;text-align:center}
.endbtns{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:center!important;gap:10px!important;width:100%;max-width:26rem;margin:1em auto 0!important}
.endbtns button{width:100%!important;min-height:50px!important;margin:0!important;padding:.6em 1em!important;border-radius:9px!important;font:inherit;font-size:1.05rem!important;font-weight:700!important;text-align:center!important;justify-content:center!important;cursor:pointer;box-sizing:border-box}
.endbtns button.endmain{background:#e9b44c!important;color:#241a0a!important;border:2px solid #e9b44c!important}
.endbtns button:not(.endmain){background:transparent!important;color:inherit!important;border:2px solid #e9b44c!important}
.endbtns button:focus-visible{outline:3px solid #fff!important;outline-offset:2px!important}`;
/* The end screen, the same in every game, current and future (owner, 30 November 2026: "the button layout needs to be standardized for this end screen
   for all 16 games", "all should end on you can read your journey in the journal"). The final card's buttons are always, in this order, one centred
   column of equal width: "Read your journey" (filled), "Chapters", "Start The Story Over", "Exit" (outlined). The game's own buttons and what they do are kept; a missing
   journey button is made (it opens the journal). The card's words end on END_LINE: if they do not say it already, it is added as the last paragraph
   and read after the card, from one clip every game has (tools/audio/shared-voice/, copied in by tools/audio/shared-voice.mjs). */
export const END_LINE = 'You can read your journey in the Journal.';
export const END_BUTTONS = ['Read your journey', 'Chapters', ACTIVITIES_LABEL, 'Start The Story Over', 'Exit'];   /* Activities shows only in a game that has some (engine/activities.js) */
let styled = false;
export function recapRow(items, open, { heading = 'Three things you learned. Tap one to read it again.', unlocked = null } = {}) {
  if (!styled && typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); styled = true; }
  const wrap = document.createElement('div'), list = recapItems(items, unlocked);
  const h = document.createElement('p'); h.className = 'recaphead'; h.textContent = heading; wrap.appendChild(h);
  const row = document.createElement('div'); row.className = 'recaprow'; wrap.appendChild(row);
  for (const it of list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rc'; b.setAttribute('aria-label', 'Read again: ' + it.label);
    let i; if (it.img) { i = document.createElement('img'); i.className = 'rimg'; i.src = it.img; i.alt = ''; i.loading = 'lazy'; i.onerror = () => { const f = document.createElement('span'); f.className = 'ri'; f.textContent = it.icon || '\u2605'; i.replaceWith(f); }; }   /* a picture from the game itself (owner, 22 November 2026) */
    else { i = document.createElement('span'); i.className = 'ri'; i.textContent = it.icon || '\u2605'; } i.setAttribute('aria-hidden', 'true');
    const l = document.createElement('span'); l.textContent = it.label; b.append(i, l);
    b.addEventListener('click', (e) => { e.stopPropagation(); open(it.page); });
    row.appendChild(b);
  }
  return wrap;
}

/* addRecap: put the recap row on a game's final card, whichever way the game builds it (owner, 22 November 2026: every game has it).
   title is the final card's title (a string or a RegExp); open(page) opens the game's journal; the page's tab is then picked for you (by its
   data-page, or by the page title, which is each item's label). card, titleEl and body are the ids of the game's card parts. */
function standardEnd(row, open, restart) {
  const btns = [...row.querySelectorAll('button')], find = (re) => btns.find((x) => re.test((x.textContent || '').trim()));
  const mk = (text, fn) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = text; x.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); return x; };
  const journey = find(/journey|journal/i) || mk(END_BUTTONS[0], () => open());
  const chapters = find(/^chapters?$/i), exit = mk(END_BUTTONS[4], () => askExit());   /* always the shared Exit with its are-you-sure (rule 11): a game's own Exit here went straight to the menu, past the question and the fresh start (engine/exit.js) */
  const acts = hasActivities() ? mk(END_BUTTONS[2], () => openActivities()) : null;   /* the optional quizzes, from the end of the story (owner, 5 December 2026) */
  const over = typeof restart === 'function' ? mk(END_BUTTONS[3], () => askStartOver(restart)) : null;   /* the game's own wipe-and-reload, after an are-you-sure */
  journey.textContent = END_BUTTONS[0]; if (chapters) chapters.textContent = END_BUTTONS[1];
  const keep = [journey, chapters, acts, over, exit].filter(Boolean);
  for (const x of btns) if (!keep.includes(x)) x.remove();   /* one end screen: these three, nothing else */
  for (const x of keep) { x.className = ''; x.removeAttribute('style'); x.dataset.endb = '1'; } journey.classList.add('endmain');
  if (!exit.dataset.endx) { exit.dataset.endx = '1'; exit.addEventListener('click', endExitPressed, true); }   /* tell Exit it came from the end screen (engine/exit.js), before the game closes the card */
  row.replaceChildren(...keep); row.classList.add('endbtns');
}
function closingLine(body) {
  if (body.querySelector('.endline') || /read your journey in the journal/i.test(body.textContent || '')) return;
  const p = document.createElement('p'); p.className = 'endline'; p.textContent = END_LINE; const rc = body.querySelector('.recapwrap'); body.insertBefore(p, rc || null);
  /* read it once the card's own words have been read */
  let FV = null; try { FV = sharedVoice(); } catch { /* no voice */ }
  const t0 = Date.now(); setTimeout(function go() { if (!body.isConnected || !p.isConnected) return; if (FV && FV.active() && Date.now() - t0 < 60000) { setTimeout(go, 200); return; } try { speakStory(END_LINE); } catch { /* no voice */ } }, 600);
}
export function addRecap({ items, open, title, unlocked = null, card = 'card', titleEl = 'ctitle', body = 'cbody', restart = null }) {
  const c = typeof document !== 'undefined' && document.getElementById(card); if (!c) return null;
  const pick = (it) => {
    const J = document.getElementById('journal'); if (!J) return;
    const all = [...J.querySelectorAll('button, a, [role="tab"], li')];
    const tab = all.find((e) => e.dataset && (e.dataset.page === it.page || e.dataset.id === it.page)) || all.find((e) => (e.textContent || '').trim() === it.label);
    if (tab) tab.click();
  };
  const check = () => {
    if (c.hidden) { c.classList.remove('recapcard'); c.querySelectorAll('.endbtns').forEach((r) => r.classList.remove('endbtns')); return; } const t = ((document.getElementById(titleEl) || {}).textContent || '').trim();
    const ok = title instanceof RegExp ? title.test(t) : t === title; const b = document.getElementById(body);
    if (!ok) { c.classList.remove('recapcard'); c.querySelectorAll('.endbtns').forEach((r) => r.classList.remove('endbtns')); return; }   /* the same card shows other cards later: they keep the game's own buttons */
    { const row = c.querySelector('#cbtns, #chcardb, [id$="btns"]'); if (row && [...row.querySelectorAll('button')].some((x) => !x.dataset.endb)) standardEnd(row, open, restart); }   /* the last card always offers Exit to the menu (owner, 23 November 2026), in the standard order */
    if (b) closingLine(b);
    if (!b) return;
    c.classList.add('recapcard');
    if (b.querySelector('.recapwrap')) return;
    const w = recapRow(items, (pg) => { const it = items.find((x) => x.page === pg); open(pg); setTimeout(() => pick(it), 80); }, { unlocked: typeof unlocked === 'function' ? unlocked() : unlocked });
    w.classList.add('recapwrap'); b.appendChild(w);
  };
  const mo = new MutationObserver(check); mo.observe(c, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true, characterData: true });
  return mo;
}
