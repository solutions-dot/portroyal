# Animal models

`quaternius-donkey.glb`, `quaternius-cow.glb`, `quaternius-bull.glb` and `quaternius-horse.glb` are from the
"Ultimate Animated Animal Pack" by Quaternius (https://quaternius.com/packs/ultimateanimatedanimals.html),
released under CC0 1.0 (public domain, https://creativecommons.org/publicdomain/zero/1.0/). No credit is required;
we credit Quaternius anyway in the games' docs.

They are the unchanged pack files (glb export), taken on 27 November 2026. `tools/animals/pack_animals.mjs` packs
them into `shared/models/`; `engine/beasts.js` and `engine/mule.js` smooth, colour, scale and animate them.

`maxdesign-dog.glb` is "Dog animated" by MAXDESIGN-3D (MAXDESIGN) on Sketchfab, https://sketchfab.com/3d-models/none-21b7336c58a442578ab88fc47233ef11, licensed **CC BY 4.0**
(https://creativecommons.org/licenses/by/4.0/): credit is required in every game that shows it. Downloaded unchanged on 28 November 2026 with the
owner's account token. Chosen as the nearest to a common brown Jamaican yard dog (a lean, short-coated tan mongrel). Not yet packed or used: see
docs/TODO.md, "A brown yard dog".

`piaheugel-hen.glb` is "Halva the Chicken" by Pia Heugel (piaheugel) on Sketchfab, https://sketchfab.com/3d-models/halva-the-chicken-ab37ae9021dc4aa29c4cee9778646470,
licensed **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/): credit is required in every game that shows hens. Downloaded unchanged on
11 December 2026 with the owner's account token (owner: "lets create better hen models for the engine for use in all the games"). A painterly
low-poly hen (4,974 triangles) with one idle clip. `tools/animals/pack_animals.mjs` packs it into `shared/models/hen.js` (colour picture only, 512
pixels); `engine/animals.js` `hen()` uses it in every game.
