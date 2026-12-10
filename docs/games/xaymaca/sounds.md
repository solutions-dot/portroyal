# Xaymaca, 1503: sound sheet

Written 10 December 2026 from the code (`games/xaymaca/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 45 moments: engine 11, kit 11, code-made 10, NOT WIRED 9, MISSING 0, stand-in 4. Of the 10 code-made, 6 have a fitting kit sound that is not wired.

This is an all-ages game. Nothing violent is shown, and nothing violent is to be added. The game's own rules matter for sound too (`docs/games/xaymaca.md`): sacred objects may be shown but never ceremonies, no Taino word or song is invented, and Columbus has no invented words. So no chant, no song and no spoken Taino is on this sheet, and a drum is only listed where the code already plays one (and flagged).

## Sounds the game needs

Places: **maima** (the village by day, chapters 1, 4 and 6), **night** (Maima at night, chapter 5), **shore** (the beach and stream, chapters 2 and 3), **crossing** (a loaded canoe on the open sea), **today** (Seville Heritage Park, 2026, chapter 7).

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| Maima, night | your footsteps on packed earth | engine | `step_dirt` | `stepSound(Q.floor)`: maima and night "dirt" (`places.js:501`). |
| Shore | your footsteps on sand | engine | `step_sand` | shore "sand" (`places.js:912`). |
| Crossing | steps on the canoe's boards | engine | `step_wood` | crossing "wood" (`places.js:1133`). |
| Today | your footsteps on grass | engine | `step_grass` | today "grass" (`places.js:1172`). |
| All places | other people's footsteps | engine | `step_dirt` | `engine/crowd-steps.js`. Always dirt. |
| Shore, today | people's footsteps on sand and grass | NOT WIRED | `step_sand`, `step_grass` | `createAmbient(...)` at `main.js:220` and `221` has no `footKind`. |
| Carries: cassava bread, the basket of bread, the storage bread, the calabash | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Shore, the calabash | a gourd dipped in the stream and lifted | engine | `dip`, `pour`, `plop` | `fillSound` (the item is named calabash) when it is lifted and set down. The close-up filling scene itself is silent (next table row group). |
| Shore, crossing | the sea and the surf | engine | `sea_loop` | `Q.beds` sea 0.08 to 0.10, surf 0.05 (`places.js:913`, `1134`). |
| All places | wind | engine | `wind_breeze` | `Q.beds.wind` 0.04 to 0.06. |
| Maima by day, today | a few people about | engine | `crowd_walla` | `Q.beds.crowd` 0.03 and 0.02 (`places.js:502`, `1173`). |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Maima by day, shore, today | birds | code-made | none | `chirp()` from `audioTick` (`main.js:1034` onward). **The levels look too high:** `bird` is 4, 6 and 5 (`places.js:502`, `913`, `1173`) where the other games use 0.03 to 0.14, and the code makes one chirp per `bird * 0.06` chance per tenth of a second, so about 2 to 4 chirps a second. Listen before trusting it. No kit birdsong (see Missing). |
| Maima at night | a night bird | code-made | none | `Q.beds.owl` 9 (`places.js:502`): two soft sine tones; at that level about one pair a second. Other games use 0.3 to 0.8. Listen. No owl in the kit (see Missing). |
| Maima at night | the cooking fire | code-made | kit has `fire_loop`, not wired | `Q.beds.fire` 0.06 (`places.js:502`) calls `crackle()` at random. |
| Maima by day | Grandmother's cooking fire by the griddle | NOT WIRED | `fire_loop` | The griddle and fire are built in the village; the day bed has no fire. A quiet loop at the fire would suit it. |
| Arrival film (Maima), 0.3 s | start chime | code-made | cue `begin` | `content.js:149`. Four soft notes from `cue()`. |
| Arrival film, 1 s | a gull over the bay | kit | cue `gull` (`gull`) | `content.js:149`. |
| Arrival film, 16 to 22 s | the two ships ground and are propped on poles | NOT WIRED | `thud`, `wood_fall`, `ship_creak`, `splash` | The captions say they steer onto the sand and are propped up. The kit has soft grounding and timber sounds; nothing plays. |
| Arrival film, 21 s | timber creaking as the ships settle | kit | cue `creak` (`ship_creak`) | `content.js:149`. |
| Trade film (canoe out to the ships), 5, 7, 9, 11, 21, 23 s | paddles dipping | stand-in | cue `oars` (`oar_dip` and `oarlock`) | `content.js:160`. The cue plays three strokes of 1.1 s each with a rowlock knock; a Taino dugout is paddled with no rowlock (the doc: "no oar holes"). |
| Trade film, 14 s | a gull | kit | cue `gull` (`gull`) | `content.js:160`. |
| Trade film, 17 s | the ships' timbers | kit | cue `creak` (`ship_creak`) | `content.js:160`. |
| Trade film, 16 s | glass beads handed over | NOT WIRED | `clink` | Caption: "Bread for beads. Red and yellow glass." No sound. |
| Trade film, 22 s | a hawk's bell offered for a basket | NOT WIRED | `bell_small` | Caption: "a little bell". No sound at the moment. |
| Depart film, 0.6, 3, 6 s | paddles | stand-in | cue `oars` (`oar_dip` and `oarlock`) | `content.js:172`. Same issue as the trade film. |
| Depart film, 1.5 s | a gull | kit | cue `gull` (`gull`) | `content.js:172`. |
| Crossing film, 2, 7, 16 s | paddles | stand-in | cue `oars` | `content.js:184`. Same issue. |
| Crossing film, 4.5 s | a splash | kit | cue `splash` (`splash`) | `content.js:184`. |
| Mutiny film (ten canoes leave), 3 s | a drum | kit | cue `drum` (`drum`) | `content.js:195`. **Not sourced**: the captions describe shouting on the ships; nothing in the game's doc puts a drum here. The owner should confirm or cut it. |
| Mutiny film, 8 and 12 s | ten canoes paddled away | stand-in | cue `oars` | `content.js:195`. Same rowlock issue. |
| Moon film (the eclipse), 6 and 30 s | fire in the village | kit | cue `fire` (`ignite`, `fire`, `wood_fall`) | `content.js:217`. The cue is "something burning down"; for cooking fires `fire_loop` fits better. |
| Moon film, 12.5, 18, 25.6 s | a drum | kit | cue `drum` (`drum`) | `content.js:217`. **Not sourced**, and the game's rule is no ceremonies (no areito). Ferdinand has people coming with food, "crying and lamenting", not drumming. The owner should confirm or cut it. |
| Moon film, 5 to 40 s | a low murmur from villagers watching the moon darken | NOT WIRED | `crowd_murmur` | Optional. The captions and acts show people pointing and stepping back; only the fire cue and the (unsourced) drum play. |
| Leave film, 6 s | the new ship's timbers and sails | kit | cue `creak` (`ship_creak`) | `content.js:228`. |
| Leave film, 5 s | sails lifted and filling | NOT WIRED | `cloth` | The caption: "The new ship lifts its sails." |
| Leave film, 14 s | a gull | kit | cue `gull` (`gull`) | `content.js:228`. |
| Look: Grandmother's zemi | the cloth lifted | code-made | kit has `cloth`, not wired | `LOOK_SFX.wind`, `main.js:589`: a noise gust and a gull cry, which is not the sound of a cloth being lifted. |
| Look: cassava bread on the griddle | a flat cake turned on hot clay, a soft hiss | code-made | none | `LOOK_SFX.sizzle`, `main.js:588`: two noise hits. No kit sizzle (see Missing). |
| Look: the ships from the rock, the new ship | wind on the hill, a far bird | code-made | kit has `wind`, `gull`, not wired | `LOOK_SFX.wind`, `main.js:589`. It is a noise gust and `gullCry()` (which plays kit `gull`). |
| Look: the hawk's bell | ting-ting-ting | code-made | kit has `bell_small`, not wired | `LOOK_SFX.bell`, `main.js:590`: ten sine tones. |
| Look: the round house in 2026 | wind | code-made | kit has `wind`, not wired | `LOOK_SFX.wind`, `main.js:589`. |
| Look: the sign about the Taino | a page | code-made | kit has `page`, not wired | `LOOK_SFX.page`, `main.js:591`: one noise hit. |
| Close-up: fill the calabash at the stream | the gourd dipped and filling | NOT WIRED | `dip`, `bubble`, `pour`, `stream` | `steps.js:69` asks for the look sound `dip`, but `LOOK_SFX` has no `dip` (`main.js:587` to `592`), so the close-up is silent. A `water` sound (rush and gulps) is defined at `main.js:592` and never asked for. |
| Shore, the stream by the stones | running water | NOT WIRED | `stream`, `river_loop` | A stream is built at `places.js:931`; nothing plays for it. |

## Missing sounds (copied to docs/TODO.md)

- Birdsong of a Jamaican hillside by day (Maima, shore, 2026 park). Search: "tropical birds morning", "Caribbean birdsong", CC0.
- A night bird or owl, soft and far (Maima at night). Search: "owl hoot distant", "tropical night bird", CC0, under 3 s.
- A hot clay griddle with a flat cake turned on it: a soft sizzle. Search: "pan sizzle soft", "frying bread", CC0, 2 s.
- A paddle dipping into water with no rowlock knock (for the dugout canoes). Search: "canoe paddle water", "paddle stroke", CC0, 3 strokes. Until then the `oars` cue plays `oar_dip` and `oarlock`; a variant that plays only `oar_dip` would be correct for these canoes.
- Optional: a shell or wooden rattle or a maraca, only if a source describes it in the scenes; none is described now.

## Stand-ins (the kit has something close, but not the real thing)

- `oar_dip` plus `oarlock` for paddles on dugout canoes (the rowlock knock is wrong for the period).
- `drum` for the eclipse and the mutiny (not sourced; flagged above).
- `fire` (ignite, burn, a beam falling) for village cooking fires at night.
- A code-made wind gust plus a gull cry for lifting the cloth from the zemi.

## Checked

- [x] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on 10 December 2026.
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first: `director.js:148`, yes; `begin` is a chime).
- [ ] No new clip was added to the kit by this sheet.
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop.

## Not wired but the kit has it

- Calabash close-up: `steps.js:69` says `sound: "dip"` but `LOOK_SFX` has no `dip`; use the kit `dip`, `bubble`, `pour` (`engine/look-sounds.js` already has a `dip` look) or point it at the existing `water`. This is the plainest fix.
- Stream by the stones: `stream` or `river_loop` placed at `places.js:931`.
- Hawk's bell look and the trade film's little bell at 22 s: `bell_small`.
- Glass beads in the trade film at 16 s: `clink`.
- Arrival film grounding and props: `thud`, `wood_fall`, `ship_creak`, `splash` (`content.js:149`).
- Leave film sails at 5 s: `cloth` (`content.js:228`).
- Zemi look: `cloth`. Sign look: `page`. Wind looks: `wind` (`main.js:588` to `591`).
- Fires, day and night: `fire_loop` instead of random `crackle()` (`places.js:502`).
- Shore and today: `footKind` for `step_sand`, `step_grass` (`main.js:220`, `221`).
- Canoe paddles: an `oar_dip`-only variant of the `oars` cue (`engine/sfx.js:110`), so no rowlock knock plays.
