# Morant Bay, 1865: length cuts applied (30 November 2026)

Applied from `docs/reviews/length-20261130/morant-bay.md`, as the owner asked: "do the sure cuts and the biggest wins per game". Files changed: games/morant-bay/src/content.js and steps.js. Nothing else was touched. No commit was made.

## Result

- **Sure rows applied: 41 of 41** (every row in the report's "sure" table, risk none).
- **Seconds saved (words / 2.6, as in the report): 111 s** (100 s of voiced speech and captions, 10 s of your own lines, which are shown but not voiced). A voiced line also has a gap and a gesture, so the real saving is a little more.
- Only whole lines or whole items were deleted. Nothing was reworded. Every conversation keeps at least one line, and every look keeps its card.
- The voice clips for deleted lines are left in the voice files, unused. The mood maps in `tools/audio/` were not touched.
- The "biggest wins" the report names are the same sure rows (the repeated captions and goal-restating lines), so there were no extra edits beyond them.

## What was deleted

File names are in the report; each row below is the exact text deleted from the source.

| # | Ch | Where (report) | Exact text deleted | Seconds |
|---|---|---|---|---|
| 1 | 1 | content.js:119 (FILMS.dry, caption at 0 s) | "St Thomas-in-the-East, Jamaica. August 1865." (caption) | 1.9 |
| 2 | 1 | content.js:119 (FILMS.dry, caption at 30 s) | "Your house. Your family. You are Hannah." (caption) | 2.7 |
| 3 | 1 | content.js:29 (TALK 10, Gran) | "Two years now, not enough rain." | 2.3 |
| 4 | 1 | content.js:29 (TALK 10, Gran) | "Go and try the yams. Then fetch me water." | 3.5 |
| 5 | 1 | steps.js:97 (LOOKS.yams lines[1]) | "No rain for months. The yams are small and the streams are low." | 5.0 |
| 6 | 1 | content.js:30 (TALK 13, Papa) | "Bring me the old list from the tin box." | 3.5 |
| 7 | 1 | content.js:31 (TALK 15, Deacon Clarke) | "Read it out. Let everybody hear." | 2.3 |
| 8 | 2 | content.js:33 (TALK 22, Papa) | "Two days on the road. My feet are done." | 3.5 |
| 9 | 2 | content.js:33 (TALK 22, Papa) | "Come. Walk with me to the door." | 2.7 |
| 10 | 2 | content.js:34 (TALK 24, The clerk) | "You are the people from St Thomas?" | 2.7 |
| 11 | 2 | content.js:34 (TALK 24, You) | "Yes, sir. We walked here to see the Governor." (your line, shown not voiced) | 3.5 |
| 12 | 2 | content.js:34 (TALK 24, The clerk) | "That is all. Good day." | 1.9 |
| 13 | 2 | steps.js:100 (LOOKS.door lines[0]) | "The Governor will not see them." | 2.3 |
| 14 | 2 | content.js:154 (FILMS.home, caption at 0 s) | "The door stays shut." (caption) | 1.5 |
| 15 | 3 | content.js:168 (FILMS.meeting, caption at 0 s) | "A night in late September." (caption) | 1.9 |
| 16 | 3 | content.js:36 (TALK 32, Deacon Clarke) | "Come in, child. Speak low." | 1.9 |
| 17 | 3 | content.js:36 (TALK 32, Deacon Clarke) | "You write. I will read the names to you." | 3.5 |
| 18 | 3 | content.js:183 (FILMS.warrant, caption at 0 s) | "Tuesday 10 October 1865. Early morning." (caption) | 2.3 |
| 19 | 3 | content.js:39 (TALK 37, Mama) | "They came with a paper. A warrant, to take him." | 3.8 |
| 20 | 3 | content.js:39 (TALK 37, You) | "What happened?" (your line, shown not voiced) | 0.8 |
| 21 | 3 | content.js:39 (TALK 37, Mama) | "The men came out of the chapel and the cane." | 3.8 |
| 22 | 3 | content.js:39 (TALK 37, Mama) | "Now the police are the ones held. Stay in." | 3.5 |
| 23 | 3 | content.js:40 (TALK 37, Gran) | "Go and look, then come straight back to me." | 3.5 |
| 24 | 4 | content.js:201 (FILMS.bay, caption at 0 s) | "Morant Bay. Wednesday 11 October 1865." (caption) | 2.3 |
| 25 | 4 | content.js:201 (FILMS.bay, caption at 13 s) | "The vestry sits inside. Volunteers stand guard." (caption) | 2.7 |
| 26 | 4 | content.js:42 (TALK 42, Miss Ada) | "The vestry sits today. The gentlemen are inside." | 3.1 |
| 27 | 4 | content.js:42 (TALK 42, Miss Ada) | "Bring your Mama's basket to my stall. Quick." | 3.1 |
| 28 | 4 | content.js:217 (FILMS.riot, caption at 0 s) | "Behind the stall. Between three and four o'clock." (caption) | 3.1 |
| 29 | 4 | content.js:217 (FILMS.riot, caption at 4 s) | "Shells and drums, from the east road." (caption) | 2.7 |
| 30 | 4 | content.js:43 (TALK 48, You) | "The court-house is burning." (your line, shown not voiced) | 1.5 |
| 31 | 4 | content.js:44 (TALK 49, Mama) | "We go home by the bush. Keep close." | 3.1 |
| 32 | 5 | content.js:45 (TALK 52, Gran) | "Soldiers in the yard. Many of them." | 2.7 |
| 33 | 5 | content.js:241 (FILMS.soldiers, caption at 0 s) | "Wednesday 18 October 1865." (caption) | 1.5 |
| 34 | 5 | content.js:256 (FILMS.burning, caption at 0 s) | "Thursday 19 October. From the cave mouth." (caption) | 2.7 |
| 35 | 5 | content.js:47 (TALK 58, You) | "That is our house, Gran. And the chapel." (your line, shown not voiced) | 3.1 |
| 36 | 5 | content.js:48 (TALK 59, Sammy) | "Hannah, there are lights on the path." | 2.7 |
| 37 | 5 | content.js:48 (TALK 59, You) | "Lanterns. Soldiers. Keep down." (your line, shown not voiced) | 1.5 |
| 38 | 6 | content.js:279 (FILMS.courts, caption at 0 s) | "Morant Bay, late October 1865." (caption) | 1.9 |
| 39 | 6 | content.js:49 (TALK 62, Mama) | "That shed is the court now. The soldiers' court." | 3.5 |
| 40 | 6 | content.js:50 (TALK 64, Deacon Clarke) | "Here, the army judges. Not the court." | 2.7 |
| 41 | 6 | content.js:296 (FILMS.dawn, caption at 26 s) | "Both are National Heroes of Jamaica today." (caption) | 2.7 |

## Notes on the edits

- Talk lines sit one conversation per source line, so each `L(...)` item was removed in place. Every conversation still has at least one line.
- TALK 24 (the clerk at King's House) now ends on your own line "The magistrates are who we complain about." after the clerk's two lines; "That is all. Good day." was the sign-off. It still reads sensibly: the clerk refuses, you answer.
- TALK 22 (Papa at King's House) now opens with your line "Is that the Governor's house?".
- TALK 37 (Mama) is now one line: "Stay in, Hannah. Police at Mr Bogle's yard." Gran's talk in the same step keeps four lines.
- Row 5 and row 13 (the yams and door looks) leave one story line and one card line each; the journal pages (`page:` fields) are untouched.
- Kept untouched, as the report's keep list asks: the fiction statement, the last end-card line, the quiz question about what is made up, and the captions that carry the cut-away safety lines ("You hide your eyes", "Mama turns your face away. You hear it.", "The camera turns away").

## Skipped, and why

- All 16 judgement rows (about 29 s voiced, 14 s your own lines): not 'sure'.
- The one card row (CARDS.end, "Many who suffered had done nothing.", 2.3 s): a card is one voice clip, so it needs a new recording.
- Nothing in the sure table was skipped.

## Checks

- Build: `node tools/build.mjs morant-bay --dev` builds with no errors.
- `npm test` at the repo root: **359 pass, 0 fail**, lint 0 new findings (run after all three games were edited).
- Scripted playthrough (`?auto=1`, all chapters, in headless Chromium with software GL): reached `AUTO END 71` and the final step "The story is told.", about 311 s, with no page errors or console errors.
