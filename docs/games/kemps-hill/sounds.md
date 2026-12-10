# Kemp's Hill, 1694: sound sheet

Written on 10 December 2026 from the code (`games/kemps-hill/src/`), the doc (`docs/games/kemps-hill.md`, `HANDOFF.md`, `record.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This game is **Mature 13+** and uses Tacky's line: fighting, falling men and a burning town, no blood, no close view of a body, no child hurt.
So this sheet lists guns, drums, fire and wind and nothing of a person hurt: no cry, groan or scream is played or proposed (see "Left out on purpose").
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/kemps-hill/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 12, kit 20, code-made 2, NOT WIRED 3, MISSING 5, stand-in 4. Wired on 10 December 2026 (built and autoplayed, not listened to). A row can carry more than one tag, so the counts do not add up to the number of rows.

## Sounds the game needs

Source words: **engine** (plays with no game code), **kit** (a film `sounds` list or a call names a kit sound or cue), **code-made** (the game plays a synthesised sound), **NOT WIRED (kit has `x`)**, **MISSING**, **stand-in**.

### What the engine plays by itself here

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Yard and shore (sand), hill (grass) | the player's feet | engine | `step_sand`, `step_grass` | `Q.floor` at `places.js:359`, `648`, `866`; `stepSound(Q.floor)` at `main.js:879`. |
| Every place, other people walking near you | soft steps from the nearest three walkers | engine | `step_dirt` (default) | `engine/crowd-steps.js`; no game gives `footKind`. |
| Ch. 1 jar, ch. 2 gourd, ch. 5 pail | a dip and a glug lifted, a slosh set down | engine | `dip`, `bubble`, `pour` via `fillSound` | Items `jar`, `gourd`, `pail` (`steps.js:75`, `76`, `80`) match the engine's water-vessel names (`engine/sfx.js:141`). Not heard by anyone. |
| Ch. 3 and 5 cartridge baskets, ch. 4 bread | lift and set down | engine | `pickup`, `putdown` | Labels "Lift the cartridge basket", "Take the bread and meal", "Set the cartridges behind the bank" (`steps.js:77-79`) through the carry code. |
| Shore, the camp horses at the cotton tree (a bay and a dun) | hoof falls if they walk | engine | `hoofstep` | `places.js:750`. The horse has no call in the engine. |
| Yard, shore, hill | a breeze | engine | `wind_breeze` under the code-made wind bed | `Q.beds.wind` (`places.js:360`, `594`, `649`, `846`, `867`, `1077`); `audioTick` drives it (`main.js:1059`). The hill is the windiest (0.12). |
| Shore (Carlisle Bay) | the sea at the breastwork | engine | `sea_loop` under the code-made sea bed | `Q.beds.sea` at `places.js:649`, `846`. |
| Journal, goals, card taps | page turn, chimes, taps | engine | `page` and code-made tones | `uiSound` calls in `main.js` and `ui.js`. |
| All doors and shutters | none | engine, not triggered | `door_open`, `door_close`, `latch` | Checked 10 December 2026 for self-opening doors (`autoDoor`, `engine/door.js`): every `makeDoor` door here (the Spanish Town houses, chapel, pen house, public building and King's House fronts) is set on a solid box with no room behind it, so none is wired and none moves. No door sound plays, and none is missing. A door that opens would need a built interior first. |
| Every talk | the voices | engine | recorded voices | 56 character clips and 84 Narrator clips (CLAUDE.md). Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Ten original beds, "soft low drums only where the guns open" (`HANDOFF.md`). |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:122-124`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()` in `engine/audio.js`, code-made, `director.js:168`). A `bell` cue plays the kit `bell`. **No bell is in `record.md`**, and the same bell is cued in seven films (below); the doc's design says "a single bell" for the wall and nothing else. Drums: the doc's design says "drums", `record.md` does not mention any. Military drums of the 1690s are plausible, but they are not sourced here; the kit `drum` is also synthetic percussion (see Stand-ins).

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `elliott`, night, 31 May | waves, a small canoe paddled hard | kit | `wave` 3 s and 15 s, `paddle` 7 s and 11 s (`content.js:111`, `director.js:19-23`) | Wired: three `oar_dip` strokes each time, no oarlock (a paddle has none). |
| `elliott` 21 s | a bell at "Martial law is called" | kit, not sourced | `bell` | Not in the record. Take out, or keep as a plain bell only if a source is found. |
| `sails`, Kemp's Hill, 18 July | wind on the hill, a drum, riders going | kit | `wind` 6 s, `drum` 14 s, `hoof` 22 s (`content.js:127`) | Hoofs at 22 s fit "Beeston sends horse and foot". The drum at 14 s is not sourced. The fleet itself (seventeen ships turning) has no sound, which is right at that distance. |
| `wall`, 19 July | drum, the guard's volleys, the French volleys, a crowd, a drum, riders, a last volley, the sea | kit | `splash` 5 s and 6.6 s; `drum` 6 and 27 s; `volley` 12, 15, 19, 33.6 s; `crowd` 22 s; `steps` 29 s; `wave` 36 s (`content.js:146`) | Volley is six muskets (`engine/sfx.js:101`). Wired: the last volley is retimed to the militia's flashes at 33.6 s, `hoof` at 29 s (men on foot) is now `steps`, and two `splash` cues sit on the French landing (boats arrive from 4.6 s). The sheet's first volley times still follow the flashes at 12, 15 and 19 s. `crowd` at 22 s is a shouting clip over the retreat, which fits. No cry is played for the men who fall. |
| `fire`, night at the cotton tree | the camp fire catching, then a bell | kit | `fire` 5 s, `hearth` 8 s, `bell` 13 s (`content.js:161`) | Here the `fire` cue (ignite, crackle, a beam falling) suits a fire being lit. A steady camp fire after it: wired as `hearth` 8 s (`fire_loop` burst, `director.js:17`; also `fire: 0.05` in the shore beds). The bell at "Lloyd is chosen" is not sourced. |
| `attack`, the brick house, 22 July | a drum, four volleys, shouting, riders arriving | kit | `drum` 3 s; `volley` 12.2, 13.6, 16.4, 19.2 s; `crowd` 18 and 27 s; `hoof` 23 s (`content.js:179`) | The visual flashes start at 12.2 s (the house), 13.5 s (the French) and 19 s (`places.js:566-568`). Wired: the four volleys are retimed onto those flashes (they were at 10, 13, 16 and 21 s). Not listened to. `hoof` 23 s fits "a detachment from the bay comes up". |
| `ambush`, the night | wind in the cane, a long quiet, then a bell | kit | `wind` 4 and 13 s, `bell` 19 s (`content.js:194`) | The right sound for this film is almost nothing. Far French fires (`places.js:572`): wired as `hearthlow` at 8 s (`fire_loop` at 0.3). The bell at 19 s is not sourced. Night insects belong here and do not play (see "Places"). |
| `burns`, Carlisle burning | fire, more fire | kit | `fire` 4 s, `hearth` 8 s, `bell` 13 s (`content.js:208`) | `fire` is ignite, crackle, a beam falling. Wired: the second `fire` is now `hearth` (`fire_loop`) to carry it; the yard bed also gets `fire: 0.06` while Carlisle burns. The bell is not sourced. |
| `after`, the yard | wind, a bell | kit | `wind` 4 s, `bell` 12 s (`content.js:223`) | Bell not sourced. |
| `count`, the numbers | wind, a bell | kit | `wind` 10 s, `bell` 30 s (`content.js:238`) | Bell not sourced. The film is a plain list of numbers: quiet is right. |
| `today`, the lookout | wind, a bell | kit | `wind` 3 s, `bell` 14 s (`content.js:253`) | Bell not sourced. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Yard and hill by day | small birds | code-made | `chirp()` | `Q.beds.bird` (`places.js:360`, `594`, `867`, `1077`) drives `chirp()` at `main.js:1060`. The kit has no bird. See Missing. |
| Yard (the night of the house and Carlisle burning), shore (Elliott's night, the night at the cotton tree) | night insects | engine (code-made `cricketBed`) | none | `audioTick` now calls `placeBeds` (`main.js:1053`), which drives the `cricket` channel set at `places.js:594` and `846`. Code-made, not a recording. |
| Shore, the Rio Minho at the breastwork | running water at the river mouth | **kit** | `river_loop` | Wired: `Q.beds.river` on the shore (`places.js:649`, `846`) drives a `bedLoop` in `audioTick` (`main.js:1054`). It is the whole shore's level, not placed at the river. |
| Shore, the French landing: wading ashore from the boats | water, boots in the shallows | **kit** | `splash` | Wired as two `splash` cues in the `wall` film (5 s, 6.6 s). `step_water` has no cue word: left. |
| Yard, cook fire, the works chimney, and the camp fires at the cotton tree and on the hill | a fire crackling | **kit** | `fire_loop` | Wired: `fire` keys in the yard (0.03, 0.06 burning), shore (0.05 at the cotton-tree night) and hill (0.02) beds play the recorded loop through `placeBeds`. A level for the whole place, not placed at the fire. |
| Look: the brick wall (ch. 1) and the loophole (ch. 5) | a shutter creaking and swinging, a bar dropped | **kit** | engine `LOOK_SOUNDS.creak` | The game falls back to the engine's kit `creak` (`main.js:654`); the sheet's "silent" note was out of date. |
| Look: the glass (ch. 2), the cotton tree (ch. 4), the old cannon (ch. 6) | wind on the hill, in the leaves | **kit** | engine `LOOK_SOUNDS.wind` | The game's own entry is removed (`main.js:609`). |
| Look: the estate list (ch. 6) | a page turned | **kit** | engine `LOOK_SOUNDS.paper` | The game's own entry is removed. |
| Chapter 6, the lookout's red flag and the camp | cloth in the wind | engine (wind bed) | `wind_breeze` | `flutter()` moves it. Enough. |
| Chapter 5, the French column on the road, boots | many feet, a drum | MISSING | none | The French march up the road in the `attack` film; only the crowd and drum cues play. A marching column of boots is not in the kit (`step_dirt` plays five single steps). See Missing. |
| Danger steps | none | n/a | none | This game has no `danger` step (`steps.js`). `shout()` and `gunshot()` at `main.js:939-950` are unused leftovers from the Tacky shell. |

## Missing sounds (not in the kit)

- **Birds of a Clarendon morning** (small birds, no gulls): search "tropical birds ambience CC0", 6 s loop. Today `chirp()` is a code-made tone.
- **Night insects and frogs** as a recorded loop: search "crickets night loop CC0", 6 s. The engine's `cricketBed` is code-made and not even switched on (see the table).
- **A cock crowing** (the doc's design says "a cock crowing at the wrong hour", `kemps-hill.md`, "Sound carries it"): search "rooster crow CC0", 2 s. Not in the build.
- **A column marching, many boots on a dirt road**, 5 s loop: search "marching soldiers dirt road CC0", "troops marching footsteps".
- **A military drum, hand-beaten** (a snare or side drum of the period): search "snare roll CC0", "military drum march CC0", 3 s. Only after the owner decides drums are in: `record.md` does not mention them.
- **Cannon from the ships:** the doc's design says "a ship's gun". The kit has `cannon` (3.3 s) and `cannon_hit`, but the game plays none and the record read says nothing about ship's guns being fired at Carlisle Bay on 19 July. Not listed as missing; do not add without a source.

## Stand-ins (the kit has something close, but not the real thing)

- `musket` (cue `shot`, `volley`): the kit's five variants come from the "gunshots" pack by kurt, with a "Black Powder" shot and a "22 Magnum" shot. A 1690s flintlock is neither a .22 nor a modern gun. Check by ear and cut the modern ones. The French carry a long buccaneer gun (the doc); one recording stands in for both guns.
- `crowd` (cue): a recording of a crowd shouting and talking, not a battle's own voices. It will do for 22 s over the retreat in `wall` and for the `attack` film.
- `hoof` and `hoofstep`: a single horse trotting (EZduzziteh), used for a charge and for riders arriving.
- `drum` (cue): synthetic percussion from a drums-and-synths pack, not a hand drum.
- The French landing boats are dugouts (`places.js:752`) and the French ships are a scan of *Le Soleil Royal* plus built frigates (`docs/games/kemps-hill.md`). Any sound played for them would be a stand-in too; none is played.

## Left out on purpose

- Any cry, scream, groan or sound of impact on a person, for the men who fall at the wall and the house, and for the people carried off. Tacky's line shows falling men with no blood; sound carries the weight by what it leaves out (a volley, then wind and quiet).
- Any sound of the 1,300 carried away: the game tells it as a number, a list and an empty place at the fire (`kemps-hill.md`, decision 5). No boats, no crying.
- Ship's guns and cannon fire: no source read says they were fired in this fight.

## Not wired but the kit has it

- The seven `bell` cues (`elliott` 21 s, `fire` 13 s, `ambush` 19 s, `burns` 13 s, `after` 12 s, `count` 30 s, `today` 14 s) have no source: kept (owner, 10 December 2026: keep the existing bell cues). The `drum` cues are kept the same way.
- `step_water` for the wading landing: no cue word; the two `splash` cues stand in.
- A cock crowing (design only, `kemps-hill.md`, "Sound carries it"): the kit now has `rooster`, but no scene shows it, so it is not wired.
- Crowd steps on dirt everywhere: `footKind` is not given (`engine/crowd-steps.js:21`).

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:127`); `begin`, `sad`, `shell`, `lash` and `creak` fall through to code-made sounds.
- [ ] No clip was added to the kit for this game.
- [x] Wired on 10 December 2026: `node tools/build.mjs kemps-hill --dev` built, and the autoplayer ran 6 chapters (120 s each): 0 page errors, and the new kit clips played (see the rows). The autoplayer skips look moments, so the look sounds were not exercised. Not listened to.
- [ ] Not listened to on a phone or a desktop by anyone.
