/* The sounds of the lane and the sound games, made in code on top of engine/audio.js. The pressing game also plays the kit's recorded needle drop and vinyl crackle (engine/sfx.js); no real record is played. */
import { AU, tone, noiseHit } from "../../../engine/audio.js";
import { sfx, sfxBurst } from "../../../engine/sfx.js";   /* recorded needle drop and vinyl crackle (the kit's CC0 sounds), under the code-made ones */
const live = () => AU.ctx && AU.on && AU.ctx.state === "running";
/* the low hum of a valve amplifier warming up: mains hum and its second harmonic, with a little hiss */
export function humTone(dur = 0.9) {
  if (!live()) return;
  tone(100, 100, dur, "sine", 0.05, 0, 0);
  tone(200, 200, dur, "sine", 0.02, 0, 0);
  noiseHit(5000, 0.5, dur, 0.012, 0, 0);
}
/* a clean tone for the amplifier game: a triangle wave with a faint second harmonic, so it sounds like a speaker and not a beep */
export function ampTone(freq, dur = 0.9) {
  if (!live()) return;
  tone(freq, freq, dur, "triangle", 0.1, 0, 0);
  tone(freq * 2, freq * 2, dur, "sine", 0.02, 0, 0);
}
const PITCH = { low: 140, mid: 440, high: 1500 };
export const AMPFX = { drive: null };   /* set by the lane: (level 0..1, ms) makes the amplifier on the bench answer the tone (valves pulse, the meter's needle swings) */
const LEVEL = { low: 0.2, mid: 0.55, high: 0.95 };
const LABEL = { low: "Low", mid: "Middle", high: "High" };
/* the amplifier game (chapter 1): Aubrey plays a tone, you answer Low, Middle or High. A wrong answer plays it again. */
export function ampRounds() {
  const order = ["mid", "low", "high"];
  return order.map((k) => ({
    name: "Which sound is it?",
    choices: [{ key: "low", label: "Low", mark: "lo" }, { key: "mid", label: "Middle", mark: "mid" }, { key: "high", label: "High", mark: "hi" }],
    items: ["low", "mid", "high"].map((x) => ({ cls: "t", text: LABEL[x], key: x })),
    expect: [k],
    listenTip: "Listen to Aubrey's amplifier.",
    answerTip: "Which one was it? Low, Middle or High?",
    wrongTip: "Not quite. Listen again.",
    replayOnWrong: true,
    doneTip: "Good ears!",
    async listen({ lit, alive, ts }) {
      const i = ["low", "mid", "high"].indexOf(k);
      for (let rep = 0; rep < 2 && alive(); rep++) {
        setTimeout(() => { if (alive()) { ampTone(PITCH[k], 0.9); AMPFX.drive?.(LEVEL[k], 900); } }, rep * 1300 * ts);
        setTimeout(() => { if (alive()) lit(i, 900 * ts); }, rep * 1300 * ts);
      }
      await new Promise((r) => setTimeout(r, 2600 * ts + 150));
    },
  }));
}
/* the test pressing game (chapter 4): three pressings play one after another; one has clicks and hiss. Pick the bad one. Made in code, not a real record. */
function pressing(bad, dur = 1.1) {
  if (!live()) return;
  tone(330, 330, dur, "triangle", 0.06, 0, 0);
  tone(495, 495, dur, "sine", 0.03, 0, 0.05);
  sfx("needle_drop", { vol: 0.8 });   /* the needle lands (recorded; the kit's CC0 78 rpm needle drop) */
  if (bad) sfxBurst("vinyl_crackle", dur, { vol: 1, fade: 0.15 });   /* and a bad pressing has real surface crackle under the code-made clicks */
  noiseHit(6000, 0.5, dur, bad ? 0.07 : 0.006, 0, 0);
  if (bad) for (const d of [0.15, 0.42, 0.7, 0.93]) noiseHit(3000, 2, 0.02, 0.2, 0, d);
}
export function pressRounds() {
  return [2, 0].map((badAt) => ({
    name: "Which pressing is bad?",
    choices: [{ key: "a", label: "A" }, { key: "b", label: "B" }, { key: "c", label: "C" }],
    items: ["a", "b", "c"].map((x) => ({ cls: "t", text: x.toUpperCase(), key: x })),
    expect: ["abc"[badAt]],
    listenTip: "Listen to the three pressings.",
    answerTip: "Which one clicks and hisses?",
    wrongTip: "Not quite. Listen again.",
    replayOnWrong: true,
    doneTip: "Good ears. That one is thrown out.",
    async listen({ lit, alive, ts }) {
      for (let i = 0; i < 3 && alive(); i++) {
        setTimeout(() => { if (alive()) { pressing(i === badAt); lit(i, 1100 * ts, i === badAt ? "Click, hiss" : "Clean"); } }, i * 1500 * ts);
      }
      await new Promise((r) => setTimeout(r, 4500 * ts + 150));
    },
  }));
}
export const SOUND_GAMES = { amp: ampRounds, press: pressRounds };
