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
