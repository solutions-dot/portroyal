# Kendal 1957: length and repetition review (30 November 2026)

Read-only review. Nothing under `games/` or `engine/` was changed. Estimates use 2.6 words per second, as asked. Where a film is timed by a delay in `run([[ms, fn], ...])`, the delay (not the words) is the real screen time, and I say so.

## Summary

Where the words live: `games/kendal/src/content.js` (all conversations in `TALK`, one-liners in `LATER`, chapter title cards in `CHAPTERS`, journal), `steps.js` (goals, on screen only), and `main.js` (film captions through `say()`, close-up "look" lines through `LOOK.look({lines})`, cards through `card()`: Who you are at 922, Projector 683, storyboard 707, monument 712, morning after 877, The End 886, chapter end at 564). Narrator clips are listed in `games/kendal/voice-lines.json` (53 narrator lines and cards); the character clips are in `voice-cast.json`.

Estimated speech, with forced story talks and films counted, optional "meet" chats (the lady, the guard, Miss Pearl, the boy on the ride, the coach chats) shown in brackets:

| Chapter | Talks | Films and captions | Look lines and cards | Title / end cards | About |
|---|---|---|---|---|---|
| 1 The slow road | 116 s | none | none | Who you are 12 s, title 5 s | 2.2 min |
| 2 The iron horse | 58 s (+15 s optional) | ride out 17 s speech in 17 s, ride back 17 s speech in 23 s | engine look 6 s + card 12 s | title 3 s, end 2 s | 2.2 min |
| 3 Up into the hills | 99 s | train arrives 25 s film, 13 s speech | brake looks 7 s | title 3 s, end 2 s | 2.4 min |
| 4 The Sunday excursion | 67 s (+22 s optional) | ride 36 s film, 20 s speech | band look 6 s, gran4 15 s | title 4 s, end 2 s | 2.0 min |
| 5 The night train | 40 s | 3 captions 12 s, crash run 31 s film, 17 s speech | window looks 9 s | title 3 s | 1.6 min |
| 6 The long night | 97 s | morning film 31 s film, 13 s speech, lamp 6 s | morning-after card 31 s | none (chapter 6 starts from the crash fade) | 2.5 min (longest) |
| 7 We remember Kendal | 36 s, plus Andre's talk a second time, 18 s | flower 4 s | board 10 s, monument 5 s + card 12 s | The End card 12 s | 1.7 min |

Total about 14 minutes of speech (about 1 minute more if every optional chat is read), inside a game of about 35 to 45 minutes. 1,500 words of conversation (9.6 minutes), the rest is captions and cards.

Where it is longest:
1. Chapter 6 end card "The morning after" is 80 words (about 31 s read aloud) and every fact on it is on a journal page unlocked by the same call. The chapter then ends with one more Gran and Mr. Clive talk (stage 66), which repeats it.
2. Chapter 7 plays Andre's whole conversation twice. Steps 70 and 73 both list `andre` as a story talk and `TALK.andre` has no "second visit" version, so the conversation (5 lines and the 3-way question) plays at the start and again after the flower. By reading engine/story.js `talk()`, step 73 gives `kind: 'story'`, which plays `TALK.andre` in full. Please confirm with a quick playthrough. This is a code or steps change, not a text cut: either remove `andre` from step 70, or give step 73 a short one-line talk. Saves about 18 s.
3. Chapter 3 repeats the brake message about six times (Abel's first talk, abel2, abel3, three brake looks, the journal, and again in chapter 4 by Mass Ezra). Chapter 1 and 3 both make the "old roads were slow" point.

Films are paced by delays, not by words. The ride captions are about 2.5 words per second of speech but the player waits through each 3 to 7 s step. Cutting a caption only saves time if its delay is also cut, so the seconds saved for films below are the delay of that step, and the RIDE.target or sound effect on the same step should be kept.

Other findings (no cut table row):
- **The chapter-3 train arrival** (`ON[32]`, main.js 777) tweens for 18 s while three captions speak for 11 s. Shorten the tween to about 10 s. Saves about 8 s, no text lost.
- **Chapter end cards**: "Chapter N is finished!" with "Well done." (main.js 564, four times) is followed by the goal text "Well done! Next, ..." (steps.js 14, 25, 35, 45) and then the next chapter's title card. The words "Well done." are only about 0.8 s each, but the engine (`engine/chapter-end.js` `nextLines`) is shared, so any change belongs there for all games.
- **Place captions** (`showPlace`, on screen only, not spoken) repeat the title card: "Kendal, Manchester. About half past eleven." appears in main.js 842 right after the same words on black in crashRun, and chapter 2, 4 and 7 captions repeat the year. Zero speech seconds, but less clutter.
- **Who you are** (main.js 922, 12 s) and the journal page "You in this game" are the same three sentences. It is the required "you are fictional" statement. Keep it; if it must be shorter, "You are a child in Jamaica." is the only line that can go (saves 2 s and a new clip).
- **Final card**: owner rule says the game ends on "You can read your journey in the Journal.", so keep the last paragraph. "It was also a day when many people helped." overlaps the journal and recap but is the story's closing idea, so I did not propose it.
- **Later one-liners** (`LATER`) repeat first-talk lines nearly word for word (for example `lloyd5` "I want to see all the stations!" and "Look at the stars!", `gran4` "What a lovely day."). They are optional taps and cost the player nothing unless they tap twice, so they are left.
- Nothing proposed touches a line that carries an unlock (`slowroad`, `higglers`, `free`, `railway-plan`, `hills`, `bananas`, `brakes`, `excursion`, `diesel`, `ezra`) or the lamp `give`. The only required statements in the game are the Who you are card, the journal "fictional" lines and the monument card's second paragraph ("We do not know its real words, so these are our own."), all kept.

Voice clips: dialogue and narrator clips are keyed by exact text. Every row below is a whole-line deletion, so it only leaves unused clips. A card (Projector, storyboard, monument, morning after, The End) is one clip keyed by its title and all paragraphs, so deleting a paragraph from a card means one new clip for that card (rows marked card).

## Proposed cuts

| file:line | exact current text | why it is repetitive | seconds saved | risk |
|---|---|---|---|---|
| kendal/src/content.js:31 | Everyone is slow on this road. That is how it is. | Third way of saying the road is slow (miles, mud, mule and foot are already said). The journal page Travel before trains says the rest. | 4.2 | none |
| kendal/src/content.js:41 | Good day. I walk to Spanish Town on business. | Greeting and filler. Says nothing the next line does not. | 3.5 | none |
| kendal/src/content.js:42 | My horse is lame today. This road is hard on everyone. | Same point as Mass Dudley (hard road, mud, everyone is slow) one minute earlier. | 4.2 | none |
| kendal/src/content.js:63 | A steam engine will pull carriages along them. | The traveller already said "Iron rails, and a steam engine to pull carriages along them." Two conversations, one fact. | 3.1 | none |
| kendal/src/content.js:66 | An engine cannot climb a muddy hill. | Second reason for "the ground must be flat and straight", which is the line before it. | 2.7 | none |
| kendal/src/content.js:69 | Come back for the first train. You will not forget it. | Forward hook. The next chapter opens with its own title card ("The first train in Jamaica") one click later. | 4.2 | none |
| kendal/src/content.js:50 | Come. Men are working down the road. Something new. | Filler lead-in. The last line of the same talk says where to go. | 3.5 | none |
| kendal/src/content.js:57 | Walk to the end of the road. Ask the men with poles. | The goal says it in the next second: "Walk down the road to the men with the red and white poles." The arrow also points there. | 4.6 | none |
| kendal/src/content.js:77 | Look at that crowd. Half of Kingston is here. | Says what the picture shows. The next chapter-2 captions and Mass Dudley's earlier lines already set the scene. | 3.5 | none |
| kendal/src/content.js:86 | They say she is faster than a horse! | The boy says "Faster than any horse!" again on the ride (boyRide), and the film captions say "Faster than any horse" a third time. | 3.1 | none |
| kendal/src/content.js:89 | Tickets here! Stand behind the line, please. | Greeting shout. LATER clerk repeats "Tickets here, please." and "Mind the line." | 2.7 | none |
| kendal/src/content.js:93 | Please keep back from the engine. She is hot and loud. | The lady says "Do keep away from the engine, dear." The engine look shows it hissing. | 4.2 | none |
| kendal/src/main.js:756 | Slowly at first, past the houses. | Scenery caption between "The train jerks forward" and "Out across wet, marshy land". The step waits 3.6 s only to read it. Delete the say() and shorten that delay to about 0.4 s (keep the RIDE.target). | 3.2 | none |
| kendal/src/main.js:766 | Cheers all along the line. | Repeats "The crowd cheers!" from the first ride. Keep the fanfare SFX and the RIDE.target, drop the caption and the 4.2 s wait. | 4.2 | none |
| kendal/src/main.js:766 | Faster than any mule. Faster than any horse. | Third caption for one idea ("the ride back is fast. About 30 miles an hour!" and "back in about forty minutes"). Boy line and journal also say it. | 4.8 | none |
| kendal/src/main.js:681 | Built in Manchester, England, in 1844. | The boy already said "built in a city called Manchester, in England" and the Projector journal page says it with the date. | 2.3 | none |
| kendal/src/content.js:107 | Welcome to the hill station, child. | Greeting. The title card and place caption already say where you are. | 2.3 | none |
| kendal/src/content.js:116 | Then a ship takes them across the sea. | Mr. Gordon already said "Bananas must reach the ship within two days". | 3.1 | none |
| kendal/src/content.js:117 | How did bananas travel before the railway? | Chapter 1 was entirely this question. Cut with the answer below. | 2.7 | none |
| kendal/src/content.js:118 | By mule, over rough tracks. It took much longer. | Answer to the question above, which repeats all of chapter 1 (mule, rough roads, slow). | 3.5 | none |
| kendal/src/content.js:125 | Going up is slow work for the engine. | Mass Ezra says "Going up is slow. Coming down, hold on tight" in chapter 4, and the film caption says "The engine works hard on the steep slope." | 3.1 | none |
| kendal/src/content.js:128 | Who checks the brakes? | Question for a one-line answer that repeats "the brakes are the most important thing" (previous line). Cut with the answer. | 1.5 | none |
| kendal/src/content.js:129 | Everyone. Every time. Without fail. | Answer to the cut question. The brake point is made again in abel2 and abel3. | 1.9 | none |
| kendal/src/content.js:139 | Before a train goes down the hill, we test its brakes. | Said already by Mr. Abel in the first talk ("Coming down is the danger... brakes are the most important"). The goal and the next line say what to do. | 4.2 | none |
| kendal/src/content.js:146 | Now the train can go on to Montego Bay. Safe and sound. | Last line of chapter 3 previews chapter 4 (Montego Bay), which has its own title card and ride. The line before already carries the unlock. | 4.6 | none |
| kendal/src/content.js:135 | I will be on the railway all my life. You will see. | Same promise as "When I am big, I will work on the railway." Mass Ezra pays it off in chapter 4 ("I stayed on the railway all my life") without needing it. | 4.6 | none |
| kendal/src/main.js:778 | The engine works hard on the steep slope. | Mr. Abel says this in his first talk, and the picture shows it. Keep the SFX. | 3.6 | none |
| kendal/src/main.js:688 | The carriage brake handle holds. Good. | Brake looks 2 and 3 each say "... Good." after the same action as look 1. Delete lines for brakes 2 and 3 (the pull and the tag are the picture). Confirm LOOK.look accepts an empty lines list. | 2.3 | none |
| kendal/src/main.js:688 | The wagon brake block is firm. Good. | Same as above. | 2.3 | none |
| kendal/src/content.js:151 | Good morning, my dear. Did you eat your breakfast? | Greeting and filler. The next line gives the news. | 3.5 | none |
| kendal/src/content.js:155 | Stay close to me, and we will have a lovely day. | LATER gran says "Stay close." and "Hold the hamper tight". Gran says "lovely day" again in gran4. | 4.2 | none |
| kendal/src/content.js:162 | I will look out of every window! | Chapter 5 Lloyd says "I want to see every station. I will not sleep." | 2.7 | none |
| kendal/src/content.js:165 | Morning, young ones. I know this line like my own hand. | Greeting. The next line asks the same question as the story step. | 4.2 | none |
| kendal/src/content.js:169 | Now it is diesel. But the hills are the same old hills. | Lloyd says there are two engines (journal "The 1957 train" has the diesel page). Ezra's next line makes the hill point. | 4.6 | none |
| kendal/src/content.js:195 | The train will be full, and everyone tired and happy. | Lloyd (ch5) and the mother also say it is crowded. "Everyone tired" repeats "What a lovely day". | 3.8 | none |
| kendal/src/main.js:791 | Off we go! The platform slides away. | Second ride-start caption in a row ("The doors close. A whistle blows" then this then "The towns roll by"). Delete the say() and the 3.6 s wait, fold RIDE.target = 8 into the next step. | 3.6 | none |
| kendal/src/main.js:793 | Down toward the sea, in the bright afternoon. | Followed one step later by "Montego Bay! The sea!". Keep setRigTheme and the speed, drop caption. | 3.6 | none |
| kendal/src/main.js:797 | The sun is going down over the sea. | The goal says it ("The sun is going down, so talk to Gran") and Gran says it ("The sun is going down, my dear"). The sky colour change shows it. | 3.6 | none |
| kendal/src/content.js:201 | Here we are. The last coach again. Sit by the window. | Almost word for word what Gran said in chapter 4 (granCoach: "Here we are. The last coach. Sit by the window."). | 4.2 | none |
| kendal/src/content.js:212 | It was a lovely day. The sea was so blue. | Gran said "What a lovely day. The sea was so blue." in chapter 4 (gran4). Same sentence twice. | 3.8 | none |
| kendal/src/main.js:803 | Montego Bay railway station. Evening, and the sky is going dark. | The chapter title card says "Sunday night. The long way home." and the picture shows dusk. Keep the env tween. | 4.2 | none |
| kendal/src/main.js:805 | The train climbs into the hills, slowly and steadily. | Third time the hills are climbed in speech (chapter 4 ride, Mr. Ellis "We are climbing to Greenvale"). Keep RIDE.target. | 4.2 | none |
| kendal/src/main.js:827 | Greenvale. The highest station on the line. | Same caption already played in the chapter 4 ride (and Mr. Ellis names Greenvale). Keep unlock('greenvale') and the RIDE.target = 8 and shorten the wait. | 3.6 | none (the greenvale unlock is also in chapter 4 and in crashSkip) |
| kendal/src/content.js:225 | Hear those voices? People need help. Stay close to me. | The caption just before ("You hear voices in the dark") and Clive's next lines say it. LATER gran6 says "Stay close to me." | 3.8 | none |
| kendal/src/content.js:230 | Everyone from Kendal is coming. More every minute. | Mr. Clive just said "We ran down at once". The journal Helpers page and the morning card say hundreds came. | 3.1 | none |
| kendal/src/content.js:233 | Fill the bucket and take it to her. | The goal says it ("Fill a bucket at the pipe for the nurse"). Keep "The pipe is by the road." for where. | 3.1 | none |
| kendal/src/content.js:237 | Trucks will carry people to the hospitals. Mandeville, and Spaldings. | Journal Helpers page says it (with May Pen). Move nothing, the page already has it. | 3.8 | none |
| kendal/src/content.js:238 | Stay with the grown-ups. Keep your lamp high. | Lamp-up is said five times in chapter 6 (Gran, this line, the goal, the caption "You hold the lamp high", Louise). | 3.1 | none |
| kendal/src/content.js:251 | Good work, child. A lamp and a kind heart help most. | Praise after "Mama! Mama!". Mr. Clive says "Thank you, child" a minute later. | 4.2 | none |
| kendal/src/content.js:254 | Thank you, child. Kendal will not forget this night. | Gran ends the chapter with "Let us never forget this night" and Clive says "We will remember them" next. | 3.5 | none |
| kendal/src/content.js:256 | You and your Gran are safe. Thank God for that. | Gran's first line next, "The sun is up, my dear. We are alive." says the same. | 3.8 | none |
| kendal/src/main.js:857 | You hold the lamp high. | The goal says it ("Hold your lamp up") and the picture shows it. Keep "Helpers carry people up the path, safe in your light." | 2.6 | none |
| kendal/src/main.js:870 | In the morning light, you see all of it. | The picture shows it. The chapter-6 end card says what you see next. | 3.8 | none |
| kendal/src/main.js:877 | Hundreds of people from Kendal and nearby helped through the night. | Same as the Helpers journal page that unlocks on this very card, and Gran's "So many people helped us". | 4.2 | none |
| kendal/src/main.js:877 | Friday 8 September was a National Day of Mourning. The railway later replaced all its wooden coaches with metal ones. | Both facts are word for word on the After the crash journal page, unlocked by finishCh6 in the same call. | 7.7 | none (journal page "mourning" carries both facts) |
| kendal/src/main.js:877 | Four new pages are in your journal. | The Journal button glows with the count and a chime plays (and the facts above are the pages). | 2.3 | none |
| kendal/src/content.js:270 | Read the storyboard and the monument. Take your time. | The goal says it ("Look at the storyboard and the monument"). LATER joy says "Take your time." | 3.5 | none |
| kendal/src/content.js:278 | Every September first, people gather here to remember. | Remembering Kendal journal page says it. The final card says it again ("Thank you for remembering"). | 3.1 | none |
| kendal/src/main.js:712 | The real monument has the names of 177 people. It also thanks the helpers and remembers the survivors. | Word for word on the Remembering Kendal journal page ("it has the names of 177 people ... thanks the helpers and remembers the survivors"). Keep the second paragraph, which is the required statement. | 7.3 | none (journal carries it). Keep the next paragraph, "We do not know its real words, so these are our own." |
| kendal/src/main.js:707 | Close to 200 people died. | The storyboard card is one sentence that three other places say (Andre "Close to two hundred people", the chapter-6 card, the Toll journal page). End the look with its three lit lines and go straight to LOOK.back(). | 2 | none |

**Total estimated seconds saved by the table: 216 s (about 3.6 minutes).**

## What each cut would break

- No row touches a line with `unlock:`, `give:`, `choices:` or `set:`.
- Conversations are finished by playing every line, so a shorter talk is fine for `STORY.done`.
- LINE_MOOD keys for cut lines become unused; nothing fails.
- Film rows: keep the `SFX` call and the `RIDE.target = ...` of the step, remove the `say()` and shorten the wait. `skipWhat` lists the caption lines of ON[23], ON[42] and ON[65] and the resume ride on the What happened card; remove the same lines there.
- Check afterwards: `?auto=N&one` for chapters 1 to 7, `?test=layout`.

## Totals

Estimated seconds saved by the table: about 3.6 minutes if all rows are taken (216 s). Add about 18 s for Andre's repeat, about 8 s for the shorter train arrival, and about 14 s of the chapter 6 card (already in the table as three card rows).
