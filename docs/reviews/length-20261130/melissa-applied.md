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
