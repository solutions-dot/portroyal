# Port Royal 1690: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Seconds use 2.6 words per second.

## Summary

Where the words live: all in `games/port-royal/src/main.js` (about 2,360 lines). Conversations are `const` arrays: TALK, STEW, COINS, WARE1, NPCS, AFTER1, AFTER2, SAM_AFTER, KOFI_AFTER, BENNING_AFTER, HEATH_TALK (lines 170 to 252), NS_TALK (street, 1436 to 1466), BUCS, NED, NED_AGAIN (1782 to 1797), GUNNER (1850, replaced at 2170), FB_TALK, MORGAN_TOPICS, QM_TALK, EXQ_TALK, MUSTER (1878 to 1959). Cards are `card(...)` (Who you are 780, Saved 1052, Swallowed 1062, Stay or go 1113, the stone 1190, The End 1191, 1691 at 1245, the letter 1247, Ned's story 1802, 1670 at 1867, What happened next 1890). Chapter titles are `FADE_TITLES` (797) and `CHAPTERS` (805). The look lines (four finds, the letter, the stone, the camp) are `closeLook(... lines)`. The goals are in `setGoal` (701). The narrator clips are in `games/port-royal/voice-lines.json` (36 lines). Port Royal has **no film captions**. Its only cinematic is the rescue camera (7 s), and its two lines ("A boat! It is Abba. She calls your name." and "Swim to her!") are text only, no voice. The earthquake itself is play, with text toasts and two cards.

Estimated speech per chapter, on the path every player must take (optional chats and the new street in brackets):

| Chapter | Forced talks | Cards and looks | About | Longest |
|---|---|---|---|---|
| 1 Arrival (1690) | Abba 27 s, Hannah 23 s, gunner 26 s | title 2 s, Who you are 14 s, four finds 28 s, Ned's four lines 13 s + card 7 s | 2.4 min (+ about 2 min optional: Kofi 24 s, Sam 22 s, Benning 20 s, sailors 8 s, new street 3 min) | the four finds, 8 look lines |
| 2 Ned's story (1670), played inside chapter 1 | Morgan 25 s, 3 of 5 topics about 36 s, quartermaster 20 s, Exquemelin 17 s, drill 10 s, crates 6 s, muster 11 s | What happened next card 23 s | 2.5 min | Morgan talk and topics |
| 3 The warehouse (1691) | coins 18 s, Abba 25 s | title 3 s, letter card 13 s, choice card 15 s | 1.2 min | Abba, 8 lines |
| 4 The earthquake (7 June 1692) | none | title 3 s, Swallowed card 9 s, Saved card 11 s, rescue camera 7 s (no voice) | 0.5 min | Saved card |
| 5 The days after (1692) | Abba 12 s + 10 s (+ Sam, Kofi, Benning, Heath about 70 s optional) | look lines 10 s, Stay or go card 14 s, choice cards 6 to 10 s | 1.0 min | Abba after the look |
| 6 The tombstone | none | title 3 s, stone look 3 s, **stone card 40 s**, The End 14 s | 1.0 min | the stone card |

Total about 8.6 minutes of speech on the main path, about 5 minutes more if every optional chat is heard. The earthquake chapter is short; the **length is in chapter 1** (it includes the whole of Ned's story as the "Hear the story" button on Ned), which holds about 5 minutes of the 8.6.

Where it repeats:
1. **"Most people left for a new town across the water"** is said five times in about two minutes of chapter 5: the water-edge look, Abba (twice, Most people are leaving and a new town across the water), the Stay or go card ("Across the water, people are starting again"), the Most people left card, and the Kingston journal page.
2. **"The real Lewis Galdy stayed. He grew rich and helped build a new church."** is in both choice cards (He stayed and Most people left) word for word, then again in the stone card ("lived many Years after in great Reputation") and The End ("lived 47 more years", "what he sold to get rich"). The two choices converge on the same words. I did not cut them (it is the real story and the rule 3 statement), but it is the best place to cut next if the owner wants shorter endings: let both choices go straight to the church after one card.
3. **Privateer, not pirate** is told by Sam (chapter 1), Morgan in the first talk, Morgan again in the pirate topic and by the journal.
4. **The slave ship letter** is announced by Abba ("a letter... from the captain of a slave ship"), the Read the letter action, and the card ("It is from the captain of a slave ship.").
5. **"Take your time. Look around."** appears three times (Hannah's last line, Hannah's later line, Abba's later line) plus the goal.

Things I looked at and did NOT cut (required or carrying):
- Every line with `unlock` (galdy, people, coins, town, change, scales, market, kofi, privateer, benning, swan, heath, after, markets, turtles, freepeople, jewsstreet, law, exquemelin, funeral, forts, morgan, articles).
- The stone card (104 words, about 40 s read aloud): it is the real inscription, which rule 3 says must be used. It is the longest single card in any game. Option for the owner: keep it on screen in full but read only the first paragraph aloud, or let it be read silently like the What happened card. That is an engine change, so no row.
- The ethical statements on the choice cards ("The people who were sold had no choice at all.") and "Who you are" paragraph 1 ("He was a real person").
- The journal lines that say each real person's words are imagined (Heath, Exquemelin, Benning).

Dead text found (no player impact, but clips may exist): `NED` lines 5 to 8 ("Was he a pirate?" and on) are never played, because the talk uses `NED.slice(0, 4)` (line 1802); the first `GUNNER` block at 1850 is replaced by `GUNNER.splice` at 2170. Their voice clips can be dropped from `voice-cast.json`.

Chapter end cards: '“Arrival” is finished!' with "Well done." (line 978), then the goal "You have finished the first part. Open Chapters for the next part of the story.", and the toast "Well done! Your journal now has N pages." (setGoal, line 713): three messages for one event. The toast and the goal are on screen only. The card is shared engine pattern.

Voice clips: dialogue clips are keyed by exact text. Every row without "card edit" is a whole-line deletion. Rows marked card edit change one card's clip.

## Proposed cuts

| file:line | exact current text | why it is repetitive | seconds saved | risk |
|---|---|---|---|---|
| port-royal/src/main.js:780 | His family were Huguenots, French Protestants. France punished them for their faith, so Lewis sailed to Jamaica. | Word for word on the journal page "Who is Lewis Galdy?" that Abba's talk unlocks one minute later ("France. We had to leave because of the way we pray."). Keep paragraph 1, which is the required "He was a real person" statement. | 8.5 | none (card edit: one new clip; paragraph 1 stays) |
| port-royal/src/main.js:237 | Lots of people here are starting again. | Same idea as the line before ("Everyone here came from somewhere else") and the next two lines. | 2.7 | none |
| port-royal/src/main.js:239 | Come inside when you are hungry. | The goal says "Go into the tavern. The door is next to Abba." and the next line, "My turtle stew is the best in town!", says why. | 2.3 | none |
| port-royal/src/main.js:249 | Look around while you eat. Most things here came on a ship. | The goal says "Find 4 things in the tavern", the four glowing marks show where, and Hannah and Abba say "Take your time. Look around." on every later visit. | 4.6 | none |
| port-royal/src/main.js:1802 | Ned will tell you about the summer Morgan’s ships got ready to sail. | Ned has just said "I sailed with Henry Morgan when I was young." and the next scene shows the ships. Keep paragraph 2 ("In his story, you are young Ned."). | 5 | none (card edit: one new clip) |
| port-royal/src/main.js:2171 | No ship gets past our guns. | The first gunner line says "The sea is all around us." and the Fort Charles journal page says the forts guard the town. | 2.3 | none |
| port-royal/src/main.js:2172 | The round tower holds the gunpowder, so no fire near it! | Word for word in the "Dig deeper" of the Fort Charles journal page (the old tower stored gunpowder). The look at the tower is the picture. | 4.2 | none |
| port-royal/src/main.js:1879 | Good. Stay out of the way. | Filler. Morgan says "Stay out of the way." again in the version at 1982 and the sailor repeats it. | 2.3 | none |
| port-royal/src/main.js:1880 | So I am a privateer, not a pirate. | Sam said "That made us privateers, not pirates." in chapter 1, and Morgan says it again in "Are you a pirate?" (pirate topic) and the journal says it. Keep "I have papers to fight Spain." and the unlock line. | 3.1 | none |
| port-royal/src/main.js:1958 | Every man gets his share. Every hurt man is paid first. | The quartermaster said both rules one minute earlier ("We share what we take", "If a man is badly hurt, he is paid first") and Morgan said "Every man gets a share" in the first talk. | 4.2 | none |
| port-royal/src/main.js:1890 | About 1,200 men marched with him. | The Raid on Panama journal page says "over a thousand men". Keep the other three paragraphs. | 2.7 | none (card edit: one new clip) |
| port-royal/src/main.js:179 | It is from the captain of a slave ship. | Abba has just said it, and the letter card says it again two seconds later ("It is from the captain of a slave ship."). Keep the card, cut Abba's. | 3.5 | none |
| port-royal/src/main.js:183 | Good day, Lewis. | Abba's first line was "Good day, Lewis." Greeting repeated as the last line of the same talk. | 1.2 | none |
| port-royal/src/main.js:1052 | Four new pages are in your journal. | The Journal button glows with the number of new pages and a chime plays. The same words are on the What happened card too. | 2.7 | none (card edit: one new clip; the matching line on the What happened card is silent) |
| port-royal/src/main.js:225 | It has been three days. | The title card has just said "Three days later. The camp on the beach." | 1.9 | none |
| port-royal/src/main.js:226 | Look around. Then come back to me. | The goal says "Look around: the big tent, and the edge of the water." and Abba calls you back by herself when you have looked (callBack). | 2.7 | none |
| port-royal/src/main.js:229 | They will build a new town across the water. | Told five times in two minutes: the water-edge look ("They crossed the harbour and began a new town."), this line, the Stay or go card, the Most people left card, and the Kingston journal page. | 3.5 | none |
| port-royal/src/main.js:1113 | Your town is under the sea. Across the water, people are starting again. | Abba has just said it (Most people are leaving, a new town across the water) and the camp and the water show it. Keep "What will you do?". | 5.4 | none (card edit: one new clip) |
| port-royal/src/main.js:1189 | St Peter’s Church, Port Royal | On screen only: the title card, the toast "St Peter's Church, Port Royal" and the goal "Find the tomb beside the church." all say where you are. Same for 1692 ("Three days later" toast) and the earthquake ("7 June 1692, late morning" toast). Drop the toasts: zero speech, less clutter. | 0 | none |

**Total estimated seconds saved by the table: 63 s (about 1.0 minutes).**

## What each cut would break

- No row removes an `unlock`, `choices`, `give` or `ok` line. Conversations end the same way.
- The goal "Find 4 things in the tavern" and the unlocks continue to work after Hannah's last line is removed (the unlock `change` is on "Six! Here is your change, and your stew.").
- Check afterwards: `?auto=1`, `?auto=2`, `?auto=3`, `?test=layout`.
