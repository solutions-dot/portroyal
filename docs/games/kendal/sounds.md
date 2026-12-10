# Kendal 1957: sound sheet

Written 10 December 2026 from the code (`games/kendal/src/main.js`, `games/kendal/src/sfx.js`, `engine/audio.js`, `engine/sfx.js`, `engine/beasts.js`, `engine/crowd-steps.js`, `engine/action-sound.js`, `engine/look-sounds.js`) and the kit list (`node tools/audio/sfx-list.mjs`). It follows `docs/games/_sounds-template.md`. **Nobody has listened to any of it.** A row says "kit" or "engine" only where I read the line of code that plays it.

**Coverage:** 52 moments: 18 engine, 17 kit, 12 code-made, 0 NOT WIRED, 2 MISSING, 3 stand-in. Wired on 10 December 2026, built and autoplayed, not listened to.

How this game makes sound: `games/kendal/src/sfx.js` holds the railway sounds. Whistle (`whistle_steam`, `whistle_toot`), horn (`horn`), steam hiss (`steam_hiss`) and bells (`bell`, `bell_small`) play kit clips with a code-made fallback. Wheel clack, chuff, brake screech, the crash, the ringing, the fanfare, the mule's snort and settle, and the diesel and wheel beds are all code-made. Each place has a bed mix (`SOUNDSCAPE`, `main.js:1010`) and a one-shot on a timer. The game has no cinematic film run through `filmvoice.js`; its scenes are timed `run()` and `cut()` sequences (`main.js:808`, `891`). Violence rule: nobody is hurt on screen and the dead are never shown (`docs/games/kendal.md`), so no cries, groans or killing sounds are listed or wanted.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Everywhere, walking | footsteps by ground: grass road, wooden platform, stone station, sand beach | engine | `step_grass`, `step_wood`, `step_stone`, `step_sand` | `FOOT` table `main.js:1012` into `stepSound` |
| Any place with background people walking | their footsteps | engine | `step_dirt` (the default) | `createAmbient` is called at `main.js:291` with no `footKind`, so every walker uses `step_dirt`, even on the wooden platform, the stone station and the beach sand. Fixing needs one line per place: `footKind: (x, z) => ...` |
| "Pick up a bunch of bananas", "Put the bunch in the wagon", "Take the water boy's bucket", "Take a flower", "Lay your flower" | pick-up and put-down | engine | `pickup`, `putdown` | `engine/action-sound.js` reads the label (`main.js:683` to `710`) |
| "Load the mule", "Fill a bucket at the pipe", "Give the water to the nurse" | a lift or set sound | kit | `pickup`, `putdown`, `pour` | mule: `SFX.lift()` at the start of the action (`main.js:681`), then the code-made settle; bucket: `SFX.standpipe()` (`main.js:703`); give: `SFX.pourWater()` (`main.js:704`) |
| Every new journal page | a soft chime | code-made | none (kit has `page`) | `SFX.chime()` `main.js:391`, `sfx.js:65`. The shared page-turn is `uiSound('page')` (kit `page`) and this game does not call it |
| Every new goal, every talk tap | a short tick | code-made | none | `uiSound('goal')`, `uiSound('tap')` `main.js:461`, `492` |
| Chapter 1, the Spanish Town road (about 1844) | wind over open road | engine | `wind_breeze` | `road` bed `main.js:1010` |
| Chapter 1, the road | small birds now and then | code-made | none (kit has no bird) | `chirp` once, `main.js:1010` |
| Chapter 1, Bess the mule, tied at the road | her bray, now and then | engine | `donkey` | `engine/beasts.js:89` plays the kit donkey bray for the mule within 25 m. A donkey, not a mule: see Stand-ins |
| Chapter 1, the mule walking | four hoof falls a stride | engine | `hoofstep` | `engine/beasts.js:124`. The mule stands tied here, so nothing is heard unless she moves |
| Chapter 1, "Load the mule": three loads fly to her pack | a load settling on the frame, a snort | code-made | none (kit has `thud`, `putdown`) | `SFX.settle()` `main.js:789`, `SFX.snort()` `main.js:517`; the kit has no snort |
| Chapter 1, the lame saddled horse resting by the road | a horse's breath or a whinny | **MISSING** | none | `engine/beasts.js` has calls for mule, cow and bull only (`CALL`, line 89), none for a horse. Search: horse whinny, snort, CC0, 1 to 2 s |
| Chapter 1, Mass Dudley, Miss Cleo, the surveyors | speech only | engine | none | voiced lines |
| Chapter 2, Kingston terminus, 21 November 1845 | crowd and light wind, a hiss from the engine now and then | engine | `crowd_walla`, `wind_breeze`, `steam_hiss` | `station45` bed and once `main.js:1010` (the hiss is kit through `SFX.hiss`) |
| Chapter 2, the Projector, cheering and watching crowd | a crowd cheering as she starts and as she returns | kit | `applause` | `SFX.cheer()` `main.js:809` |
| Chapter 2, "Look at the engine" | steam hiss, a whistle, four chuffs | kit | `steam_hiss`, `whistle_steam` | look sound `steam` `main.js:440`; the four chuffs are code-made (`SFX.chuff`) |
| Chapter 2, opening day | a brass phrase and a station bell | code-made | none | `SFX.fanfare()` `main.js:624`, `818`; the bell is kit `bell_small` (`stationGong`). The fanfare is a game invention: nothing in the kit |
| Chapter 2, "The Governor takes his seat. The whistle blows!" | a steam whistle and a hiss | kit | `whistle_steam`, `steam_hiss` | `main.js:808` |
| Chapter 2, riding out over the marsh, open carriage | rails clacking, steam chuffing, wind | code-made | none (kit has `chuff`, a steamboat) | `SFX.clack`, `SFX.chuff` `main.js:668`, `669`; `ride45` wind bed `main.js:1010`; the wheel bed `rumble` is code-made (`sfx.js:11`) |
| Chapter 2, the water stop at the Rio Cobre bridge | steam hiss as it stops | kit | `steam_hiss` | `SFX.hiss(2.0)` `main.js:808` |
| Chapter 2, passing the water bucket (three times) | water sloshing in a bucket | kit | `pour` | `SFX.pourWater()` in `passBucket` `main.js:770` |
| Chapter 2, the fast ride home (30 mph) | the engine working, whistles | kit | `whistle_steam` | `main.js:818`; the chuff and clack are code-made |
| Chapter 3, hill station (1890s) | wind, a few people, birds | engine | `wind_breeze`, `crowd_walla` | `hill` bed `main.js:1010`; `chirp` is code-made |
| Chapter 3, the train arrives on the steep slope and is coupled | a whistle, a long hiss, the buffers meeting | kit | `whistle_steam`, `steam_hiss`, `metal_slam` | `main.js:835`; the buffers now play `SFX.buffers()` (`metal_slam`, `sfx.js:69`) |
| Chapter 3, "Check the brake" (three brakes) | a brake handle clicking over its ratchet and the shoe biting | kit | `latch`, `metal_slam` | look sound `brake` `main.js:442` plays `latch` then `metal_slam`; the six noise bursts are the fallback |
| Chapter 3, banana bunches carried to the wagon | pick-up and put-down | engine | `pickup`, `putdown` | see the label row above |
| Chapter 4, Kingston Station, 1957 | station crowd, far traffic, a diesel ticking over, a station gong | engine | `crowd_walla`, `wind_breeze`; gong is kit `bell_small` | `kingston57` bed `main.js:1010`; the traffic and the diesel idle (`idle`) are code-made beds (`sfx.js:15`) |
| Chapter 4, the long train of twelve coaches and two diesels | a diesel horn | stand-in | `horn` | `hornDiesel` `sfx.js:31` plays the kit `horn`, a foghorn recording. Listed under Stand-ins |
| Chapter 4, climbing aboard, the doors close, a whistle | coach doors, a horn | kit | `door_close` | `SFX.doorClose()` `main.js:852`, before the horn |
| Chapter 4, the day coach | a rattling carriage, voices | code-made | none | `coach` bed `main.js:1010`; wheels and clack are code-made |
| Chapter 4, "Look out of the window" | a sash window sliding | code-made | none (kit has `creak`, `latch`) | look sound `sash` `main.js:442`, two noise bursts |
| Chapter 4, the beach | sea, surf, wind, a crowd, gulls | engine | `sea_loop`, `wind_breeze`, `crowd_walla`, `gull` | `beach` bed `main.js:1010`; the gull is kit (`gullCry`) |
| Chapter 4, "Splash in the sea" | splashing in warm water | kit | `splash` | `SFX.splashSea()` `main.js:698`, two splashes |
| Chapter 4, "Build a sandcastle" | patting damp sand, a spade digging the moat | code-made | none | look sound `castle` `main.js:446`, noise bursts; no kit sand-patting sound |
| Chapter 4, "Listen to the band" | a mento band (guitar, banjo, rumba box) | engine | music file `music/mento-band.mp3` (not the kit) | `placeMusic` `main.js:43`, level by distance `main.js:1015`; a recording made by `tools/audio/make-mento.py`. The look strum is code-made `SFX.pluck` (`main.js:445`) |
| Chapter 5, the night train home | a rumble, the wheels, the dark | kit and code-made | `rail_clatter` | `SFX.railLoop(speed)` `main.js:1019` is a recorded rail-joint loop that follows the train; the code-made clack plays only if the kit is missing (`main.js:669`) |
| Chapter 5, leaving Montego Bay | a horn | stand-in | `horn` | `SFX.hornDiesel` `main.js:853`, `864` |
| Chapter 5, the crash run: faster and faster | wind rushing past, wheels at full speed | code-made | none | `CRBEDS` `{ rumble: 0.7, rush: 0.3 }` `main.js:890` |
| Chapter 5, "Three long whistle blasts" | three diesel horn blasts | stand-in | `horn` | `SFX.threeBlasts()` `main.js:891`; the foghorn clip three times |
| Chapter 5, "The brakes scream" | steel brakes squealing on the rails, a long screech | kit | `train_brake` | `SFX.screech(3.4)` `main.js:893` plays the recorded brake squeal first (`sfx.js:37`); the code-made screech is the fallback |
| Chapter 5, the crash | a huge impact, timber and metal tumbling, then black | kit with code-made under it | `crash`, `metal_slam` | `SFX.crashBang()` `sfx.js:43` plays the kit crash and a steel slam over the code-made thump. Sound only: nothing shown (the picture goes black) |
| Chapter 5, after the crash, black screen | a thin ringing in the ears | code-made | none | `B.ring` `sfx.js:18`, `RING` `main.js:897`. On purpose, no kit sound needed |
| Chapter 6, the crash site at night | crickets, a low crowd, wind | engine | `crowd_walla`, `wind_breeze`; the crickets are the engine's code-made bed | `crash` bed `main.js:1010`; the engine cricket bed is code-made (`engine/audio.js:183`) |
| Chapter 6, the fire and the torches by the calling place | a fire crackling | kit | `fire_loop` | `SFX.fireLoop(distance)` from `audioTick` `main.js:1019`, night only, louder within 14 m of the fire |
| Chapter 6, "Fill a bucket at the pipe" | water running from a standpipe into a bucket | kit | `stream`, `pour` | `SFX.standpipe()` `main.js:703` |
| Chapter 6, the lost girl and the calling place (Sister Louise calls out) | wordless calling voices far away | **MISSING** | none | `call: true` makes her Yell (`places2.js:224`) with no sound. The game never names the dead, so these are wordless. Search: distant crowd calling, CC0 |
| Chapter 6, "Hold your lamp up" | nothing special | engine | none | the bed only |
| Chapter 6, the morning after | a breeze and morning birds, crickets fading | engine | `wind_breeze`, `crowd_walla` | the cricket bed fades with the dawn (`nightFade`, `engine/audio.js:194`); the birds are code-made `chirp` (`main.js:1010`) |
| Chapter 7, the memorial today | wind, small birds | engine | `wind_breeze` | `memorial` bed `main.js:1010`; `chirp` is code-made |
| Chapter 7, "Take a flower", "Lay your flower" | flowers taken and laid, then a church bell once | engine | `pickup`, `putdown`; bell is kit `bell` | `engine/action-sound.js`; look sound `lay` `main.js:448`, `985` (`SFX.churchBell`, kit) |
| Chapter 7, "Read the monument" | a brush on stone, then a bell once | code-made | none; bell is kit `bell` | look sound `brush` `main.js:449`: three noise bursts, then `churchBell(1)` |
| Chapter 7, "Read the storyboard" | three soft tones as lines light | code-made | none | look sound `board` `main.js:447` |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do", when the owner agrees)

- **Train brake squeal** (steel on wheel, a long screech, 3 s): search "train brake squeal", "locomotive brake screech", CC0. `screech()` is code-made.
- **Rail joint clatter** (a heavy train over rail joints, loopable, slow and fast): search "train wheels on tracks loop", CC0. `clack()` is code-made. The kit's `trolley` is a street tram and is a stand-in at best.
- **Diesel locomotive idle** (a 1950s diesel ticking over, loopable): search "diesel locomotive idle", CC0. The `idle` bed is a code-made sawtooth.
- **Steam locomotive chuffing** (loopable, slow to fast): search "steam locomotive chuff loop", CC0. The kit `chuff` is a steamboat engine.
- **Mule snort** and **horse whinny or snort**: search "mule snort", "horse whinny", CC0, under 2 s each.
- **Small tropical birdsong** (morning and the road): search "tropical bird call", CC0.
- **Distant wordless calling voices** (the helpers at the calling place, night): search "distant crowd shouting night", CC0.

## Stand-ins (the kit has something close, but not the real thing)

- The 1957 diesel horn, the three blasts and the Montego Bay horn all play `horn`, a **foghorn** recording ("foghorn_kinda_gross", kit `horn`). A Jamaican 1957 diesel locomotive horn was not looked up; this is a stand-in.
- The mule's bray is `donkey` (a donkey bray recording), used for a mule by `engine/beasts.js:89`.
- The steam whistle is a single recorded steam whistle (kit `whistle_steam`) for the 1845 Projector, the 1890s engine and anything steam. Its engine type is not checked against any of them.
- `bell_small` stands for the station gong and the tram bell of other games alike.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above. Not applicable: this game has no films run through `filmvoice.js`.
- [ ] Every new clip added to the kit is CC0 or public domain. Nothing was added to the kit by this sheet.
- [ ] Nobody has heard it yet. Not listened to on a phone or a desktop.

- [ ] Nobody has heard it yet. Built and autoplayed on 10 December 2026 (page errors 0, kit clips seen playing), not listened to on a phone or a desktop.
- Auto doors (10 December 2026): every `makeDoor` door here stands on the outside of a solid box with no room behind it (houses, shops, the Kingston station range, Tivoli blocks, centre and clinic), so none opens by itself and none makes a door sound; the depot doors and the train doors keep their own scripted sounds.
