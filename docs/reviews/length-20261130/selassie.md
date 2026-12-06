# The Emperor's Arrival, 1966: length review (30 November 2026)

Read only review. Nothing under `games/` or `engine/` was changed. Times use words / 2.6 per second. "Voiced" means a recorded clip plays. Ruth is the player and is silent (her lines are text only). **Haile Selassie I and Mortimo Planno have no invented words**: no cut below touches anything they say (they say nothing), and the two captions that name them are kept.

## Where the text lives

| What | Where |
|---|---|
| Talks (`TALK`, by stage then speaker), repeat-tap one-liners (`FLAVOUR`), chapter titles and intros, cards (`CARDS`), journal, the nine arrival captions (`ARRIVAL_CAPTIONS`) | `games/selassie/src/content.js` |
| Goals, step order, journal unlocks | `games/selassie/src/steps.js` |
| Look lines (`LOOKSHOTS`), bridge cards, the memory choice, the "Meet Ruth" card, the end card call | `games/selassie/src/main.js` lines 830 to 985 and 1605 to 1625 |
| The arrival film (98 s) | `games/selassie/src/director.js` (reads `ARRIVAL_CAPTIONS`) |
| Clips | `voice-lines.json` (19: titles, look lines, five cards, the "Meet Ruth" card), `voice-cast.json` (40), `voice-again.json` (12), `voice-script.json` (9 captions) |

Clip coverage: the bridge cards "A sound across the sky", "What will you remember?", "A memory to carry" and "One line in the journal" have no clip (silent). The cards "Kingston, 1930", "Back in 1966", "Ready for tomorrow", "On the bus", "A new memory in the tin" and "Meet Ruth" do, so editing one means one re-record. `CARDS.waiting` ("Many reasons to be here") and the `arrival` / `arrivalRead` warning cards are never shown (dead text, no time cost).

## Estimated speech by chapter (first play, voiced, about)

| Ch | Name | Voiced seconds | Parts |
|---|---|---|---|
| 1 | The picture in the tin | 69 s (about 1.2 min) | title 5, "Meet Ruth" card 15 (once), Adina and Mr Brown 21, tin look lines 6, "Kingston, 1930" card 15, "Back in 1966" card 8 |
| 2 | Everyone has a reason | 50 s | title 5, Mum, Levi and Adina 37, "Ready for tomorrow" card 8 |
| 3 | The road to Palisadoes | 32 s | title 6, Mum 6, harbour look lines 6, "On the bus" card 15 (the longest card in the game) |
| 4 | Before the plane | 30 s | title 4, Mum, Adina, Levi 20, horizon look lines 6 |
| 5 | The arrival | 29 s | title 4, Adina 3, nine captions 22 (the film runs 98 s) |
| 6 | What we carry home | 48 s | title 5, Mum, Adina, Levi 23, end card 17 plus the standard end line 3 |

Total about 4.3 minutes of voiced speech, plus about 35 s of the player's own text lines. This is the shortest of the three games in words. The longest talks are Grandma in chapter 2 (6 lines, 18 s) and Mum in chapter 6 (6 lines, 16 s). No talk is over 8 lines or 35 s. The arrival film has 58 words over 98 s, so it is not over 30 s of narration.

## The arrival film (98 s)

| Seconds in | Caption | Voice |
|---|---|---|
| 0 | "A sound reaches you before the aircraft appears." | 3.1 s |
| 5 | "People turn toward the same patch of sky." | 3.1 s |
| 10 | "The aircraft reaches the airport." | 1.9 s |
| 24 | "A great welcome gathers around it." | 2.3 s |
| 40 | "Steps are rolled up to the door." | 2.7 s |
| 48 | "Mortimo Planno helps the arrival proceed." | 2.3 s |
| 60 | "The Emperor appears at the aircraft steps." | 2.7 s |
| 73 | "He comes down the steps." | 1.9 s |
| 88 | "Grandma stands close beside you, watching." | 2.3 s |

Total 22 s of voice. The beat "everyone turns to the sky" is told **four times** in a row: the horizon look line ("The windsock lifts. Everyone looks the same way."), the silent card "A sound across the sky" ("Your family turns toward the runway."), caption 0 and caption 5. Caption 73 stays on purpose: the owner's walk down the steps is not shown (see the comment at the top of `director.js`), so the caption carries it.

## Chapter starts and ends

| Moment | Finding |
|---|---|
| "Meet Ruth" card (`main.js:1610`, 39 words, 15 s, once per device) | Paragraphs 3 and 4 ("Walk with the arrow. Talk to people with gold speech marks." and "Carry things in your hand and set them where they belong.") are the controls tip, which the game already shows for a few seconds as the hint ("Left thumb walks. Drag to look. Tap a person to talk.", `ui.js:140`). Paragraph 2 ("Ruth's family and their conversations are fictional.") is a required statement: **keep**. |
| Title cards (6) | 9 to 15 words each. Lean. |
| "Chapter N is finished! Well done." | Silent bell. |
| Chapter 1 end | "Back in 1966" card (silent bell and chapter card after it). Its second paragraph is vague and the next talk opens with the same ("Did you always keep that picture?"). |
| Chapter 2 end | "Ready for tomorrow" card restates the tasks the player has just done. |
| Chapter 3 | "On the bus" card is 4 paragraphs and 15 s: it repeats the chapter title, the chapter intro and goal 33 ("Take the bus, then walk with the crowd to the airport."). Only its last paragraph (the honesty note) is new. |
| Chapter 5 end, chapter 6 start | "A memory to carry" (silent), then the chapter 6 title "Share what you saw, and what you will remember.", then at stage 63 "One line in the journal" (silent) which shows the memory the player chose, then the journal page "What I remember". The choice is told four times. Needs a code decision (not in the table). |
| End card (`content.js:253`, 44 words, 17 s) | Paragraph 1 (Grandma puts the picture away, Ruth adds the ticket) and Grandma's stage 62 line ("The picture has another memory beside it now.") say the same thing. The Grounation Day sentence and "Ruth, her family, and their conversations are fictional." are required: **keep**. |

## PROPOSED CUTS

Whole lines only, never rewording. In Selassie no talk line carries a journal unlock (unlocks are on the step's `journal` field in `steps.js`), so none of these cuts break an unlock. Real people have no words in any of the cut text.

| file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|
| content.js:95 | `L("Grandma Adina", "Bring it here. We can look together.")` | Goal 11 says "Carry the tin to the table." | 2.7 | none |
| main.js:979 (the second item in the tin look `say` array) | `"Inside lies a small picture, kept for years."` | Grandma said "A picture I have kept for many years." two lines earlier, and the picture is on screen. Keep "The lid comes up with a squeak." and the camera move. | 3.1 | none (voice-lines index 12 stays unused) |
| content.js:104 | `L("Mr. Brown", "Keep asking questions, child. There is much to learn.")` | A closing remark. The coronation journal unlock is on the step. | 3.5 | none |
| content.js:204 | `"Before Ruth was born, Adina was a child too."` (paragraph 1 of "Kingston, 1930") | Paragraph 2 ("you see through young Adina's eyes") says what the player needs, and the fade title already reads "Kingston, 1930 / A memory, 1930". Keep paragraph 3 (fictional, coronation was real). | 3.5 | none, but the card is one clip (`voice-lines.json` index 6), so re-record |
| content.js:213 | `"Grandma still holds the picture. Ruth has more questions."` (paragraph 2 of "Back in 1966") | Vague; the next talk (stage 24) is Ruth's question. | 3.5 | none, but re-record the card clip (index 8) |
| content.js:109 | `L("Mum", "The whole street is getting ready for tomorrow.")` | The chapter title and intro say "The city gets ready.", and the next card is "Ready for tomorrow". The talk then opens on "This visit means different things to different people." | 3.1 | none |
| content.js:126 and 127 (pair) | `L("Ruth", "Did you always keep that picture?")` and `L("Grandma Adina", "Through moves, hard years, and good years.")` | The picture's long keeping is the fourth mention (title, "I have kept for many years", look line, here). The talk keeps "Tomorrow is a holiday, so everyone can go." (the holiday fact in the journal "Getting ready" page). | 5.0 | none |
| content.js:219 | `"The flags are made. Grandma has the paper."` (paragraph 1 of "Ready for tomorrow") | A recap of tasks 21 to 24 that the player has just done. Paragraph 2 ("Water, bread and oranges are packed for the day.") stays. | 3.1 | none, but re-record the card clip (index 9) |
| content.js:226 and 228 | `"The bus leaves the Parade for Palisadoes."` and `"The bus stops in the traffic, so the family walks on."` (paragraphs 1 and 3 of "On the bus") | Restate the chapter title ("The road to Palisadoes"), the intro ("Take the bus, then walk with the crowd to the airport.") and goal 33 and 36. Keep paragraph 2 (road fills up) and paragraph 4 (the "general reconstruction" honesty note). | 6.9 | none, but re-record the card clip (index 7) |
| content.js:137 | `L("Mum", "Stay beside us. We have plenty of time.")` | Filler; the `FLAVOUR` line "Stay close to the family." and the next stage's "We can wait here" say it. Keep the meeting place line. | 3.1 | none |
| content.js:503 | `["People turn toward the same patch of sky.", 5]` | The look line, the card and caption 0 already tell it. `voice-script.json` `arrival-5` stays unused. | 3.1 | none |
| content.js:506 | `["Steps are rolled up to the door.", 40]` | Describes what the camera shows. `voice-script.json` `arrival-40` stays unused. | 2.7 | none |
| content.js:170 and 171 (pair) | `L("Mum", "What a day we have had.")` and `L("Ruth", "The whole lane is talking about it.")` | Small talk. The talk then opens on Ruth's "You do not believe everything Uncle Levi believes." Keep "Your bus ticket is on the veranda rail." (it sets the next task). | 5.0 | none |
| content.js:258 | `"The family has a new memory to carry forward."` (paragraph 2 of the end card) | The card's own title is "A new memory in the tin" and Grandma says "another memory beside it now." | 3.5 | none, but re-record the end card clip (index 10) |
| main.js:1616 and 1617 | `"Walk with the arrow. Talk to people with gold speech marks."` and `"Carry things in your hand and set them where they belong."` (paragraphs 3 and 4 of "Meet Ruth") | The controls tip already shows these for the first seconds of play and follows touch or keys (`ui.js:140`, `engine/device.js`). Keep paragraphs 1 and 2. | 8.1 | none, but re-record the "Meet Ruth" clip (index 18) |

**Total proposed: about 60 seconds (1.0 minute) of the roughly 4.3 minutes of speech, about 23 percent.** Of the 60 s, about 29 s need a card clip re-recorded (the first-time cards: "Kingston, 1930", "Back in 1966", "Ready for tomorrow", "On the bus", the end card, "Meet Ruth"); the rest are whole-line deletes. By chapter: 1 about 24 s (incl. 8 s once per device), 2 about 11 s, 3 about 10 s, 4 none, 5 about 6 s, 6 about 9 s.

## Looked at and kept

| Line | Why it stays |
|---|---|
| "An emperor has been crowned in Ethiopia." / "Where is Ethiopia?" / "In Africa. The map shows you where." / "He looks like people I know." | The only place chapter 1 explains the coronation. |
| Uncle Levi: "To me, he is holy." / "Africa is part of who I am." / "People have not always treated Rastafari fairly." / "Yes. I still know who I am." | The fair, first person view of the faith and the unfair treatment (rule 4 and the journal pages "Different reasons" and "Unfair treatment"). Levi's chapter 6 lines "There is still work to do." and "We can carry this hope into tomorrow." say a similar thing; the second could go (3.8 s) but both close the story on hope and the first carries the "not all fixed" honesty, so not proposed. |
| Mum: "No. But I can listen." / "Today I understood why this mattered to him." | The theme of the game (listening without agreeing). They overlap a little but are the emotional end of the story. |
| Arrival captions 0, 10, 24, 48, 60, 73, 88 | 48 and 60 name the real people (no invented words); 73 carries what the camera does not show; 88 is the family beat. |
| "Ruth, her family, and their conversations are fictional." (twice: "Meet Ruth" and the end card) | Required statement. Said twice on purpose (start and finish), roughly 4 s each. |
| "The visit is remembered each year on Grounation Day." | Carries the real fact that the final journal page uses. |
| "The bus and this family journey are a general reconstruction." | Honesty note. |

## Notes for the owner

- "A sound across the sky" and "A memory to carry" are silent cards whose only job is a "Continue" button before the chapter bell. They add a click and about 3 s of reading each. Folding them away needs code (not a text cut).
- `CARDS.waiting` and the two arrival warning cards are dead text and could be deleted from `content.js` for tidiness.

## Total estimated seconds saved: 60 s (about 1 minute)
