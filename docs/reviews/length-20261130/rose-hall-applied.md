# The White Witch of Rose Hall: length cuts applied, 30 November 2026

Applied from `rose-hall.md` (the first tier, "sure" rows, and the owner's "biggest win" for this game, the four chapter-end note cards). Only whole lines were deleted. Nothing was reworded. Files touched: `games/rose-hall/src/content.js` and `games/rose-hall/src/steps.js`. No engine, voice or index file was touched.

## Result

- First-tier rows in the report: 56. Applied: 48. Skipped: 8 (all hold real quoted wording, see below).
- Seconds saved, adding the per-row figures of the applied rows: **172.4 s** (2.9 min). The report's own total for all 56 rows was 201.5 s; the 8 skipped rows are 29.2 s of that.
- The four chapter-end note cards (44.2 s of the 172.4 s) are gone from play.
- Film run time is unchanged: the films keep their length, only some captions were deleted.

## How the cuts were done

- Talk lines: the whole `L(...)` entry was removed. Every conversation keeps at least 2 lines.
- Look lines: a "line 1" in the report is the `say` text; it was removed as the whole `say` key (the engine reads `lk.say || []`, so no look needs one). Other look lines were removed from `lines`.
- Film captions: the `[t, "text"]` entry was removed. The film still runs its full `duration`.
- The four note cards ("The story is told", "Two women, one story", "The book with the names", "Two hundred and eight"): the step before each now points straight at the next chapter (step 27 now goes to 30, 36 to 40, 48 to 50, 56 to 60). The note rows 28, 37, 49 and 57 and the `CARDS` entries are left in place on purpose, so a saved game that sits on one of those steps still loads and still shows its card.
- Unlocks and journal flags were not touched. None of the removed lines carried one. Steps 27, 36, 48 and 56 did not change their `journal` fields (step 56 still unlocks "slavery"), and the note rows had none.

### Applied rows (48)

| where | exact text deleted | secs |
|---|---|---|
| games/rose-hall/src/content.js:29 (talk 10 guide line 1) | Miss Bryan: Welcome to Rose Hall. Mind the candle. | 2.7 |
| games/rose-hall/src/content.js:29 (talk 10 guide line 2) | Miss Bryan: Tonight you hear the story they tell here. | 3.1 |
| games/rose-hall/src/content.js:30 (talk 13 guide line 1) | Miss Bryan: This is the eating-room, left of the hall. | 3.1 |
| games/rose-hall/src/content.js:31 (talk 15 guide line 1) | Miss Bryan: The drawing-room, on the right of the hall. | 3.1 |
| games/rose-hall/src/steps.js:74 (look portraits line 2) | Three tall paintings of men. The guide says: her three husbands. | 4.2 |
| games/rose-hall/src/content.js:110 (film arrive caption 4 (t=20)) | The house looks north, over the sea. | 2.7 |
| games/rose-hall/src/content.js:110 (film arrive caption 6 (t=33.5)) | It was restored, and finished in 1971. | 2.7 |
| games/rose-hall/src/steps.js:73 (look coffee line 3) | Poison, arsenic and boiling oil are told only on modern tours. | 4.2 |
| games/rose-hall/src/content.js:34 (talk 20 guide line 1) | Miss Bryan: Now the old way to tell it. With shadows. | 3.5 |
| games/rose-hall/src/content.js:35 (talk 22 cousin line 2) | You: They are only shapes on a wall. | 2.7 |
| games/rose-hall/src/steps.js:77 (look snuff line 2) | You pinch out the candles one by one. | 3.1 |
| games/rose-hall/src/steps.js:77 (look snuff line 3) | Only the candle by the bare wall still burns. | 3.5 |
| games/rose-hall/src/steps.js:76 (look mirror line 3) | That is told only on modern tours. | 2.7 |
| games/rose-hall/src/steps.js:76 (look mirror line 4) | No old paper speaks of a face in a mirror. | 3.8 |
| games/rose-hall/src/content.js:120 (film aisle caption 3 (t=12.5)) | The 1868 pamphlet points to a white monument here. | 3.5 |
| games/rose-hall/src/steps.js:79 (look husbands line 4) | The monument was made by John Bacon in 1794. | 3.5 |
| games/rose-hall/src/content.js:40 (talk 35 cousin line 1) | Tia: Four husbands, and her stone praises her! | 2.7 |
| games/rose-hall/src/content.js:40 (talk 35 cousin line 5) | Tia: Then we need Annie's own papers. | 2.3 |
| games/rose-hall/src/content.js:41 (talk 36 warden line 1) | Sister Reid: Did the stone answer you? | 1.9 |
| games/rose-hall/src/content.js:41 (talk 36 warden line 2) | You: It belongs to a different woman. | 2.3 |
| games/rose-hall/src/content.js:41 (talk 36 warden line 4) | Sister Reid: No tombstone of hers has survived. | 2.3 |
| games/rose-hall/src/content.js:87 and games/rose-hall/src/steps.js:38 (card mixed) | Two women, one story: Rosa Palmer: four husbands, died 1790, praised on her stone. / Annie Palmer: born 1802. What do her own papers say? (whole note card dropped from the story, see below) | 9.2 |
| games/rose-hall/src/content.js:86 and games/rose-hall/src/steps.js:29 (card told) | The story is told: That is the legend: three husbands, a cruel mistress, a ghost. / Now check it. The pamphlet of 1868 points to a church in Montego Bay. (whole note card dropped from the story, see below) | 11.2 |
| games/rose-hall/src/content.js:43 (talk 40 archivist line 2) | Mrs Lindo: Born 1802. Married John Rose Palmer in 1820. | 3.1 |
| games/rose-hall/src/content.js:44 (talk 43 cousin line 1) | Tia: One husband. He died in 1827. Then she sold up. | 3.8 |
| games/rose-hall/src/content.js:44 (talk 43 cousin line 2) | You: And she lived until 1846. | 1.9 |
| games/rose-hall/src/steps.js:82 (look deed line 1) | A deed, signed in 1830. | 1.9 |
| games/rose-hall/src/steps.js:83 (look burial line 1) | The burial book of Montego Bay. | 2.3 |
| games/rose-hall/src/steps.js:83 (look burial line 4) | No tombstone of hers has survived. | 2.3 |
| games/rose-hall/src/steps.js:85 (look pamphlet line 1) | A thin pamphlet. Here the tale begins. | 2.7 |
| games/rose-hall/src/steps.js:86 (look novel line 1) | A novel. Its cover says White Witch. | 2.7 |
| games/rose-hall/src/content.js:130 (film pages caption 8 (t=38.3)) | Hercules ran away at least 26 times. Doshy, 16. | 3.5 |
| games/rose-hall/src/content.js:130 (film pages caption 10 (t=47.2)) | No Takoo. No Millicent. The book names all 208. | 3.5 |
| games/rose-hall/src/content.js:46 (talk 48 archivist line 4) | Mrs Lindo: Go back to Rose Hall by day. Read their names. | 3.8 |
| games/rose-hall/src/content.js:91 and games/rose-hall/src/steps.js:49 (card book) | The book with the names: The papers say Annie Palmer was no murderer. / But the estate's own book names 208 people held in slavery. / Go back to Rose Hall by day, and meet them on the page. (whole note card dropped from the story, see below) | 14.2 |
| games/rose-hall/src/content.js:48 (talk 50 guide line 1) | Miss Bryan: You came back. In daylight, too. | 2.3 |
| games/rose-hall/src/content.js:48 (talk 50 guide line 4) | Miss Bryan: The estate book names everyone held here. | 2.7 |
| games/rose-hall/src/steps.js:90 (look dorinda line 1) | You lay a flower by her name. | 2.7 |
| games/rose-hall/src/steps.js:91 (look cecelia line 1) | You lay a flower by their names. | 2.7 |
| games/rose-hall/src/steps.js:91 (look cecelia line 4) | The book gives each of them only a few words. | 3.8 |
| games/rose-hall/src/steps.js:92 (look heads line 1) | You lay a flower by their names. | 2.7 |
| games/rose-hall/src/steps.js:93 (look runaways line 1) | You lay a flower by their names. | 2.7 |
| games/rose-hall/src/steps.js:94 (look archey line 1) | You lay a flower by his name. | 2.7 |
| games/rose-hall/src/content.js:92 and games/rose-hall/src/steps.js:58 (card names) | Two hundred and eight: You have read ten names. There are 198 more. / One last stop on the tour. Then you decide: legend or record? (whole note card dropped from the story, see below) | 9.6 |
| games/rose-hall/src/content.js:52 (talk 60 guide line 1) | Miss Bryan: One last stop. The tour always ends here. | 3.1 |
| games/rose-hall/src/steps.js:95 (look tomb line 2) | The tour calls this Annie Palmer's tomb. | 2.7 |
| games/rose-hall/src/content.js:53 (talk 63 guide line 3) | Miss Bryan: You can still enjoy a ghost story. | 2.7 |
| games/rose-hall/src/content.js:53 (talk 63 guide line 4) | Miss Bryan: Just know which part is which. | 2.3 |

### Skipped first-tier rows (8)

| where | exact text | secs |
|---|---|---|
| games/rose-hall/src/steps.js:75 (look window line 4) | In 1830 a preacher found it empty, “save by rats, bats, and owls”. | 5.0 |
| games/rose-hall/src/steps.js:78 (look monument line 2) | “Near this place are deposited the Remains of Mrs Rosa Palmer, who died on the first day of May 1790.” | 7.7 |
| games/rose-hall/src/steps.js:78 (look monument line 3) | “Her manners were open, cheerful and agreeable.” | 2.7 |
| games/rose-hall/src/content.js:130 (film pages caption 3 (t=12.3)) | Celia: “Grasscutter”. The book says “weakly”. | 2.3 |
| games/rose-hall/src/content.js:130 (film pages caption 4 (t=16.3)) | Dorinda: “Hospital Attendant and Midwife”. | 1.9 |
| games/rose-hall/src/content.js:130 (film pages caption 5 (t=21)) | George Stennet: “Head Driver”. Aaron: “Head Penkeeper”. | 2.7 |
| games/rose-hall/src/content.js:130 (film pages caption 6 (t=26.5)) | 21 April 1830. Dorinda “thot proper to abscond”. She ran. | 3.8 |
| games/rose-hall/src/content.js:130 (film pages caption 7 (t=33)) | Archey: “sent to Falmouth Workhouse for punishment”, 1823. | 3.1 |

## Skipped, and why

The eight skipped rows delete a direct quotation of real source wording (the church inscription, Waddell's words, and the estate book's own entries, including Dorinda's). The report found each one repeated elsewhere, so nothing real would be lost, but the owner's rule was to leave real quoted words alone. The owner can approve them in one go for another 29.2 s: say "cut the repeated real quotations in Rose Hall". The words stay in the game either way (the film reads the inscription; chapter 5 reads the book entries at the stones; the journal has Waddell).

## Checks

- Build: `node tools/build.mjs rose-hall --dev` built without errors.
- `npm test`: 359 pass, 0 fail. Content lint: 0 findings for rose-hall.
- Scripted playthrough, `?auto=1` (Chromium, software GL, 167 s): reached `AUTO END 66`, no page errors, no console errors, `FLOW 0`, every layout and ambient check 0. The log shows the chapter jumps working with the cards gone: 27 to 31 (the church film), 36 to 40, 48 to 50, 56 to 60, and the quiz and the final card played. The engine's "Chapter N is finished!" card and the next chapter's title card come from the same `advance()` path as before; the autoplayer pressed through them to reach the next chapter. The run is a skip-through (the autoplayer skips film and look animations), so I did not hear the voice or watch the cards by eye. A by-ear check of one chapter end is worth doing.

## Notes for the owner

- Unused voice clips are left in `voice-lines.json` and the audio folder; a later sweep can drop them.
- With the note cards gone, the line that sends the player on between chapters is the next chapter's introduction. After the Annie papers chapter the player is no longer told "Go back to Rose Hall by day" by Mrs Lindo or the card; the chapter 5 introduction says "Back at Rose Hall, in daylight. The book had names in it."
- The mirror look now has one line left. It reads "Some guides say her face shows in a mirror at night." The point that no old paper says it is made by Miss Bryan in the talk before it and by the journal page "How a ghost story is told".

---

## Round 2 (30 November 2026): the rest of the report

The owner said to do the rest and that new voice clips will be recorded where needed. Applied here: the second-tier rows, the 8 quotation rows round 1 skipped, and film retiming where the film is plain data or every clock constant could be shifted. Files touched: `games/rose-hall/src/content.js`, `games/rose-hall/src/steps.js` and `games/rose-hall/src/places.js` (only the clock constants of the films that were retimed). Whole lines or captions were deleted; nothing was reworded. No card was changed, so **no card clip needs recording** for this game. No engine, voice or index file was touched.

### 1. The 8 quotation rows (confirmed in the source before cutting)

| row | where the same wording is still shown or read | cut |
|---|---|---|
| Rosa Palmer inscription, look `monument` lines 2 and 3 | The film "The white monument" reads it in three captions (t=25.5, 31.5, 36.5: "Near this place are deposited the Remains of Mrs Rosa Palmer,", "who died on the first day of May 1790.", "Her manners were open, cheerful and agreeable."), and the journal page "Rosa Palmer" (deeper) carries it whole. | yes |
| Waddell "rats, bats, and owls", look `window` line 4 | Journal page "Rose Hall Great House" (deeper): "In August 1830 Hope Waddell preached in the house, “unoccupied, save by rats, bats, and owls”." The film "Rose Hall at night" says it stood empty by 1830. | yes |
| film `pages` captions 3 to 7 (t=12.3, 16.3, 21, 26.5, 33) | Chapter 5 looks: `celia` ("Grasscutter", "weakly"), `dorinda` ("Hospital Attendant and Midwife", "thot proper to abscond", 21 April 1830), `heads` ("Head Driver", "Head Penkeeper"), `archey` ("sent to Falmouth Workhouse for punishment", 1823). Each is read aloud at its stone. | yes |

Nothing had to be kept. 29.2 s.

Exact text deleted:

- steps.js `monument` lines: “Near this place are deposited the Remains of Mrs Rosa Palmer, who died on the first day of May 1790.” (7.7 s) and “Her manners were open, cheerful and agreeable.” (2.7 s). The look now opens on "Rosa Palmer was the first lady of Rose Hall. Her stone praises her."
- steps.js `window` lines: `"In 1830 a preacher found it empty, " + Q("save by rats, bats, and owls") + "."` (5.0 s)
- content.js film `pages` captions: `[12.3, "Celia: “Grasscutter”. The book says “weakly”.", "pages-11"]` (2.3), `[16.3, "Dorinda: “Hospital Attendant and Midwife”.", "pages-16"]` (1.9), `[21, "George Stennet: “Head Driver”. Aaron: “Head Penkeeper”."]` (2.7), `[26.5, "21 April 1830. Dorinda “thot proper to abscond”. She ran."]` (3.8), `[33, "Archey: “sent to Falmouth Workhouse for punishment”, 1823.", "pages-32"]` (3.1)

### 2. Second-tier rows applied (21 rows, 64.6 s)

| where | exact text deleted | secs |
|---|---|---|
| content.js talk 13 guide line 4 | Miss Bryan: Look at the cup, and read the card. | 3.1 |
| content.js talk 15 guide line 3 | Miss Bryan: Hold the candle up. Look closely. | 2.3 |
| content.js talk 25 guide line 1 | Miss Bryan: That is the legend, as the tour tells it. | 3.5 |
| steps.js look `bedroom` line 4 | Like the “dungeon”, it belongs to the tour, not the record. | 4.2 |
| content.js film `legend` caption 6 (t=41) | LEGEND. Who says? Nobody wrote it down at the time. | 3.8 |
| content.js film `aisle` caption 2 (t=6.5) | White limestone, cut in neat blocks. | 2.3 |
| content.js talk 32 warden line 6 | Sister Reid: Read the stone and judge for yourself. | 2.7 |
| content.js talk 36 warden line 3 | Sister Reid: Annie was buried in Montego Bay, in July 1846. | 3.5 |
| content.js talk 40 archivist line 5 | Mrs Lindo: Four papers are on the long table. Read them in order. | 4.2 |
| content.js talk 43 cousin line 4 | You: Two books on the other table. Let us see. | 3.5 |
| content.js talk 55 guide line 1 | Miss Bryan: Now you have met some of them. | 2.7 |
| content.js talk 55 guide line 5 | You: Running away twenty-six times says a lot, though. | 3.1 |
| content.js talk 55 guide line 6 | Miss Bryan: It does. Hercules never stopped trying. | 2.3 |
| content.js talk 56 cousin line 1 | Tia: So there is no witch. | 1.9 |
| content.js talk 60 guide line 4 | Miss Bryan: Read the card, then decide for yourself. | 2.7 |
| content.js talk 64 cousin line 2 | Tia: Legend or record? Answer fast. | 1.9 |
| steps.js look `tomb` line 3 | She was buried in Montego Bay churchyard on 9 July 1846. | 4.2 |
| steps.js look `names` line 1 (the `say` key) | Miss Bryan points to the names. | 2.3 |
| steps.js look `clothes` line 1 (the `say` key) | Miss Bryan points to the card. | 2.3 |
| steps.js look `tomb` line 1 (the `say` key) | Miss Bryan points to the tomb. | 2.3 |
| steps.js look `built` line 1 (the `say` key) | Miss Bryan points from the card to the house. | 3.5 |
| steps.js look `freedom` line 1 (the `say` key) | Miss Bryan points to the card. | 2.3 |

Conversations after the cuts (none is empty): stage 13 has 2 lines, 15 has 1, 25 has 4, 32 has 5, 36 has 1, 40 has 3, 43 has 1, 55 has 3, 56 has 4, 60 has 2, 64 has 2. The looks `tomb` and `monument` keep their card (the tomb look has one line, "No tombstone of hers has survived. Nobody knows when this tomb was built.").

### 3. Second-tier rows skipped (3 rows, 23.1 s): quiz 4, 5 and 7

The engine plays only the first four quiz questions (`QUIZ_MAX = 4`, `engine/quiz.js` `trimQuiz`). Questions 5 and 7 are never played, so cutting them saves nothing. Cutting question 4 (the Rosa Palmer monument) would only swap in question 6 (the 208 names) and so save about 1 s, and it would need new clips for the swapped-in question and its replies. Not worth a re-recording. The quiz is unchanged. If the owner wants a shorter quiz, lower the number of questions in the engine, for every game.

### 4. Films retimed (shots, captions, sound cues, lens keys and the place's own clock constants moved together)

The three films below were checked by `?shot=film&key=<film>&at=<seconds>` at the moments named; the page had no errors. Moved captions keep their old voice clip by naming it as the third field (the `retime-captions.mjs` convention), so **no clip needs recording**.

| film | old | new | what moved |
|---|---|---|---|
| `legend` (The shadow show) | 48 s | **42 s** | Caption (t=41) cut. Last two shots 36 and 48 became 34 and 42; lens keys the same. In `places.js` the tall shadow (the last one, at t 33 to 47.5) now fades 38.5 to 41 (was 45 to 47.5) and walks across during 34 to 39 (was 39 to 45). The other shadows (t 1 to 31) are unchanged. |
| `arrive` (Rose Hall at night) | 46 s | **38 s** | Captions: 26.5 to 21 (clip `arrive-26_5`), 40 to 32 (clip `arrive-40`); 0, 6.5, 13 unchanged. Shots 0, 9, 18, 27, 36, 46 became 0, 7.5, 15, 22.5, 30, 38. Lens keys 0, 18, 36, 46 became 0, 15, 30, 38. Sounds: begin 1, owl 4, steps 12 to 10, steps 19 to 16, owl 24 to 20, steps 30 to 25, sad 41 to 34. The place has no clock constants (night switch only). |
| `aisle` (The white monument) | 46 s | **39 s** | Caption (t=6.5) cut, and round 1 had cut t=12.5. Captions: 19 to 11 (clip `aisle-19`), 25.5 to 17.5, 31.5 to 23.5, 36.5 to 28.5, 41.5 to 33.5 (clips `aisle-25_5`, `aisle-31_5`, `aisle-36_5`, `aisle-41_5`). Shots 0, 10, 19, 25, 33, 40, 46 became 0, 6, 11, 17, 25, 32, 39; lens keys 0, 19, 25, 33, 40, 46 became 0, 11, 17, 25, 32, 39. Sounds: door 0.5, steps 3, 6, 9, bell 13, sad 29. In `places.js` the monument lamp glow now starts at t 10 and ramps over 3 s (was 18 and 3 s). |
| `pages` (The estate's own book) | 53 s | **19 s** | Captions 3 to 7 cut (see 1), and round 1 had cut t=38.3 and t=47.2. Left: t=0, t=5.5, and "Over 90 people died here in fourteen years." moved from 43.5 to 13.5 (clip `pages-42`). Shots 0, 8, 18, 30, 42, 51 became 0, 3, 6.5, 10.5, 15, 18.5; lens keys 0, 8, 18, 42, 51 became 0, 3, 6.5, 15, 18.5. Sounds: begin 0.5, leaf 3, 7, 11, 15, sad 15.5. In `places.js` the four page turns (`TURNS`) moved from 14.5, 24.5, 35, 44 to 3.5, 7.5, 11.5, 15.5. |

Film picture time is **55 s shorter in all** (legend 6, arrive 8, aisle 7, pages 34). The caption clips keep 0.6 s of breath after each other as before; the narrator clips are 3 to 6.6 s long and the closest caption gap is 4.9 s, so nothing waits on speech.

Not done to the score: `scores/score-<film>.mp3` for these four films are still the old lengths and now stop where the film ends. `python3 tools/audio/make-score.py rose-hall legend arrive aisle pages` makes them again at the new lengths (it was not run: it writes under `site/`).

### 5. Checks

- Build: `node tools/build.mjs rose-hall --dev` built without errors.
- `npm test`: 358 pass, 1 fail. The one failure is `nanny: every character line has a recording` (a Nanny Town line, `SAY.n7`), from another game being edited in the same tree; Rose Hall's own line check passes and its content lint has 0 findings.
- Scripted playthrough, `?auto=1` (Chromium, software GL, 64 s): reached `AUTO END 66`, no page errors, no console errors, `FLOW 0`, no STALL. The autoplayer skips film and look animations, so the retimed films were looked at by `?shot=film` poses (aisle at 14 s, legend at 40 s, pages at 12 s) and not played in real time or heard.

### 6. Notes for the owner

- Talk 15 (Miss Bryan in the drawing-room), 36 (Sister Reid) and 43 (Tia) are now one line each. Talk 13 now ends on the player's question "Is that written down anywhere?", and the coffee look that follows answers it. Read them once in the game.
- The monument look no longer reads the inscription aloud; the film just before it does. The look's card is still there, and the inscription is on the journal's Rosa Palmer page.
- The film "The estate's own book" now has three captions and runs 19 s. Chapter 5 reads each entry at its stone.
