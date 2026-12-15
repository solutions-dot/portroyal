# Hair: how it is drawn, and how it was worn

This page covers two things:
- how the engine draws hair (`engine/look.js`, `addHair`);
- which styles fit each period of Jamaican history, with sources.

The owner asked for it on 15 December 2026 ("for the hair, please study caribbean / african american hair styles"). Read it before giving a person hair, and follow it with rule 3: a style shown in a game must fit its time and place.

## 1. How hair is drawn

Each head of hair is one shell over the head, with one material named `Hair` (or `HairLong`, `Bun`, `Puffs`, `Locs`, `Beard`, `Moustache`, `Brows`). There is no texture, so the shader draws the strands, from the body's rest shape.

Each body has a **hair kind**. `tools/people/hair-kinds.mjs` reads it from the recipes and writes it to `engine/hair-kinds.json`; `engine/loader.js` puts it on the material as it loads. Run the tool again after adding or changing a recipe:

```bash
node tools/people/hair-kinds.mjs
```

| Kind | Who | How it looks |
|---|---|---|
| `coil` | African-textured hair: a recipe with `african` 0.5 or more, or `afro`, `puffs` or `plaits` | Matte, with a soft, broken sheen: tightly coiled hair has low lustre because its fibres do not lie in one line, so the light breaks up instead of running in a band. A fine texture, a few faint glints, and a soft, fuzzy outline. |
| `straight` | Straight or wavy hair (every other recipe) | A strand shine that runs across the head, a white one and a warmer one in the hair's own colour. |
| `slick` | Hair combed flat with oil or pomade (`slick` in the recipe: Mr Sangster) | Smooth, with a soft glossy band that follows the comb, and the clumps mostly smoothed away. |
| `soft` | A body no recipe names | The in-between look. |
| `beard` | Every `Beard`, `Moustache` and `Brows`, whatever the hair on the head | Short close hair: a soft sheen, no warm rim, and the outline thins out into the skin. Until 15 December 2026 a beard took the head's kind, so a man with coiled hair had an orange fuzzy rim round his beard. The soft outline needs a beard built flush with the skin at its edge (`tools/selassie/imperial_face.py`, 15 December 2026). |
| `locs` | A `Locs` material (the Rastafari locs of The Emperor's Arrival, `tools/selassie/locs.py`) | Rolled ropes: matte, a soft sheen along each lock, a little of its own colour and only a faint grain (the coiled kind's fine grain read as static on them). |

The numbers for each kind are in `HAIRP` in `engine/look.js`. They were judged by eye on 15 December 2026, on Kofi, Abba, Mr Sangster, a woman with an afro (`ss_worker`) and a girl with puffs (`girl`). A stronger white shine read as grey hair on black hair, and brighter glints read as silver specks.

**Afros, puffs and other coiled styles** (tuned on 15 December 2026 at the owner's word, "the afros and other recent styles"; looked at on `aj_crew2`, `aj_crew5`, `rh_warden`, `wr_asha18`, `wr_girl18`, `woman2025`, Kofi and Mr Sangster, against the original look):
- the tops of the coils and their glints take the hair's own warm colour, and the light and dark texture is soft and mostly darkens, so black hair stays black (at full strength it read grey and speckled);
- **a fuzzy outline:** at the very edge, seen side on, small fixed spots of the hair (a few millimetres, the size of coils) are left out, so an afro or a puff has a soft outline instead of a hard shell, and a puff's flat faces show less;
- **a soft hairline:** `engine/hair-edge.js` finds where each hair shell ends (forehead, temples, ears, nape) as the body loads, and the same spots thin the hair there over 2 to 4 cm, so a little skin shows through, as with a real hairline. Wider read as a pale band on the brow.
Both only up close, where a spot is a pixel or more, and with no see-through drawing, so nothing flickers. `?nohairedge` turns them off.

**What the shader cannot change** is the shape. The 2018 afros (`rh_archivist`, `rh_warden`, `ss_worker`, `wr_asha18`, `wr_woman18`, hair volume 0.3) are short natural styles, and only Air Jamaica's `aj_crew2` (0.75) and `aj_crew5` (0.55) are bigger. A fuller afro needs a builder change and a rebuild. `aj_crew5`'s hair colour in its recipe is a grey-brown (62, 58, 52), so it still reads a little grey: check it is meant to be.

Things to know:
- **On phones, hair is joined into the clothes** to save a draw call (`engine/joinbody.js`, `HAIR_APART_NOW`), so a phone draws it plainly, under the clothes' material. On computers it keeps its own material and gets everything above.
- **Review sheets count as phones** because their cells are small. Pass `nojoin=1`, or the hair change will not show:

```bash
node tools/review/people-sheet.mjs sangster sangster1967,ss_worker,girl out.png views=face,face34,back nojoin=1
```

- Debug flags:
  - `?nohairshine` turns the shine off; `?nohairedge` the fuzzy outline and the soft hairline.
  - `?hairview` paints hair by kind: coil red, straight green, slick blue, unknown white.
  - `?oldlook` turns off every part of the 15 December trial at once.

## 2. What the body builder can make now

These come from `tools/garvey/era.py`:
- the default close crop, made fuller with `hairvol`;
- `afro`;
- `puffs` and `plaits` (a girl's two puffs or two plaits, each with a ribbon);
- `straight`, which can fall to the shoulders with `hairfall`;
- `slick`, `brush` and `bun`;
- head ties and hats;
- Haile Selassie I's own locks (`tools/selassie/locs.py`).

**Not yet built:**
- cane rows (the Jamaican word for cornrows);
- many small plaits for a girl, and box braids;
- two-strand twists;
- Bantu knots;
- short locks for the 1950s, and longer locks for the 1970s onwards;
- pressed hair pinned in a roll or bun;
- set waves and pin curls (1940s to 1960s);
- a low fade (2000s onwards).

Each new style needs a builder change and the bodies built again (Blender and MakeHuman, `docs/PIPELINE.md`), then a full check (rule 15).

## 3. Styles by period

The research was done on 15 December 2026. Tags give how strong each source is: **[P]** primary (a period text or image), **[A]** academic, **[M]** museum or archive, **[Pop]** a popular article. **CHECK** means look at the image yourself before modelling from it.

**No Jamaica-specific study of hair was found for most periods.** The best-sourced points are the Rastafari locks timeline and the modern school rules. Older images are mostly from other islands, and much of the 20th-century detail is from the United States. Treat the US material as a guide, not as fact for Jamaica.

### 1690 to 1773 (Port Royal, Kemp's Hill, Pirates of Negril, Nanny Town, Tacky's War, The Mad Master)

- **Men:** mostly close-cropped or shorn, often under straw or felt hats in the field [Pop].
- **Runaway notices** record variety [P, through a transcription by Chambers; the newspaper and date are not yet checked]:
  - a man who "pays great attention to his hair, which was generally plaited at the temples";
  - a man with "remarkably bushy hair".
- **New arrivals:** captives' heads were commonly shaved before the crossing, so a newly sold African can have a shaved or very short head. This is from secondary sources only (Byrd and Tharps 2001, quoted by Nabugodi, UCL) [A].
- **Women:** a cloth tied round the head in almost every case. Field workers wore plain coarse cloth, with plaits, twists or thread-wrapped sections under it [Pop]. The academic source for Jamaica is Buckridge, *The Language of Dress: Resistance and Accommodation in Jamaica* (2004) [A, not yet read].
- **Free women of colour:** finer, brighter, more elaborate wraps, often with a hat on top. Agostino Brunias's paintings (about 1770 to 1796) [M] show this, but they show Dominica and St Vincent, not Jamaica, and may be idealised. CHECK.
- **Children:** short hair or small plaits. No Jamaican source was found.
- **Maroons:** no description of Maroon hair was found in Dallas (1803) or elsewhere. The only image is Raimbach's engraving "Leonard Parkinson, a Captain of the Maroons; taken from the Life" (1796, British Library) [P]. CHECK it before modelling Maroon men.
- **Akan (Coromantee) people in Tacky's War:** no sourced hairstyle was found. Do not invent one.

### 1799 to 1865 (The Shark Papers, Morant Bay)

- **Women:** head handkerchiefs everywhere.
  - M. G. Lewis, writing of his estate in 1816, saw old women with "heads bound round with different-coloured handkerchiefs" [P].
  - Isaac Mendes Belisario, *Sketches of Character* (1837 to 1838) [P/M], especially the Milkwoman, Water-jar sellers and Creole Negroes plates: women in head ties, some with straw hats over them. CHECK the plates.
  - Market women carried loads on the head, over a tie or a pad.
- **Men:** short cropped hair; older men often bearded; straw or felt hats. CHECK the George William Gordon photograph Morant Bay already uses.
- **East Indian Jamaicans** (from 1845): long hair with a centre parting, a plait or a bun, and a veil (National Library of Jamaica photographs of the 1890s) [M].
- **Chinese Jamaican men** (from 1854): a queue (a long plait) until about 1911 is likely from general Qing practice, but not confirmed for Jamaica.

### 1900 to the 1930s (Bog Walk, Garvey, Sangster in 1933)

- **Town women:** hair pressed with a hot comb and pomade, then pinned into a bun or roll, under hats. Hot combs were on sale from the 1870s. Madam C. J. Walker toured Jamaica, Cuba, Haiti and Panama in November 1913 and had agents in the Caribbean [Pop]. Pressing in Kingston by the 1910s and 1920s is reasonable, but no Jamaican source was found for it.
- **Country and market women:** head ties, straw hats, loads carried on the head ("Going to Market", Valdez Collection, National Library of Jamaica) [M].
- **Men:** short and close cut, often with a side parting, sometimes a moustache; straw boaters or felt hats [Pop].
- **Children:** girls in several plaits, boys cropped. This is assumed; no source was found.
- **Garvey:** his paper, the *Negro World*, is reported to have refused adverts for hair straighteners and skin bleach [Pop, one university overview]. Confirm this in the Garvey Papers before any game says it.

### 1940s to 1960s (Windrush, Kendal, Star Ariel, Helsinki, Independence, The Emperor's Arrival, Sangster)

- **Women:** pressed and curled hair, pin curls, set waves, Sunday hats.
  - Jamaican migrants took hot combs and curling irons to Britain. The comb was heated on the stove, and "it was often your mother, holding your head in place" (Hackney Museum, oral history) [M].
  - The 1955 "Ten Types, One People" contestants had "delicately curled tresses" [A, citing Rowe 2013].
- **Men:** short tapered cuts, often parted; trilby and fedora hats (London Museum) [M]. The conk (chemically straightened hair) is well documented in the United States from the 1940s to the early 1960s, but no Jamaican evidence was found, so use it rarely, if at all.
- **Rastafari locks** [A: Chevannes, *Rastafari: Roots and Ideology*, chapter "The Origin of the Dreadlocks", read through summaries]:
  - The Youth Black Faith brought them in during the late 1940s (often dated 1949), first among a militant few.
  - The movement split into "Dreadlocks" and "Combsomes"; the Combsomes were gone within a decade.
  - *The Star* reported "eighteen Dreadlocks" arrested on 6 October 1954 (cited in a student paper).
  - The University College of the West Indies report of 1960 (Smith, Augier and Nettleford) has a section on "Beards and Locks" [P, not yet read].
  - Police forcibly cut locks after Coral Gardens in 1963, and in earlier raids in the 1950s [Pop].
- **What this means for the games:** in 1949 to 1957, locks are rare and short, and worn by young men. In 1962 to 1966, they are a visible minority, with bearded "combsome" brethren alongside.

### 1970s and 1980s (Mr Brown, Eventide, Tivoli)

- **The Afro** became political after the Rodney protests of 1968. Walter Rodney wore one, and Beverley Manley's high Afro in the 1970s "sparked uproar" [Pop].
- **Locks** spread with roots reggae through the 1970s, often under knitted tams. A 1978 Ministry of Education circular (33/78) dealt with schools that refused Rastafarian children unless they cut their hair [P].
- **Also seen:** pressed or relaxed hair, cane rows and plaits.
- **The Jheri curl** was a US product (the "Curly Kit", 1980) [Pop]. Its use in Jamaica in the 1980s is plausible but unconfirmed. The National Library of Jamaica has 1980 *Daily News* hairstyle photographs worth checking [M].
- **Eventide residents, 1980:** short grey hair, pressed hair, head ties and hats (assumed).

### 2000s to 2020s (Air Jamaica 2010, Tivoli 2010, Melissa 2025, every "today" scene)

- **Women:** relaxed hair, weaves, wigs, braids and box braids, locks, and natural hair (a short Afro, puffs, twists), and short cuts.
- **Men:** low cuts and fades, bald heads, locks and twists.
- **School rules:**
  - The Ministry's 2018 guidelines left the detail to schools. Boys' hair length and "faded haircuts, mohawks" were the flashpoints [P].
  - Kensington Primary refused a girl with locks. The Supreme Court upheld the school in 2020; the Court of Appeal ruled in July 2024 that her rights had been breached [P].
  - The *Gleaner* reported in April 2026 that many early-childhood schools allow cane rows and twists for boys and girls, that boys' hair is still tightly regulated, and that locks are mostly limited to Rastafarian students [P].
- **For school children in 2010 and 2025:** girls in neat plaits or cane rows with hair clips; boys in a low cut.
- **Air Jamaica crew hair:** CHECK the airline's photographs; no source was found yet.

## 4. Myths and mistakes to avoid

- **Cornrows as escape maps:** fact-checkers rate this as folklore with no primary evidence (at most a Colombian oral tradition). Never state it as fact.
- **Knots in a head tie as a secret code:** thinly sourced, and French Caribbean if anywhere, not Jamaican.
- **Rastafari locks before about 1949**, on Maroons or on rebels of the 1700s: the link is modern.
- **Afros before about 1968**, for example in the crowds of 1962 or 1966.
- **Long, thick locks before the 1960s.**
- **"Madam C. J. Walker invented the hot comb"**: false.
- **That the British named "dreadlocks" during the Mau Mau war:** contested.
- **The word "wool" for hair:** Edward Long's racist term (1774). Never use it, even in the journal, except as a quotation that the page explains.

## 5. Sources

- Chambers, *Jamaica Runaway Slaves, 18th Century* (transcriptions; University of Florida Digital Collections). The server was down when we tried it, so the quotes above come from search snippets: read it before using them. https://ufdcimages.uflib.ufl.edu/AA/00/02/11/44/00001/JamaicaRunawaySlaves-18thCentury.pdf
- Nabugodi, "Afro hair in the time of slavery" (UCL). https://discovery.ucl.ac.uk/10180030/1/Nabugodi_Nabugodi%20Afro%20hair%20in%20the%20time%20of%20slavery%20Final.pdf
- Raimbach, "Leonard Parkinson, a Captain of the Maroons" (1796). https://www.understandingslavery.com/artefact/leonard-parkinson-captain-of-the-maroons/
- Brunias, free women of colour (Brooklyn Museum; Fashion History Timeline, FIT). https://www.brooklynmuseum.org/opencollection/objects/197252 and https://fashionhistory.fitnyc.edu/c-1770-96-brunias-free-women/
- M. G. Lewis, *Journal of a West India Proprietor* (1834; written 1815 to 1818). https://www.gutenberg.org/ebooks/54500
- Belisario, *Sketches of Character* (Yale Center for British Art). https://collections.britishart.yale.edu/catalog/orbis:4515511
- National Library of Jamaica Digital Collections. https://nljdigital.nlj.gov.jm/items/show/186 (East Indian women), /227 (Going to Market), /12048 (1980s hairstyles)
- Hackney Museum, Windrush fashion. https://hackney-museum.hackney.gov.uk/2025/04/29/windrush-fashion/
- London Museum, Windrush style. https://www.londonmuseum.org.uk/blog/windrush-style-psychology-identity-resilience
- Warwick, Jamaican beauty standards (Lindo). https://warwick.ac.uk/fac/arts/history/ghcc/blog/lindo_jamaican_beauty_standards
- Chevannes, *Rastafari: Roots and Ideology* (1994), read through summaries; *The Star*, 1954, cited at https://www.uvm.edu/~debate/dreadlibrary/eschert.html
- *Jamaica Observer*, Coral Gardens. https://www.jamaicaobserver.com/news/rastas-beaten-forcibly-trimmed-of-their-locks-after-coral-gardens/
- *Jamaica Observer*, Beverley Manley. https://jamaicaobserver.com/style/beverley-manley-afrocentric-icon-in-hair-fashion
- Ministry of Education, Dress and Grooming Policy Guidelines (2018). https://moey.gov.jm/wp-content/uploads/2018/09/Dress-and-Grooming-Policy-Guidelines-September-2018.pdf
- Virgo v. Board of Management of Kensington Primary School (Columbia Global Freedom of Expression). https://globalfreedomofexpression.columbia.edu/cases/virgo-v-board-of-management-of-kensington-primary-school/
- *Gleaner*, "Strands of change", 12 April 2026. https://jamaica-gleaner.com/article/news/20260412/strands-change
- Snopes, cornrows as maps. https://www.snopes.com/fact-check/cornrows-maps-slaves/
- For drawing Black hair in 3D: Darke, Olander and Kim, "More Than Killmonger Locs: A Style Guide for Black Hair (in Computer Graphics)", SIGGRAPH 2024. https://par.nsf.gov/servlets/purl/10637184
- For drawing Black hair in 3D: Dove and the Open Source Afro Hair Library, the "Code My Crown" guide (2023), with sculpts of braid-outs, wash-and-gos, two-strand twists, Bantu knots and Afro puffs. The library's models may be used with conditions: read its licence before using any.
- Cosmetic science on curly hair's low lustre: McMullen and others, *Journal of Cosmetic Science*.

Neither 3D guide could be downloaded here (the files were too big or refused), so they have not been read in full yet.
