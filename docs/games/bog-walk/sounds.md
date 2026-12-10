# Bog Walk 1904: The Tube: sound sheet

Written 10 December 2026 from the code (`games/bog-walk/src/main.js`, `games/bog-walk/src/sfx.js`, `engine/audio.js`, `engine/sfx.js`, `engine/look-sounds.js`, `engine/action-sound.js`) and the kit list (`node tools/audio/sfx-list.mjs`). It follows `docs/games/_sounds-template.md`. **Nobody has listened to any of it.** A row says "kit" or "engine" only where I read the line of code that plays it.

**Coverage:** 44 moments: 14 engine, 3 kit, 24 code-made, 2 NOT WIRED, 1 MISSING, 0 stand-in.

How this game makes sound: `games/bog-walk/src/sfx.js` has two groups. Inside the Tube, `initTubeSound` makes code-made beds (rumble, moving air, trickle, roar, rush, a low drone) all sent through a short echo, plus code-made one-shots (drip, scrape, far voices, torch hiss, clank, boom, heartbeat, air swell, a water step). Outside, `initWorldSound` makes a code-made turbine hum, tram motor, crickets and river, plus a kit tram bell (`bell_small`), a kit steam whistle (`whistle_steam`) and a recorded trolley loop under the tram motor (`bedLoop('bw-tram', 'trolley')`, `sfx.js:104`). Wind, crowd and far traffic come from the engine beds (`mixBeds`, `main.js:839`). Violence rule: the story is a disaster in which 33 men died. The game never names them and shows nobody hurt (`docs/games/bog-walk.md`), so no cries, no struggling and no sounds of drowning are listed or wanted; the Tube's dark phase is told with torches going out, a heartbeat and the water.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Outside, walking | footsteps by ground: grass in the station, yard and ruins, sand in Kingston | engine | `step_grass`, `step_sand` | `FOOT` `main.js:812`, `stepSound` `main.js:824` |
| Inside the Tube, walking in sand | footsteps on dry sand | engine | `step_sand` | `main.js:824` |
| Inside the Tube, walking in rising water | a boot in water, lower and heavier as the water deepens, with the pipe's echo | code-made | none (kit has `step_water`, `splash`) | `waterStep()` `sfx.js:62`; deliberate: it carries the echo and the depth. A recorded `step_water` through the same echo is possible |
| Every new journal page | a page turning and a soft chime | engine | `page` plus code-made tones | `uiSound('page')` `main.js:459` |
| Every goal, every talk tap | a short tick | code-made | none | `uiSound('goal')`, `uiSound('tap')` `main.js:116`, `506` |
| Chapter 0, the station (Sunday evening, 26 June 1904): outside | a soft wind | engine | `wind_breeze` | `station` bed `main.js:831` |
| Chapter 0, the turbine house and the big pipe | the turbine and generator humming, louder inside the building | code-made | none (kit has `factory`) | `W.hum` `sfx.js:94`, level by distance `main.js:838`. A 1904 turbine is not a factory, so `factory` would only be a stand-in |
| Chapter 0, the yard at night | crickets | code-made | none (the kit has no insects) | `W.cricket` `sfx.js:99`, `main.js:838` (0.05 at the station, 0.02 in the yard before the morning) |
| Chapter 0, the river by the station | a soft river | code-made | none (kit has `river_loop`, `stream`) | `W.river` `sfx.js:101`, `main.js:838` |
| Chapter 0, Rudy, Bass Henry, Old Zeke | speech only | engine | none | voiced lines |
| Chapter 0, "Read the notice board" | paper lifted by the breeze and pinned back | code-made | none (kit has `paper`) | look sound `pin` `main.js:145`, two noise bursts |
| Chapter 0, midnight: "the last tram is done for the night" | nothing (quiet) | engine | none | bed only |
| Chapter 0, the valve wheel: hold to turn it | iron grinding on iron as the wheel turns | code-made | none (kit has `creak`, `metal_slam`) | `valveTurn()` `main.js:722`, `sfx.js:117`, every 0.7 s while held |
| Chapter 0, the valve shut: "The hum fades. The lamps go dim." | the hum dying away | code-made | none | the hum level follows `setPower` (`main.js:719`) |
| Chapter 1, Kingston 31 March 1899: the street | a town crowd and a little wind | engine | `crowd_walla`, `wind_breeze` | `kingston` bed `main.js:831` |
| Chapter 1, the retired mule car and its two mules, resting | a mule stamping or breathing, a bray now and then | **MISSING** | none | `engine/beasts.js` plays a bray only for beasts made through `loadBeasts`, and I found no `loadBeasts` call in `games/bog-walk/src`. Search: mule snort, harness jingle, CC0 |
| Chapter 1, "Watch the depot doors!": the doors open wide | big wooden depot doors rolling open | **NOT WIRED** (kit has `door_open`, `gate`) | `door_open`, `gate` | `ON[21]` `main.js:730`: only a bell, the motor and a cheer play |
| Chapter 1, the first electric car glides out | a hum and a bell, the motor rising | kit | `bell_small`; recorded `trolley` loop under the code-made motor | `bell(2)` `main.js:734`; `setWorld({ motor })` `main.js:734`; `sfx.js:104`, `106` |
| Chapter 1, the crowd cheers | a crowd cheering | code-made | none (kit has `applause`, `crowd`; cue `cheer`) | `cheer(16)` `main.js:735`, `cheer(10)` `main.js:747`, `sfx.js:122`: oscillator voices; the kit clips are not used |
| Chapter 1, "Climb on to the car" and the ride down the street | a bell, the motor and the wheels on rails | kit | `bell_small`, `trolley` | `bell(2)` `main.js:744`; the trolley loop is the recorded motor bed |
| Chapter 1, people wave along the street | footsteps and talk | engine | `crowd_walla` | bed only; no walking people's steps: `createAmbient` is not used here |
| Chapter 2, inside the Tube, scraping rust (about 1 a.m.) | a scraper on iron, three strokes | code-made | none (kit has `tool`) | `scrapeSound()` `main.js:194`, `sfx.js:37` |
| Chapter 2, the Tube: always | a low rumble, air moving, a drone | code-made | none | `mix()` `main.js:324`, beds `sfx.js:17` |
| Chapter 2, the Tube, one drop of water now and then | a drip in a puddle, with echo | code-made | none (kit has `plop`, `bubble`) | `drip()` `main.js:317`, `sfx.js:32` |
| Chapter 2, the Tube, an iron clank far off | iron knocking on iron | code-made | none (kit has `metal_slam`, `anvil`) | `clank()` `main.js:318`, `sfx.js:56` |
| Chapter 2, the other men far off | voices heard but not understood | code-made | none | `voice(pan, true)` `main.js:318`, `sfx.js:44`: wordless buzz through a vowel filter; deliberate |
| Chapter 2, torches burning on the pipe wall | a torch crackling | code-made | none (kit has `fire_loop`) | `crackle()` `main.js:319` while the torch is lit |
| Chapter 2, "Look at the floor": water at your boots | a thin trickle of water | code-made | none (kit has `stream`, `river_loop`) | trickle bed `main.js:327`; look sound `water`: drips and a noise burst `main.js:146` |
| Chapter 3, "The water", about 4 a.m.: trickle | a trickle growing | code-made | none (kit has `stream`) | `stream` bed `main.js:327` |
| Chapter 3, the first rush heard far off | a deep boom and rumble down the pipe | code-made | none (kit has `boom`, `thunder`) | `boom()` `main.js:254`, `sfx.js:76` |
| Chapter 3, the water rises: a growing roar | rushing water filling an iron pipe | code-made | none (kit has `river_loop`; there is no rushing-pipe recording) | `roar` and `rush` beds `main.js:328`, `sfx.js:17` |
| Chapter 3, the torches go out one by one, then yours | a hiss for each of the first three, then yours | code-made | none (kit has `steam_hiss`) | `hiss()` `main.js:305`, `306`, `sfx.js:51` |
| Chapter 3, the dark: "Go on. Head for the pale light." | a soft heartbeat, a little quicker as it goes on | code-made | none | `heartbeat(0.15)` `main.js:307`, `sfx.js:71`; deliberate, no kit sound needed |
| Chapter 3, you climb the manhole | cool air rushing down the shaft | code-made | none | `airSwell(2.6)` `main.js:265`, `sfx.js:81` |
| Chapter 3, the men in the Tube, who do not get out | nothing | engine | none | on purpose: the game does not play cries, struggling or drowning (see the rule at the top) |
| Chapter 4, the morning after, the yard | a breeze, a small crowd, birds | engine | `wind_breeze`, `crowd_walla` | `yard` bed `main.js:831`; the birds are code-made `chirp` `main.js:840` |
| Chapter 4, Rudy, the helpers, the Gleaner man, Ivy at the gate | speech only | engine | none | voiced lines |
| Chapter 4, "A train whistle": the special train comes in at ten to twelve | a steam whistle, far, then a closer short one | kit | `whistle_steam` | `whistle(1.4)`, `whistle(0.6)` `main.js:760`, `767`, `sfx.js:111` (far 0.5) |
| Chapter 4, the train rolling into the yard, smoking | a steam locomotive chuffing slowly | **NOT WIRED** (kit has `chuff`, `steam_hiss`) | `chuff`, `steam_hiss` | `main.js:759` to `767`: smoke is emitted, no chuff plays |
| Chapter 4, coffins on the train | nothing | engine | none | on purpose: no sound is played for the dead |
| Chapter 5, the ruins today | wind, a few visitors, far road traffic from the gorge road, a river | engine | `wind_breeze`, `crowd_walla` | `ruins` bed `main.js:831`; the traffic bed is code-made (no recording); the river is code-made `W.river` |
| Chapter 5, the ruins today | small birds | code-made | none (kit has no bird) | `chirp()` `main.js:840`, every 7 to 13 s by day |
| Chapter 5, "Read the information board" | a few soft tones as lines light | code-made | none | look sound `board` `main.js:147` |
| The End | silence | engine | none | beds are hushed by the card |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do", when the owner agrees)

- **Rushing water in an iron pipe** (the roar that builds in chapter 3, loopable): search "water rushing in a pipe", "flood in a tunnel", "culvert water", CC0. The kit's `river_loop` is open water.
- **Water dripping in a large pipe or tunnel** (a drop falling a long way, with a metal echo): search "water drip tunnel", "drip echo cave", CC0, under 1 s, several variants.
- **Iron on iron, far and ringing** (the clank): search "pipe clank", "metal hit echo", CC0.
- **A 1900s hydro or steam turbine and dynamo hum** (loopable): search "turbine hum", "generator drone", CC0. The kit's `factory` is a possible but weak stand-in.
- **Mule snort, stamp and harness jingle** (the two resting mules): search "mule snort", "harness jingle", CC0.
- **Small tropical birdsong** (the yard in the morning, the ruins): search "tropical bird call", CC0.
- **Night insects, crickets and tree frogs** (the station at night): search "crickets night loop", CC0. Both the engine bed and this game's `W.cricket` are code-made.

## Stand-ins (the kit has something close, but not the real thing)

- The tram bell is `bell_small`, a small bell recording; it was not matched to a Kingston electric car of 1899.
- The tram motor is a recorded **street trolley loop** (`trolley`, "Trolley on Street") under a code-made buzz. Close in kind, not in vehicle.
- The special train whistle is the kit `whistle_steam`, a general steam whistle.
- The engine crowd bed is `crowd_walla`, an outdoor walla, for the Kingston street and the yard.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above. Not applicable: this game has no films run through `filmvoice.js`.
- [ ] Every new clip added to the kit is CC0 or public domain. Nothing was added to the kit by this sheet.
- [ ] Nobody has heard it yet. Not listened to on a phone or a desktop.

## Not wired but the kit has it

- Depot doors opening, chapter 1 (`main.js:730`): `door_open` or `gate`.
- The crowd cheer, twice (`main.js:735`, `747`): `applause` (cue `cheer`) or `crowd`, in place of the oscillator `cheer()`.
- The special train arriving in the yard (`main.js:759` to `767`): `chuff` and `steam_hiss`.
- Torches going out (`main.js:305`, `306`): `steam_hiss` in place of the code-made `hiss()`, if the echo is kept.
- The valve wheel (`main.js:722`): `creak` with `metal_slam` in place of the code-made grind.
- The Tube's trickle and roar (`main.js:324`): `stream` and `river_loop` could sit under the code-made beds, as `bedLayer` does for sea, wind and crowd (not a game call today).
- The water at your boots (`main.js:146`): `plop`, `bubble` could replace the six code-made drips.
- The turbine hum and the river outside: `factory` and `river_loop`, if the owner accepts a stand-in.
