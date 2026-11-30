# Bog Walk 1904: The Tube: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Estimates use 2.6 words a second. "Voiced" means read aloud (clips keyed by exact text). The chapter-finished cards ("Chapter N is finished") are silent: the bell plays and the words only show (`engine/storyvoice.js`), so they cost reading time, not speech. Player ("You") lines are not voiced, but each is a tap.

## Summary

Where the text lives: `games/bog-walk/src/content.js` (title cards `CHAPTERS`, goals, conversations `TALK`, revisit lines `LATER`, the seen-not-heard captions `SEEN`, the sorting games `JOURNEY`, `REPORT`, `WHY`, `AFTER`, the journal) and `games/bog-walk/src/main.js` (the Tube's subtitles with the night, the films, the chapter cards, the end card). Voice: `voice-lines.json` (55 narrator lines), `voice-cast.json` (62 character lines).

Estimated voiced speech, by chapter (the game has six chapters; the Tube night is chapters 3 and 4):

| Chapter | Characters | Captions, films, sorting games, cards | Title | Voiced total |
|---|---|---|---|---|
| 1 The station | 50 s (4 talks) | 48 s (valve and midnight captions, notice board 12 s, "Who you are" 12 s) | 3 s | 101 s (1.7 min) |
| 2 Zeke's story, 1899 | 27 s (3 talks) | 19 s (Zeke's opener and five film captions) | 3 s | 49 s (0.8 min) |
| 3 and 4 Inside the Tube, and the water | 0 (all lines are subtitles) | 44 s (15 subtitles 37 s, "You are out" card 7 s) | 5 s | 49 s (0.8 min) |
| 5 The morning after | 26 s (4 talks) | 44 s (two cards 18 s, train film 6.5 s, the saw-or-heard game 18.5 s) | 3 s | 72 s (1.2 min) |
| 6 The ruins today | 25 s (4 talks) | 57 s (information board 16 s, the know-or-guess game 21.5 s, "The End" 16 s) | 2 s | 84 s (1.4 min) |
| Whole game | 128 s | 212 s | 16 s | about 355 s (5.9 min) |

Plus the player's own lines (about 10 s of reading and a tap each). The chapter end cards and the chapter 3 intro cards add about 30 s of silent text.

Where it is longest: chapter 1 (1.7 min), because Rudy, Bass Henry and Zeke each say a little of the same thing (the water is shut off, the Tube goes empty, the water turns the wheel, the power runs to the trams) and then a notice board puzzle and a midnight film say it again. This is also where "the last tram is done, the water is shut off, the Tube is empty" is told five times in about five minutes (Bass Henry, Zeke at the valve, the midnight film, the chapter 1 end card, the second intro card of chapter 3) and a sixth time on the journal page. No single conversation is over 8 lines or 35 s (the longest are Old Zeke, 5 lines 17.7 s, and Bass Henry, 5 lines 16.9 s).

### Films, in order

| Film | Captions in order | Time | Flags |
|---|---|---|---|
| Midnight at the station (`ON[14]`) then the valve | Midnight. In Kingston, the last tram is done for the night. (3.5 s) / The hum fades. The lamps go dim. The yard is quiet. (3.8 s) | about 6 s then the hold button | Zeke's "Midnight. The last tram is done." repeats it (row 6). |
| The first electric car leaves the depot (`ON[21]`) | A hum. A bell. The doors open wide. / The car rolls out by itself. No mules! The crowd cheers. (7 s) | about 13 s | Fine. |
| The ride (`ON[23]`) | Ding, ding! Off we go. / The car glides down the street. People wave. / On toward the foot of King Street. (8 s), then on black: The power for these trams came from Bog Walk. Kingston, 1899 | about 31 s | The black caption repeats the next end card (row 12). |
| Inside the Tube, the intro | Inside the Tube. Monday 27 June 1904, about 1 a.m. / The last tram has gone. The water in the pipe is shut off. (silent) | about 9 s | Second card repeats chapter 1 (row 9). |
| The night in the Tube (subtitles over play) | 15 subtitles, 37 s | about 3 to 4 min of play | "Keep to the wall", "Keep your hand on the wall", "Go on" twice (row 13). |
| The train with coffins (`ON[54]`) | A train whistle. / A special train came at ten to twelve. It brought coffins for the men. (6.5 s) | about 20 s, then a card | Fine. |

No film has more than 30 s of narration.

## PROPOSED CUTS

Kinds: "voiced line" is a whole TALK line (deleting it only leaves an unused clip); "voiced caption" is a `say` call in `main.js` (delete the call, leave the sound and the picture); "film time" is a silent card or caption that holds the screen; "silent card (reading)" is a card with a bell only; "voiced card, needs a new clip" is an edit inside a card whose recording would have to be made again.

| # | file:line | exact current text | why it is repetitive | kind | seconds saved | risk |
|---|---|---|---|---|---|---|
| 1 | content.js:55 | Stay close to me. You will be fine. (Rudy) | Filler. Rudy's next line, 'Go and see Bass Henry', is the point of the talk. | voiced line | 3.1 | none |
| 2 | content.js:59 | So you are the new one. Good. (Bass Henry) | Greeting. Rudy has just asked 'First night on the gang?' and you said yes. | voiced line | 2.7 | none |
| 3 | main.js:12 (ON[12]) | say('', 'The turbine house hums. Its windows glow.', 3600) | The windows are lit on screen and the hum is a sound. Old Zeke's first line is 'Come in, come in. Look at that wheel go!' (delete the say call). | voiced caption | 2.7 | none |
| 4 | content.js:67 | This water makes the light for all of Kingston. (Old Zeke) | The notice board puzzle right after the talk gives the whole journey of the water in six steps, and the journal page 'The power station' says it. Zeke's lines 'It turns the wheel. The wheel makes the power.' (carries the unlock) and the board keep it. | voiced line | 3.5 | none |
| 5 | content.js:69 | The power runs down the wires to the trams. (Old Zeke) | Tells the player the last two steps of the notice board before they sort them ('The power runs along wires to Kingston', 'The power makes the trams go'). | voiced line | 3.5 | none |
| 6 | content.js:73 | Midnight. The last tram is done. (Old Zeke, at the valve) | Said by the film caption 'Midnight. In Kingston, the last tram is done for the night.', the clock ('Midnight') and goal 14 ('It is midnight') in the half minute before. His next line, 'Help me turn the wheel', is the cue. | voiced line | 2.3 | none |
| 7 | content.js:78 | My mules pulled this car for years. (Mr Bertie) | Says again 'This is my mule car'. 'Now the wires will do it.' (carries the unlock) follows well. | voiced line | 2.7 | none |
| 8 | content.js:91 | Stand by the side of the road, please. (the conductor) | Same cue as 'Mind the track. The car is coming out.' The next film shows the car coming out. | voiced line | 3.1 | none |
| 9 | main.js:658 and 840 (startIntro) | ['The last tram has gone.', 'The water in the pipe is shut off.']  (second black title card of 'Inside the Tube') | Third time in a few minutes: Bass Henry ('Then the water is shut off. The Tube goes empty.', which carries the 'Sunday nights' unlock), Zeke at the valve, the midnight film, the chapter 1 end card and this. Keep only the first card ('Inside the Tube. Monday 27 June 1904, about 1 a.m.'): the list then has one entry and endIntro runs at 4.6 s instead of 8.8 s. Silent card, saving is film time. | film time (silent card) | 4.2 | none |
| 10 | main.js:707 | 'The water is shut off. The Tube is empty.'  (first paragraph of the card 'Chapter 1 is finished') | Zeke has just said 'Now the Tube is empty. Our work can start.' and the film caption said the tram was done; the second paragraph ('Before the gang goes in, Zeke has a story to tell.') is the real offer. Silent card (a bell), so this is reading time. Needs no new clip. | silent card (reading) | 3.1 | none |
| 11 | main.js:720 (ON[20]) | say('Old Zeke', 'Let me tell you about the day the trams changed.', 4600) | The black title card says 'Zeke's story. Kingston, Friday 31 March 1899', and the player has just chosen 'Hear Zeke's story'. (delete the say call; the Zeke clip stays unused) | voiced caption | 3.8 | none |
| 12 | main.js:741 | caption('The power for these trams came from Bog Walk.', 'Kingston, 1899')  with its fade and waits | The very next card, 'Chapter 2 is finished', says 'Its power came from the Tube at Bog Walk.', and the journal page 'The first electric trams' says it too. Remove the fadeTo, the caption and the three waits (1.0 + 3.6 + 0.8 s): the scene ends on the ride. Silent caption, saving is film time. | film time (silent caption) | 5.4 | none |
| 13 | main.js:253 | say('', 'Keep your hand on the wall.', 3800) | Old Zeke said 'Keep to the wall. Go on.' a few seconds before, and the goal says 'Go on. Head for the pale light.' | voiced caption | 2.3 | none |
| 14 | main.js:218 | say('Bass Henry', 'Scrape the plates clean. Take your time.', 5200) | Goal 30 on screen says 'Scrape the rust off the pipe.' and the rust patches are glowing. Keep the 'Walk down the pipe' goal that follows. | voiced caption | 2.7 | none |
| 15 | content.js:96 | Many men are still in the pipe. (Rudy) | The card 'You are out' ended on exactly this sentence one chapter earlier, and the next card says 'Of about 61 men in the Tube, 28 came out. 33 did not.' | voiced line | 2.7 | none |
| 16 | content.js:101 | What did you see in there? (the man from the Gleaner) | The sorting game that follows is titled 'What did you see?' and asks 'Did you see this yourself, or did you hear it?'. His next two lines set it up. | voiced line | 2.3 | none |
| 17 | main.js:748 | 'The words in this chapter are gentle. Nobody is shown hurt.'  (second paragraph of the card 'The morning after') | A warning in all but name; owner rule 4 says there is no warning card, and the Mature label and the content itself do that job. The first paragraph (61 men, 28 out, 33 did not) stays. Editing the card means its clip is recorded again. | voiced card, needs a new clip | 4.2 | none (check docs/games/bog-walk.md line 192: 'the words stay gentle' is about the writing, not this sentence) |
| 18 | content.js:115 | Here we are, class. Bog Walk. (Miss Grant) | The title card says 'The ruins today. Bog Walk, today' just before. Her next line says what the place is. | voiced line | 2.3 | none |
| 19 | content.js:134 | Either way, we remember the men. (Miss Grant) | The End card two seconds later says 'We remember the men.' | voiced line | 2.3 | none |
| 20 | main.js:762 | 'Next, the same place today.'  (the one line of the card 'Chapter 5 is finished') | Goal 55 says 'Well done. Next, the ruins today.' and the next title card says 'The ruins today. Bog Walk, today.' Use the standard 'Well done.' (`nextLines` in the engine). Silent card. | silent card (reading) | 1.9 | none |

**Total for Bog Walk: about 46 s (0.8 min) of voiced speech saved, of an estimated 355 s (5.9 min), about 13 percent, plus about 10 s of silent film time (rows 9 and 12) and 5 s of silent card reading (rows 10 and 20).** Of the 46 s of speech: 42 s is whole lines or captions with no clip to re-record (rows 1 to 8, 11, 13 to 16, 18 and 19), and 4.2 s (row 17) needs one card clip re-recorded. It also removes 11 taps of the Next button.

## What each cut would break (checked)

- Journal unlocks: none of the rows carries one. Kept: Bass Henry "Then the water is shut off. The Tube goes empty." (Sunday nights), Old Zeke "It turns the wheel. The wheel makes the power." (The power station), Mr Bertie "Now the wires will do it." (The first electric trams), the Gleaner man's "Thank you. I will only print what you saw." (What the newspaper said), and the unlocks written in code (the Tube, the morning, the ruins, why, your journey).
- Goal triggers: goals advance when a talk ends (`onTalked`), so a shorter talk is safe. No talk is emptied. The scenes that depend on a spoken line keep it: the valve talk ends on "Help me turn the wheel", and "Now the Tube is empty. Our work can start." (the line that moves the story on to the chapter end card) is kept.
- Required statements, all kept: "You are made up. You stand for the young men who worked in the Tube. Some people in this game are real." (the "Who you are" card), Mr Douparrouzel's one real line ("A little water is coming. It is not from the dam."), the notice that the men who died are never named, and "Nobody could say for sure why the water came" (the sorting game and the End card).
- Row 17 is the one edit inside a card. It removes the sentence "The words in this chapter are gentle. Nobody is shown hurt.", which is a content note, not history. Owner rule 4 says there is no warning card in any game; the Mature label is the warning. The owner should confirm it, because the chapter card was written that way on purpose in the game doc.

## Not proposed (owner's choice, or not sure enough)

- **"Go and see ..." cues** at the end of three talks (Rudy to Bass Henry, Bass Henry to Zeke, Zeke to the notice board, Grant to the board) repeat the goal one second later. They are the spoken way to find the next place for a child who does not read the goal, so they were kept. If the owner wants the game shorter still, they are the next 13 s.
- **The saw-or-heard sorting game** says "Yes. You saw this yourself." twice with the same words (cards 1 and 3). The know-or-guess game has the same kind of repeated feedback ("We know this ...", "This is a guess ...", "This is a guess too"). Each spoken answer teaches, but it could be spoken only when the player is wrong. That is an engine change (`engine/quiz.js`), not a game change.
- **The information board card** (16 s) quotes the real headline, then adds "In 1904, 33 men died here when water came into the pipe." That plain-words line is the gentle version the game doc asks for (`docs/games/bog-walk.md`, line 203). Kept.
- **Two cards in chapter 5 are both titled "The morning after"** and the title card of the chapter says it too, so the title is heard three times. A shorter title for the second card is a re-record, not a cut.
- **Chapter end cards** say "Chapter N is finished" and the goal above already says "Well done. Next ...". Silent. If it changes, change `nextLines` in `engine/chapter-end.js` (owner rule 10).
- **The End card** keeps "You can read your journey in the Journal.": `engine/recap.js` would add that line itself if the card lacked it (owner, 30 November 2026), so cutting it saves nothing.
- **Revisit lines** (`LATER`) are on the second tap only and short.

## Biggest wins

1. "The water is shut off, the Tube is empty" told five times (rows 6, 9, 10): Zeke at the valve (voiced), the second intro card of chapter 3 (4.2 s of black screen) and the first paragraph of the chapter 1 end card. Each one comes minutes after Bass Henry first says it.
2. Chapter 1 talks and captions (rows 1 to 5, 13, 14): greetings and fillers ("Stay close to me", "So you are the new one"), and Zeke's two lines that give away the notice-board puzzle before the player does it.
3. Chapter 2 close (rows 11, 12, 7, 8): Zeke's "Let me tell you about the day the trams changed" after the title card and the choice button that already said it, and a black caption (5.4 s of film) that the very next end card repeats.
