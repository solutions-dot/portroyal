# Kemp's Hill, 1694: handoff (9 December 2026, first build, nothing published)

Read `docs/games/kemps-hill.md` (design and the owner's decisions) and `docs/games/kemps-hill/record.md` (what the sources say) first. The game is `games/_kemps-hill/`. The `_` keeps it off the menu: do not move it, add a card or a badge without the owner's word.

## What exists

- Three places: `yard` (Mr Hubbard's brick house and sugar works), `shore` (Carlisle Bay, the breastwork, the river mouth, the cotton tree, the French fleet at anchor), `hill` (the lookout, the camp, the old cannon, the sea).
- Six chapters, ten films (`elliott, sails, wall, fire, attack, ambush, burns, after, count, today`), the looks, the French captive (chapter 4), and the count of the carried-off told as a number, a list and an empty place at the fire.
- Terrain is `engine/landscape.js` (hills and ground as one heightfield; plants in `src/clarendon.js`). Nothing is copied from Tacky's scenery.
- Muskets: `engine/firing.js` (the French, the guards and the house men fire from Tivoli's `ShootRifle`, extracted into `site/models/anims_fire.js` with `tools/anims/extract-clips.mjs`). A musket is a stand-in model, not a copy of a 1694 flintlock (rule 3 stand-in, to research).
- Scores: ten original beds made by `python3 tools/audio/make-score.py _kemps-hill` (palette `_kemps-hill`), dark and patient, soft low drums only where the guns open, a bare bed for the count, a lift for today. Original synthesis, no samples.
- Test status (9 December 2026, all on the dev build, after the last scenery edits): `audit` 0 in yard, shore and hill (with flow, held, layout, ambient, face), `lens` 0, `slide` 0 (film tracks are retimed by `fitKeys()` in `places.js`, so no walker outruns its clip), `layout` and `held` 0 again at the phone size 667x375, and the autoplayer reaches step 81, the story is told, with no page errors. Frames looked at by eye: the wall film (muskets levelled along the barrels, smoke, no blood, nobody hit), the sails, elliott, fire, attack, ambush, burns, count and today films, the looks (wall, tree, loophole, cannon, glass, list) and the yard and the list look at the phone size. The list look was blank for a while because its cloth was merged into the static batch: anything that slides or hides in a `reveal` needs `userData.noBatch = true`. Stand-ins that are now general pictures, not copies: the French and the anchored fleet use the ship builders of `games/pirates-negril/src/ships.js` (two-deckers, brigs, sloops with square sails set; no plan of du Casse's ships is in the sources read); the old zinc-style shed is a wattle-and-thatch house; the breastwork is a textured earth bank with casks, brush and a thorn barrier.

## Not done (in order)

1. **Character voices.** The owner said (9 December 2026) not to voice the characters yet, and never to use the "Buju" voice. The plan and the voice map are in `tools/audio/kemps-hill-cast.mjs` and `games/_kemps-hill/voice-cast.json`; the lines are in `record-todo.json`. Nothing is recorded. Narrator and card clips are also not recorded.
2. The story-voice and controls tests (they skip `_` folders until the game leaves it).
3. Rule 15, partly done: `node tools/review/full-check.mjs _kemps-hill tk_militia anims=...` was run (9 December 2026) and the body and clothes cells were looked at: collar 3 to 5 mm through the coat neck, as on Tacky, phone and crowd copies 0. The sheet tool does not know the rifle clips or the musket, so its RifleWalk and FireStand cells are plain standing poses; the musket poses were looked at in game frames instead (wall film at 13.6, 16 and 19 s). Still to do: a sheet that really holds the musket, and the other people (Kwasi, Ama, Mother Yaa, Jack, the watchman, Mr Hubbard, Major Lloyd, Colonel Sutton, the French sailor and the French captive) each looked at in the clips they play.
4. Polish still open: the breastwork earth reads a little plain from far away; the loophole look is a bit unclear; the hill camp huts block the first view; the French ships could be built for this game and moved into `engine/` once a second game needs them.
5. Journal pages need the "fictional" flags checked against `docs/games/kemps-hill.md` (Kwasi, Ama, Mother Yaa, Jack, the captive, the watchman) and each imagined line marked.
6. Menu card, thumbnail, trailer, dated New badge (rule 23), Mature 13+ label: all at the owner's word only.

## Rules this game keeps

Tacky's line: fighting, falling men and a burning town may be shown; no blood, no open wounds, no gore, no close look at a body; never sexual violence or a child hurt; the player never harms anyone. No warning card (the Mature 13+ label on the menu is the warning). Mr Hubbard, Lloyd and Sutton speak only imagined everyday words plus sourced facts, and their journal pages say so; the French captive is fictional.
