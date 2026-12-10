# Sound sheets for all 26 games (10 December 2026)

Every game now has `docs/games/<game>/sounds.md`, written from `docs/games/_sounds-template.md` (CLAUDE.md rule 24). Each sheet lists the moments of the game and what plays each one: **engine** (plays with no game code), **kit** (the game plays a recorded sound), **code-made** (a synthesised sound), **NOT WIRED** (silent or code-made, though the kit has a fitting recording), **MISSING** (the kit has nothing) and **stand-in** (a recording of something close). They were made by reading the code, not by playing the games. **Nobody has listened to any of it.** The counts below are hand tallies from the sheets' own reports (engine / kit / code-made / NOT WIRED / MISSING / stand-in), so treat them as a guide.

| Game | Engine | Kit | Code-made | Not wired | Missing | Stand-in | Best finding |
|---|---|---|---|---|---|---|---|
| Eventide | 17 | 0 | 19 | 3 | 4 | 0 | burning ward uses code-made crackle, kit has `fire_loop` |
| Garvey | 23 | 0 | 15 | 3 | 2 | 0 | hand press, ship's bell and gramophone are code-made, kit has `press_machine`, `bell`, `needle_drop` |
| Selassie | 25 | 0 | 8 | 7 | 6 | 0 | DC-6 engines are brown noise, kit `prop_idle` and `prop_cruise` unused; welcome and salute have no crowd |
| Helsinki 1952 | 4 | 8 | 4 | 10 | 2 | 2 | no starting pistol, no footfalls in any race |
| Independence | 8 | 9 | 4 | 7 | 7 | 2 | bells are sine tones; footsteps always `sand` |
| Mr Brown | 4 | 4 | 5 | 7 | 1 | 3 | school bell code-made; `riff()` bypasses the audio master |
| Port Royal | 10 | 14 | 9 | 11 | 1 | 1 | tavern and warehouse doors silent; hearth, coins, swimming silent |
| Kendal | 18 | 5 | 17 | 7 | 2 | 3 | the crash is code-made, kit has `crash`, `metal_slam`, `wood_break` |
| Bog Walk | 14 | 3 | 24 | 2 | 1 | 0 | tube water, drips, torches code-made; its mules may be silent (no `loadBeasts` call found) |
| Nanny | 15 | 2 | 25 | 1 | 3 | 0 | biggest missing sound is a real abeng |
| Tivoli | 13 | 3 | 6 | 9 | 4 | 0 | none of its three films has a `sounds` list |
| Melissa | 10 | 10 | 24 | 1 | 1 | 0 | 17 code-made rows have a fitting kit sound; no door opens |
| Windrush | 21 | 7 | 5 | 2 | 4 | 2 | liner whistle is a foghorn stand-in |
| Air Jamaica | 12 | 9 | 20 | 1 | 2 | 0 | cockpit and cabin play only a code-made hum; last-landing `jet` cue is code-made noise |
| Hutchinson | 9 | 8 | 19 | 7 | 1 | 5 | watched-stretch gunshot could use `musket` |
| Rose Hall | 5 | 3 | 21 | 1 | 0 | 2 | pages film uses cue `leaf` (code-made), kit has `page` |
| Shark Papers | 8 | 10 | 9 | 4 | 1 | 2 | catch film plays `drum` where `splash`, `thud`, `ship_creak` belong |
| Morant Bay | 9 | 22 | 22 | 3 | 0 | 4 | night crickets are set but never driven |
| Xaymaca | 11 | 11 | 10 | 9 | 0 | 4 | the calabash look asks for look sound `dip`, which the game's own table lacks, so it is silent; paddles play a rowlock knock, wrong for dugout canoes |
| Tacky | 14 | 11 | 8 | 9 | 5 | 4 | `fire` cue ("burning down") used for furnaces and campfires |
| Kemps Hill | 12 | 10 | 6 | 11 | 5 | 4 | `creak` looks silent; `cricket` bed never driven |
| Pirates of Negril | 13 | 9 | 5 | 12 | 5 | 4 | guns and broadside are cued as `drum`, kit has `cannon`, `cannon_hit`, `boom` |
| Golden Table | 14 | 7 | 6 | 14 | 6 | 4 | five looks silent; a `sea` bed plays surf under a river |
| Star Ariel | 12 | 8 | 6 | 10 | 6 | 4 | the radio room has only room tone (Morse key, static, fan, clock all missing) |
| Sangster | 10 | 5 | 3 | 8 | 4 | 4 | Ministry steps are code-made (floor is "tile", engine has no "tile"); Black River film is thin |
| Wax and Bass | 10 | 6 | 14 | 12 | 6 | 3 | the kit has no music, so no tune plays through any speaker box |

## Engine fixes that would help many games at once (rule 10)

These came up in several sheets. None is done yet.

1. **Look sounds.** `LOOK_SOUNDS.wind` and `LOOK_SOUNDS.bell` in `engine/look-sounds.js` ignore the kit's `wind` and `bell`. Several games (Air Jamaica, Tacky, Kemps Hill, Pirates, Golden Table, Star Ariel) keep their own `LOOK_SFX` table, which shadows the kit-backed `lookSound`, so a look that names an entry the table lacks plays nothing.
2. **Background walkers' footsteps.** `createAmbient` is given no `footKind` in Kendal, Nanny, Sangster and others, so every background walker plays `step_dirt`. The kit has `step_stone` and `step_wood`. `stepSound` also has no "tile" ground (Sangster's Ministry).
3. **The `cricket` bed** is set but never driven in Morant Bay, Kemps Hill, Wax and Bass and Sangster, so those night scenes have no crickets.
4. **A `jet` film cue** does not exist in `sfxCue` (Air Jamaica's last landing plays code-made noise); the kit has `jet_roar`. The `drum` cue is also used for gear thumps, hammer blows and gunfire where `thud`, `metal_slam`, `hammer`, `musket` or `cannon` fit.
5. **Fires are built but silent** in several games; `fire_loop` and `fire` exist.
6. **Cart wheels** (`horse_wagon`) are unwired in all of them, correctly: no film shows a moving cart.

## Sounds the kit still does not have (collected from the sheets)

A real abeng; a conch shell; a train brake squeal and rail clatter; rushing water in an iron pipe; mud collapse; dawn birdsong and Jamaican birds; an owl; hens; ceiling fans and clocks; a Morse key, radio static and wireless hum; a diesel bus, bulldozer, fire engine and period car engines; a 1950s bus; a piston-airliner landing; a baby crying; recorded rain; a hull dragged on sand; a chalk line, trowel in cinders, flags flapping and a baton pass; radio static; firework rocket whistles; tin cans beaten with sticks; food sizzling; an evening hymn and any music through a speaker box (the kit has no music).

## Decisions for the owner (found in the sheets)

- Rastafari drumming at the Parade and the airport (Selassie): sourced by the Gleaner's 1966 report, but a faith practice, so it is not added without your word.
- Drums and bells in Xaymaca's moon and mutiny films, Hutchinson's morning film, Shark Papers' court and Tacky's spring and today films have no source in the game docs. Keep or cut?
- Xaymaca's bird and owl levels look 20 to 60 times busier than other games.
- Wax and Bass's doc promises a tune called "Yard Light", but nothing plays it.
