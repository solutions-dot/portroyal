# Wax and Bass: handoff (4 December 2026)

**Update (4 December 2026, later session).** The game is now `games/soundsystem/` (the underscore folder is gone), chapters 5 to 7 are committed, and it is on the menu as a Preview. The autoplayer was run for chapters 5, 6 and 7 (`?auto=5&one`, `?auto=6&one`, `?auto=7&one`, about 30 s each in headless Chromium): they end at steps 70, 80 and 87 with no stuck step and no page errors. The only 404s are `voices/index.json` and `voices/lips.json` (voices are not recorded yet; the game copes). The new places (`tubby`, `hall`, `today`) and the console, poster and plant looks were looked at in screenshots: no fault seen. Still open: scores and voices, `LINE_MOOD` for chapters 2 to 7 (the engine infers a mood from the words meanwhile), phone layout, own bodies. The older notes below are kept for the record.

Read first: `CLAUDE.md`, `docs/games/soundsystem.md` (design, rules, Build status), `docs/ENGINE.md` ("Sound game"). The game is `games/_soundsystem/` (the underscore keeps it out of the public build and off the menu; do not publish until the owner says go).

## State
- Branch `claude/kind-pascal-fh1lys`. Pushed: 3436866 (engine soundgame + Nanny), 51ada59 (ch1), d59a0a9, 49ff3a9 (ch2-4), 9ad25b0 (polish).
- UNCOMMITTED: chapters 5 to 7 (steps 58-87 in `src/steps.js`, content in `src/content.js`, cast in `src/cast.js`, places `tubby`, `hall`, `today` in `src/places.js`, three new models `wr_anita18`, `wr_sam62`, `wr_asha18`). First thing to do: `git add -A games/_soundsystem docs`, commit as `Claude <noreply@anthropic.com>` with the session trailer, push.
- Last check run (audit, held, layout, cloth, walkers) was started after moving Lloyd in `tubby` to (-0.5,0.7) to fix "inside a solid". Rerun: `node tools/build.mjs _soundsystem --dev`, then `node tools/review/run-test.mjs _soundsystem audit,held,layout,cloth,walkers,skin --secs 150` (needs `python3 -m http.server 8765` running from the repo root; restart with `setsid nohup` if it dies). Real results are in `build/logs/test-_soundsystem-<test>.txt` (the title line "FLOW 0" is not the result). Every place must show 0.

## Not yet done
1. Run the full autoplayer through all 7 chapters (`node <scratchpad>/auto.mjs` style: open `?auto=1&one`, needs 300 s or more) and fix any stuck step. Chapter 5-7 flow (film pairs dub/abroad/clashnow, quiz 86, end 87, task `hallamp`) is untested.
2. Screenshot and look at the new places and their looks: `?shot=look&key=console&at=3`, `legend`, `poster`, `plaque`, `plantnow`; `?shot=film&key=dub&at=7`. Look positions in LOOKS must match the props (console board at (0,0.93,-1.8); poster at x 4.4 in hall; plaque at (-6,1.5,-2.9) in today; legend at (-1.4,0.6)). Fix by eye.
3. LINE_MOOD in `content.js` lacks entries for the new lines (tubby, keeper, zara, worker).
4. Known stand-ins and faults: borrowed Windrush bodies (jackets tear a few mm to 35 mm in Cheer/Clap/Talk clips on wr_tman48a/b and wr_sam48t; 6 mm skirt edge on wr_kelder48); own bodies not built (bpy in /tmp/bpyvenv, untested); the lawn is dark; skin check not read in detail; phone layout of all places unchecked; Atlas links only checked by HTTP status.
5. Later: scores (`tools/audio/make-score.py`, rule 16), voices (rules 17, 18), Studio One and Randy's audition, check Reid's death date (from memory), menu card and thumbnail only when the owner says go live.

## Rules that matter here
- Motta and Count Machuki are NOT shown (no sourced death date, owner agreed). Duke Vin and Kool Herc are names only. Count C is only named. Dodd, Khouri, Reid, Tubby are shown with stand-in faces and imagined everyday words, flagged in their journal pages. "Yard Light" is an invented record with original music only.
- No em dashes; plain words, short lines; difficult history gentle; rule 8 audits at 0 issues; rule 10 shared fixes go in `engine/`.
- Sound mini games (amp ch1, test pressing ch4) use `engine/soundgame.js`: no score, timer or fail; Skip works.
- Task ids and look ids must be unique.
