# The Mad Master of Edinburgh Castle: text length review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Seconds are words / 2.6, as asked. A voiced line also has a short gap and a gesture, so real savings are a little higher than shown.

## Summary

The Mad Master speaks about **8.3 minutes** across six chapters, plus the "pen needs water" card (about 10 s, read aloud), the end card (17 s) and the quiz (29 s). The talks are already tight (4 to 6 lines, none over 17 s). The length is in the **look scenes and the film captions**: chapter 5 is the longest at 2.1 minutes, 74 s of it five look scenes and the stone drop, and the five films carry 1.9 minutes of captions in 210 s of film.

**The sure cuts remove 67 s, taking the game from 8.3 to about 7.3 minutes. The judgement calls would take it to about 6.6.** This game has the least fat of the three: it is mostly telling a record-versus-story argument carefully, so the proposals are cautious.

### Estimated minutes of speech by chapter (now, and after the cuts below)

Speech here is what the narrator or a character says aloud: chapter title and intro, character lines (your own lines are shown on screen but never voiced, so they are counted in their own column), look scenes (what you see, then what it means), and film captions. The end card (17 s) and the quiz (29 s for 4 questions with their explanations) come after chapter 6 and are not in the table.

| Chapter | Minutes now | Talks (s) | Looks (s) | Film captions (s) | Title and intro (s) | Your own lines | Minutes after sure cuts | Minutes after sure and judgement cuts |
|---|---|---|---|---|---|---|---|---|
| 1 The dry road | 1.5 | 38 | 20 | 20 (of 38 s of film) | 13 | 5 lines | 1.4 | 1.3 |
| 2 The doctor’s quarrel | 0.6 | 28 | 0 | 0 (of 0 s of film) | 7 | 2 lines | 0.4 | 0.3 |
| 3 Under the towers | 1.5 | 37 | 18 | 23 (of 41 s of film) | 10 | 4 lines | 1.3 | 1.1 |
| 4 The neighbour | 1.2 | 12 | 10 | 46 (of 87 s of film) | 5 | 1 line | 1.0 | 1.0 |
| 5 What the house held | 2.1 | 47 | 74 | 0 (of 0 s of film) | 7 | 5 lines | 2.0 | 1.7 |
| 6 Spanish Town | 1.3 | 35 | 13 | 27 (of 44 s of film) | 7 | 4 lines | 1.2 | 1.2 |
| **Total** | **8.3** | | | | | | **7.3** | **6.6** |

Where it is longest: chapter 5 (look scenes: loophole 17 s, cot 14 s, rope 13 s, coats 12 s, watches 11 s), and the two films "The neighbour" (25 s of captions) and "The sixteenth of March" (27 s).

### What repeats, in plain words

1. **"The well still gives" is said five times** before the player reaches it: Cubba, Sampson's talk, the "pen needs water" card, the chapter 3 card, the towers film.
2. **The upper window and shutter rule is told by the chapter 3 card, the film, Sampson, and Juba.**
3. **The sick man who slipped out and told is told four times**: the warrant film, Captain Reid, the cot look, and journal page "John Callendar".
4. **"One killing, one trial" is told five times**: the clerk, Cubba, the last film caption, the quiz, the end card.
5. **Goal restated by a line**: "Put it back", "Hand it up", "Come. See it once", "Go and try it", "Keep the well between you and the house".
6. **Place and time captions repeat the place line**: the first caption of the towers and neighbour films ("Dusk...", "Morning. The house stands on its rise") say what the on-screen place line already says.
7. **Answers to the player's question that say it twice** at the sinkhole ("I did not hear it land" / "Nobody has seen the bottom", after the rope and the stone have both said it).

### Not text, but worth knowing

- The five films run 210 s; the cut captions do not shorten them.
- The end card and the quiz are close in wording ("What do we really know?" / "What we really know"). The journal page "Record and story" and the recap pages carry the same thing. Edits to the end card cost one new clip (shown separately).
- The "What happened" cards in `CARDS` are not read aloud (the Watch card is off), so nothing to cut there.
- Records versus story: lines with "A letter of 1773 says", "first printed in 1828" and "Later accounts say" must stay; I marked them in the keep list.

## Proposed cuts: sure (23 lines)

How to read the columns: `file:line` is where the exact string sits today. "Seconds saved" is the line's words / 2.6. Risk is "none" for every row here: a talk's journal page and goal are set by the story step (`journal:` and `needs:` in `steps.js`), not by the words of a line, a look's journal page by its `page:` field, and a film's journal page by `FILMS.<name>.journal`. The clip for a deleted line simply stays unused in `voice-lines.json` / `voice-script.json`. Delete whole lines; do not reword (a reworded line loses its clip). For a look or caption, delete the array item.

| # | Ch | file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:28 (TALK 10, You) | "The pond is dry too, Cubba." (your line, shown not voiced) | Your line only agrees with Cubba. The pond look follows straight after. | 2.3 | none |
| 2 | 1 | content.js:28 (TALK 10, Cubba) | "Go and try it. Then feed the cattle." | The next two goals on screen are "Test the mud of the dry pond." and "Carry cut grass to the cattle at the rail." | 3.1 | none |
| 3 | 1 | content.js:106 (FILMS.opening, caption at 6.7 s) | "Dr Hutton’s cattle pen. The pond is cracked mud." (caption) | Repeats the chapter card ("Dr Hutton's cattle pen. The ponds are dry") and the pond look ("Cracked mud"). | 3.5 | none |
| 4 | 1 | content.js:30 (TALK 15, Dr Hutton) | "From the castle road?" | Filler: Hutton asks what Sampson's talk and the mule have just shown (it came down the castle road). | 1.5 | none |
| 5 | 1 | content.js:30 (TALK 15, You) | "Sampson says so." (your line, shown not voiced) | Answers the filler question; the player has just spoken to Sampson. | 1.2 | none |
| 6 | 2 | content.js:31 (TALK 21, Dr Hutton) | "Somebody has pulled up my peg again. Put it back." | The on-screen goal is "Set the pulled-up peg back on the line." | 3.8 | none |
| 7 | 2 | content.js:32 (TALK 23, You) | "To the castle well?" (your line, shown not voiced) | Cubba already said the castle well still gives; the "pen needs water" card says it next. | 1.5 | none |
| 8 | 2 | content.js:32 (TALK 23, Sampson) | "It still gives. Nobody likes to fetch from it." | The well "still gives" is said by Cubba, the "pen needs water" card, the chapter 3 card and the film. This is one more. | 3.5 | none |
| 9 | 2 | content.js:32 (TALK 23, Sampson) | "One more cask stands by the gate. Hand it up." | The on-screen goal is "Carry the empty cask from the gate to the cart." | 3.8 | none |
| 10 | 3 | content.js:125 (FILMS.towers, caption at 0 s) | "Dusk. Sampson’s cart comes up the castle road." (caption) | Repeats the place line on screen ("Edinburgh Castle · dusk") and the water card just read ("Sampson's cart"). | 3.1 | none |
| 11 | 3 | content.js:125 (FILMS.towers, caption at 31 s) | "Below the house, the well still gives water." (caption) | Word for word the chapter card ("the castle well still gives water"). | 3.1 | none |
| 12 | 3 | content.js:125 (FILMS.towers, caption at 37 s) | "Sampson stops behind the long wall." (caption) | The next on-screen goal is "Talk to Sampson behind the long wall." | 2.3 | none |
| 13 | 3 | content.js:34 (TALK 35, Juba) | "Hush. Keep the well between you and the house." | Hiding from the window is told by the chapter 3 card and by Sampson, and the on-screen goal says "Reach the well, keeping out of sight." Juba's next lines give the shutter and the gun. | 3.5 | none |
| 14 | 4 | content.js:169 (FILMS.warrant, caption at 0 s) | "Morning. The house stands on its rise over the road." (caption) | Repeats the place line ("Edinburgh Castle · morning") and the chapter 3 film ("Edinburgh Castle stands on its rise over the road"). | 3.8 | none |
| 15 | 4 | content.js:36 (TALK 40, Sampson) | "His jackass strayed. He means to ask for it back." | Repeats the chapter card ("about a lost animal"), and the jackass look and film say it next. | 3.8 | none |
| 16 | 4 | content.js:145 (FILMS.search, caption at 38.5 s) | "The house is empty. He has run." (caption) | The next chapter card opens "He has run." | 2.7 | none |
| 17 | 5 | content.js:37 (TALK 50, Captain Reid) | "A sick man lay on that cot. He slipped out and told." | Told by the warrant film, and again, with its source, by the cot look ("A letter of 1773 says a sick man lay in this house") The next line, "A Navy officer, Mr Turnbull, took him", still reads right: "him" is the man who ran, from the chapter card. | 4.6 | none |
| 18 | 5 | content.js:40 (TALK 54, Cudjoe) | "Hector is showing the captain. Come. See it once." | The on-screen goal is "Walk down to the edge, where Hector points." | 3.5 | none |
| 19 | 5 | content.js:42 (TALK 58, You) | "I did not hear it land." (your line, shown not voiced) | The rope look says "Nobody here can see the bottom" and the stone says "Fainter. Then nothing." | 2.3 | none |
| 20 | 5 | content.js:42 (TALK 58, Cudjoe) | "No. Nobody has seen the bottom." | Third telling: rope look, stone, then this. Journal page "The sinkhole" has the rest. | 2.3 | none |
| 21 | 6 | content.js:45 (TALK 64, You) | "Will they carve it?" (your line, shown not voiced) | The next film says "His stone was never made." Journal page "His own words" says it too. | 1.5 | none |
| 22 | 6 | content.js:45 (TALK 64, Dr Hutton) | "I think not." | Answer to the cut question. | 1.2 | none |
| 23 | 6 | content.js:194 (FILMS.morning, caption at 38.1 s) | "The court tried him for one killing. No other was ever tried." (caption) | Said by the clerk ("For one man"), by Cubba ("The paper will say one"), by the quiz and by the end card ("one killing, one trial, one hanging"). Journal page "John Callendar" has it too. | 4.6 | none |

Sure cuts: 58 s of voiced speech plus 9 s of your own lines (shown, not voiced, and each also saves a tap). Of the voiced seconds, 23 s are film captions: those make the film quieter but do not shorten it (the `duration` and shots stay).

## Proposed cuts: judgement calls (13 lines)

Still repetitive, but each one gives up a small detail or a shot-matched word. The owner can take or leave any of them. Same rules as above.

| # | Ch | file:line | Exact current text | Why | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:106 (FILMS.opening, caption at 12 s) | "The road runs west over the dry limestone hills." (caption) | Scenery line; journal page "The road" says "dry limestone hills". | 3.5 | none |
| 2 | 2 | content.js:31 (TALK 21, Dr Hutton) | "This pole marks my land. He says it is his." | Repeats the chapter card ("Two men claim the same strip of land") and the goal "Walk to the boundary pole." | 3.8 | none |
| 3 | 3 | content.js:33 (TALK 30, Sampson) | "See the upper window? The one with shutters." | Chapter card and film both say it ("Someone watches from the upper window", "One upper window has shutters"). | 3.1 | none |
| 4 | 3 | content.js:35 (TALK 38, Sampson) | "You are shaking. Sit by the wheel." | Comfort filler. The next lines carry the point. | 2.7 | none |
| 5 | 3 | steps.js:94 (LOOKS.hat say[0]) | "Something lies between the roots. A hat." | The next line says "A riding hat". | 2.7 | none |
| 6 | 1 | steps.js:92 (LOOKS.pond lines[1]) | "A hand deep, and still no wet." | Second line making the same point as "Cracked mud". | 2.7 | none |
| 7 | 5 | content.js:37 (TALK 50, Captain Reid) | "Now we search his house. Touch nothing. Look at everything." | The chapter card says people "walk into his house and look"; the goal says "Look in the strongbox". | 3.8 | none |
| 8 | 5 | content.js:37 (TALK 50, You) | "What are you looking for?" (your line, shown not voiced) | Cut together with the answer below; the goal "Look in the strongbox and behind the cloth" tells it. | 1.9 | none |
| 9 | 5 | content.js:37 (TALK 50, Captain Reid) | "What he kept. Start with that box." | Answer to the cut question; same as the goal. | 2.7 | none |
| 10 | 5 | steps.js:97 (LOOKS.watches lines[1]) | "One man does not need forty-three watches." | A comment on the number the line before and the line after already give. | 2.7 | none |
| 11 | 5 | steps.js:99 (LOOKS.loophole lines[1]) | "Through it the whole road lies open. There is nowhere to hide." | The towers film says "Holes to shoot through"; the chapter 3 card says "be behind something". | 4.6 | none |
| 12 | 5 | content.js:39 (TALK 54, Juba) | "The law will not hear us. So I am telling you." | Same point as "We cannot swear against a white man" one line earlier; the clerk, the journal and the quiz say it again. | 4.2 | none |
| 13 | 6 | content.js:43 (TALK 61, The clerk) | "Stand back from the door. The court is sitting." | Greeting filler; the gallery look says it next. | 3.5 | none |

Judgement cuts: 40 s voiced plus 2 s of your own lines.

## Cards: need one new clip each (so listed apart)

A card is read as one clip made from its whole text, so any change to a card re-records that one clip. Worth it only for the saving shown.

| file | Lines to delete | Why | Seconds saved | Risk |
|---|---|---|---|---|
| content.js (CARDS.water (note card between chapters 2 and 3, read aloud as ONE clip)) | "It stands under the towers of Edinburgh Castle." | Chapter 3's card and film say it next. Needs a re-recorded clip. | 3.1 | none |
| content.js (CARDS.end (the final card, ONE clip)) | "Now you know. That is a kind of record too." and "The people who knew most were not allowed to speak." | Sign-off line, and a line the clerk, Juba, the journal and quiz question 2 already say. Needs one new, shorter clip. | 7.7 | none |

## Keep (checked, do not cut)

- GAME.fiction on the first card ("Quaco is fictional. The killer, the doctor and the young man who came for him were real."): required statement.
- Film opening [0] "In this story, a dry season." and the cot look "A letter of 1773 says..." and the loophole look "That was first printed in 1828": these keep record and story apart (the doc's rule). Do not cut.
- Hutchinson's couplet (film morning [27]) is his only line: keep.
- "Later accounts give this number. One says forty-seven." (watches look) and "Later accounts say a great deal of clothing was found here." (coats look): record-versus-story markers, keep.
- Every talk keeps at least one line. The journal page opens when the talk ends, not from any line.

## What a cut touches

- Journal pages and goals: unlocked by the step (`journal:` / `needs:`), never by the text of a line. Confirmed in `talk()` in `games/hutchinson/src/main.js`: the unlock runs when the talk ends.
- A talk must keep at least one line (`TALK[stage][id]` empty would skip the talk). No cut here empties one.
- Voice: clips are keyed by exact text, so deleted lines only leave unused clips. The mood maps in `tools/audio/hutchinson-cast.mjs` (and `LINE_MOOD` for `talk again`) may keep entries for deleted lines; they do no harm, but can be tidied.
- After deleting, run the usual checks (`docs/TESTING.md`: `?test=audit`, `?test=layout`, the autoplayer) and `node tests/story-voice.mjs`. The autoplayer walks every step; it never reads a line's text.

## Totals

| | Seconds |
|---|---|
| Sure cuts, voiced | 58 |
| Sure cuts, your own lines (shown) | 9 |
| Judgement cuts, voiced | 40 |
| Judgement cuts, your own lines (shown) | 2 |
| Cards (new clip needed) | 11 |
| **All proposals** | **119** |
| **Sure cuts only (no new clip)** | **67** |
