# The platform: PastPort, the time-traveller idea, and the intro

This page is for the menu and the opening, the part of the site that sits above every game.
Read it before changing the menu header, the intro, the logo, or what the library is called.

## The name

**PastPort - Jamaica.** The owner chose it on 15 November 2026.

- **PastPort** is the platform. **Jamaica** is the first island edition. The owner may build editions for other Caribbean islands, so the island is always its own, second word, in a different type from the name (a gold brush script in the owner's logo).
- It is past plus passport, and kids understand it in a second. Each game is a stamp in your PastPort. "Port" also nods to the harbour in Port Royal.
- The capital P in the middle shows the two words. Write it **PastPort**, not Pastport, in names and titles.
- The page title and the About page say "PastPort - Jamaica".

Name check (November 2026): a web search found no brand called Pastport. The idea of a passport with stamps for history is common, though (Project Passport from Home School in the Woods, Passport to the Past from Gloucestershire Archives, Little Passports). This is **not** a trademark or domain check. Do that before the name goes on anything permanent.

Earlier names that were dropped or not chosen: Longtime (the first working name, which the owner did not like), Walk Good, Memba, Elsewhen, Doctor Bird, Wi Story, Rewind, Timeyard, Step Back.

## The logo

The owner's own artwork: the words PAST and PORT stacked in chunky cream block letters with a gold edge and a dark green outline; a compass star over an arc of tick marks, inside a dark ring behind the letters; a postage stamp with the outline of Jamaica at the bottom left; and "Jamaica" in a gold brush script at the bottom right.

- The original is `pastport logo.png` in the repo root (1536 by 1024, kept as the source and not published). Do not edit it. Make changes by re-running the script.
- The web copies in `menu/` are made by `python3 -I tools/menu/make_logo_assets.py "pastport logo.png" menu` (needs Pillow and numpy):
  - `pastport-logo.webp` (1200 px, the intro), `pastport-logo-sm.webp` (420 px, the header and the About page), `pastport-icon.png` (the tab icon)
  - `pastport-jamaica.webp`, a mask that is solid only where the gold "Jamaica" script is. The intro shows the logo a second time through this mask with its hue turning, which is how "Jamaica" cycles through colours without touching the artwork.
- The logo is used whole. It is **not** split into layers. If a new logo file arrives, re-run the script, then check the mask by eye (paint the script another colour and zoom in on the swoosh ends and the top of the J). The positions of the sparkles in `intro.css` (`.lg-spark`) and the ring (`.lg-ring`) are fractions of the logo, so they need a look too.
- The island is part of the logo ("Jamaica"). For another island there will be another logo file and mask.

## The traveller idea

The player is a **Traveller**. The platform is how they travel. Each game is a **destination**: a place and a year.

| Today's word | In the traveller idea |
|---|---|
| Games | Destinations (a place and a year) |
| Play | Go there (done on the menu cards) |
| Chapters | Stops |
| Journal | Traveller's journal (it already is one) |
| Menu | Where do you want to go? |

**The Traveller's Rule: you can look, listen and learn. You cannot change what happened.**
This is already how every game works. The About page says "Your choices do not rewrite history", and the Garvey game buys the ship whatever you advise. The About page says the rule in its first paragraph.

Tone for hard history:
- A traveller is a witness, not a tourist. Never use words like "adventure", "mission" or "unlock" for a disaster.
- The intro is calm and a little awed. It is never loud or jokey.
- Tivoli keeps its own rules (`docs/games/tivoli.md`), including its opt-in card before the 2010 chapters. (Update, 28 November 2026: the card is off in every game, see `CLAUDE.md` rule 4.)

## The credit

The three pills (About, Get updates, Created by Kellz 5.0, in that order) sit **below all the game cards**, centred, with a little space above them (owner, 22 November 2026); they were in the header before. "Created by Kellz 5.0" is the last of them. It opens the contact form. The About page keeps its creator credit. No creator credit appears on the intro screen.

## Game opening screens

All game opening screens have a Main Menu button linking to `../../../menu/`. It is a normal link styled like Chapters and is available while models load, without a network probe or a check for the platform's name. Journal and reset links use the same destination.

The standard order is Start (or Continue when a saved game is available), Chapters, Main Menu, then the loading bar while the game loads. The bar hides automatically as soon as Start or Continue is enabled. Tivoli uses the same three opening actions; its journal opens in game. Games without chapter support omit Chapters. The saved-progress note appears only when saving is supported. Creator credits are removed from the opening screens; existing Credits panels remain available through Chapters.

The sound and star buttons use matching boxes. A speaker and play triangle share one button. It shows Pause while the intro plays. On desktop, Sound and Star come before Exit, the last button. On phones and tablets the two buttons sit together in the upper-right header.

**Menu cards on wide screens and tablets** (owner, 4 December 2026: "on bigger screens the screen stretches" and "the images don't meet the edges"). From 761 px up, `main` is capped at 1760 px and centred, so a card stops at about 835 by 680 px instead of stretching to 1235. A card picture must fill its width: Garvey, Kendal and Bog Walk draw their picture in a `::before` (`inset:0 0 24% 0`, `cover`) so no bare strip shows at the sides (the old `auto 76%` background left strips once the card was wider than the picture); Nanny is plain `cover`; **Windrush** uses `menu/windrush-quay-wide.jpg` (1920 by 935, the whole ship, cranes and quay, rendered from the game with `?shot=quay&c=-14,30,52&l=-14,5,-12` at 1920 by 1080 and the shed roofs cropped off) at full card width with a mask fade into the dark title area. Pirates of Negril's picture is 1280 by 520, so its phone value is `--ar .4062` (not .625). Check any new card at 390, 900, 1400 and 1920 px wide.

**Menu cards on phones** (owner, 26 November 2026: "some show majority sky"). A phone card is nearly square, so with `cover` a picture was exactly as tall as the card and only its top showed above the words. Each card with `data-crop` now has its own `--s` (picture width in card widths), `--ar` (picture height over width), `--a` (share of the picture's height slid above the card) and `--x` in `menu/index.html`, so its subject sits in the clear window above the title, and the dark wash reaches a little higher so the picture's foot melts into it. Port Royal and Windrush keep their own phone layouts. A new card's picture needs its own values: look at it at 390 px wide.

**Touch me** (owner, 26 November 2026, sample A of three). On a phone or tablet whose browser refuses to start the narration by itself (the play is rejected with `NotAllowedError`), a small glowing gold hand print with the words "Touch me" appears in the empty top-left corner of the title, 16 px in from the edges and clear of the notch. Touching it plays the narration. It fades when touched, when the narration starts any other way, when the title closes, or after 5 seconds. Where the narration starts by itself it never appears, and on a desktop it never appears. It lives in `shared/intro-audio.js`, so all 16 games have it; the build copies that file into each game.

`shared/title.css` owns the shared control styles and is copied to each game's `site/title.css` by `tools/build.mjs`. The template uses it too. Keep every opening screen usable on narrow phones and short landscape screens.

## The New badge

No game on the menu carries a badge now: no "New", no "Preview" and no "Early version" (owner, 7 December 2026: "remove the preview and new tags from the games ... only add it to new games moving forward"). Before that, the first ten games had none from 16 November 2026, and nine later games had New or Preview. **New badges** (owner, 9 December 2026: "the new badge must expire after a week"; CLAUDE.md rule 23). A game added after 7 December 2026 may get `<p class="tag">New</p>` (or `Preview`) on its menu card for **one week**: the card carries `data-new="YYYY-MM-DD"`, the day it went on the menu, and `badgeLive` in `menu/library.js` takes the badge off from the eighth day by itself (until the script runs, `.game .tag:not(.live)` keeps it hidden, so an old badge never flashes). Sir Donald Sangster went on with New on 9 December 2026, so its badge goes on 16 December. Earlier wording, kept for the record: a badge was for the first season; `menu/library.js` still reads it for "For you". When the season is over, take the tag off and add the game to the `existing` list in the test "menu: every game on the menu on 7 December 2026 carries no New or Preview badge" in `tests/regressions.mjs`.

## The library: profiles, kinds of story, stars and "For you"

The owner asked for streaming-library features on the menu on 22 November 2026: two profiles, a genre for each game, recommendations, star ratings from both profiles, and a "Mature 13+" tier with a warning. Never write "PG-13": it is a film-industry mark. The words are "Mature 13+" and "For ages 13 and up".

Files: `menu/library.js`, `menu/library.css`, and in `menu/index.html` the `data-` attributes on the cards, `#library`, `#kidsnote` and the three dialogs. `tests/menu-library.mjs` checks it. It touches no game. The site is static, so everything is kept in the browser (`localStorage`), every read and write is in a try/catch, and without JavaScript none of it shows and the cards are plain links.

**What a card says about itself** (add these to every new card):

| Attribute | What it is |
|---|---|
| `data-genres` | Kinds of story, with spaces between. The first is the main one, shown above the title. The ids are `mystery` Mystery, `folklore` Folklore, `disasters` Disasters, `freedom` Freedom and rights, `leaders` Leaders, `family` Family stories, `battles` Battles (the list is `GENRES` in `library.js`). |
| `data-tags` | Plain words used only to match games for "For you" and "More like this". |
| `data-age` | `6`, or `13` for a Mature 13+ game. |
| `data-warn` | For a 13 card only, and it must have one: the content note in plain words, shown on the warning card and on the sheet. |

**How it works**

- **The bar** sits between the header and the cards, inside `<main>` so the intro covers it. Kinds of story are chips: "All" and one for each kind that a card you can see has. One is pressed at a time (`aria-pressed`), the others' cards hide, and the timeline order stays. The choice is not saved. On phones the chips are one row that slides sideways and the profile button sits at the top right beside the logo. The header keeps its three pills.
- **Profiles.** "Kids" (ages 6 and up) is the start, with no extra step. "Teens and adults" (13 and up) adds Mature 13+ games. Going from Kids to Teens and adults asks for the year you were born. The age is this year minus that year, and under 13 stays in Kids with the line "This part is for ages 13 and up." Going back to Kids asks nothing. Only the choice is saved (`pastport-profile`: `kids` or `teen`). The year is used once and never stored. **This is a soft gate, not real age verification.** A determined child can type another year, and a child who turns 13 later in the year passes. It is there to make a young child stop and ask, and no more is claimed for it anywhere.
- **Mature 13+ games.** In Kids they are gone from view everywhere: the cards, the chips (no Mystery chip while its only games are hidden), "For you" (as a pick and as a reason), "More like this", and the links `?rate=` and `#id`. `library.css` hides a `data-age="13"` card unless the page has the class `lib-teen`, so this holds before the script runs and with JavaScript off. When any card is hidden, a quiet line under the cards says "Some stories are for ages 13 and up. A grown-up can change who is travelling." In Teens and adults the card wears a "Mature 13+" badge and opens the title screen directly. The game information sheet still lists the content note.
- **The sheet.** `library.js` wraps each card in a `.slot` and once put a round "i" button beside the link; that button now lives on each game's title screen (see the "i" pop-up section below). The slot takes the card's place in the grid, so card sizes do not change. The button opens a `<dialog>`: picture, main kind, title, age line, the card's sentence, Go there, the stars, and "More like this" (up to three other games you can see, most shared kinds first, then most shared tags). `?rate=<game id>` on the menu opens that sheet with focus on the stars, for the games to link to from their last card. `#<game id>` opens it too. With the intro playing, it waits until the intro has gone.
- **Stars.** Five big stars, a radio group, in both profiles (the owner: children can rate too). Your rating is saved on the device (`pastport-ratings`, game id to 1 to 5) and shown on the sheet and as a small line on the card. The same star again, or Clear, takes it back.
- **"For you" is switched off for now** (owner, 22 November 2026). `FOR_YOU = false` in `menu/library.js` hides the strip; the scoring, its tests and the visit record stay, so `true` brings it back. What follows describes it when on. A slim strip of up to three tiles between the bar and the cards. Pressing Go there records a visit (`pastport-visits`, game id to a count and the last time). A game you know (visited or rated) is never a pick. Every other game you can see is scored against each game you know: +3 for each shared kind with a game you gave 4 or 5 stars, +2 for each shared kind with a game you visited and did not rate 1 or 2, +1 for each shared tag with either, and -3 for each shared kind with a game you rated 1 or 2. A New badge adds 1. Only a score above 0 is shown, with the reason "Because you liked ...", "Because you went to ..." or "New". With no visits and no ratings that leaves the New games, or no strip at all. A pick is never made up. The strip steps aside while one kind of story is chosen.

The scoring, the profile filter and the average are pure functions at the top of `library.js` (`PastPortLibrary`), which Node can load, so `tests/menu-library.mjs` tests them without a browser.

### Ratings backend (not switched on)

Sharing ratings "for other viewers" needs a small backend the owner has not chosen. `const RATINGS_URL = '';` at the top of `menu/library.js` is the switch, like `SUBSCRIBE_URL` in `site.js`. While it is empty nothing is sent anywhere, no average is shown, and the sheet says "Your stars are saved on this device only." Never show a made-up average or count. `npm test` fails if the committed file has it set by mistake, so change the test in the same commit as the switch.

When it is set:

- On load: `GET RATINGS_URL` answers `{ "<game id>": { "sum": 123, "n": 30 }, ... }`. The card and the sheet show "4.1 of 5, from 30 ratings", and nothing under 3 ratings.
- On a rating: `POST RATINGS_URL` with JSON `{ "game": "<game id>", "stars": 4, "was": 3 }`. `was` is this device's last rating, or 0, so the server can change the sum and the count without storing who voted. Clearing a rating sends `"stars": 0`.
- Nothing else is sent: no name, no device id, no cookie, no referrer. Children use this. The server must allow the site's origin (CORS, with the preflight that a JSON post needs).
- A failed request is silent and never blocks the page.

It trusts the browser, so it can be gamed: anyone can post any number, as often as they like. That is the price of collecting nothing about children. A backend can soften it (limit the rate by address without keeping the address, refuse stars outside 0 to 5), and the average should be read as a friendly guide, not a measure.

**Checking it** (done for this version, repeat after changes): screenshots at 1280 by 720, 800 by 500, 414 by 706, 360 by 640 and 320 by 568 of the menu, a kind chosen, both steps of the profile dialog, a sheet with a rating, the strip after a visit and a rating, and (with two 13 cards added to the served page for the test only) the badge and the warning card. Also the keyboard alone, `?intro=1`, storage that throws, JavaScript off, and a fake ratings server.

## Trailers on the cards

**An admin setting, off by default** (owner, 2 December 2026). The admin dashboard's Settings tab has "Show the Trailer button on the menu cards". It is saved with the other site settings (`trailers` in `pastport/settings/catalog.json`, served by `/api/pastport`), and `menu/trailers.js` shows the button only when those settings arrive and say `true`. If the settings cannot be loaded, or on a local server, there is no button. The films in `menu/trailers/` and each card's `data-trailer` stay either way. New page loads pick up a change within about a minute (the settings are cached at the edge for 60 seconds).

**View stats** (owner, 2 December 2026). Each opening of a trailer is one view: the game, how many seconds were watched, the film's length, whether it played to the end, and whether "Go there" was pressed in the viewer. `menu/trailers.js` keeps the list (`window.PastPortTrailerViews`, at most 20 a page), `engine/playtest.js` sends it with the menu's visit record (and at once when a viewer closes), and `api/pastport.mjs` cleans it. The admin dashboard's **Trailers** tab shows views, viewers, average watched, the share watched to the end and the share that went to the game, by day, by device and by game; the usage CSV has a "Trailer views (JSON)" column. Views are counted only under the same play analytics switch as everything else, and only while the Trailer button is on.

Owner, 29 November 2026: a short trailer of 10 to 15 seconds for each game, "showing some scenes quickly" to interest the visitor, usable on YouTube too. The card has a button beside "Go there" that says **Trailer**, and it plays the sharp film ("the high quality looks better.. low quality not so great"). A first version played a small silent film on the card by itself; the owner did not like its quality, so it is gone.

**Made so far: Port Royal and Xaymaca.** The other fourteen cards have no trailer yet (work to do, one shot list each).

How the button works (`menu/trailers.js`, one way for every card; styles at the foot of `menu/library.css`):

- A card names its film: `data-trailer="trailers/<game>.mp4"`. Nothing else is added to the card. A card with no film has no button.
- **The button** says "Trailer", with a play mark. On a wide card it sits beside "Go there". On a narrow card it sits above it, the same width, so the title keeps its room. On a phone the two are side by side under the words, "Go there" first.
- **A press** opens the viewer: the film plays at once with its music, with the browser's own controls (pause, sound, full screen). Nothing is fetched and nothing plays before a press.
- **The viewer** has the game's name, "Go there" and "Close". Escape, the cross, or a press on the dark around it also closes it, and closing stops the film. "Go there" leaves through the card, so the library's rules (profile, visits) still apply.
- A card is one big link, and a button may not sit inside a link. So the pill you see is drawn inside the card and its press is caught on the way down, and a real button for the keyboard and for screen readers ("Watch the trailer: <name>") follows the card and lights the pill when it has the focus.
- A saved "sound off" (`platform-sound`) starts the film silent.
- A missing or broken film shows "This trailer could not be played." and "Go there" still works.
- A Mature 13+ card is hidden in the Kids profile, so its button is too. A trailer shows only what its game may show (`CLAUDE.md`, rule 4).

How a trailer is made (`tools/trailer/game.mjs`, the same for every game):

```bash
node tools/build.mjs port-royal --dev
python3 -m http.server 8765
node tools/trailer/game.mjs port-royal record     # records the clips at 1920x1080 and draws a contact sheet of each
node tools/trailer/game.mjs port-royal cut        # makes the film in its two sizes
git checkout games/port-royal/site/app.js         # put the public build back where the game's app.js is tracked
```

- The shot list is `tools/trailer/games/<game>.json`: the clips to record (a dev view of the game, picture only) and the cut (`clip`, `from`, `dur`). Pick `from` by eye from `build/trailer/<game>/<clip>-sheet.jpg`, which shows a frame every half second.
- **Choosing moments first.** Take one small still of each scene every few seconds before recording anything (a page per still, `?shot=...`, 640 by 360), and pick from those. A wrong guess costs ten minutes of recording.
- **A camera scene of a story-kit game** (Xaymaca, The Shark Papers and the games made from their kit): the clip's `url` is `?shot=film&key=<film>&at=<second>`, `ready` is `window.__SHOT === true`, and `js` is `window.__AU.on = false; window.__GAME.DIR.fast = false; window.__GAME.DIR.paused = false`. The dev view holds the film still and runs it thirty times too fast, so the clip turns the sound off (no narration to wait for), sets the true speed and lets it run.
- **A shot whose camera stands still** can take `"push": 0.06`: the picture grows by that much over the shot.
- **A trailer may show up a fault in the game.** Fix it in the game (and the engine, rule 10) before recording, never in the film. Xaymaca's trailer found the far headland glowing at night (`docs/games/xaymaca.md`, 29 November 2026).
- The film: the shots, with the game's name and years stamped on at the start, the game's own score under them (`score`, and `scoreThen` to cross to a second score), and a three second closing card with the logo, the name, one line (`say`) and "Play it now in your browser". The music is the game's own original score, so nothing in it belongs to anyone else.
- **The YouTube film**, `build/trailer/<game>/<game>-trailer.mp4` (not kept in the repository): 1920 by 1080.
- **The menu film**, `menu/trailers/<game>.mp4`: the same film at 1280 by 720, under 6000 KB (`tests/menu-trailers.mjs` checks this). Port Royal's is 4.4 MB.
- Software drawing is slow: about two seconds a frame at this size, so a full recording takes 15 to 30 minutes.
- Checking it: look at every contact sheet, play the film, and look at the card and the open viewer at 1280 by 720 and at 390 by 800.

The films are served from our own site, not streamed from YouTube (owner asked, 29 November 2026): a YouTube player on a children's site brings tracking, adverts and links away to other videos. YouTube is a second place to find the trailers, not the player.

Next (owner, 29 November 2026): a tall cut for phones, "only after we get this version working". The platform trailer already has a tall cut (`edit-portrait.json`).

## Watch mode and the YouTube films

Owner, 13 December 2026: "I see it like Netflix of stories you can play", and "I am looking to create YouTube content from the games as play through videos that persons can just watch .. with an intro and an ending .. featuring the entire story".

So every story can be played or watched. **Watch mode** (`engine/watch.js`, `docs/ENGINE.md`, "Watch mode") plays a game's whole story by itself at true speed: the player walks to each person, every line is spoken in full, every look and cinematic plays, every chapter title shows. The YouTube film of a game is a recording of that run, so the film and the game can never tell two different stories.

**Built so far: the engine, and Port Royal** (about 18 and a half minutes). The other games need a small adapter each (`docs/TODO.md`).

Two ways to see it:

- `games/<game>/site/?watch`: for a person. A small bar has Exit, Pause and "Play it yourself". There is nothing else to press and no goal on the screen: the talk is shown as subtitles. It ends on a card with "Play it yourself" and "More stories". Good for a classroom screen or a small child.
- `games/<game>/site/?watch=film`: the film cut. **The intro** is a title card: the PastPort logo, the story's name and its years, read aloud with the game's own opening narration (the clip its title screen plays), with those words on the card. Then the whole story, with no buttons on the screen. **The ending** is a card: "The End", the name, "Play it now in your browser", for 8 seconds.

### The Watch button on a card

Owner, 13 December 2026: "put the 'watch' button on port royals card so I don't have to add anything to the url". A card whose story can be watched says `data-watch`, and `menu/watch.js` does the rest, one way for every card:

- **The button** says "Watch" and sits beside "Go there" (above it on a narrow card; after it on a phone). It shares its row and its look with the Trailer button, where a card has one.
- **A press** goes to the game in Watch mode (the card's own address with `?watch`). Nothing plays on the menu. It leaves through the card's own link, so the library's rules (profile, visit count) still apply and a middle press opens a new tab. A real button for the keyboard and screen readers follows the card ("Watch the story: <name>").
- **Only Port Royal has it** so far. Add `data-watch` to another card only when that game has a Watch adapter and its whole-story check ends with 0 faults. `tests/menu-watch.mjs` fails a card that says `data-watch` for a game with no adapter, and a card that makes a Watch button of its own.

### Making a film

First check the run. This takes a few minutes and needs no graphics card:

```bash
node tools/build.mjs port-royal --dev
python3 -m http.server 8765
node tools/film/watch.mjs port-royal check        # plays the whole story, prints every step and every fault, draws contact sheets
```

It must end with `REACHED THE END` and `FAULTS 0`. Then look at every contact sheet (`build/film/<game>/sheet-NN.jpg`, a picture every 8 seconds of film). Fix a fault in the game or the engine, never in the film.

Then record it. There are two ways, and both give the same film:

1. **The recorder** (`node tools/film/watch.mjs port-royal film gpu=1`). It steps the game one frame at a time and takes the game's own sound sample for sample, so the picture never drops a frame and the sound is exactly in time, however slow the machine is. It writes `build/film/<game>/<game>-film.mp4` at 1280 by 720, 30 frames a second (`size=1920x1080` for full HD). `at=N secs=M` cuts a sample of M seconds from N seconds in.
2. **A screen recorder** on a computer with a graphics card: open `?watch=film` full screen, press record, and stop after the ending card. This is the simple way, and the sound comes with it.

**A whole film cannot be made in a cloud session.** With no graphics card the drawing is done in software, about one frame every one to two seconds at 1280 by 720, so Port Royal's 33,000 frames would take most of a day. A short sample is fine there. `gpu=1` asks the recorder to use the machine's own graphics card; **it has not been tried yet** (the cloud session has none), so try a `secs=20` sample first.

### Putting it on YouTube

These are things to check at upload. YouTube's rules change, so read them on the day.

- **Made for Kids.** The all-ages stories are made for children, and YouTube turns off comments and end screens on videos marked that way. So the call to play is in the picture (the ending card) and in the description. **A Mature 13+ story is not marked as made for kids.**
- **Recreated voices.** Marcus Garvey's and Donald Sangster's voices in the games are recreated. Tick YouTube's altered or synthetic content label for those films, and say it in the description as the games' journals do.
- **Credits.** The Air Jamaica DC-8 is the owner's licensed model (manilov.ap, CC BY 4.0): its credit goes in that film's description. Check each game's doc for others.
- **Chapters.** The recorder prints the second each chapter begins, the first at 0:00, and writes them to `build/film/<game>/film-chapters.txt`. Paste that list into the description and YouTube makes its chapter marks from it. (A screen recording has no such list: run the check and take its marks, which are right to within a few seconds.)
- **What a film may show** is what its game may show (`CLAUDE.md`, rule 4). Nothing is added for the film.

### Choices a film makes

Where the story asks a question, the film has to answer. The game says how (`choice` and `cardButton` in its adapter), and its doc lists each choice. Port Royal: on the slave-ship captain's letter the film says yes, as the real Lewis Galdy did, and the card then says so (owner, 13 December 2026; `docs/games/port-royal.md`).

## The intro

Files: `menu/intro.js`, `menu/intro.css`, the `#intro` markup and a few lines in the head of `menu/index.html`.
It touches no game.

It **starts by itself** when the page loads and takes about seven seconds. There are **no buttons** on it (the owner asked for no Begin, no Sound and no Skip, and no "Step back in time" line):
1. A dial and the current year. The dial runs backwards, one tick for every ten years. It stops at each game on the menu and a **passport stamp** lands, in that game's own colour, with a small wooden note that climbs a scale. A whoosh rises and the clicks slow down.
2. Two low plucked notes (D, then A). On the first, the PastPort - Jamaica logo **slams in** (and a ring of light spreads). On the second, a second ring, a **glint of light** crosses the logo (kept to the logo's shape), and **sparkles** hit the top, left and right points of the compass star, each with a small high note. A bell rings (D, A, E: open and calm, neither happy nor sad).
3. **"Jamaica" cycles through colours** (the whole colour wheel in 3 seconds) while the logo is held and breathes a little. The header logo on the menu cycles too, more slowly (6 seconds a turn, never with reduced motion), with the same mask. One line about what it is fades in under it: "Games that take you into Jamaica's past."
4. The menu fades up with the cards one after another.

**Sound and the browser rule.** Chrome, Safari and Firefox do not let a page start sound by itself. Sound needs a tap or key press first. So the intro asks for sound when it starts. If the browser allows it, the sound plays with the picture. If it does not (the usual case on a first visit that opens straight onto the page), the picture plays **without sound**. The intro never waits for a tap and never shows a button for it. If the owner wants sound every time, the only way is one tap before it starts (a Begin button or a tap anywhere), which the owner has chosen not to have. A saved `platform-sound` = `off` in `localStorage` (from an older Sound button) is still respected.

Other rules it follows:
- Plays **once for each browser tab** (`sessionStorage` key `intro-seen`). `?intro=1` plays it again, `?intro=0` skips it. The About page has a "Watch the opening again" link.
- A tap or click anywhere, or Escape, Enter or Space, ends it early. This is not a visible button. It is there so a keyboard user or an impatient visitor is never stuck.
- Reduced motion: no spinning dial, no slam, glint, sparkles or colour cycling. The logo just appears, about 3 seconds.
- No flashing. The only light effects are two soft rings, one glint and three sparkles, each fading out.
- If the script cannot load, the overlay hides itself after 8 seconds. With JavaScript off it never shows.
- The big logo and mask are downloaded only when the intro will play. A visit with `?intro=0`, or later in the same tab, downloads only the small logo.
- The menu underneath is `inert` while the intro plays, and focus moves to the title when it ends.
- A tab opened in the background waits until you look at it before it starts.

The sound is made with Web Audio in `intro.js`, like the games' sound (no audio files). The timeline is `plan()` at the top of that file, and the light effects in `intro.css` are timed to match the notes. The low notes are meant to feel like the box bass of old mento music. They are an approximation, not a recording.

**Adding a game:** put `data-year="1999"` on its card in `menu/index.html` (the year the card's title names). It gets a stamp in the colour of its Play button, and the intro makes room. The menu lists the games in Jamaica's timeline, oldest first: `menu/site.js` sorts the cards by `data-year` when the page loads, so a new card falls into place wherever it is written, and `npm test` fails if a card has no year or `index.html` lists them out of order (keep the file in order too, so the page is right before the script runs).

**Another island:** it needs its own logo and mask, the one-line description (`#intro .in-desc`), the cards, and a decision on whether islands share this site or each get their own. That is not decided.

Checking it (done for this version, repeat after changes):
- Look at it at desktop, phone, and phone-sideways sizes. Check that the stamps are all on screen, the logo and the description never overlap, and the description stays on one line.
- Run it once with sound allowed and once with sound blocked (Chromium flags `--autoplay-policy=no-user-gesture-required` and `--autoplay-policy=document-user-activation-required`). It must finish cleanly both ways, with no errors.
- Check the sound **by ear** on a phone speaker and on headphones. The code can only measure it: `IntroSting.build(offlineCtx, IntroSting.chain(offlineCtx), 0, IntroSting.plan(false))` renders it without a speaker. This version peaks at about -8 dBFS with a clean silent tail. Nobody has listened to it yet.

## Next steps (not built yet)

- **Previews, like a streaming library.** When a card is hovered or focused, play a 6 to 10 second silent clip of that game, recorded from the game's own camera by the test tooling. On phones, show the clip when the card scrolls into view. Until then the poster stays still.
- **An arrival card** at the start of each game ("You are arriving in Port Royal, Jamaica. 1692.") and "Back in 2026" when you leave, so the traveller idea runs through the games and not just the menu.
- **Continue your trip.** Each game already saves progress. The menu can show "Continue: chapter 3" on that game's card.
- **More traveller wording.** The cards say "Go there" (the owner chose it). Chapters could become "stops" inside the games if the owner wants.
- **Rows.** The kinds of story are built (see "The library"): chips that filter the cards. With about twelve games or more, the menu could also show a row for each kind, or for each era.
- **Switch on shared ratings.** Choose a small backend and set `RATINGS_URL` (see "Ratings backend").
- **Rate from inside a game.** Each game's last card can link to the menu with `?rate=<game id>`. The menu side is built.
- **Content notes for Mature 13+ games.** Each 13 card needs its own `data-warn` note, written with the game.

## Shared Chapters book (16 November 2026)

All ten games use the same cream book with dark borders, a Close button, a scrolling chapter list, and a fixed footer. The footer order and exact labels are **Unlock All | Restart | Credits**, from left to right. Teaching access is indicated with `aria-pressed` and the note above the list, while the button stays labelled Unlock All. Restart asks before deleting saved progress and keeps its label. This applies when Chapters opens from the title or the in-game journal.

`shared/chapters.css` owns this appearance and `tools/build.mjs` copies it into each game's site. Chapter dates, names, completion, access rules and save keys remain game-specific. Tivoli keeps its existing all-chapters access and journal unlock behavior.

Windrush uses `menu/windrush-kingston-quay.jpg`, captured from its actual Kingston quay scene. Its opening camera frames the cargo, passengers, gangway and ship, with gentle movement. Tivoli's opening uses its quiet-street artwork with background-only movement. Both respect reduced motion. `menu/selassie-arrival.jpg` shows the current corrected aircraft without importing the separate people work.

## The "i" pop-up lives in each game (owner, 22 November 2026)

The star button appears on each game's title screen, immediately before Exit on desktop. On a phone or tablet (a screen 760 px wide or less, or a touch screen) it moves to the top right corner, 16 px in from the edges and clear of the notch (owner, 22 November 2026: "put it at the top right (with padding)", "on mobile devices"). It comes from `engine/rate.js`, put into every published game page by `tools/dist.mjs`, as `engine/freshen.js` is). It opens the menu's own pop-up in a see-through frame (`menu/?intro=0&embed=1&rate=<game id>`, "embed" in `menu/library.js`), showing only **Rate this story** and **More like this**: the game's picture, name, story and Go there are left out, because the title screen already has them. A game picked under More like this shows its full pop-up, and its Go there opens that game in the whole tab. Stars given here are the same stars the menu card shows. The button only appears on the published site (`npm run dist`), not in a game's own dev build.


**Every title screen is live (owner, 28 November 2026: "i want these to be like the others so its standardised").** Nanny Town and Tivoli showed a still picture behind their title (Nanny Town on phones and tablets only; Tivoli always). Both now draw their own place live behind the words, as the other games do: Nanny Town the soldiers on the path, on every device (`games/nanny/site/title-scene.jpg` is gone); Tivoli the quiet street from the menu card's spot with nobody in it, the camera drifting slowly, removed when play starts (`titleView` in `games/tivoli/src/main.js`). The menu cards are still pictures, as before.


## The password gate (owner, 4 December 2026)

After the logo and its sound, the menu asks for a password, **once for each browser session** (`menu/gate.js`, `gate.css`, settings in `menu/gate.json`). The session is a cookie with no expiry (lasts until the browser closes, across tabs) plus `sessionStorage`; it holds a token made from the password hash, so changing the password signs everyone out. The first password is the one the owner gave; only a salted SHA-256 hash is stored.

- **Admin page:** `menu/admin.html` (opens with the current password). It edits: gate on/off, a new password, tries before a wait, the wait, heading, message, button, box hint, hint line, wrong-password message, three colours, logo on/off, and the faint menu behind. Live preview. This site has no server, so **saving for everyone means replacing `menu/gate.json`** with the file the page downloads or copies, then publishing. "Use on this browser" (localStorage `pastport-gate-override`) only changes it for that browser, to try things out.
- **Honest limit:** it is a client-side soft lock. Anyone who reads the page's files can try passwords against the hash; a short one falls fast. It does not lock a game's own address. It is skipped in the `?embed=1` pop-up and in automated tests on localhost.

## Card pictures follow the title scene (owner, 5 December 2026)

A game's menu card picture is a capture of its live title scene, so the picture and the animated scene behind Start and Journal match. When a card changes, change the game's `title` camera too (`GAME.title`, or `TITLE` in Mr Brown), and the other way round. 5 December 2026: Mr Brown, The Pirates of Negril and Port Royal were re-shot this way; the crop variables are in `menu/index.html` (`--s`, `--ar`, `--a`, `--x`). Tacky, Sound System and Selassie are still to refresh.

**Card hover** (owner, 16 December 2026): on a mouse or pen, a card lifts 6 px, grows a little, its gold edge and picture brighten and its words rise (`menu/library.css`, end). Nothing moves for reduced motion, and touch screens get no hover.
