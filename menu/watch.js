/* The Watch button on a game card (owner, 13 December 2026: "put the 'watch' button on port royals card so I don't have to add anything to the url").
   One way for every card, old and new: a card whose story can be watched says data-watch, and this file does the rest.
   A game can be watched once it has a Watch adapter (engine/watch.js, docs/ENGINE.md "Watch mode"); tests/menu-watch.mjs fails a card that says
   data-watch for a game that has none.

     the button   "Watch", beside "Go there" (above it where the card is narrow). Only a card with data-watch has one.
     a press      goes to the game in Watch mode (the card's own address with ?watch): the story plays itself, with Pause and "Play it yourself".
                  Nothing plays on the menu, and nothing is fetched before a press.

   A card is one big link, and a button may not sit inside a link, so the pill you see is drawn inside the card. A press on it sends the card's own
   link to the Watch address for that one press. So everything a card press does still happens: the library's profile rule and its visit count
   (menu/library.js, leaveFor), and a middle press or a Ctrl press opens the Watch address in a new tab. A real button for the keyboard and for screen
   readers follows the card (it lights the pill when it has the focus). */
(() => {
  /* games/port-royal/site/  ->  games/port-royal/site/?watch */
  const watchAddress = (href) => { const u = new URL(href, location.href); u.searchParams.delete('watch'); const q = u.searchParams.toString(); return u.origin + u.pathname + '?watch' + (q ? '&' + q : '') + u.hash; };
  /* the card's link points at the Watch address for one press, then back at the game */
  function aim(c) {
    if (c.dataset.watchHome != null) return;
    c.dataset.watchHome = c.getAttribute('href'); c.setAttribute('href', watchAddress(c.href));
    setTimeout(() => { if (c.dataset.watchHome != null) { c.setAttribute('href', c.dataset.watchHome); delete c.dataset.watchHome; } }, 400);
  }
  function start() {
    for (const c of document.querySelectorAll('a.game[data-watch]')) {
      const go = c.querySelector('.play'); if (!go || c.querySelector('.watch-pill')) continue;
      const h = c.querySelector('h2'), name = (h ? h.textContent : c.dataset.game).trim();
      /* the pill you see, beside Go there (the Trailer pill, where a card has one, shares the same row: menu/trailers.js) */
      let acts = go.parentNode.classList.contains('acts') ? go.parentNode : null;
      if (!acts) { acts = document.createElement('span'); acts.className = 'acts'; go.parentNode.insertBefore(acts, go); acts.appendChild(go); }
      const pill = document.createElement('span'); pill.className = 'watch-pill'; pill.setAttribute('aria-hidden', 'true'); pill.textContent = 'Watch';
      acts.insertBefore(pill, go);
      /* the real button, for the keyboard and for screen readers */
      const key = document.createElement('button'); key.type = 'button'; key.className = 'lib-sr watch-key'; key.textContent = 'Watch the story: ' + name;
      c.after(key);
      key.addEventListener('focus', () => c.classList.add('watch-focus'));
      key.addEventListener('blur', () => c.classList.remove('watch-focus'));
      key.addEventListener('click', () => { aim(c); c.click(); });   /* through the card, so the library's own rules for leaving apply */
      /* a press on the pill: caught on the way down, before the card's own listeners and the link, which then go on as for any card press */
      for (const press of ['click', 'auxclick']) c.addEventListener(press, (e) => { if (e.target.closest && e.target.closest('.watch-pill')) aim(c); }, true);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PastPortWatch = { address: watchAddress };   /* for the tests */
})();
