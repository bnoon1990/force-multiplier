/* ---------- state ---------- */
let st='title',lvl=1,scroll=0,lt=0,ev=0,events=[],streams=[],recs=[],foes=[],bars=[],bul=[],parts=[],pops=[],total=1,T=0,msg='',shake=0,keyDir=0,kills=0,got=0,score=0,runKills=0,stageT=0;
let rings=[],flash=0,shown=0,loadT=0,loadUntil=0,killT=-9;
let guns=[],brrT=0,fallen=[]; // Gatling pickups, next Gatling sound; the fallen
/* ---------- the squads: one when playing alone, up to four in a party (see party.js). me is the one this screen controls ----------
   x: where it is. tx: where it is heading. fa, ga: shots owed. gunT: seconds of Gatling left. recT: when each soldier last fired. knock: how far its shots push a foot soldier back.
   rad: how wide it counts as, worked out once a step */
const newSquad=(o={})=>({x:80,tx:80,count:5,fa:0,ga:0,gunT:0,hitT:-9,streak:0,lastPick:-9,recT:new Float32Array(MAXS).fill(-9),knock:0,rad:8,down:0,team:0,pend:[],gunAt:-9,...o});
let squads=[newSquad()],me=squads[0],alive=squads;
const near=x=>{let b=alive[0];for(const q of alive)if(Math.abs(q.x-x)<Math.abs(b.x-x))b=q;return b}; // the squad nearest to x
const reaching=(x,d)=>{let b=null;for(const q of alive){const a=Math.abs(x-q.x);if(a<q.rad+d&&(!b||a<Math.abs(x-b.x)))b=q}return b}; // the nearest of those that touch x
const army=()=>squads.reduce((n,q)=>n+q.count,0),perSquad=()=>army()/squads.length;
const LAST=20;let crowned=0;
const dif=L=>L<=10?L:10+(L-10)*.4;
const stn=e=>46+18*e.s;
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let bestScore=0;try{bestScore=+localStorage.getItem('dr_bestscore')||0}catch(e){}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const apply=(n,o)=>o.op==='+'?n+o.v:o.op==='x'?n*o.v:o.op==='-'?n-o.v:Math.floor(n/o.v);
const startCount=L=>10+(L-1)*5;
const radOf=n=>Math.max(8,2.95*Math.sqrt(Math.min(n,MAXS)));      // how wide the squad is drawn
const hitOf=n=>Math.min(17,radOf(n));                             // how wide it counts as: stays dodgeable when the crowd is big
const powerOf=n=>12+n*3.4;                                           // damage per second
const GUN_TIME=9,GUN_MAX=14,GUN_RATE=230,GUN_POWER=2;             // Gatling: most extra shots a second, extra damage as a multiple of the squad's own
const NICE=[9,19,29,49,99,199,299,499,999];
const nice=v=>NICE.find(n=>n>=v)||999;
/* ---------- the march: one lane at a time holds a thick column of foot soldiers, from the start of a stage to its end ----------
   THICK: soldiers a second. HOLD: their health as a share of the firepower you should have by then. That is also about the share
   of the time you must spend in front of the column to keep it back; the rest is yours for diving after +1s, lockboxes and guns. */
const THICK=L=>48+6.5*(Math.min(L,LAST)-1),HOLD=L=>Math.min(.76,.51+.011*(L-1));
const WIDTH=L=>14+.2*Math.min(L,LAST);   // half the width of the column
// it comes in waves, one every WAVE seconds: for the first WAVE_ON of it the column is WAVE_HI times as thick, then WAVE_LO times.
// A wave is thicker than you can mow down, so it pushes down the road; between waves you push it back
const WAVE=6,WAVE_ON=.55,WAVE_HI=1.65,WAVE_LO=.2;
// shots fly off the top of the screen, but like real ones they get less accurate with distance: every shot that reaches a foot
// soldier near the squad hits, far up the road most pass through the gaps. So the column stands thick up the road and thins as it nears
const AIM=y=>Math.max(AIM_FAR,Math.min(1,(y-10)/AIM_NEAR)),AIM_NEAR=160,AIM_FAR=.1;
// the fat load: before it a Gatling gun drops, then the march pauses for LOAD_DUR seconds and one solid block of weak purple soldiers
// comes down its lane, LOAD_COLS abreast and LOAD_GAP apart, as many as LOAD_X times the march's soldiers a second would bring in that
// time (at most LOAD_CAP a second). Their health, LOAD_F of your fire a second, is more than you can hold without the Gatling, so the
// block surges down the road (LOAD_V times as fast as the march) until you grab the gun and drive it back. Each one is weak, so each
// shot goes through several
const LOAD_X=3,LOAD_CAP=260,LOAD_W=1.1,LOAD_DUR=4,LOAD_F=2.5,LOAD_V=1.25,LOAD_COLS=12,LOAD_GAP=2.6;
const REC_GOT=.3,CRATE=1.8,CRATE_GOT=.45,EST_W=.35; // EST_W: how much the expected army counts against the one you have                // share of +1s a good player gets; lockbox health in seconds of the army's fire

function gen(L){
  const R=rng(L*7919+3),G=rng(L*31+5);events=[];
  let t=1.5,est=startCount(L),M=Math.floor(R()*3);const segs=Math.min(5+L,14),other=()=>(M+1+Math.floor(R()*2))%3;
  for(let i=0;i<segs;i++){
    if(i&&i%3===0)M=other();                                      // the march moves to another lane now and then
    const A=other(),C=3-M-A,t0=t,dur=4+R()*3,rr=5.4+L*.3;
    const march={t,ty:'en',main:1,lane:M,rate:THICK(L),f:HOLD(L)*(i?1:.8),est};events.push(march);
    events.push({t:t+.5,ty:'rec',lane:A,dur,rate:rr});
    if(L>=4&&R()<.35)events.push({t:t+dur*.6,ty:'en',lane:C,dur:2+R()*2,rate:THICK(L)*.2,f:.08,est});
    est+=dur*rr*REC_GOT;
    if(L>=2&&R()<.6)events.push({t:t+dur*.5,ty:'brute',lane:C,hp:Math.round(est*3+20)});
    if(i%2===1){
      const items=R()<.35?[{op:'x',v:2}]:Array.from({length:3+Math.floor(R()*2)},()=>({op:'+',v:nice(est*.15+5)}));
      // lockboxes come down a lane next to the march, so opening one is a short dive away from it
      events.push({t:t+dur+.3,ty:'vault',lane:M===1?(R()<.5?0:2):1,hp:Math.round(powerOf(est)*CRATE),items});
      let e2=est;for(const it of items)e2=apply(e2,it);est=Math.min(5000,Math.round(est+(e2-est)*CRATE_GOT));
    }
    t+=dur+3;
    // before a fat load a Gatling gun comes down another lane
    if(i%3===2&&i<segs-1){events.push({t:t-2,ty:'gun',lane:other()});events.push({t:t-.5,ty:'en',surge:1,lane:M,dur:LOAD_DUR,rate:Math.min(LOAD_CAP,THICK(L)*LOAD_X),f:HOLD(L)*LOAD_F,est});t+=4}
    const boss=i%4===3&&i<segs-1;march.dur=t-t0-(boss?1.5:0);
    if(boss){events.push({t,ty:'boss',hp:Math.round(est*13+80),s:2});t+=1}
  }
  events.push({t:t-1.6,ty:'gun',lane:other()});
  events.push({t:t+1,ty:'boss',hp:Math.round(est*20+130),s:3,fin:1});
  events.sort((a,b)=>a.t-b.t);total=t+1;
}
function fatLoad(e){const n=Math.round(e.rate*e.dur),w=WIDTH(lvl)*LOAD_W,hp=e.f*powerOf(e.est**EST_W*Math.max(1,perSquad())**(1-EST_W))/e.rate;
  for(let i=0;i<n;i++){const r=Math.floor(i/LOAD_COLS),c=i%LOAD_COLS;
    foes.push({k:'g',c:LOAD,x:lanes[e.lane]-w+(c+.5)*2*w/LOAD_COLS+(Math.random()-.5)*1.6,y:-6-r*LOAD_GAP-Math.random()*1.5,hp,mh:hp,hf:0,v:LOAD_V*(.98+Math.random()*.04)})}
  loadUntil=lt+e.dur;loadT=2.2;beep(160,.4,'sawtooth',.05)}
function spawn(e){
  if(e.surge){fatLoad(e);return}
  if(e.ty==='rec'||e.ty==='en'){streams.push({k:e.ty,lane:e.lane,end:lt+e.dur,rate:e.rate,acc:0,f:e.f,est:e.est,main:e.main,ph:e.ph||0,heavy:e.heavy,t0:lt,n:0})}
  else if(e.ty==='brute')foes.push({k:'b',c:TH.city?1:0,x:lanes[e.lane],y:-12,hp:e.hp,mh:e.hp,hf:0,m:'go',mt:0});
  else if(e.ty==='gun')guns.push({x:lanes[e.lane],y:-12});
  else if(e.ty==='vault')bars.push({x:lanes[e.lane],y:-4,hp:e.hp,mh:e.hp,open:0,hf:0,seed:Math.random()*1e6|0,lv:0,items:e.items.map((it,k)=>({op:it.op,v:it.v,dy:30+k*18}))});
  else{const king=e.fin&&lvl===LAST,hp=Math.round(e.hp*(king?1.5:1));foes.push({k:'B',x:e.x??RW/2,y:-2,hp,mh:hp,s:king?4:e.s,mt:0,hf:0,fin:e.fin,type:e.fin?TH.boss:'captain',lv:0})}
}
function start(L){lvl=L;setTheme(placeOf(L));if(party)genParty(L,party);else gen(L);setSquads(startCount(L));setView(party);lt=0;ev=0;streams=[];recs=[];foes=[];bars=[];bul=[];rings=[];parts=[];pops=[];guns=[];fallen=[];loadUntil=0;brrT=killT=-9;kills=0;got=0;stageT=2.6;st='play';hideUI();beep(523,.08);setTimeout(()=>beep(784,.1),90)}
// a party is for playing together, not for the high scores: it opens no run on the score server
function newRun(){score=0;shown=0;crowned=0;runKills=0;start(1);if(party){RUN=rivals=null}else{openRun();scoutRivals()}}
function setSquads(n){if(!party)squads=[me=squads[0]];squads.forEach((q,i)=>Object.assign(q,{x:startX(i),tx:startX(i),count:n,fa:0,ga:0,gunT:0,hitT:-9,down:0,help:0}));alive=squads}
function burst(x,y,cols,n=12,sp=50){if(parts.length>500)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:.4+Math.random()*.4,c:cols[i%cols.length],z:Math.random()<.5?2:1})}}
function lose(m){for(const q of squads)q.count=0;st='over';msg=m;shake=.3;beep(196,.25,'sawtooth',.05);setTimeout(()=>beep(131,.4,'sawtooth',.05),200);setTimeout(()=>showOver(false),900)}
function win(){st='win';score+=250*lvl+army();if(lvl===LAST){crowned=1;score+=5000}stageDone();setTimeout(showWin,1500);[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*110))}
// torn-off pieces: spinning plates that fall back to the road
function scrap(x,y,n,cols,sp=1){for(let i=0;i<n&&parts.length<450;i++)parts.push({x:x+(Math.random()-.5)*12,y,vx:(Math.random()-.5)*130*sp,vy:(-50-Math.random()*70)*sp**.5,f:300,l:.5+Math.random()*.4,c:cols[i%cols.length],sh:1.2+Math.random()*2})}
/* ---------- deaths: picked at random from a set. Drawn only, nothing collides with the fallen (see drawFallen in draw.js) ---------- */
const DEATHS={g:7,b:3},MAXF=260;
function fall(k,x,y,o){if(fallen.length>=MAXF)fallen.shift();
  fallen.push({k,x,y,t:0,a:Math.floor(Math.random()*(k==='b'?DEATHS.b:DEATHS.g)),d:Math.random()<.5?-1:1,r:Math.random(),life:k==='b'?2.1:1.25+Math.random()*.5,...o})}
function hurt(q,n,x,y,big,sure){if(net&&!sure)return;const mine=q===me;for(let i=Math.min(n,big?30:3);i-->0;){const fx=q.x+(Math.random()-.5)*radOf(q.count)*1.8;fall('s',fx,PY+(Math.random()-.3)*(big?18:9),{team:q.team,...(big?{a:1,d:fx<x?-1:1,r:Math.random()*1.6}:0)})}
  q.count-=n;q.hitT=T;if(mine)buzz(12);burst(x,y,[C.foe,C.squad,C.white],big?24:6,big?90:50);if(mine){if(big)flash=Math.max(flash,.08);else shake=.12}if(mine||big)beep(big?70:110,big?.25:.06,'sawtooth',big?.07:.04);
  if(big)pops.push({x,y:y-18,s:'-'+num(n),l:1.2,c:C.hot,z:20});else if(pops.length<10)pops.push({x,y:y-10,s:'-'+n,l:.6,c:C.hot})}
function ebox(e){if(e.k==='g')return[e.x-4,e.y-11,e.x+4,e.y];if(e.k==='b')return[e.x-11,e.y-24,e.x+11,e.y];const w=18*e.s;return[e.x-w/2,e.y-w,e.x+w/2,e.y]}

// a lockbox bursts open; a brute or boss loses a piece; an enemy falls. g: shot by a Gatling gun
function burstBox(r){r.open=1;score+=50;burst(r.x,r.y-10,[C.gold,C.white,C.steel],30,80);scrap(r.x,r.y-12,22,[C.slate,C.steel,C.coal,C.gold],1.7);beep(880,.1);setTimeout(()=>beep(1175,.12),80);shake=.12}
function breakOff(e,lv){e.lv=lv;const B=e.k==='B',s=B?e.s:1;
  scrap(e.x,e.y-12*s,B?20:8,[crackOf(e),C.ink,C.steel],B?1.5:1);burst(e.x,e.y-10*s,[C.white,C.gold,C.hot],B?24:10,80);e.reel=.45;if(B){shake=.25;flash=.08;beep(95,.4,'sawtooth',.07)}}
function slay(e,g){kills++;runKills++;
  if(e.k==='g'){score+=2;e.dead=1;fall('g',e.x,e.y,{c:e.c,g});burst(e.x,e.y-6,[C.gold,C.white,e.c===LOAD?PURPLE:C.foe],3,40);if(T-killT>.07){killT=T;beep(700+Math.random()*200,.03,'square',.02)}}
  else if(e.k==='b'){score+=50;e.dead=1;fall('b',e.x,e.y,{c:e.c});burst(e.x,e.y-14,[C.foeHi,C.gold,C.white],16,70);beep(260,.12,'square',.05);shake=.12;if(Math.random()<.25&&!net)guns.push({x:e.x,y:e.y-8})}
  else{score+=e.fin?1000:500;e.dying=1.2;shake=.3}}

/* ---------- update ---------- */
// foot soldiers are sorted into cells CELL wide and 12 deep, so a shot checks only those it could touch. Alone, the road is one cell wide
const CELL=24,COLS=20,NROW=H/12+2,ROWS=Array.from({length:NROW*COLS},()=>[]),NEAR=[];
/* Brutes and bosses never shoot. They march on the squad, raise the axe while the ground under it glows, then strike:
   anyone still standing there loses a big share of the squad. e.m is the step: go, wind, hit, back. e.mt is the time left in it. */
const BRUTE_F={w:.7,c:.18,b:1}; // bosses have theirs in BOSSES, in sprites.js
const BITE=.12; // a foot soldier who reaches the squad takes this many of it for each point of its health, on average
const SWING=.17,HIT=.55; // the last part of the wind-up is the swing itself; HIT is the pause after a blow
const fightOf=e=>e.k==='B'?BOSSES[e.type]:BRUTE_F,reachOf=e=>e.k==='B'?Math.min(43,14+8*e.s):21;
function march(e,dt){
  const B=e.k==='B',F=fightOf(e),stop=PY-(B?16:13);if(e.reel>0){e.reel-=dt;if(e.m!=='hit')e.y-=26*dt;return}
  const to=near(e.x);e.mt-=dt;
  if(e.m==='wind'){if(e.mt<=0)strike(e,F);return}
  if(e.m==='hit'){if(e.mt>0)return;if(--e.n>0){e.m='wind';e.mt=e.wd=F.w*.75}else{e.m=B?'back':'go';e.mt=B?.8:0}return}
  if(e.m==='back'){e.y-=70*dt;if(e.mt<=0)e.m='go';return}
  const hs=B?30:e.y>PY-110?30:10;e.x+=clamp(to.x-e.x,-hs*dt,hs*dt);
  if(e.y<stop)e.y=Math.min(stop,e.y+(B?24+dif(lvl)*.7:23)*dt);
  else if(Math.abs(to.x-e.x)<reachOf(e)){e.m='wind';e.at=to;e.mt=e.wd=F.w;e.n=F.b;beep(B?150:210,.22,'sawtooth',.04)}}
/* walking: the stride moves on with the distance covered, and each foot lands with a thump */
function stride(e,dt){
  const B=e.k==='B',s=B?e.s:1,d=Math.hypot(e.x-(e.ox??e.x),e.y-(e.oy??e.y)),on=e.reel>0||e.m==='wind'||e.m==='hit'?0:Math.min(1,d/dt/14);e.ox=e.x;e.oy=e.y;
  e.wk=(e.wk||0)+(on-(e.wk||0))*Math.min(1,dt*9);const was=Math.floor((e.wp||0)/Math.PI);e.wp=(e.wp||0)+d*Math.PI/(3.5+4.2*s);
  if(Math.floor(e.wp/Math.PI)===was||e.wk<.4||!B||e.y<20||BOSSES[e.type].mv)return;
  const x=e.x+(was%2?-1:1)*3*s;for(let i=0;i<5;i++)parts.push({x:x+(Math.random()-.5)*6*s,y:e.y,vx:(Math.random()-.5)*34,vy:-8-Math.random()*10,f:20,l:.4,c:TH.rs,z:2.4,smoke:1});stepSound(s)}
function strike(e,F){
  const B=e.k==='B',R=reachOf(e);e.m='hit';e.mt=HIT;rings.push({x:e.x,y:PY-2,r:R,t:0});shake=B?.35:.18;buzz(B?50:25);slamSound(B);
  burst(e.x,PY,[C.white,TH.rs,TH.rd],B?26:12,B?90:60);
  for(const q of alive)if(Math.abs(q.x-e.x)<R+hitOf(q.count)*.3)hurt(q,Math.min(q.count,Math.ceil(q.count*F.c+e.mh*(B?.003:.008)*(party?BLOW:1))),q.x,PY-6,1);
  else if(q===e.at)pops.push({x:q.x,y:PY-30,s:'Dodged!',l:.8,c:C.squadHi})}
function update(dt){
  T+=dt;if(shake>0)shake-=dt;if(flash>0)flash-=dt;
  shown+=(score-shown)*Math.min(1,dt*8);
  if(st==='pause')return;
  const rolling=st==='play'&&!foes.some(e=>e.k==='B');
  for(const f of fallen){f.t+=dt;if(rolling)f.y+=30*dt}
  fallen=fallen.filter(f=>f.t<f.life&&f.y<H+14);
  for(const r of rings){r.t+=dt;if(rolling)r.y+=30*dt}
  rings=rings.filter(r=>r.t<1);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.f??90)*dt;p.l-=dt}
  parts=parts.filter(p=>p.l>0);
  for(const p of pops){p.y-=20*dt;p.l-=dt}
  pops=pops.filter(p=>p.l>0);
  if(TH.fx==='snow'&&Math.random()<dt*25)parts.push({x:Math.random()*RW,y:-2,vx:(Math.random()-.5)*8,vy:18,f:0,l:16,c:C.white,z:1});
  if(TH.fx==='embers'&&Math.random()<dt*14)parts.push({x:Math.random()<.5?Math.random()*24:RW-24+Math.random()*24,y:H+2,vx:(Math.random()-.5)*8,vy:-30,f:0,l:6,c:Math.random()<.5?C.hot:C.gold,z:1});
  if(st!=='play')return;
  if(stageT>0)stageT-=dt;if(loadT>0)loadT-=dt;
  if(net&&!alive.length)return;

  if(keyDir)me.tx+=keyDir*(party?KEY_V:120)*dt;
  if(party)partyTick(dt);
  for(const q of alive){q.tx=clamp(q.tx,30,RW-30);const v=(q.tx-q.x)*Math.min(1,dt*16);q.x+=party?clamp(v,-MOVE_V*dt,MOVE_V*dt):v;q.rad=hitOf(q.count)}

  const bosses=foes.filter(e=>e.k==='B');
  if(!bosses.length){
    lt+=dt;scroll+=30*dt;
    while(ev<events.length&&events[ev].t<=lt)spawn(events[ev++]);
    const loading=lt<loadUntil;
    for(const s of streams){s.acc+=dt*s.rate*(s.main?(loading?0:(lt-s.t0+s.ph)%WAVE<WAVE*WAVE_ON?WAVE_HI:WAVE_LO):1);
      while(s.acc>=1){s.acc--;s.n++;
      if(s.k==='rec'){recs.push({x:lanes[s.lane]+(s.n%2?-8:8)+(Math.random()-.5)*2,y:-4});continue}
      // in ranks across the lane. Their health is a share of the fire of an army between the one you have and the one you should
      // have, nearer yours: fall behind and the march gets harder to hold, get ahead and it gets easier, but never by the whole gap
      const w=WIDTH(lvl),cols=Math.round(w/2.6),hp=s.f*powerOf(s.est**EST_W*Math.max(1,perSquad())**(1-EST_W))/s.rate;
      foes.push({k:'g',c:Math.floor(Math.random()*UNI)+(TH.city?UNI:0),x:lanes[s.lane]-w+(s.n%cols+.5)*2*w/cols+(Math.random()-.5)*2.4,y:-4-Math.random()*6,hp,mh:hp,hf:0,v:.96+Math.random()*.08})}}
    streams=streams.filter(s=>lt<s.end);
  } else for(const boss of bosses)if(boss.dying){boss.dying-=dt;
    if(Math.random()<dt*18)burst(boss.x+(Math.random()-.5)*18*boss.s,boss.y-Math.random()*18*boss.s,[C.gold,C.hot,C.white],10,60);
    if(Math.random()<dt*10)beep(100+Math.random()*200,.08,'sawtooth',.04);
    if(boss.dying<=0){boss.dead=1;burst(boss.x,boss.y-9*boss.s,[C.foe,C.gold,C.hot,C.white],90,130);flash=.35;shake=.5;buzz(60);
      [392,523,659].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*90));if(boss.fin){foes=foes.filter(x=>!x.dead);if(!net)win();return}}
  } else if(!boss.m){boss.y+=45*dt;if(boss.y>=stn(boss))boss.m='go'}
  else march(boss,dt);

  // firing: more soldiers means more shots, each worth an equal share of the squad's power
  for(const q of alive){const mine=q===me,count=q.count,m=Math.min(count,MAXS),rate=Math.min(130,14+count*1.7),pw=powerOf(count);q.knock=Math.min(1,30/rate);
  // one shot from a random soldier; with Gatling guns (g) it comes out faster, hotter and with a little spread
  const shoot=(d,g)=>{const k=Math.floor(Math.random()*m),o=OFF[k];q.recT[k]=T;
    bul.push({q,x:q.x+o[0]+3,y:PY+o[1]-12-Math.random()*(g?8:4),vx:((Math.random()-.5)*(g?36:30)-o[0])/.6,d,g});return o}; // everyone aims into the lane in front of the squad, across its whole width
  q.fa+=dt*rate;
  while(q.fa>=1){q.fa--;shoot(pw/rate,q.gunT>0?1:0)}
  if(q.gunT>0){q.gunT-=dt;const extra=Math.min(GUN_RATE,rate*3);q.ga+=dt*extra; // everyone fires about four times as fast
    while(q.ga>=1){q.ga--;const o=shoot(pw*GUN_POWER/extra,1);
      if(Math.random()<.2&&parts.length<400){const s=o[0]<0?-1:1;parts.push({x:q.x+o[0],y:PY+o[1]-7,vx:s*(25+Math.random()*45),vy:-45-Math.random()*30,f:260,l:.45,c:C.gold,z:1.3,sh:1})}}
    if(mine&&T>brrT){brrT=T+.055;gatSound()}
    if(mine&&q.gunT<=0)beep(330,.18,'triangle',.05)}}

  const rows=ROWS,colOf=party?x=>clamp(x/CELL|0,0,COLS-1):()=>0;for(const r of rows)r.length=0;const big=[];
  for(const e of foes){if(e.k!=='g')big.push(e);else if(e.y>0)rows[Math.min(NROW-1,e.y/12|0)*COLS+colOf(e.x)].push(e)}
  for(const b of bul){
    b.y-=(b.g?300:240)*dt;b.x+=b.vx*dt;let hit=0;
    for(const r of bars){if(r.open)continue;
      if(b.x>=r.x-16&&b.x<=r.x+16&&b.y>=r.y-22&&b.y<=r.y){hit=1;b.y=-99;r.hp-=b.d;r.hf=.05;if(net&&r.hp<1)r.hp=1;
        const lv=Math.min(4,Math.floor((1-r.hp/r.mh)*5));if(lv>r.lv){r.lv=lv;r.jolt=.25;scrap(b.x,r.y-12,4+lv*2,[C.slate,C.steel,C.coal]);beep(180-lv*18,.07,'square',.04)}
        if(Math.random()<.3&&parts.length<400)parts.push({x:b.x,y:r.y-20+Math.random()*6,vx:(Math.random()-.5)*90,vy:-40,l:.25,c:C.gold,z:1});
        if(r.hp<=0)burstBox(r);break}}
    if(hit)continue;
    const row=Math.max(0,b.y/12|0)*COLS,c0=colOf(b.x-4.5),c1=colOf(b.x+4.5);NEAR.length=0;
    for(const w of[row+COLS,row])for(let c=c0;c<=c1;c++)NEAR.push(rows[w+c]);NEAR.push(big);
    for(const set of NEAR)if(set&&b.d>.01)for(const e of set){
      if(e.k==='g'){if(b.y>e.y||b.y<e.y-12||b.x<e.x-4.5||b.x>e.x+4.5||e.dead||e.miss===b||(e.miss=b,Math.random()>AIM(b.y)))continue}
      else{if(e.dead||e.dying)continue;const bx=ebox(e);if(b.x<bx[0]||b.x>bx[2]||b.y<bx[1]||b.y>bx[3])continue}
      const use=Math.min(b.d,e.hp);e.hp-=b.d;b.d-=use;e.hf=.05;if(net&&e.hp<1)e.hp=1;
      if(e.k!=='g'&&e.hp>0&&!net){const lv=hurtLevel(e.hp,e.mh);if(lv>(e.lv||0))breakOff(e,lv)} // a piece breaks off and it reels back
      if(Math.random()<.2&&parts.length<400)parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*50,vy:-20,l:.2,c:C.gold,z:1});
      if(e.hp<=0)slay(e,b.g);
      else if(e.k==='g'&&!net)e.y-=b.q.knock;
      if(b.d<=.01){b.y=-99;break}}
  }
  bul=bul.filter(b=>b.y>-5);

  for(const g of guns){g.y+=62*dt;const q=g.y>=PY-12&&reaching(g.x,10);if(q){g.got=1;q.gunAt=T;q.gunT=Math.min(GUN_MAX,q.gunT+GUN_TIME);if(q===me){flash=.12;shake=.15;buzz(30)}score+=20;
      pops.push({x:q.x,y:PY-40,s:'Gatling!',l:1.1,c:C.hot});burst(g.x,PY-14,[C.gold,C.hot,C.white],26,90);if(q===me)[392,523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.09,'sawtooth',.04),i*55))}}
  guns=guns.filter(g=>!g.got&&g.y<H+16);

  for(const r of recs){r.y+=60*dt;
    if(!r.d&&!r.miss&&r.y>=PY-6){const q=reaching(r.x,5);if(q){r.d=1;if(net){q.pend.push(T);if(q===me)NET.caught++}q.count=Math.min(9999,q.count+1);got++;score+=2;
        q.streak=T-q.lastPick<.8?q.streak+1:1;q.lastPick=T;if(q===me)beep(600+Math.min(q.streak,40)*15,.035,'square',.03);
        if(pops.length<12)pops.push({x:r.x,y:PY-20,s:'+1',l:.6,c:C.squadHi});burst(r.x,PY-8,[C.white,C.squadHi],3,30)}
      else r.miss=1}}
  recs=recs.filter(r=>!r.d&&r.y<H+16);

  for(const e of foes){if(e.dead)continue;e.hf-=dt;if(e.k!=='g'&&!e.dying)stride(e,dt);
    if(e.dying)continue;
    if(e.k==='b')march(e,dt);
    if(e.k!=='g')continue;
    if(e.y<PY-3)e.y+=(38+dif(lvl))*e.v*dt;
    if(e.y<=PY-46)continue;const q=near(e.x);e.x+=clamp(q.x-e.x,-42*dt,42*dt);
    if(e.y>=PY-6&&!net&&Math.abs(e.x-q.x)<q.rad+5){e.dead=1;fall('g',e.x,e.y,{c:e.c});const n=e.hp*BITE,k=Math.floor(n)+(Math.random()<n%1);if(k)hurt(q,k,e.x,PY-4)}
  }
  foes=foes.filter(e=>!e.dead);

  // the more battered a boss is, the more it smokes
  for(const e of foes)if(e.lv&&e.k!=='g'&&parts.length<400&&Math.random()<dt*e.lv*(e.k==='B'?9:3)){const s=e.k==='B'?e.s:1,x=e.x+(Math.random()-.5)*13*s,y=e.y-(6+Math.random()*9)*s;
    parts.push({x,y,vx:(Math.random()-.5)*10,vy:-22,f:-12,l:.9,c:C.slate,z:2.6*s**.5,smoke:1});if(e.lv>1)parts.push({x,y,vx:(Math.random()-.5)*70,vy:-40,l:.35,c:crackOf(e),z:1.4})}
  for(const r of bars){r.y+=30*dt;r.hf-=dt;if(r.jolt>0)r.jolt-=dt;
    for(const it of r.items){if(it.done||r.y-it.dy<PY-6)continue;it.done=1;
      const q=r.open&&reaching(r.x,8);if(q){it.got=1;score+=20;const b=q.count;if(!net)q.count=Math.min(9999,apply(b,it));if(q.count<b)q.count=b;if(it.op==='x'&&q===me){flash=.2;buzz(30)}
        pops.push({x:r.x,y:PY-28,s:(it.op==='x'?'×':'+')+it.v,l:1,c:C.gold});burst(r.x,PY-10,[C.gold,C.squadHi,C.white],24,80);
        [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>beep(f,.08),i*50))}}}
  bars=bars.filter(r=>r.y-r.items[r.items.length-1].dy<H+20);

  if(net)return;if(party)partyFallen();else if(me.count<=0)lose('You were overrun');
}
