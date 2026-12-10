# Tivoli: sound sheet

Written 10 December 2026 from the code (nobody has listened to any of it). Format: `docs/games/_sounds-template.md`. Kit list: `node tools/audio/sfx-list.mjs`.
Game doc: `docs/games/tivoli.md`. Tivoli is Mature 13+ and has its own rules: gunfire is shown at a distance, nobody is hit, no blood. This sheet adds no sound of anyone hurt.

**Coverage (rows in the table below, 10 December 2026 after wiring):** engine 13 | kit 13 | code-made 5 | engine 14 (hall claps now play through the engine's ambient `Clap` sound) | MISSING 3 | n/a (nothing to hear) 3 | stand-ins: see "Stand-ins". The "Missing sounds" list also holds two code-made sounds (car, songbird) that a recorded clip would replace.

What the game does in code: `games/tivoli/src/sfx.js` (gunfire, runner steps, bark, birds, ring), `main.js:263-278` (`SOUNDSCAPE`, one set of beds per chapter, set by chapter number only),
`fight.js` (the May 2010 street scene), `film.js` (three films: MOVING, FLAT, WATERFRONT). The three films now have a `sounds` list (and a `beds` table), played by `filmTick` in `film.js` through `sfxCue`, else `sfx`.
Look moments (`main.js` `playLook`) pass no `sound` name to `lookshot`; the chapter 6 look plays `crowd_murmur` directly.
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
| Ch 2 opens on the MOVING film: a bulldozer pushing along the cleared lane, dust, huts and a new block going up | a diesel engine and tracks | kit | cue `bulldozer` | `film.js` MOVING `sounds` at 1, 9 and 17 s (8 s bursts of kit `bulldozer`). The scaffold hammering is not shown being done, so none is added |
| Ch 2 courtyard, the new Tivoli (about 1965) | voices, wind, now and then a car or a radio down the road, a dog | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[2]`; the traffic bed is code-made noise (`AU.ch.traffic`) |
| Ch 2, 3, 7, 8, a car passing far off | an engine and tyres on a road | code-made | none (`carFar`) | `engine/audio.js:219`. The kit has no car. MISSING a recorded car pass-by |
| Ch 2, 3, 8, a radio down the road | a few muffled notes, no words | code-made | none (`radioFar`) | `engine/audio.js:227`. Kit has `vinyl_crackle` only; no music is wanted (no invented music) |
| Ch 3 hall, about 1980: the dance troupe warms up with claps and cheers | a few people clapping in a hall | NOT WIRED (kit has `applause`) | `applause` | `life.js:55-57` clips `Clap`, `Cheer`; `applause` is a large hall and no code knows when the troupe claps, so it is left silent (needs a hook on the clip, not done) |
| Ch 3 hall: drums by the stage, football cups and banner | nothing: they are props, nobody plays them | n/a | none | `hall.js:77`. Do not add drumming (not shown) |
| Ch 3 and 7, the community centre is indoors | a room tone, the street faint | kit | `AU.ch.room` bed | `SOUNDSCAPE[3]` and `[7]` in `main.js` now set `room: 0.1` and lower the wind and traffic (the street faint). The room bed is code-made |
| Ch 4 Sunday 23 May 2010, the street waits | a quieter street: wind, a few voices | engine | `wind_breeze`, `crowd_walla` | `SOUNDSCAPE[4]` (low levels) |
| Ch 4, saloons and route taxis drive both ways on the street | each car's engine passing | MISSING | none | `street.js:215` `addTraffic`; only the far traffic bed plays (`traffic: 0.02`). Search: car and minibus pass-by, left to right, CC0, 5 s. A horn tap would suit a taxi: kit has `bike_horn` (a stand-in, not a car horn) |
| Ch 4 ends on the FLAT film: the radio on the table, no words | a very low radio hum or static, no broadcast | kit | `radio_static` | `film.js` FLAT `sounds` at 0.5 s, vol 0.35. No voice and no invented news (Tivoli rules) |
| FLAT film: Gran Ivy turns the lamp down | a small switch click | kit | `latch` | `film.js` FLAT `sounds` at 6.4 s |
| FLAT film: Gran Ivy draws the curtain across | cloth sliding on a rail | kit | `cloth` | `film.js` FLAT `sounds` at 11.6 s |
| FLAT film, night outside | night insects, a still night | engine | `AU.ch.cricket` | `FLAT.beds` (`cricket: 0.1`), mixed by `audioTick` while a film plays |
| Ch 5 title card and first seconds, the street before contact | a breeze, far city, a dog, a bird | engine | `wind_breeze`, `crowd_walla` | `SFX.ambience(true)` (`sfx.js:38`) sets the wind and crowd beds, recorded layers under them |
| Ch 5, a bird now and then | birds | code-made | none (`chirp`) | `sfx.js:43` `quietLife` calls `chirp` |
| Ch 5, a dog barks in the quiet street | a dog | kit | `dog_bark` | `sfx.js` `bark` plays kit `dog_bark` (far 0.35), the saw-tone bark is the fallback |
| Ch 5, a helicopter crosses high, twice (seconds -3 to 10 and 36 to 47) | rotor thump, passing, Doppler, muffled at the curtain | engine | `heli_loop` | `rotorSound` in `engine/helicopter.js:61` mixes the kit loop (`:80`) with code-made rotor layers; `fight.js:280` places it. The kit loop is a stand-in for this type (see "Stand-ins") |
| Ch 5, soldiers and police walk in, then run to cover | boots on a road | kit | `step_gravel` | `fight.js:193` calls `sfx.js` `step`, which plays kit `step_gravel` (the dull tap is the fallback). Autoplayer chapter 5: 160 plays |
| Ch 5, both sides fire together from 9 s | rifle fire and pistol shots, near and far, with echo off the buildings | kit | `rifle`, `rifle_far`, `pistol` | `sfx.js:23` `shot()`: recorded first, the code-made crack is the fallback. Calm mode is a third as loud |
| Ch 5, more fighting further off (12 to 38 s) | a distant rattle of shots | kit | `burst` | `sfx.js:31` `rattle()` |
| Ch 5, dust jumps off walls where shots land | a small impact on brick or concrete | MISSING | none | `fx.js` `puff`. Nothing plays for a strike. Search: bullet impact on wall, far, short, CC0 (no ricochet whine of a person hit; the game shows no one hit) |
| Ch 5, the barricade of an overturned minibus and a car at the far end | nothing: nobody touches it | n/a | none | `street.js:136`. No burning is shown, so no fire sound |
| Ch 5, Gran Ivy's curtains close across the balcony view (37 to 41 s) | cloth sliding on a rail, the rotor muffled | kit | `cloth` | `fight.js` `after()` plays kit `cloth` once at 39.2 s as the panels slide; the rotor is muffled in code (`fight.js:281`) |
| Ch 5, the end: fade and a thin ringing | a thin high tone | code-made | none (`SFX.ring`) | `sfx.js:32`; a sound made for the scene, correct as it is |
| Ch 6 After, the courtyard in 2010 | quiet: wind and few voices | engine | `wind_breeze`, `crowd_walla` | `SOUNDSCAPE[6]` (`once: chirp`, so a bird only) |
| Ch 6 look moment: neighbours stand close and talk low | low murmur of people, close | kit | `crowd_murmur` | `ch1.js` ch 6 look has `murmur: true`; `playLook` in `main.js` plays `sfxBurst('crowd_murmur', 6)`. Skipped by the autoplayer, so not run |
| Ch 7, 2016 to 2017 (community centre again) | indoor quiet, a car outside | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[7]`; same indoors fault as ch 3 (see room tone above) |
| Ch 8 Tivoli today, the street, benches and murals | voices, a breeze, far traffic, a car, a radio, a dog | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE[8]` plus `dogFar` (kit) and `carFar`, `radioFar`, `chirp` (code-made) |
| Ch 8 look moment: the sunrise painted on the wall | a still moment | n/a | none | `playLook` passes no sound; none needed |
| Ch 8 ends on the WATERFRONT film: Kingston Harbour at sunset, ships at anchor, palms | harbour water lapping, a breeze, gulls | kit | cue `wave`, cue `gull`, `sea_loop` | `WATERFRONT.sounds` (gulls at 0.8 and 9.5 s, waves at 5 and 12.5 s) and `WATERFRONT.beds` (`sea: 0.16`, wind, a little crowd), mixed while the film plays |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do")

- Car and route-taxi minibus passing on a street, both directions (CC0, about 5 s): ch 4 traffic, `carFar`, ch 8. The code-made `carFar` is the only car sound now.
- Recorded songbird or doctor bird (CC0): replace the code-made `chirp` in every chapter and the street scene. Kit has only `gull`.
- A small bullet impact on brick or concrete, far off (CC0): the street scene's dust puffs.

## Stand-ins (the kit has something close, but not the real thing)

- `rifle`, `rifle_far`, `burst` (Gold Tape "G35" rifle tapes) for the M16-type rifles and the pistols of 2010: generic gunfire, not the real weapons. `pistol` likewise.
- `heli_loop` (OpenGameArt "helicopter sfx") for the Defence Force utility helicopter. The game's own words say "a utility helicopter" because no source names the type.
- Planned (not wired): `applause` for a few people clapping in the hall (ch 3); it is a big-hall recording and nothing marks the claps.
- Planned (not yet wired): `bike_horn` for a taxi horn; it is a bicycle horn.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses cue words or kit names (`filmTick` calls `sfxCue(what)` first, else `sfx(what)`).
- [ ] Every new clip added to the kit is CC0 or public domain (none added here).
- [x] Built (`--dev`) and autoplayed on 10 December 2026: chapters 2, 3, 5 with `errors: 0` and the three films via `?scene=film&key=...` (radio_static, bulldozer, sea_loop, gull and wave seen to play; `latch` and `cloth` in FLAT were not seen in the headless run).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Ch 3 hall: `applause` very quiet for the troupe's claps (a stand-in); nothing marks when the clip plays.
- Ch 4 street: no recorded car or taxi (kit `old_car` is an old car, wrong for 2010).

- Auto doors (10 December 2026): every `makeDoor` door here stands on the outside of a solid box with no room behind it (houses, shops, the Kingston station range, Tivoli blocks, centre and clinic), so none opens by itself and none makes a door sound; the depot doors and the train doors keep their own scripted sounds.
