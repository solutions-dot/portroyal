/* tools/audio/audition.mjs: makes ONE self-contained web page for listening to the shared sound kit, with a story voice and a film score beside it to judge the balance
   (owner, 10 December 2026: "test all of these sounds"). Every button plays a kit sound at the level the engine plays it (kit vol x 0.4, engine/sfx.js TRIM), so what you
   hear is what a game plays at volume 1; the voice plays at gain 1 and the score at 0.40 (0.17 while a voice speaks), as in the games.
   Usage: node tools/audio/audition.mjs <out.html> [voice1.mp3 voice2.mp3 score.mp3] */
import { readFileSync, writeFileSync } from 'node:fs';
const [out, v1, v2, sc] = process.argv.slice(2);
const map = JSON.parse(readFileSync('shared/sfx/sfx.json', 'utf8')), kit = readFileSync('shared/sfx/sfx.mp3').toString('base64');
const b64 = (f) => (f ? readFileSync(f).toString('base64') : '');
const GROUPS = [
  ['Footsteps and hands', /^(step_|pickup|putdown|coins|cloth|paper|page|bookopen|bookclose|clink|latch|keys|tool|hammer|chop|anvil)/],
  ['Doors and wood', /^(door_|creak|gate|wood_|thud|metal_slam|crash|glass|splinters|iron|rope|knock)/],
  ['Water, boats and sea', /^(splash|plop|oar|dip|bubble|pour|ship_creak|wave|sea_|surf|river|stream|boil)/],
  ['Animals', /^(dog_|donkey|cow|hoof|hen|rooster|owl|gull|birds|bird|jungle|oxen|horse)/],
  ['Guns and war', /^(musket|cannon|boom|gun|rifle|pistol|volley|shot)/],
  ['Vehicles, trains, aircraft', /^(heli|jet_|prop_|chuff|train_|rail_|steam_|whistle|horn|trolley|bus_|bulldozer|old_car|bike_|brake|factory|press_|horse_wagon|machine)/],
  ['Weather, fire, quake', /^(wind|thunder|storm|quake|fire|ignite|hearth|rain|debris|buildings)/],
  ['Crowds, bells, radio, music-like', /^(crowd|applause|bell|radio|teletype|morse|static|needle|crackle|drum|abeng|cow_horn|typ|phone|ring)/],
];
const names = Object.keys(map.names).sort(), seen = new Set();
const cards = GROUPS.map(([t, re]) => { const ns = names.filter((n) => !seen.has(n) && re.test(n)); ns.forEach((n) => seen.add(n)); return [t, ns]; });
const rest = names.filter((n) => !seen.has(n)); if (rest.length) cards.push(['Other', rest]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>History Games sound check</title>
<meta name="claude:search" content="A listening page for the shared sound-effects kit of a family of history games. Each button plays one sound at the level the games play it. A story voice and a film score sit at the top so you can judge the balance by ear. Also called a sound board or audition page.">
<style>body{font:15px/1.4 system-ui,sans-serif;margin:0;background:#14181c;color:#eee}header{position:sticky;top:0;background:#14181c;padding:10px 14px;border-bottom:1px solid #333;z-index:2}h1{font-size:18px;margin:0 0 6px}h2{font-size:15px;margin:22px 14px 8px;color:#f0b43c}.row{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px}button{font:inherit;color:#eee;background:#26303a;border:1px solid #3a4854;border-radius:8px;padding:8px 12px;cursor:pointer}button:active,button.on{background:#f0b43c;color:#222}.ref button{background:#2d4a3a}small{color:#9ab;display:block;padding:4px 14px}label{margin-left:8px}</style></head><body>
<header><h1>History Games: sound check</h1><div class="ref row" style="padding:0"><button id="v1">Voice A (gain 1)</button><button id="v2">Voice B (gain 1)</button><button id="sc">Score (0.40)</button><button id="both">Score under voice (0.17)</button><button id="stop">Stop all</button><label>Master <input id="vol" type="range" min="0" max="1" step="0.05" value="0.8"></label></div>
<small>Play a voice, then a sound: a sound should sit under the voice, never cover it. Loops (marked "loop") play until you press them again. Nothing here has been heard by a person yet: tell me what is too loud, too quiet or wrong.</small></header>
${cards.map(([t, ns]) => `<h2>${t} (${ns.length})</h2><div class="row">${ns.map((n) => `<button data-n="${n}">${n}${map.names[n].loop ? ' (loop)' : ''}${map.names[n].v.length > 1 ? ' x' + map.names[n].v.length : ''}</button>`).join('')}</div>`).join('\n')}
<script>
const MAP=${JSON.stringify(map.names)},TRIM=0.4;let ctx,master,kit,vo1,vo2,score,loops={},live=[];
const dec=(b)=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return ctx.decodeAudioData(u.buffer)};
let ready;function init(){return ready||(ready=load())}
async function load(){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=+document.getElementById('vol').value;master.connect(ctx.destination);
kit=await dec("${kit}");${v1 ? `vo1=await dec("${b64(v1)}");` : ''}${v2 ? `vo2=await dec("${b64(v2)}");` : ''}${sc ? `score=await dec("${b64(sc)}");` : ''}}
document.getElementById('vol').oninput=e=>{if(master)master.gain.value=+e.target.value};
function play(buf,gain,loop){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.loop=!!loop;g.gain.value=gain;s.connect(g);g.connect(master);s.start();live.push(s);return{s,g}}
function stopAll(){live.forEach(s=>{try{s.stop()}catch(e){}});live=[];for(const k in loops){loops[k]=null}document.querySelectorAll('button.on').forEach(b=>b.classList.remove('on'))}
document.getElementById('stop').onclick=stopAll;
async function slice(n,i){const m=MAP[n],v=m.v[i??Math.floor(Math.random()*m.v.length)],c=ctx.createBufferSource(),g=ctx.createGain();c.buffer=kit;if(m.loop){c.loop=true;c.loopStart=v[0];c.loopEnd=v[0]+v[1]}g.gain.value=m.vol*TRIM;c.connect(g);g.connect(master);c.start(0,v[0],m.loop?undefined:v[1]);live.push(c);return c}
document.body.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;await init();
if(b.dataset.n){const n=b.dataset.n;if(MAP[n].loop){if(loops[n]){loops[n].stop();loops[n]=null;b.classList.remove('on')}else{loops[n]=await slice(n,0);b.classList.add('on')}}else{await slice(n)}}
else if(b.id==='v1'&&vo1)play(vo1,1);else if(b.id==='v2'&&vo2)play(vo2,1);else if(b.id==='sc'&&score)play(score,0.40);
else if(b.id==='both'&&score&&vo1){play(score,0.17);play(vo1,1)}});
</script></body></html>`;
writeFileSync(out, html); console.log('wrote', out, (html.length / 1e6).toFixed(2), 'MB,', names.length, 'sounds');
