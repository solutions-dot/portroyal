# Nanny Town 1734: cuts applied (30 November 2026)

Applied from `nanny.md`. Only `games/nanny/src/content.js` and `games/nanny/src/main.js` were changed. Nothing was reworded: only whole lines, captions and one quiz question were deleted. Nanny still never speaks, and no required statement was touched.

## Deleted talk lines (content.js, `TALK`)

Row numbers are the report's. Seconds are the report's estimates.

| Row | Talk | Exact text deleted | s |
|---|---|---|---|
| 1 | mama | We are not free to leave. So we go at night. | 4.2 |
| 2 | quaminTop | Look. Morning is coming. | 1.5 |
| 3 | mimba | Welcome, child. You walked a long way. | 2.7 |
| 4 | mimba | Come and help me plant, later. | 2.3 |
| 6 | beneba | I will show you everything! | 1.9 |
| 7 | beneba | The gardens, the big cotton tree, the high rock. | 3.5 |
| 8 | mimbaYam | Now go and find Cubbenah. He has the horn. | 3.5 |
| 9 | mimbaWork | In this town, everyone has work. | 2.3 |
| 10 | quamin3 | From here we see the whole valley. | 2.7 |
| 11 | cubbenah3 | Keep the horn ready, little one. | 2.3 |
| 12 | cubRelay | Hear them? The whole mountain knows now. | 2.7 |
| 13 | cubRelay | The soldiers are still hours away. | 2.3 |
| 14 | cub4 | They are on the path now. | 2.3 |
| 15 | cub4b | They have gone back down the mountain. | 2.7 |
| 16 | mama5b | Houses can be built again. (the first talk only; the `LATER` revisit copy was left) | 1.9 |
| 17 | mama6 | We built again, here by the river. | 2.7 |
| 18 | cub6 | The peace has rules. Some are hard. (the first talk only; the `LATER` copy was left) | 2.7 |
| 19 | sort | Good! Now you know how to ask. | 2.7 |

## Deleted quiz question (content.js, `QUIZ.know`)

| Row | Text | s |
|---|---|---|
| 20 | The path was too narrow for two people. How do we know? (answer: paper; why: A planter wrote it in a book in 1793.) The quiz is now three questions. The code comment above it was changed from "four questions" to "three questions" so it stays true. | 7.7 |

## Deleted captions (main.js and content.js, `SAY`)

| Row | Caption | What was done | s |
|---|---|---|---|
| 21 | SAY.follow: Quamin moves like a shadow. Follow him. | removed the `say` call in `ON[11]` and the `SAY.follow` entry | 2.7 |
| 22 | SAY.roadDone: Across. The cane is behind you now. | removed the call in `ON[13]` and the entry | 2.7 |
| 23 | SAY.pathUp: One path. Steep, and no wider than you. | removed the call in `ON[20]` and the entry | 3.1 |
| 24 | SAY.yam[1]: Two planted. One more. | entry set to an empty string | 1.5 |
| 25 | SAY.fork[1]: Two set. One more. | entry set to an empty string | 1.5 |
| 26 | SAY.n1: The horn again. Close, and fast. | removed the `say` call in `ON[50]` (the horn sounds stay) and the entry | 2.3 |
| 27 | SAY.door[1]: Feet on the floor. A door opens. | entry set to an empty string | 2.7 |
| 28 | SAY.t1: Six years later. A new town, by a river. | removed the whole `ON[60]` handler (it only said this) and the entry | 3.5 |
| 29 | SAY.t2: Today, the town is called Moore Town. | removed the `say` call in `ON[63]`, and replaced the skip list `[SAY.t2]` with `[]` (the shared `skipWhat` then goes straight on if the scene is skipped); camera move and gold light kept | 2.7 |

## Skipped, and why

- Row 5 (Cubbenah: "You climbed the path. Good legs!", 2.3 s). Deleting it makes his first talk open on the player's own line ("It is so narrow.") with nothing before it. That does not read sensibly, so it was put back. Owner: if you want it cut anyway, also cut or move the player's reply.
- Rows 30 and 31 (edits inside two cards, would need new recordings): not done, as instructed.
- SAY.n7 accuracy note, reported only, nothing changed: "Far below, soldiers stand in an empty town." states one of the contested 1734 accounts as fact; the card straight after it says the accounts differ. The owner may want it as "soldiers stand in the town".

## Checks

- `node tools/build.mjs nanny --dev`: builds.
- `npm test`: 359 pass, 0 fail.
- Playthrough `?auto=1` from chapter 1: see the end of this file.

## Total

18 talk lines (18 fewer taps), 1 quiz question and 9 captions: about 77.3 s of voiced speech saved (report estimate), of about 537 s. That is the 79.6 s of rows 1 to 29 minus row 5 (2.3 s).

## Playthrough result

`http://localhost:8765/games/nanny/site/index.html?auto=1` (headless Chrome, 390x800): all six chapters done (stages 15, 25, 35, 44, 56, 64) and the log ends `ALLDONE`, in 105 s. No script errors. The only console errors were two "404 File not found" for resources the page asks for on every load (the same two appear in the other games' runs; the favicon is one, and `/favicon.ico` returns 404 on the server).
