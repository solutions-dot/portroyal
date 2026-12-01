# The Emperor's Arrival, 1966: cuts applied (30 November 2026)

Source: `selassie.md` in this folder. Only text under `games/selassie/src` was changed (`content.js`, `main.js`). Nothing was committed. Whole lines were deleted, none were reworded. Haile Selassie I and Mortimo Planno have no invented words, and nothing they are named in was touched (the captions "Mortimo Planno helps the arrival proceed." and "The Emperor appears at the aircraft steps." stay).

## Deleted in `content.js` (talk lines)

| Stage and talk | Line deleted | Seconds |
|---|---|---|
| 10, Adina | "Bring it here. We can look together." | 2.7 |
| 15, Mr. Brown | "Keep asking questions, child. There is much to learn." | 3.5 |
| 20, Mum | "The whole street is getting ready for tomorrow." | 3.1 |
| 24, Adina | Ruth: "Did you always keep that picture?" and Adina: "Through moves, hard years, and good years." (pair) | 5.0 |
| 38, Mum | "Stay beside us. We have plenty of time." | 3.1 |
| 60, Mum | "What a day we have had." and Ruth: "The whole lane is talking about it." (pair) | 5.0 |

## Deleted film captions and look lines

| Where | Text | Seconds |
|---|---|---|
| `ARRIVAL_CAPTIONS` | `["People turn toward the same patch of sky.", 5]` | 3.1 |
| `ARRIVAL_CAPTIONS` | `["Steps are rolled up to the door.", 40]` | 2.7 |
| tin look, `say` in `main.js` | "Inside lies a small picture, kept for years." ("The lid comes up with a squeak." and the camera move stay) | 3.1 |

The arrival film still runs 98 s with seven captions. The matching clips in `voice-script.json` and `voice-lines.json` stay unused.

## Not done (the card text is read aloud, so each needs a new recording)

| Card | Text | Seconds |
|---|---|---|
| Kingston, 1930 | "Before Ruth was born, Adina was a child too." | 3.5 |
| Back in 1966 | "Grandma still holds the picture. Ruth has more questions." | 3.5 |
| Ready for tomorrow | "The flags are made. Grandma has the paper." | 3.1 |
| On the bus | "The bus leaves the Parade for Palisadoes." and "The bus stops in the traffic, so the family walks on." | 6.9 |
| A new memory in the tin (end card) | "The family has a new memory to carry forward." | 3.5 |
| Meet Ruth | "Walk with the arrow. Talk to people with gold speech marks." and "Carry things in your hand and set them where they belong." | 8.1 |

That is about 28.6 s that the owner can have once the six clips are recorded again. `CARDS.waiting` was left alone, as asked.

## Checks

- `node tools/build.mjs selassie --dev`: builds.
- `npm test`: 359 pass, 0 fail. Content lint: Selassie 0 findings.
- Scripted playthrough: see the result line at the end of this file.

## Total seconds saved

About 31 s (0.5 minutes) of the 60 s proposed. The other 29 s need card clips recorded again.

## Playthrough result

`?auto=1` in headless Chromium: `AUTO END 64`, the last step ("Your journey is in the journal."), with no page or console errors (about 281 s).

## Round 2 (30 November 2026)

The owner said to do the rest too and that new voice clips will be recorded where needed. Only files under `games/selassie/src` were changed (`content.js`, `main.js`). Nothing was committed. Haile Selassie I and Mortimo Planno have no invented words; none of their lines or captions were touched. No card line was reworded: whole paragraphs were deleted and every remaining card still reads sensibly.

### Changed cards (a new clip is recorded from each)

Each card is read as one clip: the title, a full stop, then the paragraphs joined by a space.

**Kingston, 1930** (`CARDS.memory`, `voice-lines.json` index 6). Deleted: "Before Ruth was born, Adina was a child too." (3.5 s).
- Title: Kingston, 1930
- Paragraph 1: For this short memory, you see through young Adina's eyes.
- Paragraph 2: The family and this memory are fictional. The coronation was real.

**Back in 1966** (`CARDS.return`, index 8). Deleted: "Grandma still holds the picture. Ruth has more questions." (3.5 s).
- Title: Back in 1966
- Paragraph 1: The street fades into the family yard.

**Ready for tomorrow** (`CARDS.ready`, index 9). Deleted: "The flags are made. Grandma has the paper." (3.1 s).
- Title: Ready for tomorrow
- Paragraph 1: Water, bread and oranges are packed for the day.

**On the bus** (`CARDS.road`, index 7). Deleted: "The bus leaves the Parade for Palisadoes." and "The bus stops in the traffic, so the family walks on." (6.9 s).
- Title: On the bus
- Paragraph 1: The road fills up. People walk, cycle and ride.
- Paragraph 2: The bus and this family journey are a general reconstruction.

**A new memory in the tin** (end card, `CARDS.end`, index 10). Deleted: "The family has a new memory to carry forward." (3.5 s).
- Title: A new memory in the tin
- Paragraph 1: Grandma puts the picture away. Ruth adds the bus ticket.
- Paragraph 2: The visit is remembered each year on Grounation Day.
- Paragraph 3: Ruth, her family, and their conversations are fictional.

**Meet Ruth** (`main.js`, once per device, index 18). Deleted: "Walk with the arrow. Talk to people with gold speech marks." and "Carry things in your hand and set them where they belong." (8.1 s). The controls tip in the game still shows how to move and talk.
- Title: Meet Ruth
- Paragraph 1: Kingston, April 1966. You are Ruth, aged ten.
- Paragraph 2: Ruth's family and their conversations are fictional.
- Button: Begin (unchanged)

Total about 28.6 s taken out of card reading and speech once the six clips are recorded again. Both "fictional" statements and the "coronation was real", Grounation Day and "general reconstruction" notes are kept.

### Deleted dead text

`CARDS.waiting` ("Many reasons to be here", three paragraphs) was removed from `content.js`. Nothing referenced it (the chapter named "waiting" in `CHAPTERS` is a separate thing and is unchanged). `CARDS.arrival` and `CARDS.arrivalRead` were left (the owner asked only for `waiting`).

### Film timing: skipped, with the reason

The arrival film (98 s) still opens on a caption at 0 and has seven captions at 0, 10, 24, 48, 60, 73 and 88. The seconds without a caption are covered by the directed shots, aircraft and crowd paths and sound cues on the same clock, each caption's recorded clip is named by its second (`arrival-10` and so on), and the quiet score `score-arrival.mp3` runs the whole film. Moving times would change all of that at once and is not plain data, so nothing was retimed. Captions 48 and 60 name real people and were not touched.

### Second-tier rows

All were already applied in round 1. Nothing else to delete.

### Checks

- `node tools/build.mjs selassie --dev`: builds.
- `npm test`: npm test: 358 pass, 1 fail. The one failure is 'nanny: every character line has a recording' (SAY.n7 'Far below, soldiers stand in the town.'), from another agent's in-progress edit in games/nanny/src; the other 358 pass, including every Eventide, Windrush and Selassie test. Content lint 43 findings, 0 new since the baseline.
- Scripted playthrough: `?auto=1` in headless Chromium: `AUTO END 64`, the last step ("Your journey is in the journal."), no stall, no page or console errors.
