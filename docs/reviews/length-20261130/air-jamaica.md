# Air Jamaica: text length review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Seconds are words / 2.6, as asked. A voiced line also has a short gap and a gesture, so real savings are a little higher than shown.

## Summary

Air Jamaica speaks about **8.3 minutes** of narrated and voiced text across six chapters, plus the end card (16 s) and the quiz (31 s). Chapter 1 is the longest at 2.3 minutes (over a quarter of the game): four talks, two looks and the first-flight film. Next are chapter 3 and chapter 4 at 1.5 minutes each. The single longest items are the SkyWritings magazine look (26 s), Captain Ross's talk (22 s) and the crew look (18 s). Only Captain Ross's talk is over 8 lines (9 lines, 22 s spoken); no talk is over 35 s, and no film has over 30 s of narration (the longest is the landing, 22 s of captions in a 46 s film), so the length comes from repetition, not from any one scene.

**The sure cuts remove 150 s (2.5 minutes), taking the game from 8.3 to about 6.1 minutes of speech. The judgement calls would take it to about 5.5.**

### Estimated minutes of speech by chapter (now, and after the cuts below)

Speech here is what the narrator or a character says aloud: chapter title and intro, character lines (your own lines are shown on screen but never voiced, so they are counted in their own column), look scenes (what you see, then what it means), and film captions. The end card (16 s) and the quiz (31 s for 4 questions with their explanations) come after chapter 6 and are not in the table.

| Chapter | Minutes now | Talks (s) | Looks (s) | Film captions (s) | Title and intro (s) | Your own lines | Minutes after sure cuts | Minutes after sure and judgement cuts |
|---|---|---|---|---|---|---|---|---|
| 1 A flag in the sky | 2.3 | 71 | 34 | 18 (of 46 s of film) | 13 | 8 lines | 1.5 | 1.4 |
| 2 The view from the front | 1.1 | 0 | 33 | 22 (of 46 s of film) | 8 | 0 lines | 0.9 | 0.8 |
| 3 New colours | 1.5 | 28 | 33 | 21 (of 56 s of film) | 6 | 3 lines | 1.1 | 1.0 |
| 4 The flying chef | 1.5 | 39 | 45 | 0 (of 0 s of film) | 7 | 4 lines | 1.0 | 0.9 |
| 5 The sale | 0.9 | 36 | 16 | 0 (of 0 s of film) | 5 | 3 lines | 0.7 | 0.7 |
| 6 The last flight home | 1.0 | 25 | 13 | 17 (of 63 s of film) | 7 | 2 lines | 0.8 | 0.7 |
| **Total** | **8.3** | | | | | | **6.1** | **5.5** |

Where it is longest: chapter 1's four talks (71 s, with Captain Ross at 9 lines), the look scenes (33 to 45 s in each of chapters 1 to 4) and the chapter 4 magazine look.

### What repeats, in plain words

1. **The crew colours are told three times** in one chapter: Aunt Marcia, then the crew look twice (and the journal page).
2. **Thirteen lines only restate the on-screen goal**: "Say hello", "Look at the bird on our tail", "Go up to your Mum", "Go round the front and read her name", "Go and meet him at the front", "Come and see my trolley", "Open my old box", "Say hello to Mr Grant", "Look out of the window", and so on. The goal banner says each one at the same moment.
3. **The two take-off films share captions word for word** ("It turns out onto the runway", "The engines roar. Faster and faster!"), and chapter 3 gives the place and date on the card, in the reveal film and again in the new-look take-off film.
4. **The magazine look recaps chapters 1 and 3**: three of its six lines (first flight 1969, Love Bird, 1994 owners) were already told earlier in the game.
5. **"The last flight" is announced again and again**: Mum in chapter 5 (three lines), the chapter 6 card, Mum again, Mr Grant, the end card.
6. **Filler question and answer pairs**: "Why are they blue and white?", "What do you do, Mr Hines?", "Where is the plane going?", "Are you on every flight?", plus two greetings.

### Not text, but worth knowing

- Text cuts make a film quieter but do not shorten it. The five films run 211 s (3.5 minutes) with only about 1.3 minutes of captions. The last landing is 63 s with two captions across the roll (27 s to 50 s); take-off and the new-look take-off are 46 s each. Shortening the roll means trimming `duration` and the shot list, a camera decision I did not make.
- The quiz reads question plus explanation aloud (31 s). The four "why" lines repeat journal pages. Reading them aloud only when the answer is wrong would be an engine option, not a text cut.
- "Chapter N is finished" is a bell with no voice, so there is nothing to cut there. The chapter title cards (title plus one line) are short (5 to 8 s, and 13 s for chapter 1 with the fiction note) and do not repeat the opening of the chapter, except chapter 6, whose card says "the last Air Jamaica flight", which the talks then say again.

## Proposed cuts: sure (51 lines)

How to read the columns: `file:line` is where the exact string sits today. "Seconds saved" is the line's words / 2.6. Risk is "none" for every row here: a talk's journal page and goal are set by the story step (`journal:` and `needs:` in `steps.js`), not by the words of a line, a look's journal page by its `page:` field, and a film's journal page by `FILMS.<name>.journal`. The clip for a deleted line simply stays unused in `voice-lines.json` / `voice-script.json`. Delete whole lines; do not reword (a reworded line loses its clip). For a look or caption, delete the array item.

| # | Ch | file:line | Exact current text | Why it is repetitive | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:60 (TALK 10, Aunt Marcia) | "Air Jamaica is a Jamaican airline for Jamaican people." | Says again what the chapter card says ("Jamaica's own airline begins to fly") and what the journal page "A Jamaican airline" carries (the 1969 book quote). | 3.5 | none |
| 2 | 1 | content.js:61 (TALK 10, Aunt Marcia) | "Mr Hines is by the steps. Say hello." | The on-screen goal already says "Talk to Mr Hines at the foot of the steps." | 3.1 | none |
| 3 | 1 | content.js:67 (TALK 11, You) | "Why are they blue and white?" (your line, shown not voiced) | The question and its answer say nothing new: the answer only repeats the question. | 2.3 | none |
| 4 | 1 | content.js:68 (TALK 11, Mr Hines) | "Blue and white, with the airline's name on them." | Answer repeats the question word for word. | 3.5 | none |
| 5 | 1 | content.js:70 (TALK 11, You) | "What do you do, Mr Hines?" (your line, shown not voiced) | Filler. He is standing at the steps and has just said "Mind the steps"; the picture shows his job. | 2.3 | none |
| 6 | 1 | content.js:71 (TALK 11, Mr Hines) | "I work on the ground. I put out the steps." | Tells what the picture shows (he stands at the steps). Cut with the question. | 3.8 | none |
| 7 | 1 | content.js:72 (TALK 11, Mr Hines) | "Now look along the line of crew. What a sight!" | The on-screen goal for the next step is "Look along the line of crew." | 3.8 | none |
| 8 | 1 | content.js:77 (TALK 13, Captain Ross) | "Good morning, young lady. Come to see us off?" | Greeting filler. | 3.5 | none |
| 9 | 1 | content.js:78 (TALK 13, You) | "Are you the pilot, sir?" (your line, shown not voiced) | The on-screen goal already names him: "Talk to Captain Ross by the nose." The next line, "I am the captain", still opens the talk. | 1.9 | none |
| 10 | 1 | content.js:82 (TALK 13, You) | "Where is the plane going?" (your line, shown not voiced) | Mr Hines already said "Miami and New York" a moment ago. | 1.9 | none |
| 11 | 1 | content.js:83 (TALK 13, Captain Ross) | "Up over the sea, and then north." | Answer to the cut question; nothing the story needs. | 2.7 | none |
| 12 | 1 | content.js:84 (TALK 13, Captain Ross) | "Look at the bird on our tail on your way." | The next goal on screen is "Look at the bird on the plane's tail." | 3.8 | none |
| 13 | 1 | content.js:85 (TALK 13, Captain Ross) | "Then go up to your Mum in the waving gallery." | The goal after the tail is "Join Mum in the waving gallery." | 3.8 | none |
| 14 | 1 | content.js:94 (TALK 15, Mum) | "We stand up high and watch the planes leave." | Second line making the same point as "Families come to wave"; the journal page "The waving gallery" says it too. | 3.5 | none |
| 15 | 1 | content.js:382 (FILMS.takeoff, caption at 0 s) | "The waving gallery, Palisadoes Airport. 1 April 1969." (caption) | Mum has just said "The waving gallery"; the place line on screen already reads "Palisadoes Airport, Kingston · 1 April 1969". The clip stays unused. | 3.1 | none |
| 16 | 1 | steps.js:82 (LOOKS.crew say[1]) | "Yellow, pink and green, side by side." | Third telling of the colours: Aunt Marcia says them, the picture shows them, and the next line gives them again. | 2.7 | none |
| 17 | 1 | steps.js:83 (LOOKS.crew lines[0]) | "Yellow, hot pink and lime green dresses, one after another." | Same colours again (Aunt Marcia: "Yellow, pink and lime green"); the journal page "The first crew" carries them. | 3.8 | none |
| 18 | 2 | steps.js:89 (LOOKS.panel say[1]) | "Dials, dials, and more dials." | Filler; the picture shows the dials and the next line explains them. | 1.9 | none |
| 19 | 2 | steps.js:95 (LOOKS.levers say[0]) | "Between the two seats there are four levers." | The on-screen goal is "Look at the four levers between the seats." | 3.1 | none |
| 20 | 2 | content.js:412 (FILMS.landing, caption at 0 s) | "On the flight deck, high over the sea." (caption) | Repeats the chapter card ("takes you up to the flight deck") and the place line on screen. | 3.1 | none |
| 21 | 3 | content.js:450 (FILMS.reveal, caption at 0 s) | "December 1994. Kingston." (caption) | Repeats the place line on screen ("Norman Manley Airport, Kingston, December 1994"). | 1.2 | none |
| 22 | 3 | content.js:131 (TALK 40, You) | "Aunt Marcia, the colours are all new!" (your line, shown not voiced) | Your line only restates the film you have just watched. | 2.7 | none |
| 23 | 3 | content.js:133 (TALK 40, Aunt Marcia) | "They gave the planes a whole new look." | Same point as the chapter card ("a new look"), the film, and the line before it. | 3.1 | none |
| 24 | 3 | content.js:144 (TALK 41, Mr Hines) | "The new owners want every flight on time." | Third mention of the new owners in this chapter (card, Aunt Marcia, here); journal page "New owners" says "promised flights that left on time". | 3.1 | none |
| 25 | 3 | content.js:145 (TALK 41, Mr Hines) | "Go round the front and read her name." | The on-screen goal is "Look at the name and the flag." | 3.1 | none |
| 26 | 3 | steps.js:115 (LOOKS.tail94 say[1]) | "The tail is dark blue now." | The next line says "yellow on dark blue"; journal page "The new look" says it too. | 2.3 | none |
| 27 | 3 | steps.js:116 (LOOKS.tail94 lines[2]) | "Yellow, orange and pink bands sweep up from the body." | The reveal film says "Yellow, orange, pink and blue"; the journal page "The new look" has the bands. | 3.8 | none |
| 28 | 3 | steps.js:121 (LOOKS.nose say[1]) | "Big round letters, pink and blue." | The next line gives the same colours: "air in pink and Jamaica in dark blue". | 2.3 | none |
| 29 | 3 | content.js:467 (FILMS.newflight, caption at 0 s) | "Norman Manley Airport, Kingston. December 1994." (caption) | The place line on screen already says it, and the reveal film opened with it. | 2.3 | none |
| 30 | 3 | content.js:385 (FILMS.newflight, caption at 17 s) | "It turns out onto the runway." (caption) | Word for word the same as the first flight film in chapter 1. | 2.3 | none |
| 31 | 3 | content.js:386 (FILMS.newflight, caption at 32.5 s) | "The engines roar. Faster and faster!" (caption) | Word for word the same as the first flight film in chapter 1. | 2.3 | none |
| 32 | 4 | content.js:104 (TALK 50, Mum) | "He serves Jamaican food, up in the sky." | Second line making the same point as "Some Air Jamaica flights have a chef"; the chef and the trolley say it next. | 3.1 | none |
| 33 | 4 | content.js:107 (TALK 50, Mum) | "It is in the pocket in front of your seat." | The on-screen goal is "Look at the magazine in your seat pocket." | 3.8 | none |
| 34 | 4 | steps.js:110 (LOOKS.magazine lines[1]) | "Air Jamaica first flew on 1 April 1969." | Told in chapter 1 (the card year, the first film caption). A recap inside a look. | 3.1 | none |
| 35 | 4 | steps.js:110 (LOOKS.magazine lines[2]) | "The Doctor Bird on the tail is called the Love Bird." | Told in chapter 1 by the tail look; the quiz asks it at the end. | 4.2 | none |
| 36 | 4 | steps.js:110 (LOOKS.magazine lines[3]) | "In 1994 new owners gave the planes new colours." | Told in chapter 3 (card, film, talk); journal page "New owners". | 3.5 | none |
| 37 | 4 | steps.js:110 (LOOKS.magazine lines[5]) | "Go and meet him at the front." | The on-screen goal is "Meet the chef at the front of the cabin." | 2.7 | none |
| 38 | 4 | content.js:113 (TALK 52, You) | "Are you on every flight?" (your line, shown not voiced) | Filler. Mum has just said "Some Air Jamaica flights have a chef". | 1.9 | none |
| 39 | 4 | content.js:114 (TALK 52, Chef Bailey) | "Only some. Today I am on yours!" | Answers the cut question; Mum already said "some", and the journal page "The flying chef" says he flew on some flights. | 2.7 | none |
| 40 | 4 | content.js:116 (TALK 52, Chef Bailey) | "Come and see what is on my trolley." | The on-screen goal is "Look at the chef's trolley." | 3.1 | none |
| 41 | 4 | steps.js:104 (LOOKS.trolley lines[3]) | "The chef asks you to take the ackee and saltfish to Mr Clarke." | The on-screen goal is "Carry the ackee and saltfish to Mr Clarke." | 5.0 | none |
| 42 | 4 | content.js:122 (TALK 55, You) | "Chef Bailey is on the plane with us." (your line, shown not voiced) | Your line only restates what the player has just done. | 3.1 | none |
| 43 | 5 | content.js:153 (TALK 70, Aunt Marcia) | "Jamaica could not keep paying for it." | Second line making the same point as "The airline owed a lot of money"; journal page "The sale" has both. | 2.7 | none |
| 44 | 5 | content.js:157 (TALK 70, Aunt Marcia) | "Open my old box on the table. I kept something." | The on-screen goal is "Open Aunt Marcia's old box." | 3.8 | none |
| 45 | 5 | content.js:166 (TALK 72, You) | "The very last one?" (your line, shown not voiced) | Mum has just said "It is the last Air Jamaica flight home." The chapter 6 card and Mum's first line there say it again. | 1.5 | none |
| 46 | 5 | content.js:167 (TALK 72, Mum) | "Yes. Aunt Marcia flew on the first day." | Mr Grant says this in chapter 6 ("your family saw the first and the last"). Told twice. | 3.1 | none |
| 47 | 5 | content.js:168 (TALK 72, Mum) | "We fly on the last." | Same bookend as the line before; Mr Grant says it better, in his chapter. | 1.9 | none |
| 48 | 6 | content.js:176 (TALK 90, Mum) | "Say hello to Mr Grant across the aisle." | The on-screen goal is "Talk to Mr Grant across the aisle." | 3.1 | none |
| 49 | 6 | content.js:181 (TALK 91, Mr Grant) | "Good evening, young lady." | Greeting filler. | 1.5 | none |
| 50 | 6 | content.js:186 (TALK 91, Mr Grant) | "Look out of the window. We are nearly home." | The on-screen goal is "Look out of the window." and the look is called "Nearly home". | 3.5 | none |
| 51 | 6 | steps.js:134 (LOOKS.window lines[2]) | "The plane starts to come down toward Kingston." | The next film opens with "The last Air Jamaica flight comes in over the sea." | 3.1 | none |

Sure cuts: 132 s of voiced speech plus 18 s of your own lines (shown, not voiced, and each also saves a tap). Of the voiced seconds, 14 s are film captions: those make the film quieter but do not shorten it (the `duration` and shots stay).

## Proposed cuts: judgement calls (14 lines)

Still repetitive, but each one gives up a small detail or a shot-matched word. The owner can take or leave any of them. Same rules as above.

| # | Ch | file:line | Exact current text | Why | Seconds saved | Risk |
|---|---|---|---|---|---|---|
| 1 | 1 | content.js:81 (TALK 13, Captain Ross) | "Jamaican pilots fly with us too." | Second line making the same point as "Air Canada lends the new airline some captains"; journal page "The captain" has both. | 2.3 | none |
| 2 | 1 | content.js:57 (TALK 10, Aunt Marcia) | "Fifty-eight of us start work today." | The number is on the journal page "The first crew". Nice detail, not needed to follow the story. | 2.3 | none |
| 3 | 2 | content.js:415 (FILMS.landing, caption at 14 s) | "The thin strip of land grows bigger." (caption) | Same as "There it is. Palisadoes. Home." before it. NOTE: the camera shot at 14 s to 22 s was timed to this word; the shot still works without it. | 2.7 | none |
| 4 | 3 | content.js:450 (FILMS.reveal, caption at 2.9 s) | "New colours for Air Jamaica." (caption) | Repeats the chapter title "New colours" that has just been read. | 1.9 | none |
| 5 | 3 | content.js:134 (TALK 40, You) | "Is the bird still on the tail?" (your line, shown not voiced) | A teaser the tail look answers. Cut with the next line. | 2.7 | none |
| 6 | 3 | content.js:135 (TALK 40, Aunt Marcia) | "You will see. Say hello to Mr Hines first." | The on-screen goal is "Talk to Mr Hines by the nose." Cut together with the teaser question. | 3.5 | none |
| 7 | 4 | steps.js:103 (LOOKS.trolley say[1]) | "It smells like home." | Mum has said "something smells so good"; Mr Clarke says it tastes like his mother's kitchen. | 1.5 | none |
| 8 | 4 | steps.js:109 (LOOKS.magazine say[1]) | "It opens on a story about the airline." | Filler between "You pull the magazine" and the first fact. | 3.1 | none |
| 9 | 2 | steps.js:90 (LOOKS.panel lines[2]) | "The row in the middle is for the four engines." | The throttles look says "four levers" and "one engine" for each two steps later. | 3.8 | none |
| 10 | 4 | content.js:124 (TALK 55, Mr Clarke) | "I am going to Toronto to see my daughter." | The chapter card already says the flight is to Toronto; not needed for the "little Jamaica" idea. | 3.5 | none |
| 11 | 6 | content.js:173 (TALK 90, Mum) | "Tia, this is it. The last Air Jamaica flight home." | Third telling in a row: Mum says it in chapter 5, the chapter card says it, then this. The next line, "It feels so quiet", is your own line and works as an opener. | 3.8 | none |
| 12 | 6 | content.js:183 (TALK 91, Mr Grant) | "I waved from the waving gallery." | Same point as "I watched the first jet leave". It does link back to chapter 1, so this is a judgement call. | 2.3 | none |
| 13 | 6 | steps.js:134 (LOOKS.window lines[0]) | "The sun is going down." | The line before says the sky is pink and gold. | 1.9 | none |
| 14 | 6 | content.js:501 (FILMS.lastlanding, caption at 24 s) | "The plane slows down." (caption) | Three beats of one motion in a row (slows, rolls back, stops). The throttle sound already tells it. | 1.5 | none |

Judgement cuts: 34 s voiced plus 3 s of your own lines.

## Cards: need one new clip each (so listed apart)

A card is read as one clip made from its whole text, so any change to a card re-records that one clip. Worth it only for the saving shown.

| file | Lines to delete | Why | Seconds saved | Risk |
|---|---|---|---|---|
| content.js (CARDS.end (the final card, read aloud as ONE clip: title + lines)) | "A bird on the tail, food that tasted like home, and a warm welcome." and "The planes went to another airline. The memories stayed." | Both lines are in the last journal page "What Jamaica kept" almost word for word, and the three tappable recap pages sit under the card. The card would read: "Air Jamaica flew its own jets from 1969 to 2010. What would you keep?" Needs one new clip (a shorter one). | 8.8 | none (journal page "What Jamaica kept" holds both) |

## Keep (checked, do not cut)

- GAME.fiction on the first card ("You are Dee, aged nine. You are fictional. The airline, its planes and its first day were real."): required statement. The journal pages "Dee and Aunt Marcia", "Tia and Mum", "Mr Grant" and others carry the same fact, but the first card is the owner's standard.
- "Chef Bailey is a real person. His words in this game are imagined" lives in the journal only: keep it there.
- Every talk keeps at least one line, because the story step needs the talk to finish and its journal page (the field journal: on each step) unlocks when the talk ends, not by any line.
- Chef Bailey's talk and Mr Clarke's talk are short already.

## What a cut touches

- Journal pages and goals: unlocked by the step (`journal:` / `needs:`), never by the text of a line. Confirmed in `talk()` in `games/air-jamaica/src/main.js`: the unlock runs when the talk ends.
- A talk must keep at least one line (`TALK[stage][id]` empty would skip the talk). No cut here empties one.
- Voice: clips are keyed by exact text, so deleted lines only leave unused clips. The mood maps in `tools/audio/air-jamaica-cast.mjs` (and `LINE_MOOD` for `talk again`) may keep entries for deleted lines; they do no harm, but can be tidied.
- After deleting, run the usual checks (`docs/TESTING.md`: `?test=audit`, `?test=layout`, the autoplayer) and `node tests/story-voice.mjs`. The autoplayer walks every step; it never reads a line's text.

## Totals

| | Seconds |
|---|---|
| Sure cuts, voiced | 132 |
| Sure cuts, your own lines (shown) | 18 |
| Judgement cuts, voiced | 34 |
| Judgement cuts, your own lines (shown) | 3 |
| Cards (new clip needed) | 9 |
| **All proposals** | **196** |
| **Sure cuts only (no new clip)** | **150** |
