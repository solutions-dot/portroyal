/* engine/storyvoice.js: the one place a game's on-screen words are read aloud (owner, 27 November 2026: "all games are standardised, no individual
   code, so when we make a change it is across all"). Every game makes one of these and calls it; no game carries its own copy of the logic.

     const SV = createStoryVoice();            fetches voices/index.json once and decodes the clips ahead
     SV.line(who, text, isMe)                  a character's recorded line (key "who|text"); the player's own line, or no clip, stops the voice
     SV.card(title, paragraphs)                a card is read as one clip: its title, then its paragraphs; its words are made large and written in as they are spoken (engine/readcard.js)
     SV.stop()                                 a button press, closing, leaving
     SV.busy()                                 a clip is speaking now (the gesture of the line lasts as long as this)
     SV.look                                   { speak, voiceBusy } for createLookShot (engine/lookshot.js): each look line is read, and the next waits for it
     SV.lookLines(lk)                          the lines of a look scene: what you see, then what it means (no pop-up card), then its `note` (shown, never read: see below)
     SV.narrator                               the underlying narrator (title cards, captions: engine/narrator.js)

   A look's `note: ['...']` is shown in the lower bar like its other lines but is not read aloud (owner, 9 December 2026, the cinematics audit: a "this is a general
   picture" note was spoken six times in one game). Use it for a repeated disclaimer or a source note that the journal, or one spoken line elsewhere, already carries.

   Clips are made from tools/audio/card-text.mjs (cards and looks) and tools/audio/<game>-cast.mjs (characters). tests/story-voice.mjs checks every game uses this. */
import { createNarrator } from './narrator.js';
import { sharedVoice } from './filmvoice.js';
import { dressCard } from './readcard.js';   /* a read card is large and its words are written as they are spoken (engine/readcard.js) */
import './device.js';   /* every game gets the phone zoom guard and the touch or keys words */

let current = null;
/* the title fade (engine/chapter-end.js titleFade) reads its own words through whichever game voice is running */
export const speakStory = (text) => { if (current) current.speak(text); };
/* a chapter title: spoken like any line but held until it ends, so the scene's first line cannot cut it off (engine/narrator.js title) */
export const holdTitle = () => { if (current && current.hold) current.hold(); };
export const speakTitle = (text) => { if (current) current.title(text); };
const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
/* dev builds only: every card, spoken line and look line that appears is listed in #storytext, so tools/audio/collect-text.mjs can record what a game really says
   while the autoplayer plays it (dynamic text included). Dropped from the public build. */
const seen = (kind, text) => {
  if (typeof __DEV__ === 'undefined' || !__DEV__ || typeof document === 'undefined') return;
  let el = document.getElementById('storytext');
  if (!el) { el = document.createElement('pre'); el.id = 'storytext'; el.hidden = true; document.body.appendChild(el); }
  const line = kind + '\t' + norm(text) + '\n'; if (!el.textContent.includes(line)) el.textContent += line;
};
export function createStoryVoice(opts) {
  const narrator = createNarrator(opts); narrator.preload(); current = narrator;
  const quiet = new Set();   /* the notes of the looks played so far: shown, not spoken */
  return {
    narrator,
    line(who, text, isMe) { if (!isMe && text) { seen('line', who + '|' + text); narrator.speak(who ? who + '|' + norm(text) : norm(text));   /* a line the story tells has no speaker: the Narrator clip is keyed by its plain text */ } else narrator.stop(); },
    card(title, paragraphs) {
      /* a chapter's end is a bell, not a voice (owner, 29 November 2026: "dont let it say \"Chapter finished\" in voice.. make it just make a sound of a
         bell for all transitions"). The card's words still show on screen. */
      if (/\bis finished!?\s*$/i.test(norm(title))) { narrator.stop(); dressCard(title, { read: false }); return; }   /* the bell has already rung (engine/chapter-end.js chapterChime) */   /* "Chapter 3 is finished!", and Port Royal's "\u201cThe quay\u201d is finished!" */
      /* the What happened card after a skipped scene is read silently (owner, 29 November 2026: "the What happened cards can be silent. If they wanted
         to hear what happened, they would have let the cinematic play"). Its words show on screen as usual. */
      if (norm(title) === 'What happened') { narrator.stop(); dressCard(title, { read: false }); return; }
      const text = title + '. ' + paragraphs.join(' ');
      seen('card', text); narrator.speak(text); dressCard(title, { read: true });   /* big words, each written as the voice says it */
    },
    stop() { narrator.stop(); },
    busy: () => sharedVoice().active(),   /* a line's clip (or the breath after it) is playing: engine/gesture.js createLineCast ends the gesture with it */
    look: { speak: (t) => { if (quiet.has(norm(t))) { narrator.stop(); return; } seen('look', t); narrator.speak(t); }, voiceBusy: () => sharedVoice().active() },
    lookLines: (lk) => { for (const t of lk.note || []) quiet.add(norm(t)); return [...(lk.say || []), ...(lk.lines || []), ...(lk.note || [])]; },
  };
}
