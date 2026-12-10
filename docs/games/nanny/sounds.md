# Nanny Town 1734: The Narrow Path: sound sheet

Written 10 December 2026 from the code (`games/nanny/src/main.js`, `games/nanny/src/sfx.js`, `engine/audio.js`, `engine/sfx.js`, `engine/action-sound.js`, `engine/crowd-steps.js`) and the kit list (`node tools/audio/sfx-list.mjs`). It follows `docs/games/_sounds-template.md`. **Nobody has listened to any of it.** A row says "kit" or "engine" only where I read the line of code that plays it.

**Coverage:** 46 moments: 15 engine, 2 kit, 25 code-made, 1 NOT WIRED, 3 MISSING, 0 stand-in.

How this game makes sound: `games/nanny/src/sfx.js` is mostly code-made: the horn (`hornNote`, `hornCall`, `hornsAnswer`), the soldiers' drum and trumpet, a stream bed, a fire bed, a rumble bed, owl, frog, a low whistle, knock, dig, rustle, chop and cheer. Only gunfire is recorded: `musket()` plays the kit `musket` through `musketShot`, and `swivelBoom()` plays the kit `cannon` through `cannonShot`. Wind, crowd and crickets come from the engine beds (`mixBeds`, `main.js:814`). Each place has a bed mix and a one-shot on a timer (`SOUNDSCAPE`, `main.js:809`). The game's own doc says: "The horn is synthesised. A recording of a real abeng, given with permission, would be far better" (`docs/games/nanny.md`, "What is left", item 7).

Rules for sound in this game (from `docs/games/nanny.md`): Nanny never speaks, so no voice is ever played for her. No ceremony, Kromanti song, drumming or language is shown or sounded; the only drum in the game is the soldiers' army drum. Nobody is shown hurt and nobody falls in the fight (rule 6), so no cries, groans or killing sounds are listed or wanted. Gunfire, horns and shouting from far off are allowed.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Everywhere, walking | footsteps on grass, and in water at the estate stream | engine | `step_grass`, `step_water` | `main.js:858` (`stepSound`, water for z -11.2 to -15.9 on the estate) |
| People walking in the towns (Mimba, Cubbenah, villagers) | their footsteps | engine | `step_dirt` (the default) | `createAmbient` is called at `main.js:244` with no `footKind`, so they use `step_dirt` on all ground |
| "Pick up a forked stick", "Set the forked stick" | pick-up and put-down | engine | `pickup`, `putdown` | `engine/action-sound.js` reads the label (`main.js:577`, `578`); the game adds a code-made rustle and dig on top |
| Every new journal page | a page turning and a soft chime | engine | `page` plus code-made tones | `uiSound('page')` `main.js:328` |
| Every goal, every talk tap | a short tick | code-made | none | `uiSound('goal')`, `uiSound('tap')` `main.js:390`, `420` |
| Chapter 1, the estate at night (about 1730) | crickets and a light wind | engine | `wind_breeze`; crickets are the engine's code-made bed | `estate` bed `main.js:809` |
| Chapter 1, the estate, one-shots | a tree frog or an owl now and then | code-made | none (kit has no animal calls) | `SFX.frog`, `SFX.owl` `main.js:809`, `sfx.js:54`, `55` |
| Chapter 1, the estate stream, crossing it | a brook, louder as you near it | code-made | none (kit has `stream`, `river_loop`) | `stream` bed `main.js:815`, `sfx.js:10`; not wired to the kit |
| Chapter 1, the cane field | dry cane leaves rustling as you pass | **MISSING** | none | nothing plays for the cane. Search: sugar cane rustle, dry leaves, CC0, loopable |
| Chapter 1, the watchman's lantern, the cart road | his boots and the lantern creaking, far off | **MISSING** | none | `estateTick` `main.js:595` only moves the lantern. Search: slow boots on a dirt road, lantern creak, CC0 |
| Chapter 1, Quamin's low whistle to go on | a low human whistle | code-made | none | `SFX.whistle()` `main.js:594`, `607`, `sfx.js:53`: two sine tones |
| Chapter 1, the climb and the sunrise on the Blue Mountains | wind, and a horn far off across the valley | code-made | none | wind is engine (`wind_breeze`); the horn is `SFX.hornCall('LL', { far: 0.8 })` `main.js:621`, code-made. No dawn bird plays here (`chirp` is not in the `estate` row): see Missing |
| Chapter 2, Nanny Town (about 1730) | a soft wind and a quiet crowd | engine | `wind_breeze`, `crowd_walla` | `town` bed `main.js:809` |
| Chapter 2, Nanny Town, one-shots | small birds by day, a frog by night | code-made | none (kit has no bird) | `chirp` `main.js:809`, `SFX.frog` `main.js:820` |
| Chapter 2, the cook fire near (-3, 3) | a cook fire crackling, louder close to it | code-made | none (kit has `fire_loop`) | `fire` bed and `crackle()` `main.js:816`, `819`, `sfx.js:11` |
| Chapter 2, "Plant a yam" (three times) | a digging tool in soft earth | code-made | none | `SFX.dig()` `main.js:568`, `sfx.js:57`. The kit has no digging sound |
| Chapter 2, "Learn the horn" | a horn call played, then your taps | code-made | none | `hornNote` `main.js:539`, `541`, `sfx.js:21`. The sound is synthesised; a recorded abeng is the better sound |
| Chapter 2, Nanny, far off on the high rock | nothing | engine | none | on purpose: Nanny never speaks and is only seen from far away |
| Chapter 3, the watch rock (about 1731) | a stronger wind | engine | `wind_breeze` | `watch` bed `main.js:809` |
| Chapter 3, "Look out over the valley" (soldiers far away) | a horn call, far, then another | code-made | none | `SFX.hornCall(CALLS.danger.notes, { far: 0.85 })` `main.js:655` |
| Chapter 3, passing the horn calls on | horns answering from the hills | code-made | none | `SFX.hornsAnswer(CALLS.ready.notes, 5)` `main.js:661` |
| Chapter 3, "Pick up a forked stick", "Set the forked stick" by the trenches | wood lifted and set, a dig | engine | `pickup`, `putdown` | see above; plus code-made `rustle` and `dig` |
| Chapter 3, Mama gives you the cloak of leaves | leaves rustling as it is put round you | code-made | none (kit has `cloth`) | `SFX.rustle()` `main.js:422`; the kit `cloth` is cloth, not leaves, so it would be a stand-in |
| Chapter 4, the fight: soldiers in single file come out of the mist | a drum and a trumpet, far | code-made | none | `drumMarch(4)` `main.js:705`, `trumpet`, `drumMarch(3)` `main.js:706`, `sfx.js:46` to `51`. A military snare and a bugle or trumpet are not in the kit |
| Chapter 4, the soldiers marching on the path | many boots on a dirt path | **NOT WIRED** (kit has `step_dirt`) | `step_dirt` | the column is not walked by `crowd-steps.js`; no steps play |
| Chapter 4, you blow "Now!": horns answer from every side | horns from every direction | code-made | none | `SFX.hornsAnswer(CALLS.now.notes, 6)` `main.js:711` |
| Chapter 4, guns flash from the bushes, the soldiers fire back at nothing | musket shots, near and far | kit | `musket` | `SFX.musket(far, pan)` `main.js:688`, `689`, `sfx.js:37` (through `musketShot`, `engine/sfx.js`) |
| Chapter 4, "Stay low!" | nothing special | engine | none | the shot bed only |
| Chapter 4, "All together": the bushes are cut away at one stroke | a swish and chop of many cutlasses and cut leaves | code-made | none (kit has `chop`) | `SFX.chop()` `main.js:720`, `sfx.js:59`; the kit `chop` is an axe |
| Chapter 4, the hillside is full of Maroons | a crowd roaring | code-made | none (kit has `crowd`, `applause`; cue `cheer`) | `SFX.cheer(0.16)` `main.js:723`, `cheer(0.2)` `main.js:726`, `sfx.js:60`: oscillator voices |
| Chapter 4, the soldiers run back down the mountain | boots on a path, a drum tap | code-made | none | `SFX.drumTap(0.1)` `main.js:726`; footsteps are NOT WIRED (see the march row) |
| Chapter 4, birds sing after | a couple of birds | code-made | none (kit has no bird) | `chirp()` twice `main.js:728` |
| Chapter 4, the fight overall, the shake under the guns | a low rumble | code-made | none | `rumble` bed 0.12 while firing `main.js:818`, `sfx.js:12` |
| Chapter 5, 1734, night: "The horn wakes you" | a horn call, twice, far | code-made | none | `SFX.hornCall('SSS', ...)` `main.js:736` |
| Chapter 5, the night town | crickets, a frog, the fire glowing | engine | `wind_breeze`, `crowd_walla` at 0.02; crickets are the engine's code-made bed; the frog is code-made | `town` bed with `night` `main.js:814`, frog `main.js:820` |
| Chapter 5, "Knock on the door" (three doors) | three knocks on a wooden door | code-made | none (kit has `thud`) | `SFX.knock()` `main.js:570`, `sfx.js:56` |
| Chapter 5, the back trail: small guns fire behind you every few seconds | a swivel gun's boom, far, with a flash | kit | `cannon` | `SFX.swivelBoom` `main.js:746`, `sfx.js:41`, through `cannonShot`. A swivel gun is small; the clip is a larger cannon: see Stand-ins |
| Chapter 5, the houses begin to glow and burn | fire roaring and crackling, growing | code-made | none (kit has `fire_loop`, `fire`) | the `fire` bed at 0.12 more while the guns fire `main.js:816`; `crackle()` `main.js:819`. The kit loops are unused |
| Chapter 5, climbing the back trail at the top at sunrise | dawn birds, wind | **MISSING** | none | `ridgeDawn` `main.js:753` plays no bird; search: dawn chorus tropical forest, CC0, loopable |
| Chapter 5, a card on what happened in 1734 | nothing | engine | none | silence under the card |
| Chapter 6, New Nanny Town, 5 August 1740 | wind, a quiet crowd, a stream by the town | engine | `wind_breeze`, `crowd_walla` | `newtown` bed `main.js:809` |
| Chapter 6, the stream beside the town | a brook | code-made | none (kit has `stream`, `river_loop`) | stream bed `main.js:815` (loudest near x 27) |
| Chapter 6, the cook fire near (-5, 5.4) | a fire crackling | code-made | none (kit has `fire_loop`) | `main.js:816` |
| Chapter 6, "Look at the paper" on the flat stone | the cloth sliding off, then paper | code-made | none (kit has `cloth`, `paper`) | look sound `cloth` is overridden by the game's own rustle `main.js:366`, `372`. The kit `paper` is not used |
| Chapter 6, "Read the paper": Nanny's name, the letters patent | nothing special | engine | none | the voiced reading and the card only |
| Chapter 6, the end card, and the Activities | nothing | engine | none | uiSound ticks only |

## Missing sounds (to copy to docs/TODO.md, "Sound still to do", when the owner agrees)

- **A real abeng (cow horn), several calls**: this is the biggest gap. The doc says a recording given with permission would be far better. Not a CC0 search item: it needs the owner's permission and a Maroon source. The sound is central: the horn game, the valley look, the fight and the 1734 night all use it.
- **Sugar cane rustling, dry leaves underfoot** (the estate field): search "sugar cane rustle", "dry leaves walking", CC0.
- **Slow boots on a dirt road and a lantern creaking** (the watchman): search "slow footsteps dirt road", "lantern squeak", CC0.
- **Dawn birdsong in a tropical mountain forest**, loopable (the climb, the ridge): search "dawn chorus forest", CC0.
- **Night insects, tree frogs and an owl** (recorded versions of the code-made ones): search "tropical night insects loop", "tree frog", "owl hoot", CC0.
- **A military side drum and a trumpet or bugle of the early 1700s**, short calls: search "snare drum march", "bugle call", CC0. Check the period before choosing.
- **A soil digging and tamping sound** (planting yams): search "shovel soil", "digging dirt", CC0. Maroons planted with hoes and digging sticks; any soft-earth digging is a stand-in.
- **A small swivel gun or small cannon**, short: search "small cannon shot", "swivel gun", CC0.

## Stand-ins (the kit has something close, but not the real thing)

- The swivel guns play the kit `cannon`, a larger cannon, at lower volume (`vol: 0.7`) and with distance. A swivel gun is much smaller.
- `musket` is a black powder gun recording (kit pack "gunshots", `Black Powder.wav`), for the soldiers' muskets and the Maroon guns alike.
- If `cloth` were used for the leaf cloak it would be a stand-in (cloth, not leaves).
- The town crowd bed is `crowd_walla` (a generic outdoor crowd), here for a small mountain town.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above. Not applicable: this game has no films run through `filmvoice.js`.
- [ ] Every new clip added to the kit is CC0 or public domain. Nothing was added to the kit by this sheet.
- [ ] Nobody has heard it yet. Not listened to on a phone or a desktop.

## Not wired but the kit has it

- Cook fires (Nanny Town, New Nanny Town) and the burning houses of 1734 (`main.js:816`, `819`): `fire_loop`, with `fire` for flare-ups, instead of or under the code-made fire bed and `crackle()`.
- The estate stream and the New Nanny Town stream (`main.js:815`): `stream` or `river_loop`.
- The Maroons' cheer when the soldiers run (`main.js:723`, `726`): `crowd` or `applause`.
- The paper on the stone (`main.js:372`, look sound `cloth` overridden): `paper`.
- The soldiers' boots in the column and as they run (chapter 4): `step_dirt` through `engine/crowd-steps.js`.
- The three knocks on the doors (`main.js:570`): `thud` could be mixed with the code-made knock.
- The bushes cut away (`main.js:720`): `chop` mixed with the code-made swish (the kit clip is an axe).
- The leaf cloak (`main.js:422`): `cloth` as a stand-in under the code-made rustle.
- People walking in the towns: pass `footKind` to `createAmbient` (`main.js:244`) so `step_grass` and `step_dirt` match the ground.
