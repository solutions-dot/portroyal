# Kemp's Hill, 1694: sound sheet

Written on 10 December 2026 from the code (`games/kemps-hill/src/`), the doc (`docs/games/kemps-hill.md`, `HANDOFF.md`, `record.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This game is **Mature 13+** and uses Tacky's line: fighting, falling men and a burning town, no blood, no close view of a body, no child hurt.
So this sheet lists guns, drums, fire and wind and nothing of a person hurt: no cry, groan or scream is played or proposed (see "Left out on purpose").
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/kemps-hill/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 12, kit 10, code-made 6, NOT WIRED 11, MISSING 5, stand-in 4. A row can carry more than one tag, so the counts do not add up to the number of rows.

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
| All doors and shutters | none | engine, not triggered | `door_open`, `door_close`, `latch` | Door sounds only happen when a game calls `swingDoor` (`engine/door.js:100`). This game does not; the house shutters are set shut or open by step (`places.js:435`, `shut()`), with no animation and no sound. |
| Every talk | the voices | engine | recorded voices | 56 character clips and 84 Narrator clips (CLAUDE.md). Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Ten original beds, "soft low drums only where the guns open" (`HANDOFF.md`). |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:122-124`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()` in `engine/audio.js`, code-made, `director.js:168`). A `bell` cue plays the kit `bell`. **No bell is in `record.md`**, and the same bell is cued in seven films (below); the doc's design says "a single bell" for the wall and nothing else. Drums: the doc's design says "drums", `record.md` does not mention any. Military drums of the 1690s are plausible, but they are not sourced here; the kit `drum` is also synthetic percussion (see Stand-ins).

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `elliott`, night, 31 May | waves, a small canoe paddled hard | kit | `wave` 3 s and 15 s (`content.js:111`) | **NOT WIRED (kit has `oar_dip`)** for the paddle strokes: the caption says "paddled hard", but no stroke is heard. Use `oar_dip` only; `oarlock` is wrong for a paddle. |
| `elliott` 21 s | a bell at "Martial law is called" | kit, not sourced | `bell` | Not in the record. Take out, or keep as a plain bell only if a source is found. |
| `sails`, Kemp's Hill, 18 July | wind on the hill, a drum, riders going | kit | `wind` 6 s, `drum` 14 s, `hoof` 22 s (`content.js:127`) | Hoofs at 22 s fit "Beeston sends horse and foot". The drum at 14 s is not sourced. The fleet itself (seventeen ships turning) has no sound, which is right at that distance. |
| `wall`, 19 July | drum, the guard's volleys, the French volleys, a crowd, a drum, riders, a last volley, the sea | kit | `drum` 6 and 27 s; `volley` 12, 15, 19, 31 s; `crowd` 22 s; `hoof` 29 s; `wave` 36 s (`content.js:146`) | Volley is six muskets (`engine/sfx.js:101`). The visual flashes are at 12, 15 and 19 s (the guard, then the French 0.4 s later, `places.js:815-818`) and at **33.6 s** for the militia (`places.js:819`). The cue at 31 s is about 2.6 s early. `hoof` at 29 s plays under the charge of militia on foot ("Run" clips, `places.js:806`): the kit's `steps` cue, or a run of `step_dirt`, would fit better. `crowd` at 22 s is a shouting clip over the retreat, which fits. No cry is played for the men who fall. |
| `fire`, night at the cotton tree | the camp fire catching, then a bell | kit | `fire` 5 s, `bell` 13 s (`content.js:161`) | Here the `fire` cue (ignite, crackle, a beam falling) suits a fire being lit. A steady camp fire after it: **NOT WIRED (kit has `fire_loop`)**. The bell at "Lloyd is chosen" is not sourced. |
| `attack`, the brick house, 22 July | a drum, four volleys, shouting, riders arriving | kit | `drum` 3 s; `volley` 10, 13, 16, 21 s; `crowd` 18 and 27 s; `hoof` 23 s (`content.js:179`) | The visual flashes start at 12.2 s (the house), 13.5 s (the French) and 19 s (`places.js:566-568`). The first volley cue at 10 s is 2.2 s before any flash. Listen and retime. `hoof` 23 s fits "a detachment from the bay comes up". |
| `ambush`, the night | wind in the cane, a long quiet, then a bell | kit | `wind` 4 and 13 s, `bell` 19 s (`content.js:194`) | The right sound for this film is almost nothing. **NOT WIRED (kit has `fire_loop`, very low)** for the far French fires (`places.js:572`, three fires, built and silent). The bell at 19 s is not sourced. Night insects belong here and do not play (see "Places"). |
| `burns`, Carlisle burning | fire, more fire | kit | `fire` 4 and 9 s, `bell` 13 s (`content.js:208`) | `fire` is ignite then crackle then a beam falling, played twice. A burning town far south suits it. **NOT WIRED (kit has `fire_loop`)** to carry it between the two. The bell is not sourced. |
| `after`, the yard | wind, a bell | kit | `wind` 4 s, `bell` 12 s (`content.js:223`) | Bell not sourced. |
| `count`, the numbers | wind, a bell | kit | `wind` 10 s, `bell` 30 s (`content.js:238`) | Bell not sourced. The film is a plain list of numbers: quiet is right. |
| `today`, the lookout | wind, a bell | kit | `wind` 3 s, `bell` 14 s (`content.js:253`) | Bell not sourced. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Yard and hill by day | small birds | code-made | `chirp()` | `Q.beds.bird` (`places.js:360`, `594`, `867`, `1077`) drives `chirp()` at `main.js:1060`. The kit has no bird. See Missing. |
| Yard (the night of the house and Carlisle burning), shore (Elliott's night, the night at the cotton tree) | night insects | **NOT WIRED (engine has `cricketBed`, code-made)** | none | `places.js:594` and `846` set `cricket: 0.14`, but `audioTick` (`main.js:1059`) drives only `sea, surf, wind, crowd, room`, so the cricket channel stays at 0. The doc's design says "wind in cane", the night films have only wind. |
| Shore, the Rio Minho at the breastwork | running water at the river mouth | **NOT WIRED (kit has `stream`, `river_loop`)** | `river_loop` | The river is built; no sound plays for it. The film `wall` has the defenders cross it. |
| Shore, the French landing: wading ashore from the boats | water, boots in the shallows | **NOT WIRED (kit has `step_water`, `splash`)** | `step_water` | Only in the `wall` film (`places.js:789`), and the film cues have no `splash` cue. Optional: one `splash` cue as they land. |
| Yard, cook fire, the works chimney, and the camp fires at the cotton tree and on the hill | a fire crackling | **NOT WIRED (kit has `fire_loop`)** | `fire_loop` | Fires are built (`S.cookFire` at `places.js:489`, `hearthFire` at `572`, `738`, `960`). `Q.beds` has no `fire` key; the code-made `crackle()` at `main.js:1061` never gets a level. |
| Look: the brick wall (ch. 1) and the loophole (ch. 5) | a shutter creaking and swinging, a bar dropped | **NOT WIRED (kit has `creak`, `latch`, `door_close`)** | `creak` | `steps.js:87`, `90` ask for the sound `creak`, but the game's own `LOOK_SFX` (`main.js:609-634`) has no `creak` entry, so these two looks are **silent today**. The engine's look sound `creak` plays the kit `creak` and `latch` (`engine/look-sounds.js:9-14`), but the game's table hides it. |
| Look: the glass (ch. 2), the cotton tree (ch. 4), the old cannon (ch. 6) | wind on the hill, in the leaves | code-made | `LOOK_SFX.wind` (`main.js:619`) | One noise burst. **NOT WIRED (kit has `wind`, `wind_breeze`)**. |
| Look: the estate list (ch. 6) | a page turned | code-made | `LOOK_SFX.paper` (`main.js:620`) | **NOT WIRED (kit has `paper`, `page`)**. |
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

- Looks `wall` and `loophole`: `creak` (and `latch`), because the game's own `LOOK_SFX` (`main.js:609-634`) has no `creak` entry, so both looks are silent. Fix: give them the engine's `lookSound` or add the entry.
- Looks `glass`, `tree`, `cannon`: `wind`, `wind_breeze` instead of `LOOK_SFX.wind`. Look `list`: `paper`, `page` instead of `LOOK_SFX.paper`.
- Night films and night yard: crickets (`cricket` channel not driven by `audioTick`, `main.js:1059`; code-made, not a kit clip).
- Fires (camp, cook, the far French fires in `ambush`, Carlisle burning): `fire_loop`.
- The Rio Minho: `river_loop` or `stream`. The landing in the shallows: `step_water`, `splash`.
- `elliott` canoe: `oar_dip` for the paddle strokes.
- `wall` film: the 31 s volley cue is 2.6 s before the militia's flashes at 33.6 s, and `hoof` at 29 s is under men on foot. Retime the volley; use `steps` or `step_dirt` for the charge.
- The seven `bell` cues (`elliott` 21 s, `fire` 13 s, `ambush` 19 s, `burns` 13 s, `after` 12 s, `count` 30 s, `today` 14 s) have no source. The kit plays them; taking them out is the owner's call.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:127`); `begin`, `sad`, `shell`, `lash` and `creak` fall through to code-made sounds.
- [ ] No clip was added to the kit for this game.
- [ ] Not listened to on a phone or a desktop by anyone.
