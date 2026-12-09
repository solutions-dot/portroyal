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

## Visuals against words audit (9 December 2026)

Every film caption frame (24, at the caption's time plus 1.5 s), every look (11, at 1.5, 4 and 7 s; the key, the receiver and the empty sky also live) and every talk line (59 character lines and the "You" lines, 79 frames, with the real talk camera) was captured at 390 x 800 and looked at. Not looked at: any frame between those moments, a real phone, and the 142 clips by ear (the clip text was checked against the on-screen text by machine: every film caption, every talk line and every cast key matches).

Fixed (visual only, no clip re-recorded):
- **Flight film:** the sea's far edge showed as a slanted slab against the haze. The fog now thickens before the edge (`fog` far 15000 to 5200 in `skyPlace`).
- **Search film:** the caption "ships and aircraft joined" showed one aircraft and no ship. Four ships and three aircraft join from the second caption (stand-ins, see `star-ariel.md`).
- **Chart looks:** "BERMUDA" was cut off at the screen edge on a phone. The view is moved back and across so both Bermuda and Kingston show.
- **Empty-sky look:** it showed ground, a fence post and the parked Tudor and none of "A gull. A far-off plane." It now looks up and has a gull and a far airliner.
- **Key look:** the lever barely moved and the key was small. The tap is bigger and the camera closer. **Receiver look:** the needle was painted on and still; it is a mesh that trembles with the static.
- **Sea look ("quiet"):** the sea at the wall was lumpy. The sea-wall swell is 0.22 (was 0.5).
- **End film:** the last caption sat on the pot of flowers. The camera now rises less.
- **Sea-wall pair:** the two young people no longer chat (their Talk2 and Laugh clips put a 19 mm chest poke and a 5 mm belt fault on the girl's body); they look out to sea.

Open, for the owner (not changed):
- **Order of the log:** the log look (step 21) shows message two ("I am changing frequency to MRX") before Dad says (step 23) "Soon she will change to our own radio" and before the film (step 24) sends it. Suggested: read the log after the film (after step 25), not before. It moves a step and its journal page, so it was left.
- **Words repeated** (found with a three-word repeat finder over all 143 film, look and talk lines, then by reading). Cutting a line means recording the others again, so it waits for a decision:
  - The log messages are heard three times: the log look (step 21), then film captions 12, 19 and 26 word for word.
  - The search film's "They looked for six days" (21 s) and "Aircraft flew more than a million miles" (28 s) come again in Dad's talk (step 46), two steps later. "55,000 square miles" is in the film (14 s) and the area look (step 45).
  - "Found nothing" three times in four steps: film 35 and 41, and Dad's "Not a plank. Not a drop of oil."
  - The silence after message two three times in a row: film 34 "Kingston listens on MRX. Nothing comes.", then Lawson (step 26) "Nothing on M R X. Nothing at all.", then the receiver look (step 42).
  - "Nobody knows" about six times in the last chapter: end film 26, Dad (step 53) twice, "You" and Tanya (step 63 and 66). It reads as a refrain, which may be the intent.
  - "Aunt Cora is flying home today" four times in the first minute: chapter card, film 12, Mum (step 10) and the report line.
  - "Left Bermuda at 8.41" four times: morning film 18, Sinclair (step 15), the log look and end film 5. "Due at ten past two": the board, Sinclair, Mum and the overdue look.
  - Near twins: the empty-sky look "The sky over the sea is wide and empty" and the sea look "The sea is wide and quiet and empty"; the engine look "Four engines" and Dad's "Four engines and a big tail".
- **Log page:** the pencil lines on the page are scribbles, not the words the caption reads.
- **Engine look:** it shows one propeller and the fuselage; the line "two on each wing" is not in the picture.
- **Mum's "flowers are drooping"** (step 30): the flowers are on the bench but not in the talk camera, and they do not droop.
- **Morning film:** the third and fourth frames are partly blocked by a bench and a post, and the fourth shows only a wing end above the fence.

## Open work

- **The full official report has not been found, but Kusche (1975, pp. 173-178) prints long extracts of it, read 9 December 2026, and Flight and a Reuters wire summarise it** (rule 5 in `docs/games/star-ariel.md`; `notes/report.md`). The game now uses Kusche for Kingston's 1.52 PM first inquiry, the BSAA Kingston man's view and the "each thought the other had her" finding, and no longer uses Wikipedia's 2 hours 28 minutes. Mr Lawson's report talk was rewritten and its three lines re-recorded. Still second-hand: 6523 kc/s and the other listening stations (Wikipedia). Next: Oliver Stewart, Danger in the Air (1958, borrow on archive.org with the owner's login, `dangerinair0000oliv`); a library copy of M.C.A.P. 78 (Bodleian, British Library, CAA); retry Common Crawl for the dead PDF.
- **No Jamaican press has been read** (9 December 2026: the Gleaner archive is paid and was not reachable; see `notes/kingston-1949.md` for the day-pass route and the Papers Past headlines to open by hand). Find the Gleaner for 18 to 25 January 1949 and say how Kingston heard.
- **Second press pass (9 December 2026):** no Gleaner or Kingston-dated text exists in the free archives; the Internet Archive gave Reuters wires, Flight 27 January 1949 and the Colonial Reports (summary in `notes/kingston-1949.md` and `docs/games/star-ariel.md`, "What the press and official papers added"). Flight 27 January settles that 13.37 Greenwich was 09.37 in Bermuda, so the game's 9.42 is Bermuda time. **Open for the owner:** whether "due at ten past two" should read a Kingston clock (about ten past one); it was left as the radio message's own wording and would touch recorded voice lines.
- **No passenger list**, and none is wanted. Keep it that way.
- **The Aunt Cora question** (owner's decision): see rule 2 in `docs/games/star-ariel.md`.
- **Stand-ins** (listed in `docs/games/star-ariel.md`): Palisadoes terminal (probably grander than the real 1949 field: the one late-1940s aerial photo shows no large terminal or tower), radio room, 1950s bodies for 1949. The Tudor's livery now follows a colour photograph of the sister ship Star Leopard (thin dark line, black letters, Union flag on the fin); G-AGRE herself has not been seen. The sea-wall people and Tanya are modern bodies on purpose.
- **A reviewer**: someone who knows BSAA, Tudor IVs or Kingston aviation should read the game before the New tag is lifted.
- **Menu picture and trailer**: the menu card uses `menu/star-ariel.jpg` (a screenshot of the apron); there is no trailer yet.
- Scores for the four films are made with `python3 tools/audio/make-score.py star-ariel` (calm, never a tune).
