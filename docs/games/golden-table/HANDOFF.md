# The Golden Table: hand-off

Start here if you pick up this game. The game record is `docs/games/golden-table.md`; the script is `script.md` (made from the game files); the people are in `people.md`.

## Where things are

| File | What it holds |
|---|---|
| `games/golden-table/src/content.js` | Chapters, people's names, every talk, journal pages, sources, the film cards, the quiz, the sort, the films (captions and camera shots). |
| `games/golden-table/src/steps.js` | The steps of the story, the carry tasks (yoke, lantern, book) and the close-up looks. |
| `games/golden-table/src/places.js` | The five places (river, farm, hole, bank, library), their films and look animations (`Q.films`, `Q.reveal`). |
| `games/golden-table/src/table.js` | The gold table and the shared water effects: shafts, ripples, motes, glow. |
| `games/golden-table/src/cast.js` | Which borrowed body each person wears, hats, hidden garments and colours. |
| `games/golden-table/src/props.js` | Lantern, yoke, book, paddle, the held things, the written pages. |
| `games/golden-table/src/main.js` | The kit's game loop (from Pirates of Negril), with the far ridges and the Activities added. |
| `games/golden-table/site/scores/` | The four film scores (`tools/audio/make-score.py golden-table`). |
| `tools/golden-table/` | The recipe and build scripts for the one new body, the river maid. |

## Build and check

```bash
node tools/build.mjs golden-table --dev
python3 -m http.server 8765
node tools/review/run-test.mjs golden-table audit,held,layout,cloth,walkers,skin,flow,resume
```

A picture of any moment: `?shot=<step>`, `?shot=film&key=<noon|hole|rise|end>&at=<seconds>`, `?shot=look&key=<look>&at=<seconds>`, `?shot=people`. The autoplayer: `?auto=1`.

## Open work

- **Sources:** Banbury (1894) and Black (1952) are not read. Chase them before adding any detail from them.
- **Review:** a Jamaican folklorist or storyteller should read the tale scenes, the river maid and the journal.
- **Voices:** none yet. Cast with the owner first (`docs/AUDIO.md`, section 1). Every line already goes through `createStoryVoice`, so clips only need recording, balancing and indexing.
- **Bodies:** the faults and gaps listed in `people.md` (borrowed bodies of a near period, not modelled on this story's own sources) need the owner's word.
- **Kemoy** is the player and is never seen, so no body was used for him.
