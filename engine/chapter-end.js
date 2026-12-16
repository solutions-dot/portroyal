import { chapterChime } from './audio.js';
/* engine/chapter-end.js: the "Chapter N is finished" card, the same in every game (owner, 21 November 2026).
   1. A pause first. The card came up the moment the last action finished, so the player could not see what they had just done.
      Now the screen must be clear (no dialogue, panel, card, fade or camera scene) for PAUSE_MS in a row before the card shows.
   2. No "Stay here". Staying left no way in play to reach the next scene, which felt clumsy. The card offers the next chapter,
      and Chapters is always there in the Journal.

     offerNextChapter({ still, clear, show, pause })
       still()  true while the offer still makes sense (the player has not moved on, restarted or changed chapter); when false, nothing shows
       clear()  true when nothing is on screen that the card would cover
       show()   builds and shows the card
       pause    ms the screen must stay clear first (default PAUSE_MS); 0 in a test run, so the autoplayer is not slowed */
export const PAUSE_MS = 2500;
const STEP = 200;

export function offerNextChapter({ still = () => true, clear = () => true, show, pause = PAUSE_MS }) {
  if (pause <= 0) { if (still() && clear()) { chapterChime('close'); show(); return; } pause = 0; }   /* a test run (pause 0): at once, as the autoplayer expects */
  let quiet = 0;
  const tick = () => {
    if (!still()) return;
    quiet = clear() ? quiet + STEP : 0;
    if (quiet >= pause) { chapterChime('close'); show(); return; }
    setTimeout(tick, STEP);
  };
  setTimeout(tick, STEP);
}

/* Straight on to the next chapter (owner, 25 November 2026: "the chapter start should only play if you are manually going through the chapters via the
   journal ... if you are playing straight, the first chapter can play, and its end, then the other chapters go straight into it"; and "the fade is better..
   avoiding another click"). The end card's Next chapter button marks the move as straight on (goingStraight); when the new chapter begins the game asks
   startCard(): false after a straight move, and the game plays titleFade() (the chapter's name and its one-line introduction on black, timed, no click)
   in place of its start card. The first chapter's card, and a chapter chosen from the Chapters list, still show the card.
     nextLines(nx)               the end card's line: what comes next
     goingStraight()             call from the end card's Next chapter button, just before the game goes on
     startCard()                 true unless the player came straight on from the end card (it resets itself)
     titleFade(fade, title, sub, done, quick)   the timed fade over #fade / #fadeT / #fadeS (engine/cine.js playChapterFade); quick: at once (tests) */
import { playChapterFade } from './cine.js';
import { speakTitle, holdTitle } from './storyvoice.js';
let straight = false;
/* The end card no longer says what comes next (owner, 27 November 2026): the next chapter's own opening announces itself. */
export const nextLines = () => ['Well done.'];
/* The black comes in the moment Next chapter is pressed, so the new place is built behind it and never flashes on screen first (owner, 11 December 2026:
   "glitchy .. we need a smooth in and out"). titleFade carries on from the black. If no title fade follows (a path that shows a card instead), the cover lifts
   by itself after COVER_MAX, so the screen can never stay dark. */
const COVER_IN = 450, COVER_MAX = 15000;
let coverTimer = 0;
function releaseCover() {
  clearTimeout(coverTimer); coverTimer = 0;
  const f = typeof document !== 'undefined' && document.getElementById('fade'); if (!f || f.hidden || f.classList.contains('txt')) return;   /* gone, or already a title card (its own timing lifts it) */
  f.style.transition = 'opacity 700ms ease'; f.classList.remove('on'); setTimeout(() => { if (!f.classList.contains('on')) { f.hidden = true; f.style.transition = ''; } }, 760);
}
export function goingStraight() {
  straight = true;
  holdTitle();   /* the new place's own opening line waits for the title voice that follows */
  const f = typeof document !== 'undefined' && document.getElementById('fade'); if (!f || !f.hidden) return;   /* a fade already up is left alone */
  const T = f.querySelector('#fadeT'), S = f.querySelector('#fadeS'); if (T) T.textContent = ''; if (S) S.textContent = '';
  f.classList.remove('txt'); f.hidden = false; f.style.transition = `opacity ${COVER_IN}ms cubic-bezier(.4,0,.2,1)`; void f.offsetWidth; f.classList.add('on');
  clearTimeout(coverTimer); coverTimer = setTimeout(releaseCover, COVER_MAX);
}
export function startCard() { const s = straight; straight = false; return !s; }
/* coverWhile(fade, work): the screen stays dark from Start until the first card is up. The title hid at once and the place drew for a moment
   while the first chapter's card was still being made, so a scene flashed before "who you are" (owner, 9 December 2026). fade is the game's
   #fade layer; work() is the async start (it resolves once the card is showing). The dark lifts gently afterwards. */
export async function coverWhile(fade, work) {
  if (!fade) return work();
  fade.hidden = false; fade.style.transition = 'none'; fade.style.opacity = '1';
  try { return await work(); }
  finally {
    requestAnimationFrame(() => { fade.style.transition = ''; fade.style.opacity = '0'; setTimeout(() => { if (fade.style.opacity === '0') { fade.style.opacity = ''; fade.hidden = true; } }, 750); });   /* the inline opacity is cleared, or it would override #fade.on and hide every later chapter title */
  }
}
export function titleFade(fade, title, sub, done, quick = false) {
  clearTimeout(coverTimer); coverTimer = 0;   /* the title fade takes over from the cover goingStraight put up */
  if (quick || !fade) { if (fade && fade.classList.contains('on') && !fade.classList.contains('txt')) { fade.classList.remove('on'); fade.hidden = true; fade.style.transition = ''; } done(); return; }
  const T = fade.querySelector('#fadeT'), S = fade.querySelector('#fadeS');
  if (T) T.textContent = title;
  if (S) S.textContent = sub || '';
  const long = (sub || '').length > 60;   /* a full sentence under the title gets longer on screen, to read it (and, later, to hear it read) */
  /* read aloud (owner rule 17) on the beat the words come up, not before: the card waits for the voice (engine/cine.js). The new place is already on screen when this runs, so the black comes in at once (cut) */
  playChapterFade(fade, () => {}, done, long ? [700, 4600, 5100, 5900] : [700, 3200, 3700, 4500], null, null, { cut: true, hold: holdTitle, speak: () => speakTitle(title + '. ' + (sub || '')) });
}

/* afterTitle(fn): run fn once the chapter title card (#fade) has gone, so a card a chapter opens with never covers its own title
   (Bog Walk's "The morning after" card came up over the black and hid the chapter's title words, 15 December 2026). Gives up waiting after 20 s. */
export function afterTitle(fn) {
  if (typeof document === 'undefined') { fn(); return; }
  const t0 = performance.now();
  const up1 = (f) => !!f && !f.hidden && (f.classList.contains('on') || +getComputedStyle(f).opacity > 0.05);
  const up = () => up1(document.getElementById('chfade')) || (() => { const f = document.getElementById('fade'); return !!f && (f.classList.contains('on') || +getComputedStyle(f).opacity > 0.05); })();   /* either chapter card (#chfade: Tivoli, Bog Walk) */
  const go = () => { if (!up() || performance.now() - t0 > 20000) { fn(); return; } setTimeout(go, 120); };
  setTimeout(go, 200);   /* the fade may start a moment after the step that asks */
}
