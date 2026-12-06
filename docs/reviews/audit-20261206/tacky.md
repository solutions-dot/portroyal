# Easter Monday, 1760: Tacky's War: audit, 6 December 2026

- **Game:** `games/tacky/`, 6 chapters, Mature 13+.
- **Build:** commit `c6807c8` plus the working tree of this branch; dev build (`node tools/build.mjs tacky --dev`) for the test views, public build for the page checks. **Shared engine:** the same commit (the engine is one folder, `engine/`, no separate version); 66 modules imported.
- **Platform and device:** headless Chromium with software WebGL (SwiftShader) on Linux, fresh profile per run. Emulation only: touch emulation at 390x800 and 800x390, mouse and keyboard at 1280x720 and 667x375. No physical device was available. **Language:** English. **Quality:** the game default.
- **Inventory:** 10 named films, 10 score tracks, 151 voice clips, 48 lip tracks, 37 recorded character lines.

## Ledger

| Check | Scope | Build / device / orientation | Status | Evidence | Remaining work |
|---|---|---|---|---|---|
| DISPLAY-01 | title + play, both orientations | Chromium (software WebGL), 1280x720 mouse and keyboard; Chromium, 390x800 touch emulation (portrait); 800x390 touch emulation | **Verified (current)** | layout test landscape "FLOW 0  (10 lines, all 0)", portrait "FLOW 0  (10 lines, all 0)"; screenshots evidence/view/tacky.jpg (six frames: title and play in portrait, rotation both ways, title and play in landscape) | Physical phone and tablet not tested (emulation only) |
| DISPLAY-02 | HUD, journal, chapters, end card | Chromium, 390x800 touch emulation (portrait) | **Verified (current)** | layout portrait "FLOW 0  (10 lines, all 0)"; a11y title screen: tap targets 0, contrast 0, tab order 0 issues | Safe-area notches and text scaling not tested |
| DISPLAY-03 | every cinematic and caption | Chromium, 390x800 touch emulation (portrait); 800x390 | **Pending** | sampled play frames only (evidence/view/tacky.jpg) | Play each film in both orientations and read captions, speaker labels and the skip X (10 score names listed in the music table) |
| DISPLAY-04 | live rotation | 390x800 to 800x390 and back, touch emulation | **Verified (current)** | canvas after rotating: 800x390 win 800x390; back: 390x800 win 390x800; page errors 0 | Rotation during a dialogue, cutscene or placement not tested |
| FLOW-01 | first-time path | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | - | The autoplayer clicks through; whether a new player can tell what to do is not judged by it |
| FLOW-02 | pointer / guidance | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ?test=flow "FLOW 0  (9 lines, all 0)" (every step: arrow target, arrow delay, goal counts) | Follow the arrow by hand from several positions |
| FLOW-03 | sequencing | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | - | Early actions, alternate orders and backtracking by hand |
| FLOW-04 | save, reload, skip | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | ?test=resume "RESUME 8  (RESUME mismatch 8)" | Reload at an objective boundary by hand |
| WORLD-01 | wheels and vehicles | Chromium (software WebGL), 1280x720 mouse and keyboard | **N/A** | no player-facing vehicle (background traffic from engine/roadcars.js only) | - |
| WORLD-02 | grounded objects | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ?test=audit "FLOW 0  (17 lines, all 0)" (float, inside, seated, props, reveals) | After-reload and moving-platform cases not run |
| WORLD-03 | enclosed walkable areas | Chromium (software WebGL), 1280x720 mouse and keyboard | **Previously reviewed** | engine bounds and walls per place; ?test=audit includes room-to-pass where wired; prior: docs/games/tacky.md | Walk each perimeter with the real controls (not run) |
| WORLD-04 | collision and camera | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | no camera-lens test wired for this game | Thin barriers at speed and camera against walls by hand |
| PROP-01 | reach and grip | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ?test=held "FLOW 0  (10 lines, all 0)" (carried items at the hand, standing and walking) | Approach angle and timing of the transfer need eyes |
| PROP-02 | carrying and handoffs | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ?test=held "FLOW 0  (10 lines, all 0)" | Handoffs between two characters not run |
| PROP-03 | placement | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | tests/carryload.mjs and tests/shared-props.mjs (source level); ?test=audit props pass | Set-down contact and invalid placement by hand |
| PROP-04 | state integrity | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | tests/stage-hooks.mjs (source level) | Interrupt, skip and reload during a carry |
| PEOPLE-01 | idles | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ?test=ambient "FLOW 0  (13 lines, all 0)" (a minute of background life: overlaps, sliding feet) | Watch several loops. Prior: docs/reviews/people-20261121.md; docs/reviews/cast-motion-cloth-20261128.md |
| PEOPLE-02 | movement and transitions | Chromium (software WebGL), 1280x720 mouse and keyboard | **Previously reviewed** | docs/reviews/people-20261121.md; docs/reviews/cast-motion-cloth-20261128.md;  | Stairs, turns and interrupted actions by eye |
| VOICE-01 | speaker and voice | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | tools/audio/coverage.mjs: 37 character lines recorded, 0 without; tests/voice-coverage.mjs and tests/story-voice.mjs pass | Listen for swapped or truncated lines |
| VOICE-02 | facial performance | Chromium (software WebGL), 1280x720 mouse and keyboard | **Previously reviewed** | 48 lip tracks (tools/audio/lipsync.mjs), tests/lipsync.mjs passes; docs/TALKING_FACES.md | Watch M, B and P closures and blinks; test after skip and reload |
| VOICE-03 | clarity and pacing | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | tools/audio/balance-dir.mjs: every clip within 0.8 dB of -19 LUFS; tools/audio/film-voice-check.mjs: 0 missing film clips | Listen on a phone speaker and headphones |
| FILM-01 | cinematics | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | 10 named films; sampled frames only | Watch every film at normal speed: framing, hands, faces, continuity |
| FILM-02 | return to gameplay | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | - | Pause, replay and reload during a film by hand |
| MUSIC-01 | score for every cinematic | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | scores/score-*.mp3: 10 (glade,night,parade,run,spring,today,torches,valley,week,yard); films without a score: -; cinematic bed on | Not listened to (rule 16 says so in docs/AUDIO.md) |
| MUSIC-02 | timing, transitions, mix | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | engine/filmvoice.js syncScore: 0.40, ducked to 0.17 under speech, stops on skip, mute, leave (docs/AUDIO.md) | Listen: starts, fades, skip, resume, consecutive films |
| MUSIC-03 | sourcing | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | every score is original, made by tools/audio/make-score.py (no samples, nothing licensed) | See the ranked opportunities in README.md |
| ANIMAL-01 | species and behaviour | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | animals or beasts present (engine/animals.js, beasts.js, mule.js, dogs.js or a creature in the story) | Check gait, footfalls and rest against a species reference |
| WATER-01 | waterline and buoyancy | Chromium (software WebGL), 1280x720 mouse and keyboard | **Previously reviewed** | engine/boats.js, engine/vessel.js; audit "boat planking" pass (auditBoatShell) clean | Judge waterline depth, bobbing and wake by eye |
| WATER-02 | water response | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | engine/sea.js, engine/water.js: near sea patch with shader swell; wake and foam not inspected this run | Check wake, foam and shore contact by eye |
| VFX-01 | smoke and steam | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | chimneys, fires or engines present | Emitter on the opening; drift; idle, start, run, stop |
| VFX-02 | ambient activity | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | engine/mist.js, flame.js, blaze.js and per-game dust and rain | Near and far, both orientations, for loops and popping |
| WIND-01 | flags, sails, cloth | Chromium (software WebGL), 1280x720 mouse and keyboard | **N/A** | no exposed fabric found by scan | - |
| WIND-02 | sails respond to boat and wind | Chromium (software WebGL), 1280x720 mouse and keyboard | **N/A** | no sailing vessel | - |
| WIND-03 | consistent scene motion | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | tests/ridges-night.mjs and engine/flora.js sway are source-level only | Compare flags, leaves, grass, smoke together, portrait and landscape |
| WIND-04 | evidence and fixes | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | no recorded playback of wind response this run | Record playback at three wind levels |
| SFX-01 | feedback and timing | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | engine/soundgame.js, look-sounds.js, audio.js; tests/ambient.mjs | Listen for cue timing, variety, missing sounds (see SFX list in README.md) |
| SFX-02 | placement and mix | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | sound stops on pause, skip and leave: filmvoice tests (tests/filmvoice-blocked.mjs) | Distance, obstruction, loop seams, ducking by ear |
| SFX-03 | acquisition brief | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | ranked briefs in README.md (sound type, trigger, source, license rule) | Choose files and record licenses |
| ENGINE-01 | component mapping | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | 66 engine modules imported: action-button, activities, ambient, anim, animals, audio, audit, audit-course, audit-passage, audit-props, audit-reveal, batch, beasts, blaze, boats, cask, chapter-end, checks, cine, cloud-tex, device, door, exit, faces, filmvoice, flame, flora, follow, gesture, grip, ground, guide, hills, house-detail, hud, input, lens-check, life, loader, loft, look, lookshot, marks, mule, page, perf, placement, preload, produce, recap, return-talk, ridges, roadcars, sack, scene-warning, sea, shotpath, skinprobe, sky, story, storyvoice, sunshadow, talk-cam, tap, vessel, water-tower | Intentional overrides are listed in docs/ENGINE.md |
| ENGINE-02 | runtime proof | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | autoplayer errors ?; load and idle at 667x375, 25 s: 0 script, console or load errors | - |
| ENGINE-03 | cross-game regression | Chromium (software WebGL), 1280x720 mouse and keyboard | **Verified (current)** | changes this audit: shared/intro-audio.js, menu, engine/activities.js: rebuilt and re-checked in all 20 games (a11y, layout, errors) | - |
| RELEASE-01 | clean build and saves | Chromium, fresh profile each run | **Pending** | every check above ran on a fresh Chromium profile; ?test=resume "RESUME 8  (RESUME mismatch 8)" | Packaged dist build from a fresh deploy and older saves from older builds not run |
| RELEASE-02 | performance and accessibility | Chromium, 390x800 touch emulation (portrait) | **Pending** | startup bytes before Start: 7.6 MB; a11y 0 issues at 390x800 | Frame times need a real GPU (software WebGL here); text scaling and remapping not tested |
| RELEASE-03 | connected player path | Chromium (software WebGL), 1280x720 mouse and keyboard | **Pending** | - | - |

## Findings

| ID / severity | Scene | Observed and expected | Fix or recommendation | Retest |
|---|---|---|---|---|
| F-06 / Medium | title screen, portrait phone 390x800 | A11y check: Tab goes up the screen from Chapters to the sound button (button pinned top right on a phone but last-but-one in the Tab order) | shared/intro-audio.js moves the title buttons container to the start of the title on narrow screens (same query as title.css); built into all 20 games | Re-run tools/checks_browser.mjs a11y (see ledger) |
| F-09 / Low | voices | 16 shared quiz clips (q-*, e-*) not at the -19 LUFS standard (rule 18) | tools/audio/balance-dir.mjs tacky --write; re-run reports 0 to change | balance-dir.mjs: 0 to change |
| F-20 / Low | dev resume sweep (?test=resume) | Saving on a film step and reloading lands on the stage after it (Morant Bay 8, 20, 30, 40, 50, 60; Air Jamaica 38; Rose Hall 30; Tacky 8, 30, 40, 50, 60; Xaymaca 40; each is a "film" step in steps.js). The engine resume check in ?test=flow reports 0 for all of them | By design (a film is not resumed mid-way). The dev sweep in Morant Bay and Air Jamaica now prints which fields differ. No player-facing change | Reported, no change needed |
| F-21 / Medium | Activities dialog keyboard focus (Codex review on PR 228) | Shift+Tab from the first button could leave the dialog, so background Journal controls could be reached while Activities stayed open | Tab and Shift+Tab are kept inside the dialog by one document capture handler (engine/activities.js) | Browser check (Pirates of Negril): Tab and Shift+Tab stay on the dialog buttons, and a Tab from the page body returns into it |
| F-24 / Medium | title screen, 800x390 landscape phone | The Mature 13+ kicker line wrapped and the two-line title pushed Start and Chapters against the bottom edge, with the Start button cut off (card scrolls, but the first button looked broken) | Shared fix in shared/title.css, max-height 460 px rule: smaller title and intro, kicker on one row. Start now ends 303 px down or higher in every game at 800x390 (max 346) | Measured in all 20 games with the built pages, 6 Dec 2026 |

## Cinematic and music table

| Cinematic | Intended mood | Cue | Mix and transition | Source / license | Status |
|---|---|---|---|---|---|
| glade | see `tools/audio/make-score.py` palette for this game | `scores/score-glade.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| night | see `tools/audio/make-score.py` palette for this game | `scores/score-night.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| parade | see `tools/audio/make-score.py` palette for this game | `scores/score-parade.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| run | see `tools/audio/make-score.py` palette for this game | `scores/score-run.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| spring | see `tools/audio/make-score.py` palette for this game | `scores/score-spring.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| today | see `tools/audio/make-score.py` palette for this game | `scores/score-today.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| torches | see `tools/audio/make-score.py` palette for this game | `scores/score-torches.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| valley | see `tools/audio/make-score.py` palette for this game | `scores/score-valley.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| week | see `tools/audio/make-score.py` palette for this game | `scores/score-week.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |
| yard | see `tools/audio/make-score.py` palette for this game | `scores/score-yard.mp3` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |

## Reused prior evidence

- `docs/games/tacky.md`; `docs/reviews/length-20261130/tacky-applied.md` (dialogue and card cuts, applied 30 November 2026); `docs/reviews/people-20261121.md` and `docs/reviews/cast-motion-cloth-20261128.md` (people); `docs/reviews/environment-20261128.md` (trees, hills, ground). `review-results/REVIEW.md` and `fix-results/final.txt` named in the audit brief are not in this repository, so nothing was reused from them.
