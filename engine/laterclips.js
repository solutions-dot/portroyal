/* engine/laterclips.js: the clips only later chapters play (7 December 2026).
   games/<game>/anim-clips.json may be { "start": [...], "later": [...] }; tools/build.mjs then writes the later ones to anims_later.js. laterClips(when)
   unpacks that file through engine/loader.js queued (when: 0 now, 1 soon) and adds its clips to engine/anim.js's CL. It gives the same promise every
   time, and resolves at once for a game with no such file. A game calls laterClips(1) once its first place is ready, and awaits laterClips(0) before
   starting a later chapter (usually long arrived). An idle that asks for a clip not yet here is skipped, as for any missing clip. Its own file, so
   engine/anim.js stays free of the loader (the node tests import anim.js). */
import { queued } from './loader.js';
import { loadClips } from './anim.js';

let laterP = null;
const hasLater = () => typeof __MODELV__ !== 'undefined' && Object.prototype.hasOwnProperty.call(__MODELV__, 'anims_later');
export function laterClips(when = 1) {
  if (!hasLater()) return Promise.resolve();
  if (laterP && when >= 1) return laterP;
  const p = queued('anims_later', when).then((g) => { loadClips(g); });   /* asked again sooner: the same file moves up the line, the same promise */
  return (laterP = laterP || p);
}

/* every clip a game ships, from anim-clips.json as a plain list or as { start, later } (the dev checks compare clip names against it) */
export const clipNames = (j) => (Array.isArray(j) ? j : [...(j.start || []), ...(j.later || [])]);
