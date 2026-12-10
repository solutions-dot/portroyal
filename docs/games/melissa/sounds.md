# Hurricane Melissa: sound sheet

Written 10 December 2026 from the code (nobody has listened to any of it). Format: `docs/games/_sounds-template.md`. Kit list: `node tools/audio/sfx-list.mjs`.
Game doc: `docs/games/melissa.md`. All ages. Nobody is hurt on screen, so this sheet lists no sound of anyone hurt; people are heard only as the crowd bed and the storyvoice.

**Coverage (rows in the table below):** engine 11 | kit 10 | code-made 24 | NOT WIRED (silent, kit has it) 0 | MISSING 1 (the baby; rain, hull and radio static are code-made stand-ins with a recorded clip still MISSING, see the list below) | n/a (nothing to hear) 5 | of the code-made rows, 17 have a kit sound that fits and is not wired (marked in the Note column) | stand-ins: see "Stand-ins".

What the game does in code: `games/melissa/src/sfx.js` (code-made weather beds and one-shots, with the kit under some of them), `main.js:1116` (`SOUNDSCAPE`, the beds of each place),
`main.js:805` (`BEDS_BY` and the storm levels `SB_GROAN`, `SB_LIGHT`, `SB_PEAK`), `main.js:319` (`LOOK_SFX`, the sounds of four looks), and the scripted scenes (`stormRun` `main.js:918`, `kingstonCutaway` `main.js:899`,
`afterFilm` `main.js:965`, `ON[63]` the helicopter `main.js:1048`, `lightsBack` `main.js:1060`). The game has no `director.js` and no film `sounds` list: its scenes call `SFX.*` directly.
The header of `sfx.js` still says "chainsaw"; there is no chainsaw anywhere in the code, and none is shown. The generator bed (`gen`) is built in `sfx.js:26` but no `BEDS_BY` or `SB` entry ever sets it: it never plays.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, the player walks | steps by ground: sand (1951 yard), wood (rooms), stone (hall, Kingston), grass (the rest) | engine | `step_sand`, `step_wood`, `step_stone`, `step_grass` | `FOOT` `main.js:1118` |
| Every place, neighbours walking near | their steps | engine | `step_<ground>` | `engine/crowd-steps.js` via `engine/ambient.js` |
| Go inside with your family (yard to the block house or the church hall), and out again | a door opening and closing behind you | NOT WIRED (kit has `door_open`, `door_close`) | `door_open`, `door_close` | `main.js:797` changes place with a fade (`transition`). The doors are built (`doors.js`, `engine/door.js` `makeDoor`) but no code calls `swingDoor`, so they never open and the engine's door sound never plays. Counted as NOT WIRED |
| Journal page, goals, quiz answers | page turn, small chimes | engine | `page` | `uiSound` |
| Yard 1951 (Charlie, near Kingston), the sea to the south | surf, a gull now and then, a bird | kit | `sea_loop`, `gull` | `SOUNDSCAPE.yard51`: the `sea` bed carries the recorded `sea_loop` layer; `gullCry()` plays kit `gull`; `chirp()` is code-made |
| Yard 1951, `surf` bed | breaking surf | code-made | none | `AU.ch.surf` is noise in a band; the kit has `wave` (a one-shot) but no surf loop |
| Yard 1951, haul the canoe up the beach | a hull dragging on sand, a thump | code-made | none (`SFX.thump`) | `main.js:795`; kit has `thud` for the thump, **NOT WIRED**; a dragged hull on sand is MISSING |
| Yard 1951 and 1988, fill the water drum | water poured, a drum filling | code-made | none (`SFX.pourWater`) | `main.js:713` (look `drum`); kit has `pour` and `dip`: **NOT WIRED (kit has `pour`)** |
| Yard 1951 and 1988, nail a board over the window | hammer on nails | code-made | none (`SFX.hammerTap`) | `main.js:606`; kit has `hammer` (3 clips) and `engine/audio.js` `hammer()` plays it: **NOT WIRED (kit has `hammer`)** |
| Yard 1988, take in the washing | cloth pulled off a line | code-made | none (`SFX.bag`) | `main.js:796`; kit has `cloth`: **NOT WIRED (kit has `cloth`)** |
| Yard 1988 and Kingston 1988, a quiet street | distant crowd, a bird | engine | `crowd_walla` | `SOUNDSCAPE.yard88` (crowd 0.04, `chirp`) |
| Rooms 1951 and 1988, before the storm | a still room, the sea faint (1951) | engine | `AU.ch.room` bed | `SOUNDSCAPE.room51`, `room88`; the room bed is code-made (a low hum) |
| Yard 2025 (Breadnut Corner, before Melissa), the bed | a village: voices low, a breeze | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE.yard25`; the weather beds `BEDS_BY.calm` add `bedLoop` wind (`sfx.js:42`) |
| Yard 2025, buy water and tins at the shop | coins and tins | kit | `clink` | `main.js:764` `SFX.clink` (engine `clink` plays kit `clink`); kit also has `coins`: **NOT WIRED (kit has `coins`)** for the coins |
| Yard 2025, fill the buckets at the standpipe | tap water into a bucket | code-made | none (`SFX.pourWater`) | `main.js:554` (look `buckets`, one pour per bucket); kit has `pour`, `stream`, `dip`: **NOT WIRED (kit has `pour`)** |
| Yard 2025, board up the window | hammer | code-made | none (`SFX.hammerTap`) | as 1951; **NOT WIRED (kit has `hammer`)** |
| Yard 2025, pack the go-bag | plastic bag, papers | code-made | none (`SFX.bag`) | `main.js:767`; kit has `paper`, `cloth`: **NOT WIRED (kit has `paper`)** |
| Yard 2025, hand up the nails, Mr Raymond on the ladder | a hammer on the roof | code-made | none (`SFX.hammerTap`) | `main.js:680` look `roof`; **NOT WIRED (kit has `hammer`)** |
| Yard 2025, listen to the radio (look `radio`) | a radio being tuned, then a voice | code-made | none (`SFX.radioTune`) | `main.js:320`; sweeps and tones. The voice is the storyvoice. Kit has no radio static: MISSING (see below) |
| Yard 2025, the church hall in the village, the people gather | a crowd under a roof, low | engine | `crowd_walla` | `SOUNDSCAPE.hall` (crowd 0.2) |
| Hall, set out water and blankets (look `supplies`) | water pouring, cloth | code-made | none (`SFX.pourWater`) | `main.js:645`; **NOT WIRED (kit has `pour`, `cloth`)** |
| Hall, ON[42] the evening and night: sleeping people, "a baby cries" | a low hall, wind outside, a baby crying faintly | MISSING | none | `main.js:862`. The caption says a baby cries; nothing plays it. Search: baby crying, distant, short, CC0. Not distress: a single quiet cry |
| Storm scenes, wind rising from calm to gale to peak | a breeze, then a gale, then the hurricane roar | kit | `wind_breeze`, `wind_gale`, `wind_storm` | `sfx.js:42-44` `bedLoop` driven by the wind level, under the code-made wind, howl and roar beds |
| Storm scenes, rain | rain on zinc and ground, heavier at the peak | code-made | none | `rain`, `rain2` beds (white noise, `sfx.js:20`); the kit has **no rain**: MISSING a recorded rain loop (and rain on a zinc roof) |
| Storm scenes, the roof rattles | loose zinc rattling | code-made | none | `rattle` bed (chopped noise); kit has no rattle loop. `pipes` is used for the one-shot clang |
| Storm, the roof groans (b[1]) | timber and zinc groaning | code-made | none (`SFX.roofGroan`) | `main.js:932`; two code-made creaks. Kit has `creak` (3), `ship_creak` (2), `wood_break`: **NOT WIRED (kit has `creak`, `ship_creak`)** |
| Storm, a zinc sheet bangs (lights go; each sheet torn off the roof) | a metal clang, placed where the sheet is | kit | `pipes` | `sfx.js:54` `zincBang`: kit `pipes` first, then a code-made bang on top; `main.js:886` places it with `placeAt` |
| Storm, a gust sweeps across the room | a wind gust from one ear to the other | code-made | none (`SFX.gust`) | `sfx.js:61`; kit has `wind` (3.3 s): **NOT WIRED (kit has `wind`)** as a layer |
| Storm, the lights go out | a click or a pop, then dark | n/a | none | `main.js:933`: only the flash of light, no sound. Kit has `latch`; **NOT WIRED (kit has `latch`)** if a switch click is wanted |
| Storm, the peak: a tree cracks and falls | a trunk splitting | kit | `tree_crash` | `sfx.js:55` `treeCrack` plays kit `tree_crash`, code-made fallback |
| Storm, flying sheets and what they hit | bricks, glass, splinters, bins, a clang | kit | `bricks`, `glass_break`, `splinters`, `bins`, `pipes` (cue `debris`) | `main.js:893` `SFX.debris`; `sfx.js:66` |
| Storm, thunder far off | a roll of thunder | kit | `thunder` | `main.js:1175` `thunderRoll` when `WIND.k > 0.7` and lightning |
| Storm hall, people on the pews are scared (clips `Scared`, `Terrified`) | a murmur of fear | n/a | none | `main.js:939`. Nobody is hurt; no sound of a person in distress is added |
| Storm hall, a hymn (chapter 3 night only) | people singing a hymn | code-made | none (`hymn` bed) | `sfx.js:29` slow triangle chords through a low-pass; wordless, no voices. A stand-in for singing (see "Stand-ins") |
| Gilbert, the Kingston cutaway: a wall, a lawn, a car, the one satellite dish | storm wind, rain, a dish torn off its post with a clang | kit | `pipes` (via `zincBang`), `wind_storm` | `main.js:908`; wind and rain are the `SB` beds (no street crowd, as the comment says) |
| Gilbert cutaway, zinc sheets thrown across crowded yards | sheets clanging and landing | kit | `pipes`, `debris` group | `main.js:909-910` `STORM.throwSheet` and `skyDebris`; sound of landing is `SFX.debris` only in `skyDebris` (the cutaway's own `throwSheet` calls make no sound of their own) |
| The morning after (ch 4 aerial film `afterFilm`, ch 1 and 2 morning rooms) | a washed quiet, a little wind, birds, far voices clearing | engine | `wind_breeze`, `crowd_walla` | `setBedsFor('after')` and `SOUNDSCAPE.after` (crowd 0.09; `dogFar` kit or `chirp`); the film plays its cinematic bed (music) but has no `sounds` list |
| After place, look at the fallen mango tree | a trunk settling, earth falling in clods | code-made | none (`LOOK_SFX.tree`) | `main.js:321`: `shipCreak` (kit `ship_creak` through the engine) plus code-made earth thuds. Counted as kit for the creak; the clods are code-made |
| After place, look at the house with half its roof | loose zinc knocking on a wall plate | code-made | none (`LOOK_SFX.house`) | `main.js:322`; kit `pipes` or `clink` would suit: **NOT WIRED (kit has `pipes`)** |
| After place, keep away from the fallen wire (card) | nothing: a wire lying still | n/a | none | `main.js:777` card only. No spark or buzz is shown, so none is added |
| After place, roll the log off the lane (look `log`) | a heavy log rolling and landing | code-made | none (`SFX.thump(0.11)`) | `main.js:1022`; kit has `wood_fall`, `thud`: **NOT WIRED (kit has `wood_fall`)** |
| After place, fill buckets at the water truck | water from the truck's outlet | code-made | none (`SFX.pourWater`) | `main.js:563` (look `buckets`, same as the standpipe); **NOT WIRED (kit has `pour`)**. The truck (`engine/roadcars.js`) stands still; its engine is not shown running |
| After place, hold the tarp rope, blue tarp over the roof | tarp cloth, rope pulled | code-made | none (`SFX.bag`) | `main.js:780`; **NOT WIRED (kit has `cloth`)** |
| After place, give food to Miss Hyacinth (look `meal`) | a plate set down, a spoon | kit | `clink` | `main.js:749` `SFX.clink`; kit also has `putdown`, which the action button already plays |
| After place, ON[63] "Something is coming": a helicopter flies in low and passes | rotor thump louder as it nears, passing, fading | code-made | none (`heli` bed) | `main.js:1052` `setBedsFor('heli')` sets the code-made `heli` bed (`sfx.js:27`), steady, not placed in space. The engine's `rotorSound()` (kit `heli_loop` mixed in, placed and Doppler-shifted; used by Tivoli, `engine/helicopter.js:61`) is **NOT WIRED (kit has `heli_loop`)** |
| After place, lights come back: "Click. The light comes on. Everyone cheers!" | a switch click, then people cheering | code-made | none (`SFX.chime(520)`) | `main.js:1061`. A chime stands for the click. Kit has `latch` and `applause` (cue `cheer`): **NOT WIRED (kit has `latch`, `applause`)** |
| After place, ch 6 phone call to Uncle Delroy (Jordan at the church with the dish) | a phone ringing, then the call | n/a | none | `content.js:235-236` dialogue only; no ring is played. Kit has `phone`: **NOT WIRED (kit has `phone`)** if a ring is wanted |
| Today, Ready Plan board (look `plan`) | a few small tones as the points light | code-made | none (`LOOK_SFX.plan`) | `main.js:323`; tones, a UI sound. Fine as it is |
| Today, pack the family kit (look `kit`) | things set in a bag | n/a | none | `main.js:1075` look has no `sound`; the action button's `Pack the...` label plays `pickup`/`putdown` through the engine |
| Today, village bed | voices, a little traffic, birds | engine | `crowd_walla`, `wind_breeze` | `SOUNDSCAPE.today` (crowd 0.13, traffic 0.05, `chirp`) |
| Chapter title and end | a small hand bell | engine | code-made bell | `chapterChime` (`engine/audio.js:242`) |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do")

- Rain: a recorded loop of steady rain, and rain on a zinc roof (CC0). Every storm scene uses code-made noise now.
- A baby crying, far and brief (CC0), for the hall night in chapter 3 (`main.js:862`).
- A boat hull dragged on sand (CC0, 2 s), for the canoe in 1951.
- A radio being tuned with static and a short voice-less hum (CC0), to replace the code-made `radioTune`.
- Optional: a recorded surf loop (the kit has only `wave` one-shots and `sea_loop`).

## Stand-ins (the kit has something close, but not the real thing)

- The hymn is code-made wordless chords (`sfx.js:29`), a stand-in for people singing. Do not replace it with a recorded hymn unless one is CC0 and fits the church of the story.
- `pipes` (an iron-pipe drop) is the clang of a zinc sheet; `tree_crash` for a mango tree; `bricks`, `glass_break`, `bins` for debris: generic recordings, close in kind.
- `wind_gale` and `wind_storm` stand for a hurricane's wind; they are not Jamaican hurricane recordings.
- Planned, not wired: `heli_loop` for the Defence Force helicopter (generic, not the type).

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above. **Melissa has no director and no `sounds` list**; its scenes call `SFX.*` directly.
- [ ] Every new clip added to the kit is CC0 or public domain (none added here).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- `door_open`, `door_close` when the family goes inside (`main.js:797`, `transition`); no door in the game opens, so none ever plays.
- `pour` (or `dip`, `stream`) for every `SFX.pourWater` call: fill the drum (`main.js:713`), buckets at the standpipe (`:554`), the hall supplies (`:650`) and the water truck (`:563`).
- `hammer` for every `SFX.hammerTap` call: boards on the windows (`main.js:606`, `:686`) and the nails for Mr Raymond on the roof (`main.js:680`).
- `cloth` or `paper` for every `SFX.bag` call: the washing (`main.js:796`), the go-bag (`:767`), the tarp rope (`:780`).
- `coins` for buying water and tins (`main.js:764`).
- `creak`, `ship_creak`, `wood_break` for `SFX.roofGroan` (`main.js:932`).
- `wind` over `SFX.gust` (`main.js:934`, `:908`).
- `wood_fall` or `thud` for the log (`main.js:1022`) and the canoe thump (`main.js:795`).
- `pipes` for the loose zinc against the house in the look (`main.js:322`).
- `heli_loop` through the engine's `rotorSound()` for the chapter 6 helicopter (`main.js:1052`), instead of the steady code-made `heli` bed.
- `latch` for the light click and `applause` (cue `cheer`) for the cheer when the light comes back (`main.js:1061`).
- `phone` if a ring is wanted for Jordan's call to Uncle Delroy.
- The generator bed (`sfx.js:26`) is built and never set: remove it or give it a scene.
