# Kendal 1957: sound sheet

Written 10 December 2026 from the code (`games/kendal/src/main.js`, `games/kendal/src/sfx.js`, `engine/audio.js`, `engine/sfx.js`, `engine/beasts.js`, `engine/crowd-steps.js`, `engine/action-sound.js`, `engine/look-sounds.js`) and the kit list (`node tools/audio/sfx-list.mjs`). It follows `docs/games/_sounds-template.md`. **Nobody has listened to any of it.** A row says "kit" or "engine" only where I read the line of code that plays it.

**Coverage:** 52 moments: 18 engine, 5 kit, 17 code-made, 7 NOT WIRED, 2 MISSING, 3 stand-in.

How this game makes sound: `games/kendal/src/sfx.js` holds the railway sounds. Whistle (`whistle_steam`, `whistle_toot`), horn (`horn`), steam hiss (`steam_hiss`) and bells (`bell`, `bell_small`) play kit clips with a code-made fallback. Wheel clack, chuff, brake screech, the crash, the ringing, the fanfare, the mule's snort and settle, and the diesel and wheel beds are all code-made. Each place has a bed mix (`SOUNDSCAPE`, `main.js:1010`) and a one-shot on a timer. The game has no cinematic film run through `filmvoice.js`; its scenes are timed `run()` and `cut()` sequences (`main.js:808`, `891`). Violence rule: nobody is hurt on screen and the dead are never shown (`docs/games/kendal.md`), so no cries, groans or killing sounds are listed or wanted.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Everywhere, walking | footsteps by ground: grass road, wooden platform, stone station, sand beach | engine | `step_grass`, `step_wood`, `step_stone`, `step_sand` | `FOOT` table `main.js:1012` into `stepSound` |
| Any place with background people walking | their footsteps | engine | `step_dirt` (the default) | `createAmbient` is called at `main.js:291` with no `footKind`, so every walker uses `step_dirt`, even on the wooden platform, the stone station and the beach sand. Fixing needs one line per place: `footKind: (x, z) => ...` |
| "Pick up a bunch of bananas", "Put the bunch in the wagon", "Take the water boy's bucket", "Take a flower", "Lay your flower" | pick-up and put-down | engine | `pickup`, `putdown` | `engine/action-sound.js` reads the label (`main.js:683` to `710`) |
| "Load the mule", "Fill a bucket at the pipe", "Give the water to the nurse" | a lift or set sound | **NOT WIRED** (kit has `pickup`, `putdown`, `pour`) | `pickup`, `putdown`, `pour` | the labels do not start with a lifting or setting verb, so `action-sound.js` stays silent (`main.js:679`, `702`, `703`) |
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
| Chapter 2, the Projector, cheering and watching crowd | a crowd cheering as she starts and as she returns | **NOT WIRED** (kit has `applause`, cue `cheer`) | `applause` | `say('The crowd cheers!')` `main.js:808` plays only the whistle and hiss; the bed is the only crowd sound |
| Chapter 2, "Look at the engine" | steam hiss, a whistle, four chuffs | kit | `steam_hiss`, `whistle_steam` | look sound `steam` `main.js:440`; the four chuffs are code-made (`SFX.chuff`) |
| Chapter 2, opening day | a brass phrase and a station bell | code-made | none | `SFX.fanfare()` `main.js:624`, `818`; the bell is kit `bell_small` (`stationGong`). The fanfare is a game invention: nothing in the kit |
| Chapter 2, "The Governor takes his seat. The whistle blows!" | a steam whistle and a hiss | kit | `whistle_steam`, `steam_hiss` | `main.js:808` |
| Chapter 2, riding out over the marsh, open carriage | rails clacking, steam chuffing, wind | code-made | none (kit has `chuff`, a steamboat) | `SFX.clack`, `SFX.chuff` `main.js:668`, `669`; `ride45` wind bed `main.js:1010`; the wheel bed `rumble` is code-made (`sfx.js:11`) |
| Chapter 2, the water stop at the Rio Cobre bridge | steam hiss as it stops | kit | `steam_hiss` | `SFX.hiss(2.0)` `main.js:808` |
| Chapter 2, passing the water bucket (three times) | water sloshing in a bucket | **NOT WIRED** (kit has `pour`, `dip`) | `pour`, `dip` | `passBucket` plays `stepSound('water')`, a footstep in water (`main.js:769`) |
| Chapter 2, the fast ride home (30 mph) | the engine working, whistles | kit | `whistle_steam` | `main.js:818`; the chuff and clack are code-made |
| Chapter 3, hill station (1890s) | wind, a few people, birds | engine | `wind_breeze`, `crowd_walla` | `hill` bed `main.js:1010`; `chirp` is code-made |
| Chapter 3, the train arrives on the steep slope and is coupled | a whistle, a long hiss, the buffers meeting | kit | `whistle_steam`, `steam_hiss` | `main.js:834`; the thud of the buffers is code-made `SFX.settle()` (kit has `metal_slam`, not wired) |
| Chapter 3, "Check the brake" (three brakes) | a brake handle clicking over its ratchet and the shoe biting | code-made | none (kit has `latch`, `metal_slam`) | look sound `brake` `main.js:441`: six noise bursts |
| Chapter 3, banana bunches carried to the wagon | pick-up and put-down | engine | `pickup`, `putdown` | see the label row above |
| Chapter 4, Kingston Station, 1957 | station crowd, far traffic, a diesel ticking over, a station gong | engine | `crowd_walla`, `wind_breeze`; gong is kit `bell_small` | `kingston57` bed `main.js:1010`; the traffic and the diesel idle (`idle`) are code-made beds (`sfx.js:15`) |
| Chapter 4, the long train of twelve coaches and two diesels | a diesel horn | stand-in | `horn` | `hornDiesel` `sfx.js:31` plays the kit `horn`, a foghorn recording. Listed under Stand-ins |
| Chapter 4, climbing aboard, the doors close, a whistle | coach doors, a horn | **NOT WIRED** (kit has `door_close`) | `door_close` | `main.js:851`: the line "The doors close" plays only `SFX.hornDiesel` |
| Chapter 4, the day coach | a rattling carriage, voices | code-made | none | `coach` bed `main.js:1010`; wheels and clack are code-made |
| Chapter 4, "Look out of the window" | a sash window sliding | code-made | none (kit has `creak`, `latch`) | look sound `sash` `main.js:442`, two noise bursts |
| Chapter 4, the beach | sea, surf, wind, a crowd, gulls | engine | `sea_loop`, `wind_breeze`, `crowd_walla`, `gull` | `beach` bed `main.js:1010`; the gull is kit (`gullCry`) |
| Chapter 4, "Splash in the sea" | splashing in warm water | **NOT WIRED** (kit has `splash`) | `splash` | `main.js:697` plays `stepSound('water')` twice, then `splash(P)`, the picture effect only |
| Chapter 4, "Build a sandcastle" | patting damp sand, a spade digging the moat | code-made | none | look sound `castle` `main.js:446`, noise bursts; no kit sand-patting sound |
| Chapter 4, "Listen to the band" | a mento band (guitar, banjo, rumba box) | engine | music file `music/mento-band.mp3` (not the kit) | `placeMusic` `main.js:43`, level by distance `main.js:1015`; a recording made by `tools/audio/make-mento.py`. The look strum is code-made `SFX.pluck` (`main.js:445`) |
| Chapter 5, the night train home | a rumble, the wheels, the dark | code-made | none | wheel rumble bed and clack; look sound `night` six clacks `main.js:444` |
| Chapter 5, leaving Montego Bay | a horn | stand-in | `horn` | `SFX.hornDiesel` `main.js:853`, `864` |
| Chapter 5, the crash run: faster and faster | wind rushing past, wheels at full speed | code-made | none | `CRBEDS` `{ rumble: 0.7, rush: 0.3 }` `main.js:890` |
| Chapter 5, "Three long whistle blasts" | three diesel horn blasts | stand-in | `horn` | `SFX.threeBlasts()` `main.js:891`; the foghorn clip three times |
| Chapter 5, "The brakes scream" | steel brakes squealing on the rails, a long screech | code-made | none | `SFX.screech(3.4)` `main.js:892`. The kit has no recorded brake squeal: see Missing |
| Chapter 5, the crash | a huge impact, timber and metal tumbling, then black | code-made | none (kit has `crash`, `metal_slam`, `wood_break`; cue `debris`) | `SFX.crashBang()` `main.js:896`, `sfx.js:41`. The kit clips are unused here |
| Chapter 5, after the crash, black screen | a thin ringing in the ears | code-made | none | `B.ring` `sfx.js:18`, `RING` `main.js:897`. On purpose, no kit sound needed |
| Chapter 6, the crash site at night | crickets, a low crowd, wind | engine | `crowd_walla`, `wind_breeze`; the crickets are the engine's code-made bed | `crash` bed `main.js:1010`; the engine cricket bed is code-made (`engine/audio.js:183`) |
| Chapter 6, the fire and the torches by the calling place | a fire crackling | **NOT WIRED** (kit has `fire_loop`) | `fire_loop` | built in `places2.js:209`, `211`; `crash` bed has no fire |
| Chapter 6, "Fill a bucket at the pipe" | water running from a standpipe into a bucket | **NOT WIRED** (kit has `pour`, `stream`) | `pour`, `stream` | `main.js:702` plays `stepSound('water')`, a footstep in water |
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

## Not wired but the kit has it

- The crash (`main.js:896`): `crash`, `metal_slam`, `wood_break` under or in place of `crashBang()`.
- The crash site fire and torches (`places2.js:209`, `211`): `fire_loop`.
- "Fill a bucket at the pipe" (`main.js:702`): `pour` or `stream`; "Give the water to the nurse": `pour`.
- Passing the water bucket on the 1845 ride (`main.js:769`): `pour`, `dip`.
- "Splash in the sea" (`main.js:697`): `splash`.
- The crowd cheer on opening day (`main.js:808`): `applause` (cue `cheer`).
- Coach doors closing at Kingston (`main.js:851`): `door_close`.
- The buffers meeting at the hill station (`main.js:834`): `metal_slam` instead of `settle()`.
- The brake look (`main.js:441`): `latch` and `metal_slam`.
- The journal page (`main.js:391`): `page`, as every other game plays it (`uiSound('page')`).
- Labels "Load the mule", "Fill a bucket", "Give the water" get no pick-up or put-down: either rename them to start with "Pick up" or "Put", or call `pickUp`, `putDown` there.
- Background people's footsteps are all `step_dirt`: pass `footKind` to `createAmbient` (`main.js:291`), which can use `step_wood`, `step_stone`, `step_sand`.
