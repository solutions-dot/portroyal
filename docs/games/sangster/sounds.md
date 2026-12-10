# Sir Donald Sangster: 48 Days: sound sheet

Written 10 December 2026 from the code, not by ear. Format: `docs/games/_sounds-template.md`. Chapter 1 is the only chapter built (three places: the Ministry of Finance, Black River in 1933, Gordon House).

**Coverage (30 moments):** engine 10 (one of them, the doors, needs no sound), kit 5, code-made 3, NOT WIRED 8, MISSING 4. Stand-ins: 4 (listed below, already counted in kit or engine). The three code-made rows have no fitting kit sound, except the adding machine, which wants a better recording (see Missing).

Files read: `games/sangster/src/content.js` (FILMS), `steps.js` (LOOKS), `places.js`, `main.js` (`LOOK_SFX`, `audioTick`), `director.js` (the film cue chain) and `sfx.js` (the game's own sounds). A film cue first tries `sfxCue(what)` (kit), then the director's code-made branches, then `SFX[what]` in `games/sangster/src/sfx.js`, then `cue(what)`.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All three films, 0.3 s (`content.js:69,80,91`), and the end card (`main.js:545`) | the soft story chime that opens a film | code-made | cue `begin`, `cue("end")` | `engine/audio.js` `cue()`: a few soft notes. No kit sound, and none is wanted: it is the platform's chime. |
| Ministry: the player walks on the floor | footsteps on a tiled floor | NOT WIRED (kit has `step_stone`) | `step_stone` | `places.js:188` sets `Q.floor = "tile"`. `stepSound` (`engine/audio.js:59`) only maps sand, grass, wood, stone, water, dirt, gravel, so "tile" falls through to the code-made step. Fix: `Q.floor = "stone"`. |
| Ministry and Gordon House: clerks and the Marshal walking near you | their footsteps | NOT WIRED (kit has `step_stone`, `step_wood`) | `step_stone`, `step_wood` | `engine/crowd-steps.js` plays them, but `createAmbient` (`main.js:218,219`) passes no `footKind`, so every indoor step is `step_dirt`. Pass `footKind` per place. |
| Ministry: room tone | a quiet office room | code-made | `room` bed, `main.js:1020` | `Q.beds.room` at 0.06. The engine has no recorded room layer (only crowd, wind and sea have one). |
| Ministry: clerks murmuring far off | a low murmur | engine | `crowd_walla` (bed `crowd` 0.02) | `places.js:190`; `bedLayer` in `engine/audio.js:144`. |
| Ministry: ceiling fans turning (three, `places.js:268-272`) | a soft fan whirr | MISSING | none | search: ceiling fan hum, CC0, loop 5 s. The fans are seen in every shot. |
| Ministry: traffic outside the louvre windows | far motor traffic in Kingston, 1963 | MISSING | none | search: distant city traffic loop, CC0, 1950s or 60s cars if possible. Not drawn in the scene, so low priority. The engine `traffic` bed is code-made and the game does not drive it. |
| Ministry film, 9 s (`content.js:69`) | a desk telephone rings | kit | cue `phone` (`phone`) | A "crank movie ringtone" clip (see Stand-ins). |
| Ministry film, 3 s and 14 s (`content.js:69`) | typewriter keys and the bell | kit | cue `type` (`type_key`, `bell_small`) | `typingKeys(8)` in `engine/sfx.js`. |
| Look: use the adding machine (`steps.js:41`, `main.js:583`) | keys pressed, then the crank pulled round, the wheels clicking | code-made | `SFX.crank()` (`sfx.js`) | Noise bursts only. The kit has `type_key` and `latch` (close but not right). Listed in Missing. |
| Look: Miss Gayle types (`steps.js:44`, `main.js:584`) | keys, the bell, the carriage sliding back | kit | `type_key`, `bell_small` via `typingKeys(12)` | Falls back to code-made if the kit is missing. |
| Carry the speech to the Minister's desk (`steps.js:14`) | lift a folder, set it down | engine | `pickup`, `putdown` | Labels "Pick up the speech", "Put it on the Minister's desk": `engine/action-sound.js`. The kit also has `paper`; a paper folder could use it, optional. |
| Minister's office door, glazed corridor door | a door opening or closing | engine (not needed) | none | `places.js:237,262`: `makeDoor` models are fixed, the player never opens them, so no door sound plays and none is needed. |
| Black River film, whole scene | crowd of townspeople murmuring | engine | `crowd_walla` (bed `crowd` 0.06) | `places.js:558`. |
| Black River film | a light sea breeze | engine | `wind_breeze` (bed `wind` 0.04) | `places.js:558`. |
| Black River film: the sea behind the shops (`places.js:571`, `createSea`) | gentle surf on the south coast | NOT WIRED (kit has `sea_loop`, `wave`) | `sea_loop` (bed `sea`), cue `wave` | `Q.beds` has no `sea`. Add `sea: 0.04` and the engine plays `sea_loop` under it. |
| Black River film: gulls over the harbour and wharf | a few gull cries | NOT WIRED (kit has `gull`) | `gull` (cue `gull`) | Add `[x, "gull"]` to `FILMS.blackriver.sounds`. |
| Black River film: market women selling by the road (`places.js:748`) | market chatter | NOT WIRED (kit has `crowd_market`) | `crowd_market` | Run it with `bedLoop("market", "crowd_market", 0.1)` for this place only. |
| Black River film: the mule by the cart (`places.js:743`) | a mule's call now and then | engine | `donkey` | `engine/beasts.js:89` `CALL.mule`, heard within 25 m of the camera. Hoof falls play only if it walks (`beasts.js:124`); not checked whether it walks. |
| Black River film: a yard dog on the street | a bark now and then | engine | `dog_bark` | `engine/dogs.js:36`, heard within 22 m of the camera. |
| Black River film: hens on the verge | hens clucking | MISSING | none | search: hen clucking, chickens, CC0, 3 s. The kit has no bird or hen at all. |
| Black River film: daytime birdsong in the trees | small birds | MISSING | none | search: tropical daytime birdsong loop, CC0. `Q.beds.bird` would play a code-made `chirp()`, but the place does not set it and the code-made chirp is not recommended. |
| Black River film: the schooner at anchor, the logwood wharf | a ship's timbers creaking, water slapping | NOT WIRED (kit has `ship_creak`) | `ship_creak`, `wave` | It is 46 m out to sea, so a quiet one-shot at most. Low priority. |
| Black River film, 18 s (`content.js:80`): the crowd claps and cheers at the win | clapping and a cheer | kit | cue `cheer` (`applause`) | The director plays `applause` and still falls through to the code-made `SFX.cheer()` under it. Both play. |
| Gordon House: the player walks on the chamber floor | footsteps on wood | engine | `step_wood` | `places.js:357`. |
| Gordon House: members murmuring | a hushed chamber | engine | `crowd_walla` (bed `crowd` 0.04) | `places.js:359`. Room tone is code-made as in the Ministry. |
| Look: the Marshal lays the mace on the Table (`steps.js:48`, `main.js:585`) | silver laid on brackets: a soft metal knock | NOT WIRED (kit has `clink`, `thud`) | `clink`, `thud` | Now `SFX.mace()`: one sine tone and a noise burst. `clink` plus a soft `thud` would be real. |
| Budget film, 6 s (`content.js:91`): the Speaker's gavel | two raps on wood | kit | cue `gavel` (`thud`, rate 1.1) | `engine/sfx.js:134`. The kit's `thud` is a slam (see Stand-ins). |
| Budget film, 31 s (`content.js:91`): "hear, hear" and desks knocked | members murmuring approval, knuckles on wood | NOT WIRED (kit has `crowd`, `thud`) | `crowd`, `thud` | Now `SFX.hear()`: noise bursts. `crowd` is a shouting crowd, so it needs a low `vol` and a lower `rate`; the knocks could be `thud`. |
| Menus, journal, quiz Activities, dialogue | clicks and page turns | engine | `page`, UI sounds | `engine/audio.js` `uiSound`. |

## Missing sounds (to be copied to docs/TODO.md by the owner)

- Ceiling fan hum, loop of 5 seconds or more, CC0, for the Ministry.
- Hens clucking, 3 seconds, CC0, for Black River.
- Daytime tropical birdsong loop, CC0, for Black River.
- Far motor traffic loop, CC0, for the Ministry windows (low priority).
- Better: a hand-cranked adding machine (keys, then the crank ratchet), CC0, 3 seconds, to replace the code-made `SFX.crank()`. Search "mechanical calculator", "adding machine", "cash register crank".

## Stand-ins (the kit has something close, but not the real thing)

- `phone` is a "crank movie ringtone" clip. It reads as an old telephone bell, but it is not known to be a 1960s Jamaican desk set.
- `gavel` cue plays `thud` (a slam on wood), not a real gavel.
- Cheer: `applause` is a clapping crowd in a large hall, standing in for a town crowd cheering outdoors.
- The mule's call is a donkey's (a mule's bray is close).

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses cue words and the director calls `sfxCue(what)` first (`director.js:141`). `begin`, `hear` and the like are game cues that fall through to code-made branches.
- [ ] Nothing was added to the kit for this game.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. This sheet comes from reading the code.
- Each film also plays an original score (`FV.syncScore`, `director.js:123`; the `scores/` folder is in `games/sangster/site/`). Music is not part of this sheet.

## Not wired but the kit has it

- Ministry floor: `Q.floor = "tile"` (`places.js:188`) makes the player's steps code-made. Use `step_stone` by setting the floor to "stone".
- Ministry and Gordon House, people's footsteps: pass `footKind` to `createAmbient` (`main.js:218,219`) so clerks use `step_stone` and `step_wood`, not `step_dirt`.
- Black River: `sea_loop` through `Q.beds.sea` (`places.js:558`) and cue `wave`.
- Black River: `gull` in `FILMS.blackriver.sounds`.
- Black River: `crowd_market` under the market women.
- Black River: `ship_creak` for the schooner (low priority).
- Mace look (`main.js:585`): `clink` and `thud` in place of the code-made knock.
- Budget film "hear, hear" (`content.js:91`): `crowd` (low, slowed) and `thud` for the desk knocks.
