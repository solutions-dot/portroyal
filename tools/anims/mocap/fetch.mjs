/* tools/anims/mocap/fetch.mjs: get a source file named by a manifest, and prove it is the exact file the manifest pinned.
     source.url              a direct link to the file
     source.zip + .member    one file inside a remote zip (the official 100STYLE release is one 1.4 GB zip): read with HTTP range requests,
                             so only the zip's index and that one file are downloaded
   Files are kept in build/mocap/sources/ (not committed: the dataset is CC BY 4.0, credited in the manifest and docs/MOCAP_LOCOMOTION.md). curl does the
   downloads, so the agent proxy and its certificates work as for any other tool. */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import path from 'node:path';

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
function curl(args) { const r = spawnSync('curl', ['--fail', '--silent', '--show-error', '--location', '--retry', '3', ...args], { maxBuffer: 1 << 30 }); if (r.status !== 0) throw new Error(`curl ${args.filter((a) => /^https?:/.test(a)).join(' ')}: ${String(r.stderr).trim()}`); return r.stdout; }
const range = (url, a, b) => curl(['--range', `${a}-${b}`, url]);
function sizeOf(url) { const h = String(curl(['--head', url])), m = [...h.matchAll(/content-length:\s*(\d+)/gi)].pop(); if (!m) throw new Error(`${url}: no Content-Length, cannot read inside it`); return +m[1]; }

/* one member of a remote zip (no zip64: offsets under 4 GB) */
export function zipMember(url, member) {
  const size = sizeOf(url), tailLen = Math.min(size, 65557), tail = range(url, size - tailLen, size - 1);
  let e = -1; for (let i = tail.length - 22; i >= 0; i--) if (tail.readUInt32LE(i) === 0x06054b50) { e = i; break; } if (e < 0) throw new Error(`${url}: no zip directory found`);
  const cdSize = tail.readUInt32LE(e + 12), cdOff = tail.readUInt32LE(e + 16), cd = range(url, cdOff, cdOff + cdSize - 1);
  for (let p = 0; p < cd.length;) {
    if (cd.readUInt32LE(p) !== 0x02014b50) throw new Error(`${url}: the zip directory is damaged`);
    const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20), usize = cd.readUInt32LE(p + 24), nlen = cd.readUInt16LE(p + 28), xlen = cd.readUInt16LE(p + 30), clen = cd.readUInt16LE(p + 32), off = cd.readUInt32LE(p + 42);
    const name = cd.toString('utf8', p + 46, p + 46 + nlen); p += 46 + nlen + xlen + clen;
    if (name !== member) continue;
    const lh = range(url, off, off + 29), start = off + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28), raw = csize ? range(url, start, start + csize - 1) : Buffer.alloc(0);
    const out = method === 0 ? raw : method === 8 ? inflateRawSync(raw) : null; if (!out) throw new Error(`${member}: zip method ${method} is not read`);
    if (out.length !== usize) throw new Error(`${member}: unpacked ${out.length} bytes, the zip says ${usize}`); return out;
  }
  throw new Error(`${url}: no ${member} inside`);
}

/* the source's bytes: from build/mocap/sources/, else downloaded there. Throws unless the hash is the pinned one. */
export function getSource(src, { dir = 'build/mocap/sources', offline = false } = {}) {
  const file = path.join(dir, src.path); mkdirSync(path.dirname(file), { recursive: true });
  if (!existsSync(file)) {
    if (offline) throw new Error(`source ${src.id}: ${file} is not here (offline)`);
    const buf = src.zip ? zipMember(src.zip, src.member) : src.url ? curl([src.url]) : null; if (!buf) throw new Error(`source ${src.id}: ${file} is not here, and the manifest gives no url or zip to fetch it from`);
    writeFileSync(file + '.part', buf); renameSync(file + '.part', file);
  }
  const buf = readFileSync(file), h = sha256(buf);
  if (h !== src.sha256) throw new Error(`source ${src.id}: ${file} has SHA-256 ${h}, the manifest pins ${src.sha256}: not the same input`);
  return { file, buf, sha256: h };
}
