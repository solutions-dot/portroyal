# Down the Straight: Horse Racing in Jamaica (working title) (`games/horse-racing/`, design only)

An all-ages game (owner, 2 December 2026: "history of horse racing in Jamaica ... the aim is to make it fun, yet informative, rich and visually stunning. Follow the patterns of the other games, follow the rules of the engine"). It follows one made-up family of grooms, trainers and jockeys, and the horses they love, across the places Jamaica has raced: the Kingston Race Course (now National Heroes Park and Heroes Circle), Knutsford Park (now New Kingston) and Caymanas Park.

**Status (2 December 2026): design and research only. No code, folder or menu card yet.** This page is the plan for the owner to read. Nothing here goes live until the owner says so. Build it in `games/_horse-racing/` (the leading `_` keeps it off the deploy, see `docs/NEW_GAME.md` step 3) and move it when it is ready.

Owner answer on "Cross Roads" (2 December 2026): "I meant to say heroes circle". So the first place is the Kingston Race Course, today National Heroes Park, with Heroes Circle around it. No racecourse at the Cross Roads junction is claimed anywhere in this game.

## Start here

1. Read `CLAUDE.md`, `docs/STANDARD.md` and `docs/games/xaymaca.md` (the newest all-ages story kit) first.
2. The facts so far are in `docs/games/horse-racing/notes/research.md`, each with its source. Anything marked **to check** must be read at source before it goes in a line, a card or a journal page.
3. Start the folder with `cp -r games/_template games/_horse-racing`, then follow `docs/NEW_GAME.md`.

## The record, as far as it is checked (2 December 2026)

Full list with sources, quotations and where the sources disagree: `notes/research.md`. In short:

- **1509:** horses said to have landed with the settlers at New Seville (Gleaner, 2006). **1777:** the earliest importation of racing stock from England in the English Stud Book. **1783:** the first Kingston race course said to be laid out in the north of the city (Gleaner 2006; one column cites Wikipedia for it). **1804 and 1808:** Montgomery Pen bought "to be used for equine events", then bought by Kingston's Council (Gleaner, 19 Oct 2025). **1816:** the first race with a purse (£100) at the Kingston Race Course (Gleaner 2006).
- **1 August 1838:** emancipation festivities held on the Race Course (Gleaner 2025 also gives 2 August 1834). **10 December 1844:** the National Library of Jamaica's picture of the Kingston Race Course, a crowd with horses and carriages. Racing said to hit its high point in 1840.
- **1904 and 1905:** Knutsford Park Limited set up to promote racing (1904); the first race at Knutsford Park in 1905; the Jamaica Jockey Club formed 1905. **1907:** the old Race Course sheltered people made homeless by the earthquake (Gleaner 2025).
- **1953:** the Race Course renamed George VI Memorial Park. **1973:** renamed National Heroes Park.
- **22 August 1959:** the first race at Caymanas Park, on a sand surface, won by **Roman Road**, ridden by 1958 champion **Barrington Smith**, trained by **Kingsley Rose** (Observer, 6 Sep 2024; a reader comment disagrees, so keep to the article until a second source is found). Knutsford Park's last race is given as 1958 by the Gleaner and 1959 by the Observer: **sources disagree, to check**. Knutsford Park then became New Kingston, and Knutsford Boulevard is named after the track.
- **1959 on:** a 200-hectare site on the old Caymanas sugar estate, a 1,820 m circuit, 600 m and 400 m chutes, stables for 1,400 horses, an electro-magnetic totalizator for the first on-track betting (Observer, 2024).
- **1972:** the Jamaica Racing Commission Act (4 February 1972). **1988:** Hurricane Gilbert halted racing until late December. **1992:** Winston "Fanna" Griffiths won all five classics. **2025:** talk of selling Caymanas Park (headline seen, not yet read: **to check**).

**Not yet found, and not to be invented:** who owned the first Knutsford Park horses; any famous horse of the Knutsford years; the Jamaica Derby's first year; "Little Ascot" at Marlie, Old Harbour (named by the Observer, no history found); the Paul Robeson concert and the stand that fell (Barbara Gloudon, Observer, 22 Mar 2017, no date; **to check**); any link between Marcus Garvey, Liberty Hall and the Race Course (none of the pages said so, so it is **not** claimed).

## The family and the horse (fictional, said so on every journal page that uses them)

- **A family of grooms, trainers and riders**, one child in each chapter (the player, first person at a child's eye height), so the player grows with the sport. Names and ages are agreed with the owner before any are written.
- **One made-up horse line**, a mare in 1844 and her descendants, so a horse can come back in each chapter. Famous real horses (Roman Road) are shown only as the record gives them.
- **Real people** (Barrington Smith, Kingsley Rose, Winston Griffiths, Charlie Hussey and others) appear only as the sources describe them, with imagined everyday words only if the journal says so (owner's rule, 16 November 2026). Anyone living at the time of the game's release speaks no invented words until the owner agrees.

## Chapters (proposed, six; owner, 2 December 2026: "shorten the chapters to around 6 each")

1. **Freedom and Race Day** (1 August 1838 and 10 December 1844). The Kingston Race Course on the first full day of freedom: a groom's child, a procession, horses led through the green. Then a race day six years on, modelled on the National Library's 10 December 1844 view: crowd, carriages, a purse race, the first ride.
2. **Tents on the Old Course** (14 January 1907). The earthquake. The old Race Course shelters families, while the new Knutsford Park has begun to race. Told gently (rule 4): no bodies, no wounds.
3. **Knutsford Park Saturdays** (1930s to 1950s, years to check). The grass track, the paddock, the grooms' day from before dawn, racing colours. 1953: the old course gets a king's name.
4. **The Last Race and the First** (August 1959). Roman Road, the move to Caymanas, the new sand track, and Knutsford Park turning into New Kingston. A close-up look at the tote window.
5. **Five Classics** (1988 to 1992). Gilbert stops racing, simulcast and the tote arrive, Fanna Griffiths wins every classic in 1992. A race told as a cinematic.
6. **Racing Today** (2026). Caymanas Park, the stands, the debate about its future (told fairly, both sides), National Heroes Park and New Kingston as they look now. The quiz.

## Making it fun (story tasks)

**Tasks are story steps, not added games** (owner, 2 December 2026: "the other 16 games give tasks that form part of the story ... I don't want to add actual games to them as that does not follow the established pattern"). Every task is one of the four step types of the story table (`engine/story.js`, as in `games/xaymaca/src/steps.js`): **talk** to a person, **carry** something and put it down, **look at or do** something as a close-up that changes what you see (rule 13), or a **cinematic** (a camera scene or card). No score, timer, rhythm game, builder, puzzle screen or drive is added. A race, a fight or a voyage is a cinematic. Each step earns its place (rule 14).

Ideas, each a real thing a racing family did, written as steps:

- **Look closely (a groom's morning):** brush the mare's coat, lift a hoof and pick it out, put the bridle on: each a close-up with a sound and a result (rule 13).
- **Carry:** the saddle and the water bucket to the stall; the family's silks (the jockey's colours) to the weighing room.
- **Talk:** the groom, the trainer, the jockey, the starter, the old race-goer at the rail, each with one idea.
- **Look closely (the paddock):** the horse's legs and coat as the trainer reads them; the owner's colours on a jockey (the Observer names a designer of owners' colours for over five decades); the 1959 finish photograph on a desk; the tote board and a clerk's window (shows how a totalizator shares a pool; **no betting by the player, no money, in any chapter**: a design choice for children, owner to confirm).
- **Cinematic:** each race is a camera scene, with the horse and rider seen from beside the rail and from the saddle; the horse never falls and nobody is harmed (rule 4).
- **Look closely (then and now):** the same view from the old course, from Knutsford Park and from New Kingston.

## Making it look stunning

- **The engine's horse is ready:** `horse(c, { saddle, bridle })` in `engine/beasts.js`, from the Quaternius horse (CC0). The packed model keeps only Walk, Idle, Idle_2, Idle_Headlow and Eating, but **the source file also has Gallop, Gallop_Jump, Jump_toIdle and two hit-react clips** (`shared/sources/animals/quaternius-horse.glb`). Racing needs **Gallop** (and a trot, made from Walk if the pack has none): add them to `tools/animals/pack_animals.mjs` as a shared change for every game, per rule 10, and re-check Kendal's horse afterwards.
- **Riders:** a jockey in a forward crouch on a galloping horse is a new pose. It needs a shared clip, not a per-game hack (`docs/CAST_MOTION.md`). Look at it from four sides (rule 15).
- **Light and weather:** dawn mist on a grass track, hot Kingston noon, dust off a sand track, lights over Caymanas at dusk, a rainstorm that turns it to mud. The engine's sky, haze and fog are shared.
- **Crowds:** shared crowd code, with period dress for each date (1838, 1844, 1907, 1950s, 1990s, today). Everything modelled on sources for that very thing (rule 3): the NLJ 1844 view, photographs of Knutsford Park and Caymanas. **Still to find:** photographs and plans of Knutsford Park's stand and paddock, and of Caymanas in 1959; list each as a stand-in until found.
- **Music (rule 16):** a quiet bed for each film, made with `tools/audio/make-score.py`. A calm bed for the earthquake. Keep brass and "race call" tunes light.

## Rules for this game

1. **All ages, no warning card** (rule 4). Hard things (slavery before 1838, the 1907 earthquake) are told gently, never shown.
2. **Fiction is said to be fiction.** The family and their horses are made up. The journal says so on every page that uses them.
3. **Real races and results only as sourced.** Nothing about a real horse or person is added to make a better story.
4. **Horses are never hurt, whipped or put down on screen.** Racing's risks to horses are told in the journal's "Dig deeper" section, honestly and without images.
5. **Plain words for ages 6+, no em dashes** (rules 1 and 2).
6. **The Race Course is a burial place and a heritage site.** It was a cholera burial ground and is now where national heroes rest (Gleaner 2025). Treat it with respect in tone.

## Wiring and checks (before any PR)

Audits `?test=audit`, `?test=held`, `?test=layout`, `?test=cloth`, `?test=walkers`, `?test=skin`, the controls test (`npm test`), the story-voice test, the autoplayer, the phone layout (414x706, 360x640, 320x568), and full character sheets for every body (rule 15). The menu card, a thumbnail and the voice cast come last (`docs/audio/HANDOFF.md`).

## Models

Sketchfab leads (CC0 and CC BY only, none downloaded yet): `docs/plans/new-games-models.md`.

## Decisions for the owner

1. **Name.** "Down the Straight" is a working title. Other ideas: "The Race Course", "Post Time".
2. **No betting by the player in any chapter**: confirm.
3. **The family:** one family across 180 years, or a different child each chapter with only the horse's line joining them.
4. **Are there living people we may show** (for example Fanna Griffiths) and, if so, whether the owner will ask them first.
5. **Where to find pictures:** the owner may hold photographs of Knutsford Park and Caymanas. Any the owner supplies are reference only and are not copied into the build (as for Morant Bay).
