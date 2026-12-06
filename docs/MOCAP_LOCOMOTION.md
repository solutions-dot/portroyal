# Motion capture for walking, running and standing

Captured motion for how people stand, walk, run, turn, start and stop, brought onto our rig from a file and a manifest by one command. Started 6 December 2026 with a pilot on Port Royal (Galdy) and a Kendal crowd. **Nothing here reaches a game yet**: the clips go into a staged copy of the library under `build/`, and they are wired into the engine only after the other session's game audit lands and the owner has seen them in the game.

How this fits the wider motion work: `docs/CAST_MOTION.md` (every clip in the library). How clips are made and packed in general: `docs/PIPELINE.md`.

## The source and its credit

The pilot uses **100STYLE** by Ian Mason, Sebastian Starke and Taku Komura (https://www.ianxmason.com/100style/), **CC BY 4.0**, from the official release: Zenodo record 8127870 (doi:10.5281/zenodo.8127870), `100STYLE.zip`. Each take is one BVH file: 60 frames a second, centimetres, 23 joints, a T-pose, y up, facing +z, left toward +x. The credit stays with every clip: it is written into each source in the manifest and into every report. Before a clip ships, the credit goes on the game's credits page as well.

The fixture take, `Neutral_FW.bvh` with SHA-256 `2c1bc8df70a43fc81e3948613a849ee9908f2c334a6927ff60504a64d7476815`, is the one used to prove the retarget (`tools/anims/mocap/manifests/neutral-fixture.json`).

## One command

```bash
node tools/anims/mocap/import.mjs tools/anims/mocap/manifests/locomotion-pilot.json
```

Options: `--out <dir>` (default `build/mocap/<manifest name>`), `--check` (the checks only, no Blender), `--offline` (use only files already fetched), `--approved-only` (stage only approved clips). Blender comes from `BPY_PYTHON`, or else `~/venv/bin/python3`: a Python with the `bpy` 5.3.0 module, as for the other animation tools.

What it does:
1. checks the manifest;
2. fetches each source: a URL, or one file out of a zip on a server read by byte ranges, so the 1.5 GB archive is never downloaded whole. Files are kept in `build/mocap/sources/`, and the SHA-256 must match the manifest;
3. reads every take and checks every clip against it;
4. prepares each clip (`prep.mjs`: heading, travel, loop join, hand clearance);
5. bakes them onto our rig in Blender (`bake_takes.py`);
6. stages a library.

It writes:

| File | What it is |
|---|---|
| `takes/<Clip>.json` | each prepared clip, the bake's input |
| `review.glb` | every clip, fixtures included, with its own travel and heading |
| `staged.glb` | only the clips that may be packed (candidate and approved; fixture and rejected never) |
| `anims.staged.js` | a copy of `shared/models/anims.js` with the staged clips added. `shared/models/anims.js` itself is never touched |
| `report.json`, `report.md` | per clip: source, frames, length, speed, heading change, loop seam, steps, how often both feet are off the ground, hand clearance; and the hash of every input |

It exits 1 with every problem listed when a check fails. Running it twice on the same inputs gives the same `takes/*.json`, digit for digit.

To pin a new source, write it into the manifest with `"sha256": ""` and run `node tools/anims/mocap/pin.mjs <manifest>`. To find good frame ranges in a take, run `node tools/anims/mocap/scan.mjs <file.bvh> kind=walk|run|idle|turn|start|stop` (a person still judges every slice by eye).

## The manifest

```json
{ "version": 1, "about": "...",
  "sources": [{ "id": "Neutral_FW", "path": "100style/Neutral/Neutral_FW.bvh",
                "zip": "https://zenodo.org/api/records/8127870/files/100STYLE.zip/content", "member": "100STYLE/Neutral/Neutral_FW.bvh",
                "sha256": "...", "rig": "100style", "fps": 60, "units": "cm",
                "licence": "CC BY 4.0", "credit": "...", "provenance": "..." }],
  "clips": [{ "name": "McWalkNeutral", "source": "Neutral_FW", "frames": [1169, 1251], "action": "walk", "loop": true,
              "translation": "game", "yaw": "game", "status": "candidate",
              "clear": { "thigh": 0.17, "jacket": true, "body": [0.17, 0.17, 0.15], "margin": 0.02 },
              "note": "an easy everyday walk, one stride" }] }
```

- **action**: review (a whole take, for side-by-side review only), idle, walk, run, turn, start or stop.
- **loop**: idles, walks and runs loop. The last 0.2 s (`blend`) eases into the frames just before the first one, so the clip ends on its first pose and is still moving the same way there. This needs that much take before the slice.
- **translation and yaw**:
  - `game`: the engine moves and turns the person and the clip plays in place, as `engine/anim.js` expects of every walk. A walk's heading trend is taken out frame by frame, and its path is straightened.
  - `clip`: the clip keeps its own travel and turn (turns, starts, stops, review).
- **status**: fixture and rejected never leave review. A candidate is staged. An approved clip may go into the shared library.
- **clear**: keeps the hands out of the clothes (below).
- **wrist**, **hands**, **palm** and **unwind**: make the hands look natural (below).
- **The checks refuse**:
  - duplicate names, and a name the library already has (unless `"replaces": true`);
  - a missing or wrong hash or credit;
  - an unsupported rig, or a skeleton missing joints;
  - a slice out of range, or a loop with no lead-in;
  - a walk or run with no hip position track;
  - a frozen slice (no joint turns 0.5°);
  - a turn the wrong way, a "run" with both feet never off the ground, and a "walk" where they are.

  `tests/mocap.mjs` tests each refusal.

## Hands clear of the clothes

The performers wore tight suits, so their hands brush the thighs, the belly and the small of the back. On our people in coats, breeches, jackets and skirts, those hands went into the cloth. The engine's hand guard (`lapHands` in `engine/anim.js`) then bent each elbow until the fingers came out, and a bent elbow turns the palm forward, so the hands looked splayed (owner, 6 December 2026: "aside from the hands clipping through the clothing, the movement looks good and natural ... and correct turning of hands and placement so it all looks natural").

`clear.mjs` turns the whole arm at the shoulder instead, by just enough to bring the middle of the palm and the fingertips outside a cloth line:
- a cylinder round each thigh, the engine's own model of a lap;
- an upright oval round the body, from the hips to the chest.

The elbow, the wrist and the palm keep every turn the performer gave them. The turn is eased over time: smoothed, the rest found again and smoothed over a shorter time, then a last exact pass. The report gives each clip's largest turn and what is left inside the line.

Measured on Galdy's walk (the fixture), with the posed cloth of the body:
- before: the right hand was inside the coat or breeches in 74% of moments, up to 5.7 cm;
- after: 1.5% of moments, at most 0.7 cm.

The tool is `node tools/anims/mocap/review.mjs --cloth <run> <Clip> body=<id> game=<game>`. It tests each hand's knuckles, five fingertips and thumb tip against the posed cloth, and leaves out the hand's own sleeve.

More about the clearance turn:
- It also keeps the right hand 5 cm clear of the left (`hands`), so hands held behind the back do not pass through each other.
- It never turns faster than an arm moves (`rate`, 150 degrees a second), so where it cannot be met (clasped hands) it eases instead of snapping.
- Its thumb point was measured on the posed rig wearing the clip's library hand (`__thumb` in `review.src.js`): 64% of the way down the hand and 3.8 cm to the thumb side.

## Hands that look natural

The owner saw the run's hands look broken (6 December 2026: "the run ar 1:02 seconds makes the hands look broken", then "please look for other unnatrual hand bends and movements"). Four things were wrong, and each has a fix in `prep.mjs` and `clear.mjs`, set per clip in the manifest:

| Fault | Fix | Manifest key |
|---|---|---|
| The capture's wrist bent back as far as 57 degrees in the run | each hand is kept within 25 degrees of its forearm, eased at the limit | `wrist` (degrees, or false) |
| The capture has no fingers, so they stayed flat and spread like a claw | each clip takes its knuckles from a library clip (`hands.mjs`): the plain Idle's relaxed hand, or the Run's loose fist for runs and for hands held behind the back. The bake also keyed finger joints 2 and 3 straight, which pinned them over the engine's own curl (`curlFingers`), so those tracks are taken out, as no library clip has them | `hands` (a library clip) |
| The palms faced backward or down, not toward the body | the forearm turns until the palm faces the body's middle, eased over 0.2 s, at most 80 degrees. The hand turns with it, never on its own wrist, which rolled the thumb up into the sleeve | `palm` (0 to 1, or false; false for hands held behind the back) |
| The forearm alone twisted as much as 69 degrees behind the back, where hand-made clips stay near 20 | forearm twist past 20 degrees moves up into the upper arm, as the body does it (only while the elbow is nearly straight) | `unwind` (degrees kept, or false) |

The joint scan that found them is `window.__joints(clip)` in `review.src.js`, for any baked or library clip on any body. It reports the wrist's bend and twist, the forearm's and the upper arm's twist, the shoulder's lift, true elbow hyperextension, and how fast and how sharply each hand turns.

Measured on Galdy, against the hand-made Idle, Walk and Run on the same rig:

| | Before the fixes | After | Library clips |
|---|---|---|---|
| Wrist bend, run | 57 degrees | 14 to 26 | up to 90 (Run) |
| Forearm twist, hands behind the back | 55 to 69 | 26 to 35 (the upper arm takes 54 to 78) | about 20 |
| Fastest hand turn, walk with hands behind the back | 645 degrees a second, one frame (a jump) | 235 | 280 (Walk) |
| Elbow bent backward | flagged 17 to 21 against the rig's bent rest pose | 4.9 at most, measured on the bones' lines: a natural straight arm | 0 |

The shoulder sits 19 to 28 degrees from the rig's rest pose, against 7 to 16 in the library clips. It is the performer's own carriage, and it does not look hunched from the side. It is left as captured.

Hands inside the clothes, all twelve clips on five bodies (`--cloth`, 41 moments each):
- Galdy, woman57 and man_work: 0, apart from Galdy's little finger touching the coat skirt in 2% of the idle (0.3 cm).
- man_elder: 0, apart from one thumb touching his shirt with hands behind the back in the walk (2.8 cm, a third of the moments).
- man_suit: his thumb is under his own cuff in most clips (1 to 4.5 cm). The suit's sleeves are long and hang past the wrist, so the measure counts the cuff. By eye it reads as a relaxed hand under a long 1950s cuff. The owner should judge it in the game.

**Still to do, in the engine** (after the audit, rule 10): the guard's own picture of the clothes is wider than the cloth, and lopsided. On Galdy it measures 0.23 m round the left thigh and 0.20 m round the right, so it still bends elbows that are already clear: 17 to 27 degrees on average in Galdy's walk (`review.mjs --lap`). It should measure the real cloth on both sides alike, and turn at the shoulder as `clear.mjs` does, so that every clip, captured or not, keeps its palms.

## Reviewing

```bash
python3 -m http.server 8765
node tools/anims/mocap/review.mjs --mp4 build/mocap/locomotion-pilot McWalkNeutral view=three
```

Each film puts the source skeleton (blue left, red right) beside a dressed body, at 1x, posed at exact times. The settings:
- `mode=capture` plays the clip as baked, and `mode=game` plays it through the engine's player;
- `view=side|front|three|top`, plus `zoom=2.6 look=0.85` for the hands;
- `body=` and `game=` choose any game's model.

The other commands:
- `--stills times=...` makes a contact sheet;
- `--verify` measures which foot is which and the heading against the source;
- `--cloth` measures hands inside the clothes;
- `--lap` measures how far the engine's guard bends the elbows.

## The pilot clips

| Clip | From | What it is |
|---|---|---|
| McIdleNeutral | Neutral_ID 900 to 1257 | relaxed standing, weight shifts |
| McIdleProud | Proud_ID 660 to 960 | chest up, a confident stand |
| McIdleHandsBack | ArmsBehindBack_ID 990 to 1293 | hands clasped behind the back |
| McWalkNeutral | Neutral_FW 1169 to 1251 | an easy everyday walk |
| McWalkProud | Proud_FW 739 to 816 | an upright, quicker walk |
| McWalkHandsBack | ArmsBehindBack_FW 645 to 726 | a stroll with the hands behind the back |
| McRunNeutral | Neutral_FR 499 to 547 | an everyday run |
| McRunProud | Proud_FR 2896 to 2947 | an upright run |
| McTurnWalkL, McTurnWalkR | Neutral_TR1 1805 to 1921, 2008 to 2100 | walking turns, 77 degrees left and 69 right |
| McStartWalk, McStopWalk | StartStop_FW 11644 to 11749, 727 to 820 | from standing into a walk, and back |

100STYLE has no turn on the spot (every turn is taken walking), so planted turns stay the Mixamo `TurnL` and `TurnR`. Every pilot clip is a candidate: the owner judges them by eye before any is approved.

## Batch 2 (6 December 2026)

The owner chose these from the 100STYLE styles (`manifests/locomotion-batch2.json`, every one a candidate):

| Clip | From | What it is | Looked at on |
|---|---|---|---|
| McIdleOld, McWalkOld | Old_ID 1220 to 1490, Old_FW 10678 to 10782 | an old person standing and walking slowly (0.26 m/s), short steps | woman_elder |
| McIdleStickL, McWalkStickL, McWalkStickR | WalkingStickLeft_ID 1280 to 1520, WalkingStickLeft_FW 802 to 970, WalkingStickRight_FW 2267 to 2357 | standing and walking on a stick; the stick is a prop the game must add to the hand | man_elder |
| McHurry | Rushed_FW 430 to 475 | hurrying, a quick light jog (2.3 m/s) | woman57 |
| McWalkDark | InTheDark_FW 9098 to 9168 | feeling the way in the dark, arms out in front: **rejected** by the owner (it reads as a zombie), kept for review only | Galdy |
| McWalkBalance | Balance_FW 8875 to 9006 | balancing along a narrow path or plank, arms out | man_work |
| McWalkMarch | March_FW 6130 to 6192 | a soldier's march: **rejected** by the owner ("dont like this one"), kept for review only | Port Royal's soldier |
| McSkip | Skip_FW 580 to 664 | a child's skip; for children playing in yards and streets in the background (owner, 6 December 2026) | Kendal's girl, boy and girl_small |

Notes from the checks:
- **Old leaned too far.** The performer's "old" bends the back 31 to 40 degrees and looks at the floor, against owner rule 12. A new manifest key, `upright`, takes away a share of the back's mean forward lean, spread over the four chest joints, with the amount measured until it is exact (`clear.mjs`, `uprightTurns`, `straighten`; tested). The neck is left alone, or the face tips to the sky. Old uses `upright: 0.7`: 31.5 degrees became 9.4 in the walk and 40.4 became 12.2 in the idle.
- **The stick clips** use `hands: "Run"`, a closed hand for the stick. On Galdy the free hand went into the coat skirt, so they keep the hands a wider 0.19 m from the thighs, and 0.21 m in the idle. After that the hands are clear on every body except man_suit's long cuffs.
- **Rushed** has no straight stretch at a walk, because the room was small and the performer turns every two metres. So it is a short jog, not a fast walk.
- **McWalkDark read as a zombie** (both arms straight out, wrists hanging), and the owner rejected it. The march was rejected too.
- Joints and palms: every clip sits within the range of our hand-made clips. The dark and balance walks hold the palms down, as they should. McHurry straightens the elbow 13 degrees past straight at most.

## Batch 3 (6 December 2026)

The owner chose all four groups: who they are, mood, story moments and small steps (`manifests/locomotion-batch3.json`, 17 clips, every one a candidate; reel `build/mocap/preview/08-batch3-reel.mp4`).

| Group | Clips | From | Looked at on |
|---|---|---|---|
| Who they are | McIdleHeavy, McWalkHeavy | Heavyset_ID 1220 to 1469, Heavyset_FW 822 to 899 | man_work |
| | McIdleAkimbo, McWalkAkimbo (hands on hips) | Akimbo_ID 875 to 1115, Akimbo_FW 576 to 657 | woman57 |
| | McIdlePockets, McWalkPockets | HandsInPockets_ID 1385 to 1628, _FW 628 to 707 | student2020 |
| Mood | McIdleSad, McWalkSad | Depressed_ID 1340 to 1583, Depressed_FW 8048 to 8134 | woman_long |
| | McWalkHappy | Elated_FW 4179 to 4250 | woman57 |
| Story moments | McWalkLookUp | LookUp_FW 7176 to 7250 | Galdy |
| | McWalkGlance (looks back over the shoulder) | Followed_FW 1534 to 1592 | man_shirt |
| | McWalkCrouch | Crouched_FW 4829 to 4897 | man_work |
| Small steps | McWalkLimpL, McWalkLimpR | LimpLeft_FW 5746 to 5823, LimpRight_FW 1585 to 1655 | man_shirt |
| | McJump (two feet together) | TwoFootJump_FW 2704 to 2742 | boy |
| | McStepBack, McStepSide (the game moves the person backward or sideways) | Neutral_BW 6118 to 6187, Neutral_SW 4098 to 4176 | Galdy |

Notes from the checks:
- **Pockets are held back.** No body has pocket geometry, so the hands go 5 to 8 cm into the trousers and skirts (cloth check, every body). The clips are staged but are not for use until the clothes have pockets, which is clothing work for the other chat. They are for modern games only.
- **Dropped (owner, 6 December 2026).** The phone clips: there are no cellphones in these stories. Arms folded: the crossed forearms and hands overlap and cut into each other and the shirt, even with the hands pushed 10 cm apart, and the pose cannot be made clean on these bodies.
- **Waving dropped (owner, 6 December 2026: "doesnt look like a wave").** The source barely lifts the arm and its loop does not close. A real wave needs its own take.
- **Other hits** are a few millimetres to 2 cm of fingertips (mostly the thumb) in man_suit's jacket and Galdy's coat skirt, as in batch 2. The jump lands 3 cm into the skirt for a frame or two on Galdy; it is meant for the boy.
- **Limp hands** (owner: "need to look more natural"): both limp walks now limit the wrist to 10 degrees (`wrist: 10`), so the hands hang straighter.
- McWalkCrouch is bent forward on purpose (creeping), so it is not given `upright`.
- Followed and Neutral_SW needed `turn=60` in the scan to find a slice; the baked heading change is 0.

## Batch 4: the CMU database (6 December 2026)

The owner asked for more motions (everyday, work, mood, movement) and said the Mixamo clips are already all in the library, so these come from the datasets. 100STYLE has only walking and standing styles, so a second source is added: the **CMU Graphics Lab motion capture database** (http://mocap.cs.cmu.edu, "free for all uses"; credit: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."). The BVH copies are read from github.com/una-dinosauria/cmu-mocap, pinned by SHA-256 in `manifests/cmu-batch4.json`.

How it is read (`rigs.mjs`, rig `cmu`): the skeleton is renamed to the 100STYLE joint names on reading (so `clear.mjs`, `prep.mjs` and the review page need no change), every second frame is kept (120 to 60 a second), and units are `cmu` (1 unit = 1/0.45 inch). **Frame numbers in a CMU manifest are the kept frames, half the file's.** A new action, `act`, is a one-off action played once: it keeps its own travel and heading, can be staged, and has no loop. The sources have no fingers, so hands come from a library clip as before.

| Clip | From (subject_trial) | What it is | Looked at on |
|---|---|---|---|
| McSitStand | 143_18 | sit down on a chair, then get up (6.3 s) | man_shirt |
| McStairsUp | 143_17 | walk up stairs and over | woman57 |
| McPickUpBox | 143_11 | walk up, bend and pick up a box | man_work |
| McStepOver | 143_14 | walk and step over something | woman57 |
| McDuckUnder | 134_1 | duck under something | man_shirt |
| McWaveHello | 141_16 | wave hello | woman57 |
| McStretchYawn | 143_30 | stretch and yawn | woman_long |
| McLaugh | 13_14 (first 5 s) | laughing | woman57 |
| McSweep | 143_28 | sweeping with a push broom | woman_long |
| McPushHeavy, McPullHeavy | 81_5, 81_7 | push and pull a heavy object | man_work |
| McDig | 80_5 | digging a hole | man_work |
| McHammer | 62_7 | hammering a nail | man_work |

Notes:
- The performers used props (a chair, stairs, a broom, a spade, a hammer, a box) that are not in the take. The game has to put the prop in the hand or the seat in place, as for the stick in batch 2. Hand clearance is applied as for 100STYLE (`clear`: thigh 0.19, body [0.18, 0.18, 0.16], margin 0.02, up to 60 degrees at the shoulder, `rate` 300). A wider setting (0.23) cleared more cloth but held the arms out in a visible splay at rest, so it was taken back. Cloth check on five bodies (Galdy, man_suit, woman57, man_work, woman_long): 0 on woman57 and woman_long, and 0 on man_work and Galdy except a few frames in McDig (2.3 to 3.8 cm), McPullHeavy (3.4 to 4.0), McSitStand on Galdy (3.4) and McDuckUnder on Galdy (5.8). man_suit's jacket shows 1.8 to 5.2 cm in most clips, mostly the thumb inside the long cuff, which is the sleeve, not the motion (clothing work). Palms are turned to the body as in the other clips.
- Not found in the database, so not done: a load carried on the head, handing an item over, leaning on a wall, a startled jump back, walking uphill, a gentle trot (the CMU jog is a fast run, 2.8 m/s). A goodbye wave is the same take as the wave hello. The library's Mixamo clips cover the head load, reach, look around and the rest.
- The "both feet off the ground" figure in the report is not meaningful for CMU takes (a different ankle height) and only matters for walks and runs.
- CMU trial numbers are the database's own: look them up at http://mocap.cs.cmu.edu/search.php. `scan.mjs rig=cmu` finds loops in a CMU take.

## Batch 5: the CMU database again (6 December 2026)

The owner chose everyday conversation, mood and body language, and movement (`manifests/cmu-batch5.json`, same reading as batch 4).

**Every CMU take starts on one T-pose frame** (the file's frame 0). All CMU clips here start at the kept frame 1, and no longer than 8 s (480 kept frames), so no clip opens with the arms out.

| Clip | From | What it is | Looked at on |
|---|---|---|---|
| McHandshake | 141_23 | a handshake offered to someone (2 s) | man_shirt |
| McExplain | 18_8 | explaining with hand gestures while standing (8 s) | woman57 |
| McExplainWalk | 18_9 | gesturing while walking (1.9 s) | man_work |
| McQuarrel | 18_10 | an argument with angry hand gestures | man_shirt |
| McMope | 111_14 | moping about, low and slow | woman_long |
| McWipeWindow | 80_50 | cleaning a window | woman_long |
| McLaugh2 | 14_17 | a bent-over, shoulder-shaking laugh | woman57 |
| McFlinch | 77_9 | ducking from something thrown: a startled flinch | man_work |
| McStairsUp2, McStairsUp3 | 83_27, 83_34 | walking up stairs | woman57, man_shirt |
| McBalanceLeg | 49_18 | balancing on one leg, arms out | man_work |

Held back (status `rejected`, review only): **McSitGround** (82_5, sitting on the ground), **McCrouchLook** (77_8, crouching to look at the ground) and **McMopeWalk** (113_10). The hands rest on the knees, legs or ground, and go 3 to 8 cm into the clothes whatever the clearance (checked up to thigh 0.25).

Cloth check, same five bodies: 0 on woman57, woman_long and man_work, and on Galdy (0.5 cm in McLaugh2), in every kept clip; man_suit 1.5 to 3.6 cm, the cuff as above. Not done from the database (no clip found): two-person comfort and stare-down clips need a partner; run and jog are too fast; dancing was left out.

## Batch 6: carrying and picking up, from CMU (6 December 2026)

The owner chose these from the database list (`manifests/cmu-batch6.json`, same reading and clearance as batch 5, every clip a candidate; first frame 1 to skip the T-pose, at most 10 s):

| Clip | From | What it is | Looked at on |
|---|---|---|---|
| McCarryLight, McCarryMedium, McCarryHeavy | 70_1, 70_10, 70_3 | walking with a suitcase of 5.5, 12.5 and 19.5 lb | man_work, woman57, man_shirt |
| McWalkCarry, McWalkCarry2 | 111_36, 113_26 | walk and carry (the person turns while carrying) | woman_long, man_work |
| McPickUpLaundry | 143_13 | walk up and pick up a laundry basket | woman_long |
| McPickUpNormal, McPickUpOldMan, McPickUpLady, McPickUpStrong, McPickUpTeen | 137_27, 137_31, 137_22, 137_40, 137_18 | the same pick-up in five ways of moving: plain, an old man, a graceful lady, a strong man, a gangly teen | man_shirt, man_elder, woman57, man_work, boy |

Notes:
- The suitcase, basket and the thing picked up are props the game has to add; the capture has none. The hand that holds the case hangs at the side, which the clearance keeps out of the thigh.
- Cloth check, five bodies: 0 on Galdy, woman57, woman_long and man_work in every clip, except McPickUpOldMan on Galdy (5.8 cm, a few frames) and McPickUpNormal (0.5 cm on woman57, 1.1 on woman_long). man_suit: 1.5 to 3.6 cm, the cuff as in batch 4.
- Subject 137's pick-ups are long takes of several actions (the old man's is 28 s): only the first 10 s are used, and the bend to the ground is in it.

## Batch 7: mood and feeling, from CMU (6 December 2026)

The owner chose mood and feeling (`manifests/cmu-batch7.json`, same reading as batches 5 and 6; frame 1 on, at most 8 s; every clip a candidate):

| Clip | From | What it is | Looked at on |
|---|---|---|---|
| McCry, McCry2 | 79_72, 80_45 | crying, head bowed, hands to the face | woman_long, man_work |
| McScared | 79_73 | frightened, drawing back | woman57 |
| McScaredWalk | 91_32 | a scared walk | man_shirt |
| McSadStand | 79_71 | standing sad | woman_long |
| McCold | 79_68 | shivering with cold, arms held in | woman57 |
| McShrug, McShrug2, McShrug3 | 111_25, 113_16, 141_21 | shrugs of three lengths (2.4, 5.8 and 2.3 s) | man_work, woman57, man_shirt |

Notes:
- The crying, sad and cold clips bring the hands to the chest and face. They use a deeper front for the clearance (`body` [0.20, 0.25, 0.18], margin 0.03), which brought the cold and the sad stand to 0 on Galdy, woman57, woman_long and man_work (0.9 cm in the sad stand on man_work).
- McCry and McCry2 on man_work still show the fingers 6 cm into the shirt near the face; by eye (a still at the worst moment) the hand reads as held to the chin and the hat brim is in the way when the head is bowed. Galdy is 0.7 cm at most, man_suit 3.3 to 5.5 cm (the cuff).
- All the others are 0 on the four bodies; man_suit 1.5 to 3.6 cm.
- A hat on a bowed head meets the hands in the crying clips: look at them with the person's hat in a game scene.

## Next, after the audit

1. A profile per person (`engine/profile.js`: which idle, walk, run and turn each person uses), read by `engine/ambient.js`, `engine/follow.js` and `engine/locomotion.js` and by `games/_template`, with a test, so every game picks motion the same way (rule 10).
2. The engine guard measured on the real cloth and turning at the shoulder (above).
3. Old against new in the game, for Galdy and the Kendal crowd, with `?test=ambient`, `auditWalk` and `tools/review/full-check.mjs`.
