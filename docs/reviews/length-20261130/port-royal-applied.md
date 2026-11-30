# Port Royal 1690: cuts applied (30 November 2026)

Source: `games/port-royal/src/main.js` only. Only whole lines were deleted. Nothing was reworded. The tombstone inscription and the "Who you are" card were not touched, and no unlock, choice or card was changed. Seconds are the review's estimates.

## Deleted (13 lines)

Chapter 1, Abba's first talk (`TALK`):
- "Lots of people here are starting again." (2.7)
- "Come inside when you are hungry." (2.3)

Chapter 1, Hannah in the tavern (`STEW`):
- "Look around while you eat. Most things here came on a ship." (4.6). The talk now ends on "Six! Here is your change, and your stew." which carries the unlock.

Chapter 2, Ned's story:
- Admiral Morgan (`FB_TALK`): "Good. Stay out of the way." (2.3)
- Admiral Morgan (`FB_TALK`): "So I am a privateer, not a pirate." (3.1). "I have papers to fight Spain." stays.
- Admiral Morgan (`MUSTER`): "Every man gets his share. Every hurt man is paid first." (4.2)

Chapter 3, the warehouse (`WARE1`):
- Abba: "It is from the captain of a slave ship." (3.5). The letter card still says it.
- Abba: "Good day, Lewis." (the last line; she opens with the same words) (1.2)

Chapter 5, the days after:
- Abba (`AFTER1`): "It has been three days." (1.9)
- Abba (`AFTER1`): "Look around. Then come back to me." (2.7)
- Abba (`AFTER2`): "They will build a new town across the water." (3.5)

Fort Charles (the gunner's replaced talk, `GUNNER.splice`):
- "No ship gets past our guns." (2.3)
- "The round tower holds the gunpowder, so no fire near it!" (4.2)

## Total saved: about 38.5 seconds (0.6 minutes)

## Skipped and why

- Card edits (each needs a new voice clip): "Who you are" paragraph 2 (780), "Ned will tell you about the summer..." (1802), "About 1,200 men marched with him." (1890), "Four new pages are in your journal." (1052), "Your town is under the sea..." (1113). About 24 s together.
- The on-screen toasts (1189): zero speech, and they are text code, not whole lines in a talk. Left alone.
- The stone card, the choice cards and "He was a real person": required or sourced, as the review said.
- Dead text (Ned lines 5 to 8, the first `GUNNER` block): left alone.

## For the owner

- "A new town across the water" is still said in the water-edge look, Abba's other line and the choice cards. The biggest remaining win is to let both choices go to the church after one card (card work).
- `LINE_MOOD` (main.js line 546) still has entries for some deleted lines. They are harmless.

## Checks

- Build: `node tools/build.mjs port-royal --dev` builds. `games/port-royal/site/app.js` is tracked; after the dev build it was restored with `git checkout -- games/port-royal/site/app.js`.
- `npm test`: 359 pass, 0 fail. The content lint shows 0 findings for port-royal.
- Playthroughs with a dev build: `?auto=1&one` (chapter 1, which includes Ned's story with Admiral Morgan) ended `chapter 1 DONE` and `ALL DONE`, no errors. `?auto=3&one` (the warehouse, earthquake, the days after and the tombstone) ended `chapter 3 DONE` and `ALL DONE`. It logged one `STALL #1` at 45.8 s during the earthquake sand phase ("The sand is pulling you down!"), which recovered by itself; it is in the earthquake play, not in any text I changed, but I did not run the unedited build to compare. `?auto=5&one` (the tombstone) ended `chapter 5 DONE` and `ALL DONE`. The Fort Charles gunner talk was not reached by the autoplayer.
- After the runs, `games/port-royal/site/app.js` was restored with `git checkout -- games/port-royal/site/app.js`. `git status` shows only `games/port-royal/src/main.js` modified for this game.

## Round 2 (30 November 2026)

The owner said to apply what round 1 skipped, and that new clips will be recorded where needed. All five card edits from the review were done, by deleting whole paragraphs. File changed: `games/port-royal/src/main.js`. Nothing in `engine/` or any other game was touched. Seconds are the review's estimates.

### Card edits. Exact final text of every changed card (title, then each paragraph); each needs one new recording.

1. **Who you are** (`startGame`, line 777; 8.5 s saved: "His family were Huguenots, French Protestants. France punished them for their faith, so Lewis sailed to Jamaica."). Final text:
   - Title: Who you are
   - Paragraph 1: You are Lewis Galdy. He was a real person, born in France in 1659.
   - The required "He was a real person" statement is paragraph 1 and is kept untouched. The Huguenot fact is word for word on the journal page "Who is Lewis Galdy?" that Abba's talk unlocks. The button "Begin" is unchanged.
2. **Ned's story** (line 1799; 5 s saved: "Ned will tell you about the summer Morgan's ships got ready to sail."). Final text:
   - Title: Ned's story (written Ned’s with the curly apostrophe in the code, as before)
   - Paragraph 1: In his story, you are young Ned.
   - Buttons "Hear the story" and "Another time" are unchanged.
3. **What happened next** (`fbEnd`, line 1887; 2.7 s saved: "About 1,200 men marched with him."). Final text:
   - Title: What happened next
   - Paragraph 1: The ships sailed. Morgan's men took the city of Panama, and it burned.
   - Paragraph 2: Later the King made Morgan a knight. He came back to help rule Jamaica, and hanged pirates.
   - Paragraph 3: He died in 1688. In 1692 the earthquake took his grave into the sea.
   - (Apostrophe is the curly one in the code. Button "Back to the tavern" unchanged.)
4. **Saved** (line 1049; 2.7 s saved: "Four new pages are in your journal."). Final text:
   - Title: Saved
   - Paragraph 1: Hands pull you over the side of the boat. You are alive.
   - Paragraph 2: Behind you, most of Port Royal is under the sea.
   - The silent "What happened" version of this card (line 1048, used when the scene is skipped, never read aloud) still has the line about four new pages. I left it, since it is not recorded and the pages are still unlocked. The Journal button still glows with the count.
5. **Stay, or go?** (`stayOrGo`, line 1110; 5.4 s saved: "Your town is under the sea. Across the water, people are starting again."). Final text:
   - Title: Stay, or go?
   - Paragraph 1: What will you do?
   - The two choice cards that follow ("He stayed" and "Most people left"), with their slave-trade statements and "the real Lewis Galdy stayed", are untouched. The point that the town is under the sea and people are starting again is said by Abba just before and shown by the camp and the water.

Card edits total about 24.3 s. The review's "chapter 6 morning after" card is Kendal's, not Port Royal's (Port Royal has no such card).

### Kept on purpose
- The tombstone inscription (the stone card), "Who you are" paragraph 1, the choice cards, the letter card and The End card were not touched.

### Checks
- `node tools/build.mjs port-royal --dev` builds. After the runs `games/port-royal/site/app.js` was restored with `git checkout -- games/port-royal/site/app.js`; `git status` shows only `games/port-royal/src/main.js` modified for this game.
- `npm test`: 358 pass, 1 fail of 359. The one failure is `nanny: every character line has a recording`, caused by another game's edits in the shared working tree, not by Port Royal.
- Dev playthroughs: `?auto=1&one` ended `chapter 1 DONE` and `ALL DONE` (it shows the "What happened next" card), `?auto=3&one` ended `chapter 3 DONE` and `ALL DONE` (it shows the "Saved" and "Stay, or go?" cards and the first choice button), `?auto=5&one` ended `chapter 5 DONE` and `ALL DONE`. No error lines in any run. The "Who you are" card does not show in the dev autoplayer, and I did not open the "Ned's story" card in a run; both are plain string edits that build and load.
