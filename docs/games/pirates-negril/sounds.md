# The Pirates of Negril, 1720: sound sheet

Written on 10 December 2026 from the code (`games/pirates-negril/src/`), the doc (`docs/games/pirates-negril.md`, `HANDOFF.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This is an all-ages game: guns are heard at a distance, nobody falls, no hanging is shown (`pirates-negril.md`, rule 1), so none is heard.
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/pirates-negril/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 13, kit 9, code-made 5, NOT WIRED 12, MISSING 5, stand-in 4. A row can carry more than one tag, so the counts do not add up to the number of rows.

## Sounds the game needs

Source words: **engine** (plays with no game code), **kit** (a film `sounds` list or a call names a kit sound or cue), **code-made** (the game plays a synthesised sound), **NOT WIRED (kit has `x`)**, **MISSING**, **stand-in**.

### What the engine plays by itself here

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Deck, by day and by night (wood), court (wood), quay (stone) | the player's feet | engine | `step_wood`, `step_stone` | `Q.floor` at `places.js:216`, `518`, `1174`; `stepSound(Q.floor)` at `main.js:843`. |
| Every place, other people walking near you | soft steps from the nearest three walkers | engine | `step_dirt` (default) | `engine/crowd-steps.js`; no game gives `footKind`, so the sailors on the deck and the clerks in the court step on dirt, not wood. |
| Quay, the box; deck, the bowl of punch; night deck, the lantern; quay, the adze | lift and set down | engine | `pickup`, `putdown` | Labels "Pick up the box", "Take the bowl of punch", "Take the lantern", "Pick up the adze" (`steps.js:62-65`) through the carry code. The bowl is not in the engine's water-vessel list, so no dip or pour. Right. |
| Deck, quay, court: the sea | sea against the hull, the quay and the surf | engine | `sea_loop` under the code-made sea bed | `Q.beds.sea` 0.12 on the deck (`places.js:217`); `sea` 0.09 and `surf` 0.03 on the quay (`places.js:519`). `audioTick` drives it (`main.js:1011`). |
| Deck, quay | a breeze | engine | `wind_breeze` under the code-made wind bed | `Q.beds.wind`: 0.015 by day and 0.03 at night on the deck, 0.05 on the quay. Very quiet on the deck. |
| Quay and court | a low crowd murmur | engine | `crowd_walla` | `Q.beds.crowd` 0.05 on the quay, 0.04 in the court (`places.js:519`, `1176`). |
| Court | the room tone | code-made | brown noise at 0.07 | `Q.beds.room` (`places.js:1176`). |
| Journal, goals, card taps | page turn, chimes, taps | engine | `page` and code-made tones | `uiSound` calls in `main.js` and `ui.js`. |
| All doors | none | engine, not triggered | `door_open`, `door_close` | Door sounds only happen when a game calls `swingDoor` (`engine/door.js:100`). This game does not, and its doors never open. |
| Every talk | the voices | engine | recorded voices | 83 character lines, 52 narrator clips (`HANDOFF.md`). Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Four original beds. |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:137`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()`, code-made, `director.js:161`). **The film director here is not the Tacky one:** it handles `creak` with `shipCreak()` and `gull` with `gullCry()` itself (`director.js:152-153`), and both of those play the kit's `ship_creak` and `gull` first (`engine/audio.js:54`, `169`), so they count as kit.

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `yard`, Port Royal sloop-yard, morning | a gull, a timber creaking, a gull | kit | `gull` 3 and 14 s, `creak` 8 s (`content.js:118`) | The film's own caption and `read` say the yard "rang with mallets and adzes" and nothing in the film hammers (see Places). |
| `drybay`, dusk | a gull, a gun fired from the strange sloop, a creak, a boat's oars | kit, **wrong cue** | `gull` 4 s; **`drum` 14.5 s**; `creak` 18 s; `oars` 24 s (`content.js:130`) | The visual gun flash is at 14.5 s (`places.js` `gunFx`, HANDOFF) and the caption says "She fires a gun". The cue sent is `drum`, which plays the kit's synthetic percussion. **NOT WIRED (kit has `cannon`, `boom`)**: a small gun across water: `cannon` far (`cannonShot({ far: 0.6 })`, `engine/sfx.js:94`) or `boom`. A 1720 sloop's gun is a small cannon or a swivel gun. `oars` plays three strokes with oarlocks, right for a rowed boat. |
| `negril`, night | creaking, a gull, a bell, the swivel gun, the broadside, a boat's oars | kit, **three wrong cues** | `creak` 3 s; `gull` 8 s; `bell` 12.7 s; **`drum` 17 s and 18 s**; `oars` 22 s (`content.js:143`) | (1) `gull` at night: sea birds are not heard at ten at night in the record or the game; the deck's own ticker uses only creaks at night (`places.js:244`). (2) `bell` at "Strike in the King's name": no bell in the 1721 record; `record.md` reading says nothing of one. Not sourced. (3) The swivel gun (17 s) and Barnet's broadside (18 s) both play `drum`. **NOT WIRED (kit has `cannon`, `cannon_hit`, `boom`, `wood_break`)**: a swivel gun and a broadside, then the boom carried away (`wood_break`, `splinters`). The record says the broadside "carried away their boom" and nobody is named as killed: play the gun and the timber, nothing of people. |
| `sentence`, the court | a bell, a page, a page | kit | `bell` 0.4 s; `page` 3.5 and 15 s (`content.js:154`) | `page` plays the engine's `uiSound('page')` (`director.js:154`), the journal chime, not only a paper sound. The `bell` at 0.4 s is not sourced. A gavel is **not** proposed: the kit has a `gavel` cue, but a judge's gavel in an English-law admiralty court of 1720 is not a thing the sources read mention. |
| `sentence`, the court itself | a murmur that goes quiet at "guilty" | engine (crowd bed) | `crowd_walla` | `Q.beds.crowd` 0.04. Optional: a hush. No sound needed. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Deck, by day | gulls and a creak every 5 to 14 s | kit | `gull`, `ship_creak` via `gullCry()`, `shipCreak()` | A ticker at `places.js:240-245`: 60 per cent a creak, 40 per cent a gull; at night always a creak. Plus gulls flying (`gulls()` at `places.js:237`). Good. |
| Quay, gulls and a splash | a gull or a short noise burst every 6 to 16 s | kit and code-made | `gullCry()` kit; else `noiseHit` | `places.js:817-823`: 55 per cent a gull, 45 per cent a code-made noise burst (a splash or wave slap) at 700 to 1000 Hz. **NOT WIRED (kit has `splash`, `wave`)** for the burst. |
| Quay, the shipwrights' yard (the film says it "rang with mallets and adzes") | mallets, a hammer on timber, an adze chopping | **NOT WIRED (kit has `hammer`, `chop`, `tool`)** | `hammer`, `chop` | The yard is built with workers (`places.js:507`, `992-993`, clips `PickUp`, `WipeSweat`), a sloop on the stocks, a planking stage, a tool shed (`places.js:723-760`). No sound plays for any of it. `hammer()` (`engine/audio.js:172`) plays the kit `hammer` two to four times and no game code calls it here. |
| Quay, the pit saw in the saw pit | a long saw drawn up and down | MISSING | none | `places.js:748`. See Missing. |
| Quay, the tar kettle over a live fire | a low fire, a bubbling pot | **NOT WIRED (kit has `fire_loop`, `bubble`)** | `fire_loop` | `places.js:756-759`. `Q.beds` has no `fire` key. |
| Quay, the windlass | rope and wood creaking | **NOT WIRED (kit has `creak`)** | `creak` | The windlass worker is at `places.js:507`. Optional. |
| Quay, the Navy ship at her moorings, the *Mary* alongside | hull timbers, a rope | engine (sea bed) | `sea_loop` | Quiet. Optional `ship_creak`. |
| Deck, Rackam's sloop alongside and the sails | canvas, rigging, a halyard | MISSING | none | Sails and a flapping pendant (`flutter`). Only the wind bed sounds. See Missing. |
| Deck at night, the three sets of lights | water, a lantern creaking, a distant sloop | engine (sea bed) | `sea_loop` | Beds sea 0.12, wind 0.03. Right: the scene is dark and quiet. No sound for the lanterns. |
| Court, a room of people | feet on boards, a low murmur, a chair | engine (crowd and room beds) | `crowd_walla`, `step_wood` | Court floor is wood (`places.js:1174`). The prisoners' dock gate: **NOT WIRED (kit has `gate`, `latch`)** if it opens; it is built (HANDOFF, "a panelled wooden pen with a gate") but never swings. Not a gap. |
| Look: the trading sloop's hold (ch. 1) and the kit on the hatch (ch. 3) | canvas drawn back, a creak | code-made and kit | `LOOK_SFX.canvas` (`main.js:595`) | One noise burst plus `shipCreak()` (kit `ship_creak`). **NOT WIRED (kit has `cloth`)** for the canvas. |
| Look: the Navy ship (ch. 1) and Rackam's pendant (ch. 3) | halyard blocks, flags shaking out | code-made | `LOOK_SFX.flags` (`main.js:594`) | Four sine blips and a noise burst. **NOT WIRED (kit has `cloth`, `creak`, `wind`)**. |
| Look: the glass (ch. 2) and the lights (ch. 4) | a brass spyglass drawn out | code-made | `LOOK_SFX.glass` (`main.js:591`) | Two noise taps. The lights look reuses `glass`, which does not fit a night of lanterns. **NOT WIRED (kit has `latch`, `clink`)** for the glass. |
| Look: the printed record and Johnson's book (ch. 5) | a sheet unfolded, a book opened | code-made | `LOOK_SFX.paper` (`main.js:593`) | Three noise taps. **NOT WIRED (kit has `paper`, `bookopen`, `page`)**. |
| Look: the low cay (ch. 6) | a gull, the sea | **silent today** | none | `steps.js:77` asks for the sound `gull`, but the game's own `LOOK_SFX` (`main.js:589-596`) has no `gull` entry (it has `bell`, `glass`, `line`, `paper`, `flags`, `canvas`), so this look makes no sound. **NOT WIRED (kit has `gull`, `wave`)**. |
| Danger or shout | none | n/a | none | This game has no danger step. `gunshot()` at `main.js:900` is a left-over from the shell and is never called for a person. |

## Missing sounds (not in the kit)

- **A pit saw, a long two-man saw drawn through a log**, 3 s: search "hand saw wood CC0", "ripsaw CC0".
- **Canvas sails and rigging**: a sail filling, a halyard block, a rope running through a block, 3 s each: search "sail flapping CC0", "rope pulley CC0", "sailing ship rigging creak CC0".
- **A small ship's gun across water, and the crash of a broadside carrying away a boom.** The kit has `cannon`, `cannon_hit`, `boom` and `wood_break` (they are NOT WIRED, above), so this is only missing if they sound wrong by ear: then search "cannon shot distant CC0" and "ship hit wood crash CC0".
- **Birds of a tropical shore at dusk** (not gulls): search "tropical evening birds ambience CC0", 6 s loop. Dry Harbour at dusk and the quay would use it; today the deck has only gulls.
- **Night insects and tree frogs from the shore** for the night film off Negril Point: search "night insects loop CC0". (Careful: three sloops lie off a point at sea. Only a faint shore sound would be right.)

## Stand-ins (the kit has something close, but not the real thing)

- `musket` and `cannon`: not played in this game today. If wired, the `musket` variants include a "22 Magnum" shot (the "gunshots" pack by kurt, a modern handgun), so use `cannon` and `boom` for the swivel gun and the broadside, never `musket`.
- `oars` (cue): `oar_dip` and `oarlock` are a rowboat's blade and pin (the engine cue plays three strokes). Right for a ship's boat. Not right for a canoe's paddle. The record names a canoe seized on the north side; none is shown.
- `crowd_walla` (the bed): a modern outdoor crowd walla. In the court it is a low murmur only; no words are heard.
- `ship_creak`: a recording of a tree creaking (AntumDeluge), used as a ship's timber. Close, not the same.

## Left out on purpose

- Hangings, the gibbet and its chains, the cay's gibbet iron: not shown, so not heard (`pirates-negril.md`; the cay look is a low sandy cay and nothing else).
- Any cry, shout or sound of a person hurt in the Negril fight: the record names nobody killed, the game says "Nobody is hurt" on the card. Only the guns and the timber are heard.
- A gavel in the court: see the `sentence` row above.
- A bell in the court and a ship's bell: no source read has one.

## Not wired but the kit has it

- `drybay` 14.5 s and `negril` 17 s and 18 s: `cannon` (or `boom`) and then `wood_break` / `splinters`, in place of `drum`. Biggest gap in the game: the three loudest moments are cued as a drum.
- `negril` film: take out `gull` at 8 s (night) and, with the owner's word, the two `bell` cues (12.7 s here, 0.4 s in `sentence`).
- The shipwrights' yard: `hammer`, `chop`, `tool` (and `anvil` if a forge is built), and `fire_loop` (and `bubble`) for the tar kettle.
- Look `cay`: `gull`, `wave` (silent today, because the game's `LOOK_SFX` has no `gull`).
- Looks `canvas` (hatch, kit): `cloth`; `flags`: `cloth`, `creak`, `wind`; `glass` and `lights`: `latch`, `clink`; `paper` (record, Johnson): `paper`, `bookopen`, `page`.
- The quay's splash burst: `splash`, `wave` instead of `noiseHit` (`places.js:822`).
- Crowd steps on wood and stone: `footKind` is not given, so the walkers step on dirt (`engine/crowd-steps.js:21`).

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:140`); `begin`, `sad`, `drum`, `creak`, `gull`, `page` and `oars` have code-made fallbacks there.
- [ ] No clip was added to the kit for this game.
- [ ] Not listened to on a phone or a desktop by anyone.
