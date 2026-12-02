# Folklore: the category and the standard every Folklore story meets

**Owner, 2 December 2026:** "Folklore" is a new category on the menu. Each Folklore story is **a standalone game**, not tied to any other. The first two are `docs/games/mr-brown.md` and `docs/games/golden-table.md`. The owner's rule for both: **they must have the standard** (dialogue, tasks, cinematic scenes, history, effects, and the rest). A Folklore story is a full game, not a text page with pictures.

## The category

- **Done (2 December 2026):** the genre chip `['folklore', 'Folklore']` is in `GENRES` in `menu/library.js`, with `tests/menu-library.mjs` and `docs/PLATFORM.md` updated. A chip shows only when a game the profile can see carries it.
- **The White Witch of Rose Hall is a Folklore story too** (owner, 2 December 2026): its card is `data-genres="folklore"` only (owner: Folklore only, no Mystery label). It is Mature 13+, so the chip shows only in the Teens and adults profile until an all-ages Folklore game (Mr Brown) joins it.
- **Every Folklore story is Mature 13+** (owner, 2 December 2026): hidden from the Kids profile, with the dark Mature 13+ card and a `data-warn` note, as Rose Hall is. That includes Mr Brown, so the Folklore chip shows only in Teens and adults.
- New games start from `games/_template/` (`docs/NEW_GAME.md`), with a card, a trailer later (`docs/PLATFORM.md`), and a row in `README.md`.

## The rules every Folklore story follows

1. **Told as folklore, checked against the record.** What people say is never shown as fact. Each story has a "what people say" half and a "what the record says" half, as Rose Hall does. Say what is unknown.
2. **Real sources, read.** Every fact is in the game's doc with its source, or marked fictional or general (`docs/STANDARD.md`, "Sources"). What was not read is listed.
3. **Fictional characters are labelled** in their journal page. Private people named in old newspapers are not used.
4. **Spirits and ceremonies may be shown** (owner, 2 December 2026, lifting the earlier "no ceremonies, no spirit faces" line for Folklore only). Duppies, River Mumma, the Rolling Calf, the John Crows and the rest may be full characters with faces and forms, and rites such as a nine night, myal or an offering at a river may be played on screen. **Still true:** a rite is shown with its **sourced meaning and nothing invented** (as for sacred objects in Nanny and Xaymaca), it is shown with respect, never as a joke or a spell that works, and a living practice is read by a Jamaican reviewer before release. A spirit is told as what people say, never as fact (rule 1).
5. **Fear and violence up to the Mature 13+ line** (`CLAUDE.md` rule 4, "Bodies, no wounds"): dread, threat, a violent act up to the moment it happens and then a cut away, aftermath, a dead or wounded person seen still, covered or at a distance, and a little blood (a stain, a cloth). **Never** open wounds, gore, a close look at a body or the moment of a killing, and the player never harms anyone. Real enslaved people are never props: a drowning in a legend is told as a legend, not as spectacle. The owner did not lift this limit.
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
- **Dramatic scenes** built like short films: tension, a held breath, a payoff, a cut. At least one per chapter, with the camera, light and sound all doing work. With spirits, rites and fear all allowed (rules 4 and 5), these can be properly frightening for a teenage audience: a duppy seen, a rite heard through a wall, a thing in the water, then relief or a laugh.
- **Special effects that earn their place:** light that changes with the mood (noon glare, dusk, lantern, storm), dust, water, mist, wheeling John Crow shadows, sound that swells and drops, small slow-motion beats at the peak. Check each by eye (rule 14); an effect that hides the story is cut.
- **Surprises and humour.** Duppy stories are told for fun. Let the storyteller joke, let the rumour get ridiculous, let a character be wrong in a funny way, and keep a twist for the end.
- **Still inside the rules:** the Mature 13+ line in rule 5, rites with sourced meaning only (rule 4). Rule 14 still holds: no busy work, and every task has something real to see or do.
- **The check:** play each chapter and ask whether a child would want the next one. Time it (5 to 8 minutes) and note any flat stretch.

## Open choices for the owner

- Patois in dialogue (how much, and which phrases are sourced).
- Whether the storytellers are voiced, and by what cast (`docs/audio/HANDOFF.md`).
