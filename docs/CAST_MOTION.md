# Cast motion: gestures, movement, faces and talking that match the words

**BEGIN HERE.** This is the one place to start the owner's next big task (28 November 2026). If you were told "begin at docs/CAST_MOTION.md", the task is everything in this file plus `docs/TALKING_FACES.md`, which is its second half. Read both in full, then the files they point to (`docs/ENGINE.md`, `docs/PIPELINE.md` section 2, `docs/AUDIO.md`, `docs/STANDARD.md`, `docs/TESTING.md`, and each game's own doc before touching that game). Then start at step 1 of the order of work below and keep going.

**The task in one paragraph.** Make every person in every game move, gesture, act and talk in a way that matches the situation, the mood, and the words being spoken, captioned or narrated. When a line is spoken, its words, recording, gesture, the listener's reaction and the mouth all match and start and stop together. Make idles varied and suited to the place. **Put the unused clips to work**: 71 of the 166 clips are shipped by no game (marked "no game yet" in section 6); find the places in each game where one fits better than what is there now (a person who should fold their arms, lean on a rail, hold a lantern at night, harvest, chop wood, nod yes or shake their head no, sit down or stand up, push a cart, eat), use it there with its prop or seat, and ship it in that game's `anim-clips.json`. Never force a clip in where it does not fit the story, the period or the person, and never use one that rule 4 bans.

This file also holds the goal in the owner's words, how things stand, the plan, the audit, and the full list of every animation clip the games can play.

**One big task, next (owner, 28 November 2026): movements, faces and talking together.** This document (gestures, idles, movement, actions) and `docs/TALKING_FACES.md` (mouths that move with the voice) are two halves of one project: when a person speaks, the line's words, its recording, its gesture, the listener's reaction and the mouth all match and start and stop together. Plan and build them as one, around one shared idea of "a line being spoken" in the engine. Suggested order inside the task:

1. **One line timeline in the engine.** Extend `engine/filmvoice.js` (which already plays every voice, rule 17) so each spoken line tells the cast when it starts, how long it is, who speaks, who listens and its mood. Gestures (this document, section 3) and mouths (`docs/TALKING_FACES.md`, section 3) both follow it.
2. **Gestures and listener reactions** from the line's mood (section 3 below), replacing each game's round-robin.
3. **Mouths and faces: done 29 November 2026** (`docs/TALKING_FACES.md`): every story person in every game has the standard face; lips follow each recording's lip track, and brows, eyes and smile follow the line's mood, through `createDialogueCast`.
4. **Varied idles, actions the story names, and the unused clips put to work** (section 3, steps 4 and 5): go through each game's places, people and story steps and give the right clip to each person, using the "no game yet" clips wherever they fit better than what is there.
5. **One combined audit** covering both lists (section 5 here and section 5 of `docs/TALKING_FACES.md`), wired into every game's dev build, then every game brought over one at a time, with every person fully checked (rule 15).

Commit in small steps (one engine piece, one game at a time) so each change can be checked, but treat the whole as one task with one goal.

## Progress and where to pick up (29 November 2026)

**Done**
- **One dialogue model for every game** (`createDialogueCast` in `engine/gesture.js`; `docs/ENGINE.md`, "Dialogue cast"). All nine games with talk (Xaymaca, Port Royal, Bog Walk, Eventide, Garvey, Kendal, Melissa, Nanny Town, Tivoli) and `games/_template` call `DC.line(line, { body, isMe })` for each line and `DC.end()` at the end. The gesture fits the line's mood, lasts as long as its voice, the listener reacts to the player's lines, seated people get seated gestures, people kneeling, crying, playing or carrying keep their pose, sad scenes get no lively clip, Nanny is silent. No game rotates talk clips any more (`tests/clips.mjs`), and `tests/gesture.mjs` fails a game that picks gestures itself.
- **Every dialogue line is tagged** with a mood in each game's `LINE_MOOD` table (keyed by the text, like the voice clips): Xaymaca 87, Port Royal 160, Bog Walk 66, Eventide 176, Garvey 206 (in `main.js`), Kendal 229, Melissa 163, Nanny Town 139, Tivoli 146. Untagged lines are read from their words.
- **Seen in play**: dev builds log every dialogue line, its mood and the clip played (`window.__DC_LOG`); the autoplayer (`?auto=1`) was run on each game and the logs checked (for example Kendal: "Yes. Bess and I walk..." plays Nod; Eventide: sad lines Sad1, thanks Thankful; Nanny Town: directions Point, the player's questions turn the listener's head).
- **Carried loads** put down and taken up by hand (`engine/carryload.js`), bodies start on a fixed frame (`engine/anim.js`), and several body fixes (Benning's apron, Abba's sleeve, the Morant Bay constable's posture).

**Done on 29 November 2026**
- **No mood falls back to a calm talk any more.** Every mood a game's lines use now has a clip in that game: ShakeNo (Xaymaca, Port Royal, Garvey, Kendal, Melissa, Nanny Town), NervousLook (Bog Walk, Eventide, Garvey, Kendal, Melissa, Nanny Town, Tivoli), Nod (Bog Walk, Melissa), Point (Eventide), Speech (Bog Walk, Kendal). ShakeNo and NodYes have the standing fix (`STANDING` in `engine/anim.js`; ShakeNo measured with `posture-probe.mjs`: hips level, head within 1.5 cm of the rest pose). Every body in the nine games was put through `full-check.mjs` in its new clips; findings in `docs/reviews/cast-motion-cloth-20261128.md`, section 3.
- **Every spoken line has a mood.** The last untagged lines (Eventide's radio and letter lines, Kendal's lamp, Bog Walk's Zeke, Port Royal's Sam and Grace) are tagged, and `tests/gesture.mjs` now fails any spoken line with no mood (not in `LINE_MOOD`, no `mood:` or `anim:`; a line built with `${...}` needs `mood:`). The one listed exception is Port Royal's minister, who talks from his kneel.
- **Narration that names an action makes the person do it**: a told line may carry `act: '<clip>'` (`docs/ENGINE.md`, "Dialogue cast"). Garvey's narrated scenes use it: he nods (three lines), greets the delegates at Liberty Hall, and gives a speech when he stands to speak. No film caption in any game names a gesture (scanned); films already time their actions with `acts`.

**Done later on 29 November 2026**
- **The gesture audit.** `moodClash` (`engine/gesture.js`) names a mood the words contradict; `tests/gesture.mjs` runs it on every line of every game (two lines retagged: Ned no longer laughs over the hanging of pirates, the interpreter's answer is not a question). `?test=ambient` now reports two people side by side moving in step: none found in the six games that run it.
- **Varied idles.** Background people given only the plain idle now also turn their head, a man swaps `Idle` and `IdleM`, and a lively scene adds `HappyIdle2` (`widenIdles` in `engine/ambient.js`; `fixedIdle: true` keeps one pose). `ArmsFolded` was tried and left out: on our bodies the arms cross at the collarbone.
- **Story actions: the engine hook.** A look scene names who does the thing: `cast: [{ body, clip, line }]` (`engine/lookshot.js`); they act when it starts or on their line, and settle when the camera is back. Fixes so far: Nanny Town's Cubbenah nods when the words say he nods (he pointed); Bog Walk's Rudy waves while the goal says he is waving (seen in the game; it needed two fixes: the engine's `fidget` cut any story loop short on a body with its own idle list, and Bog Walk's `ON[10]` was written twice, now caught by `tests/stage-hooks.mjs`); Kendal's Gran sways to the mento band (`ListenMusic`) for "Gran taps her foot"; Air Jamaica's crew wave together on "The crew wave." (`life.cue`, new in the engine); Rose Hall's stair look opens on Miss Bryan raising her lit lantern (`LanternIdle`, with the standing fix; the look's new `first` shot), then glides to the stair; Nanny Town's Auntie Mimba bends to plant a yam as you plant yours (`PickUp`). Tried and left out: `PlantSeed` (a deep lunge that tears a long skirt). Selassie's Emperor moves from the top of the steps to the foot during a shot of the crowd's faces, and Kendal's "The Governor takes his seat" is said on the ride, where neither he nor the platform is in view: told, never contradicted on screen, so left as they are.

**Done on 29 November 2026, later still (the owner's Mixamo clips)**
- **The dialogue moods use the new clips**: a yes nods (`NodYes2`, `NodLong`), a no shakes the head (`ShakeNo2`, `ShakeThink`), an angry line has a real angry gesture (`AngryGesture`, `Dismiss`; the listener shakes their head, `ShakeAnnoyed`), a happy line may open the hands (`HappyHands`; never in a sad scene), thanks may sigh with relief (`ReliefSigh`), and a sad listener looks away (`LookAway`). Shipped in the nine games with talk: `NodYes2`, `ShakeNo2`, `ShakeThink`, `AngryGesture`, `HappyHands`, `LookAway`, `ReliefSigh` (about 25 KB each; the rest wait until a game needs them).
- **Idles**: `WeightShift` joins the varied idles in the 13 games with background life.
- **Scenes**: Garvey shakes hands with the neighbours (`Handshake`, on his line "Marcus Garvey shakes hands with the neighbours."; a later line may now be `{ text, act }`); Nanny Town's garden workers and Auntie Mimba, and Morant Bay's women in the yam field, kneel and plant by hand (`DigPlant`); Windrush's Samuel kneels and mends (`FixKneel`). Tried and left out: `RailLean` for Xaymaca's sailors (the hull's rail is at thigh height, so his forearms rested on air). Still to do: Garvey stepping onto his box (`Climb2` needs him to start on the ground beside it).

**Story actions still to do** (survey of all 16 games, 29 November 2026). Most actions the words name are not done by a body: the prop moves on its own while the person stands on Idle, or a `PickUp` with nothing in hand stands in for real work.
- *Clips the library has but no game ships*: `Harvest`, `PlantSeed`, `WaterPlants`, `ChopWood`, `Push`, `Eat`, `PickUpTable` (handing over), `OpenChest`, `FixKneel`, `SitDown`, `RailLean`, `LanternIdle`, `TorchIdle2`. Each needs the standing fix check and a full check before a game ships it. Uses found: Nanny Town's Auntie Mimba planting (`PlantSeed`), Melissa's Mum on the rope and Mass Cyril hauling his canoe (`PullRope`, shipped only by The Shark Papers), Air Jamaica's ground crew pulling the steps away (`Push`), Kendal's Governor taking his seat (`SitDown`), Rose Hall's Miss Bryan lifting her candle (`LanternIdle`), Port Royal's Hannah handing over the stew and Kendal's water boy passing the bucket (`PickUpTable`), Windrush's Samuel mending (`FixKneel`), Xaymaca's sailors leaning over the side (`RailLean`).
- *New clips from the owner, 29 November 2026* (`docs/PIPELINE.md`, "Clips added on 29 November 2026"), in the library but in no game yet: `Handshake` (Garvey and the neighbours), `DigPlant`/`PlantPlant` (planting the yam hills, Auntie Mimba), `PickFruit`, `PullPlant`, `Watering`, `BarrowWalk`/`BarrowDump` (in Kendal since 29 November 2026, with `BarrowIdle`: a navvy wheels earth along the bank and tips it out, the real barrow model held by `engine/pushload.js`), `Climb2` (Garvey onto the box, men into the canoes), turns on the spot, and more nods, head shakes and hand gestures for the dialogue moods.
- *Still no clip at all*: hammering (Melissa's Mr Raymond on the roof), reading a paper or notes (Garvey, the Morant Bay deacon, the Shark Papers clerk), writing standing (Bog Walk's Mr Haggart), turning a windlass (Hutchinson's Juba), carrying a person (Kendal's helpers), throwing and aiming (the Morant Bay riot, rule 4 limits), singing (Eventide's hymn).
- *Was missing, now in the library*: digging and planting by hand (the yam hills), shaking hands (Garvey), stepping up and climbing (Garvey onto the box, Xaymaca's men into the canoes). The owner chose Mixamo as the source; ActionForge's library (89 clips, all CC0, by Quaternius) was also checked: beyond the 25 already taken, it has an overhand throw (`overhandthrow`), eating (`consume`), a climb up 1 m (`climbup_1m`) and a reach to press something (`interact`), not taken yet; no hammering, reading, windlass, carrying a person or singing.
- *Scene work with clips already shipped*: Selassie's Emperor walks down the steps (he jumps from top to foot), Xaymaca's zemi cloth (you lift it now: Grandmother is not in the room, owner, 29 November 2026), Morant Bay's drilling men carry sticks, Air Jamaica's crew wave on the caption, the pilots work the controls on "the pilots slow the plane".

**Next, in order**
1. **Story actions** from the list above, game by game, through `cast` and the shipped clips; new clips once the owner has chosen a source.
2. **Clothing faults**: `docs/reviews/cast-motion-cloth-20261128.md`. One builder pass on coat collars should clear most of Port Royal's.
3. **Mouths**: done (`docs/TALKING_FACES.md`); what is left is in its section 6.

## 1. The goal (owner, 27 and 28 November 2026)

The owner wants every person in every game to look as if they mean what they say and do. In the owner's words: "the use of them become more varied and match the situation and dialogue", and the spoken and written word must visually match the action of the cast.

That means:

- **Talking matches the line.** A question looks like a question, an argument like an argument, sad news is told quietly, a greeting has a raised hand, a "no" has a shake of the head. A cheerful flourish on a sad line, or the same gesture on every line, is a fault.
- **The listener reacts.** The person being spoken to nods, agrees, shakes the head, folds the arms or looks down, as the line calls for, instead of standing still.
- **Narration and films match too.** When a caption or the narrator says someone points, waves, kneels, cries, pulls a rope or opens a chest, the person on screen does it, at that moment.
- **Idles vary and suit the place and mood.** Background people rest in different ways (folded arms, leaning on a rail, holding a lantern at night, an old person's stoop), suited to the scene and its mood, so nobody stands like a statue and two people side by side do not move in step.
- **Actions are really done.** When the story says someone harvests, chops wood, pushes a cart or eats, the body does that, with the thing in hand (rules 3, 13 and 14).
- **Carrying is done properly** (owner, 28 November 2026). A carrier's hands sit on the load (or steady it on the head) in every frame of the walk, and a load is never snapped on or off: when someone drops off or picks up, the body bends or reaches, the load is **placed on the ground (or taken from it) at the end of that clip**, stays where it was put, and only then do they go on. Done in the engine (28 November 2026): `engine/carryload.js` (`docs/ENGINE.md`, "Carried loads") and `handsOn` in `engine/grip.js`. Kendal's basket and bunch carriers use it; seen by eye at the railway works: both hands lift the basket off the head, hold it out in front, set it down and let go, and it stays. `?test=ambient` reports any carrier that still only switches a load on and off. Any other game that gives a background carrier a load uses the same rig.
- **More variety, never busy or wrong.** The aim is a living, believable cast for children aged 6 and up: varied but calm, true to the period and the person, never comic over something sad (rule 4 and rule 16's spirit).

All the owner's rules still hold, above all: rule 4 (difficult history; some clips are banned, see below), rule 10 (fix it in the engine, not game by game), rule 12 (people stand straight), rule 15 (check every person fully), rule 17 (one voice at a time).

## 2. How things stand (28 November 2026)

- **The clip library has 166 clips** (`shared/models/anims.js`, list in `tools/anims/clips.json`), all on one skeleton, so every clip plays on every body. Section 6 below lists them all.
- **Talk gestures are picked by rotation, not by meaning.** Port Royal cycles `Talk1`, `Talk2`, `Talk3` in turn for whoever speaks (`games/port-royal/src/main.js`, around line 547: `TALKS[talkN++ % 3]`), and the other games do much the same in their own code (most use `Talk1` to `Talk3`, `TalkM1`, `TalkM2`, plus `Nod`; a few use `Argue`, `Yell`, `Angry`, `Shrug`, `Agree` or `Speech` in set scenes). Nothing in a dialogue line says what mood it has.
- **Background chatter** (`engine/ambient.js`) picks talk clips from `TALKS`, `TALKS_M` (men) and `TALKS_F` (women) at random, with `Talk3`/`Talk2` in a sad mood. Idle mixes are in the idle chooser there (`Idle`, `HappyIdle`, `HappyIdle2`, `HeadTurn`, `OldIdle` for the old, `Sad1`, `Sad2` when sad).
- **The fidget list** in `engine/anim.js` (the `list` in its idle fidget) and `NOT_IDLE` (clips never used as filler: `LookAround`, `LookOverShoulder`, `FallBack`).
- **Hands that hold a hanging thing never gesture** (`HAND_TALK` in `engine/anim.js`): a person carrying a case gets the plain Idle instead of a talk clip.
- **71 of the 166 clips are in no game's `anim-clips.json`, so no game plays them yet**, including `WalkCircle` and the 25 ActionForge clips added on 28 November (`docs/PIPELINE.md`, "Clips added on 28 November 2026" and "ActionForge clips"). They are marked "no game yet" in section 6. Three of the owner's four Mixamo uploads of 27 November turned out to be clips already in the library (`Talking.fbx` is `TalkM2`, `Talking_1.fbx` is `TalkM1`/`Talk2`, `Standing_Arguing.fbx` is `Argue`).
- **Each game ships only the clips in its `games/<game>/anim-clips.json`.** A clip a game starts to play must be added there.

## 3. The plan

Do it in the engine, once, for every game (rule 10). Suggested order:

1. **A shared gesture chooser** (for example `engine/gesture.js`): given a person (sex, age, seated, holding something, the scene mood) and a line's mood, it returns the clip to play while they speak, and a reaction for the listener. It replaces every game's own round-robin. It never returns a banned clip, a clip the game does not ship, a standing clip for a seated person or the other way round, or a gesturing clip for a hand that holds a hanging thing.
2. **A mood on each line.** Dialogue lines, narration captions and film cues get an optional tag, for example `{ say: '...', mood: 'question' }`. Suggested moods and the clips that fit them:

| Mood | Speaker clips | Listener clips |
|---|---|---|
| calm, telling | `Talk3`, `Talk1`, `TalkM2`, `TalkGesture` | `Nod`, `Idle`, `ArmsFolded` |
| explaining, offering | `Talk1`, `TalkGesture`, `Talk2` | `Nod`, `Agree` |
| question | `Shrug`, `Talk1`; seated `AskQuestion` | `HeadTurn`, `Shrug` |
| yes, agreeing | `NodYes`, `Agree`, `Nod` | `Nod`, `Agree` |
| no, refusing | `ShakeNo` | `Shrug`, `ArmsFolded` |
| happy, joking | `Laugh`, `HappyIdle`, `Talk2` | `Laugh`, `Clap` |
| greeting, farewell | `Greet`, `Wave`, `WaveSlow`, `Salute` (uniforms) | `Wave`, `Nod` |
| thanks | `Thankful` | `Nod` |
| arguing, angry | `Argue`, `Angry`, `Yell` | `ArmsFolded`, `ShakeNo`, `Shrug` |
| sad, bad news | `Talk3` (slow), `Sad1`, `Sad2` | `Sad1`, `Sad2`, `Cry`, `ComfortHand` |
| afraid, worried | `NervousLook`, `Scared` | `NervousLook`, `HeadTurn` |
| speech to a crowd | `Speech` | `Clap`, `Cheer`, `Nod` |
| pointing the way | `Point`, `ReachOut` | `HeadTurn` |

   Seated people use the seated talk clips (`SitTalk`, `SitTalk2`, `TalkM3`, `AskQuestion`, `SitDisbelief` for shock or grief). Where a line has no tag, the chooser may guess from the words (a question mark, "yes", "no", "thank", "hello"), but a tag always wins, and the guess must never pick a happy clip for a sad scene.
3. **Timing.** The gesture starts with the line and settles back to the person's idle when the line ends. Voiced lines know their length from the voice channel (`engine/filmvoice.js`, rule 17); text-only lines use the time the words stay on screen. A clip that loops shorter than the line keeps looping; a long clip is cut back smoothly when the line ends.
4. **Varied idles.** Widen the default idle mixes in `engine/ambient.js` and the fidget list in `engine/anim.js` with the new clips that suit a place (`ArmsFolded`, `RailLean` where there is a rail, `LanternIdle` at night with a lantern in hand), keyed to the scene mood. A clip that needs a prop or a place to lean is only chosen where the game gives it one.
5. **Actions the story names.** Where a goal, caption or look says someone does something (harvests, chops, pushes, eats, opens a chest), cue the matching work clip with its prop, and make the look a close-up (rule 13).
6. **Bring each game over** one at a time: tag its lines, delete its own round-robin, ship the clips it now plays, and check every person who plays a new clip (rule 15).

Before any new clip is played by a game: add standing clips to `STANDING` in `engine/anim.js` (so legs are straightened and the stance levelled; many ActionForge clips stand wide with bent knees), walks to `WALKS`, seated clips must be named `Sit...` or listed in `SEATED`; measure posture with `node tools/review/posture-probe.mjs`, look at it from the side, and run `node tools/review/full-check.mjs <game> <ids> anims=<clips>` (rules 12 and 15).

## 4. Rule 4: clips that must not be played as gestures

`BANNED` in `engine/checks.js` lists clips the checks reject: falls (`Defeated`, `StumbleBack`, `JogStumble`, `Stagger`, `InjuredStumble1`, `InjuredStumble2`), `HurtHoldIdle` (doubled over), fights (`Punch`, `Block`, `Sword1`, `Sword2`, `SlashIn`, `SlashOut`) and every boxing clip (`Box...`). Each game's own doc may allow or forbid more (Tivoli, Morant Bay and the Mature 13+ games have their own lines). Never let the chooser pick one of these for an ordinary line.

## 5. The audit (a separate big check, to be built)

**Step 0, done (28 November 2026): `tests/clips.mjs`**, a static check in `npm test` (no browser). It fails if a clip in a game's `anim-clips.json` is not in the library, if a game's player-facing source names a clip it does not ship (the person would silently stand on the Idle; none now), or if a game grows its own `TALKS[talkN++ ...]` rotation (none now: every game uses `createDialogueCast`). Each list can only shrink: when you fix one, delete its entry. The runtime `?test=gesture` below is still to build.

Build a gesture check in the engine and wire it into every game's dev build, as `?test=audit` is wired (rule 8), for example `?test=gesture`. It should report:

- a spoken or captioned line whose speaker plays no talk clip, or plays the same clip as the line before for no reason (round-robin left in);
- a clip that does not fit the line's mood (a happy or lively clip on a sad line or in a sad scene; a talk clip on a line where the person is meant to be silent, such as Nanny, who never speaks);
- a listener who does not react to a line meant for them;
- a banned clip, a clip the game does not ship, a standing clip on a seated person or the other way round, a gesture with a hanging thing in the hand, a prop clip with nothing in the hand;
- a carrier whose hands are off the load, or a load that appears or vanishes instead of being put down or taken up (a drop-off with no `put`, a pick-up from empty ground);
- a caption or goal that names an action the person on screen does not do;
- a background crowd in step (two people side by side on the same clip at the same time).

Then fix everything it reports in every game, and add a check for each new kind of fault found by eye (rules 8 and 14).

## 6. Every clip in the library (166, on 28 November 2026)

Lengths are one loop. "Plays once" means the last pose differs from the first, so do not loop it. Clips marked as a duplicate move exactly like another clip; use either name. Where a clip needs a seat, a prop or a place, the game must give it one. Source and licence: Mixamo clips are under Mixamo's terms (free in games, not sold on their own); hand-made clips are this project's own (CC0); ActionForge clips are by Quaternius, CC0 (records in `shared/anim-sources/actionforge/SOURCES.json`). How to add more: `docs/PIPELINE.md`, section 2.

### Standing idles (resting, waiting, holding something)

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Idle` | 16.6 s | `abba_Idle_withoutskin.fbx` | the plain standing idle everyone rests on: slow weight shifts *(16 games)* |
| `IdleM` | 4.0 s | `Idle_M.fbx` | a man's standing idle, weight shifting *(12 games)* |
| `IdleSturdy` | 4.4 s | `Dwarf_Idle.fbx` | a wide, sturdy standing idle *(no game yet)* |
| `OldIdle` | 12.2 s | `Old_Man_Idle.fbx` | an old person standing, stooped, hands together. **Retired** (owner, 6 December 2026): `engine/anim.js` `RETIRED` plays `Idle` wherever a game asks for it |
| `HappyIdle` | 2.0 s | `Happy_Idle.fbx` | a light, cheerful standing idle *(3 games)* |
| `HappyIdle2` | 2.9 s | `Happy_Idle_2.fbx` | a light, cheerful standing idle *(10 games)* |
| `IdleTwist` | 5.2 s | `Catwalk_Idle_Twist_R.fbx` | a poised standing idle with a small twist *(no game yet)* |
| `IdleGuard` | 11.5 s | `Warrior_Idle.fbx` | standing ready, arms loose, sometimes stretching out *(no game yet)* |
| `StandPoseM` | 0.0 s | `Male_Standing_Pose.fbx` | one still standing pose, relaxed *(1 games)* |
| `StandPoseM2` | 0.0 s | `Male_Standing_Pose_2.fbx` | one still pose: legs crossed, one arm out as if leaning on something (needs something to lean on) *(1 games)* |
| `ArmsFolded` | 2.5 s | `actionforge/idle_foldarms_loop.glb` (ActionForge, CC0) | standing with arms folded (2.5 s) *(no game yet)* |
| `BriefcaseIdle` | 13.9 s | `Standing_W_Briefcase_Idle.fbx` | standing, one hand low as if holding a briefcase *(2 games)* |
| `CarryIdle` | 10.0 s | `Carrying.fbx` | standing, holding a box in front in both hands *(10 games)* |
| `CarryHeadIdle` | 8.0 s | `handmade/CarryHeadIdle.fbx` (hand-made, CC0) | standing with a load on the head, right hand on it; slow weight shifts, she turns her head and resettles her hold *(4 games)* |
| `TorchIdle` | 9.3 s | `Standing_Torch_Idle_02.fbx` | standing, holding up a torch, turning to look; big reaching moves *(1 games)* |
| `TorchIdle2` | 1.3 s | `actionforge/idle_torch_loop.glb` (ActionForge, CC0) | standing, holding a torch out (1.3 s; needs the torch) *(no game yet)* |
| `LanternIdle` | 2.5 s | `actionforge/idle_lantern_loop.glb` (ActionForge, CC0) | standing, holding a lantern out (2.5 s; needs the lantern) *(no game yet)* |
| `RifleIdle` | 10.6 s | `Rifle_Idle.fbx` | standing idle, hands placed for a rifle *(1 games)* |
| `FishIdle` | 3.5 s | `Fishing_Idle.fbx` | standing, holding a fishing rod (needs the rod) *(2 games)* |
| `RailLean` | 2.5 s | `actionforge/idle_rail_loop.glb` (ActionForge, CC0) | leaning forward on a rail (2.5 s; needs a rail at waist height) *(no game yet)* |
| `RailCall` | 2.5 s | `actionforge/idle_rail_call.glb` (ActionForge, CC0) | leaning on a rail, one arm raised, calling out (2.5 s) *(no game yet)* |
| `BoxIdle` | 6.3 s | `Box_Idle.fbx` | a loose boxing guard, fists up (not holding a box) *(no game yet)* |
| `BoxIdle2` | 6.3 s | `Box_Idle_1.fbx` | the same movement as `BoxIdle` (a duplicate download) *(no game yet)* |
| `WalkCircle` | 17.4 s | `Walk_In_Circle.fbx` | walking slowly round a loop, about 2.6 by 5 m, back to the start (17.4 s, seam 0.00 degrees; not In Place). The packer takes out the movement over the ground, as for every walk, so in the library it walks on the spot while the body turns one full circle. It is in neither `WALKS` nor `STANDING` in `engine/anim.js`. To use it as a restless "pacing while waiting" idle, a game must move the person round the loop itself (or the clip must keep its root motion), give them room, and teach `engine/ambient.js` that this standing person moves, or `?test=ambient` reports a slide. *(no game yet)* |
| `LookAround` | 6.3 s | `Looking_Around.fbx` | standing, looking round *(14 games)* |
| `HeadTurn` | 2.5 s | `Head_Turn.fbx` | standing, turning the head to look aside *(16 games)* |
| `LookOverShoulder` | 3.8 s | `Look_Over_Shoulder.fbx` | glancing back over the shoulder (scene cue only: in NOT_IDLE) *(10 games)* |
| `NervousLook` | 6.3 s | `Nervously_Look_Around.fbx` | standing, glancing round nervously, hands fidgeting *(1 games)* |
| `WipeSweat` | 2.6 s | `Wiping_Sweat.fbx` | wiping the brow with one hand *(10 games)* |
| `ListenMusic` | 4.5 s | `Listening_To_Music.fbx` | swaying gently, as if to music *(2 games)*. **Its feet slide**: about 12 cm a loop with the foot on the ground (measured in Kendal, 6 December 2026, where Gran on it was "sliding around and dancing on the beach"). **Retired** (owner, 6 December 2026): `engine/anim.js` `RETIRED` plays `HappyIdle2` in its place in every game, and Kendal, The Emperor's Arrival and Windrush no longer name it. For a listener use `Idle` or `HappyIdle2` with `Nod` or `Clap` |

### Talking and gestures (standing)

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Talk1` | 3.9 s | `abba_Talking.fbx` | talking with both palms open and up, offering or explaining *(16 games)* |
| `Talk2` | 5.2 s | `abba_Talking2.fbx` | talking, one hand gesturing at chest height (same movement as TalkM1) *(16 games)* |
| `Talk3` | 10.3 s | `abba_Talking3.fbx` | calm talking, hands low and open, small movements *(16 games)* |
| `TalkM1` | 5.2 s | `Talking_M1.fbx` | the same movement as `Talk2` (a duplicate download) *(12 games)* |
| `TalkM2` | 3.8 s | `Talking_M2.fbx` | talking, one hand gesturing *(12 games)* |
| `TalkGesture` | 2.9 s | `actionforge/idle_talking_loop.glb` (ActionForge, CC0) | standing, talking with both hands in front (2.9 s) *(no game yet)* |
| `Speech` | 12.0 s | `handmade/Speech.fbx` (hand-made, CC0) | speaking to a crowd, 12 s: weight shifts, open arms, a raised arm, a hand to the heart, looking round the crowd *(2 games)* |
| `Argue` | 20.8 s | `Standing_Arguing.fbx` | arguing: open hands, shrugs, pointing (20 s) *(2 games)* |
| `Angry` | 19.2 s | `Angry.fbx` | angry: arms folded, then fists shaken (arguments only) *(1 games)* |
| `Yell` | 7.8 s | `Yelling.fbx` | shouting with both arms spread wide *(3 games)* |
| `Agree` | 4.7 s | `Agreeing.fbx` | standing, nodding agreement *(4 games)* |
| `Nod` | 1.9 s | `Acknowledging.fbx` | a small nod of acknowledgement *(13 games)* |
| `NodYes` | 2.5 s | `actionforge/yes.glb` (ActionForge, CC0) | standing, agreeing, an arm out (2.5 s) *(no game yet)* |
| `ShakeNo` | 2.5 s | `actionforge/idle_no_loop.glb` (ActionForge, CC0) | standing, saying no (2.5 s) *(no game yet)* |
| `Shrug` | 2.0 s | `Shrugging.fbx` | a shrug *(5 games)* |
| `Point` | 2.8 s | `pointing.fbx` | pointing ahead with one arm *(15 games)* |
| `ReachOut` | 4.0 s | `Reaching_Out.fbx` | standing, then reaching one arm forward (plays once) *(1 games)* |
| `Greet` | 5.1 s | `Standing_Greeting.fbx` | a greeting, a hand raised to the brow as if touching a hat *(16 games)* |
| `Wave` | 0.5 s | `abba_Waving.fbx` | a quick wave *(8 games)* |
| `Wave2` | 3.2 s | `Waving.fbx` | waving with both arms high *(1 games)* |
| `WaveSlow` | 4.7 s | `abba_slowWaving.fbx` | a slow wave, one hand raised *(5 games)* |
| `Salute` | 2.8 s | `Salute.fbx` | a military salute *(1 games)* |
| `Thankful` | 3.0 s | `Thankful.fbx` | a hand on the heart, giving thanks *(10 games)* |
| `Laugh` | 9.8 s | `Laughing.fbx` | laughing, leaning back a little *(14 games)* |
| `Clap` | 1.2 s | `Clapping.fbx` | clapping *(11 games)* |
| `Cheer` | 2.9 s | `Cheering.fbx` | cheering, both arms high *(12 games)* |

### Feeling: sadness, fear, hurt, comfort

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Sad1` | 2.7 s | `Sad_Idle1.fbx` | standing, head bowed, shoulders down *(13 games)* |
| `Sad2` | 4.0 s | `Sad_Idle2.fbx` | standing, more slumped, head low *(13 games)* |
| `Defeated` | 6.7 s | `Defeated.fbx` | slumped, head down, hands near the knees *(no game yet)* |
| `Cry` | 6.3 s | `Crying.fbx` | crying, hands to the face *(4 games)* |
| `Scared` | 10.1 s | `Scared.fbx` | crouching low in fear, standing, crouching again (with skin; worked) *(3 games)* |
| `Terrified` | 20.0 s | `abba_terrified.fbx` | cowering low, arms thrown out in fear *(3 games)* |
| `Terrified2` | 20.0 s | `Terrified_2.fbx` | the same movement as `Terrified` (with skin; a duplicate download) *(1 games)* |
| `Injured` | 5.1 s | `Injured_Stumble_Idle.fbx` | hunched over and staggering, hurt *(no game yet)* |
| `InjuredStumble1` | 5.1 s | `Injured_Stumble_Idle_1.fbx` | the same movement as `Injured` (a duplicate download) *(no game yet)* |
| `InjuredStumble2` | 5.1 s | `Injured_Stumble_Idle_2.fbx` | the same movement as `Injured` (a duplicate download) *(no game yet)* |
| `HurtIdle` | 9.3 s | `injured_pack/injured_idle.fbx` | standing hurt, knees bent, swaying (3.5 degree source seam) *(1 games)* |
| `HurtHoldIdle` | 6.0 s | `injured_pack/injured_hurting_idle.fbx` | doubled over, holding the stomach *(no game yet)* |
| `HurtWaveIdle` | 4.9 s | `injured_pack/injured_wave_idle.fbx` | hurt, waving one arm for help (5.4 degree source seam) *(no game yet)* |
| `HurtWalk` | 1.6 s | `injured_pack/injured_walk.fbx` | a hunched, hurt walk *(no game yet)* |
| `HurtTurnL` | 0.9 s | `injured_pack/injured_turn_left.fbx` | hurt, turning left on the spot *(no game yet)* |
| `HurtTurnR` | 0.7 s | `injured_pack/injured_turn_right.fbx` | hurt, turning right on the spot *(no game yet)* |
| `InjuredWalk` | 1.0 s | `Injured_Walking.fbx` | a limping walk, right arm held across the stomach (source loop has a 3 degree seam) *(no game yet)* |
| `Stagger` | 1.2 s | `Jogging_Stumble_1.fbx` | the same movement as `JogStumble` (a duplicate download) *(1 games)* |
| `JogStumble` | 1.2 s | `Jogging_Stumble.fbx` | jogging, tripping and catching the balance (plays once) *(no game yet)* |
| `StumbleBack` | 3.3 s | `Stumble_Backwards.fbx` | stumbling backwards (plays once) *(no game yet)* |
| `Duck2` | 1.5 s | `Ducking_1.fbx` | ducking down, then up (the same as Tivoli `Ducking`) *(1 games)* |
| `Crawl` | 1.8 s | `Crawling.fbx` | crawling on hands and knees *(no game yet)* |
| `ComfortGive` | 8.0 s | `handmade/ComfortGive.fbx` (hand-made, CC0) | an arm round someone standing 0.415 m to the right and 0.205 m in front (same facing): his whole body turns about 30 degrees to them and leans in, the upper arm angles down and back, the elbow bends about 90 degrees behind their back and the forearm lies across their shoulder blades to the hand resting palm down on top of their far shoulder, wrist straight, fingers forward over it; head turned and bowed, slow pats; free arm relaxed *(3 games)* |
| `ComfortTake` | 8.0 s | `handmade/ComfortTake.fbx` (hand-made, CC0) | the one being comforted: upright, head bowed and tipped towards the giver on the left, hands loose in front, once a loop a hand to the eyes, slow breaths *(5 games)* |
| `ComfortHand` | 8.0 s | `handmade/ComfortHand.fbx` (hand-made, CC0) | the simplest option: facing the other person 0.58 m in front, the left hand resting on their right shoulder, two slow pats *(1 games)* |
| `ComfortChild` | 8.0 s | `handmade/ComfortChild.fbx` (hand-made, CC0) | Idle *(2 games)* |

### Seated (need a seat)

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `SitIdle` | 4.3 s | `Sitting_Idle.fbx` | seated, hands together in the lap *(13 games)* |
| `SitIdle2` | 4.2 s | `Seated_Idle.fbx` | seated idle, hands by the seat *(8 games)* |
| `SitIdle3` | 5.9 s | `Sitting_2.fbx` | seated, leaning forward, head bowed over the hands *(1 games)* |
| `SitIdle4` | 4.4 s | `Sitting_3.fbx` | standing, then sitting down (plays once, not a loop) *(no game yet)* |
| `SitIdle5` | 7.0 s | `Sitting.fbx` | seated, leaning forward, hands near the knees *(no game yet)* |
| `SitIdle6` | 1.7 s | `actionforge/sitting_idle_loop.glb` (ActionForge, CC0) | seated, hands on the knees (1.7 s; needs a seat) *(no game yet)* |
| `SitPoseM` | 0.0 s | `Male_Sitting_Pose.fbx` | one still pose: sitting low, knees up, forearms on the knees *(2 games)* |
| `SitPoseF` | 0.0 s | `Female_Sitting_Pose.fbx` | one still pose: sitting on a seat, hands on the knees *(1 games)* |
| `SitTalk` | 44.1 s | `Sitting_Talking.fbx` | seated, talking with the hands *(13 games)* |
| `SitTalk2` | 2.9 s | `actionforge/sitting_talking_loop.glb` (ActionForge, CC0) | seated, talking with the hands (2.9 s; needs a seat) *(no game yet)* |
| `TalkM3` | 5.0 s | `Talking_M3.fbx` | talking while seated (needs a seat; name does not start with Sit) *(1 games)* |
| `AskQuestion` | 5.8 s | `Asking_Question.fbx` | seated, raising a hand to ask (needs a seat; name does not start with Sit) *(1 games)* |
| `SitDisbelief` | 4.6 s | `Sitting_Disbelief.fbx` | seated, bent forward, head in the hands *(3 games)* |
| `SitDrink` | 15.2 s | `Sitting_Drinking.fbx` | seated, drinking from a cup (needs the cup) *(no game yet)* |
| `SitScared` | 9.0 s | `handmade/SitScared.fbx` (hand-made, CC0) | seated, tense: hunched, gripping the seat beside the thighs, looking up and round, two small flinches *(3 games)* |
| `SitComfortGive` | 8.0 s | `handmade/SitComfortGive.fbx` (hand-made, CC0) | the comforter of the seated comfort pair (see ComfortGive) *(no game yet)* |
| `SitComfortTake` | 8.0 s | `handmade/SitComfortTake.fbx` (hand-made, CC0) | the one comforted in the seated comfort pair *(no game yet)* |
| `SitSwitches` | 5.0 s | `Pilot_Flips_Switches.fbx` | seated, reaching up to flip switches (a pilot at the controls) *(1 games)* |
| `Write` | 5.0 s | `abba_sitting_Writing.fbx` | seated, writing at a desk (needs a seat and a desk; name does not start with Sit) *(3 games)* |
| `PlayPiano` | 22.8 s | `Piano_Playing.fbx` | seated, playing a piano (needs a seat; name does not start with Sit) *(1 games)* |
| `Pray4` | 1.2 s | `Praying_4.fbx` | hands together, knees bent as if seated, looping (fits a seated hymn on a seat) *(no game yet)* |
| `SitDown` | 1.3 s | `actionforge/sitting_enter.glb` (ActionForge, CC0) | standing, then sitting down (plays once; needs a seat) *(no game yet)* |
| `SitStandUp` | 1.0 s | `actionforge/sitting_exit.glb` (ActionForge, CC0) | seated, then standing up (plays once; needs a seat) *(no game yet)* |

### Kneeling and praying

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Pray` | 6.9 s | `abba_finishedPraying.fbx` | hands to the face, then down to one knee to pray, then up again (plays once) *(3 games)* |
| `Pray2` | 6.9 s | `Praying_2.fbx` | the same movement as `Pray` (kneel, pray, stand up; a duplicate download) *(1 games)* |
| `Pray3` | 1.9 s | `Praying_3.fbx` | kneeling, hands together, looping *(no game yet)* |
| `Kneel` | 4.7 s | `Kneeling.fbx` | kneeling on one knee, idle *(5 games)* |
| `Kneel2` | 4.7 s | `Kneeling_2.fbx` | the same movement as `Kneel` (a duplicate download) *(no game yet)* |
| `KneelDown` | 2.8 s | `Kneeling_Down.fbx` | going down from standing to one knee (plays once) *(no game yet)* |
| `FixKneel` | 5.2 s | `actionforge/fixing_kneeling.glb` (ActionForge, CC0) | kneeling, working at something low (5.2 s) *(no game yet)* |

### Work and actions

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `PickUp` | 9.6 s | `Picking_Up.fbx` | bending to pick something up from the ground, then standing *(14 games)* |
| `PickUpTable` | 0.8 s | `actionforge/pickup_table.glb` (ActionForge, CC0) | taking something from a table (0.8 s) *(no game yet)* |
| `OpenChest` | 1.4 s | `actionforge/chest_open.glb` (ActionForge, CC0) | bending to open a chest (1.4 s) *(no game yet)* |
| `Eat` | 1.3 s | `actionforge/consume.glb` (ActionForge, CC0) | eating or drinking from the hand (1.3 s) *(no game yet)* |
| `Drink` | 8.9 s | `Drinking.fbx` | standing, drinking from a cup (needs the cup) *(2 games)* |
| `PullRope` | 14.7 s | `Pulling_A_Rope.fbx` | hauling on a rope hand over hand, feet wide *(1 games)* |
| `PullStop` | 1.3 s | `Pull_Heavy_Object_Stop.fbx` | stopping after pulling something heavy (plays once) *(1 games)* |
| `Harvest` | 2.5 s | `actionforge/farm_harvest.glb` (ActionForge, CC0) | bending to pick crops (2.5 s) *(no game yet)* |
| `PlantSeed` | 2.8 s | `actionforge/farm_plantseed.glb` (ActionForge, CC0) | bending to plant seeds (2.8 s) *(no game yet)* |
| `WaterPlants` | 3.8 s | `actionforge/farm_watering.glb` (ActionForge, CC0) | watering plants (3.8 s; needs a can) *(no game yet)* |
| `ChopWood` | 1.0 s | `actionforge/treechopping_loop.glb` (ActionForge, CC0) | swinging an axe (1.0 s; needs the axe) *(no game yet)* |
| `Push` | 2.7 s | `actionforge/push_loop.glb` (ActionForge, CC0) | pushing something heavy, walking forward (2.7 s; moves) *(no game yet)* |
| `PlayGuitar` | 6.2 s | `Guitar_Playing.fbx` | standing, strumming a guitar *(1 games)* |
| `PlayGuitar2` | 4.8 s | `Guitar_Playing_1.fbx` | standing, playing a guitar, calmer *(1 games)* |

### Walking, running, turning, swimming

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Walk` | 1.0 s | `abba_Walking.fbx` | the plain walk *(16 games)* |
| `WalkM2` | 2.9 s | `Walking_M.fbx` | **Retired** (6 December 2026: its high, bent arms made empty-handed walkers look as if they carried a load). `engine/anim.js` `RETIRED` plays `WalkM` in its place in every game. |
| `StartWalk` | 2.9 s | `abba_Start_Walking.fbx` | from standing into a walk (plays once) *(no game yet)* |
| `StopWalk` | 3.0 s | `abba_Stop_Walking.fbx` | walking, then stopping (plays once) *(no game yet)* |
| `StopWalkM` | 3.0 s | `Stop_Walking.fbx` | the same movement as `StopWalk` (a duplicate download) *(no game yet)* |
| `StopWalkM2` | 4.9 s | `Walk_To_Stop_M.fbx` | a man walking, then stopping (plays once) *(no game yet)* |
| `Run` | 1.1 s | `abba_running.fbx` | running *(13 games)* |
| `RunM2` | 1.3 s | `Running_M.fbx` | a man's run (not In Place) *(1 games)* |
| `RunSprint` | 0.8 s | `Running.fbx` (Mixamo, sent by the owner 9 December 2026) | a sprint: knee drive, arms bent and pumping, a slight forward lean; the library `Run` holds both arms straight out in front, which looked wrong on Helsinki's runners *(1 game)* |
| `InjuredRun` | 0.7 s | `Injured_Run.fbx` (Mixamo, sent by the owner 11 December 2026) | a hurt run, leaning and clutching the leg; in the library, not yet used by a game *(0 games)* |
| `InjuredJog` | 3.7 s | `Injured_Jog.fbx` (Mixamo, sent by the owner 11 December 2026) | a hurt jog, a hand pressed to the thigh; Helsinki's Wint after his muscle pull *(1 game)* |
| `InjuredLimp` | 1.7 s | `Injured_Walk.fbx` (Mixamo, sent by the owner 11 December 2026) | a limp, hunched with one arm out; in the library, not yet used by a game *(0 games)* |
| `StartSprint` | 0.8 s | `Idle_To_Sprint.fbx` | from standing into a sprint (plays once) *(no game yet)* |
| `SadWalk` | 1.5 s | `Sad_Walk.fbx` | walking slowly, head and shoulders down *(1 games)* |
| `Carry` | 2.9 s | `Walking_carrying.fbx` | walking with a box held in front in both hands *(10 games)* |
| `CarryBagWalk` | 1.3 s | `Walking_With_Shopping_Bag.fbx` | walking with a bag held low in the right hand (the game adds the bag) *(2 games)* |
| `CarryHeadWalk` | 1.1 s | `handmade/CarryHeadWalk.fbx` (hand-made, CC0) | walking with a load on the head, right hand steadying it at the top rim; shorter, flatter steps, head and shoulders level *(4 games)* |
| `CarryHeadWalk2` | 1.1 s | `handmade/CarryHeadWalk2.fbx` (hand-made, CC0) | walking with a load on the head, both hands on it (a heavy load) *(no game yet)* |
| `HoldWalk` | 1.4 s | `Holding_Walk.fbx` | walking with both hands holding something in front (6 degree source seam) *(no game yet)* |
| `WalkFormal` | 1.3 s | `actionforge/walk_formal_loop.glb` (ActionForge, CC0) | an upright, formal walk (1.3 s) *(no game yet)* |
| `WalkCarry2` | 2.0 s | `actionforge/walk_carry_loop.glb` (ActionForge, CC0) | walking with a load held in front (2.0 s) *(no game yet)* |
| `WalkTurn180` | 1.0 s | `Walking_Turn_180.fbx` | walking, then turning round to walk back *(no game yet)* |
| `WalkTurn180b` | 1.0 s | `Walking_Turn_180_1.fbx` | the same movement as `WalkTurn180` (a duplicate download) *(no game yet)* |
| `TurnR` | 0.9 s | `Right_Turn.fbx` | turning right on the spot (plays once) *(1 games)* |
| `TurnL` | 0.9 s | `Left_Turn.fbx` | turning left on the spot (plays once) *(1 games)* |
| `TurnRW` | 1.2 s | `Right_Turn_woman.fbx` | a woman turning right on the spot (plays once) *(1 games)* |
| `TurnLW` | 1.2 s | `Left_Turn_woman.fbx` | a woman turning left on the spot (plays once) *(1 games)* |
| `CarryTurn` | 3.9 s | `Carrying_Turn.fbx` | turning on the spot with a box held in front *(no game yet)* |
| `BoxTurn` | 1.2 s | `Box_Turn.fbx` | turning on the spot in a boxing guard *(no game yet)* |
| `Tread` | 3.0 s | `Treading_Water.fbx` | treading water *(1 games)* |
| `Swim` | 1.3 s | `actionforge/swim_fwd_loop.glb` (ActionForge, CC0) | swimming forward, body flat (1.3 s) *(no game yet)* |
| `SwimIdle` | 3.3 s | `actionforge/swim_idle_loop.glb` (ActionForge, CC0) | treading water, arms out (3.3 s) *(no game yet)* |

### Fighting and weapons (check rule 4 and each game doc before use)

| Clip | Length | Source file | What it shows (and how many games ship it) |
|---|---|---|---|
| `Block` | 3.4 s | `Body_Block.fbx` | a boxer's block, arms up over the head *(1 games)* |
| `Punch` | 1.3 s | `Punching.fbx` | a punch *(no game yet)* |
| `Sword1` | 8.2 s | `Sword_Fight_One.fbx` | sword fighting, a run of moves *(1 games)* |
| `Sword2` | 8.2 s | `Sword_Fight_One_1.fbx` | the same movement as Sword1 (a duplicate download) *(1 games)* |
| `SlashIn` | 2.2 s | `Stable_Sword_Inward_Slash.fbx` | a sword slash across the body *(no game yet)* |
| `SlashOut` | 2.0 s | `Stable_Sword_Outward_Slash.fbx` | a sword slash outwards *(no game yet)* |
| `Sheathe` | 1.7 s | `Sheathing_Sword.fbx` | putting a sword away at the hip (plays once) *(1 games)* |
| `Draw` | 1.5 s | `Withdrawing_Sword.fbx` | drawing a sword from the hip (plays once) *(no game yet)* |
| `RifleWalk` | 1.1 s | `Walk_With_Rifle.fbx` | walking, hands placed for a rifle held low *(1 games)* |
| `RifleWalk2` | 1.4 s | `Walk_With_Rifle_1.fbx` | a quicker walk, rifle held up *(no game yet)* |
| `RifleCrouchWalk` | 2.0 s | `Rifle_Crouch_Walk.fbx` | a crouched walk with a rifle *(no game yet)* |
| `RifleWalkStop` | 3.6 s | `Rifle_Walk_To_Stop.fbx` | walking with a rifle, then stopping (plays once) *(no game yet)* |
