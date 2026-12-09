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

## Voices

**Narration is recorded (9 December 2026, owner: "Do the narration voices").** The Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, mono 64 kbps 44.1 kHz, balanced to -19 LUFS with `tools/audio/balance-dir.mjs`) reads:
- the 48 card and look lines (`voice-lines.json`, clips `n-<sha1>.mp3`, speed 0.95, neutral, in `site/voices/` with `index.json`: plain words -> clip),
- the 24 film captions of the four films (`voice-film.json`, clips `narrator-<film>-<second>.mp3`, speed 0.93, neutral),
- the title intro `site/star-ariel-intro.mp3` (title and the two sentences of the intro paragraph, 600 ms between, two-pass loudnorm, 15.1 s, feeling "mysterious"),
- the shared end-screen line (`tools/audio/shared-voice.mjs star-ariel`).

The two radio messages are read by the Narrator, flat, never dramatic. `tools/audio/star-ariel-cast.mjs` turns the printed capitals into speakable words for the voice only (`say()`: "eight forty-one A M hours", "E T A", "M R X", "thirty degrees north"); the screen keeps the printed capitals. A comma is added before "I am changing frequency" so the last message is not read as two sentences. Palisadoes is said "Pal-ih-SAY-dohz" (the shared respelling). Checked by speech-to-text on the radio messages, the report line, the opening lines and the intro: the words match. The speech-to-text hears "Palisadoes" as "Palisados", which says nothing either way about how it sounds; nobody has listened to the clips yet.

Film captions that run past the next one make the film wait (rule 17): `morning` 0.5 s (first caption, 6.0 s long, next at 6) and `flight` at 26 s (8.4 s long) by about half a second each. Nothing is cut off.

**Characters are voiced** (owner, 9 December 2026: "do that"). The cast is chosen from the saved Cartesia voices other games use. `tools/audio/star-ariel-cast.mjs --write` makes `voice-cast.json` (69 lines); each was recorded with `text_to_speech` (mp3, 64 kbps, 44.1 kHz) and fetched with `tools/audio/fetch-lines.mjs star-ariel 0 voice-cast.json`; the clips are balanced to -19 LUFS (`balance-dir.mjs`, "0 to change") and every line has a lip track (`tools/audio/lipsync.mjs star-ariel`, 69 of 69, made from the clip alone because Vosk is not set up here).

| Person | Voice (id starts) | Speed | Why |
|---|---|---|---|
| Mum | `94c16693` (Miss Pearl, Granny Ivy in other games) | 0.86 | Warm, a little tired. |
| Dad | `0a97a9a1` (Mass Clarence, Uncle Aubrey) | 0.91 | Steady. |
| Mr Sinclair | `446ff704` (Mr Dacres, Share clerk) | 0.92 | A calm, polite officer. |
| Mr Lawson | `e10a81c4` (Mr Hines in Air Jamaica) | 0.86 | An older, quiet, careful listening man. He was first given Dad's voice; the two share the radio-room scene, so he now has his own. |
| Tanya | `dad7a35f` (Shanice, Kayla, Tia) | 0.96 | A modern teenager. |

Daphne ("You") is silent. The check was: every clip's length was compared with its text, and four clips at the ends of the batches (12, 13, 60, 68) were transcribed and matched their lines. **Nobody has listened to all 69**: a listen from the owner is still to do, above all for Mr Lawson's new voice and for how Tanya sounds beside Mum. `tests/voice-coverage.mjs` no longer exempts Star Ariel. To re-record a line: edit it, run `--write`, record the new line, fetch it and balance again.

## Open work

- **The full official report has not been read, but Flight, 29 December 1949, p. 617, a printed summary of it, has** (read on archive.org; the game's "The report" journal page is attributed to it; see `notes/report.md` top). Kew has no file named Star Ariel. The 2 hours 28 minutes, "strange" and static lines are still Wikipedia's. Clock times are unresolved (see "Clocks" in `docs/games/star-ariel.md`). (Earlier:  about 25 sources tried, the report was not found online; what exists and where to look next is in `docs/games/star-ariel/notes/report.md`: Times Digital Archive 21 December 1949 p. 4, Flight 29 December 1949, Kew AVIA 5 and BT 217, Ottaway "Fly With the Stars"). All "the report found" lines come from Wikipedia's account. Read the report at source first (it is Report by Vernon Brown, Air Commodore, HMSO, 1949; its old web address is parked, so look in the National Archives, the Royal Aeronautical Society library or a BSAA historian) and fix `SOURCES.wiki`, the journal ("report", "silence") and the talks.
- **No Jamaican press has been read** (9 December 2026: the Gleaner archive is paid and was not reachable; see `notes/kingston-1949.md` for the day-pass route and the Papers Past headlines to open by hand). Find the Gleaner for 18 to 25 January 1949 and say how Kingston heard.
- **Second press pass (9 December 2026):** no Gleaner or Kingston-dated text exists in the free archives; the Internet Archive gave Reuters wires, Flight 27 January 1949 and the Colonial Reports (summary in `notes/kingston-1949.md` and `docs/games/star-ariel.md`, "What the press and official papers added"). Flight 27 January settles that 13.37 Greenwich was 09.37 in Bermuda, so the game's 9.42 is Bermuda time. **Open for the owner:** whether "due at ten past two" should read a Kingston clock (about ten past one); it was left as the radio message's own wording and would touch recorded voice lines.
- **No passenger list**, and none is wanted. Keep it that way.
- **The Aunt Cora question** (owner's decision): see rule 2 in `docs/games/star-ariel.md`.
- **Stand-ins** (listed in `docs/games/star-ariel.md`): Palisadoes terminal (probably grander than the real 1949 field: the one late-1940s aerial photo shows no large terminal or tower), radio room, 1950s bodies for 1949. The Tudor's livery now follows a colour photograph of the sister ship Star Leopard (thin dark line, black letters, Union flag on the fin); G-AGRE herself has not been seen. The sea-wall people and Tanya are modern bodies on purpose.
- **A reviewer**: someone who knows BSAA, Tudor IVs or Kingston aviation should read the game before the New tag is lifted.
- **Menu picture and trailer**: the menu card uses `menu/star-ariel.jpg` (a screenshot of the apron); there is no trailer yet.
- Scores for the four films are made with `python3 tools/audio/make-score.py star-ariel` (calm, never a tune).
