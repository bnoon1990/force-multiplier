/* ---------- a party: two to four squads on one wide road ----------
   The rules are the ones in game.js. This file adds what only a party needs: the wider stages, squads that go down and get back up,
   and computer-controlled friends. The road has two more lanes for each extra squad (see setParty in core.js) */
const MOVE_V=300,KEY_V=200;   // the most a squad moves in a second, and with the keys: the road is wide, so it can't be crossed in a blink
const BLOW=.7;                // brutes and bosses have health for a whole party, so each point of it adds less to a blow
const REVIVE_T=3,REVIVE_SHARE=.25; // stand by a squad that is down for this many seconds to give it this share of your soldiers
/* HEAVY: how many squads' fire a heavy march needs, for a party of that many, as a multiple of what one march asks of one squad alone. At 2 and stage 20 that is about 1.4
   squads, so nobody holds one alone. EASY: the same for a light march. PICK: +1s for each squad, against playing alone. BOSS: a boss's health for each squad, against playing alone */
const HEAVY=[0,0,1.5,1.85,1.8],EASY=[0,0,.85,1,1],HEAVY_RATE=1.5,PICK=.85,BOSS=.85;
const startX=i=>party?RW*(i+.5)/squads.length:80;
// you, and friends for the rest
const TEAMS=[{n:'You'},{n:'Moss'},{n:'Ember'},{n:'Plum'}];
function makeParty(n){setParty(n);squads=Array.from({length:n},(_,i)=>newSquad({team:i,name:TEAMS[i].n,bot:i>0,think:0,help:0}));me=squads[0];alive=squads}
function leaveParty(){setParty(0);squads=[me=newSquad()];alive=squads;setView(false)}

/* the marches of a party. Two squads: one heavy march, or two light ones, taking turns. Three: a heavy one and a light one.
   Four: two heavy ones, far apart, so two pairs have to hold them */
const marchesOf=(n,i)=>n===2?(i%2?[1]:[0,0]):n===3?[1,0]:[1,1];
function genParty(L,N){
  const R=rng(L*7919+3+N*131);events=[];const K=lanes.length,pick=a=>a[Math.floor(R()*a.length)];
  let t=2,est=startCount(L),held=null;const segs=Math.min(5+L,14);
  for(let i=0;i<segs;i++){
    const kinds=marchesOf(N,i),t0=t,dur=4+R()*3;
    // where the marches come down: they move now and then, and two are never side by side
    if(!held||i%3===0||held.length!==kinds.length){const far=Math.max(2,Math.floor(K/2)-1);held=[Math.floor(R()*K)];
      if(kinds.length>1)held.push(pick(lanes.map((_,k)=>k).filter(k=>Math.abs(k-held[0])>=far)))}
    const free=lanes.map((_,k)=>k).filter(k=>!held.includes(k)),take=()=>free.length?free.splice(Math.floor(R()*free.length),1)[0]:pick(lanes.map((_,k)=>k).filter(k=>!held.includes(k)));
    const marches=kinds.map((heavy,k)=>({t,ty:'en',main:1,lane:held[k],ph:k*WAVE/2,heavy,rate:THICK(L)*(heavy?HEAVY_RATE:1),f:HOLD(L)*(heavy?HEAVY[N]:EASY[N])*(i?1:.6),est}));events.push(...marches);
    const cols=N===4?3:2,rr=(5.4+L*.3)*N*PICK/cols;for(let k=0;k<cols;k++)events.push({t:t+.5+k*.4,ty:'rec',lane:take(),dur,rate:rr});
    if(L>=4&&R()<.5)events.push({t:t+dur*.6,ty:'en',lane:take(),dur:2+R()*2,rate:THICK(L)*.2,f:.08,est});
    est+=dur*rr*cols/N*REC_GOT;
    if(L>=2)for(let k=1;k<N;k++)if(R()<.5)events.push({t:t+dur*(.3+.2*k),ty:'brute',lane:take(),hp:Math.round(est*3+20)});
    if(i%2===1){let gain=0;const n=Math.ceil(N/2);
      for(let k=0;k<n;k++){const items=R()<.35?[{op:'x',v:2}]:Array.from({length:3+Math.floor(R()*2)},()=>({op:'+',v:nice(est*.15+5)}));
        events.push({t:t+dur+.3+k*.8,ty:'vault',lane:take(),hp:Math.round(powerOf(est)*CRATE),items});let e2=est;for(const it of items)e2=apply(e2,it);gain+=(e2-est)*CRATE_GOT}
      est=Math.min(5000,Math.round(est+gain/N))}
    t+=dur+3;
    // a fat load down every march's lane at once, with a Gatling gun for each, and a spare for a party of four
    if(i%3===2&&i<segs-1){for(let k=0;k<Math.max(marches.length,N-1);k++)events.push({t:t-2.4+k*.3,ty:'gun',lane:take()});
      for(const m of marches)events.push({t:t-.5,ty:'en',surge:1,lane:m.lane,dur:LOAD_DUR,rate:Math.min(LOAD_CAP,THICK(L)*LOAD_X),f:HOLD(L)*LOAD_F*(m.heavy?1.25:1),est});t+=4}
    const boss=i%4===3&&i<segs-1;for(const m of marches)m.dur=t-t0-(boss?1.5:0);
    if(boss){const n=N>2?2:1;for(let k=0;k<n;k++)events.push({t,ty:'boss',hp:Math.round((est*13+80)*N*BOSS/n),s:2,x:RW*(k+.5)/n});t+=1}
  }
  for(let k=0;k<Math.ceil(N/2);k++)events.push({t:t-1.6+k*.3,ty:'gun',lane:Math.floor(R()*K)});
  events.push({t:t+1,ty:'boss',hp:Math.round((est*20+130)*N*BOSS),s:3,fin:1});
  events.sort((a,b)=>a.t-b.t);total=t+1;
}

/* ---------- going down and getting back up ---------- */
function partyFallen(){let fell=0;
  for(const q of alive)if(q.count<=0){fell=1;q.count=0;q.down=1;q.help=0;q.gunT=0;pops.push({x:q.x,y:PY-30,s:q===me?'You’re down!':q.name+' is down!',l:1.8,c:C.hot,z:13});beep(140,.35,'sawtooth',.05);if(q===me){shake=.3;buzz(60)}}
  if(fell){alive=squads.filter(q=>!q.down);if(!alive.length)lose('Every squad was overrun')}}
function partyTick(dt){
  if(net){scanT-=dt;if(scanT<=0){scanT=.1;scanLanes()}netInput();return}
  for(const d of squads){if(!d.down)continue;
    const q=alive.find(q=>q.count>7&&Math.abs(q.x-d.x)<16);d.help=q?d.help+dt:Math.max(0,d.help-dt);if(!q||d.help<REVIVE_T)continue;
    const n=Math.floor(q.count*REVIVE_SHARE);q.count-=n;d.count=n;d.down=0;d.fa=d.ga=0;d.tx=d.x;alive=squads.filter(q=>!q.down);
    pops.push({x:d.x,y:PY-34,s:d===me?'You’re back!':d.name+' is back!',l:1.4,c:C.goodHi,z:13});[523,784].forEach((f,i)=>setTimeout(()=>beep(f,.1),i*80))}
  scanT-=dt;if(scanT<=0){scanT=.1;scanLanes()}
  for(const q of alive)if(q.bot)botTick(q,dt)}

/* ---------- how each lane stands: front is how far down the road the enemy in it has come. Also drawn in the strip at the top of the screen ---------- */
let front=[],mass=[],scanT=0; // mass: how many are in it
function scanLanes(){front=lanes.map(()=>0);mass=lanes.map(()=>0);for(const e of foes){if(e.k!=='g'||e.dead)continue;const i=Math.round((e.x-lanes[0])/LANE);if(i<0||i>=front.length)continue;mass[i]++;if(e.y>front[i])front[i]=e.y}}

/* ---------- computer-controlled friends ----------
   A few times a second each one scores what it could do (hold a lane, help a friend up, fetch something) and heads for the best.
   Jobs a friend is already on are worth less, so they spread out. mode is for the balance test: 'lane' holds its own lane, 'pack' follows the first, 'idle' does nothing */
function botTick(q,dt){
  if(q.mode==='idle')return;
  const axe=foes.find(e=>e.m==='wind'&&!e.dying&&Math.abs(q.x-e.x)<reachOf(e)+12&&(e.seen||(e.seen={}),e.seen[q.team]??=Math.random()<.65));
  if(axe){const d=reachOf(axe)+16,l=axe.x-d,r=axe.x+d;q.tx=l<30?r:r>RW-30?l:q.x<axe.x?l:r;q.think=.15;return}
  q.think-=dt;if(q.think>0)return;q.think=.18+Math.random()*.14;
  const pals=alive.filter(o=>o!==q),on=(x,d=20)=>pals.filter(o=>Math.abs(o.tx-x)<d).length,first=x=>!pals.some(o=>Math.abs(o.x-x)<Math.abs(q.x-x)-4);
  const main=streams.filter(s=>s.main),boss=foes.filter(e=>e.k==='B'&&!e.dying);
  let best=-1e9,to=q.tx;const opt=(x,v)=>{v-=Math.abs(x-q.x)*.07;if(Math.abs(x-q.tx)<12)v+=8;if(v>best){best=v;to=x}};
  if(q.mode==='pack'&&q!==alive[0]){q.tx=alive[0].tx+(q.team-1.5)*6;return}
  if(q.mode==='lane'){const m=main[q.team%Math.max(1,main.length)];q.tx=m?lanes[m.lane]:boss.length?boss[0].x:q.tx;return}
  // hold a lane: the nearer the enemy, the more it matters. A heavy march is a job for two
  front.forEach((y,i)=>{if(y<30)return;const m=main.find(s=>s.lane===i)||(net&&mass[i]>60?{heavy:mass[i]>150}:null),need=m?(m.heavy?2:1):y>PY-110?1:0,here=on(lanes[i]),p=clamp((y-30)/(PY-50),0,1);
    opt(lanes[i]+(here?(q.team%2?8:-8):0),(m?18:4)+p*p*90-(here>=need?(here-need+1)*(p>.8?22:45):0))});
  for(const b of boss)opt(clamp(b.x+(q.team-1.5)*9*b.s/2,30,RW-30),44-on(b.x,40)*(boss.length>1?9:0));
  for(const d of squads)if(d.down&&first(d.x)&&q.count>20)opt(d.x,72+d.help*8);
  for(const g of guns)if(g.y>PY-150&&first(g.x))opt(g.x,q.gunT>2?20:74);
  for(const r of bars){const it=r.items.find(it=>!it.done);if(r.open){if(it&&r.y-it.dy>PY-110&&first(r.x))opt(r.x,66)}else if(r.y>20&&r.y<205)opt(r.x,40-on(r.x)*14)}
  const seen=new Set();for(const r of recs){const i=Math.round((r.x-lanes[0])/LANE);if(r.miss||r.y<PY-90||seen.has(i))continue;seen.add(i);opt(lanes[i],38-on(lanes[i])*26)}
  q.tx=to}
