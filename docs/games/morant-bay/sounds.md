# Morant Bay, 1865: sound sheet

Written 10 December 2026 from the code (`games/morant-bay/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 60 moments: engine 11, kit 27, code-made 17, NOT WIRED 0, MISSING 0, stand-in 4 (counts approximate, after the 10 December 2026 wiring pass).

**Mature 13+ rule for this sheet.** This game has its own violence line (`docs/games/morant-bay.md`): a volley with people falling at a distance, burning, and a flogging begun and cut away, with no blood and no wounds. So the only violent sounds on this sheet are the volley (muskets, a crowd, far and in smoke), fire, and one single whip crack heard while the camera is on Mama's face (`content.js:299`, cue `lash`). No cries, no screams and no sound of a person being hurt are to be added to the flogging, the fall or the hangings. The dawn film shows only an empty frame, and nothing plays for the hanging.

## Sounds the game needs

Places: **gut** (Stony Gut, chapters 1, 3 and 5), **town** (Spanish Town, chapter 2), **bay** (Morant Bay, chapters 4 and 6).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Stony Gut, Morant Bay | your footsteps on dry earth and sand | engine | `step_sand` | `stepSound(Q.floor)`: gut "sand" (`places.js:190`), bay "sand" (`811`). |
| Spanish Town square | your footsteps on stone | engine | `step_stone` | town "stone" (`places.js:1235`). |
| All places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`. Always dirt. |
| Spanish Town, the beach at Morant Bay | people's footsteps on stone and sand | engine | `step_stone`, `step_sand` | Engine fallback (`engine/crowd-steps.js`): walkers use the ground the player last walked on. Nothing to add in the game. |
| Carries: Gran's water jar, Mama's basket | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Stony Gut spring | the jar dipped and set down full | engine | `dip`, `pour`, `plop` | `fillSound` in the carry code (the item is named jar). The spring is low and still, so the sound is small. |
| Gut by day, bay, town | wind | engine | `wind_breeze` | `Q.beds.wind` 0.02 to 0.06 (`places.js:191`, `635`, `812`, `1236`). |
| Morant Bay | the sea on the beach | engine | `sea_loop` | `Q.beds.sea` 0.12, 0.10 at dusk (`places.js:812`, `909`). |
| Morant Bay market, Spanish Town | people in the market and the square | engine | `crowd_walla` | `Q.beds.crowd` 0.06 to 0.08. |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Gut by day, town | birds | code-made | none | `chirp()` at random (`main.js:1043` onward), `Q.beds.bird` 0.12, 0.06. The kit has only `gull` (see Missing). |
| Gut at night (chapter 3 and the cave) | crickets and night insects | engine | `cricketBed` (code-made, not a kit clip) | `placeBeds` now drives `cricket` (`main.js:1049`), so `cricket: 0.16` at `places.js:635` is heard. No game change. |
| Gut: Gran's cook fire | a small wood fire | kit | `fire_loop` | `fire: 0.08` and `0.1` added to the Gut beds (`places.js:191`, `635`); `placeBeds` plays the loop for the whole place, not placed at the fire, so it is quiet. |
| Dry film (Stony Gut), 1 s | start chime | code-made | cue `begin` | `content.js:133`. |
| Dry film, 7 and 19 s | a dry gust over the hill | kit | cue `wind` (`wind`) | `content.js:133`. |
| Walk film (Spanish Town), 1 s | start chime | code-made | cue `begin` | `content.js:149`. |
| Walk film, 2 and 8 s | boots on the square | stand-in | `step_dirt` (cue `steps`) | `content.js:149`. The square is stone: the kit has `step_stone`. |
| Home film, 1 s | sad chime | code-made | cue `sad` | `content.js:163`. |
| Home film, 3.5 s | steps on the dark road | kit | cue `steps` (`step_dirt`) | `content.js:163`. |
| Meeting film (the chapel at night), 1 s | start chime | code-made | cue `begin` | `content.js:178`. |
| Meeting film, 7 s | men's boots on the path up | kit | cue `steps` (`step_dirt`) | `content.js:178`. |
| Meeting film, 13 s | the chapel door | kit | cue `door` (`door_open`) | `content.js:178`, was `ship_creak`. |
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
| Look: Papa's tin box | a tin lid, paper unfolded | kit | `creak`, `latch`, `paper` | `LOOK_SFX.lid`, `main.js:607`. |
| Look: the Queen's Advice, the notice on the flagpole | a paper smoothed or nailed | kit | `paper` | Own `paper` entry removed; engine `LOOK_SOUNDS.paper`. |
| Look: King's House great door | the door swings shut | kit | `creak`, `door_close`, `thud` | `LOOK_SFX.door`, `main.js:613`. |
| All other doors (town house, low house, chapel, King's House front) | none | not wired | `door_open`, `door_close` | Checked 10 December 2026: each stands on the outside wall of a solid box with no room behind it, so none uses `autoDoor` (`engine/door.js`) and they stay shut and silent. The King's House great door is moved by its story step. |
| Look: the drill in Bogle's yard | drums and a shell | kit | `drum` | `LOOK_SFX.drum`, `main.js:618`: five kit beats; the conch stays a code-made tone. |
| Look: writing the names | a nib on paper | code-made | none | `LOOK_SFX.pen`, `main.js:619`: eight tiny noise ticks. Nothing close in the kit (see Missing). |
| Look: the east road | a shell far off, drums, many feet | kit | `drum`, `step_dirt` | `LOOK_SFX.shell`, `main.js:626`, far 0.5 to 0.6; the conch tone stays code-made. |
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
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop. The 10 December 2026 wiring pass was built (`node tools/build.mjs morant-bay --dev`) and autoplayed with a clip-counter, which shows the kit clips fire and the page has no errors, not that they sound right.

## Not wired but the kit has it

- Walk film: `step_stone` for the square (the `steps` cue only plays `step_dirt`).
- Riot film volley: the cue fixes `far: 0.15`; the doc says far and in smoke.
- Conch, pen, whip crack, soldier's shout, birds: still code-made (see Missing).

Needs an engine change: a floor-following `steps` cue, and a `volley` cue with a far option.
