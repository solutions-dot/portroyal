/* The password gate for the menu (owner, 4 December 2026): the logo and its sound play first (intro.js), then this asks for the password,
   once for each browser session. Settings are in gate.json and are changed on admin.html (docs/PLATFORM.md, "The password gate").
   HONEST LIMIT: this is a client-side gate. It keeps casual visitors out of the menu; it is not security. The password is stored as a salted
   SHA-256 hash, and anyone who reads the page's files can try passwords against it (a 4-digit one falls in seconds). It does not guard
   a game's own address. Do not use it for anything secret.
   Session: a cookie with no expiry (it lasts until the browser is closed, across tabs) plus sessionStorage. The cookie holds a token made from
   the password hash, so changing the password signs everyone out.
   A saved override (localStorage "pastport-gate-override", written by admin.html's "Use on this browser") beats gate.json on that browser only.
   Skipped: the pop-up over a game's title (?embed=1), and automated tests on localhost.
   window.PastPortGate = { sha, hash, token, defaults, render } is used by admin.html. */
(() => {
  const root = document.documentElement, KEY = 'pastport-unlocked', OVR = 'pastport-gate-override';
  const defaults = { enabled: false, salt: '', hash: '', title: 'Welcome', message: 'Enter the password to continue.', button: 'Enter', hint: '', placeholder: 'Password', accent: '#E8B84A', background: '#06283D', text: '#F6EFDD', showLogo: true, blurMenu: true, maxTries: 5, lockSeconds: 30, error: 'That is not the password. Try again.' };
  const enc = new TextEncoder();
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  const hash = (salt, pw) => sha(salt + ':' + pw);
  const token = async (cfg) => (await sha(cfg.hash + ':ok')).slice(0, 24);
  const cookieOn = (t) => document.cookie.split('; ').some((c) => c === KEY + '=' + t);
  const remember = async (cfg) => {
    const t = await token(cfg);
    try { sessionStorage.setItem(KEY, t); } catch (e) { /* ignore */ }
    document.cookie = KEY + '=' + t + '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');   /* no expiry: lasts the browser session */
  };
  const unlocked = async (cfg) => { const t = await token(cfg); let s = null; try { s = sessionStorage.getItem(KEY); } catch (e) { /* ignore */ } return s === t || cookieOn(t); };
  const paint = (el, cfg) => { el.style.setProperty('--gate-accent', cfg.accent); el.style.setProperty('--gate-bg', cfg.background); el.style.setProperty('--gate-text', cfg.text); el.classList.toggle('blur', !!cfg.blurMenu); };
  /* build the panel; onSubmit(pw) -> Promise<boolean>. preview: nothing is checked and it never locks. */
  function render(cfg, { into = document.body, onSubmit, preview = false } = {}) {
    const el = document.createElement('div'); el.id = 'gate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', cfg.title);
    paint(el, cfg);
    el.innerHTML = '<div class="g-card">' + (cfg.showLogo ? '<img class="g-logo" src="pastport-logo-sm.webp" width="420" height="293" alt="PastPort - Jamaica">' : '') +
      '<h2></h2><p class="g-msg"></p><form autocomplete="off"><input type="password" name="pw" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Password" required><button type="submit"></button></form><p class="g-err" role="alert" aria-live="polite"></p><p class="g-hint"></p></div>';
    el.querySelector('h2').textContent = cfg.title; el.querySelector('.g-msg').textContent = cfg.message;
    el.querySelector('input').placeholder = cfg.placeholder; el.querySelector('button').textContent = cfg.button; el.querySelector('.g-hint').textContent = cfg.hint;
    const err = el.querySelector('.g-err'), input = el.querySelector('input'), btn = el.querySelector('button');
    let tries = 0;
    el.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (preview || !onSubmit || btn.disabled) return;
      const ok = await onSubmit(input.value);
      if (ok) return;
      input.value = ''; err.textContent = cfg.error; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      if (cfg.maxTries && ++tries >= cfg.maxTries) {
        tries = 0; btn.disabled = input.disabled = true; let s = cfg.lockSeconds || 30;
        const tick = () => { err.textContent = 'Too many tries. Wait ' + s + ' seconds.'; if (s-- <= 0) { btn.disabled = input.disabled = false; err.textContent = ''; input.focus(); } else setTimeout(tick, 1000); };
        tick();
      }
    });
    into.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    return { el, input, close() { el.classList.add('leaving'); setTimeout(() => el.remove(), 550); } };
  }
  async function load() {
    try { const o = localStorage.getItem(OVR); if (o) return { ...defaults, ...JSON.parse(o) }; } catch (e) { /* none */ }
    const r = await fetch('gate.json', { cache: 'no-cache' }); if (!r.ok) throw Error('no gate.json');
    return { ...defaults, ...(await r.json()) };
  }
  window.PastPortGate = { sha, hash, token, defaults, render, load, KEY, OVR };
  if (document.currentScript && document.currentScript.hasAttribute('data-manual')) return;   /* admin.html draws its own */

  const main = document.querySelector('main'), q = new URLSearchParams(location.search);
  const skip = q.get('embed') === '1' || (navigator.webdriver && /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  const open = () => root.classList.remove('gate-pending');
  if (skip || !window.crypto || !crypto.subtle) { open(); return; }   /* (no crypto.subtle means no secure connection: the gate cannot check, so it stays out of the way) */
  (async () => {
    let cfg; try { cfg = await load(); } catch (e) { open(); return; }
    if (!cfg.enabled || !cfg.hash || await unlocked(cfg)) { open(); return; }
    root.style.setProperty('--gate-bg', cfg.background);
    /* wait for the logo and its sound to finish: the intro takes the page over until it removes itself */
    const waitIntro = () => new Promise((res) => { const t = () => (root.classList.contains('intro-on') ? setTimeout(t, 150) : res()); t(); });
    await waitIntro();
    if (main) main.inert = true;
    const g = render(cfg, {
      onSubmit: async (pw) => {
        if ((await hash(cfg.salt, pw)) !== cfg.hash) return false;
        await remember(cfg); if (main) main.inert = false; open(); g.close(); return true;
      },
    });
    setTimeout(() => g.input.focus(), 200);
  })();
})();
