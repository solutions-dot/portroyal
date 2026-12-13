# Independence: models, money and effects (plan, 8 December 2026)

Owner, 8 December 2026: detailed models, money included; reuse people where we can and do not make more than needed; environmental effects. Rule 3 applies to every real object: modelled on a source for that very thing; anything still a stand-in is listed here. Rule 10: any fix goes in `engine/`. Design only. Checked against the repo on 8 December 2026.

Photographs to model from, with their rights, are in `photos.md` (reference only; the NLJ must give permission before any is shown).

## 1. People: reuse first

| Who | Reuse | Change | New work |
|---|---|---|---|
| Trevor, 10 (1962) | `sel_boy66` (Selassie, 1966 boy, `upscale 1.26`) | 1962 colours and clothes; a plain shirt and short trousers | none expected |
| Trevor, 17 (1969) | `mb_schoolboy70` (Mr Brown, 1970 schoolboy, a copy of Selassie's boy) | long trousers, no school tie | none |
| Old Trevor, about 75 (2027) | an elder man from `tools/windrush/people` (`wr_elder18` or `wr_man18`) | recolour, grey hair | to confirm by looking (rule 15) |
| Grandchild (2027) | `wr_girl18` (Windrush 2018) or an Air Jamaica 2010 child | a school uniform | to confirm |
| Mum | `sel_mum66` | 1962 dress colours | none |
| Grandma Cissie | an elder-woman recipe from Selassie or Windrush | 1962 headwrap and dress | to choose by looking |
| Uncle Roy | `sel_crowdman66` or `sel_levi66` | work apron | none |
| Cousin Cliff, 15 | `sel_boy66`, taller | **Boy Scout uniform** | **new garment**: hat, neckerchief, belt, shirt and shorts or trousers, modelled on the NLJ and Observer photographs. Jamaica's Scouts in 1962 are not yet sourced; ask the owner or find a photo |
| Neighbours (Mr Dacres, Miss Ivy and about six more) | `sel_crowdman66`, `sel_crowdwoman66`, `sel_adina66`, `sel_vendor30` and their crowd copies | recolour | none |
| Stadium crowd (hundreds) | the existing `_crowd` variants of the Selassie and Windrush people | many colours | none; use `engine` crowd copies for phones |
| Police at the stadium | `sel_police66` | 1962 uniform check | to check against a photograph |
| Real people: Princess Margaret, Lord Snowdon, Sir Kenneth Blackburne, Bustamante, Manley, Sangster, Sealy, US Vice-President Johnson | **none exist in the repo** (only text mentions) | | **new faces and period clothes**, from NLJ and Gleaner photographs. Fewest possible: Bustamante and Manley (they speak) and the Princess, then the Governor-General. Sangster, Sealy and Johnson are distant figures or simple silhouettes. |
| Miss Lou, Eric Coverley, Ranny Williams | none | | **poster pictures only**, flat and in the engraving style, so no 3D bodies |

New bodies are kept to **four faces plus one Scout uniform**. Every one gets the full check of rule 15 and `tools/review/full-check.mjs`.

## 2. Money (the main new set of small models)

All objects are built in code (a lathe disc for a coin, a textured quad for a note), by one shared function in `engine/` so any game can use it (rule 10; Port Royal has only a coin on a desk today). Close-up quality: a raised rim, a worn bevel, a canvas-drawn engraved design as colour and bump maps, correct sizes. **Every size and design below must be checked at source before it is built** (the Bank of Jamaica Money Museum, Numista, the NLJ digital collection); the table says what is already sourced.

| Object | Used in | Known (read at source) | To check |
|---|---|---|---|
| Farthing, halfpenny, penny (Jamaican, with the Jamaican arms on the back; the penny and halfpenny since 1869, the farthing since 1880) | ch 6, 7 | the penny and halfpenny were cupro-nickel and weighed the same as the English ones (JIS); first issued 1869 and 1880 (BOJ) | diameters, the head side (Queen), dates seen |
| Threepence, sixpence, shilling, florin, half crown, crown (British coins, legal tender since 1840) | ch 6, 7 | the list (JIS) | designs on the sides in use in 1962 |
| Notes: 5 shillings (red), 10 shillings (purple), £1 (green), £5 (blue), the Queen's picture, signed Stanley W. Payton; issued from 1 May 1961 | ch 6, 7 | colours, the Queen, the signer (JIS) | size, layout, wording, the arms, the back |
| 1969 coins: 1c ackee, 5c crocodile, 10c lignum vitae, 20c blue mahoe, 25c doctor bird; the Jamaican arms on the front | ch 7 | the five symbols and the arms (JIS, BOJ) | sizes, edges, metals |
| 1969 notes: 50c Garvey, $1 Bustamante, $2 Bogle, $10 Gordon | ch 7 | the portraits (JIS) | colours, size, layout |
| Reuse of faces on notes | | Bogle and Gordon: the images the owner accepted for `morant-bay`; Garvey: the Garvey game's face; Bustamante: new | |

- **Shop counter** (one prop): a wooden counter with a coin dish, a brass scale and glass jars of sweets, the same in 1962 and 1969, so the change shows. Prices as remembered in JIS (attributed): two bars of soap sixpence; a farthing's sweet.
- **Stand-in rule:** until a sizes and designs check is done, coins are plain discs and notes plain colour cards, and this page says so.

## 3. Places and props: reuse first

| Thing | Reuse | New |
|---|---|---|
| Kingston lanes and yards (1966, 1970) | `games/selassie/src/kingston.js`, `kingston-props.js`, `yard.js`, `lane.js` of Mr Brown | re-dress for 1962: bunting, flags, the print shop |
| Bunting and flags | `bunting` code in several `gfx.js` files (Kendal's is the shared pattern); `engine/cloth-wind.js` | the **Jamaican flag** (new, modelled on the OPM description and photographs) and a 1962 Union Jack |
| Cars | `engine/cars.js` (1960s: Morris Oxford, Ford Anglia, VW Beetle, Mini, Rover P4, Buick, Packard) | none |
| Buses and trucks | `games/selassie/src/kingston-vehicles.js` (`cityBus`, `car`, a 1950s lorry) | a **float** (a decorated lorry: flags, ackee pods and lignum vitae branches, as the Gleaner photo shows) |
| Radio, a television | radios in Eventide and Melissa; the 1980 television in Eventide | **1962 radio** and **1963 television** (period models, from photographs) |
| Print shop | Garvey's print shop of 1908 (`games/garvey`, which already has type cases and a press) | re-date it to the 1960s (a newer press, posters); check against a photograph |
| Stadium | none | **the National Stadium, 1962** (new, large): the track, the stands, floodlights, the flagstaff, the Royal Box, the Olympic statue. Built from NLJ photographs. The biggest new model of the game. |
| School yard (1962 and 2027) | Eventide 1980, Mr Brown's school | a flagpole, a tree pit; the **blue mahoe** (engine `flora`) planted small, then fully grown for 2027 |
| Trees, hills, ground, grass, rocks | all from `engine/flora.js`, `forest.js`, `hills.js`, `ground.js`, `plants.js`, `rocks.js` (the shared set; never balls and half balls) | none |
| Bells and tin cans (1961 night) | none | small props, easy |
| Newspaper (the Gleaner front page of 20 September 1961), handbills | `engine/page.js` style pages | the front page as a readable close look, with real headline and numbers |

## 4. Environmental effects (reuse the engine; add few)

| Effect | How | New? |
|---|---|---|
| **The one-minute blackout and the floodlights returning** | stadium lights grouped so the whole lot goes off but the flagstaff spot stays; `engine/lightkind.js` | small; a shared "lights out" helper in the engine |
| **Fireworks** over the stadium | a shared sparks effect, built from `engine/blaze.js` sparks and `engine/flame.js` glow | **new, in `engine/`** (no firework effect exists today), so any game can use it |
| **Bonfires on the mountain peaks** on the night of 6 August | `engine/flame.js` and `blaze.js` | none |
| **Night lights on the bunting** | emissive bulbs on the bunting lines, a warm glow through the dusk | small |
| **A crowd breathing in the dark** | `engine/audio.js` ambience and a crowd bed; no extra code | sound only |
| **Flags and bunting in the wind** | `engine/cloth-wind.js` | none |
| **August light, heat haze over the lane, a clear night sky with stars** | `engine/sky.js`, `mist.js` | none (a light haze value) |
| **Bells carried island-wide** (the flight over the map) | a lookshot path (`engine/shotpath.js`) over a low island model with a bell icon lighting at each parish | one small island map, and a light-up effect |
| **Rain, storm** | none: nothing in the sources says the weather, so none is invented | |
| **A time-lapse on the same camera spot** (chapter 7) | the same camera, a day-night and a prop swap per year | small, in `engine/` |

## 5. Sound and music (rules 16 to 18)

- **Anthem (8 December 2026):** the owner supplied a clip, "Jamaica National Anthem with Lyrics" (mp3, 2:00, stereo, loud: -9.5 LUFS, peak -0.3 dB; it is two verses to the same tune: verse 1 to about 56 s, verse 2 after it, as in the lyric card the owner sent). **It is not in the repo**: the repo is public, the clip looks like the audio of a lyrics video, and its performer and rights are unknown. Before it can ship, the owner confirms who made it and that we may use it, or we use a cleared recording (the US Navy Band's, public domain as a performance, is on Wikimedia Commons: "Jamaica, Land We Love", performed by the United States Navy Band; the container was rate-limited when we tried). The composition (Sherlock, Lightbourne, the Poulles) has its own rights, and the Jamaican government's rules for using the anthem are not yet checked. **Rights:** the owner stated on 8 December 2026 that they have the rights to use the clip; the file stays out of the public repo until a game folder exists. **Built (8 December 2026, kept outside the repo):** both verses, voices removed (Demucs `htdemucs`, instrumental = drums + bass + other), mono, 64 kbps, -19.5 LUFS, peak -3.8 dBFS, **109.0 seconds** (the owner's length). The clip is 118.7 s of music, so it was trimmed: the 8.3 s intro of verse 1 is cut to its last 2.3 s (the file starts on a note, source 6.0 s), verse 1 runs to the verse boundary (source 55.7 s), then a short 80 ms crossfade skips verse 2's 8.3 s intro to its last 1.2 s (source 63.1 s) and verse 2 plays to the clip's own fade (source 118.3 s). A 4.2 s reverb ring-out follows, because the clip ends in a quick fade. The cuts were chosen by onsets, not by ear (no listening was possible), so the owner checks the join near 49.7 s and the ending. Earlier one-verse builds (56 s, 60 s, 65 s) were rejected as too short. Intended use: the full file for the midnight scene; a one-verse cut is available from the same stems. Game version (superseded by the 109 s file above where both verses play): one pass, mono, levelled to the story-voice level (about -19 LUFS), a short fade at the end, played through the audio master (`engine/audio.js`) and ducked under any speech.
- **Music:** original ska-style bed and dance music (no real song, as `soundsystem.md`). The film scores follow rule 16.
- **Voices:** every spoken line through `engine/storyvoice.js` (`SV`); the cast is proposed to the owner (`docs/audio/HANDOFF.md`). Real people's lines are read in a neutral voice, not an imitation.
- **Sounds:** bells and tin cans, a press, a crowd, a radio crackle, fireworks, bonfire crackle.

## 6. What is truly new (the short list)

1. The National Stadium, 1962.
2. Four real-person faces (Bustamante, Manley, the Princess, the Governor-General) and a Scout uniform.
3. The Jamaican flag and its bunting.
4. The money set, built once as a shared engine function.
5. A shared fireworks effect and a lights-out helper in `engine/`.
6. A small island map for the bells flight.
7. A 1962 radio, a 1963 television, a decorated float, bells and tin cans (the press and type cases come from Garvey's print shop).

Everything else is reused or recoloured. Before any building starts: the owner chooses the Scout photograph source; the leaders' faces and the stadium need pictures from the NLJ digital collection.

## 7. Added on 9 December 2026 for chapters 4 to 8 (stand-ins, to be replaced)

- **People:** Winston (`sel_boy66_c_crowd`, from Selassie 1966), the Scout leader (`sel_crowdman66_b_crowd`), Miss Campbell (`sel_crowdwoman66_crowd`), Grandpa Trevor in 2027 (`elderman2025`, from Hurricane Melissa) and two girls of 2027 (`girl_small`, Hurricane Melissa). All of them are packed copies already used elsewhere. **Stand-ins:** the Scout uniform (Cliff and the leader wear plain shirts), the school uniforms of 1962 and the clothes of 2027.
- **The National Stadium** (`src/stadium.js`): a general oval of cinder track, four stepped stands of boxes, an instanced crowd, a roofed main stand with a Royal Box (seven shapes, no real faces), four floodlight masts, a flagstaff carrying a Union Jack and the Jamaican flag, and fireworks (`engine/fireworks.js`). It is not copied from the real stadium: its plans and photographs are still to be read (rule 3).
- **The school** (`src/school.js`): a long board school with a veranda, a bell post, a flagpole, a trestle table, a planting spot and, in 2027, new paint, a covered court, a great blue mahoe and a plaque. General, not a real school.
- **Props drawn for the game:** the ticket (words from the National Library of Jamaica's ticket, number 12956), the five-shilling note, the dollar note and coins on the print shop's sill, the plaque, a television cabinet, the bonfire. The notes and coins are plain stand-ins.
- **Sound:** the anthem recording is the owner's (instrumental, both verses, 109 s; verse 2 starts at 49.7 s); the look sounds `cheer`, `fire`, `dig`, `boom` and `flag` are made in code (`engine/look-sounds.js`).
- **The two men in good suits** at the stadium rail (the lights look, chapter 4; 12 December 2026): `sg_mp63a_crowd` and `sg_mp63b_crowd`, two of the suited MPs of 1963 from Sir Donald Sangster: 48 Days, copied into `site/models/`. They stand in for Donald Sangster and Theodore Sealy with no faces of the real men, as the look's words say.
- **The film people of 1938 and 1961, the school girls and the band** (12 December 2026, copied into `site/models/`, listed in `FOLK_BG` and `LATE_BG` in `src/main.js`):
  - the 1938 street: `br_man33a_crowd`, `br_man33b_crowd` and `br_woman33_crowd` (Sangster's 1933 Black River), and `wr_kman48_crowd`, `wr_kwoman48_crowd`, `wr_kboy48_crowd`, `wr_kgirl48_crowd` (young Cissie) and `wr_kelder48_crowd` (Windrush's 1948 Kingston family);
  - the bells night of 1961, from Kendal's 1957 people: `man_work_lo` (also the 1938 street cleaner), `man_shirt_b_lo`, `man_elder_lo` (the bell ringer), `woman57_lo`, `woman57_b_lo`, `boy_b_lo`, `girl_b_lo` and `girl_small_b_lo`;
  - two more 2027 school girls, so no two alike stand side by side (`docs/PEOPLE.md` 5b): `girl_small_b_lo` and `girl_small_c_lo`;
  - the JCF Band: `sel_police66_lo` (Selassie), dressed in white with dark caps when the film plays (`jcfBand`, `src/filmfolk.js`).

  Each film names a 1966 crowd body to fall back on if its own has not loaded. Rule 15 full-check was run for every one of these in the clips it plays (see the review doc).
