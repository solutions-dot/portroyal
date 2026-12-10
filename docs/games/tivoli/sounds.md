# Tivoli: sound sheet

Written 10 December 2026 from the code (nobody has listened to any of it). Format: `docs/games/_sounds-template.md`. Kit list: `node tools/audio/sfx-list.mjs`.
Game doc: `docs/games/tivoli.md`. Tivoli is Mature 13+ and has its own rules: gunfire is shown at a distance, nobody is hit, no blood. This sheet adds no sound of anyone hurt.

**Coverage (rows in the table below):** engine 13 | kit 3 | code-made 6 | NOT WIRED 9 | MISSING 4 | n/a (nothing to hear) 3 | stand-ins: see "Stand-ins". The "Missing sounds" list also holds two code-made sounds (car, songbird) that a recorded clip would replace.

What the game does in code: `games/tivoli/src/sfx.js` (gunfire, runner steps, bark, birds, ring), `main.js:263-278` (`SOUNDSCAPE`, one set of beds per chapter, set by chapter number only),
`fight.js` (the May 2010 street scene), `film.js` (three films: MOVING, FLAT, WATERFRONT). **None of the three films has a `sounds` list and `film.js` never calls `sfxCue`.**
Look moments (`main.js:74` `playLook`) pass no `sound` name to `lookshot`, so they play no sound of their own.
Chapter beds run from `audioTick` (`main.js:274`), which skips only the street scene (`FIGHT.on`); it has no film check, so the chapter's beds probably go on under a film (not tested).

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every chapter, the player walks | steps on earth (ch 1) or paving (others) | engine | `step_sand`, `step_stone` | `FOOT` in `main.js:279`; `stepSound` in `engine/audio.js` |
| Every chapter, neighbours walking near | their steps, softer and to one side | engine | `step_<ground>` | `engine/crowd-steps.js`, called by `engine/ambient.js` |
| Every chapter, journal page, goal, talk marks | page turn and soft chimes | engine | `page` | `uiSound` (`engine/audio.js:175`) |
| Chapter title and chapter end | a small hand bell | engine | code-made bell | `chapterChime` in `engine/audio.js:242` (code-made, no kit bell used; kit has `bell_small`, left to the engine) |
| Ch 1 Back-o-Wall, lane and yards (about 1963) | a crowded settlement: voices far and near, a breeze | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[1]` sets the crowd and wind beds, recorded loops under them (`bedLayer`) |
| Ch 1, a bird now and then | birds | code-made | none (`chirp`) | `engine/audio.js:71`. Kit has only `gull`. MISSING a recorded songbird (see below) |
| Ch 1, 2, 3, 8, a dog far off | a dog barking down the lane | kit | `dog_bark` | `main.js:263` `once: dogFar`; `dogFar` plays the kit clip, softened with `far` (`engine/audio.js:218`) |
| Ch 1, children playing and women talking at a door | voices, no words | engine | `crowd_walla` | covered by the crowd bed; the people have no voice of their own |
| Ch 2 opens on the MOVING film: a bulldozer pushing along the cleared lane, dust, huts and a new block going up | a diesel engine and tracks, a few knocks from the building site | MISSING | none | `film.js:97`, no `sounds` list. Search: bulldozer or crawler engine, tracks, CC0, loop 6 s. Kit stand-ins would be wrong (`factory`, `quake_loop`). The scaffold has hammering, which is not shown being done |
| Ch 2 courtyard, the new Tivoli (about 1965) | voices, wind, now and then a car or a radio down the road, a dog | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[2]`; the traffic bed is code-made noise (`AU.ch.traffic`) |
| Ch 2, 3, 7, 8, a car passing far off | an engine and tyres on a road | code-made | none (`carFar`) | `engine/audio.js:219`. The kit has no car. MISSING a recorded car pass-by |
| Ch 2, 3, 8, a radio down the road | a few muffled notes, no words | code-made | none (`radioFar`) | `engine/audio.js:227`. Kit has `vinyl_crackle` only; no music is wanted (no invented music) |
| Ch 3 hall, about 1980: the dance troupe warms up with claps and cheers | a few people clapping in a hall | NOT WIRED (kit has `applause`) | `applause` | `life.js:55-57` clips `Clap`, `Cheer`; `applause` is a large hall, so it must be turned well down (a stand-in). No game code plays anything |
| Ch 3 hall: drums by the stage, football cups and banner | nothing: they are props, nobody plays them | n/a | none | `hall.js:77`. Do not add drumming (not shown) |
| Ch 3 and 7, the community centre is indoors | a room tone, the street faint | NOT WIRED (engine has the `room` bed) | `AU.ch.room` | `SOUNDSCAPE[3]` and `[7]` use the street beds (wind, traffic, far dogs, birds, a car) inside a hall. The engine has a `room` bed that is not set here |
| Ch 4 Sunday 23 May 2010, the street waits | a quieter street: wind, a few voices | engine | `wind_breeze`, `crowd_walla` | `SOUNDSCAPE[4]` (low levels) |
| Ch 4, saloons and route taxis drive both ways on the street | each car's engine passing | MISSING | none | `street.js:215` `addTraffic`; only the far traffic bed plays (`traffic: 0.02`). Search: car and minibus pass-by, left to right, CC0, 5 s. A horn tap would suit a taxi: kit has `bike_horn` (a stand-in, not a car horn) |
| Ch 4 ends on the FLAT film: the radio on the table, no words | a very low radio hum or static, no broadcast | MISSING | none | `film.js:127`, the radio is built, nothing plays. Search: old radio static, low, loop, CC0. No voice and no invented news (Tivoli rules: real people never speak) |
| FLAT film: Gran Ivy turns the lamp down | a small switch click | NOT WIRED (kit has `latch`) | `latch` | `film.js:164` (`lamp.intensity`), no sound |
| FLAT film: Gran Ivy draws the curtain across | cloth sliding on a rail | NOT WIRED (kit has `cloth`) | `cloth` | `film.js:165` (the curtain panels move), no sound |
| FLAT film, night outside | night insects, a still night | NOT WIRED (engine has `cricketBed`) | `AU.ch.cricket` | the engine's night insects are not set in `SOUNDSCAPE` or the film (`mixBeds` takes `night`) |
| Ch 5 title card and first seconds, the street before contact | a breeze, far city, a dog, a bird | engine | `wind_breeze`, `crowd_walla` | `SFX.ambience(true)` (`sfx.js:38`) sets the wind and crowd beds, recorded layers under them |
| Ch 5, a bird now and then | birds | code-made | none (`chirp`) | `sfx.js:43` `quietLife` calls `chirp` |
| Ch 5, a dog barks in the quiet street | a dog | NOT WIRED (kit has `dog_bark`) | `dog_bark` | `sfx.js:41` `bark` is a code-made saw-tone bark; the engine's `dogFar` plays the kit clip |
| Ch 5, a helicopter crosses high, twice (seconds -3 to 10 and 36 to 47) | rotor thump, passing, Doppler, muffled at the curtain | engine | `heli_loop` | `rotorSound` in `engine/helicopter.js:61` mixes the kit loop (`:80`) with code-made rotor layers; `fight.js:280` places it. The kit loop is a stand-in for this type (see "Stand-ins") |
| Ch 5, soldiers and police walk in, then run to cover | boots on a road | code-made | none (`SFX.step`) | `fight.js:193` calls `sfx.js:35`, a dull noise tap. Kit has `step_stone` and `step_gravel`: **NOT WIRED (kit has `step_stone`)** for these runners (they are not `ambient.js` people, so `crowd-steps` does not reach them). Counted here as code-made, listed again below |
| Ch 5, both sides fire together from 9 s | rifle fire and pistol shots, near and far, with echo off the buildings | kit | `rifle`, `rifle_far`, `pistol` | `sfx.js:23` `shot()`: recorded first, the code-made crack is the fallback. Calm mode is a third as loud |
| Ch 5, more fighting further off (12 to 38 s) | a distant rattle of shots | kit | `burst` | `sfx.js:31` `rattle()` |
| Ch 5, dust jumps off walls where shots land | a small impact on brick or concrete | MISSING | none | `fx.js` `puff`. Nothing plays for a strike. Search: bullet impact on wall, far, short, CC0 (no ricochet whine of a person hit; the game shows no one hit) |
| Ch 5, the barricade of an overturned minibus and a car at the far end | nothing: nobody touches it | n/a | none | `street.js:136`. No burning is shown, so no fire sound |
| Ch 5, Gran Ivy's curtains close across the balcony view (37 to 41 s) | cloth sliding on a rail, the rotor muffled | NOT WIRED (kit has `cloth`) | `cloth` | `fight.js:316` `makeCurtain`; the rotor is muffled in code (`fight.js:281`), the cloth itself is silent |
| Ch 5, the end: fade and a thin ringing | a thin high tone | code-made | none (`SFX.ring`) | `sfx.js:32`; a sound made for the scene, correct as it is |
| Ch 6 After, the courtyard in 2010 | quiet: wind and few voices | engine | `wind_breeze`, `crowd_walla` | `SOUNDSCAPE[6]` (`once: chirp`, so a bird only) |
| Ch 6 look moment: neighbours stand close and talk low | low murmur of people, close | NOT WIRED (kit has `crowd_murmur`) | `crowd_murmur` | `ch1.js` look for ch 6; `playLook` passes no sound |
| Ch 7, 2016 to 2017 (community centre again) | indoor quiet, a car outside | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[7]`; same indoors fault as ch 3 (see room tone above) |
| Ch 8 Tivoli today, the street, benches and murals | voices, a breeze, far traffic, a car, a radio, a dog | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[8]` plus `dogFar` (kit) and `carFar`, `radioFar`, `chirp` (code-made) |
| Ch 8 look moment: the sunrise painted on the wall | a still moment | n/a | none | `playLook` passes no sound; none needed |
| Ch 8 ends on the WATERFRONT film: Kingston Harbour at sunset, ships at anchor, palms | harbour water lapping, a breeze, gulls | NOT WIRED (kit has `sea_loop`, `wave`, `gull`) | cue `wave`, cue `gull`, `sea_loop` | `film.js:170` builds the sea and ships and plays nothing; `SOUNDSCAPE[8]` has no sea bed, so the beds heard there (if they run) are street crowd and traffic. Wire `setG(AU.ch.sea, ...)` or `sfxCue('wave')` and `sfxCue('gull')` |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do")

- Bulldozer or crawler tractor engine and tracks (loop 6 s, CC0): the MOVING film (ch 2).
- Car and route-taxi minibus passing on a street, both directions (CC0, about 5 s): ch 4 traffic, `carFar`, ch 8. The code-made `carFar` is the only car sound now.
- Old radio static or a faint hum, no voice (CC0, loop): the FLAT film (ch 4).
- Recorded songbird or doctor bird (CC0): replace the code-made `chirp` in every chapter and the street scene. Kit has only `gull`.
- A small bullet impact on brick or concrete, far off (CC0): the street scene's dust puffs.

## Stand-ins (the kit has something close, but not the real thing)

- `rifle`, `rifle_far`, `burst` (Gold Tape "G35" rifle tapes) for the M16-type rifles and the pistols of 2010: generic gunfire, not the real weapons. `pistol` likewise.
- `heli_loop` (OpenGameArt "helicopter sfx") for the Defence Force utility helicopter. The game's own words say "a utility helicopter" because no source names the type.
- Planned (not yet wired): `applause` for a few people clapping in the hall (ch 3); it is a big-hall recording.
- Planned (not yet wired): `bike_horn` for a taxi horn; it is a bicycle horn.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first). **Not true yet for Tivoli**: `film.js` has no director, no `sounds` list and no `sfxCue` call.
- [ ] Every new clip added to the kit is CC0 or public domain (none added here).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Ch 5 runners' boots: `step_stone` (or `step_gravel`) instead of the code-made tap, `sfx.js:35` `step`, called from `fight.js:193`.
- Ch 5 dog in the quiet street: `dog_bark` instead of the code-made `bark`, `sfx.js:41`.
- Ch 5 curtains closing (`fight.js:316` `makeCurtain`, 37 to 41 s): `cloth`.
- FLAT film (ch 4 end): `cloth` for the curtain, `latch` for the lamp, and the engine's cricket bed for the night outside.
- WATERFRONT film (ch 8 end): `sea_loop` bed (or `setG(AU.ch.sea)`), cue `wave`, cue `gull`.
- Ch 3 hall: `applause` very quiet for the troupe's claps (a stand-in); the engine `room` bed under ch 3 and ch 7, which are indoors.
- Ch 6 look moment: `crowd_murmur`.
- Films in general: `film.js` never calls `sfxCue`; giving the three films a `sounds` list would make all of the above possible with one line each.
