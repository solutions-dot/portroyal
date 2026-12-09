/* engine/action-sound.js: the pick-up and put-down sound for any action a game gives its player, in one place (owner, 9 December 2026: "can we
   standardise ... I don't want to be making changes across all games").

   A game's action button (#talk, or Bog Walk's #act) shows the label of what you can do: "Pick up the next thing", "Take a blanket",
   "Set the forked stick", "Lay a flower". When it is pressed, or the interaction key (E, Enter, Space) is used while it shows, the label is read:
   a lifting verb plays the pick-up sound and a setting-down verb plays the put-down sound (engine/audio.js pickUp, putDown). Games that carry things
   through engine/story.js createCarry already play them there, so this waits a moment and plays nothing if one was just heard (AU.handledAt).
   No game needs to call anything: audioInit() (every game) starts the button watcher, and useInteractionKey (engine/input.js) covers the key. */
import { AU, pickUp, putDown } from './audio.js';

const LIFT = /^(pick up|pick|take|lift|grab|collect|gather|fetch|get|carry|bring)\b/i;
const SET = /^(set|put|place|lay|drop|leave|hang|stack|tidy)\b/i;
const NOT = /\b(seat|bow|rest|breath|look|read|ride|boat|train|tram|bus|plane|flight|walk|photo|picture)\b/i;   /* "Take a seat", "Take the train": not a thing lifted */

/* 'lift', 'set' or null for an action's label */
export function actionKind(label) {
  const t = String(label || '').trim();
  if (!t || NOT.test(t)) return null;
  return LIFT.test(t) ? 'lift' : SET.test(t) ? 'set' : null;
}

/* Play the sound for this label unless the game's own carry code plays one within a moment. */
export function actionSound(label) {
  const kind = actionKind(label); if (!kind || typeof performance === 'undefined') return false;
  const t0 = performance.now();
  setTimeout(() => { if ((AU.handledAt || 0) >= t0) return; (kind === 'lift' ? pickUp : putDown)(0.4); }, 140);
  return true;
}

/* The label of the action button that is showing now, or ''. */
export function shownActionLabel() {
  if (typeof document === 'undefined') return '';
  const b = document.querySelector('#talk:not([hidden]), #act:not([hidden])');
  return b ? b.textContent : '';
}

/* One listener on the page for a press of either button (capture: the label is read before the game's own handler changes it). */
let watching = false;
export function watchActionButtons() {
  if (watching || typeof document === 'undefined') return; watching = true;
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('#talk, #act'); if (b && !b.hidden) actionSound(b.textContent); }, true);
}
