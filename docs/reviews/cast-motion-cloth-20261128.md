# Clothing faults found during the cast-motion work (28 November 2026)

The speech work (`docs/CAST_MOTION.md`) gives people clips they did not play in dialogue before. The owner asked for the speech side first and a written list of the clothing faults, to fix later in one builder pass (owner, 28 November 2026). This is that list. Each was found with `node tools/review/full-check.mjs` (rule 15) or by eye in the game.

## 1. Seen by eye, not yet fixed

| Person | Game | What is wrong | Since |
|---|---|---|---|
| Symon Benning | Port Royal | In `SitDisbelief` (his main pose after the earthquake: hunched, head in hands) the back of his sleeveless coat stays as one rounded shell instead of following his back, and breeches show along the coat's front edge across his lap (`Breeches shows through Coat` 166 points, mostly behind the apron). | before this work (the committed body had it too) |
| Abba | Port Royal | Seated (the boat): `SkirtSeat shows through ApronSeat`, 12 points, up to 5.3 mm. More lift (`apronseatlift`) made it worse; needs another approach. | before this work |
| The interpreter (`xa_interp`) | Xaymaca | Skin shows through the shirt at the shoulder (12 to 19 mm), worse on `Sad1` and `Sad2`. Looked at close up on 29 November 2026: the points are in the armpit, hidden under the arm, and the shirt reads whole from every side; `sleevebind` was tried and changed nothing, so it was left out. Not visible: no fix needed now. | before this work (on `Idle` and `Talk1`) |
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
- **The coat collar fault (`Body shows through CoatNeck`, 3 to 7 mm) is the common one**: Constable Hart, the gunner, Daniel Mendes, Henry Morgan, Diego Mendez. **Fixed for the four Port Royal coats on 29 November 2026**: their recipes now use the builder's existing `necktuck` (the skin under a coat's neck facing and the cravat is set deeper and bound to that piece), and the bodies were rebuilt. Full check of all four (rule 15) in Idle, Walk, Talk1, Agree, Argue, NervousLook, Nod, Shrug and ShakeNo2, every cell looked at, phone copies included: no skin through the coat's neck any more (it was 27 to 63 points); what remains are single points of cloth on cloth under 1.5 mm at the collar, and the old single points at the coat hem (breeches, 14 to 17 mm) and the shirt cuff past the coat cuff, none visible. Diego Mendez (Xaymaca) already had `necktuck` and `neckmask` and keeps 2.7 mm at one point.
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

## 4. The mood clips added on 29 November 2026 (full check of every body)

Every body in the nine games with talk (and Morant Bay, whose NervousLook changed) was run through `full-check.mjs` in the clips its game gained: ShakeNo, NervousLook, Nod, Point, Speech. Each fault was compared with the same person's Idle and Walk, and the new ones were looked at close up.

**Fixed in the engine** (`engine/anim.js`):
- ShakeNo leaned 11 cm forward on bent knees: it now has the standing fix (`STANDING`).
- ShakeNo and NervousLook tipped the head down 15 and 22 degrees, so the jaw went into shirt collars (Garvey 1914 and 1916, the 1919 engineer, the Kingston critic: 11 to 28 mm). `CHIN_UP` keeps 40% of the forward tip only, so the shake and the look round stay whole.
- ShakeNo's shoulder shrug pushed the throat and shoulder blades through shirts (the 2020 student, 15 mm): it keeps a third of the shrug (`BOW`).

**Looked at, nothing to see** (the check reports points, the picture is right):
- The suited men's collars in both clips (Garvey, the delegate, Kendal's and Eventide's man in a suit, Morant Bay's Gordon and deacon): one to three points under the collar edge, up to 24 mm deep at a single point; close up the collar lies flat and no skin shows.
- Port Royal's long coats in ShakeNo (the constable, Galdy, Morgan, Mendes, the gunner, the soldier, Heath; Nanny Town's militia and redcoat): 22 to 30 mm of "shirt through coat" at the inner wrist, which is the pale shirt cuff showing past the coat cuff with the hands held in front, as it should.
- Caps in ShakeNo (Port Royal's sailor and buccaneer, Nanny Town's Maroon man): one to three points of hair at the back edge of the cap, where hair already shows below the rim.

**Still to look at by eye** (reported, not yet seen close up): the 1920 delegate's shoulder in Bog Walk's NervousLook (1 mm); Melissa's woman of 1988 in NervousLook (27 mm, one to three points at the neckline) and woman of 2025; Port Royal's Abba in ShakeNo (shirt through waistcoat, 22 mm) and Kofi (24 mm); Kendal's and Melissa's elder in ShakeNo (13 mm); the Tivoli soldier's belt straps in NervousLook (6 mm).

**ShakeNo's stance**: everyone stands upright, but with the feet a little wide. Worth a look from the owner.

Section 3 above (the clips the seven games could already reach before 29 November) still needs its full check.

## 5. Varied idles and story actions (29 November 2026)

Every body in the 13 games with background life was run through `full-check.mjs` in `HeadTurn` and `HappyIdle2` (the clips `widenIdles` now gives people who had only the plain idle; the plain idle is on every sheet). Both clips were already played in these games before, so most reports predate the change.
- **Looked at, nothing to see**: the head-turn reports on shirt collars (the Selassie boy and Levi, Kendal's small girl, the Tivoli youth, the elders in Eventide, Kendal and Tivoli, Hutchinson's Hector): one to three points on bare neck above a collar that lies right, up to 29 mm at a single point. The militia's and redcoat's "shirt through coat" (29 mm) is the shirt cuff past the coat cuff, as in section 4.
- **Still to look at by eye**: the Air Jamaica crew member `aj_dee04` (necklace chain through the collar in HeadTurn, 19 mm), the Emperor's tie and regalia in HeadTurn (14 mm), the Shark Papers judge's coat lining (25 mm), Windrush's lapels in HappyIdle2 (4 to 13 mm), and Nanny Town's Maroon man in HappyIdle2 (25 mm).

Story actions, each body checked in its new clip: Kendal's Gran (`woman_elder`) in `ListenMusic`: no faults, upright, swaying. Rose Hall's Miss Bryan (`rh_guide`) in `LanternIdle`: upright after the standing fix, the right (lantern) arm lifted, no new faults. Nanny Town's Auntie Mimba (`maroon_elder_woman`) in `PickUp`: her skirt shows through the belt at the hip, up to 21 mm at about 10 points; `PlantSeed` was worse (a deep lunge, 30 mm, the skirt bunched) and was left out. The Air Jamaica crew's `Wave` is a clip they already played.

## 6. The owner's Mixamo clips in dialogue, idles and scenes (29 November 2026, PR 202)

Every body in all 16 games was run through `full-check.mjs` in the clips its game gained: `NodYes2`, `ShakeNo2`, `ShakeThink`, `AngryGesture`, `HappyHands`, `LookAway`, `ReliefSigh` in the nine games with talk, and `WeightShift` in the 13 with background life. Each fault was compared with the same person's Idle and Walk.
- **Looked at close up, nothing to see**: Nanny Town's Maroon man and scout, the Tivoli civilian, the Selassie boy, Xaymaca's girl (one to five points where a bare arm leaves a short sleeve, at the top edge of her band under the arm, or in an armpit crease; up to 29 mm at a single point; the clothes read whole from every side); the Air Jamaica first officer in `WeightShift` (four points under the jacket's hem at the back) and the man in a waistcoat in Kendal, Eventide and Melissa (one point on the shirt beside the waistcoat's edge).
- **Reported, the same kind, not looked at one by one**: the other single-point reports of 20 mm or less on shirts at the neck or sleeve (the 2020 student in `ShakeNo2`, Kendal's and Eventide's man in a suit, Hutchinson's Cudjoe, Hector and the man in `WeightShift`, Windrush's boy of 1962 and elder of 2018, Xaymaca's two women's bands, the Shark Papers judge's coat lining, the Emperor's shoulder strap, the Air Jamaica crew member's necklace chain, the redcoat's collar).
- **Scene clips, every pose looked at**: Garvey 1914 in `Handshake` (he steps forward and holds out his right hand; 10 to 21 points of 2 to 3 mm at the lapel by the neck, small); Nanny Town's Auntie Mimba (`maroon_elder_woman`: no faults) and the Maroon woman, girl, child, man, elder, boy and scout in `DigPlant` (on hands and knees, the kneeling skirt wraps the legs; one to three hidden points on three of them); Morant Bay's Mama and the woman of the yam field in `DigPlant` (skirt and apron wrap the legs; 1 to 3 mm of skirt at the apron's edge); Windrush's Samuel in `FixKneel` (a few belt and shoe points, not visible).
- A first pass of the `Handshake` and `DigPlant` checks showed people standing still: those games had not been rebuilt after the clips were added to their lists, so the sheet fell back to the idle. They were rebuilt and checked again; the results above are from the second pass. Five Port Royal bodies (Abba, Benning, Heath, Kofi, Sam) were also checked again after a trial rebuild of them was put back: only faults already on this list.
