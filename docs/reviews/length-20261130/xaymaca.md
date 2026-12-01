# Xaymaca, 1503: length review, 30 November 2026

Read-only review. Nothing under games/ or engine/ was changed. Sources read: games/xaymaca/src/content.js (talk, films, cards, journal, quiz), games/xaymaca/src/steps.js (goals and every look), games/xaymaca/src/main.js and narration.js (how cards, intros and chapter ends play), engine/chapter-end.js, engine/storyvoice.js, engine/scene-warning.js, and games/xaymaca/voice-lines.json (the narrator clips, keyed by exact text).

## Summary

The game is about **10.6 minutes of speech** (9.8 without the closing quiz) plus 203 seconds of film run time, in seven chapters. The owner's own trim of the crossing film today (30 November: "the second night" said twice) shows the same fault the review finds elsewhere: a film caption says a fact, and a talk or look a moment later says it again. The cuts below remove repeats only. Every fact stays in at least one place and in the journal. The sacred-object rule (the zemi's sourced meaning is shown, no ceremony) and the "Columbus has no invented words" rule are not touched.

## Where the speech is, by chapter

Estimated at 2.6 words a second. "Speech" is every spoken or captioned line a player meets in the chapter: the title card and introduction, conversations, the lines of each look, film captions, the note and final cards, and the closing quiz. "Film run" is how long the films last, which is longer than their speech because shots hold between captions. The last column is what the first-tier cuts below would save.

| Chapter | Intro | Talk | Looks | Film speech | Cards | Quiz | Speech total | Film run | First-tier saving |
|---|---|---|---|---|---|---|---|---|---|
| 1. Ships on the bay | 16.9s | 41.2s | 42.3s | 21.2s | 0.0s | - | 2.0 min | 35s | 25.0s |
| 2. Bread for bells | 6.5s | 81.5s | 13.1s | 12.3s | 0.0s | - | 1.9 min | 28s | 16.2s |
| 3. The paddlers | 4.6s | 25.0s | 0.0s | 23.5s | 0.0s | - | 0.9 min | 43s | 6.5s |
| 4. The ten canoes | 6.2s | 51.5s | 0.0s | 8.8s | 0.0s | - | 1.1 min | 24s | 6.9s |
| 5. The red moon | 5.4s | 56.5s | 0.0s | 19.2s | 0.0s | - | 1.4 min | 44s | 7.3s |
| 6. When the ships left | 7.7s | 30.8s | 11.2s | 10.0s | 0.0s | - | 1.0 min | 29s | 6.9s |
| 7. Back in 2026 | 4.6s | 36.2s | 33.1s | 0.0s | 18.1s | 45.8s | 2.3 min | 0s | 14.6s |
| **Whole game** | | | | | | | **10.6 min** | 203s | **83.5s** |

### Where it is longest

- **Chapter 2, Bread for bells (1.9 min, 81.5 s of talk).** Three conversations in a row (Cousin, the interpreter, Diego Mendez) carry the whole chapter. The Mendez conversation is 10 lines and 31.5 s because each of his three Spanish lines is followed by the interpreter's English. After the trade film, the bell look then says the film's two captions again.
- **Chapter 1, Ships on the bay (2.0 min).** The opening card is the longest in the game (16.9 s), then a 35 s film whose first captions say what the card and the place caption say ("June 1503", "something is coming", "riding low", "sinking"), then three conversations that say the sailors ran the ships onto the sand, are building roofs, and have nothing to eat, each of which the film or the look has just shown.
- **Chapter 7, Back in 2026 (1.5 min plus the quiz).** The bammy point is made by the sign look, Miss Sharon, the final card and the quiz, and the journal. The sign look opens with two lines that only introduce the panel.

### Patterns found

1. **A chapter introduction repeated as the first line of the first talk.** Cousin at stage 20 ("The strangers stay on their ships") and the interpreter at stage 50 ("The Admiral called your leaders today") say the introduction again in different words. Miss Sharon's welcome (stage 70) repeats the place caption.
2. **Film caption, then the same fact in the next talk or look.** The mutiny film says "Ten canoes. Our people made them." then Grandmother says it; the leave film says "Every stranger is on board." then Grandmother says "They are gone. All of them."; the trade film says "And for a big basket, a little bell." then the bell look says it, and "Red and yellow glass" is said by both; the moon film says "People run down the path with food." and the next talk says it again.
3. **Film captions that say what the screen already says**: the date and place in the first caption of arrival, moon and leave, which the chapter's place caption on screen shows.
4. **Goal repeats at the end of talks**: "Come. Turn the bread for me first." ("Turn the cassava bread on the griddle." is the goal), "Go and look from the rock.", "Bring the basket of bread to the canoe.", "Take him his calabash of water. Fill it at the stream.", "Come. It is rising."
5. **Bammy** is said by the journal, the sign look, Miss Sharon, the final card and the quiz question.

### Conversations over the limit (more than 8 lines or 35 seconds)

- Stage 26, mendez: 10 lines, 31.5s

## Proposed cuts, first tier (sure)

Each row is a whole line, so no line is reworded: a cut leaves an unused voice clip and nothing else. The "line" column points at the source line that holds the text (a talk, a look or a film's caption list sits on one source line). Seconds are words over 2.6.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/xaymaca/src/content.js:145 (film arrival caption 1 (t=0)) | Maima, on the hill above the bay. June 1503. | The place caption on screen ("Maima, above St Ann's Bay · June 1503") and the chapter card say it. | 3.5 | none |
| games/xaymaca/src/content.js:145 (film arrival caption 2 (t=6)) | Something is coming around the point. | The chapter introduction has just said it ("Down on the bay, something strange is coming.") and the goal says "Something is coming into the bay." | 2.3 | none |
| games/xaymaca/src/content.js:145 (film arrival caption 4 (t=17)) | They sit low in the water. They are sinking. | Says "They sit low in the water" right after caption 3 ("riding low in the water"). The ships journal page says they were sinking. | 3.5 | none |
| games/xaymaca/src/content.js:38 (talk 10 gran line 4) | Grandmother: They will need food. Everyone needs food. | Cousin says it two steps later ("they have nothing to eat") and the next chapter introduction says "They are hungry." | 2.7 | none |
| games/xaymaca/src/content.js:39 (talk 12 cousin line 3) | Cousin: They ran the ships onto the sand. On purpose. | The arrival film has just shown it ("The sailors are steering them straight onto the sand."). | 3.5 | none |
| games/xaymaca/src/content.js:40 (talk 15 cousin line 1) | Cousin: They are building roofs on their ships. Like houses! | The look "The two ships" has just said it ("They are tying straw roofs onto the decks."). The player's next line "So they are staying." still follows. | 3.5 | none |
| games/xaymaca/src/steps.js:78 (look lookout line 3) | The ships sit in the water, side by side. | Same as film caption 6 ("Side by side, and propped up with poles."). | 3.5 | none |
| games/xaymaca/src/steps.js:77 (look buren line 4) | One side is golden. Now the other. | Narrates the picture. Line 3 has just said the cake bakes on the griddle. | 2.7 | none |
| games/xaymaca/src/content.js:42 (talk 20 cousin line 1) | Cousin: The strangers stay on their ships. They do not come ashore. | The chapter introduction has just said it: "The strangers stay on their ships." | 4.2 | none |
| games/xaymaca/src/content.js:156 (film trade caption 2 (t=5)) | Out to the ships, with the bread. | Repeats the goal "Out to the ships." and Cousin's talk ("So we go out to them, in the canoe."). | 2.7 | none |
| games/xaymaca/src/steps.js:79 (look bell line 2) | The sailors gave it for the big basket of bread. | The trade film has just said it ("And for a big basket, a little bell."). | 3.8 | none |
| games/xaymaca/src/steps.js:79 (look bell line 4) | Cousin also got red and yellow glass beads. | The trade film has just said it ("Bread for beads. Red and yellow glass."). | 3.1 | none |
| games/xaymaca/src/content.js:44 (talk 26 mendez line 6) | The interpreter: I will tell him your words. | Filler between a question and its answer. The interpreter has already shown that he passes words on (line 3). | 2.3 | none |
| games/xaymaca/src/content.js:48 (talk 33 cousin line 4) | Cousin: When the moon is round, think of me paddling. | Second line making the same point as line 3 ("Watch the sea for me. I will watch the moon."). | 3.5 | none |
| games/xaymaca/src/content.js:180 (film crossing caption 2 (t=6)) | So hot. The water is gone too soon. | Says the water is gone, as caption 1 does ("their drinking water ran out"), and the journal "The crossing" page does ("It was very hot, and the water ran out."). | 3.1 | none |
| games/xaymaca/src/content.js:50 (talk 42 gran line 2) | Grandmother: They took ten canoes. Canoes our people made. | The mutiny film has just said it ("Ten canoes. Our people made them."). | 3.1 | none |
| games/xaymaca/src/content.js:51 (talk 44 cacique line 1) | The cacique: The strangers eat and eat. Their bellies have no bottom. | Line 2 makes the same point with the real fact ("One of them eats as much as twenty of us.", from Ferdinand Columbus; it is on the cacique journal page). | 3.8 | none |
| games/xaymaca/src/content.js:54 (talk 50 interp line 1) | The interpreter: The Admiral called your leaders today. I spoke his words. | The chapter introduction has just said it: "The strangers' leader has sent for the leaders of the villages." | 3.8 | none |
| games/xaymaca/src/content.js:203 (film moon caption 1 (t=0)) | The night of 29 February 1504. | The place caption on screen ("Maima · the night of 29 February 1504") and the journal say it. | 2.3 | none |
| games/xaymaca/src/content.js:203 (film moon caption 4 (t=17)) | The shadow grows. | Repeats caption 3 ("The shadow is growing."). | 1.2 | none |
| games/xaymaca/src/content.js:59 (talk 60 gran line 5) | Grandmother: Now look. Another ship has come into the bay. | The chapter introduction ("Now a new ship is in the bay."), the goal ("Look at the new ship from the rock.") and the look ("A new ship is anchored by the old wrecks.") all say it. | 3.5 | none |
| games/xaymaca/src/content.js:224 (film leave caption 1 (t=0)) | 28 June 1504. | The place caption on screen ("Maima · June 1504") says it. | 1.2 | none |
| games/xaymaca/src/content.js:60 (talk 64 gran line 1) | Grandmother: They are gone. All of them. | The film has just said it ("Every stranger is on board."). | 2.3 | none |
| games/xaymaca/src/content.js:62 (talk 70 guide line 1) | Miss Sharon: Welcome to Seville Heritage Park, St Ann's Bay. | Greeting. The place caption on screen says "Seville Heritage Park, St Ann's Bay · 2026". | 3.1 | none |
| games/xaymaca/src/steps.js:82 (look sign line 1) | The Legacy of the Taino. You read the big panel. | Reads out the panel's title, which is on screen and in the look's heading. | 3.8 | none |
| games/xaymaca/src/steps.js:82 (look sign line 2) | It says the Taino left their mark on Jamaica today. | A lead-in to the three lines that say what it says. | 3.8 | none |
| games/xaymaca/src/content.js:63 (talk 73 guide line 6) | Miss Sharon: And every time you eat bammy, you eat their bread. | The sign look has just said "Bammy... come from the Taino"; the final card ends on bammy; the quiz asks about it; the journal says it. | 3.8 | none |

**First-tier total: 83.5 seconds saved** (1.4 min). The film caption cuts also leave gaps in the films. If the shots are retimed to close them (a code change in the film data), the films get shorter by up to about 45.0s more.

## Second tier (judgement calls, still no lost fact)

These repeat the goal banner or say a point twice. Cut them for a leaner game; leave them if you want the warmth.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/xaymaca/src/content.js:38 (talk 10 gran line 5) | Grandmother: Come. Turn the bread for me first. | Repeats the goal "Turn the cassava bread on the griddle." | 2.7 | none |
| games/xaymaca/src/content.js:39 (talk 12 cousin line 4) | Cousin: Go and look from the rock. You can see them working. | Repeats the goal "Look down at the ships from the rock." | 4.2 | none |
| games/xaymaca/src/steps.js:78 (look lookout line 1) | Far below, men are busy on the ships. | Describes the picture ("Far below, men are busy on the ships."). | 3.1 | none |
| games/xaymaca/src/steps.js:76 (look zemi line 2) | It is carved from very hard, dark wood. | Describes the material only; the journal "Zemis" page has it ("carved from guayacan, a very hard wood"). The line that gives its meaning ("The Taino believed a zemi held a spirit.") is kept. | 3.1 | none |
| games/xaymaca/src/content.js:42 (talk 20 cousin line 5) | Cousin: Bring the basket of bread to the canoe. | Repeats the goal "Carry the basket of bread to the canoe." | 3.1 | none |
| games/xaymaca/src/content.js:43 (talk 25 interp line 1) | The interpreter: Do not be afraid. I speak your words. | Greeting. The journal page "The interpreter" says he speaks for both sides. | 3.1 | none |
| games/xaymaca/src/content.js:44 (talk 26 mendez line 9) | Diego Mendez: Pagaré bien a los remeros. | A third Spanish line and its English. The point (he needs paddlers) is made by lines 3 and 4. These words are imagined and no source gives them. | 1.9 | none |
| games/xaymaca/src/content.js:44 (talk 26 mendez line 10) | The interpreter: He will pay the paddlers well. | A third Spanish line and its English. The point (he needs paddlers) is made by lines 3 and 4. These words are imagined and no source gives them. | 2.3 | none |
| games/xaymaca/src/content.js:47 (talk 30 gran line 5) | Grandmother: Take him his calabash of water. Fill it at the stream. | Repeats the goal "Fill Cousin's calabash at the stream, and bring it to him." | 4.2 | none |
| games/xaymaca/src/content.js:48 (talk 33 cousin line 1) | Cousin: Water and cassava. Now I have all I need. | Repeats the goal and what the player has just done. | 3.5 | none |
| games/xaymaca/src/content.js:168 (film depart caption 1 (t=0)) | Six Spaniards and ten paddlers in each. | Also in Mendez's talk ("Ten for each canoe"), the journal "The paddlers" page and the quiz. | 2.7 | none |
| games/xaymaca/src/content.js:50 (talk 42 gran line 3) | You: Where are they going? | The mutiny film has just said "They paddle away east."; the question and its answer say it again. | 1.5 | none |
| games/xaymaca/src/content.js:50 (talk 42 gran line 4) | Grandmother: East, where Cousin went. To cross the sea. | The mutiny film has just said "They paddle away east."; the question and its answer say it again. | 3.1 | none |
| games/xaymaca/src/content.js:52 (talk 45 runner line 1) | A runner: I ran from the east. Two days without stopping. | Colour. Line 2 makes the point. | 3.5 | none |
| games/xaymaca/src/content.js:56 (talk 52 gran line 5) | Grandmother: Come. It is rising. | Repeats the goal "The moon is rising." | 1.5 | none |
| games/xaymaca/src/content.js:57 (talk 55 gran line 1) | Grandmother: You see? It came back, as I said. | The moon film has just shown the shadow slide away. | 3.1 | none |
| games/xaymaca/src/content.js:203 (film moon caption 6 (t=29)) | People run down the path with food. | Grandmother's next talk has the player say it ("Everyone ran down with food."); the journal says it. | 2.7 | none |
| games/xaymaca/src/content.js:59 (talk 60 gran line 4) | Grandmother: We did not take a side. It was their quarrel. | Second line making the same point as line 3 ("We stood with our spears and watched."); the journal "The fight on the hill" page says it. | 3.8 | none |
| games/xaymaca/src/content.js:224 (film leave caption 5 (t=23)) | The bay is quiet again. | Caption 4 and Grandmother's next talk say the bay is quiet and the ships are gone. | 1.9 | none |
| games/xaymaca/src/content.js:137 (card end line 3) | Here in Jamaica, part of the story is still with us. | Says the same as line 4 (a part of the story is still with us, in bammy). Taking out a line changes the card's recording, so that one clip is made again. | 4.2 | none |
| games/xaymaca/src/content.js:236 (quiz 2) | What did the Taino trade for glass beads? (Gold / Cassava bread / Horses) Why: Two or three beads bought a cake of cassava bread. | Told in the trade film, the bell look and the journal. | 8.5 | none |
| games/xaymaca/src/content.js:237 (quiz 3) | How many Taino paddlers went in each canoe? (Two / Ten / Fifty) Why: Ten paddlers and six Spaniards in each canoe. | Told in Mendez's talk, the depart film, the journal and the first quiz why-line. | 7.3 | none |

**Second-tier total: 75.0 seconds.** Both tiers together: **158.5 seconds (2.6 min)**, from 10.6 min to about 7.9 min of speech. Second-tier film cuts free up to 18.0s more film run if retimed.

## What each conversation looks like after the cuts

| Conversation | Lines now | After first tier | After both | Seconds now | After first tier | After both |
|---|---|---|---|---|---|---|
| stage 10 gran | 5 | 4 | 3 | 14.6 | 11.9 | 9.2 |
| stage 12 cousin | 4 | 3 | 2 | 14.2 | 10.8 | 6.5 |
| stage 15 cousin | 4 | 3 | 3 | 12.3 | 8.8 | 8.8 |
| stage 20 cousin | 5 | 4 | 3 | 15.4 | 11.2 | 8.1 |
| stage 25 interp | 6 | 6 | 5 | 21.2 | 21.2 | 18.1 |
| stage 26 mendez | 10 | 9 | 7 | 31.5 | 29.2 | 25.0 |
| stage 30 gran | 5 | 5 | 4 | 13.1 | 13.1 | 8.8 |
| stage 33 cousin | 4 | 3 | 2 | 11.9 | 8.5 | 5.0 |
| stage 42 gran | 5 | 4 | 2 | 15.4 | 12.3 | 7.7 |
| stage 44 cacique | 5 | 4 | 4 | 15.8 | 11.9 | 11.9 |
| stage 45 runner | 7 | 7 | 6 | 20.4 | 20.4 | 16.9 |
| stage 50 interp | 6 | 5 | 5 | 20.0 | 16.2 | 16.2 |
| stage 52 gran | 5 | 5 | 4 | 13.8 | 13.8 | 12.3 |
| stage 55 gran | 4 | 4 | 3 | 13.1 | 13.1 | 10.0 |
| stage 60 gran | 5 | 4 | 3 | 16.5 | 13.1 | 9.2 |
| stage 64 gran | 6 | 5 | 5 | 14.2 | 11.9 | 11.9 |
| stage 70 guide | 5 | 4 | 4 | 15.0 | 11.9 | 11.9 |
| stage 73 guide | 6 | 5 | 5 | 21.2 | 17.3 | 17.3 |

No conversation is emptied, so every "Talk to X" step still completes.

## Keep list: looks repeated, but do not cut

- **Opening card** (16.9 s: "You are a child of Maima... You and your family are fictional. The ships, the canoes and the red moon were real."). The journal says it too, but this is the one place a player is told before starting. Keep.
- **The zemi look line 4** ("The Taino believed a zemi held a spirit.") and line 5 ("Grandmother keeps it safe while the strangers are here."). The meaning of a sacred object is shown with its source (owner, 26 November 2026); no ceremony is shown.
- **The interpreter's lines at stage 50, lines 2 to 4** ("He said his God is angry with you... tonight the moon will show that anger."). Columbus has no invented words; what he said comes only through the interpreter, close to Ferdinand's report. Keep exactly.
- **The first Mendez Spanish and English pair** (lines 2 and 3) and the second (lines 7 and 8): the game's rule is that his few Spanish lines are imagined and the interpreter says them in English. Keep the device; only the third pair is a second-tier cut.
- **Miss Sharon at stage 73, lines 1 to 5** and the final card's second line ("The written accounts we have come from the Spanish."): the honest account of what happened to the Taino, and that every written source is Spanish. Keep.
- **The crossing film's captions "Diego Méndez later wrote..." and "Did Cousin reach it? Nobody wrote it down."** Keep: the first names the source, the second is the story's central silence.
- **Grandmother's recorded lines** (voices/grandmother-01.mp3 to grandmother-04.mp3) are used by stage 10. Cutting line 4 leaves `grandmother-03.mp3` unused; nothing else points at it.

No spoken line carries an unlock. Journal pages unlock from the `journal` field of each step row (steps.js), the `page` field of each look, and the `journal` field of each film. Every cut above leaves those fields alone. No line carries a goal trigger: a "Talk to X" step completes when the conversation is opened, and no conversation is emptied (see the table above).

## Bigger options that need a code change (not counted above)

1. **Retime the films after the caption cuts.** The arrival film (35 s) would have three captions left in 35 s after the first tier; the moon film (44 s) five (four after both). The "film run time freed" figure above is the most retiming could give back. The cut captions have clip names in the film data (for example `arrival-01`, `full-moon-17`); a cut leaves those clips unused.
2. **Film run time is 203 s** over seven films. The moon film (44 s) is the longest.
3. **Engine: the chapter end card says "Well done."** engine/chapter-end.js `nextLines` returns `['Well done.']`, and the recording "Chapter finished. Well done." plays at each of the six chapter ends. "Chapter N is finished!" on its own says it. That change is in the engine, so it is for every game at once (about 1 s per chapter end, 6 s in this game, not counted above).
4. **Goals repeat themselves** (goals 8 and 9, 22 and 23, 34 and 35, 36 and 37, 40 and 41, 53 and 54, 62 and 63 are the same sentence twice). They are goals, not spoken, so this review leaves them alone.

## Totals

- First tier: **83.5 s** saved.
- Second tier: **75.0 s** more.
- Both: **158.5 s**.
- Speech now: 10.6 min. After first tier: 9.2 min. After both: 7.9 min.
