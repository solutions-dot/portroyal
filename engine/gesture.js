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

   registry: true also offers the motion capture gestures (engine/profile.js, docs/MOCAP_INGAME.md) that fit this person and mood, before the Mixamo ones. They are only ever the
   clips the game ships (`has`), so a game that ships none plays what it did. createDialogueCast turns it on; a direct call leaves it off unless it asks.

   It never returns a rule 4 clip (engine/rule4.js), a clip the game does not ship, a standing clip for a seated person or the other way round, or a clip
   that waves the hands for someone holding a case or a basket. Not wired into any game yet: games move over one at a time (docs/CAST_MOTION.md, step 6).
   tests/gesture.mjs checks it. */
import { setTalkFocus, talkEye, FOCUS_FAR } from './talk-cam.js';
import { besideSpot } from './cospeak.js';
import { isBanned } from './rule4.js';
import { createFaces, faceIssues } from './face.js';
import { sharedVoice } from './filmvoice.js';
import { isSeated, HAND_TALK } from './anim.js';
import { profileOf, choose as chooseFromRegistry } from './profile.js';

/* the mood table (docs/CAST_MOTION.md, section 3). speak / listen: standing; sitSpeak / sitListen: on a seat. First is the most fitting.
   (Scared crouches low in terror: right for a film's danger, too much for a worried line, so a frightened speaker only glances round, NervousLook.) */
export const GESTURES = {
  calm:     { speak: ['Talk3', 'Talk1', 'TalkM2', 'TalkGesture'], listen: ['Nod', 'Idle', 'ArmsFolded'], sitSpeak: ['SitTalk', 'SitTalk2', 'TalkM3'], sitListen: ['SitIdle', 'SitIdle2'] },
  explain:  { speak: ['Talk1', 'TalkGesture', 'Talk2'], listen: ['Nod', 'Agree'], sitSpeak: ['SitTalk', 'SitTalk2', 'TalkM3'], sitListen: ['SitIdle', 'SitIdle2'] },
  question: { speak: ['Shrug', 'Talk1'], listen: ['HeadTurn', 'Shrug'], sitSpeak: ['AskQuestion', 'SitTalk'], sitListen: ['SitIdle', 'SitIdle2'] },
  yes:      { speak: ['NodYes2', 'NodLong', 'Agree', 'Nod', 'NodYes'], listen: ['Nod', 'NodLong', 'Agree'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  no:       { speak: ['ShakeNo2', 'ShakeThink', 'ShakeNo'], listen: ['ShakeThink', 'Shrug'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  happy:    { speak: ['Laugh', 'HappyHands', 'HappyIdle', 'Talk2'], listen: ['Laugh', 'Clap'], sitSpeak: ['SitTalk', 'SitTalk2'], sitListen: ['SitIdle'] },
  greet:    { speak: ['Greet', 'Wave', 'WaveSlow', 'Salute'], listen: ['Wave', 'Nod'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  thanks:   { speak: ['Thankful', 'ReliefSigh'], listen: ['Nod', 'NodLong'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  angry:    { speak: ['Argue', 'AngryGesture', 'Dismiss', 'Angry', 'Yell'], listen: ['ShakeAnnoyed', 'ShakeNo2', 'Shrug'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  sad:      { speak: ['Talk3', 'Sad1', 'Sad2'], listen: ['Sad1', 'Sad2', 'LookAway', 'Cry'], sitSpeak: ['SitDisbelief', 'SitTalk'], sitListen: ['SitDisbelief', 'SitIdle3', 'SitIdle'] },
  afraid:   { speak: ['NervousLook'], listen: ['NervousLook', 'HeadTurn'], sitSpeak: ['SitScared', 'SitTalk'], sitListen: ['SitScared', 'SitIdle'] },
  speech:   { speak: ['Speech'], listen: ['Clap', 'Cheer', 'Nod'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
  point:    { speak: ['Point', 'ReachOut'], listen: ['HeadTurn'], sitSpeak: ['SitTalk'], sitListen: ['SitIdle'] },
};
export const MOODS = Object.keys(GESTURES);
/* clips too lively for a sad scene, whatever the line says (rule 4's spirit, rule 16: never comic over something sad) */
export const LIVELY = new Set(['Laugh', 'HappyHands', 'HappyIdle', 'HappyIdle2', 'Cheer', 'Clap', 'Wave', 'Wave2', 'Yell', 'ListenMusic']);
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

/* The gesture audit (docs/CAST_MOTION.md, section 5): a mood that the line's own words contradict. tests/gesture.mjs runs it over every line of every game, and
   dev builds note it in window.__DC_LOG. A cheerful or welcoming gesture on a line about death, slavery, fire or a hanging; a question tag on a line that asks nothing;
   a nod on a "no" or a shake of the head on a "yes". Returns the reason, or '' when the mood fits. */
const GRIEF = /\b(die[sd]?|dead|death|dying|kill(ed|s)?|drown(ed|s)?|grave|graves|buried|bury|funeral|enslaved|slavery|chains|whip(ped)?|flog(ged)?|hang(ed|s|ing)?|wounded|blood|burn(ed|t|ing))\b/i;
export function moodClash(text, mood) {
  const t = String(text || ''), w = t.trim().toLowerCase();
  if ((mood === 'happy' || mood === 'greet') && GRIEF.test(t)) return `${mood} on a line about "${t.match(GRIEF)[0]}"`;
  if (mood === 'question' && !/\?/.test(t)) return 'question on a line that asks nothing';
  if (mood === 'yes' && /^(no|nope)\b/.test(w)) return 'yes on a "no"';
  if (mood === 'no' && /^(yes|yeah|aye)\b/.test(w)) return 'no on a "yes"';
  return '';
}

/* the clips a person may play for this list, in order: shipped, not banned, seated or standing as they are, hands free if they gesture, fitting who they are */
function usable(list, person, has, scene) {
  return list.filter((c) => has(c) && !isBanned(c) && isSeated(c) === !!person.seated && !(person.holds && HAND_TALK.test(c)) && (!FOR[c] || FOR[c](person)) && !(scene === 'sad' && LIVELY.has(c)));
}
/* the registry's gestures for this person, this mood and this side of the talk, best first (the clips of role `talk`: wave hello, shrugs, explain, handshake) */
const fromRegistry = (person, mood, voice, has, scene) => chooseFromRegistry(profileOf(person, { scene, role: 'talk' }), { kind: 'act', role: 'talk', mood, voice, social: 'player', has, scene });
function pick(list, last, rnd) {
  if (!list.length) return null; const fresh = list.length > 1 ? list.filter((c) => c !== last) : list;
  return rnd() < 0.6 ? fresh[0] : fresh[(rnd() * fresh.length) | 0];   /* usually the most fitting clip, sometimes another from the same mood, never the same as last time when there is a choice */
}

export function chooseGesture(speaker = {}, line = {}, { listener = {}, has = () => true, last = null, rnd = Math.random, scene = null, registry = false } = {}) {
  const mood = moodOf(line, scene), g = GESTURES[mood], ss = !!speaker.seated, ls = !!listener.seated;
  let speak = null;
  const text = String((line && (line.say || line.text)) || ''), merry = /!|\bha\b/i.test(text);   /* a laugh needs a line that laughs: "Ha!" or an exclamation. "The river sings here." is warm, not funny */
  const own = (list) => (mood === 'happy' && !merry ? list.filter((c) => c !== 'Laugh') : list);
  if (!speaker.silent) speak = pick(usable([...(registry && !ss ? fromRegistry(speaker, mood, 'speak', has, scene) : []), ...own(ss ? g.sitSpeak : g.speak)], speaker, has, scene), last, rnd) || pick(usable(ss ? FALLBACK.sitSpeak : FALLBACK.speak, speaker, has, scene), last, rnd);
  const listen = pick(usable([...(registry && !ls ? fromRegistry(listener, mood, 'listen', has, scene) : []), ...(ls ? g.sitListen : g.listen)], listener, has, scene), null, rnd) || pick(usable(ls ? FALLBACK.sitListen : FALLBACK.listen, listener, has, scene), null, rnd);
  return { mood, speak, listen };
}

/* The gesture lasts as long as the line (docs/CAST_MOTION.md, section 3, "Timing"; owner, 28 November 2026: the spoken word and the action start and stop
   together). One per game, beside its story voice:

     const cast = createLineCast({ voiceBusy: SV.busy });
     cast.speak(ctl, clip, text)    the speaker starts the line's gesture; when the recorded line ends (or, with no recording or the sound off, after the time
                                    the words take to read) they settle back to their idle
     cast.hear(ctl, clip)           the listener's reaction, once
     cast.stop()                    the talk is over: whoever is still gesturing settles now
     cast.tick()                    each frame (it also runs itself with requestAnimationFrame where there is one)

   voiceBusy() is true while a line's clip plays (engine/filmvoice.js active(): the clip and the breath after it). A clip that loops shorter than the line keeps
   looping; a long one is cut back to the idle when the line ends (engine/anim.js rest() fades it). */
export const readTime = (text) => Math.max(1.6, Math.min(6, String(text || '').trim().split(/\s+/).filter(Boolean).length * 0.32 + 0.6));   /* about three words a second for a child reading, never under 1.6 s */
export function createLineCast({ voiceBusy = () => false, now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, raf = (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame : null) } = {}) {
  let cur = null, looping = false;
  const home = new WeakMap();   /* the pose a person rested on before they started talking (a seat taken after they were built: Garvey's hall); settling goes back to it */
  const settle = () => { const c = cur; cur = null; if (!c || !c.ctl) return; const h = home.get(c.ctl); if (h && c.ctl.play) c.ctl.play(h); else if (c.ctl.rest) c.ctl.rest(); };
  const restOf = (ctl) => { const a = ctl && ctl.cur, n = a && a.getClip && a.getClip().name; return n && isSeated(n) && !/Talk|AskQuestion/.test(n) ? n : null; };
  function tick() {
    if (!cur) return; const t = now() - cur.t0, busy = !!voiceBusy();
    if (busy) cur.heard = true;
    if (t < 0.35) return;   /* the clip may take a moment to start */
    if (cur.heard ? !busy : t >= cur.read) settle();
  }
  function loop() { looping = false; tick(); if (cur && raf) { looping = true; raf(loop); } }
  return {
    speak(ctl, clip, text) { if (cur && cur.ctl !== ctl) settle(); if (!ctl || !clip) { cur = null; return; } if (!cur && !home.has(ctl)) { const r = restOf(ctl); if (r) home.set(ctl, r); } ctl.play(clip); cur = { ctl, t0: now(), read: readTime(text), heard: false }; if (raf && !looping) { looping = true; raf(loop); } },
    hear(ctl, clip) { if (cur && cur.ctl === ctl) cur = null; else if (cur) settle(); if (ctl && clip) ctl.play(clip, true); },   /* the speaking timer of their last line is retired, or it would cut the reaction short when the voice stops */
    stop() { settle(); },
    tick,
    speaking: () => !!cur,
  };
}

/* The one dialogue model every game uses (owner, 28 November 2026: "a standardized model for the existing and all future games is important"). A game makes one,
   beside its story voice, and calls it for every line its dialogue box shows; nothing about gestures is written in a game's own code:

     const DC = createDialogueCast({ voiceBusy: SV.busy, moods: LINE_MOOD });
     DC.line(line, { body, isMe, seated })   line { who, text, mood?, anim? }; body: the person being talked with (their model); isMe: the player says this line;
                                      seated: true or false when the game knows it better than the body does (a Sit... clip); pose: the clip they rest on, when
                                      the game knows it (a person in a KEEP_POSE pose keeps it). scene: 'sad' keeps lively clips out. A line with no `who` (narration) settles them,
                                      unless it carries act: '<clip>' for what the narration says the person does ({ who: NAR, text: 'Marcus Garvey nods.', act: 'Nod' })
     DC.end()                         the talk is over (the box closed): whoever still gestures settles

   For the person's own lines it picks the gesture that fits the line's mood (its tag, the game's moods table keyed by the text, or the words), from the clips the
   game ships, never the same clip twice running, and holds it as long as the recording (createLineCast). A line that names its own clip (anim) keeps it. For the
   player's lines the person reacts as a listener. games/_template already makes one; tests/gesture.mjs fails a game that picks gestures any other way. */
/* a person in one of these poses keeps it while they talk (moved here from Kendal, 28 November 2026): kneeling, comforting someone, playing an instrument, sad or
   crying, hurt, or steadying a load on the head. Their words still show and are read; only the talking gesture is left out. */
export const KEEP_POSE = /^(Kneel|Comfort|SitComfort|PlayPiano|PlayGuitar|Sad|Cry|Hurt|CarryHead|Pray|Write|Tread|Swim)/;
/* A kept pose never stops a talk turn (owner, 6 December 2026: Gran, her hand on Lloyd's shoulder, "doesn't look at me when I speak to her").
   Only a body that is down or tied to a thing keeps its facing: seated, kneeling, praying, in the water, at an instrument (PINNED_POSE). Everyone else turns to
   face you as a talk opens and after it (docs/ENGINE.md, rule 19). A standing pair (Comfort...: a hand on a child's shoulder) lets go while they face you:
   the game plays a standing idle on them and goes back to the pose once they have turned back to where they stood. */
export const PINNED_POSE = /^(Sit|Kneel|Pray|Tread|Swim|PlayPiano|PlayGuitar)/;
export const turnsToTalk = (pose) => !PINNED_POSE.test(pose || '');
export const letsGoToTalk = (pose) => /^Comfort/.test(pose || '');
export const bodyOf = (m) => { const u = (m && m.userData) || {}; return { ctl: u.anim, seated: !!(u.sits || u.seatAnchor), holds: !!(u.held || []).length, kid: !!(m && m.scale && m.scale.y < 0.88), old: !!u.elder, silent: !!u.silent, uniform: !!u.uniform }; };
/* dev builds only: every line the dialogue model handles is listed in window.__DC_LOG (who, the text, its mood, the clip the person played and whether it was their
   own line or a reaction to yours), so a check can play a game with the autoplayer and read back what every person did on every line. Dropped from public builds. */
const devLog = (e) => { if (typeof __DEV__ === 'undefined' || !__DEV__ || typeof window === 'undefined') return; (window.__DC_LOG ||= []).push(e); };
export function createDialogueCast({ voiceBusy = () => false, moods = {}, level = null, ...rest } = {}) {
  const cast = createLineCast({ voiceBusy, ...rest }), last = new WeakMap();
  /* the faces (engine/face.js): the speaker's lips follow their recording, their look and the listener's follow the line's mood, and both blink and glance.
     Set for each line, quiet for told lines, asleep again after the talk. `level` and `lips` are for tests (a loudness and lip tracks of their own). */
  const faces = createFaces({ voice: (() => { try { return sharedVoice(); } catch (e) { return null; } })(), level, lips: rest.lips, rnd: rest.rnd, raf: rest.raf === null ? null : undefined, ...(rest.now ? { now: () => rest.now() * 1000 } : {}) });
  const api = {
    line(line, { body, isMe = false, seated, pose, scene = null } = {}) {
      const told = !!line && !line.who && !isMe;   /* a line the story tells (no speaker): nobody gestures to it, unless it names what the person does (act) */
      if (told && !line.act) { cast.stop(); return null; }
      const p = bodyOf(body), ctl = p.ctl; if (!ctl || !line) return null;
      if (seated !== undefined) p.seated = !!seated;   /* a game that marks sitting by the clip (Sit...) says so here */
      if (told) { const a = line.act, at0 = pose || (ctl.base && ctl.base.getClip && ctl.base.getClip().name) || ''; if (!ctl.get || !ctl.get(a) || KEEP_POSE.test(at0) || isBanned(a) || isSeated(a) !== !!p.seated || p.silent && /^(Talk|Speech|Yell|Argue)/.test(a)) { cast.stop(); return null; } cast.speak(ctl, a, line.text); last.set(ctl, a); return { mood: null, speak: a, listen: null }; }   /* "Marcus Garvey nods." with act: 'Nod': he nods while the words show (docs/CAST_MOTION.md, section 1) */
      const at = pose || (ctl.base && ctl.base.getClip && ctl.base.getClip().name) || ''; if (KEEP_POSE.test(at)) { if (!isMe) cast.stop(); return { mood: null, speak: null, listen: null }; }   /* both for their own lines and as a listener: a basket on the head, a kneel or an instrument is kept */
      const has = (c) => !!(ctl.get && ctl.get(c)), say = { say: line.text, mood: line.mood || moods[line.text] };
      if (isMe) { const g = chooseGesture({ silent: true }, say, { listener: p, has, scene, registry: true }); if (g.listen) cast.hear(ctl, g.listen); last.delete(ctl); return g; }
      if (line.anim && has(line.anim)) { cast.speak(ctl, line.anim, line.text); last.set(ctl, line.anim); return { mood: say.mood, speak: line.anim, listen: null }; }
      const g = chooseGesture(p, say, { has, last: last.get(ctl) || null, scene, registry: true }); if (g.speak) cast.speak(ctl, g.speak, line.text); last.set(ctl, g.speak); return g;
    },
    end() { cast.stop(); faces.stop(); },
    faces,   /* the face driver, for checks */
    tick: cast.tick,
  };
  const line0 = api.line;
  /* speakers(who): the body of whoever says a line (owner, 29 November 2026: "Diego Mendez mouth is moving to the words said by the interpreter").
     A talk gave every line to the person you tapped. With speakers, a line by someone else in the scene is spoken by THEIR body (mouth and gesture)
     while the person you tapped listens; a line by a voice with no body here (null) moves no mouth, and the person you tapped listens. */
  const line1 = (line, o) => {
    if (!line || !line.who || o.isMe || !o.speakers) return line0(line, o);
    const sp = o.speakers(line.who); if (sp === undefined || sp === o.body) return line0(line, o);
    if (!sp) { const g = line0(line, { ...o, isMe: true }); return g ? { ...g, other: true } : g; }   /* a voice with no body: they listen */
    return line0(line, { ...o, body: sp });
  };
  /* Other speakers stand with the person you tapped (owner, 1 December 2026: "making that one engine call for every game is the proper fix"). A line by someone
     who stands more than GATHER_NEAR metres from the person you tapped, and still in the scene (FOCUS_FAR), brings them to a free spot beside that person, in
     sight of where you stand, the first time they speak; when the talk ends they are put back. So the talk camera never swings 90 degrees across a room, in
     every game, with no game code: a game only says where its walls are (o.walls, [x0, z0, x1, z1] boxes) so the spot is clear of them. A seated person stays seated. */
  const gathered = [], GATHER_NEAR = 2.2;
  const gather = (sp, partner, o) => {
    if (!sp || !partner || sp === partner || !sp.position || !partner.position || !sp.rotation || !partner.rotation || o.gather === false) return;
    if (gathered.some((g) => g.body === sp) || (sp.userData && (sp.userData.seatAnchor || sp.userData.sits))) return;
    const d = Math.hypot(sp.position.x - partner.position.x, sp.position.z - partner.position.z); if (d < GATHER_NEAR || d > FOCUS_FAR) return;   /* already with them, or not in the scene */
    const walls = o.walls || [], r = 0.3, spot0 = { x: partner.position.x, z: partner.position.z, ry: partner.rotation.y };
    const free = (x, z) => !walls.some((w) => x > w[0] - r && x < w[2] + r && z > w[1] - r && z < w[3] + r) && !gathered.some((g) => Math.hypot(g.body.position.x - x, g.body.position.z - z) < 0.6) && Math.hypot(partner.position.x - x, partner.position.z - z) > 0.6 && (!o.free || o.free(x, z, sp));
    const spot = besideSpot(spot0, talkEye() || o.toward || null, gathered.length, free); if (!spot) return;
    const rec = sp.userData && sp.userData.ambPerson, life = sp.userData && sp.userData.ambLife;   /* a person whose routine the ambient crowd runs (engine/ambient.js): it would walk them back, so it is told */
    gathered.push({ body: sp, x: sp.position.x, z: sp.position.z, ry: sp.rotation.y, rec, life });
    sp.position.x = spot.x; sp.position.z = spot.z; sp.rotation.y = spot.ry;
    if (rec) { rec.x = spot.x; rec.z = spot.z; if (life) { life.respec(rec, {}); life.hold(rec, true); } }   /* their routine starts from the new spot, and they stay while the talk lasts */
  };
  const putBack = () => { for (const g of gathered.splice(0)) { g.body.position.x = g.x; g.body.position.z = g.z; g.body.rotation.y = g.ry; if (g.rec) { g.rec.x = g.x; g.rec.z = g.z; if (g.life) { g.life.hold(g.rec, false); g.life.respec(g.rec, {}); } } } };
  const end0 = api.end; api.end = () => { putBack(); end0(); };
  api.line = (line, o = {}) => { if (line && line.who && !o.isMe && o.speakers && o.body) gather(o.speakers(line.who), o.body, o); const g = line1(line, o), sp = line && line.who && !o.isMe && o.speakers ? o.speakers(line.who) : undefined,
    who = sp !== undefined && sp !== o.body ? sp : o.body, listener = sp !== undefined && sp !== o.body ? o.body : null, mood = (g && g.mood) || (line && moodOf({ say: line.text, mood: line.mood || moods[line.text] }, o.scene)) || 'calm';
    if (line && line.who && !o.isMe) setTalkFocus(who || null);   /* the talk camera turns to whoever says this line (engine/talk-cam.js) */
    if (line && line.who && o.body) { if (o.isMe) faces.listen(o.body, { mood, scene: o.scene }); else if (who) { faces.speak(who, { mood, scene: o.scene }); if (listener) faces.listen(listener, { mood, scene: o.scene }); } else faces.listen(o.body, { mood, scene: o.scene }); } else faces.quiet();   /* their line: they speak it; yours: they listen; a told line: every mouth is shut */ if (line && line.text) devLog({ who: line.who || '', text: line.text, mood: g ? g.mood : null, clip: g ? (o.isMe ? g.listen : g.speak) : null, me: !!o.isMe, clash: g && g.mood ? moodClash(line.text, g.mood) : '', face: o.body ? faceIssues(o.body, { speaking: !!(line.who && !o.isMe) }).join('; ') : '' }); return g; };
  /* filmLine(text, find): a film's caption (owner, 30 November 2026: "ensure all the narration by cast members is lips synced too"). A caption that names its
     speaker ("Captain Ross: “Welcome home.”") makes that person's face speak, so their lips follow the clip that plays (its lip track, engine/face.js);
     find(name) gives their body, or null when they are not in the scene. Any other caption, or none, leaves every face resting. Call it when the caption changes. */
  api.filmLine = (text, find) => {
    const m = typeof text === 'string' && text.match(/^([^:“"]{2,40}):\s*[“"]?(.*?)[”"]?\s*$/), body = m && find ? find(m[1].trim()) : null;
    if (!body) { faces.quiet(); return null; }
    faces.speak(body, { mood: moodOf({ say: m[2], mood: moods[m[2]] }) || 'calm' });
    return body;
  };
  return api;
}

