/* Gold in Helsinki, 1952: the people, what they say, the story steps (engine/story.js), the looks and the journal. Design: docs/games/helsinki-1952.md; the places:
   docs/games/helsinki-1952/places-and-visuals.md; the record: docs/games/helsinki-1952/notes/record.md. Standard English, short lines, one idea each (rule 2).
   You are a fictional team helper (owner, 9 December 2026). The four runners are real; they say only plain, imagined everyday words, and their journal pages say so (rule 3).
   Names are given as the record gives them. Bodies are borrowed stand-ins (no athlete's vest or shorts exist yet): listed as work in the game's doc. */

/* the story people. base is the packed body; at is where they stand [x, z] in their first place; face the yaw they face. */
export const CAST = {
  bennett: { who: 'Mr Bennett', base: 'sel_crowdman66', at: [-14, 9.5], face: Math.PI * 0.5, idle: 'IdleM', scale: 1, sex: 'm' },          /* a school coach, fictional */
  lloyd: { who: 'Lloyd', base: 'sel_boy66', at: [-11.5, 8.0], face: Math.PI * 0.6, idle: 'Idle', scale: 0.9, sex: 'm' },                      /* a school runner, fictional */
  hollis: { who: 'Mr Hollis', base: 'man_shirt', hide: ['Cap'], at: [-13, 8.5], face: Math.PI * 0.5, idle: 'IdleM', scale: 1, sex: 'm' },   /* Kendal's man in shirt and waistcoat, with a face, so his mouth moves with his voice (14 December 2026: the crowd copy he had has no face) */     /* the club trainer at the London ground, fictional */
  pryce: { who: 'Mr Pryce', base: 'man_suit', hide: ['Cap', 'TopHat'], at: [-30, 14.2], face: Math.PI * 0.5, idle: 'IdleM', scale: 1, sex: 'm' },   /* Kendal's man in a suit and trilby, with a face (14 December 2026) */      /* the team's steward, fictional */
  wint: { who: 'Arthur Wint', base: 'hs_runner_a', run: 7, at: [-30, 14], face: Math.PI * 0.5, idle: 'IdleM', scale: 1.08, sex: 'm', real: true },
  laing: { who: 'Leslie Laing', base: 'hs_runner_b', run: 3, at: [-6, 5], face: 0, idle: 'IdleM', scale: 1, sex: 'm', real: true },
  mckenley: { who: 'Herb McKenley', base: 'hs_runner_a', run: 0, at: [-3, 5.4], face: 0.2, idle: 'IdleM', scale: 1, sex: 'm', real: true },
  rhoden: { who: 'George Rhoden', base: 'hs_runner_c', run: 4, at: [1, 5.2], face: -0.2, idle: 'IdleM', scale: 1, sex: 'm', real: true },
  aarne: { who: 'Aarne', base: 'sel_boy66_crowd', at: [-12, 5.8], face: 0, idle: 'Idle', scale: 0.86, sex: 'm' },                             /* a Finnish boy at the village, fictional */
  jada: { who: 'Jada', base: 'sel_girl66_crowd', at: [-30, 14], face: Math.PI * 0.5, idle: 'Idle', scale: 0.92, sex: 'f' },                    /* a school runner in Kingston today, fictional */
  champ: { who: 'Mr Clarke', base: 'man2025', hide: ['Cap', 'Hat', 'Chain'], at: [-26, 19.4], face: Math.PI * 0.5, idle: 'IdleM', scale: 1, sex: 'm' },     /* a Champs official, fictional */
};
export const NAMES = Object.fromEntries(Object.entries(CAST).map(([k, c]) => [k, c.who]));
export const PEOPLE = NAMES;

/* the talks. 'You' is the helper. Real runners: imagined everyday words only; each says nothing the record does not allow. */
export const TALK_LINES = {
  bennett: [
    { who: 'Mr Bennett', text: 'Good, you came early. Take the stopwatch.', mood: 'happy' },
    { who: 'You', text: 'Is it for the race today?' },
    { who: 'Mr Bennett', text: 'Yes. Lloyd runs, you keep the time.', mood: 'explain' },
    { who: 'Mr Bennett', text: 'Eyes on the tape, not on your feet.', mood: 'calm' },
    { who: 'Mr Bennett', text: 'Go and see the start line. Look closely.', mood: 'yes' },
  ],
  lloyd: [
    { who: 'Lloyd', text: 'I have run barefoot all year. Today I run in spikes.', mood: 'happy' },
    { who: 'You', text: 'Are you nervous?' },
    { who: 'Lloyd', text: 'A little. Stand where I can see you.', mood: 'calm' },
  ],
  hollis: [
    { who: 'Mr Hollis', text: 'Dry evening. Good. The cinders hold the spikes.', mood: 'explain' },
    { who: 'You', text: 'Who trains here, Mr Hollis?' },
    { who: 'Mr Hollis', text: 'Students, clerks, one medical man. After work, always.', mood: 'happy' },
    { who: 'Mr Hollis', text: 'Dr Wint is a medical student. He runs at dusk.', mood: 'explain' },
    { who: 'Mr Hollis', text: 'Look at the start hole. Cinders are dug by hand.', mood: 'yes' },
  ],
  pryce: [
    { who: 'Mr Pryce', text: 'Wembley, at last. Keep your eyes open.', mood: 'happy' },
    { who: 'You', text: 'It is so big.' },
    { who: 'Mr Pryce', text: 'Keep the team\'s things together. Mr Wint needs his towel.', mood: 'explain' },
    { who: 'Mr Pryce', text: 'Go to the tunnel. Mr Wint is warming up.', mood: 'yes' },
  ],
  wint: [
    { who: 'Arthur Wint', text: 'Hello. Is that my towel? Thank you.', mood: 'happy' },
    { who: 'You', text: 'You race the 400 metres today.' },
    { who: 'Arthur Wint', text: 'I do. One lap, all the way round. Stay close.', mood: 'explain' },
    { who: 'Arthur Wint', text: 'Tell the team: we run for Jamaica.', mood: 'calm' },
  ],
  laing: [
    { who: 'Leslie Laing', text: 'Fresno feels far away now. Here we are together.', mood: 'happy' },
    { who: 'You', text: 'Which leg do you run?' },
    { who: 'Leslie Laing', text: 'The second. I hand on to Herb.', mood: 'explain' },
  ],
  mckenley: [
    { who: 'Herb McKenley', text: 'The third leg. I take it hard, then hold on.', mood: 'explain' },
    { who: 'You', text: 'Will it be close?' },
    { who: 'Herb McKenley', text: 'It always is. That is why we train apart and come together.', mood: 'calm' },
  ],
  rhoden: [
    { who: 'George Rhoden', text: 'I run last. The baton is warm when it reaches me.', mood: 'happy' },
    { who: 'You', text: 'Are you ready?' },
    { who: 'George Rhoden', text: 'Ask me at the tape.', mood: 'calm' },
  ],
  aarne: [
    { who: 'Aarne', text: 'So many flags! Which one is yours?', mood: 'happy' },
    { who: 'You', text: 'Jamaica. It is a long way from here.' },
    { who: 'Aarne', text: 'Welcome to Finland. The stadium is tall. You will see.', mood: 'yes' },
  ],
  aarne5: [
    { who: 'Aarne', text: 'I got a ticket! Seventy thousand people, and one is me.', mood: 'happy' },
    { who: 'You', text: 'Where do you sit?' },
    { who: 'Aarne', text: 'High up. Wave, and I will wave back.', mood: 'happy' },
  ],
  pryce5: [
    { who: 'Mr Pryce', text: 'The last race. Stay close to the track.', mood: 'calm' },
    { who: 'You', text: 'Is the baton ready?' },
    { who: 'Mr Pryce', text: 'Almost. Look up at the tower first. Then take it.', mood: 'yes' },
  ],
  jada: [
    { who: 'Jada', text: 'It is Champs! The whole island is here.', mood: 'happy' },
    { who: 'You', text: 'Do you know the story of the relay of 1952?' },
    { who: 'Jada', text: 'The four men? Everyone knows their names.', mood: 'explain' },
  ],
  champ: [
    { who: 'Mr Clarke', text: 'Two lines of children. Hold your places.', mood: 'happy' },
    { who: 'You', text: 'I carry the stopwatch. I keep the time.' },
    { who: 'Mr Clarke', text: 'Then you are part of the story. Go and see the finish.', mood: 'yes' },
  ],
};
export const FLAVOUR = Object.fromEntries(Object.keys(CAST).map((k) => [k, ['Good luck today.']]));

/* the story steps. Chapter k has stages k0.. : a talk, a look (a close-up with sound), a film. Races are cinematics, never a skill game (owner, 9 December 2026). */
export const STEPS = {
  /* Chapter 1, "Four Roads to the Track": a school ground in Jamaica */
  10: { goal: 'Talk to Mr Bennett and Lloyd.', needs: { talk: ['bennett', 'lloyd'] }, next: 11 },
  11: { goal: 'Look at the stopwatch and the start line.', needs: { do: ['stopwatch', 'chalk'] }, next: 12 },
  12: { goal: 'The school race.', wait: true, next: 13 },
  13: { goal: 'Chapter 1 is done.', wait: true, end: true },
  /* Chapter 2, "London, 1948": a club ground, then Wembley */
  20: { goal: 'Talk to Mr Hollis.', needs: { talk: ['hollis'] }, next: 21 },
  21: { goal: 'Look at the start hole in the cinders.', needs: { do: ['trowel'] }, next: 22 },
  22: { goal: 'Talk to Mr Pryce at Wembley.', needs: { talk: ['pryce'] }, next: 23 },
  23: { goal: 'Take the towel to Arthur Wint.', needs: { talk: ['wint'] }, next: 24 },
  24: { goal: 'The 400 metres final.', wait: true, next: 25 },
  25: { goal: 'The relay, two days later.', wait: true, next: 26 },
  26: { goal: 'Chapter 2 is done.', wait: true, end: true },
  /* Chapter 3, "Four Years, Three Continents": three tracks, one letter each */
  30: { goal: 'Illinois.', wait: true, next: 31 },
  31: { goal: 'Fresno.', wait: true, next: 32 },
  32: { goal: 'Eskilstuna.', wait: true, next: 33 },   /* three short films with a moving camera, not three still looks (owner, 10 December 2026) */
  33: { goal: 'Chapter 3 is done.', wait: true, end: true },
  /* Chapter 4, "Helsinki Village" */
  40: { goal: 'Meet Aarne at the village gate.', needs: { talk: ['aarne'] }, next: 41 },
  41: { goal: 'Talk to Laing, McKenley and Rhoden.', needs: { talk: ['laing', 'mckenley', 'rhoden'] }, next: 42 },
  42: { goal: 'Look at the team sheet.', needs: { do: ['teamsheet'] }, next: 43 },
  43: { goal: 'Chapter 4 is done.', wait: true, end: true },
  /* Chapter 5, "The Last Lap": the stadium at Helsinki */
  50: { goal: 'Talk to Aarne and Mr Pryce.', needs: { talk: ['aarne', 'pryce'] }, next: 51 },
  51: { goal: 'Look up at the tower.', needs: { do: ['tower'] }, next: 52 },
  52: { goal: 'Look at the baton.', needs: { do: ['baton'] }, next: 53 },
  53: { goal: 'The relay.', wait: true, next: 54 },
  54: { goal: 'Chapter 5 is done.', wait: true, end: true },
  /* Chapter 6, "Home, and the Flag": Kingston today */
  60: { goal: 'Talk to Jada and Mr Clarke.', needs: { talk: ['jada', 'champ'] }, next: 61 },
  61: { goal: 'Look at the finish line.', needs: { do: ['finish'] }, next: 62 },
  62: { goal: 'The story goes on.', wait: true, end: true },
};

/* the looks: where to stand (ACTS in main.js) and what the camera sees. view: p the eye, look the target, fov; say the short lines, one at a time. Lines are plain words. */
export const LOOKS = {
  stopwatch: { label: 'Look at the stopwatch', sound: 'clink', view: { p: [-3.12, 1.02, -6.6], look: [-3.2, 0.85, -6.77], fov: 30 }, act: 2.4, line: 3.0,
    say: ['Mr Bennett\'s stopwatch. A school race is timed by hand.', 'Press at the gun, press at the tape. Your thumb is the clock.'],
    note: ['The stopwatch and the table are drawn for the game. This school ground is a general picture.'], page: 'roads' },
  chalk: { label: 'Look at the start line', sound: 'stone', view: { p: [2.6, 0.9, -8.4], look: [0.0, 0.02, -10.75], fov: 42 }, act: 2.6, line: 3.0,
    say: ['A line of chalk across red earth. That is all a start needs.', 'Arthur Wint, Herb McKenley, Les Laing and George Rhoden all learned to run on grounds like this one.'],
    note: ['This school ground is a general picture. The real grounds of the 1930s and 1940s are still to be found.'], page: 'roads' },
  trowel: { label: 'Look at the start hole', sound: 'dig', view: { p: [-9.4, 0.7, 8.6], look: [-11.0, 0.05, 10.0], fov: 38 }, act: 2.8, line: 3.0,
    say: ['A runner digs two small holes in the cinders with a trowel.', 'Spikes push off against them.'],
    note: ['The ground in this scene is a general picture. Where Arthur Wint trained in London is still to be found.'], page: 'harriers' },
  illinois: { label: 'Look at the Illinois track', sound: 'wind', view: { p: [10, 1.7, 7], look: [-6, 3.5, -26], fov: 46 }, act: 3.2, line: 3.2,   /* the long field house across the bend */
   
    say: ['Illinois. Herb McKenley trains at the university under Coach Leo Johnson.', 'He is the NCAA champion in the 220 and the 440 yards in 1946 and 1947.'], note: ['This is a general picture of a Midwest track.'], page: 'illinois' },
  fresno: { label: 'Look at the Fresno track', sound: 'cloth', view: { p: [-19.5, 0.45, 10.2], look: [16, 0.2, 10.4], fov: 40 }, act: 2.6, line: 3.0,   /* low, along the lane lines, under palms */
   
    say: ['Fresno, California. Leslie Laing runs for Fresno State.', 'Four runners, four different grounds, one baton still to come.'], note: ['This is a general picture of a California track.'], page: 'fresno' },
  eskilstuna: { label: 'Look at the Eskilstuna track', sound: 'wood', view: { p: [14, 1.1, 2], look: [0, 2.0, -21], fov: 38 }, act: 3.6, line: 3.4,   /* the small wooden stand at the finish */
   
    say: ['Eskilstuna, Sweden, 22 August 1950.', 'George Rhoden runs the 400 metres in 45.8 seconds. It is a world record.'], note: ['The ground in Eskilstuna is a general picture. Its real look is still to be found.'], page: 'eskilstuna' },
  teamsheet: { label: 'Look at the team sheet', sound: 'paper', view: { p: [-7.6, 1.5, 3.2], look: [-7.0, 1.45, 6.6], fov: 40 }, act: 2.4, line: 3.2,
    say: ['The order for the relay: Wint, Laing, McKenley, Rhoden.', 'Eight Jamaicans compete in Helsinki. Jamaica is still a British colony.'], lines: ['The order and the facts are from the record. The sheet itself is drawn for the game.'], page: 'team' },
  tower: { label: 'Look up at the tower', sound: 'wind', view: { p: [-27, 1.7, 9.5], look: [62, 44, -6], fov: 50 }, act: 3.0, line: 3.2,
    say: ['A tall, slim tower beside the stadium.', 'It is 72.71 metres high. The relay final is about to begin below it.'],
    note: ['The tower is drawn to its real height. The Official Report plates are still to be read for its shape.'], page: 'relay' },
  baton: { label: 'Look at the baton', sound: 'wood', view: { p: [-27.3, 1.42, 3.78], look: [-27.2, 0.97, 3.2], fov: 30 }, act: 2.6, line: 3.2,
    say: ['The baton goes from hand to hand, never dropped.', 'In 1952 the final is in the late afternoon, about 17:20.'], lines: ['The baton is drawn for the game. The numbers are from Olympedia and the Gleaner.'], page: 'relay' },
  finish: { label: 'Look at the finish line', sound: 'cheer', view: { p: [-1.4, 1.2, 9.2], look: [3, 0.3, 14.75], fov: 46 }, act: 3.0, line: 3.2,
    say: ['This is the National Stadium in Kingston, by day, today.', 'The finish is a white line across the track. Every race here ends at it.'], note: ['This is a general picture of the stadium. Independence, 1962 shows it by night.'], page: 'home' },
};

/* the films: each is a short list of shots, played one after the other (main.js playFilm). t is the film's seconds; shots carry the camera and what the runners do. */
export const FILMS = {
  /* Camera plan: each lap runs east along the finish straight, round the east end, west along the far straight, round the west end and back to the finish line (src/main.js lapPoint).
     Shots are placed on the infield or behind the line, never in a lane. run [a, b] is the part of the race (0 to 1) the shot shows. */
  school: { place: 'school', next: 13, secs: 20, open: 'steps', foot: 'step_dirt', title: 'The school race', shots: [
    { view: { fov: 40 }, cam: { lead: [-7, -3], in: 2.5, h: 1.2 }, pack: [0, 1], say: ['The whole school is round the ground. Lloyd crouches at the line.', 'Bare feet and borrowed spikes. The race begins.'], run: [0, 0.25] },
    { view: { fov: 42 }, cam: { lead: [-3, 2], in: 3, h: 1.0 }, pack: [0, 1], say: ['Down the far side, red dust flying.'], run: [0.25, 0.5] },
    { view: { fov: 36 }, cam: { lead: [-5, -3], in: 2, h: 1.1 }, pack: [0, 1], say: [], run: [0.5, 0.75] },
    { view: { fov: 40 }, cam: { lead: [7, 3], in: 2, h: 1.0 }, pack: [0, 1], say: ['Lloyd breaks the tape. The school roars.', 'A small island, a long way to go.'], run: [0.75, 1], sound: 'cheer' } ] },
  illinois: { place: 'illinois', next: 31, secs: 28, open: 'wind', foot: 'step_dirt', title: 'Illinois', page: 'illinois', shots: [
    { view: { p: [4, 1.5, 7.2], look: [21, 1.15, 14.6], fov: 46 }, say: ['Illinois. Herb McKenley trains at the university under Coach Leo Johnson.'], run: [0, 0] },
    { view: { fov: 40 }, cam: { lead: [-6, -3], in: 4, h: 1.2 }, pack: [0, 1, 2], say: ['He is the NCAA champion in the 220 and the 440 yards in 1946 and 1947.'], run: [0, 0.3], fx: [[0.3, 'clink', { vol: 0.5 }]] },
    { view: { fov: 36 }, cam: { lead: [8, 4], in: 4, h: 1.3 }, pack: [0, 1, 2], say: [], run: [0.3, 0.5] } ] },
  fresno: { place: 'fresno', next: 32, secs: 28, open: 'wind', foot: 'step_dirt', title: 'Fresno', page: 'fresno', shots: [
    { view: { p: [4, 1.5, 7.2], look: [21, 1.15, 14.6], fov: 46 }, say: ['Fresno, California. Leslie Laing runs for Fresno State.'], run: [0, 0] },   /* the start line, so the runner the words name is in the shot (owner, 10 December 2026) */
    { view: { fov: 40 }, cam: { lead: [-6, -3], in: 4, h: 1.2 }, pack: [0, 1, 2], say: ['Four runners, four different grounds, one baton still to come.'], run: [0, 0.3] },
    { view: { fov: 36 }, cam: { lead: [8, 4], in: 4, h: 1.3 }, pack: [0, 1, 2], say: [], run: [0.3, 0.5] } ] },
  eskilstuna: { place: 'eskilstuna', next: 33, secs: 28, open: 'wind', foot: 'step_gravel', title: 'Eskilstuna', page: 'eskilstuna', shots: [
    { view: { p: [8.2, 1.4, 9.6], look: [13.1, 1.2, 13.5], fov: 40 }, say: ['Eskilstuna, Sweden, 22 August 1950.'], run: [0, 0] },
    { view: { fov: 40 }, cam: { lead: [-6, -3], in: 4, h: 1.2 }, pack: [0], say: ['George Rhoden runs the 400 metres in 45.8 seconds. It is a world record.'], run: [0.5, 0.8], fx: [[0.3, 'clink', { vol: 0.4 }]] },
    { view: { fov: 36 }, cam: { lead: [8, 4], in: 4, h: 1.3 }, pack: [0], say: [], run: [0.8, 1], fx: [[1.5, 'crowd', { vol: 0.9 }]] } ] },
  e1948a: { place: 'wembley', next: 25, secs: 30, open: 'cheer', foot: 'step_gravel', title: 'The 400 metres final', shots: [
    { view: { p: [-7, 1.1, 9.2], look: [4, 1.0, 13.4], fov: 38 }, say: ['5 August 1948. Wembley. Wet cinders and a heavy sky.'], run: [0, 0], fx: [[0.5, 'flash', { n: 4, ms: 3000 }], ['end', 'pistol', { vol: 1.5 }]] },
    { view: { fov: 42 }, cam: { lead: [-5, -2], in: 6, h: 1.0 }, pack: [0, 1], say: ['Herb McKenley, the favourite, runs from the gun.'], run: [0, 0.14], fx: [[0.2, 'crowd', { vol: 1.2 }], [0.3, 'flash', { n: 6, ms: 3000 }]] },
    { view: { fov: 42 }, cam: { lead: [-4, 3], in: 6, h: 0.9 }, pack: [0, 1], say: ['McKenley sweeps into the back straight.'], run: [0.14, 0.28] },
    { view: { fov: 40 }, cam: { lead: [6, 4], in: 6, h: 1.1 }, pack: [0, 1], say: ['Arthur Wint, a medical student, is behind him.'], run: [0.28, 0.42] },
    { view: { fov: 42 }, cam: { lead: [1, -3], in: 6, h: 1.0 }, pack: [0, 1], say: ['At halfway McKenley leads by seven metres.'], run: [0.42, 0.56] },
    { view: { fov: 40 }, cam: { lead: [-6, -4], in: 6, h: 1.4 }, pack: [0, 1], say: [], run: [0.56, 0.7] },
    { view: { fov: 42 }, cam: { lead: [3, 1], in: 6, h: 0.9 }, pack: [0, 1], say: ['Off the last bend, the effort gets to McKenley. His stride shortens.'], run: [0.7, 0.84] },
    { view: { fov: 40 }, cam: { lead: [7, 3], in: 5, h: 1.0 }, pack: [0, 1], say: ['Twenty metres from the tape, Wint catches him, and goes past.'], run: [0.84, 1], fx: [[0.3, 'crowd', { vol: 1.3 }]] },
    { view: { fov: 36 }, cam: { lead: [9, 5], in: 4, h: 1.3 }, pack: [0, 1, 2, 3], say: ['Wint 46.2. McKenley 46.4. Whitfield 46.9. Jamaica has its first Olympic gold.'], run: [1, 1.07], runFrac: 0.4, sound: 'cheer', fx: [[0, 'crowd', { vol: 1.6 }], [0.1, 'flash', { n: 14, ms: 5000 }], [1.5, 'crowd', { vol: 1.2 }]] } ] },
  e1948b: { place: 'wembley', next: 26, secs: 30, open: 'wind', foot: 'step_gravel', title: 'Two days later: the relay', shots: [   /* other stations than the final's (cinematics audit): a low shot behind the start, a high one from the east end, a long lens across the infield, a view from behind */
    { view: { p: [-5, 0.7, 13.2], look: [22, 1.0, 12.4], fov: 40 }, say: ['7 August 1948. The relay final. Jamaica is the favourite.'], run: [0, 0], fx: [[0.5, 'flash', { n: 4, ms: 2600 }], ['end', 'pistol', { vol: 1.5 }]] },
    { view: { p: [-5, 0.7, 13.2], look: [22, 1.0, 12.4], fov: 40 }, say: [], run: [0, 0.17], fx: [[0.2, 'crowd', { vol: 1.2 }]] },
    { view: { fov: 44 }, cam: { lead: [-6, -2], in: 3, h: 1.0 }, pack: [0, 1, 2, 3], say: [], run: [0.17, 0.34] },
    { view: { fov: 34 }, cam: { lead: [-4, -2], in: 2.5, h: 1.1 }, pack: [0], say: ['On the first leg, Arthur Wint pulls a muscle.'], run: [0.34, 0.5] },
    { view: { fov: 34 }, cam: { lead: [4, 2], in: 2.5, h: 1.0 }, pack: [0], say: ['He stops. Jamaica does not finish.', 'It costs the chance, nothing more. They have four years to come back.'], run: [0.5, 0.68] } ] },
  /* the exchange and finish cameras stand on the infield between the track and the photo-finish tower, not behind it: from 9 m in, its legs and the finish posts cut across the runners (review, 14 December 2026: "bad camera angles") */
  e1952: { place: 'helsinki', next: 54, secs: 109, open: 'cheer', foot: 'step_gravel', title: 'The relay', shots: [
    { view: { fov: 40 }, cam: { lead: [-6, -3], in: 6, h: 1.4 }, pack: [0, 4], say: ['27 July 1952. Helsinki Olympic Stadium. About 70,000 people.'], run: [0, 0], fx: [[0.5, 'flash', { n: 6, ms: 3000 }], ['end', 'pistol', { vol: 1.5 }]] },
    { view: { fov: 40 }, cam: { lead: [-6, -3], in: 6, h: 1.4 }, pack: [0, 4], say: ['Arthur Wint takes the first leg. The Americans are a stride ahead.'], run: [0, 0.055], fx: [[0.2, 'crowd', { vol: 1.3 }]] },
    { view: { fov: 34 }, cam: { lead: [-3, 3], in: 6, h: 1.6 }, pack: { xch: 0 }, say: ['Wint hands on to Leslie Laing. The baton changes hands at a run.'], run: [0.22, 0.28], fx: [[1.3, 'clink', { vol: 0.5 }], [1.1, 'flash', { n: 3, ms: 2600 }]] },
    { view: { fov: 34 }, cam: { lead: [-3, 3], in: 6, h: 1.6 }, pack: { xch: 1 }, fx: [[2.6, 'clink', { vol: 0.5 }], [2.2, 'flash', { n: 4, ms: 4500 }]], say: ['Laing hands on to Herb McKenley, more than ten metres behind.', 'McKenley runs the fastest leg, about 45 seconds.'], run: [0.46, 0.54] },
    { view: { fov: 34 }, cam: { lead: [-3, 3], in: 6, h: 1.6 }, pack: { xch: 2 }, fx: [[2.6, 'clink', { vol: 0.5 }], [2.2, 'flash', { n: 4, ms: 4500 }]], say: ['He hands on first, a tenth of a second ahead.', 'George Rhoden takes the last leg, with Mal Whitfield close behind.'], run: [0.71, 0.79] },
    { view: { fov: 34 }, cam: { lead: [-6, -3], in: 7, h: 1.5 }, pack: [3, 7], say: ['Whitfield is on his shoulder for the whole last lap. He cannot pass.'], run: [0.94, 1], minK: 0.75, fx: [[0.3, 'crowd', { vol: 1.3 }]] },
    { view: { fov: 40 }, cam: { lead: [9, 5], in: 2.5, h: 1.3 }, pack: [0, 1, 2, 3, 4, 5, 6, 7], say: ['Jamaica 3:03.9. A world record, by a tenth of a second.'], run: [1, 1.03], runFrac: 0.3, sound: 'cheer', fx: [[0, 'crowd', { vol: 1.6 }], [0.1, 'flash', { n: 14, ms: 6000 }], [2, 'crowd', { vol: 1.2 }]] } ] },
  home: { place: 'kingston', next: null, secs: 26, open: null, foot: 'step_dirt', title: 'The story goes on', shots: [
    { view: { fov: 34 }, cam: { lead: [-5, -3], in: 4, h: 1.1 }, pack: [0, 1], say: ['Arthur Wint became a doctor and later Jamaica\'s High Commissioner in London.', 'Herb McKenley coached the national team for nearly twenty years.'], run: [0, 0.2] },
    { view: { fov: 34 }, cam: { lead: [-3, 2], in: 4, h: 1.0 }, pack: [0, 1], say: [], run: [0.2, 0.45] },
    { view: { fov: 42 }, cam: { lead: [-6, -4], in: 2, h: 1.2 }, pack: [0, 1], say: ['Every year, school teams from all over the island race here at Champs.'], run: [0.45, 0.8] },
    { view: { p: [-22, 1.4, 2], look: [-34.1, 1.1, 9.6], fov: 44 }, pack: [0, 1], say: ['On this track today, Jamaican children run in green, black and gold.', 'They run because four men ran first.'], run: [0.8, 1], fx: [[0.5, 'crowd', { vol: 0.8 }], [0.8, 'flash', { n: 6, ms: 4000 }]] } ] },
};

/* how long each film really plays (a shot lasts its stretch of the race or its lines, whichever is longer, plus a glide): the score tool and the film player read this */
for (const F of Object.values(FILMS)) F.duration = Math.round(F.shots.reduce((n, sh) => n + Math.max(((sh.run[1] - sh.run[0]) * F.secs) / (sh.runFrac || 1), sh.say.reduce((m, t) => m + t.split(/\s+/).length / 2.3 + 0.7, 0)) + 1.2, 0));   /* the same lengths main.js plays (a shot is its race stretch or the narrator's time, whichever is longer) */

/* Characters with no recording yet (owner, 9 December 2026: narration first, characters later). Their lines stay silent and show as text; tests/voice-coverage.mjs skips these names. Take a name out when its voice is recorded. */
export const SILENT = [];   /* nobody is silent now: every person has a voice (owner, 9 December 2026, tools/audio/helsinki-1952-cast.mjs) */
export const CARDS = { end: { title: 'The stopwatch', lines: ['You kept the time at every race, from a school ground to Helsinki. The next race is yours.', 'Thank you for playing.'] } };
export const GAME = { id: 'helsinki-1952', recap: [{ icon: '🥇', label: 'The lost relay', page: 'relay48', img: 'recap/relay48.jpg' }, { icon: '🏟️', label: 'Four runners, one team', page: 'team', img: 'recap/team.jpg' }, { icon: '🇯🇲', label: 'The relay of 1952', page: 'relay', img: 'recap/relay.jpg' }], fiction: 'You are a team helper, fictional, and so are Mr Bennett, Lloyd, Mr Hollis, Mr Pryce, Aarne, Jada and Mr Clarke. The runners, the races and the stadiums are real. The stadiums are general pictures, not copies.' };
export const CHAPTERS = [
  { id: 'roads', name: 'Four Roads to the Track', year: '1930s', first: 10, last: 13, caption: 'A school ground · Jamaica', intro: 'A school sports day, and a start line in the red earth.' },
  { id: 'london', name: 'London, 1948', year: 'August 1948', first: 20, last: 26, caption: 'Wembley · London · 5 August 1948', intro: 'A club track after work, then Wembley Stadium.' },
  { id: 'three', name: 'Four Years, Three Continents', year: '1948 to 1952', first: 30, last: 33, caption: 'Illinois, Fresno and Eskilstuna', intro: 'The four runners train apart, on three continents.' },
  { id: 'village', name: 'Helsinki Village', year: 'July 1952', first: 40, last: 43, caption: 'The Olympic village · Helsinki', intro: 'Flags from every country, and the relay still to come.' },
  { id: 'last', name: 'The Last Lap', year: '27 July 1952', first: 50, last: 54, caption: 'Helsinki Olympic Stadium · 27 July 1952', intro: 'A bright afternoon, a tall tower, and a baton.' },
  { id: 'home', name: 'Home, and the Flag', year: 'Today', first: 60, last: 62, caption: 'The National Stadium · Kingston', intro: 'Champs, at the National Stadium. Children are warming up.' },
];
export const chapterOf = (stage) => { let c = 0; for (let i = 0; i < CHAPTERS.length; i++) if (stage >= CHAPTERS[i].first) c = i; return c; };

export const SOURCES = {
  olympedia: { name: 'Olympedia, the 1948 men\'s 400 m final and the 1952 men\'s 4x400 m relay', url: 'https://www.olympedia.org/' },
  gleaner: { name: 'Jamaica Gleaner, "Legendary Olympic triumph" (AP report of 28 July 1952)', url: 'https://jamaica-gleaner.com/' },
  observer: { name: 'Jamaica Observer, "Magical moment" (6 August 2021)', url: 'https://www.jamaicaobserver.com/' },
  britannica: { name: 'Britannica, the 1948 Olympic Games, London', url: 'https://www.britannica.com/' },
};
export const JOURNAL = [
  { id: 'helper', title: 'You, the team helper', simple: ['You are a team helper in this game. You are fictional.', 'You carry the stopwatch, the towel and the baton, so you see each stadium up close.'], deeper: ['The four runners, the races, the times and the stadiums are real. You, Mr Bennett, Lloyd, Mr Hollis, Mr Pryce, Aarne, Jada and Mr Clarke are made up.', 'The words Wint, Laing, McKenley and Rhoden say are imagined everyday words. Wint\'s words in the game are imagined, and so are Laing\'s, McKenley\'s and Rhoden\'s.', 'The record gives no quotation from any of the four.'] },
  { id: 'roads', title: 'Four roads to the track', simple: ['Four runners came from four parts of Jamaica.', 'Arthur Wint was born at Plowden in Manchester. Herb McKenley at Pleasant Valley in Clarendon.'], deeper: ['Leslie Laing was born at Linstead in St Catherine and George Rhoden in Kingston.', 'The school grounds in the game are general pictures. Where the races of the 1930s were held is still to be found.'], source: 'olympedia' },
  { id: 'harriers', title: 'Running after work', simple: ['In 1948 Arthur Wint was a medical student at St Bartholomew\'s Hospital in London.', 'He ran for Polytechnic Harriers, after his hospital work.'], deeper: ['The club ground in the game is a general picture. Its real look is still to be found.'], source: 'olympedia' },
  { id: 'wembley', title: 'Wembley, 5 August 1948', simple: ['Arthur Wint won the 400 metres in 46.2 seconds. It was Jamaica\'s first Olympic gold.', 'Herb McKenley was second and Mal Whitfield third.'], deeper: ['Herb McKenley led by seven metres at halfway, and Wint caught him twenty metres from the finish (Olympedia).', 'Wint equalled the Olympic record of Bill Carr, set in 1932. The track was wet and slow.'], source: 'olympedia' },
  { id: 'relay48', title: 'The lost relay', simple: ['Two days later Arthur Wint pulled a muscle in the relay final.', 'Jamaica did not finish.'], deeper: ['Jamaica had been a favourite. The Observer says an injury to Wint put an end to that hope.'], source: 'observer' },
  { id: 'illinois', title: 'Illinois', simple: ['Herb McKenley trained at the University of Illinois under Coach Leo Johnson.', 'He was the NCAA 220 and 440 yard champion in 1946 and 1947.'], deeper: ['The track in the game is a general picture of a Midwest track.'], source: 'olympedia' },
  { id: 'fresno', title: 'Fresno', simple: ['Leslie Laing ran for Fresno State, in California.'], deeper: ['The track in the game is a general picture. The real ground is still to be found.'], source: 'olympedia' },
  { id: 'eskilstuna', title: 'Eskilstuna, 1950', simple: ['On 22 August 1950, George Rhoden ran 45.8 for 400 metres in Eskilstuna, Sweden.', 'It was a world record.'], deeper: ['Rhoden studied at Morgan State in the United States and ran for Jamaica.'], source: 'olympedia' },
  { id: 'team', title: 'The Jamaican team of 1952', simple: ['Eight Jamaicans competed in Helsinki. Jamaica was a British colony.', 'The relay order was Wint, Laing, McKenley, Rhoden.'], deeper: ['"In those days you had to pay all your expenses," said Fennell, a Calabar pupil in 1952 (Observer).'], source: 'observer' },
  { id: 'relay', title: 'The relay of 1952', simple: ['Jamaica won the 4x400 relay in 3 minutes 3.9 seconds, by hand timing. It was a world record.', 'The old record was 3:08.2, set by the United States in 1932.'], deeper: ['Automatic timing gave 3:04.04 for Jamaica and 3:04.21 for the United States.', 'Herb McKenley ran the third leg in about 45 seconds. The 1952 Official Report prints 45.1; Olympedia gives 44.6. Sources differ by half a second.', 'The final was at about 17:20 in front of about 70,000 people, including the Duke of Edinburgh (AP, 28 July 1952).'], source: 'gleaner' },
  { id: 'home', title: 'Home, and the flag', simple: ['After his running, Arthur Wint worked as a doctor and served as Jamaica\'s High Commissioner in London.', 'Herb McKenley coached the national team from 1954 to 1973.'], deeper: ['Jamaica became independent in 1962. In 1952 it was still a colony, and the Observer says the team competed under the British flag.'], source: 'observer' },
];
export const QUIZZES = [
  { id: 'relay', title: 'The relays', blurb: 'Four questions about 1948 and 1952.', chapter: 5, items: [
    { q: 'Who won the 400 metres at Wembley in 1948?', opts: [{ t: 'Arthur Wint', ok: true }, { t: 'Herb McKenley' }, { t: 'Mal Whitfield' }], why: 'Arthur Wint won in 46.2. Herb McKenley was second.' },
    { q: 'What happened to Wint in the 1948 relay?', opts: [{ t: 'He pulled a muscle', ok: true }, { t: 'He dropped the baton' }, { t: 'He was disqualified' }], why: 'Wint pulled a muscle and Jamaica did not finish the final.' },
    { q: 'What was special about Jamaica\'s relay in 1952?', opts: [{ t: 'A world record', ok: true }, { t: 'A tie' }, { t: 'A false start' }], why: 'Jamaica ran 3:03.9 by hand, a world record.' },
    { q: 'Who ran the fastest leg in 1952?', opts: [{ t: 'Herb McKenley', ok: true }, { t: 'Leslie Laing' }, { t: 'George Rhoden' }], why: 'Herb McKenley ran the third leg in about 45 seconds, the fastest of the four Jamaican legs.' },
  ] },
];
