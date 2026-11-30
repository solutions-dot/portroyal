# The Mad Master of Edinburgh Castle: length cuts applied (30 November 2026)

Applied from `docs/reviews/length-20261130/hutchinson.md`, as the owner asked: "do the sure cuts and the biggest wins per game". Files changed: games/hutchinson/src/content.js. Nothing else was touched. No commit was made.

## Result

- **Sure rows applied: 23 of 23** (every row in the report's "sure" table, risk none).
- **Seconds saved (words / 2.6, as in the report): 67 s** (the report rounds 66.5 up) (58 s of voiced speech and captions, 9 s of your own lines, which are shown but not voiced). A voiced line also has a gap and a gesture, so the real saving is a little more.
- Only whole lines or whole items were deleted. Nothing was reworded. Every conversation keeps at least one line, and every look keeps its card.
- The voice clips for deleted lines are left in the voice files, unused. The mood maps in `tools/audio/` were not touched.
- The "biggest wins" the report names are the same sure rows (the repeated captions and goal-restating lines), so there were no extra edits beyond them.

## What was deleted

File names are in the report; each row below is the exact text deleted from the source.

| # | Ch | Where (report) | Exact text deleted | Seconds |
|---|---|---|---|---|
| 1 | 1 | content.js:28 (TALK 10, You) | "The pond is dry too, Cubba." (your line, shown not voiced) | 2.3 |
| 2 | 1 | content.js:28 (TALK 10, Cubba) | "Go and try it. Then feed the cattle." | 3.1 |
| 3 | 1 | content.js:106 (FILMS.opening, caption at 6.7 s) | "Dr Hutton’s cattle pen. The pond is cracked mud." (caption) | 3.5 |
| 4 | 1 | content.js:30 (TALK 15, Dr Hutton) | "From the castle road?" | 1.5 |
| 5 | 1 | content.js:30 (TALK 15, You) | "Sampson says so." (your line, shown not voiced) | 1.2 |
| 6 | 2 | content.js:31 (TALK 21, Dr Hutton) | "Somebody has pulled up my peg again. Put it back." | 3.8 |
| 7 | 2 | content.js:32 (TALK 23, You) | "To the castle well?" (your line, shown not voiced) | 1.5 |
| 8 | 2 | content.js:32 (TALK 23, Sampson) | "It still gives. Nobody likes to fetch from it." | 3.5 |
| 9 | 2 | content.js:32 (TALK 23, Sampson) | "One more cask stands by the gate. Hand it up." | 3.8 |
| 10 | 3 | content.js:125 (FILMS.towers, caption at 0 s) | "Dusk. Sampson’s cart comes up the castle road." (caption) | 3.1 |
| 11 | 3 | content.js:125 (FILMS.towers, caption at 31 s) | "Below the house, the well still gives water." (caption) | 3.1 |
| 12 | 3 | content.js:125 (FILMS.towers, caption at 37 s) | "Sampson stops behind the long wall." (caption) | 2.3 |
| 13 | 3 | content.js:34 (TALK 35, Juba) | "Hush. Keep the well between you and the house." | 3.5 |
| 14 | 4 | content.js:169 (FILMS.warrant, caption at 0 s) | "Morning. The house stands on its rise over the road." (caption) | 3.8 |
| 15 | 4 | content.js:36 (TALK 40, Sampson) | "His jackass strayed. He means to ask for it back." | 3.8 |
| 16 | 4 | content.js:145 (FILMS.search, caption at 38.5 s) | "The house is empty. He has run." (caption) | 2.7 |
| 17 | 5 | content.js:37 (TALK 50, Captain Reid) | "A sick man lay on that cot. He slipped out and told." | 4.6 |
| 18 | 5 | content.js:40 (TALK 54, Cudjoe) | "Hector is showing the captain. Come. See it once." | 3.5 |
| 19 | 5 | content.js:42 (TALK 58, You) | "I did not hear it land." (your line, shown not voiced) | 2.3 |
| 20 | 5 | content.js:42 (TALK 58, Cudjoe) | "No. Nobody has seen the bottom." | 2.3 |
| 21 | 6 | content.js:45 (TALK 64, You) | "Will they carve it?" (your line, shown not voiced) | 1.5 |
| 22 | 6 | content.js:45 (TALK 64, Dr Hutton) | "I think not." | 1.2 |
| 23 | 6 | content.js:194 (FILMS.morning, caption at 38.1 s) | "The court tried him for one killing. No other was ever tried." (caption) | 4.6 |

## Notes on the edits

- All talk lines in this game sit on one line per conversation, so I removed each `L(...)` item in place, not whole source lines. Every conversation still has at least one line.
- TALK 23 (Sampson, the water cart) is now one line: "The doctor wants water. I am to take you." That is the only line left, so the talk is short but complete.
- Rows 19 and 20 (TALK 58, Cudjoe at the hole) cut "I did not hear it land." and "No. Nobody has seen the bottom.". The talk now opens with Cudjoe's "Some had people waiting for them. They never knew." It follows the rope look and the stone drop, which already say nobody can see the bottom.
- Row 17: TALK 50 now opens with "A Navy officer, Mr Turnbull, took him. He is in gaol." The sick man's story is still told with its source in the cot look ("A letter of 1773 says a sick man lay in this house."), which was kept.
- Kept untouched, as the report's keep list asks: the fiction statement, the opening caption "In this story, a dry season.", the cot look and loophole look source lines, Hutchinson's couplet (film morning, 27 s) and the "Later accounts" lines.

## Skipped, and why

- All 13 judgement rows (about 40 s voiced, 2 s your own lines): not 'sure'.
- The two card rows (CARDS.water, CARDS.end, about 11 s): a card is one voice clip, so they need a new recording.
- Nothing in the sure table was skipped.

## Checks

- Build: `node tools/build.mjs hutchinson --dev` builds with no errors.
- `npm test` at the repo root: **359 pass, 0 fail**, lint 0 new findings (run after all three games were edited).
- Scripted playthrough (`?auto=1`, all chapters, in headless Chromium with software GL): reached `AUTO END 68` and the final step "The story is told.", about 277 s, with no page errors or console errors.
