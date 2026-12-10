# Eventide 1980: sound sheet

Written 9 December 2026 from the code in `games/eventide/src/` (no sound was listened to). Format: `docs/games/_sounds-template.md`. Game doc: `docs/games/eventide.md`.

**Coverage (45 rows, counted by the first source named in each row):** engine 17, kit (wired by the game itself) 0, code-made 19, NOT WIRED (nothing plays, the kit has a sound) 3, MISSING 4, none needed 2, stand-in in use 0. Ten rows say NOT WIRED somewhere (the game plays a code-made sound, or nothing, where the kit has a fitting one); they are listed at the end. One row is mixed (a flower set down is engine, the hymn is MISSING).

Eventide plays no recorded sound from its own code: `games/eventide/src/` has no call to `sfx`, `sfxCue` or `sfxBurst` and no film cue list (the game has no `FILMS`; its scenes are `cut()` camera moves in `main.js`). Everything it makes itself is code-made from `engine/audio.js`. The kit and the engine supply the rest.

Rule for this game (`docs/games/eventide.md`, "How the fire is told"): sound can be big but never distressing. No screams, no cries of pain. So the fire chapter lists engines, the roar, crackle, a far siren, neighbours calling and a hymn only.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All chapters, walking | footsteps by ground: stone on the road and avenue, wood in the ward, grass in the parks | engine | `step_stone`, `step_wood`, `step_grass` | `FOOT` in `main.js:696` and `stepSound` at `main.js:735`; `stepSound` plays the kit step (engine) |
| All chapters, other people walking near you | soft steps from people who walk within 11 m | engine | `step_stone` etc. (`engine/crowd-steps.js`) | Reaches only people moved by `engine/ambient.js`. The scripted walks (the children's run in chapter 4, Gran leading in chapter 1, the dawn bus) are tweens and follow code, not checked to make steps: not verified |
| Ch 1 Slipe Pen Road, day | far traffic, wind, voices | engine | crowd, wind beds with recorded layer (`crowd_walla`, `wind_breeze`) | `SOUNDSCAPE[0]` `main.js:692`: `wind 0.06, crowd 0.08, traffic 0.07`; `setG` under them plays the layers (`engine/audio.js:144`). The traffic bed is code-made noise |
| Ch 1, now and then | a bird, a far car, a far dog | code-made | none | `chirp`, `carFar`, `dogFar` in `SOUNDSCAPE[0].once`. `dogFar` plays the kit `dog_bark` itself when the kit has loaded (`engine/audio.js:218`), so the far dog is engine-kit; the bird and car stay code-made |
| Ch 1, the yard dog on Slipe Road | a soft bark now and then when you are close | engine | `dog_bark` (`engine/dogs.js:36`) | The dog is built in `places.js:320`; shown only in chapters 1 and 2 |
| Ch 1, the No. 43 bus at the stop | a diesel bus idling at the kerb | MISSING | none | Bus is parked and silent. Search: diesel bus idle, 1970s, CC0, 5 s loop |
| Ch 1, a car parked or passing | (cars at the kerb are parked, nothing drives except the bus at dawn) | none needed | none | Parked cars `places.js:228`. The far car in the bed covers the traffic |
| Ch 1, Gran and the gateman | voices only (the story voice) | engine | not a kit sound | Spoken lines go through `engine/storyvoice.js`, not the kit |
| Ch 1, the iron gate | the gate leaves are open and fixed | none needed | none | `places.js:242`, gates are not animated in chapter 1 |
| Ch 1, read the letter (look) | paper slides out and unfolds | code-made | kit has `paper`, NOT WIRED | `LOOK_SFX.paper` `main.js:377` uses `noiseHit`. The kit has `paper` (3 variants); the engine's own `LOOK_SOUNDS.paper` plays it, but this game passes its own `sounds: LOOK_SFX` that replaces it. NOT WIRED (kit has `paper`) |
| Ch 1, the letter in your hands | a short rustle as it opens | code-made | kit has `paper`, NOT WIRED | same look, same line as above |
| Ch 2 inside the ward | a quiet room: low murmur, a fan or distant radio | engine | `crowd_murmur` is not wired here | `SOUNDSCAPE[1]` `main.js:692`: `room 0.12, crowd 0.04`. The `room` bed is code-made; the `crowd` bed plays the recorded layer (engine) |
| Ch 2, now and then | a bird outside | code-made | none | `chirp` only |
| Ch 2, tidy up: pick up each thing, put it back | lifting and setting down a small thing | engine | `pickup`, `putdown` | `pickUp(0.3)` and `putDown(0.3)` at `main.js:572-573`; both play the kit sound (`engine/audio.js:208-209`) |
| Ch 3 dusk, outside | the first crickets, wind, far traffic | code-made | none | `SOUNDSCAPE[2]`: `cricket 0.05` bed is code-made. The kit has no cricket loop: MISSING (see below) |
| Ch 3, the radio on the veranda (look) | a dial turned, hiss, then a far voice you cannot make out | code-made | none | `LOOK_SFX.radio` `main.js:378` (`noiseHit` and `tone`). The kit has `vinyl_crackle` (a record, wrong) and `phone`; neither fits a radio. Leave as code-made |
| Ch 3, the evening hymn from the ladies | Miss Dora and the ladies singing quietly | MISSING | none | The script has Miss Dora "sing for the ladies at night" and "the evening hymn" (`content.js:125`), but nothing plays. Search: women singing a hymn quietly, humming, CC0 or public domain, 10 s. Real singing, no cries |
| Ch 3, say goodnight | the dialogue tap | engine | UI tap sound (`uiSound('tap')`, `main.js:452`) | code-made UI sound in the engine |
| Ch 4, the night, siren | a far siren, rising and falling | code-made | none | `main.js:703`: two `tone` sweeps every 2.4 s, level from `SIREN`. Kit has no siren: MISSING a real one (see below) |
| Ch 4, the ward burning | a low roar, crackle, a wood timber settling | code-made | kit has `fire_loop`, `fire`, NOT WIRED | The `room` bed is made louder with the fire's level (`main.js:699`); `crackle()` plays a code-made buffer (`main.js:702`). The kit has `fire_loop` (4.4 s loop) and `fire` (2.9 s): NOT WIRED (kit has `fire_loop`) |
| Ch 4, the crowd behind the rope | a murmuring crowd, the crowd goes quiet after the fall | engine | `crowd_walla` layer | `SOUNDSCAPE[3]` `crowd 0.14`, scaled by the fire (`main.js:699`); the `setG` recorded layer plays under it |
| Ch 4, the fire engine at the gate | an engine running, a pump | MISSING | none | The engine is parked and silent (`places.js:266`). Search: fire engine pump idle, diesel, CC0, 8 s loop |
| Ch 4, firefighters' hoses and ladders | water from a hose, a ladder set against a wall | NOT WIRED | kit has `pour`, `stream`, `thud` | The hose is a prop (`places.js:267`); nothing plays. `pour` is a poor hose; `stream` is closer. Only if wanted |
| Ch 4, owl and dog in the night | a far owl, a far dog | code-made | `dog_bark` (engine) | `owl()` is a code-made tone; `dogFar` plays the kit dog (see ch 1). `SOUNDSCAPE[3].once` |
| Ch 4, wake to sirens (opening shot) | the siren grows under the camera move | code-made | none | `cut()` at `main.js:640`; no cue, the siren tone runs from `SIREN` |
| Ch 4, hold the gate open | the iron gate swinging and held | NOT WIRED | kit has `gate` | `holdGate` `main.js:608` is a camera scene with no sound at the gate. The kit has `gate` (2 variants). Add it at the start of the scene |
| Ch 4, the children run out | quick steps on the road, a voice calling | NOT WIRED | kit has `step_stone` | The children's run is a tween (`main.js:614-618`); no step sound is played for it. The kit has `step_stone`. Voices are not kit sounds |
| Ch 4, take a blanket, wrap a child | a soft lift of cloth | engine | `pickup` (via `pickUp`) | `main.js:577, 578` call `pickUp(0.1)` and `pickUp(0)`. The kit has `cloth` (3 variants), NOT WIRED as the better sound for cloth |
| Ch 4, the ward falls | timbers groaning, the roof crashing in, walls falling | engine | `wood_break`, `crash`, `wood_fall` | `engine/collapse.js:142, 165`. The game adds a low code-made thud on each impact (`main.js:627`). The kit has `buildings_fall`, which the engine does not use here: could be added on the roof fall |
| Ch 4, the quiet after the fall, dawn | a short sad phrase, then quiet | code-made | none | `cue('sad')` at `main.js:695`, four notes. Music-like, not a recorded sound; left as is |
| Ch 4, the bus at dawn | a bus engine pulls past and stops and waits, then goes | MISSING | none | `busPass` `main.js:654` moves it at 7.8 m/s with no sound. Same search as the bus at the stop, plus a bus moving past, 6 s |
| Ch 5 the day of mourning, the crowd | thousands of people, hushed | engine | `crowd_walla` layer | `SOUNDSCAPE[4]` `crowd 0.12`, `wind 0.06` |
| Ch 5, lay a flower, sing, stand quietly | a flower set down; a hymn sung by the crowd | engine for the flower, MISSING for the hymn | `putdown` | `putDown(0)` `main.js:580`. `Sing with the crowd` only says "The crowd sings a hymn" (text); no singing plays. Same MISSING hymn as chapter 3 |
| Ch 5, the slow rise over the grave | the crowd's low murmur, a wind | engine | beds | `ON[54]` `main.js:589`, camera move only |
| Ch 6 Golden Age Home, 1985 | a quiet garden: wind, a bird | code-made | none | `SOUNDSCAPE[5]`: `wind 0.06, crowd 0.05`; `once: chirp`. Kit has no garden birds: see MISSING |
| Ch 6, sort the news cards | cards moved on a table | code-made | kit has `paper`, `page` | the quiz uses `uiSound` from the engine. A card move could play `paper`: NOT WIRED (kit has `paper`) |
| Ch 6, Miss Maude marks the cards | the right and wrong chime of the quiz | code-made | none | `runQuiz({ sound: uiSound })` `main.js:542`; engine UI sound |
| Ch 7 monument, today | wind in the park, far city traffic, a bird | code-made | none | `SOUNDSCAPE[6]`: `wind 0.06, crowd 0.05, traffic 0.06`; `once: pick(chirp, chirp, carFar)` |
| Ch 7, the story board lights in turn | six soft notes as the dates light | code-made | none | `LOOK_SFX.board` `main.js:379`, six `tone` notes. Kit has `bell_small` (2 variants) that would suit better: NOT WIRED (kit has `bell_small`) |
| Ch 7, read the plaque (look) | stone, then a little birdsong | code-made | none | `LOOK_SFX.plaque` `main.js:380`: `noiseHit` and three `chirp`s. The engine's `LOOK_SOUNDS.stone` is also code-made (a chisel scrape), so no kit sound for stone |
| Ch 7, lay a flower | a flower set down | engine | `putdown` | `putDown(0)` at `main.js:586` |
| Ch 7, the end | the closing phrase | code-made | none | `cue('end')` `main.js:589` |
| Every chapter title | a hand bell | code-made | kit has `bell`, `bell_small`, NOT WIRED | `chapterChime('open')` `main.js:367` calls the code-made hand bell (`engine/audio.js:242`). A recorded bell in the kit is not used here: NOT WIRED (kit has `bell_small`); the same function serves every game, so this is an engine matter |
| Journal page unlocked | a page turned | engine | `page` | `uiSound('page')` `main.js:342` |
| Goal shown, button taps, dialogue | UI sounds | engine | UI sounds (`uiSound`) | `main.js:415, 452, 461, 462` |

## Missing sounds (copy to docs/TODO.md under "Sound still to do")

- **Siren, a far fire engine or ambulance, 1980 style** (two-tone or wail): free to use (CC0 or public domain), 8 s, to replace the two sine sweeps at `main.js:703`.
- **Bus engine**, a diesel single-deck bus idling and pulling away (the No. 43 at the stop and at dawn): CC0, 6 s idle plus 6 s pass.
- **Fire engine pump and diesel idle**, parked at the gate on the night: CC0, 8 s loop.
- **Women singing a hymn quietly** or humming (the evening hymn, ch 3, and the crowd's hymn, ch 5): CC0 or public domain, 10 s. Real voices, no cries.
- **Crickets and tree frogs at dusk**, a loop (the bed is code-made noise): CC0, 6 s loop.
- Optional: **Caribbean garden birds in the day** (chapters 1, 6, 7), several calls, CC0, small.

## Stand-ins (the kit has something close, but not the real thing)

- (none yet: nothing recorded plays in this game from its own code)

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: not applicable, Eventide has no film list and no `sfxCue` call (its director moves are `cut()` calls in `main.js`).
- [ ] Every new clip added to the kit is CC0 or public domain, has its author and page in `tools/audio/sfx-kit.json`: nothing was added.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. This sheet was made from the code only.

## Not wired but the kit has it

- Ch 4, the ward burning: kit `fire_loop` (loop) and `fire` instead of, or under, the code-made `crackle()` and `room` bed (`main.js:699-702`).
- Ch 4, hold the gate open: kit `gate` at the start of `holdGate` (`main.js:608`).
- Ch 4, the children run out: kit `step_stone` under the tween (`main.js:614-618`).
- Ch 4, take a blanket and wrap a child: kit `cloth` (3 variants) in place of `pickUp` at `main.js:577-578`.
- Ch 4, the roof falls: kit `buildings_fall` on the first roof impact (the engine plays `crash`, `wood_fall`, `wood_break` already).
- Ch 4, hoses: kit `stream` (only if the owner wants hoses heard).
- Ch 1 letter and ch 6 cards: kit `paper` (3 variants) in `LOOK_SFX.paper` (`main.js:377`); the game's own look-sound table hides the engine's recorded one.
- Ch 7, the story board: kit `bell_small` (2 variants) in `LOOK_SFX.board` (`main.js:379`) in place of six sine tones.
- Chapter titles: kit `bell` or `bell_small` in `chapterChime` (engine, `engine/audio.js:242`), which would help every game.
