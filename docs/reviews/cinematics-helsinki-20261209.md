# Cinematics and cutscenes: redundancy and repetition (Gold in Helsinki, 9 December 2026)

Asked by the owner: "audit cinematics and cutscenes for redundancy and repetition". Scope: Gold in Helsinki, 1952, the game this session built: five films (`school`, `e1948a`, `e1948b`, `e1952`, `home`), eight look close-ups, the chapter cards, and the talks, journal and quiz text they repeat. Other games were not audited.

Method: `node tools/helsinki-1952/cinema-audit.mjs` reads `src/content.js` and the end cards in `src/main.js` and prints facts said in three or more places, near-duplicate sentences (shared runs of four words), film pacing and silent shots, and shots that reuse a camera view. `voice-lines.json` was read to see which repeats are spoken and which are only on screen. Nothing was changed by this audit. 162 text units were compared.

What a player sees and hears in one play: 153 seconds of films, 73 seconds of looks, 69 narration clips. Chapter end cards are a bell and on-screen words, never spoken (`engine/storyvoice.js`); talks by the cast are not voiced yet (owner, 9 December 2026).

**Status (9 December 2026): all ten applied** (commit b44ff570). The six disclaimer lines became on-screen `note` lines (`engine/storyvoice.js`, `docs/ENGINE.md`), the repeated lines in finding 2 to 4 and 8 to 9 were cut or reworded, the 1948 relay and the three overseas looks got their own cameras, the Kingston epilogue lost one silent shot, and each film opens on its own sound. Three narration clips changed and eight old ones were removed.

## Findings, most noticeable first

### 1. The same disclaimer is spoken six times (spoken, high)
Every look ends with a note that its place is "a general picture" (`LOOKS.*.lines`), and the story voice reads `say` and `lines` together (`SV.lookLines`). So the narrator says it for the school ground, the club ground, Illinois, Fresno, Eskilstuna and Kingston, in near-identical words ("This is a general picture of a Midwest track." / "...of a California track." / "The ground in Eskilstuna is a general picture. Its real look is still to be found."). The chapter 1 card already says it aloud once ("The stadiums are general pictures, not copies"), and four journal entries repeat it in text. It is honest (rule 3) but it is the most repeated thing in the game.
**Proposed:** keep the note on screen only (the look's `lines` shown, not read), say it aloud once in chapter 1 as now, and keep it in the journal. Removes 6 clips from the voice list. Needs a small engine option for "show, do not speak" on look notes (`engine/storyvoice.js`, so every game gets it) or moving the notes into the journal only.

### 2. The ending says "four men ran first" four times (spoken twice, high)
- Chapter 6 title card (voiced): "Four men ran first. Children run now."
- Last film shot (voiced): "They run because four men ran first."
- Jada's talk (text, not yet voiced): "We run because of them."
- Chapter 6 end card (text): "Four men ran first. Children run now." (word for word the card in the first bullet).
The closing idea is good, so it should land once. **Proposed:** keep it in the film's last shot (the place it is earned), change the chapter 6 intro to something about the place ("The National Stadium, Kingston, today"), and give the end card a new closing line. Two voiced clips change.

### 3. The relay result is told three times in a row (spoken once, on screen twice, high)
`e1952` shot 5 says "Jamaica 3:03.9. A world record, by a tenth of a second." The chapter 5 end card repeats that sentence exactly, a few seconds later. "A tenth of a second" is also in shot 4 ("a tenth of a second ahead") and the quiz answer repeats 3:03.9. **Proposed:** shot 4 keeps "a tenth ahead" for the baton, shot 5 says the time, and the end card says something new (the four hugging, or what the record meant).

### 4. Chapter 2 says rain and wet cinders six times before the race (spoken twice, medium)
Chapter 2 title card (voiced): "Rain, wet cinders and a very big stadium." Mr Hollis: "Rain again. Good. The cinders hold the spikes." Mr Pryce: "A huge crowd, and rain." and "The track is wet. The cinders are soft today." Wint: "Wet track, long race." The film then opens "Wet cinders and a heavy sky." **Proposed:** keep the film's line and one talk line; the rest give new information instead (what Wint eats, how the lanes are drawn, the time of day).

### 5. The 1948 relay film is the 1948 final film again (visual, medium)
`e1948b` uses the same camera plan as `e1948a` in the same stadium: shot 1 looks at the same target from 1.7 m away, shot 2 stands 2.9 m from shot 2 of the final, shot 3 is 1.5 m from shot 3. Both films run the same runners round the same ring. Together they are 65 seconds of one angle sequence three days apart in the story. **Proposed:** film the relay from different stations (the exchange zone from track level, a high shot from the tunnel mouth) and keep it short, as the story is: the injury and the stop.

### 6. Three looks in a row are the same shot (visual and audio, medium)
Illinois, Fresno and Eskilstuna use the identical eye and target (Eskilstuna 0.4 m lower), the same `wind` sound, and the same 3.2 second timings; chapter 3 is only these three. The places differ but the framing is the same. **Proposed:** a different subject for each: Illinois, the stand and the cinder bend; Fresno, a low shot along the lane lines at the start; Eskilstuna, the timing hut at the finish (the 45.8 record). Each look then adds one image the others do not.

### 7. A film with 17 seconds of silence (pacing, medium)
`home` has three silent shots in a row (17 of its 30 seconds); `school`, `e1948a` and `e1948b` each have one silent shot (5 to 6 seconds). Silence over a lap is a valid choice (the score plays), but three in a row at the end of the game reads as a runner circling a track. **Proposed:** cut the three silent shots to one long shot or give the middle one a caption ("Champs, every March").

### 8. The same facts appear in the film, the journal and the quiz (text, low)
`home` shot 1 is the journal's first line for "Home, and the flag" word for word ("Arthur Wint became a doctor and later Jamaica's High Commissioner in London"). The 1948 gold, 46.2, "pulled a muscle", "3:03.9" and "about 45 seconds" are each in the film, a journal page and a quiz answer. This is the quiz and journal doing their job (rule 20); only the word-for-word film and journal copy is worth changing.

### 9. The end card repeats the "Next" chapter name (screen, low)
Each end card says "Next: London, 1948." above a button already labelled "Chapter 2: London, 1948". **Proposed:** drop the "Next:" line.

### 10. Every film opens on a crowd cheer (audio, low)
`playFilm` gives shot 1 the `cheer` sound in all five films, including the school race and the 1948 relay where Wint is hurt, and the Kingston epilogue. **Proposed:** a per-film sound (`F.open`): crowd for the races, rain and a murmur at Wembley's relay, nothing for the epilogue.

## What is not a problem
- Each chapter is talk, look, film in the same order. That is the game's rhythm, not a repeat, and chapter 3 breaks it on purpose.
- `e1952` has five different stations and four hand-over shots; none repeat a view.
- Journal pages and quiz answers repeat the story by design (rule 20).

## Cost of the proposals
Every change to a voiced line means recording that clip again (narration only: 69 clips today). Proposed edits change about 4 voiced lines (the chapter 6 and chapter 2 title cards, relay shots 4 and 5; the end cards and the talks are not voiced) and remove 6 (finding 1). Camera changes (5, 6, 7, 10) need a look at screenshots and the autoplayer, and change no voiced line except where a silent shot gets a caption. Nothing has been applied.
