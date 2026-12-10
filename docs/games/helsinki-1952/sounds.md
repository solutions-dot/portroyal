# Gold in Helsinki, 1952: sound sheet

Format: `docs/games/_sounds-template.md`. Written 9 December 2026 by reading the code (`games/helsinki-1952/src/content.js`, `main.js`, `places.js`) and the kit lists (`node tools/audio/sfx-list.mjs`, `--cues`). Nobody has listened to any of this.

**Coverage (30 moments):** engine 4, kit 8, code-made 4, NOT WIRED 10, stand-in 2, MISSING 2 (one more moment is left silent on purpose and not counted).

What the game does today, in short:

- The films have **no `sounds: [[time, "cue"]]` lists and no `sfxCue` call**. A film plays one look sound at its start (`open:` in `content.js`) and an optional one on a shot (`sound:`). Both go through `engine/look-sounds.js` (`lookSound`), nothing else.
- The place beds come from `mixBeds(BEDS[place])` in `main.js:527`. The engine puts the recorded crowd and wind loops under the code-made beds with no game code.
- The runners in the races never make a sound: no starting pistol, no footfalls, no crowd rising.

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, walking | footsteps on the ground | engine | `step_sand`, `step_water` | `stepSound` in `main.js:544`: wet cinders (`step_water`) at Wembley and the London club ground, `step_sand` everywhere else. The kit also has `step_gravel` and nothing picks it, see Not wired. |
| Every place, background | crowd, wind and traffic under the scene | engine | `crowd_walla`, `wind_breeze` | `BEDS` at `main.js:527`. The engine adds the recorded loop under the crowd and wind beds. Stand fans that clap or cheer (`FAN_CLIPS`) have no clap sound of their own, the crowd bed covers them. |
| Journal page, new goal, buttons | soft chime and tap | engine | `page` | `uiSound` in `ui.js`. |
| Chapter 1, school ground, look at the start line | a chalk line drawn on red earth | code-made | none (look `stone`) | `content.js:126`. `stone` in `engine/look-sounds.js` is a short noise hit written as "a chisel's scrape on stone". It is not chalk. See Missing. |
| Chapter 1, school race film, first shot | a handful of running feet on dirt | kit | `step_dirt` x5 | `content.js:153` `open: 'steps'`, played by `lookSound('steps')`. Plays once at the start, not during the race. |
| Chapter 1, school race film, the whole race | the bare feet and spikes of the school runners, a crowd round the rope | NOT WIRED (kit has `step_dirt`, `crowd_walla` bed is already on) | `step_dirt` | `placeRace` moves the runners by the film clock, nothing makes their steps. The shipped `engine/crowd-steps.js` is for walkers and is not used here. |
| Chapter 1, school race film, last shot | the school roars as Lloyd breaks the tape | kit | `applause` (and code-made `crowdCheer`) | `content.js:157` `sound: 'cheer'`, `lookSound('cheer')`: kit `applause` plus the code-made cheer waves on top. |
| Chapter 2, London club ground, look at the start hole | a trowel digging two small holes in cinders | code-made | none (look `dig`) | `content.js:129`. `dig` is a noise hit, "a spade in soft earth". No kit clip is for a trowel in cinders. The kit's `tool` (wood tools) is the nearest and nobody has heard if it fits. |
| Chapter 2, London club ground, evening | far road traffic, damp air | code-made | none | `traffic` bed 0.05 and wind 0.08 in `BEDS.harriers`. The traffic bed is a low code-made hum. The kit has no 1940s London road sound. |
| Chapter 2, Wembley, 400 m final film, the start | the starter's pistol | NOT WIRED (kit has `pistol`) | `pistol` | A starter's pistol is how the Olympic races of 1948 were started (a standard of the time; the Official Report was not checked for it). `content.js:158` has no gun cue. |
| Chapter 2, Wembley, 400 m final film, open | the crowd of Wembley as the runners settle | kit | `applause` (and code-made `crowdCheer`) | `content.js:158` `open: 'cheer'`. A cheer for a start is a little early, the bed alone might do. |
| Chapter 2, Wembley, 400 m final film, the lap | spikes on a wet, black cinder track | NOT WIRED (kit has `step_gravel`, `step_water`) | `step_gravel` | Same gap as the school race. The Official Report says the track was dark and pitted (`docs/games/helsinki-1952/notes/official-reports.md`). |
| Chapter 2, Wembley, 400 m final film, last shot | the crowd as Wint catches McKenley and wins the first Jamaican gold | NOT WIRED (kit has `crowd`, `applause`) | cue `crowd`, `cheer` | `content.js:165` last shot has no `sound:`. This is the story's biggest moment of 1948 and it is silent apart from the bed. |
| Chapter 2, Wembley, relay film, open | wind over the track | NOT WIRED (kit has `wind`) | `wind`, cue `wind` | `content.js:166` `open: 'wind'`, but `lookSound('wind')` is a code-made noise hit (`engine/look-sounds.js`) and not the kit's `wind` clip. |
| Chapter 2, Wembley, relay film, Wint pulls a muscle | nothing | (left silent on purpose) | none | A gasp or a cry would be invented. The scene is told in words. Not counted. |
| Chapter 3, Illinois, look at the track | wind across a cold, open track by a field house | NOT WIRED (kit has `wind`) | `wind` | `content.js:132` `sound: 'wind'`: the same code-made noise hit as above. The wind bed (0.12) is already on under it. |
| Chapter 3, Fresno, look at the track | warm wind in palm leaves | stand-in | `cloth` | `content.js:135` `sound: 'cloth'` plays the kit's cloth rustle, which is a different thing. The kit has `wind_breeze`, but no palm rustle. |
| Chapter 3, Fresno, evening | insects | code-made | none | `cricket: 0.15` in `BEDS.fresno`, code-made. `main.js:528` calls `mixBeds` with no `night` value, so the cricket bed plays by day too. The scene is a low orange evening light, so check by ear. |
| Chapter 3, Eskilstuna, look at the track | a small wooden stand, a quiet evening | stand-in | `putdown` | `content.js:138` `sound: 'wood'` plays the kit `putdown` twice, a thump of an object set down. It is the shared "wood" look sound. |
| Chapter 4, Olympic village, background | many people, wind in the flags | engine | `crowd_walla`, `wind_breeze` | `BEDS.village` crowd 0.06, wind 0.07. The twelve flags blow (`flagCloth` uses `windCloth`) but make no flapping sound. |
| Chapter 4, Olympic village, look at the team sheet | paper unfolded and set down | kit | `paper` x2 | `content.js:141` `sound: 'paper'`. |
| Chapter 5, Helsinki stadium, look at the baton | a baton set on a table | kit | `putdown` x2 | `content.js:143` `sound: 'wood'`, the kit `putdown`. A light thud on a table. Fits. |
| Chapter 5, Helsinki relay film, open | a crowd of 70,000 | kit | `applause` (and code-made `crowdCheer`) | `content.js:171` `open: 'cheer'`. Bed is crowd 0.24 and wind 0.07. |
| Chapter 5, Helsinki relay film, the start | the starter's pistol | NOT WIRED (kit has `pistol`) | `pistol` | Same as 1948. No cue anywhere in the film. |
| Chapter 5, Helsinki relay film, all four legs | four runners' spikes on the red-brown track | NOT WIRED (kit has `step_gravel`) | `step_gravel` | Silent. Only the `say` captions carry the race. |
| Chapter 5, Helsinki relay film, last lap | the crowd rising as Rhoden holds off Whitfield | NOT WIRED (kit has `crowd`) | cue `crowd` | The last shot has `sound: 'cheer'` (`content.js:176`), but nothing builds up before it. |
| Chapter 5, Helsinki relay film, last shot | the roar and cheer at the tape, four men hugging | kit | `applause` (and code-made `crowdCheer`) | `content.js:176` `sound: 'cheer'`. |
| Chapter 5, Helsinki relay film, baton changes | a baton slapped into an open palm at speed | MISSING | none | Small and quiet. See Missing. |
| Chapter 5 and 6, flags on the stadium rim and the village | cloth flapping in the wind | MISSING | none | The flags are built with `windCloth` (rule 22) so they move. Nothing plays for them. `lookSound('flag')` is a rope hauled up a pulley, not a flapping flag. |
| Chapter 6, Kingston, look at the finish line | a crowd cheering at Champs | kit | `applause` (and code-made `crowdCheer`) | `content.js:145` `sound: 'cheer'`. Bed crowd 0.22. |
| Chapter 6, "The story goes on" film | children running at Champs, a crowd at the stadium | NOT WIRED (kit has `step_dirt`, `crowd`) | `step_dirt`, `crowd` | `content.js:177` has `open: null` and no shot sound. Only the crowd bed plays. |

## Missing sounds (copied to docs/TODO.md by the owner or the main session, not by this sheet)

- **A chalk line drawn on earth**: search "chalk drawing line", "chalk on blackboard short", CC0, 1 s. Today the chalk look plays a code-made scrape.
- **A trowel or a small spade in cinders or gravel**: search "trowel dig gravel", "shovel gravel short", CC0, 1 to 2 s. Today the start-hole look plays a code-made thump.
- **A flag flapping in a strong breeze**: search "flag flapping wind", CC0, a 4 to 6 s loop. Used at the stadium rim and the village.
- **A baton passed into a hand at a run**: search "relay baton hand off", "slap hand wood", CC0, 0.3 s. Low priority: a soft slap is enough.

## Stand-ins (the kit has something close, but not the real thing)

- Fresno look: `cloth` stands in for wind in palm leaves.
- Eskilstuna look: `putdown` (an object set down) stands in for a timber stand and a quiet ground.
- Crowd bed: `crowd_walla` is a crowd of unknown origin. Whether it sounds like a stadium of 70,000 or a market is not known: not listened to.
- The cheer is the kit's `applause` clip (a clapping crowd, recorded in a church hall) with code-made hurrahs on top. For a stadium finish it is a stand-in.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: **no**. The five films have no `sounds` list and no director calling `sfxCue`. They use `open:` and `sound:` look sounds only (`engine/look-sounds.js`).
- [ ] Every new clip added to the kit is CC0 or public domain: nothing was added.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Starter's pistol in the Wembley 400 m final and the Helsinki relay: kit `pistol` (3 variants), at the start of `e1948a` (`content.js:158`) and `e1952` (`content.js:171`). Also a possible start for the relay of 1948 (`e1948b`, `content.js:166`).
- Runners' footfalls in all five films (school, 1948 final, 1948 relay, 1952 relay, Champs today): kit `step_gravel` (cinders, 1 variant) or `step_dirt`, driven from the film clock in `placeRace` (`main.js`).
- The roar at the finish of the 1948 final, the rise in the last lap of the 1952 relay, and the Champs crowd in the closing film: kit `crowd` (cue `crowd`) and `applause`. Lines: `content.js:165`, `content.js:175 to 176`, `content.js:177`.
- Wind in the relay film open and the Illinois look: kit `wind` (cue `wind`). `engine/look-sounds.js` `wind` is a code-made noise hit and ignores the kit. A one-line fix in the engine (`sfx('wind')`) would give every game that uses the look the recording.
- Player footsteps on cinders: kit `step_gravel` exists but `stepSound` in `main.js:544` only picks `water` or `sand`.
