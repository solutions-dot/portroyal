# Marcus Garvey: sound sheet

Written 9 December 2026 from the code in `games/garvey/src/` (nobody has listened to it). Format: `docs/games/_sounds-template.md`. Game doc: `docs/games/garvey.md`.

**Coverage (44 rows, counted by the first source named in each row; updated 10 December 2026 after wiring):** engine 21, kit (wired by the game itself) 13 (two are stand-ins: press, type), code-made 8, NOT WIRED 1 (dockers' crates), MISSING 2, none needed 2. Still not wired: the chapter title bell (engine).

Since 10 December 2026 `games/garvey/src/main.js` calls `sfx` for the press, type, applause, bells, whistles, the record needle, steam and the street and dock ambience. It still has no film list (the game has eight chapters of walk-and-talk and look scenes, no film director). It uses the engine's code-made sounds from `engine/audio.js` (`SOUNDSCAPE` at `main.js:908`) and a code-made `pressThump`. Many of those engine functions play a kit clip first (for example `gullCry` plays `gull`, `shipCreak` plays `ship_creak`, `uiSound('page')` plays `page`); where I name them as engine below, I read the function in `engine/audio.js`.

Rule for this game (`docs/games/garvey.md`): real people never speak with invented words except in the saved recreated voice; no violence is shown. So no crowd roar of anger, and Garvey's voice is the spoken line itself, not a sound effect.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All chapters, walking | footsteps by ground: wood in the shop, hall, press room, dock, deck, Liberty Hall and office; stone in the Harlem street; grass in National Heroes Park | engine | `step_wood`, `step_stone`, `step_grass` | `FOOT` `main.js:911`, `stepSound(FOOT[place])` at `main.js:1922`; `stepSound` plays the kit step (`engine/audio.js:61`) |
| All chapters, other people walking near you | soft steps from people walking within 11 m | engine | `step_wood`, `step_stone` (`engine/crowd-steps.js`) | Only people moved by `engine/ambient.js`. The hall neighbours who walk to the benches in chapter 2 are walked by the game (`life.hold`), so not verified |
| All chapters, pick-up of things | none in this game | none needed | none | No carry or pick-up action in Garvey; its tasks are menus and close-ups |
| Ch 1 print shop, 1908, the room | a quiet shop, a low hum, a few voices | engine | `crowd_walla` layer | `SOUNDSCAPE.shop` `main.js:908`: `room 0.28, crowd 0.04`; `room` is a code-made bed; the `crowd` bed has a recorded layer |
| Ch 1 and ch 4, the press thumps | a hand press working, a slow thump | kit (stand-in) | `press_machine` | `pressThump` in `main.js` plays it first (0.5 volume), the code-made thumps are the fallback. Every 6 to 12 s it plays a 6 s clip, so it is near continuous; the clip may be a rotary press, not a 1908 hand press |
| Ch 1, set the type | each letter dropped into the stick | kit (stand-in) | `clink` | `main.js` letter handler plays `clink` at rate 1.4 with the tap. Metal type is still MISSING; `clink` is the closest |
| Ch 1, press the notice, 3 pages unlock | the press comes down, then a page turns | kit | `press_machine`, `page` | the press button calls `pressThump` (kit press); the unlock still plays the kit `page` |
| Ch 2 meeting hall, 1914 | a murmur of a hall filling | engine | `crowd_walla` layer | `SOUNDSCAPE.hall` `room 0.22, crowd 0.05` |
| Ch 2, the hall doors swing open for the neighbours | a latch, a creak, a soft thud | engine | `latch`, `creak`, `door_close` (via `doorSound`) | `swingDoor` `main.js:1927`; `engine/door.js:103-106` calls `doorSound` which plays `door_open` and `door_close` |
| Ch 2, print the poster | the press and a page | kit | `press_machine` | the press button calls `pressThump` |
| Ch 2, Garvey speaks to the hall; listeners nod and clap | a few people clapping at the end | kit | `applause` | `showLine` plays it at 0.45 when the line that unlocks `unia` shows, right after his short speech |
| Ch 3 Harlem street, 1916 | far traffic, wind, a few people | engine | `crowd_walla`, `wind_breeze` layers | `SOUNDSCAPE.street` `crowd 0.12, wind 0.05, traffic 0.08` (the traffic bed is code-made noise) |
| Ch 3, now and then | a far car, a horn, a dog, a streetcar, a wagon | code-made and kit | `trolley`, `horse_wagon`, `dog_bark` | `SOUNDSCAPE.street.once` in `main.js`: 15 per cent `trolley`, 15 per cent `horse_wagon` (both far, quiet), else the code-made car and horn or the kit dog. Not shown in the picture: far ambience only |
| Ch 3, Garvey speaks from the stepladder box | his voice, in the recreated voice | engine | story voice, not a kit sound | spoken lines play through `engine/storyvoice.js` and `NARR` |
| Ch 4 press room, 1918 | a press working, rustle of paper | kit (stand-in) | `press_machine` | `SOUNDSCAPE.press.once` is `pressThump`; the prop press does not move |
| Ch 4, lay out the front page | pieces set into their boxes | kit (stand-in) | `clink`, `paper` | `dropPiece` plays `clink` for the title, headline and price, `paper` for the picture |
| Ch 4, "weeks later", the pressman and the sailor | the press working again | code-made | `pressThump` | same as above |
| Ch 5 the dock, New York 1919 | water on piles, a harbour wind, gulls, a ship's timbers | engine | `sea_loop` layer, `wind_breeze` layer, `gull`, `ship_creak` | `SOUNDSCAPE.dock`: `sea 0.2, surf 0.05, wind 0.07, crowd 0.04, once: gullCry or shipCreak` (`main.js:910`). `gullCry` and `shipCreak` play the kit `gull` and `ship_creak` first |
| Ch 5, harbour ships (a packet steamer, the Shady Side, the Kanawha) | a far steam whistle now and then | kit | `whistle_steam` | `SOUNDSCAPE.dock.once`: 25 per cent a far, quiet whistle from the right |
| Ch 5, docker at the barrels and sacks, cranes | a crate set down, a rope creak | NOT WIRED | kit has `thud`, `creak` | left: the dockers' `PickUp` clips come from the engine's ambient system and no hook exists to play a sound on them; an engine matter |
| Ch 5, go up the gangway | steps on a wooden gangway, the sea under | engine | `step_wood` | `boardShip` `main.js:1385`; the footsteps follow `FOOT.deck: 'wood'` |
| Ch 5 deck of the Yarmouth | water under a hull, wind, ship timbers | engine | `sea_loop`, `wind_breeze`, `gull`, `ship_creak` | `SOUNDSCAPE.deck` `main.js:910` |
| Ch 5, turn the ship's wheel | the wheel turning, a rope or timber creak | engine | `ship_creak` (via `shipCreak`) | `main.js:1396` |
| Ch 5, ring the ship's bell | a ship's bell struck twice | kit | `bell` | the bell action plays `bell` twice (0.55 s apart); the code-made tones are the fallback |
| Ch 5, pull the whistle cord | a steam whistle | kit | `whistle_steam` | the whistle action; code-made fallback kept |
| Ch 5, look at the hull | small waves slapping the hull | engine | `wave` | `DECK_LOOK.hull` `sound: 'water'` `main.js:1378`; `LOOK_SOUNDS.water` plays `wave` (`engine/look-sounds.js:22`) |
| Ch 5, look at the engine room | timbers creak, steam puffs | engine, kit | `creak`, `steam_hiss` | `DECK_LOOK.engine`: the creak is the engine's, `steam_hiss` plays when the puff shows (`reveal`) |
| Ch 5, look at the worn deck | wood under a hand | engine | `putdown` | `sound: 'wood'`, `LOOK_SOUNDS.wood` plays `putdown` twice |
| Ch 6 Liberty Hall, 1920 | a big hall filling with people, voices | engine | `crowd_walla` layer | `SOUNDSCAPE.liberty`: `room 0.22, crowd 0.12` |
| Ch 6, read the Declaration (look) | a page turned | engine | `paper` | `closeUp(... sound: 'paper')` `main.js:1487`; `LOOK_SOUNDS.paper` plays `paper` twice |
| Ch 6, colour the banner | colour tap by tap | code-made | none | `uiSound('tap')` `main.js:1481`; no kit sound fits a banner |
| Ch 6, a band, cheers or a parade in the hall | a crowd cheering, a band | MISSING | none | The hall is set up as the convention but no band or cheer is built or heard; see "Missing" |
| Ch 7 the office, 1925 | quiet room | none needed | none | the typewriter on the desk is a prop and nobody types, so no typing is played (a sound for something not shown). `type_key` stays unwired |
| Ch 7, the gramophone record (his 1921 record) | a needle landing, the hiss of a record, his recreated voice | kit and engine | `needle_drop`; the game's own `score-record.mp3` bed | `showLine` plays `needle_drop` as the record line starts; the bed gives the hiss. `vinyl_crackle` left out, the bed has the hiss |
| Ch 7, sort news cards | cards moved on a desk | kit | `paper` | the card answer handler plays `paper` with the tap |
| Ch 7, read the letter (look) | a letter unfolded | engine | `paper` | `sound: 'paper'` `main.js:1606` |
| Ch 7, write back | pen on paper | MISSING | none | no pen sound in the kit; see "Missing" |
| Ch 8 National Heroes Park, today | wind in the trees, far city traffic, a bird | engine | `wind_breeze`, `crowd_walla` layers | `SOUNDSCAPE.park`: `wind 0.06, crowd 0.03, traffic 0.03, once: chirp`. `chirp` is code-made; the kit has no songbird |
| Ch 8, the timeline board (look) | wood under a hand | engine | `putdown` | `sound: 'wood'` `main.js:1691` |
| Ch 8, the shrine and the flag of today's Jamaica | a flag in a breeze, a hush | engine | wind bed | The flag in the park blows (`engine/cloth-wind.js`, rule 22) but cloth makes no sound in the kit; only the wind bed covers it |
| Every chapter title | a hand bell | code-made | kit has `bell`, `bell_small`, NOT WIRED | `chapterChime('open')` `main.js:759` (a code-made hand bell, one function for every game) |
| Journal page unlocked | a page turned | engine | `page` | `uiSound('page')` `main.js:677` plays the kit `page` |
| Goals, taps, dialogue | UI sounds | engine | `uiSound` | `main.js:717, 814, 826, 829` |
| The End | a closing phrase | code-made | none | `cue('end')` `main.js:1693`, four notes, music not an effect |

## Missing sounds (copy to docs/TODO.md under "Sound still to do")

- **Metal type being set in a stick** (small steel letters clicking), CC0, 1 s: no kit sound is close enough. `clink` is a stand-in only.
- **A pen scratching on paper**, 3 s, CC0 (ch 7 write-back, and any letter writing).
- **A band or a hall of people cheering**, brass band or drum and cheering for the 1920 Liberty Hall convention. Use only if the owner wants a parade built; today the hall is not shown full.
- **A diesel-less 1919 harbour: tug and small steamer whistles**, CC0, 3 s (the kit has `whistle_steam`, which may cover it; listen first).
- **A cylinder flatbed press**: if `press_machine` sounds like a rotary factory rather than a 1918 flatbed, search for a hand or flatbed printing press, CC0, 6 s loop.

## Stand-ins (the kit has something close, but not the real thing)

- In use: `press_machine` for the press (may be a rotary press), `clink` for metal type, `trolley` and `horse_wagon` for the street (not shown). Not used: `clink` for metal type, `press_machine` for the 1918 press (check it is not a rotary), `horse_wagon` and `trolley` for a 1916 Harlem street.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: not applicable, Garvey has no film director and no `sfxCue` call.
- [ ] Every new clip added to the kit is CC0 or public domain, has its author and page in `tools/audio/sfx-kit.json`: nothing was added.
- [x] Wired 10 December 2026: built (`--dev`) and autoplayed chapters 1, 2, 5 and 7, `errors: 0`; kit clips seen: press_machine, clink, page, applause, door sounds. Bell, whistle, needle, steam and street ambience were not reached by the autoplayer.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Ch 5, dockers lifting crates and rope work: kit `thud`, `creak` (needs a sound hook on the ambient `PickUp` clip: engine).
- Ch 7, the typewriter on the desk: kit `type_key` (nobody types, so left).
- Ch 7, the gramophone: `vinyl_crackle` (the game's own record bed has the hiss).
- Chapter titles: kit `bell_small` in `chapterChime` (`engine/audio.js:242`), an engine matter shared by every game.
