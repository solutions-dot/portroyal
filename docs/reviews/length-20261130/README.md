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
| Nanny Town | `nanny.md` | see report | |
| Hurricane Melissa | `melissa.md` | see report | |
| Bog Walk | `bog-walk.md` | see report | |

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
