# Windrush: Two Places Called Home: sound sheet

Written 10 December 2026 from the code (nobody has listened to any of it). Format: `docs/games/_sounds-template.md`. Kit list: `node tools/audio/sfx-list.mjs`.
Game doc: `docs/games/windrush.md`. All ages. The family is fictional; the ship and the places are real, so only the sounds of a real kind of place and period are listed.

**Coverage (rows in the table below):** engine 21 | kit 13 | code-made 3 | NOT WIRED 0 | MISSING 3 (wireless, 1962 radio, ship engine; period bus or car stays unwired) | wired 10 December 2026 | n/a (nothing to hear) 8 | stand-ins: see "Stand-ins".

What the game does in code: `games/windrush/src/main.js:1351` (`BEDS`, the beds of each place) and `main.js:1364` (`audioTick`, gulls, birds and ship creaks at random), `director.js:160-176` (the films: `sfxCue(what)` first, then the code-made rumble, horn, gull and cue),
`content.js:539` and `:565` (the two films' `sounds` lists), the close-ups (`main.js:744`, sound `paper` through `lookSound`). No `sfx.js` of its own. The director calls `sfxCue(what)` first, as the test requires.
Doors (`doors.js`, `engine/door.js` `makeDoor`): the advice centre's pair of doors (`centre18`, 2018) opens by itself (`autoDoor`) when someone comes to it, swinging into the room, and `door_open` and `door_close` play as it moves (10 December 2026, not listened to). No other door opens, so no other door makes a sound.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, the player walks | steps by ground | engine | `step_dirt`, `step_wood`, `step_stone`, `step_grass` | `stepSound` (`main.js:1169`) |
| Every place, other people walking near | their steps | engine | `step_<ground>` | `engine/crowd-steps.js` |
| Every carry task (pick up the cloth, the suitcase, the letter, the folder; set it down) | a pick-up and a set-down | engine | `pickup`, `putdown` | `TASKS` in `steps.js:142`; labels start "Pick up ..." and "Put ..."/"Set ..."/"Lay ..." so `engine/action-sound.js` plays them |
| Carry the bucket of water (task cut, but the item `bucket` exists) | a dip and a glug | engine | `dip`, `bubble` | `fillSound` in the carry code; the task `washWater` is cut from the story (`steps.js:31` comment), so it never plays now |
| Journal page, goals, taps | page turn, chimes | engine | `page` | `uiSound` (`main.js:449`, `:721`, `:773`) |
| Ch 1 and 2, the yard in Jamaica, 1948 (the hills; house on posts; shop; hens; a dog) | birds, a breeze, a few voices, a hen, a dog | engine | `wind_breeze`, `crowd_walla`, `dog_bark` | `BEDS.yard48` (wind, crowd, bird 0.2); the dog is `yardDog` (`places.js:202`), kit `dog_bark` placed where the dog is (`engine/dogs.js:36`) |
| Yard 1948 and 1962, birds | birdsong | kit | `birds_day` | `main.js` `audioTick`: kit `birds_day`, the code-made `chirp` is the fallback. Not a Jamaican species, a stand-in |
| Yard 1948 and 1962, hens in the yard (`S.hen`) | hens clucking, scratching | kit | `hens` | `places.js:197`; `audioTick` plays kit `hens` at random in `yard48` and `yard62` (beds `hen`), and `rooster` now and then |
| Ch 1, yard, the outdoor kitchen, the drum of water, a standpipe | a pot, water, a cook fire | n/a | none | `places.js:156-162`: props only, nothing is cooked or poured on screen, so nothing is added |
| Ch 2, packing: pack the photo in the suitcase (cloth and book already packed) | paper, a case lid | engine | `pickup`, `putdown` | task `packPhoto` (`steps.js:48`, `:147`); a suitcase latch would be `latch` but the lid is not animated; none added |
| Ch 2 film `departure`: 0 s, the start | a short four-note phrase | code-made | none (`cue('begin')`) | `content.js:539` `[1,"begin"]`; `sfxCue` has no `begin`, so `director.js:174` plays the code-made `cue` |
| Departure film, 5 s and 27 s: gulls over Kingston harbour | gulls | kit | `gull` (cue `gull`) | `content.js:539`, played by `sfxCue('gull')` |
| Departure film, the harbour and the quay with the well-wishers waving | a crowd on the quay, water on the hull | engine and kit | `crowd_walla`, `sea_loop`, cues `crowd` (3 s), `wave` (9 s, 24 s) | `BEDS.harbour48`; the cues are in `content.js` `departure.sounds` |
| Departure film, 18 s: the liner's horn as she makes ready | a ship's horn | kit | `horn` (cue `horn`) | `content.js:539`; kit `horn` is a **foghorn**, a stand-in for a liner's whistle (see "Stand-ins") |
| Departure film, from 17 s the ship leaves the quay | engine and wake building with her speed | kit | `chuff`, `sea_loop` | `shipSound(speed)` (`director.js:136`, `engine/sfx.js`): `chuff` is a **steam** beat; Windrush was a motor ship (`docs/games/windrush.md:90`). Stand-in; the right clip is a diesel engine |
| Departure and arrival films, the whole film | a very low rumble under the picture | code-made | none | `director.js:164` brown-noise `rumble` at 0.014 |
| Departure film, Pearl waves from the quay (acts at 10, 21, 31 s) | nothing to hear but the crowd | n/a | none | `content.js:538`; no voice calls are added |
| Ch 3 deck, the sea crossing (walking chapter, no film) | the sea, wind in the rigging, the ship's timbers creaking | kit | `sea_loop`, `wind_breeze`, `ship_creak` | `BEDS.deck48` (sea 0.16, wind 0.1, creak 0.12): the sea and wind layers are recorded; `shipCreak()` plays kit `ship_creak` at random (`main.js:1373`) |
| Ch 3 deck, a moving ship's engine under the player | a steady engine throb, felt through the deck | MISSING | none | `shipSound` runs only in the films; on deck there is a sea bed but no engine. Search: ship engine room hum, diesel, low loop, CC0 (kit `chuff` is steam, wrong for this ship) |
| Ch 3 deck, a cup of water and the route card (tasks cut) | n/a | n/a | none | `steps.js:64` comment: cut |
| Ch 3 deck, look at the crossing map | paper | n/a | none | no look scene on the map; none added |
| Ch 3 film `arrival` (Tilbury): 0 s | a short phrase | code-made | none (`cue('begin')`) | `content.js:565` |
| Arrival film, 12 s: a ship's horn as she comes in | a ship's horn | kit | `horn` (cue `horn`) | `content.js:565`; foghorn stand-in |
| Arrival film, 21 s: gulls | gulls | kit | `gull` | `content.js:565` |
| Arrival film, the ship coming alongside the landing stage | engine slowing, the wash, the quay | kit | `chuff`, `sea_loop` | `shipSound` (as departure; steam stand-in) |
| Arrival film, passengers come ashore, the portal crane, the landing stage | voices, footsteps on timber, the Thames | engine and kit | `crowd_walla`, `sea_loop`, cues `wave` (16 s), `crowd` (27 s) | `BEDS.tilbury48`; the cues are in `content.js` `arrival.sounds` |
| Ch 4 Tilbury, the platform and the station, boat train waiting | a train in a station: steam, a whistle, doors | n/a | none | `places.js:441` builds a bench, barrow, queue and a clock; no train is shown (a card says "Travel onward", `main.js:818`), so none is added |
| Ch 4, walk to the station entrance | footsteps on the landing stage | engine | `step_wood` | `FOOT` |
| Ch 5 Brixton 1948, the street, the shops, a phone box | a street hum, far traffic, voices | engine | `crowd_walla` | `BEDS.brixton48` (crowd 0.08, wind, traffic 0.05: the traffic bed is code-made noise) |
| Brixton 1948 and 1962, a car or bus passing | an engine and tyres | code-made | none | the traffic bed only; there is no `carFar` call in this game. The kit has no car or bus: MISSING a period bus or car pass-by (1940s and 1960s) |
| Brixton 1962, the double-decker bus and its conductor | a bus idling, a bell | n/a | none | `places.js:705`: the bus is parked and does not move; no idle sound is added until it runs |
| Ch 5, Celia's room, the wireless on the mantel with a glowing dial | a faint wireless: a hum, soft talk or music | MISSING | none | `places.js:626`; nothing plays. Search: 1940s radio hum and murmur, CC0 or public domain only; do not use a copyrighted record |
| Ch 5, the room, "the first evening", a card (`firstNight`) | a quiet room | engine | `AU.ch.room` | `BEDS` has no room entry for brixton48 (street beds only); the room bed is code-made |
| Ch 6 Brixton 1962, May and Samuel's street, the neighbours, a boy with his ball, a woman with shopping | street voices, a ball | engine | `crowd_walla` | `BEDS.brixton62` (crowd 0.09, wind, traffic 0.07) |
| Ch 6, Samuel's garage: a car with its bonnet up, a workbench, tyres, Samuel works (`PickUp`, `WipeSweat`) | tools on metal, a spanner, a tyre | kit | `tool`, `clink` | `main.js` `audioTick`: while the player is within 22 m of Samuel (-6.4, -4.4) in `brixton62`, a `tool` or `clink` every 3 to 7 s, placed at him (`places.js:717`, `kind: "work"`). Not synced to his clips |
| Ch 6, post the letter and the postal order | a letter dropped in a post box | engine | `putdown` | task `post` (`steps.js:156`), label "Post the family letter"; kit `paper` is not used (the engine plays `putdown`) |
| Ch 6, card "Across the sea, in Jamaica" (`jamaicaCut`) | a gull, then the quiet yard | n/a | none | a card only (`main.js:835`); the yard bed follows after |
| Ch 6 Jamaica yard 1962: Naomi and Pearl; a radio plays | a radio playing music, faint | MISSING | none | `places.js:127` says "a radio plays" and `places.js:176` adds `P.radio()`; nothing plays. Search: 1960s radio, faint, CC0 or public domain; do not use a copyrighted record |
| Ch 6, look at the letter with something folded in (`letter62`) | paper unfolding | engine | `paper` | `main.js:745` `sound: "paper"` through `lookSound`, which plays kit `paper` (`engine/look-sounds.js:17`) |
| Ch 7 Iris's home, London 2018: a front gate, a front door, rooms | a quiet house, a clock, the street faint | engine | `AU.ch.room` | `BEDS.home18` (room 0.07, crowd 0.02, traffic 0.02); the room bed is code-made |
| Ch 7, look at the brown letter (`letter18`) | paper | engine | `paper` | `main.js:746` |
| Ch 7, walk with Iris to the front gate | a gate latch | kit | `gate` | step 75 (`steps.js:118`); `main.js` `audioTick` plays kit `gate` when the stage moves from 75 to 76 |
| Ch 7, bring Iris her old work record (a folder of papers) | paper | engine | `pickup`, `putdown` | task `workRecord` |
| Ch 8 the advice centre, 2018: voices, a quiet hall | a hall with a few people, a low room | engine | `crowd_walla` | `BEDS.centre18` (room 0.07, crowd 0.05) |
| Ch 8, add the family photo to the memory table | a frame set down | engine | `putdown` | task `memoryPhoto` |
| Ch 8, end: "A life is more than papers" card | a quiet end | n/a | none | `main.js:884` `cue("end")` (code-made closing phrase, `engine/audio.js:73`) |
| Chapter title and end | a small hand bell | engine | code-made bell | `chapterChime` |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do")

- Ship's engine, a diesel motor ship's low throb (CC0, loop 6 s): the deck chapter and both films, in place of the steam `chuff`.
- A ship's horn, ocean liner (CC0, 2 s): to replace the foghorn stand-in.
- A faint 1940s wireless hum with soft voices or music, CC0 or public domain: Celia's room.
- A faint 1960s radio in the Jamaican yard, CC0 or public domain.
- A period car or bus passing (1940s and 1960s London), CC0.

## Stand-ins (the kit has something close, but not the real thing)

- `horn` is a foghorn, standing for the whistle of a liner (both films).
- `chuff` (steam engine beat) stands for the engine of the motor ship Empire Windrush (`shipSound` in both films).
- Planned: `tool` and `clink` for a London garage (not wired): generic workshop sounds.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first, `director.js:168`). Only `begin` is not a kit cue; it falls to the code-made phrase on purpose.
- [ ] Every new clip added to the kit is CC0 or public domain (none added here).
- [x] Built (`--dev`) and autoplayed on 10 December 2026 (chapters and result at the end of the lead's report; see the commit message). Nobody has listened.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Doors: only the advice centre's doors open (see above). The house doors stand on solid boxes with no room behind, so they stay shut.
- The parked double-decker (ch 5, 1962) could idle with kit `bus_idle`, but it is a school bus recording and the bus does not move: left silent.
- A faint wireless in Celia's room (`radio_static` is static, not talk or music): left silent rather than use the wrong sound.
