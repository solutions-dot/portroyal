# Sketchfab shortlist for the horse racing and Mary Seacole games (2 December 2026)

Owner, 2 December 2026: "please check sketchfab for models if needed."

## Update (2 December 2026, later): downloaded

The owner signed in to Sketchfab and the token was saved through the secure form, so the download API now works. I looked at every shortlist thumbnail and **downloaded the eight that fit** (stable, binoculars, trophy goblets, two mortars and pestles, two oil lamps, field cannon) into `shared/sources/sketchfab/`, with their credits in `shared/sources/sketchfab/CREDITS.md`. The rest were rejected after looking (see that file). Anything still wanted can be fetched the same way.

## What I could and could not do (before the token)

- I searched Sketchfab's public search API for **downloadable** models and kept only **CC0, CC BY and CC BY-SA** (never NC or ND, because the build changes models). I also dropped anything over 150,000 faces, because performance matters on phones (rule 5; `docs/PIPELINE.md`).
- **I cannot download from Sketchfab.** The download API answers 401 without a logged-in account token, and none is set up here. So these are leads. **The owner downloads a model (glTF or GLB) and puts it in the repo**, as was done for the Air Jamaica DC-8 (`docs/games/air-jamaica.md`, manilov.ap, CC BY 4.0). Tell me which, and I will measure, clean, scale, re-colour, pack and credit it, with the credit in the game's credits, as for the DC-8.
- **I have not looked at any of these models.** Names and face counts came from the search results. Judge each from its page before choosing. **Rule 3** says a real ship, vehicle, building or uniform is modelled on sources for that very thing, so a generic model is a stand-in, to be listed as work to do, or kept as a measuring reference like the DC-8 was. Search results were thin for 1850s and Jamaican subjects (nothing useful for "Crimean", "Panama", a Victorian field hospital or a dugout canoe).
- **Our own horse is the better start for the racing game.** `shared/sources/animals/quaternius-horse.glb` (CC0) already has Gallop, Gallop_Jump and Jump_toIdle, and the game's riders and tack are built for it (`engine/beasts.js`). Use a Sketchfab horse only as a look reference.

## Horse racing

| Wanted | Candidate (maker) | Licence | Faces | Link (model id at the end) |
|---|---|---|---|---|
| Animated horse, for reference (28 clips, to look at) | "Horse" (henry_7) | CC BY | 30,750 | https://sketchfab.com/3d-models/none-a6f860e43e364619bccb174a1ac7d0c9 |
| Racecourse layout reference (a modern track, Australia) | "Royal Randwick Racecourse" (pikupila) | CC BY | 59,538 | https://sketchfab.com/3d-models/none-19666b311b5b46e793063e92c9fb6fa4 |
| Starting line and stands, simple | "Starting Line" (Yanez-Designs) | CC BY | 4,248 | https://sketchfab.com/3d-models/none-ecb35b3e5b424f9dbf54174e6c5907de |
| Carriage for the 1844 crowd (a general 19th-century type) | "19th Century Carriage" (DigitalGoblin) | CC BY | 4,580 | https://sketchfab.com/3d-models/none-db4460e67e164cdcb33b0c3ba31c641d |
| Carriage, more detail (heavy: decimate first) | "Victorian Carriage (horse buggy)" (one_vertex) | CC BY | 195,888 (over the cap) | https://sketchfab.com/3d-models/none-d94491bf77cb4db294aa02cf19866eb4 |
| Stable block | "Small Stable" (rhcreations) 964 faces; "Stable" (Meee) 782 faces; "Stable Yard" (TheAvatar) 48,778 faces | CC BY | as listed | https://sketchfab.com/3d-models/none-4c6bfa347deb4a7b929a7628be255eb4 , https://sketchfab.com/3d-models/none-5cf7f0343e464c0b9c54bc394872aee0 , https://sketchfab.com/3d-models/none-96e7a6076a464154bbb34fd1ed6b60c1 |
| Timing: a vintage stopwatch | "Vintage stopwatch" (derayyyn) | CC BY | 6,192 | https://sketchfab.com/3d-models/none-bd7eb84c034745538d1cdaf29a3a764e |
| Binoculars for the stand | "Binoculars" (eprdox) | CC BY | 3,008 | https://sketchfab.com/3d-models/none-67a883953785434aac3bc9f5aa1db760 |
| A prize cup | "Antique Trophy Goblets" (Mad_Lobster_Workshop) | CC BY | 28,248 | https://sketchfab.com/3d-models/none-07b46238d3d34842af48ad817f38f341 |

Not found: a Jamaican grandstand (the old Knutsford Park stand, Caymanas Park's stand), a totalizator board or tote window, racing silks, a starting stall of the 1950s. These must be built from photographs (rule 3). The owner may hold such pictures. "Jockey of Artemision" is an ancient bronze statue and "Churchill Downs" is an American track: neither fits.

## Mary Seacole

| Wanted | Candidate (maker) | Licence | Faces | Link |
|---|---|---|---|---|
| Mortar and pestle for her herbs | "Mortar and pestle" (Teslov) | CC BY | 528 | https://sketchfab.com/3d-models/none-d458e4aa44ec497a8ea4917d4152f617 |
| | "Pestle And Mortar" (FlukierJupiter) | CC BY | 2,808 | https://sketchfab.com/3d-models/none-923082ddddf64fbe8b2548e5819bad53 |
| Oil lanterns for the wharf and the hotel | "Oil Lantern" (foon.) | CC BY | 3,720 | https://sketchfab.com/3d-models/none-900a4313d74f4a30b835832671706f39 |
| | "LP_Oil_Lantern" (Vitor.Gomes1) | CC BY | 4,042 | https://sketchfab.com/3d-models/none-fcf1353213994bf8ba3ae9c2d966b5b3 |
| An army cannon at the Redan, distant only | "cannon" (han) | CC BY | 11,298 | https://sketchfab.com/3d-models/none-0e72e8d5951b45faaaccc721d92e5076 |
| Transport and river steamers (type unknown, check) | "Steamship sultana." (Bunnysalad) 6,208 faces; "Paddlewheels" (trinityscsp) 19,834 faces with 1 animation | CC BY | as listed | https://sketchfab.com/3d-models/none-9e54220e2d15447e85946c653d8152c8 , https://sketchfab.com/3d-models/none-daecdf6053c44f66bff45317665a27de |
| A round tent (check it is a bell tent, not fantasy) | "Nomad's Haven" (mana5677) | CC BY | 16,758 | https://sketchfab.com/3d-models/none-d401552b1f414652a6220f18cc35217f |
| A soldier, for reference only (era unknown, check) | "British Soldier" (doctortex) | CC BY | 25,149 | https://sketchfab.com/3d-models/none-38b98a0222ff41acbe9bad7fe31c4b6c |
| A Victorian dress, for reference only | "Dress of a poor woman - Victorian era" (tijerin_art) | CC BY | 62,502 | https://sketchfab.com/3d-models/none-1f10c47b2a1c47f5bbf75f5016ca4b68 |

Notes:
- **People are not taken from Sketchfab.** Every person in the games comes from the shared builder and `tools/<game>/people/` recipes, so they animate, wear period cloth and pass the people checks (`docs/PEOPLE.md`, rule 15). Sketchfab dresses and soldiers are only a reference for cut and colour.
- **Hospital beds:** the candidates are modern. The Crimean hospital at Scutari used plain cots and straw, so build from Fenton's and the *Illustrated London News* pictures instead.
- **The British Hotel and Spring Hill** are a particular timber store and huts (her book, chapters X to XII; Fenton's photographs). Build them from those sources.
- **Panama (Cruces, Gorgona, the Chagres boats)** and **Kingston about 1840 to 1850:** nothing usable was found. Build from the book and from period prints.

## Credits (required, CC BY)

Each model used must be credited in the game's credits and in its doc, in the form "Title" by maker, link, licence, and whether it was changed (as the DC-8 is credited). CC BY-SA models would force the changed model to be shared under the same licence, so avoid them unless the owner agrees. Keep each original in `shared/sources/` with a `LICENSE.md`, as the animal pack has.
