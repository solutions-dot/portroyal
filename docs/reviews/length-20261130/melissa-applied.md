# Hurricane Melissa: cuts applied (30 November 2026)

Applied from `melissa.md`. Only `games/melissa/src/content.js` and `games/melissa/src/main.js` were changed. Nothing was reworded; only whole lines, one caption, two cards and one quiz question were deleted. The unlock lines and the "Who you are" and "No real person speaks" statements were not touched.

## Deleted talk lines (content.js, `TALK`)

| Row | Talk | Exact text deleted | s |
|---|---|---|---|
| 1 | papa51 | We must get ready, and quickly. | 2.3 |
| 2 | mama51 | Keep calm, and help your father. | 2.3 |
| 3 | ivy | Hattie! Bring everyone here. | 1.5 |
| 4 | papaR51 | Everyone is safe. Thank God. | 1.9 |
| 5 | mama | Pearl, did you hear your father? and the answer You: Yes, Mama. A hurricane. | 2.3 |
| 6 | delroy | I hope the mangoes will be okay. | 2.7 |
| 7 | clifford | My house is block. It is stronger than a board house. | 4.2 |
| 8 | dadR2 | Everyone is safe. Thank God. | 1.9 |
| 9 | dadR2 | Gilbert was a very big storm. People will remember it for ever. and You: I will remember it too. | 3.8 |
| 10 | pearl | Good morning, love. Have you heard the news? and You: No, Mum. What news? | 3.5 |
| 11 | pearl | The radio says a hurricane warning is on. | 3.1 |
| 12 | pastor | Welcome. There is room for everyone. | 2.3 |
| 13 | simone | Tell me if you feel sick or hurt. Do not wait. | 4.2 |
| 14 | pearlH2 | Thank God. We are all together. | 2.3 |
| 15 | pearlH2 | The wind is quieter now. | 1.9 |
| 16 | pearlA | The wind has gone, and the sun is out. | 3.5 |
| 17 | hyacinthA | Ah, child! I am glad to see you. | 3.1 |
| 18 | raymondA | Good morning, neighbour. The sun is up, and there is work. | 4.2 |
| 19 | teacher | Welcome to Ready Day at Breadnut Corner. | 2.7 |
| 20 | student | Miss says Gilbert and Melissa were both huge storms. | 3.5 |
| 21 | student | Well said. Thank you for remembering. | 2.3 |

That is 24 entries (21 character lines and 3 player lines), so 24 fewer taps. Two talks are now one line each (Dad after the 1988 storm, and Mum after the hall storm); a one-line talk ends the same way and finishes the goal as before. The `LATER` revisit lists were not touched.

## Deleted caption, cards and quiz question (main.js and content.js)

| Row | What | s |
|---|---|---|
| 22 | `say('Tuesday afternoon. The wind has gone.', 4200)` at the start of `afterFilm` (the camera move after it stays) | 2.3 |
| 24 | The card "A good kit" (both paragraphs). `unlock('kit')` stays and the storms quiz now follows the kit quiz at once | 12.3 |
| 25 | The card "Jamaica's storms" (both paragraphs). `unlock('storms')` stays and the game goes straight to stage 73 | 9.2 |
| 26 | Third storms quiz question: Melissa came ashore in Westmoreland. A storm in 1780 destroyed a town there too. (Which town was it? Savanna-la-Mar). The storms quiz is now two questions | 10.4 |

## Skipped, and why

- Row 23 (the "Rain pours in through the open roof!" caption in the 1951 and 1988 storm nights). It needs a kind-dependent change to the timed `stormRun` sequence (the `say` and its 4.4 s `wait`, only for two of the three nights), which is film timing, not a plain delete. Left as it was. It would save about 8.8 s of silent screen time.
- The Ready Plan card (28 s): the owner's decision, as instructed.
- The bigger Gilbert-night trim, chapter end cards and the End card: not proposed by the report as plain cuts.
- The one fact lost: "245 years apart" (row 26). 1780 and 2025 are both still on the journal page "Storms before Gilbert".

## Checks

- `node tools/build.mjs melissa --dev`: builds.
- `npm test`: 359 pass, 0 fail.
- Playthrough `?auto=1` from chapter 1: see the end of this file.

## Total

About 93.7 s of voiced speech saved (59.5 s of character lines, 2.3 s caption, 31.9 s of two cards and one quiz question), of about 545 s. That is the report's 94 s minus nothing; only row 23 (silent screen time) was skipped.

## Playthrough result

`http://localhost:8765/games/melissa/site/index.html?auto=1` (headless Chrome, 390x800): all seven chapters done (stage 74, "The End" card) and the log ends `ALLDONE`, in 80 s. The storms quiz and the chapter 7 flow still go from the kit quiz to the storms quiz to Andre's talk with no stall. No script errors. The only console errors were two "404 File not found" for resources the page asks for on every load (`/favicon.ico` returns 404 on the server).

# Round 2 (30 November 2026)

Applied from `melissa.md`, the rest of what round 1 skipped. Files changed: `games/melissa/src/content.js` and `games/melissa/src/main.js`. New clips are to be recorded for the Ready Plan card.

## Changed card (exact final text, as the clip is read: title, a full stop, the paragraphs joined by a space)

**Breadnut Corner Ready Plan** (`planLook` in main.js; about 28 s of voice before, about 9 s now, so about 19 s saved)
- Breadnut Corner Ready Plan.
- 1. Know your risk.
- 2. Make a family plan.
- 3. Keep a kit.
- 4. Fix the roof early.
- 5. Listen to the official warnings, and leave early if you are told to.

Old text for reference: each of steps 1 to 4 had its extra sentences ("Is your home safe in a hurricane? Is it near water?", "Where will we go? Who will we call?", "Water, food, a torch, a radio, medicine and papers.", "Strong straps and nails help it stay on."). They were deleted whole. The board in the close shot already lights the five step names, the kit quiz right after teaches the kit's contents, and the journal page "The Ready Plan" carries the five lines. Step 5 is untouched (its words are not on the board in full). The five steps are still spoken once. No words were added or reworded.

## Film retimed: "Rain pours in through the open roof!" (row 23)

- `LINES.c51.b[5]` and `LINES.g88.b[5]` (content.js) are now `''` (the 1951 and 1988 storm nights). The hall night (`m25`) keeps its own `b[5]` ("Everyone moves to the middle. Mum holds you tight.").
- `stormRun` (main.js): the line `say(L.b[5], 4200); if (hall) { SB.hymn = 0.8; } await wait(4400); ...` is now `if (L.b[5]) { say(L.b[5], 4200); if (hall) { SB.hymn = 0.8; } await wait(4400); if (!live()) return; }` so an empty caption skips both the caption and its 4.4 s wait. The roof-lift bang (b[4]) holds 3.6 s as before, then the film goes straight on to b[6] ("Papa pulls a table over you all...").
- Old and new: each of the 1951 and 1988 nights runs 4.4 s shorter (about 41 s down to about 36.6 s; 8.8 s over the two nights). The hall night is unchanged. All the sound beds, the shake, the roof and the fade out run on the same code path as before; only that one hold is gone. The skip button, the score and the title card after the film are unchanged.

## Skipped, and why

- Gilbert's night cut to four captions, and any trim of the Kingston cutaway captions or the evening captions: not numbered rows in the report. The Kingston captions each show a different picture ("Fine: each caption is different"), and in the storm nights each caption is tied to an effect (roof groan, lamp out, wind gust, the hold-on button, the roof tearing), so dropping one means re-timing a build-up of effects, not plain data. The hall night's captions are all new lines. None was changed.
- Chapter end cards (engine, owner rule 10) and the End card (the engine adds its last line itself): not touched.
- Second-tier rows: the report has none beyond rows 1 to 26 (all done in round 1 apart from row 23, now done).

## Checks

- `node tools/build.mjs melissa --dev`: builds.
- `npm test`: 358 pass, 1 fail, and the failure is not in Melissa: it is Nanny's SAY.n7 recording check (see `nanny-applied.md`, Round 2). Melissa's tests all pass.
- Playthrough `?auto=1` from chapter 1: all seven chapters done, log ends `ALLDONE`, 40 s, no script errors; the Ready Plan card showed with the new text and the game went on to the kit quiz. The autoplayer skips the storm film (it takes the read-instead path), so the retimed `stormRun` was checked by reading the code and the build, not by watching it play.
