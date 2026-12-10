# Easter Monday, 1760: Tacky's War: sound sheet

Written on 10 December 2026 from the code (`games/tacky/src/`), the doc (`docs/games/tacky.md`, `looks.md`, `script.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This game is **Mature 13+**: its line is "no blood", and the sheet lists no sound of a killing or of suffering (see "Left out on purpose").
The sheet says a sound is covered only where the code or the cue that plays it was read. Line numbers are in `games/tacky/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 14, kit 11 (film cue lists), code-made 8, NOT WIRED 9, MISSING 5, stand-in 4. A row can carry more than one tag, so the counts do not add up to the number of rows.

## Sounds the game needs

Source words: **engine** (plays with no game code), **kit** (a film `sounds` list or a call names a kit sound or cue), **code-made** (the game plays a synthesised sound), **NOT WIRED (kit has `x`)**, **MISSING**, **stand-in**.

### What the engine plays by itself here

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, walking | the player's feet on dust and grass | engine | `step_sand` | `Q.floor = "sand"` in all four places (`places.js:272`, `653`, `842`, `1090`), played by `stepSound(Q.floor)` at `main.js:876`. The yard is swept earth and the Port Maria yard is grass and dust, so `step_dirt` or `step_grass` would fit better in places; one floor per place only. |
| Every place, other people walking near you | soft steps from the nearest three walkers | engine | `step_dirt` (default) | `engine/crowd-steps.js`. No game gives `footKind`, so everyone steps on dirt, also on the 2026 park path at Port Maria. |
| Ch. 1 and 2, bread, water jar, gourd, basket | lift and set down | engine | `pickup`, `putdown` | Labels in `steps.js:80-84` ("Take Yaa's bread", "Lift Mama's basket", "Set the basket by the old man") go through `createCarry` and `engine/action-sound.js`. |
| Ch. 1 jar, gourd; ch. 4 pail | a dip and a glug lifted from water, a slosh set down | engine | `dip`, `bubble`, `pour` (via `fillSound`) | `engine/sfx.js:139`: the item names `jar`, `gourd`, `pail` match its water-vessel list. Not heard by anyone. |
| Frontier, the cattle on the east pasture (4 cows) | a low now and then, hoofs if they walk | engine | `cow`, `hoofstep` | `places.js:609-615` uses `engine/beasts.js`, which calls the cow every 25 to 85 s while the camera is within 25 m. |
| Frontier, the mule by the cart at the works | a bray now and then | engine | `donkey` | `places.js:618` (`mule()` is the engine mule). |
| Frontier, Bayly's rider and the glade riders | hoof falls as the horse walks | engine | `hoofstep` | `places.js:400-405`, only within 25 m of the camera. The horse has no call in the engine. |
| Frontier, Hills, Port Maria, Kingston | a steady breeze | engine | `wind_breeze` under the code-made wind bed | `Q.beds.wind` (`places.js:273`, `654`, `843`, `1091`); `audioTick` calls `setG` on the wind channel (`main.js:1056`), and `setG` starts the recorded layer. |
| Port Maria, 1760 and 2026 | the sea against the bluff | engine | `sea_loop` under the code-made sea bed | `Q.beds.sea = 0.12` (`places.js:843`, `953`). |
| Port Maria yard, Kingston Parade, Spring Path | a low crowd murmur under the scene | engine | `crowd_walla` | `Q.beds.crowd` 0.02 to 0.04 (`places.js:843`, `953`, `1091`). Quiet: the Parade crowd "stand round it, quietly". |
| Title, journal, goals, card taps | page turn, soft chimes, taps | engine | `page` and code-made tones | `uiSound` calls at `main.js:320`, `536`, `659`; `ui.js:105`. |
| All doors | none | engine, not triggered | `door_open`, `door_close` | Doors only sound when a game calls `swingDoor` (`engine/door.js:100`). No game here does, and these doors never open, so there is nothing to hear. Not a gap. |
| All five chapters, the talk scenes | the people's voices | engine | recorded voices | 134 Cartesia clips (`docs/games/tacky.md`, "Voices"). Not a sound effect. |

### Films (the `sounds` lists in `content.js`)

Every film also starts with a `begin` chime and the valley film ends on a `sad` chime. These are code-made notes from `cue()` in `engine/audio.js` (`director.js:168`), not a sound of the place. A `shot` cue is a musket from the kit; the kit musket clips include a "22 Magnum" recording, so listen for a modern gun (see Stand-ins).

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `week`, Frontier, Holy Week | the boiling house and the cook fire, then a gust | kit | `fire` at 6 s, `wind` at 12 s (`content.js:114`) | The `fire` cue is `ignite` + `fire` + `wood_fall` ("something taking light and burning down", `engine/sfx.js:121`). That is a wrong picture for a furnace that has burned all day. **NOT WIRED (kit has `fire_loop`)**: a steady hearth. |
| `torches`, Easter Monday night | people walking the cane track, quietly | kit | `steps` at 4, 8, 12 s (`content.js:128`) | Five `step_dirt` each time. Good. No drums, no shell: they are in no source (`looks.md`, "Sounds and words"). |
| `night`, the march and the fort | feet on the road, one far shot, then quiet and wind | kit | `steps` 5, 9, 13 s; `shot` 22.5 s; `wind` 29 s (`content.js:144`) | The shot is `musketShot` at far 0.55. The guard's death is not heard, only the shot, as the caption says. |
| `glade`, Tuesday morning | a crowd at the fires, riders, shots from far off, a ragged volley, then wind | kit | `crowd` 4 s; `fire` 9 s; `hoof` 15 s; `shot` 21 and 22.5 s; `volley` 23.6 s; `wind` 27 s (`content.js:160`) | Volley is six muskets, far 0.15 (`engine/sfx.js:101`). `crowd` is a shouting clip (see Stand-ins). `fire` here is the same burning-down cue: campfires would suit `fire_loop` better. No cries, no screams: the people "go back into the wood". |
| `run`, the hills | wind, a few steps | kit | `wind` 3 s, `steps` 9 s (`content.js:174`) | |
| `valley`, 14 April | wind, feet on stones, one shot far off, the long quiet | kit | `wind` 3 s, `steps` 10 s, `shot` 29 s, `crowd` 30 s, `wind` 40 s, `sad` 42 s (`content.js:194`) | The camera turns away at the shot. `crowd` right after it is the shouting clip: it may sound like a cheer. Listen first. |
| `valley`, the stream far below | running water in the stream | **NOT WIRED (kit has `stream`, `river_loop`)** | none | The stream is built in the hills (`places.js:660-668`) and no sound plays for it in the film or in play. |
| `yard`, Port Maria after | waves on the bay, the yard murmur | kit | `wave` 4 and 16 s, `crowd` 10 s (`content.js:209`) | The ship waiting in the bay is a stand-in schooner (`places.js`, port, "the ship in the bay"). It has no sound of its own and the film does not ask for one. |
| `parade`, Kingston, 10 May | wind over the open square, a low murmur of onlookers | kit | `wind` 4 and 24 s, `crowd` 15 s (`content.js:225`) | The caption says they stand "quietly". The `crowd` cue is a shouting clip. **NOT WIRED (kit has `crowd_murmur`)**: the quiet loop, which only plays as a bed. Cages hanging in the wind: `clink` / `creak` from the kit could be tried softly (**NOT WIRED**, kit has `creak`, `clink`), but only if the owner wants it. |
| `spring`, Kingston, June | a crowd, a fire lit, the fire burning at distance | kit | `crowd` 8 and 29 s, `fire` 21 s (`content.js:242`) | A distant burning, light and shadows only (owner's line). `fire` is ignite then crackle then a falling beam, and no more. No cry is played and none should be. |
| `spring`, the bell at 28 s | a church bell | kit, **not sourced** | `bell` 28 s (`content.js:242`) | `looks.md` says "The Easter bell; a bell at Spring Path: **not in a source**. Keep only as a plain bell of the town church if a source for the hour is found", status X. The film still plays it. Recommend taking the cue out. |
| `today`, Port Maria 2026 | the sea, a bell | kit | `wave` 3 s, `bell` 13 s (`content.js:257`) | No source says a bell rings at the monument on 8 April. Recommend taking the cue out or replacing it with `wave`. |
| Every film | a very low rumble under the film | code-made | brown noise at 0.014 | `director.js:122-124`. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Ten scores in `site/scores/`. Original, not heard by the owner. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Frontier, day: birds | birds in the cane and trees | code-made | `chirp()` | `Q.beds.bird` at `places.js:273`, called at `main.js:1057`. The kit has no bird. See Missing. |
| Frontier, dusk, night and dawn: insects | crickets and night insects | **NOT WIRED (engine has `cricketBed`, code-made)** | none | `places.js:545` sets `cricket: 0.16` at night and `0.06` at dusk and dawn, but `audioTick` (`main.js:1056`) only drives `sea, surf, wind, crowd, room`, so the `cricket` channel is never turned up. The night scenes have wind and nothing else. The script promises "wind, insects and far dogs". |
| Frontier at night: far dogs | a dog barking far off | **NOT WIRED (kit has `dog_bark`)** | `dog_bark` | `docs/games/tacky/script.md:199` promises far dogs. `dogFar()` in `engine/audio.js:218` plays the kit's `dog_bark` softly and far; no game code calls it. Dogs on an estate in 1760 are plausible but no source for these scenes names one: ask the owner. |
| Frontier, Yaa's cook fire and the furnace mouths in the boiling house | fire crackle | **NOT WIRED (kit has `fire_loop`)** | `fire_loop` | The fires are built (`S.cookFire`, `places.js:290`; the furnace mouths in `boilingHouse`), but `Q.beds` has no `fire` key. The code-made `crackle()` would play for `B.fire` (`main.js:1058`) but nothing sets it. |
| Look: the boiling house (ch. 1, "Look into the boiling house") | pans bubbling, the furnace, steam | code-made | `LOOK_SFX.boil` (`main.js:613`) | Six random noise taps. **NOT WIRED (kit has `bubble`, `fire_loop`, `steam_hiss`)**. |
| Look: the basket (ch. 2, "Lift the cloth") | a linen cloth drawn back | code-made | `LOOK_SFX.cloth` (`main.js:614`) | **NOT WIRED (kit has `cloth`)**. The engine's own look sound uses the kit `cloth` (`engine/look-sounds.js:16`), but the game's own table hides it. |
| Look: the rider (ch. 3, "Watch the track") | a horse going fast on the cane track | code-made | `LOOK_SFX.hoof` (`main.js:615`) | Eight noise taps. **NOT WIRED (kit has `hoofstep`, `hoof`)**. The engine horse may also play `hoofstep` while it walks past, so the two may overlap: listen. |
| Look: the hanged shape across the field (ch. 4) | wind in dry grass and feathers | code-made | `LOOK_SFX.wind` (`main.js:616`) | **NOT WIRED (kit has `wind`, `wind_breeze`)**. Nothing else: no cry, no sound of the man (owner's line). |
| Look: the Act, the plaque (ch. 6) | a sheet of paper, a page turned | code-made | `LOOK_SFX.paper` (`main.js:617`) | **NOT WIRED (kit has `paper`, `page`)**. |
| Danger stretch: the lantern (ch. 3) and the scout on the ridge (ch. 5) | a man's rough shout when you are seen | code-made | `shout()` (`main.js:936`) | Three tones and a noise burst, the same as Morant Bay. Both dangers set `shout: true`, so the `gunshot()` at `main.js:942` never plays here. See Missing. |
| Hills, the militia patrol far below | boots on stones | engine | `step_dirt` | Crowd steps only within 11 m of the player, so the patrol far below is silent. That is right for the distance. |
| Hills, the stream in its valley | running water | **NOT WIRED (kit has `stream`, `river_loop`)** | `river_loop` | As in the valley film row above. |
| Port Maria 1760, the clerk with the book | a pen, a page | **NOT WIRED (kit has `page`, `paper`)** | `page` | `acts: [[14, "clerk", "Talk1"]]` only moves the clerk (`content.js:209`). `LOOK_SFX.pen` exists (`main.js:626`) but no look uses it. Optional. |
| Port Maria, the drawn-up canoe and the ship in the bay | water lapping, a hull creaking | engine (sea bed) | `sea_loop` | No sound of their own. Optional: `ship_creak` once or twice for the schooner. |
| Port Maria 2026, the flag on the monument pole | cloth in the wind | engine (wind bed) | `wind_breeze` | `flutter()` moves it; the wind bed is the sound. Enough. |
| Walking through the cane (cane track, ch. 2 and 3) | dry leaves brushing | MISSING | none | See Missing. |

## Missing sounds (not in the kit; copied to docs/TODO.md only if the owner asks, this sheet does not edit it)

- **Birds of a St Mary morning** (a few small birds, no gulls): search "tropical birds ambience CC0" or "dawn chorus CC0", 6 s loop, small. Today `chirp()` is a code-made tone.
- **Night insects and tree frogs** as a recorded loop: search "crickets night loop CC0", 6 s. The engine's `cricketBed` is code-made and is not even switched on here (see the table).
- **A man's shout across open ground**, 1 s, rough, no words: search "shout far male CC0" or "man yelling distance". Replaces `shout()`.
- **Dry cane leaves brushing** as the player or a line of people pass: search "dry grass rustle CC0", "cornfield rustle", 2 s.
- **A crowd that is quiet and uneasy** as a one-shot cue (the Parade and Spring Path): the kit has the loop `crowd_murmur` but no cue word plays it. Not a search, a kit change: add a cue word. (Listed here so it is not lost.)
- **Optional, owner's call:** the "Koromantyn yell of war" that Bayly heard at daybreak (the 14 April letter, via Brown p. 133; `looks.md` marks it **S**). The game does not play it. It is a war cry, not a killing or a hurt person, so it is allowed by the line, but it would need a recording of many voices that is not a cheer. Do not use the kit `applause` or a cheer.

## Stand-ins (the kit has something close, but not the real thing)

- `musket` (cue `shot`, `volley`): the kit's five variants come from the "gunshots" pack by kurt, with a "Black Powder" shot and a "22 Magnum" shot. A flintlock musket of 1760 is not a .22. Listen on a phone and see which variants are modern; cut those.
- `crowd` (cue): a recording of a crowd shouting and talking (StarNinjas), not a quiet, afraid crowd. Fits the glade and the yard; does not fit the Parade ("quietly") or the shot in the valley.
- `hoof` and `hoofstep`: a horse trotting (EZduzziteh). The riders in the glade and on the cane track are walking or galloping; a trot is close but not the same.
- `drum` (not used in this game): the kit drum is synthetic percussion, not a hand drum. Only a note: the drum and shell are cut from this game because no source has them.
- The ship in the bay is a later schooner (`looks.md`); anything played for it would be a stand-in too.

## Left out on purpose

- The sentinel's death, the fighting at the fort and at the estates, the burning at Spring Path (heard only as fire), the men in the cages, the hanged old man and Tacky's death: no cry, groan, scream or blow is played or proposed (the game's line, "no blood", and CLAUDE.md rule 8 of the brief). Sound carries weight by what it leaves out: a shot, wind, a quiet.
- Drums, a conch shell, a night march with torches: in no source read (`looks.md`).
- Chains and iron (a halter, the iron cages): the `iron` / `clink` cue exists but is not used here, and no source says the cages rang. Do not add it unless the owner asks.

## Not wired but the kit has it

- Frontier at night: `dog_bark` through `dogFar()`, and the crickets (`cricket` channel is code-made, not in `audioTick`, `main.js:1056`). The script promised both.
- Boiling house and cook fire: `fire_loop` (a `fire` bed or `sfxLoop`) and, for the look, `bubble` and `steam_hiss` instead of `LOOK_SFX.boil` (`main.js:613`).
- `fire` cue at `week` 6 s and `glade` 9 s: `fire_loop`, not the burning-down cue.
- Look sounds `cloth`, `paper`, `hoof`, `wind`: the game's own `LOOK_SFX` (`main.js:606-632`) hides the engine's kit-backed `LOOK_SOUNDS` (`engine/look-sounds.js`). Kit has `cloth`, `paper`, `page`, `hoofstep`, `hoof`, `wind`, `wind_breeze`.
- The stream in the hills and in the valley film: `stream` or `river_loop`.
- The Parade and Spring Path crowd: `crowd_murmur` instead of the shouting `crowd` clip.
- `spring` bell at 28 s and `today` bell at 13 s are the other way round: the kit plays them but no source supports them. Take out (owner's call).

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses cue words the director sends to `sfxCue(what)` first (`director.js:127`). `begin`, `sad`, `shell`, `lash`, `creak` fall through to code-made sounds.
- [ ] No clip was added to the kit for this game.
- [ ] Not listened to on a phone or a desktop by anyone.
