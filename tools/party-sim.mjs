// Balance check for parties: computer-controlled squads play each stage together, headlessly.
// Usage: node tools/party-sim.mjs [squads=4] [stages=1,5,10,15,20] [runs=6] [team=good]
// team: good (everyone plays well), idle (one of them does nothing), lane (each holds a march and never leaves), pack (all stay together)
import fs from 'node:fs';
const root=new URL('../public/',import.meta.url),html=fs.readFileSync(new URL('index.html',root),'utf8');
let js=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync(new URL(m[1],root),'utf8')).join('\n');
const n=+process.argv[2]||4,stages=(process.argv[3]||'1,5,10,15,20').split(',').map(Number),runs=+process.argv[4]||6,team=process.argv[5]||'good';
const stub=`
const U=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(k==='width'||k==='height')?16:U(),apply:()=>U(),set:()=>true});
globalThis.document=U();globalThis.innerWidth=400;globalThis.innerHeight=800;
globalThis.addEventListener=()=>{};globalThis.requestAnimationFrame=()=>{};globalThis.performance={now:()=>0};globalThis.setTimeout=()=>{};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
`;
const play=`
makeParty(${n});squads.forEach((q,i)=>{q.bot=true;q.mode='${team}'==='idle'?(i===${n}-1?'idle':''):'${team}'==='good'?'':'${team}'});
for(const L of ${JSON.stringify(stages)}){const r={won:0,army:0,est:0,secs:0,downs:0,foes:0,shots:0,ms:0,steps:0,worst:0};
 for(let k=0;k<${runs};k++){score=0;start(L);const fin=events.find(e=>e.fin);r.est+=(fin.hp/(${n}*BOSS)-130)/20/${runs};let t=0,mx=0,was=${n};
  while(st==='play'&&t<600){const a=process.hrtime.bigint();update(1/30);const d=Number(process.hrtime.bigint()-a)/1e6;r.ms+=d;r.steps++;r.worst=Math.max(r.worst,d);t+=1/30;
   mx=Math.max(mx,perSquad());if(alive.length<was)r.downs+=(was-alive.length)/${runs};was=alive.length;r.foes=Math.max(r.foes,foes.length);r.shots=Math.max(r.shots,bul.length)}
  if(st==='win')r.won++;r.army+=mx/${runs};r.secs+=t/${runs}}
 console.log('${n} squads, ${team.padEnd(4)}  stage '+String(L).padStart(2)+'  won '+r.won+'/${runs}  '+r.secs.toFixed(0)+'s  times down '+r.downs.toFixed(1)+'  peak army each '+r.army.toFixed(0)+' (expected '+r.est.toFixed(0)+')  most foes '+r.foes+'  most shots '+r.shots+'  '+(r.ms/r.steps).toFixed(2)+' ms a step')}
`;
js=js.replace('/* ---------- loop ---------- */',()=>play+'\nif(0){')+'}';
(0,eval)(stub+js);
