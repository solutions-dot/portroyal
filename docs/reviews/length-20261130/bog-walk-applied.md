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

# Round 2 (30 November 2026)

Applied from `bog-walk.md`, the rest of what round 1 skipped. Only `games/bog-walk/src/main.js` was changed. Rows 4 and 5 were left as they are (owner's instruction).

## Changed cards (exact final text, as read: title, a full stop, the paragraphs joined by a space)

1. **Chapter 1 is finished** (row 10, ON[16]; silent card, a bell only, about 3.1 s of reading saved)
   - Chapter 1 is finished.
   - Before the gang goes in, Zeke has a story to tell.
   - Deleted: "The water is shut off. The Tube is empty."
2. **Chapter 5 is finished** (row 20, ON[55]; silent card, about 1.9 s saved)
   - Chapter 5 is finished.
   - Well done.
   - Was: "Next, the same place today." Now the standard `Well done.` line (the engine's `nextLines`).
3. **The morning after** (row 17, ON[50]; read aloud, 4.2 s saved, a new clip is to be recorded)
   - The morning after.
   - Of about 61 men in the Tube, 28 came out. 33 did not.
   - Deleted (owner approved): "The words in this chapter are gentle. Nobody is shown hurt." It worked like a warning card (owner rule 4). The other card of the same name ("The company paid for the burials and helped families. Many people still felt someone had made a mistake.", stage 54) is unchanged.

## Film timing

- Row 9, the second black title card of "Inside the Tube" (chapter 3 intro). Both `startIntro` calls (the chapter start at main.js:657 and the dev start at :839) now pass only `['Inside the Tube', 'Monday 27 June 1904, about 1 a.m.']`. `startIntro` already handles one card: caption 0.8 s to 3.8 s, then `endIntro` at 4.6 s. Old: card two at 4.8 s to 7.8 s, `endIntro` at 8.8 s. New: `endIntro` at 4.6 s, so 4.2 s shorter. The removed card was "The last tram has gone. The water in the pipe is shut off." (silent). The skip button and the intro's first card are unchanged.
- Row 12, the black caption after the tram ride (ON[23]). Old: `fadeTo black 0.9 s`, wait 1.0, `hideHud`, caption "The power for these trams came from Bog Walk. / Kingston, 1899", wait 3.6, `captionOff`, wait 0.8, `finish`. New: `fadeTo black 0.9 s`, wait 1.0, `finish`. That is 4.4 s shorter (5.4 s to 1.0 s). The fade to black was kept on purpose: `finish` moves the camera to the end of the street, and without the fade the player would see the car and street jump. The next card ("Chapter 2 is finished", "Its power came from the Tube at Bog Walk.") carries the same fact.

## Skipped, and why

- Rows 4 and 5 (Zeke's talk goes from "Look at that wheel go!" to "It turns the wheel..."): left as is, as instructed.
- "Go and see ..." cues (Rudy, Bass Henry, Zeke, Miss Grant) and the repeated feedback in the sorting games: not numbered rows. The report kept the cues on purpose as the spoken way to find the next place for a child who does not read the goal, and the game feedback is an engine matter (`engine/quiz.js`). Not changed.
- Second-tier rows: the report has none beyond rows 1 to 20; all are now done except rows 4 and 5.

## Checks

- `node tools/build.mjs bog-walk --dev`: builds.
- `npm test`: 358 pass, 1 fail, and the failure is not in Bog Walk: it is Nanny's SAY.n7 recording check (see `nanny-applied.md`, Round 2). Bog Walk's tests all pass.
- Playthrough `?auto=all` (every chapter): reached "The End" with no script errors, in about 120 s of game time, after chapter 1 card (new text), the tram ride and chapter 2 card, the night with its one-card intro, the morning card (new text), the chapter 5 card ("Well done.") and the ruins. Note on the autoplayer: on a fast, quiet machine it can stall at stage 24 (and so on) because the chapter end card waits 2.5 s of real time while the autoplayer spends 60 s of game time in less than that; this happened with and without my edits. Run with the browser slowed down (for example Chrome DevTools CPU throttling x6) and it finishes. That is an existing autoplayer timing limit, not a game fault.
