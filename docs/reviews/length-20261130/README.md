# Length review of the other fifteen games (30 November 2026)

The owner: "check for repetitive lines in cinematic scenes or dialogue that could be cut. Including the end card. It feels too long (in all games)."

Five read-only reviewers went through the spoken and on-screen story text of every game except Tivoli (Tivoli was cut in place: see `docs/games/tivoli.md`, "Shorter"). **Nothing here has been applied.** The games are live, a cut changes what players hear, and some rows carry a required statement or edit a card whose voice clip must be recorded again. Each report lists proposed cuts as file:line, exact text, why it repeats, seconds saved and risk, plus a "keep" list (fictional-character statements, real quoted words, sourced facts).

Seconds are words / 2.6. "Sure" cuts are whole-line deletions that carry no unlock and no required statement (a deleted line only leaves an unused voice clip).

| Game | Report | Sure cuts | With judgement calls |
|---|---|---|---|
| Air Jamaica | `air-jamaica.md` | 150 s | 187 s |
| The Mad Master | `hutchinson.md` | 67 s | 109 s |
| Morant Bay | `morant-bay.md` | 111 s | 154 s |
| Rose Hall | `rose-hall.md` | 202 s | 289 s |
| The Shark Papers | `shark-papers.md` | 73 s | 147 s |
| Xaymaca | `xaymaca.md` | 84 s | 158 s |
| Kendal | `kendal.md` | 216 s | |
| Marcus Garvey | `garvey.md` | 98 s | |
| Port Royal | `port-royal.md` | 63 s | |
| Eventide | `eventide.md` | 109 s | |
| Windrush | `windrush.md` | 61 s | |
| Selassie | `selassie.md` | 60 s | |
| Nanny Town | `nanny.md` | 90 s (80 s of whole-line deletes, 10 s of card edits that need a new clip) | |
| Hurricane Melissa | `melissa.md` | 94 s (all whole-line deletes) | |
| Bog Walk | `bog-walk.md` | 46 s (one card edit needs a new clip) | |

## Patterns that repeat across games (the ones worth deciding once, in the engine)

- **"Well done." on the end card** (`engine/chapter-end.js` `nextLines`): one edit drops it in every game, about 1 s a chapter. The card is a silent bell already.
- **Lines that read the goal aloud** ("Say hello", "Go up to your Mum", "Look her over yourself"): Air Jamaica, Garvey, Morant Bay. The goal is on screen.
- **A talk that retells the film just watched** (Morant Bay, Shark Papers, Xaymaca, Hutchinson).
- **A film that opens with a date or place caption the place line, title and goal already show** (Morant Bay, eight of twelve films).
- **Chapter-end note cards that repeat the next chapter's title card** (Rose Hall, Windrush's bridge cards).
- **Film running time is longer than its captions**: cutting a caption does not shorten a film unless its shots are retimed (a camera decision).

## Things the reviewers found that are not about length

- Kendal: Andre's whole conversation may play twice (steps 70 and 73): confirm with a playthrough.
- Garvey: the end card says his words here are fictional, but three older journal pages still say he has no words (against the 29 November rule).
- Windrush: the "years keep moving" card is a warning card with a Read option (against the 27 November no-warning-card rule).
- Port Royal: dead text that is never played (Ned lines 5 to 8, the first gunner block).
- Selassie: `CARDS.waiting` is never shown.
- Nanny Town: `SAY.n7` ("soldiers stand in an empty town") presents one of the contested 1734 accounts as fact.
- Bog Walk: row 17 removes "The words in this chapter are gentle. Nobody is shown hurt.", which works as a warning card (owner rule 4); the game doc wrote it on purpose, so the owner should decide.
- Melissa: the storm-night and Kingston captions have no recordings, so cutting them only saves screen time, and only if the matching `wait()` in `stormRun` goes too. The Ready Plan card (28 s read aloud) is the biggest single cut left, and the only place the five steps are spoken.
- Cutting "You can read your journey in the Journal." saves nothing: `engine/recap.js` adds it back from a shared clip.

## Applied (30 November 2026)

The owner asked for the sure cuts and the biggest wins in every game. They are applied as whole-line deletions (nothing reworded); each game's log is `<game>-applied.md` here. Totals: Air Jamaica 150 s, Hutchinson 67, Morant Bay 111, Rose Hall 172, Shark Papers 73, Xaymaca 84, Kendal 140, Garvey 95, Port Royal 39, Eventide 104, Windrush 56, Selassie 31, Nanny Town 77, Melissa 94, Bog Walk 42 (about 22 minutes of speech and over 300 fewer taps in all). Skipped, for the owner to decide: every card edit (a card is one voice clip, so it needs re-recording), film timing and waits, the judgement rows, Rose Hall's quoted-wording rows (29 s), Bog Walk row 17 and Melissa's Ready Plan card. Voice clips for deleted lines stay in place, unused.

Playthroughs (`?auto=1`) reach their done marker in every game except Air Jamaica as committed on the stacked base (see below); Air Jamaica's cuts were checked with that bug patched out for one run.

## Round 2 (30 November 2026): the rest, with new clips

The owner said to do the skipped items too and to re-record where needed. Applied, by the same method (each game's log has a "Round 2" section with exact old and new text):

- **Card edits** (whole paragraphs deleted; 24 cards) and **Nanny's `SAY.n7`** ("Far below, soldiers stand in the town.", no longer presenting one contested 1734 account as fact) now have new narrator clips (voice `06d22dff...`, the emotion and speed the old clip used, balanced to -19 LUFS, keys taken from the old keys so punctuation matches): Eventide 1, Windrush 1, Selassie 6, Kendal 2, Port Royal 5, Air Jamaica 1, The Mad Master 2, Morant Bay 1, Xaymaca 1, Nanny Town 3, Melissa 1 (the Ready Plan, about 19 s shorter, the five steps spoken once), Bog Walk 1. The old clips stay in `voices/`, unused.
- **Judgement rows**: Air Jamaica 14 of 14, The Mad Master 12 of 13, Morant Bay 14 of 16, Rose Hall 21, Shark Papers 19 of 21, Xaymaca 22. **Rose Hall's 8 quotation rows** are cut (each wording is still read or shown elsewhere: checked in the source). Bog Walk's "gentle words" sentence is cut.
- **Films retimed** where the timing was plain data: Air Jamaica reveal 10 to 9 s; Hutchinson opening, towers, search, morning; Morant Bay dry, walk, home, dawn; Rose Hall legend, arrive, aisle, pages (53 to 19 s); Shark Papers dawn and verdict; Xaymaca arrival and leave; Melissa's 1951 and 1988 storm nights about 4.4 s shorter; Bog Walk's second intro card and tram ride about 4 s each; Kendal's ride captions and the chapter 3 arrival wait (18 to 10 s). Films driven by their own clock constants were left (Air Jamaica take-off, landing; Hutchinson warrant; Morant Bay warrant, riot, burning, soldiers, today; Shark Papers catch and alongside; Xaymaca moon and depart; Windrush and Selassie's long films). Rose Hall's scores are still the old lengths (they stop at the film's end); `tools/audio/make-score.py` would remake them.
- **Kendal**: Andre's conversation no longer plays twice (step 70 now needs only Miss Joy), and the two brake looks have no empty caption.
- **Windrush**: "The years keep moving" is a plain bridge card (no warning paragraph, no Read option that jumped to stage 80); `tools/windrush/browser-smoke.mjs` updated to click Continue.
- **Selassie**: the unused `CARDS.waiting` is gone.
- **For the owner**: Garvey's end card and three journal pages still say Marcus Garvey has no words; proposed corrected wording is in `garvey-applied.md` (not applied). Shark Papers: Ben now opens "I load them. A man says he owns me." (restore the two greeting lines if it feels abrupt). Xaymaca and Shark Papers quizzes are shorter (2 and 3 questions) so no unrecorded question plays. Skipped on purpose: the Shark Papers verdict caption "His name is not known" (a statement the game doc records), Hutchinson TALK 30 and Morant Bay TALK 59 (the next line needs them).
