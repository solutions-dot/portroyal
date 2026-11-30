# The Shark Papers: length cuts applied, 30 November 2026

Applied from `shark-papers.md`: every first-tier ("sure") row. Only whole lines were deleted. Nothing was reworded. Files touched: `games/shark-papers/src/content.js` and `games/shark-papers/src/steps.js`. No engine, voice or index file was touched. The report names no "biggest win" that needs a code change for this game, so the first tier is the whole job.

## Result

- First-tier rows in the report: 24. Applied: 24. Skipped: 0.
- Seconds saved, adding the per-row figures: **73.1 s** (1.2 min). The report's own total was 72.7 s (rounding).
- Film run time is unchanged: the five films keep their length, only captions were deleted.

## How the cuts were done

- Talk lines: the whole `L(...)` entry was removed. Every conversation keeps at least 2 lines (stage 20 with Mr Cato is the shortest, 2 lines).
- Look lines: the line numbers in the report count the `say` text as line 1, so "line 3" is the second entry of `lines`. Removed from `lines`.
- Film captions: the `[t, "text"]` entry was removed. The film still runs its full `duration`.
- No line removed carries an unlock or journal flag. No real words were removed: the Fitton and Wylie quotations at stage 27, the jaws note and the Schultz letter are untouched. The invented line "Her papers are drying on the hatch, sir." was the only line cut at stage 27.

### Applied rows (24)

| where | exact text deleted | secs |
|---|---|---|
| games/shark-papers/src/content.js:81 (film dawn caption 1 (t=0)) | Dawn, off Jacmel, August 1799. | 1.9 |
| games/shark-papers/src/content.js:81 (film dawn caption 3 (t=12.5)) | Far off, something floats on the sea. | 2.7 |
| games/shark-papers/src/content.js:25 (talk 10 cato line 1) | Mr Cato: Morning, Jem. Not a breath of wind today. | 3.1 |
| games/shark-papers/src/content.js:25 (talk 10 cato line 3) | Mr Cato: A dead bullock is floating out there. | 2.7 |
| games/shark-papers/src/steps.js:63 (look bell line 3) | It is early morning. Breakfast is not far off. | 3.5 |
| games/shark-papers/src/content.js:26 (talk 13 fitton line 1) | Mr Fitton: Mr Wylie of the Sparrow is coming to breakfast. | 3.5 |
| games/shark-papers/src/steps.js:64 (look sparrow line 3) | She is 123 tons and about 66 feet long. | 3.5 |
| games/shark-papers/src/content.js:91 (film catch caption 1 (t=0)) | Mr Fitton waits at the stern. The pork is on the hook. | 4.6 |
| games/shark-papers/src/content.js:91 (film catch caption 2 (t=5)) | The line goes tight! | 1.5 |
| games/shark-papers/src/content.js:27 (talk 20 cato line 1) | Mr Cato: There he lies. The biggest shark I ever saw. | 3.5 |
| games/shark-papers/src/content.js:27 (talk 20 cato line 2) | You: Why did the men open him? | 2.3 |
| games/shark-papers/src/content.js:27 (talk 20 cato line 3) | Mr Cato: To get the pork back. Good pork, that. | 3.1 |
| games/shark-papers/src/content.js:28 (talk 22 fitton line 1) | Mr Fitton: A bundle of papers, tied round with string. | 3.1 |
| games/shark-papers/src/steps.js:66 (look bundle line 3) | Who throws papers into the sea? | 2.3 |
| games/shark-papers/src/content.js:30 (talk 27 fitton line 3) | You: Her papers are drying on the hatch, sir. | 3.1 |
| games/shark-papers/src/content.js:103 (film alongside caption 2 (t=5)) | Not a breath of wind. The sea is flat. | 3.5 |
| games/shark-papers/src/content.js:103 (film alongside caption 6 (t=24)) | Breakfast waits below. The papers dry in the sun. | 3.5 |
| games/shark-papers/src/content.js:33 (talk 35 fitton line 1) | Mr Fitton: There you are, Jem. You have seen the Nancy? | 3.5 |
| games/shark-papers/src/content.js:33 (talk 35 fitton line 2) | You: Yes, sir. Her hatch is sealed. | 2.3 |
| games/shark-papers/src/content.js:115 (film verdict caption 1 (t=0)) | The Court of Vice-Admiralty, Kingston. November 1799. | 2.7 |
| games/shark-papers/src/content.js:115 (film verdict caption 2 (t=5.7)) | Both sets of papers lie on the green table. | 3.5 |
| games/shark-papers/src/content.js:115 (film verdict caption 3 (t=10.5)) | The papers from the shark tell the truth. | 3.1 |
| games/shark-papers/src/content.js:35 (talk 46 fitton line 1) | Mr Fitton: The court has decided. She is a lawful prize. | 3.5 |
| games/shark-papers/src/content.js:35 (talk 46 fitton line 7) | Mr Fitton: Well done, Jem. You dried those papers well. | 3.1 |

## Checks

- Build: `node tools/build.mjs shark-papers --dev` built without errors.
- `npm test`: 359 pass, 0 fail. Content lint: 0 findings for shark-papers.
- Scripted playthrough, `?auto=1` (Chromium, software GL, 133 s): reached `AUTO END 48`, no page errors, no console errors, `FLOW 0`, layout checks 0.
- The playthrough skips film and look animations and speech, so I did not watch the films with fewer captions by eye. The first caption of "Dawn off Jacmel" now appears at 6 s, of "The catch" at 7.5 s and of "The court decides" at 16 s, so those films open with a few seconds of picture and sound only.

## Notes for the owner

- Mr Cato's stage 20 talk is now two lines ("But they found something else in there." and "Go and look, Jem."), and Mr Fitton's stage 46 talk now opens on the player's line "Because of our shark.". Both lean on the film that plays just before. Read them once in the game.
- Unused voice clips are left in place.

---

## Round 2 (30 November 2026): the rest of the report

The owner said to do the rest and that new voice clips will be recorded where needed. Applied here: the second-tier rows (all but two, see 3) and film retiming where the film is plain data or every clock constant could be shifted. Files touched: `games/shark-papers/src/content.js`, `games/shark-papers/src/steps.js` and `games/shark-papers/src/places.js` (one clock constant). Whole lines or captions were deleted; nothing was reworded. This game has no card edits, so **no card clip needs recording**. No engine, voice or index file was touched.

### 1. Second-tier rows applied (19 of the 21 rows, 61.3 s)

| where | exact text deleted | secs |
|---|---|---|
| content.js talk 10 cato line 5 | Mr Cato: Now, to work. Go and ring the ship's bell. | 3.5 |
| content.js talk 13 fitton line 5 | Mr Fitton: Take my glass first. Look at the Sparrow. | 3.1 |
| content.js talk 22 fitton line 6 | Mr Fitton: The men are laying them out to dry. | 3.1 |
| content.js talk 22 fitton line 7 | Mr Fitton: Take the letter to the hatch, Jem. | 2.7 |
| content.js talk 27 fitton line 9 | You: He does not believe us! | 1.9 |
| content.js talk 27 fitton line 10 | Mr Fitton: He will, Jem. The court will read them. | 3.1 |
| content.js talk 30 ben line 1 | Ben: Mind the rope, young one. You off the Ferret? | 3.5 |
| content.js talk 30 ben line 2 | You: Yes. I am Jem. Do you work on the ships? | 3.8 |
| content.js talk 30 ben line 6 | You: What is that great ship out there? | 2.7 |
| content.js talk 30 ben line 7 | Ben: The guard ship. Go to the edge and look. | 3.5 |
| content.js talk 35 fitton line 5 | Mr Fitton: A boat waits at the steps. Carry my box down. | 3.8 |
| content.js talk 40 clerk line 4 | The clerk: Her master swore she is American and neutral. | 3.1 |
| content.js talk 40 clerk line 5 | The clerk: Bring the shark's papers to the table. | 2.7 |
| content.js talk 40 clerk line 6 | The clerk: Then read both sets. | 1.5 |
| content.js film `dawn` caption 2 (t=6) | The schooner Ferret lies still. Her sails hang empty. | 3.5 |
| content.js film `alongside` caption 5 (t=18) | Mr Wylie's men row on and on. | 2.7 |
| content.js film `verdict` caption 4 (t=16) | The clerk reads out what the court has decided. | 3.5 |
| steps.js look `abergavenny` line 1 (the `say` key) | Up her halyard runs a hoist of flags. | 3.1 |
| content.js quiz 4 | Where did the court sit? (Spanish Town / Kingston / Port Royal) Why: The Court of Vice-Admiralty sat in Kingston. | 6.5 |

Conversations after the cuts (none is empty): stage 10 has 2 lines, 13 has 4, 22 has 5, 27 has 7 (the real words of Fitton and Wylie, ending on Wylie's "Breakfast, ho!"), 30 has 3, 35 has 2, 40 has 3. The Fitton and Wylie quotations at stage 27, the jaws note and the Schultz letter were not touched.

### 2. Quiz: what changed and why only one question went

The engine plays only the first four questions (`QUIZ_MAX = 4`). The quiz had five. Cutting any question would bring the unplayed fifth ("Where are the papers today?") into play, and the repo test `every character line has a recording` then fails because that question has no clips. So: question 4 (Kingston, as the report proposed) is cut, and question 5, which was never played, is removed so it does not take its place. The quiz is now three questions: the beef and pork one, where the Nancy's real papers were found, and what the papers showed. No new clip is needed (the "You got all 3" lines already exist).

### 3. Second-tier rows skipped

| row | why |
|---|---|
| film `verdict` caption 6 (t=26) "The judge sits over the court. His name is not known." (4.2 s) | It is the film's own honest label for the unnamed, wordless judge on the bench, and `docs/games/shark-papers.md` records it by name. Treated like a fictional statement (the report marks it "carries a required statement"). The journal also says it; the owner can cut it if the journal page is enough. |
| quiz 1, "What did the biggest shark take from the hook?" (8.8 s) | Cutting it as well would bring the never-recorded question 5 into play (see 2). Kept. Cut it with "record the papers-today question" if the owner wants a two-question quiz. |

### 4. Films retimed

Checked with `?shot=film` poses (dawn at 0.5 s and 10 s, verdict at 4 s); no page errors. Moved captions keep their old clip as the third field, so **no clip needs recording**.

| film | old | new | what moved |
|---|---|---|---|
| `dawn` (Dawn off Jacmel) | 34 s | **26.5 s** | Caption 2 (t=6) cut; round 1 had cut t=0 and t=12.5. The picture before the first caption fell from 17 s to 9.5 s. Time 0 to 13 was squeezed to 0 to 5.5 (shots 7 to 3, 13 to 5.5); after 13 everything moved 7.5 s earlier. Captions 17, 23, 29 became 9.5, 15.5, 21.5 (clips `dawn-17`, `dawn-23`, `dawn-29`). Shots 18, 21.5, 25, 28.5, 31, 34 became 10.5, 14, 17.5, 21, 23.5, 26.5. Lens keys 7, 13, 18, 21.5, 24, 25, 28.5, 31, 34 became 3, 5.5, 10.5, 14, 16.5, 17.5, 21, 23.5, 26.5. Acts (Fitton points) 28.5 to 21 and 31.5 to 24. Sounds: creak 3 to 1.3, gull 9 to 3.8, splash 16 to 8.5, gull 21 to 13.5, creak 27 to 19.5. In `places.js` the one clock constant, Fitton turning to the Sparrow, moved from t 27.5 to t 20. |
| `verdict` (The court decides) | 40 s | **26 s** | Caption 4 (t=16) cut; round 1 had cut t=0, 5.7 and 10.5. The picture before the first caption fell from 21 s to 6 s. Captions 21, 26, 30.1, 34 became 6, 11, 15.1, 19 (clips `verdict-21`, `verdict-26`, `verdict-30`, `verdict-34`). Shots 0, 6, 11, 15.5, 21, 25, 30.5, 38 became 0, 2, 3.5, 5, 6, 10, 15.5, 24, with the lens keys moved to match. Acts: clerk reads 16.5 to 5.5, Fitton nods 21.5 to 6.5, clerk idles 24 to 9. Sounds: bell 0.4, page 11 to 3.5, begin 21.5 to 6.5, page 30 to 15. The place has no clock constants (it only holds the clerk and Fitton still). |

Film picture time is **21.5 s shorter in all**. The jaws caption was 34 s into a 40 s film and is now 19 s into a 26 s film, with the same 7 s of tail.

Not retimed, and why:

- `catch` (The catch, first caption at 7.5 s): the place drives the shark, the hauling hands, the ropes and the block by about ten clock constants (5.5, 18, 19.5, 20.5, 20.6 s), tied to the shot cuts. Not a clean data edit, so left as it was.
- `alongside` (A boat in the calm): the boat's row (`t / 24`), the last strokes (`t - 24`) and the crew (`t < 29`) are clock constants, and the camera follows it. Caption 5 (t=18) is cut, which leaves a silent stretch between 12.5 s and 29 s of rowing. Left as it was.

Not done to the score: `scores/score-dawn.mp3` and `score-verdict.mp3` are the old lengths and now stop where the film ends. `python3 tools/audio/make-score.py shark-papers dawn verdict` makes them again (not run: it writes under `site/`).

### 5. Checks

- Build: `node tools/build.mjs shark-papers --dev` built without errors.
- `npm test`: 358 pass, 1 fail. The one failure is `nanny: every character line has a recording` (a Nanny Town line, `SAY.n7`), from another game being edited in the same tree; Shark Papers' own line check passes (after the quiz change in 2) and its content lint has 0 findings.
- Scripted playthrough, `?auto=1` (Chromium, software GL): reached `AUTO END 48`, no page errors, no console errors, `FLOW 0`, no STALL. The autoplayer skips film and look animations and speech, so the retimed films were looked at by pose, not played in real time or heard.

### 6. Notes for the owner

- Ben's first line is now "I load them. A man says he owns me." The greeting that gave "them" a meaning ("Do you work on the ships?") was a second-tier cut. It reads acceptably on the quay but is worth one look; restore the two lines if it feels abrupt.
- Mr Cato (stage 10) and Mr Fitton (stage 35) now have two lines each. The goals still say to ring the bell, look through the glass and carry the box.
