# Star Ariel: hand-off

Start here if you pick up this game. The game record is `docs/games/star-ariel.md`; the research record is `notes/record.md` (every fact tagged READ or SEARCH ONLY); the sources are in `sources.md`; the script is `script.md`; the people are in `people.md`.

Built overnight on 9 December 2026, from the Golden Table kit, while the owner slept. The owner's one standing instruction was: **do everything else but voice the characters.** So there is **no voice recording of any kind** in this game yet.

## Where things are

| File | What it holds |
|---|---|
| `games/star-ariel/src/content.js` | Chapters, names, every talk, the four real radio quotes (`SIGNALS`), journal pages, sources, cards, the quiz, the sort, the four films (captions, camera shots, sounds). |
| `games/star-ariel/src/steps.js` | The story steps, the carry tasks (flowers) and the close-up looks (engine, board, log, chart, overdue, sky, key, receiver, area, report, out). |
| `games/star-ariel/src/places.js` | The four built places (apron, office, seawall) and the film-only places (sky, sea), with their films and look animations. |
| `games/star-ariel/src/tudor.js` | The general Avro Tudor IVB model (a stand-in, not G-AGRE). |
| `games/star-ariel/src/props.js` | Flowers, the written pages, the log book, the tables. |
| `games/star-ariel/src/cast.js` | Which borrowed Kendal 1957 body each person wears, hats and colours. |
| `games/star-ariel/src/table.js`, `period-props.js`, `doors.js`, `world.js` | Kit files carried over from Golden Table. `table.js` still holds Golden Table's gold-table code that this game does not use; remove it when convenient. |
| `tools/audio/star-ariel-cast.mjs` | The voice cast list (see "Voices"). |

## Build and check

```bash
node tools/build.mjs star-ariel --dev
python3 -m http.server 8765
node tools/review/run-test.mjs star-ariel audit,held,layout,cloth,walkers,skin
```

A picture of any moment: `?shot=<step>`, `?shot=film&key=<morning|flight|search|end>&at=<seconds>`, `?shot=look&key=<look>`. The autoplayer: `?auto=1`.

## Voices (left for the owner)

Nothing has been recorded. `tools/audio/star-ariel-cast.mjs --list` prints every line and who says it (69 character lines, 48 narrator lines, 24 film captions). It has a **proposed** voice map taken from the saved Cartesia voices other games use:

| Person | Proposed voice | Why |
|---|---|---|
| Mum | "Mom" (as Miss Pearl) | Warm, a little tired. |
| Dad | "Male generic" | Steady. |
| Mr Sinclair | "Jr cat" | A calm, polite officer. |
| Mr Lawson | "Male generic", slower | Quiet and careful, a listening man. |
| Tanya | "Amira (young teenage girl)" | A modern teenager. |
| Narrator | "Narrator" | Plain and level. The two radio messages are read by the Narrator, flat, never dramatic. |

Daphne ("You") is silent. When the owner agrees the cast: confirm or change the map, run `node tools/audio/star-ariel-cast.mjs --write`, then record, balance (`tools/audio/balance-dir.mjs`, -19 LUFS) and index as for any other game (`docs/AUDIO.md`). Every line already goes through `createStoryVoice`, so only clips are missing. The intro `site/star-ariel-intro.mp3` named in `site/index.html` does not exist yet, and the menu card has no trailer. `tests/controls.mjs` skips the "intro recording exists" check for `star-ariel` only (a one-name list, with a comment): **remove the name from that list when the intro is recorded.**

## Open work

- **The full official report has not been read, but Flight, 29 December 1949, p. 617, a printed summary of it, has** (read on archive.org; the game's "The report" journal page is attributed to it; see `notes/report.md` top). Kew has no file named Star Ariel. The 2 hours 28 minutes, "strange" and static lines are still Wikipedia's. Clock times are unresolved (see "Clocks" in `docs/games/star-ariel.md`). (Earlier:  about 25 sources tried, the report was not found online; what exists and where to look next is in `docs/games/star-ariel/notes/report.md`: Times Digital Archive 21 December 1949 p. 4, Flight 29 December 1949, Kew AVIA 5 and BT 217, Ottaway "Fly With the Stars"). All "the report found" lines come from Wikipedia's account. Read the report at source first (it is Report by Vernon Brown, Air Commodore, HMSO, 1949; its old web address is parked, so look in the National Archives, the Royal Aeronautical Society library or a BSAA historian) and fix `SOURCES.wiki`, the journal ("report", "silence") and the talks.
- **No Jamaican press has been read** (9 December 2026: the Gleaner archive is paid and was not reachable; see `notes/kingston-1949.md` for the day-pass route and the Papers Past headlines to open by hand). Find the Gleaner for 18 to 25 January 1949 and say how Kingston heard.
- **No passenger list**, and none is wanted. Keep it that way.
- **The Aunt Cora question** (owner's decision): see rule 2 in `docs/games/star-ariel.md`.
- **Stand-ins** (listed in `docs/games/star-ariel.md`): Palisadoes terminal (probably grander than the real 1949 field: the one late-1940s aerial photo shows no large terminal or tower), radio room, 1950s bodies for 1949. The Tudor's livery now follows a colour photograph of the sister ship Star Leopard (thin dark line, black letters, Union flag on the fin); G-AGRE herself has not been seen. The sea-wall people and Tanya are modern bodies on purpose.
- **A reviewer**: someone who knows BSAA, Tudor IVs or Kingston aviation should read the game before the New tag is lifted.
- **Menu picture and trailer**: the menu card uses `menu/star-ariel.jpg` (a screenshot of the apron); there is no trailer yet.
- Scores for the four films are made with `python3 tools/audio/make-score.py star-ariel` (calm, never a tune).
