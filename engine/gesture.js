/* engine/gesture.js: what a person does with their body while they speak, and how the person spoken to reacts (docs/CAST_MOTION.md, section 3).
   Owner, 27 and 28 November 2026: "the use of them become more varied and match the situation and dialogue". A question looks like a question, a "no" has
   a shake of the head, sad news is told quietly, the listener nods or folds their arms. This replaces each game's own TALKS[talkN++ % 3] rotation (rule 10).

     const g = chooseGesture(speaker, line, { listener, has, last, rnd, scene });
       speaker, listener  { sex, kid, old, seated, holds, uniform, silent }   holds: a hand holds a hanging thing (engine/anim.js HAND_TALK: it must not gesture)
                                                                    silent: never speaks (Nanny, docs/games/nanny.md)
       line    { say, mood }   mood is optional: a tag on the line always wins; without one the words are read (a question mark, "yes", "no", "thank")
       has     (clip) => the game ships it (anim-clips.json); nothing else is ever returned
       last    the clip this speaker played on their last line, so the same gesture does not come round every time
       rnd     () => 0..1 (Math.random by default; pass a seeded one for tests)
       scene   'sad' for a sad scene: no lively clip (a laugh, a cheer, a quick wave) is ever chosen, whatever the line
     returns { mood, speak, listen }: the speaker's clip (null: stay as they are), the listener's reaction (null: no reaction)

   It never returns a rule 4 clip (engine/rule4.js), a clip the game does not ship, a standing clip for a seated person or the other way round, or a clip
   that waves the hands for someone holding a case or a basket. Not wired into any game yet: games move over one at a time (docs/CAST_MOTION.md, step 6).
   tests/gesture.mjs checks it. */
import { isBanned } from './rule4.js';
import { isSeated, HAND_TALK } from './anim.js';

/* the mood table (docs/CAST_MOTION.md, section 3). speak / listen: standing; sitSpeak / sitListen: on a seat. First is the most fitting. */
export const GESTURES = {
  calm:     { speak: ['Talk3', 'Talk1', 'TalkM2', 'TalkGesture'], listen: ['Nod', 'Idle', 'ArmsFolded'], sitSpeak: ['SitTalk', 'SitTalk2', 'TalkM3'], sitListen: ['SitIdle', 'SitIdle2'] },
  explain:  { speak: ['Talk1', 'TalkGesture', 'Talk2'], listen: ['Nod', 'Agree'], sitSpeak: ['SitTalk', 'SitTalk2', 'TalkM3'], sitListen: ['SitIdle', 'SitIdle2'] },
  question: { speak: ['Shrug', 'Talk1'], listen: ['HeadTurn', 'Shrug'], sitSpeak: ['AskQuestion', 'SitTalk'], sitListen: ['SitIdle', 'SitIdle2'] },
  yes:      { speak: ['NodYes', 'Agree', 'Nod'], listen: ['Nod', 'Agree'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  no:       { speak: ['ShakeNo'], listen: ['Shrug', 'ArmsFolded'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  happy:    { speak: ['Laugh', 'HappyIdle', 'Talk2'], listen: ['Laugh', 'Clap'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  greet:    { speak: ['Greet', 'Wave', 'WaveSlow', 'Salute'], listen: ['Wave', 'Nod'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  thanks:   { speak: ['Thankful'], listen: ['Nod'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  angry:    { speak: ['Argue', 'Angry', 'Yell'], listen: ['ArmsFolded', 'ShakeNo', 'Shrug'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  sad:      { speak: ['Talk3', 'Sad1', 'Sad2'], listen: ['Sad1', 'Sad2', 'Cry'], sitSpeak: ['SitDisbelief', 'SitTalk'], sitListen: ['SitDisbelief', 'SitIdle3', 'SitIdle'] },
  afraid:   { speak: ['NervousLook', 'Scared'], listen: ['NervousLook', 'HeadTurn'], sitSpeak: ['SitScared', 'SitTalk'], sitListen: ['SitScared', 'SitIdle'] },
  speech:   { speak: ['Speech'], listen: ['Clap', 'Cheer', 'Nod'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  point:    { speak: ['Point', 'ReachOut'], listen: ['HeadTurn'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
};
export const MOODS = Object.keys(GESTURES);
/* clips too lively for a sad scene, whatever the line says (rule 4's spirit, rule 16: never comic over something sad) */
export const LIVELY = new Set(['Laugh', 'HappyIdle', 'HappyIdle2', 'Cheer', 'Clap', 'Wave', 'Wave2', 'Yell', 'ListenMusic']);
/* the calm talk a speaker falls back on when nothing in their mood's list is shipped */
const FALLBACK = { speak: ['Talk3', 'Talk1', 'Talk2', 'TalkM1', 'TalkM2'], sitSpeak: ['SitTalk', 'SitTalk2', 'TalkM3'], listen: ['Nod'], sitListen: [] };
/* clips that say who someone is, not only what they feel: a salute is for a uniform, a crowd speech for an adult */
const FOR = { Salute: (p) => !!p.uniform, Speech: (p) => !p.kid };

/* the mood of a line: its tag, or a careful guess from its words. A guess never makes a line happy or angry: those need a tag. */
export function moodOf(line, scene) {
  const tag = line && line.mood; let m = tag && GESTURES[tag] ? tag : guess((line && (line.say || line.text)) || '');
  if (scene === 'sad' && m === 'happy') m = 'sad';   /* a happy tag in a sad scene is a slip: told quietly instead */
  return m;
}
function guess(text) {
  const t = String(text).trim(), w = t.toLowerCase();
  if (/^(yes|yeah|yep|aye|of course|sure|certainly|indeed)\b/.test(w)) return 'yes';
  if (/^(no|nope)\b/.test(w)) return 'no';   /* "No, child." shakes the head; "Not far now." and "Never forget." do not */
  if (/\b(thank you|thanks|thank)\b/.test(w)) return 'thanks';
  if (/^(hello|hi|good (morning|day|afternoon|evening)|welcome|goodbye|good ?bye|bye|farewell|walk good)\b/.test(w)) return 'greet';
  if (/\?\s*$/.test(t)) return 'question';
  return 'calm';
}

/* the clips a person may play for this list, in order: shipped, not banned, seated or standing as they are, hands free if they gesture, fitting who they are */
function usable(list, person, has, scene) {
  return list.filter((c) => has(c) && !isBanned(c) && isSeated(c) === !!person.seated && !(person.holds && HAND_TALK.test(c)) && (!FOR[c] || FOR[c](person)) && !(scene === 'sad' && LIVELY.has(c)));
}
function pick(list, last, rnd) {
  if (!list.length) return null; const fresh = list.length > 1 ? list.filter((c) => c !== last) : list;
  return rnd() < 0.6 ? fresh[0] : fresh[(rnd() * fresh.length) | 0];   /* usually the most fitting clip, sometimes another from the same mood, never the same as last time when there is a choice */
}

export function chooseGesture(speaker = {}, line = {}, { listener = {}, has = () => true, last = null, rnd = Math.random, scene = null } = {}) {
  const mood = moodOf(line, scene), g = GESTURES[mood], ss = !!speaker.seated, ls = !!listener.seated;
  let speak = null;
  if (!speaker.silent) speak = pick(usable(ss ? g.sitSpeak : g.speak, speaker, has, scene), last, rnd) || pick(usable(ss ? FALLBACK.sitSpeak : FALLBACK.speak, speaker, has, scene), last, rnd);
  const listen = pick(usable(ls ? g.sitListen : g.listen, listener, has, scene), null, rnd) || pick(usable(ls ? FALLBACK.sitListen : FALLBACK.listen, listener, has, scene), null, rnd);
  return { mood, speak, listen };
}
