# Air Jamaica: length cuts applied (30 November 2026)

Applied from `docs/reviews/length-20261130/air-jamaica.md`, as the owner asked: "do the sure cuts and the biggest wins per game". Files changed: games/air-jamaica/src/content.js and steps.js. Nothing else was touched. No commit was made.

## Result

- **Sure rows applied: 51 of 51** (every row in the report's "sure" table, risk none).
- **Seconds saved (words / 2.6, as in the report): 150 s** (132 s of voiced speech and captions, 18 s of your own lines, which are shown but not voiced). A voiced line also has a gap and a gesture, so the real saving is a little more.
- Only whole lines or whole items were deleted. Nothing was reworded. Every conversation keeps at least one line, and every look keeps its card.
- The voice clips for deleted lines are left in the voice files, unused. The mood maps in `tools/audio/` were not touched.
- The "biggest wins" the report names are the same sure rows (the repeated captions and goal-restating lines), so there were no extra edits beyond them.

## What was deleted

File names are in the report; each row below is the exact text deleted from the source.

| # | Ch | Where (report) | Exact text deleted | Seconds |
|---|---|---|---|---|
| 1 | 1 | content.js:60 (TALK 10, Aunt Marcia) | "Air Jamaica is a Jamaican airline for Jamaican people." | 3.5 |
| 2 | 1 | content.js:61 (TALK 10, Aunt Marcia) | "Mr Hines is by the steps. Say hello." | 3.1 |
| 3 | 1 | content.js:67 (TALK 11, You) | "Why are they blue and white?" (your line, shown not voiced) | 2.3 |
| 4 | 1 | content.js:68 (TALK 11, Mr Hines) | "Blue and white, with the airline's name on them." | 3.5 |
| 5 | 1 | content.js:70 (TALK 11, You) | "What do you do, Mr Hines?" (your line, shown not voiced) | 2.3 |
| 6 | 1 | content.js:71 (TALK 11, Mr Hines) | "I work on the ground. I put out the steps." | 3.8 |
| 7 | 1 | content.js:72 (TALK 11, Mr Hines) | "Now look along the line of crew. What a sight!" | 3.8 |
| 8 | 1 | content.js:77 (TALK 13, Captain Ross) | "Good morning, young lady. Come to see us off?" | 3.5 |
| 9 | 1 | content.js:78 (TALK 13, You) | "Are you the pilot, sir?" (your line, shown not voiced) | 1.9 |
| 10 | 1 | content.js:82 (TALK 13, You) | "Where is the plane going?" (your line, shown not voiced) | 1.9 |
| 11 | 1 | content.js:83 (TALK 13, Captain Ross) | "Up over the sea, and then north." | 2.7 |
| 12 | 1 | content.js:84 (TALK 13, Captain Ross) | "Look at the bird on our tail on your way." | 3.8 |
| 13 | 1 | content.js:85 (TALK 13, Captain Ross) | "Then go up to your Mum in the waving gallery." | 3.8 |
| 14 | 1 | content.js:94 (TALK 15, Mum) | "We stand up high and watch the planes leave." | 3.5 |
| 15 | 1 | content.js:382 (FILMS.takeoff, caption at 0 s) | "The waving gallery, Palisadoes Airport. 1 April 1969." (caption) | 3.1 |
| 16 | 1 | steps.js:82 (LOOKS.crew say[1]) | "Yellow, pink and green, side by side." | 2.7 |
| 17 | 1 | steps.js:83 (LOOKS.crew lines[0]) | "Yellow, hot pink and lime green dresses, one after another." | 3.8 |
| 18 | 2 | steps.js:89 (LOOKS.panel say[1]) | "Dials, dials, and more dials." | 1.9 |
| 19 | 2 | steps.js:95 (LOOKS.levers say[0]) | "Between the two seats there are four levers." | 3.1 |
| 20 | 2 | content.js:412 (FILMS.landing, caption at 0 s) | "On the flight deck, high over the sea." (caption) | 3.1 |
| 21 | 3 | content.js:450 (FILMS.reveal, caption at 0 s) | "December 1994. Kingston." (caption) | 1.2 |
| 22 | 3 | content.js:131 (TALK 40, You) | "Aunt Marcia, the colours are all new!" (your line, shown not voiced) | 2.7 |
| 23 | 3 | content.js:133 (TALK 40, Aunt Marcia) | "They gave the planes a whole new look." | 3.1 |
| 24 | 3 | content.js:144 (TALK 41, Mr Hines) | "The new owners want every flight on time." | 3.1 |
| 25 | 3 | content.js:145 (TALK 41, Mr Hines) | "Go round the front and read her name." | 3.1 |
| 26 | 3 | steps.js:115 (LOOKS.tail94 say[1]) | "The tail is dark blue now." | 2.3 |
| 27 | 3 | steps.js:116 (LOOKS.tail94 lines[2]) | "Yellow, orange and pink bands sweep up from the body." | 3.8 |
| 28 | 3 | steps.js:121 (LOOKS.nose say[1]) | "Big round letters, pink and blue." | 2.3 |
| 29 | 3 | content.js:467 (FILMS.newflight, caption at 0 s) | "Norman Manley Airport, Kingston. December 1994." (caption) | 2.3 |
| 30 | 3 | content.js:385 (FILMS.newflight, caption at 17 s) | "It turns out onto the runway." (caption) | 2.3 |
| 31 | 3 | content.js:386 (FILMS.newflight, caption at 32.5 s) | "The engines roar. Faster and faster!" (caption) | 2.3 |
| 32 | 4 | content.js:104 (TALK 50, Mum) | "He serves Jamaican food, up in the sky." | 3.1 |
| 33 | 4 | content.js:107 (TALK 50, Mum) | "It is in the pocket in front of your seat." | 3.8 |
| 34 | 4 | steps.js:110 (LOOKS.magazine lines[1]) | "Air Jamaica first flew on 1 April 1969." | 3.1 |
| 35 | 4 | steps.js:110 (LOOKS.magazine lines[2]) | "The Doctor Bird on the tail is called the Love Bird." | 4.2 |
| 36 | 4 | steps.js:110 (LOOKS.magazine lines[3]) | "In 1994 new owners gave the planes new colours." | 3.5 |
| 37 | 4 | steps.js:110 (LOOKS.magazine lines[5]) | "Go and meet him at the front." | 2.7 |
| 38 | 4 | content.js:113 (TALK 52, You) | "Are you on every flight?" (your line, shown not voiced) | 1.9 |
| 39 | 4 | content.js:114 (TALK 52, Chef Bailey) | "Only some. Today I am on yours!" | 2.7 |
| 40 | 4 | content.js:116 (TALK 52, Chef Bailey) | "Come and see what is on my trolley." | 3.1 |
| 41 | 4 | steps.js:104 (LOOKS.trolley lines[3]) | "The chef asks you to take the ackee and saltfish to Mr Clarke." | 5.0 |
| 42 | 4 | content.js:122 (TALK 55, You) | "Chef Bailey is on the plane with us." (your line, shown not voiced) | 3.1 |
| 43 | 5 | content.js:153 (TALK 70, Aunt Marcia) | "Jamaica could not keep paying for it." | 2.7 |
| 44 | 5 | content.js:157 (TALK 70, Aunt Marcia) | "Open my old box on the table. I kept something." | 3.8 |
| 45 | 5 | content.js:166 (TALK 72, You) | "The very last one?" (your line, shown not voiced) | 1.5 |
| 46 | 5 | content.js:167 (TALK 72, Mum) | "Yes. Aunt Marcia flew on the first day." | 3.1 |
| 47 | 5 | content.js:168 (TALK 72, Mum) | "We fly on the last." | 1.9 |
| 48 | 6 | content.js:176 (TALK 90, Mum) | "Say hello to Mr Grant across the aisle." | 3.1 |
| 49 | 6 | content.js:181 (TALK 91, Mr Grant) | "Good evening, young lady." | 1.5 |
| 50 | 6 | content.js:186 (TALK 91, Mr Grant) | "Look out of the window. We are nearly home." | 3.5 |
| 51 | 6 | steps.js:134 (LOOKS.window lines[2]) | "The plane starts to come down toward Kingston." | 3.1 |

## Notes on the edits

- Rows 30 and 31 (the two new-look take-off captions): the report gave content.js:385 and 386, but those lines are in the first-flight film (FILMS.takeoff). The report's reason says to cut the repeat in chapter 3, so I deleted the two captions from FILMS.newflight and kept them in FILMS.takeoff. The first-flight film keeps "It turns out onto the runway." and "The engines roar. Faster and faster!".
- Row 19 (LOOKS.levers say[0]) was the only item in that look's say list, so `say` is now empty (`say: []`). The look still plays: engine/lookshot.js and `SV.lookLines` join `say` and `lines`, and the look keeps its three card lines ("Each lever with a black knob is for one engine." and the two after it). The on-screen goal still names the four levers.
- Row 16 and 17 (the crew look) leave `say: ["The crew stand in a long bright line."]` and two card lines (white gloves and bag, the uniform designer). The colours are still told once by Aunt Marcia.
- Row 43: "Jamaica could not keep paying for it." also sits in the journal page text (content.js, the `simple` list). Only the talk line was deleted.
- Talk endings after the cuts: Aunt Marcia's first talk ends on the DC-8 line, Captain Ross's ends on "Jamaican pilots fly with us too." (a judgement row, kept), Mum's gallery talk ends on "Maybe. Wave anyway. Here she goes!". Every talk still has at least two lines.

## Skipped, and why

- All 14 judgement rows (about 34 s voiced, 3 s your own lines): not 'sure'.
- The end card row (CARDS.end, two lines, 8.8 s): a card is one voice clip, so it needs a new recording.
- Nothing in the sure table was skipped.

## Checks

- Build: `node tools/build.mjs air-jamaica --dev` builds with no errors.
- `npm test` at the repo root: **359 pass, 0 fail**, lint 0 new findings (run after all three games were edited).
- Scripted playthrough (`?auto=1`, all six chapters): **reached `AUTO END 96` ("The last flight home.") with no page errors or console errors, in about 75 s, but only with a temporary local patch to `places.js`** (see the next section). With `places.js` exactly as committed, the playthrough cannot run at all.

## A fault found that is not from these cuts

`games/air-jamaica/src/places.js`, function `arrival()` (lines 723 to 738 at commit `de291cbd`, "film lighting ... engine roar under the mix", 30 November 2026 18:06): the commit pasted the exhaust block from `scene()` into `arrival()`. In `arrival()` the names `later`, `S` and `shut` do not exist, so the place throws `ReferenceError: later is not defined` as soon as it is built. I ran `?auto=1` and `?auto=1&one` through `?auto=6&one` with the file as committed: every run threw this error and none finished (chapter 1 did not finish either), so the game does not get going at this commit. The live site (`origin/main`, 24 November) does not have this commit, so the live game is not affected until this is pushed.

The block in `arrival()` is dead code: its `exhaust` function is never called there (`scene()` already wires the exhaust, at line 207). For the check above I deleted lines 723 to 738 of `places.js` for one test run, saw `AUTO END 96` with no errors, then put `places.js` back exactly as committed (`git diff` shows it unchanged) and rebuilt. I did not fix it, because it is outside these cuts and outside the files I was asked to touch. The fix for the owner or the Air Jamaica session is to delete that duplicate block in `arrival()`.


## Round 2 (30 November 2026)

The owner said to do the rest too, and that new voice clips will be recorded where needed. Files changed: `games/air-jamaica/src/content.js` and `steps.js`. `places.js` was not touched. Nothing was reworded: every cut is a whole line, caption, look item or card paragraph. No commit was made.

### Judgement rows applied: 14 of 14 (34 s voiced, 3 s of your own lines)

| # | Where | Exact text deleted | Seconds |
|---|---|---|---|
| 1 | content.js, TALK 13 (Captain Ross) | "Jamaican pilots fly with us too." | 2.3 |
| 2 | content.js, TALK 10 (Aunt Marcia) | "Fifty-eight of us start work today." | 2.3 |
| 3 | content.js, FILMS.landing, caption at 14 s | "The thin strip of land grows bigger." | 2.7 |
| 4 | content.js, FILMS.reveal, caption at 2.9 s | "New colours for Air Jamaica." | 1.9 |
| 5 | content.js, TALK 40 (You) | "Is the bird still on the tail?" (your line) | 2.7 |
| 6 | content.js, TALK 40 (Aunt Marcia) | "You will see. Say hello to Mr Hines first." | 3.5 |
| 7 | steps.js, LOOKS.trolley say[1] | "It smells like home." | 1.5 |
| 8 | steps.js, LOOKS.magazine say[1] | "It opens on a story about the airline." | 3.1 |
| 9 | steps.js, LOOKS.panel lines[2] | "The row in the middle is for the four engines." | 3.8 |
| 10 | content.js, TALK 55 (Mr Clarke) | "I am going to Toronto to see my daughter." | 3.5 |
| 11 | content.js, TALK 90 (Mum) | "Tia, this is it. The last Air Jamaica flight home." | 3.8 |
| 12 | content.js, TALK 91 (Mr Grant) | "I waved from the waving gallery." | 2.3 |
| 13 | steps.js, LOOKS.window lines[0] | "The sun is going down." | 1.9 |
| 14 | content.js, FILMS.lastlanding, caption at 24 s | "The plane slows down." | 1.5 |

Talks after the cuts, each with at least one line: TALK 13 keeps two, TALK 10 keeps five, TALK 40 keeps two, TALK 55 keeps three, TALK 90 now opens on your own line "It feels so quiet." and keeps Mum's "I wanted to fly on the Love Bird one more time.", TALK 91 keeps three. Looks: every look keeps its card (the panel keeps two card lines, the window keeps "Lights shine along the coast of Jamaica.", the trolley and the magazine keep their opening story line).

### Card changed (needs one new clip): CARDS.end, 8.8 s saved

Deleted paragraphs: "A bird on the tail, food that tasted like home, and a warm welcome." and "The planes went to another airline. The memories stayed." (both are in the last journal page "What Jamaica kept").

Exact final text, to record (title, a full stop, then the paragraphs joined by a space):

- Title: `The last flight home`
- Paragraph 1: `Air Jamaica flew its own jets from 1969 to 2010.`
- Paragraph 2: `What would you keep?`

Read aloud as one clip: "The last flight home. Air Jamaica flew its own jets from 1969 to 2010. What would you keep?" No other card was changed.

### Film retimed: FILMS.reveal (10 s to 9 s)

`Q.films.reveal` in places.js is an empty function (the plane stands still), so the film is plain data. With its opening caption (2.9 s) and the 0 s caption (round 1) both gone, it opened on 5.2 s with no words. Everything from the second shot on moved 1.0 s earlier and the first glide is 1.6 s instead of 2.6 s.

| | Old | New |
|---|---|---|
| captions | 2.9 (cut), 5.2 "Yellow, orange, pink and blue.", 7.8 "And on the tail, the bird." | 4.2 and 6.8 (same text, same clip keys `reveal-5_4` and `reveal-7_8`, so the recorded clips still play) |
| shots | 0, 2.6, 5.2, 7.8, 10 | 0, 1.6, 4.2, 6.8, 9 |
| fov | 0, 5.2, 7.8, 10 | 0, 4.2, 6.8, 9 |
| sounds | begin 0.4, cheer 7.8 | begin 0.4, cheer 6.8 |
| duration | 10 | 9 |

Looked at with `?shot=film&key=reveal&at=5&ui=1`: the tail and the caption "Yellow, orange, pink and blue." show together, no errors. Its score (`scores/score-reveal.mp3`) is unchanged and is simply cut a second earlier.

### Films skipped, and why

- FILMS.takeoff (46 s), FILMS.newflight (46 s), FILMS.landing (46 s) and FILMS.lastlanding (63 s) were not retimed. Each is driven by clock constants in `places.js` (`RUN.t0`, `RUN.lift`, `jetAt(t)`, `flight(t)`, `Q.jetKeys` key times, the touchdown bump at 28.5 s), and I was told not to touch `places.js`. They stay as long as they were, so cut captions only make them quieter. FILMS.takeoff now opens on 6.1 s with no caption, the new-look take-off on 4.9 s.

### Skipped

- Nothing in the judgement table or the card list was skipped. Quoted fictional statements and the "Chef Bailey is a real person" note were not touched (journal and first card).

### Checks

- `node tools/build.mjs air-jamaica --dev`: builds, no errors.
- `?auto=1` (all six chapters): reached `AUTO END 96` ("The last flight home.") in about 2 minutes with no page errors and no console errors (a clean run with the `places.js` fix in place).
- `npm test`: 359 tests, 358 pass, 1 fail, and the one failure is `nanny: every character line has a recording` (`SAY.n7`), from another agent's work on Nanny Town, not from these three games.
