/* engine/hud.js: small rules for the words on the screen that every game shares (owner's rule 10: fix it here, not game by game).
   hudTidy() is called once by each game's main.js. Every game has a toast (#toast, a line of words that comes up for a few seconds) and an action button (#talk).
   - The toast sits just above the action button, however tall the button is. With a two-line label ("Go back to the street") the button covered the toast on a
     phone (Port Royal, 17 November 2026).
   - The toast wraps its words. On one line with the end cut off, a long sentence could not be read on a narrow phone.
   - On short screens, the place caption steps aside while a toast is visible.
   - The "This way" arrow (#nudge) is a brighter gold with a glow. */
/* a place's name card (#place) never sits over a talk: it fades while the talk box is open (review 13 December 2026: "Kingston, about 1908" covered the
   printer's face when you spoke to him at once) */
const HUD_CSS = 'body:has(#dialogue:not([hidden])) #place{opacity:0!important;transition:opacity .25s}#nudge svg path{fill:#ffd65c;stroke:#fff6dc;stroke-width:2.5}#nudge svg{filter:drop-shadow(0 0 7px rgba(255,214,92,.95)) drop-shadow(0 0 2px rgba(255,255,255,.8))}#nudge span{color:#fff;background:rgba(16,34,43,.92)}@media(max-height:460px){#hud:has(#toast:not([hidden])) #place{visibility:hidden}}';   /* the "This way" arrow: brighter, with a glow (owner, 17 November 2026), the same in every game */
/* The Journal button (owner, 22 November 2026: "the Journal button can shrink in size and the number placed at the top and to the right of the
   word"). A smaller button, still at least 44 px tall to tap on a phone; the count of new pages sits as a badge on its top right corner.
   Put in at import, before engine/exit.js copies the Journal button's size for the Exit button, so the two still match. */
export const JOURNAL_CSS = '#jbtn{padding:.35em .75em!important;font-size:.92rem!important;min-height:44px!important;gap:0!important}'
  + '#jcount{position:absolute;top:-9px;right:-9px;min-width:1.55em;height:1.55em;padding:0 .3em;font-size:.72rem!important;line-height:1;box-shadow:0 1px 3px rgba(0,0,0,.4);pointer-events:none}';
if (typeof document !== 'undefined' && !document.getElementById('hudJournalCss')) { const st = document.createElement('style'); st.id = 'hudJournalCss'; st.textContent = JOURNAL_CSS; (document.head || document.documentElement).appendChild(st); }
/* The caption in a cinematic's lower bar, one rule for every game, now and later (owner, 29 November 2026: "some lines cut into two lines too soon. We
   need to increase the width", "it needs to be standard across all games and changed in one place", and "for phones.. we also want the maximum that
   looks good before wrapping"). Each game had its own cap (800 px, 44rem, 36rem, 34rem), so a line that fits across a desktop bar broke in two.
   Now the caption is as wide as its words, up to the screen less a 16 px margin each side (phones: the whole width that still reads well) and never
   wider than 72rem (about 70 characters at the bar's largest type, the most an eye takes in comfortably). A line that must wrap is balanced, so it
   never leaves one word alone on the second line. The ids: #sub in the letterboxed (body.cine) state, #cinesub (Port Royal), #fightcap (Tivoli). */
export const CINE_CAPTION_CSS = 'body.cine #sub,#cinesub,#fightcap{box-sizing:border-box;text-wrap:balance;overflow-wrap:break-word;white-space:normal}'
  + 'body.cine #sub{left:0!important;right:0!important;transform:none!important;width:auto!important;max-width:none!important;margin:0!important;padding:0 max(16px,calc((100vw - 72rem) / 2))!important;flex-direction:column;text-align:center}'   /* full width, edge to edge, so the line can only wrap: a game's own left:50% and translate are taken off here (owner, 9 December 2026: a long caption ran off the right edge on an iPad) */
  + '#cinesub,#fightcap{width:max-content!important;max-width:min(calc(100vw - 32px),72rem)!important;margin-left:auto;margin-right:auto}';
if (typeof document !== 'undefined' && !document.getElementById('hudCineCaptionCss')) { const st = document.createElement('style'); st.id = 'hudCineCaptionCss'; st.textContent = CINE_CAPTION_CSS; (document.head || document.documentElement).appendChild(st); }
/* The chapter title card, one font and one size in every game (owner, 29 November 2026: "make it bigger and a standard size across all games", "make
   headings bigger and subheadings too.. they are all the same font and size across all 16 games"): bigger than any game had it, centred. Ids: #fadeT/#fadeS, and Tivoli's #chfadeT/#chfadeS. */
export const CHAPTER_CARD_CSS = "@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=IM+Fell+English:ital@0;1&display=swap');"   /* the two card fonts, for a game that does not load them itself */
  + '#fadeT,#chfadeT{font-family:"Alfa Slab One","Rockwell",Georgia,serif!important;font-weight:400!important;font-style:normal!important;font-size:clamp(46px,9vw,104px)!important;line-height:1.05!important;max-width:min(94vw,64rem);margin-left:auto!important;margin-right:auto!important;text-align:center!important;text-wrap:balance}'
  + '#fadeS,#chfadeS{font-family:"IM Fell English",Georgia,"Times New Roman",serif!important;font-style:italic!important;font-weight:400!important;font-size:clamp(21px,3.4vw,36px)!important;line-height:1.3!important;max-width:min(94vw,80rem)!important;margin-top:14px!important;margin-left:auto!important;margin-right:auto!important;text-align:center!important;text-wrap:balance}';   /* room for a whole sentence on one line on a desktop (owner: "the subtitle needs not be cut into two lines"); it wraps, balanced, only on a narrow screen */
if (typeof document !== 'undefined' && !document.getElementById('hudChapterCardCss')) { const st = document.createElement('style'); st.id = 'hudChapterCardCss'; st.textContent = CHAPTER_CARD_CSS; (document.head || document.documentElement).appendChild(st); }
/* the badge is placed against the button itself: engine/exit.js puts the button in a row and makes it static, so make it relative again */
function journalBadge() { const jb = document.getElementById('jbtn'); if (jb && getComputedStyle(jb).position === 'static') { jb.style.position = 'relative'; jb.style.top = jb.style.right = jb.style.bottom = jb.style.left = 'auto'; } }   /* relative with the game's own top and right would shift it */

/* Low on the screen, over the ground and not over the faces (owner, 30 November 2026: the goal "seems too high as well as it seems to cover character faces"; it sat at 30%, where a person you walk up to has their face). The same in every game.
   The goal banner (owner, 21 November 2026: "The goal can be missed on the top left... put it centred on screen, even for a moment, then an anchor
   to open it again"; 22 November: "the flag should be a permanent button like Journal; only the goal should hide and show when you toggle the flag").
   The goal box is a flag button that is always there. When the goal's words change, they show large in the middle of the screen for a few seconds,
   then shrink into the flag, which flashes. Tapping the flag shows the goal in the middle; tapping it again hides it. It waits while a card, a talk, the journal or the title is open, and never blocks a tap. */
export const BANNER_MS = 2800;
export const BUSY_IDS = ['title', 'card', 'dialogue', 'journal', 'chapters', 'puzzle', 'decl', 'quizpanel', 'activities', 'exitask', 'chcard', 'aftercard'];
/* should a change of goal words show the banner? Not when empty, not the same words again, not a "Well done" line that ends a chapter */
const objective = (text) => String(text || '').trim().toLowerCase()
  .replace(/\b\d+\s+(?:of|out of)\s+\d+\b/g, '#');
export function bannerWanted(text, last) {
  const t = String(text || '').trim();
  return !!t && t.length <= 160 && !/^(well done\b|chapter finished\b|the end\b|you finished the story\b)/i.test(t) && objective(t) !== objective(last);
}

// Call after setting a goal already delivered by dialogue, narration or an action control.
export function goalAnnounced(id = 'goal') {
  document.getElementById(id)?.dispatchEvent(new Event('goalannounced'));
}
const FLAG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 21V3' stroke='%23ffd65c' stroke-width='2.4' stroke-linecap='round'/%3E%3Cpath d='M7 3.6h11.2l-2.6 4.2 2.6 4.2H7z' fill='%23ffd65c'/%3E%3C/svg%3E";
const BANNER_CSS = '#goalbanner{position:fixed;left:50%;top:66%;transform:translate(-50%,-50%);z-index:60;max-width:min(30rem,calc(100% - 32px));width:max-content;box-sizing:border-box;overflow-wrap:anywhere;'
  + 'background:rgba(16,34,43,.94);color:#fff6dc;border:2px solid #ffd65c;border-radius:12px;padding:.7em 1.1em;font-size:clamp(1.05rem,3.6vw,1.45rem);font-weight:700;'
  + 'line-height:1.3;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.45);pointer-events:none;opacity:0;transition:opacity .45s ease,transform .5s ease}'
  + '#goalbanner.on{opacity:1}#goalbanner.off{opacity:0}#goalbanner[hidden]{display:none}body:is(.cine,.cine-on,.subbing) #goalbanner,body:has([data-tidy]:not([hidden])) #goalbanner{visibility:hidden}'   /* a camera scene or a look moment (engine/lookshot.js) keeps the picture clear */
  + '@media (max-height:520px) and (orientation:landscape){#goalbanner{max-width:min(30rem,calc(100vw - 32px),max(16rem,100vw - 312px));font-size:1rem;padding:.45em .75em}}'   /* the joystick is bottom left (28 to 140 px) and the action buttons right: a wide banner in a short landscape screen keeps clear of both */
  + '#goalbanner small{display:block;font-size:.62em;font-weight:600;opacity:.8;letter-spacing:.04em;margin-bottom:.15em}'
  /* on a desktop the goal is a thin strip beside the flag, as tall as the flag, never reaching the buttons on the right (owner, 6 December 2026: "on desktops,
     put this goal to show to the left of the flag and not in the center of the screen ... make the goal show as a thin text strip that is the same height as the flag").
     A phone or tablet keeps the banner in the middle. */
  + '#goalbanner.strip{transform:none;left:0;top:0;width:auto;max-width:none;display:flex;align-items:center;gap:.6em;text-align:left;border-radius:10px;padding:0 .9em;font-size:16px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 8px rgba(0,0,0,.35)}'
  + '#goalbanner.strip small{display:inline;margin:0;font-size:.72em;text-transform:uppercase;flex:none}#goalbanner.strip span{overflow:hidden;text-overflow:ellipsis}'
  + '#goalbanner.strip.two{white-space:normal;font-size:13px}#goalbanner.strip.two span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}'
  + '@media (prefers-reduced-motion: reduce){#goalbanner,#goalbanner.off{transition:opacity .2s}#goal.goalicon.fresh{animation:none!important;box-shadow:0 0 0 4px rgba(255,214,92,.7)!important}}'
  /* the goal box becomes a round flag icon (owner, 22 November 2026: "an icon they can click on at any time to see the goal, that flashes when there
     is a new one"). The words stay inside it, so screen readers and the games' own code still read them; only the look changes. */
  + '#goal.goalicon{width:46px!important;height:46px!important;min-width:46px!important;max-width:46px!important;flex:0 0 46px!important;padding:0!important;'
  + 'border:2px solid #ffd65c!important;border-radius:10px!important;font-size:0!important;line-height:0!important;color:transparent!important;overflow:hidden!important;white-space:nowrap!important;cursor:pointer;'
  + 'background:rgba(16,34,43,.92) url("' + FLAG + '") center/24px 24px no-repeat!important;box-shadow:0 2px 8px rgba(0,0,0,.35)!important}'
  + '#goal.goalicon{order:-1!important;align-self:flex-start!important}'   /* in a flex row (Bog Walk) the flag comes first, at the top left, like every game */
  + '#goal.goalicon *{font-size:0!important}#goal.goalicon:empty{display:none!important}'
  + '#goal.goalicon.fresh{animation:goalpulse 1.1s ease-in-out 5}'
  + '@keyframes goalpulse{0%,100%{box-shadow:0 0 0 0 rgba(255,214,92,0),0 2px 8px rgba(0,0,0,.35)}50%{box-shadow:0 0 0 8px rgba(255,214,92,.6),0 2px 8px rgba(0,0,0,.35)}}';
/* is anything in front of the game? a card, a talk, the journal, the title, or the chapter fade (#fade) still dark */
const shown = (e) => !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
/* any open dialog panel a game has of its own (Garvey's type stand, page, banner and letter puzzles, review 13 December 2026: the goal banner sat over
   the type stand's letter slots). Only one really on screen: a box inside a hidden parent has no layout box (as engine/auto-look.js asks) */
const dialogOpen = () => [...document.querySelectorAll('[role="dialog"]')].some((e) => !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
export function screenBusy() {
  const dark = (f) => shown(f) && parseFloat(getComputedStyle(f).opacity) > 0.05;   /* #fade, or the separate chapter card #chfade (Tivoli, Bog Walk) */
  return BUSY_IDS.some((id) => shown(document.getElementById(id))) || dialogOpen() || document.body.classList.contains('talking') || document.body.classList.contains('talk') || dark(document.getElementById('fade')) || dark(document.getElementById('chfade'));
}
/* once per device, when the screen is clear: the "Who you are" card at the start of each game (owner, 21 November 2026). Not in test views. */
/* the "Who you are" card is centred (owner, 22 November 2026: "these must be centred"): title, words and button, in every game's own card */
const CENTRE_CSS = '#card.youcard{text-align:center}#card.youcard #ctitle,#card.youcard #cbody,#card.youcard #cbody p{text-align:center;margin-left:auto;margin-right:auto}'
  + '#card.youcard #cbtns{justify-content:center;align-items:center;margin-left:auto;margin-right:auto}#card.youcard #cbtns button{margin-left:auto;margin-right:auto}';
function centreCard() {
  const c = document.getElementById('card'); if (!c) return;
  if (!document.getElementById('youCardCss')) { const st = document.createElement('style'); st.id = 'youCardCss'; st.textContent = CENTRE_CSS; document.head.appendChild(st); }
  c.classList.add('youcard'); const mo = new MutationObserver(() => { if (c.hidden) { c.classList.remove('youcard'); mo.disconnect(); } }); mo.observe(c, { attributes: true, attributeFilter: ['hidden'] });
}
let pending = 0;   /* a "who you are" card still to come: the goal banner waits for it, so the card comes first */
let youOpen = false; const afterYouQ = [];
/* the chapter title waits for the "Who you are" card (owner, 29 November 2026: "the narration comes before the who you are card"): a game's chapterFade
   calls afterYou(() => chapterFade(...)) and returns when it answers true. While a card is still to come or on screen, fn runs once it is closed. */
export function afterYou(fn) { if (pending > 0 || youOpen) { afterYouQ.push(fn); return true; } return false; }
function youClosed() { youOpen = false; const q = afterYouQ.splice(0); for (const f of q) f(); }
/* "Who you are" is the start of the story, so it belongs to chapter 1 (owner, 1 December 2026: jumping straight to a Marcus Garvey chapter showed it, and
   it describes chapter 1). A chapter picked from the Chapters list, other than the first, is a jump: the card is not shown and not marked as seen, so
   starting from chapter 1 later still shows it once. The jump holds until chapter 1 is picked or Start is pressed, not just for the click: Tivoli asks for
   the card at the start of every chapter, so going on to the next chapter after a jump must not bring it up (review of PR 221). One listener serves
   every game (each game's list is #chlist, its Start button #start); it also covers the teacher unlock. */
let jumped = false;
if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target : null; if (!el) return;
  if (el.closest('#start')) { jumped = false; return; }   /* Start begins the story at chapter 1 */
  const list = document.getElementById('chlist'), t = el.closest('#chlist > *');
  if (!list || !t || !list.contains(t)) return;
  chapterJump([...list.children].indexOf(t));
}, true);
/* A chapter picked while the title screen is up: the game hides the title at once and its chapter card's black eases in over the game screen, so the
   player saw the place, the buttons and the controls tip flash for half a second first (review, 14 December 2026: "look for backgrounds or chapters
   glitching before this screen"). The title goes straight to black instead, and the black is handed over to the chapter's own card (#fade) once that
   covers the screen; a chapter with no card lets it go after a short while. One cover serves every game. */
function titleUp() { const t = document.getElementById('title'); if (!t || t.hidden) return false; const cs = getComputedStyle(t); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05; }
function coverFromTitle() {
  if (document.getElementById('jumpCover')) return;
  const c = document.createElement('div'); c.id = 'jumpCover'; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#120d08;pointer-events:none;opacity:1;transition:opacity .45s ease';
  document.body.appendChild(c);
  const t0 = performance.now(), go = () => { c.style.opacity = '0'; setTimeout(() => c.remove(), 500); };
  const tick = () => { const f = document.getElementById('fade'), fs = f && !f.hidden ? getComputedStyle(f) : null;
    if (fs && fs.display !== 'none' && +fs.opacity > 0.97) { c.remove(); return; }   /* the chapter's own black is up: hand over without a seam */
    if (document.body.classList.contains('cine') || document.body.classList.contains('ls-cine')) { go(); return; }   /* a chapter that opens on a film: the film takes over from the black */
    const shown = ['card', 'chcard', 'dialogue'].some((id) => { const e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== 'none'; });
    if (shown || performance.now() - t0 > 8000) { go(); return; } requestAnimationFrame(tick); };   /* a chapter that opens on a card or a talk shows it at once; one that is still loading keeps the black (Eventide showed the old place for a second while it loaded) */
  requestAnimationFrame(tick);
}
/* i: the chapter's place in the list. The Chapters list's clicks come here, and so does the review tools' openChapter (window.__chapterJump), so a review sees what a player sees */
export function chapterJump(i) { jumped = i > 0; if (titleUp()) coverFromTitle(); }
if (typeof window !== 'undefined') window.__chapterJump = chapterJump;
/* a card, the chapter card or a film is in front: the controls tip, a passing note and the goal stay out of it (they showed through cards: review, 14 December 2026) */
const QUIET_CSS = 'body:has(#card:not([hidden])) :is(#hint,#toast,#goal),body:has(#chcard:not([hidden])) :is(#hint,#toast,#goal),body:has(#fade.on) :is(#hint,#toast,#goal){opacity:0!important;pointer-events:none!important;transition:opacity .2s}';
if (typeof document !== 'undefined' && !document.getElementById('hudQuietCss')) { const st = document.createElement('style'); st.id = 'hudQuietCss'; st.textContent = QUIET_CSS; (document.head || document.documentElement).appendChild(st); }
const watchShown = new Set();
export function onceWhenClear(key, fn) {
  if (jumped) return;
  const q = new URLSearchParams(location.search); if (q.has('test') || q.has('shot') || q.has('auto')) return;
  const watching = q.has('watch');   /* a Watch run (engine/watch.js) always shows the card and never marks it as seen: a film opens with who you are, and the player's own first visit still gets it */
  if (watching) { if (watchShown.has(key)) return; watchShown.add(key); }   /* once in a Watch run, however many chapters it plays */
  try { if (!watching && localStorage.getItem(key)) return; } catch { /* storage blocked: show it */ }
  pending++;
  const tick = () => { if (screenBusy()) { setTimeout(tick, 300); return; } try { if (!watching) localStorage.setItem(key, '1'); } catch { /* ignore */ } pending--; fn(); centreCard();
    const c = ['card', 'chcard'].map((id) => document.getElementById(id)).find((e) => e && !e.hidden);   /* Tivoli's card is #chcard */ if (c) { youOpen = true; const mo = new MutationObserver(() => { if (c.hidden) { mo.disconnect(); youClosed(); } }); mo.observe(c, { attributes: true, attributeFilter: ['hidden'] }); } else youClosed(); };
  setTimeout(tick, 400);
}

function goalBanner(goalId, toastId, buttonId) {
  const g = document.getElementById(goalId); if (!g || g.dataset.banner) return; g.dataset.banner = '1';
  const st = document.createElement('style'); st.textContent = BANNER_CSS; document.head.appendChild(st);
  g.classList.add('goalicon');
  /* the flag sits on the same line as the top buttons (owner, 22 November 2026: "this must be properly aligned"), whatever each game's own CSS says */
  let lined = false;
  const align = () => {
    const jb = document.getElementById('jbtn'), size = Math.round(Math.max(44, Math.min(52, jb && jb.offsetHeight ? jb.offsetHeight : 46)));   /* the same size as the top buttons, square */
    for (const k of ['width', 'height', 'min-width', 'max-width', 'min-height', 'max-height', 'flex-basis']) g.style.setProperty(k, size + 'px', 'important');
    const cs = getComputedStyle(g); if (cs.position !== 'absolute' && cs.position !== 'fixed') return;   /* in a flex row (Bog Walk) the row lines it up */
    const row = document.getElementById('jrow') || jb; if (!row) return;
    const r = row.getBoundingClientRect(); if (!r.height) return;   /* not on screen yet (the title is up): tried again below */
    lined = true;
    const par = cs.position === 'fixed' ? { top: 0 } : (g.offsetParent || document.body).getBoundingClientRect();
    /* on a very narrow screen the Exit, sound, reset and Journal buttons reach the flag's side (320 px: the reset button starts at 24 px): the flag then sits just under the row instead of on top of the first button */
    const grp = jb && jb.parentElement, kids = grp && grp !== document.body ? [...grp.children].filter((e) => e !== g && e.getBoundingClientRect().width > 4 && getComputedStyle(e).visibility !== 'hidden') : [], left = kids.length > 1 ? Math.min(...kids.map((e) => e.getBoundingClientRect().left)) : Infinity, cl = g.getBoundingClientRect().left || 16;
    g.style.top = Math.round((left < cl + size + 6 ? r.bottom + 8 : r.top + (r.height - size) / 2) - par.top) + 'px'; g.style.bottom = 'auto';
  };
  addEventListener('resize', align); new MutationObserver(align).observe(g, { attributes: true, attributeFilter: ['hidden'] });
  /* the Exit row is built after us, and in games whose top bar is hidden behind the title the buttons have no size until play starts: keep trying
     until the flag has really been lined up, then a little longer for the row to settle (owner, 22 November 2026: the flag sat too low and out of line) */
  let n = 0; const early = setInterval(() => { align(); if (lined ? ++n > 12 : false) clearInterval(early); }, 250);
  const label = () => { const t = (g.textContent || '').trim(); g.setAttribute('aria-label', t ? 'Goal: ' + t : 'Goal'); g.title = t; };
  new MutationObserver(label).observe(g, { childList: true, characterData: true, subtree: true }); label();
  const q = new URLSearchParams(location.search); if ((q.has('test') || q.has('shot') || q.has('auto')) && !q.has('banner')) return;   /* test views and screenshots keep a still screen: no banner */
  /* the goal in a thin line beside the flag, on a desktop (owner, 6 December 2026: "all games show the goal in a thin line beside the flag on a desktop"). The flag and the
     banner stay as they were (the banner announces a new goal, the line keeps it in sight); a phone or tablet has no line, the flag is its goal. It hides with the banner's
     own rules (a talk, a card, the journal, a film) and when there is no goal. */
  const lineMode = () => matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)').matches || matchMedia('(orientation:portrait)').matches;   /* a desktop, or any screen held upright */
  const pulse = () => { g.classList.remove('fresh'); void g.offsetWidth; g.classList.add('fresh'); };
  {
    const ls = document.createElement('style');
    ls.textContent = '#goalline{position:fixed;z-index:40;pointer-events:none;box-sizing:border-box;height:30px;line-height:30px;padding:0 14px;border-radius:8px;background:rgba(16,34,43,.78);color:#f6ecd6;font:600 .92rem/30px system-ui,-apple-system,"Segoe UI",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 8px rgba(0,0,0,.28)}#goalline.two{text-wrap:balance;height:auto;max-height:44px;padding:3px 12px;font-size:.8rem;line-height:1.15;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#goalline[hidden]{display:none}body:is(.cine,.cine-on,.subbing) #goalline{visibility:hidden}';
    document.head.appendChild(ls);
    const line = document.createElement('div'); line.id = 'goalline'; line.hidden = true; line.setAttribute('aria-hidden', 'true'); document.body.appendChild(line);   /* the flag's own aria-label is what a screen reader reads */
    const linePlace = () => {
      const text = (g.textContent || '').trim(), gr = g.getBoundingClientRect();
      if (!lineMode() || !text || g.hidden || !gr.width || screenBusy()) { line.hidden = true; return; }
      const jb = document.getElementById('jbtn'), grp = jb && jb.parentElement, kids = grp && grp !== document.body ? [...grp.children].filter((e) => e !== g && e.getBoundingClientRect().width > 4 && getComputedStyle(e).visibility !== 'hidden') : [];
      const right = kids.length ? Math.min(...kids.map((e) => e.getBoundingClientRect().left)) : innerWidth * 0.6, left = gr.right + 10;
      if (line.textContent !== text) line.textContent = text;
      const beside = right - left >= 120;
      if (beside) { line.style.left = Math.round(left) + 'px'; line.style.maxWidth = Math.round(right - left - 16) + 'px'; }   /* beside the flag */
      else { line.style.left = Math.round(gr.left) + 'px'; line.style.maxWidth = Math.round(innerWidth - gr.left * 2) + 'px'; }   /* a narrow screen: the buttons leave no room beside the flag, so the line sits just under the row */
      line.hidden = false; line.classList.remove('two'); if (line.scrollWidth > line.clientWidth + 1) line.classList.add('two');   /* a goal too long for one line wraps to two smaller lines (owner, 8 December 2026), never cut off */
      if (beside) line.style.top = Math.round(gr.top + (gr.height - line.offsetHeight) / 2) + 'px';
      else { const rowBottom = Math.max(gr.bottom, ...kids.map((e) => e.getBoundingClientRect().bottom)); line.style.top = Math.round(rowBottom + 6) + 'px'; }
      line.hidden = false;
    };
    let seen = (g.textContent || '').trim();
    new MutationObserver(() => { const t = (g.textContent || '').trim(); if (t && t !== seen) pulse(); seen = t; linePlace(); }).observe(g, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); addEventListener('resize', linePlace); setInterval(linePlace, 400);   /* the first tick draws it */
  }
  const b = document.createElement('div'); b.id = 'goalbanner'; b.hidden = true; b.setAttribute('aria-hidden', 'true');   /* the goal box itself is what a screen reader reads */
  document.body.appendChild(b);
  let last = '', current = '', timer = 0, wait = 0;
  /* one thing at a time (owner, 22 November 2026: "2 things shouldnt show on screen at the same time as it can be confusing for the reader.. the
     journal notice seems to do that in some games"): a notice (#toast: a new journal page, a thing picked up) has the screen while it shows; the
     banner waits for it. A banner already shown yields to a new notice. */
  const blocked = () => screenBusy() || pending > 0;
  const notice = () => shown(document.getElementById(toastId)) ||
    document.body.matches('.subbing,.cine,.cine-on');
  const busy = () => blocked() || notice();
  let fresh = false;
  g.addEventListener('animationend', () => g.classList.remove('fresh'));
  let stay = false;
  let guard = 0;
  const hide = (now = false) => { clearTimeout(wait); clearTimeout(timer); clearInterval(guard); stay = false; if (b.hidden) return; if (now) { b.classList.remove('on'); b.classList.add('off'); b.hidden = true; return; }   /* now: a notice or card takes the spot, so the banner goes at once instead of fading over it for half a second (owner, 1 December 2026: the goal and a notice showed in the same spot, one over the other) */
    b.classList.add('off'); b.classList.remove('on'); timer = setTimeout(() => { b.hidden = true; }, 450); };
  const actionControl = () => [buttonId, 'act', 'hold']
    .map((id) => document.getElementById(id))
    .find((el) => shown(el) && el.getClientRects().length);
  const actionAlreadySays = (text) => {
    const label = actionControl()?.textContent;
    const instruction = (value) => objective(value).replace(/(?:[\s:]+#|\s*\(#(?: jobs)?\))[.!?]*$|[.!?]+$/g, '');
    return !!label && instruction(label) === instruction(text);
  };
  const desktop = () => matchMedia('(hover: hover) and (pointer: fine)').matches && innerWidth >= 760;
  /* the strip beside the flag: from the flag's right edge to 16 px short of the first button on the right of the same row */
  const strip = () => {
    const f = g.getBoundingClientRect(); if (!f.width) return false;
    const right = [...document.querySelectorAll('button,a,[role=button]')].filter((e) => e !== g && !b.contains(e) && shown(e)).map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 4 && r.left > f.right && r.top < f.bottom && r.bottom > f.top).reduce((m, r) => Math.min(m, r.left), innerWidth);
    const left = f.right + 10, w = right - 16 - left; if (w < 180) return false;
    b.classList.add('strip'); b.classList.remove('two');
    Object.assign(b.style, { left: left + 'px', top: f.top + 'px', height: f.height + 'px', maxWidth: w + 'px', maxHeight: '' });
    const sp = b.querySelector('span'); if (sp && sp.scrollWidth > sp.clientWidth + 1) b.classList.add('two');   /* a long goal takes two smaller lines, still inside the flag's height */
    return true;
  };
  const place = () => {
    b.classList.remove('strip', 'two'); b.style.left = ''; b.style.height = ''; b.style.maxWidth = '';
    if (desktop() && strip()) return true;
    const action = actionControl()?.getBoundingClientRect();
    b.style.maxHeight = '';
    b.style.overflowY = '';
    b.style.pointerEvents = '';
    const banner = b.getBoundingClientRect();
    const safeTop = 12;
    const limit = action && banner.left < action.right && banner.right > action.left
      ? Math.max(safeTop, action.top - 8) : innerHeight - 12;
    const center = Math.min(innerHeight * .66, limit - banner.height / 2);
    if (center - banner.height / 2 < safeTop) {
      const below = action && action.bottom + 8 + banner.height <= innerHeight - 12;
      if (!below) {
        if (!stay) return false;
        const height = limit - safeTop;
        b.style.maxHeight = `${height}px`;
        b.style.overflowY = 'auto';
        b.style.pointerEvents = 'auto';
        b.style.top = `${safeTop + height / 2}px`;
        return true;
      }
      b.style.top = `${action.bottom + 8 + banner.height / 2}px`;
      return true;
    }
    b.style.top = `${center}px`;
    return true;
  };
  const show = (key) => {
    clearTimeout(wait); clearTimeout(timer); clearInterval(guard);
    const text = (g.textContent || '').trim();
    if (objective(text) !== key) { b.hidden = true; return; }   /* the goal moved on while we waited */
    if (busy()) { b.hidden = true; wait = setTimeout(() => show(key), 400); return; }   /* wait for the title, a card or a talk to close, however long */
    if (!stay && actionAlreadySays(text)) { hide(true); return; }
    b.innerHTML = ''; const sm = document.createElement('small'); sm.textContent = 'Goal'; const tx = document.createElement('span'); tx.textContent = text; b.append(sm, tx);
    b.style.transform = ''; b.hidden = false; b.classList.remove('off');
    if (!place()) { hide(true); g.classList.add('fresh'); return; }
    void b.offsetWidth;
    b.classList.add('on');
    if (stay) { const watch = () => { if (b.hidden) return; if (busy() || objective(g.textContent) !== key || !place()) { hide(true); return; } timer = setTimeout(watch, 400); }; timer = setTimeout(watch, 400); return; }   /* opened with the flag: stays until the flag is tapped again, a talk or card opens, or the goal changes */
    guard = setInterval(() => {
      if (!busy() && (!b.classList.contains('on') || (place() && !actionAlreadySays(g.textContent)))) return;
      hide(true);
    }, 120);
    timer = setTimeout(() => {
      const gr = g.getBoundingClientRect(), br = b.getBoundingClientRect();   /* the banner shrinks into the goal box, then the box comes back */
      if (gr.width > 0) b.style.transform = `translate(calc(-50% + ${(gr.left + gr.width / 2) - (br.left + br.width / 2)}px), calc(-50% + ${(gr.top + gr.height / 2) - (br.top + br.height / 2)}px)) scale(.45)`;
      b.classList.add('off'); b.classList.remove('on');
      timer = setTimeout(() => { b.hidden = true; clearInterval(guard); if (fresh) { g.classList.remove('fresh'); void g.offsetWidth; g.classList.add('fresh'); } }, 500);   /* a new goal: the icon flashes a few times */
    }, BANNER_MS);
  };
  const check = () => {
    const text = (g.textContent || '').trim();
    if (text === current) return;
    current = text;
    if (lineMode()) { last = text; return; }   /* the line is the goal (desktop or upright): no big banner in the middle of the screen (owner, 6 December 2026), a new goal flashes the flag */
    const announce = bannerWanted(text, last);
    if (objective(text) === objective(last)) {
      if (!b.hidden) b.lastChild.textContent = text;
      return;
    }
    last = text;
    if (!announce) { hide(true); return; }
    fresh = true;
    stay = false;
    show(objective(text));
  };
  new MutationObserver(check).observe(g, { childList: true, characterData: true, subtree: true });
  g.addEventListener('goalannounced', () => {
    last = current = (g.textContent || '').trim();
    hide(true);
  });
  g.addEventListener('click', () => {
    const text = (g.textContent || '').trim();
    g.classList.remove('fresh');
    if (lineMode()) { pulse(); return; }
    if (!b.hidden && b.classList.contains('on')) { hide(); return; }
    if (text) { fresh = false; stay = true; show(objective(text)); }
  });
  setTimeout(check, 0);
}

/* the hint line (#hint) is the least urgent words on the screen: it steps aside while a notice or the goal banner is out, so two lines never show at once */
function oneAtATime(toastId) {
  if (document.getElementById('oneAtATimeCss')) return;
  const st = document.createElement('style'); st.id = 'oneAtATimeCss'; st.textContent = 'body.pp-noticing #hint{visibility:hidden!important}'; document.head.appendChild(st);
  const tick = () => { const b = document.getElementById('goalbanner'); document.body.classList.toggle('pp-noticing', shown(document.getElementById(toastId)) || (!!b && !b.hidden)); };
  setInterval(tick, 150);
}
/* A journal page found during a talk (owner, 30 November 2026: the "Journal: ..." notice sat behind the dialogue box, and "are both necessary? feels
   like a lot of reading"): no notice while the dialogue box is open. The Journal button glows once instead, and its count has already gone up. Other
   notices (a wrong answer's "Try again") still show. Watched here on the game's own notice, so no game needs code of its own. */
export const JOURNAL_GLOW_CSS = '@keyframes jglow{0%{box-shadow:0 0 0 0 rgba(255,214,92,.95)}55%{box-shadow:0 0 0 12px rgba(255,214,92,0)}100%{box-shadow:0 0 0 0 rgba(255,214,92,0)}}'
  + '#jbtn.jglow{animation:jglow .8s ease-out 2}';
export const isJournalNote = (text) => /^\s*(new )?journal\b/i.test(String(text || ''));
export function glowJournal() { const jb = document.getElementById('jbtn'); if (!jb) return; jb.classList.remove('jglow'); void jb.offsetWidth; jb.classList.add('jglow'); clearTimeout(glowJournal.t); glowJournal.t = setTimeout(() => jb.classList.remove('jglow'), 1800); }
function journalQuietInTalk(toastId) {
  const t = document.getElementById(toastId); if (!t || t.dataset.jquiet) return; t.dataset.jquiet = '1';
  if (!document.getElementById('hudJournalGlowCss')) { const st = document.createElement('style'); st.id = 'hudJournalGlowCss'; st.textContent = JOURNAL_GLOW_CSS; document.head.appendChild(st); }
  new MutationObserver(() => { if (!t.hidden && isJournalNote(t.textContent)) { t.hidden = true; glowJournal(); }   /* never a notice for a journal page, in a talk or out of it (owner, 1 December 2026: the Journal button already glows, and its count goes up) */ }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
}
export function hudTidy({ toast = 'toast', button = 'talk', gap = 10, goal = 'goal' } = {}) {
  goalBanner(goal, toast, button); journalBadge(); oneAtATime(toast); journalQuietInTalk(toast);
  if (!document.getElementById('hudTidyCss')) { const s = document.createElement('style'); s.id = 'hudTidyCss'; s.textContent = HUD_CSS; document.head.appendChild(s); }
  const t = document.getElementById(toast); if (!t || t.dataset.tidy) return; t.dataset.tidy = '1';
  Object.assign(t.style, { whiteSpace: 'normal', width: 'max-content', lineHeight: '1.3', overflow: 'visible', textOverflow: 'clip' });
  let was = '';
  const fit = () => {
    if (!t.hidden) { const k = document.getElementById(button), cs = k && getComputedStyle(k), r = k && !k.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' ? k.getBoundingClientRect() : null;
      t.style.bottom = ''; const base = parseFloat(getComputedStyle(t).bottom) || 128, want = r && r.height > 1 ? Math.max(base, innerHeight - r.top + gap) : base;   /* the style sheet's own place when no button is up */
      const v = want + 'px'; t.style.bottom = v; was = v; }
    else if (was) { t.style.bottom = ''; was = ''; } };
  const place = () => { fit(); requestAnimationFrame(place); };
  requestAnimationFrame(place);
  /* Also at once when the toast or the button comes up or changes its words, not only on the next drawn frame: on a slow phone (and in the layout test, where
     frames are rare) the toast lay across the button until a frame was drawn (Kendal at 390x800, 17 November 2026). Only `hidden`, the class and the words are
     watched, never the style this rule sets itself. */
  if (typeof MutationObserver !== 'undefined') { const mo = new MutationObserver(fit), k = document.getElementById(button), what = { attributes: true, attributeFilter: ['hidden', 'class'], childList: true, characterData: true, subtree: true };
    mo.observe(t, what); if (k) mo.observe(k, what); }
}
