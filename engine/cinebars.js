/* engine/cinebars.js: the cinematic look every game shares (owner, 30 November 2026: "the cinematic scenes are also not to standard (font size, letterbox style etc)").
   Two black bars, 13% of the screen high, slide in over the picture (1 s) and the film's caption sits inside the lower bar: Georgia italic, cream, clamp(1rem, 2.6vw, 1.5rem),
   centred, no box. This is what Kendal, Garvey, Nanny Town, Melissa, Eventide, Bog Walk and Port Royal each had a copy of in their own page; a game starting now calls this instead.
     cineBars(true)    bars in (body gets the class "cine"; the goal banner and the HUD step aside as they do in every game)
     cineBars(false)   bars out
   The caption element is the one the game already has: #fightcap (Tivoli), and the same rule is given for #sub and #cinesub, so a game that has either one can use it too. */
const CSS = '#bars{position:fixed;inset:0;pointer-events:none;z-index:46}'
  + '#bars::before,#bars::after{content:"";position:absolute;left:0;right:0;height:0;background:#000;transition:height 1s ease}#bars::before{top:0}#bars::after{bottom:0}'
  + 'body.cine #bars::before,body.cine #bars::after{height:13vh}'
  + 'body.cine :is(#fightcap,#cinesub){position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;transform:none!important;width:auto!important;max-width:none!important;height:13vh;margin:0!important;'
  + 'display:flex;align-items:center;justify-content:center;z-index:47;box-sizing:border-box;padding:0 16px;background:none!important;border-radius:0!important;box-shadow:none!important;color:#f3e6cc;'
  + 'font-family:Georgia,serif;font-style:italic;font-size:clamp(1rem,2.6vw,1.5rem);line-height:1.25;text-align:center;text-shadow:none;pointer-events:none}'
  + 'body.cine :is(#fightcap,#cinesub)[hidden]{display:none!important}';
export function cineBars(on) {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('cineBarsCss')) { const st = document.createElement('style'); st.id = 'cineBarsCss'; st.textContent = CSS; document.head.appendChild(st); }
  if (!document.getElementById('bars')) { const b = document.createElement('div'); b.id = 'bars'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b); }
  document.body.classList.toggle('cine', !!on);
}
