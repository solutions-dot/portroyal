/* Rebuild only this game's recipes with the current shared builder and packer. */
import { spawnSync } from "node:child_process";
import {
  readFileSync,
  readdirSync,
  mkdirSync,
  existsSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import path from "node:path";
const root = process.cwd(),
  out = path.resolve(process.env.PEOPLE_BUILD || "build/selassie-people"),
  RECIPES = process.env.PEOPLE_DIR || "tools/selassie/people",   /* another game can build its own recipes with this builder: PEOPLE_DIR=tools/mrbrown/people MODELS_OUT=games/mr-brown/site/models PEOPLE_BUILD=build/mb-people */
  MODELS = process.env.MODELS_OUT || "games/selassie/site/models";
mkdirSync(out, { recursive: true });
mkdirSync(MODELS, { recursive: true });
/* --repack (or REPACK=1): pack again from the bodies already built in build/selassie-people, with no Blender (after a change to tools/people/pack.mjs).
   BPY_PYTHON=~/venv/bin/python3 runs the builder through the bpy module instead of a Blender binary (BLENDER_BIN, default "blender"). */
const REPACK = process.argv.includes("--repack") || process.env.REPACK === "1";
const PHONE_TRIANGLES = "4000"; // Leave enough detail for the neck and collar after reserving the face and hairline.
const wanted = process.argv.slice(2).filter((a) => !a.startsWith("--")),
  recipes = readdirSync(RECIPES).filter(
    (n) =>
      n.endsWith(".json") &&
      (!wanted.length || wanted.includes(n.slice(0, -5))),
  );
/* "variants": ["broad", "lean"] in a recipe builds more crowd bodies with those faces and a slightly different build and hair, <name>_b, <name>_c (and <name>_d for a third)
   (17 November 2026), so a crowd need not put one face side by side (engine/faces.js). Only the joined crowd and phone copies are kept: variants are
   background people. VARIANTS_ONLY=1 builds just the variants and leaves the recipe's own five copies as they are; VARIANTS_ONLY=new builds only variants that have no file yet. */
function buildOne(recipe) {
  if (REPACK) {
    const missing = ["", "_crowd"].map((t) => path.join(out, recipe.name + t + ".glb")).filter((f) => !existsSync(f));
    if (missing.length) { console.error("--repack: no built body to pack for " + recipe.name + " (" + missing.join(", ") + "). Build it once with Blender first."); process.exit(1); }
    return;
  }
  const log = path.join(out, recipe.name + ".log"), script = path.resolve("tools/selassie/build_person.py"), bpy = process.env.BPY_PYTHON;
  const r = spawnSync(
    bpy || process.env.BLENDER_BIN || "blender",
    bpy ? [script, "--", JSON.stringify(recipe)] : ["--background", "--python-exit-code", "1", "--python", script, "--", JSON.stringify(recipe)],
    { env: { ...process.env, NPC_OUT: out + "/" }, encoding: "utf8", maxBuffer: 16e6 },
  );
  writeFileSync(log, (r.stdout || "") + (r.stderr || ""));
  if (r.status !== 0) {
    console.error(readFileSync(log, "utf8").slice(-6000));
    process.exit(r.status || 1);
  }
}
function packCopy(name, tier, max) {
  copyFileSync(path.join(out, name + "_crowd.glb"), path.join(out, name + tier + ".glb"));
  const p = spawnSync(process.execPath, ["tools/people/pack.mjs", "--src", out, "--out", MODELS, "--max", max, name + tier], { stdio: "inherit" });
  if (p.status !== 0) process.exit(p.status || 1);
}
function buildVariants(recipe) {
  for (const [vi, face] of (recipe.variants || []).entries()) {
    const V = JSON.parse(JSON.stringify(recipe)), sg = [1, -1, 0.4][vi];
    V.name = recipe.name + ["_b", "_c", "_d"][vi];
    if (process.env.VARIANTS_ONLY === "new" && existsSync(`${MODELS}/${V.name}_crowd.js`)) continue; // only the variants not built yet
    V.face = face;
    delete V.variants;
    V.body.weight = Math.max(0.2, Math.min(0.85, (V.body.weight ?? 0.5) + 0.07 * sg));
    V.body.age = Math.max(0.15, Math.min(0.9, (V.body.age ?? 0.4) + 0.05 * sg));
    V.body.height = Math.max(0.3, Math.min(0.7, (V.body.height ?? 0.5) - 0.03 * sg + (vi === 2 ? 0.05 : 0)));
    if (V.garments.hairvol !== undefined) V.garments.hairvol = +(V.garments.hairvol * [1.5, 0.6, 1.2][vi]).toFixed(2);
    buildOne(V);
    packCopy(V.name, "_phone", PHONE_TRIANGLES);
    const c = spawnSync(process.execPath, ["tools/people/pack.mjs", "--src", out, "--out", MODELS, "--max", "6200", V.name + "_crowd"], { stdio: "inherit" });
    if (c.status !== 0) process.exit(c.status || 1);
    console.log("BUILT", V.name, "(" + face + ")");
  }
}
for (const name of recipes) {
  const recipe = JSON.parse(
    readFileSync(`${RECIPES}/${name}`, "utf8"),
  );
  if (process.env.VARIANTS_ONLY) {
    buildVariants(recipe);
    continue;
  }
  buildOne(recipe);
  const p = spawnSync(
    process.execPath,
    [
      "tools/people/pack.mjs",
      "--src",
      out,
      "--out",
      MODELS,
      "--lo",
      recipe.name,
    ],
    { stdio: "inherit" },
  );
  if (p.status !== 0) process.exit(p.status || 1);
  copyFileSync(
    path.join(out, recipe.name + "_crowd.glb"),
    path.join(out, recipe.name + "_focus.glb"),
  );
  const focus = spawnSync(
    process.execPath,
    [
      "tools/people/pack.mjs",
      "--src",
      out,
      "--out",
      MODELS,
      "--max",
      "32000",
      recipe.name + "_focus",
    ],
    { stdio: "inherit" },
  );
  if (focus.status !== 0) process.exit(focus.status || 1);
  copyFileSync(
    path.join(out, recipe.name + "_crowd.glb"),
    path.join(out, recipe.name + "_phone.glb"),
  );
  const mobile = spawnSync(
    process.execPath,
    [
      "tools/people/pack.mjs",
      "--src",
      out,
      "--out",
      MODELS,
      "--max",
      PHONE_TRIANGLES,
      recipe.name + "_phone",
    ],
    { stdio: "inherit" },
  );
  if (mobile.status !== 0) process.exit(mobile.status || 1);
  const c = spawnSync(
    process.execPath,
    [
      "tools/people/pack.mjs",
      "--src",
      out,
      "--out",
      MODELS,
      "--max",
      "6200",
      recipe.name + "_crowd",
    ],
    { stdio: "inherit" },
  );
  if (c.status !== 0) process.exit(c.status || 1);
  console.log("BUILT", recipe.name);
  buildVariants(recipe);
}
