# Clothing faults found during the cast-motion work (28 November 2026)

The speech work (`docs/CAST_MOTION.md`) gives people clips they did not play in dialogue before. The owner asked for the speech side first and a written list of the clothing faults, to fix later in one builder pass (owner, 28 November 2026). This is that list. Each was found with `node tools/review/full-check.mjs` (rule 15) or by eye in the game.

## 1. Seen by eye, not yet fixed

| Person | Game | What is wrong | Since |
|---|---|---|---|
| Symon Benning | Port Royal | In `SitDisbelief` (his main pose after the earthquake: hunched, head in hands) the back of his sleeveless coat stays as one rounded shell instead of following his back, and breeches show along the coat's front edge across his lap (`Breeches shows through Coat` 166 points, mostly behind the apron). | before this work (the committed body had it too) |
| Abba | Port Royal | Seated (the boat): `SkirtSeat shows through ApronSeat`, 12 points, up to 5.3 mm. More lift (`apronseatlift`) made it worse; needs another approach. | before this work |
| The interpreter (`xa_interp`) | Xaymaca | Skin shows through the shirt at the shoulder (12 to 19 mm), worse on `Sad1` and `Sad2`. | before this work (on `Idle` and `Talk1`) |
| Diego Mendez (`xa_mendez`) | Xaymaca | 2.7 mm of neck through the coat collar in every pose. | before this work |
| Constable (`mb_constable`) | Morant Bay | Cloth points on the trousers of the phone and crowd copies in `Idle` and `Walk`. | before this work |

## 2. New clips on Xaymaca and Port Royal speakers (full check, 28 November 2026)

Clips checked: Xaymaca `NervousLook`, `Argue`; Port Royal `NervousLook`, `Nod`, `Shrug`, `Agree`, `Speech`, `Argue`. Worst count of points and depth over the clips listed. Bodies with nothing listed were clean on these clips.

| Body | Fault | Clips | Points | Worst mm |
|---|---|---|---|---|
| benning | Breeches shows through Coat | Shrug | 12 | 17.6 |
| benning | Shirt shows through Coat | Agree, NervousLook, Nod, Shrug | 387 | 22.6 |
| buc1 | Body shows through Shirt | Nod | 1 | 21.3 |
| constable | Body shows through CoatNeck | Agree, Argue, NervousLook, Nod, Shrug, Speech | 63 | 6.3 |
| constable | Breeches shows through Coat | Shrug | 2 | 14.2 |
| constable | Collar shows through CoatNeck | Argue, Nod | 1 | 1.1 |
| constable | CollarYoke shows through CoatNeck | NervousLook | 1 | 0.6 |
| constable | Shirt shows through Coat | Nod | 1 | 27.0 |
| gunner | Body shows through CoatNeck | Agree, Argue, NervousLook, Nod, Shrug | 31 | 6.7 |
| gunner | Body shows through Shoes | Agree, Argue, NervousLook, Nod, Shrug, Speech | 2 | 1.1 |
| gunner | Breeches shows through Coat | Agree, Argue, Shrug | 3 | 17.1 |
| gunner | CollarYoke shows through CoatNeck | NervousLook | 1 | 2.9 |
| kofi | Body shows through Shirt | Nod | 3 | 22.5 |
| mendes | Body shows through CoatNeck | Agree, Argue, NervousLook, Nod, Shrug | 27 | 4.8 |
| mendes | Collar shows through CoatNeck | Argue, Nod | 1 | 0.9 |
| mendes | CollarYoke shows through CoatNeck | Argue, NervousLook, Speech | 2 | 14.7 |
| morgan | Body shows through CoatNeck | Agree, Argue, NervousLook, Nod, Shrug | 35 | 6.4 |
| morgan | Breeches shows through Coat | Shrug | 1 | 15.3 |
| morgan | CollarYoke shows through CoatNeck | NervousLook | 1 | 2.8 |
| sailor | Hair shows through Cap | Speech | 1 | 12.0 |
| turtler | Body shows through Shirt | NervousLook | 2 | 2.1 |
| xa_gran | Body shows through Band | Argue | 5 | 4.9 |
| xa_mendez | Body shows through CoatNeck | Argue, NervousLook | 5 | 2.7 |
| xa_mendez | Breeches shows through Coat | Argue | 3 | 17.1 |

Notes:
- **The coat collar fault (`Body shows through CoatNeck`, 3 to 7 mm) is the common one**: Constable Hart, the gunner, Daniel Mendes, Henry Morgan, Diego Mendez. One builder change to how a coat's neck sits off the skin should fix them all; then rebuild those bodies and check each (rule 15).
- **Benning**: his shirt shows through his sleeveless coat at the shoulders on `Talk1` already (124 points); `Shrug` and `NervousLook` make it worse. He has no afraid lines, so in dialogue he only reaches `Shrug` (as a reaction to the player's questions) and `Nod`/`Agree`.
- The single points (Kofi and buc1 on `Nod`, Gran's band on `Argue`, the sailor's cap on `Speech`) are small; look at them in the same pass.

## 3. Still to check: the seven games moved to the dialogue model

Their talking people can now play these clips in dialogue (shipped by the game, picked by mood); none has had the full check with them yet:

| Game | Clips now reachable in dialogue (beyond Talk1-3, TalkM1-2, SitTalk) |
|---|---|
| Bog Walk | HeadTurn, Laugh, Clap, Greet, Wave, Thankful, Sad1, Sad2, Cheer, Point |
| Eventide | Nod, HeadTurn, Greet, Thankful, Sad1, Sad2 |
| Marcus Garvey | Nod, HeadTurn, Laugh, Clap, Greet, WaveSlow, Thankful, Speech, Point, ReachOut |
| Kendal 1957 | Nod, TalkM3, HeadTurn, Laugh, Clap, Greet, Wave, WaveSlow, Thankful, Yell, Sad1, Sad2, Cry, SitDisbelief, SitScared, Cheer, Point |
| Hurricane Melissa | HeadTurn, Laugh, Clap, Greet, Wave, Thankful, Sad1, Sad2, Cry, SitScared, Cheer, Point |
| Nanny Town | Nod, HeadTurn, Laugh, Clap, Greet, Wave, Thankful, Sad1, Sad2, Cheer, Point |
| Tivoli | Nod, Agree, HeadTurn, Laugh, HappyIdle, Clap, Greet, Thankful, Sad1, Sad2, SitDisbelief, Cheer, Point |

How: `node tools/review/full-check.mjs <game> <body ids> anims=<those clips>` for every body that talks in that game, then look at every cell (rule 15).
