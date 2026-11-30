# Xaymaca, 1503: length cuts applied, 30 November 2026

Applied from `xaymaca.md`: every first-tier ("sure") row. Only whole lines were deleted. Nothing was reworded. Files touched: `games/xaymaca/src/content.js` and `games/xaymaca/src/steps.js`. No engine, voice or index file was touched. The report names no "biggest win" that needs a code change for this game, so the first tier is the whole job.

## Result

- First-tier rows in the report: 27. Applied: 27. Skipped: 0.
- Seconds saved, adding the per-row figures: **83.6 s** (1.4 min). The report's own total was 83.5 s (rounding).
- Film run time is unchanged: the films keep their length, only captions were deleted.

## How the cuts were done

- Talk lines: the whole `L(...)` entry was removed (including its voice file path where it had one: `grandmother-03`, `cousin-06`, `cacique-01` and `grandmother-farewell-01` are now unused). Every conversation keeps at least 3 lines (stage 12 and 15 have 3).
- Look lines: the line numbers in the report count the `say` text as line 1. For the sign look, lines 1 and 2 were the `say` text and the first entry of `lines`, so the `say` key and that entry were removed.
- Film captions: the `[t, "text", clip]` entry was removed. The film still runs its full `duration`. The caption clips (for example `arrival-01`, `full-moon-17`) are now unused.
- Kept untouched, by the owner's rules: the sacred-object lines of the zemi look, all Columbus words through the interpreter at stage 50 (lines 2 to 4), both "imagined" Mendez Spanish pairs, the cacique's line from Ferdinand ("One of them eats as much as twenty of us."), Miss Sharon's honest account at stage 73 lines 1 to 5, the "fictional" statement on the opening card and the crossing film's "Diego Méndez later wrote..." and "Did Cousin reach it?" captions.
- No line removed carries an unlock or journal flag.

### Applied rows (27)

| where | exact text deleted | secs |
|---|---|---|
| games/xaymaca/src/content.js:145 (film arrival caption 1 (t=0)) | Maima, on the hill above the bay. June 1503. | 3.5 |
| games/xaymaca/src/content.js:145 (film arrival caption 2 (t=6)) | Something is coming around the point. | 2.3 |
| games/xaymaca/src/content.js:145 (film arrival caption 4 (t=17)) | They sit low in the water. They are sinking. | 3.5 |
| games/xaymaca/src/content.js:38 (talk 10 gran line 4) | Grandmother: They will need food. Everyone needs food. | 2.7 |
| games/xaymaca/src/content.js:39 (talk 12 cousin line 3) | Cousin: They ran the ships onto the sand. On purpose. | 3.5 |
| games/xaymaca/src/content.js:40 (talk 15 cousin line 1) | Cousin: They are building roofs on their ships. Like houses! | 3.5 |
| games/xaymaca/src/steps.js:78 (look lookout line 3) | The ships sit in the water, side by side. | 3.5 |
| games/xaymaca/src/steps.js:77 (look buren line 4) | One side is golden. Now the other. | 2.7 |
| games/xaymaca/src/content.js:42 (talk 20 cousin line 1) | Cousin: The strangers stay on their ships. They do not come ashore. | 4.2 |
| games/xaymaca/src/content.js:156 (film trade caption 2 (t=5)) | Out to the ships, with the bread. | 2.7 |
| games/xaymaca/src/steps.js:79 (look bell line 2) | The sailors gave it for the big basket of bread. | 3.8 |
| games/xaymaca/src/steps.js:79 (look bell line 4) | Cousin also got red and yellow glass beads. | 3.1 |
| games/xaymaca/src/content.js:44 (talk 26 mendez line 6) | The interpreter: I will tell him your words. | 2.3 |
| games/xaymaca/src/content.js:48 (talk 33 cousin line 4) | Cousin: When the moon is round, think of me paddling. | 3.5 |
| games/xaymaca/src/content.js:180 (film crossing caption 2 (t=6)) | So hot. The water is gone too soon. | 3.1 |
| games/xaymaca/src/content.js:50 (talk 42 gran line 2) | Grandmother: They took ten canoes. Canoes our people made. | 3.1 |
| games/xaymaca/src/content.js:51 (talk 44 cacique line 1) | The cacique: The strangers eat and eat. Their bellies have no bottom. | 3.8 |
| games/xaymaca/src/content.js:54 (talk 50 interp line 1) | The interpreter: The Admiral called your leaders today. I spoke his words. | 3.8 |
| games/xaymaca/src/content.js:203 (film moon caption 1 (t=0)) | The night of 29 February 1504. | 2.3 |
| games/xaymaca/src/content.js:203 (film moon caption 4 (t=17)) | The shadow grows. | 1.2 |
| games/xaymaca/src/content.js:59 (talk 60 gran line 5) | Grandmother: Now look. Another ship has come into the bay. | 3.5 |
| games/xaymaca/src/content.js:224 (film leave caption 1 (t=0)) | 28 June 1504. | 1.2 |
| games/xaymaca/src/content.js:60 (talk 64 gran line 1) | Grandmother: They are gone. All of them. | 2.3 |
| games/xaymaca/src/content.js:62 (talk 70 guide line 1) | Miss Sharon: Welcome to Seville Heritage Park, St Ann's Bay. | 3.1 |
| games/xaymaca/src/steps.js:82 (look sign line 1) | The Legacy of the Taino. You read the big panel. | 3.8 |
| games/xaymaca/src/steps.js:82 (look sign line 2) | It says the Taino left their mark on Jamaica today. | 3.8 |
| games/xaymaca/src/content.js:63 (talk 73 guide line 6) | Miss Sharon: And every time you eat bammy, you eat their bread. | 3.8 |

## Checks

- Build: `node tools/build.mjs xaymaca --dev` built without errors.
- `npm test`: 359 pass, 0 fail. Content lint: 0 findings for xaymaca.
- Scripted playthrough, `?auto=1` (Chromium, software GL, 230 s): reached `AUTO END 75`, no page errors, no console errors, `FLOW 0`, layout checks 0.
- The playthrough skips film and look animations and speech, so I did not watch the films with fewer captions by eye. "Maima... June 1503" no longer opens the arrival film (first caption now at 11 s), and the moon film and the leave film start on their second caption.

## Notes for the owner

- The bell look now has one spoken line, "Nobody here has heard a sound like it." (after the "Ting-ting-ting!" line). The two cut lines were said by the trade film just before.
- Stage 64 (Grandmother) now opens with the player's line "Cousin did not come back.", right after the leave film's "Every stranger is on board."; stage 15 (Cousin) opens with "So they are staying.". Read both once in the game.
- Unused voice clips are left in place.

---

## Round 2 (30 November 2026): the rest of the report

The owner said to do the rest and that new voice clips will be recorded where needed. Applied here: all 22 second-tier rows (75.0 s), including the final card's line 3, and film retiming where a film was plain data or every clock constant could be shifted. Files touched: `games/xaymaca/src/content.js`, `games/xaymaca/src/steps.js` and `games/xaymaca/src/places.js` (one new constant for the arrival film). Whole lines, captions and quiz questions were deleted; nothing was reworded. No engine, voice or index file was touched.

### 1. Changed card (needs one new clip)

The card is read as one clip: the title, a full stop, then the paragraphs joined by a space. Line 3 was deleted whole. Nothing was reworded; the three remaining paragraphs make sense together.

**Card `end` (the final card), final text:**

- Title: `Xaymaca`
- Paragraph 1: `For a year, the people of Maima fed the strangers on those ships.`
- Paragraph 2: `The written accounts we have come from the Spanish.`
- Paragraph 3: `Every time we eat bammy, we taste something the Taíno passed down.`

Read aloud as: "Xaymaca. For a year, the people of Maima fed the strangers on those ships. The written accounts we have come from the Spanish. Every time we eat bammy, we taste something the Taíno passed down."

Deleted: `Here in Jamaica, part of the story is still with us.` (4.2 s).

No other card was changed.

### 2. Second-tier rows applied (22 rows, 75.0 s)

| where | exact text deleted | secs |
|---|---|---|
| content.js talk 10 gran line 5 | Grandmother: Come. Turn the bread for me first. (`voices/grandmother-04.mp3` now unused) | 2.7 |
| content.js talk 12 cousin line 4 | Cousin: Go and look from the rock. You can see them working. | 4.2 |
| steps.js look `lookout` line 1 (the `say` key) | Far below, men are busy on the ships. | 3.1 |
| steps.js look `zemi` line 2 | It is carved from very hard, dark wood. (the lines that give the zemi's meaning, "Its eyes and teeth are made of shell.", "The Taino believed a zemi held a spirit." and "Grandmother keeps it safe while the strangers are here.", are untouched) | 3.1 |
| content.js talk 20 cousin line 5 | Cousin: Bring the basket of bread to the canoe. | 3.1 |
| content.js talk 25 interp line 1 | The interpreter: Do not be afraid. I speak your words. | 3.1 |
| content.js talk 26 mendez line 9 | Diego Mendez: Pagaré bien a los remeros. | 1.9 |
| content.js talk 26 mendez line 10 | The interpreter: He will pay the paddlers well. | 2.3 |
| content.js talk 30 gran line 5 | Grandmother: Take him his calabash of water. Fill it at the stream. | 4.2 |
| content.js talk 33 cousin line 1 | Cousin: Water and cassava. Now I have all I need. (`voices/cousin-04.mp3` now unused) | 3.5 |
| content.js film `depart` caption 1 (t=0) | Six Spaniards and ten paddlers in each. | 2.7 |
| content.js talk 42 gran line 3 | You: Where are they going? | 1.5 |
| content.js talk 42 gran line 4 | Grandmother: East, where Cousin went. To cross the sea. | 3.1 |
| content.js talk 45 runner line 1 | A runner: I ran from the east. Two days without stopping. | 3.5 |
| content.js talk 52 gran line 5 | Grandmother: Come. It is rising. | 1.5 |
| content.js talk 55 gran line 1 | Grandmother: You see? It came back, as I said. | 3.1 |
| content.js film `moon` caption (t=29) | People run down the path with food. | 2.7 |
| content.js talk 60 gran line 4 | Grandmother: We did not take a side. It was their quarrel. | 3.8 |
| content.js film `leave` caption (t=23) | The bay is quiet again. | 1.9 |
| content.js card `end` line 3 | Here in Jamaica, part of the story is still with us. | 4.2 |
| content.js quiz 2 | What did the Taino trade for glass beads? (Gold / Cassava bread / Horses) Why: Two or three beads bought a cake of cassava bread. | 8.5 |
| content.js quiz 3 | How many Taino paddlers went in each canoe? (Two / Ten / Fifty) Why: Ten paddlers and six Spaniards in each canoe. | 7.3 |

Conversations after the cuts (none is empty): stage 10 has 3 lines, 12 has 2, 20 has 4, 25 has 5, 26 has 7 (the first and second Spanish pairs, imagined, are kept), 30 has 4, 33 has 2, 42 has 2, 45 has 6, 52 has 4, 55 has 3, 60 has 3. The Columbus words through the interpreter at stage 50, the cacique's real line, Miss Sharon's account at stage 73 and the sacred-object lines were not touched.

Quiz: the engine plays only the first four questions (`QUIZ_MAX = 4`) and this quiz had five. With questions 2 and 3 cut, the never-played fifth ("What Jamaican food comes from Taino cassava bread?", the bammy question) would have moved into play, and the repo test `every character line has a recording` fails for it because it has no clips. So it was removed too, and the quiz is now two questions: why the ships were run onto the sand, and why the moon turned red. No new quiz clip is needed (the "You got all 2" lines already exist). To get a three-question quiz again, record the bammy question (its question line and "Bammy is cassava bread, as the Taino made it.") and put it back as the last item.

### 3. Films retimed

Checked with `?shot=film` poses (arrival at 0.5 s and 4 s); no page errors. Moved captions keep their existing clip names, so **no clip needs recording**.

| film | old | new | what moved |
|---|---|---|---|
| `arrival` (Two ships) | 35 s | **28 s** | The film now starts 7 s into the old sailing (`ARRIVE_SKIP = 7` in `places.js`, the way the depart film's `DEPART_SKIP` works), so the first caption comes at 4 s instead of 11 s. Every old time ≥ 7 s was moved 7 s earlier. Captions 11, 23, 29 became 4, 16, 22 (clips `arrival-02`, `arrival-03`, `full-arrival-29`). The first shot is the old camera pose at 7 s (position 1.7, 1.9, -8.9; look -53.3, -34.0, -238; lens 26); old shots 10, 20, 28, 35 became 3, 13, 21, 28; lens keys 10, 20, 28, 33 became 3, 13, 21, 26. Sounds: gull 8 to 1, creak 28 to 21. The ships' clock constants (come in from 4 s to 28.5 s, keels take the sand at 25 s to 28.8 s) are unchanged: the function adds `ARRIVE_SKIP` to the film time and then reads them as before. The ships are in view from the first frame. |
| `leave` (The ships sail) | 29 s | **26 s** | Caption (t=23) cut. The last shot and lens key moved from 29 to 26 and the duration with them. The ship's sailing (`k = sm((t - 5.5) / 22)`) is not touched and has reached 99% by 26 s. The first caption is still at 5 s. |

Film picture time is **10 s shorter in all**.

Not retimed, and why:

- `moon` (The red moon): the caption (t=29) is cut, which leaves 23 s to 36 s with no caption while the camera cuts to the crowd. The moon's rise (`t / 20`), its colour (`t < 22`, `t - 34`) and the crowd's movements (`moonCrowd(t)`) are clock constants, and the 18 shots are timed to them. Not a clean data edit; left.
- `depart` (The canoes set off): the first caption is now at 5 s. The launch timeline is driven by clock constants (8, 8.2, 11, 20 s) plus `DEPART_SKIP`, and the shot cuts at 4 and 9 s are timed to them. The owner changed this film earlier today; left.
- `trade`, `crossing`, `mutiny`: no second-tier caption cut, nothing to close.

Not done to the score: `scores/score-arrival.mp3` and `score-leave.mp3` are the old lengths and now stop where the film ends. `python3 tools/audio/make-score.py xaymaca arrival leave` makes them again (not run: it writes under `site/`).

### 4. Checks

- Build: `node tools/build.mjs xaymaca --dev` built without errors.
- `npm test`: 358 pass, 1 fail. The one failure is `nanny: every character line has a recording` (a Nanny Town line, `SAY.n7`), from another game being edited in the same tree; Xaymaca's own line check passes (after the quiz change above) and its content lint has 0 findings.
- Scripted playthrough, `?auto=1` (Chromium, software GL): reached `AUTO END 75`, no page errors, no console errors, `FLOW 0`, no STALL. The autoplayer skips film and look animations and speech, so the retimed arrival film was looked at by pose (0.5 s: the ships in view at the right of the bay), not played in real time or heard.

### 5. Notes for the owner

- Talk 12 now ends on the player's line "From up here. They look tired, like their ships." and talk 33 opens on "Come back soon." Both lean on what the player has just done. Read them once in the game.
- The unused voice clips are left in place: `grandmother-04`, `cousin-04` and the cut captions' clips.
