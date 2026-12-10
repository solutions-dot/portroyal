/* engine/capline.js: the cinematic caption, one line at a time (owner, 10 December 2026: "the text and headings for the cinematic must be the same as
   this size .. the font differs on the cinematic .. increase the size so its more readable, but display one line at a time and fade in like this too ..
   i dont want to see two lines of text").

   Every game writes its film caption itself (`$('sub').textContent = ...`, Port Royal's #cinesub, Tivoli's #fightcap). This module takes the three
   elements over once, for every game, so a game changes nothing:
   - the caption is the card's font (read from the card's own words), upright, and bigger than before (about 35% smaller than the first try, at the owner's word, 10 December 2026);
   - a caption that does not fit one line at that size is cut where it wraps, and its lines are shown ONE AT A TIME, each fading in as its first
     word is spoken (the clip's own clock and voices/words.json, as the read cards do). Never two lines on screen together;
   - a game writing the same text again (the directors write it every frame) changes nothing, and writing '' clears it.
   It only works while the letterbox is in (body.cine), so a caption on the ground in a game keeps the game's own look. Dev views that skip animations
   (?auto, ?test, ?shot) keep the whole caption at once. */

const IDS = ['sub', 'cinesub', 'fightcap'];
const LEAD = 0.05;          /* a line is shown a moment before its first word is heard */
const WAIT = 0.9;           /* how long to wait for the caption's clip before reading at a fixed pace */
const PACE = 0.26, MIN_LINE = 1.1;   /* seconds per word, and the least a line stays, with no voice */

const CSS = `
html body.cine :is(#sub,#cinesub,#fightcap){font-family:var(--capfont,inherit)!important;font-style:normal!important;font-size:clamp(.85rem,min(3.1vw,4.2vh),1.76rem)!important;line-height:1.15!important;font-weight:500!important;text-shadow:0 2px 6px rgba(0,0,0,.65)!important;color:#f6ecd2!important}
html body.cine :is(#sub,#cinesub,#fightcap) .cl-box{display:block;text-align:center}
html body.cine :is(#sub,#cinesub,#fightcap) .cl{display:none;white-space:nowrap}
html body.cine :is(#sub,#cinesub,#fightcap) .cl.on{display:block;animation:clIn .7s ease-out both}
@keyframes clIn{from{opacity:0;transform:translateY(.22em)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){html body.cine :is(#sub,#cinesub,#fightcap) .cl.on{animation:none}}
`;

const norm = (t) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();

export function watchCaptions({ FV, wordsFor, quick = false } = {}) {
  if (typeof document === 'undefined' || quick) return;
  const desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  if (!desc || !desc.set) return;
  let styled = false;
  const css = () => { if (styled) return; styled = true; const st = document.createElement('style'); st.id = 'capLineCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); };
  /* the card's own font, so a caption reads in the same type as the cards (a card that is not there leaves the page's font) */
  const cardFont = () => { const c = document.querySelector('#cbody p, #cbody, #chcardl p, #chcardl, #readcard p, #card'); return c ? getComputedStyle(c).fontFamily : ''; };

  function take(el) {
    if (el.__capLine) return; el.__capLine = true;
    let raw = '', lines = null, shown = -1, tSet = 0, sawVoice = false, raf = 0, starts = null, lastP = null;
    const clear = () => { cancelAnimationFrame(raf); raf = 0; lines = null; shown = -1; starts = null; sawVoice = false; lastP = null; };
    const show = (i) => { if (i === shown || !lines) return; shown = i; lines.forEach((L, k) => L.classList.toggle('on', k === i)); };

    /* when each line starts, in seconds of the caption's clip: from the real word times, else spread by letters along the clip */
    function startsFor(p) {
      const n = lines.reduce((a, L) => a + L.__words, 0), tm = wordsFor ? wordsFor(p.file) : null;
      const out = []; let w = 0;
      if (tm && tm.length === n) { for (const L of lines) { out.push(tm[w][0]); w += L.__words; } return out; }
      const lens = lines.map((L) => L.textContent.length), all = lens.reduce((a, b) => a + b, 0) || 1; let c = 0;
      for (let i = 0; i < lines.length; i++) { out.push(p.dur * 0.9 * (c / all)); c += lens[i]; }
      return out;
    }
    /* Rows follow the voice. Three cases (Codex review of PR 264): a clip that starts late takes the clock over even after the fixed-pace fallback has
       run out (it speaks the whole caption from its start, so the rows go back to where it is); a paused voice (FV.stop() on Pause) holds the current
       row and goes on when the voice comes back; only a clip that has really reached its end shows the last row. */
    function tick() {
      raf = 0; if (!lines || lines.length < 2) return;
      const age = (performance.now() - tSet) / 1000, p = FV && FV.playing && FV.playing(), last = lines.length - 1;
      if (p && p.t <= age + 0.4) {
        const first = !sawVoice; sawVoice = true; lastP = { t: p.t, dur: p.dur };
        if (!starts || starts.file !== p.file) { starts = startsFor(p); starts.file = p.file; }
        let k = 0; for (let i = 0; i < starts.length; i++) if (p.t + LEAD >= starts[i]) k = i; show(first ? k : Math.max(shown, k));
      } else if (!sawVoice && age > WAIT) {
        /* no voice yet (sound off, or a caption with no clip): read at a fixed pace, each line for about its words */
        let at = WAIT, k = 0; for (let i = 0; i < lines.length; i++) { if (age >= at) k = i; at += Math.max(MIN_LINE, lines[i].__words * PACE); } show(Math.max(shown, k));
      } else if (sawVoice && !p && lastP && lastP.t >= lastP.dur - 0.3) { show(last); return; }   /* the clip ran to its end: whatever is left is shown now */
      if (sawVoice || age < 60) raf = requestAnimationFrame(tick);   /* keep listening for a late or resumed clip; a caption with no clip at all stops being watched after a minute */
    }

    /* the caption in plain words, then cut into the rows it really wraps to, once it is on screen (an element that is not laid out yet, as when a game
       writes the words just before it shows the bar, has no rows to measure: wait for it, up to about two seconds, and never show a long line cut off) */
    function write(text, keep) {
      css(); desc.set.call(el, '');
      const box = document.createElement('span'); box.className = 'cl-box';
      const ws = text.split(' ').map((w) => { const s = document.createElement('span'); s.textContent = w; return s; });
      ws.forEach((s, i) => { if (i) box.appendChild(document.createTextNode(' ')); box.appendChild(s); });
      el.appendChild(box); lines = null; shown = -1; starts = null;
      if (!keep) { sawVoice = false; tSet = performance.now(); }
      let tries = 0;
      const build = () => {
        raf = 0; if (raw !== text) return;
        if (!box.getClientRects().length) { if (++tries < 120) raf = requestAnimationFrame(build); return; }   /* still not on screen: it stays plain words, never one long line */
        const ff = cardFont(); if (ff) el.style.setProperty('--capfont', ff);
        const groups = []; let top = null;   /* the words that share a row are one line */
        for (const s of ws) { const t = s.offsetTop; if (top === null || Math.abs(t - top) > 4) { groups.push([]); top = t; } groups[groups.length - 1].push(s); }
        box.textContent = '';
        lines = groups.map((g) => { const L = document.createElement('span'); L.className = 'cl'; L.__words = g.length; g.forEach((s, j) => { if (j) L.appendChild(document.createTextNode(' ')); L.appendChild(s); }); if (box.firstChild) box.appendChild(document.createTextNode(' ')); box.appendChild(L); return L; });
        show(0); if (lines.length > 1) raf = requestAnimationFrame(tick);
      };
      build();
    }
    el.__capRewrap = () => { if (raw && lines && document.body.classList.contains('cine')) { cancelAnimationFrame(raf); write(raw, true); } };   /* the screen changed shape: new rows */

    Object.defineProperty(el, 'textContent', {
      configurable: true,
      get() { return raw; },
      set(v) {
        const t = norm(v);
        if (t === raw) return;                                  /* the directors write the same caption every frame: nothing changes */
        raw = t; clear();
        if (!t) { desc.set.call(el, ''); return; }
        if (!document.body.classList.contains('cine')) { desc.set.call(el, t); return; }   /* only inside the letterbox */
        write(t);
      },
    });
  }
  if (typeof addEventListener === 'function') addEventListener('resize', () => { for (const id of IDS) { const el = document.getElementById(id); if (el && el.__capRewrap) el.__capRewrap(); } });
  const hook = () => { for (const id of IDS) { const el = document.getElementById(id); if (el) take(el); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  setTimeout(hook, 1500); setTimeout(hook, 5000);   /* a game that builds its caption late */
}
