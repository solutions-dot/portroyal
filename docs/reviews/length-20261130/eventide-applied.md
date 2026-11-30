# Eventide Home: cuts applied (30 November 2026)

Source: `eventide.md` in this folder. Only text under `games/eventide/src` was changed (`content.js`, `main.js`). Nothing was committed. Whole lines were deleted, none were reworded. Every conversation keeps at least one line. All unlock lines were left alone (`home`, `who`, `iris`, `crowded`, `staff`, `year`, `night`, `mourning`, `fund`, `friends`, `inquest`, `cause`, `remember`, `journey`).

## Deleted in `content.js` (talk lines)

| Talk | Line deleted | Seconds |
|---|---|---|
| gran1 | "Here we are, child. Slipe Pen Road." | 2.7 |
| gran1 | "Come. The gate is just there, under the arch." | 3.5 |
| gateman | "Good afternoon! Visitors for the Home?" and You: "Yes, sir. We came to see Miss Iris." (pair) | 5.4 |
| gateman | "Old ladies, old men, and children too. Go right up." | 3.8 |
| iris1 | "My eyes got tired. My hands still remember." | 3.1 |
| hyacinth2 | "My feet remember every single morning." | 2.3 |
| maude2 | "I taught half this street to read." | 2.7 |
| nurse2 | "We do our best with what we have." | 3.1 |
| nurse3 | "Good evening. You came after school today?" and You: "Yes, Nurse. Gran said we could say goodnight." (pair) | 6.2 |
| iris3 | "Is that my reader? Come close." | 2.3 |
| RADIO (first item) | "This is the evening news." | 1.9 |
| RADIO (last item) | "And now, the weather. A warm, dry night." | 3.1 |
| nurse4 | "You are here. Thank God somebody is here." | 3.1 |
| gran4 (morning) | "It is morning, child. The fire is out." | 3.1 |
| gran5 | "Listen to the people. Then find Nurse Bell." | 3.1 |
| mourner1 | "We must do better for the ones still here." | 3.5 |
| mourner2 | "I gave what I could. Plenty people did." | 3.1 |
| nurse5 | "I have to tell you something hard." | 2.7 |
| nurse5 | "Go to the rail with Gran. Say goodbye your own way." | 3.8 |
| maude6 (after the quiz) | "Well sorted! Now, a harder lesson." | 2.7 |
| maude6 (before the quiz) | "There you are. Still reading before bed, I hope?" and You: "Yes, Miss Maude." (pair) | 4.7 |
| maude6 (before the quiz) | "People say many things about the fire." | 2.7 |
| kayla (first talk) | "Excuse me. Why are all these people here today?" and You: "Today is the 20th of May. A day to remember." (pair) | 7.3 |
| kayla (first talk) | You: "Come to the board. We will put the story in order." | 4.2 |
| kayla (last talk) | "You knew them. You really knew them." | 2.7 |

## Deleted in `main.js` (look lines and film captions)

| Where | Text | Seconds | Note |
|---|---|---|---|
| letter look, `lines` | "You unfold the letter. It came all the way from Port Antonio." | 4.6 | `lines: []` now. The engine look handles no lines (it ends after the action and a short breath); the camera move, the paper sound and the letter card are unchanged. |
| after the letter | Miss Iris: "Thank you, child. You read it beautifully." | 3.1 | The conversation still ends on `setStage(14)`. |
| radio look | none (the cuts are in `RADIO`, above) | | |
| holdGate caption | "You hold the gate. Firefighters lead the children out, one by one." | 4.2 | Only the live caption (`say(...)`) was removed. The same line is kept in the skip "What happened" array, so a player who skips still reads what happened. The dev test script at the end of `main.js` still uses the text as a layout sample: left alone. |
| roofFalls caption | "Sparks fly up. The crowd goes quiet." | 2.7 | Removed from the live caption and from the skip array. The 3.6 s wait and the sad cue were kept, so the film timing is the same. |
| board look, `lines` | "Can you put the story in order?" | 2.7 | "Six dates on one line." stays. |

## Not done

- "Who you are" card paragraph 2 ("Gran visits her friend at the Eventide Home. You go with her."), 4.6 s: the card is read aloud as one clip, so it needs a new recording. Left for the owner.
- Everything on the report's "kept" list, including the required statement "You and Gran are fictional. The Home and the fire are real.", the plaque words, the At the grave card and the end card.
- The unused clips for deleted lines stay in `voice-cast.json` and `voice-again.json`. `LINE_MOOD` still lists the text of some deleted lines (harmless unused keys).

## Checks

- `node tools/build.mjs eventide --dev`: builds.
- `npm test`: 359 pass, 0 fail. Content lint: Eventide 11 findings, 0 new since the baseline (unchanged).
- Scripted playthrough: see the result line at the end of this file.

## Total seconds saved

About 104 s (1.7 minutes) of the 109 s proposed. The 4.6 s not taken is the "Who you are" card.

## Playthrough result

`?auto=1` in headless Chromium: reached "chapter 7 DONE at stage 75" and `ALLDONE errors=0 pages=21/21`. No script errors, no stalls (about 42 s).

## Round 2 (30 November 2026)

The owner said to do the rest too and that new voice clips will be recorded where needed. Only `games/eventide/src/main.js` was changed. Nothing was committed. Every unlock line stays untouched.

### Changed card: "Who you are" (`main.js`, the once-per-device card after Start)

Old paragraphs: 1 "You are a child who lives near Slipe Pen Road, in Kingston." / 2 "Gran visits her friend at the Eventide Home. You go with her." / 3 "You and Gran are fictional. The Home and the fire are real."

Deleted paragraph 2 (whole paragraph, no rewording), saving about 4.6 s. The card is read as one clip, so it needs a new recording from this exact text.

**Final text for the new clip**

- Title: Who you are
- Paragraph 1: You are a child who lives near Slipe Pen Road, in Kingston.
- Paragraph 2: You and Gran are fictional. The Home and the fire are real.
- Button: Begin (unchanged)

(Read aloud as: "Who you are. You are a child who lives near Slipe Pen Road, in Kingston. You and Gran are fictional. The Home and the fire are real.")

The required statement is kept. The fact the paragraph carried (Gran visits her friend) is still said by the chapter title sub, Gran's first talk and the journal page "You and Gran".

### Second-tier rows

Every other row on the report's cut list was already applied in round 1 (see the tables above). No further whole-line deletions were available that do not touch an unlock line. Kayla's "Thank you for telling me who they were." (`unlock: 'journey'`) was left, as the report advised.

### Films

Eventide has no film with silent opening seconds (its captions are chapter 4 captions, not a timed film). Nothing retimed.

### Checks

- `node tools/build.mjs eventide --dev`: builds.
- `npm test`: npm test: 358 pass, 1 fail. The one failure is 'nanny: every character line has a recording' (SAY.n7 'Far below, soldiers stand in the town.'), from another agent's in-progress edit in games/nanny/src; the other 358 pass, including every Eventide, Windrush and Selassie test. Content lint 43 findings, 0 new since the baseline.
- Scripted playthrough: `?auto=1` in headless Chromium: "chapter 7 DONE at stage 75", `ALLDONE errors=0 pages=21/21`, no stall, no script errors (about 30 s).
