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
