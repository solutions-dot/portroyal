# The White Witch of Rose Hall: sound sheet

Written 10 December 2026 from the code (`games/rose-hall/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 32 moments: engine 5, kit 3, code-made 21, NOT WIRED 1, MISSING 0, stand-in 2. Of the 21 code-made, 7 have a fitting kit sound that is not wired.

**Mature 13+ and legend rule for this sheet.** The legend is never shown as fact (`docs/games/rose-hall.md`), so no sound is added for a poisoning, a killing or a ghost. The shadow show (legend film) has only three bell tolls; nothing else is to be added to it. The record chapters are quiet rooms and a churchyard: paper, steps, wind, sea.

## Sounds the game needs

Places: **house** (the great house at night, chapters 1 and 2), **estate** (the drive at night in the first film, then the grounds by day, chapters 5 and 6), **church** (chapter 3), **archive** (chapter 4).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All four places | your footsteps by ground | engine | `step_wood`, `step_stone`, `step_grass` | `stepSound(Q.floor)`: house "wood" (`places.js:234`), church and archive "stone" (`601`, `726`), estate "grass" (`875`). |
| All four places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`: the guide, the cousin, the warden, the visitors. Always dirt. |
| House, church, archive | people's footsteps on wood and stone | NOT WIRED | `step_wood`, `step_stone` | `createAmbient(...)` at `main.js:222` and `223` has no `footKind`. |
| Estate | wind and the sea far below | engine | `wind_breeze`, `sea_loop` (recorded layers) | `Q.beds` wind 0.06, sea 0.05 (`places.js:876`). House has sea 0.02 (`236`), very quiet. |
| House, church, archive | a quiet room | engine | code-made `room` bed | `Q.beds.room` 0.05 to 0.07 (`places.js:236`, `603`, `728`). Not a kit clip. |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Estate by day, church, archive | birds | code-made | none | `chirp()` (`main.js:1015` onward), `Q.beds.bird` 0.14, 0.08, 0.03 (`places.js:876`, `603`, `728`). The archive is an indoor room: chirps there are a leak, not a sound of the place. The kit has no birdsong (see Missing). |
| Estate during the night walk (first film) | night, not birdsong | code-made | none | The film relights the estate for night (`places.js:1061` to `1082`) but leaves `Q.beds` at the day mix (`bird` 0.14), so chirps play over the moonlit drive. Set the night beds in that hook. |
| House | an owl and the night | code-made | none | `Q.beds.owl` 0.3 (`places.js:236`): two soft sine tones. No owl in the kit (see Missing). |
| Arrive film (estate at night), 0 s | start chime | code-made | cue `begin` | `content.js:114`. Four soft notes from `cue()`. |
| Arrive film, 4 s and 20 s | an owl, far off | code-made | none | `director.js:152`: two sine tones (the kit has no owl). |
| Arrive film, 10, 16, 25 s | boots on the drive to the house | stand-in | `step_dirt` (cue `steps`) | `content.js:114`. The drive is hard ground; the kit has `step_gravel`, not used by the cue. |
| Arrive film, 34 s | sad chime | code-made | cue `sad` | `content.js:114`. |
| Legend film (shadow show), 1 s | start chime | code-made | cue `begin` | `content.js:103`. |
| Legend film, 8, 16, 24 s | one bell toll after each husband in the tale | kit | cue `bell` (`bell`) | `content.js:103`. A frame for the telling, not a claim of fact; the film is marked LEGEND throughout. Keep it to this. |
| Legend film, 33 s | sad chime | code-made | cue `sad` | `content.js:103`. |
| Church film (the aisle), 0.5 s | the heavy church door opening | kit | cue `door` (`door_open`) | `content.js:124`, `engine/sfx.js:106`. |
| Church film, 3, 6, 9 s | steps up the aisle on a stone floor | stand-in | `step_dirt` (cue `steps`) | `content.js:124`. Church floor is stone: the kit has `step_stone`, not used by the cue. |
| Church film, 13 s | a bell | kit | cue `bell` (`bell`) | `content.js:124`. |
| Church film, 29 s | sad chime | code-made | cue `sad` | `content.js:124`. |
| Pages film (the Rose Hall Journal), 0.5 s | start chime | code-made | cue `begin` | `content.js:134`. |
| Pages film, 3, 7, 11, 15 s | pages of an old book turned | code-made | kit has `page`, `bookopen`, not wired | `content.js:134` uses the cue word `leaf`, which `sfxCue` does not know; `director.js:163` plays two noise hits. The cue word `page` plays the kit clip. |
| Pages film, 15.5 s | sad chime | code-made | cue `sad` | `content.js:134`. |
| Look: the stair, the portraits, the mirror | a soft warm note as the candle is raised | code-made | none | `LOOK_SFX.candle`, `main.js:587`: two sine notes. A musical cue, not a recorded sound; a real candle is near silent. |
| Look: the coffee cup | a china cup lifted and set back | code-made | kit has `clink`, `putdown`, not wired | `LOOK_SFX.cup`, `main.js:588`. |
| Look: put out the candles | four small pinches and puffs | code-made | none | `LOOK_SFX.snuff`, `main.js:592`: four noise bursts. Nothing in the kit (see Missing). |
| Look: the church's note on the desk | a sheet lifted and laid down | code-made | kit has `paper`, not wired | `LOOK_SFX.paper`, `main.js:593`. |
| Look: marriage book, obituary, deed, burial book, pamphlet, novel | tissue drawn back, a book or paper opened | code-made | kit has `paper`, `page`, `bookopen`, `cloth`, not wired | `LOOK_SFX.tissue`, `main.js:594`: one noise burst. Six looks in the archive use it. |
| Look: the card pointing upstairs | a small card set down | code-made | kit has `putdown`, not wired | `LOOK_SFX.card`, `main.js:595`. |
| Look: the monument, the sea window, the case light | a low steady tone as a lamp is turned up | code-made | none | `LOOK_SFX.lamp`, `main.js:596`: one sine tone. A musical cue, not a recording. |
| Look: six stones in the estate (Celia, Dorinda, Cecelia, the heads, runaways, Archey) | a flower laid on the grass, a quiet note | code-made | kit has `putdown`, `step_grass`, not wired | `LOOK_SFX.flower`, `main.js:597`: a soft noise and one sine note. |
| Look: five cards in the estate (names, clothing, tomb, house, freedom) | the guide's steps on grass as she points | code-made | kit has `step_grass`, not wired | `LOOK_SFX.point`, `main.js:601`: two noise hits. |

## Missing sounds (copied to docs/TODO.md)

- A night bird or owl, soft, far (the house, the night walk, the opening film). Search: "owl hoot distant", "tropical night bird", CC0, under 3 s.
- Birdsong of a Jamaican hillside by day, for the estate and church. Search: "tropical birds morning", "Caribbean birdsong", CC0.
- Candles pinched out, one by one. Search: "candle blow out", "snuff candle", CC0, under 1 s.
- Optional: crickets and tree frogs for the night walk. The engine has a code-made `cricketBed` (`AU.ch.cricket`), not set in this game.

## Stand-ins (the kit has something close, but not the real thing)

- `step_dirt` for boots on a gravel drive and for a stone church floor (the cue `steps` always plays `step_dirt`).
- Two sine tones for an owl; sine tones for the candle and the lamp.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first: `director.js:140`, yes; `leaf` and `owl` are not kit cue words and fall to code).
- [ ] No new clip was added to the kit by this sheet.
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Pages film: change the cue word `leaf` to `page` (kit `page`, or `bookopen`) at `content.js:134` (`director.js:163` still plays code-made noise).
- Archive looks (`tissue`, `paper`, six books and papers): kit `paper`, `page`, `bookopen` (`main.js:593`, `594`).
- Coffee cup: kit `clink`, `putdown` (`main.js:588`).
- Card on the desk: `putdown` (`main.js:595`).
- Flower on the grass, the guide's steps: `putdown`, `step_grass` (`main.js:597`, `601`).
- People's steps indoors and in the church: pass `footKind` (`main.js:222`, `223`): `step_wood`, `step_stone`.
- Church film steps: `step_stone`; arrive film steps on the drive: `step_gravel` (cue `steps` plays `step_dirt` only).
- Night walk: switch `Q.beds` to a night mix in `Q.films.arrive` (`places.js:1067` to `1082`) so no daytime chirps play.
- Engine look sounds: this game still has its own `LOOK_SFX` copy; `engine/look-sounds.js` already plays the kit for paper, cloth, wood and pour.
