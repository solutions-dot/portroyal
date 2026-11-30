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
