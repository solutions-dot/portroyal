# Star Ariel, 1949

An all-ages **unsolved mystery** in six short chapters (owner, 9 December 2026: "this is the story you are building, end to end"). On 17 January 1949 the British South American Airways Tudor IVB G-AGRE, "Star Ariel", left Bermuda for Kingston with twenty people aboard and was never seen again. Kingston is where she was meant to land, so the story is told from Kingston, by a fictional girl, Daphne, who waits.

Status: **first playable build, on the menu with a New tag, narrator and all five characters voiced** (owner, 9 December 2026: "do everything else but voice the characters", then "Do the narration voices", then "do that" for the characters). Start with `docs/games/star-ariel/HANDOFF.md` for what is done and what is open. The research record is `docs/games/star-ariel/notes/record.md` and the source list is `docs/games/star-ariel/sources.md`.

## The rules for this game

1. **No crash is ever shown.** Nothing in the record says where or how she was lost, so the game shows no falling, no wreck, no wreckage, no oil, no people in the water. The last picture of her is a small aircraft, high, flying away over the sea.
2. **The twenty people aboard are real and are never named or shown.** The game says "twenty people" (13 passengers and 7 crew, Hansard, 19 January 1949). No passenger is invented, named or described. Daphne's "Aunt Cora" is made up and never seen. She stands for the Kingston families who waited for someone aboard; the journal says so. **Decision for the owner:** the story lets Daphne's family expect Aunt Cora on this flight, which means the game's fictional aunt is, in the story, a passenger. The game never says she is one of the twenty and never counts her. If the owner would rather the family wait for someone who was not aboard at all, only the morning film, the talks with Mum and Dad, and one journal page change.
3. **The two radio messages and the report's finding are quoted as printed.** The wording is in `SIGNALS` in `content.js`. They are in capitals as in the telegram. Nothing else is put in a real person's mouth.
4. **"Unsolved" is the ending.** The report said the cause is unknown. The game lists the ideas people have had later (a heater fire, a bomb claim, the Bermuda Triangle) in one place only, the last chapter, in the mouth of a modern teenager, and says plainly that none of them is proved. It never picks one.
5. **The full report has not been read, but a printed summary of it has.** Flight magazine of 29 December 1949, p. 617 ("Star Ariel" Loss), was read in the Internet Archive's scan (9 December 2026): it gives the Chief Inspector of Accidents' findings that the cause is unknown, that all safety conditions were satisfied, and that there was no weather problem and no evidence of sabotage. The game's report page is attributed to Flight. Everything else "the report found" (the 2 hours 28 minutes, "strange", static and blackouts, "could not be entirely eliminated") is still Wikipedia's account and is labelled so. When the full report is read, change `SOURCES.wiki` and the journal pages "silence", "wait" and "report".

## Story, chapter by chapter

| # | Chapter | Place | What happens |
|---|---|---|---|
| 1 | A Monday at the airport | Palisadoes apron | Daphne, Mum and Dad wait for Aunt Cora. Flowers from the stall. A Tudor parked on the apron (a general picture of the type, unnamed). Mr Sinclair, the airport officer, says Star Ariel left Bermuda at twenty to nine. |
| 2 | The last message | Radio room | Mr Lawson, the radio man, shows the log, the key and the chart. A film follows the flight south. Then the last message, "changing frequency to MRX", and nothing on MRX. |
| 3 | Overdue | Apron | Ten past two comes and goes. The arrivals board says OVERDUE. The sky is empty. |
| 4 | The search | Radio room | Kingston calls her. A film of a search aircraft over empty water: six days, 55,000 square miles, a million miles flown, nothing found. |
| 5 | The report | Radio room | December 1949. A printed report on the side table. It gives no cause. |
| 6 | Palisadoes today | Sea wall | Daphne is old. Her granddaughter Tanya walks with her. Flowers are carried to the sea wall. The ideas people have had. The end film. |

Goals are one short sentence each and tasks are real (fetch flowers, read a log, look at an engine). The quiz (four items) and the card sort (eight cards) are optional Activities, opened when the story ends (CLAUDE.md rule 20).

## The people

| Id | Name | Body | Notes |
|---|---|---|---|
| daphne | You (Daphne) | none, first person | Silent. Her words are never voiced. |
| mum | Mum | Kendal `woman57` | Fictional. |
| dad | Dad | Kendal `man_shirt` | Fictional. Works near the airport. |
| sinclair | Mr Sinclair | Kendal `man_suit` | Fictional airport officer. Stands for no real person. |
| lawson | Mr Lawson | Kendal `man_shirt` | Fictional radio man. Stands for no real person. |
| tanya | Tanya | Golden Table `rh_cousin` | Fictional granddaughter, in the last chapter only, in modern clothes (moved off the Kendal 1957 `girl` on 9 December 2026). |

The bodies are borrowed from Kendal 1957 because that is the nearest period set: Jamaica in the 1950s. 1949 clothes were close but not the same. This is on the **Stand-ins** list.

## The places

Each is built in code from the shared kit (`games/star-ariel/src/places.js`):

- **apron**: Palisadoes airport. Wire fence, a terminal with a small tower and veranda, a windsock, an arrivals board, a flower stall, benches, a parked Tudor.
- **office**: the radio room. Desk with receiver, key, log and headphones, wall chart (the route and later the search area), wall clock, flight board, filing cabinet, ceiling fan, jalousie window.
- **sky / sea**: film-only places for the flight and the search, with the Tudor model.
- **seawall**: the sea wall today. Palms, a bench, lamp posts.

The Tudor is `games/star-ariel/src/tudor.js`. It is a general picture of the Avro Tudor IVB built from published sizes (26 m long, 36.6 m span, four Merlin engines, tailwheel undercarriage, bare metal, a thin dark line along the windows, black letters and a Union flag on the fin, as the colour photograph of her sister ship Star Leopard G-AHNN shows). It is **not** a model of G-AGRE.

## Stand-ins (rule 3, listed as work to do)

- **Palisadoes in 1949.** No photograph or plan of the passenger terminal as it was in January 1949 has been found. The one picture of the late 1940s that was looked at (an aerial photograph captioned "Palisadoes, C. late 1940s" by the Royal Navy Research Archive, the date the site's own estimate) shows two crossing paved runways, one large boxy hangar, a long low white-roofed building, rows of small pitched-roof huts and a tall mast, with **no large terminal block and no tall tower**. So the game's terminal and any tower are general pictures and probably **grander than the real 1949 field**. The 1961 terminal with its waving balcony (opened 27 July 1961) is a different building and must not be used as 1949 evidence. See `docs/games/star-ariel/notes/kingston-1949.md`.
- **The radio room.** No picture of BSAA's Kingston radio room has been found. The room is a general 1940s radio office, built from what the Star Tiger report says BSAA radio did (it listened on 6523 kc/s and the station was called MRX).
- **The Tudor's livery.** Taken from photographs of sister ships, not of G-AGRE herself: polished metal, black "B.S.A.A." forward, black registration aft, a Union flag on the fin and a thin dark line along the windows (Star Leopard, colour photograph, seen 9 December 2026), with "STAR ARIEL" under "B.S.A.A." as probable from the Star Olivia photograph. No photograph of Star Ariel in her BSAA paint has been found (she wore it about two months). The earlier wide blue band and blue rudder were not supported and are gone.
- **People's bodies and clothes** are Kendal 1957's. See above.
- **The 1949 clocks, phone, key and receiver** are general period props.

## Sources

See `docs/games/star-ariel/sources.md` for the full list with READ and SEARCH ONLY tags. In short:

- Read: Hansard (Commons and Lords, 19 January 1949; Lords, 1 March 1949), Wikipedia's article (it cites The Times and the report), the Ministry of Civil Aviation yearly report, the BSAA historians' fleet list, the Star Tiger report (how BSAA radio and navigation worked), the Parish Histories of Jamaica on Palisadoes.
- **Not read: the official report** (Report by Vernon Brown, Air Commodore, HMSO, 1949). Its old web address is parked and no copy was found, after about 25 sources were tried on 9 December 2026 (list and the quotes that exist only second-hand in `docs/games/star-ariel/notes/report.md`). Its finding as Hansard, 1 March 1949, gives it for the first inquiry is read at source; the 2 hours 28 minutes Kingston finding and the radio-message wording are Wikipedia citing The Times and the report.
- **Not found: any Jamaican newspaper of the time.** The Daily Gleaner archive is paid and was not reachable; Papers Past (New Zealand) lists 81 results for "Star Ariel" in 17 to 31 January 1949 but its pages were blocked. How to close this is in `notes/kingston-1949.md`.
- **Not found: a passenger list.** The story does not need one.

## Open items

1. (Searched 9 December 2026, not found; see `notes/report.md` for where to look next: Times Digital Archive 21 December 1949 p. 4, Flight 29 December 1949, Kew AVIA 5 and BT 217, Ottaway "Fly With the Stars".) Read the official report and replace Wikipedia's account in `SOURCES.wiki`, the journal ("report", "silence") and the two relevant talks.
2. Find the Gleaner for 18 to 25 January 1949 (a US$9.95 day pass at gleaner.newspaperarchive.com, or the Gleaner library research service) and add how Kingston heard of it.
3. Find a photograph or plan of Palisadoes in 1949 and the radio room, then rebuild the stand-ins.
4. Find a photograph of G-AGRE herself; the livery now follows the sister ship Star Leopard.
5. **Character voices** (recorded 9 December 2026 on the cast proposed in the handoff; not yet listened to by the owner): see `docs/games/star-ariel/HANDOFF.md`, "Voices".
6. Ask a historian of BSAA or a Kingston aviation archive to read the game before the New tag is removed.

## Clocks

Settled on 9 December 2026 (second pass): **Flight's hours are Greenwich time, and Bermuda was four hours behind.** Flight, 27 January 1949 ("Star Ariel Missing", read in the Internet Archive scan), says the routine position report was passed "at 13.37 hours G.M.T., 09.37 hours local time". So the last message at 1342 hours (Flight, 29 December 1949; the Reuters wire of 20 December 1949 says 1.42 p.m.) was 9.42 in Bermuda, which is the "9.42" the game uses. The radio message's own clock (8:41 departure, 2:10 p.m. estimated arrival) is therefore very likely Bermuda time too, and a Kingston clock would read about an hour earlier (Jamaica is five hours behind Greenwich; that offset is not given in anything read). The game keeps "ten past two" as the message's own wording and gives no Kingston clock time for the first call. Kingston's first warning at 1752 hours Greenwich is not turned into a Kingston clock time in the game either. Wikipedia's "2 hours 28 minutes" and its 17:10 do not fit these times (13:42 plus 2 hours 28 minutes is 16:10), so neither is used for a clock time. **Conflicts kept out of the game:** Flight's 27 January report gives take-off at 12.25 Greenwich (08.25 local) and a crew of six, against 08:41 in the radio message, 1242 in Flight's own December summary, and seven crew in Hansard. The game follows the message and Hansard. The wall clock in the radio room is stage dressing set by the story (9:50, 9:55, 16:30, 10:00), not a sourced time. **Open question for the owner:** if the arrivals board in Kingston should show Kingston's own clock, "due at ten past two" would change to about ten past one in the cards, board, journal, quiz, films and four recorded voice lines. It was not changed, because no source read here states Jamaica's clock offset.

## What the press and official papers added (9 December 2026, second pass)

No Daily Gleaner text and no wire story with a Kingston dateline was found: the Gleaner archive is paid and the free newspaper archives are walled (`notes/kingston-1949.md`). What was read, through the Internet Archive:

| Fact | Where used | Source |
|---|---|---|
| Normal communications for the first hour; the routine position report at 13.37 Greenwich, 09.37 local; fuel for 11 hours' flying; estimated flight time 5 hours 25 minutes | journal "wait" (clock) | Flight, 27 January 1949 (read); the 5 hours 25 minutes and 11 hours also in Reuters, Hong Kong Telegraph, 20 January 1949 (read) |
| Reuters, London, 20 December 1949: sabotage "very carefully considered"; through lack of evidence, as no wreckage was found, the cause of the accident was unknown | journal "report" | Hong Kong Telegraph, 21 December 1949 (read, OCR) |
| MRX was the Government Aeronautical Radio Station at Palisadoes; the Kingston Oceanic Air Traffic Control Centre was established there in April 1948 | journal "radio" | Colonial Office, Annual Report on Jamaica for 1948 (read, OCR) |
| Mail for the West Indies was aboard | not used | Board of Trade Journal, 29 January 1949 (read) |
| Palisadoes runway showed signs of subsidence after heavy rain in October 1948, with weight limits on aircraft | not used (a Palisadoes stand-in note) | Governor's Message No. 51, in the Colonial Report for 1949 (read, OCR) |

## Facts used in the game's words

Every date and number a player reads, with its source (details and READ or SEARCH ONLY tags in `docs/games/star-ariel/notes/record.md`). The content lint (`tools/lint_content.mjs`) checks that each one appears here.

| Fact | Where it is read | Source |
|---|---|---|
| Palisadoes first opened to a limited number of flights in 1948 | journal "airport" | Parish Histories of Jamaica (read) and the Jamaica Civil Aviation Authority timeline (read) |
| The big terminal people may picture was finished in 1961 (opened 27 July 1961) | journal "airport" | Parish Histories of Jamaica (read) |
| 120 feet across the wings, 85 feet long (36.6 m and 26 m) | journal "tudor", the model | BSAA historians' Tudor specifications (read) |
| Last message "I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX" (30 degrees north) | journal "log", `SIGNALS` | Wikipedia's quotation of the report, repeated in the Royal Gazette, 2011 (read); the report itself is not read |
| More than 1,200 miles Bermuda to Kingston, about five and a half hours | journal "chart" | My arithmetic from the two airports' positions and the 08:41 departure and 14:10 estimated arrival; cruise 210 mph (BSAA historians) |
| Wikipedia says it seemed strange that Kingston did not check until two hours and 28 minutes after the last message | journal "wait" | Wikipedia citing The Times, 21 December 1949 (read); neither the report nor The Times page is read, and Flight's summary does not mention it |
| Kingston sent the first warning at 1752 hours, saying she had not been in touch with Jamaica since Bermuda | journal "wait" | Flight, 29 December 1949, p. 617 (read, OCR text of the scan). Flight's hours: it also gives the departure as 1242 and the last message as 1342, which is 08:42 and 09:42 in Bermuda if the clock is Greenwich, so they look like Greenwich time (my reading, not stated) |
| Flight, 29 December 1949, printed the report's findings: all safety conditions satisfied, no weather complications, no evidence of sabotage, cause unknown "through lack of evidence in the absence of wreckage" | journal "report", cards, end film | Flight, 29 December 1949, p. 617 (read) |
| The search ended on 23 January 1949, after aircraft flew more than a million miles | journal "search", the search film | Wikipedia citing The Times, 24 January 1949 (read) |
| By 19 January the search covered 55,000 square miles | journal "search", the search film | Wikipedia (read) |
| BSAA joined BOAC on 1 January 1950 | journal "months" | Wikipedia (Air Corporations Act 1949) and the Ministry of Civil Aviation yearly report (read) |
| A first report by the Chief Inspector of Accidents was ready by 1 March 1949 | journal "months" | Hansard, Lords, 1 March 1949 (read) |
| A cabin heater fire: a BBC story of 2009 (not read here) | journal "ideas" | Wikipedia's account of the 2009 BBC story; the BBC page was not readable |
| 17 January 1949, 08:41 departure, 14:10 estimated arrival, 18,000 feet, 20 aboard (13 passengers, 7 crew) | cards, films, talks | Hansard, 19 January 1949 (read); the times from the radio messages as printed |
