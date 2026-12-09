/* Writes docs/games/star-ariel/script.md from the game files: node tools/audio/star-ariel-script.mjs
   Every talk line, every film caption and every look line, in story order, with who says it. No voices are made here. */
import { writeFileSync } from "node:fs";
const root = new URL("../../", import.meta.url).pathname;
const C = await import(root + "games/star-ariel/src/content.js"), S = await import(root + "games/star-ariel/src/steps.js");
const out = ["# Star Ariel, 1949: the script", "", "Made from the game files by `tools/audio/star-ariel-script.mjs`. Do not edit by hand. Daphne (\"You\") is silent: her lines are shown on screen only. The two radio messages are quoted as printed.", ""];
C.CHAPTERS.forEach((ch, i) => {
  out.push(`## ${i + 1}. ${ch.name} (${ch.year})`, "", `*${ch.caption}.* ${ch.intro}`, "");
  for (const [id, step] of Object.entries(S.STEPS).filter(([id]) => +id >= ch.first && +id <= ch.last)) {
    if (step.film) { const f = C.FILMS[step.film]; if (f && step.card === "film") { out.push(`**Film: ${f.title}** (${f.duration} s)`, ""); for (const [t, text] of f.captions) out.push(`- ${t} s: ${text}`); out.push(""); } continue; }
    const talk = C.TALK[id];
    if (talk) { out.push(`**Step ${id}: ${step.goal || step.text || ""}**`, ""); for (const lines of Object.values(talk)) for (const l of lines) out.push(`- ${l.who}: ${l.text}`); out.push(""); }
    for (const k of step.needs?.do || []) { const lk = S.LOOKS[k]; if (lk) { out.push(`**Look: ${lk.title}**`, ""); for (const l of [...(lk.say || []), ...(lk.lines || [])]) out.push(`- ${l}`); out.push(""); } }
  }
});
out.push("## The two radio messages, as printed", "", ...C.SIGNALS.map((s) => `- ${s}`), "", "## After the story", "", ...C.CARDS.end.lines.map((l) => `- ${l}`), "");
writeFileSync(root + "docs/games/star-ariel/script.md", out.join("\n"));
console.log("wrote script.md,", out.length, "lines");
