# The Golden Table: people (bodies and clothes)

Status, 8 December 2026. Owner's rule for this game (8 December 2026): "if you can borrow other bodies from the time period, no need to create new ones. Whatever assets we can re-use, let's do so." So 19 of the 20 people are existing packed bodies copied from other games under the **same file names and ids** (nothing renamed). One body is new: `gt_maid`, built from `tools/golden-table/people/gt_maid.json`.

Everything below was looked at (rule 15) with `node tools/review/full-check.mjs golden-table <id> anims=...`: every listed pose from the front, three-quarter, side and back, the clothes close up (torso, standing and mid-stride), the neck from four sides, and the phone, light and crowd copies, standing and walking. The bodies were chosen by first looking at every candidate body of the matching period in Rose Hall, Windrush, Melissa, Air Jamaica, Tivoli, Xaymaca, The Shark Papers, The Mad Master (Hutchinson) and Tacky's War.

## Cast table

"Story" means the player talks to the person (a `_focus` copy exists where the source game made one; where it does not, use the full body). "Crowd" means background.

| Role | Body id | Source game | Period of the clothes | Copies in `site/models/` | Story or crowd |
|---|---|---|---|---|---|
| Mass Clarence, old fisherman | `elderman2025` | Melissa (also Independence) | 2025 | full, `_lo` | story |
| Mass Rupert, farmer | `aj_clarke04` | Air Jamaica | 2004 | full, `_focus`, `_phone`, `_crowd` | story |
| Miss Pearl | `elderwoman2025` | Melissa | 2025 | full, `_lo` | story |
| Kemoy, boy 12 | `student2020` | Melissa / Kendal (built for Garvey) | 2020 | full, `_lo` | story |
| Miss Hyacinth, librarian (an older woman, owner, 9 December 2026) | `wr_iris79` | Windrush | 2018 | full, `_focus`, `_phone`, `_crowd` | story |
| Washer woman | `aj_dee04` | Air Jamaica | 2004 | full, `_focus`, `_phone`, `_crowd` | crowd |
| Farmhand | `man2025` | Melissa | 2025 | full, `_lo` | crowd |
| Girl about 8 | `girl_small` | Kendal (also Melissa, Independence) | 1950 dress | full, `_lo` | crowd |
| Library patron 1, teenage girl | `rh_cousin` | Rose Hall | 2018 | full, `_focus`, `_phone`, `_crowd` | crowd (recolour for a school uniform) |
| Library patron 2, man about 50 | `aj_guest94c` | Air Jamaica | 1994 | full, `_focus`, `_phone`, `_crowd` | crowd |
| Spanish leader | `xa_mendez` | Xaymaca | about 1500 | full, `_focus`, `_phone`, `_crowd` | story |
| Spanish worker (the ghost) | `xa_sailor` | Xaymaca | about 1500 | full, `_phone`, `_crowd` | story (use the full body) |
| Spanish labourer 1 | `xa_sailor_c` | Xaymaca | about 1500 | full, `_phone`, `_crowd` | crowd |
| Spanish labourer 2 | `xa_sailor2` | Xaymaca | about 1500 | full, `_phone`, `_crowd` | crowd |
| The planter | `sp_briggs` | The Shark Papers | 1799 | full, `_phone`, `_crowd` | story (use the full body) |
| The ox-man | `sp_cato` | The Shark Papers | 1799 | full, `_focus`, `_phone`, `_crowd` | story |
| Diver 1 | `sp_docker` | The Shark Papers | 1799 | full, `_phone`, `_crowd` | crowd |
| Diver 2 | `sp_docker2` | The Shark Papers | 1799 | full, `_phone`, `_crowd` | crowd |
| Diver 3 | `sp_ben` | The Shark Papers | 1799 | full, `_focus`, `_phone`, `_crowd` | crowd |
| The river maid, far off | `gt_maid` (new) | this game | present, a plain shift | raw, `_phone`, `_crowd` | crowd, far off only |

Triangle counts: each file keeps the budget its source game packed it to (full bodies about 30,000 to 33,000, `_focus` about 30,000, `_phone` about 3,200, `_crowd` about 6,200, Melissa `_lo` about 7,000 to 10,000). The new `gt_maid` is 58,336 built, `_crowd` 16,802 triangles (build log: `build/gt-maid.log`).

## Why these bodies, and what they are not

The owner's rule 3 (clothes modelled on sources for that very thing) and the reuse rule pull against each other where no body of the period matches every detail. Each gap is listed here so the lead and the owner can decide.

**Present day (2018 to 2026).** There is no 12-year-old in 2026 clothes except Garvey's `student2020` (a boy of about 13 in a teal shirt, jeans and white trainers: the best match for Kemoy). The old fisherman is the Melissa elder with a straw hat; the farm man is a young man; the librarian is Rose Hall's archivist (a blouse and long skirt, hair cut short).

**Spanish tale.** The record is the Xaymaca bodies: Diego Mendez's dark knee-length *sayo* (the 1690 coat standing in, "a general picture", per `docs/games/xaymaca.md`) and sailors in a linen shirt, loose slops, bare feet and the red wool *bonete* cap. Xaymaca checked these by eye against pictures of dress of about 1500 and says so; I did not read further primary sources for this game (web searches for early 16th century Spanish colonial dress returned only general archaeology, not garment detail). They are plain working colonists, no armour, nothing in the hands.

**Estate tale, about 1800.** The Shark Papers bodies (1799) are the nearest period match: Briggs is a white gentleman in a brown coat, waistcoat-less, neckcloth, stockings, buckled shoes and a black round hat; Cato and the dockers are enslaved working men in a coarse linen shirt and short, loose trousers or knee breeches, bare feet. A search for Caribbean enslaved men's clothing (a University of Kansas thesis with Jamaican issue tables of 1793 and 1798 to 1799; a FutureLearn course note that men were issued shirts and trousers; osnaburg as the staple cloth) fits the plain, pale, coarse look. I did not read Lewis's journal or Belisario's 1837 plates for this task. No scars, chains or marks appear on any of them, and none carries a prop.

## Anims to wire in `cast.js`

Clip names are the ones in `games/golden-table/anim-clips.json`. Men use `IdleM` and `TalkM1/TalkM2`, women `Idle` and `Talk1..3`. Clips marked "looked at" were rendered in the sheets; any other clip is untested on that body.

| Id | `anims` (looked at) | Notes |
|---|---|---|
| `elderman2025` | `OldIdle:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4`, `FishIdle:0.4` | `FishIdle` reads well. Straw hat sits low on the brow. |
| `aj_clarke04` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4` | No hat, no cap. |
| `elderwoman2025` | `Idle:0.4`, `Walk:0.2`, `Walk:0.6`, `Talk1:0.4`, `SitIdle:0.4` | Hats: `Hat` (straw), `Wrap` (head wrap, red). Hide the straw hat to show the wrap and recolour `Wrap` to a plain colour. |
| `student2020` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4` | Built with `upscale` 1.18: scale 1/1.18 in the game as Garvey, Kendal and Melissa do. |
| `wr_iris79` | `OldIdle`, `Talk1`, `HeadTurn`, `Nod` (the clips she plays), plus the tool's `Idle:0.4` and `Walk:0.2` | Standing behind her counter, all clean. |
| `aj_dee04` | `Idle:0.4`, `Walk:0.2`, `Walk:0.6`, `PickUp:0.4`, `WipeSweat:0.4` | Clean when bending, so use `PickUp` and `WipeSweat` for washing. |
| `man2025` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4`, `PullRope:0.4` | Avoid `PickUp`: the untucked T-shirt hem tears when he bends (see faults). Hats: `Cap` (baseball) and `Hat` (straw): show one, hide the other. |
| `girl_small` | `Idle:0.4`, `Walk:0.2`, `Walk:0.6` | `upscale` 1.5: scale 1/1.5. |
| `rh_cousin` | `Idle:0.4`, `Walk:0.2`, `Walk:0.6` | `upscale` 1.26. Recolour for the school uniform: `Shirt` and `Collar` white (about `[240,238,232]`), `Skirt` plain navy (about `[44,58,104]`). She is a girl of about 12, the oldest child body in the library. |
| `aj_guest94c` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `PickUp:0.4` | |
| `xa_mendez` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4`, `SitIdle:0.4` | Bareheaded. Seated, the skirt balloons (see faults): prefer standing. |
| `xa_sailor`, `xa_sailor_c`, `xa_sailor2` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4` (`xa_sailor` only; the others IdleM and Walk) | Barefoot, red cap. |
| `sp_briggs` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `TalkM1:0.4` | |
| `sp_cato` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `Carry:0.4`, `TalkM1:0.4`, `PullRope:0.4` | `PullRope` looks right for the team of oxen and the chain. |
| `sp_docker`, `sp_docker2`, `sp_ben` | `IdleM:0.4`, `Walk:0.2`, `Walk:0.6`, `PullRope:0.4` | `sp_docker2` and `sp_ben` carry a hat (material `Hat`): hide it for divers. |
| `gt_maid` | `Idle:0.4`, `Walk:0.2` | Far off, waist deep: only the upper body shows. |

## Skin (rule 9)

Black Jamaican bodies keep the skin of their source recipe, all inside `[134, 90, 64]` to `[156, 108, 80]`: `elderman2025` and `elderwoman2025` `[140,96,70]`, `man2025` `[150,102,74]`, `student2020` `[152,104,76]`, `rh_archivist` `[150,104,76]`, `rh_cousin` `[152,104,76]`, `girl_small` `[150,102,74]`, `aj_clarke04` `[146,99,72]`, `aj_guest94c` `[148,100,72]`, `aj_dee04` `[151,104,76]`, `sp_cato` `[146,98,72]`, `sp_docker` `[140,94,68]`, `sp_docker2` `[154,106,78]`, `sp_ben` `[152,104,76]`, `gt_maid` `[146,100,72]`. The Spaniards and the planter are European: `xa_mendez` and the two sailors `[200,156,124]`, `sp_briggs` `[210,164,134]`. Each game multiplies only the `Skin` material by its skin factor (Kendal 1.55): the sheets use 1.55 and every face reads as a warm brown, none near black, none pale.

## The new body: `gt_maid`

`tools/golden-table/people/gt_maid.json`, built with `BPY_PYTHON=/tmp/venv/bin/python3 MAKEHUMAN=/tmp/mh/makehuman node tools/golden-table/build-people.mjs gt_maid` (crowd body: raw, `_phone` and `_crowd` copies only). A young woman in a pale short-sleeved shift to the ankle, bare feet, long straight dark hair (`"hair": "straight"`, `hairfall`, `hairlen` 1.0). Why it was built: the only existing long-haired women are Xaymaca's Taino women, in a chest band and a wrap skirt, which would make the river spirit read as a Taino woman. A first build with `hairlen` 1.6 and sleeve 0.1 tore at the armhole and left ragged hair tips over the shoulders; that build was discarded. The recipe now in the repo (`sleeve` 0.3, `hairlen` 1.0) was looked at in Idle and Walk, from four sides, torso and neck, and the phone and crowd copies.

## Faults still visible (every one named, with the pose and size)

Cloth-check numbers are the engine's `auditCloth` figures in the sheets (a "point" is a spot where one layer shows through another).

- `elderman2025`: the straw hat's brim sits low and hides the eyebrows from the front, in every pose. A 2 to 3 mm skin slit shows at the top of the polo placket at the throat; the collar edge at the side of the neck is slightly ragged in the neck close-up (sub-centimetre). Cloth check 0 in all poses.
- `aj_clarke04`: the same placket slit at the throat and slightly rough collar edge at the side of the neck (neck close-up). Cloth check 0. He is about 70, older than the 62 asked for, and has no cap or boots (grey hair, plain shirt, dark trousers, dark shoes).
- `elderwoman2025`: she wears trousers, not a house dress with an apron. Cloth check: body through the trousers 0.6 to 3.9 mm (worst 3.9 mm seated), the trousers through the belt 4.7 mm at one point, and on the `_lo` copy the gold chain passes through the collar (up to 9.5 mm, 20 points, red dots at the neckline in the `_lo` sheet; about 1 cm, seen only at a close view). Her straw hat shows the pale band; the head wrap (red) is only seen when the hat is hidden.
- `student2020`: one point of body through the shirt, 19 to 25 mm, at the armpit in `IdleM` and `Walk@0.6` (not visible in the cells; a red mark on the sleeve in `Walk@0.6`). A shirt button shows as a pale dot in the neck close-up. No `_phone` or `_crowd` copy: only `_lo`.
- `wr_iris79` (9 December 2026, owner: Miss Hyacinth is an old Jamaican lady): every standing pose she plays is clean (cloth check 0 in `OldIdle`, `Talk1`, `HeadTurn`, `Nod` and `Idle`), front, three-quarter, side and back, with a plain round neckline and the phone and crowd copies clean. In `Walk`, which she never plays here (she stands behind her counter), the source body shows the skirt through the belt (up to 5.7 mm) and the body through the shirt at the upper arm (up to 11.7 mm); fix it in Windrush's recipe if she is ever made to walk.
- `aj_dee04`: body through the shirt 14 mm at two points when bending (`PickUp`, `WipeSweat`, not visible in the cells), the trousers through the belt 8.3 mm at one point in `Idle`. No headscarf (a bun instead). She is dressed in 2004 modern: purple top, jeans, sandals; the asked-for capris and headscarf are not available without a rebuild.
- `man2025`: a fine gold chain (made for Melissa's young man) shows at the neck in every pose; the untucked T-shirt hem tears and shows ragged slits when he bends in `PickUp` (the hem is in shreds at the back, worst of any body here), so avoid that clip; one 4.4 mm point on the `_lo` copy. White trainers, not boots; a young man (about 25) of a plain look, no rag cap (the baseball cap is the nearest). Straw hat or cap hides the eyebrows from the front.
- `girl_small`: the skirt hem is ragged and lumpy when she walks (`Walk@0.2` and `0.6`, from every side, about 3 to 5 cm of unevenness); small dark notches show at the belt line on the `_lo` copy. It is a 1950 school-style dress, not a modern T-shirt and shorts; plaits end in white bobbles (ribbons are white, not coloured).
- `rh_cousin`: in `Walk` the skirt shows through the belt (up to 9.5 mm, 10 points) and a body point shows through the shirt (18.7 mm at the stride's extreme), marked red on the belt line; the skirt hem is lumpy; the neckline has a small notch at the side of the neck. She is built as a girl of about 12, shorter than a teenager. Recolour needed for the uniform (above).
- `aj_guest94c`: shirt through the breeches 8.5 mm at 5 points when bending (`PickUp`, a few red marks at the hip); the same small placket slit at the throat and slightly rough collar edge as the other two Air Jamaica men.
- `xa_mendez`: the *sayo* is a heavy, padded-looking robe, not a doublet, with bell skirt and full sleeves: it flares like a bell when he walks (dark breeches show below) and balloons round the lap when he is seated. A small spike stands up at the collar at the throat (neck close-up). Bareheaded, no cape, no belt. Cloth check 0 in the poses looked at.
- `xa_sailor`, `xa_sailor_c`, `xa_sailor2`: all three have the same build and similar faces, only a little different (narrow, strong, broad): the ghost, a labourer and another labourer are told apart mostly by their slops (brown, brown, dark blue). The faces differ only slightly. Sleeve cuffs of `xa_sailor2` are frayed with small spikes (visible mid-stride on the sleeve ends, about 1 cm). Not lighter-skinned and no beard: all three are `[200,156,124]` and shaved (the builder has a moustache key but no beard; the library has no bearded Spanish body). They are bare-legged, barefoot and wear a red wool cap.
- `sp_briggs`: the coat is dark brown wool, not a light cotton or linen coat, and the hat is a black round hat, not a wide straw hat; no waistcoat or riding boots (stockings and buckled shoes). Cloth check: the shirt shows through the coat sleeve at the cuff, 3.0 to 3.7 mm at about 60 points (red rings at the cuffs in the sheets, in every pose), and a flap of the coat's skirt shows the breeches when he walks.
- `sp_cato`: the head cloth asked for is not there (bareheaded); the `Carry` clip with empty hands reads as holding something not there; a tiny notch at the side neckline. Cloth check: one 1.7 mm point of body through the shirt in `IdleM`.
- `sp_docker`, `sp_docker2`, `sp_ben`: the three divers wear a shirt (cut to the elbow) and knee breeches, not bare chests; the faces are different but the builds are alike; `sp_docker2` and `sp_ben` wear a hat that the game should hide. `sp_docker2` in `PullRope` shows 12.5 mm of body through the shirt at one point; trouser hems are slightly ragged (1 to 2 cm) at the knee in `Walk`.
- `gt_maid`: the hair is long straight and ends just below the shoulders; "very long" hair is not possible with the builder's `hairlen`; the back neck close-up shows the ragged hair tips over the shirt back (a few millimetres, seen only at close view); the skirt flares broadly when she walks (she will not walk: she stands in water). Cloth check 0 in every pose.
- Everyone on the page: the borrowed 2020s bodies (`elderman2025`, `elderwoman2025`, `man2025`, `student2020`) have only the `_lo` light copy, not `_phone` or `_crowd`; use `_lo` as the far-off copy.

## What would improve the cast (only if the owner wants it)

A short list of builder or recipe work that the reuse choice left undone, none of it done: a bearded Spaniard (a `beard` key); a light linen coat and a wide straw hat for the planter (a new recipe on the 1799 cut with the `straw` hat and a pale `Coat` colour: no builder change needed); a head cloth for the ox-man and bare chests for the divers (`"bare": true`, used by Xaymaca's Taino men, with `"breechkind": "drawers"`); a house dress with an apron and a head wrap for Miss Pearl (Hutchinson's Cubba shows the wrap; the modern dress needs a recipe); a `_phone` copy for each of the Melissa bodies (they have only the light copy).
