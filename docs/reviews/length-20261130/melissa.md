# Hurricane Melissa: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Estimates use 2.6 words a second. "Voiced" means read aloud (character clips are keyed by exact text, narrator clips by exact text). Important for this game: the storm-night captions (`LINES.*.b`, the Kingston cutaway) have **no recordings**; they are text over a loud sound bed. So for them the time is screen time, not speech. Player ("You") lines are not voiced, but each is a tap.

## Summary

Where the text lives: `games/melissa/src/content.js` (title cards `CHAPTERS`, goals `GOALS`, conversations `TALK`, revisit lines `LATER`, the three storm scenes and the Kingston cutaway `LINES`, quizzes `KIT` and `STORMS`, journal) and the scene scripts in `games/melissa/src/main.js` (`afterFilm`, the helicopter, the radio, tree, plan and house looks, the cards). Voice: `voice-lines.json` (47 narrator lines), `voice-cast.json` (96 character lines).

Estimated voiced speech, by chapter (the game has seven chapters):

| Chapter | Characters | Titles, looks, cards, films | Voiced total | Silent storm captions |
|---|---|---|---|---|
| 1 Charlie, 1951 | 47 s (5 talks) | 19 s ("Who you are" card 16 s, title 3 s) | 67 s | 33 s (night of 8 captions, title, morning) |
| 2 Gilbert, 1988 | 55 s (5 talks) | 3 s | 58 s | 53 s (Kingston cutaway 20 s, night 28 s, morning, title) |
| 3 Melissa is coming | 51 s (3 talks, the longest is Mum's 8 lines 21 s) | 25 s (radio look and card 21 s, title) | 76 s | 0 |
| 4 The night in the hall | 46 s (5 talks) | 11 s (evening captions, title) | 58 s | 33 s (night of 8 captions, title, morning) |
| 5 After the storm | 40 s (4 talks) | 50 s (after-the-storm film 18 s, wires card 15 s, house look and Home card 14 s, title) | 90 s | 0 |
| 6 The days after | 35 s (2 talks, the satellite call is 8 lines 19 s) | 28 s (helicopter film 8 s, tree look and card 12 s, light 3 s, title) | 63 s | 0 |
| 7 Today | 27 s (2 talks) | 105 s (Ready Plan look and card 32 s, kit quiz and storms quiz 33 s, kit card 12 s, storms card 9 s, end card 16 s, title) | 132 s | 0 |
| Whole game | 301 s | 244 s | about 545 s (9.1 min) | about 120 s of silent captions |

Plus the player's own lines (about 30 s of reading and one tap each).

Where it is longest: chapter 7 (2.2 min), which is nearly all cards and quizzes after the last real action (the Ready Plan card alone is 28 s of voice reading a board the player has just watched light up). Next is chapter 5 (1.5 min), where three things repeat that the title card already said (the wind has gone). Chapters 1 and 2 are the same story told twice (Charlie then Gilbert): the talks, the three jobs, the neighbour with the block house, the storm night and the morning have the same shape and several of the same lines.

No conversation is over 8 lines or 35 s. The feeling of length comes from number (26 talks), greetings and cues that repeat the goal, and from the 1951, 1988 and 2025 storm nights using nearly the same eight captions.

### Films, in order

| Film | Captions in order | Time | Flags |
|---|---|---|---|
| Storm night 1951 (`stormRun`, kind c51) | It is night. The wind rises, and the rain falls hard / The sea roars close by. Miss Ivy checks the door / The lamp goes out. Mama holds baby Winston close / The wind screams. The whole house shakes / A loud bang! The roof sheets lift off / Rain pours in through the open roof! / Papa pulls a table over you all. "Stay low. Stay together." / Mama hums to Winston. The storm goes on for hours. (28 s of text; silent) | about 41 s, plus 5 s title and a 3 s morning caption | "Rain pours in" repeats the picture (row 23). "The wind has dropped. Your family is safe." then Papa's "Everyone is safe." repeats (row 4). |
| Kingston cutaway, 1988 | Midday in Kingston. The eye of Gilbert passes over / Uptown, a family shelters in a big house behind a high wall / A satellite dish tears off its post and sails over the wall! / Downtown, in crowded yards, zinc roofs lift off and fly / Gilbert hit big houses and small houses alike. (20 s; silent) | about 29 s | Fine: each caption is a different picture. Not proposed. |
| Storm night 1988 | Almost the same eight captions as 1951 with the names changed ("Mass Clifford checks the door", "Mama holds Delroy close", "Dad pulls the mattress over you all") | about 41 s | "Rain pours in" again (row 23); the afterwards talk copies Papa's 1951 words (row 9). |
| Evening in the hall (`ON[42]`) | The evening goes by. People talk softly. The wind grows. / Night. The hall is full of sleeping people, and a baby cries. (8 s, voiced) then a black card "Tuesday morning, 28 October 2025" | about 17 s | Title card says "Night in the church hall" and the goal says "The night goes by." Left alone: it is the time skip. |
| Storm night 2025 | The wind rises. Shutters bang... / The hall roof groans... / The lights go out... / The roar grows... / BANG! Part of the roof lifts away, and rain pours in! / Everyone moves to the middle. Mum holds you tight. / Pastor Gayle starts a hymn. The whole hall sings. / It goes on for hours. Someone keeps saying, "We are together." (28 s; silent) | about 41 s | Each line is new here. Not proposed. |
| After the storm, from above (`afterFilm`) | Tuesday afternoon. The wind has gone. / The land is brown. The trees are bare. Water stands in the yards. / Most roofs are gone. One board house lies flat. / Trees and poles lean the way the wind blew. / But people are out already, clearing the lane together. (18 s, voiced) | about 27 s | First caption repeats the chapter title (row 22). Rest is five different pictures. |
| Helicopter (`ON[63]`) | A helicopter flies over, low and loud. / It is carrying food and water. / The soldiers and the volunteers come from many places. (8 s, voiced) | about 18 s | Not proposed. |
| Looks | Radio (2 lines then a 14 s card), tree (2 lines then a 7 s card), house (2 lines then the 5 s Home card), plan (2 lines then a 28 s card) | | The Ready Plan card is the one long read (see "Not proposed" below). |

## PROPOSED CUTS

Kinds: "voiced line" is a whole TALK line (deleting it only leaves an unused clip, and the neighbouring lines still read well); "voiced caption" is a caption in `main.js` (set the text to '' or delete the `say` call; `say('')` is already how a skipped scene clears); "voiced card" and "voiced quiz item" are deleted whole in code (the journal unlock beside them stays); "film beat" is silent screen time. None of the rows edits a line that is kept, so no clip has to be re-recorded.

| # | file:line | exact current text | why it is repetitive | kind | seconds saved | risk |
|---|---|---|---|---|---|---|
| 1 | content.js:114 | We must get ready, and quickly. | Goal 11 'Get ready: 0 of 3 jobs.' shows the moment the talk ends, and Mama and Mass Cyril give the same push in their talks. (Papa, 1951) | voiced line | 2.3 | none |
| 2 | content.js:120 | Keep calm, and help your father. | Third 'get going' cue in the same chapter. Mama says 'We keep calm, and we help each other' again in 1988 (line 153). | voiced line | 2.3 | none |
| 3 | content.js:129 | Hattie! Bring everyone here. | Miss Ivy's last line, 'Come in tonight. The storm is near.', makes the same invitation. | voiced line | 1.5 | none |
| 4 | content.js:135 | Everyone is safe. Thank God. | The morning caption 'The wind has dropped. Your family is safe.' (line 79) and the goal 'The wind has dropped. Talk to Papa.' have just said it. (Papa, 1951) | voiced line | 1.9 | none |
| 5 | content.js:150-151 | Mama: Pearl, did you hear your father?  /  You: Yes, Mama. A hurricane. | Dad's talk has just ended and said 'hurricane' twice. Mama's next line, 'A hurricane is a huge spinning storm', stands as her opening. Delete both lines together. | voiced line (and one tap) | 2.3 | none |
| 6 | content.js:158 | I hope the mangoes will be okay. | Delroy asked about the mango tree one line earlier; the revisit list asks it a third time ('Is the mango tree okay?'). | voiced line | 2.7 | none |
| 7 | content.js:163 | My house is block. It is stronger than a board house. | Miss Ivy said the same in chapter 1 (line 130); Mass Clifford's next line, 'Come when the wind gets strong', is the invitation. | voiced line | 4.2 | none |
| 8 | content.js:168 | Everyone is safe. Thank God. | Same as row 4, word for word (Dad, 1988). | voiced line | 1.9 | none |
| 9 | content.js:170-171 | Dad: Gilbert was a very big storm. People will remember it for ever.  /  You: I will remember it too. | A word-for-word copy of Papa's 1951 lines (137 and 138) with the storm's name changed. 'Thank you for remembering' closes the game, so the idea is not lost. Delete both lines together; Dad's 'Half of this roof is gone' stays. | voiced line (and one tap) | 3.8 | none |
| 10 | content.js:175-176 | Mum: Good morning, love. Have you heard the news?  /  You: No, Mum. What news? | A greeting and a question whose answer is the next line, 'A hurricane called Melissa is out at sea.' Delete both. | voiced line (and one tap) | 3.5 | none |
| 11 | content.js:179 | The radio says a hurricane warning is on. | Stage 34 sends you to listen to the radio itself, and that card says 'Listen for the warnings'. The journal page 'Watches and warnings' carries it. | voiced line | 3.1 | none |
| 12 | content.js:205 | Welcome. There is room for everyone. | Greeting. Mum has just said 'Many families have come', and Pastor Gayle's last line, 'We have water, bread and blankets', shows there is room. | voiced line | 2.3 | none |
| 13 | content.js:212 | Tell me if you feel sick or hurt. Do not wait. | Says again what Nurse Simone said in her first line ('I look after anyone who feels unwell'). The revisit list repeats it too. | voiced line | 4.2 | none |
| 14 | content.js:215 | Thank God. We are all together. | The storm night already ends 'Someone keeps saying, "We are together."' and the Home card says it again in chapter 5. | voiced line | 2.3 | none |
| 15 | content.js:216 | The wind is quieter now. | The morning caption 'The wind is quieter. Your family is safe.' (line 90) and goal 44 'The worst is over' have just said it. | voiced line | 1.9 | none |
| 16 | content.js:225 | The wind has gone, and the sun is out. | The chapter title says 'The wind has gone. What is left?', the film's first caption says 'The wind has gone.' and the place caption says 'after the storm'. Third time in a minute. | voiced line | 3.5 | none |
| 17 | content.js:240 | Ah, child! I am glad to see you. | Greeting. Her next line says what happened to her. | voiced line | 3.1 | none |
| 18 | content.js:248 | Good morning, neighbour. The sun is up, and there is work. | The chapter title says 'The days after. Everyone has work to do.' and the goal says 'Talk to Mr. Raymond.' | voiced line | 4.2 | none |
| 19 | content.js:268 | Welcome to Ready Day at Breadnut Corner. | The chapter title says 'Today. Breadnut Corner gets ready.' and her next line explains Ready Day. | voiced line | 2.7 | none |
| 20 | content.js:274 | Miss says Gilbert and Melissa were both huge storms. | Miss Campbell said 'we remember Gilbert and Melissa' one talk earlier, and the journal page 'Gilbert and Melissa' compares them. Andre's question follows fine without it. | voiced line | 3.5 | none |
| 21 | content.js:279 | Well said. Thank you for remembering. | The end card, shown a few seconds later, says 'Thank you for remembering.' | voiced line | 2.3 | none |
| 22 | main.js:683 | say('Tuesday afternoon. The wind has gone.', 4200)  (first caption of the after-the-storm film) | The chapter title card says 'Tuesday 28 October 2025. The wind has gone. What is left?' a few seconds before. Make the caption '' (the camera move stays). | voiced caption | 2.3 | none |
| 23 | content.js:78 and 85, main.js:658 | LINES.c51.b[5] and LINES.g88.b[5]: Rain pours in through the open roof! | The line before ('A loud bang! The roof sheets lift off.') and the picture (rain, torn roof, flying zinc) already say it. In the 1988 night it is a copy of the 1951 line. In the hall night (m25) the same idea is already inside b[4] ('rain pours in!') and b[5] there says something new, so m25 keeps its lines. The beat is a 4.4 s wait after the caption in main.js:658; to save the time as well as the text, skip the say and the wait when kind is not 'm25'. Silent caption, so the saving is screen time. | film beat (screen time, no voice) | 8.8 | none |
| 24 | main.js:735 | card('A good kit', ['You packed well: water, food that keeps, a torch, a radio, a charged phone, medicine and papers in a bag.', 'A kit is small, but it helps a lot.']) | Lists again what the three quiz answers just said, what Ready Plan item 3 said, and what the journal page 'The family kit' lists. Keep `unlock('kit')` and go straight to the storms quiz. | voiced card | 12.3 | none |
| 25 | main.js:735 | card('Jamaica\'s storms', ['Hurricanes are not new to Jamaica. They come, and people get ready and rebuild.', 'Read about the earlier storms in your Journal.']) | Miss Campbell said 'Hurricanes are not new' in her talk, the quiz just taught the storms, and the end card follows. Keep `unlock('storms')` and go straight to the next stage (73). | voiced card | 9.2 | none |
| 26 | content.js:103 | { q: 'Melissa came ashore in Westmoreland. A storm in 1780 destroyed a town there too.', note: 'Which town was it?', ... say: 'Yes! The same part of the island, 245 years apart.' }  (third question of the storms quiz) | Question 1's right answer already names 'The 1780 storm that destroyed Savanna-la-Mar', and Miss Campbell said it, so this question answers itself. The quiz goes from three questions to two. | voiced quiz item | 10.4 | only '245 years apart' is not elsewhere (1780 and 2025 are both in the journal) |

**Total for Hurricane Melissa: about 94 s (1.6 min) of voiced speech saved, of an estimated 545 s (9.1 min), about 17 percent, plus about 9 s of silent film time (row 23).** Of the 94 s: 59.5 s is deleted character lines (rows 1 to 21), 2.3 s is one caption (row 22), 31.9 s is two cards and one quiz question in chapter 7 (rows 24 to 26). It also removes 24 taps of the Next button (21 character lines plus the 3 player lines that go with them in rows 5, 9 and 10).

## What each cut would break (checked)

- Journal unlocks: none of the rows carries one. The lines that carry them were kept: Papa "Nobody knows. But the sea looks strange today." (hurricanes), Dad "Yes. It is called Gilbert." (hurricanes), Mr. Raymond "My roof sheets are loose" (ready), Mum "Take this torch" (the torch). The cards removed in rows 24 and 25 sit next to `unlock('kit')` and `unlock('storms')`, which stay in `kitQuiz`.
- Goal triggers: goals advance when a talk ends (`onTalked`), not on a line, so shortening a talk is safe. Two talks are left with a single line (Dad after the 1988 storm, "Half of this roof is gone. Our own house may be worse.", and Mum after the hall storm, "Soon we will go and see what is left of home."); that still works, because a one-line talk ends the same way (Bog Walk already has one). The Andre talk keeps its choice.
- Required statements, all kept: "In this story you are a made-up child. The family is made up too" (the "Who you are" card), "No real person speaks in this game", the three storms' facts in the quizzes and journal, "the wind took roofs" facts, the safety lines about wires ("Never touch a fallen wire").
- The only fact lost anywhere is "245 years apart" (row 26). The two dates, 1780 and 2025, are both on the journal page 'Storms before Gilbert', so the sum is not lost, only the sentence.

## Not proposed (owner's choice, bigger or less certain)

- **The Ready Plan card (28 s of voice).** The plan board lights its five lines one by one in the close shot, then the card reads all five aloud. The journal page "The Ready Plan" carries the same five lines. Dropping the voice (or the card) is the single biggest cut left, but it removes the one place the five steps are spoken, so it is the owner's call.
- **Gilbert's night as a copy of Charlie's.** Rows 4, 8, 9 and 23 trim the worst word-for-word repeats. A bigger trim is to give Gilbert's night only four captions (the Kingston cutaway already tells the story), which saves about 16 s of screen time and needs a code change to the waits in `stormRun`.
- **Chapter end cards** say "Chapter N is finished! Well done." and the goal above already says "Well done! Next, ...". The card is silent (a bell). If it changes, change `nextLines` in `engine/chapter-end.js` (owner rule 10), not this game.
- **The End card** keeps its last sentence: `engine/recap.js` adds "You can read your journey in the Journal." itself if the card lacks it (owner, 30 November 2026), so removing it saves nothing.
- Revisit lines (`LATER`) are not on the main path. Four are word for word copies between 1951 and 1988 ("Come early. Do not wait for the rain.", "This house has stood a long time. It will stand tonight."). They are short and only heard on a second tap.

## Biggest wins

1. Chapter 7 after the last action (rows 24, 25, 26 and 21): "A good kit" card (12 s), "Jamaica's storms" card (9 s) and the third storms question (10 s) repeat what Miss Campbell, the quiz and the journal have just said; Miss Campbell's closing "Thank you for remembering" comes seconds before the end card says the same.
2. Greetings and cues across the talks (rows 1 to 3, 5, 6, 10 to 13, 17 to 20): 13 lines of "Good morning", "Welcome", "We must get ready" and "Keep calm" that the chapter title or the goal already says.
3. The morning after each storm (rows 4, 8, 14, 15, 16, 22): "Everyone is safe", "The wind is quieter", "The wind has gone" are said by a caption, then the goal, then the character, then the next chapter's title card, in a row.
