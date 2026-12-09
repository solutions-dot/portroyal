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

## Done so far (6 December 2026)

- **Steps 1 and 2 are done.** The tiers are settled in `engine/profile-clips.js` (talk: the plain idles and walks, wave hello, handshake, explain, the shrugs; background: everything else; none: McWalkDark, McWalkMarch, McSitGround, McCrouchLook, McMopeWalk). `engine/profile.js` gives `profileOf`, `choose`, `why` and the name lists `engine/anim.js` reads; `engine/mocap-measure.js` (made by `node tools/anims/mocap/measure.mjs`) holds each clip's measured travel and hip rise, which set `needs: cut` (an act that goes more than 0.5 m) and the hips-height flag (a rise of 12 cm or more). `tests/profile.mjs` checks it all. `engine/gesture.js` offers shipped talk clips to dialogue (`registry: true`). Nothing is played in a game yet: that is step 3.
- **Hands.** The captures have no fingers. While an Mc clip plays, `lazyHand` (`engine/anim.js`, see `docs/ENGINE.md`) curls each finger a little more than the one before, as a relaxed hand rests. Looked at on woman57, man_suit, man_shirt, galdy, man_elder, a girl and a boy (McWalkNeutral, McIdleNeutral, McWalkOld, McShrug); the cloth check finds no finger in the clothes. A bake-time version was tried first and looked wrong (a fist and an upright thumb): finger joints 2 and 3 keep each body's own axes, so the curl must be set in the engine.

## Reference sources for poses and motion (looked at 6 December 2026)

Use only what the licence allows in a free public game, and credit it in each game's Credits panel.

| Source | What it has | Licence | Use? |
|---|---|---|---|
| [100STYLE](https://www.ianxmason.com/100style/) | 100 walking styles (in use) | CC BY 4.0 | yes, credited |
| [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/) | everyday actions (in use) | free to use, credit asked | yes, credited |
| [ACCAD Motion Capture](https://accad.osu.edu/research/motion-lab/mocap-system-and-data) | walking turns, starts and stops, side steps, lifting boxes | CC BY 3.0 | the best new source for turns and box handling |
| [Eadweard Muybridge, *Animals in Motion* and *The Human Figure in Motion* plates](https://archive.org/details/animalsinmotione00muyb) | photographs of walking, stairs, carrying baskets and pails, women's and children's tasks | public domain | yes, as stills to judge poses and hands by eye |
| Bandai Namco Research Motion Dataset, GENEA, BEAT | talking gestures, styled motion | CC BY-NC (non-commercial) | no |
| HDM05 | everyday actions | CC BY-SA 3.0, not BVH | not without the owner's word (share-alike) |
| KIT Motion-Language, BONES-SEED, MID (children) | various | licence not confirmed | not until checked |

The relaxed hand: the knuckles bend a little and each finger curls more than the one before, from index to little finger, with the thumb lying along the index (the clinical "position of rest", and every walking plate in Muybridge). That is what `lazyHand` copies.

## Reassessed on 9 December 2026 (26 games now, six since the plan was made)

`main` was merged into this branch (250 commits; the conflicts in `engine/anim.js` and `engine/gesture.js` were resolved by keeping both sides; 411 tests pass). The six games added since the plan are Golden Table, Helsinki 1952, Independence, Kemps Hill, Sangster and Star Ariel.

What every game ships today (`games/<game>/anim-clips.json`): the same three to five walks (`Walk`, `WalkM2`, `Run`, `SadWalk`, a carry walk or two) and three to seven idles (`Idle`, `IdleM`, `OldIdle`, `HappyIdle`, `HappyIdle2`, sits and carries). **No game ships a single Mc clip.** So every crowd in every game, the six new ones included, still walks and stands in the same few ways, whoever they are: a heavy man, a proud one, an old woman, a tired girl and a boy all use `Walk`.

What this changes in the plan:
- The new games all use `engine/ambient.js` (`widenIdles`), so step 3 is one engine change, `ambient.js` choosing walks and idles through `profileOf` and `choose`, and every game gets it. Kendal's own `life.js` helpers (`isKid`, `isElder`, `isMan`, `idlesOf`, `walkOf`) are the first to move over, and then no game keeps its own copy (rule 10). Port Royal's life code is its own and is moved in step 4.
- Each game must list the Mc clips it plays in its `anim-clips.json` (`start` or `later`), so a game that has no use for a clip does not download it. The cost per clip must be measured before listing them all (the 100 or so clips are not all wanted by every game).
- The characters to try them on are now the ones in the newer games (Sangster, Independence's crowd, Kemps Hill's Gran and French soldier, Helsinki's fans, Tacky's Ada, Star Ariel's men, Xaymaca's cousin). The owner looked at McWalkProud, McWalkNeutral, McWalkOld, McWalkHappy, McWalkSad, McWalkHeavy and McWalkHandsBack on these on 9 December 2026 (`new-movement-preview.mp4`, made with `tools/anims/mocap/review.mjs --mp4` in game mode).

### The review page's game mode (9 December 2026): a trap that looked like a limp

The first preview video (9 December) showed every walk with a twisted foot, a limp and a 10 cm bob. It was the review page, not the clips. `main` brought a foot-turn limiter into `groundFeet` (`footTurns`, `jointTurnLimiter`): it holds a foot's turn to a fixed rate per second of the playing clip's time (`anim.cur`). The page plays the clip on a mixer of its own and never set `ctl.cur`, so the limiter saw no time pass and froze the feet in their first pose, and the body rose 9 cm on one leg to stand on them. Fixed: the page sets `ctl.cur`, and settles `groundFeet` for each pose. Now McWalkNeutral bobs 3.8 cm, both feet lift 13 and 14 cm, McWalkHeavy 4.0 cm and 14 and 14 cm. Measure a walk with `node tools/anims/mocap/review.mjs --gait build/mocap/<run> <Clip> body=<body> game=<game> mode=game` (hip bob, pelvis tilt, torso lean and each foot's lift; `ng=1` leaves `groundFeet` out). **McWalkHappy is genuinely bouncy** (the capture's hips rise and fall 15 cm: a skip): use it only for a celebrating crowd, and not as a general walk. `--feet` (foot turn) is not reliable when a foot points steeply down, so do not trust it.

## Step 3, Kendal crowd (9 December 2026)

- `tools/anims/mocap/ship.mjs <Clip> ...` puts chosen captured clips into the shared library (`shared/models/anims.js`, 209 clips, about 20 KB each). Fifteen are shipped: McWalk Neutral, Proud, HandsBack, Old, Heavy, Sad, Happy, Akimbo and McIdle Neutral, Proud, HandsBack, Old, Heavy, Akimbo, Sad. A game downloads only what its `anim-clips.json` lists; Kendal lists all fifteen in `start`.
- `engine/ambient.js` now asks `personal()` in `engine/profile.js` for each background person's own walk and idle, from who they are (child, old, sex, hat) and the scene. It runs for every game that uses the shared crowd, and only for people with a plain `Walk`/`WalkM`/`WalkM2` and no carried or held item. Same person, same clip, every time (seeded from their id).
- The crowd's pick leaves out three things on purpose: tense or hurt clips, hands on hips (a pose for one person), and the lively walk (McWalkHappy is a skip that bobs 12 cm, kept for a celebration).
- Checked: `?test=ambient` and `?test=audit` report 0 on Kendal, `npm test` passes (412). A minute's run of every Kendal place played McIdleHandsBack, McIdleNeutral, McWalkHandsBack and McWalkNeutral beside the old clips (`&stats` now lists the clips each person played).
- NOT yet done: nobody has looked at the crowd in the game (the owner judges clips on real characters in the real game); Kendal's own `life.js` helpers (`isKid`, `isElder`, `isMan`, `walkOf`, `idlesOf`) are still there and still choose the old clips first; Heavy, Proud, Old and Sad clips are shipped but Kendal gives nobody those traits yet; `full-check` has not been run for Kendal people.
