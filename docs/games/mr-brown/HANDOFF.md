# Mr Brown, 1970: handoff for the next session (4 December 2026)

Read first: `CLAUDE.md` (owner rules, no em dashes, plain words, checks), `docs/games/mr-brown.md` (the game's record; start with "Build status", then Pass 9, 10 and 11), `docs/games/folklore.md` and the script `docs/games/mr-brown/script.md`.

## What the game is
A **Mature 13+ Folklore** story (`games/mr-brown/`): the 1970 Kingston rumour of a coffin on three wheels driven by three John Crows, told through a fictional girl, in six chapters (yard, lane, the chase, "Nobody Saw It" at dusk, the yard again, the lane again). All six play. It is on the menu. Real people are not given invented words beyond what the doc allows; facts must be sourced (rule 3).

## Branches and how work is stacked
- Work is on `claude/mr-brown`. The owner also asked for every commit to be **cherry-picked onto `claude/fervent-faraday-bz9fv5`** (fetch it, `git worktree add --detach /tmp/wt-ff FETCH_HEAD`, `git cherry-pick`, `git push origin HEAD:claude/fervent-faraday-bz9fv5`, remove the worktree). That branch also holds `games/tacky` (not part of this game). On 4 December 2026 the owner said they are working on another branch and will stack on this one.
- Never push to `main` unless asked. Commit as `Claude <noreply@anthropic.com>` with the trailers the session asks for. Last commit on both branches: "Mr Brown: rebuilt feet for the yard and dusk crows, textured wheel ruts, lit shop windows at dusk, far radio..." (`57b8a0c0` on `claude/mr-brown`).

## How to run and check
```bash
npm install
node tools/build.mjs mr-brown --dev     # dev build with ?test views
python3 -m http.server 8765             # serve the repo root (a container restart kills it)
# http://localhost:8765/games/mr-brown/site/?test=all    (also ?test=audit, ?shot=yard)
```
- `?test=all` must print FLOW 0, RESUME 0, HELD 0, CLOTH 0, WALKERS 0, AMBIENT 0, and every place `?test=audit` 0. LAYOUT shows 6 only because the dev `#autolog` covers panels at 900x600 (a test artifact). `npm test` passes (369) as of the last full run.
- Headless Chromium with swiftshader: `chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })`. In dev the page exposes `window.__mb` (scene, renderer, camera, THREE, PAR, Y, LANE, setPlace, setLight, setDusk, setStage, auditWalk, ...). Scripts like these were kept only in a session scratchpad, so rewrite them as needed.
- The `?test=all` run takes several minutes: run it in the background.

## Code map (`games/mr-brown/src/`)
`main.js` (flow, lighting `setLight`, people, ambient life, `frame()`), `content.js` (cast, talks, looks, journal), `yard.js` (the yard, the John Crow scan, `measure()`, `cutCopy()`, `mendCrow()`), `lane.js`, `parade.js` (the road, coffin, crows' capes and hats, crowd, wheel ruts, dusk crows), `landmarks.js`, `props.js`, `details.js` (shop windows and street details), `ui.js`. People bodies are borrowed from the 1966 Selassie and Air Jamaica games plus `tools/mrbrown/people/mb_schoolboy70.json`.

## Decisions the owner has made
- **Leave the coffin alone** (a plain box cart; "i like it", 4 December 2026).
- The crows wear **mourning capes** over their real shape, not fitted coats (`CROW_DRESS = 'cape'` in `parade.js`); top hats tip on the head; the Little Crow is red and easy to see.
- The John Crow is a real CC BY turkey vulture scan (credited); its feet and underside are rebuilt (`mendCrow`).

## Open work (most important first)
1. **Streets from 1970 photographs.** The road, lane and yard are boxes. Photographs to model from are listed under "Research for the 1970 look" in `docs/games/mr-brown.md` (National Library of Jamaica collection). They were looked at on 4 December 2026 (see the doc: only downtown commercial streets, none shows a yard or lane, two are 1910s to 1920s). Ward Theatre and Coke Church are not built. Rule 3 applies: model real places on sources.
2. **Rule 15 full character check** (`node tools/review/full-check.mjs mr-brown <ids> anims=...`, every sheet cell looked at) for Auntie Dell (`aj_mum`), Mr Hinds (`aj_hines`), Cecil (`sel_crowdman66`), Dawn (`sel_girl66`), Winnie (`sel_boy66`), and the crowd and phone copies. Bodies come from 1966 and 1969 games and are not checked against 1970 dress. Find which two women look alike (the earlier "same pink dress" note may be wrong).
3. **Dusk:** real long shadows, a graded light on people; the dusk crows and the new fidgets and far radio have not been looked at or heard by a person.
4. **Performance:** Parade draw calls and a real-phone frame rate are unmeasured (see "Phone cost of Parade" in the game doc).
5. **Needs a person, not code:** a listening pass over the scores and voice lines; the *Daily Gleaner* 28 and 29 October 1970 and Katz, *People Funny Boy*, pp. 117 to 118, at source; the single's release date and label; a Jamaican reader who remembers 1970.
6. The far flock in "The Sky" is still `makeFlier()` (built from solids), not the scan.

## Traps already hit
- Wall textures set after load used to throw `texSubImage2D` errors; fixed in `engine/building-tex.js` (dispose before swapping the image).
- Things sat 1 to 2 cm in the road: use `ROAD_Y = 0.012` in `parade.js`.
- Fixes for faults that can happen in more than one game belong in `engine/`, not in the game (rule 10).
- The scan's feet are ragged below 0.2 of the bird's height; never show the uncut scan's lower part.
- `?test=all` needs the argument `all` (the helper defaults to `ambient` otherwise).
