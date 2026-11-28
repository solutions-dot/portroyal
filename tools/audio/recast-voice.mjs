/* Re-voice one saved voice across games and make its delivery lively: node tools/audio/recast-voice.mjs <voiceId> [--write]
   Lists, per game, the lines in games/<game>/voice-cast.json that use <voiceId> (after the cast scripts have been run with the new voice, the lines carry it) and, with --write, writes games/<game>/voice-redo.json: the subset to record, in order, with emotion and speed livened for children (owner, 28 November 2026: "bring the sentences alive").
   Only the plain defaults (content, neutral) are livened; a line a cast script already directed (sad, excited, proud, ...) is kept. Record each line of voice-redo.json, then: node tools/audio/fetch-lines.mjs <game> 0 voice-redo.json < ids ; node tools/audio/balance-dir.mjs <game> --write ; delete voice-redo.json. */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
export const liven = (emo, sp, text) => {
  if (emo !== "content" && emo !== "neutral") return [emo, sp];
  if (/\?$/.test(text)) return ["curious", Math.max(sp, 0.98)];
  if (/!$/.test(text)) return ["excited", Math.max(sp, 1.03)];
  if (/\b(died|dead|fire|burn|burned|hanged|hungry|afraid|danger|lost|sorry|storm|hurricane|drown|drowned|trapped|gone)\b/i.test(text)) return ["sad", Math.min(sp, 0.93)];
  if (/\b(child|dear|love|safe|together|baby|brave|proud|hope)\b/i.test(text)) return ["affectionate", Math.min(sp, 0.97)];
  if (/^(look|come|see|now|here|listen|this is|imagine|welcome)\b/i.test(text)) return ["curious", 1.0];
  return [emo, sp];
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const id = process.argv[2], games = new URL("../../games/", import.meta.url).pathname;
  let total = 0;
  for (const g of readdirSync(games)) {
    const f = `${games}${g}/voice-cast.json`; if (!existsSync(f)) continue;
    const sub = JSON.parse(readFileSync(f, "utf8")).filter((x) => x.voice === id).map((x) => { const [emotion, speed] = liven(x.emotion, x.speed, x.text); return { ...x, emotion, speed }; });
    if (!sub.length) continue; total += sub.length;
    const tally = {}; sub.forEach((x) => (tally[x.emotion] = (tally[x.emotion] || 0) + 1));
    console.log(g, sub.length, "lines", JSON.stringify(tally));
    if (process.argv.includes("--write")) writeFileSync(`${games}${g}/voice-redo.json`, JSON.stringify(sub, null, 1) + "\n");
  }
  console.log("total", total);
}
