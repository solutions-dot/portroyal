/* engine/narrator.js: the narrator reads text the game already shows (owner rule 17), from voices/index.json: { "<exact text>": "<clip file>" }.
   One voice at a time, on the page's shared channel (engine/filmvoice.js); text with no clip is simply silent and stops the last line.

     const N = createNarrator();      // fetches voices/index.json once
     N.speak(text)                    // starts the clip for this text; true when there is one
     N.title(text)                    // a chapter title: like speak, but a later line cannot cut it (one with a clip waits for it)
     N.stop()                         // advancing, closing, skipping, sound off, leaving
     N.preload()                      // decode every clip ahead (call when a chapter starts)
   Clips are made by tools/audio/voice-lines.mjs from the game's own text; see docs/AUDIO.md. */
import { sharedVoice } from './filmvoice.js';
import { AU } from './audio.js';
const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
export function createNarrator({ dir = './voices/' } = {}) {
  const FV = sharedVoice();
  let map = {}, gen = 0, last = { f: '', t: 0 }, held = false, heldGen = 0, waitGen = 0;
  const ready = fetch(dir + 'index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((m) => { map = m || {}; return map; });
  return {
    ready,
    speak(text) {   /* the same text asked twice within 1.5 s (a game and the engine both asking) plays once */
      const f = text && map[norm(text)];
      if (held) { if (f) { const q = ++waitGen; const go = () => { if (q !== waitGen) return; if (held) setTimeout(go, 200); else this.speak(text); }; go(); } return !!f; }   /* a chapter title is speaking: a line with no clip does not cut it, and one with a clip waits for it */
      if (!f) { FV.stopVoice(); return false; }
      const now = Date.now(); if (f === last.f && now - last.t < 1500) return true; last = { f, t: now };
      FV.say('voices/' + f); return true;
    },
    /* a chapter title: spoken like any line, but held until it ends. The scene behind the title card starts at once, and its first step's line (often one with
       no clip, which stops the voice) cut the title off before a word was heard (owner, 29 November 2026, Nanny Town chapter 2). stop() still ends it. */
    title(text) {
      held = false; last = { f: '', t: 0 };   /* a title asked for again (playChapterFade says it again if a setup cut it) is a new ask, not a double call */
      const ok = this.speak(text); if (!ok) return false;
      held = true; const g = ++heldGen;
      ready.then(() => new Promise((res) => setTimeout(res, 400))).then(() => this.done()).then(() => { if (g === heldGen) held = false; });
      return true;
    },
    /* a chapter title is about to come up (owner rule 26, Codex review on the smooth title fade): lines the new place speaks while it is built queue behind the title, as when the title was spoken first.
       title() takes over; a safety lets go if no title follows. */
    hold() { held = true; const g = ++heldGen; setTimeout(() => { if (g === heldGen) held = false; }, 12000); },
    stop() { held = false; heldGen++; waitGen++; FV.stopVoice(); },
    /* run fn after ms, but never while the narrator is still speaking (owner, 27 November 2026: captions and cards must not go before the voice ends).
       A newer after() call replaces an older one. */
    /* a promise that resolves once nothing is speaking */
    done() { return new Promise((res) => { const t = () => (FV.active() ? setTimeout(t, 150) : setTimeout(res, 250)); t(); }); },
    after(ms, fn) { const g = ++gen; setTimeout(function tick() { if (g !== gen) return; if (FV.active()) setTimeout(tick, 150); else setTimeout(() => { if (g === gen) fn(); }, 250); }, ms); },
    bed(name) { FV.syncScore(name, () => 0); },   /* a quiet sound bed such as a gramophone's hiss (owner rule 16) */
    endBed() { FV.stopScore(); },
    /* decode every clip ahead. The audio context only exists after the first tap, and the game is built before it, so asking at once did nothing: no clip was ever
       ready and the first line a character spoke was fetched and decoded after it was already on screen, so it came late or was cut off by the next tap (owner,
       10 December 2026: "we dont hear the lines of the first character"). So wait for the context, then fetch a few at a time. */
    preload() {
      ready.then((m) => {
        const files = [...new Set(Object.values(m))]; let i = 0;
        const next = () => { if (i >= files.length) return; FV.preloadLine('voices/' + files[i++]); };
        const go = () => { if (!AU.ctx) { setTimeout(go, 400); return; } const step = () => { for (let k = 0; k < 3; k++) next(); if (i < files.length) setTimeout(step, 300); }; step(); };
        go();
      });
    },
  };
}
