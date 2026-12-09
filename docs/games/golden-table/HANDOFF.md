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

## Fixed by eye with the owner, 9 December 2026

- The golden table's legs: each leg now grows out of a solid base block on the pillar and ends in a pad on the ground (they stood beside the pillar as cut tubes).
- The yoke (`props.js` `yoke(seat)`): one arched beam with two neck hollows, a bent bow round each neck, pegs, a staple and ring. Every yoke is for a pair 1.2 m apart. The farm pair stand side by side in the pen facing the yard, and the carried yoke is laid on their necks.
- The farm hand no longer plays a rope-hauling clip with nothing in his hands; `PullRope` and `PullStop` were taken out of the game's clips.
- The boat by the pool is the engine's `rowBoat`; the dugout's rope coil was redone in `engine/boats.js`.
- Miss Pearl's lantern reads as a lantern (a clear globe with a flame inside, a dimmer glow) and stands on a flat stone.
- The gorge wall and the far trees: see "Scenes made for this game" in `docs/games/golden-table.md`.
- The dev test views never answered: this game's clip list is split into `start` and `later`, and the check read it as one list. Fixed in `src/dev.js`; audit, held and layout now run and report 0 in every place.

## Open work

- **Sources:** Banbury (1894) and Black (1952) are not read. Chase them before adding any detail from them.
- **Review:** a Jamaican folklorist or storyteller should read the tale scenes, the river maid and the journal.
- **Voices:** none yet. Cast with the owner first (`docs/AUDIO.md`, section 1). Every line already goes through `createStoryVoice`, so clips only need recording, balancing and indexing.
- **Bodies:** the faults and gaps listed in `people.md` (borrowed bodies of a near period, not modelled on this story's own sources) need the owner's word.
- **Kemoy** is the player and is never seen, so no body was used for him.
