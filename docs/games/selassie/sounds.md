# The Emperor's Arrival, 1966: sound sheet

Written 9 December 2026 from the code in `games/selassie/src/` (nobody has listened to it). Format: `docs/games/_sounds-template.md`. Game doc: `docs/games/selassie.md`.

**Coverage (46 rows, counted by the first source named in each row; updated 10 December 2026 after wiring):** engine 25, kit (wired by the game itself) 9 (three are stand-ins: props, latch and far plane), code-made 7, NOT WIRED 3 (record shop, the bicycle, the dray), MISSING 6 (bus engine, touchdown, steps rolling, cheering with abengs, passing cars, lane insects and children), drums done by the engine.

Since 10 December 2026 `games/selassie/src/` calls `sfx` and `propEngines` itself (`director.js`, `kingston.js`, `main.js`). The arrival film still has no `sounds` list and no `sfxCue` call; it plays kit sounds straight from its own clock, and keeps one code-made crowd noise channel (`chan("white", ...)`). The old brown-noise aircraft channel is gone. Everything else comes from the engine (footsteps, carry, looks, beds) or from `SOUNDSCAPE` (`main.js:1459`), whose small sounds are the engine's `chirp`, `dogFar`, `radioFar`, `carFar`, `hornFar`, `gullCry`, `planeFar`, `frog`. `tests/sfx.mjs` does not check this director, because it only checks directors that contain the text `what === "`.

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
| Ch 2, buy a newspaper from the newsboy | the newsboy calling, paper changing hands | kit | `coins`, `paper` | `Q.act.gleaner` in `kingston.js` plays `coins`, then `paper` 0.25 s later, then the carry's pick-up |
| Ch 2, bread and oranges from the table and the higgler | a fruit or basket set down | engine | `pickup`, `putdown` | via carry |
| Ch 3 the Parade bus bay | a crowd, bus engines idling, a conductor's voice | engine and MISSING | `crowd_walla` layer | `SOUNDSCAPE.parade` `main.js:1463` (`crowd 0.22, traffic 0.15`). The two buses are parked models and make no engine sound: MISSING (see below) |
| Ch 3, Rastafari visitors with drums at the Parade | hand drums, a few beats | code-made (stand-in) | `engine/drums.js` `nyabinghiBed` | **Owner decided 10 December 2026: add it, as Nyabinghi drumming** (bass, fundeh, akete). Plays far off at the Parade, louder near the visitors with drums (`main.js` `audioTick`). A code-made three-drum figure, not a recording by Nyabinghi drummers: replace it when one can be had |
| Ch 3, buy the tickets from the conductor's rack (look) | a ticket plucked from a wooden rack, paper | engine | `paper` | `LOOKSHOTS.buyTicket` `sound: "paper"` `main.js:988`; `LOOK_SOUNDS.paper` plays the kit `paper` twice |
| Ch 3, climb on the bus | steps up and a door | kit | `step_wood`, `door_open` | `Q.act.bus` in `kingston.js`: two steps and a door at 0.5 s |
| Ch 3, the bus ride (cinematic from inside the bus), `ride1` | a diesel bus engine, road noise through open windows, passengers murmuring | MISSING for the engine; engine for the wind | `wind` look sound | `LOOKSHOTS.ride1` `sound: "wind"` `main.js:986`: `LOOK_SOUNDS.wind` is a code-made `noiseHit`. The kit has `wind` and `wind_breeze` loops: NOT WIRED; no bus engine: MISSING |
| Ch 3, the bus ride, passing cars and lorries | cars and lorries passing the windows | MISSING | none | `bus-ride.js` moves a few cars; no sound. Search: car passby, 1960s, CC0, 2 s |
| Ch 3, the bus ride, `ride2`, the harbour on one side | water and a sea breeze | engine | `wave` | `sound: "water"` `main.js:987`; `LOOK_SOUNDS.water` plays the kit `wave` twice |
| Ch 3 Palisadoes road | the harbour, surf, wind, a walking crowd, gulls, an odd car | engine and code-made | `sea_loop`, `wind_breeze`, `crowd_walla` layers; `gull` via `gullCry` | `SOUNDSCAPE.road` `main.js:1464`; `once: pick(gullCry, gullCry, carFar)`; `gullCry` plays the kit `gull` |
| Ch 3, look out over the harbour (look) | water, a fishing canoe's sail, wind | engine | `wave` | `LOOKSHOTS.lookout` `sound: "water"` `main.js:983`. A canoe's small sail makes no sound; fine |
| Ch 3, the gulls flying over the water | gull cries | engine | `gull` | `gulls()` in `kingston.js:480` is visual; the cries come from the bed's `gullCry` |
| Ch 3, walking crowd on the road, drays and carts | wheels, a donkey or horse, voices | NOT WIRED | kit has `horse_wagon`, `donkey`, `hoofstep` | The Gleaner says people came "in drays, in carts"; the road shows a dray prop (`selassie.md`) but no animal moves, so only `horse_wagon` as an ambience; not wired |
| Ch 4 airport, the waiting crowd | thousands waiting: a murmur, wind off the sea, far gulls | engine | `crowd_walla`, `wind_breeze`, `sea_loop` layers; `gull` | `SOUNDSCAPE.airport` `main.js:1465`: `crowd 0.24, wind 0.1, sea 0.04` |
| Ch 4, an aeroplane far off | a four-engine propeller aeroplane, far away | kit (stand-in) | `prop_cruise` | `farPlane` in `main.js` (in `SOUNDSCAPE.airport.once`), far and quiet; the code-made `planeFar` is the fallback. Stand-in: a general four-engine prop, not a DC-6 |
| Ch 4, look across the crowd (look) | wind, flags, voices | engine and code-made | kit has `wind`, NOT WIRED | `LOOKSHOTS.crowd` `sound: "wind"` `main.js:984`; the engine's wind look sound is code-made. Flags and palm fronds rustle: no cloth sound in the kit |
| Ch 4, drums, abengs and singing in the crowd | the welcome as the Gleaner describes it | MISSING | kit has `drum` only | `kit` has `drum` but no abeng and no singing; see "Missing". Do not invent a ceremony |
| Ch 4, "A sound changes the waiting" | the crowd's murmur rises and turns to the sky | engine | crowd bed | stage 46 is a wait; card "A sound across the sky" `main.js:893` has no sound of its own |
| Ch 4, look toward the runway (look) | a windsock lifting in the breeze | engine and code-made | kit has `wind`, NOT WIRED | `LOOKSHOTS.horizon` `sound: "wind"` `main.js:989`, code-made wind |
| Film 0 to 10 s, the aircraft far off and coming down | a DC-6's four piston engines, rising | kit (stand-in) | `prop_idle`, `prop_cruise` via `propEngines` | `sound()` in `director.js` sets the level from the film clock (far and rising to 10 s), half as loud under the narrator; stops on pause, skip and end |
| Film 10 s, touchdown and roll-out | tyres on the runway, engines throttled back | MISSING | none | The kit cue `touchdown` is a jet (`jet_land`), wrong for a propeller airliner. Search: piston airliner landing, tyre chirp, CC0, 6 s |
| Film 15 to 40 s, it taxis in, propellers slowing, stops | engines rumbling, slowing to a stop | kit (stand-in) | `prop_idle` | same call: the level falls from 34 s to 0 at 42 s |
| Film 30 s, the welcome: a big crowd | a great crowd's roar rising | kit and code-made | `crowd` | `sfx("crowd")` once at 30 s in `director.js`; the code-made crowd noise stays under it |
| Film 40 s, boarding steps wheeled to the rear door; the door opens | steps rolling, a metal door swung open | kit (stand-in) | `latch` | one `latch` at 45 s as the door opens (the light warms then too). Steps rolling stays MISSING |
| Film 48 s, Mortimo Planno calms the crowd (no words) | the crowd quietening | none needed | none | left silent by rule (he has no invented words); no sound change is made |
| Film 60 s, Haile Selassie I at the top of the steps, he salutes | a rising cheer, a hush | kit | `applause`, `crowd` | at the salute (62 s) in `director.js`. He stays silent. No drums added in the film |
| Film 73 to 80 s, the crowd's faces, he waves | a long swell of cheering | kit | `applause` | at the wave (81 s) in `director.js` |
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

- `prop_idle` and `prop_cruise` are a recording of four piston engines in general, not a DC-6 (the kit records only the name "4 Engine Prop" in `tools/audio/sfx-kit.json`). That is a stand-in for the DC-6B.
- `latch` (in use) and `metal_slam` (not used) stand in for a cabin door and a set of steps.
- In use now: `prop_idle` and `prop_cruise` (the film's engines and the far plane), `latch` for the cabin door.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: no. The arrival director has no `sounds` list and does not call `sfxCue(what)`. It is not caught by `tests/sfx.mjs` (that test only looks at directors that contain `what === "`).
- [ ] Every new clip added to the kit is CC0 or public domain, has its author and page in `tools/audio/sfx-kit.json`: nothing was added.
- [x] Wired 10 December 2026: built (`--dev`) and autoplayed chapters 2, 3, 4 and 5, `errors: 0`; seen playing: coins, paper, step_wood, door_open, prop_cruise, prop_idle, crowd, latch, applause (the arrival film runs in chapter 4's autoplay).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Ch 3 road: kit `horse_wagon` or `hoofstep`, only if a dray with an animal is shown (none moves).
- Ch 2, the bicycle: kit `bike_bell`, only if a bell moment is added (it is parked).
- Ch 2, the record shop: nothing in the kit is music (`radioFar` stays code-made, never words).
- Film 48 s, Planno calms the crowd: kit `crowd_murmur` could hush it; left silent on purpose.
- Looks `ride1`, `crowd`, `horizon`: the engine's `LOOK_SOUNDS.wind` now plays the kit `wind` already.
