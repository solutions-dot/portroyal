# Nanny Town 1734: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Estimates use 2.6 words a second. "Voiced" means the line is read aloud by a character or the Narrator (clips are keyed by exact text); player ("You") lines are not voiced, but each one is a tap. Nanny never speaks in this game and nothing below changes that.

## Summary

Where the text lives: `games/nanny/src/content.js` (chapter title cards `CHAPTERS`, goals `GOALS`, conversations `TALK` and revisit lines `LATER`, film and play captions `SAY`, cards `CARDS`, `YOU`, the quiz `QUIZ`, the journal), plus the scene scripts in `games/nanny/src/main.js` (`say(SAY.x)` calls). Voice clips: `games/nanny/voice-lines.json` (78 narrator lines), `voice-cast.json` (characters).

Estimated voiced speech, by chapter (title card, character lines, captions, cards, quiz):

| Chapter | Characters | Captions in films and play | Cards | Quiz | Title | Voiced total |
|---|---|---|---|---|---|---|
| 1 The night road | 43 s (3 talks, 18 lines) | 27 s | 13 s ("Who you are") | 0 | 3 s | 86 s (1.4 min) |
| 2 The hill town | 63 s (6 talks, 27 lines) | 23 s | 0 | 0 | 3 s | 88 s (1.5 min) |
| 3 The watchers | 41 s (4 talks, 17 lines) | 23 s | 0 | 0 | 3 s | 67 s (1.1 min) |
| 4 The narrow path | 22 s (3 talks, 11 lines) | 30 s (the fight film) | 18 s ("The soldiers went back") | 0 | 3 s | 73 s (1.2 min) |
| 5 The guns in the night | 32 s (4 talks, 19 lines) | 25 s | 23 s ("What really happened in 1734?") | 0 | 3 s | 82 s (1.4 min) |
| 6 The paper | 40 s (4 talks, 15 lines) | 6 s | 56 s (paper, today, why, the end) | 32 s | 5 s | 139 s (2.3 min) |
| Whole game | 241 s | 134 s | 110 s | 32 s | 20 s | about 537 s (8.9 min) |

Plus the player's own lines, about 32 s of reading and one tap each, and the chapter end cards (silent, a bell only, but each says "Well done." on screen).

Where it is longest: chapter 6 (2.3 min) because it ends with four cards in a row (paper, today, the why question, the end) and a four-question quiz. Chapter 2 is the longest on characters (6 talks before the first real action). No single conversation is over 8 lines or 35 s (the longest are Quamin's first talk, 7 lines 18 s, and Cubbenah in 1740, 6 lines 15 s), so the feeling of length comes from the number of talks and from the same point being made again in a caption, a goal, a card and a journal page.

### Films, in order

| Film | Captions in order (about s of speech) | Screen time | Flags |
|---|---|---|---|
| Dawn on the Blue Mountains (ch 1, `ON[14]`) | dawn1 2.7, dawn2 3.5, dawn3 1.9 = 8 s | about 17 s | Quamin then repeats "Morning is coming" (row 2). "Hear that horn?" is kept: it adds that they know you are coming |
| Nanny on the high rock (ch 2, `nannyScene`) | nanny1 2.7, nanny2 3.5, nanny3 3.5 = 9 s | about 13 s | Mimba's "That was Nanny" repeats nanny3's "That is Nanny" (kept: it carries the journal unlock) |
| Look out over the valley (ch 3, `lookOut`) | look1 2.7, look2 3.5, look3 3.1 = 9 s | about 15 s | Cubbenah's and Quamin's talk lines say the same things before it |
| Horn relay (ch 3, `ON[32]`) | relay 3.1, answer 1.9 = 5 s | about 6 s | Cubbenah repeats "Hear them?" after it (cut proposed) |
| The fight (ch 4, `fightRun`) | f1 to f11, 11 captions = 30 s | about 60 s | Just over 30 s of narration. f4 and f8 ("Cubbenah nods") are the cues for the player's horn calls and stay. f3 ("A drum taps. A trumpet calls.") only names sounds the player hears. f10 is repeated by Cubbenah (row 15) and by the next card's title. No change to the film itself is proposed, because its timing is set in code. |
| The guns and the climb (ch 5) | n1 to n5 = 13 s in play | play | n1 repeats Mama's first line (cut proposed) |
| Dawn from the ridge (ch 5, `ridgeDawn`) | n6 3.1, n7 3.5 = 6 s | about 15 s, then a 23 s card | The card repeats "Soldiers took Nanny Town in 1734" from the title and the journal |
| New Nanny Town and today (ch 6, `ON[63]`) | t1 3.1 (at the start), t2 2.7 = 6 s | about 7 s | t1 and t2 both repeat the title card and the next card |

## PROPOSED CUTS

Kinds: "voiced line" is a whole TALK line (deleting it only leaves an unused clip); "voiced caption" is a `SAY` caption (a code edit in `main.js` where noted, or setting the array entry to an empty string); "voiced card, needs a new clip" is an edit inside a card, so its clip would have to be recorded again (rows 30 and 31, owner to choose). Where `say('')` is used it is already the way a skipped scene clears its caption.

| # | file:line | exact current text | why it is repetitive | kind | seconds saved | risk |
|---|---|---|---|---|---|---|
| 1 | content.js:67 | We are not free to leave. So we go at night. | Second way of saying 'enslaved' one line after Mama defined it. Why we go at night is already said by 'Tonight we walk', 'Stay quiet' and the opening caption 'Night on the estate'. | voiced line | 4.2 | none |
| 2 | content.js:80 | Look. Morning is coming. | The dawn film has just shown it ('The sky turns from black to rose.'). The next line, 'Those are the Blue Mountains', carries the unlock. | voiced line | 1.5 | none |
| 3 | content.js:88 | Welcome, child. You walked a long way. | Greeting. The title card and the place caption already say where you are; the next line says 'This is Nanny Town.' | voiced line | 2.7 | none |
| 4 | content.js:93 | Come and help me plant, later. | The goal 'Help Auntie Mimba plant yams' appears the moment the talk ends. | voiced line | 2.3 | none |
| 5 | content.js:96 | You climbed the path. Good legs! | Filler compliment. 'It is so narrow' (your reply) still follows the climb. | voiced line | 2.3 | none |
| 6 | content.js:106 | I will show you everything! | A promise that is never followed by a tour. The goals send you to each place. | voiced line | 1.9 | none |
| 7 | content.js:107 | The gardens, the big cotton tree, the high rock. | List of places that each get their own goal later (yams, 'cotton tree' in chapter 5, 'high rock' in the Nanny scene). Cut together with the line above; your reply 'I came with my Mama, at night.' can end the talk. | voiced line | 3.5 | none |
| 8 | content.js:112 | Now go and find Cubbenah. He has the horn. | Goal 23 says 'Go to Cubbenah and learn the horn.' as soon as the talk ends, and Cubbenah says 'I keep the horn' on arrival. | voiced line | 3.5 | none |
| 9 | content.js:123 | In this town, everyone has work. | Same point as 'Here nobody owns you. Here everybody works.' (line 92) in the same chapter. The question 'What work would you like, child?' still follows. | voiced line | 2.3 | none |
| 10 | content.js:131 | From here we see the whole valley. | The goal, the next two lines of this chapter and Cubbenah's 'Look out over the valley' all say it, and the look-out scene shows it. | voiced line | 2.7 | none |
| 11 | content.js:139 | Keep the horn ready, little one. | Same point as the next line, 'If a call comes, we pass it on.', which leads straight into the horn game. | voiced line | 2.3 | none |
| 12 | content.js:144 | Hear them? The whole mountain knows now. | The caption 'Horns answer from every ridge.' (SAY.answer) is on screen a second earlier. | voiced line | 2.7 | none |
| 13 | content.js:145 | The soldiers are still hours away. | Says 'hours of warning' again (line 133) and the look-out caption 'Soldiers. A far horn has seen them too.' | voiced line | 2.3 | none |
| 14 | content.js:157 | They are on the path now. | The fight film opens with 'They come up the path, one by one.' (SAY.f2) a few seconds later. | voiced line | 2.3 | none |
| 15 | content.js:162 | They have gone back down the mountain. | The fight film says 'The soldiers turn. They go back down the mountain.' (SAY.f10) and the next card is titled 'The soldiers went back'. 'You blew that horn well.' still opens the talk. | voiced line | 2.7 | none |
| 16 | content.js:196 | Houses can be built again. | Mama says the same comfort three times in two chapters ('A town is its people', this line, 'We are alive. We are together.'). The revisit list (LATER.mama5b) repeats this line word for word. 'We are alive. We are together.' answers 'Our house is burning.' just as well. | voiced line | 1.9 | none |
| 17 | content.js:204 | We built again, here by the river. | Chapter 6 already says it four times: the title 'A new town', the place caption 'New Nanny Town, 1740', SAY.t1 'A new town, by a river', and Mama's line before this one 'Six years since the old town'. | voiced line | 2.7 | none |
| 18 | content.js:210 | The peace has rules. Some are hard. | Lead-in only. 'We must send back people who escape to us' and 'It is a hard rule' say it. LATER.cub6 repeats this line. | voiced line | 2.7 | none |
| 19 | content.js:226 | Good! Now you know how to ask. | Closing pat on the head after the quiz; the quiz's own 'You got ...' result and the journal page 'How do we know?' do the job. | voiced line | 2.7 | none |
| 20 | content.js:237 | { q: 'The path was too narrow for two people. How do we know?' ... why: 'A planter wrote it in a book in 1793.' }  (the fourth quiz question) | Same right answer type as question 1 ('It was written down'). Its fact is in Cubbenah's line 'Two people cannot walk it side by side' and in the journal pages 'The only path' (with Bryan Edwards, 1793). Four questions become three. | voiced quiz item (question + why) | 7.7 | none |
| 21 | content.js:266 and main.js:599 | SAY.follow: Quamin moves like a shadow. Follow him. | Goal 11 says 'Follow Quamin along the cane field.' and Quamin said 'Follow me. Walk where I walk.' (delete the say(SAY.follow, 3800) call in ON[11]). | voiced caption | 2.7 | none |
| 22 | content.js:271 and main.js:601 | SAY.roadDone: Across. The cane is behind you now. | The goal changes to 'Follow Quamin over the stream and up the hill.' at the same moment (delete the say(SAY.roadDone, 3200) call in ON[13]). | voiced caption | 2.7 | none |
| 23 | content.js:277 and main.js:633 | SAY.pathUp: One path. Steep, and no wider than you. | Goal 20 'Climb the narrow path to the town.' and Cubbenah's 'Two people cannot walk it side by side.' (line 98, carries the unlock) say it (delete the say(SAY.pathUp, 4200) call in ON[20]). | voiced caption | 3.1 | none |
| 24 | content.js:279 | SAY.yam[1]: Two planted. One more. | The goal shows the count ('Help Auntie Mimba plant yams: 2 of 3'). Set the array entry to '' (say('') is already used when a scene is skipped). | voiced caption | 1.5 | none |
| 25 | content.js:288 | SAY.fork[1]: Two set. One more. | Same: the goal shows 'Pick up a forked stick: 2 of 3 set.' Set the entry to ''. | voiced caption | 1.5 | none |
| 26 | content.js:301 and main.js:743 | SAY.n1: The horn again. Close, and fast. | Mama's first line, 'Wake up, child! The horn!', says it a moment later, and the horn call itself plays (delete the say(SAY.n1, 3600) call, keep the horn sound). | voiced caption | 2.3 | none |
| 27 | content.js:302 | SAY.door[1]: Feet on the floor. A door opens. | Three captions for three doors that each do the same thing; the goal counts them ('Wake the houses on your row: 2 of 3'). Keep the first and the last. Set the entry to ''. | voiced caption | 2.7 | none |
| 28 | content.js:309 and main.js:777 | SAY.t1: Six years later. A new town, by a river. | The title card says '5 August 1740. A new town, and a paper with her name.', the place caption says 'New Nanny Town, 1740', the last goal says 'Next, six years later.' and Mama says 'Six years since the old town.' (delete the say(SAY.t1, 4200) call in ON[60]). | voiced caption | 3.5 | none |
| 29 | content.js:310 and main.js:784 | SAY.t2: Today, the town is called Moore Town. | The very next card, 'Today', says 'Her people's town is now called Moore Town. Maroons still live there.' (delete the say(SAY.t2, 4600) call and remove SAY.t2 from the skip list [SAY.t2] at main.js:784; keep the camera move and the gold light). | voiced caption | 2.7 | none |
| 30 | content.js:317 | 'Soldiers really did attack Nanny Town in 1730, 1731 and 1732.'  (paragraph 2 of the card 'The soldiers went back') | The journal page 'The attacks' says exactly this. Paragraphs 1 and 3 (the fight is fictional; people were hurt and killed on both sides) stay. Editing the card loses its recorded clip, so it needs re-recording. | voiced card, needs a new clip | 4.2 | keeps the required statements (paras 1 and 3) |
| 31 | content.js:320 | 'We do not know what happened to every family. We do know the people built again.'  (last paragraph of the card 'What really happened in 1734?') | Mama says 'Deeper into the mountains. Then we build.' next, and the journal pages 'The town is taken' (which has 'We do not know what happened to every family') and 'They built again' carry both sentences. The three accounts that disagree stay. Editing the card loses its clip. | voiced card, needs a new clip | 6.2 | carries an honesty statement that the journal also carries: owner to confirm |

**Total for Nanny Town: about 90 s (1.5 min) of voiced speech saved, of an estimated 537 s (8.9 min), about 17 percent.** Of that, 79.6 s (rows 1 to 29) is whole-line or whole-caption deletes with no clip to re-record, and 10.4 s (rows 30 and 31) needs a re-recorded card clip. It also removes 19 taps of the Next button (one per deleted character line), because every line is one tap.

## What each cut would break (checked)

No proposed cut carries a journal unlock, a goal trigger or a required statement. The lines that DO carry an unlock were kept: Mama "Here we are enslaved" (enslaved), Quamin "My people are called Maroons" (maroons), "Those are the Blue Mountains" (mountains), Mimba "This is Nanny Town" (town) and "That was Nanny" (nanny), Cubbenah "Two people cannot walk it side by side" (path) and "Well blown!" (horn), Beneba "I was born on a Tuesday" (names), Mimba "Yams feed us" (food), Quamin "They give us hours of warning" (sentries), Cubbenah "Take forked sticks down to the trenches" (trenches), Mama "Put on this cloak of leaves" (leaves, and the cloak), Cubbenah "They will come again" (attacks), Mama "Then we build" (rebuilt), Mama "Peace was made last year" (treaty), Beneba "How do we know things?" (sources, then stories from the quiz). No goal advances on a line number: goals advance when the talk ends, so removing lines from the middle of a talk is safe, and no talk is left empty (the smallest becomes 3 lines: Beneba's first talk).

Required statements kept: "You, Mama and the people you meet are fictional" (the "Who you are" card), "This fight is fictional" and "people were hurt and killed, on both sides" (the card "The soldiers went back"), the three disagreeing accounts of 1734 (the card "What really happened in 1734?"), the real words of the 1740 paper, and Nanny never speaking.

Voice clips are keyed by exact text. Rows 1 to 29 delete whole lines or captions, so they only leave unused clips. Rows 30 and 31 edit the text of a card, so the card's clip must be made again with `tools/audio/`; if the owner prefers not to re-record, skip those two and the saving is 79.6 s.

## Seen and left alone (not sure enough to cut)

- The last words of "The End" ('Thank you for playing. You can read your journey in the Journal.') look like a repeat of the button, but the engine's recap (`engine/recap.js`, owner 30 November 2026: every game ends on "You can read your journey in the Journal.") adds and reads that line itself if the card lacks it, so cutting it saves nothing.
- Mimba's "That was Nanny. She leads this town." repeats the film caption "That is Nanny. Her people call her Granny Nanny." Both are needed as written (the first carries the `nanny` unlock). To fix it properly, move the unlock to the film and cut Mimba's line; that is a code change, so it is not in the table.
- The "Who you are" card (13 s) repeats the first page of the journal. It carries the required "fictional" statement and was asked for by the owner (21 November 2026). Kept.
- Chapter end cards say "Chapter N is finished! Well done." while the goal above already says "Well done! Next, ...". The card is silent (a bell), so it costs no speech. If it is changed it should be in the engine (`nextLines` in `engine/chapter-end.js`, owner rule 10), not in this game.
- Revisit lines (`LATER`) are heard only when a player taps a person again, so they are not on the main path. Two repeat the first talk word for word ("Houses can be built again.", "Peace has rules. Some are hard."); rows 16 and 18 make one of each redundant.
- The `fight` and `guns` warning cards (CARDS.fight, CARDS.guns) never show now (`SHOW_CARD = false`), and `fightRead` and `gunsRead` show only after a skip, so they are not counted.
- One accuracy note, not a length cut: SAY.n7 says "Far below, soldiers stand in an empty town." The card straight after it says one account has the town already empty and others do not. The caption states one of the contested accounts as fact. The owner may want it rewritten ("soldiers stand in the town").

## Biggest wins

1. Chapter 6 ending (rows 17, 18, 19, 20, 28 and 29): the same "new town" and "Moore Town" facts are said by the title, two captions, Mama, the Today card and the journal, then a quiz that asks the same kind of question four times.
2. Chapter 2 arrival (rows 3 to 9): seven lines of greeting, promise and "go and see" talk across Mimba, Cubbenah and Beneba before the first action, each repeating a goal that shows on screen a second later.
3. Chapters 3 and 4 echoes (rows 10 to 15): the talk before a scene says what the scene's caption says a moment later ("hours away", "Hear them?", "They are on the path now", "They have gone back").
