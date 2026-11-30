# Morant Bay, 1865: text length review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Seconds are words / 2.6, as asked. A voiced line also has a short gap and a gesture, so real savings are a little higher than shown.

## Summary

Morant Bay speaks about **9.2 minutes** across six chapters, the longest of the three, plus the end card (19 s) and the quiz (37 s). Chapter 1 is the longest at 2.1 minutes (54 s of talk and 40 s of three look scenes), then chapters 3 and 6 at 1.7. Twelve films carry 3.0 minutes of captions in 359 s (six minutes) of film.

**The sure cuts remove 111 s, taking the game from 9.2 to about 7.6 minutes of speech. The judgement calls would take it to about 7.1.** Most of the saving is in the talks that retell the film the player has just watched.

### Estimated minutes of speech by chapter (now, and after the cuts below)

Speech here is what the narrator or a character says aloud: chapter title and intro, character lines (your own lines are shown on screen but never voiced, so they are counted in their own column), look scenes (what you see, then what it means), and film captions. The end card (19 s) and the quiz (37 s for 4 questions with their explanations) come after chapter 6 and are not in the table.

| Chapter | Minutes now | Talks (s) | Looks (s) | Film captions (s) | Title and intro (s) | Your own lines | Minutes after sure cuts | Minutes after sure and judgement cuts |
|---|---|---|---|---|---|---|---|---|
| 1 A dry year | 2.1 | 54 | 40 | 17 (of 37 s of film) | 13 | 5 lines | 1.7 | 1.6 |
| 2 The long walk | 1.1 | 32 | 8 | 20 (of 43 s of film) | 8 | 4 lines | 0.9 | 0.8 |
| 3 The warrant | 1.7 | 47 | 20 | 30 (of 54 s of film) | 6 | 5 lines | 1.3 | 1.2 |
| 4 The eleventh of October | 1.5 | 35 | 10 | 38 (of 82 s of film) | 7 | 5 lines | 1.2 | 1.2 |
| 5 Martial law | 1.1 | 40 | 0 | 23 (of 53 s of film) | 5 | 9 lines | 1.0 | 0.8 |
| 6 After | 1.7 | 34 | 11 | 53 (of 90 s of film) | 5 | 4 lines | 1.5 | 1.4 |
| **Total** | **9.2** | | | | | | **7.6** | **7.1** |

Where it is longest: chapter 1 (four talks, three looks and the film), chapter 3 (the warrant film, 17 s, and four talks) and chapter 6 (three films with 53 s of captions: courts 16 s, dawn 15 s, today 22 s).

### What repeats, in plain words

1. **A talk right after a film retells the film.** Mama in chapter 3 (five lines) repeats the warrant film caption by caption, two of them nearly word for word ("The men came out of the chapel and the cane", "Now the police are the ones held"). Miss Ada, Gran, Sammy and Mama (court shed) do the same after their films.
2. **Eight of the twelve films open with a date or place caption** that the place line, the film title and the goal already show ("Tuesday 10 October 1865. Early morning.", "Morant Bay. Wednesday 11 October 1865.", "Thursday 19 October. From the cave mouth."). Each is 3 to 4 s.
3. **Eight lines only restate the on-screen goal**: "Go and try the yams", "Bring me the old list", "Read it out", "Come. Walk with me to the door", "You write", "Go and look", "Bring your Mama's basket", "Read me that paper".
4. **"Two days' walk" is told four times** (film, Papa, Papa again, the home film), and "no rain for two years" three times (film, Gran, the yam look).
5. **The army rules** (martial law) is told by the chapter 6 card, the courts film, the notice and the Deacon.
6. **"National Heroes" is said twice**, in the dawn film and in the "Back in 2026" film.
7. **Filler**: "Come in, child. Speak low." "That is all. Good day." "Hear that drum? I have heard drums before." and your own restatements of the film ("The court-house is burning", "That is our house, Gran").

### Not text, but worth knowing

- The twelve films run 359 s (six minutes) with only about three minutes of captions. Cut captions do not shorten them. The riot film (55 s, 12 captions) is the longest; its captions carry the cut-away safety lines ("You hide your eyes", "Mama turns your face away"), which I did not touch.
- The end card (19 s) and the quiz (37 s) follow the "Back in 2026" film. The recap card has the same three headings again. One end-card sentence could go (shown separately); the last line is a required statement and stays.
- The "What happened" cards in `CARDS` are not read aloud, so nothing to cut there.

## Proposed cuts: sure (41 lines)

How to read the columns: `file:line` is where the exact string sits today. "Seconds saved" is the line's words / 2.6. Risk is "none" for every row here: a talk's journal page and goal are set by the story step (`journal:` and `needs:` in `steps.js`), not by the words of a line, a look's journal page by its `page:` field, and a film's journal page by `FILMS.<name>.journal`. The clip for a deleted line simply stays unused in `voice-lines.json` / `voice-script.json`. Delete whole lines; do not reword (a reworded line loses its clip). For a look or caption, delete the array item.

| # | Ch | file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:119 (FILMS.dry, caption at 0 s) | "St Thomas-in-the-East, Jamaica. August 1865." (caption) | Repeats the place line on screen ("Stony Gut, St Thomas-in-the-East · August 1865") and the chapter title. | 1.9 | none |
| 2 | 1 | content.js:119 (FILMS.dry, caption at 30 s) | "Your house. Your family. You are Hannah." (caption) | The chapter card has just said "You are Hannah, fifteen, of Stony Gut". | 2.7 | none |
| 3 | 1 | content.js:29 (TALK 10, Gran) | "Two years now, not enough rain." | The film says "No rain for two years"; the yam look and Papa say the rest. | 2.3 | none |
| 4 | 1 | content.js:29 (TALK 10, Gran) | "Go and try the yams. Then fetch me water." | The next two on-screen goals are "Dig a yam hill in the dry ground." and "Fetch water from the spring for Gran." | 3.5 | none |
| 5 | 1 | steps.js:97 (LOOKS.yams lines[1]) | "No rain for months. The yams are small and the streams are low." | The film says "No rain for two years. The yams are small"; Gran and the chapter title say it too. | 5.0 | none |
| 6 | 1 | content.js:30 (TALK 13, Papa) | "Bring me the old list from the tin box." | The on-screen goal is "Read Papa's old list from the tin box." | 3.5 | none |
| 7 | 1 | content.js:31 (TALK 15, Deacon Clarke) | "Read it out. Let everybody hear." | The on-screen goal is "Read the Queen's Advice to the people." and the look says "You smooth the paper flat and read it out." | 2.3 | none |
| 8 | 2 | content.js:33 (TALK 22, Papa) | "Two days on the road. My feet are done." | The film says "Two days' walk"; Papa says "Two days to walk here" again in a moment. | 3.5 | none |
| 9 | 2 | content.js:33 (TALK 22, Papa) | "Come. Walk with me to the door." | The on-screen goal is "Walk with Papa to the door of King's House." | 2.7 | none |
| 10 | 2 | content.js:34 (TALK 24, The clerk) | "You are the people from St Thomas?" | Cut with your answer: the chapter card and film have told it. | 2.7 | none |
| 11 | 2 | content.js:34 (TALK 24, You) | "Yes, sir. We walked here to see the Governor." (your line, shown not voiced) | Your answer; repeats the chapter card ("to see the Governor"). | 3.5 | none |
| 12 | 2 | content.js:34 (TALK 24, The clerk) | "That is all. Good day." | Sign-off filler. | 1.9 | none |
| 13 | 2 | steps.js:100 (LOOKS.door lines[0]) | "The Governor will not see them." | The clerk said "The Governor will not see you" a moment ago; journal page "Governor Eyre" says it. | 2.3 | none |
| 14 | 2 | content.js:154 (FILMS.home, caption at 0 s) | "The door stays shut." (caption) | The door look has just said "The great door swings slowly shut." | 1.5 | none |
| 15 | 3 | content.js:168 (FILMS.meeting, caption at 0 s) | "A night in late September." (caption) | Repeats the card title, the goal and the place line. | 1.9 | none |
| 16 | 3 | content.js:36 (TALK 32, Deacon Clarke) | "Come in, child. Speak low." | The film says "The men speak low." | 1.9 | none |
| 17 | 3 | content.js:36 (TALK 32, Deacon Clarke) | "You write. I will read the names to you." | The on-screen goal is "Write the names by the lantern."; the look says "The deacon reads out names. You write them down." | 3.5 | none |
| 18 | 3 | content.js:183 (FILMS.warrant, caption at 0 s) | "Tuesday 10 October 1865. Early morning." (caption) | Repeats the film title, the goal and the place line ("late September and 10 October 1865"). | 2.3 | none |
| 19 | 3 | content.js:39 (TALK 37, Mama) | "They came with a paper. A warrant, to take him." | Mama retells the film you have just watched ("Police come up the track with a warrant"). | 3.8 | none |
| 20 | 3 | content.js:39 (TALK 37, You) | "What happened?" (your line, shown not voiced) | Cut with the answer below. | 0.8 | none |
| 21 | 3 | content.js:39 (TALK 37, Mama) | "The men came out of the chapel and the cane." | Nearly word for word the film caption "Men come out of the chapel, out of the cane." | 3.8 | none |
| 22 | 3 | content.js:39 (TALK 37, Mama) | "Now the police are the ones held. Stay in." | Nearly word for word the film's last caption ("Now the police are the ones who are held"), and "Stay in" is in her first line. | 3.5 | none |
| 23 | 3 | content.js:40 (TALK 37, Gran) | "Go and look, then come straight back to me." | The on-screen goal is "Creep to the gap in Bogle's fence." | 3.5 | none |
| 24 | 4 | content.js:201 (FILMS.bay, caption at 0 s) | "Morant Bay. Wednesday 11 October 1865." (caption) | Repeats the film title, the goal and the place line. | 2.3 | none |
| 25 | 4 | content.js:201 (FILMS.bay, caption at 13 s) | "The vestry sits inside. Volunteers stand guard." (caption) | The chapter card says "The vestry sits at the court-house today"; Miss Ada says the Volunteers are out; journal page "The vestry". | 2.7 | none |
| 26 | 4 | content.js:42 (TALK 42, Miss Ada) | "The vestry sits today. The gentlemen are inside." | Third telling (chapter card, film, here). | 3.1 | none |
| 27 | 4 | content.js:42 (TALK 42, Miss Ada) | "Bring your Mama's basket to my stall. Quick." | The on-screen goal is "Carry Mama's basket to Miss Ada's stall." | 3.1 | none |
| 28 | 4 | content.js:217 (FILMS.riot, caption at 0 s) | "Behind the stall. Between three and four o'clock." (caption) | The on-screen goal is "The Parade, between three and four." | 3.1 | none |
| 29 | 4 | content.js:217 (FILMS.riot, caption at 4 s) | "Shells and drums, from the east road." (caption) | The step before is the "Listen to the east road" look, which says it ("a shell, a drum, many feet"). | 2.7 | none |
| 30 | 4 | content.js:43 (TALK 48, You) | "The court-house is burning." (your line, shown not voiced) | Your line only restates the film's last caption ("The fire spreads to the court-house"). | 1.5 | none |
| 31 | 4 | content.js:44 (TALK 49, Mama) | "We go home by the bush. Keep close." | Miss Ada has just said "Then home, by the bush path. Not the road." | 3.1 | none |
| 32 | 5 | content.js:45 (TALK 52, Gran) | "Soldiers in the yard. Many of them." | The chapter card and the film both say the soldiers are coming up the hill. | 2.7 | none |
| 33 | 5 | content.js:241 (FILMS.soldiers, caption at 0 s) | "Wednesday 18 October 1865." (caption) | Repeats the film title, the goal and the place line ("18 and 19 October 1865"). | 1.5 | none |
| 34 | 5 | content.js:256 (FILMS.burning, caption at 0 s) | "Thursday 19 October. From the cave mouth." (caption) | Repeats the film title ("From the cave mouth"), the goal and the place line. | 2.7 | none |
| 35 | 5 | content.js:47 (TALK 58, You) | "That is our house, Gran. And the chapel." (your line, shown not voiced) | Your line only restates the film you have just watched ("Then Mr Bogle's house. Then yours."). | 3.1 | none |
| 36 | 5 | content.js:48 (TALK 59, Sammy) | "Hannah, there are lights on the path." | The film says "Night. Lanterns on the path." | 2.7 | none |
| 37 | 5 | content.js:48 (TALK 59, You) | "Lanterns. Soldiers. Keep down." (your line, shown not voiced) | Same, and "Soldiers lead men away" is in the film. | 1.5 | none |
| 38 | 6 | content.js:279 (FILMS.courts, caption at 0 s) | "Morant Bay, late October 1865." (caption) | Word for word the place line on screen ("Morant Bay · late October 1865"). | 1.9 | none |
| 39 | 6 | content.js:49 (TALK 62, Mama) | "That shed is the court now. The soldiers' court." | Repeats the film caption "A shed is the court now." | 3.5 | none |
| 40 | 6 | content.js:50 (TALK 64, Deacon Clarke) | "Here, the army judges. Not the court." | Third telling: the chapter card ("The army rules St Thomas now"), the film ("Officers judge") and the notice on the flagpole ("The army rules here now, not the courts"). | 2.7 | none |
| 41 | 6 | content.js:296 (FILMS.dawn, caption at 26 s) | "Both are National Heroes of Jamaica today." (caption) | The "Back in 2026" film says "Paul Bogle and George William Gordon are National Heroes of Jamaica" 25 seconds later. | 2.7 | none |

Sure cuts: 100 s of voiced speech plus 10 s of your own lines (shown, not voiced, and each also saves a tap). Of the voiced seconds, 30 s are film captions: those make the film quieter but do not shorten it (the `duration` and shots stay).

## Proposed cuts: judgement calls (16 lines)

Still repetitive, but each one gives up a small detail or a shot-matched word. The owner can take or leave any of them. Same rules as above.

| # | Ch | file:line | Exact current text | Why | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:31 (TALK 15, Deacon Clarke) | "Hannah. You read well, they tell me." | The chapter card says "You can read". Cut with the next line. | 2.7 | none |
| 2 | 1 | content.js:31 (TALK 15, You) | "Mama taught me. And the chapel school." (your line, shown not voiced) | Answer to the cut line. | 2.7 | none |
| 3 | 1 | content.js:32 (TALK 17, Mama) | "Well? What did the Queen say?" | The look has just shown what it says. Cut with your answer; the next line, "We work. There is no rain", still works. | 2.3 | none |
| 4 | 1 | content.js:32 (TALK 17, You) | "Work hard for wages. Then things will be better." (your line, shown not voiced) | Your retelling of the look you have just done. | 3.5 | none |
| 5 | 2 | content.js:154 (FILMS.home, caption at 6 s) | "Two days' walk home, with nothing." (caption) | Papa says "We walk home" and the "two days" idea is already told three times. | 2.3 | none |
| 6 | 2 | content.js:138 (FILMS.walk, caption at 20 s) | "They want only to be heard." (caption) | Papa says "We only want him to hear us." in the next talk. | 2.3 | none |
| 7 | 3 | content.js:40 (TALK 37, Gran) | "Hear that drum? I have heard drums before." | The film says "A shell blows. A drum." | 3.1 | none |
| 8 | 3 | content.js:183 (FILMS.warrant, caption at 5 s) | "Police come up the track with a warrant." (caption) | The next caption says "They have come to take Paul Bogle"; the chapter card says "the police come up the hill". | 3.1 | none |
| 9 | 5 | content.js:45 (TALK 52, Gran) | "Take Sammy's hand. We go to the cave." | The chapter card says "Gran says: the cave."; the goals say it next. | 3.1 | none |
| 10 | 5 | content.js:46 (TALK 55, You) | "Hand over your mouth. Like this. Good boy." (your line, shown not voiced) | Same point as "Not one sound now." | 3.1 | none |
| 11 | 5 | content.js:48 (TALK 59, Sammy) | "They have Papa. I saw his hat." | The film's last caption says "One wears a hat like Papa's." | 2.7 | none |
| 12 | 5 | content.js:48 (TALK 59, You) | "Shh. I saw too." (your line, shown not voiced) | Cut with the line above. | 1.5 | none |
| 13 | 5 | content.js:256 (FILMS.burning, caption at 4.4 s) | "Smoke over the chapel." (caption) | The next caption says "The chapel roof falls in" on the same shot. | 1.5 | none |
| 14 | 6 | content.js:49 (TALK 62, Mama) | "Read me that paper on the pole, child." | The on-screen goal is "Read the notice on the flagpole." | 3.1 | none |
| 15 | 6 | content.js:50 (TALK 64, Deacon Clarke) | "They hanged Mr Gordon here, on Monday." | The "Dawn" film says "George William Gordon was hanged on 23 October" next; journal page "George William Gordon". | 2.7 | none |
| 16 | 6 | content.js:51 (TALK 67, You) | "They will. I will read it to you." (your line, shown not voiced) | Gran's next line is "Read it all." Same promise. | 3.1 | none |

Judgement cuts: 29 s voiced plus 14 s of your own lines.

## Cards: need one new clip each (so listed apart)

A card is read as one clip made from its whole text, so any change to a card re-records that one clip. Worth it only for the saving shown.

| file | Lines to delete | Why | Seconds saved | Risk |
|---|---|---|---|---|
| content.js (CARDS.end (the final card, read aloud as ONE clip)) | "Many who suffered had done nothing." | Said by journal page "Papa" (the Commission quote) and by the recap pages. Keep the last line "Hannah and her family are made up. The names on the lists are not." (required statement). Needs one new, shorter clip. | 2.3 | none |

## Keep (checked, do not cut)

- GAME.fiction on the first card ("Hannah and her family are fictional. Paul Bogle and George William Gordon were real."): required statement.
- Last end-card line "Hannah and her family are made up. The names on the lists are not." and the quiz question "Which of these is made up in this game?": required statements, keep.
- "The camera turns away" / "You hide your eyes" / "Mama turns your face away. You hear it." captions: they carry the Morant Bay safety line (the camera cuts away). Do not cut.
- Bogle and Gordon never speak: no line of theirs exists, nothing to cut there.
- Every talk keeps at least one line. The journal page opens when the talk ends, not from any line.

## What a cut touches

- Journal pages and goals: unlocked by the step (`journal:` / `needs:`), never by the text of a line. Confirmed in `talk()` in `games/morant-bay/src/main.js`: the unlock runs when the talk ends.
- A talk must keep at least one line (`TALK[stage][id]` empty would skip the talk). No cut here empties one.
- Voice: clips are keyed by exact text, so deleted lines only leave unused clips. The mood maps in `tools/audio/morant-bay-cast.mjs` (and `LINE_MOOD` for `talk again`) may keep entries for deleted lines; they do no harm, but can be tidied.
- After deleting, run the usual checks (`docs/TESTING.md`: `?test=audit`, `?test=layout`, the autoplayer) and `node tests/story-voice.mjs`. The autoplayer walks every step; it never reads a line's text.

## Totals

| | Seconds |
|---|---|
| Sure cuts, voiced | 100 |
| Sure cuts, your own lines (shown) | 10 |
| Judgement cuts, voiced | 29 |
| Judgement cuts, your own lines (shown) | 14 |
| Cards (new clip needed) | 2 |
| **All proposals** | **156** |
| **Sure cuts only (no new clip)** | **111** |
