/* ---------- the story: one animated screen between stages ----------
   SCENES[n] plays before stage n; SCENES.end plays after stage 20. Keep each to one or two short sentences: people want to get back to the game.
   t: the words. w: who says them (nobody: a caption). bg: place, if not the stage's own. tint: night, dusk, red.
   a: actors, back to front, as [kind, x, y, size, options]. A kind is a person, a boss or a prop. fx: shake, flash, snow, embers, rain, zoom.
   Options: from: x to walk in from, over mv seconds. at: seconds to wait first. act: cheer, sleep, kneel, shake, run, rise. calm: a guardian who has been freed. mood: ok, sad, angry, shut, happy, wow. flip: face left. */
const PEOPLE={
  Wren:{hair:'#3b2a3f',cut:'bob',coat:C.squad,coatDk:C.squadDk,leg:C.squadDeep,hat:C.squadDk,band:C.squadHi,scarf:C.gold,skin:C.skin},
  Pip:{hair:'#e8743a',cut:'mess',coat:C.good,coatDk:C.goodDk,leg:C.wood,skin:'#ffdcb8',freckles:1,bag:1},
  Odd:{hair:'#d8dde8',cut:'sides',beard:'#eef1f7',coat:C.wood,coatDk:C.woodDk,leg:C.coal,goggles:1,skin:'#e9b48a'},
  Rook:{hair:'#3b2a3f',cut:'short',streak:1,coat:C.coal,coatDk:C.ink,leg:C.ink,cape:C.foeDk,skin:C.skin}};
/* one person, 24x32, feet at (12,30) */
function personArt(p,mood,open){return art(24,32,g=>{
  if(p.cape)ink(poly(g,[[7,17],[17,17],[20,29],[4,29]]),p.cape,1);
  ink(rr(g,8,25.5,3.2,4.4,1.2),p.leg,1);ink(rr(g,12.8,25.5,3.2,4.4,1.2),p.leg,1);
  ink(rr(g,6.6,17.4,10.8,9.6,3.4),p.coat,1.1);fill(rr(g,6.6,23.6,10.8,3.4,[0,0,3.4,3.4]),p.coatDk);
  if(p.goggles){fill(rr(g,8.4,19,7.2,8,1),'#d8b483');line(g,[[9,19],[9,17.6]],'#d8b483',1);line(g,[[15,19],[15,17.6]],'#d8b483',1)}
  if(p.bag){line(g,[[8,18],[16,25]],C.ink,1.5);line(g,[[8,18],[16,25]],C.wood,.8);ink(rr(g,14,23.4,4,3.4,.7),C.wood,.7)}
  ink(ov(g,6,22.4,1.9),p.skin,.9);ink(ov(g,18,22.4,1.9),p.skin,.9);
  if(p.cut==='bob')ink(rr(g,4.3,6.6,15.4,11.4,5.5),p.hair,1);
  ink(ov(g,12,11,7.2,6.8),p.skin,1.1);g.globalAlpha=.35;fill(ov(g,7.4,13.6,1.4,.9),C.foe);fill(ov(g,16.6,13.6,1.4,.9),C.foe);g.globalAlpha=1;
  if(p.freckles)for(const x of[7,8.2,15.8,17])fill(ov(g,x,13,.28),C.wood);
  if(p.beard){g.beginPath();g.moveTo(5.4,12.6);g.quadraticCurveTo(5.4,22,12,22.6);g.quadraticCurveTo(18.6,22,18.6,12.6);g.quadraticCurveTo(15,15.4,12,14.2);g.quadraticCurveTo(9,15.4,5.4,12.6);ink(g,p.beard,.9)}
  // face
  const ey=11.6;if(mood==='shut'||mood==='happy')for(const x of[9.2,14.8]){g.beginPath();mood==='happy'?g.arc(x,ey+.6,1.2,Math.PI,0):g.arc(x,ey-.4,1.2,0,Math.PI);g.lineWidth=.8;g.strokeStyle=C.ink;g.stroke()}
  else{const r=mood==='wow'?1.15:.9;eyes(g,12,ey,2.8,r);fill(ov(g,9.6,ey-.5,.3),C.white);fill(ov(g,15.2,ey-.5,.3),C.white)}
  const brow=mood==='angry'?.8:mood==='sad'?-.8:0,by=mood==='wow'?8.6:9.4;line(g,[[7.7,by-brow*.7],[10.4,by+brow*.7]],C.ink,.8);line(g,[[16.3,by-brow*.7],[13.6,by+brow*.7]],C.ink,.8);
  const my=p.beard?16.4:15;if(open)fill(ov(g,12,my,1.3,1.1),'#7a2740');else if(mood==='happy'||mood==='ok'){g.beginPath();g.arc(12,my-1.2,1.6,.4,2.74);g.lineWidth=.7;g.strokeStyle=C.ink;g.stroke()}
  else if(mood==='sad'||mood==='angry'){g.beginPath();g.arc(12,my+1.3,1.5,3.6,5.82);g.lineWidth=.7;g.strokeStyle=C.ink;g.stroke()}else fill(ov(g,12,my,.8,.7),'#7a2740');
  
  // hair and hats
  g.save();ov(g,12,11,7.2,6.8).clip();g.fillStyle=p.hair;if(p.cut!=='sides')g.fillRect(0,0,24,7.4);if(p.streak){g.fillStyle=C.white;g.fillRect(13.4,0,1.6,8)}g.restore();
  if(p.cut==='mess')for(const[x,y,r]of[[6,6.6,2.6],[9,4.6,3],[13,4.2,3.2],[16.8,6,2.7]])fill(ov(g,x,y,r),p.hair);
  if(p.cut==='mess')for(const q of[[[5,4],[3.4,1.6],[7,3]],[[11,2],[11.4,-.2],[13.8,1.6]],[[17,3.6],[20,2],[18.8,5.4]]])fill(poly(g,q),p.hair);
  if(p.cut==='sides'){ink(ov(g,5.2,11,1.8,2.6),p.hair,.7);ink(ov(g,18.8,11,1.8,2.6),p.hair,.7)}
  if(p.goggles){line(g,[[5.2,7.4],[18.8,7.4]],C.ink,1.6);for(const x of[9.2,14.8]){ink(ov(g,x,6.6,2.3),C.goldDk,.8);fill(ov(g,x,6.6,1.5),C.squadHi);fill(ov(g,x-.5,6.1,.5),C.white)}}
  if(p.hat){g.beginPath();g.ellipse(12,8.4,7.9,7.4,0,Math.PI,0);g.closePath();ink(g,p.hat,1.1);ink(rr(g,3.8,7.2,16.4,2.1,.8),p.band,.7);g.globalAlpha=.5;fill(ov(g,8.8,4,2.4,1.2,-.5),C.white);g.globalAlpha=1;
    g.beginPath();g.moveTo(17.4,4.6);g.quadraticCurveTo(21,-.6,22.6,2.6);g.quadraticCurveTo(21.4,5.6,17.4,6.4);g.closePath();ink(g,C.gold,.7)}
  if(p.scarf){ink(rr(g,7.2,16.4,9.6,2.6,1.2),p.scarf,.8);ink(poly(g,[[14.4,18],[17.6,18.2],[17.8,23],[15.4,22.4]]),p.scarf,.7)}
},14)}
const FACES=new Map(),face=(who,mood,open)=>{const k=who+mood+open;let c=FACES.get(k);if(!c)FACES.set(k,c=personArt(PEOPLE[who],mood,open));return c};
const FOLK=[['#7a5136',C.good],['#3b2a3f',C.gold],['#d8dde8',C.foeHi],['#e8743a',C.squad],['#f0d27a',C.hot]].map(([h,b])=>team({hat:h,band:h,body:b,shade:C.coal,skin:C.skin,leg:C.woodDk},'folk'));

/* ---------- props ---------- */
const REDHELM=art(24,18,g=>{g.beginPath();g.ellipse(12,12.4,9.4,9.6,0,Math.PI,0);g.closePath();ink(g,C.foe,1.4);ink(rr(g,1.8,11.2,20.4,3.4,1.2),C.foeHat,1);ink(poly(g,[[10,3.4],[12,.8],[14,3.4]]),C.gold,.7);g.globalAlpha=.5;fill(ov(g,8,6.4,3,1.4,-.5),C.white);g.globalAlpha=1},12);
const CROWN=art(40,34,g=>{glow(g,20,18,18,C.hot,.6);
  for(const d of[-1,1]){g.beginPath();g.moveTo(20+d*8,16);g.quadraticCurveTo(20+d*19,14,20+d*17,1.6);g.quadraticCurveTo(20+d*13,8,20+d*5,8);g.closePath();ink(g,C.squadHi,1.2)}
  g.beginPath();g.ellipse(20,20,11.4,12,0,Math.PI,0);g.lineTo(31,28);g.lineTo(24,25);g.lineTo(20,30);g.lineTo(16,25);g.lineTo(9,28);g.closePath();ink(g,C.gold,1.4);ink(rr(g,8,17.6,24,3,.8),C.hot,.9);
  fill(poly(g,[[11.6,22],[18,23.4],[17.4,25],[12.4,24.6]]),C.ink);fill(poly(g,[[28.4,22],[22,23.4],[22.6,25],[27.6,24.6]]),C.ink);glow(g,15,23.6,2.4,C.squadHi,1);glow(g,25,23.6,2.4,C.squadHi,1);ink(ov(g,20,12.6,2),C.foe,.7)},10);
const LANTERN=art(20,24,g=>{glow(g,10,13,10,C.gold,.9);g.beginPath();g.arc(10,6,3,Math.PI,0);g.lineWidth=1;g.strokeStyle=C.ink;g.stroke();ink(rr(g,6.4,6,7.2,2,.8),C.coal,.8);ink(rr(g,6.8,8,6.4,9,1),C.gold,.9);fill(ov(g,10,13,1.6,2.8),C.white);ink(rr(g,6,16.6,8,2,.8),C.coal,.8)},10);
const BOOK=art(30,22,g=>{ink(rr(g,1.4,3,27.2,17.6,1.6),C.wood,1.2);for(const d of[0,1]){fill(rr(g,d?15.2:2.8,3.8,12,15.4,.8),'#fff6df');for(let i=0;i<6;i++)line(g,[[d?16.8:4.4,6.4+i*2.1],[(d?16.8:4.4)+5+((i*37)%5),6.4+i*2.1]],C.slate,.5)}line(g,[[15,3.6],[15,19.6]],C.ink,.7)},12);
const MILL=t=>{ // windmill, base at (0,0)
  fill(ov(ctx,0,0,17,3),C.ink+'55');ink(poly(ctx,[[-11,0],[-7,-38],[7,-38],[11,0]]),'#f2e6cf',1.2);ink(rr(ctx,-3.4,-10,6.8,10,[3,3,0,0]),C.wood,1);ink(rr(ctx,-2.4,-25,4.8,5,.8),C.squadDeep,.9);ink(poly(ctx,[[-9,-37],[0,-49],[9,-37]]),C.foeDk,1.2);
  ctx.save();ctx.translate(0,-38);ctx.rotate(t*.7);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(ctx,[[0,0],[0,-26]],C.ink,2);line(ctx,[[0,0],[0,-26]],C.wood,1);ink(rr(ctx,.4,-25,6,18,.6),C.white,.8);line(ctx,[[.6,-19],[6,-19]],C.steel,.5);line(ctx,[[.6,-13],[6,-13]],C.steel,.5)}ink(ov(ctx,0,0,2),C.wood,.8);ctx.restore()};
const crowd=(set,n,t,o)=>{const cols=o.cols||Math.ceil(Math.sqrt(n*2)),gap=o.gap||8;for(let i=0;i<n;i++){const r=i/cols|0,c=i%cols,m=Math.min(cols,n-r*cols),x=(c-(m-1)/2)*gap+(r%2?gap/2:0),y=r*5.4-Math.ceil(n/cols)*5.4+5.4,ph=t*(o.walk?9:2.4)+i*1.7,b=o.act==='cheer'?Math.abs(Math.sin(t*8+i*1.9))*5:o.walk?Math.abs(Math.sin(ph))*1.5:Math.sin(ph)*.3;
  const T2=set[(i*7)%set.length];ctx.save();if(o.act==='sleep'){ctx.translate(x,y);ctx.rotate(QT*(i%2?1:-1));put(T2[0],-6,-9)}else put(T2[o.walk||o.act==='cheer'?Math.floor(ph)&1:0],x-6,y-13-b);ctx.restore()}};
const PROPS={
  blue:(t,o)=>crowd([BLUE_FACE],o.n||9,t,o),back:(t,o)=>crowd([BLUE],o.n||9,t,o),red:(t,o)=>crowd(RED.slice(0,UNI),o.n||12,t,o),city:(t,o)=>crowd(RED.slice(UNI,LOAD),o.n||12,t,o),folk:(t,o)=>crowd(FOLK,o.n||9,t,o),
  all:(t,o)=>crowd([BLUE_FACE,...FOLK],o.n||20,t,o),
  helm:(t,o)=>{const p=o.roll?ease(t,0,1.1):1;ctx.save();ctx.translate((1-p)*-30,-5-Math.abs(Math.sin(p*9))*(1-p)*14);ctx.rotate((1-p)*-9+(o.roll?.25:0));put(REDHELM,-12,-10);ctx.restore()},
  crown:(t,o)=>{ctx.save();ctx.translate(Math.sin(t*1.3)*1.5,-18+Math.sin(t*2)*2);if(o.break){const p=ease(t,1.3,2.4);for(const d of[-1,1]){ctx.save();ctx.translate(d*p*30,p*p*34);ctx.rotate(d*p*1.5);ctx.globalAlpha=1-ease(t,2.1,2.9);ctx.beginPath();ctx.rect(d<0?-22:0,-22,22,46);ctx.clip();put(CROWN,-20,-17);ctx.restore()}if(t<1.3){ctx.globalAlpha=ease(t,.2,1.1);line(ctx,[[0,-16],[-2,-9],[2,-3],[-1,4],[1,12]],C.white,1.2);ctx.globalAlpha=1}}else put(CROWN,-20,-17);ctx.restore()},
  lantern:t=>{ctx.globalAlpha=.22+.06*Math.sin(t*7);fill(ov(ctx,0,-9,17),C.gold);ctx.globalAlpha=1;put(LANTERN,-10,-20)},
  book:(t,o)=>{ctx.save();ctx.translate(0,-11);ctx.rotate(Math.sin(t*1.4)*.03);put(BOOK,-15,-11);if(o.write){const n=(t*1.2)%6,i=n|0;ctx.save();ctx.translate(2+(n-i)*9,-5+i*2.1);ctx.rotate(.5);line(ctx,[[0,0],[2,-9]],C.ink,1.8);line(ctx,[[0,0],[2,-9]],C.gold,1);ctx.restore()}ctx.restore()},
  mill:t=>MILL(t),
  chest:(t,o)=>{const lv=Math.min(4,t*1.6|0),hit=t%.5<.1;drawChest({x:0,y:0,hp:100-lv*20,mh:100,seed:21,lv,hf:hit?.05:0,jolt:hit?.2:0})}, // being shot open
  cable:t=>{const p=[];for(let x=-90;x<=90;x+=6)p.push([x,Math.sin(x*.07)*3]);line(ctx,p,C.ink,5);line(ctx,p,C.foe,3);for(let i=0;i<4;i++){const x=-90+((t*60+i*45)%180);fill(ov(ctx,x,Math.sin(x*.07)*3,4,1.6),'#ffb0ba')}}, // pulses run along it
  belt:t=>{ink(rr(ctx,-84,-2,168,9,2),C.coal,1.2);for(let i=0;i<12;i++)ink(ov(ctx,-78+((i*14+t*9)%168),2.4,2.4),C.slate,.8);for(let i=0;i<6;i++){const x=-98+((i*32+t*9)%192);if(x<86)put(REDHELM,x-10,-16,20,15)}},
  screen:t=>{ink(rr(ctx,-44,-66,88,66,4),C.coal,2);ctx.save();rr(ctx,-41,-63,82,60,2).clip();fill(rr(ctx,-41,-63,82,60,0),'#3a0f24');put(bossArt('rook'),-47,-64+Math.sin(t*2),94,94);ctx.globalAlpha=.22;ctx.fillStyle=C.ink;for(let y=-63;y<0;y+=3)ctx.fillRect(-41,y,82,1.3);ctx.globalAlpha=.16;ctx.fillStyle=C.white;ctx.fillRect(-41,-63+(t*26)%66,82,5);if(hash(Math.floor(t*10))<.08)ctx.fillRect(-41,-63,82,60);ctx.restore();ctx.globalAlpha=1;tube(ctx,[[-44,-66],[44,-66],[44,0],[-44,0],[-44,-66]],C.foe,.8)},
  names:(t,o)=>{(o.list||[]).forEach((n,i)=>{const p=ease(t,i*.2,i*.2+.5);if(!p)return;ctx.globalAlpha=p*(.8+.2*Math.sin(t*5+i));say(n,[-38,34,-8,42,-44,10,-24,36][i%8],-i*13-p*4,8+((i*5)%4),[C.gold,C.squadHi,C.white,C.neon][i%4],'center',{ol:C.ink,lw:1.8})});ctx.globalAlpha=1}};
function actor(a,t,shot){
  const[k,x,y,s=1,o={}]=a,at=o.at||0,q=t-at;if(q<0&&o.from===undefined)return;
  const span=o.mv||1.8,p=o.from===undefined?1:ease(q,0,span),e=o.act==='run'?p:p<.5?2*p*p:1-2*(1-p)*(1-p),moving=p>0&&p<1,X=o.from===undefined?x:o.from+(x-o.from)*e;
  ctx.save();ctx.translate(X,y);ctx.scale(s*(o.flip?-1:1),s);
  if(o.act==='shake')ctx.translate(Math.sin(t*50)*.7,0);if(o.act==='rise'){const r=ease(q,0,1.4);ctx.translate(0,(1-r)*26);ctx.globalAlpha=r}
  if(PEOPLE[k]){const talk=shot.w===k&&t<shot.say,open=talk&&Math.sin(t*15)>0?1:0,blink=(t*1.1+x)%3.4<.12,mood=blink&&o.mood!=='happy'?'shut':o.mood||'ok',b=o.act==='cheer'?Math.abs(Math.sin(t*8+x))*6:moving||o.act==='run'?Math.abs(Math.sin(t*(o.act==='run'?14:9)))*2.2:talk?Math.abs(Math.sin(t*7))*.7:0,br=1+Math.sin(t*2.4+x)*.012;
    ctx.globalAlpha*=.3;fill(ov(ctx,0,0,8,2),C.ink);ctx.globalAlpha/=.3;
    if(o.act==='sleep'){ctx.translate(0,-5);ctx.rotate(-QT);put(face(k,'shut',0),-12,-16)}
    else{if(o.act==='kneel')ctx.scale(1.03,.82);if(moving)ctx.rotate(Math.sin(t*9)*.05);put(face(k,mood,open),-12,-30*br-b,24,32*br)}
    if(o.hold){ctx.save();ctx.translate(8.6,-6-b);ctx.scale(o.hs||.5,o.hs||.5);PROPS[o.hold](q,o);ctx.restore()}}
  else if(k in BOSSES){const w=40,asleep=o.act==='sleep';ctx.globalAlpha*=.3;fill(ov(ctx,0,0,17,3.6),C.ink);ctx.globalAlpha/=.3;
    ctx.save();if(asleep){ctx.translate(0,-2);ctx.scale(1.08,.78)}
    drawRig({type:k,lv:o.lv||0,wp:(X-(o.from??x))*.34/s*(o.from<x?1:-1)+(o.act==='cheer'?t*6:0),wk:moving||o.act==='cheer'?1:0},0,0,w,{calm:o.calm||asleep,bare:1});ctx.restore();
    if(o.act==='sleep')for(let i=0;i<3;i++){const z=(t*.35+i/3)%1;ctx.globalAlpha=1-z;say('z',14+z*10,-34-z*18,4+z*5,C.white,'center',{ol:C.ink})}}
  else PROPS[k](q,{...o,walk:o.walk||moving});
  ctx.restore();ctx.globalAlpha=1;
}

/* ---------- places: two layers each, painted once. Most stages use their own ---------- */
const HZ=158; // horizon
const sky=(g,...cols)=>{const q=g.createLinearGradient(0,0,0,HZ+10);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));g.fillStyle=q;g.fillRect(0,0,220,H)};
const ridge=(g,c,y,amp,f,seed,step=2)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=220;x+=step)g.lineTo(x,y-Math.abs(Math.sin(x*f+seed))*amp-Math.sin(x*f*2.3+seed*2)*amp*.22);g.lineTo(220,H);g.closePath();fill(g,c)};
const ground=(g,c,dk,lt,seed)=>{g.fillStyle=c;g.fillRect(0,HZ+14,220,H);ridge(g,c,HZ+16,5,.02,seed);const R=rng(seed*9+1);for(let i=0;i<60;i++){const y=HZ+18+R()*110;g.globalAlpha=.5;fill(ov(g,R()*220,y,4+R()*12,1+R()*2.4),R()<.5?dk:lt)}g.globalAlpha=1};
const clouds=(g,c,n,seed)=>{const R=rng(seed);g.globalAlpha=.75;for(let i=0;i<n;i++){const x=R()*220,y=18+R()*80,s=.6+R()*.9;for(const[a,b,r]of[[0,0,8],[9,-3,10],[19,0,8],[9,3,10]])fill(ov(g,x+a*s,y+b*s,r*s*1.2,r*s*.7),c)}g.globalAlpha=1};
const scatter=(g,all,ys,seed,sc=1)=>{const R=rng(seed),list=all.map(copyOf);for(const y of ys)for(let x=R()*20;x<220;x+=14+R()*22){const s=list[R()*list.length|0],k=sc*(.8+R()*.4);g.drawImage(s,x,y-s.h*k+R()*3,s.w*k,s.h*k)}};
// the Warlord's tower: always on the horizon, taller with every stage. h: height, a: how clearly it shows through the air
const spire=(g,x,y,h,a=1)=>{const w=h*.14,c='#1a1030';glow(g,x,y-h*.8,h*.5+6,C.foe,.5*a);g.globalAlpha=a;fill(poly(g,[[x-w,y],[x-w*.5,y-h*.86],[x+w*.5,y-h*.86],[x+w,y]]),c);
  for(const k of[-1,1]){g.beginPath();g.moveTo(x+k*w*.1,y-h*.82);g.quadraticCurveTo(x+k*w*1.7,y-h*.84,x+k*w*1.3,y-h*1.06);g.quadraticCurveTo(x+k*w*.9,y-h*.94,x,y-h*.9);g.closePath();fill(g,c)}
  fill(ov(g,x,y-h*.76,w*.3+.5),C.foe);for(let i=0;i<6;i++)line(g,[[x-w*.2,y-h*(.1+i*.1)],[x+w*.2,y-h*(.1+i*.1)]],C.foe,h*.008+.15);g.globalAlpha=1};
const skyline=(g,seed,y,[h0,h1],c,a=1,lit=0,w0=8)=>{const R=rng(seed);g.globalAlpha=a;for(let x=-6;x<220;){const w=w0+R()*w0,h=h0+R()*(h1-h0);g.fillStyle=c;g.fillRect(x,y-h,w,h+30);if(R()<.3)g.fillRect(x+w/2,y-h-6,.8,6);if(lit)for(let q=2.4;q<w-2.4;q+=3.4)for(let b=4;b<h;b+=4.4)if(R()<lit){g.fillStyle=[C.gold,C.squadHi,C.neon,C.gold][R()*4|0];g.globalAlpha=a*(.5+R()*.5);g.fillRect(x+q,y-h+b,1.7,2)}g.globalAlpha=a;x+=w+R()*2}g.globalAlpha=1};
const stars=(g,n=50)=>{const R=rng(5);for(let i=0;i<n;i++){g.globalAlpha=R();fill(ov(g,R()*220,R()*100,.6),C.white)}g.globalAlpha=1};
const built=(g,c,l,e,seed,cols)=>{g.fillStyle=c;g.fillRect(0,HZ+14,220,H);for(let i=-5;i<6;i++)line(g,[[110+i*18,HZ+16],[110+i*62,H]],l,.8);for(const y of[HZ+24,HZ+38,HZ+58,HZ+86])line(g,[[0,y],[220,y]],l,.8);if(cols){const R=rng(seed);for(let i=0;i<26;i++){const x=R()*220,y=HZ+20+R()*40;g.globalAlpha=.25;fill(rr(g,x,y,2+R()*3,10+R()*24,1),cols[i%cols.length])}g.globalAlpha=1}if(e){g.globalAlpha=.3;line(g,[[0,HZ+15],[220,HZ+15]],e,5);g.globalAlpha=1;line(g,[[0,HZ+15],[220,HZ+15]],e,1.4)}}; // streets and floors
const PLACES={
  meadow:[g=>{sky(g,'#4aa8e8','#a8e0f8','#e8f8e0');glow(g,160,44,40,'#fff3b0',.9);fill(ov(g,160,44,11),'#fff6cf');clouds(g,C.white,5,4);spire(g,148,HZ-12,30,.5);ridge(g,'#7cc9a0',HZ-6,30,.017,1);ridge(g,'#4fb873',HZ+6,20,.026,3)},g=>{ground(g,C.good,'#2fa35a','#63cf6c',2);scatter(g,[TREE,COTTAGE,TREE,BUSH],[HZ+20],5)}],
  fields:[g=>{sky(g,'#5ab4e8','#ffe0a0','#fff4d0');glow(g,64,56,46,'#fff3b0',.9);fill(ov(g,64,56,12),'#fff8dc');clouds(g,C.white,4,11);spire(g,148,HZ-10,36,.55);ridge(g,'#d8b860',HZ-4,18,.02,3);ridge(g,'#c99c3c',HZ+6,12,.03,6)},g=>{ground(g,'#dfae45','#c48c2e','#f2d26c',5);scatter(g,[WHEAT,HAY,WHEAT,BARN,WHEAT],[HZ+22],4,1.1)}],
  forest:[g=>{sky(g,'#1d5a5a','#5ab08a','#d8f4c0');glow(g,90,90,70,'#eaffc8',.6);spire(g,150,HZ-20,40,.4);for(const[c,y,n]of[['#2f7a62',HZ+10,14],['#1f5f4c',HZ+16,10]])for(let i=0;i<n;i++){const x=i*(220/n)+((i*37)%9),h=70+((i*53)%50);fill(poly(g,[[x-3,y],[x-2,y-h],[x+2,y-h],[x+3,y]]),c);fill(ov(g,x,y-h,15,20),c)}},g=>{ground(g,'#1f6b4a','#195a40','#2f8f5c',3);scatter(g,[BIGTREE,FERN,BIGTREE,MUSH,STUMP],[HZ+22],9,1.2)}],
  town:[g=>{sky(g,'#e8906a','#ffc890','#fff0d0');clouds(g,'#fff4e4',5,7);spire(g,150,HZ-8,42,.7);const R=rng(8);for(let x=-6;x<220;x+=15+R()*5){const h=24+R()*26;ink(rr(g,x,HZ+18-h,15,h,0),R()<.5?'#d8b48e':'#c99a78',.6);ink(poly(g,[[x-1.4,HZ+18-h],[x+7.5,HZ+8-h],[x+16.4,HZ+18-h]]),R()<.5?'#a84a5a':'#7a4a6a',.6);fill(rr(g,x+3,HZ+23-h,3,4,.4),C.gold);fill(rr(g,x+9,HZ+23-h,3,4,.4),C.gold)}},g=>{built(g,'#b9aea0','#9c9080',0,1);scatter(g,[STALL,HOUSE1,BARREL,HOUSE2],[HZ+22],6,1.15)}],
  snow:[g=>{sky(g,'#5f8fc4','#a9cbe6','#f0f8ff');clouds(g,C.white,6,9);spire(g,150,HZ-40,44,.7);ridge(g,'#8fb0d0',HZ-14,56,.03,1,9);ridge(g,'#c3d9ea',HZ,30,.04,4,7)},g=>{ground(g,'#eaf2fa','#cfe0ee','#ffffff',4);scatter(g,[PINE,PINE,ICE],[HZ+20],6)}],
  volcano:[g=>{sky(g,'#241026','#7a2438','#f0703c');clouds(g,'#4a2438',7,3);spire(g,176,HZ-6,50,.8);ink(poly(g,[[20,HZ+20],[86,48],[126,48],[200,HZ+20]]),'#3d2233',1);glow(g,106,46,46,C.hot,.9);fill(ov(g,106,48,20,4),C.gold);for(const p of[[[98,50],[94,80],[102,104],[92,140]],[[114,50],[120,84],[112,110],[126,150]]]){line(g,p,C.hot,5);line(g,p,C.gold,1.8)}},g=>{ground(g,'#4a2a3c','#3a2232','#6d2f45',6);const R=rng(3);for(let i=0;i<7;i++){const x=R()*220,y=HZ+28+R()*70;line(g,[[x,y],[x+8,y+3],[x+13,y+1],[x+22,y+5]],C.hot,1.2)}scatter(g,[LROCK,VENT,LROCK],[HZ+20],7)}],
  desert:[g=>{sky(g,'#e8824a','#f8b86a','#fff0c0');glow(g,60,60,50,'#fff0b0',.9);fill(ov(g,60,60,14),'#fff6d8');skyline(g,4,HZ-18,[10,18],'#b5688a',.6);spire(g,150,HZ-16,56,.8);ridge(g,'#d98a50',HZ-10,26,.02,2,14);ridge(g,'#e8ab68',HZ+4,16,.03,5)},g=>{ground(g,'#f0cd80','#e2b264','#fbe4ac',3);scatter(g,[MESA,CACTUS,CACTUS,ROCK],[HZ+20],8)}],
  scrap:[g=>{sky(g,'#4a2468','#e0607a','#ffc080');glow(g,60,120,50,'#ffe0a0',.8);skyline(g,6,HZ+2,[12,44],'#7a3a6a',.9,.2);spire(g,150,HZ+4,74,.95);ridge(g,'#8a5050',HZ+8,10,.03,2)},g=>{ground(g,'#9c6448','#84523c','#b5785a',6);scatter(g,[WRECK,SCRAP,PYLON,TYRES,BILL],[HZ+22],3,1.15)}],
  tin:[g=>{sky(g,'#1c1238','#5c2a78','#e0709a');stars(g);skyline(g,3,HZ+8,[30,86],'#3a2260',1,.4);spire(g,118,HZ+8,112);skyline(g,9,HZ+12,[12,40],'#241640',1,.5)},g=>{ground(g,'#584a56','#463a46','#6a5a66',4);scatter(g,[SHACK1,SHACK2,TANK,SHACK2,DISH],[HZ+22],2,1.15);for(let x=0;x<220;x+=11){const y=HZ-12+Math.abs(Math.sin(x*.045))*9;glow(g,x,y,4,C.gold,.8);fill(ov(g,x,y,1),C.gold)}}],
  docks:[g=>{sky(g,'#142a52','#3a6a9c','#b0d8ec');glow(g,52,44,30,'#eaf6ff',.8);fill(ov(g,52,44,10),'#f4faff');skyline(g,12,HZ,[24,70],'#24406a',1,.4);spire(g,158,HZ,104);g.fillStyle='#1d4a6b';g.fillRect(0,HZ-2,220,60);const R=rng(2);g.globalAlpha=.6;for(let i=0;i<40;i++){const x=R()*220,y=HZ+R()*14;line(g,[[x,y],[x+5+R()*8,y]],i%3?'#5fa8cf':C.gold,.6)}g.globalAlpha=1},g=>{built(g,'#8791a0','#6c7686',C.gold,2);scatter(g,[CONT1,CRANE,CONT2,BARREL,CONT1],[HZ+20],5,1.25)}],
  factory:[g=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#160d1c');q.addColorStop(1,'#4a1e2a');g.fillStyle=q;g.fillRect(0,0,220,H);for(const x of[30,110,190]){g.fillStyle='#2a1626';g.fillRect(x-5,0,10,H);for(let y=10;y<H;y+=16)line(g,[[x-4,y],[x+4,y+12]],'#3d2233',1.2)}for(const x of[70,150]){glow(g,x,116,44,C.hot,.9);ink(rr(g,x-18,84,36,54,[18,18,0,0]),C.coal,1.4);fill(rr(g,x-12,96,24,40,[12,12,0,0]),C.hot);fill(rr(g,x-7,110,14,26,[7,7,0,0]),C.gold)}},g=>{g.fillStyle='#2a1a2c';g.fillRect(0,HZ+20,220,H);for(let x=0;x<220;x+=16)line(g,[[x,HZ+20],[x-20,H]],'#3d2233',.8);line(g,[[0,HZ+20],[220,HZ+20]],C.hot,.8)}],
  wall:[g=>{sky(g,'#170f34','#4a2a78','#c0508c');stars(g);skyline(g,15,HZ-30,[40,84],'#2c1e58',1,.5);spire(g,110,HZ-30,112);ink(rr(g,-4,HZ-44,228,66,0),'#48536c',1.2);for(let x=-2;x<220;x+=13)ink(rr(g,x,HZ-51,8,9,.6),'#48536c',1);g.globalAlpha=.5;for(let y=HZ-36,r=0;y<HZ+18;y+=9,r++){line(g,[[0,y],[220,y]],C.ink,.5);for(let x=r%2*9;x<220;x+=18)line(g,[[x,y],[x,y+9]],C.ink,.5)}g.globalAlpha=1;ink(rr(g,84,HZ-28,52,50,[24,24,0,0]),C.ink,1.4);for(let x=89;x<134;x+=7)line(g,[[x,HZ-22],[x,HZ+20]],C.slate,1.6);line(g,[[0,HZ-42],[220,HZ-42]],C.foe,1.6)},g=>{built(g,'#5c667c','#465066',0,3);scatter(g,[FLOOD,BARR],[HZ+22],3,1.2)}],
  market:[g=>{sky(g,'#120e30','#3a2068','#c0409c');skyline(g,5,HZ+14,[70,130],'#2c2358',1,.45,12);spire(g,150,HZ+14,120);skyline(g,21,HZ+18,[26,70],'#1a1438',1,.5,12)},g=>{built(g,'#241c48','#3f3478',C.neon,4,[C.neon,C.squadHi,C.gold,C.violet]);scatter(g,[NSTALL,NSIGN1,LANT,NSTALL,NSIGN2,VEND],[HZ+22],5,1.3)}],
  roofs:[g=>{sky(g,'#0c0c28','#2c2a6c','#a84aa8');stars(g,70);fill(ov(g,56,42,12),'#f4e6ff');skyline(g,33,HZ+20,[20,90],'#241f50',1,.5,11);spire(g,146,HZ+20,132)},g=>{built(g,'#454e74','#363e60',C.squadHi,5);ink(rr(g,-4,HZ+8,228,8,0),'#5a648c',1);scatter(g,[ACU,ANT,NBILL,TANK,NSIGN3],[HZ+22],7,1.3)}],
  subway:[g=>{g.fillStyle='#8fa2b0';g.fillRect(0,0,220,H);slabs(g,0,220,11,8,C.white,.5);for(let y=128;y<HZ+16;y+=8){g.globalAlpha=.5;line(g,[[0,y],[220,y]],C.white,.5);g.globalAlpha=1}g.fillStyle=C.squadDk;g.fillRect(0,60,220,9);g.fillStyle=C.ink;g.globalAlpha=.55;g.fillRect(0,0,220,34);g.globalAlpha=1;for(let x=14;x<220;x+=64){glow(g,x+16,34,26,'#f4ffff',.9);ink(rr(g,x,30,32,4,1),C.white,.8)}ink(rr(g,60,88,100,90,[46,46,0,0]),C.ink,2)},g=>{built(g,'#c4ced6','#9fb0bd',C.gold,6);scatter(g,[PILLAR,BENCH,VEND],[HZ+22],11,1.5)}],
  under:[g=>{sky(g,'#04181e','#0f4a50','#2fae8c');for(const x of[20,72,150,196]){ink(rr(g,x-9,-4,18,H,0),'#1d4a50',1.4);for(let y=10;y<HZ;y+=24)ink(rr(g,x-11,y,22,4,1),'#2c646a',.8)}for(const[x,y]of[[46,100],[112,84],[174,106]]){ink(ov(g,x,y,15,13),'#3a6a70',1.4);ink(ov(g,x,y,10,8.6),C.ink,.6);const q=g.createLinearGradient(0,y,0,HZ+20);q.addColorStop(0,C.jade);q.addColorStop(1,C.jade+'55');g.fillStyle=q;g.fillRect(x-8,y+4,16,HZ-y+14)}},g=>{g.fillStyle='#14605e';g.fillRect(0,HZ+14,220,H);const R=rng(6);for(let i=0;i<60;i++){const x=R()*220,y=HZ+18+R()*70;g.globalAlpha=.5;line(g,[[x,y],[x+6+R()*12,y]],R()<.6?C.jade:C.neon,.7)}g.globalAlpha=1;scatter(g,[MOSS,DEADSIGN,TYRES],[HZ+22],3,1.3)}],
  glass:[g=>{sky(g,'#6a8ae0','#e0a8e0','#ffe4ec');clouds(g,C.white,5,13);skyline(g,17,HZ+10,[60,120],'#8fa4dc',.8,.25,12);spire(g,148,HZ+14,138);skyline(g,23,HZ+16,[30,80],'#b8ccf0',.95,.3,13)},g=>{built(g,'#c4d2ea','#a4b6d6',C.gold,7,[C.white,'#ffc4e4']);scatter(g,[GLASS1,POT,HOLO,GLASS2,POT],[HZ+22],4,1.35)}],
  data:[g=>{sky(g,'#020d10','#07302a','#0f5a48');const R=rng(7);for(let i=0;i<44;i++){const x=i*5+R()*2,y=R()*110,n=4+R()*12;for(let k=0;k<n;k++){g.globalAlpha=(1-k/n)*.8;g.fillStyle=k?C.jade:C.white;g.fillRect(x,y-k*5,R()<.5?1:2.2,3)}}g.globalAlpha=1;for(let x=-4;x<220;x+=24){ink(rr(g,x,HZ-58,22,78,1),'#0d2a2c',1);for(let y=HZ-53;y<HZ+14;y+=6)for(let k=0;k<5;k++)if(R()<.8)fill(rr(g,x+3+k*3.4,y,2,2.2,.4),[C.jade,C.acid,C.squadHi,C.foe][R()*4|0])}},g=>{built(g,'#0f3038','#1f6a60',C.acid,8,[C.jade,C.acid]);scatter(g,[NODE,RACK,NODE],[HZ+22],4,1.3)}],
  rail:[g=>{sky(g,'#1c1650','#8a48b8','#ffa0b8');stars(g);clouds(g,'#e8b0e0',6,17);skyline(g,29,HZ+20,[8,36],'#3a2a70',1,.6,9);spire(g,128,HZ+24,158)},g=>{built(g,'#525a88','#3e4672',C.neon,9);const pyl=copyOf(RPYL);for(let x=8;x<220;x+=48)g.drawImage(pyl,x,HZ-22,20,40);for(const y of[HZ+30,HZ+50]){g.globalAlpha=.3;line(g,[[0,y],[220,y]],C.squadHi,5);g.globalAlpha=1;line(g,[[0,y],[220,y]],C.squadHi,1.4)}}],
  tower:[g=>{const q=g.createLinearGradient(0,0,0,HZ+20);q.addColorStop(0,'#0c0814');q.addColorStop(1,'#4a1830');g.fillStyle=q;g.fillRect(0,0,220,H);ink(rr(g,66,30,88,120,[44,44,0,0]),C.ink,2);g.save();rr(g,70,34,80,114,[40,40,0,0]).clip();const s=g.createLinearGradient(0,34,0,150);s.addColorStop(0,'#2a1048');s.addColorStop(1,'#e0507a');g.fillStyle=s;g.fillRect(70,34,80,120);skyline(g,31,150,[14,50],'#241040',1,.6,7);g.restore();for(const x of[110])line(g,[[x,32],[x,150]],C.ink,2);line(g,[[68,92],[152,92]],C.ink,2);for(const x of[44,176]){ink(rr(g,x-6,0,12,HZ+16,0),C.ink,1);tube(g,[[x,10],[x,HZ+8]],C.foe,1.4)}},g=>{built(g,'#241828','#3c2840',C.gold,10);fill(poly(g,[[86,HZ+16],[134,HZ+16],[200,H],[20,H]]),'#7a1e38');scatter(g,[FLAG],[HZ+20],9,1.4);for(const x of[34,166])g.drawImage(STATUE,x,HZ-24,26,44)}],
  dawn:[g=>{sky(g,'#5a7ae0','#ffb0a8','#fff0c0');glow(g,110,HZ-20,80,'#fff6d0',1);fill(ov(g,110,HZ-14,22),'#fffbe8');clouds(g,'#ffe4e8',7,19);skyline(g,29,HZ+20,[16,56],'#7a6ab8',1,.35,10)},g=>{built(g,'#6a6f9c','#575c88',C.gold,11);ink(rr(g,-4,HZ+8,228,8,0),'#8388b4',1)}]};
const LAYERS=new Map();
function place(k){let l=LAYERS.get(k);if(!l){if(LAYERS.size>2)LAYERS.delete(LAYERS.keys().next().value);LAYERS.set(k,l=PLACES[k].map(f=>art(220,H,f,4)))}return l}
const TINTS={night:['multiply','#7c8ad6'],dusk:['multiply','#ffb08a'],red:['multiply','#d8607a']};

/* ---------- script ---------- */
const SCENES={
1:{w:'Wren',t:'Red helmets turn people into soldiers. They took my brother Rook, and I’m getting him back.',a:[['mill',126,186,1],['red',70,188,1,{n:10,cols:5,walk:1,from:44,mv:9}],['Wren',84,212,2.4,{mood:'angry'}]]},
2:{w:'Pip',t:'Knock a helmet off and the person wakes up. Then they join us!',a:[['folk',84,190,1.3,{n:6,cols:6,act:'cheer'}],['helm',120,210,1.1,{roll:1}],['Pip',64,212,2.3,{mood:'happy'}]]},
3:{w:'Odd',t:'See that red cable? They all run to the city. So that’s where we’re going.',a:[['blue',122,186,1.2,{n:6,cols:3}],['cable',80,196,1],['Odd',58,211,2.2]]},
4:{w:'Pip',t:'Anyone who won’t wear a helmet gets locked in a box. So break every box!',a:[['blue',34,192,1.2,{n:4,cols:2}],['chest',112,202,1.7],['Pip',52,212,2.2,{mood:'angry'}]]},
5:{w:'Wren',fx:'snow',t:'That armour was empty! The real Warlord must still be in the city.',a:[['warlord',112,208,1.5,{lv:2,act:'sleep'}],['Wren',54,212,2.3,{mood:'wow'}]]},
6:{bg:'snow',tint:'night',fx:'snow',t:'The Yeti was never a monster. He lights the way for lost people.',a:[['yeti',60,204,2,{calm:1}],['lantern',104,208,1.5,{at:.5}],['Pip',130,211,1.7,{mood:'happy',flip:1}]]},
7:{bg:'volcano',w:'Pip',fx:'shake embers',t:'The Golem was only holding the volcano shut. RUN!',a:[['golem',46,192,1.5,{calm:1}],['blue',96,200,1.2,{n:8,cols:4,from:40,mv:5}],['Pip',112,212,2,{mood:'wow',act:'run',from:60,mv:4}]]},
8:{bg:'desert',tint:'night',t:'The Sand Worm gave everyone a ride. Nobody’s feet touched the sand.',a:[['worm',94,211,1.9,{calm:1,from:20,mv:8}],['all',94,146,1.4,{n:10,cols:5,from:20,mv:8,act:'cheer'}]]},
9:{w:'Wren',fx:'zoom',t:'There it is. A million lights, and nobody at the windows.',a:[['back',84,196,1.6,{n:12,cols:6}],['Wren',116,213,2,{mood:'sad',flip:1}]]},
10:{w:'Odd',t:'Every night they ship new helmets out from here. Not tonight!',a:[['blue',118,190,1.3,{n:6,cols:3,act:'cheer'}],['Odd',56,212,2.3,{mood:'angry'}]]},
11:{w:'Odd',t:'I made the very first helmet. It was meant to keep people safe.',a:[['belt',80,186,1],['Odd',80,213,2.3,{mood:'sad'}]]},
12:{w:'Pip',t:'No more helmets, ever! Now… how do we get over that?',a:[['blue',122,196,1.3,{n:8,cols:4}],['Pip',60,212,2.3,{mood:'wow'}]]},
13:{w:'Pip',fx:'rain',t:'We’re in! But why is nobody buying anything?',a:[['city',116,190,1.1,{n:8,cols:4,walk:1,from:150,mv:9}],['Wren',112,212,1.9],['Pip',56,212,2.2,{mood:'wow'}]]},
14:{w:'Wren',t:'The streets are full of red. So we’ll take the roofs.',a:[['blue',46,194,1.3,{n:8,cols:4}],['Wren',98,212,2.4]]},
15:{bg:'roofs',w:'The Warlord',tint:'red',fx:'shake',t:'GO HOME, LITTLE SISTER. YOU ARE OUTNUMBERED.',a:[['screen',84,180,1.35],['Wren',50,214,1.7,{mood:'wow'}],['Pip',116,214,1.5,{mood:'wow',flip:1}]]},
16:{bg:'subway',w:'Wren',t:'Only Rook calls me that. The Warlord is my brother.',a:[['Pip',120,208,1.7,{mood:'wow',flip:1}],['Wren',66,212,2.4,{mood:'sad'}]]},
17:{w:'Odd',t:'It isn’t Rook giving the orders. It’s the Crown on his head.',a:[['Rook',108,206,1.7,{mood:'shut'}],['crown',108,172,1.1],['Odd',46,212,2.1,{mood:'angry'}]]},
18:{w:'Pip',t:'The Crown only knows people by number. So I’m writing down every name.',a:[['book',112,208,1.6,{write:1}],['Pip',56,212,2.3,{mood:'happy'}]]},
19:{t:'We put the names on every screen. All over the city, helmets came off.',a:[['names',80,160,1,{list:['Ivy','Old Bert','Suri','Tam','Joss','Hale','Noor']}],['mech',126,196,1.2,{calm:1}],['folk',70,212,1.5,{n:15,cols:5,act:'cheer'}]]},
20:{w:'Wren',fx:'embers',t:'The Crown won’t let go of him. But look who came to help us!',a:[['worm',30,194,1.1,{calm:1,from:-20}],['yeti',64,190,1.1,{calm:1,from:-10}],['golem',102,190,1.1,{calm:1,from:170}],['mech',136,194,1,{calm:1,from:190}],['Pip',118,213,1.6,{mood:'happy'}],['Odd',44,213,1.6],['Wren',80,214,2.2,{mood:'angry'}]]},
end:{bg:'dawn',w:'Rook',fx:'flash',t:'Wren? …Is it time to go home?',a:[['all',80,186,1.2,{n:20,cols:10,act:'cheer',at:1.6}],['Rook',54,212,2.2,{mood:'sad'}],['crown',54,176,1.3,{break:1}],['Wren',106,212,2.2,{mood:'happy',flip:1}]]}};

/* ---------- player ---------- */
let SC=null;
const VOICE={Wren:330,Pip:520,Odd:200,Rook:220,'The Warlord':90},CPS=55; // letters a second
// clear: the stage that was just won, shown above the scene with the score and the road so far
function playScene(id,label,done,clear){
  const s=SCENES[id];if(!s){done();return}if(wide)setView(0);
  const i=id==='end'?THEMES.length-1:id-1;st='scene';SC={s,bg:s.bg||THEMES[i].k,tr:id==='end'?0:THEMES[i].tr,done,clear,t0:T,n:-1,blip:0,on:el('span'),off:el('span',{class:'off',text:s.t}),say:s.t.length/CPS};
  if(s.fx&&s.fx.includes('flash'))flash=.3;if(s.fx&&s.fx.includes('shake')&&AC)slamSound(1);
  const go=el('button',{class:'go',text:label,on:endScene});
  showUI(el('div',{class:'cap'},[s.w?el('b',{class:'who w'+Object.keys(VOICE).indexOf(s.w),text:s.w}):null,el('p',{},[SC.on,SC.off]),go]),true);ui.className='scene';go.focus({preventScroll:true})}
function endScene(){if(!SC)return;const d=SC.done;SC=null;hideUI();d()}
// a tap on the picture also moves on, unless the last drag of the stage has only just ended
function tapScene(){if(SC&&T-SC.t0>.7)endScene()}
function drawScene(){
  if(!SC)return;const sh=SC.s,t=T-SC.t0,p=1-Math.exp(-t*.22),n=Math.min(sh.t.length,Math.floor(t*CPS));
  if(n!==SC.n){SC.n=n;SC.on.textContent=sh.t.slice(0,n);SC.off.textContent=sh.t.slice(n)}
  if(n<sh.t.length&&n-SC.blip>=4){SC.blip=n;if(/[a-z0-9]/i.test(sh.t[n]))beep((VOICE[sh.w]||290)*(1+Math.random()*.12),.035,'triangle',.018)}
  const fx=sh.fx||'',[far,near]=place(SC.bg),z=fx.includes('zoom')?1.02+p*.16:1.02+p*.05,pan=(p-.5)*14;
  ctx.save();if(fx.includes('shake')&&t<1.6&&!LOFI){const k=2.2*Math.max(.2,1-t*.6);ctx.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}
  ctx.translate(80,174);ctx.scale(z,z);ctx.translate(-80,-180); // the scene sits a little high, clear of the words
  put(far,-30+pan*.4,0);put(near,-30+pan,0);
  for(const a of sh.a)actor(a,t,{w:sh.w,say:SC.say});
  if(fx.includes('snow'))for(let i=0;i<46;i++){const x=(i*37.7+Math.sin(t+i)*9+t*9)%180-10,y=(i*53.3+t*(26+i%5*9))%300-10;dot(x,y,.6+i%3*.5,C.white)}
  if(fx.includes('rain')){ctx.beginPath();for(let i=0;i<50;i++){const y=(t*(240+hash(i)*100)+hash(i+9)*400)%310-10,x=hash(i+4)*170-y*.08+8;ctx.moveTo(x,y);ctx.lineTo(x-1,y+9)}ctx.globalAlpha=.35;ctx.lineWidth=.5;ctx.strokeStyle='#cfeaff';ctx.stroke();ctx.globalAlpha=1}
  if(fx.includes('embers'))for(let i=0;i<30;i++){const x=(i*41.3+Math.sin(t*1.6+i)*8)%170,y=300-(i*47+t*(24+i%4*10))%310;ctx.globalAlpha=.5+.5*Math.sin(t*6+i);dot(x,y,.6+i%3*.4,i%2?C.hot:C.gold)}ctx.globalAlpha=1;
  ctx.restore();
  const tn=TINTS[sh.tint];if(tn){ctx.globalCompositeOperation=tn[0];ctx.fillStyle=tn[1];ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
  // light that the tint should not dim
  if(tn)for(const[k,x,y,s=1,o={}]of sh.a)if(k==='lantern'&&t>(o.at||0)){ctx.globalCompositeOperation='lighter';glow(ctx,x,y-10*s,36*s,C.hot,.3+.04*Math.sin(t*8));ctx.globalCompositeOperation='source-over'}
  const q=ctx.createLinearGradient(0,198,0,H);q.addColorStop(0,C.ink+'00');q.addColorStop(.26,C.ink);ctx.fillStyle=q;ctx.fillRect(0,198,W,H);
  if(SC.clear)drawCleared(SC.clear,t);
  const fade=Math.max(1-t*3.4,0);if(fade){ctx.globalAlpha=fade;ctx.fillStyle=C.ink;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  if(flash>0){ctx.globalAlpha=LOFI?Math.min(.15,flash):Math.min(.8,flash*3);ctx.fillStyle=C.white;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
}
const AREA_C=[C.good,C.gold,C.hot,C.neon];
function drawCleared(L,t){
  const q=ctx.createLinearGradient(0,0,0,58);q.addColorStop(0,C.ink+'ee');q.addColorStop(.7,C.ink+'99');q.addColorStop(1,C.ink+'00');ctx.fillStyle=q;ctx.fillRect(0,0,W,58);
  const k=1+.35*Math.max(0,1-t*4);say('Stage '+L+' of '+LAST+' clear!',80,13,13*k,C.gold,'center',{ol:C.ink});say('Score '+num(score),80,26,8,C.white,'center',{body:1});
  let x=7;for(let i=0;i<LAST;i++){const on=i<L,nx=i===L,w=6.2,pop=i===L-1?Math.sin(Math.min(1,t*3)*Math.PI)*2:0;pill(x-.7,34.3-pop,w+1.4,6.4,C.ink,2);pill(x,35-pop,w,5,on||nx&&T*3&1?AREA_C[THEMES[i].a]:C.coal,1.4);x+=w+(THEMES[i+1]&&THEMES[i+1].a!==THEMES[i].a?3:1)}}
