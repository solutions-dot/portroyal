# The Golden Table: sound sheet

Written on 10 December 2026 from the code (`games/golden-table/src/`), the doc (`docs/games/golden-table.md`, `HANDOFF.md`, `script.md`, `docs/games/folklore.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This is a **Mature 13+ Folklore** story ("Bodies, no wounds"): the guard's death and the pull on the Rio Cobre are never shown, so no sound of a person hurt is played or proposed.
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/golden-table/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 14, kit 7, code-made 6, NOT WIRED 14, MISSING 6, stand-in 4. A row can carry more than one tag, so the counts do not add up to the number of rows.

## Sounds the game needs

Source words: **engine** (plays with no game code), **kit** (a film `sounds` list or a call names a kit sound or cue), **code-made** (the game plays a synthesised sound), **NOT WIRED (kit has `x`)**, **MISSING**, **stand-in**.

### What the engine plays by itself here

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| River pool (sand), farm, hole and bank (grass), library (wood) | the player's feet | engine | `step_sand`, `step_grass`, `step_wood` | `Q.floor` at `places.js:259`, `505`, `579`, `709`, `933`; `stepSound(Q.floor)` at `main.js:846`. |
| Every place, other people walking near you | soft steps from the nearest three walkers | engine | `step_dirt` (default) | `engine/crowd-steps.js`; no game gives `footKind`, so the library librarian steps on dirt, not boards. |
| Ch. 2 yoke, ch. 3 lantern, ch. 5 book | lift and set down | engine | `pickup`, `putdown` | Labels "Pick up the yoke", "Take the lantern", "Take the old book" (`steps.js:63-65`) through the carry code. |
| Farm, the yard dog | a bark now and then when you are within 22 m | engine | `dog_bark` | `yardDog` (`places.js:549`) uses `engine/dogs.js:36`. |
| Farm, the pair of oxen in the pen | a low now and then | engine | `cow` (rate 0.72 for bulls) | `bull()` from `engine/beasts.js`; the call plays every 25 to 85 s while the camera is within 25 m (`engine/beasts.js:125`). |
| Bank (the tale), 24 oxen | calls, hoof falls as they are dragged back | engine | `cow`, `hoofstep` | Twenty-four bulls each call on their own timer. This could be a chorus. **Listen first**: if it is too much, the beasts need a per-scene quiet switch in the engine (rule 10). |
| River pool, farm, hole, bank | a breeze | engine | `wind_breeze` under the code-made wind bed | `Q.beds.wind` 0.03 to 0.05 (`places.js:260`, `506`, `580`, `710`). `audioTick` drives it (`main.js:1011-1015`). |
| River pool and bank | "the sea" at a river | engine, **wrong sound** | `sea_loop` under the code-made sea bed | `Q.beds.sea = 0.03` at `places.js:260` and `710`. The sea bed plays the recorded waves loop (`engine/audio.js:144`) at about 0.45 times the level, so a gorge pool inland has a quiet surf under it. It is the nearest bed, not the right one. **NOT WIRED (kit has `river_loop`, `stream`)**. |
| Library | the room tone | code-made | brown noise at 0.06 | `Q.beds.room` (`places.js:935`). |
| Journal, goals, card taps | page turn, chimes, taps | engine | `page` and code-made tones | `uiSound` calls in `main.js` and `ui.js`. |
| All doors | none | engine, not triggered | `door_open`, `door_close` | Door sounds only happen when a game calls `swingDoor` (`engine/door.js:100`). This game does not; the cottage and shed doors never open. |
| Every talk | the voices | engine | recorded voices | 150 files in `site/voices/`. Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Four original beds (`golden-table.md`, "Music"). |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:137`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()`, code-made, `director.js:161`). The director is the Pirates one: `creak` is `shipCreak()` and `gull` is `gullCry()` (both play the kit first).

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `noon`, the pool, "The river slows. The birds stop." | a gull at 6 s, then a bell at 18 s | kit, **wrong cue** | `gull` 6 s; `bell` 18 s (`content.js:127`) | The caption at 6 s says the birds stop, and the cue plays a **gull** there. A gull is also wrong for an inland gorge pool on the Rio Cobre. Better: no bird at all at 6 s (let the bird bed `chirp()` stop) and **NOT WIRED (kit has `river_loop`, `stream`)** for the still pool. The bell at 18 s ("A table of gold? Or only the sun?") is a made-up chime for the glint, not a sound from the tale (Beckwith has none). Owner's call. |
| `hole`, the Lucea tale | the table sinking into the water, a bell, a page | kit | `splash` 13 s; `bell` 20 s; `page` 25 s (`content.js:138`) | `splash` fits "They sank it in the water". `bell` at 20 s is at "A man was left to guard it. His ghost keeps watch still": a ghost's chime, not a source. `page` plays `uiSound('page')` (the journal chime). A rope lowering a table from a tripod of poles: **NOT WIRED (kit has `creak`, `ship_creak`)** for the rope and poles; an optional `splash` is already there. The guard's death is not shown, and nothing is heard of it. |
| `rise`, the Rio Cobre tale | the chain made ready, the noon bell, the table rising, then sinking | kit | `iron` 12.5 s; `bell` 19 and 24 s; `splash` 33 s; `gull` 37 s (`content.js:149`) | `iron` is the kit `clink`: good for "A chain with iron hooks". The visual timeline is: chain tightens at 12.5 to 15 s, noon at 19 to 23 s, table up at 24 to 27.5 s, sinks at 33 to 36.5 s, oxen dragged back at 33 to 37 s (`places.js:859-870`), so the cues line up. Two bells (19, 24 s) are a design choice, not a source. `gull` at 37 s ("The river is calm") is wrong for an inland river (see `noon`). **NOT WIRED (kit has `clink`, `hoofstep`, `cow`)** for the chain running out and the oxen dragged back at 33 to 37 s: the pull has no sound of its own. |
| `end`, noon again | a gull, a bell | kit | `gull` 6 s; `bell` 12 s (`content.js:160`) | Same fault as `noon`: the caption "The river slows" with a gull cue. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| River pool and farm and bank, by day | small birds | code-made | `chirp()` | `Q.beds.bird` 0.12 to 0.16 (`places.js:260`, `506`, `710`) drives `chirp()` at `main.js:1016`. The kit has no bird. See Missing. |
| River pool, the water itself (a gorge pool, a washing rock, the boat drawn up) | a quiet running river, small ripples | **NOT WIRED (kit has `river_loop`, `stream`)** | `river_loop` | Nothing plays for the water except the sea layer (above). |
| River pool and bank, the still noon | a held silence: beds duck to nearly nothing as noon comes | MISSING (a mix move, not a clip) | none | The story is "the river goes still". No code drops the beds at noon (`places.js` `noonK` only changes light and rings). A bed switch in the scene's own tick could do it with the existing `Q.beds`. |
| Farm, the five hens | clucks | MISSING | none | `hen()` from `engine/animals.js` has no sound. The kit has no hen. See Missing. |
| Farm, the cart, the pen gate, the trough | wood and iron | NOT WIRED (kit has `gate`, `creak`) | `gate` | Only if something moves. Nothing swings. |
| Hole, Miss Pearl's fire | a fire crackling | code-made | `crackle()` | `Q.beds.fire = 0.06` (`places.js:580`) drives `crackle()` at `main.js:1017`. **NOT WIRED (kit has `fire_loop`, `fire`)**: the recorded fire. |
| Hole at night: night birds and frogs | an owl, then quiet | code-made | two sine tones | `Q.beds.owl = 0.2` (`places.js:580`; `main.js:1018-1021`). No crickets and no frogs: the cricket channel is never set here at all (the scene sets no `cricket` bed). The kit has no insects. See Missing. |
| Hole, the lantern, the fireflies, the bubbles rising in the blue water | a few bubbles | **NOT WIRED (kit has `bubble`, `plop`)** | `bubble` | The look `hole` (`steps.js:73`) asks for the sound `river`, and the game's own `LOOK_SFX` has no `river` entry, so the look is silent. The bubbles (`table.js` `motes`) are visual only. |
| Look: the still pool (ch. 1), the flat rock (ch. 1), the blue hole (ch. 3), the water before noon (ch. 4), the river after (ch. 4) | water, still then rippling | **silent today** | none | `steps.js:69-70`, `73`, `75-76` ask for the sound `river`; `LOOK_SFX` (`main.js:592-599`) has `bell, glass, line, paper, flags, canvas` only. **NOT WIRED (kit has `river_loop`, `stream`, `splash`, `plop`)**. The engine's own look sound `river` (`engine/look-sounds.js:41`, "Golden Table") does exactly this; the game does not call it. |
| Look: the yoke (ch. 2) | a heavy bar of wood lifted and turned | **silent today** | none | `steps.js:71` asks for `wood`; no entry in `LOOK_SFX`. **NOT WIRED (kit has `putdown`, `thud`, `wood_fall`)**; the engine's `wood` look sound (`look-sounds.js:18`) uses `putdown`. |
| Look: the chain and hooks (ch. 2) | a chain swung, iron on iron | **silent today** | none | `steps.js:72` asks for `iron`; no entry. **NOT WIRED (kit has `clink`, `metal_slam`)**. The engine has no `iron` look name, only `clink`. |
| Look: count the oxen (ch. 4) | oxen lowing, a chain | **silent today** | none | `steps.js:74` asks for `oxen`; no entry. **NOT WIRED (kit has `cow`, `clink`, `hoofstep`)**: the engine's `oxen` look sound (`look-sounds.js:42`) is exactly that. |
| Look: the page, the map, the cutting (ch. 5) | a page turned, paper | code-made | `LOOK_SFX.paper` (`main.js:596`) | Three noise taps. **NOT WIRED (kit has `paper`, `page`, `bookopen`)**. The map's four pins popping on: **NOT WIRED (kit has `plop`)**, optional. |
| Library, the turning ceiling fan | a slow fan hum and click | MISSING | none | The fan is built and turns (`places.js`, library). See Missing. |
| Library, the librarian and the room | a hush, a chair, a page | engine (room bed) | `page` | Room tone 0.06 only. |
| Danger or shout | none | n/a | none | No danger step. `gunshot()` at `main.js:903` is a left-over from the shell. |

## Missing sounds (not in the kit)

- **A river pool and a stream over rocks**, quiet, 6 s loop: the kit has `river_loop` and `stream`, so this is only missing if they sound wrong by ear. Otherwise "NOT WIRED".
- **Hens clucking and scratching** (the farm yard), 3 s: search "chicken clucking CC0", "hens ambience CC0".
- **A cock crowing** (a farm near Spanish Town, a morning): search "rooster crow CC0". Not asked for by the doc; only if the farm wants it.
- **Tree frogs and night insects**, 6 s loop, for the blue hole at night: search "frogs and crickets night loop CC0". Today only an owl (two code-made tones).
- **A ceiling fan turning** in a library, 4 s loop: search "ceiling fan loop CC0".
- **Tropical daytime birds**, 6 s loop: search "tropical birds ambience CC0". Replaces the code-made `chirp()`.

## Stand-ins (the kit has something close, but not the real thing)

- `sea_loop` under the pool and the bank: waves, used where the story needs a river (see the table).
- `bell` (the noon and ghost chimes): a plain bell recording used for a magical chime. A tale has no source for it.
- `cow` for the oxen: a single moo from a "sci fi aliens and cows pack"; both bulls and cows are played from it at different pitch.
- `crowd_walla`, `crowd` and `drum` are not used here.

## Left out on purpose

- The guard's death (the Lucea tale) and the oxen dragging the men: not shown, so not heard. The film shows the oxen dragged back toward the water; the men are out of frame. Only creaking, clink and the oxen's own sounds are proposed, never a cry.
- A voice for the river maid ("vanish when seen", Beckwith's informants): no words and no sound are in the source. The game gives her none.
- Drums and songs: no real tune is played (`folklore.md`, rule 7).

## Not wired but the kit has it

- Five looks are **silent today** because the game's own `LOOK_SFX` (`main.js:592-599`) has no entry for the names the looks ask for: `river` (the pool, the flat rock, the blue hole, the water before noon, the river after), `wood` (the yoke), `iron` (the chain), `oxen` (counting). Kit has `river_loop`, `stream`, `splash`, `plop`, `putdown`, `thud`, `clink`, `metal_slam`, `cow`, `hoofstep`. The engine's `lookSound` (`engine/look-sounds.js`) already has `river`, `wood` and `oxen`; Garvey, Helsinki, Independence and Mr Brown use it and this game does not.
- `noon` and `end` films: the gull cue at 6 s (and `rise` at 37 s): replace with nothing, or the river.
- The pool, the farm and the bank: `river_loop` or `stream`, instead of the sea layer.
- The hole's fire: `fire_loop` instead of the code-made `crackle()`; the bubbles: `bubble`.
- The rise film, 33 to 37 s: `clink`, `hoofstep`, `cow` for the chain running out and the oxen dragged back.
- The look paper (page, map, cutting): `paper`, `page`, `bookopen`.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:140`).
- [ ] No clip was added to the kit for this game.
- [ ] Not listened to on a phone or a desktop by anyone.
