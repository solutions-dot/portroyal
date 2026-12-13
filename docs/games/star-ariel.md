# Star Ariel, 1949

An all-ages **unsolved mystery** in six short chapters (owner, 9 December 2026: "this is the story you are building, end to end"). On 17 January 1949 the British South American Airways Tudor IVB G-AGRE, "Star Ariel", left Bermuda for Kingston with twenty people aboard and was never seen again. Kingston is where she was meant to land, so the story is told from Kingston, by a fictional girl, Daphne, who waits.

Status: **first playable build, on the menu with a New tag, narrator and all five characters voiced** (owner, 9 December 2026: "do everything else but voice the characters", then "Do the narration voices", then "do that" for the characters). Start with `docs/games/star-ariel/HANDOFF.md` for what is done and what is open. The research record is `docs/games/star-ariel/notes/record.md` and the source list is `docs/games/star-ariel/sources.md`.

## The rules for this game

1. **No crash is ever shown.** Nothing in the record says where or how she was lost, so the game shows no falling, no wreck, no wreckage, no oil, no people in the water. The last picture of her is a small aircraft, high, flying away over the sea.
2. **The twenty people aboard are real and are never named or shown.** The game says "twenty people" (13 passengers and 7 crew, Hansard, 19 January 1949). No passenger is invented, named or described. Daphne's "Aunt Cora" is made up and never seen. She stands for the Kingston families who waited for someone aboard; the journal says so. **Decision for the owner:** the story lets Daphne's family expect Aunt Cora on this flight, which means the game's fictional aunt is, in the story, a passenger. The game never says she is one of the twenty and never counts her. If the owner would rather the family wait for someone who was not aboard at all, only the morning film, the talks with Mum and Dad, and one journal page change.
3. **The two radio messages and the report's finding are quoted as printed.** The wording is in `SIGNALS` in `content.js`. They are in capitals as in the telegram. Nothing else is put in a real person's mouth.
4. **"Unsolved" is the ending.** The report said the cause is unknown. The game lists the ideas people have had later (a heater fire, a bomb claim, the Bermuda Triangle) in one place only, the last chapter, in the mouth of a modern teenager, and says plainly that none of them is proved. It never picks one.
5. **The full report has not been found, but a printed summary and long extracts have been read.** Flight magazine of 29 December 1949, p. 617 ("Star Ariel" Loss), and a Reuters wire printed in the Hong Kong Telegraph of 21 December 1949 give the Chief Inspector of Accidents' findings (cause unknown, all safety conditions satisfied, no weather problem, and a bomb "cannot, of course, be entirely eliminated" but no evidence of sabotage). **Lawrence Kusche, The Bermuda Triangle Mystery - Solved (1975), pp. 173-178, prints long extracts of the report itself** (M.C.A.P. 78, HMSO 1949), read in the Internet Archive scan (9 December 2026): the two radio messages, the acknowledgement, Kingston's first inquiry at 1:52 PM (Bermuda time), the BSAA Kingston representative's and Operations Officer's comments, and the Opinion "Through lack of evidence due to no wreckage having been found the cause of the accident is unknown." Kusche is a sceptic and a secondary source, but he quotes, and his clock table agrees with Flight. **Wikipedia's "2 hours 28 minutes", "17:10" and "seemed strange that Kingston did not check" do not appear in Kusche's extracts and do not fit his times, so the game no longer uses them.** The 6523 kilocycles and the other stations listening are still only Wikipedia's quotation of the report. When the full report is read, check them and the journal pages "radio", "silence", "wait" and "report".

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
- **office**: the radio room. Desk with receiver, key, log and headphones, wall chart (real coastlines; the route and later the search area), wall clock, flight board, filing cabinet, ceiling fan, jalousie window.
- **sky / sea**: film-only places for the flight and the search, with the Tudor model.
- **seawall**: the sea wall today. Palms, a bench, lamp posts.

The Tudor is `games/star-ariel/src/tudor.js`. It is a general picture of the Avro Tudor IVB built from published sizes (26 m long, 36.6 m span, four Merlin engines, tailwheel undercarriage, bare metal, a thin dark line along the windows, black letters and a Union flag on the fin, as the colour photograph of her sister ship Star Leopard G-AHNN shows). It is **not** a model of G-AGRE.

## Stand-ins (rule 3, listed as work to do)

- **Palisadoes in 1949.** No photograph or plan of the passenger terminal as it was in January 1949 has been found. The one picture of the late 1940s that was looked at (an aerial photograph captioned "Palisadoes, C. late 1940s" by the Royal Navy Research Archive, the date the site's own estimate) shows two crossing paved runways, one large boxy hangar, a long low white-roofed building, rows of small pitched-roof huts and a tall mast, with **no large terminal block and no tall tower**. So the game's terminal and any tower are general pictures and probably **grander than the real 1949 field**. The 1961 terminal with its waving balcony (opened 27 July 1961) is a different building and must not be used as 1949 evidence. See `docs/games/star-ariel/notes/kingston-1949.md`.
- **The radio room.** No picture of BSAA's Kingston radio room has been found. The room is a general 1940s radio office, built from what the Star Tiger report says BSAA radio did (it listened on 6523 kc/s and the station was called MRX).
- **The Tudor's livery.** Taken from photographs of sister ships, not of G-AGRE herself: polished metal, black "B.S.A.A." forward, black registration aft, a Union flag on the fin and a thin dark line along the windows (Star Leopard, colour photograph, seen 9 December 2026), with "STAR ARIEL" under "B.S.A.A." as probable from the Star Olivia photograph. No photograph of Star Ariel in her BSAA paint has been found (she wore it about two months). The earlier wide blue band and blue rudder were not supported and are gone.
- **The ships and aircraft in the search film and the empty-sky look** (9 December 2026). From the second caption of the search film ("ships and aircraft joined, many from the United States") four grey ships low on the water and three four-engined silhouettes far off join the one search aircraft, so the picture matches the words. They are plain stand-ins (steel box hulls with a bridge and funnel; a cross-shaped aircraft), not modelled on the real United States Navy and Coast Guard ships and aircraft that searched. The empty-sky look has a gull and a far-off airliner (a silhouette) for its line "A gull. A far-off plane. Not her." Replace them when a source for a ship or aircraft of the search is found.
- **The wall chart's coastlines** (9 December 2026, owner: "give me an accurate looking map"). The chart in the radio room now draws real coastlines: Natural Earth 10 m land and minor islands (naturalearthdata.com, public domain), cut to the sea between Bermuda and Kingston, drawn on a flat chart where a degree of longitude is cos 25 degrees as wide as a degree of latitude, with a 5 degree grid, a north arrow, a 500 mile scale bar and the names of the lands and seas. They are today's coasts, not a 1949 survey, and there are no depths. The track is still a straight line, a guess and not her path. The rings are in `games/star-ariel/src/chart-land.js`, made by `node tools/star-ariel-chart-land.mjs <folder with the two Natural Earth files>`. Credit: Natural Earth.
- **The Tudor IV's shape** (rebuilt 13 December 2026, review). The parked and flying Tudor is a general Tudor IV, not a copy of G-AGRE's own plans: a long round body with a row of round windows, a framed flight deck with side windows, a tail fin with a rounded top, four Merlin engines in long cowlings (each with its chin radiator and six exhaust stubs a side) on the wing, pointed spinners, and a nose-high stance on its tailwheel. Measurements follow the published span and length; panel lines, the exact window count and the cowling shape are approximate.
- **People's bodies and clothes** are Kendal 1957's. See above.
- **The 1949 clocks, phone, key and receiver** are general period props.

## Sources

See `docs/games/star-ariel/sources.md` for the full list with READ and SEARCH ONLY tags. In short:

- Read: Hansard (Commons and Lords, 19 January 1949; Lords, 1 March 1949), Wikipedia's article (it cites The Times and the report), the Ministry of Civil Aviation yearly report, the BSAA historians' fleet list, the Star Tiger report (how BSAA radio and navigation worked), the Parish Histories of Jamaica on Palisadoes.
- **Not found: the official report itself** (Report by Vernon Brown, Air Commodore, M.C.A.P. 78, HMSO, 1949). Its old web address is parked and no copy was found after about 25 sources were tried on 9 December 2026 (`docs/games/star-ariel/notes/report.md`). Read instead: Flight's summary, the Reuters wire, and Kusche's extracts (rule 5). Still second-hand only: the 6523 kilocycles and the other stations listening, and static and blackouts of up to ten minutes (Wikipedia).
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

Settled on 9 December 2026 (second pass): **Flight's hours are Greenwich time, and Bermuda was four hours behind.** Flight, 27 January 1949 ("Star Ariel Missing", read in the Internet Archive scan), says the routine position report was passed "at 13.37 hours G.M.T., 09.37 hours local time". So the last message at 1342 hours (Flight, 29 December 1949; the Reuters wire of 20 December 1949 says 1.42 p.m.) was 9.42 in Bermuda, which is the "9.42" the game uses. The radio message's own clock (8:41 departure, 2:10 p.m. estimated arrival) is therefore very likely Bermuda time too, and a Kingston clock would read about an hour earlier (Jamaica is five hours behind Greenwich; that offset is not given in anything read). The game keeps "ten past two" as the message's own wording and gives no Kingston clock time for the first call. Kingston's first warning at 1752 hours Greenwich is not turned into a Kingston clock time in the game either. Wikipedia's "2 hours 28 minutes" and its 17:10 do not fit these times (13:42 plus 2 hours 28 minutes is 16:10), so neither is used for a clock time. **Conflicts kept out of the game:** Flight's 27 January report gives take-off at 12.25 Greenwich (08.25 local) and a crew of six, against 08:41 in the radio message, 1242 in Flight's own December summary, and seven crew in Hansard. The game follows the message and Hansard. The wall clock in the radio room is stage dressing set by the story (9:50, 9:55, 16:30, 10:00), not a sourced time. **Confirmed by Kusche (9 December 2026, later the same day):** his footnote says "All times, regardless of location, have been converted to local Bermuda time", and his extract of the report reads "At 1:52 PM [4 hours and 10 minutes after the last message and 18 minutes before Star Ariel's estimated time of arrival]" Kingston asked Bermuda for news. So 8:41, 9:42, 1:52 PM and "ETA 2:10 PM" are all Bermuda time (Flight's 1342 and 1752 Greenwich are the same moments). **Open question for the owner:** if the game's Kingston board and Mr Sinclair should speak a Kingston clock, "due at ten past two" would be about ten past one (Jamaica kept the time five hours behind Greenwich, Bermuda four: general knowledge, no 1949 source read). The journal "Overdue" page now says the time is Bermuda's. The cards, board, films, quiz and the recorded lines still say "ten past two".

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
| Kingston first asked Bermuda for news at 1.52 in the afternoon (Bermuda time), 4 hours and 10 minutes after the last message and 18 minutes before she was due; the BSAA man at Kingston said no call was yet cause for worry because aircraft at 30 degrees north usually work Nassau until about halfway; Kingston and Bermuda each did not know the other lacked her; "no procedure guarded against" an aircraft signing off and not calling the next station; the search began too late to reach the area before dark | journal "wait", Mr Lawson's report talk | Kusche, 1975, pp. 173-178, extracts of the report (read, OCR). The last two are in Kusche's own paragraphs after the extracts, not marked as quotes |
| Bermuda acknowledged the last message, and that was, for the captain, a complete clearance to change to Kingston's frequency | journal "log", Mr Lawson's report talk | Kusche, 1975, extract of the report (read) |
| Bermuda local time is four hours behind Greenwich; 13.37 Greenwich was 09.37 local | journal "wait" | Flight, 27 January 1949 (read) |
| Kingston sent the first warning at 1752 hours Greenwich, saying she had not been in touch with Jamaica since Bermuda | journal "wait" (the same moment as 1.52 Bermuda time) | Flight, 29 December 1949, p. 617 (read, OCR); its hours are Greenwich, with the departure given as 1242 and the last message as 1342 |
| Air Commodore Brown: a bomb "cannot, of course, be entirely eliminated", but no evidence suggests sabotage had anything to do with the loss | journal "report" | Reuters, London, 20 December 1949, in the Hong Kong Telegraph of 21 December 1949 (read, OCR); the same in Kusche |
| Flight, 29 December 1949, printed the report's findings: all safety conditions satisfied, no weather complications, no evidence of sabotage, cause unknown "through lack of evidence in the absence of wreckage" | journal "report", cards, end film | Flight, 29 December 1949, p. 617 (read) |
| The search ended on 23 January 1949, after aircraft flew more than a million miles | journal "search", the search film | Wikipedia citing The Times, 24 January 1949 (read) |
| By 19 January the search covered 55,000 square miles | journal "search", the search film | Wikipedia (read) |
| BSAA joined BOAC on 1 January 1950 | journal "months" | Wikipedia (Air Corporations Act 1949) and the Ministry of Civil Aviation yearly report (read) |
| A first report by the Chief Inspector of Accidents was ready by 1 March 1949 | journal "months" | Hansard, Lords, 1 March 1949 (read) |
| A cabin heater fire: a BBC story of 2009 (not read here) | journal "ideas" | Wikipedia's account of the 2009 BBC story; the BBC page was not readable |
| 17 January 1949, 08:41 departure, 14:10 estimated arrival, 18,000 feet, 20 aboard (13 passengers, 7 crew) | cards, films, talks | Hansard, 19 January 1949 (read); the times from the radio messages as printed |
