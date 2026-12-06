# Mocap clips in the game: handoff (6 December 2026)

The clips are made (`docs/MOCAP_LOCOMOTION.md`: batches 1 to 7, 100STYLE and the CMU database, about 61 clips with the `Mc` prefix). This note is for the job of putting them in the games. Branch `claude/awesome-albattani-3fws64`, PR solutions-dot/portroyal#229.

## Owner decisions (6 December 2026)

- The other chat's game audit is finished: `engine/anim.js`, `engine/ambient.js` and `engine/follow.js` may be changed now. Merge `main` into the branch first.
- Start with the **Kendal background crowd**, then Port Royal (Galdy).
- The owner can only judge which clips are good by seeing them on the real character in the real game. So tier by role first, then review in game and drop what fails.
- **Props are built like the cane / walking stick** (suitcase, basket, broom, spade, hammer, the thing picked up). Use `engine/grip.js` and `engine/carryload.js`.
- Do not touch clothing or `era.py` (another chat).
- The owner asked for **more tags than just `mood`** so that clips can be placed accurately (see below).

## Tiers (first proposal, to be corrected by eye)

- **Close and talking people:** plain idles and walks, wave hello, shrugs, explain, handshake.
- **Background only:** pick-ups, push and pull, dig, hammer, sweep, wipe window, stairs, step over, duck, flinch, balance, carry walks, limps, crouch, jump, crying and scared clips.
- **Not used:** the clips the owner rejected, McSitGround, McCrouchLook, McMopeWalk.

## Tags (the idea to build)

Today a dialogue line has one tag, `mood` (`engine/gesture.js`: `moodOf`, `MOODS`, `GESTURES`). Add a clip registry with more tags, read by `gesture.js` and `ambient.js`, so choice is not by mood alone:

- who: age (child, adult, old), sex, role (close and talking, or background);
- posture: standing, seated, walking, kneeling;
- energy: calm, lively, tired, tense;
- social setting: to the player, to one person, a group, a crowd;
- hands: free, or holding something (basket, cane, tool, bag);
- place or task: a rail, a seat, a work site, stairs;
- body safety: the bodies the clip is clean on (man_suit cuff, Galdy coat skirt), and whether a hat is in the way.

## Considerations

1. `clipFor` (`engine/anim.js`) strips root travel and keeps hip height only for `HIPS_Y` names: most CMU clips walk and then act, so cut them into in-place action pieces (preferred) or move the body along the baked path.
2. Add the names to `STANDING`, `SEATED` (only `Sit*` names lock to a seat), `WALKS` and `HIPS_Y`.
3. Props are missing from every capture; `life.issues()` refuses held-thing clips with no prop.
4. McSitStand assumes one chair height: measure a seat anchor.
5. One-off (`act`) clips may not end at rest: measure the last pose against Idle, trim or blend out.
6. Bodies: man_suit thumb in the cuff (1.5 to 5 cm), Galdy coat skirt in a few clips, hats against the crying clips.
7. Rules: audits report 0 (rule 8), `full-check` on every touched person (rule 15), rule 4 for quarrel and flinch, fixes in `engine/` (rule 10).
8. Size: about 20 KB per 100STYLE walk, about 50 KB per CMU action clip; per-game `anim-clips.json` lists (`tools/anim_subset.mjs`).
9. Credits before any goes live: 100STYLE (CC BY 4.0, Mason, Starke, Komura, Zenodo 8127870) and CMU ("The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.") in the Credits panels.
10. Keep Mixamo clips as the fallback; decide whether to keep the `Mc` names.

## Order

1. Settle the tiers. 2. Profile and clip registry (`engine/profile.js`) with tests and the name lists. 3. Kendal background crowd, checked with `?test=ambient`, `auditWalk`, `full-check`. 4. Port Royal (Galdy), old against new. 5. Props and cut action pieces one at a time. Then credits, `Talk3` to `Talk4` in the dialogue pass.
