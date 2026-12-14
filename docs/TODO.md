## START HERE: the game-by-game review (13 December 2026)

PR #292 was merged to `main` on 14 December 2026 at the owner's word. New review work is on branch `claude/sweet-feynman-gkiurd` and its own PR; stack on it until it is merged. What each game's review covered, and what is still open in it, is in `docs/reviews/visual-guidance-20261212.md`.

The six points every review checks: talk framing at eye level with hands above the box; every cutscene seen in rendered frames, with words matching what is shown; goals, arrows and triggers; automatic Look; movement (space, guides ahead, followers run); models and animation that look real, landscape and portrait.

How to review a game (tools already built):
1. `node tools/build.mjs <game> --dev`, serve the repo (`python3 -m http.server 8765`).
2. `node tools/review/story-shots.mjs <game> <first> <last> --flicker --out <dir>` screenshots every line, card, Look and film with a log. Run one at a time (two in parallel slow the clock and films stall). Look at the frames; the tool judges nothing.
3. Fix in `engine/` where a fault can happen in more than one game (rule 10).
4. `node tools/review/run-test.mjs <game> audit,layout,held` and then `all` (both must report 0), `npm test`, and lint.
5. Write the game's section in the review doc, keeping what was seen by eye apart from the automatic checks. Commit, push, tell the owner briefly.

Still to do, in order:
- [x] **Tacky's War, full review** (14 December 2026): see its section in the review doc. Still open there: the valley reads as flat parkland, Tacky is small when he looks up at you, the copper pans read as clay, a hut fills a third of the night film's road shots.
- [ ] **Plain surfaces (owner, 14 December 2026: "flat plain surfaces dont help with the realism of the game.. that should be in our audit as well").** `engine/plain-audit.js` is now in every place audit (`docs/ENGINE.md`, "Plain surfaces are an audit fault"), so `?test=audit` fails in every game but Port Royal until these are textured or given `userData.plain` with a reason. Recount after the second surface tier (14 December 2026, distinct surfaces still plain): Selassie 212, Sangster 47, Air Jamaica 38 (since fixed: the jets now take the vehicle finish), Morant Bay 37, Garvey 32, Mr Brown 29, Independence 23, Hutchinson 13, Tacky 10, Windrush 9, Helsinki 4, Eventide 3, Star Ariel 3, Kemp's Hill 2, Melissa 2, Rose Hall 2, Soundsystem 2, and 1 each in The Golden Table, Nanny, Pirates of Negril and Xaymaca; Bog Walk, Port Royal, The Shark Papers and Tivoli are at 0. Kendal is not recounted yet. Before the tier it was about 3,400. Fix the shared builders first (board houses, doors, ship hulls from `engine/ship-trim.js`, walls), so one change clears many games; then each game in its review.
- [ ] **Xaymaca, one night face at the line** (14 December 2026): the full check reports `crossing-15` in the night crossing at brightness 75 (needs 75) after the adults were drawn 8 per cent taller. Look at the paddler's face by the crossing's moonlight and lighten the skin or the face light a little (CLAUDE.md rule 9).
- [ ] **Full review of the games only sampled before**, in this order (Windrush, Nanny Town, Xaymaca and Tivoli done 14 December 2026): Rose Hall, Mr Brown, Port Royal, Helsinki 1952, Bog Walk, Pirates of Negril, Shark Papers, Air Jamaica.
  - **Helsinki 1952, the owner's list for its review (14 December 2026)**, every point checked by eye in the game, not only in a test:
    - lips do not move with the words in talks (check the face clips and `voices/lips.json` for every voiced line);
    - the relay films are "all messed up": people standing about on the track, the finishing tape shown on every lap (it belongs only at the end of the last leg), bad camera angles, jarring camera moves, and runners overlapping one another;
    - the Kingston stadium today (chapter 6): the stand crowd is made of floating heads, bodies and arms that read as broken figures close up, and the people in the stand overlap.
    - Note: in the review browser the 1952 stadium film runs many times slower than real time (the crowd is heavy for the software renderer), so judge the films from `?shot=`-style posed frames or a real device, and check the frame rate on a phone (performance matters: owner).
- [ ] **Model-quality pass over the games reviewed earlier** (owner: "please review the other games models in case there was room for improvements"). Look for props built from plain shapes (the Garvey gramophone, Kendal barrow, Melissa radio and Star Ariel windscreen were all fixed this way) and remodel them from sources.
- [ ] **Nanny Town phone budget**: `?test=all` reports the town at 428 draw calls (budget 220) and 740,000 triangles in view (450,000), the estate at 608,000 triangles, the watch rock at 254 calls and New Nanny Town at 348 calls and 459,000 triangles. They were there before the 14 December review (the game's doc gives about 600 calls on a computer); merge the forest and the far huts into fewer meshes and thin what is out of sight.
- [ ] **Windrush download budget**: `?test=all` counts 34.9 MB against 30 MB on the uncompressed test server; measure what a player downloads, compressed, and trim it (the 1948 cars are 0.85 to 1.2 MB each).
- [ ] **Still open in reviewed games** (details in each review section): Morant Bay (the drought does not show in A dry year; no dust or Miss Ada's pull in the shells look; the pen writes with no hand; the dawn push-in on the gallows, kept at the owner's word but worth a second look; the vestryman's lapel edges rough, with flecks of shirt, in an extreme close-up); Kemp's Hill and Tacky (the militiaman's stock up to 5 mm through the coat's neck facing at 1 or 2 points and the coat buttons through the scarf ends; aiming, his chin presses into the top of the stock and its edge tears against the jaw, seen close up; two fixes were taken back at the owner's word, 14 December 2026, and Port Royal's 1690 men do the same when they aim, so the aiming neck needs its own fix in the builder for every coat of this kind); Melissa (no soldiers for "the soldiers and the volunteers", Pastor Gayle blocks a line, two people walk during the sleeping line, the baby has no cry); Kendal (your hand does not show when Gran reaches for it); Selassie (conductor's wide step); Hutchinson (no stair under the court).
- [ ] **By a person only:** listen to every new or changed sound (Independence band and far singing, Sangster guns, Wax and Bass dances' scenes, Morant Bay's new door line "Papa bows his head. He says nothing."), and play the changed scenes on a real phone held upright.
- [ ] **Shared review hook:** games that do not yet hand out `wireChecks` hooks are listed in `tests/review-adapter.mjs`; add each when you review it, so the list only shrinks.

## CHECK EVERY GAME AGAINST THE NEW SKIN AND TALK CAMERA, AND SAY IF THE GAME IS AFFECTED (owner, 7 December 2026)

Two things were built in Wax and Bass (`games/soundsystem/`) and not yet carried to the other games. Go through **every game** and, for each, write down whether it is affected and what was done. Rule 10 applies: the fix lives in `engine/`, not in a game's own file.

1. **Skin lightening, `engine/skin.js` (`lightSkin`, `SKIN_LIGHT`).** Wax and Bass, Marcus Garvey, Nanny Town, Kendal, Sangster, The Mad Master and Kemp's Hill (13 December 2026) and Xaymaca (14 December 2026) use it. These still carry the old per-game hack (a colour scaled by `setScalar(1.55)` plus a fixed glow, which washes faces to white under warm or night light): Air Jamaica, Bog Walk, Eventide, Hurricane Melissa, Morant Bay, Mr Brown, The Pirates of Negril, The White Witch of Rose Hall, The Emperor's Arrival, The Shark Papers, Tacky's War, Tivoli and Windrush. Port Royal needs looking at too. For each: replace the hack with `lightSkin`, then judge faces **in a game screenshot** at night, indoors and by firelight (rule 9), and name any game where nothing was wrong.
2. **The dramatic talk camera, `createTalkCam({ drama: true })` (`engine/talk-cam.js`, opt-in).** Only Wax and Bass uses it. For each game: turn it on, talk to people in a tight room, a crowd, a doorway and out in the open, and check that no cut puts the lens in a wall or a person, the dialogue box still clears the speaker's hands, and phone layout still works. Say which games it suits and which should keep the plain camera (a quiet or solemn story may not want cuts).
3. **Film cameras and people (`?test=cams`).** The check that finds a film camera passing through or against a person exists only in Wax and Bass (`games/soundsystem/src/dev.js`). Move it into the engine so every game wires it, run it in all 16, and fix the shots it reports.
4. **Things standing on the ground.** `footPatch()` in `engine/contact.js` (new) gives props a soft contact patch; check games with trestles, stalls and furniture for things that look as if they float.

Record the result per game in a table here (game, skin: affected or not and what changed, talk camera: on or off and why, cams: count before and after). Do not call it done until every game has a row. Run the audits (rule 8) and look at every changed scene (rule 15).

## Watch mode and the YouTube films (owner, 13 December 2026)

Built: the engine (`engine/watch.js`), the recorder and check (`tools/film/watch.mjs`), and Port Royal's adapter. Read `docs/ENGINE.md`, "Watch mode", and `docs/PLATFORM.md`, "Watch mode and the YouTube films". Still open:

- **Record Port Royal's whole film on a computer with a graphics card.** The cloud session has none, so only short samples were made there (the whole film would take most of a day). `gpu=1` on the recorder is **untried**: make a `secs=20` sample with it first. A screen recorder on `?watch=film` is the other way.
- **Listen to and watch the whole film once, as a person.** The check reads the story's steps and the contact sheets show a picture every 8 seconds; nobody has yet sat through all 18 minutes.
- **The other 25 games need an adapter each.** Most of the newer games are built on `engine/story.js` (`createStory`), which already knows who or what moves the story on and where the arrow points, so one shared adapter for that pattern should cover most of them. It has not been written or tried. Each game then needs its own check run, every sheet looked at, and its film choices written in its doc. Mature 13+ films are not for the Kids profile or a made for kids upload.
- **The Watch button is on Port Royal's menu card** (owner, 13 December 2026; `menu/watch.js`, `docs/PLATFORM.md`). Each other game gets it by adding `data-watch` to its card once it has an adapter and a clean Watch check. A Mature 13+ card keeps its age prompt either way.
- **MISSING voice: the two cards after the letter, "You said yes" and "You said no", have no Narrator clip** (not in `games/port-royal/site/voices/index.json`), in play and in the film. The film says yes to the letter (owner, 13 December 2026), so in the film the "You said yes" card is about 14 seconds of written words with no voice, at the most serious moment of the story. Record both in the Narrator voice, then `node tools/audio/word-times.mjs port-royal` and `node tools/audio/balance-dir.mjs`. Found on 13 December 2026, when the card's time in the film changed.
- **Pause on a real phone.** Pause was checked in a desktop browser on the real clock (`docs/TESTING.md`, 3b). Nobody has yet pressed it on a phone, where the browser may put the sound to sleep by itself.
- **The talk box in Watch mode** still shows its Next button and its cross, as in play. The owner thinks the film should hide them (13 December 2026) and will say after testing. Hiding them makes the film feel more like a film, and then the player's own lines stand out as the only ones with no voice.
- **A voice for "you".** The player's own lines are text only in every game but Independence (Trevor and Jada, 36 clips, key `You|words`, played by passing `isMe` false to `SV.line`). A count on 13 December 2026: about 315 such lines in the other games, about 1,800 words, about 12 minutes of speech in all; Port Royal has 19 (Lewis Galdy, and young Ned in Ned's story, so two voices); Eventide, Melissa, Nanny Town and Xaymaca have none. The answers a player picks are not counted. It matters for a game once that game can be watched. The owner has not decided.
- **The same flash between two titles** that Port Royal had going into 1691 may be in other games that hand a place-changing step to `titleFade` (`engine/chapter-end.js`) after a "Next chapter" press. Check each game's chapter joins with its Watch check, or with `at=N secs=20 sheet=0.5` around each join.
- **The corner from the quay into the market street is tight** (Port Royal, about x 18.3, z 4.65): the brick building's corner and the net frame leave the middle of a body 0.2 m to spare. The watcher gets through now, but a player on a phone may catch on it too. Moving the net frame half a metre toward the water would open it; that changes a live place, so ask the owner first.
- **Two rough edges in how the film walks**, seen on the contact sheets and left as they are for now. (1) The watcher walks on the moment a talk ends, so for about a second the view is still coming up from the speaker (the talk camera's own 1.8 s ease back) while it turns and walks. A short hold after a talk (a new `READ` time in `engine/watch.js`) would be calmer, and would add about half a minute to Port Royal's film. (2) It passes close to people: after the turtler's talk a hand shows at the edge of the picture for a moment, and in the camp it brushes past the minister on the way to the tent. A wider berth in `planPath`, or a `view` spot on the next stop, would mend each one.
- **`at=N` on the recorder is not exact from run to run.** Two checks of the same build can differ by a few seconds late in the story (the camp came 7 s apart in two runs), most likely because voice clips load in real time while the clock is stepped. Take a window a few seconds wider than the moment, or find out why and make it repeat.
- **A long film could be recorded faster in pieces** (`from=N` for each chapter, joined afterwards). Not built; the joins would need care with the music.
- **A tall cut for phones** (Shorts): not built.

## Open from the 3D Game Polish and QA Audit (6 December 2026)

Reports, one per game, and the portfolio summary: `docs/reviews/audit-20261206/` (start at `README.md`; findings in `findings.tsv`; raw results in `evidence/`; regenerate with `node tools/review/audit-report.mjs`). Every automatic check reports 0 in all 20 games after the fixes in that run. Still open:
- **Everything a person has to watch or hear** is marked Pending in every report: each cinematic at normal speed, lip sync by eye, score and effects by ear, water, wind, smoke and animals against references, wheel contact, a walk round each map, real phones.
- **F-10** one voice clip in Air Jamaica and Nanny Town does not balance to -19 LUFS in `balance-dir.mjs`. Fixed on 6 December 2026: F-11 (The Emperor's Arrival 5.8 MB before Start), F-12 (Mr Brown 13.25 MB), F-19 (Xaymaca look-alikes 0), F-25 (Garvey budgets), F-26 (Garvey deck rail). **F-27** cloth: Tivoli, Nanny Town and Port Royal 0; still open, a head 2 to 4.5 mm through a hat in Kendal (`man_work`, `boy`) and Garvey (`engineer1919`, `nb_elder`, `printer1907`), and `hl_critic`'s one neck point (clean by eye, 23.6 mm by the audit). How the fixes work: `docs/ENGINE.md`, "Garment fixes at load".
- **Sound and music**: every effect and bed is made in code. The ranked list of recorded sound and music worth acquiring is in the audit README; nothing has been bought or licensed.

## NEXT BIG TASK: movements, faces and talking, as one (owner, 28 November 2026)

**To start it, point the session at `docs/CAST_MOTION.md` and say begin; that file is the one entry point.** The owner wants the next session to take this on as one big task, including putting the 71 unused clips to work where they fit better: every person's gestures, idles, movement and actions, and their mouths, must match what they say, what the narrator and captions say, and the situation. When a line is spoken, its words, recording, gesture, the listener's reaction and the mouth all match and start and stop together.

- **Start with `docs/CAST_MOTION.md`**: the goal in the owner's words, how things stand (talk gestures are picked by rotation, not by meaning), the order of work for the whole task, the gesture plan and audit, and every one of the 166 clips with what it shows and how many games ship it (71 ship in none; 26 were added on 28 November: `WalkCircle` and 25 from ActionForge).
- **Then `docs/TALKING_FACES.md`**: mouths that move with the voice (no jaw or mouth shape exists yet, so every body needs rebuilding). Decided: every line will have a recording except the player's own replies, so mouths move only from real recordings and the player's character never moves their mouth.
- One combined audit for both halves, wired into every game, then every game brought over one at a time.

**Older open items (late November 2026 sessions; each may already be done, so check the game before acting).**
- the chapter card is not yet checked on screen on desktop and phone; sails that hoist on cue, fill and breathe (Xaymaca's departure film, then every ship under sail; `ships.js` `sail()` has `breathe` but nothing calls it there); Xaymaca: the zemi look's camera spin, the cousin's twisted pointing finger (and every Point), the men dropping into the canoe at the start of the crossing film; a What happened card on skip for the story scenes of Bog Walk, Eventide, Kendal, Melissa, Nanny Town, Port Royal and Tivoli, and a test that fails when a letterboxed scene has no X; the two Garvey films (the Yarmouth in 1919, the deportation voyage in 1927; research in `docs/games/garvey.md`, which corrects the Kingston ship to the Santa Marta); Tivoli `?test=scene` still reports one marginal fault (gunman 12 faces 75 to 77 degrees off, limit 75, near the end); Windrush `?test=all` does not finish within 50 minutes (it seems to hang); the full checks of the other newer games report journal "fictional" lines, dark night faces (Xaymaca, The Mad Master) and chapter-start steps resuming one step on, not yet compared with main.
- re-cut the 16 title intros with 0.6 s between sentences (audio pipeline; list in `docs/AUDIO.md`); voice clips for the two calabash lines; Mendez's shirt at the elbow in TalkM1; a Taino-heritage review; the women's chest band; switch `audit-course`, `audit-crew` and `resting: true` on in the other games; a real-phone stopwatch playthrough.
- **Xaymaca voice lines to re-record (check first; they may be done):** Mendez, in Spanish: "Debo cruzar el mar hasta La Española, en canoa." / "Lo sé. Por eso necesito a los mejores." / "Pagaré bien a los remeros." Interpreter, English: "He says: I must cross the sea to Hispaniola, in a canoe." / "I will tell him your words." / "He knows. That is why he needs the best." / "He will pay the paddlers well." Unchanged and still valid: "This is Diego Mendez. He is brave, they say." and "He needs strong paddlers. Ten for each canoe." The interpreter's first line at step 25 ("Do not be afraid. I speak your words.") has no recording at all (the owner noticed it is not narrated): record it with the rest of his step 25 and 50 lines (`LINE_VOICES` or a third argument to `L()`).
- Still to look at: the live opening scene (wrecks and men in the water) in a real playthrough once deployed; the sailors on the deck; listen to the mutiny scene's narration timing; phone layout of all of this; Mendez's collar and the women's chest band (see `docs/games/xaymaca.md`).
- the new rest check (`engine/audit-placed.js`, `auditReveals(Q, { resting: true, tasks: TASKS })`) is on in Xaymaca (0). Switch it on game by game after sorting each list in `docs/reviews/floating-20261126.md` (about 70 lines; some real: Windrush's cloth 107 cm up, the Shark Papers' bait 89 cm up, Air Jamaica's scarves; some are wall-mounted or hung things that need `userData.hung`).

# To do: checks still open (19 November 2026)

**From 25 November 2026.**
- [ ] **Narration on physical phones.** All 16 opening screens use a shared player that waits for Start, then falls back to a title tap or the speaker control. The menu handles the Mature 13+ profile filter. Confirm playback on iPhone Safari and Android Chrome.
- [ ] **Autoplayer after the new chapter flow** (`engine/chapter-end.js`: `goingStraight`, `startCard`, `titleFade`): Xaymaca (AUTO END 75), the Shark Papers (48) and the Mad Master (68) passed on 25 November; **not yet confirmed:** Rose Hall, Morant Bay, Windrush, Air Jamaica, Port Royal (`?auto=1`; Port Royal from a dev build, then restore the public `app.js`). Then play one chapter change by hand: the end card's Next chapter, then the title fade, no Begin card.
- [x] **Xaymaca audit at 0** (26 November 2026: audit, faces and ambient setup 0 in all five places; crews got their own faces, the bell settles back on the cloth, the wrecks no longer touch, see `docs/games/xaymaca.md`). Was: **Xaymaca audit not at 0** after the canoe crews (25 November, late): faces 22 in Maima, 9 on the shore and the crossing (the crew bodies, hidden until manned, likely counted), audit 1 to 6 per place. Run `node tools/review/run-test.mjs xaymaca audit,cloth` and fix every line (rule 8).
- [ ] **Xaymaca cloth** reports 1 to 9 lines on most bodies after the hair and breechcloth rebuild; run `full-check.mjs` for all 16 and look at every sheet (rule 15). The girl's walk still slides 7.6 cm a loop (engine girl-stride fault, below); she only stands in this game.
- [ ] **Paddle clip for Port Royal's rescue boat** (owner): try `Paddle` (`shared/anim-sources/Paddling.fbx`, Xaymaca's own clip, `tools/xaymaca/pack_clips.mjs`); if used, move it into the shared library (`tools/anims/clips.json`).
- [ ] **Xaymaca, still open:** a Taino-heritage reviewer before it is treated as finished; Mendez's coat neck (a few mm of skin, a deeper tuck did not reach it); Seville Heritage Park's real layout (no plan or sign photo online); the cloth lines on the original bodies (women's band in talk poses); a phone hand-play with a stopwatch. The cassava squeezing is checked against Oviedo's *Sumario* (1526). All in `docs/games/xaymaca.md`.
- [ ] **Selassie** has no start card between chapters, so no change was made; if the owner wants the same title fade there, call `titleFade` in its `go` for a chapter's first step.

Work from PR #129 (merged to `main`) that was not checked before the merge. Each item says what changed, what to check, and how. Tick an item off (`[x]`) when it is done, and add a line saying what you found. Read `CLAUDE.md` first; its rules apply (no em dashes, check on phones, audits at 0).

Build a game with test views first: `node tools/build.mjs <game> --dev`, then serve the repo root (`python3 -m http.server 8765`). Never commit a dev build of `games/port-royal/site/app.js`: run `node tools/build.mjs port-royal` (public) before any commit.

**From 22 November 2026:**
- [x] Confirm Windrush `?test=audit` is 0 after the new stairwell and banister (`games/windrush/src/places.js`, the 2018 hall). (0, 14 December 2026)
- [ ] Retake two recap pictures: Tivoli `games/tivoli/site/recap/today.jpg` must show the murals; The Emperor's Arrival `games/selassie/site/recap/airport.jpg` is an almost empty apron.
- [ ] Run the autoplayer to the end after the quiz changes: Melissa (`?auto=1`), Bog Walk (`?auto=all`), Port Royal (dev build, then restore the public `app.js`).
- [ ] A "Who you are" card for The Emperor's Arrival (`onceWhenClear` in `engine/hud.js`). Tivoli has one (seen 14 December 2026).
- [ ] Carried items shown in the hand (Nanny yams, sticks, horn; Melissa; Eventide), the new audit checks, then Phase 2 (Nanny Town). Details in `docs/plans/story_first_plan.md`.
- Do not touch bodies, clothes or the people builders (another chat works on them).

**Story-first pass for all ten games (21 November 2026):** the full to-do list is in `docs/plans/story_first_plan.md`. Work from it, one phase at a time.

## The environment (owner, 28 November 2026)

First pass done: trees, palms, bushes, hills, ground, grass and rocks are shared and made from photographs (`docs/ENGINE.md`, "Trees, hills, ground and rocks for every game"). The audit and what is open: `docs/reviews/environment-20261128.md`. Next, in the owner's order of mention:

- [ ] **Buses, vans and lorries**: still flat-sided in `engine/roadcars.js` and Selassie's own `kingston-vehicles.js`. The saloon cars are named models (`engine/cars.js`, `engine/carmodels.js`); the Morris Minor, Cambridge, Beetle, Corolla E70 and Probox are code-built and still to check against photographs. No free period bus or lorry model was found: photographs to model from, or models from the owner.
- [x] **One lorry**: Kendal, Bog Walk, Eventide and Melissa use the engine's bonnet lorry (29 November 2026).
- [x] **A brown yard dog**: `engine/dogs.js`, in the Windrush yards and on Eventide's Slipe Road. Still to place: a Melissa yard, a Kendal roadside, a Selassie lane, Stony Gut's peaceful chapters (never in grief or threat).
- [x] **Sky**: one shared `engine/sky.js` (three bands, two cloud layers, slow drift) in thirteen games. Tivoli still keeps its own `sky.js`.
- [x] **Light that serves the story**: deeper dusk, sun shafts, dust, fire pools, storm light, soft lightning, a darker look for chosen dread scenes and light changes in three films (`docs/ENGINE.md`, "Light that serves the story"). Not yet watched in play: the three film light changes and the lightning.
- [x] **Melissa's aftermath** rebuilt from the reports and the owner's photographs, with a film from above (`docs/games/melissa.md`). Its five lines have no recordings yet.
- [ ] **Building fronts and yards**: done for Eventide's shops, Morant Bay's court-house, the Port Royal churchyard and Melissa's 1988 Kingston street (breeze-block walls, bougainvillea, poles and wires, verges, neighbours). The rest: eaves, steps, shutters, weathering, yard details.
- [ ] **Interiors**: list the rooms that are still bare, game by game.
- [x] **Garden plants in the engine**: `engine/plants.js` (bamboo, hibiscus, croton, breadfruit, ackee); Melissa's aftermath bananas and torn limbs are dead brown (`dryLeafMat`). Still open: sugar cane (Morant Bay and Rose Hall keep their own `caneField`), tree ferns (Nanny Town's own), undergrowth.
- [x] **Air Jamaica**: a sheet of sea in front of the line of crew, never found in play; the owner closed it (29 November 2026).
- [x] **Morant Bay**: the empty gallows at dawn stays where it is (owner, 29 November 2026: "its fine where it is").
- [ ] **Xaymaca look-alikes**: the face check (`FACES` in `?test=audit`) reports pairs of background people with the same face 1 to 2 m apart in `maima` (7) and `night` (9 to 11), ambient numbers 5 to 11 against 17 to 23. Not yet traced: offsetting the canoe crews and the deck crews did not change it, so find which list those numbers are before changing faces.
- [ ] **Melissa's church hall**: a seated man's hands come within 6 cm of something on his lap in about half the audit runs (likely from the cast-motion work).

## Nanny Town (games/nanny)

- [x] **Audit after the waterfall came out.** The waterfall on the western hill of New Nanny Town (`buildNewTown` in `src/places.js`) was removed, and the place's `tick` that moved its water went with it. Run `?test=audit&p=newtown` and `?test=layout`. Expect 0 issues.
  Removed the leftover waterfall mist emitter that crashed New Nanny Town on load. Chromium reported `AUDIT 0` for all four places and `LAYOUT 0` at all four sizes. The autoplayer finished all six chapters.
- [ ] **Listen to the sound.** The owner heard a loud rush like a waterfall in ordinary play. The wind is now softer in every Nanny place (`SOUNDSCAPE` in `src/main.js`), and the stream is a quieter, lower brook (`src/sfx.js`) heard only within about 9 to 10 m of the water (the estate stream near z = -13.5, the New Nanny Town river along x = 27). Play each chapter with sound on. Check: no loud rushing noise away from water, and the brook can still be heard beside it. Turn it down further if it still sounds like a waterfall.
  Measured the stream gain in Chromium with audio running. It was 0 away from water in the estate and New Nanny Town, and about 0.08 beside each stream. A listening pass through all six chapters is still open.

## Air Jamaica (games/air-jamaica)

Live on the menu since 25 November 2026. The full list and the faults still visible are in `docs/games/air-jamaica/HANDOFF.md`, "What is left".

- [ ] The owner looks at the DC-8, DC-9 and A320 noses and tails in the game (`?shot=10`, `?shot=40`, `?shot=96`).
- [ ] A person listens to the sound of every place and the new-colours cheer (levels pass `?test=beds`; nobody has heard them).
- [ ] Small body faults: `aj_dee04` jeans specks at the belt and the seated hip crease; `aj_dee10` seated back hem.

## Wax and Bass (games/soundsystem)

- [ ] The shared library has one dance (`Dance`, the owner's Mixamo "Silly Dancing", 12 December 2026), used by Lloyd and Miss Vi in the lane dance film. A couple of calmer dances that suit 1950s Kingston would let more of the crowd dance.
- [ ] The last film, "Tonight Zara plays a small sound", plays in the place's daylight. Give the today place an evening light for that film, or re-record the caption.

## Eventide (games/eventide)

- [x] **Blanket fit in chapter 4** (12 December 2026). `?test=blankets` reported 55 to 59 (it varied run to run) on `main` and the review branch. Two causes: the hands rested right at the edge of the blanket's front opening, so the opening is now narrower low down (`HEM_GAP` in `games/eventide/src/blanket.js`) and full width from the shoulder seam up; and the shoulder probe in `blanketcheck.js` called a shoulder uncovered when it looked down into the blouse's own neck opening and found no shirt, though the wrap was there. Now 0, twice. Looked at front, three-quarter, side and back on both ladies and the three children.
- [x] **Portrait views and sound** of the shots changed in the review (12 December 2026): see the review doc. Three look lines had no clip (the radio, both flowers) and are now recorded in the Narrator voice. Not listened to by a person.
- [ ] **Quiet clips in other games.** `tools/audio/balance-dir.mjs` now lifts a clip that its own peaks held more than 2 dB under -19 LUFS (a gentle limiter first). Run with `--write` on each game as it is reviewed: Kendal had 13 such clips and Sangster 32 (12 December 2026); others not counted yet. Garvey done 13 December 2026 (22 clips lifted).
- [ ] **One dev Look view for every game** (owner, 12 December 2026: "we need to standardize"). Each game opens a single Look its own way (`?look=`, `?shot=`, `__gv.look`), so a check of every Look's words and picture must be written per game. Plan: an adapter hook `looks()` (ids) and `playLook(id)` in `engine/story-next.js` and the hand-written adapters, an engine `?look=<id>` view, and a look-shots tool that photographs each Look and flags two captions or a goal line on screen at once. Deferred while the game-by-game review goes on.

## Every game

- [x] **One water tower in the engine.** `engine/water-tower.js` `buildWaterTower()` (straight legs on stone footings); Kendal, Bog Walk, Eventide, Melissa, Selassie and Windrush call it with their own helpers. `tests/shared-props.mjs` keeps copies out (21 Nov 2026).
- [x] **One standard card before every cinematic** (owner, 21 November 2026). `sceneWarning` in `engine/scene-warning.js` writes the words: what happens, then "It may be scary." and "Nobody is hurt on the screen.", with Watch scene and Read what happened instead. Port Royal, Eventide, Kendal, Bog Walk, Nanny, Melissa and Tivoli use it as a scary scene. Selassie (the arrival) and Windrush (the two ship scenes) use it as a plain choice (`scary: false`); Windrush's second "A short scene" card is gone. No calm mode. Garvey has no cinematic. (Update, 28 November 2026: the card is off in every game, see `CLAUDE.md` rule 4.)
- [x] **Cinematics show only a faded X; chapter title cards have no X; the chapter-end card comes after a pause and has no "Stay here"** (owner, 21 November 2026; `engine/cine.js`, `engine/chapter-end.js`, `docs/STANDARD.md`).

- [ ] **Title screens.** All three title buttons (Start, Chapters, Exit) should appear at the same moment, with Chapters dimmed until the game is ready, and nothing should move as the game loads (`shared/title.css`). Take screenshots of each game's title screen at 390x800 and 1280x720.
  Captured loading and ready screenshots for all ten games at both sizes. All three buttons appeared during loading, with Chapters dimmed. Button positions still moved by up to 5 px. A follow-up Chromium check held fonts constant and replayed Loading, Start and Continue. Button rectangles matched in all ten games at both sizes. Blocking web fonts reproduced the direction and size of the shift in Bog Walk, Nanny Town and Tivoli (about 1 to 5 px).
- [x] **Bog Walk title.** The title should sit lower on the screen, with no control words under the buttons. Screenshot at 390x800 and 1280x720.
  Moved the title and buttons lower by keeping the loading status in one row of the title column. Screenshots at both sizes show the title low with no control instructions under the buttons.
- [ ] **Fonts.** Menus, cards, journal buttons and the Exit button should use Alfa Slab One (`--display`) in every game, and body text Atkinson Hyperlegible. Only a game's own title keeps its period lettering (`--period`). Compare screenshots of the journal and a card in Port Royal, Garvey, Bog Walk and Tivoli.
  Chromium reported Atkinson Hyperlegible on journal and reset buttons in Garvey and Tivoli. Tivoli also uses IM Fell English for its Journal heading.
- [x] **Tivoli credits.** Open Chapters, then Credits. Check that the sources list shows, reads well and can be scrolled on a phone, and that the Back to Chapters button works.
  All six sources were readable at 390x800. The panel scrolled to the bottom and Back to Chapters worked at 390x800 and 667x375.
- [x] **Card buttons on a phone.** On desktop, the Reset card's three buttons are on one line in all ten games (checked at 1280 wide). Check the Reset card and the "Start again?" card at 390x800 and 667x375: whole buttons may drop to the next line there, but no button's words should be cut off, and the card should fit on the screen. Run `?test=layout` in each game at 390x800, 667x375, 800x500 and 1280x720 (see `docs/TESTING.md`, section 5).
  Reset and Start again? button text fit in all ten games at both phone sizes in Chromium. The layout audit reported zero issues in all 40 game and viewport combinations. The layout audit also caught a toolbar clipping in Port Royal at 390x800 and a caption covering a toast in Garvey at 667x375. Both sizes passed after the fixes.

## People: posture, necklines, suits and legs (21 November 2026)

The audit and what changed: `docs/reviews/people-20261121.md`. Left to do, in order of how much they show:

- [ ] **Model the everyday period garments once and fit them**, as suits are now (`docs/PIPELINE.md`, "Fitted garments"): a man's shirt, a blouse, a frock, a long skirt, a 1690 coat. Until then they are made by `tools/garvey/era.py` from the body's own surface. The free MakeHuman packs were checked on 21 November 2026 and have none of these.
- [ ] **A period cut for Marcus Garvey's suit**: a three-button jacket that closes higher, and a stiff stand collar for 1914. The fitted suit is a modern two-button cut.
- [ ] **A squarer shoulder on the fitted suit.** Its shoulder line follows the body's slope.
- [ ] **A speck of trouser at the jacket's front hem in a stride** (the fitted suit; see `?test=cloth`).
- [ ] **Eventide's own three bodies** (`tools/eventide/people.py`) still wear the old collars. Rebuild them with `era.py` recipes.
- [ ] **A speck of skin at the shoulder seam of a round opening** on one small girl (`wr_kgirl48`, seen from the side). Look with `node tools/review/people-sheet.mjs windrush wr_kgirl48 views=neckside,neck34`.
- [ ] **Walking checks: what is left after the stride fix** (2 December 2026). `strideOf` in `engine/anim.js` now counts a planted foot's travel as a signed sum (counting only its backward travel made every Run and Carry stride too long) and measures the real pose for a standing skirt (the knee hold shortens the stride). Before and after: Port Royal 3 to 1 (Kofi's carry 11.2 to 0 cm; Abba's run at 4.6 m/s 74 to 63 cm, because that speed needs the clip played faster than `MAX_WALK_RATE` allows: slow her down or use a faster clip), Kendal 2 to 2 (Dawn's run 26.7 to 19.1 cm, at the clip's top speed again; the slow survivor 7.8 cm at the slowest clip speed, unchanged), Garvey 0 to 0 (slides of 1 to 2 cm now 0), Nanny 3 to 3 (unchanged: setting-off checks, not stride), Mr Brown 2 to 0. Tivoli still carries its own older copy of `strideOf` (`games/tivoli/src/walk.js`): move it to the engine's (rule 10) and re-run its street scene check.
- [x] **The girl bodies' stride** (done 2 December 2026): the cause was the knee hold a standing skirt puts on a stride, which the measure left out. `strideOf` now measures the real pose for a skirt, and Kendal's `STRIDE_K` factors are gone; its girls walk at 0.0 cm slide.
- [ ] **A man's apron when he sits** lies on the lap as a short flap instead of falling over the knees (`man_apron`, `SitIdle`). Standing and walking it hangs right.
- [ ] **Two small specks on the fitted jacket's front in a stride** (the pocket flap's corners) and a sliver of trouser at its front hem.
- [ ] **Abba's bodice** has a ragged lower edge above her apron string (`tools/people/abba.json`).
- [x] **The Emperor's tunic** is the fitted jacket now (21 November 2026): real collar and lapels, smooth shoulders, a clean belt, cords lying on the chest. The same day: the strap is one straight band, the ribbons are on his left breast clear of the lapel, the collar tabs stay on the collar, the beard fades into the cheek, and the fitted trousers break over the shoe (every suited man). The strap now runs from the belt on his back over the right shoulder and down the front. Still to do: the strap wavers a little on the chest when he walks and its turn over the shoulder stands a little proud; his shoulder boards are plain rectangles; the back of the shoe's top edge shows a little under the hem.
- [ ] **An old woman's round opening** (`woman_elder`, `wr_kelder48`) is uneven at the front: her neck leans forward and the opening is worked out round an upright one.
- [ ] **Waistcoats are still the generated kind** (owner, 21 November 2026: "ill shaped"). The torn V is fixed. The shape still follows the belly, a speck of shirt shows at the side of the hem on `man_elder`, and shirt sleeves beside it still show the upper arm's shape. A modelled waistcoat, fitted as the suits are, is the real fix.
- [ ] **Shoulders still do not look natural** (owner, 21 November 2026, of the old man in a waistcoat and the boy and girls in short sleeves): the top of the sleeve bulges at the shoulder point and the shirt's shoulder line is lumpy. The sleeve tube is smooth now from the seam down; the shoulder cap itself (where sleeve, chest and neckline meet) is still the body's surface pushed out. Fix with a modelled shirt, fitted as the suits are.
- [x] **`woman_long` and `woman_elder` looked badly built**: it was the packer crushing them, fixed 21 November 2026 (`docs/PIPELINE.md`).
- [ ] **A turn collar and tie worn without a jacket** (`man_shirt`, `clerk1919`, `printer1907`, `steward1920`, two Windrush men) is still the generated collar. Take the collar and tie from the fitted suit instead.

## Character movement

- [x] **Seated feet spinning in Tivoli and Windrush.** The shared seat correction reused its previous ankle turn when an animation track stayed still. Both games' `?test=feet` runs found zero sustained spins after the fix.
- [x] **Brief foot snaps on clip changes.** The animation controller now preserves the current pose and weights if a crossfade is interrupted. Chromium at 390x800 reported zero foot snaps and spins across all eight Tivoli chapters, 11 Windrush routes and two Windrush films.
- [x] **Check movement in the other eight games.** At 390x800 in Chromium, the Bog Walk, Eventide and Hurricane Melissa autoplayers reached the end. Garvey, Kendal, Nanny Town, Port Royal and The Emperor’s Arrival ran their own animation checks. A frame-by-frame pose trace sampled feet, heads, torsos and root positions during these runs. No sustained foot spins remained in the scenes rerun after the fixes.
  - Garvey’s hall guests ease into their seats. Hurricane Melissa’s storm reaction and Port Royal’s camp and drill animations loop without the previous large jumps. Port Royal’s stepped check no longer sends its live clock backward.
  - Nanny Town’s foot corrections no longer pile up on slopes, and Phibba’s stride now matches her speed on the tested back trail. Kendal now leaves clip phase to the shared controller. The Emperor’s Arrival also applies its head-turn limit to the story cast, and its head check reported zero.
  - Eventide and Hurricane Melissa both reported `FOLLOW 0` on the walking routes with Gran and Mum. The position jumps from the scripted playthroughs did not recur on those routes.
- [x] **Fix the remaining motion findings.** The shared engine smooths fast ankle turns on flat ground and slopes. At 390x800 in Chromium, the full foot checks for Nanny Town, Kendal and Port Royal reported `FEET 0`, including Dawn’s run and Abba’s earthquake run. Tivoli and Windrush also reported `FEET 0` on repeat. Port Royal’s flashback crowd uses the shared turn limit and reported `HEADS 0`.
  - Nanny Town’s ridge cast changes stance sooner and Kendal’s Lloyd uses an available gesture. Nanny Town reported `ANIM 0`, and the check for Kendal’s road, station and crash steps reported `MOTION 0`.
  - The shared grip blends in the reach for the basket on Kendal’s road and applies one posture correction to the cup arm in The Emperor’s Arrival. The phone-sized frame trace found no arm snaps in those scenes.

## Characters clipping through scenery

- [x] **Check posed characters against nearby scenery in all ten games.** Ran the built-in place or seating audits and sampled posed hands, arms, legs and torsos in phone-sized Chromium during chapter replays and stepped animation checks. The pose pass measured solid boxes and cylinders, including tables, seats, posts and walls. Close checks on Exquemelin and two Garvey characters also compared the rendered skin and clothing vertices with the props. The sampled Bog Walk and Nanny Town poses showed no intersections in this pass.
- [x] **Port Royal.** Exquemelin’s writing pose has an open table and a separate stool. Moved the drill, a cheering spectator and nearby cargo for arm and foot clearance. Set the quartermaster’s paper and the counting-house coins on their surfaces. Kofi fills the bottom row before he puts crates on top.
- [x] **Marcus Garvey.** Gave the Harlem office typist room to work and the compositor room to reach. Set the papers on the desks and put the upright sheet in the typewriter roller. Moved Garvey forward from the hall table and limited seated guests to compact clips.
- [x] **Kendal.** Gave the crash-site sitters room for their shins in front of the log, and the coach passengers room from the side panel. Added the platform baggage and hill station steps to the walking obstructions.
- [x] **Hurricane Melissa.** Kept seated people on the pews when they react to the storm. Moved the food table, pot and drum away from the sitters and shifted their seats forward for hand clearance.
- [x] **Windrush.** Gave the domino players clearance from the tabletop and set their stools on the piazza. Adjusted Iris’s seat and widened the hallway gap. Her route uses the centre of the gap.
- [x] **Tivoli.** Moved the incursion actors away from the low walls and set the walking-chapter sitters on their benches at scene start. The phone-sized run found zero foot snaps or spins across the eight chapters.
- [x] **Eventide and The Emperor’s Arrival.** Moved the Golden Age Home cast clear of the raised foundations and a parade spectator clear of the edge he was waving over.

## Poses, props and Eventide routes

- [x] **Standing posture.** Relaxed the shoulders and arms in the shared quiet idles. Compared side views of Nanny Town’s `Idle` and `IdleM` against the reference.
- [x] **Nanny Town basket carriers.** They walk back and forth and keep the basket on their heads when they pause. Sampled both carrying clips in New Nanny Town and the ridge without a hidden basket.
- [x] **Airport crowd.** The Emperor’s Arrival starts its background crowd on approved idles and directs their attention toward the aircraft during the film. Explicit scene cues can still play `LookAround`.
- [x] **Carried items.** Windrush’s suitcase stays low in the lower-right corner at phone and desktop sizes. Kendal and The Emperor’s Arrival use the same first-person framing.
- [x] **Eventide.** Gran leads across the street and stops when the player pauses. The route check reported `FOLLOW 0`. The children go through the clear gap beside the rope. Gran stands clear of all three at the blanket pile.
- [x] **Eventide blankets.** Restored the broad, striped wrap. It rests on the shoulders of all three children and both women, covers their backs and arms, and stays open down the front. Their hands hang beside their thighs under the blanket. The idle and dialogue checks reported `BLANKETS 0` across 364 poses.

## Windrush scenery and indoor doors

[In-game screenshots](games/windrush-scene-review.webp)

- [x] Set the houses in both Jamaican yards on their foundations and fill the empty views beyond the yards, docks and Brixton streets.
- [x] Move the yard trees clear of the houses in 1948 and 1962. The yard audit checks the full crown and the building exterior, including the roof and veranda.
- [x] Keep the telephone and typewriter clear of the news cards in Garvey’s Harlem office. The gramophone also has clear space beside the letters on the side table. [Office desk screenshot](games/garvey-office-desk.webp)
- [x] Fit railings around the Windrush passenger deck and keep the ship, passengers and furniture on the same floor. The deck check passed with both ordinary and reduced motion.
- [x] Leave an empty chair between the two visitors at the advice centre. Preserve the eye and brow geometry when building Windrush's lighter character models.
- [x] Square the legs of the community centre's exhibition table and the Tilbury registration table. Rest their papers on the tabletop.
- [x] Close the advice centre, the Melissa church hall and both domestic shelters. Garvey's indoor doors close too. The three visitors to the Kingston meeting hall pass through while its doors are open and the doors close behind them.

## Faces on lightweight character models

- [x] Keep the face marker through Tivoli’s uniform export and rebuild the soldier and police models used in crowds.
- [x] Keep more detail around brows, eyes and mouths in the shared character packer. Protect the crown and hairline on joined crowd and phone models without adding a draw call.
- [x] Rebuild the affected models in Bog Walk, Eventide, Kendal, Hurricane Melissa, Tivoli, The Emperor’s Arrival and Windrush. The model regression test checks facial geometry and textured eyes in representative lightweight and phone copies.

## Not done yet (ask the owner first)

- [ ] **The main site menu** (`menu/index.html`) still uses its own fonts (Inter and Fraunces). The games now share one set of fonts. Ask the owner whether the menu should use them too.

## Sir Donald Sangster: 48 Days (`games/sangster/`, chapters 2 to 7 built 10 December 2026)

- [ ] The owner to listen to the chapter 2 to 7 voices (recorded 10 December 2026; only the Bustamante line has been heard).
- [x] Check the burial at George VI Memorial Park (now National Heroes Park) against photographs of April 1967 (10 December 2026: graveside built from the Gleaner and NLJ photos; see `docs/games/sangster.md`, "The burial").
- [ ] Sangster burial: owner to decide the bearers' tunics (Gleaner text says scarlet, the photo looks light, perhaps khaki).
- [ ] Sangster funeral: replace the hand cart with a real gun carriage.
- [x] Sangster: a seated typing clip for Miss Gayle's close-up: Mixamo "Typing", uploaded by the owner on 12 December 2026, in the library as `SitType` (`docs/games/sangster.md`, "The typewriter").
- [ ] Sound MISSING: children at play (`docs/games/sangster/sounds.md`). The Last Post was found and added to the kit on 10 December 2026.
- [ ] Run `tools/review/full-check.mjs` on every borrowed body in its Sangster clothes and clips (rule 15).

## Tacky's War, 1760 (`games/tacky/`, first build 3 December 2026)

Playable end to end (autoplayer reaches step 73; audit, held, layout and ambient all 0). Open, in order of value: (1) the owner to hear the voices (recorded 4 December 2026 through Cartesia, picks listed in `docs/games/tacky.md`) and the ten film scores; (2) real bodies to replace the Morant Bay stand-ins, and a wider crowd cast so faces do not repeat (`docs/games/tacky/looks.md`); (3) clothing research for enslaved people in 1760; (4) a person's read-through of every journal page and the Spring Path and valley scenes; (5) done: the game is on the menu since 4 December 2026. Decisions kept for the owner are listed in `docs/games/tacky.md`, "Build status". **Full handoff with open work in order: `docs/games/tacky/HANDOFF.md` (4 December 2026):** title walkers still pop out at the near end, full character sheets for twelve `tk_*` bodies (rule 15), script.md update for the shortened chapter 1, and the goal pill/banner fix in `engine/hud.js` for every game. Also seen in passing: `tests/story-voice.mjs` fails on `mr-brown/main.js` ("pass ...SV.look to createLookShot"), a game that came in from main, not this one.


## Shared build copies every shared model into every game (found 9 December 2026, Helsinki audit)
`tools/build.mjs` copies all of `shared/models/*.js` (cars, animals, props, ground and flora textures) into each game's `site/models/`, so a game ships files it never asks for: Gold in Helsinki has about 25 MB of unrequested files of 31 MB. Players never download them (nothing asks for them), so loading time is not affected; only the deployed size is. Fix once in the build, for every game: copy only the shared models a game's source or `shared-tex.json` names. Check with a full run (`?auto=1`) and a request log (see `docs/games/helsinki-1952.md`, "Performance and loading").

- [ ] **Listen to the new sound effects (9 December 2026).** The CC0 kit (`shared/sfx/`) was chosen and wired by numbers, not by ear. On a phone and a desktop, play a chapter in Port Royal, Kemps Hill, Eventide, Tivoli, Kendal and Xaymaca with sound on. Check: footsteps of other people are soft and not busy, doors and pick-ups are not too loud, the dog and the rotor sit under the story, the oar dips and the water-vessel dip sound right, and the steam whistle and bells suit Kendal and Bog Walk. Tune `TRIM` and each name's `vol` in `tools/audio/sfx-kit.json`. Next clips to find (CC0): drum, gull, wind, fire, a modern rifle for Tivoli, a train clatter, a deep church bell. See `docs/reviews/sfx-audit-20261209.md`.
- [ ] **Sound still to do (9 December 2026).** The kit now has recorded aircraft engines (Star Ariel's Tudor in the flight and search films, Air Jamaica's jets), rifles and a pistol for Tivoli, hurricane wind and debris for Melissa, crowd, wind and sea beds under every game, and needle drop, crackle and press machines for Wax and Bass (all CC0 "Gold Tape" recordings, `docs/AUDIO.md`). Still open: **nobody has listened to any of it** (levels come from loudness numbers and a probe that logs which clip plays); the Tudor and the DC-8 use stand-in recordings of other piston and jet aircraft; the parked Tudor and its engine look are silent; the jet start and landing clips are recordings of an F-80 and a B-47, not DC-8s; the `wagon` cue is placed nowhere because no film shows a moving cart; a deep church bell and rail clatter; hoof falls in a running scene (engine/beasts.js) were written and built but not heard or seen in a probe. Unused sources worth trying next: the same tapes have B-29 and DC-4 starts, landings and taxiing, a rockslide, a harbour, children cheering, a courtroom crowd.
- [ ] **Sound sheets: act on them (10 December 2026).** Every game has `docs/games/<game>/sounds.md` and the roll-up `docs/reviews/sound-sheets-20261210.md` lists each game's NOT WIRED and MISSING sounds, six engine fixes that help many games at once (look sounds that ignore the kit, background walkers' footsteps, the never-driven cricket bed, a `jet` cue, silent fires), the sounds the kit still lacks, and the decisions that are the owner's. Nothing in them has been built or listened to. The engine fixes are done (10 December 2026). Next: the NOT WIRED rows game by game (the new clips, such as train brake and rail clatter for Kendal, radio and Morse for Star Ariel and Eventide, birds, hens and a rooster for the yards, a bus and a bulldozer for Selassie and Tivoli, are in the kit with cue words but not placed yet), and a real Nyabinghi recording (Selassie's drumming is a code-made stand-in).

## Sound: after the wiring pass (10 December 2026)
- Listen to everything on a phone and a desktop: nothing has been heard, only measured (`node tools/audio/balance-audit.mjs`).
- Use `bedLoopAt` (engine/audio.js) for the Tacky hills stream, the Kemps Hill and Golden Table rivers and any placed fire: each needs its coordinates.
- Melissa and Windrush doors now open by themselves (`autoDoor`); not yet seen in a screenshot from inside the rooms, only unit-tested (`tests/door-auto.mjs`). Decide which of the other ~50 `makeDoor` doors have a room behind them.
- Port Royal's Kofi and Melissa's walkers now have footsteps through `walkerSteps` (not heard in a run: the autoplayer stays away from them). Nanny's horn needs a real abeng with permission.
- Soundsystem chapters 5 and 7 were built but not played through by the autoplayer.

