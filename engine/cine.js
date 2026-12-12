/* engine/cine.js: camera scenes framed for a phone held upright (owner, 17 November 2026: "every cinematic scene in all ten games needs a camera angle that
   keeps the action centred on portrait screens"). A camera scene is set up for a wide screen. Held upright, a phone shows the same height but under half
   the width, so people at the sides of the shot were cut off. While a scene plays, renderFramed() draws it with a taller field of view, so the picture
   keeps about 85 per cent of the width a square screen would show (never past 96 degrees, past which the edges stretch). The game's own field of view is
   put back straight after, so walking, aiming and the first-person hand are not changed. On a wide screen nothing changes.

     renderFramed(renderer, scene, camera, cine)   in place of renderer.render(scene, camera); cine: is a camera scene playing now
     cineFov(fov, aspect)                          the field of view used, for a check or a test view */
import { cancelConversation } from './composition.js';
import { draw } from './look.js';
import { sharedVoice } from './filmvoice.js';
import { chapterChime } from './audio.js';   /* the picture itself: light from the sky and soft shading in corners (engine/look.js) */
const D = Math.PI / 180;
export function cineFov(fov, aspect) {
  if (!(aspect > 0) || aspect >= 1) return fov;
  const want = 0.85 * Math.min(fov, 66) * D, v = 2 * Math.atan(Math.tan(want / 2) / aspect) / D;   /* the horizontal angle to keep, and the height that gives it */
  return Math.max(fov, Math.min(96, v));
}
export function renderFramed(renderer, scene, camera, cine) {
  if (cine) cancelConversation(camera);
  if (!cine || !camera.isPerspectiveCamera || camera.aspect >= 1) { draw(renderer, scene, camera); return; }
  const f0 = camera.fov, f = cineFov(f0, camera.aspect);
  if (f === f0) { draw(renderer, scene, camera); return; }
  camera.fov = f; camera.updateProjectionMatrix(); draw(renderer, scene, camera); camera.fov = f0; camera.updateProjectionMatrix();
}

let skipButton, dismissSkip, bedDefault = null;
/* A quiet music bed under every cinematic (owner rule 16): a game calls configureCinematicBed('story') once, and each showCinematicSkip starts
   scores/score-story.mp3 (or its own { bed: 'event' }) until the scene ends or is skipped. Games that play films through engine/filmvoice.js leave it unset. */
export const configureCinematicBed = (name) => { bedDefault = name; };
let bedOnce = null;
/* the next cinematic only plays this bed, e.g. nextCinematicBed('event') just before the earthquake, the crash or the storm */
export const nextCinematicBed = (name) => { bedOnce = name; };

/* A cinematic shows only the skip X (owner, 21 November 2026, every game): the Journal, Exit, sound, reset and view buttons and a scene's own
   Pause / Read instead bar hide while it plays (body.cine-on), and the X is faded so it does not pull the eye, brighter when touched or focused. Chapter title cards have no X at all. */

/* A scene owns its button until it finishes or a new scene replaces it. */
export function showCinematicSkip(onSkip, { bottom = false, left = false, bed, noBed = false } = {}) {   /* noBed: a scene with no music of its own (a look close-up) shows the X without starting one */
  if (!skipButton) {
    skipButton = document.createElement('button');
    skipButton.type = 'button';
    skipButton.className = 'cine-skip';
    skipButton.setAttribute('aria-label', 'Skip cinematic');
    skipButton.textContent = '×';
    const style = document.createElement('style');
    style.textContent = `
      .cine-skip {
        position: fixed;
        top: max(12px, env(safe-area-inset-top));
        right: max(12px, env(safe-area-inset-right));
        z-index: 9999;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        padding: 0;
        border: 2px solid #fff;
        border-radius: 6px;
        background: #10222b;
        color: #fff;
        font: 400 28px/1 system-ui;
        cursor: pointer;
        touch-action: manipulation;
        opacity: .45;
        transition: opacity .2s ease;
      }
      .cine-skip:hover, .cine-skip:focus-visible, .cine-skip:active { opacity: .9; }
      body.cine-on #jbtn, body.cine-on #exitbtn, body.cine-on #jrow, body.cine-on #snd, body.cine-on #reset,
      body.cine-on #view, body.cine-on #fbexit, body.cine-on #topr, body.cine-on #topright, body.cine-on #cineControls { visibility: hidden !important; }
      .cine-skip[hidden] { display: none; }
      .cine-skip.bottom { top: auto; bottom: max(16px, env(safe-area-inset-bottom)); }
      .cine-skip.left { right: auto; left: max(12px, env(safe-area-inset-left)); }
      .cine-skip:focus-visible { outline: 3px solid #f9c656; outline-offset: 3px; }
    `;
    document.head.append(style);
    document.body.append(skipButton);
  }
  dismissSkip?.();
  const dismiss = () => {
    if (dismissSkip !== dismiss) return;
    dismissSkip = null;
    skipButton.hidden = true;
    skipButton.onclick = null;
    document.body.classList.remove('cine-on');
    if (bedOn) sharedVoice().stopScore();
  };
  const useBed = noBed ? null : bed || bedOnce || bedDefault; if (!noBed) bedOnce = null;
  const bedOn = !!useBed;
  dismissSkip = dismiss;
  if (bedOn) sharedVoice().syncScore(useBed, () => 0);
  skipButton.classList.toggle('bottom', bottom);
  skipButton.classList.toggle('left', left);
  skipButton.hidden = false;
  document.body.classList.add('cine-on');
  skipButton.onclick = () => { dismiss(); onSkip(); };
  return dismiss;
}

/* A chapter title card is short and has no skip X (owner, 21 November 2026: the X to close should not be on the chapter text screens, in any game).
   The chapter setup runs once. */
/* A chapter title card goes in and out smoothly (owner, 11 December 2026: "some have the narration start and the screen is still black .. then the fade out. doesnt
   seem well timed either .. glitchy for many of the games .. we need a smooth in and out"). The order, the same in every game:
     1. the picture eases to black (FADE_IN ms), and nothing under it changes yet (opts.cover hides the card or talk that was over it once it is dark);
     2. as soon as the black is in, the title and its words come up AND the narration starts, on the same beat (opts.speak), so the voice never runs over a
        bare black screen and the words are written as it speaks (engine/readcard.js);
     3. a moment later (SETUP_AFTER_WORDS), once the heading is in, the new place is built behind the card while the voice speaks. It used to be built
        first, so the words came up only after the build and the player sat looking at plain black ("tivoli still feels like there is delay", owner,
        11 December 2026); a build that stalls the page now stalls it under words that are already up, and the reveal catches up to the voice's clock;
     4. the card holds until the voice has finished, a short quiet beat, the words fade, then the black eases away (FADE_OUT ms).
   opts.speak: () => void starts the narration (a game passes its NARR.title here and no longer calls it before the fade); opts.cover: () => void hides what the
   fade must cover (a card, the dialogue); opts.cut: true keeps the old hard cut in, for a caller that has already put the new place on screen. */
export const FADE_IN = 550, FADE_OUT = 850, SETUP_AFTER_WORDS = 650;
const raf2 = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
export function playChapterFade(fade, setup, onDone, [open, textOff], hold = null, fx = null, opts = {}) {   /* [open, textOff, fadeOut, end]: the last two are kept for the callers' sake; the fade-out and the end now follow the voice (FADE_OUT) */   /* hold: () => true keeps the words on the card a while longer (a game whose opening words are read on the card, after the title) */
  chapterChime('open');   /* a soft chime under the title card */
  let applied = false;
  const apply = () => { if (!applied) { applied = true; setup(); } };
  const finish = () => {
    cancelAnimationFrame(frame);
    for (const timer of timers) clearTimeout(timer);
    if (fx && fx.canvas) { try { fx.canvas.getAnimations().forEach((a) => a.cancel()); } catch (e) { /* ignore */ } }
    fade.classList.remove('on', 'txt', 'flashfx');
    fade.style.transition = '';
    fade.hidden = true;
    apply();
    onDone();
  };
  /* the card covers the screen at once, with no fade in (owner, 29 November 2026: "ensure the scene doesnt flash before this chapter text"): faded in over
     0.7 s from clear, the new place showed through first. It still fades out gently at the end. */
  /* A flashback (owner, 6 December 2026: "rather than it fade out.. could we try a different flashback effect?"): fx = { canvas, ms } dissolves the world
     instead of cutting to black. Over ms the picture swells in warm light, goes soft and sepia and pushes in a little, a cream wash closes over it, the
     title shows on the wash, then the wash lifts and the picture settles back out of the blur. Used for going into and coming out of a memory. */
  let frame = 0;
  if (fx && fx.canvas) {
    const cv = fx.canvas, ms = fx.ms || 1500, soft = 'blur(18px) brightness(2.1) sepia(1) saturate(.55)', clear = 'blur(0px) brightness(1) sepia(0) saturate(1)', ease = 'cubic-bezier(.45,0,.35,1)';
    fade.classList.add('flashfx'); fade.hidden = false; fade.style.transition = `opacity ${ms}ms ease-in`;
    try { cv.animate([{ filter: clear, transform: 'scale(1)' }, { filter: soft, transform: 'scale(1.09)' }], { duration: ms, easing: ease, fill: 'forwards' }); } catch (e) { /* no animations: the wash alone */ }
    frame = requestAnimationFrame(() => fade.classList.add('on'));
    fx.lift = () => { fade.style.transition = `opacity ${ms}ms ease-out`; try { cv.getAnimations().forEach((a) => a.cancel()); cv.animate([{ filter: soft, transform: 'scale(1.09)' }, { filter: clear, transform: 'scale(1)' }], { duration: ms, easing: ease }); } catch (e) { /* ignore */ } };
  } else {
    fade.hidden = false;
    if (opts.cut) { fade.style.transition = 'none'; fade.classList.add('on'); void fade.offsetWidth; fade.style.transition = ''; if (opts.cover) opts.cover(); }
    else { fade.style.transition = `opacity ${FADE_IN}ms cubic-bezier(.4,0,.2,1)`; void fade.offsetWidth; frame = requestAnimationFrame(() => fade.classList.add('on')); }
  }
  /* The card stays until the narrator has finished (owner, 27 November 2026: the screen came off before the narration was complete).
     Each stage waits while a voice is speaking, then the rest of the fixed timing carries on from there. */
  if (opts.hold) opts.hold();   /* lines the new place speaks while it is built wait for the title */
  const timers = [];
  const after = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
  const whenQuiet = (fn) => { const FV = sharedVoice(); const tick = () => (FV.active() || (hold && hold()) ? after(150, tick) : fn()); tick(); };
  /* the title and the voice come up together as soon as the black is in; the place is built just after (SETUP_AFTER_WORDS) */
  const start = fx ? open : (opts.cut ? 0 : FADE_IN + 40);   /* a flashback keeps its own beat; otherwise the words come up as soon as the black is in */
  after(start, () => {
    if (!opts.cut && opts.cover) opts.cover();
    raf2(() => {
      fade.classList.add('txt'); if (opts.speak) opts.speak();
      after(SETUP_AFTER_WORDS, () => {
        /* a setup that stops the voice (Garvey's chapter resets call NARR.stop()) must not cut the title that is already speaking (Codex review of the words-first order):
           if the title clip was playing, is gone after the build and had not run out, it was cut, so say it again */
        const FV = sharedVoice(), p0 = opts.speak && !applied ? FV.playing() : null, tb = performance.now();
        FV.shield(apply);   /* the setup's own NARR.stop() cannot cut the title */
        if (p0) { const p1 = FV.playing(); if (!(p1 && p1.file === p0.file) && p0.t + (performance.now() - tb) / 1000 < p0.dur - 0.25) opts.speak(); }
      });
      after(Math.max(0, textOff - open), () => whenQuiet(() => { after(400, () => { fade.classList.remove('txt');
        after(650, () => { if (fx && fx.lift) fx.lift(); else fade.style.transition = `opacity ${FADE_OUT}ms cubic-bezier(.4,0,.2,1)`; fade.classList.remove('on');
          after((fx && fx.ms) || FADE_OUT + 60, finish); }); }); }));
    });
  });
}
