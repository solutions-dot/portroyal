# Gold in Helsinki, 1952: sound sheet

Format: `docs/games/_sounds-template.md`. Written 9 December 2026 by reading the code (`games/helsinki-1952/src/content.js`, `main.js`, `places.js`) and the kit lists (`node tools/audio/sfx-list.mjs`, `--cues`). Nobody has listened to any of this.

**Coverage (30 moments):** engine 4, kit 8, code-made 4, NOT WIRED 1 (after the 10 December 2026 wiring pass), stand-in 2, MISSING 2 (one more moment is left silent on purpose and not counted).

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
| Chapter 1, school race film, the whole race | the bare feet and spikes of the school runners, a crowd round the rope | **kit** | `step_dirt` | `placeRace` moves the runners by the film clock, nothing makes their steps. The shipped `engine/crowd-steps.js` is for walkers and is not used here. Wired 10 December 2026: `foot: 'step_dirt'` on the film and `shotSounds` in `main.js:338`, a soft step every 0.33 s for each shot. Not listened to. |
| Chapter 1, school race film, last shot | the school roars as Lloyd breaks the tape | kit | `applause` (and code-made `crowdCheer`) | `content.js:157` `sound: 'cheer'`, `lookSound('cheer')`: kit `applause` plus the code-made cheer waves on top. |
| Chapter 2, London club ground, look at the start hole | a trowel digging two small holes in cinders | code-made | none (look `dig`) | `content.js:129`. `dig` is a noise hit, "a spade in soft earth". No kit clip is for a trowel in cinders. The kit's `tool` (wood tools) is the nearest and nobody has heard if it fits. |
| Chapter 2, London club ground, evening | far road traffic, damp air | code-made | none | `traffic` bed 0.05 and wind 0.08 in `BEDS.harriers`. The traffic bed is a low code-made hum. The kit has no 1940s London road sound. |
| Chapter 2, Wembley, 400 m final film, the start | the starter's pistol | **kit** | `pistol` | Wired: `fx: [[1.2, 'pistol']]` on shot 1 (`content.js`), played by `shotSounds` (`main.js:338`). A starter's pistol is how the Olympic races of 1948 were started (a standard of the time; the Official Report was not checked for it). `content.js:158` has no gun cue. |
| Chapter 2, Wembley, 400 m final film, open | the crowd of Wembley as the runners settle | kit | `applause` (and code-made `crowdCheer`) | `content.js:158` `open: 'cheer'`. A cheer for a start is a little early, the bed alone might do. |
| Chapter 2, Wembley, 400 m final film, the lap | spikes on a wet, black cinder track | **kit** | `step_gravel` | Wired with `foot: 'step_gravel'` (`main.js:338`). Same gap as the school race. The Official Report says the track was dark and pitted (`docs/games/helsinki-1952/notes/official-reports.md`). |
| Chapter 2, Wembley, 400 m final film, last shot | the crowd as Wint catches McKenley and wins the first Jamaican gold | **kit** | `crowd`, `applause` | Wired: the last shot has `sound: 'cheer'` and `fx` `crowd` at 0.3 s. Before, it had no `sound:`. This is the story's biggest moment of 1948 and it is silent apart from the bed. |
| Chapter 2, Wembley, relay film, open | wind over the track | **kit** | `wind` | `content.js` `open: 'wind'`: `LOOK_SOUNDS.wind` in `engine/look-sounds.js` now plays the kit `wind` clip (engine change, 10 December 2026). Also a pistol at 2.4 s (`fx`) and spikes. |
| Chapter 2, Wembley, relay film, Wint pulls a muscle | nothing | (left silent on purpose) | none | A gasp or a cry would be invented. The scene is told in words. Not counted. |
| Chapter 3, Illinois, look at the track | wind across a cold, open track by a field house | **kit** | `wind` | `content.js` `sound: 'wind'`: the kit clip now, through the engine look sound. The wind bed (0.12) is already on under it. |
| Chapter 3, Fresno, look at the track | warm wind in palm leaves | stand-in | `cloth` | `content.js:135` `sound: 'cloth'` plays the kit's cloth rustle, which is a different thing. The kit has `wind_breeze`, but no palm rustle. |
| Chapter 3, Fresno, evening | insects | code-made | none | `cricket: 0.15` in `BEDS.fresno`, code-made. `main.js:528` calls `mixBeds` with no `night` value, so the cricket bed plays by day too. The scene is a low orange evening light, so check by ear. |
| Chapter 3, Eskilstuna, look at the track | a small wooden stand, a quiet evening | stand-in | `putdown` | `content.js:138` `sound: 'wood'` plays the kit `putdown` twice, a thump of an object set down. It is the shared "wood" look sound. |
| Chapter 4, Olympic village, background | many people, wind in the flags | engine | `crowd_walla`, `wind_breeze` | `BEDS.village` crowd 0.06, wind 0.07. The twelve flags blow (`flagCloth` uses `windCloth`) but make no flapping sound. |
| Chapter 4, Olympic village, look at the team sheet | paper unfolded and set down | kit | `paper` x2 | `content.js:141` `sound: 'paper'`. |
| Chapter 5, Helsinki stadium, look at the baton | a baton set on a table | kit | `putdown` x2 | `content.js:143` `sound: 'wood'`, the kit `putdown`. A light thud on a table. Fits. |
| Chapter 5, Helsinki relay film, open | a crowd of 70,000 | kit | `applause` (and code-made `crowdCheer`) | `content.js:171` `open: 'cheer'`. Bed is crowd 0.24 and wind 0.07. |
| Chapter 5, Helsinki relay film, the start | the starter's pistol | **kit** | `pistol` | Wired: `fx: [[2.6, 'pistol']]` on shot 1 of `e1952`. |
| Chapter 5, Helsinki relay film, all four legs | four runners' spikes on the red-brown track | **kit** | `step_gravel` | Wired with `foot: 'step_gravel'`. Only the `say` captions carry the race. |
| Chapter 5, Helsinki relay film, last lap | the crowd rising as Rhoden holds off Whitfield | NOT WIRED (the rise before the last shot) | `crowd` | The last shot now has `fx` `crowd` under the cheer. The build-up in the earlier last-lap shot is not wired. |
| Chapter 5, Helsinki relay film, last shot | the roar and cheer at the tape, four men hugging | kit | `applause` (and code-made `crowdCheer`) | `content.js:176` `sound: 'cheer'`. |
| Every race film's finish, the tape breaks | a worsted tape snapping as the winner breasts it | stand-in | `paper` (kit) | `tapeAt` in `main.js` plays it with the flash and the cheer when the tape bursts (11 December 2026). A real tape snap is MISSING: search for a CC0 "ribbon snap" or thin cord break, small. |
| Chapter 5, Helsinki relay film, baton changes | a baton slapped into an open palm at speed | MISSING | none | Small and quiet. See Missing. |
| Chapter 5 and 6, flags on the stadium rim and the village | cloth flapping in the wind | MISSING | none | The flags are built with `windCloth` (rule 22) so they move. Nothing plays for them. `lookSound('flag')` is a rope hauled up a pulley, not a flapping flag. |
| Chapter 6, Kingston, look at the finish line | a crowd cheering at Champs | kit | `applause` (and code-made `crowdCheer`) | `content.js:145` `sound: 'cheer'`. Bed crowd 0.22. |
| Chapter 6, "The story goes on" film | children running at Champs, a crowd at the stadium | **kit** | `step_dirt`, `crowd` | `foot: 'step_dirt'` on the film and `fx` `crowd` in the last shot. |

## Missing sounds (copied to docs/TODO.md by the owner or the main session, not by this sheet)

- **A chalk line drawn on earth**: search "chalk drawing line", "chalk on blackboard short", CC0, 1 s. Today the chalk look plays a code-made scrape.
- **A trowel or a small spade in cinders or gravel**: search "trowel dig gravel", "shovel gravel short", CC0, 1 to 2 s. Today the start-hole look plays a code-made thump.
- **A flag flapping in a strong breeze**: search "flag flapping wind", CC0, a 4 to 6 s loop. Used at the stadium rim and the village.
- **A baton passed into a hand at a run**: search "relay baton hand off", "slap hand wood", CC0, 0.3 s. Low priority: a soft slap is enough. Today the exchanges play the kit's `clink` as a stand-in (10 December 2026), and the footsteps are now timed to each runner's pace (a footfall each 4.2 m of lap, louder when the camera is close).

## Added to the kit for this game (10 December 2026)

- **`flashbulb`** (4 variants): the CC0 Gold Tape recording "G39-17-Flashbulb" (archive.org, GOLD_TAPE_39_Miscellaneous), a period press flashbulb. `engine/camflash.js` plays it for every pop through `onPop`, so each flash that shows also pops (volume 0.5). The kit was rebuilt with `tools/audio/make-sfx.mjs`; the one source the build could not fetch (the Wikimedia bugle, rate limited) was taken from the kit's own `last_post` clip, so every other clip is unchanged.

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

## Wired on 10 December 2026 (autoplayed, not listened to)

- The films play kit sounds through `shotSounds` (`main.js:338`): spikes on the track (`foot` on each film, `step_dirt` for the school and Champs, `step_gravel` for Wembley and Helsinki), the starter's pistol (`fx`) at the start of the 1948 final, the 1948 relay and the 1952 relay, and `crowd` under the cheer at the finish of the 1948 final, the 1952 relay and the Champs film.
- Player footsteps on cinders use `step_gravel` at Wembley and the London club ground (`main.js:554`).
- Autoplayer: chapters 2, 5 and 6, `errors: 0`. The autoplayer skips the film animation, so the pistol and crowd cues were not seen in its list; only `step_dirt` and `step_stone` showed. They are timed by `setTimeout` and cleared at each shot and at the end.
- Left: the crowd rising before the last lap of the 1952 relay, the Fresno palm rustle and the Eskilstuna stand (stand-ins), flags and the baton hand-off (MISSING).

## Not wired but the kit has it

- Crowd rising in the last lap of the 1952 relay (the shot before the finish): kit `crowd`. Needs an `fx` on shot 4 of `e1952`.
- Insects only by evening at Fresno: `BEDS.fresno` plays crickets by day too (code-made).

## Race films: what plays now (10 December 2026)
- **The starter's pistol** closes the hold on the marks in the 1948 final, the 1948 relay and the 1952 relay (`['end', 'pistol']`, level 1.5), after one narration line on the standing runners.
- **Stadium murmur** (kit `crowd`) from the start of each race film and every 5.2 s under it; a louder roar (`crowd`, 1.3 to 1.6) in the last shot and the run-through at each finish, with the camera flashes and their flashbulb pops.
- **Spikes or bare feet** follow each runner's own stride, only while he really covers ground.
- **MISSING:** a crowd "cheer" clip that is not a murmur (the kit has no `cheer`; the shot `sound: 'cheer'` goes through the look sounds), a baton hand-over slap, runners' breath, and a real shutter-and-bulb for the 1952 press. Search for: CC0 or public domain stadium crowd roar, small.
