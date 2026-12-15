/* engine/exit.js: an Exit button beside the Journal button, in every game (owner, 19 November 2026: "Main Menu" left the journal pages; one Exit,
   to the right of the Journal button, with an "are you sure" that says the progress is kept on this device).
   addExit({ url, save }): url is the menu, save() (if given) saves first. The button copies the Journal button's look and follows it: shown when it
   shows, hidden when it hides. Escape or "Keep playing" closes the question. */
const CSS = `#exitask{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:16px}
#exitask[hidden]{display:none}
#exitask .ex{background:var(--paper,#f1e7d3);color:var(--paper-ink,#2a2418);border-radius:10px;padding:20px 22px;max-width:22rem;width:100%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#exitask h2{margin:0 0 .35em;font-family:var(--display,inherit);font-size:1.5rem}
#exitask p{margin:0 0 1em;font-size:1rem;line-height:1.4}
#exitask .exb{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
#exitask button{min-height:44px;min-width:7.5rem;padding:.5em 1em;border-radius:8px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--paper-ink,#2a2418)}
#exitask .go{background:var(--paper-ink,#2a2418);color:var(--paper,#f1e7d3)}
#exitask .stay{background:transparent;color:var(--paper-ink,#2a2418)}`;
const COPY = ['backgroundColor', 'color', 'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'borderRadius', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'height', 'minHeight', 'textTransform'];

/* Exit from the end screen starts the story afresh next time (owner, 14 December 2026: "If they exit on that screen.. start the game over and show
   start on the main game card"), and keeps what the player has earned ("if a player has gone through the game once, it should stay unlocked incase
   they want to just replay a specific chapter"): the journal and the unlocked chapters stay; only the place in the story goes back to the start.
   key is the game's save key (or a list of keys). The story is at its end when the shared end screen, the same in every game (engine/recap.js
   addRecap, its .endbtns row), is on screen. Then Exit saves as usual and marks the save leftAtEnd: true. Every game reads its save through
   freshStart(d): true means "show Start, begin at chapter 1, keep the journal and the chapters". The Activities keep their own record. */
const END = { key: null, pressed: false };
export function atEnd() {
  if (END.pressed) return true;   /* the end screen's own Exit was pressed: the game closes its card before it asks */
  if (typeof document === 'undefined') return false;
  return [...document.querySelectorAll('.endbtns')].some((r) => r.getClientRects().length > 0 && !r.closest('[hidden]'));
}
/* engine/recap.js calls this as its Exit button is pressed, before the game's own handler closes the end card */
export function endExitPressed() { END.pressed = true; }
/* the save d, as the game read it, was left from the end screen: start the story again, keep the journal and the chapters */
export const freshStart = (d) => !!(d && typeof d === 'object' && d.leftAtEnd === true);
function markFresh(keys) {
  /* a game that saves again as the page goes (pagehide, visibilitychange) must not write the mark away: every later write to these keys keeps it */
  try {
    const set = Storage.prototype.setItem;
    if (!set.__endKeep) {
      const keep = function (k, v) {
        if (keys.includes(k)) { try { const o = JSON.parse(v); if (o && typeof o === 'object') { o.leftAtEnd = true; v = JSON.stringify(o); } } catch (err) { /* not JSON: as it is */ } }
        return set.call(this, k, v);
      };
      keep.__endKeep = true;
      Storage.prototype.setItem = keep;
    }
  } catch (err) { /* no storage */ }
  for (const k of keys) {
    try {
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      if (v && typeof v === 'object') { v.leftAtEnd = true; localStorage.setItem(k, JSON.stringify(v)); }
    } catch (err) { /* storage shut or not JSON: nothing kept anyway */ }
  }
}
function leave(save, url) {
  try { if (save) save(); } catch (err) { /* leave anyway */ }
  const keys = [].concat(END.key || []);
  if (keys.length && atEnd()) markFresh(keys);
  location.href = url;
}
const SAY = { on: 'Your progress is saved on this device.', end: 'You finished the story. Next time it starts again. Your journal and chapters stay.' };
export function addExit({ url = '../../../menu/', save = null, key = null } = {}) {
  END.key = key;
  const jb = document.getElementById('jbtn'); if (!jb || document.getElementById('exitbtn')) return null;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'exitbtn'; btn.type = 'button'; btn.textContent = 'Exit'; btn.setAttribute('aria-label', 'Exit the game');
  const cs = getComputedStyle(jb);
  if (cs.position === 'absolute' || cs.position === 'fixed') {   /* the Journal button is pinned on its own: pin a row in its place and put both in it */
    const row = document.createElement('div'); row.id = 'jrow';
    row.style.cssText = `position:${cs.position};top:${cs.top};right:${cs.right};left:${cs.left === 'auto' ? 'auto' : cs.left};bottom:${cs.bottom === 'auto' ? 'auto' : cs.bottom};z-index:${cs.zIndex};display:flex;gap:8px;align-items:center`;
    jb.parentNode.insertBefore(row, jb); row.appendChild(jb); jb.style.position = 'relative'; jb.style.top = jb.style.right = jb.style.bottom = jb.style.left = 'auto'; row.appendChild(btn);   /* relative, not static: the new-pages badge sits on its corner (engine/hud.js) */
  } else jb.insertAdjacentElement('afterend', btn);
  for (const k of COPY) btn.style[k] = cs[k]; btn.style.borderRightWidth = btn.style.borderBottomWidth = btn.style.borderLeftWidth = cs.borderTopWidth; btn.style.borderStyle = cs.borderTopStyle; btn.style.borderColor = cs.borderTopColor;
  btn.style.cursor = 'pointer'; btn.style.whiteSpace = 'nowrap';
  const ask = document.createElement('div'); ask.id = 'exitask'; ask.hidden = true; ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true'); ask.setAttribute('aria-labelledby', 'exitq');
  ask.innerHTML = '<div class="ex"><h2 id="exitq">Exit?</h2><p>Your progress is saved on this device.</p><div class="exb"><button class="stay" type="button">Keep playing</button><button class="go" type="button">Exit</button></div></div>';
  document.body.appendChild(ask);
  const close = () => { ask.hidden = true; END.pressed = false; btn.focus(); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); dispatchEvent(new Event('blur')); say(ask); ask.hidden = false; ask.querySelector('.stay').focus(); });   /* every game lets go of held keys and the joystick on blur, so a walk does not carry on behind the question (Codex review) */
  ask.querySelector('.stay').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  ask.querySelector('.go').addEventListener('click', (e) => { e.stopPropagation(); leave(save, url); });
  ask.addEventListener('click', (e) => { if (e.target === ask) close(); });
  ask.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });   /* the game's own keys stay quiet while the question is up */
  for (const t of ['pointerdown', 'touchstart']) ask.addEventListener(t, (e) => e.stopPropagation(), { passive: true });   /* key releases still reach the game, so nothing stays held */
  const follow = () => { const show = !jb.hidden && getComputedStyle(jb).display !== 'none' && getComputedStyle(jb).visibility !== 'hidden'; btn.style.display = show ? '' : 'none'; };
  new MutationObserver(follow).observe(jb, { attributes: true }); setInterval(follow, 500); follow();
  return btn;
}
/* the same "are you sure" from anywhere, such as a game's last card (owner, 23 November 2026: "there is no way to exit the game completely and go back
   to the main menu" from the end screen). Every game's end card offers Exit beside Read the journal and Chapters. */
const say = (ask) => { const p = ask.querySelector('p'); if (p) p.textContent = END.key && atEnd() ? SAY.end : SAY.on; };
export function askExit(url = '../../../menu/') {
  const ask = document.getElementById('exitask'); if (!ask) { location.href = url; return; }
  dispatchEvent(new Event('blur')); say(ask); ask.hidden = false; ask.querySelector('.stay').focus();
}

/* askStartOver(onYes): the same kind of "are you sure" for starting the whole story again from the end screen (owner, 30 November 2026: "under Read your
   journey, use Start The Story Over", "add the fourth button before Exit"). It says what is lost, because the save is wiped. */
export function askStartOver(onYes) {
  if (typeof document === 'undefined') return;
  let ask = document.getElementById('startask');
  if (!ask) {
    const st = document.createElement('style'); st.textContent = CSS.replace(/#exitask/g, '#startask'); document.head.appendChild(st);
    ask = document.createElement('div'); ask.id = 'startask'; ask.hidden = true; ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true'); ask.setAttribute('aria-labelledby', 'startq');
    ask.innerHTML = '<div class="ex"><h2 id="startq">Start the story over?</h2><p>This starts again from the beginning and clears your journal.</p><div class="exb"><button class="stay" type="button">Keep my story</button><button class="go" type="button">Start over</button></div></div>';
    document.body.appendChild(ask);
    const close = () => { ask.hidden = true; };
    ask.querySelector('.stay').addEventListener('click', (e) => { e.stopPropagation(); close(); });
    ask.addEventListener('click', (e) => { if (e.target === ask) close(); });
    ask.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    for (const t of ['pointerdown', 'touchstart']) ask.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  }
  ask.querySelector('.go').onclick = (e) => { e.stopPropagation(); ask.hidden = true; onYes(); };
  dispatchEvent(new Event('blur')); ask.hidden = false; ask.querySelector('.stay').focus();
}
