# Star Ariel, 1949

An all-ages **unsolved mystery** in six short chapters (owner, 9 December 2026: "this is the story you are building, end to end"). On 17 January 1949 the British South American Airways Tudor IVB G-AGRE, "Star Ariel", left Bermuda for Kingston with twenty people aboard and was never seen again. Kingston is where she was meant to land, so the story is told from Kingston, by a fictional girl, Daphne, who waits.

Status: **first playable build, on the menu with a New tag, no voices yet** (owner, 9 December 2026: "do everything else but voice the characters"). Start with `docs/games/star-ariel/HANDOFF.md` for what is done and what is open. The research record is `docs/games/star-ariel/notes/record.md` and the source list is `docs/games/star-ariel/sources.md`.

## The rules for this game

1. **No crash is ever shown.** Nothing in the record says where or how she was lost, so the game shows no falling, no wreck, no wreckage, no oil, no people in the water. The last picture of her is a small aircraft, high, flying away over the sea.
2. **The twenty people aboard are real and are never named or shown.** The game says "twenty people" (13 passengers and 7 crew, Hansard, 19 January 1949). No passenger is invented, named or described. Daphne's "Aunt Cora" is made up and never seen. She stands for the Kingston families who waited for someone aboard; the journal says so. **Decision for the owner:** the story lets Daphne's family expect Aunt Cora on this flight, which means the game's fictional aunt is, in the story, a passenger. The game never says she is one of the twenty and never counts her. If the owner would rather the family wait for someone who was not aboard at all, only the morning film, the talks with Mum and Dad, and one journal page change.
3. **The two radio messages and the report's finding are quoted as printed.** The wording is in `SIGNALS` in `content.js`. They are in capitals as in the telegram. Nothing else is put in a real person's mouth.
4. **"Unsolved" is the ending.** The report said the cause is unknown. The game lists the ideas people have had later (a heater fire, a bomb claim, the Bermuda Triangle) in one place only, the last chapter, in the mouth of a modern teenager, and says plainly that none of them is proved. It never picks one.
5. **The report itself has not been read.** Every "the report found" line is attributed to Wikipedia's account of it. When the report is read at source, change `SOURCES.wiki` and the journal pages "report" and "silence", and remove the open item below.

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
| tanya | Tanya | Kendal `girl` | Fictional granddaughter, in the last chapter only. |

The bodies are borrowed from Kendal 1957 because that is the nearest period set: Jamaica in the 1950s. 1949 clothes were close but not the same. This is on the **Stand-ins** list.

## The places

Each is built in code from the shared kit (`games/star-ariel/src/places.js`):

- **apron**: Palisadoes airport. Wire fence, a terminal with a small tower and veranda, a windsock, an arrivals board, a flower stall, benches, a parked Tudor.
- **office**: the radio room. Desk with receiver, key, log and headphones, wall chart (the route and later the search area), wall clock, flight board, filing cabinet, ceiling fan, jalousie window.
- **sky / sea**: film-only places for the flight and the search, with the Tudor model.
- **seawall**: the sea wall today. Palms, a bench, lamp posts.

The Tudor is `games/star-ariel/src/tudor.js`. It is a general picture of the Avro Tudor IVB built from published sizes (26 m long, 36.6 m span, four Merlin engines, tailwheel undercarriage, bare metal with a blue cheat line). It is **not** a model of G-AGRE.

## Stand-ins (rule 3, listed as work to do)

- **Palisadoes in 1949.** No photograph or plan of the terminal as it was in January 1949 has been found. The terminal is a general 1940s tropical airport building. The sign and the tower are generic.
- **The radio room.** No picture of BSAA's Kingston radio room has been found. The room is a general 1940s radio office, built from what the Star Tiger report says BSAA radio did (it listened on 6523 kc/s and the station was called MRX).
- **The Tudor's livery.** Bare metal and a blue band are from the BSAA descriptions. The exact colours and lettering of G-AGRE are not confirmed.
- **People's bodies and clothes** are Kendal 1957's. See above.
- **The 1949 clocks, phone, key and receiver** are general period props.

## Sources

See `docs/games/star-ariel/sources.md` for the full list with READ and SEARCH ONLY tags. In short:

- Read: Hansard (Commons and Lords, 19 January 1949; Lords, 1 March 1949), Wikipedia's article (it cites The Times and the report), the Ministry of Civil Aviation yearly report, the BSAA historians' fleet list, the Star Tiger report (how BSAA radio and navigation worked), the Parish Histories of Jamaica on Palisadoes.
- **Not read: the official report** (Report by Vernon Brown, Air Commodore, HMSO, 1949). Its old web address is parked and no copy was found.
- **Not found: any Jamaican newspaper of the time.** The Gleaner archive was not available.
- **Not found: a passenger list.** The story does not need one.

## Open items

1. Read the official report and replace Wikipedia's account in `SOURCES.wiki`, the journal ("report", "silence") and the two relevant talks.
2. Find the Gleaner for 18 to 25 January 1949 and add how Kingston heard of it.
3. Find a photograph or plan of Palisadoes in 1949 and the radio room, then rebuild the stand-ins.
4. Check the Tudor IVB livery and G-AGRE's markings, then update `tudor.js`.
5. **Voices** (owner, 9 December 2026, left for when they wake): see `docs/games/star-ariel/HANDOFF.md`, "Voices".
6. Ask a historian of BSAA or a Kingston aviation archive to read the game before the New tag is removed.

## Facts used in the game's words

Every date and number a player reads, with its source (details and READ or SEARCH ONLY tags in `docs/games/star-ariel/notes/record.md`). The content lint (`tools/lint_content.mjs`) checks that each one appears here.

| Fact | Where it is read | Source |
|---|---|---|
| Palisadoes first opened to a limited number of flights in 1948 | journal "airport" | Parish Histories of Jamaica (read) and the Jamaica Civil Aviation Authority timeline (read) |
| The big terminal people may picture was finished in 1961 (opened 27 July 1961) | journal "airport" | Parish Histories of Jamaica (read) |
| 120 feet across the wings, 85 feet long (36.6 m and 26 m) | journal "tudor", the model | BSAA historians' Tudor specifications (read) |
| Last message "I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX" (30 degrees north) | journal "log", `SIGNALS` | Wikipedia's quotation of the report, repeated in the Royal Gazette, 2011 (read); the report itself is not read |
| More than 1,200 miles Bermuda to Kingston, about five and a half hours | journal "chart" | My arithmetic from the two airports' positions and the 08:41 departure and 14:10 estimated arrival; cruise 210 mph (BSAA historians) |
| Kingston did not check until two hours and 28 minutes after the last message | journal "wait" | The report's finding as Wikipedia gives it (the report is not read) |
| The search ended on 23 January 1949, after aircraft flew more than a million miles | journal "search", the search film | Wikipedia citing The Times, 24 January 1949 (read) |
| By 19 January the search covered 55,000 square miles | journal "search", the search film | Wikipedia (read) |
| BSAA joined BOAC on 1 January 1950 | journal "months" | Wikipedia (Air Corporations Act 1949) and the Ministry of Civil Aviation yearly report (read) |
| A first report by the Chief Inspector of Accidents was ready by 1 March 1949 | journal "months" | Hansard, Lords, 1 March 1949 (read) |
| A cabin heater fire: a BBC story of 2009 (not read here) | journal "ideas" | Wikipedia's account of the 2009 BBC story; the BBC page was not readable |
| 17 January 1949, 08:41 departure, 14:10 estimated arrival, 18,000 feet, 20 aboard (13 passengers, 7 crew) | cards, films, talks | Hansard, 19 January 1949 (read); the times from the radio messages as printed |
