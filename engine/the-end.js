import { chapterChime } from './audio.js';
/* engine/the-end.js: every story ends softly with "The End" (owner, 17 December 2026: "All games need to end with a 'The End'.. Not a hard end..
   but the last action shown for a little, then the end.. then on screen for a little.. then the actual end card").
   Before this the last card came up the moment the last step began, over the final moment of the story.

     theEnd(show, { still, clear, quick, hold, stay })
       show()   builds and shows the game's own end card (its buttons, its recap)
       still()  true while the ending still makes sense (the player has not restarted or picked a chapter); when false, nothing more happens
       clear()  true when nothing is on screen the words would cover (no dialogue, panel, film or fade)
       quick    true for the autoplayer and ?test runs: the card shows at once, as before
       hold     ms the screen must stay clear first, so the last action is seen (END_HOLD)
       stay     ms "The End" stays up before the card (END_STAY)
   1. the last moment stays on screen, clear, for `hold`;
   2. the picture dims and "The End" fades in, large, in the chapter title font (engine/hud.js), with the soft closing chime;
   3. it stays for `stay` (a tap or a key goes on at once), then the game's end card comes up over it and the words fade away.
   Returns cancel(): take it all down (leaving the game mid-ending). */
export const END_HOLD = 2800, END_STAY = 3800, END_FADE = 1400;
const STEP = 200;
let el = null;
function mount() {
  if (typeof document === 'undefined' || !document.body) return null;
  if (el && el.isConnected) return el;
  if (!document.getElementById('theEndCss')) {
    const st = document.createElement('style'); st.id = 'theEndCss';
    st.textContent = "@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&display=swap');"
      + '#theEnd{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;'
      + `transition:opacity ${END_FADE}ms ease;background:radial-gradient(ellipse at center,rgba(8,10,14,.55) 0%,rgba(8,10,14,.82) 70%,rgba(8,10,14,.92) 100%)}`
      + '#theEnd.on{opacity:1;pointer-events:auto;cursor:pointer}'
      + '#theEnd span{font-family:"Alfa Slab One","Rockwell",Georgia,serif;font-size:clamp(52px,11vw,128px);line-height:1;color:#fff3d6;letter-spacing:.02em;'
      + `text-shadow:0 2px 18px rgba(0,0,0,.6);transform:translateY(10px);transition:transform ${END_FADE + 600}ms ease}`
      + '#theEnd.on span{transform:none}'
      + '@media (prefers-reduced-motion:reduce){#theEnd,#theEnd span{transition-duration:.01ms}}';
    document.head.appendChild(st);
  }
  el = document.createElement('div'); el.id = 'theEnd'; el.setAttribute('aria-live', 'polite');
  const w = document.createElement('span'); w.textContent = 'The End'; el.appendChild(w);
  document.body.appendChild(el);
  return el;
}

export function theEnd(show, { still = () => true, clear = () => true, quick = false, hold = END_HOLD, stay = END_STAY } = {}) {
  if (quick) { show(); return () => {}; }
  let done = false, timer = 0, quiet = 0, offKey = null;
  const off = () => { if (el) el.classList.remove('on'); if (offKey) offKey(); offKey = null; };
  const cancel = () => { done = true; clearTimeout(timer); off(); };
  const finish = () => { if (done) return; done = true; clearTimeout(timer); if (!still()) { off(); return; } show(); setTimeout(off, 60); };
  const reveal = () => {
    const e = mount(); if (!e) { finish(); return; }
    void e.offsetWidth; e.classList.add('on'); chapterChime('close');
    const go = () => finish(), key = (ev) => { if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape') go(); };
    e.addEventListener('click', go, { once: true }); addEventListener('keydown', key);
    offKey = () => { e.removeEventListener('click', go); removeEventListener('keydown', key); };
    timer = setTimeout(finish, END_FADE + stay);
  };
  const tick = () => {
    if (done) return;
    if (!still()) { cancel(); return; }
    quiet = clear() ? quiet + STEP : 0;
    if (quiet >= hold) { reveal(); return; }
    timer = setTimeout(tick, STEP);
  };
  timer = setTimeout(tick, STEP);
  return cancel;
}
