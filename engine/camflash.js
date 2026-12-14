/* Press-camera flashes in a crowd (every game that films a big event uses this one file).
   A flash is a tiny white pop in the stands: it comes up in a few hundredths of a second and fades in about a fifth of a second. They are scattered, small and rare on purpose:
   - at most MAX_PER_SECOND pops a second in all, never a full-screen flash, so it is safe for people who are sensitive to flashing light (the WCAG limit is three a second);
   - none at all when the device asks for reduced motion.
   A film lists them like its other effects: fx: [[seconds, 'flash', { n: 10, ms: 3000 }]] (src/main.js passes the name on to burst()). The sound of a flashbulb is the kit's `flashbulb` clip (the Gold Tape recording, CC0): pass `onPop` and play it there, so every pop that shows also pops (docs/AUDIO.md lists it as missing). */

export const MAX_PER_SECOND = 3;

/* When each pop of a burst happens, in milliseconds from the start: n pops spread over ms, spaced by chance but never closer than the rate limit allows. Pure, so it can be tested without a page. */
export function planFlashes(n, ms, rng = Math.random) {
  const gap = Math.ceil(1000 / MAX_PER_SECOND) + 1, times = [];   /* a hair over a third of a second: four pops exactly 333 ms apart fitted inside one second, one more than the limit (found by tests/camflash.mjs, 14 December 2026) */
  const k = Math.max(0, Math.min(Math.floor(n), Math.floor(ms / gap) + 1));   /* more than the limit allows are dropped, never squeezed together */
  for (let i = 0; i < k; i++) {
    const slot = k > 1 ? (ms - 0) / k : ms, base = i * slot, t = base + rng() * Math.max(0, slot - gap * 0.6);
    times.push(Math.round(Math.max(times.length ? times[times.length - 1] + gap : 0, t)));
  }
  return times.filter((t) => t <= ms);
}

export function createFlashes({ root, zone = { x0: 0.05, x1: 0.95, y0: 0.22, y1: 0.6 }, onPop } = {}) {
  if (typeof document === 'undefined') return { burst() {}, stop() {} };
  const host = root || document.body;
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let layer = null, timers = [];
  const ensure = () => {
    if (layer && layer.isConnected) return layer;
    layer = document.createElement('div'); layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:7;overflow:hidden';
    host.appendChild(layer); return layer;
  };
  function pop() {
    if (onPop) { try { onPop(); } catch (e) { /* a missing sound never stops the film */ } }
    const L = ensure(), d = document.createElement('div'), s = 7 + Math.random() * 9;
    d.style.cssText = `position:absolute;left:${(zone.x0 + Math.random() * (zone.x1 - zone.x0)) * 100}%;top:${(zone.y0 + Math.random() * (zone.y1 - zone.y0)) * 100}%;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;border-radius:50%;background:radial-gradient(circle,#fff 0%,#fff 25%,rgba(255,250,225,.55) 55%,rgba(255,250,225,0) 100%);box-shadow:0 0 ${s * 1.6}px ${s * 0.5}px rgba(255,250,225,.55);opacity:0;transition:opacity .04s ease-out`;
    L.appendChild(d); requestAnimationFrame(() => { d.style.opacity = '1'; timers.push(setTimeout(() => { d.style.transition = 'opacity .18s ease-in'; d.style.opacity = '0'; }, 50)); });
    timers.push(setTimeout(() => d.remove(), 320));
  }
  return {
    burst({ n = 8, ms = 2500 } = {}) { if (reduced()) return; for (const t of planFlashes(n, ms)) timers.push(setTimeout(pop, t)); },
    stop() { timers.forEach(clearTimeout); timers = []; if (layer) layer.replaceChildren(); },
  };
}
