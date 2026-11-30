# The White Witch of Rose Hall: length review, 30 November 2026

Read-only review. Nothing under games/ or engine/ was changed. Sources read: games/rose-hall/src/content.js (talk, films, cards, journal, quiz), games/rose-hall/src/steps.js (goals and every look), games/rose-hall/src/main.js (how cards, intros and chapter ends play), engine/chapter-end.js, engine/storyvoice.js, engine/scene-warning.js, and games/rose-hall/voice-lines.json (the narrator clips, keyed by exact text).

## Summary

The game is about **15.4 minutes of speech** (14.4 without the closing quiz) plus 193 seconds of film run time, spread over six chapters. It is not long in speech minutes. It feels long because the same fact is said three or four times in a row, by different parts of the game: a film caption, then a look line, then a talk line, then a note card, then the chapter title. The cuts below remove repeats only; every fact stays in at least one place and in the journal.

## Where the speech is, by chapter

Estimated at 2.6 words a second. "Speech" is every spoken or captioned line a player meets in the chapter: the title card and introduction, conversations, the lines of each look, film captions, the note and final cards, and the closing quiz. "Film run" is how long the films last, which is longer than their speech because shots hold between captions. The last column is what the first-tier cuts below would save.

| Chapter | Intro | Talk | Looks | Film speech | Cards | Quiz | Speech total | Film run | First-tier saving |
|---|---|---|---|---|---|---|---|---|---|
| 1. The night tour | 12.3s | 48.8s | 73.8s | 26.5s | 0.0s | - | 2.7 min | 46s | 30.8s |
| 2. The shadow show | 5.4s | 52.7s | 25.8s | 21.5s | 11.2s | - | 1.9 min | 48s | 30.4s |
| 3. The white monument | 5.4s | 44.6s | 36.2s | 25.8s | 9.2s | - | 2.0 min | 46s | 38.1s |
| 4. The papers | 5.4s | 57.7s | 99.6s | 31.2s | 14.2s | - | 3.5 min | 53s | 59.6s |
| 5. The names | 5.4s | 45.4s | 101.5s | 0.0s | 9.6s | - | 2.7 min | 0s | 31.9s |
| 6. Legend or record | 4.6s | 26.2s | 45.0s | 0.0s | 21.5s | 58.5s | 2.6 min | 0s | 10.8s |
| **Whole game** | | | | | | | **15.4 min** | 193s | **201.5s** |

### Where it is longest

- **Chapter 4, The papers (3.5 min)** is the longest. Its film (the estate's own book, 53 s) previews six names that chapter 5 then reads again, stone by stone, with more detail. Its eight look scenes also open with a "what you see" line that repeats the next line.
- **Chapter 5, The names (2.7 min)** has six look scenes that open with the same spoken sentence, "You lay a flower by her name", and a note card that repeats the next chapter's title card.
- **Chapter 1 (2.7 min)** opens with a long card that carries the "everyone is fictional" statement, then a film, then a conversation that repeats the film's last caption.

### Patterns found

1. **Chapter end triple.** Four chapters end with a note card ("The story is told", "Two women, one story", "The book with the names", "Two hundred and eight"). Each is followed by the engine's "Chapter N is finished! Well done." card, then the next chapter's title card with its one-line introduction. The last line of the note card and the introduction say the same thing. Example: the note card says "One last stop on the tour. Then you decide: legend or record?" and the next introduction says "One last stop on the tour. Then you decide."
2. **Film then look.** Films say the real wording or the facts, then the look scene that follows says them again (the stone's inscription, the Bacon sculptor line, the "empty in 1830" line, six of the estate-book entries).
3. **Look scenes open with a line that describes the picture** ("A deed, signed in 1830." then "In 1830 Annie sold..."). Four of these are exact restatements of the line after.
4. **Talk lines that repeat the goal banner** ("Look at the cup, and read the card." while the goal says "Look at the cup at the head of the table.").
5. **The legend versus record point** ("told only on modern tours", "no old paper says it") is made in the coffee look, the mirror look, the talk with Miss Bryan in chapter 2, the journal, and again in the film. Said once in each place is plenty.
6. **The same line five times.** All six name stones start with the same spoken line, "You lay a flower by her name" (her, their or his). Five of the six are cut below; Celia's stays.

### Conversations over the limit (more than 8 lines or 35 seconds)

None. The longest conversations are:
- Stage 45, archivist: 6 lines, 19.6s
- Stage 55, guide: 6 lines, 18.1s
- Stage 32, warden: 6 lines, 16.9s
- Stage 10, guide: 6 lines, 16.2s

## Proposed cuts, first tier (sure)

Each row is a whole line, so no line is reworded: a cut leaves an unused voice clip and nothing else. The "line" column points at the source line that holds the text (a talk, a look or a film's caption list sits on one source line). Seconds are words over 2.6.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/rose-hall/src/content.js:29 (talk 10 guide line 1) | Miss Bryan: Welcome to Rose Hall. Mind the candle. | Greeting. "Mind the candle" is shown by the candle in your hand; nothing in the story depends on it. | 2.7 | none |
| games/rose-hall/src/content.js:29 (talk 10 guide line 2) | Miss Bryan: Tonight you hear the story they tell here. | Repeats the last caption of the film just before it ("Tonight the guide tells the ghost story. Then you check it."). | 3.1 | none |
| games/rose-hall/src/content.js:30 (talk 13 guide line 1) | Miss Bryan: This is the eating-room, left of the hall. | Restates the goal ("Follow Miss Bryan into the eating-room") and the house journal page, which says the eating-room is on the left. | 3.1 | none |
| games/rose-hall/src/content.js:31 (talk 15 guide line 1) | Miss Bryan: The drawing-room, on the right of the hall. | Restates the goal ("Follow Miss Bryan into the drawing-room") and the house journal page. | 3.1 | none |
| games/rose-hall/src/steps.js:74 (look portraits line 2) | Three tall paintings of men. The guide says: her three husbands. | Says "the guide says: her three husbands", which Miss Bryan has just said in the talk before this look ("The tour calls these paintings her husbands."). | 4.2 | none |
| games/rose-hall/src/steps.js:75 (look window line 4) | In 1830 a preacher found it empty, “save by rats, bats, and owls”. | The film "Rose Hall at night" already says it was empty in 1830 ("By 1830 it stood empty"), and the house journal page carries the preacher's words. | 5.0 | none |
| games/rose-hall/src/content.js:110 (film arrive caption 4 (t=20)) | The house looks north, over the sea. | Word for word the same sentence as line 3 of the sea window look ("The house looks north, over the sea."), and the journal. | 2.7 | none |
| games/rose-hall/src/content.js:110 (film arrive caption 6 (t=33.5)) | It was restored, and finished in 1971. | The journal house page says it in the same words ("It was restored, and finished in 1971."), and the great stair look says the house was restored. | 2.7 | none |
| games/rose-hall/src/steps.js:73 (look coffee line 3) | Poison, arsenic and boiling oil are told only on modern tours. | Same point as line 4 ("No record says any husband was poisoned.") and as Miss Bryan's later talk ("Some add poison") and the "How a ghost story is told" journal page. | 4.2 | none |
| games/rose-hall/src/content.js:34 (talk 20 guide line 1) | Miss Bryan: Now the old way to tell it. With shadows. | The chapter introduction has just said it: "Now the guide tells the legend the old way: with shadows." | 3.5 | none |
| games/rose-hall/src/content.js:35 (talk 22 cousin line 2) | You: They are only shapes on a wall. | Repeats what Miss Bryan said one step earlier ("Every shape you see is only a shadow."). | 2.7 | none |
| games/rose-hall/src/steps.js:77 (look snuff line 2) | You pinch out the candles one by one. | The line before it says "One by one, the candles go out." This says "You pinch out the candles one by one." | 3.1 | none |
| games/rose-hall/src/steps.js:77 (look snuff line 3) | Only the candle by the bare wall still burns. | Miss Bryan said it in the talk before this look ("All but one. Shadows need one small flame."). | 3.5 | none |
| games/rose-hall/src/steps.js:76 (look mirror line 3) | That is told only on modern tours. | Same point as Miss Bryan's talk ("None of that is in the old papers.") and the "How a ghost story is told" journal page. | 2.7 | none |
| games/rose-hall/src/steps.js:76 (look mirror line 4) | No old paper speaks of a face in a mirror. | Same point as line 3 and as Miss Bryan's talk ("None of that is in the old papers."). | 3.8 | none |
| games/rose-hall/src/content.js:120 (film aisle caption 3 (t=12.5)) | The 1868 pamphlet points to a white monument here. | The chapter introduction has just said it: "The old pamphlet points to a white monument in this church." | 3.5 | none |
| games/rose-hall/src/steps.js:78 (look monument line 2) | “Near this place are deposited the Remains of Mrs Rosa Palmer, who died on the first day of May 1790.” | The film "The white monument" has just read these exact words in three captions. The journal Rosa Palmer page carries them too. The real wording is kept, in the film. | 7.7 | none |
| games/rose-hall/src/steps.js:78 (look monument line 3) | “Her manners were open, cheerful and agreeable.” | Same: the third caption of the film is exactly this sentence. | 2.7 | none |
| games/rose-hall/src/steps.js:79 (look husbands line 4) | The monument was made by John Bacon in 1794. | The film says it ("By the altar: white marble, by John Bacon, 1794.") and so does the Rosa journal page. | 3.5 | none |
| games/rose-hall/src/content.js:40 (talk 35 cousin line 1) | Tia: Four husbands, and her stone praises her! | Restates the stone just read ("Her manners were open, cheerful and agreeable") and the four husbands from the note. | 2.7 | none |
| games/rose-hall/src/content.js:40 (talk 35 cousin line 5) | Tia: Then we need Annie's own papers. | The next talk ("Her papers are in the archives in Spanish Town"), the note card and the next chapter introduction all say this. | 2.3 | none |
| games/rose-hall/src/content.js:41 (talk 36 warden line 1) | Sister Reid: Did the stone answer you? | Filler question; the answer line after it says the same as the talk before. | 1.9 | none |
| games/rose-hall/src/content.js:41 (talk 36 warden line 2) | You: It belongs to a different woman. | Said already: "So the story has the wrong woman" (talk 32) and "So the story mixed up two Mrs Palmers?" (talk 35). | 2.3 | none |
| games/rose-hall/src/content.js:41 (talk 36 warden line 4) | Sister Reid: No tombstone of hers has survived. | Said again in the burial book look, the tomb look, Miss Bryan at the tomb, and the journal "No tombstone of hers has survived." | 2.3 | none |
| games/rose-hall/src/content.js:87 and games/rose-hall/src/steps.js:38 (card mixed) | Two women, one story \| Rosa Palmer: four husbands, died 1790, praised on her stone. / Annie Palmer: born 1802. What do her own papers say? | The last line points to the next chapter ("What do her own papers say?"), and the next chapter introduction, Tia and Sister Reid already say that. The first line is the Rosa Palmer facts, carried by the film, the note, Sister Reid and the journal. | 9.2 | none |
| games/rose-hall/src/content.js:86 and games/rose-hall/src/steps.js:29 (card told) | The story is told \| That is the legend: three husbands, a cruel mistress, a ghost. / Now check it. The pamphlet of 1868 points to a church in Montego Bay. | The legend recap is the end of the film and Miss Bryan's talk; the second line ("The pamphlet of 1868 points to a church in Montego Bay") is said by Tia in the step before and by the next chapter introduction. | 11.2 | none |
| games/rose-hall/src/content.js:43 (talk 40 archivist line 2) | Mrs Lindo: Born 1802. Married John Rose Palmer in 1820. | The marriage book look says "Annie Mary Paterson married John Rose Palmer... on 28 March 1820", and the Annie journal page has the 1802 birth. | 3.1 | none |
| games/rose-hall/src/content.js:44 (talk 43 cousin line 1) | Tia: One husband. He died in 1827. Then she sold up. | Retells what the player has just read in the obituary and deed looks. | 3.8 | none |
| games/rose-hall/src/content.js:44 (talk 43 cousin line 2) | You: And she lived until 1846. | Retells the burial book look ("buried... 9 July 1846"). | 1.9 | none |
| games/rose-hall/src/steps.js:82 (look deed line 1) | A deed, signed in 1830. | The look title is "Sold, 1830" and the next line is "In 1830 Annie sold...". | 1.9 | none |
| games/rose-hall/src/steps.js:83 (look burial line 1) | The burial book of Montego Bay. | The next line says "buried in Montego Bay churchyard on 9 July 1846". | 2.3 | none |
| games/rose-hall/src/steps.js:83 (look burial line 4) | No tombstone of hers has survived. | Said again in the tomb look in chapter 6, which keeps it. | 2.3 | none |
| games/rose-hall/src/steps.js:85 (look pamphlet line 1) | A thin pamphlet. Here the tale begins. | The next line says "Here the tale is first printed". | 2.7 | none |
| games/rose-hall/src/steps.js:86 (look novel line 1) | A novel. Its cover says White Witch. | The next line gives the title and author of the novel. | 2.7 | none |
| games/rose-hall/src/content.js:130 (film pages caption 3 (t=12.3)) | Celia: “Grasscutter”. The book says “weakly”. | Chapter 5 reads Celia's entry in full at her stone ("Grasscutter", "weakly"), with her other names and her age. | 2.3 | none |
| games/rose-hall/src/content.js:130 (film pages caption 4 (t=16.3)) | Dorinda: “Hospital Attendant and Midwife”. | Chapter 5 reads this at Dorinda's stone. | 1.9 | none |
| games/rose-hall/src/content.js:130 (film pages caption 5 (t=21)) | George Stennet: “Head Driver”. Aaron: “Head Penkeeper”. | Chapter 5 reads these at the stone for the work titles ("Head Driver", "Head Penkeeper"). | 2.7 | none |
| games/rose-hall/src/content.js:130 (film pages caption 6 (t=26.5)) | 21 April 1830. Dorinda “thot proper to abscond”. She ran. | Chapter 5 reads the full entry at Dorinda's stone ("thot proper to abscond"). | 3.8 | none |
| games/rose-hall/src/content.js:130 (film pages caption 7 (t=33)) | Archey: “sent to Falmouth Workhouse for punishment”, 1823. | Chapter 5 reads this at Archey's stone, with the 1826 "transported". | 3.1 | none |
| games/rose-hall/src/content.js:130 (film pages caption 8 (t=38.3)) | Hercules ran away at least 26 times. Doshy, 16. | Chapter 5 reads this at the stone for Hercules and Doshy. | 3.5 | none |
| games/rose-hall/src/content.js:130 (film pages caption 10 (t=47.2)) | No Takoo. No Millicent. The book names all 208. | The pamphlet and novel looks, just before this film, say it ("no Haiti, no voodoo, no Takoo"; "Takoo and Millicent begin here"). The 208 figure is in captions 1 and 2. | 3.5 | none |
| games/rose-hall/src/content.js:46 (talk 48 archivist line 4) | Mrs Lindo: Go back to Rose Hall by day. Read their names. | The chapter 5 introduction says it ("Back at Rose Hall, in daylight. The book had names in it."), and so does the note card below and Miss Bryan's first line. | 3.8 | none |
| games/rose-hall/src/content.js:91 and games/rose-hall/src/steps.js:49 (card book) | The book with the names \| The papers say Annie Palmer was no murderer. / But the estate's own book names 208 people held in slavery. / Go back to Rose Hall by day, and meet them on the page. | Line 3 repeats Mrs Lindo's last line and the next introduction. Lines 1 and 2 repeat Mrs Lindo ("Not a witch. The people written in it.") and the film. Nothing here is not said twice elsewhere. | 14.2 | none |
| games/rose-hall/src/content.js:48 (talk 50 guide line 1) | Miss Bryan: You came back. In daylight, too. | Greeting. The introduction just said "Back at Rose Hall, in daylight." | 2.3 | none |
| games/rose-hall/src/content.js:48 (talk 50 guide line 4) | Miss Bryan: The estate book names everyone held here. | The names look says "The estate book names 208 people held here from 1817 to 1832", and the film says it names 208 people. | 2.7 | none |
| games/rose-hall/src/steps.js:90 (look dorinda line 1) | You lay a flower by her name. | The same spoken line as at Celia's stone ("You lay a flower by her name."). The first one (Celia) is kept. | 2.7 | none |
| games/rose-hall/src/steps.js:91 (look cecelia line 1) | You lay a flower by their names. | Same spoken line again ("You lay a flower by their names."). | 2.7 | none |
| games/rose-hall/src/steps.js:91 (look cecelia line 4) | The book gives each of them only a few words. | Said by the player in the next talk with Miss Bryan ("The book gives each one only a few words."), and in the journal. | 3.8 | none |
| games/rose-hall/src/steps.js:92 (look heads line 1) | You lay a flower by their names. | Same spoken line again. | 2.7 | none |
| games/rose-hall/src/steps.js:93 (look runaways line 1) | You lay a flower by their names. | Same spoken line again. | 2.7 | none |
| games/rose-hall/src/steps.js:94 (look archey line 1) | You lay a flower by his name. | Same spoken line again. | 2.7 | none |
| games/rose-hall/src/content.js:92 and games/rose-hall/src/steps.js:58 (card names) | Two hundred and eight \| You have read ten names. There are 198 more. / One last stop on the tour. Then you decide: legend or record? | The next chapter introduction is the same sentence ("One last stop on the tour. Then you decide."). "198 more" is said in the names look ("And 198 more."). | 9.6 | none |
| games/rose-hall/src/content.js:52 (talk 60 guide line 1) | Miss Bryan: One last stop. The tour always ends here. | The chapter introduction has just said it ("One last stop on the tour. Then you decide."). | 3.1 | none |
| games/rose-hall/src/steps.js:95 (look tomb line 2) | The tour calls this Annie Palmer's tomb. | Miss Bryan says it in the talk before ("They call this Annie Palmer's tomb."). | 2.7 | none |
| games/rose-hall/src/content.js:53 (talk 63 guide line 3) | Miss Bryan: You can still enjoy a ghost story. | The final card says it again, almost word for word ("You can still enjoy a ghost story. Just know which is which."). | 2.7 | none |
| games/rose-hall/src/content.js:53 (talk 63 guide line 4) | Miss Bryan: Just know which part is which. | Same: the final card and line 3. | 2.3 | none |

**First-tier total: 201.5 seconds saved** (3.4 min). The film caption cuts also leave gaps in the films. If the shots are retimed to close them (a code change in the film data), the films get shorter by up to about 56.5s more.

## Second tier (judgement calls, still no lost fact)

These repeat the goal banner or say a point twice. Cut them for a leaner game; leave them if you want the warmth.

| file:line | exact current text | why it is repetitive | secs | risk |
|---|---|---|---|---|
| games/rose-hall/src/content.js:30 (talk 13 guide line 4) | Miss Bryan: Look at the cup, and read the card. | Repeats the next goal ("Look at the cup at the head of the table."). | 3.1 | none |
| games/rose-hall/src/content.js:31 (talk 15 guide line 3) | Miss Bryan: Hold the candle up. Look closely. | Repeats the next goal ("Look at the paintings by candlelight."). | 2.3 | none |
| games/rose-hall/src/content.js:36 (talk 25 guide line 1) | Miss Bryan: That is the legend, as the tour tells it. | The film has just ended on "Who says? Nobody wrote it down at the time." and the next line is the player asking if it happened. | 3.5 | none |
| games/rose-hall/src/steps.js:72 (look bedroom line 4) | Like the “dungeon”, it belongs to the tour, not the record. | Second line making the same point as line 3 (no paper from her time). The "dungeon" is also in the house journal page. | 4.2 | none |
| games/rose-hall/src/content.js:99 (film legend caption 6 (t=41)) | LEGEND. Who says? Nobody wrote it down at the time. | Miss Bryan opens with "They say. Who says?" and later says none of it is in the old papers. The legend film ends on the same question. | 3.8 | none |
| games/rose-hall/src/content.js:120 (film aisle caption 2 (t=6.5)) | White limestone, cut in neat blocks. | Description of the walls only. Not in the journal and not used again. | 2.3 | none |
| games/rose-hall/src/content.js:39 (talk 32 warden line 6) | Sister Reid: Read the stone and judge for yourself. | Repeats the goal "Read the white monument." | 2.7 | none |
| games/rose-hall/src/content.js:41 (talk 36 warden line 3) | Sister Reid: Annie was buried in Montego Bay, in July 1846. | The burial book look and the tomb look both say it with the exact date. Leaves Sister Reid's one useful line, where the papers are. | 3.5 | none |
| games/rose-hall/src/content.js:43 (talk 40 archivist line 5) | Mrs Lindo: Four papers are on the long table. Read them in order. | Repeats the goals ("Read the marriage book...", "Read the deed, the burial book..."). | 4.2 | none |
| games/rose-hall/src/content.js:44 (talk 43 cousin line 4) | You: Two books on the other table. Let us see. | Repeats the goal "Read the pamphlet and the novel." | 3.5 | none |
| games/rose-hall/src/content.js:49 (talk 55 guide line 1) | Miss Bryan: Now you have met some of them. | Filler. The player has just read the stones. | 2.7 | none |
| games/rose-hall/src/content.js:49 (talk 55 guide line 5) | You: Running away twenty-six times says a lot, though. | The runaways look says "Hercules ran away at least 26 times... The book records each time they tried to get free." These two lines say it again. | 3.1 | none |
| games/rose-hall/src/content.js:49 (talk 55 guide line 6) | Miss Bryan: It does. Hercules never stopped trying. | The runaways look says "Hercules ran away at least 26 times... The book records each time they tried to get free." These two lines say it again. | 2.3 | none |
| games/rose-hall/src/content.js:50 (talk 56 cousin line 1) | Tia: So there is no witch. | The player said "She did not do it" in the talk before; the chapter 4 notes already said "Not a witch." | 1.9 | none |
| games/rose-hall/src/content.js:52 (talk 60 guide line 4) | Miss Bryan: Read the card, then decide for yourself. | Repeats the goal "Read the card by the tomb." | 2.7 | none |
| games/rose-hall/src/content.js:54 (talk 64 cousin line 2) | Tia: Legend or record? Answer fast. | The quiz is called "Legend or record?", and Miss Bryan has just asked it. | 1.9 | none |
| games/rose-hall/src/steps.js:95 (look tomb line 3) | She was buried in Montego Bay churchyard on 9 July 1846. | The player says "But she was buried in Montego Bay" in the talk just before, and the burial book look gave the date. | 4.2 | none |
| games/rose-hall/src/steps.js:87 (look names line 1) | Miss Bryan points to the names. | Describes the picture ("Miss Bryan points to the names."). The next lines say what is on it. | 2.3 | none |
| games/rose-hall/src/steps.js:88 (look clothes line 1) | Miss Bryan points to the card. | Describes the picture ("Miss Bryan points to the card."). | 2.3 | none |
| games/rose-hall/src/steps.js:95 (look tomb line 1) | Miss Bryan points to the tomb. | Describes the picture ("Miss Bryan points to the tomb."). | 2.3 | none |
| games/rose-hall/src/steps.js:96 (look built line 1) | Miss Bryan points from the card to the house. | Describes the picture ("Miss Bryan points from the card to the house."). | 3.5 | none |
| games/rose-hall/src/steps.js:97 (look freedom line 1) | Miss Bryan points to the card. | Describes the picture ("Miss Bryan points to the card."). | 2.3 | none |
| games/rose-hall/src/content.js:144 (quiz 4) | The white monument in the church is to Rosa Palmer. (Legend / Record) Why: Its words name Mrs Rosa Palmer, who died in 1790. | The Rosa Palmer monument is asked after being told in the film, the look, the note, two talks and the card. | 8.5 | none |
| games/rose-hall/src/content.js:145 (quiz 5) | Annie Palmer's tomb stands at Rose Hall. (Legend / Record) Why: She was buried in Montego Bay. No tombstone of hers survives. | The "tomb" point is made in the talk, the tomb look and Sister Reid; keep one tomb question at most. | 7.7 | none |
| games/rose-hall/src/content.js:147 (quiz 7) | Dorinda the midwife ran away in 1830. (Legend / Record) Why: The estate book says she “thot proper to abscond”. | Dorinda is read in full twice (film, stone). Seven questions are enough. | 6.9 | none |

**Second-tier total: 87.7 seconds.** Both tiers together: **289.2 seconds (4.8 min)**, from 15.4 min to about 10.6 min of speech. Second-tier film cuts free up to 13.0s more film run if retimed.

## What each conversation looks like after the cuts

| Conversation | Lines now | After first tier | After both | Seconds now | After first tier | After both |
|---|---|---|---|---|---|---|
| stage 10 guide | 6 | 4 | 4 | 16.2 | 10.4 | 10.4 |
| stage 13 guide | 4 | 3 | 2 | 11.5 | 8.5 | 5.4 |
| stage 15 guide | 3 | 2 | 1 | 8.1 | 5.0 | 2.7 |
| stage 20 guide | 5 | 4 | 4 | 13.5 | 10.0 | 10.0 |
| stage 22 cousin | 4 | 3 | 3 | 10.0 | 7.3 | 7.3 |
| stage 25 guide | 5 | 5 | 4 | 14.6 | 14.6 | 11.2 |
| stage 32 warden | 6 | 6 | 5 | 16.9 | 16.9 | 14.2 |
| stage 35 cousin | 5 | 3 | 3 | 14.2 | 9.2 | 9.2 |
| stage 36 warden | 5 | 2 | 1 | 13.5 | 6.9 | 3.5 |
| stage 40 archivist | 5 | 4 | 3 | 14.2 | 11.2 | 6.9 |
| stage 43 cousin | 4 | 2 | 1 | 11.5 | 5.8 | 2.3 |
| stage 48 archivist | 4 | 3 | 3 | 12.3 | 8.5 | 8.5 |
| stage 50 guide | 5 | 3 | 3 | 15.8 | 10.8 | 10.8 |
| stage 55 guide | 6 | 6 | 3 | 18.1 | 18.1 | 10.0 |
| stage 56 cousin | 5 | 5 | 4 | 11.5 | 11.5 | 9.6 |
| stage 60 guide | 4 | 3 | 2 | 10.8 | 7.7 | 5.0 |
| stage 63 guide | 4 | 2 | 2 | 10.4 | 5.4 | 5.4 |
| stage 64 cousin | 3 | 3 | 2 | 5.0 | 5.0 | 3.1 |

No conversation is emptied, so every "Talk to X" step still completes.

## Keep list: looks repeated, but do not cut

- **Chapter 1 opening card** (title, "You are Kayla, fifteen...", "Kayla, Tia and everyone you talk to are fictional. The papers you read are real."). The fictional statement is also on the "Kayla and Tia" journal page, but it is the one place a player is told before they start. Keep. (12.3 s, the longest card in the game.)
- **The real wording**: the stone's inscription (kept in the film), Dorinda's whole entry "Dorrinda the midwife being orderd... thot proper to abscond" (10 s at her stone: it is real wording and the heart of chapter 5), the Hakewill and Waddell quotations in the journal.
- **"She was no witch. But she did own people."** (register look). It is also in the Annie journal page, but it is the line that keeps Annie from being let off.
- **Mrs Lindo: "He wrote: no murder, no motive and no evidence."** and "Ask who the story leaves out." These are the thesis of the game.
- **Miss Bryan, "real cruelty did happen on this land" and "Written by the men who held them... It is one side only."** Source honesty about the estate book.
- **Tia, "Dorinda. Celia. Hercules. Archey." and "Say them again."** The emotional close of chapter 5.
- **The final card** (21.5 s). It is a recap, but it is the recap, and the line "You can still enjoy a ghost story" was cut from Miss Bryan instead.

No spoken line carries an unlock. Journal pages unlock from the `journal` field of each step row (steps.js), the `page` field of each look, and the `journal` field of each film. Every cut above leaves those fields alone. No line of dialogue carries a goal trigger: a "Talk to X" step completes when the conversation is opened, and no conversation is emptied (see the table above).

## Bigger options that need a code change (not counted above)

1. **Delete the four note cards as steps.** The cards "told", "mixed", "book" and "names" are the steps 28, 37, 49 and 57 in steps.js. The rows above only name the card text; to remove them, point the rows before them (27, 36, 48, 56) at the next chapter's first step (30, 40, 50, 60). Check that a save made at stage 28, 37, 49 or 57 still loads (engine/story.js restore); if not, keep the rows and make each card one line. If the player never sees the cards the chapter end card then reads "Chapter N is finished!" then "Well done." then the title card, which is plenty.
2. **Retime the films after the caption cuts.** The film "The estate's own book" is 53 s long and would have three captions left (the title, the 208 names, and "Over 90 people died here in fourteen years", about 9 s of speech); its shots could be cut to about 25 to 30 s. "The white monument" (46 s) loses one caption and "Rose Hall at night" (46 s) loses two, which leaves gaps of 6 to 7 s between captions. Film run time for the game is 193 s.
3. **The step 62 pair of looks** ("Who built Rose Hall?" and "Rebellion and freedom", 30.7 s of speech) is the one place where chapter 6, "Legend or record", turns into extra history. Both facts are on journal pages (the house page and "The real horror"). If the owner wants the end of the game shorter, this step could go without losing any journal unlock (the `slavery` page is also unlocked by step 56; `house` by the stair and window looks).
4. **Seven "Talk to Tia" steps** (17, 22, 27, 35, 43, 56, 64) add up to 80 s. Several are mostly recap. They carry her character, so they are kept in the tables above and only thinned.
5. **Engine: the chapter end card says "Well done."** engine/chapter-end.js `nextLines` returns `['Well done.']`, and the recording "Chapter finished. Well done." plays at each of the five chapter ends in this game. "Chapter N is finished!" on its own says it. That change is in the engine, so it is for every game at once, not only this one (about 1 s per chapter end, 5 s in this game, not counted above).
6. **Intro card plus title fade** (5 s per chapter) are voiced in full. The introduction line repeats the title in most chapters ("The shadow show. Now the guide tells the legend the old way: with shadows."). After the cuts above the introductions are the only place left that says each chapter's idea, so they were kept.

## Totals

- First tier: **201.5 s** saved.
- Second tier: **87.7 s** more.
- Both: **289.2 s**.
- Speech now: 15.4 min. After first tier: 12.1 min. After both: 10.6 min.
