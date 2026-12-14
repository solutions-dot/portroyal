# Port Royal 1690: sound sheet

Written 10 December 2026 from the code (`games/port-royal/src/main.js`, `engine/audio.js`, `engine/sfx.js`, `engine/look-sounds.js`, `engine/action-sound.js`) and the kit list (`node tools/audio/sfx-list.mjs`). It follows `docs/games/_sounds-template.md`. **Nobody has listened to any of it.** A row says "kit" or "engine" only where I read the line of code that plays it.

**Coverage:** 46 moments: 11 engine, 25 kit, 9 code-made, 0 NOT WIRED, 0 MISSING, 2 stand-ins (14 December 2026: the walkers' steps and the sinking sand added, not listened to).

How this game makes sound: one `audioTick` (`main.js:887`) sets the sea, surf, wind, room and crowd beds by place, and plays one-shots (gull, ship creak, hammer, tavern clink, hearth crackle, birds) on timers. The sea, wind and crowd beds also get a recorded loop under them from the engine (`setG` on those channels, `bedLayer` in `engine/audio.js`). Footsteps come from `floorKind()` (`main.js:881`). The game has no films, no doors that open (a place change is a cut), no animals and no `createAmbient` people. Violence rule: this game shows none (the earthquake only), so no cries or killing sounds are listed.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Everywhere, walking | footsteps by ground: sand, stone street, wooden pier and tavern floor, grass in the church yard, water when swimming | engine | `step_sand`, `step_stone`, `step_wood`, `step_grass`, `step_water` | `floorKind()` `main.js:881` into `stepSound`, `engine/audio.js:60` |
| Main street and harbour | the sea breathing against the shore | engine | `sea_loop` under a code-made sea bed | `setG(AU.ch.sea)` `main.js:900`; louder toward the shore (`main.js:889`) |
| Main street and harbour | a light wind | engine | `wind_breeze` under a code-made wind bed | `setG(AU.ch.wind)` `main.js:900` |
| Main street, east end, and the warehouse | gulls | kit | `gull` | `gullCry()` `main.js:902`, which plays the kit clip (`engine/audio.js:54`) |
| By the pier | ships' timbers creaking | kit | `ship_creak` | `shipCreak()` `main.js:905`, only for x within 9 m of the shore |
| Main street | a hammer on timber, now and then | kit | `hammer` | `hammer()` `main.js:906` (2 to 4 blows) |
| New street, market (Grace's stall, Jews Street) | market crowd | engine | `crowd_walla` under a code-made crowd bed | `main.js:891` crowd bed when z > 11 |
| New street, market | a marketplace, not just a crowd | engine | low `crowd_walla` under a code-made bed | owner, 10 December 2026: the market street holds only four or five people, so a market-crowd recording would be wrong; the bed is a low murmur (0.1) |
| Main street and new street, the soldier, the constable, Mendes, Peter, Kofi walking | their footsteps on stone and sand | **engine** | `step_sand`, `step_wood` | Wired 14 December 2026: the soldier and the new street's strollers use the shared `walkerSteps` (engine/crowd-steps.js), as Kofi already did. Sand on the land, wood on the wharf; the strollers take the ground you walk on. |
| Go into the tavern, back to the street | a door opening and shutting | kit | `door_open`, `door_close` | `sfx('door_open')` and `door_close` in the two exit actions, `main.js:806`, `807` |
| Warehouse door, arriving and leaving | a door | kit | `door_open`, `door_close` | `beginWare` `main.js:1318`, `leaveWare` `main.js:1323` |
| Tavern (The Turtle) | a room full of low talk | stand-in | `crowd_walla` | the engine crowd bed (0.3, `main.js:891`) is an outdoor walla; the kit also has `crowd_murmur`, which the engine cannot be told to use |
| Tavern, the hearth | a fire crackling | code-made | none (kit has `fire_loop`, `fire`) | `crackle()` `main.js:903`, noise bursts; the kit loops are not played here. Marked in the Not wired list |
| Tavern | a tankard or pewter clink now and then | kit | `clink` | `clink()` `main.js:907` |
| Tavern, "Look at the bottle" | glass clinking as it is lifted | kit | `clink` | look sound `clink`, `main.js:809`, `engine/look-sounds.js:19` (code-made notes `clink()`, which plays the kit clip) |
| Tavern, "Look at the little box" (turtle shell box) | a lid creaking up and a latch | kit | `creak`, `latch` | look sound `lid`, `main.js:809`, `engine/look-sounds.js:11` |
| Tavern, "Look at the plates", "Look at the pipes" | a plate or pipe set down on wood, twice | kit | `putdown` | look sound `wood`, `main.js:809`, `engine/look-sounds.js:17` |
| Tavern, Hannah's stew and the change (3 pieces of eight to count) | coins in a hand | kit | `coins` | `coins` when the stew talk ends, `main.js:808`; the 3-piece desk talk plays it twice, `main.js:792` |
| "Pick up a crate", "Put the crate in the boat" (and any action that starts with a lifting or setting verb) | a short pick-up or put-down | engine | `pickup`, `putdown` | `engine/action-sound.js` reads the button label (`LIFT` and `SET` verbs) |
| Ned's story (1670), pier | waves and a sea bed, ships' creak | engine | `sea_loop`, `wind_breeze` | same beds as the street; the pier is the loudest spot for the sea |
| Ned's story, "Put the crate in the boat" | the crate landing in the boat and the boat dipping | code-made | none (kit has `thud`, `wood_fall`) | `uiSound('tap')` `main.js:2079`, a short noise tick only; the engine adds `putdown` from the label. Marked in the Not wired list |
| Ned's story, "Watch the sword drill" (Tom and Dick, cutlasses) | steel on steel, steps on the sand | kit | `clink`, `step_sand` | `audioTick` plays a clink every 1 to 2 s with sand steps while the two fence, `main.js:915` (`FB.fence`, set at `main.js:1979`) |
| Fort Charles, "Talk to the gunner" | four to five cannon shots, spaced, the sea guns | kit | `cannon` | `boom()` `main.js:1916` calls `cannonShot` at each muzzle; `fireSalute` `main.js:2250` |
| Fort Charles | a cannon's boom if the kit is missing | code-made | none | the fallback inside `boom()` |
| Warehouse | a quiet room, the harbour outside | code-made | none | `room` bed `main.js:891`, made in code; the sea bed (engine) and gulls (kit) are also on |
| Warehouse, "Look at the casks", "the sacks", "the red wood" | goods set down on wood | kit | `putdown` | look sound `wood`, `main.js:791` |
| Warehouse, "Read the letter" | paper unfolding | kit | `paper` | look sound `paper`, `main.js:794`, `engine/look-sounds.js:16` |
| Warehouse, "Sit at the desk": 3 pieces of eight, one clipped coin | coins on a desk; the clipped coin | kit | `coins` | `main.js:792`: coins when the sum is done. No scales sound exists |
| Every new journal page | a page turning and a soft chime | engine | `page` plus code-made tones | `unlock()` `main.js:733` calls `uiSound('page')` |
| Every new goal | a short two-note tick | code-made | none | `uiSound('goal')` `main.js:735` |
| Chapter start, sad moments, the end | a short soft phrase | code-made | none | `cue('begin' / 'sad' / 'end')` `main.js:830`, `1076`, `1255` |
| Earthquake, calm and tremor | a low rumble that grows | code-made | none | `rumble()` `main.js:1046`, gain follows `Q.shake` |
| Earthquake, the shocks | a deep recorded earth rumble under the code-made one | kit | `quake_loop` | `bedLoop('pr-quake', 'quake_loop', ...)` `main.js:1121`; stops at `main.js:1081` and `1099` |
| Earthquake, houses and roofs coming down | a crash of buildings, at most once every 3.2 s | kit | `buildings_fall` | `debrisTick` `main.js:1038` |
| Earthquake, "Swallowed" (the sand turns soft, you sink) | wet sand giving way, a sucking mud sound | **stand-in** | `mud_suck` | Added 14 December 2026: Gold Tape G39-14 "Rubber Plunger" (CC0), played twice as you sink. A plunger's suck, not real mud: replace it if a CC0 mud or quicksand recording turns up. Not yet listened to by a person. |
| Earthquake, the sea rises over the wharf and you swim | splashes, water moving round you | kit | `splash`, `wave` | `toSea()` `main.js:1106` plays `splash` and `wave`; the sea scene repeats `wave` with the boat creak, `main.js:913` |
| Earthquake, floating timber and crates | timber knocking and bobbing | kit | `wood_fall`, `thud` | `audioTick` `main.js:912`, placed at a random floating piece every 3 to 8 s |
| Rescue boat, "Reach for the boat" | the boat's hull creaking and lapping | kit | `creak`, `wave` | `audioTick` `main.js:913`, placed at the boat every 4 to 10 s; still no oar sounds on purpose |
| The camp (days after) | sea and wind on a ruined shore | engine | `sea_loop`, `wind_breeze` | `after` beds `main.js:894` |
| The camp, the fire at the middle of the tents | a camp fire | kit | `fire_loop` | `bedLoop('pr-camp')` `main.js:910`, louder within 14 m of the fire at `FX, FZ` |
| The camp, "Look at the big tent" | sailcloth moving | kit | `cloth` | look sound `cloth`, `main.js:796` |
| The camp, "Look across the water" | small waves on the shore | kit | `wave` | look sound `water`, `main.js:797`, `engine/look-sounds.js:23` |
| Church yard (1739 and today) | a light wind and the sea far off | engine | `wind_breeze`, `sea_loop` | `yard` beds `main.js:895` |
| Church yard | small birds | **kit** and code-made | `birds_day` | a recorded bird loop, low, under `chirp()` every 3 to 9 s (14 December 2026) |
| Church yard, "Read the tombstone" | a chisel scrape on stone | code-made | none | look sound `stone`, `engine/look-sounds.js:34`, one noise burst; the kit has no stone-on-stone sound |
| The End card | silence | engine | none | all beds are set to 0 while "The End" shows (`main.js:897`), on purpose |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do", when the owner agrees)

- ~~Mud or wet sand giving way~~: a stand-in, `mud_suck`, since 14 December 2026 (see Stand-ins).
- ~~Small tropical birdsong~~: the kit's `birds_day` loop plays under the chirps since 14 December 2026.
- **Stone chisel or scraping on a slab** (tombstone look): search "chisel on stone", CC0, 1 s.

## Stand-ins (the kit has something close, but not the real thing)

- Tavern chatter is `crowd_walla`, an outdoor crowd, played under the room. The kit has `crowd_murmur`, which is nearer an indoor room, but the engine picks the recording for the crowd bed itself.
- The cannon is one recorded cannon (OpenGameArt "cannon fire", kit `cannon`). It was not checked against a 17th century gun, and the fort has several guns of different bore. It plays for all of them.
- `ship_creak` and `hammer` are general recordings, not checked for the period.
- The sinking sand is `mud_suck`, a rubber plunger's suck (Gold Tape G39-14), until a CC0 mud or quicksand recording is found.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above. Not applicable: this game has no films run through `filmvoice.js` (its cinematics are `cine.js` camera shots with the game's own sounds).
- [ ] Every new clip added to the kit is CC0 or public domain. Nothing was added to the kit by this sheet.
- [ ] Nobody has heard it yet. Not listened to on a phone or a desktop.

- [ ] Nobody has heard it yet. Built and autoplayed on 10 December 2026 (page errors 0, kit clips seen playing), not listened to on a phone or a desktop.