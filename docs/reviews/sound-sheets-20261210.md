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

## Engine fixes (done 10 December 2026, owner: "yes")

1. **Look sounds**: `engine/look-sounds.js` has 56 names from the kit (`wind` and `bell` now use it) and the 13 games with their own `LOOK_SFX` fall back to it, so a look their table lacks is no longer silent.
2. **Background walkers' footsteps**: they follow the ground the player last walked on (`AU.lastFloor`); `tile` and `concrete` sound like stone.
3. **The cricket bed**: twelve games copied one place-beds loop that left it out. They now call `placeBeds(Q.beds, k)` (`engine/audio.js`), which drives crickets and lays a recorded bird loop and fire loop under the games' own chirps and crackles.
4. **A `jet` film cue** exists (`jet_roar`), and 23 more cue words were added (`node tools/audio/sfx-list.mjs --cues`). The `drum` cue is still used for gear thumps and gunfire in a few films; changing each film's cue to `thud`, `metal_slam`, `cannon` or `musket` is game-by-game work, still open.
5. **Fires**: every engine fire plays a shared recorded fire loop when the player is near any fire.
6. **Cart wheels** (`horse_wagon`) stay unwired: no film shows a moving cart.

Checked: all 26 games build, 394 tests plus the new engine-fix test pass, and the autoplayer ran Selassie, Morant Bay and Golden Table with no page errors (Morant Bay and Golden Table played the new bird and fire loops). Nobody has listened to any of it.

## Sounds the kit did not have, and what was found (10 December 2026)

Searching the rest of the CC0 archive.org collections (`Red_Library_*`, `SSE_Library_*`, `Designers-Choice-Collection-*`) filled most of the gaps: train brake squeal, rail clatter, a locomotive stopping with steam, daytime birds, a warm night with insects and frogs, a rooster, hens, an owl, radio static, a shortwave radio tuning, a teletype, Morse in a steady tone, a school bus idle (stand-in for a 1950s city bus), a bulldozer, a 1946 Buick and an old car horn. A **cow horn** is in as a **stand-in for the abeng**. They are in the kit and have film cue words, but **most are not placed in any game yet**: that is the NOT WIRED work in each sheet.

Still not found in any CC0 source: a real abeng, a conch shell, Nyabinghi drumming by real drummers, a Jamaican owl and Jamaican birdsong, a 1950s Jamaican city bus, any period Jamaican music (the kit has effects only), a baby crying, recorded rain, a chalk line, a trowel in cinders, flags flapping, a baton pass, firework rocket whistles, tin cans beaten with sticks, food sizzling, a hull dragged on sand, mud collapse, and rushing water in an iron pipe.

## Owner decisions (10 December 2026)

- **Rastafari drumming at the Parade and the airport (Selassie): add it, and make it Nyabinghi** (three drums: bass, fundeh, akete). Done as a **code-made stand-in** (`engine/drums.js`): no recording by Nyabinghi drummers exists in any free source I found, and the figure is a simple approximation, not a transcription. It plays far off and quietly at the Parade (louder near the visitors with drums) and at the airport. **Replace it with a recording made or approved by Nyabinghi drummers when one can be had.**
- **Unsourced drum and bell cues** (Xaymaca's moon and mutiny films, Hutchinson's morning film, Shark Papers' court, Tacky's spring and today films): **keep them.**
- Still open for the owner: Xaymaca's bird and owl levels look 20 to 60 times busier than other games'; Wax and Bass's doc promises a tune called "Yard Light" that nothing plays.
