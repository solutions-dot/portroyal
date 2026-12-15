/* storyNext(A): the "do the next story step" and "is a scene playing" hooks for review tools, for every game built on the shared step tables
   (STEPS with needs, engine/story.js), so tools/review/story-shots.mjs can play any of them in real time and photograph each talk, card, look and
   film (13 December 2026: until now only Garvey and Eventide had them, written by hand). A game's dev.js adds them to its checks adapter:
     Object.assign(A.checkAdapter, storyNext(A, STEPS));
   It reads what the game already hands its autoplayer: A.S (stage, x, z, yaw), A.story (needs, done), A.where(id, kind), A.standNear(person),
   A.talk(person), A.action(id), A.world() (people, walls), A.blocked(Q, x, z, r) and A.DIR (the film director, .on while a film plays).
   It stands you where a child would: in front of a person to talk (the shared standSpot rule), and back from a thing to use it, facing it (useSpot),
   so a close-up framed from where you stand has a real direction. One step at a time; the tool clicks Next, cards and quizzes itself. */
import { needList } from './story.js';
import { useSpot } from './placement.js';
import { flickerProbe } from './flicker.js';
/* screenBusy(): the screen is in a film, a look close-up or a chapter title card (#fade.on, engine/cine.js playChapterFade), so a review tool waits
   rather than starting the next thing under it. Port Royal's review hook once started a look in the tavern under the 1670 title, and the flashback
   then began beneath the close-up (14 December 2026). Every game's review hook uses this, hand-made or from storyNext. */
export function screenBusy() {
  if (typeof document === 'undefined') return false;
  return ['look-on', 'ls-cine', 'cine'].some((c) => document.body.classList.contains(c)) || !!document.querySelector('#fade.on');
}
export function storyNext(A, STEPS) {
  let filmed = -1;
  const face = (x, z) => { if ('yaw' in A.S) A.S.yaw = Math.atan2(-(x - A.S.x), -(z - A.S.z)); if ('pitch' in A.S) A.S.pitch = 0; };
  return {
    flicker: (o) => flickerProbe(undefined, o),   /* surfaces that flicker in the view now (engine/flicker.js), for story-shots.mjs --flicker */
    busy: () => !!(A.DIR && A.DIR.on) || !!(A.LS && (typeof A.LS === 'function' ? A.LS() : A.LS)?.on) || screenBusy(),   /* a film, or a look close-up (engine/lookshot.js: .on while it plays) */
    next: () => {
      /* a look the game is offering by its own button (engine/auto-look.js createLookRequest: Windrush's "Read the letter"): press it, as a child would.
         Talking again only asked for the same look again, so the review stalled there (14 December 2026). */
      if (A.lookRequest?.pending && A.lookRequest.activate()) return 'look request';
      const row = STEPS ? STEPS[A.S.stage] : null, n = row && needList(row).find((x) => A.story.needs(x.id));
      if (!n) {   /* a step that only plays a film: the checks adapter's openChapter stops the film, so start the step again once to play it */
        if (row && row.film && typeof A.go === 'function' && filmed !== A.S.stage) { filmed = A.S.stage; A.go(A.S.stage); return 'film ' + row.film; }
        return '';
      }
      const p = A.where(n.id, n.kind); if (!p) return '';
      if (n.kind === 'talk') {
        const who = A.world().people.find((x) => x.id === n.id); if (!who) return '';
        A.S.x = p[0]; A.S.z = p[1]; A.standNear(who); face(who.x, who.z); A.talk(who); return 'talk ' + n.id;
      }
      if (n.kind === 'do') {
        const Q = A.world(); [A.S.x, A.S.z] = useSpot({ x: p[0], z: p[1], r: p[2] || 1.2 }, { x: A.S.x, z: A.S.z }, (x, z, r) => A.blocked(Q, x, z, r));
        face(p[0], p[1]); A.action(n.id); return 'use ' + n.id;
      }
      A.story.done(n.id); return 'done ' + n.id;
    },
  };
}
