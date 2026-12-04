/* The sounds of the lane and the sound games, made in code on top of engine/audio.js (no audio files). Original: no real recording is used. */
import { AU, tone, noiseHit } from "../../../engine/audio.js";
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
        setTimeout(() => { if (alive()) ampTone(PITCH[k], 0.9); }, rep * 1300 * ts);
        setTimeout(() => { if (alive()) lit(i, 900 * ts); }, rep * 1300 * ts);
      }
      await new Promise((r) => setTimeout(r, 2600 * ts + 150));
    },
  }));
}
export const SOUND_GAMES = { amp: ampRounds };
