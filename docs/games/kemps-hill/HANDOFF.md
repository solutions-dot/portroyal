# Kemp's Hill, 1694: handoff (9 December 2026, first build, nothing published)

Read `docs/games/kemps-hill.md` (design and the owner's decisions) and `docs/games/kemps-hill/record.md` (what the sources say) first. The game is `games/_kemps-hill/`. The `_` keeps it off the menu: do not move it, add a card or a badge without the owner's word.

## What exists

- Three places: `yard` (Mr Hubbard's brick house and sugar works), `shore` (Carlisle Bay, the breastwork, the river mouth, the cotton tree, the French fleet at anchor), `hill` (the lookout, the camp, the old cannon, the sea).
- Six chapters, ten films (`elliott, sails, wall, fire, attack, ambush, burns, after, count, today`), the looks, the French captive (chapter 4), and the count of the carried-off told as a number, a list and an empty place at the fire.
- Terrain is `engine/landscape.js` (hills and ground as one heightfield; plants in `src/clarendon.js`). Nothing is copied from Tacky's scenery.
- Muskets: `engine/firing.js` (the French, the guards and the house men fire from Tivoli's `ShootRifle`, extracted into `site/models/anims_fire.js` with `tools/anims/extract-clips.mjs`). A musket is a stand-in model, not a copy of a 1694 flintlock (rule 3 stand-in, to research).
- Scores: ten original beds made by `python3 tools/audio/make-score.py _kemps-hill` (palette `_kemps-hill`), dark and patient, soft low drums only where the guns open, a bare bed for the count, a lift for today. Original synthesis, no samples.
- Test status (9 December 2026, all on the dev build): `audit` 0 in yard, shore and hill (with flow, held, layout, ambient, face), `lens` 0, `slide` 0 (film tracks are retimed by `fitKeys()` in `places.js`, so no walker outruns its clip), and the autoplayer (`?auto=1`) plays all 81 steps to "The story is told" with no page errors. The wall film was looked at in frames (guards and French firing, the charge, the fall back): the muskets aim, nobody is hurt close up, no blood.

## Not done (in order)

1. **Character voices.** The owner said (9 December 2026) not to voice the characters yet, and never to use the "Buju" voice. The plan and the voice map are in `tools/audio/kemps-hill-cast.mjs` and `games/_kemps-hill/voice-cast.json`; the lines are in `record-todo.json`. Nothing is recorded. Narrator and card clips are also not recorded.
2. The phone layout look, the story-voice and controls tests (they skip `_` folders until the game leaves it), and a look at every film and look in frames (only the wall film has been looked at so far).
3. Full character sheets (rule 15; bodies are Tacky's `tk_*` stand-ins, already sheeted there, so only the musket poses are new) for Kwasi, Ama, Mother Yaa, Jack, the watchman, Mr Hubbard, Major Lloyd, Colonel Sutton, the French sailor and the French and militia crowds, with the musket poses.
4. Polish: two guards at the left of the breastwork hold their muskets upright in the wall film (about 17 s); the yard ground is one large flat red and wants variety; the French ships are schooner stand-ins with bare masts; the estate's list look has no desk or page in the yard (`LOOKS.list` at -1.0, -1.9).
5. Journal pages need the "fictional" flags checked against `docs/games/kemps-hill.md` (Kwasi, Ama, Mother Yaa, Jack, the captive, the watchman) and each imagined line marked.
6. Menu card, thumbnail, trailer, dated New badge (rule 23), Mature 13+ label: all at the owner's word only.

## Rules this game keeps

Tacky's line: fighting, falling men and a burning town may be shown; no blood, no open wounds, no gore, no close look at a body; never sexual violence or a child hurt; the player never harms anyone. No warning card (the Mature 13+ label on the menu is the warning). Mr Hubbard, Lloyd and Sutton speak only imagined everyday words plus sourced facts, and their journal pages say so; the French captive is fictional.
