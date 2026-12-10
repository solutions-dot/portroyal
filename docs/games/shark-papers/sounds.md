# The Shark Papers, 1799: sound sheet

Written 10 December 2026 from the code (`games/shark-papers/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 34 moments: engine 8, kit 10, code-made 9, NOT WIRED 4, MISSING 1, stand-in 2. Of the 9 code-made, 3 have a fitting kit sound that is not wired.

This is an all-ages game. Nothing violent is shown or heard: the ship's cannon are never fired, the shark is caught and opened off screen, and no sound is to be added for either.

## Sounds the game needs

Places: **deck** (the schooner Ferret in a calm off Jacmel, chapters 1 and 2), **quay** (Port Royal, chapter 3), **court** (the Vice-Admiralty court in Kingston, chapter 4).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| All three places | your footsteps by ground | engine | `step_wood`, `step_stone` | `stepSound(Q.floor)`: deck "wood" (`places.js:169`), quay "stone" (`686`), court "wood" (`1249`). |
| All three places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`: the crew, dockers and court. Always dirt. |
| Deck, quay, court | people's footsteps on planks and stone | NOT WIRED | `step_wood`, `step_stone` | `createAmbient(...)` at `main.js:225` and `226` has no `footKind`. |
| Carries: salt pork, letter sheets, Fitton's box, the shark's papers | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Deck, quay | the sea; on the deck a very flat calm | engine | `sea_loop`, `wind_breeze` | `Q.beds` sea 0.12, wind 0.015 (`places.js:170`); quay sea 0.09, surf 0.03, wind 0.05 (`687`). |
| Quay, court | a few people talking and moving | engine | `crowd_walla` | `Q.beds.crowd` 0.05 on the quay, 0.04 in the court. |
| Court | a quiet room | engine | code-made `room` bed | `Q.beds.room` 0.07 (`places.js:1251`). |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Deck, every 5 to 14 s | a ship's creak or a gull | kit | `ship_creak`, `gull` | `places.js:195` to `200`: `shipCreak()` and `gullCry()` play kit clips. |
| Quay, every 6 to 16 s | a gull, or a small sound from the yard | kit | `gull` | `places.js:917` to `922`: `gullCry()` plays the kit; the other 45 per cent of the time it is a code-made 700 Hz noise tap with no named source. |
| Quay | workers lifting casks and boxes (PickUp clips) | NOT WIRED | `thud`, `putdown`, `hammer` | No sound code found for the dockers' work clips in `games/shark-papers/src/`. Only add a sound if it is placed near the worker. |
| The gig rowing (alongside film) | oars dip and knock in their pins at each stroke | engine | `oar_dip`, `oarlock` | `rowStroke` in `engine/boats.js` plays both at the boat (`places.js:410`, `667`, `907`). The film's `oars` cue also plays, so the strokes double up. |
| Dawn film, 0.3 s | start chime | code-made | cue `begin` | `content.js:85`. Four soft notes from `cue()`. |
| Dawn film, 1.3 and 19.5 s | the becalmed schooner's timbers | kit | cue `creak` (`ship_creak`) | `content.js:85`. |
| Dawn film, 3.8 and 13.5 s | a gull | kit | cue `gull` (`gull`) | `content.js:85`. |
| Dawn film, 8.5 s | sharks tearing at the dead bullock, far off | kit | cue `splash` (`splash`) | `content.js:85`. Close enough at a distance. |
| Catch film, 0.5 s | start chime | code-made | cue `begin` | `content.js:95`. |
| Catch film, 5, 13.6, 20.3 s | the line running and tightening, the shark hoisted, it lands | stand-in | `drum` (cue `drum`) | `content.js:95`. Three drum beats stand for the action; none of it is a drum. |
| Catch film, 5 to 21 s | line running out over the rail, the shark hauled over the side and laid on deck | NOT WIRED | `ship_creak`, `splash`, `thud`, `wood_fall` | Nothing but the drum cue plays. The kit has the sounds that belong here. |
| Alongside film, 0.4 s | start chime | code-made | cue `begin` | `content.js:107`. |
| Alongside film, 4 and 27 s | the schooner's timbers | kit | cue `creak` (`ship_creak`) | `content.js:107`. |
| Alongside film, 10 s | a gull | kit | cue `gull` (`gull`) | `content.js:107`. |
| Alongside film, 14, 17, 20, 23 s | Wylie's boat pulling across the calm: oars | kit | cue `oars` (`oar_dip`, `oarlock`) | `content.js:107`. Right for a Navy gig (rowlocks). |
| Alongside film, 29 s | the boat bumps alongside, oars tossed up | NOT WIRED | `thud`, `oarlock` | The caption says "The boat is alongside". No sound. |
| Verdict film (court), 0.4 s | a bell | kit | cue `bell` (`bell`) | `content.js:119`. Nothing in the game's doc says a bell sounded in the court; the owner should confirm. |
| Verdict film, 3.5 and 15 s | papers turned | kit | cue `page` (`page`) | `content.js:119`. |
| Verdict film, 6.5 s | calm chime | code-made | cue `begin` | `content.js:119`. |
| Look: ring the ship's bell | two pairs of ding-ding | code-made | kit has `bell_small`, `bell`, not wired | `LOOK_SFX.bell`, `main.js:590`: sine tones. The film cue uses the kit `bell`; the look does not. |
| Look: the telescope on the Sparrow | brass tubes drawn out | code-made | none close | `LOOK_SFX.glass`, `main.js:591`: two noise hits. Kit `latch` is not an exact fit. |
| Look: take hold of the fishing line | the line runs out, then jerks tight | code-made | none close | `LOOK_SFX.line`, `main.js:592`: two noise hits. |
| Look: the bundle of papers; the two sets of papers in court | paper unfolded | code-made | kit has `paper`, not wired | `LOOK_SFX.paper`, `main.js:593`: three noise hits. Used for three looks. |
| Look: HMS Abergavenny, flags | a block squeaks, flags shake out | code-made | kit has `cloth`, `creak`, not wired | `LOOK_SFX.flags`, `main.js:594`: four sine chirps and a noise burst. |
| Look: the Nancy's hatch | canvas drawn back, a creak | stand-in | `ship_creak` (through `shipCreak()`) | `LOOK_SFX.canvas`, `main.js:595`: a noise burst and one kit creak. Kit `cloth` would fit the canvas. |
| Court | a clock | MISSING | none | The court room has a clock (`places.js:1418`); it is silent (see Missing). Optional. |

## Missing sounds (copied to docs/TODO.md)

- A shark hauled up a ship's side and dropped on a wooden deck: a heavy wet thump and slap. Search: "fish flop wood", "heavy wet thud deck", CC0, under 2 s. (`thud` and `splash` can stand in until then.)
- A rope running over a rail under strain. Search: "rope running pulley", "rope creak strain", CC0, 2 s.
- A brass telescope drawn out. Search: "telescope extend", "brass tube slide", CC0, under 1 s.
- Optional: a clock ticking, slow, for the court (a wall or bracket clock). Search: "clock tick slow", CC0 loop.
- Optional: the creak of a boat rubbing a hull as it comes alongside. Search: "boat bump hull wood", CC0.

## Stand-ins (the kit has something close, but not the real thing)

- `drum` for the line, the haul and the landing of the shark in the catch film (three beats).
- `splash` for sharks tearing at a bullock, far off.
- `ship_creak` for the canvas drawn off the hatch.
- `bell` in the court (not sourced: the owner should confirm).

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first: `director.js:140`, yes; `begin` is a chime).
- [ ] No new clip was added to the kit by this sheet.
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Catch film: replace the three `drum` cues (`content.js:95`) with `splash` when the shark comes over the side, `thud` or `wood_fall` when it lands, `ship_creak` or `creak` for the line and tackle.
- Alongside film at 29 s: `thud` and `oarlock` for the boat arriving (`content.js:107`).
- Bell look: `bell_small` or `bell` instead of the sine pairs (`main.js:590`).
- Papers looks (bundle, false papers, shark's papers): `paper` (`main.js:593`).
- Flags look: `cloth` (and `creak`) (`main.js:594`). Hatch look: `cloth` with the creak (`main.js:595`).
- People's steps on planks and stone: `footKind` (`main.js:225`, `226`): `step_wood`, `step_stone`.
- Quay workers lifting and setting down: `thud`, `putdown`, only if placed at the worker.
- Oar strokes: the gig's `rowStroke` plays `oar_dip` and `oarlock` and the film cue `oars` plays them again; one of the two could go.
