# Star Ariel, 1949: people (bodies and clothes)

Status, 9 December 2026. No body was made for this game. Owner's standing rule (8 December 2026): "if you can borrow other bodies from the time period, no need to create new ones." Every person borrows a finished Kendal 1957 body (Jamaica, the same decade) and is recoloured in `games/star-ariel/src/cast.js`. Nothing in this table is a real person: the twenty people aboard Star Ariel are never shown, named or described.

## Cast table

| Role | Body id | Source game | Story or crowd | Notes |
|---|---|---|---|---|
| Daphne, ten (you, and old in the last chapter) | none | n/a | the player | Never seen, silent. |
| Mum | `woman57` | Kendal 1957 | story | Pale pink dress, blue skirt, straw hat. |
| Dad | `man_shirt` | Kendal 1957 | story | Shirt sleeves, waistcoat, straw hat, no tie. |
| Mr Sinclair, airport officer | `man_suit` | Kendal 1957 | story | Dark suit, red tie, hat. Fictional, stands for no real person. |
| Mr Lawson, radio man | `man_shirt` | Kendal 1957 | story | Shirt, waistcoat, tie, no hat. Fictional, stands for no real person. |
| Tanya, Daphne's granddaughter | `rh_cousin` (scale 1/1.26) | Golden Table (Rose Hall, 2018) | story | A girl of today in modern clothes. Moved off the Kendal 1957 dress on 9 December 2026. |
| Porter | `man_work` | Kendal 1957 | crowd | Cap, shirt, no waistcoat. |
| Old man at the fence, and a fisherman | `man_elder` | Kendal 1957 | crowd | |
| Small girl | `girl_small` | Kendal 1957 | crowd | |
| Fisherman, girl and boy on the sea wall (today) | `elderman2025`, `rh_cousin` (other colours than Tanya), `student2020` | Melissa (2025), Golden Table, Melissa (2020) | crowd | The sea wall is today, so these wear today's clothes. The Kendal `girl` and `boy` are no longer used and their model files are removed. |
| Old woman | `woman_elder` | Kendal 1957 | crowd | Head wrap. |
| Women in the crowd | `woman57` | Kendal 1957 | crowd | Different colours from Mum. |

Aunt Cora is never seen. The aircraft's captain, whom the record names, has no face and no words.

## What was looked at (rule 15, `tools/review/full-check.mjs star-ariel <body> anims=...`)

Run on 9 December 2026 for all nine bodies, with their own clips (`IdleM`/`Idle`, `TalkM1`/`Talk2`, `Walk`): standing, talking and walking poses, the clothes close up (torso, three-quarter, side, back, standing and mid-stride), the neck and collar close up from four sides, and the light copy (`_lo`) from front, three-quarter and side.

- **Looked at in full, every cell, by eye (9 December 2026):** `woman57` (Mum), `man_shirt` (Dad, Mr Lawson), `man_suit` (Mr Sinclair), `rh_cousin` (Tanya, and the girl on the sea wall; also its `_phone` and `_crowd` copies), `elderman2025` and `student2020` (sea wall, with their `_lo` copies), and the crowd bodies `girl_small`, `man_work`, `man_elder`, `woman_elder`. Poses: `Idle`/`IdleM`/`OldIdle`, `Talk1`/`TalkM1`, `HeadTurn` and `Walk`, each from the front, three-quarter, side and back, the clothes close up and the neck close up.
- **Dropped bodies:** the Kendal `girl` and `boy` (their sheets showed a 21 mm poke in `Talk2`/`Laugh` and a 1.4 mm sleeve point) are no longer in the game.
- **The sheets show each body in its default colours.** The game's recolours and hats (`cast.js`) are checked in the game by `?test=skin` (all nine skin tones inside the rule 9 range) and by eye in the screenshots, not on these sheets. The sheet shows `man_shirt` wearing both a cap and a hat; the cast shows one only.

## Faults still visible (named, not fixed)

- `man_suit` in `TalkM1`/`TalkM2`: breeches show 0.8 mm and 0.6 mm through a shoe. Too small to see. This is the only cloth count the in-game cloth test reports.
- `man_work`: a 1.3 mm waistcoat or shirt point, too small to see.
- `girl_small`: small dark nicks in the dress near the belt, seen on the sheet, not counted by the cloth test. A very small crowd girl at a distance.
- `woman_elder`: the front neckline is a pointed V and there is a small flap at the side of the neck (against the plain round neckline rule), seen on the sheet. A crowd body at a distance.
- `rh_cousin` in `Walk` only: the cloth check shows red points (skirt through belt 9.5 mm, body through shirt 18.7 mm). Neither Tanya nor the sea-wall girl ever walks (they stand, talk and sit), and the in-game cloth test is 0 for them. If a walk is ever added, fix the body in Golden Table's source first.
- `elderman2025`, `student2020`: nothing visible on any cell. They are modern bodies, not 1949 ones, on purpose (chapter 6 is today).

## Stand-ins (to replace when there is a source)

- **All clothes are 1957 Kendal, not 1949.** The two decades are close in Jamaica but not the same: no photograph of Palisadoes staff in January 1949 has been found.
- **Tanya and the sea-wall people are modern bodies** borrowed from Golden Table and Melissa, built for other stories. They are in the right century for the last chapter but they are not drawn for this game.
- **Daphne is grown old in the last chapter** but is never seen, so no old body is needed.
