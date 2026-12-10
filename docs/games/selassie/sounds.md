# The Emperor's Arrival, 1966: sound sheet

Written 9 December 2026 from the code in `games/selassie/src/` (nobody has listened to it). Format: `docs/games/_sounds-template.md`. Game doc: `docs/games/selassie.md`.

**Coverage (46 rows, counted by the first source named in each row):** engine 25, kit (wired by the game itself) 0, code-made 8, NOT WIRED (nothing plays, the kit has a sound) 7, MISSING 6, stand-in in use 0 (two possible stand-ins are listed below). Sixteen rows say NOT WIRED somewhere; they are listed at the end. Some rows are mixed (for example the bus ride is engine for the wind and MISSING for the bus).

Selassie makes no recorded sound of its own: `games/selassie/src/` has no call to `sfx`, `sfxCue`, `sfxBurst`, `bedLoop`, `propEngines` or `jetEngines`. The arrival film (`director.js`) has no `sounds` list and no `sfxCue` call; it runs two code-made noise channels (`chan("brown", ...)` for the aircraft and `chan("white", ...)` for the crowd, `director.js:112-119`). Everything else comes from the engine (footsteps, carry, looks, beds) or from `SOUNDSCAPE` (`main.js:1459`), whose small sounds are the engine's `chirp`, `dogFar`, `radioFar`, `carFar`, `hornFar`, `gullCry`, `planeFar`, `frog`. `tests/sfx.mjs` does not check this director, because it only checks directors that contain the text `what === "`.

Rules for this game (`docs/games/selassie.md`): Haile Selassie I and Mortimo Planno have no invented words, so they have no voice and the film shows them silent. The radios play a few muffled notes and never words. There is no violence and no sacred-practice game. Rastafari drumming is a real part of the welcome (the Gleaner's 1966 report says the crowd "sang, drummed and blew abengs"), but it is a faith practice, so treat any drum sound as a decision for the owner, not a default.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All places, walking | footsteps by ground: sand in the yard and memory, stone elsewhere | engine | `step_sand`, `step_stone` | `stepSound(Q.surface or sand or stone)` `main.js:1318`; `stepSound` plays the kit step |
| All places, other people walking near you | soft steps | engine | `step_stone`, `step_sand` (`engine/crowd-steps.js`) | Only people moved by `engine/ambient.js`; the scripted walks (Mum leading you to the bus, the family on the road) are not verified |
| Carry the tin, flags, newspaper, bread, oranges, ticket | lifting and setting down a small thing | engine | `pickup`, `putdown` | `createCarry` plays `pickUp` and `putDown` (`selassie.md`, "Sound") |
| Ch 1 yard, April 1966 | wind, a few people, far traffic; a bird, a dog, a radio down the road, a car | engine and code-made | `wind_breeze` and `crowd_walla` layers (engine); `dog_bark` via `dogFar` (engine) | `SOUNDSCAPE.yard` `main.js:1460`. `chirp`, `radioFar`, `carFar` are code-made; the kit has no songbird or period car |
| Ch 1, open the tin (look) | a lid squeaks open | engine | `creak`, `latch` | `LOOKSHOTS.openTin` `sound: "lid"` `main.js:982`; `LOOK_SOUNDS.lid` plays the kit `creak` and `latch` |
| Ch 1, the 1930 memory | wind, soft voices, a dog | engine | `wind_breeze` layer | `SOUNDSCAPE.memory` `main.js:1461`. Same `chirp`, `dogFar` |
| Ch 1, Mr. Brown the newspaper vendor, street call | a vendor calling, a rustle of paper | engine for the voice, NOT WIRED for paper | story voice; kit has `paper` | his words are the spoken line, not an effect. Carrying a newspaper is `pickUp`; kit `paper` would suit better: NOT WIRED |
| Ch 2 downtown Kingston, the day before | a busy street: crowd, cars, a horn, a radio from the record shop | engine and code-made | `crowd_walla` layer; `bike_bell` not wired | `SOUNDSCAPE.downtown` `main.js:1462` (`crowd 0.2, traffic 0.13`); `carFar`, `hornFar`, `radioFar` are code-made |
| Ch 2, the record shop (people stop to listen at the door) | a record playing, muffled music | code-made | none | `radioFar` plays a few muffled notes, never words (`kingston.js:296`). A real 1960s Jamaican recording would be copyright: MISSING a free mento or ska-style instrumental |
| Ch 2, a bicycle in the street | a bicycle bell | NOT WIRED | kit has `bike_bell` | There is a bicycle prop (`selassie.md`, `downtown`); it is parked and no one rings it. Only if a bell moment is added |
| Ch 2, buy a newspaper from the newsboy | the newsboy calling, paper changing hands | code-made | kit has `coins`, `paper` | `kingston.js:377` calls `api.sound("goal")`; no coin or paper sound. NOT WIRED (kit has `coins`, `paper`) |
| Ch 2, bread and oranges from the table and the higgler | a fruit or basket set down | engine | `pickup`, `putdown` | via carry |
| Ch 3 the Parade bus bay | a crowd, bus engines idling, a conductor's voice | engine and MISSING | `crowd_walla` layer | `SOUNDSCAPE.parade` `main.js:1463` (`crowd 0.22, traffic 0.15`). The two buses are parked models and make no engine sound: MISSING (see below) |
| Ch 3, Rastafari visitors with drums at the Parade | hand drums, a few beats | code-made (stand-in) | `engine/drums.js` `nyabinghiBed` | **Owner decided 10 December 2026: add it, as Nyabinghi drumming** (bass, fundeh, akete). Plays far off at the Parade, louder near the visitors with drums (`main.js` `audioTick`). A code-made three-drum figure, not a recording by Nyabinghi drummers: replace it when one can be had |
| Ch 3, buy the tickets from the conductor's rack (look) | a ticket plucked from a wooden rack, paper | engine | `paper` | `LOOKSHOTS.buyTicket` `sound: "paper"` `main.js:988`; `LOOK_SOUNDS.paper` plays the kit `paper` twice |
| Ch 3, climb on the bus | steps up and a door | NOT WIRED | kit has `step_wood`, `door_open` | climb is a task with no sound beyond the button; kit `door_open` or `step_wood` could mark it |
| Ch 3, the bus ride (cinematic from inside the bus), `ride1` | a diesel bus engine, road noise through open windows, passengers murmuring | MISSING for the engine; engine for the wind | `wind` look sound | `LOOKSHOTS.ride1` `sound: "wind"` `main.js:986`: `LOOK_SOUNDS.wind` is a code-made `noiseHit`. The kit has `wind` and `wind_breeze` loops: NOT WIRED; no bus engine: MISSING |
| Ch 3, the bus ride, passing cars and lorries | cars and lorries passing the windows | MISSING | none | `bus-ride.js` moves a few cars; no sound. Search: car passby, 1960s, CC0, 2 s |
| Ch 3, the bus ride, `ride2`, the harbour on one side | water and a sea breeze | engine | `wave` | `sound: "water"` `main.js:987`; `LOOK_SOUNDS.water` plays the kit `wave` twice |
| Ch 3 Palisadoes road | the harbour, surf, wind, a walking crowd, gulls, an odd car | engine and code-made | `sea_loop`, `wind_breeze`, `crowd_walla` layers; `gull` via `gullCry` | `SOUNDSCAPE.road` `main.js:1464`; `once: pick(gullCry, gullCry, carFar)`; `gullCry` plays the kit `gull` |
| Ch 3, look out over the harbour (look) | water, a fishing canoe's sail, wind | engine | `wave` | `LOOKSHOTS.lookout` `sound: "water"` `main.js:983`. A canoe's small sail makes no sound; fine |
| Ch 3, the gulls flying over the water | gull cries | engine | `gull` | `gulls()` in `kingston.js:480` is visual; the cries come from the bed's `gullCry` |
| Ch 3, walking crowd on the road, drays and carts | wheels, a donkey or horse, voices | NOT WIRED | kit has `horse_wagon`, `donkey`, `hoofstep` | The Gleaner says people came "in drays, in carts"; the road shows a dray prop (`selassie.md`) but no animal moves, so only `horse_wagon` as an ambience; not wired |
| Ch 4 airport, the waiting crowd | thousands waiting: a murmur, wind off the sea, far gulls | engine | `crowd_walla`, `wind_breeze`, `sea_loop` layers; `gull` | `SOUNDSCAPE.airport` `main.js:1465`: `crowd 0.24, wind 0.1, sea 0.04` |
| Ch 4, an aeroplane far off | a four-engine propeller aeroplane, far away | code-made | kit has `prop_cruise`, `prop_idle` | `planeFar` (`engine/audio.js:224`) is two low sine notes beating. NOT WIRED (kit has `prop_cruise`) |
| Ch 4, look across the crowd (look) | wind, flags, voices | engine and code-made | kit has `wind`, NOT WIRED | `LOOKSHOTS.crowd` `sound: "wind"` `main.js:984`; the engine's wind look sound is code-made. Flags and palm fronds rustle: no cloth sound in the kit |
| Ch 4, drums, abengs and singing in the crowd | the welcome as the Gleaner describes it | MISSING | kit has `drum` only | `kit` has `drum` but no abeng and no singing; see "Missing". Do not invent a ceremony |
| Ch 4, "A sound changes the waiting" | the crowd's murmur rises and turns to the sky | engine | crowd bed | stage 46 is a wait; card "A sound across the sky" `main.js:893` has no sound of its own |
| Ch 4, look toward the runway (look) | a windsock lifting in the breeze | engine and code-made | kit has `wind`, NOT WIRED | `LOOKSHOTS.horizon` `sound: "wind"` `main.js:989`, code-made wind |
| Film 0 to 10 s, the aircraft far off and coming down | a DC-6's four piston engines, rising | code-made | kit has `prop_idle`, `prop_cruise` (`propEngines`), NOT WIRED | `director.js:118`: brown noise at 180 Hz, level 0.045. `engine/audio.js:96` `propEngines(level)` plays recorded four-engine props by level |
| Film 10 s, touchdown and roll-out | tyres on the runway, engines throttled back | MISSING | none | The kit cue `touchdown` is a jet (`jet_land`), wrong for a propeller airliner. Search: piston airliner landing, tyre chirp, CC0, 6 s |
| Film 15 to 40 s, it taxis in, propellers slowing, stops | engines rumbling, slowing to a stop | code-made | kit has `prop_idle`, NOT WIRED | the code-made engine level fades from 34 s to 42 s (`director.js:118`) |
| Film 30 s, the welcome: a big crowd | a great crowd's roar rising | code-made | kit has `crowd` (2 variants, cue `crowd`) and `applause`, NOT WIRED | `director.js:119`: white noise at 0.035 from 15 s. The recorded `crowd_walla` layer plays too, but is ducked while the film runs (`duck: DIR.on`) |
| Film 40 s, boarding steps wheeled to the rear door; the door opens | steps rolling, a metal door swung open | MISSING | none | no sound. Kit `metal_slam` and `latch` are the nearest and are stand-ins. Search: aircraft cabin door opening, CC0, 2 s |
| Film 48 s, Mortimo Planno calms the crowd (no words) | the crowd quietening | NOT WIRED | kit has `crowd_murmur` | He is silent by rule. No sound change is made for this beat |
| Film 60 s, Haile Selassie I at the top of the steps, he salutes | a rising cheer, a hush, drums | NOT WIRED | kit has `crowd`, `applause`; `drum` is the owner's choice | `director.js:207` plays `SaluteHS` with no sound. The Gleaner says "pandemonium erupts". Cheering is accurate; the game keeps him wordless |
| Film 73 to 80 s, the crowd's faces, he waves | a long swell of cheering | NOT WIRED | kit has `applause`, `crowd` | `director.js:211` plays `Wave`, no sound |
| Film 88 s, back with Grandma | quiet again, the crowd behind | engine | beds | the beds return when the film ends |
| Film, narration | a narrator speaks the seven captions | engine | story voice | `ARRIVAL_CAPTIONS` through `sharedVoice()`; not a kit sound |
| Film, whole film | a quiet music bed | engine | the game's own score (`scores/`) | rule 16; the engine plays it from the film's own clock. I did not open the score file, so I say nothing more about it |
| Ch 6 the lane at dusk | crickets, neighbours, a frog, a dog, a shop radio | code-made | `dog_bark` via `dogFar` (engine) | `SOUNDSCAPE.lane` `main.js:1466`: `cricketBed` is code-made; `frog`, `radioFar` code-made. Kit has no cricket or frog: MISSING |
| Ch 6, children playing in the lane | children's voices, running steps | MISSING | none | `life.js:104` has the children running and clapping; no voices. Search: children playing outside, distant, CC0, 8 s loop |
| Ch 6, put the bus ticket beside the picture | a ticket set down | engine | `putdown` | carry |
| Journal opens, a memory is written | a page turned | engine | `page` | `uiSound("page")` `main.js:632` plays the kit `page` |
| Goals, taps, dialogue | UI sounds | engine | `uiSound` | `main.js:856, 1019`, `ui.js:105, 279, 296` |
| New story starts, the end | a short phrase | code-made | none | `cue("begin")` `main.js:1586`; `cue("end")` `main.js:958`; music, not effects |

## Missing sounds (copy to docs/TODO.md under "Sound still to do")

- **A 1950s single-deck city bus (Leyland diesel), idle and moving**, interior and exterior, CC0, 6 s loops. For the Parade, the ride and the road.
- **A piston airliner landing and taxiing** (four radial engines, tyre chirp on touchdown), CC0, 6 s plus an idle loop. The kit's `prop_idle` and `prop_cruise` are four-engine props and cover the engine itself; the landing is missing.
- **An aircraft cabin door opening and a set of boarding steps rolling**, CC0, 2 s each.
- **A big crowd cheering and a hush**, with abengs and hand drums as the Gleaner describes (the owner decides about drums): CC0, 8 s. The kit's `crowd` is 3.6 s and `applause` is applause, not a welcome.
- **Cars passing at about 50 km/h** (a 1960s car, a lorry), CC0, 2 s.
- **Crickets and tree frogs at dusk** (a loop), CC0, 6 s. The lane's bed is code-made noise.
- **Children playing at a distance**, CC0, loop.
- Optional: a short free **mento or ska-style instrumental** for the record shop, only if free to use.

## Stand-ins (the kit has something close, but not the real thing)

- If wired: `prop_idle` and `prop_cruise` are a recording of four piston engines in general, not a DC-6 (the kit records only the name "4 Engine Prop" in `tools/audio/sfx-kit.json`). That is a stand-in for the DC-6B.
- If wired: `metal_slam` and `latch` would stand in for a cabin door and a set of steps.
- Nothing recorded plays today, so no stand-in is in use.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: no. The arrival director has no `sounds` list and does not call `sfxCue(what)`. It is not caught by `tests/sfx.mjs` (that test only looks at directors that contain `what === "`).
- [ ] Every new clip added to the kit is CC0 or public domain, has its author and page in `tools/audio/sfx-kit.json`: nothing was added.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Arrival film, the aircraft: kit `prop_idle` and `prop_cruise` through `propEngines(level)` (`engine/audio.js:96`), by how near the aircraft is, in place of the brown-noise channel (`director.js:112-119`). Star Ariel does this already.
- Arrival film, 30 s and 60 to 80 s, the welcome and the salute: kit `crowd` (cue `crowd`) and `applause` (cue `cheer`) as the crowd rises. A director needs `sfxCue(what)` and a `sounds: [[t, "cue"]]` list first.
- Ch 4, `planeFar` before the arrival: kit `prop_cruise` far off, low.
- Ch 3 Parade and ch 4 airport: kit `drum` (the owner decides; see the note at the top).
- Looks `ride1`, `crowd` and `horizon` (`main.js:984, 986, 989`): kit `wind` or `wind_breeze` in place of the engine's code-made `LOOK_SOUNDS.wind` (`engine/look-sounds.js:20`). This is an engine matter and would help every game that uses a wind look.
- Ch 2, buy a newspaper: kit `coins` and `paper` in place of `api.sound("goal")` (`kingston.js:377`).
- Ch 3, climb on the bus: kit `step_wood` and `door_open`.
- Ch 3 road: kit `horse_wagon` or `hoofstep`, only if a dray with an animal is shown.
- Ch 2, the bicycle: kit `bike_bell`, only if a bell moment is added.
