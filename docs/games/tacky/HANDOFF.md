# Tacky's War: handoff (4 December 2026)

For the next person or model picking this game up. Read `CLAUDE.md` first (owner rules, no em dashes, ages 6+, Mature 13+ line), then `docs/games/tacky.md` (decisions and status), then this page. Branch work goes on `claude/fervent-faraday-bz9fv5`; the owner says "push to main" each time, and a push to `main` goes live to real players.

## State

The game is **live on the menu** (since 4 December 2026), six chapters, steps 8 to 73, four places (Frontier, the hills, Port Maria, Kingston), ten films, ten scores, 134 recorded voice lines. Checks at 0 when last run: `?test=audit`, `?test=held`, `?test=layout`, `?test=ambient`, `?test=slide`, `?test=titlewalk`.

Build and look:

```bash
node tools/build.mjs tacky --dev    # dev build with ?test= and ?shot= views
node tools/build.mjs tacky          # PUBLIC build: commit games/tacky/site/app.js from this one, it is what the live site serves
python3 -m http.server 8765         # then http://localhost:8765/games/tacky/site/
```

Playwright scripts used for looking are scratch files, not in the repo. Useful views: `?shot=<place or look>&c=x,y,z&l=x,y,z` (free camera), `?shot=film&key=<film>&at=<s>`, `?test=slide`, `?test=titlewalk`. Software GL is slow: allow 25 to 30 s before a title screenshot. `?shot=look` always returns a solid dark-green frame; use `?shot=<step>&c=&l=` plus `Q.reveal[key](k)` instead.

## What was done in this stretch (owner's reports from play, 4 December 2026)

1. **People slid in films.** One shared mover `stepPlace` (`places.js`) paces the walk clip to the real ground speed (`ctl.pace`, `engine/anim.js`). Films walk at 1.7 to 1.8 m/s, run at 2 to 2.7. Check: `?test=slide`.
2. **1760 dress.** Bodies for Tacky, family, crowd and planters are built with `tools/tacky/` (`build-people.mjs`, `build_person.py`, `finish_person.py`; recipes `tools/tacky/people/tk_*.json`; needs `bpy` 5.3 in `~/venv`, MakeHuman in `~/mh`, MPFB). Men and coats use era 1760, women use era 1900 (era 1760 for women fails with `KeyError: 'plain'`). **Only `tk_tacky` and `tk_mother` have had a full `node tools/review/full-check.mjs tacky <ids> anims=...` sheet looked at.** Rule 15 says the other twelve (tk_gran, tk_father, tk_brother, tk_overseer, tk_clerk, tk_man, tk_woman, tk_man2, tk_woman2, tk_man3, tk_woman3, tk_oldman, tk_militia, tk_redcoat) need the same before anyone says they are done.
3. **Goal bar.** A finished chapter or a playing film clears the goal (`setGoal("")`, `ui.js`); the goal pill hides while the big goal banner shows (`index.html`). Tacky only: the same two faults very likely exist in other games and should be fixed once in `engine/hud.js`.
4. **Chapter 3 lamp** hangs from a gate post; **Bayly's horse** walks (it has no gallop clip); basket look has a draped cloth and a pouch; pans look has the camera above the pans; chapter 1 trimmed.
5. **Title walkers had no walk animation, then glitched.** Two causes, both fixed: (a) they belong to a later chapter, so `life.hide(n, true)` had them off the ambient stage and their mixers were never updated; the title scene now calls `Q.life.hide(n, false)`; (b) the engine's distance levels (`levels()` in `engine/ambient.js`) switched them between update rates and the light copy, and overwrote the game's own visibility. **New engine call `life.pin(n, true)`**: always full detail, every frame, the game alone decides when the person shows. The title scene pins the walkers (`Q.titleScene` in `places.js`). `?test=titlewalk` checks legs update every frame and no mid-path flips; `?test=slide` also reports "NOLIFE" for anyone shown while off the stage.
6. **Menu.** A password gate on the menu (`menu/gate.js`, `gate.css`, `gate.json`, `admin.html`; see `docs/PLATFORM.md`), and the menu cards: grid capped at 1760 px wide on wide screens, Nanny card `cover`, Garvey, Kendal and Bog Walk pictures filled to the card width on tablet and desktop, new whole-ship Windrush art (`menu/windrush-quay-wide.jpg`, rendered from the game), Pirates of Negril phone crop fixed (`--ar .4062`). Details in `docs/PLATFORM.md`.

## Open work, in order of value

1. **Title walkers still vanish abruptly where they pass the camera** (owner has not yet asked for this, but it is the next visible fault; I left it alone on 4 December 2026 and offered to look). In the title tick in `places.js` (`Q.titleScene`, the `Q.tickers.push` block) each walker's path runs x = 26 down to -26 and `n.m.visible = x > -1.6 && x < 23`, so at x = -1.6 (about 3 m from the title camera at [-4.2, 1.45, -19.3], on the left of the frame) a full-size person disappears, and at x = 23 one appears far off. Fading needs a different approach because the bodies share materials, so opacity cannot be changed per person. Options, simplest first: (a) end the path behind the foreground Tacky or a cane clump so the cut is covered; (b) shrink the body to scale 0 over the last 1.5 m (`n.m.scale`), cheap but looks odd up close; (c) turn the walkers away from the camera at x of about 3 and let them walk off into the far cane (end at the far end only, where fog hides it); (d) clone-fade with a per-person cloned material (costly on phones). Check with `?test=titlewalk` (no flips mid-path) and by eye at 1280 and 390 px wide; wait about 30 s for the title in software GL.
2. **Check bodies (rule 15):** full sheets for the twelve `tk_*` bodies listed above. Place `tk_redcoat` (built, not placed).
3. **Modern bodies for the 2026 park** (they are still Morant Bay bodies).
4. **Journal pages and clothing research** for enslaved people in 1760 (`docs/games/tacky/looks.md`, rows still X). No sourced picture of Frontier's dress; every body is a stand-in and the doc says so.
5. **`docs/games/tacky/script.md`** still describes the longer chapter 1; update it to the shortened one.
6. **Engine-wide:** the goal pill/banner duplication and goal-at-chapter-end faults for the other games (item 3 above); consider `life.pin` for other film walkers that glitch.
7. **"Unlock All chapters" issue:** reported once, never reproduced; ask the owner for details.
8. The owner has still to listen to the voices and scores by ear (picks and the way to change one are in `docs/games/tacky.md`, "Voices").

## Traps

- Never commit a **dev** `games/*/site/app.js`; build without `--dev` first. `git status` often shows a modified `app.js` after dev builds.
- The local server dies between commands in this container; restart it with `nohup python3 -m http.server 8765 &`.
- `Q.life` only animates people on its stage. A person made visible by a film must also be un-hidden (`Q.life.hide(n, false)`) or pinned, or their legs freeze.
- Rules that bite here: no em dashes; Tacky has a few lightly imagined plain words and the journal says so; no blood; no sacred rites shown; the player never harms anyone.
