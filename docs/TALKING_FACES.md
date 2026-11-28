# Talking faces: mouths that move with the voice

**Part of one big task, next (owner, 28 November 2026): movements, faces and talking together.** Not started. Mouths are one half; gestures, listener reactions, idles and actions are the other half, in `docs/CAST_MOTION.md`. Build them as one project around one shared line timeline in the engine: the order of work is at the top of `docs/CAST_MOTION.md`. Its audit (section 5 below) joins the gesture audit as one check.

## 1. The goal

When a person speaks, their mouth moves with the words, so the spoken and written word visually match the cast: the mouth opens and closes with the voice, rests closed when they are silent, and a line's mouth movement and its gesture (`docs/CAST_MOTION.md`) start and stop together.

## 2. How things stand (28 November 2026)

- **No mouth can move yet.** Every body uses the Mixamo skeleton (`mixamorig:*` bones from `shared/rig/char.blend`), which has no jaw bone, and the body builder (`tools/garvey/era.py`) flattens every face shape key into the mesh when it builds a body (`shape_key_remove(all=True, apply_mix=True)`, near the top of the file). So there is no jaw and no mouth shape to drive.
- **Many games voice their characters.** Files in `games/<game>/site/voices/` (counted by file name on 28 November, so check each game's own line map before relying on this): Port Royal (about 170 clips, most of them character lines), Rose Hall (about 195), Xaymaca (about 170, mapped in `games/xaymaca/src/line-voices.js`), The Mad Master of Edinburgh Castle (about 140), The Shark Papers (about 115) and Nanny Town (about 95) voice characters as well as a narrator. Garvey has a few of Garvey's own recordings. Kendal, Air Jamaica, Morant Bay, Eventide, Melissa, Bog Walk, Tivoli, Selassie and Windrush were narrator only in the file names seen. `docs/AUDIO.md` has the voice rules.
- **All speech already goes through one channel**, `engine/filmvoice.js` (rule 17), so the engine knows who is speaking, when a clip starts and stops, and can read the sound as it plays.

## 3. Ways to do it (easiest first)

1. **Mouth opens with the loudness of the voice.** Give every body one "mouth open" shape (a jaw-open morph target kept through the builder and the packer), and in `engine/filmvoice.js` measure the voice's loudness as it plays (a Web Audio analyser) and drive that shape on whoever is speaking. **Every line will have a recording** (owner, 28 November 2026): when the voice work is done, every spoken line has a recording except the player's own lines (the player is the reader, and their replies stay text-only, as `docs/AUDIO.md` says). So the mouth is driven only by a real recording: no made-up movement timed to text. The player's character never moves their mouth for their own replies. A non-player line still without a recording is unfinished voice work, not a case to animate around: the mouth stays closed and the audit reports the missing recording.
2. **Real mouth shapes for the sounds** (closed on "m", "b" and "p", round on "oo", wide on "ee"): 6 to 8 mouth shapes per body, timed from the sounds in each line. The voice service the games use (Cartesia) may give word or sound timings with each recording; not checked yet. About twice the work of option 1, and much better in close shots.
3. **Close shots only.** Do option 1 or 2 only for story people in the close talk camera (`engine/talk-cam.js`), and leave crowds and far-off people alone; on a phone a far mouth is a few pixels tall.

Suggested start: option 1 for story people (option 3), tried first on Port Royal, which has the most voiced character lines and is finished. If it reads well on a phone, widen it.

## 4. Rules that apply

- **Rule 10:** the mouth driver lives in the engine, used by every game.
- **Nanny never speaks**, so her mouth never moves. Haile Selassie I and Mortimo Planno have no invented words, and Marcus Garvey says only his real words: their mouths move only on their own real, sourced words, never on invented ones.
- **Rule 17:** one voice at a time, so only one mouth moves for speech at a time (crowd murmur aside). Stopping, skipping, muting or leaving stops the mouth and closes it.
- **Rule 9 and rule 15:** a builder change means every body is rebuilt, and every person it touches is looked at fully (front, three-quarter, side, back, the face close up, phone and crowd copies). Skin must still read clearly. That rebuild and check is most of the work.
- **Rule 5:** it must not slow phones; measure it with the phone budget (`BUDGET` in `engine/checks.js`).

## 5. The audit (to be built with it)

A check in every game's dev build (for example `?test=mouth`) that reports:

- a voiced line whose speaker's mouth does not move, or a mouth moving on someone who is not speaking;
- a non-player line with no recording (missing voice work; every such line is to be recorded), and any mouth movement on the player's own text-only replies;
- a mouth left open after a line ends, a skip, a mute or leaving;
- a mouth moving on Nanny, or on invented words for Haile Selassie I, Mortimo Planno or Marcus Garvey;
- a body in a game with no mouth shape (missed in the rebuild);
- a mouth out of step with its voice by more than about 0.1 s;
- the line's gesture and mouth starting or ending at different times.

Then fix everything it reports in every game, and add a check for each new kind of fault found by eye (rule 8).
