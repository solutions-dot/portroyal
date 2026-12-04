/* engine/soundgame.js: the shared "listen, then answer" mini game (owner, 4 December 2026: moved out of Nanny Town's horn game, rule 10).
   The player hears something, sees it as dots and labels (so a player who cannot hear can still play), then taps the matching buttons.
   No score, no timer, no failing: a wrong answer only starts that round again (or replays it), and Skip, when a game turns it on, always works.
   The game is told what to play, so the same module runs Nanny's horn calls (Short / Long), the amplifier (Low / Mid / High) and the test pressing (A / B / C).

   const SG = createSoundGame({ epNow: () => EP, wait, ts: () => TS, uiSound, isTouch });
   await SG.play([{ name, choices:[{ key, label, mark }], items:[{ cls, text, key }], expect:[key, ...],
                    listen: async ({ lit, alive, ts }) => { ...play sounds, call lit(i, ms, text?) to light item i, and show text while it is lit... },
                    listenTip, answerTip, wrongTip, replayOnWrong, onTap(key), doneTip }], { skip: true });
   play() resolves true when every round is answered (or skipped) and false when the scene was left. SG.on, SG.ready, SG.expect, SG.pos, SG.tap(key),
   SG.autoKey() (for the autoplayer), SG.key(event key) (for the keyboard) and SG.close() are for the game's own loop. */

const CSS = `
#sgwrap{position:fixed;inset:0;z-index:49;display:grid;place-items:end center;padding-bottom:max(15vh,24px);pointer-events:none}
#sgcol{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:.55rem;background:rgba(15,28,24,.9);border-top:4px solid var(--brass,#d9a441);border-radius:8px;padding:.8rem 1.1rem 1rem;width:min(26rem,calc(100% - 28px));color:var(--paper,#f1e9d6)}
#sgname{margin:0;font-family:var(--display,Georgia,serif);color:var(--brass,#d9a441);font-size:1.15rem;letter-spacing:.03em;text-align:center}
#sgdots{display:flex;gap:.6rem;align-items:center;justify-content:center;flex-wrap:wrap;min-height:28px}
#sgdots i{display:flex;align-items:center;justify-content:center;height:22px;min-width:22px;border-radius:11px;background:rgba(241,233,214,.25);border:2px solid var(--paper,#f1e9d6);transition:background .15s,transform .15s;font:700 .8rem var(--display,Georgia,serif);font-style:normal;color:var(--paper,#f1e9d6)}
#sgdots i.s{width:22px}#sgdots i.l{width:66px}#sgdots i.t{height:30px;min-width:46px;padding:0 .5rem;border-radius:15px}
#sgdots i.lit{background:#fff;color:#222;transform:scale(1.15)}#sgdots i.done{background:var(--brass,#d9a441);border-color:var(--brass,#d9a441);color:var(--brass-ink,#2a1c05)}
#sgdots.bad{animation:sgshake .35s}@keyframes sgshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
#sgbtns{display:flex;gap:.8rem;width:100%}
.sgbtn{flex:1;min-height:72px;border:0;border-radius:10px;background:var(--brass,#d9a441);color:var(--brass-ink,#2a1c05);font:400 1.25rem var(--display,Georgia,serif);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35rem;touch-action:manipulation}
.sgbtn:disabled{opacity:.45;cursor:default}.sgbtn:active:not(:disabled){transform:scale(.96);filter:brightness(1.15)}
.sgbtn i{display:block;border-radius:7px;background:var(--brass-ink,#2a1c05);width:14px;height:14px}.sgbtn i.bar{width:44px}.sgbtn i.lo{width:34px;height:8px}.sgbtn i.mid{width:34px;height:14px}.sgbtn i.hi{width:34px;height:22px}
#sgtip{margin:0;font-size:.9rem;min-height:1.4em;text-align:center}
#sgskip{pointer-events:auto;border:0;background:none;color:inherit;text-decoration:underline;font:inherit;font-size:.85rem;opacity:.8;cursor:pointer;min-height:36px;padding:0 .8rem}
body:has(#sgwrap:not([hidden])) :is(#talk,#hint,#toast,#nudge,#sub){visibility:hidden}
@media (max-height:460px){#sgwrap{padding-bottom:8px}#sgcol{padding:.4rem .8rem .5rem;gap:.3rem}.sgbtn{min-height:52px;font-size:1.05rem;flex-direction:row;gap:.6rem}#sgname{font-size:1rem}}
@media (prefers-reduced-motion:reduce){#sgdots.bad{animation:none}}
`;

export function createSoundGame({ epNow = () => 0, wait = (ms) => new Promise((r) => setTimeout(r, ms)), ts = () => 1, uiSound = () => {}, isTouch = false, hide = ['hint'] } = {}) {
  const $ = (id) => document.getElementById(id);
  if (!$('sgstyle')) { const s = document.createElement('style'); s.id = 'sgstyle'; s.textContent = CSS; document.head.appendChild(s); }
  if (!$('sgwrap')) {
    const w = document.createElement('div'); w.id = 'sgwrap'; w.hidden = true;
    w.innerHTML = '<div id="sgcol" role="group" aria-label="Listen and answer"><p id="sgname"></p><div id="sgdots" aria-hidden="true"></div><div id="sgbtns"></div><p id="sgtip" aria-live="polite"></p><button id="sgskip" type="button" hidden>Skip</button></div>';
    document.body.appendChild(w);
  }
  const G = { on: false, ready: false, pos: 0, expect: [], round: null, resolve: null, skipped: false };
  const btns = () => [...$('sgbtns').children];
  const setBtns = (off) => btns().forEach((b) => { b.disabled = off; });
  const focusFor = (key) => { const b = btns().find((x) => x.dataset.key === key); if (b) b.focus(); };

  function close() { G.on = false; G.ready = false; $('sgwrap').hidden = true; if (G.resolve) { const r = G.resolve; G.resolve = null; r(false); } }

  function tap(key) {
    if (!G.on || !G.ready) return; const r = G.round; if (r.onTap) r.onTap(key);
    const dots = [...$('sgdots').children];
    if (G.expect[G.pos] === key) {
      const it = r.items ? r.items.findIndex((x) => x.key === key) : -1; const at = it >= 0 ? it : G.pos;
      if (dots[at]) dots[at].classList.add('done'); G.pos++;
      if (G.pos >= G.expect.length) { const res = G.resolve; G.resolve = null; G.ready = false; if (res) res(true); } else focusFor(G.expect[G.pos]);
    } else {
      G.pos = 0; dots.forEach((d) => d.classList.remove('done')); const w = $('sgdots'); w.classList.remove('bad'); void w.offsetWidth; w.classList.add('bad');
      $('sgtip').textContent = r.wrongTip || (r.replayOnWrong ? 'Not quite. Listen again.' : 'Not quite. Start again.');
      if (r.replayOnWrong) { const res = G.resolve; G.resolve = null; G.ready = false; if (res) res('redo'); }
    }
  }

  function skip() { G.skipped = true; if (G.resolve) { const r = G.resolve; G.resolve = null; G.ready = false; r(true); } }

  function drawRound(r) {
    const d = $('sgdots'); d.replaceChildren(); d.classList.remove('bad');
    for (const it of r.items || []) { const i = document.createElement('i'); i.className = it.cls || ''; if (it.text) i.textContent = it.text; d.appendChild(i); }
    const b = $('sgbtns'); b.replaceChildren();
    for (const c of r.choices) { const e = document.createElement('button'); e.type = 'button'; e.className = 'sgbtn'; e.dataset.key = c.key; if (c.mark) { const m = document.createElement('i'); m.className = c.mark; e.appendChild(m); } e.appendChild(document.createTextNode(c.label)); e.onclick = () => tap(c.key); b.appendChild(e); }
    $('sgname').textContent = r.name || ''; $('sgname').hidden = !r.name;
  }

  async function play(rounds, { skip: canSkip = false } = {}) {
    const ep = epNow(); G.on = true; G.skipped = false; $('sgwrap').hidden = false; for (const id of hide) { const e = $(id); if (e) e.hidden = true; }
    const sk = $('sgskip'); sk.hidden = !canSkip; sk.onclick = skip;
    const alive = () => ep === epNow() && G.on && !G.skipped;
    for (const r of rounds) {
      G.round = r; G.expect = r.expect.slice(); drawRound(r);
      for (;;) {
        G.pos = 0; G.ready = false; for (const d of $('sgdots').children) d.classList.remove('done');
        $('sgtip').textContent = r.listenTip || 'Listen.'; setBtns(true);
        await wait(500); if (ep !== epNow()) return false; if (G.skipped) break;
        const dots = [...$('sgdots').children];
        const lit = (i, ms, text) => { const e = dots[i]; if (!e) return; const old = e.textContent; if (text) e.textContent = text; e.classList.add('lit'); setTimeout(() => { e.classList.remove('lit'); if (text) e.textContent = old; }, ms); };
        if (r.listen) await r.listen({ lit, alive, ts: ts(), ep }); if (ep !== epNow()) return false; if (G.skipped) break;
        $('sgtip').textContent = r.answerTip || (isTouch ? 'Your turn. Tap a button.' : 'Your turn. Tap a button, or press ' + r.choices.map((_, i) => i + 1).join(', ') + '.');
        setBtns(false); G.ready = true; focusFor(G.expect[0]);
        const res = await new Promise((ok) => { G.resolve = ok; }); if (!res || ep !== epNow()) return false;
        if (res === 'redo') { await wait(700); if (ep !== epNow()) return false; continue; }
        break;
      }
      if (G.skipped) break;
      G.ready = false; setBtns(true); $('sgtip').textContent = r.doneTip || 'Well done!'; uiSound('goal'); await wait(900); if (ep !== epNow()) return false;
    }
    G.on = false; G.ready = false; $('sgwrap').hidden = true; return true;
  }

  /* for layout tests: draw a round and show it, without playing it */
  function show(r, tip = '') { G.on = true; G.round = r; G.expect = r.expect.slice(); G.pos = 0; $('sgwrap').hidden = false; drawRound(r); $('sgtip').textContent = tip; }

  /* the keyboard: 1, 2, 3 press the buttons in order (the arrows press the first and the last), even while a button has the focus */
  function key(k) {
    if (!G.on || !G.ready) return false; const b = btns(); let i = -1;
    if (/^[1-9]$/.test(k)) i = +k - 1; else if (k === 'arrowleft') i = 0; else if (k === 'arrowright') i = b.length - 1; else return false;
    if (b[i] && !b[i].disabled) { b[i].click(); return true; } return false;
  }
  return { play, tap, key, close, skip, show, autoKey: () => (G.ready ? G.expect[G.pos] : null), get on() { return G.on; }, get ready() { return G.ready; }, get pos() { return G.pos; }, get expect() { return G.expect; } };
}
