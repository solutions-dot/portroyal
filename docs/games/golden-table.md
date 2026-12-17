# The Golden Table

**Status: first playable build, 9 December 2026.** A **Mature 13+ Folklore** story (owner, 2 December 2026: every Folklore story is Mature 13+), standalone, in `games/golden-table/`. Six chapters, all playable. **Not yet reviewed:** no Jamaican folklorist or storyteller has read it yet, and two of the oldest sources (Banbury 1894, Black 1952) have not been read (see "Still to do"). No voices yet: every line is on screen and the game runs with sound off; the four films have their own quiet scores.

Category rules and the full standard checklist: `docs/games/folklore.md`. People and clothes: `docs/games/golden-table/people.md`. Script: `docs/games/golden-table/script.md`. Hand-off: `docs/games/golden-table/HANDOFF.md`.

The rule for this game, as for Rose Hall: **the legend is never shown as fact.** It is told as a tale, in a teller's voice and in tale-light, and the record is shown beside it.

## The game

The player is Kemoy, a fictional Jamaican child of about twelve, who comes to a pool on the Rio Cobre with a cousin, Shanice. Everyone the player meets today is fictional. Martha Warren Beckwith, who printed the Lucea tale in 1929, is real and is quoted only in her own words.

| # | Chapter | Place | What happens |
|---|---|---|---|
| 1 | Noon at the pool | A Rio Cobre pool in its gorge, today | The hook film: at noon the river stills, sun shafts stand in the pool and something gold glints deep down. Mass Clarence, an old fisherman, tells the tale. Looks: the still pool (shafts, glints, rings) and the flat washing rock, where the river maid of Beckwith's informants is glimpsed and vanishes. |
| 2 | Twelve yoke | A small cattle farm near Spanish Town, today | Mass Rupert shows what "twelve yoke" means. The player looks at a real wooden yoke (it lifts and turns), carries it to his pair of oxen, and looks at the chain and grappling iron (it swings). |
| 3 | The blue hole | A blue hole at night, told by firelight | Miss Pearl tells the oldest tale we can read (Beckwith, from Lucea). The player hangs a lantern at the rim and looks down into the hole (blue glow, rising bubbles). The film: Spaniards lower a gold table on a rope from a tripod of poles, a splash, then a cut away; the guard is seen only as a still, pale ghost afterward. |
| 4 | Noon on the Rio Cobre | The Rio Cobre bank, in tale-light | The modern Rio Cobre tale, framed as a tale. The player counts the twenty four oxen (gold numbers pop up pair by pair) and watches the water as noon comes. The film: the chain tightens, noon breaks, the table rises for "twelve seconds, say the tellers" in a glow, then sinks and drags the oxen back. The three men leave the frame before the pull; nobody is shown in the water or pulled under. |
| 5 | What the books say | A public library, today | Miss Hyacinth, a librarian. The player carries Beckwith's *Black Roadways* to the reading table and reads her real words, sees four pins pop onto a map (Lucea, the Rio Cobre, Flat Bridge, the Copper Hole in St Thomas), and reads a 2020 newspaper cutting. |
| 6 | Noon again | The pool, at noon | The player tells what they now know. The last film: noon on the pool once more, with a fainter glint. "Which tale would you tell?" |

**Activities** (optional, rule 20; both open together when the story is finished, or with Unlock All): a four-question quiz on the whole story, and a "We know it, a guess, or nobody knows" sort of eight cards.

### Scenes made for this game (owner, 8 December 2026: "I am trying to not repeat the same scenery for every game")

- **The gorge pool:** a limestone gorge wall (`gorgeCliff`: smooth-shaded grey limestone streaked where water runs and greening with moss toward the top, then a grassy shelf running back, with the wood along the top set on that shelf in clumps and gaps of mixed trees, palms, bamboo, scrub and a cotton tree, owner, 9 December 2026), bamboo and a cotton tree, Mass Clarence's small planked boat (the engine's `rowBoat`, as in Port Royal and The Shark Papers), a woven fish pot and a washing rock with clothes spread to dry.
- **The farm:** a board cottage on stone piers with a veranda, balusters, fretwork, jalousies and a hip roof of weathered zinc; an open cart shed; a rail pen with two oxen; a trough, mango, breadfruit and ackee, bananas, a cart, hens and a yard dog.
- **The blue hole:** a round hole cut in the forest floor, its wall shaded by depth (pale limestone at the lip, green with moss, lit blue from the water), vines down the wall, a blue light under the water, a fire, logs and fireflies.
- **The bank in tale-light:** warm gold light, twenty four oxen in two columns facing up the bank, away from the river. Each pair wears one yoke on top of the necks, 1.0 m ahead of each ox's middle, where the bull model's neck is narrowest (measured on its mesh: top 1.26 m, 0.18 m each side), with a bent bow round each neck; a check of every ox through its idle found no part of the neck above the beam's hollow or outside a bow. The team is rigged as a real one: in each column a chain runs between the two oxen of every pair through the ring under each yoke, sagging between pairs, the two chains meet at a ring on the bank and one chain runs on into the water (260 instanced links on three curves that tighten and are dragged back). Rows are 3 m apart (an ox is 2.5 m nose to tail). A far great house and wooded hills.
- **The air of each place** (owner, 9 December 2026: "subtle environmental aspects"): pollen in the noon sun at the pool, dust in the farm yard and under the oxen, sparks off Miss Pearl's fire, gold dust in the tale-light and dust round the hooves that thickens while the team strains, daylight slanting through the library jalousies with dust turning in it. Each is one draw of points or one mesh, moved on the graphics card (`air()` in `places.js`).
- **The library:** shelves, a counter, a round reading table, a wall map, a notice board, jalousie windows and a turning ceiling fan.
- **The far hills** in every outdoor place are Nanny Town's hazy ridges (`engine/ridges.js`), with one low wooded range in front (owner, 9 December 2026, of a nearer, taller range: "this is not the best looking mountain").

### The table and its effects (`games/golden-table/src/table.js`)

`goldTable` (a turned table of gold with a sun inlay, three legs and ball feet), `lightShafts` (sun shafts standing in the water, one merged mesh), `ripples` (rings spreading), `motes` (glints rising, drips falling, bubbles: one draw each), `glowDisc` (a glow under the water). All are shared by the three water scenes, so each looks different from the same few parts.

### Mature 13+ line in this game

The Folklore "Bodies, no wounds" line (`docs/games/folklore.md`), held tighter than it allows: the guard's death is never shown (he is seen alive, then as a still ghost); the Rio Cobre pull is shown only as the oxen dragged back toward the water; the three men are never in the water. No blood. The player never harms anyone.

### People

All but one body is borrowed from another game of the right period (owner, 8 December 2026: "if you can borrow other bodies from the time period ... whatever assets we can re-use lets do so"): today's people from Melissa, Air Jamaica and Rose Hall; the Spaniards from Xaymaca; the estate people of the Rio Cobre tale (planter, ox-man, three men) from The Shark Papers (1799). The river maid (`gt_maid`) is the one new body. Table and faults: `docs/games/golden-table/people.md`.

### Music

Four original scores made with `tools/audio/make-score.py golden-table` (synthesised, no samples): a slow, watery dorian bed, a soft rising tone and a bell as the table rises (noon, rise), a darker phrygian bed for the blue hole, and a calmer close.

### Performance

Built on the newest kit (Pirates of Negril's): places load one at a time (`stepPlaces`), clips are split into a start set and a later set (`anim-clips.json`), the oxen load with `loadBeasts(['bull'])`, static parts are batched (`batchStatic`), the chain is one instanced mesh and each mote system one draw. Phones use the `_crowd`, `_phone` and `_lo` bodies.

## What was read at source, and what was not

| Source | Read? | What it gave |
|---|---|---|
| Martha Warren Beckwith, *Black Roadways* (1929), p. 102, full text on archive.org (`blackroadwaysstu03beck`) | **Yes** | The oldest version we can read. See below. |
| Beckwith, *Jamaica Folk-Lore* (1928); Beckwith, *Jamaica Anansi Stories* (1924); Walter Jekyll, *Jamaican Song and Story* (1907) | **Yes, searched in full text** | No version of this legend. (*Anansi Stories* has a golden table only as a prop in an unrelated tale. OCR can miss words, so "not found" is not "not there".) |
| Jamaica 55 government page, "St. Catherine popular legends" (undated, no source cited) | **Yes** | The Rio Cobre planter version. |
| Jamaica Observer, Lance Neita, 30 Dec 2018 | **Yes** | One paragraph, citing Clinton Black. |
| Jamaica Observer, Didi Beck, 26 Jan 2019 (River Mumma essay) | **Yes** | Names the table once in a list, tells nothing. |
| R. Thomas Banbury, *Jamaica Superstitions; or, The Obeah Book* (Kingston, 1894) | **No.** No online scan found. | Beckwith cites it for the oxen. **Top item to chase** (Jamaica Institute / National Library of Jamaica, HathiTrust, Google Books). |
| Clinton V. Black, *Tales of Old Jamaica* (1952) | **No.** Only borrowable scans exist. | Cited by Neita for 24 steers and six enslaved people. |
| Gosse (1851), Lewis (1834), Cundall, the Gleaner | **No** | Not searched yet. |
| fabulahub.com "River Mumma and the Golden Table" | **No** (403, blocked) | Unknown. |

## The oldest version we have read

Beckwith, *Black Roadways*, p. 102, in a section on mermaids ("Fair Maids") and river spirits. Short extract:

> There is a "blue hole" near Lucea in Jamaica where the Spaniards are supposed to have sunk "a table of gold" and then murdered a man whose ghost was set to guard it, so that no one has been able to draw it out since. Banbury says a yoke of oxen were drawn into the hole in a vain attempt to haul out the table of gold. This tale is still current, but I do not think it has any connection with the Mermaids.

What this tells us, and what we must not over-read:

- **Place:** a blue hole near **Lucea, Hanover**, not the Rio Cobre.
- **Who sank it:** **the Spaniards**, with a **murdered man's ghost** set to guard it. No planter, no enslaved men.
- **The oxen:** present, but with no number. "A yoke of oxen" is one pair.
- **Dates:** Beckwith wrote in the 1920s. Banbury published in 1894. Neither says when the tale began.
- **Not linked to River Mumma in this telling.** Beckwith says so in as many words. The link in modern tellings is later.
- Same page: Beckwith's informants say Fair Maids comb their hair at midday, cannot talk, vanish when seen, and live in deep pools. She says oxen were once said to be sacrificed to the "rubba muma" (river mama). These are her informants' reports and we do not know their age.

## The modern Rio Cobre version

Jamaica 55 (government site, no source, no date): a St Catherine planter tries to haul the table out of the Rio Cobre with twelve yoke of oxen and a chain with grappling irons. Three enslaved men are readied to dive and fix the irons. The table rises "exactly at noon" for about twelve seconds. It sinks "carrying with it the straining oxen and the slaves who were still in the water." The page calls the planter "brave and perhaps reckless" and wonders if his house lies under Caymanas Estates (speculation, unsourced).

Neita (Observer, 2018), citing Clinton Black: the Golden Table "resurfaces" in the river between Angels and the river dam near Spanish Town. A planter's instruction costs 24 steers and six enslaved people.

| Detail | Beckwith 1929 (from Banbury 1894) | Jamaica 55 | Neita citing Black 1952 |
|---|---|---|---|
| Place | Blue hole near Lucea | Rio Cobre, St Catherine | Rio Cobre between Angels and the river dam |
| Who owns / sank it | Spaniards; a murdered man's ghost guards it | Not said | Not said |
| Who pulls | Oxen, one yoke | 12 yoke (24 animals), 3 enslaved men | 24 steers (matches 12 yoke), 6 enslaved people |
| Noon, 12 seconds | Not said | Yes, unsourced | "Resurfaces" only |

## What the research lets the game say

- **It is a wandering legend.** The same golden table is told at a blue hole in Hanover, in the Rio Cobre, and, in modern blogs, under Flat Bridge. The government page itself says it rises from "Jamaican rivers and ponds." The honest frame is that no one knows where it was or if it ever was.
- **The tale changed.** The oldest version we can read is about Spanish treasure and a murdered guardian. The Rio Cobre version is about a plantation owner and enslaved men. When it changed, we do not know. The game can show the player both and say we do not know which is older.
- **Two numbers disagree** (3 or 6 enslaved people), so the game should not give one.
- **Noon and twelve seconds** are modern, unsourced, and look like storytelling polish. Fine in a told tale, never as a fact.
- **The Spanish treasure idea is a guess.** Spanish Jamaica is not known for gold; check before saying anything about it.
- **Do not claim the legend records a real drowning.** No record of one has been found.

## Other facts the game uses

- Spanish settlers came to Jamaica in 1509 (they built Sevilla la Nueva, near St Ann's Bay: see `docs/games/xaymaca.md`). The English took the island in 1655.
- A yoke is a pair of oxen, so twelve yoke is twenty four animals.

## Rules for this game

1. The table is told as a tale in a teller's voice and shown in tale-light. The record half is the library: Beckwith's real words, the map, the cutting.
2. Enslaved people are in the Rio Cobre telling only as a legend, and never as props. The game does not give a number (3 or 6) as fact.
3. River spirits may be shown with sourced meaning only: the river maid is shown exactly as Beckwith's informants describe her (by a deep pool at midday, vanishing when seen), and the journal says how old that report is.
4. No named real planter or estate as the owner.
5. Real wording only for quotes. Short Beckwith extracts only (1929 book).

## Still to do

- [ ] Banbury (1894). Ask the National Library of Jamaica.
- [ ] Black (1952), the Spanish Town placing, and when he collected it.
- [ ] Older travel and plantation books for river tables or hidden treasure (Gosse, Lewis, others).
- [ ] The age of the "River Mumma" link.
- [ ] A Jamaican folklorist or storyteller to read the draft (as Moore Town and the Taino reviewers were sought for other games).
- [ ] Where the idea of treasure in rivers sits in wider West Indian lore (Beckwith compares Grenada).

- [x] Voices (9 December 2026): every line is spoken, 148 clips. Cast chosen by the owner from the saved Cartesia voices: Narrator (narrator), Mass Clarence (Male generic), Mass Rupert (Jr cat), Shanice (Amira), Miss Pearl (Mom), Miss Hyacinth (Other old jamaican lady), the ox-man (Spragga). Kemoy, the player, is silent; the river maid has no words. `node tools/audio/golden-table-cast.mjs --write` lists them (77 character lines, 49 Narrator lines: chapter cards and title fades, look lines and the end card; 21 film captions, each inside its caption window), plus the shared end line. Each clip was transcribed and compared (the small recogniser mishears some Jamaican vowels; no clip holds a wrong line), balanced to -19 LUFS and given a lip track. Lucea is said "Loo-SEE" in the voice only (`RESPELL` in `tools/audio/voice-script.mjs`). Not yet done: a listening pass by ear on phone and desktop.
- [ ] Owner review of the borrowed bodies and the faults listed in `docs/games/golden-table/people.md`.

## 17 December 2026: the washing rock, the noon films, the shore, fireflies
- **The washing on the rock** (owner: "the golden table clothes on the rock needs to be fixed"): the shirts and the dress lie on the rock's own shape and hang over its edge (`laidGarment`, `engine/laundry.js`); they had been line garments with pegs, laid flat and floating, and then hidden inside the rock once the engine rounded it.
- **The pan** (owner: "the pan also reads as solid"): an open tin washing pan with a rolled rim and soapy water (`washBasin`).
- **The noon films** (owner: "one of the camera views cuts through the boat to show the table"; "refine the golden table look rising out of the water, or being hidden"): the close shots of `noon` and `end` stand on the beach east of Mass Clarence's boat and look down into the pool. The table comes up only to a hand under the surface, a wavering gold glow seen through moving water with rings round it, and sinks out of sight again as the glint fades. It never lies on the water like a coin.
- **The shore stones** (owner: "rocks ... look unrealistic, place them better"): in the river and on the bank they stand in loose groups of mixed sizes, half sunk, a few in the shallows, with bare gravel between (`shoreStones`); they had been one even row.
- **Fireflies** at the blue hole drift and blink (they had been built but never moved, so all fifty stood in one clump) and are pin-points (5 cm).
- **"The End"** fades in over the last moment before the end card (`engine/the-end.js`).
- **The river maid** (owner: "the maiden in the water faces the wrong way and she needs to kind of fade in and out in a magical type of way"): she now faces the bank and the player, and comes and goes through `engine/apparition.js` (rises out of the water, shimmers, a pale glow and motes of light), keeping a soft glow while she is there.
- **The library book** (owner: "the book animations at the library ... look wrong"): one book that opens on its spine and turns a page, not two loose halves.
- **The looks, checked one by one**: the pool look's camera moved clear of the boat; the oxen count is seen from behind and above, both columns in view, and the numbers come slowly, 1 to 6 down the left column and 7 to 12 down the right.
- **The lantern stone**: grass no longer grows through it, and the pick-up close-up no longer lifts the lantern into the air.
