# Air Jamaica: sound sheet

Written 10 December 2026 from the code (nobody has listened to any of it). Format: `docs/games/_sounds-template.md`. Kit list: `node tools/audio/sfx-list.mjs`.
Game doc: `docs/games/air-jamaica.md`, handoff: `docs/games/air-jamaica/HANDOFF.md`. All ages. The sale and the last flight are told gently; no sound of distress is listed.

**Coverage (rows in the table below):** engine 12 | kit 9 | code-made 20 | NOT WIRED 1 | MISSING 2 | n/a (nothing to hear) 5 | of the code-made rows, 12 have a kit sound that fits and is not wired (marked in the Note column) | stand-ins: see "Stand-ins".

What the game does in code: `places.js:899` (`PLACE_BEDS`, one table of beds per place, mixed by `mixBeds` in `main.js:1008`), `director.js:140-173` (the films: the continuous jet sound `jetEngines(Q.jetLevel(...))`, then each cue through `sfxCue(what)` first, then the code-made fallbacks),
`content.js:364`, `:398`, `:418`, `:446`, `:474` (the five films' `sounds` lists), `main.js:587-593` (`LOOK_SFX`, the game's own code-made look sounds), the carry of the plate (`TASKS.plate`, `steps.js`).
The game keeps its own `LOOK_SFX` copy (`main.js:587`) although `engine/look-sounds.js` has `lid`, `cheer`, `paper`, `clink` with kit clips (rule 10). `jetEngines` is called only by the director, so the cockpit and cabin have no engine sound outside a film except the code-made `room` bed.
Doors (`doors.js`, `terminal-doors.js`) are built but no code calls `swingDoor`, so nothing opens and no door sound plays.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, the player walks | steps by ground (concrete, carpet, tile) | engine | `step_stone`, `step_wood` | `stepSound` via `steps.js`; the apron is concrete |
| Every place, crew and neighbours walking | their steps | engine | `step_<ground>` | `engine/crowd-steps.js` |
| Carry the ackee and saltfish to Mr Clarke (`TASKS.plate`) | a plate lifted and set down | engine | `pickup`, `putdown` | labels "Pick up ..." and "Set ..." (`steps.js`) |
| Journal page, goals, taps | page turn, chimes | engine | `page` | `uiSound` (`main.js:307`, `:513`, `:622`) |
| Ch 1, the apron at Palisadoes, 1 April 1969 (the DC-8 at the steps, the crew in a long line, ground staff) | a busy apron: wind, far voices, a distant airport | engine | `crowd_walla`, `wind_breeze` | `PLACE_BEDS.apron` (wind 0.08, crowd 0.07) |
| Ch 1 apron, birds and a hot airfield | a bird now and then | n/a | none | `PLACE_BEDS` has no `bird`; none is added |
| Ch 1 look: the tail bird (`tail`) | a jet turbine far off, winding up | code-made | none (`LOOK_SFX.engine`) | `main.js:588` noise bursts; kit has `jet_idle`, `jet_start`: **NOT WIRED (kit has `jet_start`)** |
| Ch 1 look: the crew line (`crew`) | the crew's soft hurrah and gloves | code-made | none (`crowdCheer`) | `main.js:590`; kit has `applause` (the engine look `cheer` plays it): **NOT WIRED (kit has `applause`)** |
| Ch 1, the waving gallery, families at the rail | a crowd of families, wind | engine | `crowd_walla`, `wind_breeze` | `PLACE_BEDS.gallery` (wind 0.09, crowd 0.08) |
| FILM `takeoff` (chapter 1, 46 s): 0.3 s | a short phrase | code-made | none (`cue('begin')`) | `content.js:364`; `sfxCue` has no `begin` |
| Takeoff film, 5.4 s: the DC-8 starts her engines | an engine spooling up from cold | kit | `jet_start` (cue `jetstart`) | `content.js:364`; a generic jet, not a DC-8 (see "Stand-ins") |
| Takeoff film, 6.1 s: the ground crew pull the steps away | a stair truck or steps rolling off, wheels on concrete | MISSING | none | `places.js:136`, caption `content.js:343`. Nothing plays. Search: airport stairs or tug rolling on concrete, CC0, 3 s |
| Takeoff film, 8 s | a low thump (door shut, chocks, the first push) | kit | `drum` (cue `drum`) | `content.js:364`; kit `drum` is a drum hit used as a thump: a stand-in. **NOT WIRED (kit has `thud`, `boom`)** if a better thump is wanted |
| Takeoff film, 9.6 s to 41 s: she taxis, lines up, runs, lifts off | the engines rise from idle to a roar, then fade as she climbs | engine | `jet_idle`, `jet_roar` | `jetEngines(Q.jetLevel(t, camera))` (`director.js:143`, `places.js:237`): recorded loops crossfaded by level, louder the nearer the camera; under any voice at half level |
| Takeoff film, the families along the gallery wave | nothing but the crowd bed | n/a | none | `places.js:195`; no cheer is cued, none added |
| Takeoff film, the whole film | a very low rumble | code-made | none | `director.js:141` brown-noise `rumble` at 0.014 |
| Ch 2, the flight deck of the DC-8 (before the landing) | the engines' low hum in the cockpit, the sky | code-made | none (`room` bed) | `PLACE_BEDS.cockpit` (room 0.12, wind 0.06): the `room` bed is code-made noise. `jetEngines` is not called outside a film, so kit `jet_idle` at a low level is **NOT WIRED (kit has `jet_idle`)** here and in the cabin |
| Ch 2 look: the dials (`panel`) and the throttle levers (`levers`) | a click of a lever or switch | code-made | none (`LOOK_SFX.click`) | `main.js:589`; kit has `latch` (`clink`): **NOT WIRED (kit has `latch`)** |
| Ch 2 cockpit, the needles move, the gear lever goes down, green lights come on | a small mechanical sound for the gear | n/a | none | `HANDOFF.md`; the gear is the film's 9.4 s cue `drum` below |
| FILM `landing` (chapter 2, 46 s): 0.3 s | a short phrase | code-made | none (`cue('begin')`) | `content.js:398` |
| Landing film, 9.4 s: "wheels down", the gear lowering | the gear dropping and locking | kit | `drum` (cue `drum`) | `content.js:398`; drum hit as a thump, a stand-in; **NOT WIRED (kit has `thud`, `metal_slam`)** as a better match |
| Landing film, 19.5 s: the wheels touch the runway | tyres meeting the runway, engines swelling | kit | `jet_land` (cue `touchdown`) | `content.js:398` |
| Landing film, 28.3 s: a second thump (reversers, the roll) | a thump, reverse thrust roar | kit | `drum` (cue `drum`) | `content.js:398`; the roar is `jetEngines` (`places.js:237`) |
| Landing film, the approach: 220 m up over open sea, then the runway | engines at approach power, wind | engine | `jet_roar`, `wind_breeze` | `jetEngines`; `PLACE_BEDS.cockpit` wind |
| Landing film, Captain Ross, the first officer | their voices | n/a | none | the narrator and the pilots' voices are the storyvoice, not effects |
| Ch 3, new colours, the apron at Norman Manley Airport, December 1994 | wind, far voices, an airport | engine | `crowd_walla`, `wind_breeze` | `PLACE_BEDS.newlook` (wind 0.08, crowd 0.06) |
| FILM `reveal` (9 s): 0.4 s | a short phrase | code-made | none (`cue('begin')`) | `content.js:418` |
| Reveal film, 6.8 s: "And on the tail, the bird." the guests cheer | a crowd cheering softly | kit | `applause` (cue `cheer`) | `director.js:146` plays kit `applause`, then the code-made `crowdCheer(0.09)` as well (`sfxCue('cheer')` returns false on purpose) |
| Ch 3 look: the name and flag (`nose`) | a cheer | code-made | none (`LOOK_SFX.cheer`) | `steps.js:120`, as `crew`; **NOT WIRED (kit has `applause`)** |
| Ch 3 look: the new tail (`tail94`) | a turbine winding up | code-made | none (`LOOK_SFX.engine`) | `steps.js:114`; **NOT WIRED (kit has `jet_start`)** |
| FILM `newflight` (46 s): the new-look plane takes off | the same as `takeoff`: engines spool up, roll, roar and climb | kit | `jet_start`, `jet_roar` (cues `jetstart`, `drum`) | `content.js:446`, `jetLevel` at `places.js:237` (shared) |
| Ch 4, the cabin of a jet, 2000s, flying to Toronto | cabin hum, a low chatter, the engines | code-made | none (`room` bed) | `PLACE_BEDS.cabin` (room 0.14, wind 0.03): no crowd bed, so no passenger murmur. Kit has `crowd_murmur`: **NOT WIRED (kit has `crowd_murmur`)** |
| Ch 4 look: the magazine in the seat pocket (`magazine`) | paper sliding out, a page turning | code-made | none (`LOOK_SFX.page`) | `main.js:591`; kit has `paper`, `page`, `bookopen` (engine `paper` look): **NOT WIRED (kit has `paper`)** |
| Ch 4 look: the chef's trolley, silver lids lifted one by one (`trolley`) | lids clinking, a sizzle of food | code-made | none (`LOOK_SFX.lid`) | `main.js:592`; kit has `clink`: **NOT WIRED (kit has `clink`)**; a food sizzle is MISSING |
| Ch 4, the chef at the front of the cabin, his trolley | trolley wheels on a cabin floor | MISSING | none | the trolley is stationary in the story (the chef stands); only if it rolls. Search: airline trolley rolling, CC0 |
| Ch 5, Aunt Marcia's front room, April 2010, the door open to the evening yard | a quiet room, the street faint | code-made | none (`room` bed) | `PLACE_BEDS.home` (room 0.06) |
| Ch 5, the yard seen through the doorway: neighbours, a power pole, palms, evening | evening insects, a dog far off, a car | NOT WIRED (engine has `cricketBed`; kit has `dog_bark`) | `dog_bark` | `places.js:565` builds the yard "in the evening"; no outside bed is set. The engine's `cricketBed` and `dogFar` are not called |
| Ch 5 look: Aunt Marcia's box, the lid lifts, a dress, white gloves, a photo (`box`) | a lid, cloth, paper | code-made | none (`LOOK_SFX.page`) | `steps.js:126` uses `page`; the lid is not heard. Kit has `cloth`, `paper`, `creak`: **NOT WIRED (kit has `cloth`, `paper`)** |
| Ch 6, the cabin of the last flight from Fort Lauderdale, evening | a quiet cabin, the engines, a few voices | code-made | none (`room` bed) | `PLACE_BEDS.lastflight` (room 0.14, wind 0.03); as ch 4, no murmur |
| Ch 6 look: out of the window (`window`) | a turbine, wind at the glass | code-made | none (`LOOK_SFX.engine`) | `steps.js:132`; **NOT WIRED (kit has `jet_idle`)** |
| FILM `lastlanding` (63 s): 0.3 s | a short phrase | code-made | none (`cue('begin')`) | `content.js:474` |
| Last landing film, 8.5 s: the wheels touch | tyres on the runway, engines swelling | kit | `jet_land` (cue `touchdown`) | `content.js:474` |
| Last landing film, 10 s and 17 s: engines roaring on the runway | a jet's roar rising | code-made | none (cue `jet`) | `director.js:157-161`: broad noise swell plus a low saw tone. `sfxCue` has no `jet` cue, so the kit is skipped; kit `jet_roar` and `jet_land` exist: **NOT WIRED (kit has `jet_roar`)**. The continuous `jetEngines` roar also plays |
| Last landing film, 16 s and 56 s: a thump | the wheels bump, a last soft thud | kit | `drum` (cue `drum`) | `content.js:474`; stand-in as above |
| Last landing film, 36 s to 50 s: she rolls back to the apron and the engines go quiet | the roar falling to idle, then silence | engine | `jet_idle`, `jet_roar` | `jetEngines` follows `Q.jetLevel` (`places.js:886`): reverse thrust, taxi, stop |
| Last landing film, the Love Bird on the tail, the last quiet | the quiet itself, the ending score | n/a | none | the ending music plays on the end card only (`content.js:474` comment) |
| Ch 6 arrival, the apron at Kingston, 30 April 2010 | wind, far voices, quiet | engine | `crowd_walla`, `wind_breeze` | `PLACE_BEDS.arrival` (wind 0.08, crowd 0.05) |
| Chapter end cards and the end | a closing phrase | code-made | none (`cue('end')`) | `main.js:549` |
| Chapter title and chapter end | a small hand bell | engine | code-made bell | `chapterChime` |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do")

- Airport stairs (a stair truck or a tug) rolling away on concrete (CC0, 3 s): the first flight, 6.1 s.
- A food sizzle under the silver lids (CC0, 2 s): the chef's trolley look.
- Optional: an aircraft cabin murmur with a low engine hum (CC0, loop), instead of the code-made `room` bed.
- Optional: a trolley rolling in a cabin (CC0), only if the trolley is made to move.

## Stand-ins (the kit has something close, but not the real thing)

- `jet_start`, `jet_idle`, `jet_roar`, `jet_land` are recordings of a generic jet. The first flight is a 1969 DC-8 (early turbofan, a high whine) and 1994 to 2010 is an Airbus A320; neither is a recording of that aircraft. Say so if a reviewer asks.
- `drum` (a drum hit) stands in for the thumps of the first flight (8 s), the wheels-down (9.4 s) and the reversers (28.3 s, 16 s, 56 s).
- `applause` (a big hall) for the crowd's cheer at the new-colours reveal.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first, `director.js:146`). Two of its words are not kit cues on purpose: `begin` (code-made phrase) and `jet` (code-made roar).
- [ ] Every new clip added to the kit is CC0 or public domain (none added here).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. The handoff already says the engine sound was not heard by a person.

## Not wired but the kit has it

- Cockpit and cabin (ch 2, 4, 6): the engine hum is the code-made `room` bed; `jetEngines(level)` with a low level (the same call the director makes) would play `jet_idle` there (`PLACE_BEDS.cockpit`, `cabin`, `lastflight`, `places.js:899`).
- The game's own `LOOK_SFX` (`main.js:587-593`) replaces kit sounds the engine already has: `page` should be `paper` or `page`, `lid` should be `clink` (or the engine look `lid`), `cheer` should be the engine look `cheer` (kit `applause`), `click` should be `latch`, `engine` should be `jet_start`. Moving to `engine/look-sounds.js` is also rule 10.
- Cue `jet` in `FILMS.lastlanding` (`content.js:474`, 10 s and 17 s): the code-made noise roar plays; kit `jet_roar` or `jet_land` could be used (there is no `jet` cue in `sfxCue`).
- The `drum` cues (`content.js:364`, `:398`, `:446`, `:474`): `thud` or `metal_slam` suit a gear or a bump better than a drum hit.
- Aunt Marcia's yard in the evening (ch 5): the engine's `cricketBed` and `dogFar` (kit `dog_bark`) while the doorway shows the yard (`places.js:565`).
- Cabin murmur (ch 4 and 6): `crowd_murmur`.
- Doors: if any door is to open, call `swingDoor` so the engine plays `door_open` and `door_close`.
