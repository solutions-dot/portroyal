/* The standard level for every spoken clip in every game (owner, 27 November 2026: "this must be a standard").
   node tools/audio/balance-dir.mjs [game ...] [--target -19] [--write]
   Every mp3 in games/<game>/site/voices is brought to -19 LUFS with a -2 dB true-peak ceiling (a clip already within 0.8 dB is left alone; a clip held down by its own peaks is limited first, see below).
   A clip that is very quiet (below -27 LUFS, a PC-microphone recording) also gets a 90 Hz high-pass, light hiss reduction and gentle compression first.
   Run it after recording any new clips, then run it again with no --write: it must report 0 to change. Docs: docs/AUDIO.md, "Level balance". */
import { readdirSync, renameSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const args = process.argv.slice(2).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--target");
const ti = process.argv.indexOf("--target"), T0 = ti > 0 ? +process.argv[ti + 1] : -19, write = process.argv.includes("--write");
const root = new URL("../../games/", import.meta.url).pathname;
const games = args.length ? args : readdirSync(root).filter((g) => !g.startsWith("_"));
const run = (a) => spawnSync("ffmpeg", ["-nostats", "-hide_banner", ...a], { encoding: "utf8" });
const CLEAN = "highpass=f=90,afftdn=nr=10:nf=-40,acompressor=threshold=-26dB:ratio=3:attack=5:release=90:makeup=2";
const integrated = (p) => { const s = (run(["-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.split("Summary:")[1]) || ""; const m = s.match(/I:\s+(-?[\d.]+) LUFS/), k = s.match(/Peak:\s+(-?[\d.]+) dBFS/); return m ? { I: +m[1], peak: k ? +k[1] : -99 } : null; };
const TRIM = JSON.parse(readFileSync(new URL("./voice-trim.json", import.meta.url)));   /* per-voice dB offsets for a voice that sounds louder or quieter than it measures */
let changed = 0, kept = 0;
for (const g of games) {
  const d = `${root}${g}/site/voices/`; let files; try { files = readdirSync(d).filter((x) => x.endsWith(".mp3")); } catch { continue; }
  let gc = 0, trimOf = {};
  for (const cf of ["voice-cast.json", "voice-again.json"]) try { for (const l of JSON.parse(readFileSync(`${root}${g}/${cf}`))) trimOf[l.stem + ".mp3"] = TRIM[l.voice] || 0; } catch { /* no such cast file */ }
  for (const f of files) {
    const T = T0 + (trimOf[f] || 0);
    const p = d + f, meas = integrated(p); if (meas === null) continue; const I = meas.I;
    /* within 0.8 dB, or as loud as the -2 dB peak ceiling allows (a peaky clip cannot go higher): leave it */
    /* A clip more than 2 dB short whose single peaks already touch the ceiling (12 December 2026: 9 Eventide, 13 Kendal and 32 Sangster clips
       sat 2 to 6 dB quieter than the lines around them) has those peaks held down by a gentle limiter first, at most 8 dB, so it can reach the
       standard. Within 2 dB, a peaky clip is still left alone. */
    const peaky = I < T && meas.peak >= -2.6, lift = T - I;
    if (Math.abs(I - T) <= 0.8 || (peaky && (lift <= 2 || lift > 8))) { kept++; continue; }
    gc++; changed++; if (!write) continue;
    const limit = peaky ? `alimiter=limit=${Math.pow(10, (-2.5 - lift) / 20).toFixed(3)}:attack=2:release=60:level=disabled,` : "";
    const pre = (I < -27 ? CLEAN + "," : "") + limit;
    const m1 = run(["-i", p, "-af", `${pre}loudnorm=I=${T}:TP=-2:LRA=7:print_format=json`, "-f", "null", "-"]).stderr, j = m1.slice(m1.lastIndexOf("{"));
    let s; try { s = JSON.parse(j); } catch { console.log("measure failed", g, f); continue; }
    const out = p + ".tmp.mp3", ln = `loudnorm=I=${T}:TP=-2:LRA=7:measured_I=${s.input_i}:measured_TP=${s.input_tp}:measured_LRA=${s.input_lra}:measured_thresh=${s.input_thresh}:offset=${s.target_offset}:linear=true`;
    const r = run(["-y", "-i", p, "-af", `${pre}${ln}`, "-ac", "1", "-ar", "44100", "-b:a", "64k", out]); if (r.status === 0) renameSync(out, p); else console.log("failed", g, f);
  }
  console.log(g.padEnd(13), files.length, "clips,", gc, write ? "balanced" : "to change");
}
console.log(changed, write ? "balanced," : "to change,", kept, "already at the standard");
