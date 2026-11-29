/* The short trailer on a game card: a silent moving preview, as a streaming library shows them (owner, 29 November 2026).
   One way for every card, old and new: a card names its film with data-trailer="trailers/<game>.mp4" and this file does the rest.
   The films are made by tools/trailer/game.mjs (docs/PLATFORM.md, "Trailers on the cards").

     with a mouse      rest the pointer on a card (or reach it with the keyboard) for a moment and its trailer fades in over the picture
     on a touch screen the card resting nearest the middle of the screen plays, one card at a time
     always            silent, no controls, the card's words stay on top, and a press still goes to the game

   Nothing plays for a visitor who asked for less motion or for less data, while the opening plays, or while a dialog is open.
   The film is fetched only when it is about to play, and it plays twice and then gives the picture back.
   If a film is missing or will not play, the card keeps its picture and nothing else changes. */
(() => {
  const cards = [...document.querySelectorAll('a.game[data-trailer]')];
  if (!cards.length || !window.matchMedia || !('play' in document.createElement('video'))) return;
  const conn = navigator.connection || {};
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const main = document.querySelector('main');
  const REST = 450, REST_TOUCH = 700, PLAYS = 2;
  let now = null, timer = 0;

  const free = () => !calm.matches && !document.hidden && !(main && main.inert) && !document.querySelector('dialog[open]');
  const seen = (card) => !card.hidden && card.getClientRects().length > 0;

  function stop() {
    clearTimeout(timer);
    const card = now; now = null;
    if (!card) return;
    const v = card.querySelector('video.trailer');
    if (!v) return;
    v.classList.remove('on');
    setTimeout(() => { if (now !== card) { try { v.pause(); } catch (e) { /* already stopped */ } v.remove(); } }, 500);   /* after the fade; the browser keeps the file, so a second look starts at once */
  }

  function play(card) {
    if (now === card || !free() || !seen(card)) return;
    stop(); now = card;
    let v = card.querySelector('video.trailer'), left = PLAYS;
    if (!v) {
      v = document.createElement('video'); v.className = 'trailer';
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.setAttribute('disablepictureinpicture', '');
      v.addEventListener('playing', () => { if (now === card) v.classList.add('on'); });
      v.addEventListener('ended', () => { if (now !== card) return; if (--left > 0) { v.currentTime = 0; v.play().catch(() => {}); } else stop(); });
      v.addEventListener('error', () => { if (now === card) stop(); });
      v.addEventListener('timeupdate', () => { if (now === card && !free()) stop(); });   /* a dialog opened over it */
      v.src = card.dataset.trailer;
      card.appendChild(v);
    }
    const p = v.play(); if (p && p.catch) p.catch(() => { if (now === card) stop(); });   /* a browser that will not play it: the picture stays */
  }

  const soon = (card, ms) => { clearTimeout(timer); timer = setTimeout(() => play(card), ms); };

  /* a mouse or a keyboard: the card you are on */
  for (const card of cards) {
    card.addEventListener('mouseenter', () => { if (mouse.matches) soon(card, REST); });
    card.addEventListener('mouseleave', () => { if (mouse.matches) stop(); });
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) soon(card, REST); });
    card.addEventListener('blur', () => { if (!mouse.matches || !card.matches(':hover')) stop(); });
    card.addEventListener('click', () => stop());   /* leaving for the game */
  }

  /* a touch screen: the card resting nearest the middle of the screen, once the page has stopped moving */
  function middle() {
    if (mouse.matches || !free()) return;
    const mid = innerHeight / 2; let best = null, bestD = Infinity;
    for (const card of cards) {
      if (!seen(card)) continue;
      const r = card.getBoundingClientRect(), show = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (show < Math.min(r.height, innerHeight) * 0.7) continue;   /* most of the card is on screen */
      const d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < bestD) { bestD = d; best = card; }
    }
    if (best) play(best); else stop();
  }
  let rest = 0;
  const moved = () => { if (mouse.matches) return; clearTimeout(rest); if (now) { const r = now.getBoundingClientRect(); if (r.bottom < innerHeight * 0.25 || r.top > innerHeight * 0.75) stop(); } rest = setTimeout(middle, REST_TOUCH); };
  addEventListener('scroll', moved, { passive: true });
  addEventListener('resize', moved, { passive: true });
  addEventListener('load', () => setTimeout(moved, 1200));

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else moved(); });
  addEventListener('pagehide', stop);
  if (calm.addEventListener) calm.addEventListener('change', () => { if (calm.matches) stop(); });
  window.PastPortTrailers = { stop, playing: () => now && now.dataset.game };   /* the opening and the dialogs can quiet a card; the tests read which one plays */
})();
