# The Shark Papers: length review, 30 November 2026

Read-only review. Nothing under games/ or engine/ was changed. Sources read: games/shark-papers/src/content.js (talk, films, cards, journal, quiz), games/shark-papers/src/steps.js (goals and every look), games/shark-papers/src/main.js (how cards, intros and chapter ends play), engine/chapter-end.js, engine/storyvoice.js, engine/scene-warning.js, and games/shark-papers/voice-lines.json (the narrator clips, keyed by exact text).

## Summary

The game is about **8.0 minutes of speech** (7.2 without the closing quiz) plus 134 seconds of film run time, in four chapters. It is the shortest of the three games, and its story is simple, so most of its length problem is the same fact told by the film, then the look, then the talk. The cuts below remove repeats only. Every fact stays in at least one place and in the journal.

## Where the speech is, by chapter

Estimated at 2.6 words a second. "Speech" is every spoken or captioned line a player meets in the chapter: the title card and introduction, conversations, the lines of each look, film captions, the note and final cards, and the closing quiz. "Film run" is how long the films last, which is longer than their speech because shots hold between captions. The last column is what the first-tier cuts below would save.

| Chapter | Intro | Talk | Looks | Film speech | Cards | Quiz | Speech total | Film run | First-tier saving |
|---|---|---|---|---|---|---|---|---|---|
| 1. Off Jacmel | 15.8s | 34.2s | 30.8s | 34.6s | 0.0s | - | 1.9 min | 60s | 26.9s |
| 2. What the shark held | 8.1s | 69.6s | 9.2s | 23.5s | 0.0s | - | 1.8 min | 34s | 24.2s |
| 3. Port Royal | 6.2s | 58.5s | 26.5s | 0.0s | 0.0s | - | 1.5 min | 0s | 5.8s |
| 4. The court in Kingston | 5.8s | 36.9s | 27.7s | 28.5s | 15.0s | 46.9s | 2.7 min | 40s | 15.8s |
| **Whole game** | | | | | | | **8.0 min** | 134s | **72.7s** |

### Where it is longest

- **Chapter 1, Off Jacmel (1.9 min).** The opening card, the dawn film (34 s) and Mr Cato's first talk all say the same three things: dawn, no wind, a dead bullock with sharks. The catch film then repeats what the player has just done by hand (carry the pork, take the line, "the line goes tight").
- **Chapter 2, What the shark held (1.8 min)** has the most talk (70 s). The conversation after the shark is opened repeats the chapter introduction ("to get the pork back") and the look that came before it ("a bundle of papers, tied round with a string").
- **Chapter 4, The court (1.9 min).** The verdict film (40 s) lays out both sets of papers that the two looks just laid out, then Mr Fitton says the verdict again as the first line of his talk.

### Patterns found

1. **Film then look then talk.** The same fact comes in all three: a bundle of papers (look, then talk, same words), a shark on the deck (film, then Mr Cato), breakfast (film, then Mr Fitton, then the journal), "the papers are drying" (the look, the talk, the film, the film again).
2. **No wind, said four times** in the first two chapters: the opening card, the dawn film ("Her sails hang empty"), Mr Cato ("Not a breath of wind today"), and the second film ("Not a breath of wind. The sea is flat.").
3. **Talk lines that repeat the goal banner** ("Now, to work. Go and ring the ship's bell." and the goal "Ring the ship's bell.", and five more).
4. **Greetings and praise filler** ("Morning, Jem.", "There you are, Jem.", "Well done, Jem. You dried those papers well.").
5. **The verdict twice in a row**: the verdict film says "The Nancy and her cargo are a lawful prize." and Mr Fitton's talk starts "The court has decided. She is a lawful prize."

### Conversations over the limit (more than 8 lines or 35 seconds)

- Stage 27, fitton: 10 lines, 26.2s

## Proposed cuts, first tier (sure)

Each row is a whole line, so no line is reworded: a cut leaves an unused voice clip and nothing else. The "line" column points at the source line that holds the text (a talk, a look or a film's caption list sits on one source line). Seconds are words over 2.6.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/shark-papers/src/content.js:81 (film dawn caption 1 (t=0)) | Dawn, off Jacmel, August 1799. | The title card ("Off Jacmel", "August 1799") and the place caption on screen already say it. | 1.9 | none |
| games/shark-papers/src/content.js:81 (film dawn caption 3 (t=12.5)) | Far off, something floats on the sea. | A lead-in to the next caption, which says it plainly ("A dead bullock. Sharks are feeding on it."). | 2.7 | none |
| games/shark-papers/src/content.js:25 (talk 10 cato line 1) | Mr Cato: Morning, Jem. Not a breath of wind today. | Greeting. "No wind" is said by the opening card ("There is no wind"), by the film ("Her sails hang empty"), and by Mr Fitton's "Not a breath of wind." | 3.1 | none |
| games/shark-papers/src/content.js:25 (talk 10 cato line 3) | Mr Cato: A dead bullock is floating out there. | The dawn film has just said it ("A dead bullock. Sharks are feeding on it."). Line 4 still answers "Why are there so many sharks?". | 2.7 | none |
| games/shark-papers/src/steps.js:63 (look bell line 3) | It is early morning. Breakfast is not far off. | Filler. The breakfast is said by the dawn film ("come to breakfast!") and the journal. | 3.5 | none |
| games/shark-papers/src/content.js:26 (talk 13 fitton line 1) | Mr Fitton: Mr Wylie of the Sparrow is coming to breakfast. | The dawn film ends on "Mr Fitton signals to her: come to breakfast!", and the journal page "Breakfast with Mr Wylie" says it. | 3.5 | none |
| games/shark-papers/src/steps.js:64 (look sparrow line 3) | She is 123 tons and about 66 feet long. | Numbers only. The journal "The cutter Sparrow" page has the same words ("She was 123 tons and about 66 feet long."). | 3.5 | none |
| games/shark-papers/src/content.js:91 (film catch caption 1 (t=0)) | Mr Fitton waits at the stern. The pork is on the hook. | The player has just done it: the goals say "Carry the salt pork to the hook at the stern" and "Take hold of the fishing line." | 4.6 | none |
| games/shark-papers/src/content.js:91 (film catch caption 2 (t=5)) | The line goes tight! | The look "A bite!" has just said "The line jerks tight in your hands!", and the goal says "The line goes tight." | 1.5 | none |
| games/shark-papers/src/content.js:27 (talk 20 cato line 1) | Mr Cato: There he lies. The biggest shark I ever saw. | The catch film has just ended on "There it lies: the biggest shark of all." | 3.5 | none |
| games/shark-papers/src/content.js:27 (talk 20 cato line 2) | You: Why did the men open him? | The chapter introduction has just said it: "Two of the men open it, to get the pork back." | 2.3 | none |
| games/shark-papers/src/content.js:27 (talk 20 cato line 3) | Mr Cato: To get the pork back. Good pork, that. | The chapter introduction has just said it: "Two of the men open it, to get the pork back." | 3.1 | none |
| games/shark-papers/src/content.js:28 (talk 22 fitton line 1) | Mr Fitton: A bundle of papers, tied round with string. | The look "A bundle of papers" (the step before) has just said it, almost word for word. | 3.1 | none |
| games/shark-papers/src/steps.js:66 (look bundle line 3) | Who throws papers into the sea? | The player asks the same thing in the next talk ("Who throws papers into the sea, sir?"). | 2.3 | none |
| games/shark-papers/src/content.js:30 (talk 27 fitton line 3) | You: Her papers are drying on the hatch, sir. | The papers have been shown drying by the look and the film. Mr Wylie's next line (the real "There's a lie somewhere...") answers Mr Fitton's words, not this one. | 3.1 | none |
| games/shark-papers/src/content.js:103 (film alongside caption 2 (t=5)) | Not a breath of wind. The sea is flat. | The no-wind point is made by the opening card, the first film ("Her sails hang empty"), and Mr Fitton's "Not a breath of wind." The next caption in this film is the lookout. | 3.5 | none |
| games/shark-papers/src/content.js:103 (film alongside caption 6 (t=24)) | Breakfast waits below. The papers dry in the sun. | Repeats caption 1 ("The papers lie drying on the hatch, one by one."). | 3.5 | none |
| games/shark-papers/src/content.js:33 (talk 35 fitton line 1) | Mr Fitton: There you are, Jem. You have seen the Nancy? | Greeting, then a line the player has just done in the hatch look ("This is the brig Nancy... Her hatch is sealed until the court decides."). Line 3 ("Her master swears she is American. We know better.") then starts the talk. | 3.5 | none |
| games/shark-papers/src/content.js:33 (talk 35 fitton line 2) | You: Yes, sir. Her hatch is sealed. | Greeting, then a line the player has just done in the hatch look ("This is the brig Nancy... Her hatch is sealed until the court decides."). Line 3 ("Her master swears she is American. We know better.") then starts the talk. | 2.3 | none |
| games/shark-papers/src/content.js:115 (film verdict caption 1 (t=0)) | The Court of Vice-Admiralty, Kingston. November 1799. | The place caption on screen ("The Court of Vice-Admiralty · Kingston, 1799") and the clerk's first line say it. | 2.7 | none |
| games/shark-papers/src/content.js:115 (film verdict caption 2 (t=5.7)) | Both sets of papers lie on the green table. | The two looks just before this film have laid out both sets of papers (goals 41 and 42). | 3.5 | none |
| games/shark-papers/src/content.js:115 (film verdict caption 3 (t=10.5)) | The papers from the shark tell the truth. | Said by the "papers from the shark" look ("They show the cargo belonged to Britain's enemies"), by Mr Fitton ("Because someone lied, and the sea gave it back") and by the final card ("the truth came out"). | 3.1 | none |
| games/shark-papers/src/content.js:35 (talk 46 fitton line 1) | Mr Fitton: The court has decided. She is a lawful prize. | The film has just said it ("The Nancy and her cargo are a lawful prize."). | 3.5 | none |
| games/shark-papers/src/content.js:35 (talk 46 fitton line 7) | Mr Fitton: Well done, Jem. You dried those papers well. | Praise filler. The journal page "The court" and the final card carry the story. | 3.1 | none |

**First-tier total: 72.7 seconds saved** (1.2 min). The film caption cuts also leave gaps in the films. If the shots are retimed to close them (a code change in the film data), the films get shorter by up to about 43.5s more.

## Second tier (judgement calls, still no lost fact)

These repeat the goal banner or say a point twice. Cut them for a leaner game; leave them if you want the warmth.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/shark-papers/src/content.js:25 (talk 10 cato line 5) | Mr Cato: Now, to work. Go and ring the ship's bell. | Repeats the next goal ("Ring the ship's bell."). | 3.5 | none |
| games/shark-papers/src/content.js:26 (talk 13 fitton line 5) | Mr Fitton: Take my glass first. Look at the Sparrow. | Repeats the next goal ("Look at the Sparrow through the glass."). | 3.1 | none |
| games/shark-papers/src/content.js:28 (talk 22 fitton line 6) | Mr Fitton: The men are laying them out to dry. | Said by the goal "Carry the letter to the hatch to dry." and then shown by the film. | 3.1 | none |
| games/shark-papers/src/content.js:28 (talk 22 fitton line 7) | Mr Fitton: Take the letter to the hatch, Jem. | Repeats the goal "Carry the letter to the hatch to dry." | 2.7 | none |
| games/shark-papers/src/content.js:30 (talk 27 fitton line 9) | You: He does not believe us! | The court is named by Ben ("A court. In Kingston, across the harbour.") and by Mr Fitton again in "The shark's papers must go to the court." | 1.9 | none |
| games/shark-papers/src/content.js:30 (talk 27 fitton line 10) | Mr Fitton: He will, Jem. The court will read them. | The court is named by Ben ("A court. In Kingston, across the harbour.") and by Mr Fitton again in "The shark's papers must go to the court." | 3.1 | none |
| games/shark-papers/src/content.js:31 (talk 30 ben line 1) | Ben: Mind the rope, young one. You off the Ferret? | Greeting. The player is already called Jem in the chapter, and Ben's next line ("I load them. A man says he owns me.") still starts the honest part. | 3.5 | none |
| games/shark-papers/src/content.js:31 (talk 30 ben line 2) | You: Yes. I am Jem. Do you work on the ships? | Greeting. The player is already called Jem in the chapter, and Ben's next line ("I load them. A man says he owns me.") still starts the honest part. | 3.8 | none |
| games/shark-papers/src/content.js:31 (talk 30 ben line 6) | You: What is that great ship out there? | Repeats the goal "Look at the great ship in the harbour." The look names HMS Abergavenny and the guard ship itself. | 2.7 | none |
| games/shark-papers/src/content.js:31 (talk 30 ben line 7) | Ben: The guard ship. Go to the edge and look. | Repeats the goal "Look at the great ship in the harbour." The look names HMS Abergavenny and the guard ship itself. | 3.5 | none |
| games/shark-papers/src/content.js:33 (talk 35 fitton line 5) | Mr Fitton: A boat waits at the steps. Carry my box down. | Repeats the goal "Carry Mr Fitton's box to the boat at the steps." | 3.8 | none |
| games/shark-papers/src/content.js:34 (talk 40 clerk line 4) | The clerk: Her master swore she is American and neutral. | The Nancy's master swearing she is American is said by Mr Fitton in chapter 3, by the "papers she showed" look, and in the journal. | 3.1 | none |
| games/shark-papers/src/content.js:34 (talk 40 clerk line 5) | The clerk: Bring the shark's papers to the table. | Repeat the goals "Lay the shark's papers on the table." and "Read the two sets of papers." | 2.7 | none |
| games/shark-papers/src/content.js:34 (talk 40 clerk line 6) | The clerk: Then read both sets. | Repeat the goals "Lay the shark's papers on the table." and "Read the two sets of papers." | 1.5 | none |
| games/shark-papers/src/content.js:81 (film dawn caption 2 (t=6)) | The schooner Ferret lies still. Her sails hang empty. | The opening card says there is no wind and the sea is full of sharks. The film shows the sails. | 3.5 | none |
| games/shark-papers/src/content.js:103 (film alongside caption 5 (t=18)) | Mr Wylie's men row on and on. | Caption 4 (the lookout) already says the boat is pulling across. | 2.7 | none |
| games/shark-papers/src/content.js:115 (film verdict caption 4 (t=16)) | The clerk reads out what the court has decided. | Caption 5 gives the decision straight away. | 3.5 | none |
| games/shark-papers/src/content.js:115 (film verdict caption 6 (t=26)) | The judge sits over the court. His name is not known. | Also on the journal page "The court" ("the judge in the game has no name and says nothing"), so the statement stays in the game. | 4.2 | carries a required statement (journal page also has it) |
| games/shark-papers/src/steps.js:67 (look abergavenny line 1) | Up her halyard runs a hoist of flags. | Describes the picture ("Up her halyard runs a hoist of flags."). | 3.1 | none |
| games/shark-papers/src/content.js:126 (quiz 1) | What did the biggest shark take from the hook? (Beef / Salt pork / Bread) Why: Fitton tried beef first. The shark would not take it. | The beef and pork answer is said by Mr Fitton in chapter 1 ("I tried beef. It would not bite."). | 8.8 | none |
| games/shark-papers/src/content.js:129 (quiz 4) | Where did the court sit? (Spanish Town / Kingston / Port Royal) Why: The Court of Vice-Admiralty sat in Kingston. | Kingston is said by the chapter title, Ben, Mr Fitton and the journal. | 6.5 | none |

**Second-tier total: 74.2 seconds.** Both tiers together: **146.9 seconds (2.4 min)**, from 8.0 min to about 5.5 min of speech. Second-tier film cuts free up to 21.6s more film run if retimed.

## What each conversation looks like after the cuts

| Conversation | Lines now | After first tier | After both | Seconds now | After first tier | After both |
|---|---|---|---|---|---|---|
| stage 10 cato | 5 | 3 | 2 | 14.6 | 8.8 | 5.4 |
| stage 13 fitton | 6 | 5 | 4 | 19.6 | 16.2 | 13.1 |
| stage 20 cato | 5 | 2 | 2 | 13.1 | 4.2 | 4.2 |
| stage 22 fitton | 7 | 6 | 4 | 18.8 | 15.8 | 10.0 |
| stage 27 fitton | 10 | 9 | 7 | 26.2 | 23.1 | 18.1 |
| stage 30 ben | 7 | 7 | 3 | 23.8 | 23.8 | 10.4 |
| stage 35 fitton | 5 | 3 | 2 | 16.2 | 10.4 | 6.5 |
| stage 40 clerk | 6 | 6 | 3 | 16.5 | 16.5 | 9.2 |
| stage 46 fitton | 7 | 5 | 5 | 20.4 | 13.8 | 13.8 |

No conversation is emptied, so every "Talk to X" step still completes.

## Keep list: looks repeated, but do not cut

- **Opening card** ("It is dawn on the schooner Ferret... You are Jem, the ship's boy, aged twelve. You are fictional. The shark, the papers and the two officers were real.", 15.8 s). The fictional statement is also on the "Jem and the Ferret" journal page, but it is the one place a player hears it before starting. Keep. The dawn part of it repeats the film, which is why the film's first captions are the ones cut, not the card.
- **Mr Fitton's and Mr Wylie's real words** in the talk at stage 27 ("The shark you see lying there...", "There's a lie somewhere, Fitton...", "Breakfast, ho!"). The journal says these are his own words, and the game rules keep real words. Only the invented line "Her papers are drying on the hatch, sir." is cut.
- **The jaws note** ("Lieut. Fitton recommends these jaws for a collar for neutrals to swear through.") is Fitton's real note and unlocks the "jaws" journal page by the film's `journal` field. Keep.
- **The Schultz letter** in the "papers from the shark" look (9.2 s) is a real quotation from Fitton's account. Keep.
- **Ben's honest lines** ("A man says he owns me. He hires me out and keeps the pay." and "Most hands on this quay are Black. Free or not.") are the game's only account of slavery in Port Royal. Keep. Only the greeting before them and the goal-restating lines after them are second-tier cuts.
- **The Ben talk about prizes** (stage 34, 18.5 s) is the only explanation in the game of why the court matters. Keep.
- **The final card** (15 s) is the story told in four lines. Keep.

No spoken line carries an unlock. Journal pages unlock from the `journal` field of each step row (steps.js), the `page` field of each look, and the `journal` field of each film. Every cut above leaves those fields alone. No line carries a goal trigger: a "Talk to X" step completes when the conversation is opened, and no conversation is emptied (see the table above).

## Bigger options that need a code change (not counted above)

1. **Retime the films after the caption cuts.** "Dawn off Jacmel" (34 s) keeps four captions after the first tier (three after both); the catch film (26 s) keeps four; the verdict film (40 s) keeps five (three after both). Their shots hold between captions, so the films would feel long with fewer captions unless the shots are shortened too. The "film run time freed" figure above is the most that retiming could give back.
2. **The pre-card for each film** ("Dawn off Jacmel", "The catch", "A boat in the calm", "The court decides") is off (`SHOW_CARD = false`), so it costs nothing. They are listed only so no one counts them.
3. **Engine: the chapter end card says "Well done."** engine/chapter-end.js `nextLines` returns `['Well done.']`, and the recording "Chapter finished. Well done." plays at each of the three chapter ends in this game. "Chapter N is finished!" on its own says it. That change is in the engine, so it is for every game at once (about 1 s per chapter end, 3 s in this game, not counted above).
4. **Goals repeat themselves** (goals 8 and 9, 17 and 18, 24 and 25, 44 and 45 are the same sentence twice). They are goals, not spoken, so this review leaves them alone.

## Totals

- First tier: **72.7 s** saved.
- Second tier: **74.2 s** more.
- Both: **146.9 s**.
- Speech now: 8.0 min. After first tier: 6.8 min. After both: 5.5 min.
