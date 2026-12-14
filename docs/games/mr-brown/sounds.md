# Mr Brown, 1970: sound sheet

Format: `docs/games/_sounds-template.md`. Written 9 December 2026 by reading the code (`games/mr-brown/src/content.js`, `main.js`, `lane.js`, `parade.js`, `yard.js`) and the kit lists (`node tools/audio/sfx-list.mjs`, `--cues`). Nobody has listened to any of this. This is a Mature 13+ Folklore story (`docs/games/folklore.md`): fear is allowed up to the "Bodies, no wounds" line, so the sheet lists no sounds of anyone hurt.

**Coverage (24 moments in the table):** engine 4, kit 4, code-made 5 (one is the game's own original radio riff), NOT WIRED 0, stand-in 3, MISSING 1. Two more missing sounds (rolling wheels, a far rumble) sit inside rows counted above and are in the Missing list; 2 rows are left out on purpose and not counted.

What the game does today, in short:

- **No film has a `sounds: [[time, "cue"]]` list and nothing calls `sfxCue`.** The twelve looks and films each name one look sound (`sound:` in `content.js`), played through `engine/look-sounds.js` (`main.js:234`). Several of them are still code-made noise or tones, though the kit has a recording.
- Each place has its own bed (`BEDS_BY`, `main.js:669`: the yard, the lane and Parade differ), with random far-off one-shots (`main.js:675`).
- The game's own `riff()` (`main.js:427`) is an original reggae-style bass and chop for the shop radio, deliberately not the real song (the record is not used: rights, `docs/games/mr-brown.md`). It connects straight to `AU.ctx.destination`, not to the audio master, so the sound button stops it only because `riff` checks `AU.on` first, and the voice ducking and master level do not touch it.

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, walking | footsteps | engine | `step_sand` | `main.js:694` always `stepSound('sand')`. See the ground row. |
| Yard, lane and Parade, background | yard: wind and a far hum of traffic. Lane: wind, traffic, a few voices. Parade: heavy traffic, a crowd, a little wind. Crickets at dusk | engine | `wind_breeze`, `crowd_walla` | `BEDS_BY` in `main.js:669`; the engine adds the recorded loops under the crowd and wind beds. The traffic and cricket beds are code-made noise (the kit has neither). |
| The lane and Parade, a dog nearby | a yard dog barks | engine | `dog_bark` | `engine/dogs.js:36`; the lane dog (`lane.js:123`) and the Parade dog (`parade.js:163`). |
| Journal page, new goal, buttons, the quiz cards | soft chime and tap | engine | `page` | `uiSound`, `ui.js`. |
| By day, now and then | a far dog barking | kit | `dog_bark` | `dogFar` in `main.js:676`, in the lane and on Parade. |
| By day, now and then | birds | code-made | none | `chirp` in `main.js:676`. The kit has `gull` only. See Missing. |
| On Parade, now and then | a car going by down the road | code-made | none | `carFar` in `main.js:676`, a filtered noise pass. The kit has no car. |
| Anywhere, now and then | a car horn far off | code-made | none | `hornFar`, two square-wave beeps. The kit's `horn` is a foghorn. |
| Dusk, lane and Parade, now and then | a shop radio playing far down the road, muffled | code-made | none | `riff(true)` in `main.js:675`: the game's own original riff, low and filtered. Not the real song: do not replace it with the recording. |
| Every place, walking on different ground | dirt in the school yard, stone or tarmac on the road | **kit** | `step_dirt`, `step_stone` | Wired 10 December 2026: `FLOOR` (`main.js:686`), earth in the school yard, road stone in the lane and on Parade. |
| Chapter 1, school yard, children at play | a school break: children's voices at a distance | MISSING | none | The yard has four children playing (`main.js:101` to `104`). No kit sound is for children. Search below. The shared crowd bed is not children. |
| Chapter 1, look at the John Crow on the fence | a bird on a fence | silent on purpose | none | Wired: `content.js` crow `sound: null`. Earlier it was `cloth`, a rustle of cloth. Turkey vultures have almost no voice (they hiss and grunt), so silence is more true than any cry, and no bird call should be added. A soft wing shuffle would be right if one is found. |
| Chapter 1, the school bell and "something low and heavy is rumbling" (film) | a school bell, then a far low rumble | **kit** | `bell_small` | Wired: look sound `schoolbell`, three rings. A school hand bell is `bell_small`. The rumble after it is the kit's `thunder`, far and low (a **stand-in**, 14 December 2026): a real far rumble of something heavy on the road would be better. |
| Chapter 2, look at the washing line | sheets lifting in a breeze | kit | `cloth` | `content.js:232`. The kit's `wind` could sit under it. |
| Chapter 2, the Ripple film | doors along the lane swinging open, a bicycle bell | **kit** | `door_open` x8, `bike_bell` x2 | Wired: look sound `doorsopen` (`main.js:231`). Was `doors`. The lines say the doors "swing open" and the kit plays `door_close`. The kit has `door_open` (3 variants) if the picture is meant to show them opening. |
| Chapter 3, the Surge, the crowd runs along the road | many feet running, a crowd surging, then a sudden hush | stand-in | `step_dirt` x5, `crowd` | Wired: look sound `surge` (`main.js:231`) adds a shouting crowd clip to the five steps. Still a stand-in for a whole crowd running. The crowd bed rises to 0.4 (`surging`, `main.js:672`) which is the engine bed (kit `crowd_walla` under it), so there is a swell. "Everything goes quiet" at the end of the film is not wired: the bed stays up until the film ends. |
| Chapter 3, the crowd's tale in tale-light, the coffin on three wheels with no one guiding it | wheels rolling on the road, a low rumble, a wind | **kit** | `wind` | The engine `wind` look sound plays the kit clip now (10 December 2026). The rolling of the wheels has no sound: see Missing. |
| Chapter 3, the tale, a crow takes off his hat and says "Excuse me" | a hat, cloth | (not a sound the kit needs) | none | Told in lines and voices. Not counted. |
| Chapter 3, look at the shoe in the road | a single shoe lying in the road | silent on purpose | none | Wired: `content.js` shoe `sound: null`. Silence under the bed would be fine; the `cloth` rustle is a leftover. |
| Chapter 4, look at the wheel marks in the dust | a quiet road, a little wind | **kit** | `wind` | Engine `wind` is the kit clip now. |
| Chapter 4, dusk, the crows settle on a roof | a quiet road at dusk, crickets, a distant radio | **kit** | `wind` | `content.js:222` `sound: 'wind'`: code-made. The crickets and the far radio come from the bed and the one-shots above. The crows are silent on purpose. |
| Chapter 5, read the paper | newspaper handled | kit | `paper` x2 | `content.js:214`. |
| Chapter 5, "the day begins", John Crows turn overhead | wind, a school day starting | **kit** | `wind` | `content.js:216` `sound: 'wind'`: code-made. The crows are silent. |
| Chapter 6, listen to the shop radio | a radio crackles, a bass line walks in, a drum | code-made | none | `content.js:218` `sound: 'riff'`: the game's own original riff (`main.js:427`). The look's line says "a shop radio crackles". |
| Chapter 6, listen to the shop radio | radio crackle under the riff | **kit** | `radio_static` | Wired: look sound `riff` now plays kit `radio_static` first, then the game's own riff. The far radio at dusk now crackles too, far and low (14 December 2026). |
| Chapter 3, the crowd, panic, a boy's foot run over, a woman who fainted | cries, a fall | (left out on purpose) | none | The tale shows these as lines and a cut away. A cry or a thud would be invented and the Mature 13+ line is "no wounds". Not counted. |

## Missing sounds (copied to docs/TODO.md by the owner or the main session, not by this sheet)

- **Children playing in a school yard at a distance**: search "kids playground distance", "children playing outside", CC0, a 6 s loop. Used on the yard bed (chapters 1 and 5).
- **Wheels rolling on a hard road, a wooden cart with no horse**: search "wooden cart wheels road", "wheelbarrow rolling", CC0, a 4 s loop. For the coffin's three wheels in the tale. Take care it is not a motor. The kit's `horse_wagon` has hooves; `trolley` is a rail car.
- **A low rumble far off**: search "distant rumble low", CC0, 3 s. For the bell film ("something low and heavy is rumbling"). The kit's `quake_loop` and `thunder` are the wrong things.
- (Optional) **Tropical birds by day**, a 6 s loop, replacing the code-made `chirp`. Shared with Independence 1962's sheet.

## Stand-ins (the kit has something close, but not the real thing)

- The John Crow look and the shoe look: `cloth` rustle for nothing (best left silent).
- The Surge: five `step_dirt` steps stand in for a running crowd.
- Radio crackle (if added): `vinyl_crackle` is a record's crackle, not a radio's.
- The crowd bed: `crowd_walla` is an outdoor crowd of unknown origin; it is the crowd of Parade as well as the lane's few voices.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: **no**. The films have no `sounds` list and no director calling `sfxCue`; they use the look-sound names in `content.js`.
- [ ] Every new clip added to the kit is CC0 or public domain: nothing was added.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. The handoff (`docs/games/mr-brown/HANDOFF.md`) says the far radio has not been heard by a person.

## Wired on 10 December 2026 (autoplayed, not listened to)

- Look sounds in `OWN` (`main.js:231`): `riff` (adds `radio_static`), `schoolbell`, `doorsopen`, `surge`. The John Crow and shoe looks are silent now.
- Footsteps by ground (`FLOOR`, `main.js:686`).
- Autoplayer: chapters 1, 3 and 6, `errors: 0`. The autoplayer skips look animations, so these look sounds were not seen playing (kit clips seen: `wind_breeze`, `crowd_walla`, `dog_bark`).
- Left: children in the yard and wheels rolling (MISSING). The far rumble now has a stand-in (far thunder) and the far radio at dusk its crackle (14 December 2026).

## Not wired but the kit has it

- **For the engine**: `riff()` bypasses the audio master (`main.js` connects to `c.destination`), so voice ducking and the master level do not apply to it.
