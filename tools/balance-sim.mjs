// Balance check: a simple bot plays each stage headlessly, several times, and reports the result.
// Usage: node tools/balance-sim.mjs [lastStage=20] [firstStage=1] [runs=6]
import fs from 'node:fs';
const root=new URL('../public/',import.meta.url);
const html=fs.readFileSync(new URL('index.html',root),'utf8');
let js=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync(new URL(m[1],root),'utf8')).join('\n');
const last=+process.argv[2]||20,first=+process.argv[3]||1,runs=+process.argv[4]||6;
const stub=`
const U=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(k==='width'||k==='height')?16:U(),apply:()=>U(),set:()=>true});
globalThis.document=U();globalThis.innerWidth=400;globalThis.innerHeight=800;
globalThis.addEventListener=()=>{};globalThis.requestAnimationFrame=()=>{};globalThis.performance={now:()=>0};globalThis.setTimeout=()=>{};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
`;
const bot=`
let campaign=0;const style=process.env.BOT||'smart';
// smart: holds the lane with the march and only dives when the column is pinned far up the road. camp: never leaves it. grab: chases every pickup
for(let L=${first};L<=${last};L++){const r={wins:0,army:0,est:0,kills:0,foes:0,score:0,secs:0,shots:0,hold:0},why={};
 for(let n=0;n<${runs};n++){const safe=n%2?100:130;score=0;start(L);let t=0,mx=0,M=80,inM=0,ticks=0;
 const fin=events.find(e=>e.fin);r.est+=(fin.hp-130)/20/${runs};
 while(st==='play'&&t<900){
  const main=streams.find(s=>s.main);if(main)M=LX[main.lane];
  const front=foes.reduce((y,e)=>e.k==='g'&&Math.abs(e.x-M)<24?Math.max(y,e.y):y,0);
  const axe=foes.find(e=>e.m==='wind'&&!e.dying&&Math.abs(me.x-e.x)<reachOf(e)+12&&(e.seen??=Math.random()<.6)); // the bot dodges 60% of those it meets
  const near=foes.filter(e=>e.k!=='B'&&!e.dying&&e.y>PY-70&&Math.abs(e.x-M)>24).sort((a,b)=>b.y-a.y)[0];
  const bossE=foes.find(e=>e.k==='B');
  const open=bars.find(r=>r.open&&r.items.some(it=>!it.done&&r.y-it.dy>PY-90));
  const gun=guns.find(g=>g.y>PY-120);
  const crate=bars.find(r=>!r.open&&r.y>30&&r.y<200);
  const rc=recs.filter(r=>r.y>PY-60&&!r.miss)[0];
  const free=style==='grab'||style==='smart'&&front<PY-safe;
  if(axe)me.tx=axe.x<80?130:30;
  else if(style!=='camp'&&gun)me.tx=gun.x;
  else if(near)me.tx=near.x;
  else if(front>PY-safe||style==='camp'){me.tx=bossE&&!foes.some(e=>e.k==='g')?bossE.x:M}
  else if(free&&open)me.tx=open.x;
  else if(free&&crate)me.tx=crate.x;
  else if(free&&rc)me.tx=rc.x;
  else if(bossE)me.tx=bossE.x;
  else me.tx=M;
  update(1/60);t+=1/60;mx=Math.max(mx,me.count);if(!bossE){ticks++;inM+=Math.abs(me.x-M)<14}r.foes=Math.max(r.foes,foes.length);r.shots=Math.max(r.shots,bul.length)}
 if(st==='win')r.wins++;else why[msg]=(why[msg]||0)+1;r.army+=mx/${runs};r.kills+=kills/${runs};r.score+=score/${runs};r.secs+=t/${runs};r.hold+=inM/ticks/${runs}}
 campaign+=r.score;
 console.log('Stage '+String(L).padStart(2)+'  won '+r.wins+'/${runs}  peak army '+r.army.toFixed(0)+' (expected '+r.est.toFixed(0)+')  '+r.secs.toFixed(0)+'s  in front of the march '+(r.hold*100).toFixed(0)+'%  '+r.kills.toFixed(0)+' kills  most foes '+r.foes+'  most shots '+r.shots+'  score '+r.score.toFixed(0)+(Object.keys(why).length?'  lost: '+Object.entries(why).map(([k,v])=>k+' x'+v).join(', '):''))}
console.log('Total score across stages '+campaign.toFixed(0));
`;
js=js.replace('/* ---------- loop ---------- */',bot+'\nif(0){')+'}';
(0,eval)(stub+js);
