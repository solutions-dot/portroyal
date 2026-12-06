/* engine/profile-clips.js: the clip registry for the motion capture clips (the `Mc` names; docs/MOCAP_LOCOMOTION.md, docs/MOCAP_INGAME.md).
   One row per clip, with the tags the owner asked for (6 December 2026: "more tags than just mood ... so that clips can be placed accurately"). Plain data, no imports,
   so engine/anim.js, engine/gesture.js, engine/ambient.js, the dev checks and the tests all read the same table (rule 10). engine/profile.js turns it into choices.

   THE TAGS (every tag is checked by tests/profile.mjs; the words are in VOCAB at the bottom)
     kind      idle | walk | run | turn | start | stop | step | act    (act: a one-off action played once)
     role      talk        close up: the player may stand beside them and talk (plain idles and walks, wave hello, shrugs, explain, handshake)
               background  seen at a distance or doing their own thing: every other clip
               none        never used (the clips the owner rejected: kept for review only)
     posture   standing | walking | crouching | seated        (where the body is at the start; `seated` is only for clips that lock to a seat, see anim.js SEATED)
     age       child | adult | old, a list, or null for anyone      sex  m | f, or null for anyone
     energy    calm | lively | tired | tense
     social    where the clip suits: player (talking to the player), one (to one person), group (a few together), crowd (among many), alone
     scene     the mood of the place it suits (engine/ambient.js MOODS): lively | calm | sad. Empty: any scene. A sad scene gets no lively clip (rule 16's spirit).
     hands     free (arms hang and swing; may hold a hanging load) | gesture (the hands move, so a hand that holds a case or basket cannot play it: HAND_TALK) |
               hips | back | pockets | face | out (arms held out) | hold (holds a prop: `prop` says which)
     prop      cane | broom | spade | hammer | case | basket | box | cloth | load | heavy   (the thing in the hand, built like the cane: engine/grip.js, engine/carryload.js)
     place     the kind of place it suits (soft): yard | street | worksite | indoors | station. Empty: anywhere.
     needs     what the scene must give it, or the clip is not chosen: prop:<kind>, seat, stairs, obstacle, low, window, plank, partner, pockets, sight-up, sneak, startle,
               path (a clip that carries its own turn or travel: the engine must move the body along it), cut (a walk-then-act take that must be cut into an in-place piece first;
               worked out from the measured travel, see engine/profile.js `needsOf`)
     trait     a trait the person must have: heavy (a heavier build) | proud (an official, a merchant). A clip with a trait is only for people with it.
     sensitive fear | quarrel | grief | hurt: rule 4 and the game's own docs. Never chosen unless the caller allows it (`allow`), so the crowd never plays one by chance.
     voice     speak (a speaker's gesture) | listen (a listener's reaction) | both. Default speak.
     mood      the dialogue moods it fits (engine/gesture.js GESTURES: calm, explain, question, yes, no, happy, greet, thanks, angry, sad, afraid, speech, point)
     cloth     { bodyId: cm }: the worst the hands go into that body's cloth, where the cloth check measured it (docs/MOCAP_LOCOMOTION.md). Not listed: 0 or not measured.
     hat       'brim': a hat's brim is in the way (the crying clips bring the hands to the face)
     hipsY     null: worked out from the measured hips height (engine/profile.js `hipsYOf`: low, high or a big rise keeps the hips height, HIPS_Y). true or false overrides it.
     pace      the game moves the person and engine/anim.js paces the clip to the ground (WALKS)
     stance    keep (play as baked) | level (engine/anim.js STANDING: the standing level and leg rest). Everything is `keep` until each clip is measured with
               tools/review/posture-probe.mjs (rule 12): the bake already straightens (`upright`), and levelling would undo a stoop that is the point (the old).
     src       100style | cmu (the credit each needs on the credits panel)
     status    candidate (staged, the owner has not yet judged it in a game) | approved | rejected
     note      one line */
export const VOCAB = {
  kind: ['idle', 'walk', 'run', 'turn', 'start', 'stop', 'step', 'act'],
  role: ['talk', 'background', 'none'],
  posture: ['standing', 'walking', 'crouching', 'seated'],
  age: ['child', 'adult', 'old'],
  sex: ['m', 'f'],
  energy: ['calm', 'lively', 'tired', 'tense'],
  social: ['player', 'one', 'group', 'crowd', 'alone'],
  scene: ['lively', 'calm', 'sad'],
  hands: ['free', 'gesture', 'hips', 'back', 'pockets', 'face', 'out', 'hold'],
  prop: ['cane', 'broom', 'spade', 'hammer', 'case', 'basket', 'box', 'cloth', 'load', 'heavy'],
  place: ['yard', 'street', 'worksite', 'indoors', 'station'],
  needs: ['seat', 'stairs', 'obstacle', 'low', 'window', 'plank', 'partner', 'pockets', 'sight-up', 'sneak', 'startle', 'path', 'cut', 'sidestep'],   /* and prop:<kind> */
  trait: ['heavy', 'proud'],
  sensitive: ['fear', 'quarrel', 'grief', 'hurt'],
  voice: ['speak', 'listen', 'both'],
  mood: ['calm', 'explain', 'question', 'yes', 'no', 'happy', 'greet', 'thanks', 'angry', 'sad', 'afraid', 'speech', 'point'],
  stance: ['keep', 'level'],
  src: ['100style', 'cmu'],
  status: ['candidate', 'approved', 'rejected'],
};

const ALL_SOCIAL = ['player', 'one', 'group', 'crowd', 'alone'], MIXED = ['group', 'crowd', 'alone'], LIVELY_OK = ['lively', 'calm'];
const DEFAULTS = { role: 'background', posture: 'standing', age: null, sex: null, energy: 'calm', social: MIXED, scene: [], hands: 'free', prop: null, place: [], needs: [], trait: null, sensitive: null, voice: 'speak', mood: [], cloth: {}, hat: null, hipsY: null, pace: false, stance: 'keep', src: '100style', status: 'candidate', note: '' };
export const CLIPS = {};
const c = (name, kind, o = {}) => { CLIPS[name] = { name, kind, ...DEFAULTS, ...o, needs: [...(o.needs || [])] }; };
const walk = (name, o) => c(name, 'walk', { posture: 'walking', pace: true, ...o });
const idle = (name, o) => c(name, 'idle', o);
const run = (name, o) => c(name, 'run', { posture: 'walking', pace: true, scene: LIVELY_OK, energy: 'lively', ...o });
const act = (name, o) => c(name, 'act', { src: 'cmu', ...o });

/* ---------- close and talking: plain idles and walks ---------- */
idle('McIdleNeutral', { role: 'talk', social: ALL_SOCIAL, note: 'relaxed standing, weight shifts' });
idle('McIdleProud', { role: 'talk', social: ALL_SOCIAL, trait: 'proud', note: 'chest up: a merchant, an official' });
idle('McIdleHandsBack', { role: 'talk', hands: 'back', age: ['adult', 'old'], note: 'an elder, a guard, a visitor' });
walk('McWalkNeutral', { role: 'talk', social: ALL_SOCIAL, note: 'an easy everyday walk' });
walk('McWalkProud', { role: 'talk', trait: 'proud', energy: 'lively', note: 'upright and quicker' });
walk('McWalkHandsBack', { role: 'talk', hands: 'back', age: ['adult', 'old'], note: 'a stroll with the hands behind the back' });
idle('McIdleOld', { role: 'talk', age: ['old'], energy: 'tired', note: 'weight shifting slowly' });
walk('McWalkOld', { role: 'talk', age: ['old'], energy: 'tired', note: 'slow, short steps (0.26 m/s)' });
idle('McIdleStickL', { role: 'talk', hands: 'hold', prop: 'cane', needs: ['prop:cane'], age: ['adult', 'old'], energy: 'tired', note: 'stick in the left hand' });
walk('McWalkStickL', { role: 'talk', hands: 'hold', prop: 'cane', needs: ['prop:cane'], age: ['adult', 'old'], energy: 'tired', note: 'stick in the left hand' });
walk('McWalkStickR', { role: 'talk', hands: 'hold', prop: 'cane', needs: ['prop:cane'], age: ['adult', 'old'], energy: 'tired', note: 'stick in the right hand' });
idle('McIdleHeavy', { role: 'talk', trait: 'heavy', note: 'a heavier person standing' });
walk('McWalkHeavy', { role: 'talk', trait: 'heavy', note: 'a wider gait' });
idle('McIdleAkimbo', { role: 'talk', hands: 'hips', note: 'hands on hips' });
walk('McWalkAkimbo', { role: 'talk', hands: 'hips', energy: 'lively', note: 'walking with hands on hips' });
idle('McIdlePockets', { role: 'talk', hands: 'pockets', needs: ['pockets'], note: 'held back until the clothes have pockets (the cloth check: 5 to 8 cm into every body)' });
walk('McWalkPockets', { role: 'talk', hands: 'pockets', needs: ['pockets'], note: 'held back until the clothes have pockets' });
idle('McIdleSad', { role: 'talk', scene: ['sad'], energy: 'tired', note: 'low and heavy: the morning after' });
walk('McWalkSad', { role: 'talk', scene: ['sad'], energy: 'tired', note: 'a slow, heavy walk' });
walk('McWalkHappy', { role: 'talk', scene: LIVELY_OK, energy: 'lively', note: 'a light, happy walk: a celebrating crowd' });

/* ---------- close and talking: gestures ---------- */
act('McWaveHello', { voice: 'both', role: 'talk', hands: 'gesture', mood: ['greet'], social: ['player', 'one', 'group', 'crowd'], scene: LIVELY_OK, energy: 'lively', note: 'wave hello (the same take is a goodbye)' });
act('McHandshake', { voice: 'both', role: 'talk', hands: 'gesture', mood: ['greet', 'thanks'], social: ['one'], needs: ['partner'], note: 'a handshake offered to someone (2 s)' });
act('McExplain', { role: 'talk', hands: 'gesture', mood: ['explain', 'calm'], social: ['player', 'one', 'group'], note: 'explaining with the hands (8 s)' });
act('McShrug', { voice: 'both', role: 'talk', hands: 'gesture', mood: ['question', 'calm'], social: ['player', 'one', 'group'], note: 'a shrug (2.4 s)' });
act('McShrug2', { voice: 'both', role: 'talk', hands: 'gesture', mood: ['question', 'calm'], social: ['player', 'one', 'group'], note: 'a long shrug (5.8 s)' });
act('McShrug3', { voice: 'both', role: 'talk', hands: 'gesture', mood: ['question', 'calm'], social: ['player', 'one', 'group'], note: 'a short shrug (2.3 s)' });

/* ---------- background: walks and runs ---------- */
run('McRunNeutral', { note: 'an everyday run' });
run('McRunProud', { trait: 'proud', note: 'an upright run' });
run('McHurry', { age: ['adult', 'old'], note: 'a quick light jog (2.2 m/s)' });
run('McSkip', { age: ['child'], note: 'a child skipping: yards and streets, in the background (owner, 6 December 2026)' });
run('McJump', { age: ['child'], cloth: { galdy: 3 }, note: 'two feet together; lands 3 cm into Galdy\'s skirt, meant for the boy' });
walk('McWalkBalance', { hands: 'out', needs: ['plank'], place: ['worksite', 'yard'], note: 'along a narrow path or plank, arms out' });
walk('McWalkLookUp', { needs: ['sight-up'], note: 'looking up: a plane, the sky, a tall ship' });
walk('McWalkGlance', { energy: 'tense', note: 'glancing back over the shoulder' });
walk('McWalkCrouch', { posture: 'crouching', energy: 'tense', needs: ['sneak'], note: 'creeping low and quiet' });
walk('McWalkLimpL', { energy: 'tired', sensitive: 'hurt', note: 'limping on the left leg' });
walk('McWalkLimpR', { energy: 'tired', sensitive: 'hurt', note: 'limping on the right leg' });
walk('McStepBack', { pace: false, kind: 'step', needs: ['sidestep'], note: 'the game moves the person backward' });
walk('McStepSide', { pace: false, kind: 'step', needs: ['sidestep'], note: 'the game moves the person sideways' });
c('McTurnWalkL', 'turn', { posture: 'walking', needs: ['path'], note: 'a walking turn to the left, about 77 degrees (planted turns stay TurnL and TurnR)' });
c('McTurnWalkR', 'turn', { posture: 'walking', needs: ['path'], note: 'a walking turn to the right, about 69 degrees' });
c('McStartWalk', 'start', { needs: ['path'], note: 'from standing into a walk' });
c('McStopWalk', 'stop', { posture: 'walking', needs: ['path'], note: 'from a walk to standing' });

/* ---------- background: actions (props are built like the cane: engine/grip.js, engine/carryload.js) ---------- */
act('McSitStand', { needs: ['seat'], place: ['yard', 'indoors', 'station'], note: 'sit down on a chair, then get up (6.3 s); one chair height: measure a seat anchor', cloth: { galdy: 3.4 } });
act('McStairsUp', { needs: ['stairs'], note: 'walk up stairs and over' });
act('McStairsUp2', { needs: ['stairs'], note: 'walking up stairs' });
act('McStairsUp3', { needs: ['stairs'], note: 'walking up stairs' });
act('McStepOver', { needs: ['obstacle'], note: 'walk and step over something' });
act('McDuckUnder', { needs: ['low'], cloth: { galdy: 5.8 }, note: 'duck under something' });
act('McPickUpBox', { hands: 'hold', prop: 'box', needs: ['prop:box'], note: 'walk up, bend and pick up a box' });
act('McPickUpLaundry', { hands: 'hold', prop: 'basket', needs: ['prop:basket'], note: 'walk up and pick up a laundry basket' });
act('McPickUpNormal', { hands: 'hold', prop: 'box', needs: ['prop:box'], note: 'the same pick-up, plain' });
act('McPickUpOldMan', { hands: 'hold', prop: 'box', needs: ['prop:box'], age: ['old'], sex: 'm', energy: 'tired', cloth: { galdy: 5.8 }, note: 'an old man' });
act('McPickUpLady', { hands: 'hold', prop: 'box', needs: ['prop:box'], sex: 'f', note: 'a graceful lady' });
act('McPickUpStrong', { hands: 'hold', prop: 'box', needs: ['prop:box'], sex: 'm', age: ['adult'], energy: 'lively', note: 'a strong man' });
act('McPickUpTeen', { hands: 'hold', prop: 'box', needs: ['prop:box'], age: ['child'], energy: 'lively', note: 'a gangly teen' });
act('McSweep', { hands: 'hold', prop: 'broom', needs: ['prop:broom'], place: ['yard', 'street', 'indoors', 'station'], note: 'sweeping with a push broom' });
act('McWipeWindow', { hands: 'hold', prop: 'cloth', needs: ['prop:cloth', 'window'], place: ['indoors', 'street'], note: 'cleaning a window' });
act('McPushHeavy', { hands: 'hold', prop: 'heavy', needs: ['prop:heavy'], place: ['worksite', 'yard'], cloth: { galdy: 4, man_work: 4 }, note: 'push a heavy object (a few frames on man_work or Galdy, 2.3 to 4.0 cm: the doc does not say which)' });
act('McPullHeavy', { hands: 'hold', prop: 'heavy', needs: ['prop:heavy'], place: ['worksite', 'yard'], cloth: { galdy: 4, man_work: 4 }, note: 'pull a heavy object (same note)' });
act('McDig', { hands: 'hold', prop: 'spade', needs: ['prop:spade'], place: ['worksite'], cloth: { galdy: 3.8, man_work: 3.8 }, note: 'digging a hole (a few frames, 2.3 to 3.8 cm)' });
act('McHammer', { hands: 'hold', prop: 'hammer', needs: ['prop:hammer'], place: ['worksite'], note: 'hammering a nail' });
act('McCarryLight', { hands: 'hold', prop: 'case', needs: ['prop:case'], note: 'walking with a suitcase of 5.5 lb' });
act('McCarryMedium', { hands: 'hold', prop: 'case', needs: ['prop:case'], note: 'a suitcase of 12.5 lb' });
act('McCarryHeavy', { hands: 'hold', prop: 'case', needs: ['prop:case'], energy: 'tired', note: 'a suitcase of 19.5 lb' });
act('McWalkCarry', { hands: 'hold', prop: 'load', needs: ['prop:load'], note: 'walk and carry; the person turns while carrying' });
act('McWalkCarry2', { hands: 'hold', prop: 'load', needs: ['prop:load'], note: 'walk and carry' });

/* ---------- background: moods, small moments (rule 4: fear, a quarrel, grief and hurt are never played by chance) ---------- */
act('McExplainWalk', { hands: 'gesture', mood: ['explain'], social: ['group'], note: 'gesturing while walking (1.9 s)' });
act('McQuarrel', { hands: 'gesture', mood: ['angry'], energy: 'tense', social: ['group'], sensitive: 'quarrel', note: 'an argument with angry hand gestures' });
act('McFlinch', { energy: 'tense', sensitive: 'fear', needs: ['startle'], note: 'ducking from something thrown' });
act('McScared', { energy: 'tense', sensitive: 'fear', mood: ['afraid'], note: 'frightened, drawing back' });
act('McScaredWalk', { energy: 'tense', sensitive: 'fear', note: 'a scared walk' });
act('McCry', { scene: ['sad'], energy: 'tired', sensitive: 'grief', mood: ['sad'], hands: 'face', hat: 'brim', cloth: { man_work: 6, man_suit: 5.5 }, note: 'head bowed, hands to the face (the hat brim is in the way)' });
act('McCry2', { scene: ['sad'], energy: 'tired', sensitive: 'grief', mood: ['sad'], hands: 'face', hat: 'brim', cloth: { man_work: 6, man_suit: 5.5 }, note: 'crying, hands to the face' });
act('McSadStand', { scene: ['sad'], energy: 'tired', mood: ['sad'], cloth: { man_work: 0.9 }, note: 'standing sad' });
act('McMope', { scene: ['sad', 'calm'], energy: 'tired', mood: ['sad'], note: 'moping about, low and slow' });
act('McCold', { energy: 'tense', hands: 'gesture', note: 'shivering with cold, arms held in' });
act('McStretchYawn', { energy: 'tired', social: ['alone'], scene: LIVELY_OK, note: 'stretch and yawn' });
act('McLaugh', { voice: 'both', hands: 'gesture', mood: ['happy'], scene: LIVELY_OK, energy: 'lively', social: ['group', 'crowd', 'one'], note: 'laughing (5 s): promote to talk if the owner likes it' });
act('McLaugh2', { voice: 'both', hands: 'gesture', mood: ['happy'], scene: LIVELY_OK, energy: 'lively', social: ['group', 'crowd', 'one'], cloth: { galdy: 0.5 }, note: 'a bent-over, shoulder-shaking laugh' });
act('McBalanceLeg', { hands: 'out', energy: 'lively', scene: LIVELY_OK, age: ['child', 'adult'], note: 'balancing on one leg, arms out' });

/* ---------- never used (the owner rejected them, or the hands cannot be made clean on these bodies); kept for review ---------- */
walk('McWalkDark', { role: 'none', status: 'rejected', hands: 'out', note: 'reads as a zombie (owner, 6 December 2026)' });
walk('McWalkMarch', { role: 'none', status: 'rejected', note: 'owner, 6 December 2026: "dont like this one"' });
act('McSitGround', { role: 'none', status: 'rejected', note: 'the hands go 3 to 8 cm into the clothes' });
act('McCrouchLook', { role: 'none', status: 'rejected', note: 'the hands go 3 to 8 cm into the clothes' });
act('McMopeWalk', { role: 'none', status: 'rejected', note: 'the hands go 3 to 8 cm into the clothes' });

for (const k of Object.keys(CLIPS)) Object.freeze(CLIPS[k]);
