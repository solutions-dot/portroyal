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

## Round 2 (30 November 2026)

The owner said to do the rest too, and that new voice clips will be recorded where needed. Files changed: `games/hutchinson/src/content.js`, `steps.js` and `places.js` (one constant, see "Films retimed"). Only whole lines, captions, look items and card paragraphs were deleted. Nothing was reworded. No commit was made.

### Judgement rows applied: 12 of 13 (about 39 s, of which 1.9 s is one of your own lines)

| # | Where | Exact text deleted | Seconds |
|---|---|---|---|
| 1 | content.js, FILMS.opening, caption at 12 s | "The road runs west over the dry limestone hills." | 3.5 |
| 2 | content.js, TALK 21 (Dr Hutton) | "This pole marks my land. He says it is his." | 3.8 |
| 4 | content.js, TALK 38 (Sampson) | "You are shaking. Sit by the wheel." | 2.7 |
| 5 | steps.js, LOOKS.hat say[0] | "Something lies between the roots. A hat." (the look's only say line, so `say: []`; its card of two lines stays) | 2.7 |
| 6 | steps.js, LOOKS.pond lines[1] | "A hand deep, and still no wet." | 2.7 |
| 7 | content.js, TALK 50 (Captain Reid) | "Now we search his house. Touch nothing. Look at everything." | 3.8 |
| 8 | content.js, TALK 50 (You) | "What are you looking for?" (your line) | 1.9 |
| 9 | content.js, TALK 50 (Captain Reid) | "What he kept. Start with that box." | 2.7 |
| 10 | steps.js, LOOKS.watches lines[1] | "One man does not need forty-three watches." | 2.7 |
| 11 | steps.js, LOOKS.loophole lines[1] | "Through it the whole road lies open. There is nowhere to hide." (the 1828 line stays) | 4.6 |
| 12 | content.js, TALK 54 (Juba) | "The law will not hear us. So I am telling you." | 4.2 |
| 13 | content.js, TALK 61 (The clerk) | "Stand back from the door. The court is sitting." | 3.5 |

Talks after the cuts: TALK 50 keeps one line ("A Navy officer, Mr Turnbull, took him. He is in gaol."), TALK 61 now opens on your own line, TALK 21 keeps four, TALK 38 keeps three, TALK 54 keeps three for Juba and three for Cudjoe.

### Judgement row skipped

- Row 3, TALK 30, Sampson: "See the upper window? The one with shutters." The next line, "Shut, you move. Open, you are behind something.", only makes sense with it ("Shut" means the shutter), so the cut would leave the talk confusing. Left in. (About 3 s.)

### Cards changed (each needs one new clip)

CARDS.water (the note card between chapters 2 and 3), 3.1 s saved. Deleted paragraph: "It stands under the towers of Edinburgh Castle." Final text to record (title, a full stop, then the paragraphs): 

- Title: `The pen needs water`
- Paragraph 1: `Dr Hutton sends you with Sampson's cart, to the one well that still gives.`
- Button (not read): `Go`

Read aloud as: "The pen needs water. Dr Hutton sends you with Sampson's cart, to the one well that still gives."

CARDS.end (the final card), 7.7 s saved. Deleted paragraphs: "The people who knew most were not allowed to speak." and "Now you know. That is a kind of record too." Final text to record:

- Title: `What we really know`
- Paragraph 1: `The record: one killing, one trial, one hanging.`
- Paragraph 2: `The story: many more deaths, never counted, first printed years later.`

Read aloud as: "What we really know. The record: one killing, one trial, one hanging. The story: many more deaths, never counted, first printed years later."

### Films retimed (clean data, or the one clock constant read and shifted with them)

The records-versus-story captions ("In this story, a dry season.", the cot, loophole and "Later accounts" lines) and Hutchinson's couplet were not touched. Caption text and recorded clips are unchanged; a retimed caption keeps its old clip key (`opening-17`, `opening-24`, `opening-32`) so its voice still plays.

| Film | Change | Old | New |
|---|---|---|---|
| opening | After the 12 s caption went, 3.5 s of travelling between the pen and the castle came out. Shots from the road view on, captions, hoof sounds and the mule's start (the only clock constants in `Q.films.opening`, `places.js`: `(t - 17) / 15` became `(t - 13.5) / 15`, with its comment) all moved together. | captions 0, 17, 24, 32; shots 0, 6, 11.5, 16.5, 22, 24, 31, 36; hoofs 21, 24, 27, 30; duration 38 | captions 0, 13.5, 20.5, 28.5; shots 0, 6, 9, 13, 18.5, 20.5, 27.5, 32.5; hoofs 17.5, 20.5, 23.5, 26.5; duration 34.5 |
| towers | Its captions at 0, 31 and 37 s are all gone, so the last glide to the cart was 11 s with no words. `Q.films.towers` only resets the place, so the film is plain data. | last shot 37, duration 41 | last shot 35, duration 37 |
| search | Its caption at 38.5 s is gone. All of its movement (Sampson, the cart, the captain, Hector, the east door at 31 s) ends by 37.6 s and is untouched; only the quiet pull-back at the end is shorter. | last shot 43, duration 45 | last shot 41, duration 42 |
| morning | The caption at 38.1 s is gone; `Q.films.morning` only switches to dawn light. The last pull-up is shorter. | last shot 40, duration 44 | last shot 38, duration 41 |

Total film time saved: 3.5 + 4 + 3 + 3 = 13.5 s. FILMS.warrant (42 s) was not changed (nothing new was cut from it, and its movement runs on many clock constants). The scores are unchanged and are cut earlier with the film. Looked at with `?shot=film&key=opening&at=22&ui=1`: the mule is on the road at "A pack mule comes down that road. No rider.", no errors.

### Checks

- `node tools/build.mjs hutchinson --dev`: builds, no errors.
- `?auto=1` (all chapters): reached `AUTO END 68` ("The story is told.") in about 90 s, no page errors, no console errors.
- `npm test` at the repo root: 359 tests, 358 pass, 1 fail. The one failure is `nanny: every character line has a recording` (`SAY.n7`, "Far below, soldiers stand in the town."), from another agent's work on Nanny Town. No Air Jamaica, Hutchinson or Morant Bay test failed. Lint: 0 new findings.
