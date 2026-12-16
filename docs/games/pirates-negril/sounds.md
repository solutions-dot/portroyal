# The Pirates of Negril, 1720: sound sheet

Written on 10 December 2026 from the code (`games/pirates-negril/src/`), the doc (`docs/games/pirates-negril.md`, `HANDOFF.md`) and the kit (`node tools/audio/sfx-list.mjs`).
Nobody has listened to any of it. This is an all-ages game: guns are heard at a distance, nobody falls, no hanging is shown (`pirates-negril.md`, rule 1), so none is heard.
A sound is called covered only where the code or cue that plays it was read. Line numbers are in `games/pirates-negril/src/` unless another folder is named.

**Coverage (rows of the table below):** engine 13, kit 22, code-made 3, NOT WIRED 1, MISSING 5, stand-in 4. Wired on 10 December 2026 (built and autoplayed, not listened to). A row can carry more than one tag, so the counts do not add up to the number of rows.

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
| All doors | none | engine, not triggered | `door_open`, `door_close` | Door sounds only happen when a game calls `swingDoor` (`engine/door.js:100`). This game does not, and its doors never open. Checked 10 December 2026: the one door (the court's double door, `court()` in `places.js`) stands on a solid wall with no room or space behind it, so it is not wired to `autoDoor` and stays shut and silent. |
| Every talk | the voices | engine | recorded voices | 83 character lines, 52 narrator clips (`HANDOFF.md`). Not an effect. |
| Every film | the score | engine | `scores/score-<film>.mp3` | Four original beds. |
| Every film | a very low rumble under the film | code-made | brown noise 0.014 | `director.js:137`. |

### Films (the `sounds` lists in `content.js`)

Every film starts with a `begin` chime (`cue()`, code-made, `director.js:161`). **The film director here is not the Tacky one:** it handles `creak` with `shipCreak()` and `gull` with `gullCry()` itself (`director.js:152-153`), and both of those play the kit's `ship_creak` and `gull` first (`engine/audio.js:54`, `169`), so they count as kit.

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| `yard`, Port Royal sloop-yard, morning | a gull, a timber creaking, a gull | kit | `gull` 3 and 14 s, `creak` 8 s (`content.js:118`) | The film's own caption and `read` say the yard "rang with mallets and adzes" and nothing in the film hammers (see Places). |
| `drybay`, dusk | a gull, a gun fired from the strange sloop, a creak, a boat's oars | kit, **wrong cue** | `gull` 4 s; `gun` 14.5 s; `creak` 18 s; `oars` 24 s (`content.js:130`) | Wired: the `drum` cue is replaced by `gun` (`director.js:LOCAL_CUES`), the kit `cannon` far (0.6), a little higher in pitch and quieter. The visual gun flash is at 14.5 s. `oars` plays three strokes with oarlocks, right for a rowed boat. |
| `negril`, night | creaking, a gull, a bell, the swivel gun, the broadside, a boat's oars | kit | `creak` 3 s; `bell` 12.7 s; `gun` 17 s; `broadside` 18 s; `oars` 22 s (`content.js:143`) | Wired: (1) the night `gull` at 8 s is taken out. (2) The `bell` at "Strike in the King's name" is kept (owner: keep existing bell cues); no bell is in the 1721 record. (3) `gun` is the swivel gun and `broadside` is `cannon` then `cannon_hit`, `wood_break` and `splinters` for the boom carried away, all far; nothing of people (`director.js:LOCAL_CUES`). |
| `sentence`, the court | a bell, a page, a page | kit | `bell` 0.4 s; `page` 3.5 and 15 s (`content.js:154`) | `page` plays the engine's `uiSound('page')` (`director.js:154`), the journal chime, not only a paper sound. The `bell` at 0.4 s is not sourced. A gavel is **not** proposed: the kit has a `gavel` cue, but a judge's gavel in an English-law admiralty court of 1720 is not a thing the sources read mention. |
| `sentence`, the court itself | a murmur that goes quiet at "guilty" | engine (crowd bed) | `crowd_walla` | `Q.beds.crowd` 0.04. Optional: a hush. No sound needed. |

### Places, play and looks

| Where | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Deck, by day | gulls and a creak every 5 to 14 s | kit | `gull`, `ship_creak` via `gullCry()`, `shipCreak()` | A ticker at `places.js:240-245`: 60 per cent a creak, 40 per cent a gull; at night always a creak. Plus gulls flying (`gulls()` at `places.js:237`). Good. |
| Quay, gulls and a splash | a gull or a short noise burst every 6 to 16 s | kit and code-made | `gullCry()` kit; else `noiseHit` | `places.js:817-823`: 55 per cent a gull, 45 per cent a code-made noise burst (a splash or wave slap) at 700 to 1000 Hz. Wired: the code-made burst is now the kit `splash` or `wave` (`places.js`, quay `cryT` ticker), with the old burst as fallback. |
| Quay, the shipwrights' yard (the film says it "rang with mallets and adzes") | mallets, a hammer on timber, an adze chopping | **kit** | `hammer`, `chop`, `tool` | The yard is built with workers (`places.js:507`, `992-993`, clips `PickUp`, `WipeSweat`), a sloop on the stocks, a planking stage, a tool shed (`places.js:723-760`). Wired: a quay ticker (`places.js`, `workT`) plays `hammer()` (the kit hammer, 2 to 4 taps), three `chop` or a `tool` every 4 to 11 s. Heard anywhere on the quay, not placed at a worker. |
| Quay, the pit saw in the saw pit | a long saw drawn up and down | **stand-in** | `saw` | Part of the yard's work sounds, played slow (rate 0.62) and a little far, so it reads as a long saw somewhere in the yard. It is a hand saw (OpenGameArt "action-sounds", pauliuw, CC0), not a two-man pit saw. Not placed at the pit, where nobody works yet. |
| Quay, the tar kettle over a live fire | a low fire, a bubbling pot | **kit** | `fire_loop` | `places.js:756-759`. Wired: `fire: 0.03` in the quay beds plays the recorded loop (not placed at the kettle). `bubble` left out. |
| Deck by day, the windlass | rope and wood creaking | kit | `creak` | Wired 15 December 2026: a slow, low creak every 9 to 17 s from the windlass (`places.js`, `deck()`), only by day, when a man works it. Not listened to. |
| Quay, the Navy ship at her moorings, the *Mary* alongside | hull timbers, a rope | engine (sea bed) | `sea_loop` | Quiet. Optional `ship_creak`. |
| Deck, Rackam's sloop alongside and the sails | canvas, rigging, a halyard | **kit** | `sail_flap`, `rig_block` | Every 6 to 14 s a sail fills and slats or a block creaks overhead, quieter at night (`places.js`, the deck). `sail_flap` is a parachute snap and `rig_block` a wood pulley creak, both Gold Tape (USC, CC0): close stand-ins for canvas and a ship's block. |
| Deck at night, the three sets of lights | water, a lantern creaking, a distant sloop | engine (sea bed) | `sea_loop` | Beds sea 0.12, wind 0.03. Right: the scene is dark and quiet. No sound for the lanterns. |
| Court, a room of people | feet on boards, a low murmur, a chair | engine (crowd and room beds) | `crowd_walla`, `step_wood` | Court floor is wood (`places.js:1174`). The prisoners' dock gate: **NOT WIRED (kit has `gate`, `latch`)** if it opens; it is built (HANDOFF, "a panelled wooden pen with a gate") but never swings. Not a gap. |
| Look: the trading sloop's hold (ch. 1) and the kit on the hatch (ch. 3) | canvas drawn back, a creak | **kit** | `LOOK_SFX.canvas` | Wired: kit `cloth` plus `shipCreak()` (kit `ship_creak`). |
| Look: the Navy ship (ch. 1) and Rackam's pendant (ch. 3) | halyard blocks, flags shaking out | **kit** | `LOOK_SFX.flags` | Wired: `cloth`, a `creak`, then `wind`. |
| Look: the glass (ch. 2) and the lights (ch. 4) | a brass spyglass drawn out | **kit** | `LOOK_SFX.glass` | Wired: `latch` and a soft `clink`. The lights look still reuses it, which reads as a lantern door. |
| Look: the printed record and Johnson's book (ch. 5) | a sheet unfolded, a book opened | **kit** | engine `LOOK_SOUNDS.paper` (record), `LOOK_SFX.book` (Johnson) | Wired: the record plays kit `paper`; Johnson's book plays `bookopen` then `page` (`steps.js:76` now asks for `book`). |
| Look: the low cay (ch. 6) | a gull, the sea | **kit** | engine `LOOK_SOUNDS.gull` | The game falls back to the engine's kit `gull` (`main.js:617`); the sheet's "silent" note was out of date. |
| Danger or shout | none | n/a | none | This game has no danger step. `gunshot()` at `main.js:900` is a left-over from the shell and is never called for a person. |

## Missing sounds (not in the kit)

- **A two-man pit saw**: the yard plays the kit's hand saw slowed down as a stand-in (15 December 2026). A real ripsaw recording ("ripsaw CC0") would be better, and sawyers at the pit before it is placed there.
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

- Both `bell` cues (`negril` 12.7 s, `sentence` 0.4 s) are kept (owner, 10 December 2026: keep the existing bell cues); no source has them.
- The windlass creak and the tar kettle `bubble`: optional, nothing moves or boils on screen.
- Crowd steps on wood and stone: `footKind` is not given (`engine/crowd-steps.js:21`).

## Checked

- [x] `node tools/audio/sfx-list.mjs` and `--cues` were read before this sheet was written, on 10 December 2026.
- [x] The director sends every cue to `sfxCue(what)` first (`director.js:140`); `begin`, `sad`, `drum`, `creak`, `gull`, `page` and `oars` have code-made fallbacks there.
- [ ] No clip was added to the kit for this game.
- [x] Wired on 10 December 2026: `node tools/build.mjs pirates-negril --dev` built, and the autoplayer ran 6 chapters (120 s each): 0 page errors, and the new kit clips played (see the rows). The autoplayer skips look moments, so the look sounds were not exercised. Not listened to.
- [ ] Not listened to on a phone or a desktop by anyone.
