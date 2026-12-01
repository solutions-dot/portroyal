# Marcus Garvey: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Seconds use 2.6 words per second.

## Summary

Where the words live: everything is in `games/garvey/src/main.js` (about 2,170 long lines). Conversations are `lines` arrays on each person (chapter 1 at 534 to 562, chapter 2 at 960 to 976, chapter 3 at 1066 to 1081, chapter 4 at 1174 to 1187, chapter 5 at 1374 to 1389, chapter 6 at 1461 to 1479, chapter 7 at 1580 to 1585, chapter 8 at 1669 to 1673). Chapter title cards are the `chapterFade` calls in `CHAPTERS` (775 to 783). Look close-ups are `closeUp(..., { lines })` (1354, 1460, 1579, 1664). The goals are `GOALS` (694). The journal is `JOURNAL` (617). The narrator clips are listed in `games/garvey/voice-lines.json` (72 lines). **Garvey has no films or captions at all** (no `say()`), so all the length is conversations, cards and look lines. Real people never carry a caption: Marcus Garvey, Amy Ashwood and Amy Jacques Garvey are told by the story (`NAR`) or speak imagined or sourced lines.

Estimated speech per chapter (conversations first time through, choice replies included, optional "later" chats left out, cards and look lines included):

| Chapter | Talks | Cards and look lines | About | Longest talk |
|---|---|---|---|---|
| 1 The print shop | printer 17 s, customer 9 s, strike talk 34 s | Who you are 11 s, title 3 s | 1.3 min | strike, 9 lines, 34 s |
| 2 The first followers | Amy 15 s, Garvey 21 s, three neighbours 3 x 8 s, poster nod 4 s | title 3 s, end 2 s | 1.2 min | Garvey, 6 lines |
| 3 The streets of Harlem | worker 12 s, woman 14 s, Garvey 25 s, critic first 11 s, critic second 17 s | title 3 s, end 2 s | 1.2 min | Garvey with choice |
| 4 The power of the press | pressman 15 s + 10 s, Garvey 20 s, sailor 22 s + 24 s | titles 6 s, end 2 s | 1.6 min | sailor second visit, 7 lines |
| 5 The Black Star Line | Garvey 15 s + 20 s, clerk 17 s, engineer 14 s, friend 16 s + 12 s | inspect looks 14 s, titles 9 s, end 2 s | 1.7 min | Garvey and ship choice, about 28 s |
| 6 The great convention | steward 20 s + 15 s, nurse 14 s, traveller 12 s, messenger 15 s, Garvey 27 s | Declaration look 7 s, title 3 s, end 2 s | 1.9 min | **Garvey, 8 lines with the quote, 27 s** |
| 7 The price of a dream | Amy first 46 s (16 lines), Amy second 30 s | letter look 3 s, title 3 s, end 2 s | 1.5 min | **Amy first talk, 16 lines, 46 s** |
| 8 The question that remains | guide 33 s (11 lines), student first 11 s, student second 17 s | timeline look 3 s, The End card 18 s, title 3 s | 1.5 min | guide, 11 lines, 33 s |

Total about 11 minutes of speech, in a game that takes 25 to 40 minutes. No chapter is long in speech; the game feels long because of the number of separate steps (talk, activity, talk) and because several lines tell you the goal again.

What repeats most:
1. **The goal said aloud.** Many lines just read out the goal: "Look her over yourself. Go up the gangway.", "Please say hello to our three visitors by the door.", "The news cards on the desk need sorting.", "A letter has come for you, from a friend." (four times in chapter 7 alone: Amy, the look, the goal).
2. **Marcus Garvey and the story tell the same fact twice.** Since the imagined spoken lines were added for Marcus Garvey (29 November 2026), several story-told (NAR) lines now say what he then says himself: the three THEME lines in chapter 3 ("He speaks about fair work and fair pay." before "Friends, every honest worker deserves fair pay."), and the Negro World, UNIA and "many countries" introductions.
3. **The same event in more than one place**: the Negro World is introduced by the pressman, by the story, and by the journal; the ship is called old by the engineer, by the player, by Marcus Garvey and by the engine look.
4. **Filler**: "Thank you. I will listen carefully.", "I will go to the others right after. Thank you.", "Wish me luck!", "Welcome to National Heroes Park.", "Come here. The printers have news."

Things I looked at and did NOT cut:
- Chapter 8's guide list of 1927, 1929, 1935, 1940, 1964 and 1969 looks like a repeat of the journal "His later life" page, but the next step (the timeline board) is a puzzle that tests exactly those six events, so the talk is its teaching. Keep. If it ever feels long, the safer cut is the puzzle, not the talk.
- The two sourced quotes in chapter 7 ("I repeat, you men of the world..." and the record) and the chapter 6 quote: the Record journal page says "two letters" and this record, so removing one changes the journal. Keep.
- All lines with `unlock` (strike, garvey-printer, amy, unia, garvey-home, harlem, garvey-arrives, unia-ny, negro-world, ban, bsl, shares, convention, nurses, amyj, trial, record, shrine, later, mind), `choices` and `set`.
- Chapter 1 customer talk (3 lines, 9 s). It is pure filler and no journal page or unlock depends on it, but the goal "Talk to the printer and the customer." (TALK_TARGETS 0) needs it. To save 9 s plus a walk, remove `customer` from TALK_TARGETS and GOALS (code and steps change, not a text cut).

Required statements to keep as written (or fix, see below): "Who you are" (You are fictional ... Marcus Garvey and the events are real), "So the old ship is bought, as really happened.", "He said these real words there:", "A gramophone plays a record of his voice. He made it in New York in July 1921." (says it is a record), the Black Cross Nurses and other "is fictional" lines in the journal.

**Check for the owner (not a length point).** The end card (main.js 1666) says "Marcus Garvey, Amy Ashwood and Amy Jacques Garvey were real people. Their words here are fictional." and the journal pages "You in this game", "Harlem in 1916" and "The 1920 convention" still say they never speak or are given no words. Since 29 November 2026 Marcus Garvey and the two Amys speak imagined everyday words in a recreated voice and Marcus Garvey also says sourced quotes. The pages "Marcus Garvey comes home" and "His voice on a record" already say it correctly. The end card and the three older pages should be brought into line. Editing the card makes one new voice clip.

Chapter end cards: "Chapter N is finished! Well done." appears seven times (main.js 771); the "Well done." text comes from the shared pattern, and the goal text before it also says "Well done!" (GOALS 3, 14, 23, 34, 44, 54, 64). It is about 2 s each. An engine-level change.

Voice clips: dialogue is keyed by exact text, so every row is a whole-line deletion that leaves an unused clip. No card is edited, so no new card clip is needed; the `chapterFade` row needs no clip either.

## Proposed cuts

| file:line | exact current text | why it is repetitive | seconds saved | risk |
|---|---|---|---|---|
| garvey/src/main.js:534 | Come here. The printers have news. | Opening filler. The goal already says "Talk to the printer, who has news." and the next line starts the news. | 2.3 | none |
| garvey/src/main.js:963 | Thank you. I will listen carefully. / Thank you! I will stand near the front. | The closing "Thank you" of all three neighbours (one line of code, played three times: 2.7 s, 2.7 s, 3.1 s). It answers "Please come in. Everyone is welcome." and says nothing new. Delete the third object in neighbourLines(). | 8.5 | none |
| garvey/src/main.js:967 | Its members will help each other. | Marcus Garvey says it two lines later ("to help people in need") and the UNIA journal page says it again. | 2.3 | none |
| garvey/src/main.js:970 | It begins here, in Kingston. | The chapter title card already said "A meeting hall in Kingston". | 1.9 | none |
| garvey/src/main.js:1066 | He speaks about fair work and fair pay. / He speaks about good schools for every child. / He speaks about being proud of who you are. | Since the owner added imagined spoken words for Marcus Garvey (29 November 2026) the next line says the same thing in his own voice ("Friends, every honest worker deserves fair pay."). Delete the {who: NAR, text: THEME[id]} object in theme(). One of three is heard per play. | 3.1 | none |
| garvey/src/main.js:1183 | It is called the Negro World. | The pressman says "A new weekly paper, the Negro World." (and it carries the unlock). The Garvey talk is the other half of the same step, in either order. The line before ("has started a new newspaper") stays. | 2.3 | none |
| garvey/src/main.js:1180 | The stone table is where we lock up each page. | The goal says "Lay out the front page on the stone table", and the layout game teaches the same thing (PAGE_FACTS). Journal page How a front page is made says it too. | 3.8 | none |
| garvey/src/main.js:1174 | Now the front page is laid out on the stone table. | It tells the player what the next goal is, which the goal text does ("Lay out the front page on the stone table."). Delete this object in headline(); keep the nod line. | 4.2 | none |
| garvey/src/main.js:1175 | I will take them to my ship tonight. Wish me luck! | Filler after every choice. The reply before it already says what he will do, and when he comes back he says "I am back!". | 4.2 | none |
| garvey/src/main.js:1179 | So the news still travelled. | The sailor says the same thing straight after ("But the news still found its readers."). Cut with the pressman's answer below. | 1.9 | none |
| garvey/src/main.js:1179 | It did. We print again tomorrow. | Answer to the cut line above. Filler. | 2.3 | none |
| garvey/src/main.js:1379 | He wants an honest look at the first ship. | The engineer says "Look her over yourself. Go up the gangway." and the goal says "Go up the gangway and look the old ship over." Three times. | 3.5 | none |
| garvey/src/main.js:1378 | The ship is old. It needs many repairs. | The player says what the engineer, the engine look ("very old and needs many repairs") and the hull look ("plates are rusty") already showed. | 3.1 | none |
| garvey/src/main.js:1374 | But people have paid their money. They want to see a ship. | Marcus Garvey just said "And people are waiting for a ship." and the "Buy it now" reply says "people want a ship they can see". Keep "So the old ship is bought, as really happened." (the clear statement of fact). | 4.6 | none |
| garvey/src/main.js:1379 | People buy shares. The money will buy ships. | The share clerk explains shares in his own talk, and the Black Star Line and What is a share journal pages say it. Not the unlock line. | 3.1 | none |
| garvey/src/main.js:1478 | They have come from many countries. | The steward already said "Guests come from many countries." | 2.3 | none |
| garvey/src/main.js:1475 | Please say hello to our three visitors by the door. | The goal says "Welcome the three visitors in Liberty Hall." Delete the third steward line (the unlock is on the first). | 3.8 | none |
| garvey/src/main.js:1474 | Three people need help. I can only help one at a time. | The player has just met all three, and the choice buttons name them ("The nurse with the heavy basket" and so on). | 4.6 | none |
| garvey/src/main.js:1461 | I will go to the others right after. Thank you. | Filler after the choice reply. Delete this object in help(). | 3.8 | none |
| garvey/src/main.js:1478 | People who care for others deserve care. / A long journey deserves a fair welcome. / Small jobs keep a big meeting going. | Second echo of the same choice: the steward has just said "I told Mr Garvey you helped the nurse first" and the choice reply already gave the reason ("Bandages must reach the first aid room"). Delete the whole second Steward object in garvey6. | 3.4 | none |
| garvey/src/main.js:1584 | She writes a page called Our Women and What They Think. | Word for word in the Amy Jacques Garvey journal page (deeper). This is the longest conversation in the game (16 lines, about 46 s with the quotes). | 4.2 | none |
| garvey/src/main.js:1584 | The news cards on the desk need sorting. | The goal says "Sort the news cards on the desk: fact or rumour?" and the Fact or rumour page says it. Last line of a 16-line talk. | 3.1 | none |
| garvey/src/main.js:1584 | Letters and stories arrive every day. | Same idea as the next line ("Some are facts. Some are only rumours.") and as "His old letters still fill the Negro World". | 2.3 | none |
| garvey/src/main.js:1580 | A letter has come for you, from a friend. | The letter look says "A letter from your friend lies open." and the goal says "Read the letter from your friend, and write back." Three times. Delete this and the next line from fair(). | 3.5 | none |
| garvey/src/main.js:1580 | It is on the table by the door. | The goal arrow and the action button "Read the letter" show where it is. | 3.1 | none |
| garvey/src/main.js:1669 | Welcome to National Heroes Park in Kingston. | Greeting. The title card already says "Today. National Heroes Park, Kingston." | 2.7 | none |
| garvey/src/main.js:1673 | The guide knows the whole story. | The goal says "Meet the park guide and the student at the shrine." Last line of a filler talk. | 2.3 | none |
| garvey/src/main.js:1672 | You know a lot about Marcus Garvey now. | Praise filler. Student's next line already begins the question. | 3.1 | none |
| garvey/src/main.js:1672 | That is a big question. | Player line that only reacts. "Please answer it at the shrine, in your own words." follows and is kept (the goal says it, but it is the required next step). | 1.9 | none |
| garvey/src/main.js:1359 | Back on the dock. New York, 1919 | A second title card read aloud for a return to the place you left a minute ago. Chapter 5 already opened with "1919. A dock in New York". Use a plain fade for this move (code change); no clip needed. | 3 | none |

**Total estimated seconds saved by the table: 98 s (about 1.6 minutes).**

## What each cut would break

- No row touches a line with `unlock`, `choices`, `set`, `sourced` or `act` (the nod line in headline() stays).
- A conversation ends after its last line, so a shorter list still calls `onTalked()` as before.
- The neighbours: if the player talks to all three, the stage still moves to 13 as before.
- Rows 'He speaks about ...' and 'People who care ...' are string tables: delete the object that uses them, and the three strings in the table go with it.
- After editing: `?auto=1` to `?auto=8`, `?test=layout`.
