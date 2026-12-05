# Vehicle models

Real 3D models of real vehicles, downloaded from Sketchfab on 28 November 2026 with the owner's account token. Each is licensed **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/): credit is required, and every game that shows one credits it. They are the unchanged downloads (glb). `tools/vehicles/pack_cars.mjs` packs them into `shared/models/car_<key>.js` (turned, scaled to the real length, simplified, pictures shrunk); `engine/carmodels.js` loads them.

| File | Used as | Title on Sketchfab | Author | Link |
|---|---|---|---|---|
| `ford-anglia-lowpoly.glb` | Ford Anglia 105E | Ford Anglia lowpoly for 3D-printing | fishermans garage (fishermans) | https://sketchfab.com/3d-models/ford-anglia-lowpoly-for-3d-printing-54a21e468f9a49e699bd04bd486042dd |
| `mini-cooper-mk1.glb` | Mini (Mk1) | Mini Cooper Mk1 | Ivan_WSK (ivan-wsk) | https://sketchfab.com/3d-models/none-0b032262d5a34360ae55390eb23b36f7 |
| `vaz-2101.glb` | Lada 1200 (VAZ-2101) | Vaz 2101 (LOW POLY) | Lertys245 (Lertys245) | https://sketchfab.com/3d-models/none-8b432383935144049c9bf6f70a756a2d |
| `toyota-hiace-2004.glb` | Toyota Hiace minibus | Toyota Hiace 2004 | Abdelrahman Elbaqsawi 🇵🇸🇪🇬 (abdelrahmanbesso82) | https://sketchfab.com/3d-models/none-0b7aa3f313e5469f83d6bf03a88299d1 |
| `toyota-corolla-e140.glb` | Toyota Corolla saloon (stand-in: its nose is the 2014 on Corolla, later than Tivoli's 2010) | TOYOTA COROLLA ALTIS | rmihir560 | https://sketchfab.com/3d-models/15ae0098aa2b4d83814911b1c6d6a677 |
| `toyota-hiace-2013.glb` | Toyota Hiace van | Low Poly 2013 Toyota HiAce | Alvin.Woodly (Alvin.Woodly) | https://sketchfab.com/3d-models/none-f83b4ed4d8534efb81def77b6c1b642d |

Looked at and not used: a 1963 Volkswagen Beetle and a 1987 Toyota Corolla whose material names suggest they were taken from commercial games (their CC BY labels may not be the uploader's to give), a photogrammetry scan of a derelict Morris Minor tourer (too rough, and a wreck), and American buses of the 1940s and 1950s (not Jamaican).

## Added 4 December 2026 (Sketchfab, owner's account token, CC BY 4.0)

| File | Used as | Title on Sketchfab | Author | Link |
|---|---|---|---|---|
| `american-sedan-buick-1950.glb` | `buick1950` (an American saloon of 1949 to 1952, a Buick of its years) | FREE 1950s American Car (based on Buick) | robinmikart | https://sketchfab.com/3d-models/e1be185e76e24988ba7c2956c4fd2f1c |
| `american-sedan-packard-1955.glb` | `packard1956` (an American saloon of 1955 to 1956, a Packard of its years; two-tone) | 1955 American Sedan (Packard based) FREE | robinmikart | https://sketchfab.com/3d-models/28d583f8d4bd4ce39dac2869fb77a197 |
| `rover-p4-1960.glb` | **used** (4 December 2026): the Rover has a colour at each point (repainted in the game by `vpaint`) | Rover-P4 1960 lowpoly for 3D-printing | fishermans (fishermans garage) | https://sketchfab.com/3d-models/61d0324d6bed45dcbc353c7da685671d |
| (`austin-morris-1100.glb`, removed 5 December 2026) | **rejected** (owner: "it looks awful"): one mesh, one material and no separate glass, so its windows could not be drawn right | Austin/ Morris 1100, fishermans | | https://sketchfab.com/3d-models/09398b6e4917413c83fdec3deddfe58d |

Number plates and maker's badges in these models are hidden in code (`engine/carmodels.js` `prepare`). Looked at and not used: a Morris Minor tourer scan (weathered, a convertible), the 1948 Morris Minor by Kryox Shade (1.3 million triangles, would not simplify below about 230,000), a 1963 VW Beetle with a surfboard rack and graffiti, a Wolseley 1000 (it is a Mini variant), a toy-like VW Kombi (carries a maker's badge). Still no model of: Austin A60 Cambridge, Morris Minor 1000 saloon, VW Beetle of the 1960s, Ford Cortina Mk 1, Vauxhall Victor, Ford Zephyr.

| `vw-beetle-1963.glb` | `vwBeetle` (a 1963 Beetle, packed as `car_beetle.js`, body paint takes the game's colour) | 1963 Volkswagen Beetle 1200 Deluxe | tangwang920 | https://sketchfab.com/3d-models/9e2a5d1e67ad4a21a8dc9f90914d08ad |
| `hindustan-ambassador.glb` | `morrisOxford` (the Hindustan Ambassador is the Morris Oxford III with its own grille, so it stands for a BMC family saloon of the Cambridge's kind; repainted by `vpaint`) | Hindustan Ambassador lowpoly for 3D-printing | fishermans | https://sketchfab.com/3d-models/785ce7f0e44b43e29245488458142bc4 |

Both CC Attribution. The weathered Morris Minor Tourer (artfletch, 7a20ff15) was used for a few hours on 4 December 2026 and taken out again: a scan, its lamps and underside read as rough (owner: "the car also looks rough.. underneath.. headlight etc"), and it cannot be repainted. Rejected: the rusty graffiti Beetle f03e5ba5 (a surf-rack art car), the 1948 Morris Minor 1000 (over a million faces), and the other Beetles (no paint material or too heavy). No Austin Cambridge model exists under a CC licence on Sketchfab (searched 4 December 2026), so `morrisOxford` stands in the lists where the Cambridge was.

**Ford Anglia, 5 December 2026:** the first Anglia here ("car ford anglia", by Grayson08) was removed. Its own description says it was inspired by Harry Potter's flying car, a cartoon, and it showed in the nose and wheels (owner: "the car in the scene is badly formed.. update the model"). The new one, fishermans garage's, is one mesh with a colour at each point; `tools/vehicles/pack_cars.mjs` (`anglia`) sorts those colours into the Rover's scheme (body, chrome, glass, tyres) in the car's own frame, with the wheel rings found from where the tyres meet the ground, and stretches it a little (the model is 1.29 m high; the 105E is 1.42 m).
