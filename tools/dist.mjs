// Make the deployable site in dist/: node tools/dist.mjs
//   builds the games (public build, no test code; templates are skipped),
//   then copies menu/ to the site root and each game's site/ folder to /games/<game>/site/.
// Vercel runs this (see vercel.json and docs/PUBLISHING.md). Open dist/ with any static server to check it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { bundleDistribution, prepareGame } from './build.mjs';
import { readCards, writeSeo } from './seo.mjs';
import { cpSync, readdirSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const testing=process.argv.includes('--testing'),out=testing?'dist-testing':'dist';
rmSync(out,{recursive:true,force:true});mkdirSync(`${out}/games`,{recursive:true});
const cards = readCards(readFileSync('menu/index.html', 'utf8'), 'menu');
const games = [];
for (const name of readdirSync('games')) {
  if (!name.startsWith('_') && existsSync(`games/${name}/src/main.js`)) games.push(await prepareGame(name));
}

// Packed scripts register data under the model name. Share only a matching name and fingerprint.
const counts = new Map();
for (const { versions } of games) {
  for (const [name, hash] of Object.entries(versions)) {
    const key = `${hash}/${name}.js`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
}
for (const game of games) {
  const shared = {};
  for (const [name, hash] of Object.entries(game.versions)) {
    const key = `${hash}/${name}.js`;
    if (!game.sharedModels.has(name) && counts.get(key) < 2) continue;
    const target = `${out}/shared-models/${key}`;
    if (!existsSync(target)) {
      mkdirSync(`${out}/shared-models/${hash}`, { recursive: true });
      cpSync(`${game.out}/models/${name}.js`, target);
    }
    shared[name] = true;
  }
  cpSync(game.out, `${out}/${game.out}`, { recursive: true, filter: (src) => src !== `${game.out}/app.js` && !/\.(glb|blend)$/.test(src) });
  const page = `${out}/${game.out}/index.html`;
  const manifest = JSON.stringify({ versions: game.versions, shared }).replace(/</g, '\\u003c');
  const html = readFileSync(page, 'utf8').replace('</head>', `<script>window.__PASTPORT_MODELS=${manifest};</script></head>`);
  writeFileSync(page, html);
}
await bundleDistribution(games, out, testing);
cpSync('menu',out,{recursive:true});cpSync('menu',`${out}/menu`,{recursive:true});
if(testing)for(const file of [`${out}/index.html`,`${out}/menu/index.html`])writeFileSync(file,readFileSync(file,'utf8').replace('</head>','<meta name="testing-build" content="true"></head>'));   /* the home page, and /menu/ too so the games' "All games" link works here and in the repo */
/* The menu's own pictures, styles and scripts are asked for by a fingerprint of their contents (?v=...), so a browser that saved an old card picture or style
   fetches the new one the moment it changes (owner, 6 December 2026: the live menu still showed the old Mr Brown and Pirates pictures and the old badge place). */
{ const fp=(f)=>{try{return createHash('sha1').update(readFileSync(f)).digest('hex').slice(0,10);}catch(e){return '';}};
  for(const page of [`${out}/index.html`,`${out}/menu/index.html`]){const dir=page.slice(0,page.lastIndexOf('/'));
    const tag=(u)=>{if(/^(https?:|data:|\/|#)/.test(u)||u.includes('?'))return u;const h=fp(`${dir}/${u}`);return h?`${u}?v=${h}`:u;};
    writeFileSync(page,readFileSync(page,'utf8').replace(/url\(([^)'"]+\.(?:jpg|jpeg|png|webp|svg))\)/g,(m,u)=>`url(${tag(u)})`).replace(/\b(src|href)="([^"]+\.(?:css|js|jpg|jpeg|png|webp|svg))"/g,(m,a,u)=>`${a}="${tag(u)}"`));}}
/* Every published page carries the build's id, asks for app.js by that id (so no cache can hand back an old copy) and keeps itself up to date (engine/freshen.js).
   One place for every game and the menu: nothing to remember in a game's own files. */
{ let sha=process.env.VERCEL_GIT_COMMIT_SHA||'';if(!sha)try{sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();}catch(e){sha='local';}
  const id=sha.slice(0,10)+'-'+Date.now().toString(36),fresh=readFileSync('engine/freshen.js','utf8'),rate=readFileSync('engine/rate.js','utf8'),head=`<script>window.__BUILD=${JSON.stringify(id)};</script><script>${fresh}</script>`;
  const pages=[`${out}/index.html`,`${out}/menu/index.html`,...readdirSync(`${out}/games`).map((g)=>`${out}/games/${g}/site/index.html`)];let n=0;
  for(const file of pages){if(!existsSync(file))continue;let h=readFileSync(file,'utf8');h=h.replace('</head>',head+(file.includes('/games/')?`<script>${rate}</script>`:'')+'</head>')   /* every game page also gets "Rate this story" on its title screen (engine/rate.js) */.replace(/<script src="app\.js"><\/script>/,`<script type="module" src="app.js?v=${id}"></script>`);writeFileSync(file,h);n++;}
  writeFileSync(`${out}/version.json`,JSON.stringify({id})+'\n');console.log('build id '+id+' in '+n+' pages');}
if(!testing)writeSeo(out);   /* titles, descriptions, link previews, schema.org data, robots.txt and sitemap.xml (tools/seo.mjs) */
console.log(out+'/ ready: '+readdirSync(`${out}/games`).join(', '));

/* The HTML still runs on a static server. Only hosted builds use the private dashboard and live access settings. */
if (!testing && process.env.VERCEL === '1') {
  cpSync('admin', `${out}/admin`, { recursive: true });
  for (const f of ['playtest.js', 'playtest.css']) cpSync(`engine/${f}`, `${out}/${f}`);
  const menu = readFileSync(`${out}/index.html`, 'utf8');
  const catalog = [...menu.matchAll(/<a\b[^>]*\bdata-game="([a-z0-9-]+)"[^>]*>[\s\S]*?<\/a>/g)].map(([card, id]) => ({
    id,
    title: (card.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] || id).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    category: /\bdata-age="13"/.test(card) ? 'teen' : 'kids'
  }));
  writeFileSync(`${out}/playtest-catalog.json`, JSON.stringify(catalog));
  const { id: buildId } = JSON.parse(readFileSync(`${out}/version.json`, 'utf8'));
  const gamePages = readdirSync(`${out}/games`).map((game) => ({
    path: `${out}/games/${game}/site/index.html`, game,
    age: catalog.find((entry) => entry.id === game)?.category === 'teen' ? 13 : 6,
    image: cards.find((card) => card.id === game)?.image
  }));
  for (const { path, game = '', age = 6, page = '', image } of [{ path: `${out}/index.html` }, { path: `${out}/menu/index.html` },
    { path: `${out}/about.html`, page: 'about' }, { path: `${out}/menu/about.html`, page: 'about' }, ...gamePages]) {
    if (!existsSync(path)) continue;
    let html = readFileSync(path, 'utf8');
    let startup = '';
    if (game) {
      html = html.replace(/<script src="intro-audio\.js"><\/script>/,
        `<script src="intro-audio.js?v=${buildId}" data-pastport-intro-gated></script>`);
      html = html.replace(/<script src="loadfade\.js"><\/script>/, `<script src="loadfade.js?v=${buildId}"></script>`);   /* shared/loadfade.js: a new build is fetched at once */
      // A slow font stylesheet can hold up the classic startup scripts.
      html = html.replace(/<link\b(?=[^>]*href="https:\/\/fonts\.googleapis\.com\/css2?\?)(?=[^>]*rel="stylesheet")/g,
        `<link media="print" onload="this.media='all'"`);
      html = html.replace(/<script type="module" src="(app\.js[^"]*)"><\/script>/, (_, src) => {
        startup = `<link rel="modulepreload" href="${src}">`;
        return `<script type="application/json" data-pastport-app="${src}" data-pastport-module></script>`;
      });
      if (image && image !== 'pastport-logo.webp' && /^[\w.-]+$/.test(image) && existsSync(`${out}/${image}`)) {
        startup += `<style>#pp-startup-art { position: fixed; inset: 0; pointer-events: none; background: center / cover no-repeat url("/${image}"); }</style>`;
        html = html.replace(/<\/canvas>/i, '$&<div id="pp-startup-art" aria-hidden="true"></div>');
      }
    }
    const feature = `${startup}<link rel="stylesheet" href="/playtest.css?v=${buildId}"><script src="/playtest.js?v=${buildId}" data-game="${game}" data-age="${age}" data-page="${page}"></script>`;
    html = html.replace('</head>', feature + '</head>');
    writeFileSync(path, html);
  }
}
