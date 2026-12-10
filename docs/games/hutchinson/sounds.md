# The Mad Master of Edinburgh Castle, 1773: sound sheet

Written 10 December 2026 from the code (`games/hutchinson/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 49 moments: engine 9, kit 8, code-made 19, NOT WIRED 7, MISSING 1, stand-in 5. Of the 19 code-made, 10 have a fitting kit sound that is not wired.

**Mature 13+ rule for this sheet.** The game shows no killing and no wound (`docs/games/hutchinson.md`). So the only violent sound is one far-off gunshot, and the same kind of shot when a watcher fires beside you in the watched stretch (nobody is hit). Nothing is added for the killing, the hanging or Callendar: those are never shown, so they are never heard.

## Sounds the game needs

Places: **road** (Dr Hutton's pen, chapters 1 and 2), **castle** (Edinburgh Castle, dusk and morning, chapters 3 and 4), **hall** (inside, chapter 5), **hole** (the sinkhole, chapter 5), **town** (Spanish Town, chapter 6).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All five places | your footsteps by ground | engine | `step_sand`, `step_wood`, `step_grass`, `step_stone` | `stepSound(Q.floor)`, `main.js:939`. Road and castle are "sand" (`places.js:134`, `307`), hall "wood" (`688`), hole "grass" (`850`), town "stone" (`1021`). The kit also has `step_dirt`, closer to dry packed road. |
| All five places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`. Always dirt: the game passes no `footKind`. |
| Hall, town | people's footsteps on a wood floor and on stone | NOT WIRED | `step_wood`, `step_stone` | `createAmbient(...)` at `main.js:227` and `228` has no `footKind`. The engine option exists. |
| Chapters 1 to 5 carries (cut grass, peg, cask, pail, stone) | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Castle, the pail from the well | a vessel dipped and set down full | engine | `dip`, `pour`, `plop` | `fillSound` in the carry code (the item is named pail). |
| Road, castle yard | cattle low now and then, hoofs when they walk | engine | `cow`, `hoofstep` | `engine/beasts.js`: 11 cows on the road (`places.js:201`), three in the castle yard (`390` to `392`). |
| Road, castle, town | mules: hoofs and now and then a bray | engine | `hoofstep`, `donkey` | pack mule, cart mule, the jackass, a town mule (`places.js:233`, `235`, `393`, `472`, `1110`). The same hoofs play when a film moves a mule. |
| All five places | wind | engine | `wind_breeze` (recorded layer under the code bed) | `Q.beds.wind` 0.02 to 0.09 through `setG` (`main.js:1103`). |
| Town | the murmur of a square full of people | engine | `crowd_walla` | `Q.beds.crowd` 0.08 (`places.js:1022`). |
| Menus, journal, goals | page, goal ping, tap | engine | `page` plus tones | `uiSound` (`main.js:314`, `523`, `715`). |
| Road, castle by day, hole, town | birds | code-made | none | `chirp()` at random from `audioTick` (`main.js:1103`, `Q.beds.bird`). Three rising sine notes. The kit has only `gull`, no birdsong (see Missing). |
| Castle at dusk and night | a night bird | code-made | none | `audioTick`, two soft sine tones, `Q.beds.owl` (`places.js:308`, `514`). No owl in the kit (see Missing). |
| Hall | the hearth's crackle | code-made | kit has `fire_loop`, not wired | `Q.beds.fire` 0.25 (`places.js:691`) calls `crackle()` at random (`audioTick`). |
| Road | the pen-keeper's cook fire by his hut | NOT WIRED | `fire_loop` | The doc lists a cook fire there; `Q.beds` on the road has no fire (`places.js:135`). A bed is not placed in space, so a quiet loop `at` the hut is the better fit. |
| Castle at dusk and night | crickets | NOT WIRED | engine `cricketBed` (code-made, not a kit clip) | `AU.ch.cricket` exists in every game (`engine/audio.js:37`); the castle beds do not set it. Optional: the watched stretch may be better in near silence. |
| Opening film (road), 0 s | start chime | code-made | cue `begin` | `content.js:119`. Four soft notes from `cue()`. A chime, not an effect. |
| Opening film, 7 s | a dry gust over the grass | kit | cue `wind` (`wind`) | `content.js:119`. |
| Opening film, 17.5 to 26.5 s | the riderless mule's hoofs coming down the dry road | kit | cue `hoof` (`hoof`) | `content.js:119`, four cues. The engine's own `hoofstep` plays too while the mule walks. |
| Towers film, 0 s | start chime | code-made | cue `begin` | `content.js:139`. |
| Towers film, 2 to 11 s | the cart's mule climbing the road at dusk | kit | cue `hoof` (`hoof`) | `content.js:139`, every 3 s. |
| Towers film 2 to 11 s and search film 11 to 15 s | the cart's wheels and rattle | NOT WIRED | `horse_wagon` (cue `wagon`) | The cue exists (`engine/sfx.js:127`, said there to be a stand-in for a mule cart). Neither film uses it. |
| Towers film, 29 s | the shuttered upper window "shut" | stand-in | `ship_creak` (cue `creak`) | `content.js:139`. A ship's timber for a house shutter. The kit has `creak` and `latch`, closer. |
| Search film, 1 s | sad chime | code-made | cue `sad` | `content.js:163`. |
| Search film, 11 to 15 s | the cart taking Callendar away (hoofs only; the covered shape makes no sound) | kit | cue `hoof` (`hoof`) | `content.js:163`. |
| Search film, 23, 26, 30 s | Captain Reid and Hector walking on the road | kit | cue `steps` (`step_dirt`) | `content.js:163`. |
| Search film, 34 s | the east door standing open | stand-in | `ship_creak` (cue `creak`) | `content.js:163`. The kit has `door_open` (cue `door`). |
| Warrant film, 1 s | start chime | code-made | cue `begin` | `content.js:190`. |
| Warrant film, 19.5 s | the upper shutter swings open | NOT WIRED | `creak`, `latch` | The shutter moves in `places.js:478` (`shutter.swing`); no sound is called. |
| Warrant film, 22.5 s | one gunshot, far off | kit | cue `shot` (`musket`, far 0.55) | `content.js:190`, `engine/sfx.js:100`. The only violent sound in the film. Nothing follows it. |
| Warrant film, 22.5 to 23.3 s | a flock of birds going up from the cotton tree | MISSING | none | The caption says "The birds go up from the cotton tree". Nothing plays (see Missing). |
| Warrant film, about 31.5 s | the sick man slips out by the east door | NOT WIRED | `door_open` (cue `door`), `latch` | The door swings in `places.js:585`; no sound. |
| Warrant film, 28.4 s | sad chime | code-made | cue `sad` | `content.js:190`. |
| Morning film (Spanish Town), 1 to 16 s | drum beats as the town waits | kit | cue `drum` (`drum`) | `content.js:209`, five cues. **Not sourced** in `docs/games/hutchinson.md`; the owner should confirm drums belong here. |
| Morning film, 20 s | one bell | kit | cue `bell` (`bell`) | `content.js:209`. **Not sourced** either. The hanging itself is never shown or heard. |
| Morning film, 27 s | sad chime | code-made | cue `sad` | `content.js:209`. |
| Look: dry pond | the stick pushed into cracked mud | code-made | none close | `LOOK_SFX.stick`, `main.js:594`. Three low noise hits. |
| Look: pack mule | a leather flap lifted | code-made | kit has `cloth`, not wired | `LOOK_SFX.flap`, `main.js:595`. |
| Look: the hat in the roots | a hat lifted and hung | code-made | kit has `cloth`, `pickup`, not wired | `LOOK_SFX.hat`, `main.js:596`. |
| Look: drawing water | the windlass creaking, the bucket dripping | stand-in | `ship_creak` (through `shipCreak()`) | `main.js:597`: four ship creaks, then code-made sine drips. The kit has `creak` (wood), `dip`, `bubble`, `plop`, closer. |
| Look: the strayed jackass | its hoofs on the dry yard | code-made | kit has `hoofstep`, `donkey`, not wired | `LOOK_SFX.jackass`, `main.js:601`. The engine's own `hoofstep` also plays when it walks, so the two stack. |
| Look: the strongbox | a lid creaks up, watches clink | stand-in | `ship_creak`, `clink` | `main.js:602`: `shipCreak()` and `clink()` both play kit clips. The kit has `creak` plus `latch` for a lid (`engine/look-sounds.js` already does that). |
| Look: the coats | cloth drawn along a rail | code-made | kit has `cloth`, not wired | `LOOK_SFX.cloth`, `main.js:606`. |
| Look: the loophole | a board taken down and leaned on the wall | code-made | kit has `putdown`, `wood_fall`, not wired | `LOOK_SFX.board`, `main.js:607`. |
| Look: the cot | a tin cup set back on a floor | code-made | kit has `putdown`, `clink`, not wired | `LOOK_SFX.cup`, `main.js:611`. |
| Look: the lantern on the rope | the rope paying out over the lip | stand-in | `ship_creak` (through `shipCreak()`) | `main.js:615`, six creaks over 4 s. A ship's timber for a rope over rock; the kit has no rope clip. |
| Look and carry: the stone dropped down the sinkhole | knocks on rock, fainter each time, then nothing | code-made | kit has `thud`, `step_stone`, no exact fit | `LOOK_SFX.stone`, `main.js:620`. Six noise hits that fade. |
| Look: under the court gallery | a shutter opens, voices you cannot make out | code-made | kit has `crowd_murmur`, not wired | `LOOK_SFX.shutter`, `main.js:621`. Five soft triangle tones stand in for the voices. |
| Watched stretch (steps 31 to 37) | a watcher fires; dust jumps beside you; you run back | code-made | kit has `musket` (`musketShot`), not wired | `gunshot()`, `main.js:996`, three noise hits. The films use the kit shot; this one does not. Nobody is hit. |
| Watched stretch | the watcher's shutter opens | NOT WIRED | `creak` | `Q.danger.show(k)` moves it; no sound. |

## Missing sounds (copied to docs/TODO.md)

- Birdsong of a Jamaican countryside (road, castle by day, town): small, CC0, 6 to 10 s loop or three one-shots. Search: "tropical birds morning", "dove coo", "Caribbean birdsong". The game's `chirp()` is a code-made stand-in.
- A night bird or owl, soft, far (castle at dusk). Search: "owl hoot distant", "night bird tropical", CC0, under 3 s.
- A flock of birds taking off (warrant film, the cotton tree after the shot). Search: "birds flying away", "flock takeoff wings", CC0, 2 s.

## Stand-ins (the kit has something close, but not the real thing)

- `ship_creak` for a window shutter, an east door, a windlass, a strongbox lid and a rope over a rock lip (films and looks above).
- `hoof` and `step_dirt` for a mule with a cart (wheels are not wired).
- `musket` for Hutchinson's gun: no source says what it was; a flintlock musket is close for 1773.
- Five sine tones for the voices under the court gallery.
- The drums and the bell in the Spanish Town film are in the kit, but nothing in the game's own doc says they were there.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first: `director.js:138`, yes; the cue words themselves were read in the code, not heard).
- [ ] No new clip was added to the kit by this sheet.
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Warrant film, 19.5 s (and the watched stretch): shutter opening: `creak`, `latch` (`places.js:478`).
- Warrant film, about 31.5 s: east door opening for the sick man: `door_open`, cue `door` (`places.js:585`).
- Towers and search films: cart wheels: `horse_wagon`, cue `wagon` (`content.js:139`, `163`).
- Hall and town: people's steps on wood and stone: pass `footKind` to `createAmbient` (`main.js:227`, `228`): `step_wood`, `step_stone`.
- Hall hearth: `fire_loop` instead of random `crackle()` (`places.js:691`). Road cook fire: `fire_loop` placed at the hut.
- Watched stretch gunshot: `musketShot` (`musket`) instead of `gunshot()` (`main.js:996`).
- Look sounds that the engine's `LOOK_SOUNDS` (`engine/look-sounds.js`) already does with the kit (this game still has its own copy, as the file's own header says): `lid` (creak plus latch), `cloth`, `wood`, `paper`, `dip`: the strongbox, the coats, the board, the cup, the windlass.
- Gallery look: `crowd_murmur` for the voices.
- Pack-mule flap, hat: `cloth`, `pickup`.
- Optional: crickets at dusk (engine `cricketBed`, code-made, not a kit clip).
