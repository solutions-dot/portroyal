# Windrush: Two Places Called Home: length review (30 November 2026)

Read only review. Nothing under `games/` or `engine/` was changed. Times use words / 2.6 per second. "Voiced" means a recorded clip plays. The player's own "You" lines and most bridge cards have no clip (they are text only).

## Where the text lives

| What | Where |
|---|---|
| Talks (`TALK`, keyed by stage then speaker), repeat-tap one-liners (`FLAVOUR`), chapter title and intro (`CHAPTERS`), cards for the two ships (`CARDS`), the two films (`FILMS`), journal | `games/windrush/src/content.js` |
| Goals (one short sentence per step), step order, journal unlocks | `games/windrush/src/steps.js` |
| Look lines, the bridge cards between chapters, the memory choices, the end card call | `games/windrush/src/main.js` lines 744 to 900 and 1410 to 1420 |
| Clips | `voice-lines.json` (13: title cards, two look lines, the end card, the opening card), `voice-cast.json` (71 character clips), `voice-again.json` (15), `voice-script.json` (8 film captions) |

Important finding on clips: only 13 narrator clips exist. The bridge cards ("From Tilbury to London", "Room at the table", "Across the sea, in Jamaica", "The years keep moving", "Go together", the two memory choice cards) have **no clip**. They are read silently. So editing those cards costs no re-recording. The title cards, the opening card and the end card do have clips, so a change there means one re-record each.

## Estimated speech by chapter (voiced, about)

| Ch | Name | Voiced seconds | Parts |
|---|---|---|---|
| 1 | Before the suitcase | 32 s | opening card 9 (once), talks 23 |
| 2 | What we carry | 33 s | title 5, talks 28 |
| 3 | Across the Atlantic | 50 s (longest) | title 5, talks 25, departure film captions 9 (film is 40 s long), arrival film captions 11 (film is 38 s long) |
| 4 | The other shore | 14 s | title 4, porter 10 |
| 5 | A room and a start | 48 s | title 5, talks 43 |
| 6 | Two places called home | 45 s | title 5, talks 37, look line 3 |
| 7 | The letter on the mat | 43 s | title 5, talks 34, look line 4 |
| 8 | A life is more than papers | 54 s | title 7, talks 26, end card 19 plus the standard end line 2 |

Total about 5.3 minutes of voiced speech, plus about 50 s of silent card reading (the seven bridge cards). With the player's own lines on screen, the talks add about 50 s of reading. No conversation is over 8 lines or 35 s except one: stage 72 (Iris and the letter, 8 lines, 25 s). The game is not long because of its words. Both films run 38 to 40 s but have only 24 and 28 words of narration, so neither is over 30 s of narration.

## Films

| Film | Length | Captions, in order (seconds of voice) | Flags |
|---|---|---|---|
| departure (content.js:535 to 543) | 40 s | 0 s "Kingston, Jamaica. A family says goodbye." (2.3); 9 s "Pearl waves from the quay." (1.9); 19 s "There are people, hopes and stories on this ship." (3.5); 29 s "The Atlantic lies ahead." (1.5) | Caption 19 repeats Lionel's later "People on this ship have many different stories." and the departure What-happened text ("hopes in the suitcase"). Caption 29 repeats the next chapter's title and intro ("Across the Atlantic. There is a whole sea between your two shores."). Total voice 9.2 s. |
| arrival (content.js:563 to 571) | 38 s | 0 s "Tilbury, Essex. 22 June 1948." (1.9); 10 s "Passengers come ashore from Empire Windrush." (2.3); 20 s "A new place, with unfamiliar sounds and streets." (3.1); 30 s "The family's journey does not end at the dock." (3.5) | Caption 0 repeats the place caption on screen and the chapter title. Caption 30 repeats the porter ("London is farther inland"), May's line about Celia and the "From Tilbury to London" card. Chapter 4's intro ("You have come ashore.") repeats caption 10. Total voice 10.8 s. |

## Chapter starts and ends

| Moment | Finding |
|---|---|
| Opening card (`main.js:1410`, "Before the suitcase" plus "This family is fictional. Their setting is part of real history.") | The second sentence is a required statement: **keep**. |
| Title card at each chapter start (name plus intro, 11 to 17 words) | Lean. The intro of chapter 7 ("You are Maya, Iris's granddaughter. Iris is now seventy-nine.") repeats the end of the "years" bridge card just before it. |
| "Chapter N is finished!" card ("Well done.") | Silent bell. No cost. |
| **Three cards in a row at the end of chapters 5, 6 and 7** | Bridge card ("Room at the table", "The years keep moving", "Go together"), then the "Chapter N is finished" card, then the next title card. Each bridge card mostly repeats the title card or a talk that has just happened (see the cuts). |
| "The years keep moving" card (`main.js:845`) | Its third paragraph "This next part talks about unfair treatment and worry." with the buttons "Continue with the family" and "Read what happens" is a warning card with a skip. Rule 4 of CLAUDE.md says there is no warning card before a scene in any game. This is for the owner to decide: removing the card would save about 10 s and one extra click. Not in the table because it needs code. |
| End card (`content.js:515`, "A life is more than papers", four paragraphs, 50 words, 19 s) | Paragraph 1 repeats the chapter 8 title intro, Iris's "I will tell my own story, in my own words." and goal 82. Paragraph 2 says the case is unfinished and no result is promised: **keep** (the journal says it too, but this is the line that stops a child thinking the game promises an outcome). Paragraph 3 is a required statement: **keep**. |
| Repeat of "own story" | Five times in chapter 8 (title intro, Iris's line, goal 82, end card, journal "What we keep"). The table cuts only one. |

## PROPOSED CUTS

Whole lines only, never rewording. Unlocks in Windrush are attached to a step's `journal` field in `steps.js`, not to individual lines, so no talk line carries an unlock. Where a conversation would lose its opening, the pair is cut together.

| file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|
| content.js:123 and 124 (pair) | `L("You", "I like the smell of clean sheets.")` and `L("May", "So do I. This yard holds our whole day.")` | Small talk after "Good morning, Iris. Samuel and Pearl have news.", which is the line that points the player to step 13. | 6.2 | none |
| content.js:139 and 140 (pair) | `L("You", "You always help us, Aunt Pearl.")` and `L("Pearl", "That is what family is for.")` | Third line making the same point ("We kept helping each other after the storm."). Pearl's hurricane line (the fact the journal "Before the journey" page refers to) stays. | 4.6 | none |
| content.js:170 | `L("Lionel", "People on this ship have many different stories.")` | Repeats the departure caption "There are people, hopes and stories on this ship.", the later `FLAVOUR` line "There are many stories on this deck." and the journal "The voyage" page. | 3.5 | none |
| content.js:191 | `L("May", "We will find Celia when we reach Brixton.")` | Said again by the "From Tilbury to London" card ("to meet Celia in Brixton"), then by Samuel ("Celia is waiting for us.") and the goal "Talk to Celia at the table." | 3.1 | none |
| content.js:251 | `L("Pearl", "Letters and money help us care across the sea.")` | Pearl said "They have sent some money to help here." in the previous talk, and the journal "Across two homes" page carries the idea. The talk then opens on the player's "I will write about my new school book." Keep "Tell Iris the little things." | 3.5 | none |
| content.js:261 | `L("Iris", "I want us to read it together.")` | Goal 72 says "Read the letter with Iris." and the next step is the reading. | 3.1 | none |
| content.js:266 | `L("Iris", "They want papers to show my right to be here.")` | The close-up look line one second earlier says "The letter asks Iris to prove her right to be here." (`main.js:745`). The talk then opens on the player's "But you came here when you were nine." Keep the look line (rule 13 needs words after the close up). | 3.5 | none |
| content.js:271 | `L("You", "That is not fair.")` | Two player lines in a row; the second ("You should not have to face this alone.") is the stronger one and leads into Iris's "No. And I have done nothing wrong." | 1.5 | none |
| content.js:288 | `L("Asha", "We will work through it with you.")` | Same point as the next line "You do not have to do this alone." | 2.7 | none |
| content.js:294 | `L("Iris", "Thank you. That matters too.")` | Filler thanks. The talk then ends on the player's "I will listen, Grandma." | 1.9 | none |
| content.js:540 | `[19, "There are people, hopes and stories on this ship."]` | See the film table. Also in `voice-script.json` as `departure-19`: the clip stays unused. | 3.5 | none |
| content.js:541 | `[29, "The Atlantic lies ahead."]` | Said by the next chapter's title ("Across the Atlantic. There is a whole sea between your two shores."). `voice-script.json` `departure-29` stays unused. | 1.5 | none |
| content.js:569 | `[30, "The family’s journey does not end at the dock."]` | See the film table. `voice-script.json` `arrival-30` stays unused. | 3.5 | none |
| main.js:831 | `"The family’s life will include work, joy, friendship and unfairness."` (paragraph 2 of "Room at the table") | The arrival What-happened text says the same ("Their new life will hold work, welcome, friendship and unfairness."), and the scene that has just played shows it. The card has no clip, so reading time only. | 3.8 | none |
| main.js:840 | `"You and Pearl will open the letter together."` (paragraph 2 of "Across the sea, in Jamaica") | Restates goal 64 and the card's own button "Read the letter". Paragraph 1 ("You are Naomi, Iris's cousin, aged twelve.") is the "who you are" for the new player and stays. | 3.5 | none |
| main.js:849 | `"Now it is 2018. You are Maya, Iris’s granddaughter."` (paragraph 2 of "The years keep moving") | The next title card reads "You are Maya, Iris's granddaughter. Iris is now seventy-nine." Paragraph 3 is the warning (see above). | 3.5 | none |
| main.js:870 | `"The adviser will listen and help challenge what happened."` (paragraph 2 of "Go together") | Anita already said "An adviser can help us challenge what has happened." and Iris and Asha say it again in chapter 8. Paragraph 1 ("Iris has asked her family to come with her.") is a one line bridge and stays. | 3.5 | none |
| content.js:521 | `"Iris has told her story. Her family and adviser stand beside her."` (paragraph 1 of the end card) | Repeats the chapter 8 intro and Iris's own line. | 4.6 | none, but the end card is one clip (`voice-lines.json` index 8), so it must be re-recorded |

**Total proposed: about 61 seconds.** Of this about 47 s is voiced and about 14 s is silent card reading. That is about 19 percent of the 5.3 minutes of speech. By chapter: 1 about 11 s, 2 none, 3 about 12 s, 4 about 3 s, 5 about 4 s, 6 about 11 s, 7 about 12 s, 8 about 9 s.

## Looked at and kept

| Line | Why it stays |
|---|---|
| "He turned us away because we are Black." and "That is racism. It is unfair, and it hurts." (stage 52) | The owner's design for the housing scene (docs/games/windrush.md): racism is named, no slur. Both clips were re-recorded for clarity. |
| "There is nothing wrong with you or our family." and "Can we find someone kind?" / "Yes. Celia is waiting for us." | Reassurance for a child after the refusal. |
| "The last big hurricane damaged many homes here." | The only place the 1944 hurricane setting is stated in play. |
| Iris: "I came on my mother's passport. This is my home." and "They turned me away when I asked for care." | The core harm, and the "came as a child on a parent's passport" fact. |
| "This family is fictional. Their setting is part of real history." and "This family is fictional. The history and harm are real." | Required statements. |
| "Her case is still being worked on. The game does not promise a result." | Required honesty (see the journal "Help and an unfinished story"). |
| "The train journey is compressed in this story." (the "From Tilbury to London" card) | Honesty about compression. |
| Samuel at stage 33 "It cannot tell us how people will treat us." with "We have each other." / "Yes. And we can make new friends." | Foreshadows chapter 5 and gives the child a reassurance. Left alone. |
| Repeat-tap lines in `FLAVOUR` | One line per tap, not in the main path. |

## Notes for the owner

- The warning card in "The years keep moving" is the only place in these three games where a Read option jumps ahead in the story (to stage 80). It conflicts with the 27 November decision that no game has a warning card.
- The 8 captions and 13 narrator clips are the only recorded narration. If the owner wants the first and last chapters shorter, the bridge cards and the end card are where the length is, not the talks.

## Total estimated seconds saved: 61 s (about 1 minute)
