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
