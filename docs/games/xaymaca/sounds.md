# Xaymaca, 1503: sound sheet

Written 10 December 2026 from the code (`games/xaymaca/src/`), not from listening. Format: `docs/games/_sounds-template.md`. Kit: `node tools/audio/sfx-list.mjs`.

**Coverage:** 45 moments: engine 12, kit 22, code-made 6, NOT WIRED 1, MISSING 0, stand-in 4 (counts approximate, after the 10 December 2026 wiring pass).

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
| Shore, today | people's footsteps on sand and grass | engine | `step_sand`, `step_grass` | Engine fallback (`engine/crowd-steps.js`): walkers use the ground the player last walked on. Nothing to add in the game. |
| Carries: cassava bread, the basket of bread, the storage bread, the calabash | pick up, put down | engine | `pickup`, `putdown` | `engine/story.js` carry code and `engine/action-sound.js`. |
| Shore, the calabash | a gourd dipped in the stream and lifted | engine | `dip`, `pour`, `plop` | `fillSound` (the item is named calabash) when it is lifted and set down. The close-up filling scene itself is silent (next table row group). |
| Shore, crossing | the sea and the surf | engine | `sea_loop` | `Q.beds` sea 0.08 to 0.10, surf 0.05 (`places.js:913`, `1134`). |
| All places | wind | engine | `wind_breeze` | `Q.beds.wind` 0.04 to 0.06. |
| Maima by day, today | a few people about | engine | `crowd_walla` | `Q.beds.crowd` 0.03 and 0.02 (`places.js:502`, `1173`). |
| Menus, journal | page, goal ping, tap | engine | `page` plus tones | `uiSound`. |
| Maima by day, shore, today | birds | kit | `birds_day` (via `placeBeds`) plus code-made `chirp()` | **Levels fixed:** `bird` was 4, 6 and 5 and is now 0.12, 0.1 and 0.08 (`places.js:502`, `913`, `1173`), like the other games. |
| Maima at night | a night bird | code-made | none | `Q.beds.owl` now 0.5 (was 9, `places.js:502`): two soft sine tones; at that level about one pair a second. Other games use 0.3 to 0.8. Listen. No owl in the kit (see Missing). |
| Maima at night | the cooking fire | code-made | kit has `fire_loop`, not wired | `Q.beds.fire` 0.06 (`places.js:502`) calls `crackle()` at random. |
| Maima by day | Grandmother's cooking fire by the griddle | kit | `fire_loop` | `fire: 0.06` added to the day bed (`places.js:502`); a place-wide loop, quiet, not placed at the griddle. |
| Arrival film (Maima), 0.3 s | start chime | code-made | cue `begin` | `content.js:149`. Four soft notes from `cue()`. |
| Arrival film, 1 s | a gull over the bay | kit | cue `gull` (`gull`) | `content.js:149`. |
| Arrival film, 16 to 22 s | the two ships ground and are propped on poles | kit | cues `splash` (16 s), `gavel` (`thud`, 19 s), `creak` (21 s, already there) | `content.js:149`. |
| Arrival film, 21 s | timber creaking as the ships settle | kit | cue `creak` (`ship_creak`) | `content.js:149`. |
| Trade film (canoe out to the ships), 5, 7, 9, 11, 21, 23 s | paddles dipping | stand-in | cue `oars` (`oar_dip` and `oarlock`) | `content.js:160`. The cue plays three strokes of 1.1 s each with a rowlock knock; a Taino dugout is paddled with no rowlock (the doc: "no oar holes"). |
| Trade film, 14 s | a gull | kit | cue `gull` (`gull`) | `content.js:160`. |
| Trade film, 17 s | the ships' timbers | kit | cue `creak` (`ship_creak`) | `content.js:160`. |
| Trade film, 16 s | glass beads handed over | kit | cue `iron` (`clink`) | `content.js:160`. |
| Trade film, 22 s | a hawk's bell offered for a basket | kit | cue word `littlebell` (`bell_small`) | `content.js:160`; the game's `director.js` plays it when `sfxCue` does not know the word. |
| Depart film, 0.6, 3, 6 s | paddles | stand-in | cue `oars` (`oar_dip` and `oarlock`) | `content.js:172`. Same issue as the trade film. |
| Depart film, 1.5 s | a gull | kit | cue `gull` (`gull`) | `content.js:172`. |
| Crossing film, 2, 7, 16 s | paddles | stand-in | cue `oars` | `content.js:184`. Same issue. |
| Crossing film, 4.5 s | a splash | kit | cue `splash` (`splash`) | `content.js:184`. |
| Mutiny film (ten canoes leave), 3 s | a drum | kit | cue `drum` (`drum`) | `content.js:195`. **Not sourced**: the captions describe shouting on the ships; nothing in the game's doc puts a drum here. The owner should confirm or cut it. |
| Mutiny film, 8 and 12 s | ten canoes paddled away | stand-in | cue `oars` | `content.js:195`. Same rowlock issue. |
| Moon film (the eclipse), 6 and 30 s | fire in the village | kit | cue `fire` (`ignite`, `fire`, `wood_fall`) | `content.js:217`. The cue is "something burning down"; for cooking fires `fire_loop` fits better. |
| Moon film, 12.5, 18, 25.6 s | a drum | kit | cue `drum` (`drum`) | `content.js:217`. **Not sourced**, and the game's rule is no ceremonies (no areito). Ferdinand has people coming with food, "crying and lamenting", not drumming. The owner should confirm or cut it. |
| Moon film, 5 to 40 s | a low murmur from villagers watching the moon darken | kit | cue word `murmur` (`crowd_murmur`) | `content.js:217`, three 8 s bursts at 5, 20 and 32 s, in the game's `director.js`. |
| Leave film, 6 s | the new ship's timbers and sails | kit | cue `creak` (`ship_creak`) | `content.js:228`. |
| Leave film, 5 s | sails lifted and filling | kit | cue word `sails` (`cloth`) | `content.js:228`; `director.js` plays two cloth clips. |
| Leave film, 14 s | a gull | kit | cue `gull` (`gull`) | `content.js:228`. |
| Look: Grandmother's zemi | the cloth lifted | kit | `cloth` | `steps.js:76` now asks for `cloth` (was `wind`); engine `LOOK_SOUNDS.cloth`. No ceremony, no song. |
| Look: cassava bread on the griddle | a flat cake turned on hot clay, a soft hiss | code-made | none | `LOOK_SFX.sizzle`, `main.js:588`: two noise hits. No kit sizzle (see Missing). |
| Look: the ships from the rock, the new ship | wind on the hill, a far bird | kit | `wind`, `gull` | `LOOK_SFX.wind`, `main.js:591`. |
| Look: the hawk's bell | ting-ting-ting | kit | `bell_small` | `LOOK_SFX.bell`, `main.js:592`. |
| Look: the round house in 2026 | wind | kit | `wind` | `LOOK_SFX.wind`. |
| Look: the sign about the Taino | a page | kit | `page` | Own `page` entry removed; engine `LOOK_SOUNDS.page`. |
| Close-up: fill the calabash at the stream | the gourd dipped and filling | kit | `dip`, `bubble` | `steps.js:69` asks for `dip`; with no game entry the engine's `LOOK_SOUNDS.dip` plays it (the sheet's note that it was silent was out of date). |
| Shore, the stream by the stones | running water | NOT WIRED | `stream`, `river_loop` | `placeBeds` has no placed loop, and a place-wide stream would drown the shore. Needs an engine change (see below). |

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
- [ ] Nobody has listened to any of it: not listened to on a phone or a desktop. The 10 December 2026 wiring pass was built (`node tools/build.mjs xaymaca --dev`) and autoplayed with a clip-counter, which shows the kit clips fire and the page has no errors, not that they sound right.

## Not wired but the kit has it

- Shore stream by the stones: a placed `stream` or `river_loop` (the engine has place-wide beds only).
- Canoe paddles: the `oars` cue still plays a rowlock knock.
- The drums in the moon and mutiny films stay (owner decision, unsourced).
- The night owl bed was 9 and is now 0.5; nobody has listened to see if that is right.

Needs an engine change: a placed loop (`stream`, `fire_loop`) and an `oar_dip`-only cue for dugout paddles.
