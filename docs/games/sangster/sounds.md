# Sir Donald Sangster: 48 Days: sound sheet

Written 10 December 2026 from the code, not by ear. Format: `docs/games/_sounds-template.md`. Chapter 1 was written first (the Ministry of Finance, Black River in 1933, Gordon House); chapters 2 to 7 are in their own table below.

**Coverage (30 moments), after wiring on 10 December 2026 (built and autoplayed, not listened to):** engine 12, kit 11 (the mace and "hear, hear" now use kit sounds with code fallback), code-made 3, NOT WIRED 1 (the schooner), MISSING 3 (fans, traffic, adding machine; hens and birdsong now come from the kit). Stand-ins: 4 (listed below, already counted in kit or engine). The three code-made rows have no fitting kit sound, except the adding machine, which wants a better recording (see Missing).

Files read: `games/sangster/src/content.js` (FILMS), `steps.js` (LOOKS), `places.js`, `main.js` (`LOOK_SFX`, `audioTick`), `director.js` (the film cue chain) and `sfx.js` (the game's own sounds). A film cue first tries `sfxCue(what)` (kit), then the director's code-made branches, then `SFX[what]` in `games/sangster/src/sfx.js`, then `cue(what)`.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All three films, 0.3 s (`content.js:69,80,91`), and the end card (`main.js:545`) | the soft story chime that opens a film | code-made | cue `begin`, `cue("end")` | `engine/audio.js` `cue()`: a few soft notes. No kit sound, and none is wanted: it is the platform's chime. |
| Ministry: the player walks on the floor | footsteps on a tiled floor | kit | `step_stone` | `places.js:188` now `Q.floor = "stone"`. |
| Ministry and Gordon House: clerks and the Marshal walking near you | their footsteps | engine | `step_stone`, `step_wood` | No change needed: the engine's `crowd-steps.js` now follows the ground the player last walked on (stone in the Ministry, wood in Gordon House), so no `footKind` is passed. |
| Ministry: room tone | a quiet office room | code-made | `room` bed, `main.js:1020` | `Q.beds.room` at 0.06. The engine has no recorded room layer (only crowd, wind and sea have one). |
| Ministry: clerks murmuring far off | a low murmur | engine | `crowd_walla` (bed `crowd` 0.02) | `places.js:190`; `bedLayer` in `engine/audio.js:144`. |
| Ministry: ceiling fans turning (three, `places.js:268-272`) | a soft fan whirr | MISSING | none | search: ceiling fan hum, CC0, loop 5 s. The fans are seen in every shot. |
| Ministry: traffic outside the louvre windows | far motor traffic in Kingston, 1963 | MISSING | none | search: distant city traffic loop, CC0, 1950s or 60s cars if possible. Not drawn in the scene, so low priority. The engine `traffic` bed is code-made and the game does not drive it. |
| Ministry film, 9 s (`content.js:69`) | a desk telephone rings | kit | cue `phone` (`phone`) | A "crank movie ringtone" clip (see Stand-ins). |
| Ministry film, 3 s and 14 s (`content.js:69`) | typewriter keys and the bell | kit | cue `type` (`type_key`, `bell_small`) | `typingKeys(8)` in `engine/sfx.js`. |
| Look: use the adding machine (`steps.js:41`, `main.js:583`) | keys pressed, then the crank pulled round, the wheels clicking | kit (stand-ins) | `SFX.crank()` (`sfx.js`): five `type_key`, nine `latch` clicks speeding up, a `bell_small` ding (11 December 2026, the owner heard nothing from the old code-made noise) | Not a real adding machine: typewriter keys and a latch stand in. The old noise bursts remain as the fallback. The kit has `type_key` and `latch` (close but not right). Listed in Missing. |
| Look: Miss Gayle types (`steps.js`, `places.js` `Q.reveal.typing`) | keys, the bell, the carriage sliding back, one run for each of six lines | kit | `type_key`, `bell_small` via `SFX.typing()` from the reveal's own cue as each line starts | Falls back to code-made if the kit is missing. |
| Carry the speech to the Minister's desk (`steps.js:14`) | lift a folder, set it down | engine | `pickup`, `putdown` | Labels "Pick up the speech", "Put it on the Minister's desk": `engine/action-sound.js`. The kit also has `paper`; a paper folder could use it, optional. |
| Minister's office door, glazed corridor door | a door opening or closing | engine (not needed) | none | `places.js:237,262,603`: not wired to `autoDoor` (10 December 2026): the corridor door is set in a solid wall with nothing built behind it, the Minister's door is already fixed open, and the Black River door is on a closed box. No door moves, so no door sound plays. |
| Black River film, whole scene | crowd of townspeople murmuring | engine | `crowd_walla` (bed `crowd` 0.06) | `places.js:558`. |
| Black River film | a light sea breeze | engine | `wind_breeze` (bed `wind` 0.04) | `places.js:558`. |
| Black River film: the sea behind the shops (`places.js:571`, `createSea`) | gentle surf on the south coast | kit | `sea_loop` (bed `sea` 0.04), cue `wave` at 15 s | `places.js` `Q.beds.sea`; `content.js:80`. |
| Black River film: gulls over the harbour and wharf | a few gull cries | kit | cue `gull` at 4 s and 22 s | `content.js:80`. |
| Black River film: market women selling by the road (`places.js:748`) | market chatter | kit | `crowd_market` (bed `market` 0.08) | `places.js` `Q.beds.market`, played by `bedLoop` in `main.js` `audioTick`. It plays over the whole place, not placed at the stalls. |
| Black River film: the mule by the cart (`places.js:743`) | a mule's call now and then | engine | `donkey` | `engine/beasts.js:89` `CALL.mule`, heard within 25 m of the camera. Hoof falls play only if it walks (`beasts.js:124`); not checked whether it walks. |
| Black River film: a yard dog on the street | a bark now and then | engine | `dog_bark` | `engine/dogs.js:36`, heard within 22 m of the camera. |
| Black River film: hens on the verge | hens clucking | kit | cue `hens` at 8 s | Played while two hens are in the frame, in front of the polling station, soft and a little off (owner, 11 December 2026: "no chicken in this scene.. but hearing chicken noises", "too loud"). |
| Black River film: daytime birdsong in the trees | small birds | kit | `birds_day` (bed `bird` 0.04) | `places.js` `Q.beds.bird`, played by the engine's `placeBeds`. |
| Black River film: the schooner at anchor, the logwood wharf | a ship's timbers creaking, water slapping | NOT WIRED (kit has `ship_creak`) | `ship_creak`, `wave` | It is 46 m out to sea, so a quiet one-shot at most. Low priority. |
| Black River film, 18 s (`content.js:80`): the crowd claps and cheers at the win | clapping and a cheer | kit | cue `cheer` (`applause`) | The director plays `applause` and still falls through to the code-made `SFX.cheer()` under it. Both play. |
| Gordon House: the player walks on the chamber floor | footsteps on wood | engine | `step_wood` | `places.js:357`. |
| Gordon House: members murmuring | a hushed chamber | engine | `crowd_walla` (bed `crowd` 0.04) | `places.js:359`. Room tone is code-made as in the Ministry. |
| Look: the Marshal lays the mace on the Table (`steps.js:48`, `main.js:585`) | silver laid on brackets: a soft metal knock | kit | `clink`, `thud` | `sfx.js` `mace()`, code-made tone kept as the fallback. |
| Budget film, 6 s (`content.js:91`): the Speaker's gavel | two raps on wood | kit | cue `gavel` (`thud`, rate 1.1) | `engine/sfx.js:134`. The kit's `thud` is a slam (see Stand-ins). |
| Budget film, 31 s (`content.js:91`): "hear, hear" and desks knocked | members murmuring approval, knuckles on wood | kit | `crowd` (vol 0.25, rate 0.7), six `thud` knocks | `sfx.js` `hear()`, code-made fallback kept. |
| Menus, journal, quiz Activities, dialogue | clicks and page turns | engine | `page`, UI sounds | `engine/audio.js` `uiSound`. |

## Chapters 2 to 7 (added 10 December 2026, from the code, not by ear)

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Office, Jamaica House (ch 2, 6) | a quiet room, footsteps on boards | engine | `room` bed 0.06, `step_wood` | |
| Film "captain" (ch 2) | typewriter, then the telephone | kit | cues `type`, `phone` | as in chapter 1 |
| Look: the conference papers (ch 2) | paper turned | kit | `page` | |
| School yard (ch 3) | breeze, birds, far murmur | engine and kit | beds `wind`, `bird`, `crowd` | |
| Film "school" (ch 3) | children at play, the school bell, birds | stand-in, kit, kit | cue `children` (`sfx.js`: the kit's `crowd`, raised in pitch), `bell`, `birds` | children at play are MISSING |
| Look: the classroom door (ch 3) | a door opens | kit | `door_open` | |
| Party hall (ch 3, 4, 6) | room tone, a murmuring hall | engine | beds `room`, `crowd` | |
| Films "deputy" and "election" | the crowd, then cheering and clapping | kit | cues `crowd`, `cheer` (`applause`) | |
| Look: the count (ch 6) | the slip turned flat on its pin | kit | `page` | |
| Vale Royal (ch 4, 5) | a quiet house | engine | `room` bed 0.05, `step_wood` | |
| Film "home" (ch 4) | the front door, the staff applaud | kit | cues `door` (`door_open`), `cheer` | |
| Look: his desk (ch 5) | the lamp switched on | kit | `click` | |
| The ward, Montreal (ch 5) | a still room, March wind outside | engine | beds `room`, `wind` | no medical sounds, on purpose |
| Film "news" (ch 6) | a radio between stations | kit | cue `static` (`radio_static`) | |
| Church, the funeral (ch 7) | crowd, wind, birds; the drum, saluting guns far off, the bugle | engine, kit, stand-in | beds; cues `drum`, `gun` (kit `cannon`, softened), `bugle` (kit `last_post`: the opening of the Last Post, a US Marine Corps bugler, public domain) | the gun is a stand-in (a cannon, not a field gun) |
| Look: the gun carriage (ch 7) | a slow drum | kit | `drum` | |
| Today, the veranda | breeze and birds | engine and kit | beds `wind`, `bird` | |
| Look: the $100 note | paper unfolded | kit | `page` | |

## Missing sounds (to be copied to docs/TODO.md by the owner)

- Ceiling fan hum, loop of 5 seconds or more, CC0, for the Ministry.
- Children at play in a school yard, loop of 10 seconds, CC0 (chapter 3). Search "school playground", "children playing".
- Far motor traffic loop, CC0, for the Ministry windows (low priority).
- Better: a hand-cranked adding machine (keys, then the crank ratchet), CC0, 3 seconds, to replace the code-made `SFX.crank()`. Search "mechanical calculator", "adding machine", "cash register crank".

## Stand-ins (the kit has something close, but not the real thing)

- `phone` is a "crank movie ringtone" clip. It reads as an old telephone bell, but it is not known to be a 1960s Jamaican desk set.
- `gavel` cue plays `thud` (a slam on wood), not a real gavel.
- Cheer: `applause` is a clapping crowd in a large hall, standing in for a town crowd cheering outdoors.
- The mule's call is a donkey's (a mule's bray is close).
- The funeral's saluting guns play the kit's `cannon`, softened: a ship's cannon, not a field gun.
- Children at play: the kit's `crowd` murmur, raised in pitch.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [x] Every film's `sounds` list uses cue words and the director calls `sfxCue(what)` first (`director.js:141`). `begin`, `hear` and the like are game cues that fall through to code-made branches.
- [ ] Nothing was added to the kit for this game.
- [x] Wired and autoplayed on 10 December 2026 (chapter 1, 150 s, no page errors; kit clips seen: sea_loop, birds_day, crowd_market, gull, hens, wave, applause, crowd, thud).
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. This sheet comes from reading the code.
- Each film also plays an original score (`FV.syncScore`, `director.js:123`; the `scores/` folder is in `games/sangster/site/`). Music is not part of this sheet.

## Not wired but the kit has it

- Black River: `ship_creak` for the schooner, 46 m out to sea. Left out: too far to be heard, and nothing in the picture moves.
- Ministry: the `paper` clip for carrying the speech folder (optional).

## Found (10 December 2026)

- The Last Post: "Last Post bugle call.ogg" on Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Last_Post_bugle_call.ogg), played by Sgt. Codie Lynn Williams, ceremonial bugler, Marine Barracks Washington, 2012; public domain as a work of the US federal government. The kit keeps its first three phrases (13.6 s), which fit the twelve seconds left in the funeral film after the cue, and the film's director hushes it if the film is skipped (`sfxHush`). The owner asked for it on 10 December 2026.
