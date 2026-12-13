/* The Trailer button on a game card (owner, 29 November 2026: a short trailer for each game, with a button beside "Go there" that says "Trailer",
   in the sharp version and not a small preview).
   One way for every card, old and new: a card names its film with data-trailer="trailers/<game>.mp4" and this file does the rest.
   The films are made by tools/trailer/game.mjs (docs/PLATFORM.md, "Trailers on the cards").

     the button   "Trailer", beside "Go there" (above it where the card is narrow). Only a card with a film has one.
     a press      opens the viewer: the film plays at once, with its music, large, with the browser's own controls. Nothing plays before a press.
     the viewer   Close, Escape or a press outside it closes it and stops the film. "Go there" leaves for the game, as the card does.

   The film is fetched only when the button is pressed. A card is one big link, and a button may not sit inside a link, so the pill you see is drawn
   inside the card and its press is caught here, and a real button for the keyboard and for screen readers follows the card (it lights the pill when it has the focus).
   If the film is missing or will not play, the viewer says so and "Go there" still works. */
(() => {
  /* An owner setting, off by default (owner, 2 December 2026: "add it as a setting, with it off by default, in the admin section").
     The admin Settings tab saves `trailers: true` or `false` with the site settings (/api/pastport); the menu shows the Trailer button
     only when the settings arrive and say true. No settings (offline, slow, local server) means no button. The films and each
     card's data-trailer stay either way. */
  let SHOW_TRAILERS = false;
  const SOUND_KEY = 'platform-sound';   /* a saved "off" from the menu's sound setting starts the film silent; the controls can turn it up */
  let box = null, video = null, from = null, card = null;
  /* View stats (owner, 2 December 2026: "i need view stats for the trailers as well"). Each opening of the viewer is one view:
     the game, how far into the film it got (seconds), its length, whether it played to the end, and whether "Go there" was pressed
     from the viewer. engine/playtest.js sends this list with the page's visit record, under the same analytics switch as the rest;
     the admin dashboard's Trailers tab adds them up. At most 20 views a page.
     The list belongs to the tracker: engine/playtest.js makes window.PastPortTrailerViews when play analytics start and removes it when they stop,
     so nothing is recorded while analytics are off, and views from an earlier tracking period are never sent again under a new page id. */
  let view = null;
  const report = () => { try { dispatchEvent(new Event('pastport:trailer')); } catch (e) { /* old browser: sent with the next visit save */ } };

  function build() {
    box = document.createElement('dialog'); box.className = 'lib-dialog trailer-box'; box.setAttribute('aria-labelledby', 'trailer-name');
    box.innerHTML = '<button class="lib-close" type="button" aria-label="Close the trailer">&times;</button><h2 id="trailer-name" tabindex="-1"></h2>' +
      '<div class="trailer-screen"><video controls playsinline preload="none"></video><p class="trailer-note" hidden>This trailer could not be played.</p></div>' +
      '<div class="lib-row"><button class="lib-main trailer-go" type="button">Go there</button><button class="lib-quiet trailer-shut" type="button">Close</button></div>';
    document.body.appendChild(box);
    video = box.querySelector('video');
    const note = box.querySelector('.trailer-note');
    video.addEventListener('error', () => { if (video.getAttribute('src')) note.hidden = false; });
    video.addEventListener('timeupdate', () => { if (view && video.getAttribute('src')) { view.seconds = Math.max(view.seconds, Math.floor(video.currentTime || 0)); if (video.duration > 0) view.length = Math.round(video.duration); } });
    video.addEventListener('ended', () => { if (view) { view.done = true; if (video.duration > 0) view.seconds = Math.round(video.duration); } });
    box.querySelector('.lib-close').addEventListener('click', shut);
    box.querySelector('.trailer-shut').addEventListener('click', shut);
    box.querySelector('.trailer-go').addEventListener('click', () => { const c = card; if (view) view.go = true; shut(); if (c) c.click(); });   /* through the card, so the library's own rules for leaving apply */
    box.addEventListener('click', (e) => { if (e.target === box) shut(); });   /* a press on the dark around the viewer */
    box.addEventListener('close', () => quiet(true));
    addEventListener('pagehide', () => quiet(false));   /* leaving: the tracker's own pagehide send carries the view and the exit reason, so no second send here */
  }
  function quiet(announce) {
    if (!video) return;
    if (view) { view = null; if (announce) report(); }   /* the view is over: send it now */
    try { video.pause(); } catch (e) { /* already stopped */ }
    video.removeAttribute('src'); video.load();
    const back = from; from = null; card = null;
    if (back && back.isConnected) back.focus();
  }
  function shut() { if (box && box.open) { if (box.close) box.close(); else { box.removeAttribute('open'); quiet(); } } }

  function open(c, opener) {
    if (!box) build();
    card = c; from = opener || null;
    const views = window.PastPortTrailerViews;   /* only while play analytics are on */
    if (Array.isArray(views) && views.length < 20) { view = { game: c.dataset.game, seconds: 0, length: 0, done: false, go: false }; views.push(view); } else view = null;
    const h = c.querySelector('h2'), name = (h ? h.textContent : c.dataset.game).trim();
    box.querySelector('#trailer-name').textContent = name;
    box.querySelector('.trailer-note').hidden = true;
    let off = false; try { off = localStorage.getItem(SOUND_KEY) === 'off'; } catch (e) { /* storage shut: sound stays on */ }
    video.muted = off; video.src = c.dataset.trailer;
    if (!box.open) { if (box.showModal) box.showModal(); else box.setAttribute('open', ''); }
    const p = video.play(); if (p && p.catch) p.catch(() => { /* the browser wants its own Play pressed: the controls are there */ });
  }

  function start() {
    if (!SHOW_TRAILERS) return;
    for (const c of document.querySelectorAll('a.game[data-trailer]')) {
      const go = c.querySelector('.play'); if (!go || c.querySelector('.trailer-pill')) continue;
      const h = c.querySelector('h2'), name = (h ? h.textContent : c.dataset.game).trim();
      /* the pill you see, beside Go there */
      let acts = go.parentNode.classList.contains('acts') ? go.parentNode : null;   /* the row may be there already: the Watch pill shares it (menu/watch.js) */
      if (!acts) { acts = document.createElement('span'); acts.className = 'acts'; go.parentNode.insertBefore(acts, go); acts.appendChild(go); }
      const pill = document.createElement('span'); pill.className = 'trailer-pill'; pill.setAttribute('aria-hidden', 'true'); pill.textContent = 'Trailer';
      acts.insertBefore(pill, acts.firstChild);
      /* the real button, for the keyboard and for screen readers */
      const key = document.createElement('button'); key.type = 'button'; key.className = 'lib-sr trailer-key'; key.textContent = 'Watch the trailer: ' + name;
      c.after(key);
      key.addEventListener('focus', () => c.classList.add('trailer-focus'));
      key.addEventListener('blur', () => c.classList.remove('trailer-focus'));
      key.addEventListener('click', () => open(c, key));
      /* a press on the pill is not a press on the card: caught on the way down, before the card's own listeners and the link */
      for (const press of ['click', 'auxclick']) c.addEventListener(press, (e) => {
        if (!e.target.closest || !e.target.closest('.trailer-pill')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (press === 'click') open(c, key);
      }, true);
    }
  }
  /* after the library has wrapped each card in its slot (it starts on the same event, and was loaded first) */
  async function begin() {
    try { SHOW_TRAILERS = (await window.PastPortSettings || {}).trailers === true; } catch (e) { SHOW_TRAILERS = false; }
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
  window.PastPortTrailers = { open: (id) => { if (!SHOW_TRAILERS) return; const c = document.querySelector('a.game[data-trailer][data-game="' + id + '"]'); if (c) open(c, null); }, shut, isOpen: () => !!(box && box.open) };   /* for the tests */
})();
