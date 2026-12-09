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
| Tanya, Daphne's granddaughter | `girl` (scale 0.8) | Kendal 1957 | story | See "Stand-ins". |
| Porter | `man_work` | Kendal 1957 | crowd | Cap, shirt, no waistcoat. |
| Old man at the fence, and a fisherman | `man_elder` | Kendal 1957 | crowd | |
| Small girl | `girl_small` | Kendal 1957 | crowd | |
| Girl and boy on the sea wall | `girl`, `boy` | Kendal 1957 | crowd | |
| Old woman | `woman_elder` | Kendal 1957 | crowd | Head wrap. |
| Women in the crowd | `woman57` | Kendal 1957 | crowd | Different colours from Mum. |

Aunt Cora is never seen. The aircraft's captain, whom the record names, has no face and no words.

## What was looked at (rule 15, `tools/review/full-check.mjs star-ariel <body> anims=...`)

Run on 9 December 2026 for all nine bodies, with their own clips (`IdleM`/`Idle`, `TalkM1`/`Talk2`, `Walk`): standing, talking and walking poses, the clothes close up (torso, three-quarter, side, back, standing and mid-stride), the neck and collar close up from four sides, and the light copy (`_lo`) from front, three-quarter and side.

- **Looked at in full, every cell:** `woman57` (Mum), `man_shirt` (Dad, Mr Lawson), `man_suit` (Mr Sinclair), `girl` (Tanya).
- **Cloth numbers read, sheets not looked at cell by cell:** `girl_small`, `boy`, `man_work`, `man_elder`, `woman_elder`. These are crowd bodies seen at a distance. A reviewer should look at their sheets (`build/review/full-star-ariel-<id>.png`) before the New tag is lifted.
- **The sheets show each body in its default colours.** The game's recolours and hats (`cast.js`) are checked in the game by `?test=skin` (all nine skin tones inside the rule 9 range) and by eye in the screenshots, not on these sheets. The sheet shows `man_shirt` wearing both a cap and a hat; the cast shows one only.

## Faults still visible (named, not fixed)

- `girl` in `Talk2`, hand raised to the chest: the body pokes about 21 mm through the shirt for one point. Tanya talks with this clip. It comes from the shared Kendal body; the fix belongs in `engine/anim.js` or the body, not in this game (rule 10).
- `man_suit` in `TalkM1`: breeches show 0.8 mm through a shoe. Too small to see.
- `man_work`, `boy`: 1.3 mm and 1.4 mm shirt or waistcoat points, too small to see.

## Stand-ins (to replace when there is a source)

- **All clothes are 1957 Kendal, not 1949.** The two decades are close in Jamaica but not the same: no photograph of Palisadoes staff in January 1949 has been found.
- **Tanya, a modern teenager, wears a Kendal 1950s girl's dress.** She should wear modern clothes (a Golden Table or Melissa body such as `rh_cousin` or `student2020` would do).
- **Daphne is grown old in the last chapter** but is never seen, so no old body is needed.
