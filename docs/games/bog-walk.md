# Bog Walk 1904: the story plan

Status (16 Nov 2026): **all six chapter entries are playable in code**. The story was agreed with the owner on 13 Nov 2026. The older "Where things are now" section records an earlier build stage. Read `CLAUDE.md`, `docs/NEW_GAME.md` and `docs/CONTENT.md` first. This file is the game guide: the story, the facts we can and cannot use, the decisions, the build rules and the code map.

Title: **Bog Walk 1904: The Tube**. The game is in `games/bog-walk/`, started from `games/_template/`.

Vehicles (17 November 2026): the retired mule car in Kingston has turned wheels with flanges, axle boxes and springs, brake blocks, a curved roof, steps, corner posts and a brake staff at each end (`muleCar` in `places.js`); its colours are unchanged. The handcart by the yard gate has spoked wheels with iron tyres, side rails and an axle (`cart` in `props.js`, the same cart as Kendal's). The electric car was left alone: it already had this detail. To view: `?shot=mule` and `?shot=cart`. The `dugOut` in `detail.js` (17 November 2026) now builds a real dug-out canoe from `engine/boats.js` instead of half a tube on its edge; no scene places it yet.

## Decisions (agreed with the owner)

| Question | Decision |
|---|---|
| Who do you play? | A fictional young labourer. Real survivors are met in the journal only, never played. |
| Name the men who died? | **No.** The game never names any man who died, and does not use the surnames of the families on the newspaper's list either. They are "the men" and a number. |
| Does Zeke, the old valve man, come out? | **No.** He does not come out. It is told gently, in the morning scene with his daughter. |
| The 1899 flashback | **Yes.** It is chapter 1 and it is built. |
| The title | **Bog Walk 1904: The Tube.** |

Still open: the fictional characters' final names (Zeke, Rudy and Zeke's daughter are working names), and how the menu card picture looks.

## Build rules from the owner (13 Nov 2026)

These are being developed across the games and are not in `CLAUDE.md` yet. Follow them here, and move them to the shared docs when the owner writes them up.

1. **Nothing overlaps or passes through anything solid.** No character is placed in, or walks through, a solid object, and no two characters overlap. Solid things (tools, benches, walls, people) block walking, for the player and for anyone who walks. In this game the buckets and shovels are circles in `T.solids` (`tube.js`) and `clampPos` slides the player round them. Dev builds check that no tool overlaps another or sits under the manhole (`__bw.propOverlaps()`, and the autoplayer runs it).
2. **Things held in a hand are held properly.** The grip is at the hand, the object is not floating, does not pass through the body or face, and never covers the body or the middle of the view. In first person the torch is in a real fist: a palm behind the stick, **exactly four fingers** (each goes across the front of the stick and curls back round its left side, and they differ a little in length), **one thumb** (shorter and fatter than a finger, laid diagonally across the front of the first two fingers, with a thumbnail so nobody counts it as a fifth finger), and a sleeve leaving through the bottom of the screen. Count the digits in a close-up after any change to the hand (`?shot=fist` brings it close); an earlier version had the thumb in its own row and looked like six fingers. The fist sits at a fixed low spot, fully in view, and the torch is pivoted and scaled about it (`hand.place`), so it leans away, stays small, and is never cut off or in the way on any screen shape.
3. **Detailed graphics for the important sections** (the Tube, the manhole, the water, the yard at dawn, the ruins). Look at a screenshot of each at close range and from far away before calling it done.
4. **No overlapping text or other elements on screen, at any size.** The words and buttons are one flex column (top bar, subtitle, open space, bottom bar), so they cannot overlap by construction, and the subtitle sits under the top bar so the bottom corners stay free for the hand and the buttons. Dev builds check it (`__bw.hudOverlaps()` lists every visible pair of words and buttons that overlap, anything off the screen, and anywhere the hand, tested by rays through the real picture, overlaps a word or button, runs off the sides or top, or covers the middle of the view). The buttons sit at the right edge on wide screens and at the left on narrow ones. Check it at a desktop size, a portrait phone, a landscape phone, a small phone and a tablet (the check was run at 1280x720, 390x844, 844x390, 320x568, 768x1024, 667x375 and 360x640).

## Where things are now

Status (checked against the code, November 2026): all six chapters in `src/content.js` are built: the station on Sunday evening, Zeke's story in Kingston in 1899, inside the Tube, the water, the morning after, and the ruins today. There is a chapters menu, a journal and saving (`localStorage`), and people in the places outside the Tube. The people are bodies built for Marcus Garvey (`clerk1919`, `delegate1920`, `engineer1919`, `guide2020`, `hl_pressman`, `hl_woman`, `hl_worker`, `nb_elder`, `nb_seller`, `nb_youth`, `student2020`, `woman1914`), recoloured per person in `src/cast.js`; this game has no recipes of its own yet (to fix, follow `docs/PEOPLE.md` and the checklist in `docs/STANDARD.md`). Skin is lightened by `SKIN_LIGHT = 1.55` (Garvey draws the same bodies at 1.2). Some notes below were written for the first slice and still describe only the Tube.

Code is in `games/bog-walk/`:

| File | What it holds |
|---|---|
| `src/main.js` | renderer, the HUD, controls (keys, touch stick, drag to look, tap the rust), people (`loadBase`, `makeBody`), places (`BUILD`: station, kingston, yard, ruins), the night's phases (`work`, `trickle`, `rise`, `dark`, `out`, `end`), sound mixing |
| `src/dev.js` | the dev test views, the automatic checks and the autoplayer (dev builds only) |
| `src/content.js` | every word outside the Tube's own subtitles: `CHAPTERS`, `GOALS`, `TALK`, `LATER`, `JOURNAL`, `TALK_TARGETS` |
| `src/cast.js` | `LOOKS`: each person is a shared body plus colours |
| `src/places.js` | the station, the yard and the ruins (one site at three times) and Kingston in 1899 |
| `src/props.js`, `src/detail.js`, `src/wgfx.js` | copied from Kendal: props, grass and plants, textures and materials |
| `src/trains.js` | one line: the railway vehicles from the shared `engine/vehicles.js` (the same ones Kendal uses), built with `wgfx.js`. See "The train" below. |
| `src/hand.js`, `src/handmesh.js` | the torch hand in first person (made by `tools/bog-walk/hand_blender.py`) |
| `src/tube.js` | `buildTube`: the pipe wall (a grid we make so the manhole is a real hole), sand, rivets and flanges (instanced, in 10 m chunks), tools, rust patches, hung torches, the manhole, the rising water; and `makeHand`: the torch and fist in first person |
| `src/gfx.js` | every texture, drawn in code with a seeded random generator |
| `src/sfx.js` | the pipe's sounds on top of `engine/audio.js`: a short echo, drips, scraping, voices heard from far off, a torch hissing out, a clank, the water beds |
| `site/index.html` | the page and its styles (one flex column of words and buttons, so nothing overlaps) |
| `anim-clips.json` | the 17 shared animation clips this game uses (the build trims `anims.js` to them) |

Measurements that matter (all in `tube.js`): the pipe is 2.44 m across (`R = 1.22`), the sand floor is at `SAND = 0.5`, so the roof is 1.94 m above the floor and your eyes are at 1.45 m. The pipe runs from `ZMIN = -62` to `ZMAX = 14` and the manhole is at `ZM = 7.75`. Anything hung on the wall must stay under the roof (2.44 m up): a first version hung the torches too high and they were hidden behind the wall.

Test it:

```bash
node tools/build.mjs bog-walk --dev          # dev build: test views and the autoplayer
python3 -m http.server 8765                  # then open http://localhost:8765/games/bog-walk/site/
# ?shot=view1 (the start), cap (an opening title card; &line=2), end (the end card; &skipped=1), fist (the hand brought close), patch (&p=0 to 5, &half=n or &clean=0,1 to show scraping), up, manhole, torch (&t=0 to 5), back (&z=-18),
#   water (&wl=0.55&z=-12&yaw=3.14), dark (&wl=0.9&torch=0&vig=0.85), hud (the worst-case words and buttons) are views;
#   add &x= &z= &yaw= &pitch= &wl= &torch= &vig= &sky= to place the camera and the water by hand, and &quick to run every timed part at 15% length.
# ?auto=1 plays the whole night, ?auto=2 presses Skip at the first sign of water, ?auto=3 plays the opening cards by their own timers first. The result is in the page title and in #autolog.
# The automatic checks (owner rule, docs/TESTING.md section 5). Each writes its lines to #autolog and its count to the page title; every one must report 0:
#   ?test=audit    AUDIT n   the engine's place audit (floating things, people inside solids, spots that cannot be reached), tools that overlap, and anything hung
#                            inside the pipe that is really outside its wall (hidden), for every place and the Tube.
#   ?test=held     HELD n    things people carry in every place (the engine's auditHeld), and the torch in your hand: exactly four fingers and one thumb with a nail, every digit on
#                            the stick, the stick upright, and the hand never overlaps a word or button, runs off the screen, or covers the middle (with and without the black bars)
#   ?test=layout   LAYOUT n  each interface state in turn (title, work, the water, the dark with the black bars in, the opening card, the end card): nothing overlaps, runs off
#                            the screen or is clipped; the end card's button and credit link are on top. Run it at 390x800, 667x375, 800x500 and 1280x720.
#   ?test=resume   every saved stage reloads into the right place.
#   Not wired yet: ?test=cloth, ?test=walkers, ?test=skin (docs/PEOPLE.md).
#   node tools/build.mjs bog-walk --dev, then for example:  google-chrome --headless=new --no-sandbox --use-gl=swiftshader --enable-unsafe-swiftshader --window-size=667,375 \
#     --virtual-time-budget=60000 --dump-dom "http://localhost:8765/games/bog-walk/site/index.html?test=layout" | sed -n '/<pre id="autolog"/,/<\/pre>/p'
# Proof that the checks can fail: with a flame hung above the roof, a bucket under the manhole, a finger off the stick, a fifth finger, only three fingers, a tipped torch, or
#   a word moved onto another, the right check reports it, and with everything restored it reports 0. Do this again whenever a check is changed.
# In the console: __bw.hudOverlaps(), __bw.propOverlaps(), __bw.tubeAudit() and __bw.tubeHeld() return the lists behind those checks (all should be empty).
#   The autoplayer (?auto=1, 2 or 3) runs the audit and the overlap checks too and fails if any reports a problem.
```

### The train

The special train that brings the coffins into the yard in chapter 5 (`buildYard` in `places.js`, run by `ON[54]` in `main.js`) is Kendal's 1890s engine and goods wagons, from the shared `engine/vehicles.js`: `steamLoco('late')`, a 4-4-0 with outside cylinders, a roofed cab and a coal tender, and two `wagon()`s with slatted sides. Until November 2026 the game had its own older, rougher copy of Kendal's `trains.js`; it now shares Kendal's code, so a fix to a vehicle shows in both games.

Why these fit 1904: the railway was handed back to the government in 1900 and became the Jamaica Government Railway, and it ran steam engines until 1964 (Wikipedia, "Rail transport in Jamaica"; International Steam Pages, "Jamaica"). We found no photograph or roster of the engines it used in 1904, so the 4-4-0 is a general picture of an engine of the 1890s, the same as in Kendal's 1890s chapter, and the slatted wagon is a goods wagon of the banana trade. Kendal's wooden bogie coach (`woodCoach`) is drawn as a 1950s coach and is not used here. The record says only that the coffins "came by special train" at 11:50; that it was an engine and goods wagons is our choice.

The electric tram in Kingston in 1899 (chapter 2, `electricCar` in `places.js`) and the retired mule car are a different kind of vehicle, built in this game's own `places.js`. They are kept as they are, except that the tram's four wheels are now the railway's turned wheels with flanges (`wheel()` from `engine/vehicles.js`) instead of plain discs.

### The cinematic moments (owner rule: the major events must feel cinematic)

Each major event is staged, not just switched on. The helpers are `bars`, `hideHud`, `caption` and `captionOff` in `main.js`, the camera's acting is in `tick`, and the sounds are in `sfx.js`.

| Moment | What the player sees and hears |
|---|---|
| **The opening** (`startIntro`) | Black, with the letterbox bars in. Two title cards fade in and out: "Bog Walk, Jamaica / June 1904", then "The last tram has gone. / The water in the pipe is shut off." Then a slow fade up into the Tube as the bars slide away and the words appear. Any key or tap skips it ("Tap or press a key to skip"). It plays once per visit; "Play the night again" goes straight to the work. |
| **The first water** (`startTrickle`) | A held breath: almost every sound drops away for about 2.6 s, your view slowly dips to the water at your feet and comes back, and a low drone starts under everything. |
| **The rush** (`startRise`) | A deep boom heard far off. From then on the camera has a low rumble that grows with the water, the roar grows, the drone climbs. |
| **The torches go out** (`startDark`) | The black bars slide in (the words move inside them and the hand rises to stay clear), the view narrows a little, and the torches on the walls go out one by one, the far ones first, each with a hiss; yours goes last. A soft heartbeat starts and speeds up a little. The edges of the screen darken. Only the pale light from the manhole is left. |
| **The climb** (`startOut`) | The words fade away and the bars stay. You glide to the manhole and up into its neck, looking up. The air swells, the sky turns from night blue to dawn, the view widens, the rumble dies, and the picture fades to white. |
| **The end** (`showEnd`) | The bars go, and a card says you are out. |

No cinematic element may break the no-overlap rule. The bars are in the same flex layout as the words (the whole `#hud` is inset by the height of a bar), the captions only show while the words are hidden, and the hand is lifted clear of the bottom bar. The overlap check runs with the bars in (`&cine=1`). Test views: `?shot=cap` (an opening card, `&line=2` for the second), `&cine=1` on any view (bars in), `?auto=3` (plays the opening cards on their own timers, then the night).

### Known issues and notes

- **Menu card.** The card is in `menu/index.html` (class `bogwalk`, rust orange, "New" tag, "Bog Walk, 1904 / The Tube") with the poster `menu/bog-walk.jpg`. To remake the poster, build with `--dev`, serve the repo and render `games/bog-walk/site/index.html?shot=poster` at 1280 by 720 (the view hides the words and frames the manhole's light at the end of the pipe); the card's picture is that render brightened about a third and saved as a JPEG of about 80 KB. The menu was checked at seven sizes for overlapping or clipped card text.

- **How to rebuild the torch hand.** The hand in first person is a real modelled hand: the shared character `hl_worker` (a MakeHuman body), posed in Blender, shipped as a small module `games/bog-walk/src/handmesh.js` (about 46 KB, 16-bit positions, baked light per vertex, named parts) that `hand.js` smooths once more (Loop subdivision) and splits into the meshes the held check counts (`palm`, four `finger`, `thumb`, `thenar`, `wrist`, `sleeve`, four `fingernail`, `thumbnail`). To remake it: `node tools/bog-walk/unpack_model.mjs hl_worker` (writes `build/bog-walk/hl_worker.glb`), then `/root/venv/bin/python3 -I tools/bog-walk/hand_blender.py -- scale=1.0 back=0.0 sub=0 roll=60 dissolve=0.18` (about 15 seconds; add `render=1` for preview pictures in `build/bog-walk/`). The script slims the fingers (`slim=`), wraps each finger round a cylinder of the torch's radius along a path that leaves the knuckle, touches the handle and circles it (`rho=`, `stretch=`, `squeeze=` stack them), poses the thumb by a joint search so it lies up along the handle, turns the wrist (`fx fy fz`), rolls the hand about the handle (`roll=`, 60 degrees puts the stacked fingers across the front), builds a rolled cuff and the open end of a sleeve round the forearm, thins flat areas (`dissolve=`, about 11k triangles after the game's smoothing), presses skin out of the handle, bakes ambient occlusion and writes the module. The torch itself (handle, rag head, bindings, flames, light) is still built in `hand.js`. Skin follows owner rule 9 (`SKIN`, `SKIN_LIGHT` in `hand.js`). After any change run `?test=held` and `?test=layout` at 390x800, 667x375, 800x500 and 1280x720, `?test=audit`, and `?auto=all`, and look at `?shot=fist`.

- **Credit link.** "Created by **Kellz 5.0**" is a link to `https://www.instagram.com/kellzilla_5.0` everywhere it appears: this game's title screen and end card, the menu header, the About page footer, and the credits panels of Port Royal, Garvey and Kendal (the big "Created by" line inside the panel; the small "Created by Kellz 5.0" button in those games still just opens the panel). Every link opens in a new tab with `rel="noopener noreferrer"`. A new game should do the same.

- **Engine bug, fixed.** `stepSound('water')` in `engine/audio.js` used to set the sound's buffer twice, which browsers refuse, so it threw the first time anyone stepped in water with sound on (Port Royal's swim, Kendal's beach and bucket actions call it). It is fixed in the engine now. Bog Walk keeps its own `waterStep` in `src/sfx.js` only because it deepens the sound with the water and sends it through the pipe's echo.
- **Test sound in a browser that allows it.** The autoplayer is silent in headless Chrome unless it is started with `--autoplay-policy=no-user-gesture-required`; run it that way once after any sound change, because errors in sound code only show when the sound really plays.
- **It is already on the public site.** `tools/dist.mjs` builds every folder in `games/` that does not start with `_`, so this game is served at `/games/bog-walk/site/` after the next deploy, although the menu does not link to it yet. Add the menu card (see `docs/NEW_GAME.md`, step 1) only when the owner says it is ready.
- **The torch no longer cuts through the pipe** (21 November 2026; the owner: "I can turn and cut through the pipe"). The torch is held 0.55 m in front of the eye, but at the side of the lane (`LANE` 0.62 m, eye at 1.95 m) the wall is only 0.26 m from the eye along the pipe's radius, and the roof is nearer than the torch when you look up. So the torch head and flame went through the wall, and the flame's light with them: the wall you faced went black and its rivets were lit from behind. Now `hand.js` draws the hand, torch and flame in the nearest slice of the depth range (always in front of the pipe), `hand.keepLightInside()` keeps the flame's light at least 0.2 m inside the wall, and the front of the view is at 0.05 m in the Tube (`NEAR_TUBE`; 0.08 m outside), so its corners reach 0.10 m at most and cannot cut the flange bolts 0.14 m away. The lane is as wide as before. The action button `#act` (Scrape, and the buttons outside) is now placed by `engine/action-button.js` with every other game's: centred, 62% down the screen.
- **Looking straight up the manhole** (`?shot=up`) is the roughest view: the neck and the ring seam beside it are lit very close and a little faceted. The end of the night will glide you up through it, so polish it when the station yard is built.

## The event in one paragraph

In 1904 the trams of Kingston ran on electricity made at a power station near Bog Walk, in St Catherine. The station was driven by water from the Rio Cobre, which ran down a huge pipe called the Tube. Every Sunday night, after the last tram, the water was shut off so that gangs of labourers could go inside and clear out sand and rust. In the early hours of Monday 27 June 1904, with about 61 men inside, water came into the pipe. About 28 men got out. 33 died. It was called "without precedent in the annals of Jamaica". No one could say for sure why the water came.

One correction to the idea as first described: the water did not rush *out* of the pipe. It rushed *in*, on the men who were cleaning it.

## What we know, and how sure we are

All of this comes from secondary sources. The original *Gleaner* of 28 June 1904 has not been read yet. Treat every row as "most sources say" until it is checked (see "Research still to do").

| Fact | Status |
|---|---|
| A hydroelectric station on the Rio Cobre near Bog Walk was started in 1898 and finished in 1899. It powered Kingston's electric trams, which replaced trams pulled by pairs of mules. It closed in August 1966. | Wikipedia ("Bog Walk"), citing Brian Hudson, *Waterfalls of Jamaica* (2003). Kingston's electric trams ran from 31 March 1899 to 1948 (our Garvey notes). |
| The company is called the West India Electric Company in some sources and the Electric Tramway Company in the 1904 report. | Names differ. Check. |
| The Tube carried water from a reservoir on the Rio Cobre to the station. It was 8 feet across. A photo caption says 6,200 feet long, 1,700,000 pounds, 260,000 rivets, "the largest pipe in the world". One article says "cast iron", but a riveted pipe is more likely plate. | The 8 feet is repeated everywhere. The rest is one caption: say "said to be". Material unknown. |
| About 15 yards from the station the pipe rose slightly, then curved sharply for seven or eight feet before running downhill into the station. | One source (the 1904 report as retold). |
| The manhole was two feet eight inches across. | Two sources agree. |
| The water was normally shut off at twelve o'clock on Sunday nights "after all traffic has ceased", so the gangs could clear sand and rust. | The 1904 report as retold. |
| **Date: the morning of Monday 27 June 1904.** | The 2021 retelling of the 28 June 1904 report says 27 June. Several other pages say 24 June. **24 June 1904 was a Friday** and 27 June was a Monday, which fits the Sunday-night shut-off. This is our own calendar check, so confirm it in the original. |
| The men went in about 1 a.m. Water began to rise slowly. About 4 a.m. they panicked. The pipe filled in "over twenty minutes". | Retellings of the 1904 report. |
| Colin McDonald, a survivor, told a reporter the water began to rise within about an hour of going in and he did not think it was anything to worry about. | The 2022 retelling, as a paraphrase. Not a quote. |
| Mr Douparrouzel, the chief electrician, said: "I told the men that there was a little water coming but it was not from the dam." | The 2021 retelling of the 1904 report. Spelling of the name to check. |
| Counts: 61 went in (one retelling also says "60 odd" and a rumour of "some 80"); 28 came out; 33 died. | 61 = 28 + 33, which fits. One retelling says 17 escaped and another says "no survivors": both are wrong. |
| The cause: the 1904 headline says "No Accurate Information as To Cause". Two theories were reported: an order to let more water in to wash out sand, with a board at the intake removed for ten or twenty minutes; or sand built up a temporary dam and the water behind it burst through. One account says the main valve was never fully closed. | Disputed. The game never says which is true. |
| One retelling says three men panicking at the manhole may have blocked it. Another calls that a belief, not a finding. | **Not shown in the game.** See the rules below. |
| The headline, cited in Wikipedia's references: "Fearful Catastrophe At Bog Walk Drowning Men Fight For Life Sudden Rush of Water Causes Panic 33 Able-Bodied Men Drowned In Water-Pipe No Accurate Information as To Cause Of The Disaster" (*Gleaner*, 28 June 1904). | Real wording. Check capitals and spelling in the original. |
| Afterwards: the men were laid out on the ground floor of the superintendent's house; coffins came by special train at 11:50; the company paid for coffins, clothing and burial and gave cash to families who lost their income; burials were at family homes or the Linstead churchyard; police guarded the site overnight; Kingston heard between 7 and 8 a.m. and crowds filled the stations and newspaper offices by 9. | The 2021 retelling. |
| People named as doing things that morning: Dr Hammond (woken at 4:15 a.m.), the Rev. J.T. Dillon (Baptist, Linstead), the Rev. C.R.G. Thomas (Anglican rector, Linstead, arranged graves), Mr Haggart (the company's attorney, arranged identification, burials and relief), the Hon. E.G. Osborne-Smith (spoke calmly to the crowd), Coroner J.V. Leach. | The 2021 retelling. |
| An inquest was expected the following Monday. Its result was not found. Later pages say only that "investigations ruled the event an accident" and that many people felt "someone had blundered somewhere". | Verdict unknown. Do not state one. |
| The trams ran again within days. Buses replaced trams in the 1930s; the trams stopped in 1948. The dam, the ruins of the turbine house, some concrete supports and "a shell of the pipe" are still there. | Wikipedia ("Rio Cobre Dam") and a 2016 jamaicans.com post. No memorial was mentioned in anything we found. |

Sources used so far: the *Gleaner* retellings "1904 Bog Walk disaster relived" (2 July 2021) and "33 die in Bog Walk tube incident" (6 July 2022), both sponsored pieces that say they are independent of the newsroom; Rebecca Tortello, "Bog Walk Tube", *Pieces of the Past* (*Gleaner*); Wikipedia "Bog Walk" and "Rio Cobre Dam"; jamaicans.com, "See What's Left of the Bog Walk Tube" (2016, contains errors, so used for the ruins only).

## The build script (agreed with the owner, 13 Nov 2026)

The owner said yes to all three next steps: a better torch hand, an in-game menu like the other games (Journal, Chapters, Reset, sound icon, Main Menu), and more story before and after the Tube. This section is the script the build follows. It refines the chapter table above; where they differ, this section wins.

### Rules for the words

- **Real people say only words from the record.** Mr Douparrouzel's one line is his own report: he told the men "there was a little water coming but it was not from the dam". In the game he says "A little water is coming. It is not from the dam." Nobody else real speaks. Dr Hammond, the ministers, Mr Haggart and Mr Osborne-Smith are seen doing what the record says they did, and the words on screen describe it ("Dr Hammond looks after the men."). They never speak.
- **Orders in the pipe come from Bass Henry**, the fictional leader of the gang. The earlier build gave Douparrouzel made-up lines ("Scrape the plates clean", "Out, all of you!"). Those lines now belong to Bass Henry.
- Lines are about 12 words or fewer. Fictional people get first names or nicknames only.

### Places (one site, three times, plus Kingston)

| Place | Used in | What it is |
|---|---|---|
| The station, evening | Ch 0 | A yard by the river with hills behind. The turbine house (a brick building with tall windows and a spinning wheel and a switchboard inside), the end of the Tube where it curves down into the station, a valve wheel on a stand by the Tube (a general picture: the record does not say where the valve was), a notice board, lamps. Sunset into night. |
| Kingston, 31 March 1899 | Ch 1 | A street with board-and-zinc shops with verandas, gas lamps, a track in the road, overhead wires on poles, the tram depot doors. A crowd. A mule car standing at the side, retired. The first electric car, painted, with an open platform and a trolley pole. |
| Inside the Tube | Ch 2 and 3 | The existing night (tube.js and the night code). |
| The station yard, morning | Ch 4 | The same yard as Ch 0, at dawn going to day. The superintendent's house (a wooden house with a veranda), a gate, a short siding where a special train stops. |
| The ruins, today | Ch 5 | The same site among trees: broken brick walls of the turbine house with no roof, concrete supports in a row, a rusted half-shell of the pipe, the river and the dam, an information board. Bright day. |

### Chapters

**0. The station (Sunday evening, 26 June 1904).** You are a young labourer on your first Sunday-night shift.
- Rudy (your friend) waves you over: "There you are! First night on the gang?"
- Bass Henry: "We go in when the last tram is done."
- Go into the turbine house and see the wheel spin. Old Zeke: "This water makes the light for all of Kingston." "It turns the wheel. The wheel makes the power."
- The notice board: put the journey of the water in order (river, dam, Tube, wheel, wires, tram). Card buttons, as in Garvey's timeline. A wrong pick just says "Not yet. Try again."
- Midnight. Zeke: "Help me turn the wheel. Slow and steady." Hold the button (or drag round) to close the valve. The hum fades, the lamps dim, the yard goes quiet.
- Zeke: "Now the Tube is empty. Our work can start."
- The chapter ends with a card and the jump to Ch 2 (or Ch 1 if you choose "Hear Zeke's story").

**1. The first electric tram (Kingston, Friday 31 March 1899).** Zeke tells it on the break: "Let me tell you about the day the trams changed." You are a boy of about 15, first person. An Exit button works at any time.
- An old mule-car driver (fictional, "Mr Bertie") by his mule car: "My mules pulled this car for years." "Now the wires will do it."
- A woman in the crowd (fictional): "They say it runs with no mule at all!"
- A conductor (fictional) by the depot: "Mind the track. The car is coming out."
- The car glides out with a hum and a bell. People cheer. Ride it a short way toward the foot of King Street (the first line ran from the depot on Orange Street to the foot of King Street).
- The end: "The power for these trams came from Bog Walk." Back to the station (Ch 2).

**2. Inside the Tube (about 1 to 3 a.m.).** The existing work phase. Bass Henry gives the orders. Zeke: "Sand and rust. The same every Sunday night." When water reaches your boots, a choice: **Tell Bass Henry** or **Keep working**. Either way Mr Douparrouzel's own line follows. Neither choice is called wrong. Only the next line changes: Bass Henry nods, "Keep your eyes open.", or Rudy asks, "Did you see the water?"

**3. The water (about 4 a.m.).** The existing night: trickle, rise, dark, out. Bass Henry: "Out, all of you! Go to the manhole!" Zeke: "Keep to the wall. Go on." Skip button as now.

**4. The morning after (Monday 27 June 1904, dawn to noon).** The words stay gentle.
- A card first: "Of about 61 men in the Tube, 28 came out. 33 did not."
- The men who came out sit on the ground in blankets. Rudy sits with them: "I am here. I made it." (Rudy came out.)
- Seen, not spoken: Dr Hammond looks after the men. The two ministers from Linstead talk with families. Mr Haggart, the company's lawyer, writes names in a book. Mr Osborne-Smith speaks calmly to the crowd at the gate. Each one has a small caption when you look at them ("Dr Hammond was woken at 4:15 a.m. He came to help.").
- A reporter (fictional, "the man from the Gleaner"): "What did you see in there?" Sort cards into "I saw it" and "I heard it": I saw: water at my boots; the torches go out; the light at the manhole. I heard: "80 men are dead" (wrong: the first reports were wrong); "a board was taken off at the dam" (a theory); "the water came from the dam" (not known). He says: "Thank you. I will only print what you saw." **Moved to Activities (owner, 15 December 2026: "Move to Activities"):** the sort no longer stops the story; it opens with the other Activities when the story is finished, and the talk now ends on a line that says its point.
- Zeke's daughter (fictional, "Miss Ivy") at the gate: "Have you seen my father? Zeke?" The game says plainly: "Zeke did not come out." Choice: **Tell her what you saw** ("He helped me find the wall.") or **Tell her he was brave** ("He was calm. He helped the young ones."). Her reply changes: "Thank you for telling me." / "Thank you. I will remember that." Nothing more is shown.
- A train whistle. A caption: "A special train came at ten to twelve. It brought coffins for the men." The scene fades.
- Card: "The company paid for the burials and helped families. Many people still felt someone had made a mistake."

**5. The ruins today.** A fictional teacher ("Miss Grant") and a student ("Kemar").
- Miss Grant: "This is where the Tube came down to the power station."
- The information board shows the real 1904 Gleaner headline (older readers' version), and a gentle line under it: "In 1904, 33 men died here when water came into the pipe."
- Kemar: "Why did the water come?" The sorting card is headed **"Let's sort what we know"** (owner, 21 Nov 2026: the old heading read as if it were the question). Sort cards: **We know it**: 33 men died; the men worked on a Sunday night; the pipe was 8 feet wide. **A guess**: someone opened a gate at the dam; sand piled up, then broke, and let the water in. **Nobody knows**: why the water really came. **Moved to Activities (owner, 15 December 2026: "Move to Activities"):** the sort no longer stops the story; it opens with the other Activities when the story is finished, and the talk now ends on a line that says its point.
- "What happened next?" Put events in order, first to last (plain words for a 6-year-old, 21 Nov 2026): electric trams start (1899); water fills the Tube (1904); the trams run again a few days later (1904); the trams stop for good (1948); the power station shuts (1966).
- Kemar: "Who was to blame?" Choice: **"Nobody can say for sure."** or **"We should keep asking questions."** Miss Grant's reply changes slightly; both are right.
- The end card. Every choice is listed on the "Your journey" journal page.

### Interface (same as the other games)

The top right holds the Reset button (icon), the sound button (icon) and the Journal button with a count. The Journal panel has tabs and a footer with Main Menu (always available on the website) and Chapters. The Chapters panel lists the six chapters; each opens when the one before is done; footer: Credits and Start again. Reset opens a card: restart this chapter, start the whole story again, or Main Menu. Progress, journal pages and choices are saved in localStorage (key `bogwalk-save`), with `?test=resume` wired as in the other games.

### Journal pages (each with "Dig deeper")

The power station; The Tube; The first electric trams (1899); Sunday nights; The water; The morning after; What the newspaper said; Why did it happen? (theories, no verdict); The ruins today; Who is real and who is fictional (Rudy, Zeke, Ivy, Bass Henry, Mr Bertie, the reporter, Miss Grant and Kemar are fictional; Douparrouzel, Dr Hammond, the ministers, Mr Haggart and Mr Osborne-Smith are real); Your journey.

## The story

You are a fictional young labourer on your first season with the tramway company's Sunday-night gang. The story is one long night and the morning after. The dramatic question, in plain words: **what do we owe the people whose hard work keeps the lights on, and how do we remember a disaster when nobody can say exactly why it happened?**

The honest centre of the game is the *not knowing*. The first reports were wrong (80 dead, 300 saved), the sources still disagree on the date, and nobody could say why the water came. The game teaches how we sort what we know from what we heard, which suits Garvey's fact-or-rumour cards and a history class.

### The hero

- Fictional. The journal page says so (owner rule 3).
- About 20. The Gleaner says most of the men were unmarried labourers between about 20 and 50, so the game does not put a child in the pipe.
- Always first person, as in Garvey. You never see your own body.
- **Real people are met, never played.** Colin McDonald and the other survivors are not played and do not speak. They appear in the journal and in what the newspaper printed. The hero "stands for" the men who got out.

### Chapters

Six chapters, matching Port Royal's six (0 to 5), chosen from the Chapters menu. Each ends with a "History / Story" journal page saying what really happened and what is fictional.

| # | Port Royal chapter it matches | Where and when | Walk and do | Remembered choice |
|---|---|---|---|---|
| 0 | Arrival | **The power station, Sunday evening 26 June 1904.** The turbine hall, the yard, the mouth of the Tube. | Meet Mr Douparrouzel, Old Zeke (the valve man) and your friend Rudy. See the turbines spin. Put the journey of the water in order on a board: river, dam, Tube, turbine, wires, tram. At midnight, after the last tram, turn the valve wheel with Zeke and watch the hum fade and the lights dim. | none |
| 1 | Ned's story (flashback) | **Kingston, 31 March 1899: the first electric tram.** Zeke tells it on the break; you play the day, first person, as a boy of about 15. | Stand in the crowd on a Kingston street, watch the first car, hear what the mule trams were like. Gives the reason the Tube mattered, and shows the joy before the grief. An Exit button works at any time, as in Ned's story. | none |
| 2 | The warehouse (ordinary life before the shock) | **Inside the Tube, about 1 to 3 a.m.** A round iron tunnel, 8 feet across, lit by torches, rivets in rows, sand on the floor. | Scrape the rust patches until the metal shines (tap each one), shovel sand into buckets, pass them to the manhole, talk to the gang. Time is called out: "Two o'clock." Water begins to drip. | Notice water around your boots and **tell Mr Douparrouzel or keep working.** Either way the record is kept: he says his real line, or a worker does. Later lines change, never the outcome, and neither choice is called wrong. |
| 3 | The earthquake | **The water, about 4 a.m.** | The playable sequence (below). You reach the manhole and a hand pulls you out. | none |
| 4 | The days after | **The station yard, dawn to noon, 27 June.** | The men who came out sit on the ground. Meet the doctor, the two ministers, the company's attorney and a member of the Legislative Council, each doing what the record says they did. A *Gleaner* reporter (fictional) asks what you saw: sort "what I saw" from "what I heard" and pick only what you saw. Zeke's daughter asks about her father. A train whistle: the coffins arrive. | How you answer Zeke's daughter: **say plainly what you saw, or say he was brave** (the game never says he was a hero because no one knows). Her later line changes. |
| 5 | The tombstone (and today) | **The ruins of the Tube, today.** The dam, the turbine house walls, the concrete supports, a shell of the pipe. | A fictional teacher and a student. Read the real *Gleaner* headline on an information board (older readers' version first, a gentler line for the youngest). Sort the theories and the facts we still do not have. Put the later events in order: trams again within days, buses in the 1930s, trams end 1948, station closes 1966. | The student asks "Who was to blame?" Choose how to answer. The "Your journey" journal page lists every choice. |

The branches rejoin at the end of every chapter, so each has one `done()` test and the autoplayer can follow it.

### The playable night (chapter 3)

- **The "You are out" card goes only forward** (owner, 8 December 2026: "just forward story progression"). Its one button is **Next chapter**; there is no "Play the water again". A player who wants the water again picks it from Chapters.

Modelled on Port Royal's earthquake (`Q` phases calm, tremor, main, swallow, sea). We use phases `work`, `trickle`, `rise`, `dark`, `out`, kept in one state object like `Q`.

1. **work**: you are scraping. A drip, then another. The torches hiss.
2. **trickle**: water pools at your boots. Zeke: "It will pass. It always passes." The chief says to move toward the exit. Voices call along the pipe.
3. **rise**: the water climbs to your knees. A low rushing sound builds. People are heard, never seen.
4. **dark**: the torches go out. The screen narrows to a vignette, as in the swallow phase. Keep your hand on a row of rivets and follow the voices toward a small light.
5. **out**: the light is the manhole. A hand reaches down. You squeeze up through a hole 2 feet 8 inches wide, and the air outside is cool and quiet. Cut to the grey of dawn.

Rules for this sequence:

- **No failing, no timer, no game over.** You are always able to reach the manhole.
- **Nobody is shown in the water. Nobody falls.** You hear voices, then fewer voices, then you are out.
- **The manhole is never turned into a crush, a blockage or blame.** Whether men crowded at it is a belief in one retelling, not a finding.
- A **skip** button, like `finishQuake(skipped)` in Port Royal, for any player who would rather not play it.
- The game never says why the water came. In the dark, the water simply arrives from the far end, the way the survivors described it.

### The honest telling

- 33 of 61 died. Some of the story's people do not come out. We say so plainly and kindly, in the aftermath, in words: "Zeke did not come out." Nothing is graphic.
- The company paid for coffins and burials and gave money to families. Many people also felt someone had blundered. **Both are stated, as reported, with no verdict.**
- Douparrouzel is a real man who was in the pipe and led men out. He is shown fairly. The cause theories name no person.
- Real people only say words traced to the record. At present those are Douparrouzel's one line and the newspaper headline. Everyone else's lines are labelled as fictional in the journal. Doctors, ministers and officials appear doing what the report says they did and say only short, plain lines.
- Do not invent facts the record does not give: wages, hours, who hired whom, what tools the men used, where the valve was. Where the game shows these, it is "a general picture" and the journal says so, as Garvey's print shop does.

### Cast

| Who | Real or fictional |
|---|---|
| The hero (you) | Fictional |
| Mr Douparrouzel, chief electrician | Real. One traced line. |
| Mr Lewis (company manager), Mr Haggart (company attorney), Dr Hammond, the Rev. J.T. Dillon, the Rev. C.R.G. Thomas, the Hon. E.G. Osborne-Smith | Real. They appear in chapter 4 doing what the report says. Spellings and roles to check. |
| Colin McDonald and the other survivors | Real. Named in the journal only. |
| The 33 men who died | Real. **Not named anywhere in the game.** They appear as a number and as "the men". |
| Old Zeke, the valve man (working name) | Fictional. Does not come out. |
| Rudy, your friend (working name) | Fictional. Comes out. |
| Zeke's daughter (working name) | Fictional |
| The *Gleaner* reporter | Fictional. Stands for the reporters who were there. |
| The man with the torch at the manhole | Real, unnamed in the record. The hand that pulls you out stands for him. |
| The teacher and the student, today | Fictional |
| Tram conductor and crowd, 1899 | Fictional |

Fictional people get first names or nicknames only, so no one can be mistaken for a real man.

## What is needed

**Reuse (copy from Garvey and Port Royal, then consider moving into `engine/`):**
- Conversations, journal, chapters, saving, goals, helper arrow, speech marks, joystick and look controls.
- Garvey's timeline board (put events in order) for the water's journey and for today's events.
- Garvey's fact-or-rumour cards for the reporter scene.
- Garvey's `tools/garvey/era.py` for 1900s clothes. Workers' shirts and trousers, caps, and a few women for the families.
- Port Royal's `Q`-style phase machine, vignette and skip for the night.

**New:**
- **The Tube interior**: a round tunnel built in code, with a riveted-iron texture drawn on a canvas (the games draw their textures in code), seams every metre or two, patches of rust that clean to bright metal, sand drifts, hanging torches (two or three real lights only, for phones), a manhole with light coming in.
- **Rising water**: a see-through plane that climbs the pipe, tinted darker as it rises.
- **The power station**: turbine hall (a spinning wheel and a switchboard), valve wheel, yard, the mouth of the Tube where it curves down into the station.
- **The yard at dawn**: the superintendent's house, a gate, a platform for the train.
- **The ruins today**: concrete footings, broken walls, a shell of the pipe among trees.
- **A valve-wheel activity** (turn it by dragging in a circle or holding the button).
- **Sound** (engine audio is all made in code): a turbine hum that fades when the valve closes; drips and a short echo for the pipe (a small new `echo` using delay nodes); a rushing-water bed for the night; no music until the aftermath, where `cue('sad')` can play.
- **The tram and a Kingston street** for chapter 1 (Garvey has no street yet). One early electric tram car, a stretch of track, shopfronts with verandas and zinc roofs, gas street lamps, a crowd of instanced figures.

**Test views and autoplayer** as in `docs/TESTING.md`: `?shot=` views for each place and the night, `?auto=N` playing each chapter, and a phone-layout check. Reading-level and facts passes before it ships.

## Research still to do

1. **Read the original *Gleaner* of 28 June 1904** (Gleaner Archives, the National Library of Jamaica, or the Jamaica Archives in Spanish Town). Settle the date, the counts, the exact headline, the spelling of Douparrouzel's name and his words, and the spellings of the officials, doctors and ministers. The names of the dead are not needed, because the game does not use them.
2. Find the **inquest result** and any later inquiry: the coroner's report, the *Jamaica Gazette*, and the *Gleaner* of early July 1904.
3. Read Hudson, *Waterfalls of Jamaica* (pp. 55 and 59) and Tortello's "Bog Walk Tube".
4. Is there any **memorial or grave marker**, in the Linstead churchyard or at the site? Where exactly are the ruins, and can people visit?
5. Get the plant's facts straight: what the Tube was made of, the real length, 900 kW or 1,500 H.P., who built it, the company's correct name.
6. Confirm 31 March 1899 as the first day of electric trams, and what the mule trams were like (chapter 1 depends on it). Also what the first car looked like and where the first route ran.
7. The method of cleaning: tools, lighting (torches or lamps), where the valve and the intake board were. Until found, show only a general picture.
8. Photographs to use as a guide (reference only, never textures): the National Library of Jamaica and the Gleaner's photo archive for the ruins and the tramway; period engineering photographs of riveted penstocks.

## To test once it is built

- **The water scene** (chapter 3) is the one to try on a nervous 6-year-old with a parent beside them. As planned: slow rise, a vignette, only voices, a hand at the manhole, a skip button.
- **Zeke's daughter** (chapter 4). If it proves too heavy for the youngest players, the scene can move to "Dig deeper" and the rest of the chapter stays. The decision that Zeke does not come out stands either way.
- **The "tombstone" of this game.** Because the men are not named, chapter 5 rests on the real *Gleaner* headline and on the ruins. If a memorial or grave marker is found (research item 4), it can take the place the tombstone has in Port Royal, without naming anyone the game has not been told to name.

## Build order

1. Spike: the Tube interior, the rising water and one torch, running on a phone.
2. Chapters 0 and 2 (the station and the work), then 3 (the night).
3. Chapter 4 (the morning), then 5 (today).
4. Chapter 1 (the 1899 flashback), which needs the Kingston street and the tram.
5. Polish: reading level, facts check, phone layout, sound, menu card, all the autoplayers.

## Look-alikes (17 November 2026)

The yard, the station, Kingston and the ruins had the same face side by side: the workmen (`hl_worker`), the youths (`nb_youth`) and the women (`woman1914`), and Rudy beside workmen on his own body. `?test=audit` now runs the look-alike check (`placeFaces`, `engine/faces.js`): 13 lines before, 0 now. The three recipes list `"variants"`, so `tools/people/rebuild.mjs` built two more faces of each as light copies (`<name>_b_lo.js`, `<name>_c_lo.js`, six files, about 1.0 MB together, each fetched only where it is used), and `ensurePlace` in `main.js` calls `spreadBodies` so no two copies with one face are within 4 m; story people keep the body's own face. The workmen still wear the same work clothes, as they should.

## Audit 0 (17 November 2026)

`?test=audit` went from 30 lines to 0, held 0.
- Scattered stones (`rockField`) keep apart; some sat inside each other.
- The generator, its shaft, bearings and flywheel are one machine (`mg`, `noBatch`), and the valve is part of its stand: the parts run into each other on purpose.
- The governor's rod ends on the turbine casing (it ran 37 cm into it). The terminal box stands on the generator's copper band. The fence ends beside each gate post.
- A crate under its tarpaulin is one thing. Sand drifts in the Tube are marked `userData.soft` (new in `engine/audit.js`): sand lies over the pipe's bolts.
- The old pipe supports in the ruins are saddles now: a low pedestal with a cheek of concrete either side, so a pipe lies in the support and not through it. The broken piece of pipe lies clear of the nearest support.

## Doors (17 November 2026)

The owner: "the doors should fit their purpose, not one shared one". Each door is now built for its building. Then (same day): "Look up the correct doors from the photos of the era". What was found, door by door:

- **The turbine house** (`worksDoor` in `places.js`): a pair of ledged and braced works doors of upright boards, green, with long black strap hinges on the outside and the ledges and diagonal braces on the back, swung right back against the brick wall. **Kept, unsourced.** The one photograph found, "Hydraulic station, Bog Walk" (NLJ Photograph Collection, D0006009, undated; https://nljdigital.nlj.gov.jm/items/show/5295), shows the power house from the road: a gabled building with pale rendered (plastered) walls, a round-headed opening high in the gable, the big penstock pipe and the tall surge tanks beside it. Its doors cannot be seen. **Changed (18 November 2026, owner: "fix what is broken, use all available sources"):** the walls in 1904 are rendered and limewashed, pale, with a round-headed opening high in each gable, as the photograph shows; in the ruins of today the brick shows where the render has gone, which agrees with the "broken brick walls" of the ruins. No second picture was found; the photograph is the only source for the walls.
- **The tram depot, Kingston, 1899** (`worksDoor`): a tall pair of the same works doors, glazed in a band of small panes along the top for light, swung open flat to the street. **Kept, unsourced.** No photograph of the West India Electric Company's car shed was found. The depot stood on Orange Street (jamaicans.com, "Jamaica Tramcars": the first electric line "ran from the tram depot on Orange Street to the foot of King Street"). H. Holgate's article "An Electric Tramway in the British West Indies" (Cassier's Magazine, November 1898) is listed as describing the power plant, but it is not in the volumes on the Internet Archive (v. 14 to 17 were searched).
- **The Kingston shops** (`shopDoors` in `places.js`): **changed.** Each shop now has a tall pair of panelled doors, three panels to a leaf, folded right back against its front, the dark shop inside, open for the day. They were ledged board doors. Sources: the stereograph "Harbor Street looking east, Kingston, Jamaica" (1904, Library of Congress, https://www.loc.gov/item/2020684510/), which shows the shops open under their piazzas and, on the corner building, a tall panelled street door; and "Distributing supplies to the destitute from one of the little damaged buildings, Kingston disaster, Jamaica" (H. C. White Co., 1907, Library of Congress, https://www.loc.gov/item/2020684569/), which shows plainly a tall pair of panelled leaves, three panels each, folded back into the reveal of a street door. No ledged board doors show on the town streets in the photographs found. The colours are still a general choice (the photographs are black and white; the 1907 leaves are painted a pale colour).
- **The superintendent's house**: a four-panel front door, painted green, with a brass knob. **Kept, unsourced.** The photograph "Men's quarters, Bog Walk" (NLJ Photograph Collection, https://nljdigital.nlj.gov.jm/items/show/8640) shows a two-storey board house with a veranda by the road in the gorge, but its door cannot be seen.

Work to do: find a clearer photograph of the Bog Walk power house (the NLJ "Power Stations" folder) and of the Orange Street depot, and match their doors.

## Performance (18 November 2026)

`src/main.js` uses `engine/preload.js` (see `docs/ENGINE.md`). `setQuiet` is true on the title screen, while a panel, card or puzzle is open, during the chapter title fade and during the black intro cards. `backgroundLoad()` now builds one place at a time through `work()`, the next place first. At each chapter start (`chapterIn(i)`, also for the two Tube chapters) `readyNext(i)` builds, peoples and warms (compiles) the next place outside the Tube (`nextOf(i)`: from the Tube chapters that is the yard, since the night runs on from chapter 3 into chapter 4, the water, without a chapter start of its own), and `tidyPlaces(i)` releases the graphics memory of every other hidden place. The Tube is built at the start and never released. Nothing is removed; three.js sends a released place again if it is shown.

## Close looks (22 November 2026)

- **Read the notice board** (the station): the breeze lifts the notice on its pin and it settles back as the camera finds it; then the water's journey puzzle, and when the pictures are in order the board changes while the camera still holds it ("From the river to the tram.").
- **The two glances at the water** (the night, "Look down" and "Look at the floor") are close looks now: bars in, the camera eases down to the floor at your boots as the water creeps in, drips sound, the night's own words go on, and the camera eases back. They were a dip of the view.
- **Read the information board** (the ruins today): the Gleaner's headlines of 28 June 1904 light one by one; the card keeps the rest of the headlines and the number.
- Sound: the station's wind was 0.025 and the yard's and the ruins' 0.025 to 0.03; now 0.05 each, and the ruins have a little far traffic from the gorge road. `?test=beds`: BEDS 0.
- Checks: `?test=audit` 0 (station, ruins, Tube), with `engine/audit-reveal.js` on the notice.
Dev: `?look=<id>&at=<chapter>,<stage>&k=0.5` holds a look part way for a screenshot (docs/ENGINE.md, engine/lookkit.js).

## Layout test 0 (22 November 2026)

The nineteen findings were one thing: the Journal button's count badge hangs over its corner by design (engine/hud.js), and the cut-off check counted it as text running out of the button. The check now uses `buttonCutOff` in engine/ui-audit.js, which leaves absolutely placed children out. `?test=layout`: 0 at 390x800 and 667x375.

## The mule (27 November 2026)

The mule car's two mules are the shared rigged mule (`engine/mule.js`, Quaternius, CC0) with no pack saddle; their harness (collar, hames, back band, breeching, traces) was refitted to its body and rides on its spine (`userData.back`), joined into one mesh per material (`bake`).

## Story lines read aloud (30 November 2026)

`say(who, text)` used to read only named speakers; a line the story tells (who is empty: "Midnight. In Kingston, the last tram is done for the night.", "A special train came at ten to twelve. It brought coffins for the men.") showed with no voice. It now goes through `SV.line('', text)` in the Narrator voice, and its 15 told lines were recorded (`docs/AUDIO.md`, "Story captions and two-way lines recorded"). The player's own lines still keep the murmur.

**River and reservoir, 5 December 2026:** the Rio Cobre now wanders (a ribbon along a gentle curve, banks follow it) and runs straight at the dam. The reservoir is one body with the river, with a wandering shoreline, earth banks, stones, reeds and bushes; the weir stays a plain grey concrete block. `?eye=` sets camera height in dev shots. Audit, held and layout report 0.

## Memory (7 December 2026)

Places the player has finished with are unloaded completely when a chapter starts (`tidyPlaces` calls `PLACES_KEEP.drop`; engine/preload.js `unload`), and built again if the player goes back, and the background load builds only this chapter's and the next chapter's places. Before, every place visited stayed in memory, which on an iPhone ends in the page reloading. See `docs/ENGINE.md`, "Load and draw less".

## Grass, mud and footsteps (16 December 2026)

The grass is the shared blade grass (`engine/grass.js`; this game's `grassField` in `src/detail.js` only sets its short, pale-green look). The yard on the morning after the water has mud and puddles in its wheel ruts (`muddy(g, 1, { puddles: 0.35 })` at the end of `buildYard`, `engine/mud.js`). Footsteps say `dirt` on the open ground and `grass` where grass grows (`groundStep`). Details: `docs/ENGINE.md`, "Grass, mud and footsteps in the grass".
