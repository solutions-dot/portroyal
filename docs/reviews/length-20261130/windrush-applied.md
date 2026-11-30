# Windrush: cuts applied (30 November 2026)

Source: `windrush.md` in this folder. Only text under `games/windrush/src` was changed (`content.js`, `main.js`). Nothing was committed. Whole lines were deleted, none were reworded. The "The years keep moving" card keeps its warning paragraph and both buttons (owner decision), and all required statements ("This family is fictional ...") are untouched.

## Deleted in `content.js` (talk lines)

| Stage and talk | Line deleted | Seconds |
|---|---|---|
| 10, May | You: "I like the smell of clean sheets." and May: "So do I. This yard holds our whole day." (pair) | 6.2 |
| 13, Pearl | You: "You always help us, Aunt Pearl." and Pearl: "That is what family is for." (pair) | 4.6 |
| 30, Lionel | "People on this ship have many different stories." | 3.5 |
| 41, porter | May: "We will find Celia when we reach Brixton." | 3.1 |
| 67, Pearl | "Letters and money help us care across the sea." | 3.5 |
| 70, Iris | "I want us to read it together." | 3.1 |
| 72, Iris | "They want papers to show my right to be here." | 3.5 |
| 72, You | "That is not fair." (the stronger "You should not have to face this alone." stays) | 1.5 |
| 80, Asha | "We will work through it with you." | 2.7 |
| 80, Iris | "Thank you. That matters too." | 1.9 |

## Deleted film captions in `content.js`

| Film | Caption | Seconds |
|---|---|---|
| departure | `[19, "There are people, hopes and stories on this ship."]` | 3.5 |
| departure | `[29, "The Atlantic lies ahead."]` | 1.5 |
| arrival | `[30, "The family's journey does not end at the dock."]` | 3.5 |

The film lengths and shots are unchanged. The matching clips in `voice-script.json` stay unused.

## Deleted from the silent bridge cards in `main.js` (no voice clip, so no re-recording)

| Card | Paragraph deleted | Seconds |
|---|---|---|
| Room at the table | "The family's life will include work, joy, friendship and unfairness." | 3.8 |
| Across the sea, in Jamaica | "You and Pearl will open the letter together." | 3.5 |
| The years keep moving | "Now it is 2018. You are Maya, Iris's granddaughter." (the warning paragraph and both buttons are untouched) | 3.5 |
| Go together | "The adviser will listen and help challenge what happened." | 3.5 |

## Not done

- End card paragraph 1 ("Iris has told her story. Her family and adviser stand beside her."), 4.6 s: the end card is one voice clip, so it needs a new recording.
- The warning card in "The years keep moving" (a note for the owner, not changed).
- Everything on the report's "kept" list.

## Checks

- `node tools/build.mjs windrush --dev`: builds.
- `npm test`: 359 pass, 0 fail. Content lint: Windrush 0 findings.
- Scripted playthrough: see the result line at the end of this file.

## Total seconds saved

About 56 s (0.9 minutes) of the 61 s proposed: about 42 s of voiced lines and captions and about 14 s of silent card reading.

## Playthrough result

`?auto=1` in headless Chromium: `AUTO END 85`, the ending, with 0 failures and no page or console errors (about 514 s).
