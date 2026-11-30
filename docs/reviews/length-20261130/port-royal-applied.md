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
