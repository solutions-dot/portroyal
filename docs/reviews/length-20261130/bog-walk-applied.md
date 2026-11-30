# Bog Walk 1904: cuts applied (30 November 2026)

Applied from `bog-walk.md`. Only `games/bog-walk/src/content.js` and `games/bog-walk/src/main.js` were changed. Nothing was reworded; only whole lines and captions were deleted. No unlock line, no "You are made up" statement and no real quoted words were touched.

## Deleted talk lines (content.js, `TALK`)

| Row | Talk | Exact text deleted | s |
|---|---|---|---|
| 1 | rudy | Stay close to me. You will be fine. | 3.1 |
| 2 | henry | So you are the new one. Good. | 2.7 |
| 4 | zeke | This water makes the light for all of Kingston. | 3.5 |
| 5 | zeke | The power runs down the wires to the trams. | 3.5 |
| 6 | zekeValve | Midnight. The last tram is done. | 2.3 |
| 7 | bertie | My mules pulled this car for years. | 2.7 |
| 8 | conductor | Stand by the side of the road, please. | 3.1 |
| 15 | rudy4 | Many men are still in the pipe. | 2.7 |
| 16 | reporter | What did you see in there? | 2.3 |
| 18 | grant | Here we are, class. Bog Walk. | 2.3 |
| 19 | kemar2 | Either way, we remember the men. | 2.3 |

## Deleted captions (main.js, `say` calls)

| Row | Text | Where | s |
|---|---|---|---|
| 3 | The turbine house hums. Its windows glow. | `ON[12]` (now an empty handler) | 2.7 |
| 11 | Let me tell you about the day the trams changed. (Old Zeke) | `ON[20]` (the clock reset stays) | 3.8 |
| 13 | Keep your hand on the wall. | the second entry of the `at([...])` list in `startDark` (Rudy's "I can see the light!" stays) | 2.3 |
| 14 | Scrape the plates clean. Take your time. (Bass Henry) | `startWork` | 2.7 |

## Skipped, and why

- Row 9 (second black intro card of "Inside the Tube", 4.2 s) and row 12 (the black caption after the tram ride and its three waits, 5.4 s): both are film timing, not plain text deletes, so they were left.
- Rows 10 and 20 (edits inside the chapter 1 and chapter 5 end cards): card text edits, skipped as instructed.
- Row 17 ("The words in this chapter are gentle. Nobody is shown hurt."): the owner must decide, skipped as instructed. It works like a content warning (rule 4), but the game doc wrote it on purpose.
- One reading note for the owner: with rows 4 and 5 gone, Old Zeke's talk goes from "Come in, come in. Look at that wheel go!" straight to "It turns the wheel. The wheel makes the power." Here "It" now points back at the wheel and the water without the water being named. It still makes sense in the scene (the pipe and the wheel are in front of the player), but if it reads oddly the owner could keep row 4 only.

## Checks

- `node tools/build.mjs bog-walk --dev`: builds.
- `npm test`: 359 pass, 0 fail.
- Playthrough `?auto=1` from chapter 1: see the end of this file.

## Total

11 talk lines (11 fewer taps) and 4 captions: about 42.0 s of voiced speech saved, of about 355 s. Rows 9, 10, 12 and 20 (about 14.6 s of silent film or reading time) and row 17 (4.2 s) were not done.

## Playthrough result

Bog Walk's `?auto=1` only plays the night (chapters 3 and 4), so it was run twice. `?auto=1` reached the "You are out" card with no errors. `?auto=all` (every chapter) played all six chapters, passed both sorting games and the choices, and ended on the "The End" card in 42 s of real time with no STALL and no script errors. The only console errors were two "404 File not found" for resources the page asks for on every load (`/favicon.ico` returns 404 on the server).
