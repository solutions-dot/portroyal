/* Makes games/star-ariel/src/chart-land.js, the coastlines of the radio room chart.
   node tools/star-ariel-chart-land.mjs <dir>
   <dir> holds ne_10m_land.geojson and ne_10m_minor_islands.geojson from Natural Earth (naturalearthdata.com, public domain), for example
   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson (and ne_10m_minor_islands.geojson).
   Rings under 0.12 degrees across are dropped (Bermuda is kept), each ring is simplified (Douglas-Peucker, 0.02 degrees, Bermuda 0.002) and clipped to the window. */
import fs from 'fs';
const S=(process.argv[2]||'.').replace(/\/?$/,'/');
const OUT=new URL('../games/star-ariel/src/chart-land.js',import.meta.url).pathname;
const W=[-88,-53,13,37];              // lon min, lon max, lat min, lat max (canvas shows -87..-54.6, 14..36; a margin all round)
const land=JSON.parse(fs.readFileSync(S+'ne_10m_land.geojson','utf8'));
const minor=JSON.parse(fs.readFileSync(S+'ne_10m_minor_islands.geojson','utf8'));
const polys=[];
for(const f of [...land.features,...minor.features]){
  const g=f.geometry; const list=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  for(const p of list) polys.push({ring:p[0],name:f.properties?.name||f.properties?.NAME||''});
}
function dp(pts,tol){ if(pts.length<3) return pts; const keep=new Array(pts.length).fill(false); keep[0]=keep[pts.length-1]=true;
  const st=[[0,pts.length-1]];
  while(st.length){const [a,b]=st.pop(); let mx=0,mi=-1; const [ax,ay]=pts[a],[bx,by]=pts[b]; const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1e-9;
    for(let i=a+1;i<b;i++){const d=Math.abs((pts[i][0]-ax)*dy-(pts[i][1]-ay)*dx)/l; if(d>mx){mx=d;mi=i}}
    if(mx>tol){keep[mi]=true;st.push([a,mi],[mi,b])}}
  return pts.filter((_,i)=>keep[i]);}
function clip(ring,[x0,x1,y0,y1]){ // Sutherland-Hodgman against a rectangle
  const edges=[[p=>p[0]>=x0,(a,b)=>[x0,a[1]+(b[1]-a[1])*(x0-a[0])/(b[0]-a[0])]],[p=>p[0]<=x1,(a,b)=>[x1,a[1]+(b[1]-a[1])*(x1-a[0])/(b[0]-a[0])]],[p=>p[1]>=y0,(a,b)=>[a[0]+(b[0]-a[0])*(y0-a[1])/(b[1]-a[1]),y0]],[p=>p[1]<=y1,(a,b)=>[a[0]+(b[0]-a[0])*(y1-a[1])/(b[1]-a[1]),y1]]];
  let out=ring; for(const [inside,cut] of edges){const inp=out; out=[]; if(!inp.length)break; let prev=inp[inp.length-1];
    for(const cur of inp){ if(inside(cur)){ if(!inside(prev)) out.push(cut(prev,cur)); out.push(cur);} else if(inside(prev)) out.push(cut(prev,cur)); prev=cur; } }
  return out;}
console.log("polys",polys.length);const res=[];let seen=0;
for(const {ring,name} of polys){
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(const [x,y] of ring){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<W[0]||x0>W[1]||y1<W[2]||y0>W[3]) continue;
  seen++; const size=Math.max(x1-x0,y1-y0);
  const isBermuda = x0>-65.2&&x1<-64.5&&y0>32.1&&y1<32.5;
  if(size<0.12 && !isBermuda) continue;
  const open=ring.slice(0,-1),h=open.length>>1,tol=isBermuda?0.002:0.02; let r=[...dp(open.slice(0,h+1),tol),...dp(open.slice(h),tol).slice(1)]; r=clip(r,W); if(r.length<3) continue;
  res.push({name,pts:r.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)])});
}
console.log("in window",seen);console.log(res.length,'rings',res.reduce((a,r)=>a+r.pts.length,0),'points');
const head=`/* The coastlines on the radio room chart (chart in places.js): Natural Earth 10 m land and minor islands (naturalearthdata.com), public domain,
   cut to 88 to 53 degrees west and 13 to 37 north, simplified to about 2 km, and written as flat [lon, lat, lon, lat, ...] rings. Made by
   tools/star-ariel-chart-land.mjs (see its header for the two source files). Coastlines only: no depths, no 1949 survey. */
`;
fs.writeFileSync(OUT, head+'export const LAND = [\n'+res.map(r=>'  ['+r.pts.flat().join(',')+'],').join('\n')+'\n];\n');
console.log('wrote',OUT,res.length,'rings');
