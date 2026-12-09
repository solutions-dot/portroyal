# Star Ariel: every URL tried

Checked 9 December 2026. Status words: READ (text fetched and read), READ (summary) (a fetch tool summarised the page), VIEWED (an image was fetched and looked at), SEARCH ONLY (seen only in a search result), 403, 404, 406, 410, 429, 502, 503, 522 (HTTP errors), BLOCKED (the session's network policy refused the host), BOT CHECK (a bot-challenge page came back instead of content), PARKED (the address answers but the page is a placeholder), EMPTY (page came back with no article text), DNS (host not allowed to resolve).

## The official report and ways to find it

| URL | Status |
|---|---|
| http://www.bermuda-triangle.org/Star_Ariel_Report.pdf | 503 by the fetch tool; by curl it answers 200 but with a 783-byte "construction" placeholder page, so PARKED. The PDF is gone from this site. |
| https://web.archive.org/web/2/http://www.bermuda-triangle.org/Star_Ariel_Report.pdf | BLOCKED (fetch tool refused; curl connection reset) |
| https://web.archive.org/web/2012/..., /web/2015/..., /web/2013id_/... of the same PDF | BLOCKED ("Blocked by egress policy") |
| https://archive.org/wayback/available?url=bermuda-triangle.org/Star_Ariel_Report.pdf (with and without www) | READ: returned "no archived snapshots" |
| https://archive.ph/http://www.bermuda-triangle.org/Star_Ariel_Report.pdf | BLOCKED |
| http://webcache.googleusercontent.com/search?q=cache:bermuda-triangle.org/Star_Ariel_Report.pdf | BLOCKED |
| https://asn.flightsafety.org/reports/1949/19490117_G-AGRE_Tudor.pdf and ..._Tudor_G-AGRE.pdf (guessed names) | 403 |
| https://aviation-safety.net/database/record.php?id=19490117-1 | 403 |
| https://aviation-safety.net/asndb/336483 and https://asn.flightsafety.org/asndb/336483 | 403 |
| https://aviation-safety.net/wikibase/336483 (ASN record, seen in search) | SEARCH ONLY (not opened) |
| https://era.ed.ac.uk/server/api/discover/search/objects?query=... ("Star Ariel", "G-AGRE", "Civil Aircraft Accident", and others) | READ: no Star Ariel report there. Only the Star Tiger report (handle 1842/5363) |
| https://books.google.com/books/about/Report_by_Vernon_Brown_Air_Commodore_on.html?id=R0imzgEACAAJ | READ: title page data only, "No eBook available" |
| https://www.googleapis.com/books/v1/volumes/R0imzgEACAAJ | 429 |
| https://www.thequesterfiles.com/tudor_iv__star_ariel__--_the_q.html (said to carry a copy of the BSAA man's note) | PARKED: "Account Temporary On Hold" |
| https://planehistoria.com/the-star-ariel-another-bsaa-disappearance/ | 522 |
| https://flywiththestars.co.uk/ (Ottaway BSAA history site): Documents, Airline, Pictures, Links, Book pages | READ (no copy of the Star Ariel report on the site) |

## Government and near-primary

| URL | Status |
|---|---|
| https://api.parliament.uk/historic-hansard/commons/1949/jan/19/missing-bsaa-aircraft | READ |
| https://api.parliament.uk/historic-hansard/lords/1949/jan/19 (index) | READ |
| https://api.parliament.uk/historic-hansard/lords/1949/jan/19/loss-of-the-star-ariel | READ |
| https://api.parliament.uk/historic-hansard/lords/1949/mar/01/future-use-of-tudor-iv-aircraft | READ |
| https://api.parliament.uk/historic-hansard/written-answers/1949/mar/10/tudor-aircraft-report | READ |
| https://api.parliament.uk/historic-hansard/search/Star%20Ariel?year=1949 | 301 redirect, no results read |
| https://hansard.parliament.uk/Lords/1949-01-19/debates/53eb09e1-7242-44d9-b311-43010c86dbc6/LordsChamber | 403 |
| https://asn.flightsafety.org/reports/1948/19480130_G-AHNP_Tudor.pdf (Star Tiger Court report, 60 pages) | READ (scan with text layer; OCR has errors) |
| https://flywiththestars.co.uk/Documents/MCA%201948-49.htm | READ |
| https://flywiththestars.co.uk/Documents/documents.htm, aim.htm, autopilot.htm, tropical%20trials.htm | READ |
| https://flywiththestars.co.uk/Documents/Operational%20Statistics%201948-49.htm | fetched, not examined |
| https://flywiththestars.co.uk/Airline/Fleet/fleet.htm, specs.htm, tudor_specs.htm | READ |
| https://flywiththestars.co.uk/Airline/airline.htm | READ (searched for terms only) |
| https://flywiththestars.co.uk/Airline/Staff/staff.htm, Names_M-O.htm, Names_A-C.htm, Names_G-I.htm | READ |
| https://flywiththestars.co.uk/Pictures/Aircraft/aircraft.htm | READ |
| https://flywiththestars.co.uk/Pictures/Aircraft/Tudor%20IV%20Loading%20Chart-lowres.jpg | VIEWED |
| https://flywiththestars.co.uk/Pictures/Aircraft/Tudor%20IV%20Loading%20Chart.jpg (guessed full-size name) | 404 |
| https://flywiththestars.co.uk/Pictures/Miscellaneous/Labels/labels.htm and Labels/Luggage.jpg | READ / VIEWED |
| https://flywiththestars.co.uk/Pictures/Miscellaneous/Paintings/paintings.htm, JohnFinch-Leopard.jpg, Tudor%20Painting.jpg | READ / VIEWED |
| https://flywiththestars.co.uk/Pictures/Miscellaneous/Posters/posters.htm, Advertisements/ads.htm, Other%20docs/otherdocs.htm, Links/links.htm, Book/book.htm | READ (searched for terms only) |
| https://www.jcaa.gov.jm/about-us/ | READ |
| https://www.nmia.aero/about-nmia/history/ | fetched, nothing relevant found |
| https://www.parishhistoriesofjamaica.org/wp-content/uploads/2022/03/A-HISTORY-OF-KINGSTON-completed_compressed-1_compressed-1.pdf | READ (274 pages; Palisadoes text on pages 182 to 183; page 183 photo VIEWED) |
| https://www.royalnavyresearcharchive.org.uk/FAA-Bases/Palisadoes.htm | READ |

## Newspapers and magazines of 1949 (priority 2)

| URL | Status |
|---|---|
| https://trove.nla.gov.au/newspaper/article/49936400 and http://nla.gov.au/nla.news-article49936400 | BOT CHECK (Anubis, needs JavaScript) |
| https://trove.nla.gov.au/newspaper/article/22691858 (Argus, 19 Jan 1949, "19 aboard missing airliner") | BOT CHECK. A search summary of it exists: SEARCH ONLY |
| https://trove.nla.gov.au/newspaper/rendition/nla.news-article49936400.txt and /ndp/del/article/... | BOT CHECK |
| https://api.trove.nla.gov.au/ | 410 |
| https://paperspast.natlib.govt.nz/newspapers/GISH19490124.2.78 | BOT CHECK by curl (Incapsula); EMPTY by the fetch tool |
| https://dynamic-rsnz.natlib.govt.nz/newspapers/CHRONL19490121.2.36 | 502 by curl; DNS (host not allowed) by the fetch tool |
| https://time.com/archive/6785612/business-last-of-the-tudor-ivs (14 March 1949) | 406 by curl; READ (summary) by the fetch tool |
| The Times (18, 20, 21 Jan; 24 Jan; 21 Dec 1949) | NOT READ. Titles only, as cited in Wikipedia |
| Daily Gleaner, 18 to 24 January 1949 | NOT FOUND. A search restricted to newspaperarchive.com was refused by the search tool ("not accessible to our user agent"); a general Gleaner search returned nothing from 1949 |
| https://jamaica-gleaner.com/gleaner/20111120/lead/lead82.html | 404 |
| https://www.royalgazette.com/other/news/article/20110204/exploring-the-bermuda-triangle/ | READ |
| https://royalgazette.com/?p=477944 | READ |

## Wikipedia and other secondary pages

| URL | Status |
|---|---|
| https://en.wikipedia.org/wiki/BSAA_Star_Ariel_disappearance | READ (summary) |
| https://en.wikipedia.org/w/index.php?title=BSAA_Star_Ariel_disappearance&action=raw | READ (raw text with citations) |
| .../w/index.php?title=...&action=raw for BSAA_Star_Tiger_disappearance, British_South_American_Airways, Avro_Tudor, Kindley_Air_Force_Base, Norman_Manley_International_Airport, Palisadoes, Arthur_Coningham_(RAF_officer), List_of_Bermuda_Triangle_incidents | READ (Palisadoes: short, not used; Coningham: one 429 on a repeat fetch, the first fetch worked) |
| https://en.wikipedia.org/w/index.php?title=Star_(BSAA)&action=raw | 404 (no such page) |
| https://commons.wikimedia.org/w/index.php?title=File:Avro_688_Tudor_4B_G-AHNI_BSAA_WFD_30.04.49.jpg&action=raw | READ (caption: Star Olivia, Woodford, 30 April 1949, RuthAS, CC BY 3.0) |
| https://commons.wikimedia.org/wiki/Special:FilePath/Avro_688_Tudor_4B_G-AHNI_BSAA_WFD_30.04.49.jpg | VIEWED |
| https://commons.wikimedia.org/wiki/Special:FilePath/Avro_Anson_19_G-AIKM_BSAAC_Ringway_26.03.49_edited-1.jpg | VIEWED (a BSAA Anson, "BRITISH SOUTH AMERICAN AIRWAYS" in small capitals above the registration; B&W) |
| https://www.deviantart.com/goodcaptainclack/journal/Into-the-Unknown-Part-2-Star-Ariel-s-Last-Flight-758523542 | READ |
| https://www.historicmysteries.com/unexplained-mysteries/star-tiger-star-ariel/40328/ | READ (searched for terms) |
| https://skydailynews.com/aviation-mysteries/star-ariel | READ |
| http://bermudatrianglereveled.blogspot.com/2011/06/star-tiger-and-star-ariel.html | READ |
| https://www.skytamer.com/Avro_688_Tudor_Mk.I.html | READ (a copy of the Wikipedia Tudor text) |
| https://www.flickr.com/photos/avroheritage/7368553374 | READ (a copy of the Wikipedia Tudor text) |
| https://edcoatesaircraftphotos.com/ac5/ROW%20Europe/G-AGRE.html | READ |
| https://1000aircraftphotos.com/Contributions/Coates/1422.htm | 406 |
| https://www.baaa-acro.com/node/469524 and https://www.airhistory.net/registration/G-AGRE | 403 (Cloudflare check) |
| https://www.key.aero/article/database-avro-tudor | 403 |
| https://www.baesystems.com/en/heritage/avro-688-tudor-1-series | 403 |
| https://simpleflying.com/avro-tudor-story/ | protocol error (no content) |
| http://news.bbc.co.uk/2/hi/uk_news/8248334.stm (2009 heater theory) | 403 |
| https://www.thebermudian.com/history/95-years/aviation-brought-the-world-and-its-people-to-our-shores/ | READ |
| http://propspistonsandoldairliners.blogspot.com/2009/01/flight-radio-officer.html | READ (Pan American radio officers, not BSAA) |
| Books (Ottaway "Fly With the Stars" 2007; Orange "Coningham" 1992; Brookes "Disaster in the Air"; Job and Franzi "Air Disaster vol 4") | NOT READ (Google Books pages are catalogue entries only) |
| geni.com page on Captain John Clutha McPhee | NOT READ (cited by Wikipedia) |

## Search-tool results that proved wrong or unclear (do not reuse)

- A search summary said Air Marshal Sir Arthur Coningham was aboard Star Ariel. He was on Star Tiger (Star Tiger report passenger list; Wikipedia). Wrong.
- A search summary said "four Canadian nationals and two Bermudan nationals" were aboard. That is Heartbeat 104 in 2026, from the same Wikipedia list. Wrong.
- A search summary said a "later newspaper account gives 22 passengers". Not found in any page I opened.

- **READ (9 December 2026): Flight, 29 December 1949, p. 617, "Star Ariel" Loss**, Internet Archive scan, OCR text: https://archive.org/details/sim_flight-international_1949-12-29_56_2140 . A short printed summary of the report. Also Flight, 27 January 1949 (news item and editorial). See `notes/report.md`.
- **Searched, nothing named Star Ariel (9 December 2026): TNA Discovery (API).** See `notes/report.md`.
