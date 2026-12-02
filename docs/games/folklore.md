# Folklore: the category and the standard every Folklore story meets

**Owner, 2 December 2026:** "Folklore" is a new category on the menu. Each Folklore story is **a standalone game**, not tied to any other. The first two are `docs/games/mr-brown.md` and `docs/games/golden-table.md`. The owner's rule for both: **they must have the standard** (dialogue, tasks, cinematic scenes, history, effects, and the rest). A Folklore story is a full game, not a text page with pictures.

## The category

- **Done (2 December 2026):** the genre chip `['folklore', 'Folklore']` is in `GENRES` in `menu/library.js`, with `tests/menu-library.mjs` and `docs/PLATFORM.md` updated. A chip shows only when a game the profile can see carries it.
- **The White Witch of Rose Hall is a Folklore story too** (owner, 2 December 2026): its card is `data-genres="mystery folklore"` (Mystery stays the main label shown on the card; swap the order to make Folklore the main one). It is Mature 13+, so the chip shows only in the Teens and adults profile until an all-ages Folklore game (Mr Brown) joins it.
- All-ages unless the owner says otherwise: no Mature 13+ label is needed for either of the first two.
- New games start from `games/_template/` (`docs/NEW_GAME.md`), with a card, a trailer later (`docs/PLATFORM.md`), and a row in `README.md`.

## The rules every Folklore story follows

1. **Told as folklore, checked against the record.** What people say is never shown as fact. Each story has a "what people say" half and a "what the record says" half, as Rose Hall does. Say what is unknown.
2. **Real sources, read.** Every fact is in the game's doc with its source, or marked fictional or general (`docs/STANDARD.md`, "Sources"). What was not read is listed.
3. **Fictional characters are labelled** in their journal page. Private people named in old newspapers are not used.
4. **No ceremonies shown** (Nanny and Xaymaca rule). No sacrifice, no obeah or myal rites, no spirit shown as a face or a body. A duppy is a chill, a shadow, a sound or a lantern.
5. **Difficult history is gentle** (`CLAUDE.md` rule 4): no one falls dead, nothing graphic, cut away before harm.
6. **Plain words for ages 6+** (rule 2): lines of about 12 words or fewer. Any Jamaican Patois in dialogue is a decision for the owner, and each phrase is checked against a source, never invented.
7. **Music and sound under every cinematic** (rule 16): an original score, no recording of any real song.

## The standard, as a checklist (all of it, for each game)

| Part | What it means | Where it lives |
|---|---|---|
| **Dialogue** | Short lines, one idea each, about 6 lines for a first talk, three people at most in a step, flavour lines for others. Imagined everyday words for real people, if any, are labelled in the journal. | `docs/CONTENT.md`; `docs/STANDARD.md`, "Story flow" |
| **Tasks** | A task must teach something a line cannot, shows its result on screen, someone reacts, no trips just to come back, something happens about every minute, a chapter takes 5 to 8 minutes. Written as a step table through `engine/story.js`. | `docs/STANDARD.md`, "Story first"; `?test=flow` = `FLOW 0` |
| **Cinematic scenes** | Black bars, camera glides, short story lines one at a time, the skip X, the What happened card (never read aloud), a quiet score ducked under speech, no warning card. | `engine/cine.js`, `engine/filmvoice.js`, `docs/ENGINE.md`; rules 4, 16, 19 |
| **Looking is a close-up** | When a goal sends you to look at, read, open or watch, the camera eases in, the thing does something, with sound, then the words. | `engine/lookshot.js`; rule 13 |
| **History** | A journal page for every person and place, "Dig deeper" for harder detail, sources in the facts doc, fictional people labelled, "We know it / A guess / Nobody knows" sorting where the record is thin. | `docs/CONTENT.md`; `engine/quiz.js` |
| **Effects** | Light that serves the story (noon, dusk, firelight, storm), sound under every place, dust, water, particles, weather. Never busy effects that hide the story. | `docs/ENGINE.md`, "Light that serves the story" |
| **Voices** | One voice at a time; every spoken line also on screen and works with sound off; hard names respelled in the voice script only. Cards, lines and looks through `createStoryVoice`. | `engine/storyvoice.js`, `docs/AUDIO.md`; rules 17, 18, 19 |
| **People** | Own recipes, skin in range, plain necklines, standing straight; every person looked at fully before "done". | `docs/PEOPLE.md`, `docs/STANDARD.md`; rules 9, 12, 15 |
| **Places and life** | Real places modelled on sources (rule 3), trees, ground and rocks from the shared engine, background people with something to do. | `docs/STANDARD.md`, "Places" and "Ambient life"; `docs/ENGINE.md` |
| **Navigation and controls** | Title: Start, Chapters, Exit. Exit beside the Journal. Same touch and key words. Tap a person to talk. Works on phones. | `docs/STANDARD.md`; rules 5, 11; `tests/controls.mjs` |
| **Checks** | `?test=audit`, `held`, `layout` (four sizes), `cloth`, `walkers`, `skin`, `flow`, `resume`, all 0 before work is called done; the autoplayer on every chapter; screenshots of the changes. | `docs/TESTING.md`, section 5; rules 6, 8 |
| **Docs and menu** | `docs/games/<game>.md` with sources, checks and what is left; a menu card and a `README.md` row. | `docs/PLATFORM.md`; `docs/NEW_GAME.md` |

## The entertainment bar (owner, 2 December 2026)

"We want dramatic scenes, great special effects and an entertaining story." A Folklore story is a thrill first and a lesson second, never the other way round. Each one must have:

- **A real hook in the first minute**, a spooky or funny moment that makes a child want to know what happens (a rumour racing down the street, a gold shape under the water).
- **Dramatic scenes** built like short films: tension, a held breath, a payoff, a cut. At least one per chapter, with the camera, light and sound all doing work. Scares are the kind a child enjoys: suspense, a chill, a shadow, a sudden sound, then relief or a laugh.
- **Special effects that earn their place:** light that changes with the mood (noon glare, dusk, lantern, storm), dust, water, mist, wheeling John Crow shadows, sound that swells and drops, small slow-motion beats at the peak. Check each by eye (rule 14); an effect that hides the story is cut.
- **Surprises and humour.** Duppy stories are told for fun. Let the storyteller joke, let the rumour get ridiculous, let a character be wrong in a funny way, and keep a twist for the end.
- **Still inside the rules:** nothing graphic, no one hurt on screen, no ceremonies, no spirit with a face or a body (the rules above). The drama comes from what is *not* shown. Rule 14 still holds: no busy work, and every task has something real to see or do.
- **The check:** play each chapter and ask whether a child would want the next one. Time it (5 to 8 minutes) and note any flat stretch.

## Open choices for the owner

- Patois in dialogue (how much, and which phrases are sourced).
- Whether the storytellers are voiced, and by what cast (`docs/audio/HANDOFF.md`).
- The age label (all-ages assumed).
