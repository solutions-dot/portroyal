# The Pirates of Negril, 1720: handoff for the next session (4 December 2026)

Read first: `CLAUDE.md` (the owner's rules: no em dashes, plain words for ages 6 and up, check everything, fix in the engine), then `docs/games/pirates-negril.md` (the game's record and status), then this file. The sources are in `docs/games/pirates-negril/sources/` (the 1721 *Tryals of Captain John Rackam* and Johnson's 1724 *General History*), and the reading notes are in `docs/games/pirates-negril/notes/record.md`.

## What the game is
An **all-ages** game (`games/pirates-negril/`, six chapters): Tam, a fictional shipwright's boy at Port Royal, sees Rackam's pirate sloop take the trading sloop *Mary* at Dry Harbour (20 October 1720), is aboard when Barnet's sloop catches them off Negril Point at night (22 October), and is in the court at Spanish Town (November 1720) where Mary Read and Anne Bonny are sentenced and then spared by "pleading their bellies". The record is the 1721 *Tryals*. Johnson's 1724 book is shown as a legend and checked against it. **No hanging is shown, no betting, no gore. Tam never speaks.** It uses the Shark Papers kit (`engine/story.js` step table), so it follows the same pattern as the other games: tasks are only talk, carry, close-up look and cinematic. The owner does not want mini-games ("that does not follow the established pattern").

## State on `main` (merged 3 December 2026)
- On the menu as a **Preview** card (`menu/index.html`, `data-game="pirates-negril"`, `menu/pirates-negril.jpg`), after Port Royal. Merged by PRs 222 and 223.
- 6 chapters, 40 steps, 4 carries, 9 close-up looks, 4 films (yard, drybay, negril, sentence), 20 journal pages, a quiz, 4 places (quay, deck by day, deck by night, court).
- **Own bodies for every person** (`pn_*`, 22 bodies built with the repo's own builder; no Shark Papers bodies remain).
- **83 character lines recorded** (10 voices), 52 narrator clips (films, cards, looks), 4 original film scores, lip tracks, all balanced to -19 LUFS.
- Checks at the last run: `?test=audit`, `held`, `layout` all 0 in every place; `?auto=1` reaches `AUTO END 64` with no page errors; `npm test` 368 pass. `?test=walkers` and `?test=skin` were clean on 3 December (before the last places pass); `?test=cloth` is **not** clean (see open work).

## How to run and check
```bash
npm install
node tools/build.mjs pirates-negril --dev          # dev build with ?test views and the autoplayer
python3 -m http.server 8765                        # serve the repo root (a container restart kills it: start it again)
# http://localhost:8765/games/pirates-negril/site/?test=audit    (also held, layout, cloth, walkers, skin)
# http://localhost:8765/games/pirates-negril/site/?auto=1        (the autoplayer: wait for "AUTO END 64" in #autolog)
# pictures:  ?shot=<step>  ?shot=film&key=<yard|drybay|negril|sentence>&at=<seconds>  ?shot=look&key=<look>&at=<seconds>  &c=x,y,z&l=x,y,z for any camera
```
- Headless Chromium (Playwright is installed globally): launch with `args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']` and import it with `createRequire(import.meta.url)('playwright')` (a plain ESM import fails).
- A test view finishes when `window.__RESULT` is an array (the game sets the page title to `FLOW 0` in headless, which is **not** a result: do not trust `tools/review/run-test.mjs` for this game, it printed `FLOW 0` for every view. Read `window.__RESULT` instead). Audit, held and layout each take a few minutes; cloth takes about 12.
- Run `?test=audit` last, after any change to a place. It finds people inside walls, parts that cut into each other, a post in the player's face at the first view (within 1.3 m, `engine/audit.js`), and passes narrower than 0.9 m (`engine/audit-passage.js`). Every place must be 0.

## Code map (`games/pirates-negril/src/`)
`content.js` (title, six chapters, talks, journal, cards, quiz, the four films with captions and camera paths, voice moods), `steps.js` (the story table, `TASKS`, `LOOKS`), `places.js` (the four places: `quay()`, `deck({night})`, `court()`, plus `gunFx`, royal arms, a canvas helper `cv`), `ships.js` (hulls from `lines()` and `hull()`, `sloopShip()`, a Navy `twoDecker()`), `cast.js` (who is who, `CROWD`), `props.js`, `director.js` (films, forked from Shark Papers, wired to scores through `FV.syncScore`), `dev.js` (all `?test` and `?shot` views), `main.js`. The cask is the shared `engine/cask.js` (`buildCask`), used by 17 games now.

## Tools
- **People:** `tools/pirates-negril/people/pn_*.json` are recipes. `BPY_PYTHON=/tmp/venv/bin/python3 MAKEHUMAN=/tmp/mh/makehuman node tools/pirates-negril/build-people.mjs [name]` builds one (about 3 s). The environment for it is not in the repo and **a new container loses it**: `python3 -m venv /tmp/venv && /tmp/venv/bin/pip install bpy==5.3.0`, install the MPFB extension 2.0.18 from `extensions.blender.org` with `bpy.ops.extensions.package_install_files(repo='user_default')`, and `git clone` MakeHuman to `/tmp/mh`.
- **Voices:** `tools/audio/pirates-negril-cast.mjs` (46 story lines, 10 voices), `again-cast.mjs`, `shared-voice.mjs`, `card-text.mjs`, `voice-script.mjs` (the `RESPELL` list: a hard word is respelled in the voice script only, never on screen), `delivery.mjs` (per-film mood and speed). Voices were made with the Cartesia MCP (`text_to_speech`, mp3 64 kbps 44.1 kHz). Index: `games/pirates-negril/site/voices/index.json`. After any new clip: `node tools/audio/balance-dir.mjs pirates-negril --write` (then run it again: it must say `0 to change`), `node tools/audio/lipsync.mjs pirates-negril --all`, then `--check`, then `node tools/audio/coverage.mjs pirates-negril` (must say 0 without a recording).
- **Scores:** `python3 tools/audio/make-score.py pirates-negril` writes `site/scores/score-<film>.mp3` (original, synthesised, no samples; the `pirates-negril` palette is in the script).
- **Character sheets (rule 15):** `node tools/review/full-check.mjs pirates-negril <ids> anims=Idle,IdleM,Walk,TalkM1,Talk1,PickUp`.

## Decisions the owner has made
- Fun with pirate **ships and outfits** (Port Royal does not touch pirates in detail), but tasks stay story tasks.
- The cast and voices were heard and approved ("those voices seem fine"), except Anne Bonny (a placeholder, see below).
- Barrels: the detailed cask (curved staves, six hoops, plank head, bung) is the one for **every** game now (`engine/cask.js`).
- Gun flash and smoke are shown at Dry Harbour and Negril (sprites in `places.js` `gunFx`); nobody falls, nobody is hit.
- Clear walking paths on the deck and nothing standing in the player's way ("no object obstruction"); the court's prisoners' dock must not look like a cage (it is now a panelled wooden pen with a gate).
- The game is **live on the menu** as a Preview.

## Open work, most useful first
0. **Body rebuild (4 December 2026, later session).** Blender setup works (bpy 5.3 in /tmp/venv, MPFB 2.0.18 zip from extensions.blender.org via `package_install_files`, MakeHuman at /tmp/mh). Changes: `neckmask` on pn_bonny (also `necktuckdepth 1.6`), pn_read, pn_fetherston, pn_barnet, pn_norris; `coathem` 0.14 (was 0.04) on pn_judge, pn_merchant1, pn_merchant2, which removed the seated breeches-through-coat marks (150 to 338 before). Full sheets looked at (Idle, SitIdle, TalkM1 or Walk; front, three-quarter, side, back; torso and neck close ups; phone and crowd copies) for bonny, judge, merchant1, merchant2, read, fetherston, barnet, norris. Still visible: pn_read has red cloth marks at the neck (yoke under the facing, up to 7 mm) in every pose; pn_bonny yoke 4 to 6 mm and one 27 mm shirt point in a stride; merchant1, barnet 2 to 5 mm collar points; fetherston and merchant2 show a ragged, zig-zag lower edge on the cravat in the neck close ups; seated coat skirts fan out wide at the back. pn_dorothy and the other bodies (crew, seamen, rackam, etc.) were not touched or checked. Wax and Bass bodies not done.
1. **People's cloth marks** (`?test=cloth` on 3 December): `pn_bonny` 18 and `pn_read` 32 (coat neck: the body shows through the facing, collar yoke and scarf ends, 5 to 9 mm), `pn_judge` 338 and `pn_merchant1` and `pn_merchant2` 150 to 190 seated (breeches through the coat's skirt), `pn_dorothy` 10 (shoes 12 points at 3 mm, collar), `pn_fetherston`, `pn_barnet`, `pn_norris` single points of 13 to 17 mm in a head turn or a nod. They need the recipes in `tools/pirates-negril/people/` changed (the coat cut, `collar:false` for round necks, a longer coat for seated men), the bodies rebuilt, and **every sheet looked at** (rule 15: front, three-quarter, side and back, standing, walking and seated, the neck close up, phone and crowd copies). Say which people and poses were looked at.
2. **Clothes of 1720:** every coat is the 1690 cut (a stand-in); Mr Norris and the Governor have white hair instead of a wig; the Governor's robe is a scarlet coat; the court clerk and dock have no gowns. Sources to look at: Royal Museums Greenwich, Rediker's *Villains of All Nations*, Woodes Rogers.
3. **Anne Bonny's voice** is a library voice (Jessica) used as a placeholder; a light-skinned young woman's voice is wanted. Also listen to Hosea's "Pirates! They have the Mary now, Tam." and "Quiet, now." (speech-to-text heard them wrongly in three takes), and the narrator line "Today, the trading sloop, Mary, sails for the north coast." (re-recorded once).
4. **Stand-ins to replace** (rule 3): no drawing of the *Mary*, Rackam's sloop or Barnet's is known (hulls, paint and sails are general); the Navy two-decker is the kit's shape redrawn for about 1720 but is no one ship; the Spanish Town court room is a general colonial court (no plan of the 1720 court-house is known); the royal arms are those of 1714 to 1801. The sentence film's first shot still reuses a Shark Papers path in part.
5. **Phone layout** (checked 4 December 2026, second session): `?test=layout` is 0 in every place and for the UI at 390x844 and 844x390 (touch, mobile emulation). Looked at in numbers only, not in screenshots.
6. **The cloth, walkers and skin views** should be run again after the last places pass (nothing in bodies changed, so they should match 3 December).
7. **Reviewer:** a maritime or Jamaican heritage reviewer (Jamaica National Heritage Trust, the Institute of Jamaica's Maritime Museum, a Port Royal heritage society) has not been chosen.
8. **Open questions for the owner** (still undecided, from the design): the working title ("Quarter!" and "The Sloop at Dry Harbour" were alternatives), whether to tell more of the women's cross-dressing story (proposed: the court's words only, plus one journal page on the legend), and whether the boy should instead be aboard Barnet's sloop.
9. Helsinki 1952 (`docs/games/helsinki-1952.md`) is **not** built here: the owner is building it in another chat. The horse racing and Mary Seacole games are design only (`docs/games/horse-racing.md`, `docs/games/seacole.md`, `docs/plans/next_games.md`).

## Rules that bit during this build (so they do not bite again)
- A bundler does not flag an undefined name: when a change adds a call to a shared helper, add the import in the same edit and look for `... is not defined` in the page console. `tests/regressions.mjs` now checks the cask import in every game.
- An upright mast counts as "a tree through the hull" in the audit: the *Mary*'s mast is raked 0.045 (`lean()` in `deck()`).
- Test the first view of every place from the **player's** start, not only from `Q.view`: a post, a bookshelf or a hat near the start fails the audit.
- Never put a camera path inside a prop: the yard film's first shot started inside the hull on the stocks. Take a frame of every film at several seconds (`?shot=film&key=...&at=...`) after changing a place.
- A mooring line, spar or rail must end on something. Look at every rope from the side as well as the front.
- Voices: a name or a hard word that the speech-to-text check mishears is a real slur only if a second model also mishears it. Re-record once, slower, with a comma; do not audition endlessly (the owner keeps credits low).
- Do not merge to `main` unless the owner asks; stack work on a branch and open a PR. The last two PRs (222, 223) were merged on explicit request.

## Branches
Work was on `claude/elegant-hopper-byxu36` (and `claude/youthful-meitner-lvogzn` for PR 222). Both are merged to `main`; start any new work from `main`. Commit as `Claude <noreply@anthropic.com>` with the trailers the session asks for.
