# Morant Bay, 1865: sound sheet

Written 10 December 2026 from the code (`games/morant-bay/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 60 moments: engine 9, kit 22, code-made 22, NOT WIRED 3, MISSING 0, stand-in 4. Of the 22 code-made, 4 have a fitting kit sound that is not wired.

**Mature 13+ rule for this sheet.** This game has its own violence line (`docs/games/morant-bay.md`): a volley with people falling at a distance, burning, and a flogging begun and cut away, with no blood and no wounds. So the only violent sounds on this sheet are the volley (muskets, a crowd, far and in smoke), fire, and one single whip crack heard while the camera is on Mama's face (`content.js:299`, cue `lash`). No cries, no screams and no sound of a person being hurt are to be added to the flogging, the fall or the hangings. The dawn film shows only an empty frame, and nothing plays for the hanging.

## Sounds the game needs

Places: **gut** (Stony Gut, chapters 1, 3 and 5), **town** (Spanish Town, chapter 2), **bay** (Morant Bay, chapters 4 and 6).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Stony Gut, Morant Bay | your footsteps on dry earth and sand | engine | `step_sand` | `stepSound(Q.floor)`: gut "sand" (`places.js:190`), bay "sand" (`811`). |
| Spanish Town square | your footsteps on stone | engine | `step_stone` | town "stone" (`places.js:1235`). |
| All places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`. Always dirt. |
| Spanish Town, the beach at Morant Bay | people's footsteps on stone and sand | NOT WIRED | `step_stone`, `step_sand` | `createAmbient(...)` at `main.js:231` and `232` has no `footKind`. |
| Carries: Gran's water jar, Mama's basket | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Stony Gut spring | the jar dipped and set down full | engine | `dip`, `pour`, `plop` | `fillSound` in the carry code (the item is named jar). The spring is low and still, so the sound is small. |
| Gut by day, bay, town | wind | engine | `wind_breeze` | `Q.beds.wind` 0.02 to 0.06 (`places.js:191`, `635`, `812`, `1236`). |
| Morant Bay | the sea on the beach | engine | `sea_loop` | `Q.beds.sea` 0.12, 0.10 at dusk (`places.js:812`, `909`). |
| Morant Bay market, Spanish Town | people in the market and the square | engine | `crowd_walla` | `Q.beds.crowd` 0.06 to 0.08. |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Gut by day, town | birds | code-made | none | `chirp()` at random (`main.js:1043` onward), `Q.beds.bird` 0.12, 0.06. The kit has only `gull` (see Missing). |
| Gut at night (chapter 3 and the cave) | crickets and night insects | NOT WIRED | engine `cricketBed` (code-made, not a kit clip) | `places.js:635` sets `cricket: 0.16`, but the loop in `audioTick` only drives sea, surf, wind, crowd and room (`main.js:1049`), so the cricket bed never rises. Silent in the night chapters. |
| Gut: Gran's cook fire | a small wood fire | NOT WIRED | `fire_loop` | `cookFire` is built at `places.js:209`; `Q.beds` has no fire. A bed is not placed in space, so a quiet loop at the fire is the better fit. |
| Dry film (Stony Gut), 1 s | start chime | code-made | cue `begin` | `content.js:133`. |
| Dry film, 7 and 19 s | a dry gust over the hill | kit | cue `wind` (`wind`) | `content.js:133`. |
| Walk film (Spanish Town), 1 s | start chime | code-made | cue `begin` | `content.js:149`. |
| Walk film, 2 and 8 s | boots on the square | stand-in | `step_dirt` (cue `steps`) | `content.js:149`. The square is stone: the kit has `step_stone`. |
| Home film, 1 s | sad chime | code-made | cue `sad` | `content.js:163`. |
| Home film, 3.5 s | steps on the dark road | kit | cue `steps` (`step_dirt`) | `content.js:163`. |
| Meeting film (the chapel at night), 1 s | start chime | code-made | cue `begin` | `content.js:178`. |
| Meeting film, 7 s | men's boots on the path up | kit | cue `steps` (`step_dirt`) | `content.js:178`. |
| Meeting film, 13 s | the chapel door | stand-in | `ship_creak` (cue `creak`) | `content.js:178`. The kit has `door_open` (cue `door`). |
| Warrant film, 1 s | start chime | code-made | cue `begin` | `content.js:196`. |
| Warrant film, 5 and 8 s | steps of the police coming | kit | cue `steps` (`step_dirt`) | `content.js:196`. |
| Warrant film, 16 s | a conch shell blown on the hill: the call that brings men out | code-made | none | `director.js:150` plays two sawtooth tones. A conch blown by hand is not in the kit (see Missing). |
| Warrant film, 19, 19.6, 20.2 s | a drum, three beats | kit | cue `drum` (`drum`) | `content.js:196`. The record says the men drilled "with drum and shells". |
| Warrant film, 22 s | men crowd out of the chapel and the cane | kit | cue `crowd` (`crowd`) | `content.js:196`. |
| Bay film, 1 s | start chime | code-made | cue `begin` | `content.js:212`. |
| Bay film, 3 and 11 s | waves on the beach | kit | cue `wave` (`wave`) | `content.js:212`. |
| Riot film, 1 and 5 s | the conch, far up the road | code-made | none | `content.js:236`; same code as above. |
| Riot film, 3 and 4 s | drums, far | kit | cue `drum` (`drum`) | `content.js:236`. |
| Riot film, 8, 12, 20, 24, 30, 34 s | the crowd on the Parade, shouting and stirring | kit | cue `crowd` (`crowd`) | `content.js:236`, six cues of a 3.6 s clip. |
| Riot film, 27.5 s | the Volunteers' volley, then the crowd runs | kit | cue `volley` (`musket`, six shots) | `content.js:236`, `engine/sfx.js:101`: `musketVolley({ n: 6, far: 0.15 })`, so fairly near. The doc says far and in smoke; a larger `far` would suit it. Nothing sounds for the people who fall, and nothing should. |
| Riot film, 39 and 45 s | the school-house burning | kit | cue `fire` (`ignite`, `fire`, `wood_fall`) | `content.js:236`. |
| Riot film, 48 s | sad chime | code-made | cue `sad` | `content.js:236`. |
| Soldiers film, 1 and 2 s | a drum for the march | kit | cue `drum` (`drum`) | `content.js:253`. |
| Soldiers film, 5 and 8 s | soldiers marching up the track | stand-in | `step_dirt` (cue `steps`) | `content.js:253`. Boots in step; the kit has no marching clip. |
| Soldiers film, 12 s | people running for the cane | kit | cue `crowd` (`crowd`) | `content.js:253`. |
| Burning film, 1 s | sad chime | code-made | cue `sad` | `content.js:282`. |
| Burning film, 3, 6, 31, 34 s | soldiers walking with torches, then leading men away | kit | cue `steps` (`step_dirt`) | `content.js:282`. |
| Burning film, 10.5 s | the chapel set alight | kit | cue `fire` | `content.js:282`. |
| Burning film, 16 s | the chapel roof falls in | kit | cue `fire` | `content.js:282`. The cue's `wood_fall` lands 2.4 s after the start, about when the roof falls. |
| Burning film, 21 and 25.5 s | Mr Bogle's house, then your house, burning | kit | cue `fire` | `content.js:282`. |
| Courts film, 1 and 3 s | a drum at the court-martial | kit | cue `drum` (`drum`) | `content.js:299`. |
| Courts film, 22.4 s | one whip crack, heard while the camera is on Mama's face | code-made | none | `director.js:165`: one 0.06 s noise hit. Allowed by this game's line; keep it that short. No cry is added. |
| Courts film, 24 s | sad chime | code-made | cue `sad` | `content.js:299`. |
| Dawn film, 1 s | sad chime | code-made | cue `sad` | `content.js:320`. |
| Dawn film, 3 and 10 s | waves | kit | cue `wave` (`wave`) | `content.js:320`. |
| Dawn film, 14 s | one bell, as the caption says Gordon was hanged | kit | cue `bell` (`bell`) | `content.js:320`. Nothing in the game's doc says a bell rang; the owner should confirm. The hanging itself is never shown or heard. |
| Today film (2026), 1 s | start chime | code-made | cue `begin` | `content.js:336`. |
| Today film, 3 s | waves | kit | cue `wave` (`wave`) | `content.js:336`. |
| Today film, 12 s | one bell at the statue | kit | cue `bell` (`bell`) | `content.js:336`. |
| Look: dig a yam hill | a stick into dry earth | code-made | none close | `LOOK_SFX.dig`, `main.js:604`: three low noise hits. |
| Look: Papa's tin box | a tin lid, paper unfolded | code-made | kit has `latch`, `creak`, `paper`, not wired | `LOOK_SFX.lid`, `main.js:605`. |
| Look: the Queen's Advice, the notice on the flagpole | a paper smoothed or nailed | code-made | kit has `paper`, not wired | `LOOK_SFX.paper`, `main.js:610`. |
| Look: King's House great door | the door swings shut | stand-in | `ship_creak` (through `shipCreak()`) | `LOOK_SFX.door`, `main.js:611`: three creaks, then a code-made low thud. The kit has `door_close`, `creak`, `thud`. |
| Look: the drill in Bogle's yard | drums and a shell | code-made | kit has `drum`, not wired | `LOOK_SFX.drum`, `main.js:615`: five noise hits and one sawtooth tone for the shell. |
| Look: writing the names | a nib on paper | code-made | none | `LOOK_SFX.pen`, `main.js:619`: eight tiny noise ticks. Nothing close in the kit (see Missing). |
| Look: the east road | a shell far off, drums, many feet | code-made | kit has `drum`, `step_dirt`, not wired | `LOOK_SFX.shell`, `main.js:622`: one sawtooth tone and four noise hits. |
| Watched stretch in Stony Gut (steps 53 and 54) | a soldier shouts across the open ground; you drop back to cover | code-made | none | `shout()`, `main.js:929`: two rough rising tones and a noise burst. Nobody fires at you. No kit shout (see Missing). |

## Missing sounds (copied to docs/TODO.md)

- A conch shell blown by a person: one long low blast, then a second. It carries the call in the warrant and riot films and in two looks. Search: "conch shell blow", "conch horn", CC0, 2 to 3 s.
- Birdsong of a Jamaican hillside by day (Stony Gut, Spanish Town). Search: "tropical birds morning", "Caribbean birdsong", CC0.
- A pen scratching on paper (the names look). Search: "quill writing", "pen scratch paper", CC0, 3 s.
- A distant soldier's shout across open ground, no words (the watched stretch). Search: "man shouting distance", "command shout far", CC0, 1 s. Optional.
- Soldiers marching in step, boots on a dirt road (soldiers film). Search: "marching boots dirt", CC0, 4 s. Optional.

## Stand-ins (the kit has something close, but not the real thing)

- `step_dirt` for boots on a stone square, for soldiers marching, and for the police on the path.
- `ship_creak` for the chapel door and for the great door of King's House.
- `musket` (six shots) for the Volunteers' volley: close for a muzzle-loader of 1865.
- A bell in the dawn and today films, with no source for a bell in the game's doc.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first: `director.js:127`, yes; `shell`, `lash` and `begin`, `sad` are not kit cue words and fall to code).
- [ ] No new clip was added to the kit by this sheet.
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Night chapters at Stony Gut (steps 30 to 34, 58 and 59): the cricket bed is set in `places.js:635` but never driven; add `cricket` to the bed loop at `main.js:1049` (engine `cricketBed`, code-made).
- Gran's cook fire: `fire_loop` (`places.js:209`).
- Chapel door in the meeting film: cue `door` (`door_open`) instead of `creak` (`content.js:178`).
- Great door look: `door_close`, `creak`, `thud` (`main.js:611`).
- Paper and tin-lid looks: `paper`, `latch`, `creak` (`main.js:605`, `610`).
- Drill and east-road looks: `drum`, `step_dirt` (`main.js:615`, `622`).
- Spanish Town and the beach: `footKind` for `step_stone`, `step_sand` (`main.js:231`, `232`).
- Walk film: `step_stone` for the square; the cue `steps` only plays `step_dirt`.
- Riot film volley: the cue fixes `far: 0.15` (`engine/sfx.js:101`); a farther volley would match the doc ("far off and in smoke").
- The engine's `LOOK_SOUNDS` (`engine/look-sounds.js`) already plays the kit for `lid`, `paper`, `creak`, `cloth`, `wood`; this game still has its own copy.
