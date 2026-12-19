# Testing

**Unified hint delay:** `tests/guidance-delay.mjs` checks that all ten games use the same 2.5-second guidance delay, including shared-engine exploration stages. It is included in `npm test`. Browser interaction remains a separate verification requirement.

**Story target priority:** `tests/guidance-target-priority.mjs` checks that the five stage-marked legacy controllers (Garvey, Bog Walk, Nanny, Melissa and Eventide) consider unfinished required people before optional action fallback. This is a source regression, not a chapter replay.

**Garvey multi-person progress:** `tests/garvey-goal-progress.mjs` checks the source-level counter and refresh wiring. Confirm in browser that each conversation increments the visible goal and that a saved mid-stage goal restores the count.

**Behavioral guidance tests:** `tests/guidance-target-priority.mjs` now also exercises the shared story engine with synthetic ordered and unordered tasks, optional actions and immediate retargeting. These checks do not prove the ten games' real stage maps or UI rendering.

**Near-target arrow stability:** `tests/guidance-delay.mjs` also checks that seven legacy guidance controllers do not reactivate the arrow every frame while the player is already within interaction range. Verify the objective does not flash or replay sounds at the destination.

**Timing units:** Bog Walk passes elapsed seconds to its nudge tick (`2.5`); other legacy controllers use milliseconds (`2500`). The guidance-delay test accounts for the difference and checks both shared delay constants.

**Chapter-by-chapter stage data:** `tests/chapter-guidance.mjs` enumerates all stages of Kendal, Selassie and Windrush and checks goal/needs/next references and simulated requirement completion; it also checks goal and talk transition tables for Nanny, Melissa, Eventide and Bog Walk. This is a structural data check, not a substitute for walking each chapter in browser and checking arrow targets, interaction controls and physical reachability.

**Ten-game structural chapter coverage:** `tests/chapter-guidance.mjs` now includes Garvey, Tivoli and Port Royal in addition to the seven previously covered games. Port Royal checks goal controllers and hint mapping, Tivoli checks walking-chapter conversation orders, and Garvey checks talk transitions. Execute the suite and browser/mobile autoplay before claiming the chapter-by-chapter audit passes.

## Current UI regression coverage (16 November 2026, PR #101)

The following checks are included in `npm test` on the integration branch:

- `tests/chapter-footer.mjs`: all **ten** playable games must expose chapter actions in the order **Unlock All | Restart | Credits**, with the three-column layout rule.
- `tests/chapter-end.mjs` (21 November 2026): the chapter-end card waits for a clear screen and a pause, and no game offers "Stay here".
- `tests/final-two-ui.mjs`: Windrush and Selassie chapter cards, selected journal tab, notice treatment and mobile title controls.
- `tests/kendal.mjs`: Kendal stage transitions, water tasks, beach activity guards and save/resume contracts.
- `tests/regressions.mjs`: the menu includes exactly ten distinct playable games.

A focused Chromium workflow is added in `.github/workflows/tivoli-mobile.yml`, running `tests/tivoli-browser.mjs` at 320px and 390px and uploading screenshots. It checks chapter action alignment, Credits navigation, Journal open/close, four touch arrows and uncaught script errors. **Presence of controls is not proof that held movement works**; manually test sustained press, release, turning, dialogue interruption and touch drag-to-look.

**Verification status:** source regression checks and GitHub's `npm test` runs are separate from real browser interaction. Do not mark the Tivoli mobile flow or the full ten-game visual pass complete without a successful browser run and screenshot review. The older `docs/HANDOFF.md` list is a historical baseline; use its unchecked items as outstanding until verified.

Always do these before saying something works.

## 1. Build and serve

```bash
node tools/build.mjs port-royal --dev
python3 -m http.server 8765          # from the repo root; restart it if it stops (servers die between sessions)
```

## 2. Screenshots of what you changed

Use headless Chrome with software WebGL. It's slow but reliable. Run one at a time, because parallel runs time out.

```bash
timeout 170 google-chrome --headless=new --no-sandbox --use-gl=swiftshader --enable-unsafe-swiftshader \
  --window-size=700,460 --virtual-time-budget=16000 --screenshot=/tmp/x.png \
  "http://localhost:8765/games/port-royal/site/index.html?shot=ns1"
```

Test views (dev builds only) live in the `if (__DEV__ && q.has('shot'))` block of `frame`'s loading code. Add your own: set `state.x`, `state.z`, `state.yaw`, `state.pitch` (and `eyeY` for height), usually inside a `setTimeout` so the town has loaded first.

Port Royal views:

| View | Shows |
|---|---|
| `ns1` ... `ns9` | the second street |
| `ns7` | the turtle crawl |
| `nsabba` | Abba outside the tavern |
| `tav`, `tav2` | the tavern |
| `ned`, `mug` | Ned at his table |
| `ships`, `shipflag` | the harbour, a ship's flag |
| `fort`, `fortflag`, `spit`, `spit2`, `mline` | Fort Charles and its spit |
| `kofi2`, `kofistack` | Kofi and his crates |
| `quake2`, `swim`, `boat` | the earthquake and the swim |
| `camp4`, `npc3` | the camp, Benning |
| `gwalk` | 12 side-on frames of Galdy's walk as data URLs |
| `sheet` | one body in the game's light: `&who=galdy&clip=Walk&zoom=full` (or `top`, `legs`, `head`); rows are standing and three moments of the clip, columns front, side, back, three-quarter. Pictures are left in `window.__sheet` as data URLs |
| `walkcheck` | scans walk clips for jumps and loop seams |
| `move`, `step`, `pad`, `nswalk` | step the frame loop by hand: walking, controller, a scripted walk into the second street |
| `fbquit` | starts the flashback, picks a chapter, and checks it cleans up |

**Frames are rare in headless Chrome.** It draws very few frames in a virtual-time run, so anything that depends on frame time looks slow or frozen. To test movement or timing, step the game yourself: replace `requestAnimationFrame` with a no-op and call `frame(t)` in a loop, adding 33 ms each time (see the `step` and `nswalk` views). Report results through `document.title` and read them with `--dump-dom | grep -o "<title>[^<]*"`.

## 3. The autoplayer: a scripted playthrough

`?auto=N` plays from chapter N; add `&one` to stop after it. It:
- clicks through cards and dialogue (first choice that isn't greyed out);
- does each available action once per goal, exits last;
- nudges position-triggered goals;
- speeds up the earthquake clock;
- logs every change of goal, place, phase and page, plus any JS error;
- writes `STALL` if nothing changes for 20 seconds.

```bash
timeout 295 google-chrome --headless=new --no-sandbox --use-gl=swiftshader --enable-unsafe-swiftshader \
  --window-size=320,240 --virtual-time-budget=70000 --dump-dom \
  "http://localhost:8765/games/port-royal/site/index.html?auto=1&one" | sed -n '/<pre id="autolog"/,/<\/pre>/p'
```

The autoplayer jumps between actions instead of walking, so it can't catch movement bugs. Use a stepped walk test for those.

## 3b. The Watch run: a walked playthrough at true speed (13 December 2026)

Watch mode (`engine/watch.js`, `docs/ENGINE.md`, "Watch mode") plays the whole story by itself, walking every step and hearing every line. Its check is the walked test the autoplayer cannot be: on its first run it found a pier a player could be boxed in on, a person missing from a scene, a flash between two chapter titles and an engine error in the talk camera.

```bash
node tools/build.mjs port-royal --dev
python3 -m http.server 8765
node tools/film/watch.mjs port-royal check              # the whole story: about 2 and a half minutes for an 18 minute film
node tools/film/watch.mjs port-royal check from=3       # from chapter 3
node tools/film/watch.mjs port-royal check at=700 secs=30 sheet=1   # look closely at half a minute, a picture a second
node tools/film/watch.mjs port-royal check plain=1 size=390x844   # the viewer's own mode (?watch) on a tall phone, with its bar: the whole story
node tools/film/watch.mjs port-royal check plain=1 size=568x320   # and on a small phone on its side, where the bar and a card's heading are closest
node tools/film/watch.mjs port-royal check sound=off sheet=1 max=900   # watched with the sound off: every card must still write all its words before its button is pressed
```

- It prints each thing the watcher did, with the second of the film: `go`, `use`, `line`, `card`, `press`, `chapter`, and `way round` when it had to walk round something.
- It must end with `REACHED THE END` and `FAULTS 0`. A fault says what went wrong and where: it stood still for 25 s, it could not reach a place, it used a thing three times and the story did not move, it had to be moved, a speaker was hidden behind somebody else, or (in the viewer's mode, `plain=1`) the bar lay over the words of a card or a talk. The exit code is 1 for a fault, a page error, or a run that did not reach the end.
- It keeps a small picture every 8 seconds of film (`sheet=N` to change it) and joins them into `build/film/<game>/sheet-NN.jpg`. **Look at every sheet**: the check cannot see a missing person or a wrong picture.
- The check draws only the pictures it keeps, so it is fast with no graphics card. `full=1` draws every frame.
- `plain=1` checks the viewer's mode (`?watch`, with the Pause bar) and not the film cut; `size=WxH` sets the screen, so look at it at a phone's size after any change to the bar, the shield or a card. `stacks=1` prints where each console error came from.
- `map=x0,z0,x1,z1` prints a map of where a body can stand in that part of the place when the run stops (`.` free, `#` not, `P` the player, 0.15 m a letter), from the game's own collision. Use it with `at=` and `secs=` when the log says `went round and round` or `stuck at`: it shows the gap the watcher could not get through.
- **A fault that comes one run in ten is still a fault.** The whole-story check is not the same from run to run (a voice clip takes real time to load, so the watcher sets off from slightly different spots). After any change to how the watcher walks, run the whole story several times, at more than one size, before calling it clean.
- `sound=off` watches as a viewer who has turned the sound off does. Every line then stays for its reading time and a read card writes its words at a reading pace, so look at the picture just before each `press:` of a card: all its words must be up. (A long card was once pressed with its last sentence still hidden.)
- **Pause cannot be pressed on the stepped clock**, so after any change to it check it in a real browser on the real clock: open `?watch=<chapter>`, press Pause in a walk, in a scene that plays by itself and on a card half read, and each time see that `window.__WATCH.t`, `performance.now()`, the sound's `currentTime` and two screenshots a few seconds apart are all unchanged, that a tap on the picture wakes nothing, and that "Carry on" goes on from the same word. `tests/watch.mjs` holds the rules of the clock itself (`pauseClock`) on a made-up page.
- The clock steps at 30 frames a second. `fps=` may change it but never below 20: every game caps one frame at 0.05 s, so a slower clock would play the story in slow motion, and the tool refuses.
- A game needs a Watch adapter for this check (`docs/ENGINE.md`). Port Royal and the template have one.

Run it after any change to a game's goals, places, people's positions, cards or chapters, as well as the autoplayer. `tests/watch.mjs` (in `npm test`) holds the watcher's rules and fails a game that reads `?watch` itself or leaves out a hook.

## 4. Character and model checks

The rules every character must meet are in `docs/PEOPLE.md`; the checklist is in `docs/STANDARD.md`.

- `tools/people/preview_heads.py` and `preview_body.py` render front, back and close-up images with Blender.
- `tools/garvey/preview.py` renders front and three-quarter views of bodies built by `era.py`, brighter than the two above: `NPC_OUT=build/people/ ~/venv/bin/python3 tools/garvey/preview.py -- printer1907,woman1914` (writes `build/garvey_front.png` and `build/garvey_34.png`).
- Blender previews make dark skin look darker than the game does. Judge skin with `?test=skin` and game screenshots (`docs/PIPELINE.md`, "Skin").
- In the game: Port Royal's `?shot=sheet&who=<name>`, and Kendal's and Melissa's `?shot=model&m=people&ids=...` line people up for a close look.
- `node tools/review/people-sheet.mjs <game> <id,id,...> [out.png] [views=front,side,back,face,face34,faceside]` draws the same sheet for any game's packed bodies, in the game's own stance and skin lightening (serve the repository root first). Add `_lo`, `_crowd` or `_phone` to an id to look at a light copy: check that it still has eyes, brows and lips. `torso`, `torso34`, `torsoside` and `torsoback` views look closer at the clothes. `feet`, `feet34`, `feetside` and `feetback` look at the shoes. To judge a `?test=cloth` line by eye (22 November 2026): `anim=<clip> frac=0.4 cloth=1` poses the body as the check does (that share of the clip), prints the check's lines for that clip and draws a red dot on every point it reports (the dots show through the cloth). `pieces=front` paints each piece its own colour. **Muskets** (9 December 2026): `clips=anims_mb,anims_fire,anims_later` loads more clip packs (the rifle clips live in `anims_fire`), and `held=musket` arms the body with the engine's flintlock (`armMusket` in `engine/firing.js`) so the sheet draws the gun in the hands. The sheet then prints `MUSKET <person> <clip>@<frac> <n>` lines: `musketThrough(body)` counts the butt plate inside the torso or coat skirt and any hand more than 4 cm (right) or 6 cm (left) off the stock. Every line must read 0.
  Add `up=1.1` to raise the sheet's camera 1.1 m and look down, as a standing player sees a seated person: a lap, an apron or a hat brim cannot be judged from a level camera.
- `node tools/review/posture-probe.mjs <game> <id,id,...> anims=Idle,Talk1,Walk` measures the stance: how far each trunk bone is pitched against the body's own rest pose in each clip, and (with `--json`) its sideways tip and turn. A standing clip should stay within a few degrees of rest, with tip and turn near 0. If a body looks stooped or crooked, run this before touching its recipe or its clothes (`docs/ENGINE.md`, "Every body keeps its own shape").
- `tools/wardrobe/tryon.py` and `tools/wardrobe/view.mjs` fit a garment to a bare body and draw it from four sides (`docs/PIPELINE.md`, "Fitted garments").
- Look at clothes in a pale colour as well as the game's own: a dark suit hides soft lapels, stepped edges and cloth poking through.
- Look for hair poking through hats, cloth gaps, shirts showing through, and floating feet.

## 5. Automatic checks (required for every game)

Owner rule, for every game: these checks are wired into the dev build, and **every place must report 0 issues** before work is called done. Looking for floating lamps, people stuck in walls and overlapping text one screenshot at a time does not scale. The shared code is `engine/audit.js` (place, held and people checks). The layout test lives in each game's `main.js`.

### Run only the checks a change needs (owner, 18 December 2026)

The owner: "the held item check should only run if something is changed in a particular game.. same with other checks. I am continuously updating all games, so running the checks over and over is a waste of resources." So a check runs on a game only when that game's own work, or a shared file it uses, changed in a way the check can see. The 0-issue rule above still holds for every game and check that a change touches.

- **Pick the games.** A change inside `games/<game>/` checks that game only. A change in `engine/` checks only the games that use the changed file (`grep -l "engine/<file>" games/*/src/*.js`), not all of them by habit.
- **Pick the checks.** Run only the checks that look at what changed:
  - scenery, trees, ground, buildings, furniture: the place audit (`audit`);
  - what a person holds or carries, or a hand or arm pose: `held`;
  - screen words, cards, buttons, the HUD: `layout`;
  - a person's body or clothes: owner rule 15 (`tools/review/full-check.mjs`) for the people changed;
  - story steps or goals: the autoplayer on the chapters changed.
  A scenery change does not run `held`; a dialogue change does not run `audit`.
- **Do not re-run** a check that already passed on a game since the files it looks at last changed.
- **Name what was not run** in the report or the PR, with the reason ("held not run: no carried item changed").
- `run-test.mjs all` is for a change that really reaches every game (a shared rule in `engine/audit.js` itself, say), and only for the check that change affects.

| Check | URL (dev build only) | What it finds |
|---|---|---|
| Place audit | `?test=audit`, or `?test=audit&p=hill,road` for some places | **float**: a sign, lamp, roof or step that touches nothing connected to the ground. **inside**: a person inside a solid box or cylinder, or inside a walking wall; and (`auditBodies`) a person whose body is cut by, enclosed by, or standing inside the shin-high outline of any solid shape, tested on its real triangles, including merged shapes (a whole tree) and every copy of an instanced shape (a forest, rocks, far huts). It checks where each person stands, at their own height and width (a child is smaller), every 30 cm along a walker's loop, and along the routes a game passes as `place.routes` (followers, guides, people sent somewhere). Leaf cards, see-through and unlit things, planes and thin small plants are walked through and not judged. **stuck**: the start, a thing to do or a person to talk to that cannot be reached by walking. **overlap**: two people standing in the same spot, or someone on a walker's path or on the player's start. **seated**: a person who sits too low (the seat passes through the thighs), hangs above the seat, sits on nothing, cuts into the back of the seat or a wall, or faces the back of a seat; and (24 November 2026, owner: "He has no space") has **no room in front**: a solid within 15 cm of the chest, or a tray or shelf within 6 cm of the thighs and the hands resting on them. A game wires it by calling `auditSeated` for each seated person after posing them (Bog Walk, Air Jamaica). **rest**: a pot, jar, bucket, gourd, plant pot or lamp (an upright cylinder or lathe shape, or a squashed ball) that touches nothing holding it up: not on the ground, not really touching a table, shelf, stage or fire's stones below it, not fixed to a bracket at its top and not hung from a thin hook or chain. **overlap**: two separate solid things that cut more than 4 cm into each other (a plant through a hut wall, a trunk inside a rock, two rocks run together); pieces of one object, and two pieces of a place's own fabric (walls, beams, floors added straight to the place), are not compared. **plain**: a large lit surface (2.5 m by 1.2 m or more) with no texture (`engine/plain-audit.js`, owner 14 December 2026); texture it or set `userData.plain` with the reason. |
| Follow and lead | `?test=follow` (Nanny Town, Kendal, Melissa, Eventide) | Walks the player along each follower's and guide's real route (`engine/follow.js`, `drive`), with stops and a turn back into the follower, and reports a follower inside the personal space, standing inside a footprint or a real shape (`auditBodies`), more than a set distance behind for over 2 seconds, or a guide that stands still while you wait near it. Expect 0. |
| Ambient life | `?test=ambient` (games that use `engine/ambient.js`) | Runs every background person for a minute with the player walking through (`ambientTest`) and reports anyone standing inside a solid, two people (or a person and the player) inside each other, a walker whose feet slide (speed against the clip's pace), someone moving on a standing clip or walking sideways, anyone with nothing changing for over 12 seconds in a lively scene, anyone standing on a story path or next to a story person, and setup faults (a clip the game does not ship, a carry clip with nothing in the hand, a seat missing). It also reports look-alikes (17 November 2026): two people of the same body (one body, one face) who come within 2.5 m of each other at any time in the run (`twins`), or the same face with nearly the same clothes colours (`lookalike`); see the Look-alikes row. Expect `AMBIENT 0`. See `docs/ENGINE.md`, `engine/ambient.js`. |
| Story flow | `?test=flow` (games that use `engine/story.js`) | For every step of the story table: a goal with several things to do but no count, an arrow with no target or pointing at something not needed now (an optional action), an arrow later than 3 s (5 s for explore steps), a task with no visible change, a carried item that is not drawn, a story person not in the place, and a flavour line that sends you somewhere ("first", "come back", "go and", "go to", "talk to", "then", another person's name). Expect `FLOW 0`. See `docs/ENGINE.md`, `engine/story.js`. |
| Looks (what a look moves) | part of `?test=audit` (22 November 2026; Hutchinson first, every game with `Q.reveal` must wire it) | `auditReveals(Q, { groundAt })` (`engine/audit-reveal.js`) runs each place's `Q.reveal[id]` both ways and checks every piece that moved or appeared: it must stand on the ground, or have a real surface (found with short rays, so a big box like a tree's does not count) within 2 cm under it or over it (a hook, a beam, a rope). A piece fixed to a wall or frame (a shutter, a pinned notice, a board on nails) is marked `userData.fixed = true` and may also be held from the side. A piece worn by a rigged animal (in a group marked `userData.worn`, as `engine/beasts.js` `ride()` makes) is held by the animal. `noAudit` does not hide a moved piece. Lines start `reveal <id> (before|found)`. It was made after the Mad Master hat, "hung on a root" where there was no root, passed every check. |
| Props close up | part of `?test=audit` (22 November 2026; Rose Hall and The Shark Papers) | `auditProps(Q.propList)` (`engine/audit-props.js`; take `Q.propList = propSnap(Q.group)` next to the audit snapshot, before merging). **solid pot**: a small closed cylinder (2.5 to 10 cm radius, up to 30 cm tall) with something thin standing in its top (pencils, a quill), so it reads as stuck into a solid lid; a straight candle as wide as its socket is held and is not reported. **card cover**: a level slab under 1.2 cm thick and over 60 cm both ways, more than 30 cm up, with nothing as big under it (glass is left out). Lines start `prop`. Fix with `engine/vessel.js` (one outside profile becomes a shell with a real opening, inside and floor, and an optional fill such as coffee or ink) or by draping the cover. Made after the owner's "polish the graphics like the hat has no opening". |
| Room to pass | part of `?test=audit` (22 November 2026; The Shark Papers first, every game can wire it) | `auditPassage({ walls, bounds, start, r: 0.23, wide: 0.9, spots })` (`engine/audit-passage.js`) lays a 10 cm grid over the place, measures each cell's clearance from the walking walls, floods it from the start with the player's radius and reports: **pass cut off** (open ground over 0.5 m² you cannot reach), **pass narrow** (big open parts, each over 1.5 m², that join only through a way under 0.9 m, with the narrowest point found by a widest-path search) and **pass spot** (a talk, look or task spot with no reachable ground within 1.3 m). Add `&passmap` to print the walking ground as letters (`#` wall, `.` room to pass, `:` open but tight, `x` cut off). Made after the owner's "the ship deck is a bit crowded here and cant allow me to pass over to the other side". |
| Vehicles | part of `?test=audit` (Eventide: its own pass, "chapter 4 at dawn") | `auditVehicles(vehicles, people, { start, walls, safe })` sweeps each moving vehicle's body (half width, half length) along its whole path and reports any person, walker's route or player's spot within `safe` metres (1 m) of its side, and any walking wall (a parked car) it drives through. A game lists its vehicles with the place (Eventide: `P.vehicles`) and runs the check in the part of the story where they move. A bus that stops for people still needs a clear road: the check looks at where people stand. |
| Garments | part of `?test=audit` (Eventide) | `auditGarments(id, body)`: a small piece of clothing that shows while its garment is hidden (waistcoat buttons with no waistcoat, a hat band with no hat, a buckle with no belt, a wrap's knot with no wrap), or a small piece (under 45 cm) that hardly touches any other piece (under 3 in 100 of its points within 1.5 cm). The Eventide audit also checks itself: it leaves the gateman's waistcoat buttons showing and expects the check to see them. Run it once per look (body, hat, hidden garments). |
| Hanging plants | part of `?test=audit` (Eventide) | `auditHanging(snap, groundAt)`: a loose clump of leaves or flowers high up that touches nothing (no stem, no wall, no ground). The float check forgives 20 cm gaps; this one allows 3 cm. |
| Boat planking | part of `?test=audit` in every game that calls `auditCourse`, and Port Royal (5 December 2026) | `auditBoatShell(root)` (`engine/audit-course.js`): a rib, the riser, a thwart, a knee or a bottom board of an engine `rowBoat` more than 1 mm outside the planking, below the rubbing strake. To find what a speck on a hull is, cast a ray from the camera through that pixel and read the first boat triangle it hits (mesh name and boat-local point). |
| Inside a boat | same as boat planking (5 December 2026) | `auditBoatClear(root)` (`engine/audit-course.js`): a grid of points inside each engine `rowBoat`, from just above the bottom boards to just under the rubbing strake, tested against every other mesh in the scene; any mesh holding 3 or more of them (a quay step, a rope, a crate pushed through the hull) is reported. Found the Negril steps boat sitting inside the quay steps. |
| Look-alikes | part of `?test=audit` in all ten games (17 November 2026) | `faceCheck(people)` in `engine/faces.js`: two people in one place who are drawn with the same body and face (`man_suit`, `man_suit_lo` and every other copy of one body count as one face; `man_suit_b` is another face) and come within 2.5 m of each other. **twins**: the same face. **lookalike**: the same face and nearly the same clothes colours. It takes the story people and the extras together, so it also sees an extra beside the story person whose body it borrows, and two story people on one body. People who move are measured over the whole box they walk in (`reachOf`: the ambient behaviour's `pts`, `area`, `from`, `to`, `between`, a chaser's partner, a walker's `path`); `?test=ambient` measures the nearest two people really came. Not reported: one person shown twice (`who`), a child beside a grown-up on the same body shown small, and two members of one squad in uniform and helmet (`uniform`). Games whose people are `{ bodyId, hx, hz, m, life, path }` call `placeFaces(P.npcs)`. The lines are counted in the audit's total (Selassie and Windrush print `FACES <place> <count>`). Expect 0. The fix is in the game: `spreadBodies` (same file) gives each background person one of the body's three faces, or another body of the same kind, or makes a walker stay put; see `docs/PEOPLE.md`, section 5b. | **Where a person is** (5 December 2026): the check asks `spotOf(n)` in `engine/faces.js` for each person's `[x, z, moving]`: a seat's place if they sit, the world place for someone riding or aboard a boat or cart (their own `x, z` are zero there, and three people on the Shark Papers deck were reported as one crowd at (0, 0)), else `n.x, n.z`.
| Seated neighbours and floor props | part of `?test=audit` in Kendal (6 December 2026; any game can wire them) | `auditBodyPairs([{ id, body }])` (`engine/audit.js`): two posed people whose bone capsules (trunk, head, arms, legs) cut more than 2 cm into each other; it found Gran's arm in Lloyd's shoulder at 41 cm, which the 40 cm overlap rule passed. `auditInTheWay({ snap, walls, bounds, keepOut, all })`: a small thing on the floor (a bag, a hamper) the player can walk into; by default only in a narrow place (under 3 m across), `all: true` on open ground too (Kendal: `?test=audit&inway`, 0 in every place since 6 December 2026; give each solid thing a wall with `propWall`, `engine/placement.js`). |
| Held items | `?test=held` | Something carried (a basket, a lantern, a suitcase) that is not at the hand, hangs the wrong way up, or cuts into the carrier's body. It tests the real mesh vertices against the posed body. Games that step through a clip use `auditHeldClip` (`engine/audit.js`): 48 moments from the clip's start, so the count is the same on every run. |
| Layout | `?test=layout` | Interface text that overlaps other interface, is clipped, or runs off the screen, in each state (play, narration, dialogue, card, hold button, helper arrow), and checks that the journal, chapters and credits panels opened in the middle of play have their title and Close button on top (nothing from the HUD covers them). Run it at **390x800, 667x375, 800x500 and 1280x720**; the 1280x720 run takes about 4 minutes in software drawing. |
| Cameras | `?test=cams` (Wax and Bass only so far) | Steps every film every quarter second and reports any moment the camera is within 0.9 m of a visible person at head height (a lens inside a crowd or against someone's cap). Fix the film's `shots`, not the check. |
| Walking | `?test=walkers` (Kendal) | Every body walks whole loops at the speed the game moves it (`auditWalk` in `engine/audit.js`). It reports the stride, the clip speed used, how far the feet slide in a loop (good is under 3 cm), how far the shoes sink or float, and any jump where the loop joins. A carried thing must stay clear of the body in every stride. |
| Cloth | `?test=cloth` (Kendal, Garvey, Port Royal, Tivoli, Nanny Town; `&b=man_suit,boy` picks bodies, `&full` or `&lo` one kind in Kendal; `&where` adds where the worst point is) | An under layer that shows through its cover: skin through a shirt, a shirt through a waistcoat or jacket, hair through a hat (`auditCloth` in `engine/audit.js`). It poses every body (and in Kendal every light copy, each hat, and with the waistcoat hidden) standing, mid-stride, talking, waving and sitting, works out the real vertex positions, and lists body, pose, the two pieces, how many points and the worst depth in millimetres. Hands and arms hanging against skirts, points near a sleeve hem or a neckline, and the shirt's own neck ring under a jacket are left out on purpose: they are openings, not show-through. In Kendal's people viewer `?shot=model&m=people&ids=gran,lloyd&cloth` draws a red dot on every fault. **Not yet at 0**: on 14 November 2026 Kendal had 9 lines (15 points), Garvey 7 lines (49 points: trousers through the jacket hem when sitting for `delegate1920`, `garvey1914`, `garvey1916` and `hl_critic`, and a few points at a shirt's waist) and Port Royal 34 lines (390 points). Kendal's are a few points at the waist of a shirt over trousers or at a jacket's hem when sitting; Port Royal's are a shirt collar against the coat when walking, breeches against the coat skirt and a shirt tail against the breeches when sitting, and buc1's waistband. See `docs/games/kendal.md`. |
| Edges, fingers, hands | part of `?test=cloth` (every game that wires it) | Three more checks in `auditCloth` (`engine/audit.js`, 15 November 2026). **Jagged edges**: an open edge of a garment (collar rim, hem, neckline, skirt top) whose point juts more than 4 mm further from its neighbours than it does standing in Idle; edges under a belt, sash or apron, or tucked inside another garment, are left out. **Fingers in the cloth**: hand points more than 3 mm inside a skirt, seated skirt, apron, trousers or coat skirt (the show-through test leaves hands out on purpose, so this is their own check). **Fingers with holes**: an open edge on a finger (missing faces), checked once per body in Idle; this found every skirt body's fingertips deleted by the builder on 15 November 2026 (fixed the same day). **Malformed hands**: a hand edge over 4 mm stretched past 2.2 times, or squashed under 0.35 times, its Idle length. On the day they were added, every man in Kendal reported 3 hand edges in Walk at the thumb's web (not visible in close shots; judge before fixing), and many seated men in every game reported fingers in their trousers. |
| Foot rotation | `?test=feet` in Tivoli, Windrush, Kendal, Nanny Town and Port Royal | Samples visible feet after animation and placement. Reports sharp changes and sustained spins in the body's frame and accounts for slower updates on distant people. Select scenes with `&ch=2,3` in Tivoli, `&p=yard,jamaica%201962` in Windrush, `&st=20,40,63` in Kendal, `&sc=thebacktrail` in Nanny Town or `&p=tavern,flashback,camp` in Port Royal. Windrush also includes feet in `?test=anim`. |
| Skin | `?test=skin` (Kendal, Garvey, Port Royal, Nanny Town; Tivoli with a local copy) | The colour each face is drawn in, in the game's own light, from four headings (`engine/skinprobe.js`). Compare with the target in `docs/PIPELINE.md`, "Skin". |
| Resume | `?test=resume` (where the game saves) | Every saved stage reloads into the right place without breaking. |
| Camera lens | `?test=lens` (Morant Bay, 23 November 2026; The Mad Master of Edinburgh Castle, 27 November 2026) | Every camera scene sampled each second for a lens looking into a leaf, a roof or a wall within 1.4 m (`lensBlocked`, `engine/lens-check.js`), and every look moment for something between the player's spot and the thing (`targetHidden`). `LENS n` counts those faults. `SEE` lines name shots whose subject has something in front of it (often its own front wall): look at each with `?shot=film&key=<film>&at=<t>`. About 30 seconds. |

### Wiring room to pass and props close up into the older games (to do after their current work)

Wired in Rose Hall, The Mad Master of Edinburgh Castle, The Shark Papers, Windrush and The Emperor's Arrival (22 November 2026). A doorway exactly 0.9 m wide passes (half a grid cell of slack), and a historical figure seen at a distance (`historical` or `noTalk`) is not a spot to reach. For each older game: import `propSnap` and `auditProps` from `engine/audit-props.js` and `auditPassage`, `passageSpots` from `engine/audit-passage.js`; take the props list where the audit snapshot is taken (before `batchStatic`), and add the two calls to the place audit's lines. `passageSpots(P, { LOOKS, TASKS })` reads `P.id`, `P.people` (`x`, `z`) and the steps tables; a game whose places keep their spots elsewhere passes its own `[{ label, x, z }]`. Use the game's own walking radius (most slide the player at 0.23 m).

| Game | Where | The lines to add |
|---|---|---|
| Port Royal | `src/checks.js`, the place audit (`snapMeshes(home)`, `auditPlace({ ... walls: grid.walls ... })`) | `const props = auditProps(propSnap(home));` and `auditPassage({ walls: grid.walls, bounds: P.bounds, start: { x: P.start[0], z: P.start[1] }, spots: acts })`; add both to the issues it prints |
| Marcus Garvey | `src/dev.js`, `auditPlace({ id, snap: snapMeshes(Q.group), ... })` | take `Q.propList = propSnap(Q.group)` in `main.js` before merging; then `...auditProps(Q.propList), ...auditPassage({ walls: Q.walls, bounds: Q.bounds, start: Q.start, spots: Q.actions })` |
| Kendal 1957 | `src/main.js`, `ensurePlace` (`P.snap = snapMeshes(P.group)`) and the `?test=audit` loop | `P.propList = propSnap(P.group)` beside `P.snap`; in the loop add `...auditProps(P.propList), ...auditPassage({ walls: P.walls, bounds: P.bounds, start: P.start, spots: P.actions })` to `r.floating, r.inside, r.stuck, rv` |
| Bog Walk 1904 | `src/dev.js`, the place audits (the tube and the places) | for the places: `...auditProps(propSnap(P.group)), ...auditPassage({ walls: P.walls, bounds: P.bounds, start: P.start, spots: P.actions || [] })`; the tube is a lane, so leave room to pass out there |
| Nanny Town | `src/main.js`, `ensurePlace` (`P.snap`) and the `?test=audit` loop | `P.propList = propSnap(P.group)` beside `P.snap`; push `...auditProps(P.propList), ...auditPassage({ walls: P.walls, bounds: P.bounds, start: P.start, spots: P.actions || [] })` into `r.stuck` with `rv` |
| Tivoli | `src/main.js`, the audits (`snapMeshes(pl.raw)`) | `...auditProps(propSnap(pl.raw)), ...auditPassage({ walls: pl.walls, bounds: bd, start: pl.start, spots: [{ label: 'end spot', ...pl.endSpot }] })`; the street (no walls) needs only the props check |
| Hurricane Melissa | `src/main.js`, `ensurePlace` and the `?test=audit` loop | as Kendal |
| The Emperor's Arrival | `src/main.js` (`Q.snap = snapMeshes(Q.group)`) and `src/dev.js` (`auditPlace({`) | `Q.propList = propSnap(Q.group)` beside `Q.snap`; in `dev.js` add `...auditProps(Q.propList), ...auditPassage({ walls: Q.walls, bounds: Q.bounds, start: Q.start, spots: passageSpots(Q, { LOOKS, TASKS }) })` as Rose Hall does |
| Eventide Home | `src/main.js` (`P.snap = snapMeshes(group)`, with the hidden things turned off) and its audit | take `P.propList = propSnap(group)` inside the same block, while the hidden things are off; then add the two calls with `P.walls`, `P.bounds`, `P.start` |
| Windrush | `src/main.js` (`Q.snap = snapMeshes(Q.group)`) and `src/dev.js` (`auditPlace({`) | as The Emperor's Arrival |


```bash
node tools/build.mjs kendal --dev
timeout 280 google-chrome --headless=new --no-sandbox --use-gl=swiftshader --enable-unsafe-swiftshader --window-size=320,240 \
  --virtual-time-budget=120000 --dump-dom "http://localhost:8765/games/kendal/site/index.html?test=audit" | sed -n '/<pre id="autolog"/,/<\/pre>/p'
# the layout test needs the real window size, so set it to each size in turn:
timeout 150 google-chrome --headless=new --no-sandbox --use-gl=swiftshader --enable-unsafe-swiftshader --window-size=667,375 \
  --virtual-time-budget=60000 --dump-dom "http://localhost:8765/games/kendal/site/index.html?test=layout" | sed -n '/<pre id="autolog"/,/<\/pre>/p'
```

Port Royal has `?test=held` (the soldier's half-pike, Grace's basket, Kofi's crate, standing and walking), `?test=cloth` (every body standing, mid-stride, talking and sitting; `&b=galdy,kofi` picks bodies), `?test=skin`, `?test=walk` and `?test=collision` / `?test=seating`. Its full place audit (`?test=audit`) and layout test are not wired yet.

Bog Walk (`docs/games/bog-walk.md`) is first person, so its `?test=held` checks the torch hand directly (finger count, grip on the stick, on screen) as well as calling `auditHeld` for the people in its places, and its `?test=audit` adds a rule that nothing hung in the pipe may be outside the wall. Its checks live in `games/bog-walk/src/dev.js`. It is a second model for games like that.

How to wire it into a game (Kendal's `main.js` is the model: search for "the place audit"):
1. When a place is built, take `snap = snapMeshes(group)` **before** `batchStatic` merges the meshes.
2. Call `auditPlace({ id, snap, npcs, walls, bounds, start, actions, people })` and print `floating`, `inside` and `stuck`.
3. For carried things, call `auditHeld(...)` for each person who holds something (pose the mixer first).
4. Report through `#autolog` and `document.title`, so `--dump-dom` can read it.

Rules of thumb the audit enforces:
- A sign, lamp, step or beam needs a post, a bracket, a strap or a wall behind it. Leave no gaps.
- Two flat faces at the same depth flicker when the camera moves (z-fighting): keep a gap of at least 1 cm, or give the front face a `polygonOffset`. Faces at any angle are checked (`engine/depthfight.js`), and `?test=all`'s `flicker` check and `story-shots.mjs --flicker` find the rest from real renders (people, films, looks: `engine/flicker.js`, `docs/ENGINE.md`, "Flicker (z-fighting)"). Both must be 0.
- Do not hang a clock, picture or sign in front of a window. Put it on plain wall.
- One hat on a head. A body built with a spare hat (`elderman2025` carries a straw `Hat` and a `Cap`) shows both unless the game hides one (a `hide: ['Cap']` on the person, or the game's `HATS` list). `hatIssue` in `engine/audit.js` reports a person wearing two at once; `?test=all` runs it as the `hats` check, and Independence's place audit lists it (15 December 2026, after Grandpa Trevor showed both).
- A person who sits needs a seat. Give the person spec `seat: <top of the seat>` and the engine places the hip joint 12 cm above it for any body size (`SIT_HIPS` in Kendal's `main.js`). The sitting clips are chair poses: outdoors, put a bench or stool under them.
- Crowds and strollers use a relaxation pass and keep-out footprints so nobody overlaps; scenery must not sit on a path.
- When you find a new kind of mistake by eye, add a check for it here, then fix the places.
- A person between the buttress roots of a big tree looks as if they are inside it even when nothing cuts them (Nanny Town, November 2026): `auditBodies` now reports standing inside a shape's outline at shin height.
- Footprints (the circles and rectangles a game uses to keep people out) must match the real shape: a hut's corner, a tree's roots, a rock's full width. The open-ground scan in Nanny's audit checks every walkable spot outside the footprints against the real shapes.

## 5b. Performance (18 November 2026)

- **`?perf`** (any build, also on the live site on a real phone): a box in the top corner with frames a second, frame time, pixel ratio, draw calls, triangles, geometries and textures, joined people and the heap. Scripts read `window.__perf` (and `__join`, `__batch`, `__preload`); with `?perf` the last scene drawn is `window.__scene`. See `docs/ENGINE.md`, "Performance on phones".
- **`?test=join`** (any build): every joined body is posed and checked against its pieces; the title reads `JOIN 0 issues in N bodies`. It needs no wiring.
- **`?nojoin`** and **`?nobake`** turn off body joining and the colour step of `batchStatic`, to compare draw calls and pictures.
- **The autoplayer does not draw** in Kendal, Eventide, Melissa and Nanny (`NORENDER`), so draw calls read 0 there. Measure on the title screen or a `?shot=` view instead.
- Body joining is checked by eye too: a person close up with and without `?nojoin` must look the same (poses differ, because each body starts its clip at a random moment).

### Measuring a game's cost: perf-table (16 December 2026)
`node tools/review/perf-table.mjs <game|all> --size 390x844` (and `--size 1366x1024` for a tablet) gives each chapter's scene draw calls, triangles, shadow and post-processing passes, frame times and memory, from `engine/frame-stats.js`. The targets are under 220 draw calls and 450,000 triangles per scene, and no memory growth across `--repeat`. These runs are browser emulation with a software graphics card: they show draw calls and memory truly, but they never prove a frame rate on a phone, which needs a real device. Run it before and after any change to scenery or models, against a frozen copy of the site served on another port (`REVIEW_BASE`).

## 6. Which game wires which check

Read from each game's code (`q.get('test')` in `games/<game>/src/`), November 2026. "yes" means the dev build answers that `?test=` name; it does not mean it reports 0. `collision` and `seating` are other names for the place audit where a game has one. The template wires none.

| Game | audit | held | layout | cloth | walkers | skin | resume | other |
|---|---|---|---|---|---|---|---|---|
| Port Royal | no (only `collision`, `seating`) | yes | no | yes | no | yes | no | `walk` |
| Marcus Garvey | no (`overlap`, `collision`, `seating` check people against furniture) | no | no | yes | no | yes | no | `walk` |
| Kendal 1957 | yes | yes | yes | yes | yes | yes | yes | |
| Bog Walk 1904 | yes | yes | yes | no | no | no | yes | |
| Nanny Town 1734 | yes (with the rest and overlap checks) | yes | yes | yes | yes | yes | yes | |
| Eventide 1980 | yes | yes | yes | no | no | no | yes | |
| Hurricane Melissa | yes | yes | yes | no | no | no | yes | |
| Tivoli | no (no places yet) | yes (weapon grips) | no | yes | yes | yes | no | `clips`, `measure` |

`?test=follow` (people who follow or lead, `engine/follow.js`): Nanny Town, Kendal, Melissa and Eventide. Garvey's people who walk to their seats use `goTo` and are checked by its route lines in `?test=collision`. Port Royal, Bog Walk and Tivoli have nobody who follows or leads.

Each game's current state and gaps are in `docs/STANDARD.md`, "Where each game stands". No game wires `?test=all` yet (15 November 2026); Bog Walk runs it through the test adapter (section 7).

## 7. All the checks at once: `?test=all` and the content lint

One runner, `checkAll(adapter, TABLES)` in `engine/checks.js`, runs every gameplay, continuity and quality check below and prints `ALL <n>` and a table (each check, its issues, its time, and "skip: needs game.x" for a hook the game has not given yet) into `#autolog`, with `ALL <n>` in the page title. Expect `ALL 0`. `&checks=journal,map` runs only those. Every game wires it before a pull request with one block in its dev code:

**Seats and feet: the `poses` check (17 December 2026).** While the autoplayer runs, every second each body is tested by `poseFaults` (`engine/pose-watch.js`, `docs/ENGINE.md`, "Standing upright"): a seated clip with nothing under the hips, or toes more than 4 cm into the ground. It needs only the autoplay hooks, so every game that runs `?test=all` has it, and it must be 0. A game can pass a body over with `T.poseOK(name, kind)` in its tables, saying why.

```js
import { checkAll } from '../../../engine/checks.js';
if (__DEV__ && q.get('test') === 'all') whenReady(() => checkAll(CHECK_ADAPTER, CHECK_TABLES));   // CHECK_* live in the game's src/checktables.js
```

**One way in, for every game** (owner, 12 December 2026: "It needs to be standardized"). A game hands its adapter out with `wireChecks(adapter, tables, ready)` from `engine/checks.js`: it sets `window.__adapter` (and `window.__tables`) and runs `checkAll` on `?test=all`. Review scripts reach the game only through that object, never through a handle of the game's own (`window.__EV` and the like). The template already does it (`games/_template/src/main.js`, bottom). `tests/review-adapter.mjs` fails a game that does not hand out the adapter, apart from the games still listed in its `NOT_YET` (which may only shrink). Two hooks serve the review tools: `next()` does what the story asks next as a player would (walk up to the person and talk, or use the thing) and returns a short label, or null while the game is busy or nothing waits; `busy()` is true while a film, a look, a chapter card or a fade plays. Build `busy()` on `screenBusy()` from `engine/story-next.js` (a film, a look close-up or a chapter title card, `#fade.on`), never on a list of your own; step-table games get it through `storyNext`. **Every wired game must give `next()`** (owner, 14 December 2026: Port Royal had its own autoplayer and no hook, "it needs one as standard like the others"); the test fails one that does not. Port Royal's `next()` is its autoplayer's own step (`autoAct` in `games/port-royal/src/main.js`), so the two never drift apart. `talkTo(id)` and `next()` stand the player where a child would walk up to talk: `standSpot(n, blocked, others)` from `engine/placement.js` (in front of the person, a step away, never in a wall or on someone).

**Pictures of the whole story: `node tools/review/story-shots.mjs <game> [first] [last]`** (after `node tools/build.mjs <game> --dev`, with the repository served on port 8765). It plays the chapters in real time through `next()` and takes a picture of every talk line, every card, every look (each second) and every film (each 1.5 s), with `log.txt` naming each speaker, card and caption. `--size 390x844` for a phone held upright, `--out dir` (default `build/review/<game>-story`). It checks nothing on its own: a person looks at the pictures (the visual review, `docs/reviews/`). It works on every game whose adapter has `next()` and `busy()`: Eventide, Garvey and the template by hand, and the 14 games built on the shared step tables through `engine/story-next.js` (`Object.assign(A.checkAdapter, storyNext(A, STEPS))` in `dev.js`, 13 December 2026). Nanny Town has its own (`?review=1` in its `main.js`: one move of its autoplayer per `next()`, 14 December 2026). When a game offers a look by its own button (`createLookRequest`, Windrush's "Read the letter"), `next()` presses it. `next()` stands you where a child would before a talk (`standSpot`) or a use (`useSpot`, back from the thing and facing it), so a close-up framed from where you stand is seen as a player sees it.

The adapter is a set of small hooks into the game. A check runs when its hooks are there, so a game can add them one at a time:

| Check | What it finds | Hooks it needs (`game.x`) |
|---|---|---|
| `journal` | an unlock with no page, a page nothing unlocks, two pages with one id, a fictional speaker with no "X in this game is fictional" note (rule 3) | `journal()` returns `{ pages, unlocks, refs, speakers }` |
| `links` | no "Main Menu" link (`#allgames`, `#jhome`), or one that does not go to the menu or does not load | none |
| `a11y` | tap targets under 44 x 44 px, text under WCAG AA contrast (4.5, or 3 for large text; see-through panels are judged over black and white scenery), on the title and every screen `screens()` opens | optional `screens()`: `{ name: open() }` |
| `keys` | a control you can tap but not reach with Tab, a positive `tabindex`, Tab going up the screen; with `keyMove()`, arrow keys and Enter/Space that do nothing | optional `keyMove()` |
| `chapters` | a chapter the chapter list cannot open, or that opens with no step; collects who is in each chapter for `continuity` | `chapters()`, `openChapter(i)`, optional `step()`, `people()`, `light()` |
| `steps` | for every step: its targets cannot be reached on foot from the start (`walkRoute` from `engine/placement.js`, then a 25 cm grid walk round walls and `blocked(x, z, r)` solids); save, resume and compare: goal, place, people, held items, position (the old `?test=resume`, at every step) | `steps()`, `goStep(s)`, `place()`, `targets()`, optional `held()`, `snapshot()`, `save()`, `restore(data)` |
| `map` | the player leaves the map (every edge pushed outward, and 16 long walks from the start, through the game's own clamp) or gets stuck (a 1 m grid of reachable probe points; each needs two ways out) | `places()`, `goPlace(id)`, `place()`, `move(from, to, place)` |
| `faces` | a face too dark or too pale in each place and each light (`engine/skinprobe.js`, not only daylight; `TABLES.lights = { place: ['night'] }`) | `faces()`, `renderer()`, `scene()`, `places()`, `goPlace(id, light)` |
| `budget` | frame time, draw calls and triangles over the phone budget in each place, and the total download (`TABLES.budget`, defaults in `BUDGET`). Draw calls and triangles leave out the sun-shadow pass, as the budgets are a phone's and phones draw no sun shadows (`engine/sunshadow.js`); the note gives the place with the most calls, with and without that pass (since 6 December 2026). The download counts each address once: a file asked for again comes from the cache (until 6 December 2026 it was counted again, so Garvey's people were counted two and three times) | `renderer()`, `frame(dt)`, `places()`, `goPlace(id)` |
| `autoplay` | the autoplayer does not finish a chapter, or stalls; while it plays, the runner samples the camera, the clips in view, the line shown, the light and the sound levels every 250 ms | `autoplay({ sample })` returns `{ ok, why, stalls }` |
| `camera` | the camera below the ground, inside a wall (`[x0, z0, x1, z1, top]`) or inside a solid, along the autoplayer run and at every talk | `camera()`, optional `talks()`, `talkTo(id)` |
| `rule4` | a banned clip in view (`BANNED`: falls, doubled over, boxing always; fights closer than 12 m; `Sword2` past its fall), anyone whose hips are under 55 % of standing height on a clip that is not sitting, kneeling or crouching; a step tagged intense (`TABLES.intense = { stage: cardId }`) entered without its opt-in card. Tivoli lists its allowed clips per step in `TABLES.allowClips` | `clips()` returns `[{ id, clip, t, dist, inView, hips }]`, optional `cardSeen(id)` | (Update, 28 November 2026: the card is off in every game, see `CLAUDE.md` rule 4.)
| `sound` | a sound name the engine does not make, a sound connected straight to the speakers (so the toggle cannot silence it), sound off leaving the master volume up, a bed louder than `TABLES.talkLevel` (0.3) during dialogue | `audio()` returns `AU`, optional `setSound(on)`, `talking()` |
| `continuity` | one character (`TABLES.cast = { mama: ['mama', 'mama3'] }`) whose body, colours, hat or name changes between chapters or steps with no change declared (`TABLES.changes = [{ id, chapter or step, field }]`); a given item (`TABLES.given = { step: ['lamp'] }`) gone before its drop (`TABLES.drops`); a line tagged night, day, dawn or dusk (`TABLES.tagged = { 'line text': 'night' }`) shown in other light; ages that do not add up across eras (`TABLES.ages = { pearl: { born: 1976, seen: [[1988, 12], [2025, 49]] } }`) | `people()`, and what `chapters`, `steps` and `autoplay` collected |
| `errors` | script errors, rejected promises, `console.error`, and files that fail to load, across the whole run | none |

Phone size: run it at 390x800 (and 667x375) as for the layout test. `TABLES.budget` numbers are for a real phone with `?stats`; software drawing in headless Chrome is several times slower, so a headless run uses looser numbers.

**Proving it on a game without touching its code.** `node tools/checks_browser.mjs harness bog-walk` (after `node tools/build.mjs bog-walk --dev`) loads the dev build, injects `engine/checks.js` and a test adapter (`tools/checks/adapters/bog-walk.js`, which reads the `window.__bw` object the dev build already has), and prints the table. Copy that adapter when wiring another game; once a game wires `?test=all` itself, its adapter moves into the game.

**Content lint: `node tools/lint_content.mjs`** (part of `npm test`). It reads every word each game ships (`content.js` where there is one, and the dialogue, choices, goals and journal pages in every source file) and reports:

| Finding | Rule |
|---|---|
| `long` | a dialogue line or choice over 12 words (rule 2); a short list of lines that must stay long goes in `allowLong` in `tools/checks/<game>.json` |
| `goal` | a goal of more than one sentence, or over 14 words ("Well done!" in front is allowed) |
| `dash` | an em dash anywhere in a game's source, page, docs or tools, and in the shared code and docs (rule 1). Write `\u2014` in code that looks for one |
| `name` | a speaker's name spelled two ways ("Mr. Clive" and "Mr Clive") or one letter apart |
| `fact` | a year, date or number (10 and over) the player reads that the game's facts doc (`docs/games/<game>.md` and `docs/games/<game>-*.md`) does not contain: add the fact and its source to the doc, or fix the text; puzzle numbers go in `factsIgnore` |
| `journal` | the same rules as the `journal` check above |
| `real` | every real person who speaks (the `real` list in `tools/checks/<game>.json`): check each line against the sources (rule 3) |
| `sound` | `stepSound`, `uiSound` or `cue` with a name `engine/audio.js` does not make, or a missing sound file |
| `rule4` | a clip from the rule 4 list named in a game's code: check it is in the background, never a fall in view |

`--game nanny` lints one game, `--all` lists every finding, `--json out.json` writes them. `npm test` runs it with `--ci`, which fails only on findings that are not in `tools/checks/lint-baseline.json`, so a pull request cannot add new ones while the old ones are fixed. After fixing some, run `node tools/lint_content.mjs --update-baseline` so they cannot come back. The baseline must only shrink; rule 8 still wants 0.

**Page checks: `node tools/checks_browser.mjs <what> [games]`** serves the repository laid out like `dist/` and drives headless Chrome (Playwright):

| `<what>` | Checks | Time (Nov 2026, software drawing) |
|---|---|---|
| `menu` | clicks every game on the menu, checks it loads with no errors, its "Main Menu" links (`#allgames`, `#jhome`) go to the menu and load, and "Main Menu" really goes back | about 8 minutes for 8 games |
| `errors` | loads each game (with `--auto`, runs `?auto=1&one`) and lists errors and files that fail to load | about 2 minutes a game |
| `a11y` | the menu and each title screen at 390x800 (`--size 667x375`): tap targets, contrast, Tab order | about 1 to 2 minutes a game |
| `size` | decoded asset bytes received before Start is ready, against `budget.startupBytes` in `tools/checks/<game>.json` | about 1 to 2 minutes a game |
| `harness bog-walk` | `checkAll` on the live dev build through `tools/checks/adapters/bog-walk.js` (`--checks steps,map` for some) | about 14 minutes |
| `fixtures` | `tests/checks.html`: the accessibility checks catch planted faults (title `PASS 7 accessibility fixtures`) | seconds |

For the published layout, build with `npm run dist` and run `node tools/checks_browser.mjs size nanny selassie --dist --secs 45`. The initial startup budgets are 4 MB for Nanny Town and 6 MB for Selassie. The limits use decoded bytes so they stay comparable without HTTP compression. They are build regression checks.

On a physical iPhone 12 and midrange Android, cold-load each game once on a comparable connection, then run through the first interaction and a crowded scene. Record time until Start, Start to the first game frame, and how long the first available movement input takes to move the camera after closing any story card. Use `?perf` during the route to record draw calls, triangles, and texture counts. Compare repeated runs using the dashboard's slowest 10% frame rate and longest stall. Use those handset results to set frame-time budgets by game.

**On pull requests:** `.github/workflows/checks.yml` runs `npm test` (the regression tests and the content lint) on every pull request, in about a minute, with no secrets. The page checks are a separate job started by hand from the Actions tab (about 25 to 40 minutes).

## Lessons learned (bugs that slipped through)

- **Floating pots the float check could not see.** The float check joins any two meshes whose boxes come within 10 cm, and anything whose box overlaps the ground's box (on land with hills, that is everything). Pots standing past the end of Liberty Hall's platform (Garvey), an iron pot over the camp fire with nothing to hang from and a turtle shell 10 cm off the chimney breast (Port Royal), and a pen pot 1.5 cm above a counter (Garvey) all passed it. The **rest** check tests real contact, with each mesh's own turned box. Garvey and Port Royal, which have no place audit yet, print it in `?test=collision`.
- **Shirt colour inside 1690 breeches.** `tools/garvey/era.py` keeps the hidden body as a lining coloured like the cloth over it. Blender 5 resets every face to the first material when the slots are cleared, so the whole lining took the shirt's colour and showed as pale patches inside the breeches' hems and creases. Fixed in `era.py` (14 November 2026); bodies built before that (Port Royal's men) still carry it until they are rebuilt.

- **Overlap faults come from loose meshes, not from furniture built as a group** (owner, 5 December 2026: write this in the rules). `auditOverlap` (`engine/audit.js`) never compares the pieces of one object (the meshes under one `grp()`): a sofa's frame, seat, arms, back and cushions are built to meet. Meshes added straight to the place are compared with every object. So build a sofa, armchair, table or bed as one group with all its parts, cushions and small things inside it, and put the group in the place. Air Jamaica's living room had two cushions added to the place beside the sofa group, each cutting 8 cm into the seat, and passed only once they were moved inside. A cut counts only when it is deeper than 4 cm at three or more points and both shapes are at least 4 cm thick, so thin trim, buttons and fringe never trigger it. **Loose things that rest on their own piece are the exception:** mark a cushion, throw, vase or book `mesh.userData.rests = true` and `auditOverlap` compares it with the other parts of its own group, with a 1.2 cm limit instead of 4 cm (`RESTS` in `engine/audit.js`). Without the mark, a cushion built inside the sofa group could sink into the seat or an arm unseen: Air Jamaica's throw cushion cut 8 cm into the sofa's arm and the audit said 0 until the mark was added.
- **A test runner that read only the first line** (found 5 December 2026). The story-kit games (Rose Hall, Selassie, Windrush, Tacky, Morant Bay, the Shark Papers, Air Jamaica, Xaymaca and others) report a list (`FLOW 0`, `AUDIT house 0`, `FACES house 0` ...). `tools/review/run-test.mjs` printed the first line, `FLOW 0`, so a failing `AUDIT downtown 7` further down passed unseen, and a whole-repo sweep was wrongly reported clean. It now prints the first line that is not 0, or `(N lines, all 0)`. When you read a log in `build/logs/` by hand, look at every line.
- **A collision check that ran everywhere** blocked all movement off the spit. Test walking in every place after touching `clampPos`.
- **Cutting dialogue lines** left empty "second visit" arrays and crashed. Run the autoplayer after editing text.
- **Sound errors only show when sound really plays.** `stepSound('water')` threw (it set a sound's buffer twice) but every muted headless test passed. Run the autoplayer once with sound allowed: add `--autoplay-policy=no-user-gesture-required` to Chrome (Playwright: in `args`), then check `AU.ctx.state` is `running` and that the page logged no errors. Do it after any change to sound code.
- **Clones copy `userData` as JSON**: store bone references in a `WeakMap`, not in `userData`.
- **Starting a chapter from the menu** must clean up the last chapter's people and props.
- **Gamepad presses**: save the previous button state before comparing, or no press ever registers.

## Focus, colour and visible-walk regressions

`npm test` runs the Node regression fixtures through the existing esbuild dependency. No extra test framework is needed. `tests/ui-audit.html`, served from the repository, checks the browser's real text rectangles and clipped scroll content; its title must read `PASS 4 layout regressions`.

Port Royal's dev build also supports `?test=walk`. Wait for `WALK 0` and read `#autolog`. It steps the actual Lewis Galdy controller through normal and hurried walking, backward and sideways movement, stopping, foot grounding and Walk/WalkM loop seams. `?shot=gwalk&clip=WalkM&cam=front` and `&cam=side` capture twelve poses for clothing and foot inspection. The preview and visible player now use the same walk clip.

For desktop input, approach a person and focus the game canvas. Both Space and Enter must open the conversation once. With Next or a choice focused, the same keys must activate that button normally. Journal/menu buttons must retain native keyboard activation, and text fields must not trigger world actions.

Teacher access: in a fresh browser, open Chapters, check the normal locks, turn on Teacher unlock, and verify that every chapter is available. Reload to check persistence; switch it off before starting a chapter to verify that the normal locks return. Check Port Royal (6), Garvey (8), Kendal (7), and Bog Walk (6). Selecting a chapter still changes the current story position normally.

The Pipe's ordering challenge shares its journey data with the physical notice board and the picture buttons. Its board guide remains in the panel; the full board can be expanded. Check a wrong pick, all six correct picks, Done, and keyboard activation at 390x800 and 667x375.

Use `?test=collision` or `?test=seating` for seating and furniture checks. Port Royal includes the dock and new street routes, Ned in the tavern, Benning after the earthquake, and Exquemelin at his desk. Garvey includes all places, complete route segments and bench approaches. Kendal and Bog Walk include these checks in their place audits. A missing walking wall must also be checked against the actual furniture boxes.

### The cloth check measures in true units (17 November 2026)

`auditCloth` (`engine/audit.js`) used to take each piece's rest shape in the squeezed box a packed body stores it in, so most skin-under-cloth pairs were never tested. It now measures every piece from the hips bone in true units. Counts from before this date are not comparable. See `docs/HANDOFF.md`.

### What the eye sees: `people-seen` (17 November 2026)

```bash
node tools/review/people-seen.mjs <game|all> [--list] [--shots] [--update] [ids=boy,boy_lo] [only=Idle,Walk]
```

Every body of a game, in every clip the game ships, is drawn from six sides (front, right, back, left, and front and back from above) with each piece in one flat colour. A small patch of an under layer wholly inside the piece that should cover it is a fault you can see: skin in a shirt, a shirt in a waistcoat or a belt, trousers in a jacket. Hands, and arms in front of the body, are left out. Hats are hidden (a packed body carries several; `people-check` measures them).

- `--list` prints the kinds of fault for each body.
- `--shots` saves pictures of the first faults to `build/review/seen/`, with the patch drawn magenta. Look at them before fixing anything.
- `--update` records the numbers in `tools/checks/people-seen.json`. Without it the tool fails when a body shows more than is recorded.

Use this as the work list for clothes. `people-check` measures surfaces, so it also reports points nobody can see (an armpit, a point under a fold); use it to find where a seen fault comes from, with `--where`. A patch is 3 to 150 pixels at 6 mm a pixel, so a speck under about 1 cm across is not counted.

## In the player's face at the start (engine/audit.js, 23 November 2026)

`auditPlace` reports a thin tall thing (a post, a torch, a lamp standard: over 0.8 m tall and under 30 cm across) that stands free (touching nothing 1.2 m or taller) within 1.3 m of a place's start, in front of the player (within 60 degrees of the start's yaw). Found by eye in Kendal: a burning torch a metre in front of chapter 6's start looked held in the player's other hand. Places narrower than 3 m (a carriage aisle) are skipped.


## The full look at a character (owner rule 15)

`node tools/review/full-check.mjs <game> <id,id,...> [anims=Idle:0.4,Walk:0.2,Walk:0.6,PickUp:0.4,SitIdle:0.4]` writes one sheet per person, `build/review/full-<game>-<id>.png`: every pose in `anims` from the front, three-quarter, side and back; the clothes close up standing and mid-stride; the neck from all four sides; and the phone, light and crowd copies the game has. Points the cloth check reports are marked red and printed. Set `anims` to the clips that person really plays (Abba: `Idle:0.4,Run:0.3,Scared:0.4,Terrified:0.4,SitIdle:0.4,Talk1:0.4`). For a person who carries a musket, add `clips=anims_mb,anims_fire,anims_later held=musket` (or `held=musket:french` for the buccaneer gun: it writes `full-<game>-<id>-musket-french.png` beside the plain sheet) and `RifleWalk`, `RifleIdle`, `FireStand` and `Run` to `anims`; with a musket the close-up and copy rows are drawn in `RifleIdle` and `RifleWalk`, the only standing and walking clips a carrier plays (`MUSKET_OK` in `engine/anim.js`), the gun is hidden in the close-ups (they are for the clothes) and the `MUSKET` lines are printed with the cloth lines; the game's dev `?test=held` run also arms the musket carriers (`MUSKET_BASES` in `games/kemps-hill/src/dev.js`) and reports a `MUSKET <base> <n>` line over four clips and twelve phases. Look at every cell before calling the person done, and name in the report what is still wrong.

## Graphics: before and after (24 November 2026)

`engine/look.js` and `engine/contact.js` draw every game's picture. To compare in any dev build, add to the address: `?nosky` (sky light), `?noao` (corner shading), `?noglow`, `?nograde`, `?nohaze`, `?nocontact` (soft shadows under people), `?noweave` (cloth), `?nograin` (surfaces), `?nosun` (sun in the sky), `?nopost` (no extra pass at all); `?aoview` shows the corner shading alone. `window.__LOOK` says what is on and why anything switched off.

`node tools/review/look-shot.mjs <game> <out.png> "<query>" [wait ms] [WxH]` takes a picture with every button hidden (with `shot=...` it uses the dev build's test view; under 600 wide it opens a touch phone). Judge a change by eye from before and after pictures in a bright place, a night place and an interior, and at phone size. `people-sheet` sheets load `engine/look.js`, so clothes show the weave (`noweave=1` to compare).

`node tools/people/bake-shade.mjs --all | --game <g> | <files>` bakes corner shading into packed bodies (the packer does it for new ones). Look at faces after it in several games (rule 9).


## Screenshot views added 27 November 2026 (Xaymaca)

- `?shot=film&key=<film>&at=<s>&ui=1`: the camera scene as a player sees it, with the black bars and the words in the lower bar. Without `&ui=1` the bars are off and the words float in a box over the picture, which is not what players see.
- `?shot=fill&key=<task>&at=<0..1>&ui=1`: a task's filling close-up (`TASKS[key].fill`, the calabash at the stream) held at a point.
- **Free camera (5 December 2026).** `?shot=film&key=<film>&at=<s>&c=x,y,z&l=x,y,z` (Shark Papers) puts the camera where you say in a film, to look at a boat or a deck from the side. Xaymaca's dev build takes the same `&c=&l=` with `shot=film` (it sets `S.viewOverFilm`). Both hold the film still at `&at`, so a camera aimed at a place stays aimed at it. To look at one hand, list the hand bones (`mixamorigRightHand`) from `window.__GAME.scene`, then place the camera 0.5 m from it, as a 960x540 `look-shot.mjs`; look from at least four sides (the hand's inner side, outer side, the knuckle end and from above) and at the stroke's catch, middle, finish and the tossed oar, for each oar. Mr Brown's dev build has `?titleview=px,py,pz,lx,ly,lz`: its title scene (the street, the coffin and crows, the barrow and the parked Anglia) seen from a chosen camera, and `look-shot.mjs` takes it without pressing Start. Add `&nocarmodels` to see the code-built cars for comparison. In the same dev build `window.__mb.at(x, z, yaw, pitch)` moves the player (to look at the John Crow on the yard fence from a metre or two away) and `window.__mb.dusk(k)` brings the dusk crows onto their awning (k 0 to 1), so a view of them can be taken with `titleview=9.9,3.4,1.6,9.9,3.2,4.7`.
- Any angle on a held scene: set `S.view = { pos, look }` and `S.viewOverFilm = true` through `window.__GAME` (dev only) to look at a boat from the side, the top or water level (the six-angle sheets used for the canoes).

**Clips (28 November 2026):** `tests/clips.mjs` (in `npm test`) checks every game's clips: each shipped clip is in the library, each clip the source names is shipped, and no new game has its own talk rotation. Known faults sit in lists at the top of the file and can only shrink. See `docs/CAST_MOTION.md`, section 5.

**A tree on a path is now an audit fault (4 December 2026).** `auditPlace` in `engine/audit.js` reports a flora tree whose foot overlaps a kerb or low wall (a box 12 to 50 cm high, at least 2.5 m long, at most 80 cm wide) or lies within reach of a walking route in `place.routes`. Utility poles are not trees and are left alone. It found six street trees on Mr Brown's kerb line (now in planters at z = 3.55) and one in Morant Bay (moved), and two limbs through low walls in Melissa (scatter kept clear).
