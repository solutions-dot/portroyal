// node tools/audio/make-sfx.mjs [--cache <dir>]
// Builds the shared sound-effects kit (docs/AUDIO.md, "Sound effects") from tools/audio/sfx-kit.json:
//   shared/sfx/sfx.mp3     every clip, mono 32 kHz, one after another with a short silence between (one request, one decode)
//   shared/sfx/sfx.json    { names: { name: { vol, v: [[start, length], ...] } } }: where each variant sits in the file
//   shared/sfx/CREDITS.md  every source clip, its author, its page and its licence (all CC0)
// The sources are public domain (CC0) clips on OpenGameArt. Packs are downloaded once into the cache folder (default: the system temp folder).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const KIT = JSON.parse(readFileSync('tools/audio/sfx-kit.json', 'utf8'));
const cacheArg = process.argv.indexOf('--cache');
const CACHE = cacheArg > 0 ? process.argv[cacheArg + 1] : join(tmpdir(), 'pastport-sfx-src');
const RATE = 32000, BASE = 'https://opengameart.org/sites/default/files/';
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { maxBuffer: 1 << 28, ...opts });

function fetchPack(id, P) {
  const dir = join(CACHE, id); mkdirSync(dir, { recursive: true });
  for (const f of P.files || [P.file]) {
    const name = decodeURIComponent(f), dest = join(dir, name); mkdirSync(dirname(dest), { recursive: true });   /* some archive.org items keep their files in folders */
    if (!existsSync(dest) || statSync(dest).size < 1000) {
      const url = P.url ? P.url : P.archive ? `https://archive.org/download/${P.archive}/${f}` : BASE + f;   /* url: one file from elsewhere (a public domain recording on Wikimedia Commons) */   /* archive.org items (the CC0 and public domain "Gold Tape" sound effects and others) or OpenGameArt */
      const r = sh('curl', ['-sS', '-L', '-m', '180', ...(P.range ? ['-r', P.range] : []), '-o', dest, url]);   /* range: only the first bytes of a very long recording */
      if (r.status !== 0 || !existsSync(dest)) throw new Error(`could not download ${id}/${f}: ${r.stderr}`);
    }
    if (name.endsWith('.7z') && !existsSync(join(dir, 'x'))) {   /* needs py7zr: python3 -m venv v && v/bin/pip install py7zr, then PY7ZR_PYTHON=v/bin/python */
      const r = sh(process.env.PY7ZR_PYTHON || 'python3', ['-I', '-c', 'import py7zr,sys; py7zr.SevenZipFile(sys.argv[1]).extractall(sys.argv[2])', dest, join(dir, 'x')]);
      if (r.status !== 0) throw new Error(`could not unpack ${dest} (set PY7ZR_PYTHON to a python with py7zr): ${r.stderr}`);
    }
    if (name.endsWith('.zip') && !existsSync(join(dir, 'x'))) {
      const r = sh('python3', ['-I', '-c', 'import zipfile,sys; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', dest, join(dir, 'x')]);
      if (r.status !== 0) throw new Error(`could not unzip ${dest}: ${r.stderr}`);
    }
  }
}
const srcPath = (p, f) => { const P = KIT.packs[p]; return P.file ? join(CACHE, p, 'x', P.dir || '', decodeURIComponent(f)) : join(CACHE, p, decodeURIComponent(f)); };

function cut(c) {
  const args = ['-v', 'error', ...(c.ss ? ['-ss', String(c.ss)] : []), ...(c.t ? ['-t', String(c.t)] : []), '-i', srcPath(c.p, c.f), '-ac', '1', '-ar', String(RATE), '-af', 'highpass=f=45' + (c.af ? ',' + c.af : ''), '-f', 'f32le', '-'];
  const r = sh('ffmpeg', args);
  if (r.status !== 0) throw new Error(`ffmpeg failed on ${c.p}/${c.f}: ${r.stderr}`);
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength >> 2).slice();
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
  const k = (0.89 / (pk || 1)) * 10 ** ((c.g || 0) / 20);   /* every clip peaks at -1 dB; the name's `vol` sets how loud it is in the game */
  if (c.xf) {   /* a seamless loop: the last xf seconds fade into the first xf seconds, and the loop is what is left */
    const n = Math.round(c.xf * RATE), L = x.length - n, y = new Float32Array(L);
    for (let i = 0; i < L; i++) y[i] = x[i]; for (let i = 0; i < n; i++) { const w = i / n; y[i] = x[i] * w + x[L + i] * (1 - w); }
    let q = 0; for (const v of y) q = Math.max(q, Math.abs(v)); const k2 = (0.89 / (q || 1)) * 10 ** ((c.g || 0) / 20); for (let i = 0; i < L; i++) y[i] *= k2;
    return y;
  }
  const fi = Math.round((c.fi ?? 0.003) * RATE), fo = Math.round((c.fo ?? 0.012) * RATE);
  for (let i = 0; i < x.length; i++) { let g = k; if (i < fi) g *= i / fi; const j = x.length - 1 - i; if (j < fo) g *= j / fo; x[i] *= g; }
  return x;
}

for (const [id, P] of Object.entries(KIT.packs)) fetchPack(id, P);
const gap = Math.round(KIT.gap * RATE), parts = [], names = {}, credit = new Map();
let pos = Math.round(0.2 * RATE); parts.push(new Float32Array(pos));
let clips = 0;
for (const [name, def] of Object.entries(KIT.clips)) {
  names[name] = { vol: def.vol, v: [] };
  for (const c of def.v) {
    let x = cut(c);
    if (def.loop) {   /* the loop sits inside a longer run of itself, so an encoder's delay can never land in the silence beside it */
      const pad = Math.round(0.15 * RATE), L = x.length, y = new Float32Array(L + 2 * pad);
      for (let i = 0; i < y.length; i++) y[i] = x[(((i - pad) % L) + L) % L];
      names[name].v.push([+((pos + pad) / RATE).toFixed(3), +(L / RATE).toFixed(3), 1]); names[name].loop = true;
      parts.push(y, new Float32Array(gap)); pos += y.length + gap; clips++;
      const key = `${c.p}/${c.f}`; if (!credit.has(key)) credit.set(key, new Set()); credit.get(key).add(name); continue;
    }
    /* the file starts a little early and ends a little late, inside the silence, so an encoder's delay can never clip a sound */
    names[name].v.push([+((pos - 0.05 * RATE) / RATE).toFixed(3), +((x.length + 0.1 * RATE) / RATE).toFixed(3)]);
    parts.push(x, new Float32Array(gap)); pos += x.length + gap; clips++;
    const key = `${c.p}/${c.f}`; if (!credit.has(key)) credit.set(key, new Set()); credit.get(key).add(name);
  }
}
const all = new Float32Array(pos); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
const pcm = Buffer.alloc(all.length * 2); for (let i = 0; i < all.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(all[i] * 32767))), i * 2);
mkdirSync('shared/sfx', { recursive: true });
const enc = sh('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '32k', 'shared/sfx/sfx.mp3'], { input: pcm });
if (enc.status !== 0) throw new Error('mp3 encode failed: ' + enc.stderr);
writeFileSync('shared/sfx/sfx.json', JSON.stringify({ v: 1, rate: RATE, length: +(all.length / RATE).toFixed(2), names }) + '\n');

const lines = ['# Sound effects: sources and licences', '',
  'Every clip in `sfx.mp3` is **CC0 1.0 or public domain**, from OpenGameArt.org, archive.org and Wikimedia Commons. Nothing here needs credit, and each author is named anyway. Built by `tools/audio/make-sfx.mjs` from `tools/audio/sfx-kit.json`.', ''];
for (const [id, P] of Object.entries(KIT.packs)) {
  const used = [...credit.keys()].filter((k) => k.startsWith(id + '/'));
  if (!used.length) continue;
  lines.push(P.url ? `## ${decodeURIComponent((P.files || [P.file])[0]).replace(/[_-]/g, ' ').replace(/\.\w+$/, '')} (${P.by})` : `## ${(P.page || P.archive).replace(/-/g, ' ')} (${P.by})`, '', P.url ? `Page: ${P.page}. Licence: ${P.lic}.` : P.archive ? `Page: https://archive.org/details/${P.archive}. Licence: ${P.lic || 'CC0 1.0'}.` : `Page: https://opengameart.org/content/${P.page}. Licence: CC0.`, '');
  for (const k of used) lines.push(`- \`${decodeURIComponent(k.slice(id.length + 1))}\`, used for ${[...credit.get(k)].join(', ')}`);
  lines.push('');
}
writeFileSync('shared/sfx/CREDITS.md', lines.join('\n'));
const kb = Math.round(statSync('shared/sfx/sfx.mp3').size / 1024);
console.log(`sfx kit: ${Object.keys(names).length} sounds, ${clips} clips, ${all.length / RATE | 0} s, ${kb} KB`);
