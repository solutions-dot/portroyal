# Wax and Bass: sound sheet

Written 10 December 2026 from the code, not by ear. Format: `docs/games/_sounds-template.md`. Eight places (lane, lawn, shop, backroom, plant, tubby, hall, today), eight films, a dozen looks and two sound games (the amplifier and the test pressing).

**The big gap:** this is a game about sound systems and records, and the kit has **no music**, only effects. Nothing in the game plays a tune through a speaker box (the lane's first night, the two sounds on the lawn, Lloyd singing, the dub, the London hall, Zara's sound). The only music is the quiet synthesised score under each film (`scores/score-<film>.mp3`, all eight present in `games/soundsystem/site/scores/`). The song "Yard Light" is described in `docs/games/soundsystem.md` ("Music (rule 16)"), but I found no code or score that plays it (searched `games/soundsystem/src/` and `tools/audio/make-score.py`).

**Coverage (48 moments):** engine 10, kit 6, code-made 14, NOT WIRED 12, MISSING 6. Five of the six MISSING rows are the same gap (music through a speaker box); the sixth is Lloyd singing. Stand-ins: 3 (listed below, already counted in kit). The code-made hum and amplifier tones are by design, there is no kit sound for them.

Files read: `games/soundsystem/src/content.js` (FILMS), `steps.js` (LOOKS), `places.js`, `main.js` (`LOOK_SFX`, `audioTick`), `director.js` (the film cue chain), `sfx.js`. A film cue first tries `sfxCue(what)` (kit), then the director's code-made branches (`hum`, `valve`), then `cue(what)`.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All eight films, 0.3 s (`content.js:148-201`), and the end card | the soft story chime | code-made | cue `begin` | `engine/audio.js` `cue()`. The platform's chime. |
| The lane (ch. 1): the player walks on dirt | footsteps on dirt | engine | `step_dirt` | `places.js:127`. |
| The lane: yard, crowd and breeze | a quiet crowd, a light breeze | engine | `crowd_walla` (bed `crowd` 0.04), `wind_breeze` (0.02) | `places.js:128`. |
| The lane at dusk and the lawn at night | night insects | NOT WIRED (the engine has a code-made `cricket` bed) | `AU.ch.cricket` (`engine/audio.js:37,183`) | The game's `audioTick` (`main.js:1020`) drives only sea, surf, wind, crowd and room, and nothing sets a night level. The kit has no cricket clip. |
| Lane film, 3 s (`content.js:148`) | the mains hum of the amplifier | code-made | `humTone` (`sfx.js`) | Cue `hum` is not a kit cue. No fitting kit sound (a valve amplifier's hum). |
| Lane film, 8 s (`content.js:148`) | a switch thrown, the valves warming | code-made | `humTone` + click (`director.js:154`) | Cue `valve`. Same note. |
| Look: Uncle Aubrey's amplifier (`steps.js:93`) | the amplifier warming up | code-made | `LOOK_SFX.valve` (`main.js:588`) | Same hum and click. |
| Amplifier game (`sfx.js` `ampRounds`) | a low, a middle and a high tone from the amp | code-made | `ampTone` | By design: test tones at 140, 440 and 1500 Hz. The kit cannot play a chosen pitch. |
| Carry the amplifier to the box (step 13) | lift and set down a heavy amplifier | engine | `pickup`, `putdown` | Labels "Pick up the amplifier", "Put the amplifier on the box": `engine/action-sound.js`. |
| Look: the name on the box (`steps.js:100`) | a finger tapping painted wood | NOT WIRED (kit has `thud`) | `thud` | Now `LOOK_SFX.tap`, one noise burst. Same `tap` is used for the labels and the poster. |
| Dance film, 1 s and 1.4 s (`content.js:158`) | a needle drops, surface crackle | kit | cues `needle`, `crackle` (`needle_drop`, `vinyl_crackle`) | `engine/sfx.js`. A 78 rpm needle drop and old-record surface noise. |
| Dance film, 7 s (`content.js:158`): "Glorious Top Hi-Fi plays for the first time" | the box thumps into a tune, heavy bass | MISSING | none | Only a valve hum and the quiet score play. search: sound system bass, dub or ska or rhythm and blues, CC0 or public domain, original or pre-1930. Must be music the game is allowed to use: no real song (docs/games/soundsystem.md). |
| Dance film, 14 s: "The whole lane is dancing" | people cheering and clapping | NOT WIRED (kit has `applause`, `crowd`) | cue `cheer`, cue `crowd` | Not in the `sounds` list (`content.js:158`). |
| The lawn (ch. 2): the player walks on dirt | footsteps on dirt | engine | `step_dirt` | `places.js:334`. |
| The lawn: a big crowd | a crowd waiting and dancing | engine | `crowd_walla` (bed `crowd` 0.1), `wind_breeze` | `places.js:335`. |
| The lawn: four kerosene flares | a flame flickering | NOT WIRED (kit has `fire_loop`) | `fire_loop` | Flames flicker on screen (`places.js:320`) but `Q.beds.fire` is not set, so even the engine's code-made crackle does not play. |
| Clash film, 1 s and 12.5 s (`content.js:166`) | a needle drops for each sound's turn | kit | cue `needle` | Same as above. |
| Clash film, 6 s and 12 s: the Downbeat and then the Trojan stacks | the two big sounds playing in turn | MISSING | none | Only `hum` and `valve` (code-made). The core of the chapter is silent but for the score. See the dance film for what to search. |
| Clash film, 18 s: "The loudest cheer wins" | a big crowd cheer | NOT WIRED (kit has `applause`, `crowd`) | cue `cheer` | No cheer in `content.js:166`. |
| Looks: the Downbeat and Trojan speaker stacks (`steps.js:112,113`) | the stack humming, bass throb | code-made | `LOOK_SFX.hum` (`humTone`) | A bass tone would be music again (MISSING above). |
| The record shop (ch. 2): room | a quiet shop | code-made | `room` bed | `places.js:209` (`interior()`). Recorded layer: none exists for `room`. |
| Look: a record with no label (`steps.js:114`) | fingers on a paper label | NOT WIRED (kit has `paper`) | `paper` | Now `LOOK_SFX.tap`, a knock. Better: `paper`. |
| The backroom (ch. 3): room | a quiet closed room | code-made | `room` bed | `places.js:209`. |
| Look: the cutting machine (`steps.js:115`) and the voice film, 3 s (`content.js:173`) | a lathe turning, a stylus cutting into a soft disc | code-made | `humTone` | MISSING a real one, search: record cutting lathe, disc cutter, turntable motor, CC0, 4 s. |
| Voice film, 6 s: "Lloyd sings into the microphone" | a young man singing | MISSING | none | Nothing is sung. The song "Yard Light" is made up. See Missing. |
| Voice film, 14 s (`content.js:173`) | the needle cuts the disc | kit | cue `needle` | A needle drop, not a cutting stylus (see Stand-ins). |
| Carry the blank disc and the master disc (steps 42 and 52) | lift and set down a disc | engine | `pickup`, `putdown` | `engine/action-sound.js`. |
| The press plant (ch. 4): presses and machines | the plant's clattering machines | kit | `press_machine` (bed `machine` 0.22) | `main.js:1021` `bedLoop`, `places.js:402`. A generic "large clattering machines" loop (see Stand-ins). |
| The plant: player walks on a concrete floor | footsteps on concrete | NOT WIRED (kit has `step_stone`) | `step_stone` | `interior()` (`places.js:208`) sets `Q.floor = "wood"` for every indoor place, so the plant plays `step_wood`. Set the plant's floor to "stone". |
| Press film, 1 s and 2 s (`content.js:180`) | the machines start, a hum | kit, code-made | cue `machine` (`press_machine`), cue `hum` | The film cue plays `press_machine` for 8 s on top of the plant's bed. |
| Look: the record press (`steps.js:116`): "Two hot plates close on a disc" | plates close, heat, a hiss | NOT WIRED (kit has `metal_slam`, `steam_hiss`, `press_machine`) | `metal_slam`, `steam_hiss` | Now `LOOK_SFX.hum`, a plain hum. |
| Test pressing game (`sfx.js` `pressRounds`) | three pressings, one with clicks and hiss | kit | `needle_drop`, `vinyl_crackle` | Real surface crackle for the bad one, a code-made tone and clicks beneath all three (the tone stands in for the music; there is no recorded song). |
| Look: the test pressings (`steps.js:117`) | the pressing room, a hum | code-made | `LOOK_SFX.valve` | Same as the amplifier look. |
| King Tubby's shop (ch. 5): room | a quiet repair shop with a few radios | code-made | `room` bed | `places.js:209`. |
| Look: the mixing board (`steps.js:107`) | faders sliding, a hum | code-made | `LOOK_SFX.valve` | Same hum and click. |
| Dub film, 7 s and 14 s (`content.js:187`): "The voice drops out. The band stays." then "The echo rolls round the room." | a tune playing, the voice dropping out, an echo | MISSING | none | The whole point of the chapter is silent. search: instrumental reggae or dub bed, CC0, plus a spring reverb or tape echo effect, CC0. |
| Look: the disc with no voice (`steps.js:108`) | a finger tapping a record sleeve | NOT WIRED (kit has `thud`, `paper`) | `paper` | Now `LOOK_SFX.tap`. |
| The London hall (ch. 6): room and a dance | a hall full of people, a dance | NOT WIRED (kit has `crowd_walla`) | `crowd_walla` | `interior()` sets `Q.beds.crowd = 0` (`places.js:209`), so the four dancers and the hall keeper make no crowd sound. Set a small `crowd` in `hall()`. |
| Abroad film (`content.js:194`): "A box, some records, and a friend with a hall" | the box playing a tune in London | MISSING | none | See the dance film. |
| Look: the poster (`steps.js:109`) | a paper poster on a wall | NOT WIRED (kit has `paper`) | `paper` | Now a `tap`. |
| Carry the amplifier in the hall (step 72) | lift and set down | engine | `pickup`, `putdown` | `engine/action-sound.js`. |
| Back in 2026, the plant yard (ch. 7): the player walks on stone | footsteps on stone | engine | `step_stone` | `places.js:468`. |
| 2026 yard: a quiet crowd, a light wind | a distant crowd, a breeze | engine | `crowd_walla`, `wind_breeze` | `places.js:469`. |
| 2026 yard: the pressing plant is working (`steps.js:111`, "The old plant is still working") | the machines inside the shed | NOT WIRED (kit has `press_machine`) | `press_machine` | Set `Q.beds.machine` in `today()`. Only the plant place sets it (`places.js:402`). |
| Look: the plaque (`steps.js:110`) | reading a metal plaque | code-made | `LOOK_SFX.paper` | Three noise bursts. Kit has `paper` (NOT WIRED, but a plaque is not paper: leave it). |
| Look: the plant today (`steps.js:111`) | a plant humming | code-made | `LOOK_SFX.hum` | Plus the `machine` bed above. |
| Clash now film, 14 s (`content.js:201`): "The sound goes on." | Zara's small sound plays, children cheer and clap | MISSING | none | The children's "Cheer" and "Clap" animations make no sound. Music: see the dance film. |
| Activities and menus | clicks, page turns | engine | UI sounds | `engine/audio.js` `uiSound`. |

## Missing sounds (to be copied to docs/TODO.md by the owner)

- **Music for the sound systems**: a tune with heavy bass that plays through the box at the lane's first night, through the two stacks in the clash, in the London hall and at Zara's. Originals or CC0 or pre-1930 only (no real song, as the doc says). 20 to 40 seconds, loopable. Mento, rhythm and blues and a plain ska shuffle for the 1950s and 1960s; a dub bed for the 1970s.
- **Lloyd singing** one made-up line ("Yard Light"), voice only, original (needs the owner's decision and a voice).
- **A dub echo or spring reverb** effect, CC0, to play over a track when the voice drops out.
- **A disc-cutting lathe**: a turntable motor with a stylus cutting a soft disc, CC0, 4 seconds.
- Weaker than they could be, not counted as missing: the amplifier hum (code-made).

## Stand-ins (the kit has something close, but not the real thing)

- `press_machine` is a generic "large clattering machines" loop for the vinyl presses.
- `needle_drop` is a 78 rpm needle landing, played when a disc is cut and when a record starts. It is not a stylus cutting a soft disc.
- `applause` (when wired) is a clapping crowd in a large hall, standing in for a lawn crowd cheering.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses cue words and the director calls `sfxCue(what)` first (`director.js:141`). `hum`, `valve` and `begin` are game cues that fall through to code-made branches.
- [ ] Nothing was added to the kit for this game.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. This sheet comes from reading the code.

## Not wired but the kit has it

- Dance film, 14 s: cue `cheer` and `crowd` (`content.js:158`).
- Clash film, 18 s: cue `cheer` (`content.js:166`).
- Clash now film, 14 s: cue `cheer` for the children (`content.js:201`).
- The lawn: `fire_loop` under the four flares (set `Q.beds.fire`, or `bedLoop("ss-fire", "fire_loop", 0.1)`).
- The record press look (`steps.js:116`): `metal_slam` and `steam_hiss` in place of the plain hum.
- The today plant: `press_machine` through `Q.beds.machine` in `today()` (`places.js:468`).
- The London hall: `crowd_walla` through `Q.beds.crowd` in `hall()` (`places.js:450`).
- The plant floor: `step_stone` by setting `Q.floor = "stone"` after `interior()` (`places.js:208`, `402`).
- Looks `tap` (name board, no-label record, no-voice disc, poster): `paper` and `thud` instead of one noise burst (`main.js:590`).
- Night insects: the engine's `cricket` bed (`engine/audio.js:37`), driven by the sky's night level, for the lane at dusk and the lawn.
