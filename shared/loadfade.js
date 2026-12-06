/* shared/loadfade.js: no flicker while a game loads (owner, 6 December 2026: "the screen flickers on load ... check the other games too").
   tools/build.mjs copies it into every game; each game's index.html loads it in <head>, straight after the fonts stylesheet, as a plain script.
   1. The title card waits, hidden, until its fonts are in (2.5 s at most), then fades in once: it used to show in a stand-in font and jump.
   2. The 3D view waits, hidden, until the game says it is ready (its Start button comes on), then fades in once: it used to show bare sky,
      then pop the scene in piece by piece. If a game has no Start button, or never turns it on, the view shows after 30 s anyway.
   Skipped for automated runs (test views, screenshots, Playwright), so the checks see the page at once; ?loadfade=1 forces it on. Styles: shared/title.css. */
(function () {
  var q = location.search, root = document.documentElement;
  if (!/[?&]loadfade=1/.test(q) && (/[?&](test|shot)=/.test(q) || navigator.webdriver)) return;
  root.classList.add('fontwait', 'stagewait');
  var fontsIn = function () { if (!root.classList.contains('fontwait')) return; root.classList.add('fontfade'); root.classList.remove('fontwait'); setTimeout(function () { root.classList.remove('fontfade'); }, 700); };
  var shown = false, showStage = function () { if (shown) return; shown = true; root.classList.add('stagefade'); root.classList.remove('stagewait'); setTimeout(function () { root.classList.remove('stagefade'); }, 1200); };
  window.__stageShow = showStage;
  setTimeout(fontsIn, 2500); setTimeout(function () { window.__stageShow(); }, 30000);
  var link = document.querySelector('link[href*="fonts.googleapis.com/css"]');
  /* the fonts the title's own text uses, each asked for by name (document.fonts.ready alone came back before the heading's font had even been asked for) */
  var waitFonts = function () { var t = document.getElementById('title'); if (!t || !document.fonts || !document.fonts.load) return fontsIn(); var want = {};
    t.querySelectorAll('h1,h2,p,span,button,a').forEach(function (e) { var c = getComputedStyle(e); want[c.fontStyle + ' ' + c.fontWeight + ' 1em ' + c.fontFamily] = 1; });
    Promise.all(Object.keys(want).map(function (f) { return document.fonts.load(f).catch(function () {}); })).then(fontsIn, fontsIn); };
  var afterSheet = function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitFonts); else waitFonts(); };
  if (!link) afterSheet(); else if (link.sheet) afterSheet(); else { link.addEventListener('load', afterSheet); link.addEventListener('error', fontsIn); }
  /* ready: the Start button turns on (every game's title has one, disabled while loading) and the 3D view has really drawn a frame. Tivoli's
     first frame came seven seconds after its Start button on a slow machine, and the fade had already run on an empty view. A draw is seen by
     wrapping WebGL's draw calls until then; they are put back as soon as the view is shown. */
  var drew = false, saved = [];
  [window.WebGLRenderingContext, window.WebGL2RenderingContext].forEach(function (C) { if (!C) return; ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'].forEach(function (k) {
    var P = C.prototype, f = P[k]; if (typeof f !== 'function') return; saved.push([P, k, f]); P[k] = function () { drew = true; return f.apply(this, arguments); }; }); });
  var unwrap = function () { saved.forEach(function (x) { x[0][x[1]] = x[2]; }); saved = []; };
  var shown0 = showStage; showStage = window.__stageShow = function () { unwrap(); shown0(); };
  var ready = function () { var n = 0, tick = function () { if (shown) return; if (drew && ++n > 2) return showStage(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  var watch = function () { var b = document.getElementById('start'); if (!b) return; var check = function () { if (!b.disabled) { mo.disconnect(); ready(); } }, mo = new MutationObserver(check); mo.observe(b, { attributes: true, attributeFilter: ['disabled'] }); check(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
