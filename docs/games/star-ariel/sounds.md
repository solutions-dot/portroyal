# Star Ariel, 1949: sound sheet

Written on 10 December 2026 from the code (`games/star-ariel/src/`), the doc (`docs/games/star-ariel.md`, `HANDOFF.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This is an all-ages **unsolved mystery**: no crash is ever shown (rule 1 of the game), so none is heard. No impact, no alarm, no distress call, no cry. The report says the last message was a routine one and then there was silence, and the sound design keeps to that.
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/star-ariel/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 12, kit 18, code-made 3, NOT WIRED 3, MISSING 4, stand-in 4. Wired on 10 December 2026 (built and autoplayed, not listened to). A row can carry more than one tag, so the counts do not add up to the number of rows.

## Sounds the game needs

Source words: **engine** (plays with no game code), **kit** (a film `sounds` list or a call names a kit sound or cue), **code-made** (the game plays a synthesised sound), **NOT WIRED (kit has `x`)**, **MISSING**, **stand-in**.

### What the engine plays by itself here

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Apron (stone), radio room (wood), sea wall (stone) | the player's feet | engine | `step_stone`, `step_wood` | `Q.floor` at `places.js:364`, `543`, `827`; `stepSound(Q.floor)` at `main.js:852`. |
| Every place, other people walking near you | soft steps from the nearest three walkers | engine | `step_dirt` (default) | `engine/crowd-steps.js`; no game gives `footKind`, so people on the apron's concrete and in the radio room step on dirt. |
| Ch. 1 and 6, flowers | lift and set down | engine | `pickup`, `putdown` | Labels "Take the flowers", "Lay the flowers on the bench" / "Lay the flowers on the wall" (`steps.js:66-67`) through the carry code. |
| Apron, sea wall | a breeze | engine | `wind_breeze` under the code-made wind bed | `Q.beds.wind` 0.05 and 0.06 (`places.js:365`, `829`). `audioTick` drives it (`main.js:1021`). |
| Apron (a little), sea wall (a lot) | the sea beyond | engine | `sea_loop` under the code-made sea bed | `Q.beds.sea` 0.03 on the apron and 0.10 on the sea wall (`places.js:365`, `829`). Good: the wall at dusk should be mostly sea. |
| Radio room | the room tone | code-made | brown noise at 0.07 | `Q.beds.room` (`places.js:545`). The only sound of the whole radio room (see below). |
| Flight film and search film | the Tudor's four engines, louder as the camera comes near, half as loud under a voice | kit (engine) | `prop_idle`, `prop_cruise` via `propEngines()` | `director.js:139-140` calls `propEngines(Q.propLevel(...))` each frame; `Q.propLevel` is at `places.js:813`. The clips are "4 engine prop" recordings of an aircraft type the kit does not name (see Stand-ins). |
| Journal, goals, card taps | page turn, chimes, taps | engine | `page` and code-made tones | `uiSound` calls in `main.js` and `ui.js`. |
| All doors | none | engine, not triggered | `door_open`, `door_close` | Door sounds play only when a door moves (`autoDoor` or `swingDoor`, `engine/door.js`). No door here is wired (10 December 2026): the terminal door is on a closed box and the radio room door is in a solid wall, so nothing is built behind either. |
| Every talk | the voices | engine | recorded voices | Narrator and five characters (`docs/games/star-ariel.md`, "Status"). Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Four original beds, "calm, never a tune" (`HANDOFF.md`). |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:138`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()`, code-made, `director.js:164`). The director is the Pirates one: `creak` is `shipCreak()` and `gull` is `gullCry()` (both play the kit first). Only **four** films have cues (`content.js:139`, `150`, `161`, `172`).

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `morning`, the apron | a gull, then a bell | kit | `gull` 6 s; `bell` 18 s (`content.js:139`) | The film's own caption says "A Tudor airliner stands on the apron" at 6 s and nothing hears it. A parked, still airliner makes no sound; a **ground-crew or a far plane** may. The `bell` at 18 s ("Her airliner left Bermuda this morning. Mum could not wait at home") is not a sound of an airport; it is a chime for mood. Owner's call. |
| `flight`, the Tudor flying south | four engines at cruise, two log pages, a bell | kit | `prop` via `propEngines`; `radio` 11.5 and 25.5 s; `page` 12 and 26 s; `bell` 34 s (`content.js:150`) | The two `page` cues sit on the two radio messages ("I AM FLYING IN GOOD VISIBILITY..." at 12 s, "I AM CHANGING FREQUENCY TO MRX." at 26 s); `sfxCue('page')` plays the kit `page`. Wired: a quiet `radio_static` (0.4) is cued just before each message (`director.js:LOCAL_CUES`). No Morse spells the messages. The bell at 34 s ("Minutes pass in the radio room") is a mood chime, not sourced. Do **not** add an alarm, a mayday or a stall sound: the message is routine and then "no one hears her again". |
| `search`, the sea | the search aircraft low and slow, a gull far from land, a bell | kit | `prop` via `propEngines`; `bell` 35 s (`content.js:161`) | Wired: the `gull` at 14 s (open water far from land) is taken out. The four grey ships have no sound; **NOT WIRED (kit has `horn`)** only if the owner wants a ship's horn. The sea beneath the low aircraft: wired, the search place now has `sea: 0.05` (`places.js:749`), which plays `sea_loop` through the bed; the flight at altitude has none. The `bell` at 35 s ("On 23 January the search ended") is a solemn mood chime. |
| `end`, the sea wall at dusk | a gull, then a bell | kit | `gull` 5 s; `bell` 19 s (`content.js:172`) | Fits the place: gulls at the sea wall at dusk. The `bell` at "The report said the cause is unknown" is a solemn chime, unsourced, owner's call. The sea (0.10) is already the bed. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Apron by day | small birds | code-made | `chirp()` | `Q.beds.bird` 0.07 (`places.js:365`) drives `chirp()` at `main.js:1022`. The kit has no bird. See Missing. |
| Sea wall at dusk | gulls and small birds, waves on the stones | code-made and engine | `chirp()`; `sea_loop` | `Q.beds.bird` 0.04 (`places.js:829`). The wave on the stones is the sea bed only. Wired: `gull: 0.04` in the sea-wall beds (`places.js:829`) calls `gullCry()` now and then (`main.js:1028`); the wave on the stones is the sea bed. |
| Apron, the windsock, the wire fence, the veranda | cloth in the wind, a flag halyard | engine (wind bed) | `wind_breeze` | `dyn(sock)` sways every frame (`places.js:424`). The wind bed is the sound. |
| Apron, the parked Tudor: other aircraft and engine runs | a far-off piston engine now and then | **kit** | `prop_cruise`, `gull` | Wired: `Q.beds.plane` 0.015 (about every 60 s) plays a 7 s `prop_cruise` burst at 0.1, and `gull: 0.03` a gull (`places.js:365`, `main.js:1028-1029`). |
| Look: the sky (ch. 3, "Look at the sky") | wind, a gull, a far-off plane | **kit** | `LOOK_SFX.sky` (`main.js:602`) | Wired: `steps.js:77` now asks for `sky`: the engine `wind`, a `gull`, and a short far `prop_cruise`. The earlier "silent" note was out of date (the engine fallback covered `wind`). |
| Look: the engine (ch. 1, "Look at the engine") | a cold Merlin engine; wind through the propeller | **kit** | engine `LOOK_SOUNDS.wind` | Plays the kit `wind` through the engine fallback. A stopped engine makes no sound, so wind is right. Optional click of metal: left. |
| Look: the arrivals boards (ch. 1 and 3) | chalk on a board | **kit** | engine `LOOK_SOUNDS.paper` | The game's own entry is removed. |
| Look: the log, the chart, the report (ch. 2, 4, 5) | a page, a pencil, paper | **kit** | engine `LOOK_SOUNDS.paper` | Same. |
| Look: the Morse key (ch. 2) | a key tapping out a call, again and again | **kit** | `LOOK_SFX.morse` (`main.js:603`) | Wired: `steps.js:78` now asks for `morse`, the kit's `morse` (practice Morse in a steady tone, not any real message, not the printed radio messages). |
| Look: the receiver (ch. 2) | "Hiss. Crackle. Hiss." static from the speaker | **kit** | `LOOK_SFX.static` (`main.js:604`) | Wired: `steps.js:79` now asks for `static`, the kit `radio_static`. |
| Look: the sea (ch. 6) | the sea, quiet and empty | **kit** | engine `LOOK_SOUNDS.water` | Two kit `wave` through the engine fallback. |
| Radio room, the ceiling fan | a slow fan, a small click | MISSING | none | The fan is built (`places.js:689`). See Missing. |
| Radio room, the wall clock | a tick | MISSING | none | `wallClock` (`places.js:313`, `660`). See Missing. |
| Radio room, the telephone on the side table | a bell, if it rings | **NOT WIRED (kit has `phone`)** | `phone` | Built (`places.js:635`), never rung. Only if the story rings it (it does not; Kingston calls her by radio). `phone` is a crank ringtone, an older sound than a 1949 desk phone. Optional. |
| Radio room, the receiver and a quiet hiss | the radio on, low | MISSING | none | The room tone (brown noise) is the only sound. The desk has a receiver and headphones. A very low band-hiss is what a 1949 radio room sounds like; none exists in the kit. |
| Radio room, Mr Lawson, Dad, the clerk | boots on boards, a chair | engine | `step_wood` | Only the player's feet are wood; others step on dirt (see top). |
| Danger or shout | none | n/a | none | No danger step. `gunshot()` at `main.js:910` is a left-over from the shell. |

## Missing sounds (not in the kit)

- **A Morse key, sending and receiving, with a radio hiss behind it**, 4 s: search "morse code key CC0", "telegraph key CC0", "radio static CC0". The film and the look need it; today the radio room has only brown noise.
- **A ceiling fan, slow**, 4 s loop: search "ceiling fan loop CC0".
- **A wall clock ticking**, 4 s loop: search "wall clock tick CC0".
- **A far piston airliner passing high**, 6 to 10 s: the kit has `prop_cruise` (4-engine) which can do it at low volume. Only missing if it sounds wrong.
- **Tropical shore birds at the apron** (not gulls), 6 s loop: search "tropical birds ambience CC0". Replaces the code-made `chirp()`.
- **A gull and waves on stones** are in the kit (`gull`, `wave`): not missing, NOT WIRED (above).

## Stand-ins (the kit has something close, but not the real thing)

- `prop_idle` and `prop_cruise` (the Tudor's four Rolls-Royce Merlin engines): the kit's recordings are "4 Engine Prop Ext Idle" and "4 Engine Prop Steady Int or Ext Amb" from the Gold Tape collection (G07-01, G07-19). The aircraft type is not stated on the page. A Tudor IV's Merlins are not a DC-4 or a Constellation, and the doc stands up a general picture of the Tudor, so this is a stand-in. Listen first.
- `crackle` (cue) and `vinyl_crackle`: an old record's surface noise, used as radio static. Close, not the same.
- `phone`: a crank-handle telephone ringtone, older than a 1949 office desk set.
- `bell`: a plain bell recording used as a mood chime in four films. It is a design choice, not a sound of the place.

## Left out on purpose

- Anything of a crash, an impact on water, wreckage, sirens, alarms, an emergency call, a stall, a struggling engine: the game never shows how she was lost and does not suggest it by sound.
- Any voice, cry or sound of the twenty people aboard. They are never named or shown, and they are not heard.
- A real Morse message: the two radio messages are quoted as printed on screen. Do not make a Morse clip that spells them out unless it is the real text and the owner asks for it.

## Not wired but the kit has it

- The four `bell` chimes (`morning` 18 s, `flight` 34 s, `search` 35 s, `end` 19 s) are kept (owner, 10 December 2026: keep the existing bell cues); no source has them.
- Radio room hiss: the kit now has `radio_static`, but a looping room hiss would need a bed key (`room` is brown noise): left; the static plays only on the two messages and the receiver look.
- Radio room telephone `phone`: never rung in the story, so not wired.
- `horn` for the grey ships in `search`: owner's call, not wired.
- Fan and wall clock: still MISSING.
- Crowd steps on stone and wood: `footKind` is not given (`engine/crowd-steps.js:21`).

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:143`); `begin`, `sad`, `drum` and the rest have code-made fallbacks there.
- [ ] No clip was added to the kit for this game.
- [x] Wired on 10 December 2026: `node tools/build.mjs star-ariel --dev` built, and the autoplayer ran 6 chapters (120 s each): 0 page errors, and the new kit clips played (see the rows). The autoplayer skips look moments, so the look sounds were not exercised. Not listened to.
- [ ] Not listened to on a phone or a desktop by anyone.
