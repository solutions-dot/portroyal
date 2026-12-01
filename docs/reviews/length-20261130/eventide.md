# Eventide Home 1980: length review (30 November 2026)

Read only review. Nothing under `games/` or `engine/` was changed. Times use words / 2.6 per second. "Voiced" means a recorded clip plays (the player's own "You" lines are text only, so they cost reading time but no voice).

## Where the text lives

| What | Where |
|---|---|
| Talks (first visit), later one-liners, journal, goals, quiz cards, timeline | `games/eventide/src/content.js` (`TALK`, `LATER`, `GOALS`, `SORT`, `TIMELINE`, `JOURNAL`, `RADIO`, `LETTER`, `CHAPTERS`) |
| Film captions (`say(...)`), look lines, the "Who you are" card, the "At the grave" card, the final "The End" card | `games/eventide/src/main.js` lines 536 to 640, 699, 574 |
| Chapter title cards (title + sub, read as one clip) | `CHAPTERS` in `content.js` (clips in `voice-lines.json`) |
| Character clips | `voice-cast.json` (125) and `voice-again.json` (41) |

Eventide has no long films. Its "cinematics" are seven short captions in chapter 4 and one in each of two look scenes. No film is anywhere near 30 s of narration (the longest, the night opening, is 4 s of words over a 7 s camera move).

## Estimated speech by chapter (first play, voiced, about)

| Ch | Name | Voiced seconds | What fills it |
|---|---|---|---|
| 1 | A Saturday in May | 77 s (about 1.3 min) | title 5, "Who you are" card 15 (once per device), gran/gateman/Iris talks 47, letter look line 5, Iris reply 6. The letter card text (about 17 s on screen) has no clip. |
| 2 | Inside the ward | 59 s | title 4, four talks 55 |
| 3 | Goodnight | 57 s | title 3, radio look and radio lines 14, nurse and four goodnights 38 |
| 4 | The night | 85 s (about 1.4 min) | title 4, seven captions 22, six talks 60. Longest chapter. |
| 5 | A day of mourning | 75 s | title 4, five talks 60, "At the grave" card and your choice line 12 |
| 6 | After | 83 s (about 1.4 min) | title 5, two Maude talks and Hyacinth 49, four quiz cards and their "why" lines about 29 |
| 7 | The monument | 75 s | title 3, Kayla 21, board look 5, timeline quiz about 17, plaque 6, flowers 6, The End card about 17 |

Total about 8.5 minutes of speech and reading. The text is already lean. The longest single conversations are Maude's chapter 6 talk (23 s), Kayla's first talk (21 s), Nurse Bell in chapter 5 (21 s) and Gran at dawn (20 s). No conversation is over 8 lines or 35 s. The repetition is in small pieces, listed below.

## Repeats worth knowing about (the pattern, not only single lines)

1. **The same fact told three or four times at the start of chapter 1.** The "Who you are" card ("Gran visits her friend at the Eventide Home. You go with her."), the title sub ("Gran takes you to visit the Eventide Home."), Gran's line ("My friend Miss Iris lives in the Home across the road.") and the journal "You and Gran" page.
2. **The morning of chapter 4 is said three times.** The caption "Morning. Smoke hangs over Slipe Pen Road.", then Gran's first line "It is morning, child. The fire is out.", then the goal "It is morning. Talk to Gran."
3. **The gate scene is said three times.** Goal "Hold the gate open for the children.", the fireman ("We are bringing the children out of the next building." and "Can you hold this gate wide open?") and then the caption "You hold the gate. Firefighters lead the children out, one by one."
4. **Two women say the same "my body remembers" line.** Miss Iris "My hands still remember." and Miss Hyacinth "My feet remember every single morning." (and Hyacinth repeats it in chapter 4: "My old market feet ran.", which is a good callback and stays).
5. **"Care for old people" is the moral of five speakers.** The retired nurse, the man in the dark suit, Kayla's choice, the journal page "A new home" and the end card.
6. **The story-in-order beat is said four times in chapter 7.** Kayla's "Come to the board. We will put the story in order.", the goal "Put the story in order at the board.", the board look "Can you put the story in order?" and the quiz title "The story in order".
7. **Chapter 5's "mourning" is said four times.** Chapter name, title sub ("A day of national mourning."), Gran's first line and the goal text. Gran's line carries the `mourning` journal unlock, so it stays.
8. **Three goodnight talks end on a line already used as the "later visit" line** (Iris, Hyacinth, Maude, Dora). Not a cost on first play, only a note.

## Chapter starts and ends

| Moment | Words | Finding |
|---|---|---|
| "Who you are" card (`main.js:699`) | 39 words, about 15 s, once per device | Paragraph 2 repeats the title card and Gran's first talk. Paragraph 3 ("You and Gran are fictional. The Home and the fire are real.") is a required statement: **keep**. |
| Chapter title cards (7) | 8 to 13 words each, 3 to 5 s | Lean. Chapter 5 and 7 titles are repeated by Gran and Kayla, but the title is the only thing a skipping player sees, so keep. |
| "Chapter N is finished! Well done." | silent (a bell, `engine/storyvoice.js`) | No cost. The goal lines "Well done! Next, ..." are hidden by `engine/hud.js`. Nothing to cut. |
| "At the grave" card (ch 5) | 20 words | Fine. Its choice line (11 words) is the one place the player's choice is acted out: keep. |
| The End card (`main.js:574`) | 36 words plus the standard "You can read your journey in the Journal." | It matches the standard end line. Its three sentences are the closing idea of the whole game. "Keep". The old stale clip "Your journal has a page about your journey" in `voice-lines.json` is unused. |
| The journey page unlock | on Kayla's last line | Anything touching that line must move the unlock. |

## PROPOSED CUTS

Rule used: delete a whole line, never reword. A deleted talk line only leaves an unused clip. Lines marked "pair" go together because the second only answers the first. `unlock` lines are not touched except where noted. Seconds are for the line(s) shown (voiced plus the player's text).

| file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|
| content.js:69 | `{ who: 'Gran', text: 'Here we are, child. Slipe Pen Road.' }` | A greeting. The title card and the place caption already say "Slipe Pen Road". | 2.7 | none |
| content.js:76 | `{ who: 'Gran', text: 'Come. The gate is just there, under the arch.' }` | Direction only. Goal 10 and 11 ("Cross the road. Talk to the gateman at the big gate.") and the gold arrow say it. | 3.5 | none |
| content.js:78 and 79 (pair) | `'Good afternoon! Visitors for the Home?'` and You: `'Yes, sir. We came to see Miss Iris.'` | Greeting and a reply that restates the goal. The talk then opens on "Myers Ward. The old wooden one, on the right." | 5.4 | none |
| content.js:82 | `'Old ladies, old men, and children too. Go right up.'` | Second line about who lives there (the line before says seven hundred people, and the journal "The Eventide Home" says men and children too). "Go right up" repeats the goal. | 3.8 | none |
| content.js:88 | `'My eyes got tired. My hands still remember.'` | "I cannot see you" already says she is blind; "My hands still remember" is the same device Hyacinth uses next chapter. The dressmaker line stays and pays off at the letter ("I made that dress in 1961"). | 3.1 | none |
| main.js:536 (the `lines:` array of the letter look) | `'You unfold the letter. It came all the way from Port Antonio.'` | The picture shows the unfolding, and the letter card then says "With love from Port Antonio". Delete the line and keep `sound: 'paper'` and the camera move. Check that `LOOK.look` accepts an empty `lines` (rule 13 wants the thing to move first, then words; the letter card is the words). | 4.6 | none (check empty lines works) |
| main.js:555 | `{ who: 'Miss Iris', text: 'Thank you, child. You read it beautifully.' }` | Filler thanks after "Pauline! I made that dress in 1961." The convo end still calls `setStage(14)`. | 3.1 | none |
| content.js:94 | `'My feet remember every single morning.'` | Second line making the same point as "Thirty years I sold yam in the market." and echoes Iris's "hands still remember". | 2.3 | none |
| content.js:98 | `'I taught half this street to read.'` | Restates "I was a teacher" one line earlier. The journal "Miss Maude" page also says she taught many children to read. | 2.7 | none |
| content.js:109 | `{ who: 'Nurse Bell', text: 'We do our best with what we have.' }` | Repeats "more ladies than beds" one line earlier. It is also the first "later visit" line of the same nurse, and the journal "The people who cared" page says "They did their best." | 3.1 | none |
| content.js:117 and 118 (pair) | `'Good evening. You came after school today?'` and You: `'Yes, Nurse. Gran said we could say goodnight.'` | Greeting and a reply that restates the chapter title ("Evening at the Home") and goal 32. The talk then opens on "The city is troubled this year. People are worried." (carries `unlock: 'year'`, so it must stay). | 6.2 | none |
| content.js:122 | `{ who: 'Miss Iris', text: 'Is that my reader? Come close.' }` | Greeting. The next line ("You sat with me so long on Saturday" or the radio question) is the real content. | 2.3 | none |
| content.js:264 (`RADIO` array, first item) | `'This is the evening news.'` | Announcer's greeting. The look line already says the dial glows. | 1.9 | none |
| content.js:264 (`RADIO` array, last item) | `'And now, the weather. A warm, dry night.'` | Weather filler. It also delays Miss Iris's reaction ("Trouble, trouble. Turn it down, child.") which follows "keep calm". The news content is fully in the middle two lines. | 3.1 | none |
| content.js:157 | `{ who: 'Nurse Bell', text: 'You are here. Thank God somebody is here.' }` | Greeting. "Nurse, where is Miss Iris? And Miss Dora?" is the real opening. | 3.1 | none |
| content.js:141 | `{ who: 'Gran', text: 'It is morning, child. The fire is out.' }` | The caption just said "Morning. Smoke hangs over Slipe Pen Road." and goal 45 says "It is morning." The unlock `night` is on the next-but-one line, so this line carries nothing. | 3.1 | none |
| main.js:598 and 599 (the skip array and `say(...)`, also `main.js:915`) | `'You hold the gate. Firefighters lead the children out, one by one.'` | Restates goal 42 and the fireman's own words, and the picture shows the children. If the caption goes, drop it from the skip "What happened" array too, or keep it only there (a skipping player has no picture). | 4.2 | none (edit the three places together) |
| main.js:624 and 629 | `'Sparks fly up. The crowd goes quiet.'` | Describes the picture. The next caption ("Some of the ladies got out...") is the one that moves the story. Remove from both the skip array and `say(...)`. | 2.7 | none |
| content.js:172 | `{ who: 'Gran', text: 'Listen to the people. Then find Nurse Bell.' }` | Pure instruction: goals 51 and 52 say it. | 3.1 | none |
| content.js:176 | `{ who: 'A retired nurse', text: 'We must do better for the ones still here.' }` | The same moral as the man in the dark suit ("Visit your old people, child. While you can."), Kayla's second choice and the journal. | 3.5 | none |
| content.js:180 | `{ who: 'A neighbour', text: 'I gave what I could. Plenty people did.' }` | Second line making the same point as the one before (the fund). The `fund` unlock is on the line before and the journal page says people gave money. | 3.1 | none |
| content.js:186 | `{ who: 'Nurse Bell', text: 'I have to tell you something hard.' }` | A preamble. The next line says it. | 2.7 | none |
| content.js:192 | `{ who: 'Nurse Bell', text: 'Go to the rail with Gran. Say goodbye your own way.' }` | Goal 53 ("Go to the rail by the grave.") and the "At the grave" card ("How will you say goodbye?") both say it. | 3.8 | none |
| content.js:200 | `{ who: 'Miss Maude', text: 'Well sorted! Now, a harder lesson.' }` | Praise and a signpost. The next line ("A court met in May 1981 about the fire.") carries `unlock: 'inquest'` and starts the lesson. | 2.7 | none |
| content.js:209 and 210 (pair) | `'There you are. Still reading before bed, I hope?'` and You: `'Yes, Miss Maude.'` | Greeting and a two word reply. | 4.7 | none |
| content.js:211 | `'People say many things about the fire.'` | The next line ("Some are facts. Some are opinions. Some are only rumours.") says it, and the quiz prompt says it a third time. | 2.7 | none |
| content.js:222 and 223 (pair) | `'Excuse me. Why are all these people here today?'` and You: `'Today is the 20th of May. A day to remember.'` | The title card of chapter 7 says "20 May, today. The National Day of Remembrance." The talk then opens on "Who is in the big grave?" which carries `unlock: 'remember'`. | 7.3 | none |
| content.js:227 | `you('Come to the board. We will put the story in order.')` | Goal 71 says it, the board look says it, the quiz title says it. | 4.2 | none |
| main.js:547 (the look `lines`, second item) | `'Can you put the story in order?'` | Same beat as the line above and the goal. Keep "Six dates on one line." | 2.7 | none |
| content.js:216 | `{ who: 'Kayla', text: 'You knew them. You really knew them.' }` | Kayla already said "You knew them? Tell me what happened!" in the first talk. | 2.7 | none |
| main.js:699 | `"Gran visits her friend at the Eventide Home. You go with her."` (paragraph 2 of "Who you are") | Repeated by the chapter title sub, Gran's first talk and the journal "You and Gran" page. Keep paragraphs 1 and 3. | 4.6 | none, but the card's one clip (`Who you are. ...`) must be re-recorded, because the card is read as one clip |

**Total proposed: about 109 seconds (1.8 minutes) of the roughly 8.5 minutes, about 21 percent.** By chapter: 1 about 31 s, 2 about 8 s, 3 about 14 s, 4 about 13 s, 5 about 16 s, 6 about 10 s, 7 about 17 s.

## Looked at and kept (do not cut)

| Line | Why it stays |
|---|---|
| Gran: "My friend Miss Iris lives in the Home across the road." (content.js:70) | Carries `unlock: 'home'`. |
| Gateman: "About seven hundred people live here." (content.js:81) | Carries `unlock: 'who'`. |
| Iris: "I cannot see you, child. But I know your footsteps." (content.js:84) | Carries `unlock: 'iris'`. |
| Hyacinth: "Come in, come in! Mind the beds, they are close." (content.js:92) | Carries `unlock: 'crowded'`. (The later "Mind the beds. They are close." is a one-liner for repeat taps only.) |
| "We have more ladies than beds." (content.js:108) | Carries `unlock: 'staff'`. |
| Nurse 3: "The city is troubled this year. People are worried." | Carries `unlock: 'year'`. |
| Gran at dawn: "They could not get in, child. It was too fast." and "Nobody could have stopped it. Not you. Not anyone." | `unlock: 'night'` and the rule that the child is never blamed (docs/games/eventide.md, "How the fire is told", point 4). Keep both. |
| Gran 5: "Today the whole country is in mourning." / "Mourning means being sad together." | `unlock: 'mourning'` and the plain-words definition for a 6 year old. |
| Nurse 5: "They knew you cared. That is a real thing." | `unlock: 'friends'`. |
| Maude: "A court met in May 1981 about the fire.", "Nobody has proved what started the fire.", "So we do not guess. We remember, and we take care." | `unlock: 'inquest'` and `'cause'`, and the rule that the cause is never settled. |
| Kayla: "Thank you for telling me who they were." (content.js:221) | Carries `unlock: 'journey'`. Could be cut only if the unlock moves to the choice reply or to `ON[75]`. Not proposed. |
| "You and Gran are fictional. The Home and the fire are real." (the "Who you are" card) | Required statement. |
| The plaque words on the plaque look | The real wording on the monument. |
| The "At the grave" card and your chosen line | The player's one moment of choice in the mourning chapter. |
| Sort quiz "why" lines | Educational. Note: "Nobody has ever proved who, or if, anyone did it." and "It was never proved." say the same thing twice when both rumour cards are drawn; only one rumour is shown per game (`pick: [0, 1, 5, 3]`), so no cut is needed. |

## Things the owner may want to decide (not proposed, because they need code or a call)

- **Chapter 4 caption "Some of the ladies got out. They wait by the road in blankets."** says in advance what the player discovers by talking to Nurse Bell and the two women. It does set the scene. Left alone.
- **The letter card (about 17 s of reading, no voice).** A short real letter in the player's hands is the point of the scene, so it stays, but it is the longest unvoiced text in chapter 1.
- **Four goodnights in a row (chapter 3).** The goal is "Say goodnight to all four ladies", and each talk is 2 to 5 lines. If the owner wants chapter 3 shorter, the structure (a goal that needs all four) is the lever, not the words.

## Total estimated seconds saved: 109 s (about 1.8 minutes)
