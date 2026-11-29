# The environment in every game: an audit and a first pass (28 November 2026)

The owner: "For this chat, we are going to focus on the environment. The trees need to look a bit more realistic and detailed while being efficient for mobile and desktop.. the square trees and red trees have to go and the mountain piles in some shots. If we can find existing assets, we can use them rather than create. We need to do an audit of all games and lets improve the game details.. ground sky, vehicles.. building interiors etc."

During the work the owner added: the mound "clumps" behind the Mad Master road are the mountain piles; "what about the grass blades and bush" (a Kendal roadside); "these cotton trees need re-work too.. and the one in nanny"; "ensure trees are appropriately sized for the environments"; "look at external buildings as well for additional possible details"; "what about other animals like dogs" ("a dog you would have found common in jamaica (regular brown dog)"); "the cars look like crap.. they could look better and more accurate"; and of Xaymaca's first film, "when it says they were steering onto the sand.. the boats werent moving".

How it was looked at: every place of every game was pictured from its own view in a dev build before any change (an untouched copy of the repository served on a second port), and again after. The pictures are not kept in the repository.

## 1. What was wrong, in every game

| What | Where | What it was |
|---|---|---|
| "Square trees" | all sixteen games | A trunk (one plain cylinder) and four to seven faceted green balls. One copy of the code in each game (`props.js`, `period-props.js`, `detail.js`), plus more in Garvey, Tivoli, Windrush, Nanny Town and three "silk cotton" hero trees. |
| "Red trees" | Kendal, Bog Walk, Eventide, Melissa | `flameTree()`: the same balls, in red and orange. |
| Palms | all games with palms | A plain post and nine flat strips; in Tivoli nine flat boards. |
| Banana plants | twelve games | Leaves drawn unlit, so they glowed bright green in shade and at night. |
| "Mountain piles" | Kendal, Bog Walk, Eventide, Melissa, Selassie (rings of green half balls); the Mad Master game and Morant Bay (three rings of separate round "cockpit" hills); Rose Hall (round hills across the valley); Air Jamaica and Selassie (grey-green balls across the water); Tivoli (green cones) | Separate round shapes set down on flat ground. |
| Ground | fourteen games | Grass, earth and sand drawn on a small canvas as scattered rectangles: coloured blocks up close. |
| Grass | every game with grass tufts | Bright flat blades with hard edges. |
| Rocks | every game | Twelve-sided or twenty-sided grey solids with hard facets, every rock the same shape. |

## 2. What this pass changed (all in the engine, for every game)

Details and the calls are in `docs/ENGINE.md`, "Trees, hills, ground and rocks for every game".

- **Trees, palms, bushes** (`engine/flora.js`): real trunks with flared feet and bent limbs in photographed bark, crowns of photographed leaves. Broad tree, mango, poinciana (in leaf, no red), silk cotton, London plane, coconut palm, bush. Every game's own builders are gone; they import the engine's.
- **Every other green ball of leaves** (hedges, shrubs, far woods, Windrush's plane trees): turned into leaf clumps in place by `leafify`, which every place passes through.
- **The silk cotton trees** of the Mad Master game and Morant Bay are the engine's (buttress roots, a tall grey trunk, level limbs); Nanny Town's keep their own winged trunks and take real leaves. The hat in the Mad Master game still hangs on its peg (the audit's reveal check passes).
- **Nanny Town's forest** (instanced) is planted with the engine's trees; its rocks and boulders are smooth.
- **Banana plants**: a lit, pictured leaf.
- **Hills** (`engine/hills.js`): one connected wooded range in place of each ring of half balls, cones or cockpit hills; a hill standing alone is broad and low. The gaps for roads and the open sea sides are kept.
- **Ground** (`engine/ground.js`): photographs of grass, earth and sand, tinted to each place's own colour.
- **Grass**: a soft tuft with tapering blades, some dry.
- **Rocks** (`engine/rocks.js`): lumpy, rounded, smooth.
- **Xaymaca's first film**: the two ships now keep moving until they ground at 28.5 seconds, while the words say "steering them straight onto the sand" (they had all but stopped by 23 seconds).

**Sizes.** A tree keeps the height its game gave it. The engine's crowns are as wide as the old balls were (a broad tree about as wide as it is tall, a street tree narrower through `spread`), so no tree outgrew its yard; checked in every pictured place.

**Cost.** A tree is 500 to 1,500 triangles and two draws (it was 6 to 8 draws); phones get three quarters of the leaf cards. A range of hills is one draw of 1,500 to 3,000 triangles (a ring of half balls was 14 to 18 draws). The two picture files add about 1.25 MB to each game's download, fetched once and cached.

**Sources (all CC0).** ambientCG leaf scans LeafSet022, LeafSet005, LeafSet014. Poly Haven bark_brown_02, palm_tree_bark, grass_ground, leafy_grass, dirt, sand_01, coast_sand_01, asphalt_02, red_laterite_soil_stones, rocky_trail.

## 3. Still open, by kind (the next passes)

### Cars and other vehicles (owner: "the cars look like crap.. they could look better and more accurate")

Rule 3 covers how things look: a real vehicle is modelled on sources for that very thing. Today:

| Where | Builder | State |
|---|---|---|
| `engine/roadcars.js` | `saloonCar`, `bus`, `deckerBus`, `bonnetLorry`, `van`, `lorry` | The shared set. Boxy lofted bodies; no named make or year. |
| The Emperor's Arrival | `games/selassie/src/kingston-vehicles.js`: `car`, `truck`, `cityBus` | Its own copies. The 1966 street needs named cars of the day (Austin Cambridge, Morris Minor and Oxford, Ford Zephyr and Anglia, Vauxhall Victor) and the Jamaica Omnibus Service bus, each from photographs. |
| Tivoli | `games/tivoli/src/vehicles.js`: `sedan`, `minibus`, `overturned` | Its own copies; 2010 needs the Toyota Corolla and Hiace of the time. |
| Windrush, Melissa | `car` in `scenery.js`, `houses.js` | Their own copies. |
| Every older game | `truck`, `cart` in `props.js` and `period-props.js` | Sixteen copies of one truck. |

**Done in this pass (cars):** `engine/cars.js` builds named, curved cars; every saloon in every game now comes from it (`docs/ENGINE.md`, "Cars with real shapes").

| Model | Years | Used for | To check against photographs |
|---|---|---|---|
| Morris Minor 1000 | 1956 to 1971 | 1950s and 1960s streets | the separate front wings and the split of the grille |
| Austin A60 Cambridge | 1961 to 1969 | 1960s, 1970s | the tail fins and the wide grille |
| Ford Anglia 105E | 1959 to 1967 | 1960s | the back window leans the "wrong" way on the real car; here it is upright |
| Volkswagen Beetle 1200 | 1960 to 1970 | 1960s, 1970s | the running boards and the separate wings |
| Mini | 1959 to 1967 | 1960s, 1970s | the outside seams and door hinges |
| Lada 1200 (VAZ-2101) | 1970 to 1988 | 1970s, 1980s | whether and when it was common in Jamaica needs a source |
| Toyota Corolla (E70) | 1979 to 1983 | 1980s | the grille and lamp layout |
| Toyota Corolla (E140) | 2006 to 2013 | 2010 and after | the lamp shapes |
| Toyota Probox | 2002 to 2014 | 2010 and after | the tailgate and lamps |

**Then corrected from sources, the same day** (owner: "did you check for models of some of these cars? and pics? some of the windshields dont look accurate"): reference photographs from Wikimedia Commons were used to correct the code-built shapes, and real CC BY models from Sketchfab now stand in for the Ford Anglia, the Mini, the Lada and the Toyota Hiace minibus and van (`docs/ENGINE.md`, "Real models of real cars"; makers in `shared/sources/vehicles/LICENSE.md`). The table's other cars are still code-built and still to check.

**Still open (vehicles):** the buses, vans and lorries (shared and per game), Tivoli's minibus and the Jamaica Omnibus Service bus of 1966 are still the flat-sided kind and need the same treatment from photographs. Free models of period Jamaican road vehicles were looked for and not found; the owner may prefer to supply models, as with the DC-8.

### Animals (owner: a common brown Jamaican dog, and others, roaming sparingly)

The engine already has the mule, cow, bull and horse (`engine/beasts.js`, the Quaternius "Ultimate Animated Animal Pack", CC0) and the hen (`engine/animals.js`). The same pack's listing has two dogs (a Shiba Inu and a Husky; not yet opened here), which should walk and idle on the same kind of rig, so a dog fits the existing packer (`tools/animals/pack_animals.mjs`) and `beast()`. The Shiba body, coloured plain tan-brown with the tail let down, is the nearest to a Jamaican yard dog; it will need looking at before it is accepted. The pack's files could not be downloaded from this session (its download page needs a browser), so the dog file (`ShibaInu.glb`) has to be added to `shared/sources/animals/` first. Where a dog fits: a yard in Kendal, Stony Gut, Eventide's lane, Tivoli's street, Melissa's yard, the Windrush yard. Not in Xaymaca in 1503 until its own sources are read (rule 3), and not in a scene of grief or threat. Goats are the other animal every Jamaican roadside had; the pack has none.

### Sky

**Done (28 November 2026):** one sky for every game, `engine/sky.js` (`docs/ENGINE.md`, "One sky"). Thirteen games' own `makeSky()` copies are gone; each `gfx.js` passes the engine's on. The dome has three bands with a pale glow at the horizon, the clouds sit in two layers and drift slowly (still in test views and for people who ask for less motion). Tivoli keeps `sky.js` for now. Open: a sun disc where the sun is in view, Tivoli's sky, and a check of banding at dusk on phones.

### Building fronts and yards (owner: "look at external buildings as well")

The big walls have real surface pictures already (`engine/surfaces.js`). Open, to judge place by place: eaves and gutters, door steps, window frames with depth, shutters that stand off the wall, weathering at the foot of walls, zinc roofs with ridge caps and rust, yard details (a standpipe, a wash line, a fowl coop, a drum), fences in period styles.

### Interiors

Looked at in the pictures: Rose Hall's house and church, the archive, Air Jamaica's home, cabin and flight deck, Windrush's rooms are furnished. Open: a list per game of rooms that are still bare.

### Other things that would lift a place

Undergrowth under trees (ferns, fallen leaves, wild flowers on the engine's sheet), bamboo, breadfruit, ackee, sugar cane and tree ferns as engine plants, a few birds and butterflies, dust and pollen in low sun, puddles after rain, smoke from a far yard.

## 4. Per game notes

(Filled from the pictures of each place; see the table at the end of the pull request for the audit results.)


## 5. The second pass, 28 and 29 November 2026

Done since the sections above were written (details in `docs/ENGINE.md`, "Added on 29 November 2026", and "Light that serves the story"):

- **Sky**: one shared sky (section 3's "Sky" is done, but for Tivoli).
- **Light**: deeper dusk, sun shafts (fixed so they show), dust, fire pools, storm light, soft lightning, dread scenes, film light changes.
- **Weather**: wet ground in the rain, splashes, mist (Melissa).
- **Vehicles**: four games' own trucks replaced by the engine's bonnet lorry. Buses and lorries are still flat-sided.
- **Building fronts**: Eventide's shops, Morant Bay's court-house, the Port Royal churchyard; clay walls for wattle houses; hinged doors and shutters on the Mad Master huts; porch posts beside the door in every copy of the board house.
- **Trees**: leaves no longer shade as dark squares; Windrush's breadfruit and ackee are engine trees; Melissa's stripped trees are bare engine trees.
- **Places**: Melissa's aftermath from the photographs; Xaymaca's coast east of the bay, its terraces of cassava and the scrub on the slope, its headlands; the Mad Master's castle on its hill.
- **Films reviewed**: every film of the seven story-kit games frame by frame, and the saved film views of the other nine. Faults found and fixed are in the commit history of pull request 190.
