// Remakes menu/helsinki-1952.jpg: the Helsinki stadium in its gold light, three runners frozen mid-stride (set phases of the RunSprint clip), a low camera on the infield.
// Needs: node tools/build.mjs helsinki-1952 --dev, python3 -m http.server 8765 from the repo root, and Playwright. Usage: node tools/helsinki-1952/thumbnail.cjs [out.png]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const out = process.argv[2] || 'menu/helsinki-1952-shot.png';
const S = { p: [6, 0.65, 10.2], l: [-1.5, 1.25, 14.6], fov: 42, runners: [{ b: 0, x: -0.2, lane: 1, ph: 0.2 }, { b: 1, x: -1.6, lane: 2, ph: 0.62 }, { b: 3, x: -2.6, lane: 0, ph: 0.45 }] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await pg.goto('http://localhost:8765/games/helsinki-1952/site/index.html?shot=1');
  await pg.waitForFunction(() => window.__in && !document.getElementById('start').disabled, null, { timeout: 120000 });
  await pg.evaluate(() => { document.getElementById('start').click(); });
  await pg.evaluate(() => { window.__in.setCast('h'); window.__in.makeRunners(); });
  await pg.addStyleTag({ content: 'body > *:not(canvas){visibility:hidden !important}' });   // the picture only: no bars, buttons or words
  await pg.waitForTimeout(1000);
  await pg.evaluate((s) => {
    const I = window.__in; I.RUNNERS.forEach((q) => { q.m.visible = false; });
    s.runners.forEach((r) => { const q = I.RUNNERS[r.b]; q.m.visible = true; q.m.position.set(r.x, 0, 11.8 + r.lane * 1.6); q.m.rotation.y = Math.PI / 2; q.m.userData.anim.play('RunSprint'); q.ph = r.ph; });
    setInterval(() => { I.RUNNERS.forEach((q) => { if (q.ph === undefined || !q.m.visible) return; const a = q.m.userData.anim.cur; if (!a) return; a.timeScale = 0; a.time = q.ph * a.getClip().duration; }); }, 16);   // hold each runner at his phase
    I.LS.play({ view: { p: s.p, look: s.l, fov: s.fov }, reveal: () => {}, act: 60, line: 60, lines: [], ease: 0.02, push: 0 });
  }, S);
  await pg.waitForTimeout(5000);
  await pg.screenshot({ path: out });
  await b.close();
})();
