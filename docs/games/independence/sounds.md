# Independence, 1962: sound sheet

Format: `docs/games/_sounds-template.md`. Written 9 December 2026 by reading the code (`games/independence/src/content.js`, `main.js`, `street.js`, `town.js`, `yard.js`, `stadium.js`, `school.js`, `anthem.js`) and the kit lists (`node tools/audio/sfx-list.mjs`, `--cues`). Nobody has listened to any of this. All sounds named below belong to Kingston in 1961, 1962, 1963, 1969 and 2027.

**Coverage (40 rows):** engine 8, kit 9, code-made 4, NOT WIRED 0, stand-in 2, MISSING 6, own file 4 (the owner's anthem recording, and since 12 December 2026 the band clip; both played by `anthem.js`, as is the 1938 crowd song).

What the game does today, in short:

- **No film has a `sounds: [[time, "cue"]]` list and nothing calls `sfxCue`.** Each of the eleven looks and films names one look sound (`sound:` in `content.js`), played by `engine/look-sounds.js`. Many of those look sounds are still code-made noise or tones even though the kit has a recording (see Not wired).
- One bed mix serves every place (`ambientSound`, `main.js:650`): wind 0.1, traffic 0.06, crowd 0.03, plus cricket 0.3 at dusk and night, and a louder crowd in the stadium. The downtown town, the lane, the yard and the school all get the same bed.
- The owner's anthem recording is played by the game itself (`anthem.js`) at three moments.

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Every place, walking | footsteps | engine | `step_sand` | `main.js:671` always calls `stepSound('sand')`, even on pavement and inside the print shop. See the ground row below. |
| Every place, background | wind, far traffic and a faint crowd; crickets at dusk and night | engine | `wind_breeze`, `crowd_walla` | `main.js:651`. The engine lays the recorded wind and crowd loops under the code-made beds. In the stadium at night the cricket bed (0.3) is louder than the crowd (0.22): check by ear. |
| The lane and the yard, a dog near the player | dog barks | engine | `dog_bark` | `engine/dogs.js:36` (the street dog and the yard dog), within 22 m. |
| Carrying the newspaper, the little flag and the programmes | pick up and set down | engine | `pickup`, `putdown` | `createCarry` (`main.js:359`, `handSync`). |
| Journal page, new goal, buttons | soft chime and tap | engine | `page` | `uiSound`, `ui.js`. |
| Every place, walking on pavement, wood or grass | step_stone downtown and on the track, step_wood in the shop, step_grass at the school | **kit** | `step_stone`, `step_grass` | Wired 10 December 2026: `FLOOR` in `main.js:660`, stone for downtown and the stadium, grass for the school, earth elsewhere. The print shop is inside the town place so it stays stone. |
| Day, anywhere | a far dog, now and then | kit | `dog_bark` | `dogFar` in `main.js:657`, a random one-shot every 5 to 14 seconds. |
| Day, anywhere | birds | code-made | none | `chirp` in `main.js:657`. The kit has `gull` only, no land birds. See Missing. |
| Anywhere, now and then | a car horn far off | code-made | none | `hornFar`, two square-wave beeps. The kit's `horn` is a fog horn and `bike_horn` is a bicycle. No good kit fit. |
| Chapter 1, the lane at dawn | the radios crackling in every yard, the anthem on the radio again and again | MISSING | none | The script says "Radio Jamaica crackles in every yard" (`docs/games/independence/script.md:17`). `engine/audio.js` has a code-made `radioFar` (a few muffled notes, no words) that this game does not call. The kit has no radio sound. |
| Chapter 1, read the paper to Grandma | newspaper paper unfolded | kit | `paper` x2 | `content.js:317` `sound: 'paper'`. |
| Chapter 1, Grandma's memory of 1938 | a street of working people, a murmur, and wind | **kit** | `crowd_murmur`, `wind` | Wired: look sound `murmur` (`content.js` memory, `main.js:329`): kit wind and a murmur loop for 7 s. Since 12 December 2026 the film shows the 1938 street (`src/filmfolk.js` `MEMORY_1938`): working people walking, a hand-lettered sign, a broom, young Cissie with a cup. A murmur fits. Since 12 December 2026, "A song." has a far crowd singing under it (own file `crowd-song.mp3`, an original hymn-like tune on "ah" with no words heard, made by `tools/audio/make-band.py crowd`, -19 LUFS, played by `anthem.js` `playSong` from line 2 to line 3). Not yet listened to by a person. |
| Chapter 2, the night of the bells, 19 September 1961 | church and hand bells from Negril Point to Morant Point | **kit** | `bell` | `LOOK_SOUNDS.bell` in the engine now plays the kit bell (engine change, 10 December 2026); the look still names `bell`. The kit's two `bell` clips and two `bell_small` clips are not used. |
| Chapter 2, the night of the bells | children beating tin cans with sticks | MISSING | none | The look's own lines say it, and since 12 December 2026 three children beat tins on screen (`BELLS_1961`). Kit `clink` (metal hits) is a possible stand-in, `bins` (garbage cans) a louder one. Neither was listened to. |
| Chapter 2, downtown by day | a busy market street, a higgler's voice, shop doors | **kit** | `crowd_market` | Wired: `bedLoop('ind-market', ...)` in `ambientSound` (`main.js:662`), town by day only, gain 0.3. Before, the town got the shared bed (wind, traffic, crowd 0.03) and nothing of a market. `crowd_market` (a recorded marketplace loop) is in the kit. Aunty Pearl sits with her baskets there. |
| Chapter 2, downtown | cars passing on the road (Morris Oxford, Ford Anglia, Rover P4 stand parked on the road) | MISSING | none | Cars are 1960s models and parked, so only a pass-by is missing, and only if one drives. Nothing drives in `town.js`. Not urgent. |
| Chapter 2, look at the front page | newspaper handled | kit | `paper` x2 | `content.js:326`. |
| Chapter 2, print the bunting | the lever of a hand press pulled, a sheet peeled off | stand-in | `putdown` x2 | `content.js:329` `sound: 'wood'` plays the kit `putdown`. A hand press clunk is not in the kit. See Missing. |
| Chapter 3, Uncle Roy tells the flag story | quiet room, wind outside | **kit** | `wind` | The engine `wind` look sound is the kit clip now. |
| Chapter 3, paint the flag | brush strokes on cloth | stand-in | `cloth` x3 | `content.js:335` `sound: 'cloth'`. A rustle of cloth, not a brush. |
| Chapter 3, Miss Vera's yard in West Kingston | children, a standpipe, a coal stove, women talking | engine | `crowd_walla` bed | Shared bed only. No standpipe or coal sound is played (the kit has `pour` and `stream` if a tap runs on screen, not verified). Not counted again. |
| Chapter 3, the street sings at dusk (film) | the anthem from the radio down the lane, first verse | own file | none | `main.js:418` `playAnthem(0, 14)` of `anthem.mp3`, the owner's clip, played quietly as if from a radio. Look sound `wind` is code-made on top. |
| Chapter 4, the boxing night, 4 August (film) | the yard roaring when Bunny Grant wins | **kit** | `applause` (and code-made `crowdCheer`) | `content.js:342` `sound: 'cheer'`. Wired: look sound `fightwin` plays the cheer 10.6 s in, at the fourth line (`main.js:329`), by a timer that is not cancelled if the film is skipped. |
| Chapter 4, the boxing night | the radio: a fight commentary and crowd, as noise only | MISSING | none | The yard listens to one radio. No sound comes from it. Real commentary words are not to be invented, so this would be crackle and a far crowd only. The kit's `vinyl_crackle` is a record, not a radio. |
| Chapter 4, look at the ticket | paper | kit | `paper` x2 | `content.js:345`. |
| Chapter 4, watch the lights from the rail | a full stadium, wind | engine | `crowd_walla` | `content.js:348` names `wind` (code-made). The stadium bed is crowd 0.22 (`main.js:651`). |
| Chapter 5, midnight, the Union Jack comes down | the band playing the British anthem | own file | none | Since 12 December 2026: `godsave-band.mp3`, an original brass recording of the first phrase of the public-domain tune (`tools/audio/make-band.py godsave`, 20 s, -19 LUFS), played by `anthem.js` `playBand` on the film's second line as the JCF Band is seen (`jcfBand`). The owner's anthem recording stops as the dark minute begins. Not yet listened to by a person. |
| Chapter 5, midnight, the dark minute | a whole stadium gone quiet | engine | `crowd_walla` bed | The crowd bed drops to 0.02 in `lightMode 'dark'` (`main.js:651`). The film also plays the code-made `wind` hit (`main.js:435`). |
| Chapter 5, midnight, the new anthem | the owner's recording of the anthem | own file | none | `main.js:436` `playAnthem(0, 24)`. |
| Chapter 5, midnight, the crowd erupts | a stadium cheering | kit | `applause` (and code-made `crowdCheer`) | `main.js:436` `lookSound('cheer')`. |
| Chapter 5, midnight, the fireworks | eight bursts, a bang each | kit | `boom` | `main.js:446` `lookSound('boom')`, four kit variants of one explosion clip, once per burst. |
| Chapter 5, midnight, the fireworks | the whistle of the rocket and the crackle of the burst | MISSING | none | Nothing but the `boom`. The kit's `burst` is gun shots, not a firework. |
| Chapter 6, school yard, plant the blue mahoe | a spade in earth, soil patted down | code-made | none | `content.js:353` `sound: 'dig'`: a noise hit. No kit sound fits. See Missing. |
| Chapter 6, the lane at night, watch the bonfire | a wood fire catching and crackling | **kit** | `ignite`, `fire`, `fire_loop` | Wired: look sound `bonfire` (`main.js:329`) adds a `fire_loop` under the one-shot fire for 11 s. |
| Chapter 7, the first television, 1963 | a television set: a soft hum and the glow of a crowd round it, the dog | MISSING | none | `content.js` `years` now has `sound: null` (it named `wind`, wrong for a television). Nothing sounds like a TV. The yard dog (engine `dog_bark`) may bark if near. |
| Chapter 7, 8 September 1969, look at the money | a note and coins laid on a sill | **kit** | `coins` | Wired: look sound `coins` (`main.js:329`), two plays. |
| Chapter 8, the great tree, 2027 (film) | wind in a big tree, a school yard | **kit** | `wind` | Same engine change. |
| Chapter 8, read the plaque | a quiet yard | silent on purpose | none | Wired: `content.js` plaque `sound: null`, the bed only. |
| Chapter 8, sing with the school | a school bell ringing | **kit** | `bell_small` | Wired: look sound `schoolbell` (`main.js:329`), four rings of `bell_small`. |
| Chapter 8, sing with the school | the owner's recording of the second verse | own file | none | `main.js:394` `playAnthem(VERSE2, LENGTH)`. |

## Missing sounds (copied to docs/TODO.md by the owner or the main session, not by this sheet)

- **Tin cans or pans beaten with sticks, a night of bells**: search "banging pots and pans", "tin can hit" in CC0, 2 to 3 s. For the 1961 vote night.
- **A 1960s radio, tuned between stations**: search "radio static tuning", "old radio crackle", CC0, 3 s loop. For the yards of chapters 1 and 4. No speech.
- **A hand letterpress: lever pulled and sheet lifted**: search "printing press lever", "letterpress", CC0, 1 s.
- **A firework rocket whistle and burst, a crackle**: search "firework rocket whistle", "firework crackle", CC0, 2 s each. For midnight.
- **The British anthem played by a brass band, 1962**: since 12 December 2026 an original synthesised recording stands in (`make-band.py godsave`). A real public domain recording of a military band would still sound better: search "God Save the Queen brass band", free to use, 20 s.
- **A small television hum**: search "old CRT television hum", "tv static low", CC0, a quiet loop. For the 1963 yard.
- **Tropical morning birds (bulbul, doctor bird, ground dove)**: search "tropical birds morning", CC0, a 6 s loop, not seabirds. Today `chirp` is code-made.
- **A spade in earth**: search "shovel dig soil", "trowel", CC0, 1 s. Shared with Helsinki 1952's start hole.
- **A car passing at a walking speed (a 1960s saloon)**: search "old car pass by", CC0, 4 s. Low priority, nothing drives.

## Stand-ins (the kit has something close, but not the real thing)

- Print the bunting: `putdown` stands in for a hand press.
- Paint the flag: `cloth` stands in for brush strokes.
- Crowd bed: `crowd_walla` is an outdoor crowd of unknown place; it stands in for a yard, a market street and a stadium alike. Not listened to.
- Cheer: the kit's `applause` clip (a clapping crowd recorded in a church hall) stands in for a stadium and a yard roaring.

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 9 December 2026.
- [ ] Every film's `sounds` list uses the cue words above: **no**. The films have no `sounds` list and no director calling `sfxCue`; they use the look-sound names in `content.js` (`engine/look-sounds.js`).
- [ ] Every new clip added to the kit is CC0 or public domain: nothing was added.
- [ ] Nobody has heard it yet: not listened to on a phone or a desktop. The owner's note in `docs/games/independence.md` also says the anthem mix has not been listened to by a person.

## Wired on 10 December 2026 (autoplayed, not listened to)

- Look sounds of its own, in `OWN` (`main.js:329`): `murmur`, `schoolbell`, `coins`, `bonfire`, `fightwin`. Loops go through the engine's `bedLoop` and fade out.
- Footsteps by ground (`FLOOR`, `main.js:660`) and the market bed in town by day (`main.js:662`).
- The engine's `wind` and `bell` look sounds now play the kit clips, so no game code was needed for those rows.
- Autoplayer: chapters 2, 4, 5 and 8, `errors: 0`. The autoplayer skips look animations, so the own look sounds were not seen playing; kit clips seen: `step_dirt`, `step_stone`.
- The rest of the table is MISSING or a stand-in.

## Not wired but the kit has it

- The anthem scene and the midnight dark minute still play the engine `wind` under the owner's recording: left as it is.
