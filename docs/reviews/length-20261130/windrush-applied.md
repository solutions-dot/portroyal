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

## Round 2 (30 November 2026)

The owner said to do the rest too and that new voice clips will be recorded where needed. Only files under `games/windrush/src` were changed (`main.js`, `content.js`). Nothing was committed.

### 1. Changed card: the end card "A life is more than papers" (`content.js`, `CARDS.end`)

Deleted paragraph 1: "Iris has told her story. Her family and adviser stand beside her." (about 4.6 s). No rewording. The card is one voice clip (`voice-lines.json` index 8), so it needs a new recording from this text.

**Final text for the new clip**

- Title: A life is more than papers
- Paragraph 1: Her case is still being worked on. The game does not promise a result.
- Paragraph 2: This family is fictional. The history and harm are real.
- Paragraph 3: People have kept working for recognition, repair and justice.

(Read aloud as the title, a full stop, then the three paragraphs joined by a space, then the standard end line.) Both required statements stay.

### 2. "The years keep moving" is now a plain bridge card (`main.js`, `kind === "years"`)

Old code: paragraphs "Iris grows older. Her children have children." and "This next part talks about unfair treatment and worry.", with two buttons: "Continue with the family" (`advance(70)`) and "Read what happens" (unlock `scandal` and `support`, `chapterState(80)`, `go(80)`).

New code: one paragraph, one button.

```
card("The years keep moving", ["Iris grows older. Her children have children."], [["Continue", () => advance(70)]]);
```

The warning paragraph and the "Read what happens" jump to stage 80 are gone, so the scene simply plays on to stage 70. The scene stays reachable: stage 68 still goes to 70 and on through 72 to 80. The `scandal` journal page is unlocked by stage 72 and `support` by stages 74 and 80 in `steps.js`, so no journal page is lost by dropping the jump. The card has no voice clip (silent), so nothing to record. Final card text: title "The years keep moving"; paragraph "Iris grows older. Her children have children."; button "Continue".

Note for the owner: `tools/windrush/browser-smoke.mjs` (not part of `npm test`, outside the files I may edit) still clicks the button "Read what happens" at stage 68 (lines 203 to 211) and asserts stage 80 and the `scandal` and `support` journal pages. That check will fail until it is changed to click "Continue" and walk on (or `go(80)` directly).

### 3. Film timing: skipped, with the reason

Not retimed: the departure film (40 s, captions at 0 and 9) and the arrival film (38 s, captions at 0, 10 and 20). Both still open on a caption at 0. The later seconds with no caption are covered by directed shots, the ship path, character acts and sound cues that share one clock, the owner re-angled several shots on 30 November, each caption's recorded clip is named by its second (`departure-9`, `arrival-10`, `arrival-20`), and the quiet score `scores/score-departure.mp3` and `score-arrival.mp3` is as long as the film. Compressing the times would change all of those together and cut the score, so it is not plain data. Skipping is safe: the film has the skip X, and the captions are not the only thing carrying the time. If the owner wants the films shorter, they need a re-cut of shots and score, not a text change.

### 4. Second-tier rows

All remaining rows were already applied in round 1 (talks, film captions, bridge card paragraphs). Nothing else to delete.

### Checks

- `node tools/build.mjs windrush --dev`: builds.
- `npm test`: npm test: 358 pass, 1 fail. The one failure is 'nanny: every character line has a recording' (SAY.n7 'Far below, soldiers stand in the town.'), from another agent's in-progress edit in games/nanny/src; the other 358 pass, including every Eventide, Windrush and Selassie test. Content lint 43 findings, 0 new since the baseline.
- Scripted playthrough: `?auto=1` in headless Chromium: `AUTO END 85`, the ending, no stall, no page or console errors (about 163 s). It went through "The years keep moving" with the single Continue button to stage 70 and on through 72 to the end.
