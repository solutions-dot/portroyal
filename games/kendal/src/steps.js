/* games/kendal/src/steps.js: the story of Kendal 1957 as step tables for engine/story.js (docs/STANDARD.md, "Story flow").
   One entry per stage. Only the people in a step's needs.talk move that step on and get the gold mark; everyone else gives a short
   flavour line. Counts are added to the goal by the engine. The visible change for each "do" need is registered in main.js
   (STORY.shows), because it moves things in the scene. Rules: one short sentence per goal (owner rule 2), no em dashes. */

export const STEPS = {
  /* ===== chapter 1: the Spanish Town road, about 1844 ===== */
  10: { goal: 'Talk to Mass Dudley, Miss Cleo and the traveller.', needs: { talk: ['dudley', 'cleo', 'traveller'] }, next: 11 },
  11: { goal: 'Help Mass Dudley load his mule.', needs: { do: [{ id: 'mule', n: 3 }] }, next: 12 },
  12: { goal: 'Walk down the road to the men with the red and white poles.', needs: { go: ['poles'] }, at: { poles: [30, 0] }, next: 13 },
  13: { goal: 'Talk to the surveyor.', needs: { talk: ['surveyor'] }, next: 14 },
  14: { goal: 'Well done! Next, the day of the first train.', wait: true },
  /* ===== chapter 2: the first train, 21 November 1845 ===== */
  20: { goal: 'Talk to Mass Dudley, the boy and the clerk.', needs: { talk: ['dudley2', 'boy', 'clerk'] }, next: 21 },
  21: { goal: 'Look at the engine, the Projector.', needs: { do: ['engine'] }, next: 22 },
  22: { goal: 'Climb aboard the open carriage.', needs: { do: ['board'] }, next: 23 },
  23: { goal: 'Ride to Spanish Town and look at the crowds.', wait: true },
  23.5: { goal: "Take the water boy's bucket and pass it down the carriage.", needs: { do: [{ id: 'water', n: 3, carry: 'bucket' }] }, next: 23.6 },
  23.6: { goal: 'Ride to Spanish Town and look at the crowds.', wait: true },
  24: { goal: 'Hold on, the train is going home fast!', wait: true },
  25: { goal: 'Well done! Next, the railway reaches the hills.', wait: true },
  /* ===== chapter 3: a hill station, the 1890s ===== */
  /* Cause before effect (owner, 6 December 2026): the people on the platform set the scene, the train comes in and is coupled to the waiting wagons (OUTRO[30]
     in main.js, a scene), Miss Ruby gives the bananas job in her own talk, you carry the bunches into the wagon that is part of the train, Mr. Abel gives the
     brakes job in his talk, and the brakes you check are on vehicles that are really in that train. The order of a talk array is the order of the gold marks. */
  30: { goal: 'Talk to Mr. Abel, Mr. Gordon and Ezra.', needs: { talk: ['abel', 'gordon', 'ezraboy'] }, next: 31 },
  31: { goal: 'Talk to Miss Ruby about her bananas.', needs: { talk: ['ruby'] }, next: 32 },
  32: { goal: "Carry Miss Ruby's bunches to the wagon on the train.", needs: { do: [{ id: 'bunch', n: 4, carry: 'bunch' }] }, next: 33 },
  33: { goal: 'Talk to Mr. Abel about the brakes.', needs: { talk: ['abel'] }, next: 34 },
  34: { goal: 'Check the brakes along the train.', needs: { do: ['b0', 'b1', 'b2'] }, next: 35 },
  35: { goal: 'Well done! Next, a Sunday in 1957.', wait: true },
  /* ===== chapter 4: the excursion, Sunday 1 September 1957 ===== */
  /* Gran hands you the hamper in her own talk (main.js giveHamper), so the first talk is hers; you carry it to the last coach and set it down by her seat there */
  40: { goal: 'Talk to Gran, Lloyd and Mass Ezra on the platform.', needs: { talk: ['gran', 'lloyd', 'ezra'] }, next: 41 },
  41: { goal: 'Carry the hamper along the train to the last coach.', needs: { do: ['board57'] }, next: 42 },
  42: { goal: 'Enjoy the ride to Montego Bay.', wait: true },
  43: { goal: () => beachGoal(), needs: { do: [{ id: 'fun', n: 2 }] }, explore: true, next: 44 },
  44: { goal: 'The sun is going down, so talk to Gran.', needs: { talk: ['gran4'] }, next: 45 },
  45: { goal: 'Well done! Next, the train home.', wait: true },
  /* ===== chapter 5: the night train ===== */
  50: { goal: 'Talk to Gran, Lloyd and the mother with her baby.', needs: { talk: ['gran5', 'lloyd5', 'mother'] }, next: 51 },
  51: { goal: 'Look out of the windows as the train moves.', needs: { do: ['w0', 'w1'] }, next: 52 },
  52: { goal: 'Sit down with Gran and hold on.', needs: { do: ['seat'] }, next: 53 },
  53: { goal: 'Hold on!', wait: true },
  /* ===== chapter 6: the long night at Kendal ===== */
  60: { goal: 'Talk to Gran and Mr. Clive.', needs: { talk: ['gran6', 'clive'] }, next: 61 },
  61: { goal: 'Fill a bucket at the pipe for the nurse.', needs: { do: [{ id: 'water', n: 2, carry: 'bucket' }] }, next: 62 },
  62: { goal: 'Talk to the little girl who is lost.', needs: { talk: ['dawn'] }, next: 63 },
  63: { goal: 'Take the girl to the calling place, by the lamp.', needs: { do: ['calling'] }, next: 64 },
  64: { goal: 'Hold your lamp up, so the helpers can see the way.', needs: { do: ['lamp'] }, next: 65 },
  65: { goal: 'Wait with Gran for the morning.', wait: true },
  66: { goal: 'The sun is up: talk to Gran and Mr. Clive.', needs: { talk: ['gran6', 'clive'] }, next: 67 },
  67: { goal: 'Well done! The next chapter is in Chapters.', wait: true },
  /* ===== chapter 7: Kendal today ===== */
  70: { goal: 'Meet Miss Joy at the memorial.', needs: { talk: ['joy'] }, next: 71 },
  71: { goal: 'Look at the storyboard and the monument.', needs: { do: ['sb', 'mn'] }, explore: true, next: 72 },
  72: { goal: "Take a flower from Miss Joy's basket.", needs: { do: ['take'] }, next: 72.5 },
  72.5: { goal: 'Lay your flower at the foot of the monument.', needs: { do: ['flower'] }, next: 73 },
  73: { goal: 'Talk to Andre, who has a question.', needs: { talk: ['andre'] }, next: 74 },
  74: { goal: 'Well done! Your journey is in the Journal.', end: true },
};

/* the beach goal names what is still left to do, so after the band the player knows (owner, 6 December 2026: "After I listen to the band, I don't know what else I should do") */
export const BEACH_DONE = new Set();
const BEACH_TASKS = [['splash', 'splash in the sea'], ['castle', 'build a sandcastle'], ['band', 'listen to the band']];
export function beachGoal() {
  const left = BEACH_TASKS.filter(([k]) => !BEACH_DONE.has(k)).map((t) => t[1]), n = 3 - left.length;
  if (n >= 2 || left.length === 0) return 'Well done! Gran is waiting by the sea.';
  const list = left.length === 1 ? left[0] : left.slice(0, -1).join(', ') + ' or ' + left[left.length - 1];
  return (n === 0 ? 'Have fun at the beach: ' : 'One more: ') + list + '.';
}

/* which place each stage happens in (for ?test=flow, which brings each place in turn) */
export function placeOfStage(s) {
  if (s < 20) return 'road'; if (s === 23 || s === 23.5 || s === 23.6 || s === 24) return 'ride45'; if (s < 30) return 'station45'; if (s < 40) return 'hill';
  if (s <= 41) return 'kingston57'; if (s === 42) return 'coach'; if (s < 50) return 'beach'; if (s < 60) return 'coach'; if (s < 70) return 'crash'; return 'memorial';
}
