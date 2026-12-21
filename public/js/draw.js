/* ---------- draw ---------- */
const pill=(x,y,w,h,c,r=h/2)=>fill(rr(ctx,x,y,w,h,r),c);
const FRONT=[...OFF.keys()].sort((a,b)=>OFF[a][1]-OFF[b][1]); // back row first
function squad(q,cy=PY){
  const cx=q.x,n=q.count,A=teamArt(q.team);
  const m=Math.min(n,MAXS),fr=Math.floor(T*8),rad=radOf(n),sc=1+.35*clamp(1-(T-q.hitT)/.25,0,1),cheer=st==='win',gun=q.gunT>0;
  ctx.globalAlpha=.3;fill(ov(ctx,cx,cy,rad+5,rad*.56+4),C.ink);
  if(gun){ctx.globalAlpha=.16+.08*Math.sin(T*20);fill(ov(ctx,cx,cy,rad+12,rad*.56+9),C.hot)}ctx.globalAlpha=1;
  const S=cheer?A.face:gun?A.gun:A.back,fs=gun?7:5;
  for(const i of FRONT){if(i>=m)continue;const o=OFF[i],r=st==='play'&&T-q.recT[i]<.045,x=cx+o[0]*sc,y=cy+o[1]*sc+(r?.8:0)-(cheer?Math.abs(Math.sin(T*9+i*1.7))*5:0);
    put(S[(i+fr)&1],x-6,y-13);
    if(r)put(FLASH[(i+fr)&1],x+3.4-fs/2,y-12-fs*.6,fs,fs)}
  if(!party)tag(q,cx)}
// a squad's name, with a robot in front if the computer is playing it
const isAuto=q=>q.bot||q.auto,nameW=(q,size)=>textW(q.name,size,1)+(isAuto(q)?size*1.5:0);
function sayName(q,x,y,size,c){const r=isAuto(q)?size*1.5:0;if(r)put(ROBOT,x-nameW(q,size)/2,y-size*.72,size*1.25,size*1.25);say(q.name,x+r/2,y,size,c,'center',{body:1,ol:C.ink,lw:2})}
// how many are in it. In a party, its name too
const tagW=q=>Math.max(textW(num(q.count),10)+12,party?nameW(q,6.4)+3:0);
function tag(q,cx){const[c1,c2,c3]=TEAM_C[q.team],s=num(q.count),w=textW(s,10)+12,ly=PY+radOf(q.count)*.56+4,lit=T-q.lastPick<.12;
  pill(cx-w/2-.9,ly-.9,w+1.8,13.8,C.ink,4);pill(cx-w/2,ly,w,12,lit?c1:c2,3.2);pill(cx-w/2+1,ly+.7,w-2,1.2,c3);say(s,cx,ly+6.8,10,C.white,'center');
  if(party){sayName(q,cx,ly+17.4,6.4,c3);if(q===me)fill(poly(ctx,[[cx-3.4,ly+22],[cx+3.4,ly+22],[cx,ly+25.4]]),c3)}}
// squads that share a lane have their tags moved apart, so each can be read
function tags(){const a=alive.map(q=>({q,x:q.x,w:tagW(q)+2})).sort((a,b)=>a.x-b.x||a.q.team-b.q.team);
  for(let k=0;k<6;k++)for(let i=1;i<a.length;i++){const l=a[i-1],r=a[i],d=(l.w+r.w)/2-(r.x-l.x);if(d>0){l.x-=d/2;r.x+=d/2}}
  const l=a[0],r=a[a.length-1];if(l){const d=Math.max(0,l.w/2+2-l.x)-Math.max(0,r.x+r.w/2+2-RW);for(const t of a)t.x+=d}
  for(const t of a)tag(t.q,t.x)}
// a squad that is down: its flag, and how close a friend is to getting it back up
function downed(q){const x=q.x,y=PY,[c1,,c3]=TEAM_C[q.team],a=Math.sin(T*5+q.team)*1.6;
  ctx.globalAlpha=.3;fill(ov(ctx,x,y,16,7),C.ink);ctx.globalAlpha=.5+.3*Math.sin(T*5);ctx.lineWidth=1.2;ctx.strokeStyle=c3;ov(ctx,x,y,16,7).stroke();ctx.globalAlpha=1;
  if(q.help>0){ctx.beginPath();ctx.ellipse(x,y,16,7,0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,q.help/REVIVE_T));ctx.lineWidth=3;ctx.strokeStyle=C.goodHi;ctx.stroke()}
  put(teamArt(q.team).helm,x-9,y-4);line(ctx,[[x,y],[x,y-27]],C.ink,2.6);line(ctx,[[x,y],[x,y-27]],C.steel,1);ink(poly(ctx,[[x+.6,y-27],[x+16,y-23+a],[x+.6,y-16]]),c1,1.1);
  if(q===me)say('You’re down',x,y-41,6.8,c3,'center',{body:1,ol:C.ink,lw:2});else sayName(q,x,y-41,6.8,c3);say(q.help>0?'Hold on...':'Stand here to help',x,y-33,5.4,C.white,'center',{body:1,ol:C.ink,lw:1.8})}
function hpTag(s,x,y){const w=textW(s,8)+7;pill(x-w/2-.8,y-.8,w+1.6,10.8,C.ink,3);pill(x-w/2,y,w,9.2,C.foeHat,2.4);say(s,x,y+5,8,C.white,'center')}
function bar(x,y,w,h,p,c,bg=C.coal){pill(x,y,w,h,bg);if(p>0)pill(x,y,Math.max(h,w*p),h,c)}
/* ---------- brutes and bosses: drawn from moving parts (see rigOf in sprites.js) ----------
   e.wp is how far through its stride it is, and grows with the ground it covers, so feet land where they should. e.wk is how much it is walking, 0 to 1.
   Angles: an arm hanging straight down is 0, and lifting the weapon arm out and up is negative. A weapon pointing straight up is 0. */
const ARM_UP=-2.75,ARM_HIT=-5.35,AXE_REST=.3,AXE_UP=.62,AXE_HIT=-2.85,mix=(a,b,p)=>a+(b-a)*p,smooth=p=>p*p*(3-2*p);
const overshoot=p=>1+2.4*(p-1)**3+1.4*(p-1)**2; // shoots a little past the top, then settles
// up: how far the weapon is raised. s: how far through the blow. rec: how far it has recovered. lean: -1 back to 1 forward
function swing(e){
  if(e.m==='wind'){const up=overshoot(ease(e.wd-e.mt,0,Math.min(.45,e.wd*.6))),s=ease(SWING-e.mt,0,SWING)**1.9;return{up,s,rec:0,lean:s?-1+2*s:-up}}
  if(e.m==='hit'){const rec=smooth(ease(HIT-e.mt,HIT*.4,HIT));return{up:1,s:1,rec,lean:1-rec}}
  return{up:0,s:0,rec:0,lean:0}}
// x,y: between the feet. w: width. calm: one that has been freed. bare: no weapon. glare: 0 to 1, washed with light
function drawRig(e,x,y,w,{calm,bare,glare=0}={}){
  const B=e.k!=='b',type=B?e.type:e.c||0,D=B?BOSSES[type]:BRUTE_RIG,R=rigOf(type,e.lv||0,calm),SW=B?18:24,SH=B?18:26,cx=SW/2,foot=B?18:25,u=w/SW,arm=bare||calm?null:B?D.arm:e.c?NEONAXE:AXE;
  const ph=e.wp||0,wk=e.wk||0,st=Math.sin(ph)*wk,S=swing(e),lean=S.lean,k=SW/18,mv=D.mv,hurt=e.reel>0?Math.min(1,e.reel*3):e.dying?1:0,limp=e.lv>1?.5:0,t=T+(x|0)*.01;
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);
  let bob=Math.abs(st)*.75*k,tilt=st*(.055+limp*.06),sway=-st*.5*k,sx=1+lean*.05,sy=1+lean*.03+Math.sin(t*3.2)*.012*(1-wk);
  if(lean<0)bob+=lean*.9*k;else bob-=lean*1.1*k; // crouches back into the wind-up, then drops into the blow
  if(arm)tilt+=lean<0?-lean*.1:-lean*.14;if(hurt)tilt-=.13*hurt;
  if(mv==='tread'||mv==='roll'){bob=Math.abs(Math.sin(t*31))*.22*(wk+.3);tilt=Math.sin(t*(mv==='roll'?9:23))*.02*(wk+.3);sway=0}
  if(mv==='fly'){const d=Math.max(0,lean);bob=2.6+Math.sin(t*3)*.8-lean*(lean<0?2.2:2.4);tilt=Math.sin(t*1.9)*.07+st*.05+d*.1;sway=Math.sin(t*1.6)*.8}
  if(mv==='coil'){bob=Math.abs(st)*.5-Math.max(0,lean)*1.2;tilt=st*.05}
  const P=(n,c=R[n])=>c&&ctx.drawImage(c,-cx,-foot,SW,SH),at=(px,py,fn)=>{ctx.save();ctx.translate(px-cx,py-foot);fn();ctx.translate(cx-px,foot-py);return ctx},all=()=>{
    // legs: the lifted foot comes up and swings forward, so it looks a touch bigger
    for(const i of[0,1]){const q=i?-st:st,up=Math.max(0,q),fwd=i&&lean>0?lean*1.3*k:0;if(!R['leg'+i])continue;
      if(mv==='tread'){P('leg'+i);continue}const px=cx+(i?3:-3)*k;at(px,foot,()=>{ctx.translate((i?1:-1)*(Math.abs(lean)*.5+up*.25)*k,fwd-up*2.6*k);ctx.rotate((i?-1:1)*up*.16);ctx.scale(1+up*.1,1+up*.04)});P('leg'+i);ctx.restore()}
    if(mv==='tread')for(const x0 of[1.2,12.8]){ctx.save();ctx.beginPath();ctx.rect(x0+.3-cx,8-foot,3.4,9);ctx.clip();for(let n=0;n<8;n++){const q=8+((n*1.5+ph*1.4)%12+12)%12-1.5;line(ctx,[[x0+.4-cx,q-foot],[x0+3.6-cx,q-foot]],C.ink,.55)}ctx.restore()}
    for(let i=0;i<5;i++)if(R['seg'+i]){ctx.save();ctx.translate(Math.sin(ph*1.2-(i-5)*-1.1+t*1.5)*(.35+wk*.9)*(type==='worm'?1.1:.8),Math.max(0,lean)*.2*(5-i));P('seg'+i);ctx.restore()}
    ctx.save();ctx.translate(sway,-bob);ctx.rotate(tilt);ctx.scale(sx,sy);
    const free=i=>{let a=i?-st*.34:-st*.34;a+=(i?-1:1)*(Math.sin(t*2.1+i)*.03+.04);if(hurt)a+=(i?-1:1)*(.9+Math.sin(t*26+i)*.35)*hurt;return a}; // arms swing against the legs
    const sh=D.sh||[14.6,9.4],hd=D.hd||[15.3,13.7],claws=!arm&&R.armR;
    const limb=i=>{if(!R[i?'armR':'armL'])return;const X=i?sh[0]:SW-sh[0];let a=free(i);
      if(claws&&!calm&&!bare)a-=(i?1:-1)*(lean<0?lean*.6:lean*.9);else if(!i)a+=lean<0?-lean*.75:-lean*.45; // claws open out and snap in; a free arm goes out for balance
      at(X,sh[1],()=>ctx.rotate(a));P(i?'armR':'armL');ctx.restore()};
    const busy=arm&&S.up>0;
    limb(0);if(!busy&&!arm)limb(1);
    P('body');
    const head=()=>{const hy=8*k,hl=arm?lean*.35*k:lean<0?lean*1.5:lean*3.4,hs=arm?1+Math.max(0,lean)*.04:1+(lean<0?lean*.04:lean*.24);
      if(R.head){at(cx,hy,()=>{ctx.translate(-sway*.4,hl-Math.abs(Math.cos(ph))*.3*wk*k);ctx.rotate(-tilt*.6+(hurt?-.16*hurt:0)+(limp?Math.sin(t*2.2)*.05:0));ctx.scale(hs,hs)});P('head');if(R.mouth&&D.mo)jaw();ctx.restore()}else if(R.mouth)jaw()};
    const jaw=()=>{const op=calm?0:hurt?.5:lean<0?-lean*.75:lean>0?lean>.85?-.25:.5*(1-lean):.1+.1*Math.sin(t*4);at(D.mo[0],D.mo[1],()=>ctx.scale(1+Math.max(0,op)*.08,1+op));P('mouth');ctx.restore()};
    const weapon=()=>{ // the arm turns at the shoulder and the weapon at the hand
      const base=-Math.atan2(hd[0]-sh[0],hd[1]-sh[1]),len=Math.hypot(hd[0]-sh[0],hd[1]-sh[1]),L=17.5*k,shake=S.up>.9&&!S.s?Math.sin(t*55)*.03:0;
      const pose=s=>{let a=mix(base,ARM_UP,S.up),b=mix(AXE_REST,AXE_UP,S.up);a=mix(a,ARM_HIT,s);b=mix(b,AXE_HIT,s);if(S.rec){a=mix(ARM_HIT+Math.PI*2,base,S.rec);b=mix(AXE_HIT,AXE_REST,S.rec)}
        if(!S.up){a+=free(1);b+=st*.16+Math.sin(t*2.1)*.03}return[a+shake,b+shake,sh[0]-Math.sin(a+shake)*len,sh[1]+Math.cos(a+shake)*len]};
      const[a,b,hx,hy]=pose(S.s),big=1+Math.max(0,S.s-S.rec)*.14;
      if(S.s>.04&&S.rec<.05&&(e.m==='wind'||e.mt>HIT-.1)){ // the streak the blade leaves
        const n=9,out=[],inn=[];for(let i=0;i<=n;i++){const[,q,X,Y]=pose(Math.max(0,S.s-i*.085)),r0=L*.5*big,r1=L*.86*big;out.push([X-cx+Math.sin(q)*r1,Y-foot-Math.cos(q)*r1]);inn.push([X-cx+Math.sin(q)*r0,Y-foot-Math.cos(q)*r0])}
        for(let i=0;i<n;i++){const g0=ctx.globalAlpha;ctx.globalAlpha=g0*.75*(1-i/n);fill(poly(ctx,[out[i],out[i+1],inn[i+1],inn[i]]),i<3?C.white:D.crack||C.gold);ctx.globalAlpha=g0}}
      ctx.save();ctx.translate(hx-cx,hy-foot);ctx.rotate(b);ctx.drawImage(arm,-11*L*big/34,-27*L*big/34,22*L*big/34,L*big);ctx.restore();
      at(sh[0],sh[1],()=>ctx.rotate(a-base));P('armR');ctx.restore()};
    if(arm&&!busy)weapon();head();if(busy)weapon();
    if(R.rotor)for(const X of[3,15])for(const Y of[3.6,10]){const q=Math.abs(Math.sin(t*38+X+Y));ctx.globalAlpha*=.45;fill(ov(ctx,X-cx,Y-foot,3,1),C.squadHi);ctx.globalAlpha/=.45;line(ctx,[[X-3*q-cx,Y-foot],[X+3*q-cx,Y-foot]],C.white,.4)}
    ctx.restore()};
  all();if(glare>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=glare;all();ctx.globalCompositeOperation='source-over'}
  ctx.restore()}
function drawEnemy(e){
  const y=e.y,x=e.x,fl=e.hf>0;
  if(e.k==='g'){const ph=T*10+x,f=Math.floor(ph)&1;put((fl?W_RED:RED)[e.c][f],x-6,y-13-Math.abs(Math.sin(ph*1.57))*.9)}
  else if(e.k==='b'){ctx.globalAlpha=.28;fill(ov(ctx,x,y-1,9,2.4),C.ink);ctx.globalAlpha=1;drawRig(e,x,y+swing(e).lean*3,24,{glare:fl?.5:0});hpTag(num(Math.ceil(e.hp)),x-3,y-39)}
  else{const s=e.s,w=18*s,L=swing(e).lean,fly=BOSSES[e.type].mv==='fly',ly=y+(BOSSES[e.type].arm?L*s*2:L<0?L*s*3:L*s*6.4); // those without a weapon throw themselves at the squad
    ctx.globalAlpha=fly?.2:.32;fill(ov(ctx,x,y-.5,w*(fly?.34:.46),s*2),C.ink);ctx.globalAlpha=1;
    if(e.dying){const p=1-e.dying/1.2;ctx.save();ctx.translate(x+(Math.random()-.5)*3,y);ctx.rotate(Math.sin(T*30)*.04+p*p*.5*(x<80?-1:1));ctx.scale(1+p*.06,1-p*p*.3);drawRig(e,0,0,w,{glare:.35+.35*Math.sin(T*40)});ctx.restore();return}
    drawRig(e,x+(e.reel>0?Math.sin(e.reel*60)*3:0),ly,w,{glare:e.m==='wind'?.14+.12*Math.sin(T*40):fl?.2:0});
    if(!e.m){pill(x-w/2-4.8,y-w-9.8,w+9.6,5.6,C.ink);bar(x-w/2-4,y-w-9,w+8,4,e.hp/e.mh,C.foe);hpTag(num(Math.ceil(e.hp)),x,y-w-22)}}
}

/* ---------- the fallen ----------
   pose() turns an animation number and a time into where the body is: dx/dy along the road, h above it, turn, stretch.
   Every animation ends lying on its side. They play faster than they are written, and the enemy darken and start to fade straight after the hit, so the living stand out. Change DEATHS in game.js when adding one. */
const ease=(t,a,b)=>clamp((t-a)/(b-a),0,1),drop=p=>p*p,QT=Math.PI/2;
const thud=(t,at)=>t<at?0:Math.abs(Math.sin((t-at)*18))*2.2*Math.max(0,1-(t-at)*5); // a small bounce on landing
function poseGrunt(a,t,d,r){
  const o={dx:0,dy:0,h:0,rot:0,sx:1,sy:1};
  if(a===0){const p=drop(ease(t,.04,.36));o.rot=d*QT*p;o.h=thud(t,.36)}                                                  // keels over
  else if(a===1){const p=ease(t,0,.5);o.h=Math.sin(p*Math.PI)*(15+r*9)+thud(t,.5);o.dy=-p*(13+r*9);o.dx=d*p*7;o.rot=d*(QT+Math.PI*2)*p} // thrown back, head over heels
  else if(a===2){const s=ease(t,0,.42),p=drop(ease(t,.36,.62));o.sx=p?1:Math.cos(s*Math.PI*5);o.dx=d*s*5;o.rot=d*QT*p;o.h=thud(t,.62)}   // spun round by the hit
  else if(a===3){const k=ease(t,.02,.14),p=drop(ease(t,.42,.68));o.sy=1-k*.3*(1-p);o.dx=Math.sin(t*26)*.5*k*(1-p);o.rot=d*QT*p;o.h=thud(t,.68)} // drops to the knees first
  else if(a===4){const s=ease(t,0,.55),p=drop(ease(t,.5,.78));o.dx=Math.sin(s*Math.PI*3)*3.4*d;o.dy=-s*9;o.rot=Math.sin(s*Math.PI*3)*.3*d*(1-p)+d*QT*p;o.h=thud(t,.78)} // staggers backwards
  else if(a===5){const p=drop(ease(t,.05,.34));o.dy=-p*5;o.rot=-d*QT*p;o.h=Math.sin(ease(t,0,.34)*Math.PI)*4+thud(t,.34);o.hat=1}         // knocked out of the helmet
  else{const j=t<.3?1:0,p=ease(t,.3,.62);o.dx=j?(Math.random()-.5)*3:d*p*9;o.rot=j?(Math.random()-.5)*.5:d*QT*3*p;o.h=Math.sin(p*Math.PI)*9+thud(t,.62);o.dy=-p*8;o.lit=j&&t*30&1} // riddled, then flung aside
  return o}
function poseBrute(a,t,d){
  const o={dx:0,dy:0,h:0,rot:0,sx:1,sy:1};
  if(a===0){const s=ease(t,0,.4),p=drop(ease(t,.35,.8));o.rot=Math.sin(s*Math.PI*2)*.12+d*QT*p;o.h=thud(t,.8)*1.4}                     // sways, then topples like a tree
  else if(a===1){const k=ease(t,.05,.2),p=drop(ease(t,.6,1));o.sy=1-k*.28*(1-p);o.sx=1+k*.08*(1-p);o.rot=d*QT*p;o.h=thud(t,1)*1.4}      // to the knees, a pause, then over
  else{const p=ease(t,0,.7);o.h=Math.sin(p*Math.PI)*26+thud(t,.7)*1.6;o.dy=-p*16;o.dx=d*p*14;o.rot=d*(QT+Math.PI*2)*p}                  // blown clean off its feet
  return o}
function drawFallen(f){
  const b=f.k==='b',blue=f.k==='s',a=f.g&&f.r<.4?6:f.a,t=f.t*(b?2:2.4),dark=f.t>.07,o=b?poseBrute(f.a,t,f.d):poseGrunt(a,t,f.d,f.r),x=f.x+o.dx,y=f.y+o.dy,c=f.c||0;
  const fade=clamp((f.life-f.t)/(f.life*.75),0,1),flat=Math.abs(Math.sin(o.rot)),R=b?12:6;
  ctx.globalAlpha=.26*fade;fill(ov(ctx,x+Math.sin(o.rot)*R,y-.6,R*(.55+flat*.5),R*.24),C.ink);ctx.globalAlpha=fade;
  ctx.save();ctx.translate(x,y-o.h-flat*(b?4.5:2.2));ctx.rotate(o.rot);ctx.scale(o.sx,o.sy);
  if(b)put(f.t<.06?litOf(BRUTE_KO[c]):(dark?BRUTE_DEAD:BRUTE_KO)[c],-12,-25);else put(blue?teamArt(f.team||0).ko:(f.t<.05||o.lit&&!dark?W_KO:dark?D_KO:RED_KO)[c],-6,-13);ctx.restore();
  if(o.hat){const p=ease(t,0,.75);ctx.save();ctx.translate(x-f.d*p*12,y-9+p*8-Math.sin(p*Math.PI)*19);ctx.rotate(-f.d*p*9.4);put(blue?teamArt(f.team||0).helm:(dark?D_HELM:RED_HELM)[c],-4.5,-3);ctx.restore()}
  ctx.globalAlpha=1;
}

function banner(x,y,s,open){
  const w=Math.max(20,textW(s,11)+10),h=16;
  fill(rr(ctx,x-w/2-1,y-h-1,w+2,h+2,3.6),C.ink);fill(rr(ctx,x-w/2,y-h,w,h,2.8),open?C.gold:C.slate);fill(rr(ctx,x-w/2,y-h/2+1,w,h/2-1,[0,0,2.8,2.8]),open?C.hot:C.coal);
  fill(rr(ctx,x-w/2+1.2,y-h+.9,w-2.4,1.4,.7),open?C.white:C.steel);
  say(s,x,y-h/2+.6,11,open?C.white:C.steel,'center',{ol:C.ink,lw:2});
  if(open&&Math.random()<.15)parts.push({x:x-w/2+Math.random()*w,y:y-h,vx:0,vy:-15,l:.4,c:C.white,z:1});
}
function drawVault(r){
  const{x,y}=r;
  for(let k=r.items.length-1;k>=0;k--){const it=r.items[k];if(!it.done)banner(x,y-it.dy,(it.op==='x'?'×':'+')+it.v,r.open)}
  if(!r.open)drawChest(r);
}
/* a lockbox. The more it is shot, the more it dents, cracks and leaks light, until it bursts */
function drawChest(r){
  const d=1-Math.max(0,r.hp/r.mh),n=r.lv,R=rng(r.seed),j=r.jolt>0?r.jolt*4:0;
  ctx.save();ctx.translate(r.x+(r.hf>0?(Math.random()-.5)*(1+d*1.6):0),r.y);ctx.rotate((n>2?(r.seed%2?.05:-.05):0)+Math.sin(r.jolt*50||0)*.07*j);ctx.scale(1+j*.08,1-j*.1);
  if(n>1){ctx.globalAlpha=.25+d*.45+Math.sin(T*12)*.08;ctx.drawImage(CHESTGLOW,-30,-40,60,56);ctx.globalAlpha=1}
  fill(rr(ctx,-17,-23,34,24,3),C.ink);fill(rr(ctx,-16,-22,32,22,2.2),r.hf>0&&T*30&1?C.white:C.slate);
  for(let i=-12,k=0;i<=12;i+=6,k++){const bend=n>=1+k%3?(R()-.5)*n*1.3:R()*0;ctx.beginPath();ctx.moveTo(i,-21);ctx.quadraticCurveTo(i+bend*2,-11,i+bend*.4,-1);ctx.lineWidth=2.2;ctx.strokeStyle=C.coal;ctx.stroke()}
  const droop=n>2?.09:0;ctx.save();ctx.rotate(droop);fill(rr(ctx,-16,-22,32,2.6,[2.2,2.2,0,0]),C.steel);ctx.restore();fill(rr(ctx,-16,-3,32,3,[0,0,2.2,2.2]),C.steel);
  for(const i of[-14,14])for(const k of[-20.7,-1.5])if(n<2||R()<.6)fill(ov(ctx,i,k,.7),C.ink);
  for(let i=0,m=Math.round(d*16);i<m;i++){const x=-14+R()*28,y=-19+R()*15;fill(ov(ctx,x,y,1.15),C.ink);if(n>1)fill(ov(ctx,x,y,.6),C.gold);else fill(ov(ctx,x-.3,y-.3,.4),C.steel)} // bullet holes
  for(let i=0;i<n*2;i++){let x=-12+R()*24,y=-18+R()*13,a=R()*6.28;const p=[[x,y]];for(let k=0;k<2+n;k++){a+=(R()-.5)*1.6;x=clamp(x+Math.cos(a)*3.2,-15.5,15.5);y=clamp(y+Math.sin(a)*3.2,-21.5,-.5);p.push([x,y])}line(ctx,p,C.ink,1.5);if(n>1)line(ctx,p,C.gold,.5)}
  if(n>3){fill(poly(ctx,[[-17.5,-23.5],[-9,-23.5],[-11,-19],[-14.5,-17.5],[-17.5,-14]]),C.ink);fill(poly(ctx,[[-16,-22],[-11,-22],[-12.4,-19.6],[-16,-17]]),C.gold)} // a corner torn open
  ctx.translate(0,-19);ctx.rotate(n>2?Math.sin(T*9)*.16+.2:n>0&&r.hf>0?(Math.random()-.5)*.14:0);put(LOCK,-9,-10);if(n>1)line(ctx,[[-4,1],[-1,4],[-2.4,6],[1.4,8.6]],C.ink,.9);if(n>3)line(ctx,[[4.6,-.6],[1.4,3],[4,6]],C.ink,.9);
  ctx.restore();hpTag(num(Math.ceil(r.hp)),r.x,r.y+3);
}
const CHESTGLOW=art(60,56,g=>glow(g,30,28,28,C.gold,.9),3);
/* ---------- weather, lights and flying traffic: TH.fx and TH.cars ---------- */
const hash=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)},FLY=art(8,8,g=>glow(g,4,4,4,C.goodHi,1),6);
function drawCars(){if(!TH.cars)return; // down the left side, up the right
  for(let i=0;i<5*TH.cars;i++){const up=i%2,y0=(T*(90+hash(i)*70)+hash(i+5)*900)%(H+90+hash(i+3)*300)-30,y=up?H-y0:y0;if(y<-24||y>H+24)continue;const s=CARS[i%CARS.length],x=(up?145:3)+hash(i+7)*6;
    ctx.globalAlpha=.3;fill(ov(ctx,x+7,y+8,4.6,8),C.ink);ctx.globalAlpha=1;ctx.save();ctx.translate(x+5,y);if(!up)ctx.rotate(Math.PI);put(s,-6.5,-9);ctx.restore()}}
function drawFx(){const f=TH.fx;if(TH.wires)for(let i=0;i<3;i++){const y=((scroll*1.3+i*170)%510)-60;if(y<-20||y>H+30)continue;const a=hash(i+4)*14-7,at=u=>[-2+u*164,y+a*(u-.5)*2+Math.sin(u*Math.PI)*13]; // lights on sagging cables, closer to us than the road
    ctx.beginPath();for(let k=0;k<=12;k++)ctx.lineTo(...at(k/12));ctx.globalAlpha=.6;ctx.lineWidth=.8;ctx.strokeStyle=C.ink;ctx.stroke();for(let k=1;k<12;k++){const[x,q]=at(k/12),c=TH.wires[(k+i)%TH.wires.length],on=hash(k+i*9+Math.floor(T*6))>.05;ctx.globalAlpha=on?.9:.3;dot(x,q+2,1.5,C.ink);dot(x,q+2,1.1,c);if(on){ctx.globalAlpha=.16;dot(x,q+2,4,c)}}ctx.globalAlpha=1}
  if(!f)return;
  if(f==='rain'){ctx.beginPath();for(let i=0;i<54;i++){const v=230+hash(i)*120,y=(T*v+hash(i+40)*400)%(H+30)-20,x=(hash(i+80)*190-y*.12+20)%175;ctx.moveTo(x,y);ctx.lineTo(x-1.1,y+9)}ctx.globalAlpha=.34;ctx.lineWidth=.5;ctx.strokeStyle='#cfeaff';ctx.stroke();
    ctx.beginPath();for(let i=0;i<16;i++){const q=(T*2.2+hash(i))%1,n=Math.floor(T*2.2+hash(i)),x=28+hash(i*7+n)*104,y=30+hash(i*3+n)*240;ctx.moveTo(x+q*3,y);ctx.ellipse(x,y,q*3,q*1.3,0,0,6.283)}ctx.stroke()}
  else if(f==='leaf')for(let i=0;i<14;i++){const y=(T*(14+hash(i)*12)+hash(i+9)*300)%(H+10),x=(hash(i+4)*180+Math.sin(T*1.4+i)*9+T*7)%170-5;ctx.globalAlpha=.8;dot(x,y,.8+.3*Math.sin(T*5+i),i%2?'#f7dc84':C.hot)}
  else if(f==='fireflies')for(let i=0;i<20;i++){const x=hash(i)*W+Math.sin(T*.7+i*2)*9,y=(hash(i+9)*H+T*12)%H+Math.cos(T*.9+i)*6;ctx.globalAlpha=Math.max(0,Math.sin(T*1.8+i*1.7));put(FLY,x-3,y-3,6,6)}
  else if(f==='dust'){ctx.beginPath();for(let i=0;i<12;i++){const x=(T*(50+hash(i)*50)+hash(i+3)*400)%260-60,y=24+hash(i+6)*250;ctx.moveTo(x,y);ctx.quadraticCurveTo(x+16,y-3,x+30+hash(i)*20,y)}ctx.globalAlpha=.2;ctx.lineWidth=1.1;ctx.strokeStyle=TH.s2;ctx.stroke()}
  else if(f==='smoke')for(let i=0;i<10;i++){const p=(T*.16+hash(i))%1,x=(i%2?146:10)+Math.sin(T*.5+i)*6+p*8;ctx.globalAlpha=.22*(1-p);dot(x,(hash(i+2)*H+T*14)%(H+40)-p*40,3+p*8,C.steel)}
  else if(f==='ripples'||f==='drips'){ctx.lineWidth=.5;ctx.strokeStyle=f==='drips'?C.jade:C.squadHi;for(let i=0;i<(f==='drips'?18:12);i++){const k=T*.7+hash(i),q=k%1,n=Math.floor(k),y=20+hash(i*3+n)*260,x=f==='drips'&&i%3===0?30+hash(i+n)*100:(i%2?139:1)+hash(i*5+n)*20;ctx.globalAlpha=(1-q)*.6;ov(ctx,x,y,q*6,q*2.4).stroke()}}
  else if(f==='search'){for(const[x,a,c]of[[12,.5+Math.sin(T*.6)*.35,1],[148,-.5+Math.sin(T*.5+2)*.35,2]]){ctx.globalAlpha=.1;ctx.save();ctx.translate(x,20);ctx.rotate(-a);fill(poly(ctx,[[-3,0],[3,0],[26,300],[-26,300]]),'#fff3c4');ctx.restore()}}
  else if(f==='stars')for(let i=0;i<22;i++){ctx.globalAlpha=.4+.4*Math.sin(T*3+i*2.1);dot((i%2?138:0)+hash(i)*22,(hash(i+5)*H+scroll*.35)%H,.5+hash(i+2)*.5,i%3?C.gold:C.neon)}
  else if(f==='data')for(let i=0;i<20;i++){const side=i<13,x=side?(i%2?139:1)+hash(i)*19:30+hash(i)*100,y=(T*(40+hash(i+3)*60)+hash(i+8)*500)%(H+60)-40;for(let k=0;k<7;k++)if(hash(i*9+k+Math.floor(T*5))>.3){ctx.globalAlpha=(1-k/7)*(side?.75:.2);ctx.fillStyle=k?C.jade:C.white;ctx.fillRect(x,y-k*4.4,hash(k+i+Math.floor(T*4))<.5?1.6:.8,3)}}
  ctx.globalAlpha=1}
function plusOne(x,y){put(PLUS||(PLUS=plusArt()),x-9.5,y-16)}
// drawn at 64 pixels across: iPhone browsers are slow with a canvas as small as 16
const DOTS={},dot=(x,y,r,c)=>{const d=DOTS[c]||(DOTS[c]=art(4,4,g=>fill(ov(g,2,2,1.9),c),16));ctx.drawImage(d,x-r,y-r,r*2,r*2)};
function draw(){
  ctx.setTransform(SS,0,0,SS,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
  if(st==='scene'){drawScene();return}
  if(st==='splash'){drawSplash();return}
  ctx.save();
  if(shake>0&&!LOFI)ctx.translate((Math.random()-.5)*2.4,(Math.random()-.5)*2.4);
  const snap=v=>Math.round(v*SS)/SS,off=snap(scroll%TILE);
  if(party){const to=me.x-VW/2,c=VW>=RW?(RW-VW)/2:clamp(to,0,RW-VW);camX=VW>=RW||st!=='play'||lt<.1?c:camX+(c-camX)*.18;ctx.translate(-snap(camX),0);partyRoad(off,snap)}
  else{for(let y=off-TILE;y<H;y+=TILE)ctx.drawImage(GT,-2,y,W+4,TILE+1/SS);
  for(const d of DECO){const sy=(((d.y+scroll)%DECO_LEN)+DECO_LEN)%DECO_LEN-40;if(sy>0&&sy-d.s.h<H){put(d.s,snap(d.x),snap(sy)-d.s.h);
    if(d.s.gl){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=hash(d.y+Math.floor(T*9))<.04?0:.16+.14*Math.sin(T*2.6+d.y);put(d.s,snap(d.x),snap(sy)-d.s.h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}}
  drawCars()}
  put(HAZE,camX,0,VW,HAZE.h);const seen=party?x=>x>camX-24&&x<camX+VW+24:()=>true;
  for(const r of bars)drawVault(r);
  for(const r of recs)if(seen(r.x))plusOne(r.x,r.y);
  for(const r of rings){const p=Math.min(1,r.t/.3),f=1-r.t;ctx.globalAlpha=f*.55;for(let i=0;i<9;i++){const a=i*.7+r.x,c=Math.cos(a)*r.r*p,n=Math.sin(a)*r.r*.42*p;line(ctx,[[r.x+c*.15,r.y+n*.15],[r.x+c*.55+n*.2,r.y+n*.6],[r.x+c*.95,r.y+n*.95]],C.ink,1.5*f+.3)}
    if(p<1){ctx.globalAlpha=1-p;ctx.lineWidth=5*(1-p)+.5;ctx.strokeStyle=C.white;ov(ctx,r.x,r.y,r.r*(.4+p*.9),r.r*.42*(.4+p*.9)).stroke()}ctx.globalAlpha=1}
  for(const e of foes)if(e.m==='wind'&&!e.dying){const R=reachOf(e),p=1-e.mt/e.wd; // where the axe will land
    ctx.globalAlpha=.22+.1*Math.sin(T*30);fill(ov(ctx,e.x,PY-2,R,R*.42),C.foe);ctx.globalAlpha=.5;fill(ov(ctx,e.x,PY-2,R*p,R*.42*p),C.hot);ctx.globalAlpha=1;ctx.lineWidth=1.2;ctx.strokeStyle=C.white;ov(ctx,e.x,PY-2,R,R*.42).stroke()}
  // the fallen lie under everyone still standing. Foot soldiers who have yet to reach the top of the screen are left out: a fat load has hundreds
  for(const f of fallen)if(seen(f.x))drawFallen(f);
  const vis=foes.filter(e=>e.k==='B'||seen(e.x)&&(e.k!=='g'||e.y>0)).sort((a,b)=>a.y-b.y);for(const e of vis)drawEnemy(e);
  for(const g of guns){const y=g.y+Math.sin(T*6)*1.5,s=28+Math.sin(T*9)*2;put(GUNBOX,g.x-s/2,y-s/2-4,s,s)}
  for(const b of bul)if(!seen(b.x))continue;else if(b.g)put(GSHOT,b.x-1.7,b.y-2);else put(SHOT,b.x-1.2,b.y-1);
  if(st==='play'||st==='win'||st==='pause'){for(const q of alive)if(q!==me)squad(q);if(!me.down)squad(me);for(const q of squads)if(q.down)downed(q);if(party)tags()}
  for(const p of parts){ctx.globalAlpha=Math.min(1,p.l*4);if(p.sh){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.l*22);if(p.sh>1){fill(rr(ctx,-p.sh,-p.sh*.6,p.sh*2,p.sh*1.2,.4),C.ink);fill(rr(ctx,-p.sh+.4,-p.sh*.6+.4,p.sh*2-.8,p.sh*1.2-.8,.3),p.c)}else fill(rr(ctx,-1.3,-.5,2.6,1,.3),p.c);ctx.restore()}else if(p.smoke){ctx.globalAlpha=Math.max(0,p.l)*.5;dot(p.x,p.y,p.z*(1.9-p.l),p.c)}else dot(p.x,p.y,(p.z||1)*.65,p.c)}
  for(const p of pops){ctx.globalAlpha=Math.min(1,p.l*3.5);say(p.s,clamp(p.x,30,RW-30),p.y+5,p.z||11,p.c,'center',{ol:C.ink})}ctx.globalAlpha=1;
  if(party)partyFx();else drawFx();
  ctx.restore();
  put(LIGHT,0,0,VW,H);
  // on the title screen the places tour behind a dark veil, so the logo, the battle and the words stand out from them
  if(st==='title'){const q=ctx.createLinearGradient(0,0,0,H);q.addColorStop(0,C.ink+'b8');q.addColorStop(.5,C.ink+'a0');q.addColorStop(1,C.ink+'c8');ctx.fillStyle=q;ctx.fillRect(0,0,W,H)}
  if(st==='title'&&tourT>6.6){ctx.globalAlpha=1-Math.abs(tourT-7)/.4;ctx.fillStyle=C.ink;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  if(flash>0){ctx.globalAlpha=LOFI?Math.min(.1,flash):Math.min(.6,flash*2);ctx.fillStyle=C.white;ctx.fillRect(0,0,VW,H);ctx.globalAlpha=1}
  // HUD. M: the middle of the screen. X: how much further right its right-hand end is than on a phone
  const M=VW/2,X=VW-W;ctx.fillStyle=C.panel;ctx.fillRect(0,0,VW,19);
  if(st!=='title'){
    say(stageName(lvl),4,5.2,5.4,C.gold,'left',{body:1});say(num(shown),4,13,9.5,C.white);
    const x=Math.max(50,textW(num(shown),9.5)+9);bar(x,7.5,118+X-x,4.6,clamp(lt/total,0,1),C.good);
    pill(125+X,5,3,9.5,C.white,.8);pill(130.5+X,5,3,9.5,C.white,.8);
  }
  put(musOn?NOTE_ON:NOTE_OFF,143+X,2.6,13,13);if(!musOn)line(ctx,[[144+X,15],[156+X,4]],C.foe,1.8);
  if(party&&st!=='title')laneStrip();const top=party?33:19;
  const two=st==='play'?foes.filter(e=>e.k==='B'&&e.m&&!e.dying):[],bb=two.length>1?{...two[0],hp:two[0].hp+two[1].hp,mh:two[0].mh+two[1].mh}:two[0];
  if(bb){ctx.save();ctx.translate(0,top-19);ctx.fillStyle=C.panel;ctx.fillRect(0,19,VW,21);say((two.length>1?'Two captains':BOSSES[bb.type].n)+(lvl===4&&bb.fin?'?':''),5,27,9.5,bb.fin?C.hot:C.gold);say(num(Math.ceil(bb.hp)),155+X,27,9.5,C.white,'right');bar(5,33.5,150+X,4.6,bb.hp/bb.mh,C.foe);ctx.restore()}
  if(st==='play'&&me.gunT>0){const y=(bb?43:22)+top-19;pill(M-40,y,80,13,C.panel,4);say('Gatling',M-35,y+6.9,8,me.gunT<2&&T*8&1?C.white:C.gold);bar(M-2,y+4.4,37,4.6,me.gunT/GUN_MAX,C.hot)}
  if(st==='play'&&loadT>0){const k=1+Math.max(0,loadT-1.75)*2;ctx.globalAlpha=.65+.35*Math.sin(T*14);say('Fat load',M,150,24*k,PURPLE_HI,'center',{ol:C.ink});say('incoming!',M,170,15*k,PURPLE_HI,'center',{ol:C.ink});ctx.globalAlpha=1}
  if(st==='play'&&stageT>0){ctx.globalAlpha=Math.min(1,stageT);ctx.fillStyle=C.panel;ctx.fillRect(0,92,VW,44);ctx.fillStyle=C.squad;ctx.fillRect(0,92,VW,1.2);ctx.fillRect(0,134.8,VW,1.2);
    say(stageName(lvl)+' · '+AREAS[TH.a],M,102.5,7,C.gold,'center',{body:1});say(TH.n,M,119,Math.min(22,22*146/textW(TH.n,22)),C.white,'center');ctx.globalAlpha=1}
  if(st!=='title')drawRival();else if(ui.className==='bottom')titleArt();
  if(st==='win'&&ui.hidden)say('Boss down!',M,112,28,C.gold,'center',{ol:C.ink});
}
/* ---------- the wide road of a party ----------
   Its ground is the usual tile cut up: the left side, as many middle lanes as it takes, the right side, then the verge again and again to the edge of a wide screen */
let WIDE_T=null,wideOf='';const VERGE=19;
function wideTile(){const key=TH.k+party+VW;if(key===wideOf)return WIDE_T;wideOf=key;
  const out=Math.max(0,Math.ceil((VW-RW)/2))+4,K=lanes.length;
  return WIDE_T=Object.assign(art(RW+out*2,TILE,g=>{const cut=(x,w,to)=>g.drawImage(GT,x*6,0,w*6,TILE*6,to,0,w+.05,TILE);g.translate(out,0);
    // every other strip is mirrored, so each one carries on from the last
    for(let i=0,x=0;x<out;i++,x+=VERGE)for(const right of[0,1]){const flip=!(i&1);g.save();g.translate(right?RW+x:flip?-x:-x-VERGE,0);if(flip)g.scale(-1,1);cut(right?W-VERGE:0,VERGE,right&&flip?-VERGE:0);g.restore()}
    for(let k=1;k<K-1;k++)cut(62,LANE,62+(k-1)*LANE);cut(0,62,0);cut(98,62,RW-62)}),{out})}
function partyRoad(off,snap){const t=wideTile();for(let y=off-TILE;y<H;y+=TILE)ctx.drawImage(t,-t.out,y,t.w,TILE+1/SS);
  const more=Math.ceil(Math.max(0,(VW-RW)/2)/23);
  for(let c=more;c>=0;c--)for(const d of DECO){const left=d.x<80,x=left?d.x-c*23:d.x+RW-W+c*23;if(x>camX+VW||x+d.s.w<camX)continue;
    const sy=(((d.y+scroll+c*397)%DECO_LEN)+DECO_LEN)%DECO_LEN-40;if(sy>0&&sy-d.s.h<H)put(d.s,snap(x),snap(sy)-d.s.h)}
  sides(drawCars)}
// draws something made for a 160-wide road at both edges of a wide one, each half on its own side
function sides(fn){for(const r of[0,1]){ctx.save();ctx.translate(r?RW-W:0,0);ctx.beginPath();ctx.rect(r?80:-200,0,280,H);ctx.clip();fn();ctx.restore()}}
const SIDE_FX=new Set(['smoke','ripples','drips','search','stars','data']);
function partyFx(){if(SIDE_FX.has(TH.fx)&&!TH.wires){sides(drawFx);return}if(!TH.fx&&!TH.wires)return;
  // across the whole road, every other stretch mirrored so strings of lights join up
  for(let i=Math.floor(camX/W);i*W<camX+VW;i++){ctx.save();ctx.translate(i&1?(i+1)*W:i*W,0);if(i&1)ctx.scale(-1,1);ctx.beginPath();ctx.rect(0,0,W+.3,H);ctx.clip();drawFx();ctx.restore()}}
/* the strip under the score: every lane, how far the enemy has come down it, and where each squad is. On a wide screen each lane's mark sits right above it; on a phone a frame marks the part you can see */
function laneStrip(){const y=19,h=14,s=Math.min(1,VW/RW),n=lanes.length;ctx.fillStyle=C.panel;ctx.fillRect(0,y,VW,h);ctx.save();if(VW>=RW)ctx.translate(-camX,0);
  for(let i=0;i<n;i++){const x=(lanes[i]-LANE/2)*s+.8,w=LANE*s-1.6,p=clamp((front[i]||0)/(PY-12),0,1),bad=p>.72;fill(rr(ctx,x,y+1,w,7,1.2),C.coal);
    if(p>.02){ctx.globalAlpha=bad?.65+.35*Math.sin(T*12):.85;fill(rr(ctx,x,y+1,w*p,7,1.2),bad?C.hot:C.foe);ctx.globalAlpha=1}}
  for(const q of squads){const x=q.x*s;ctx.globalAlpha=q.down?.5+.4*Math.sin(T*8):1;fill(poly(ctx,[[x-3,y+13.4],[x+3,y+13.4],[x,y+8.6]]),C.ink);fill(poly(ctx,[[x-2.3,y+13],[x+2.3,y+13],[x,y+9.4]]),q.down?C.foe:TEAM_C[q.team][q===me?2:0])}ctx.globalAlpha=1;ctx.restore();
  if(VW<RW){ctx.lineWidth=.9;ctx.strokeStyle=C.white;rr(ctx,camX*s+.5,y+.5,VW*s-1,8,1.5).stroke();
    // arrows at the edges: a lane out of sight is in trouble, or a friend there needs help up
    if(st==='play')for(const side of[-1,1]){const out=x=>side<0?x<camX:x>camX+VW,help=squads.some(q=>q.down&&out(q.x)),bad=lanes.some((x,i)=>out(x)&&front[i]>PY-70);if(!help&&!bad)continue;
      const x=side<0?9:VW-9,k=1+.12*Math.sin(T*12);ctx.save();ctx.translate(x,PY-46);ctx.scale(side*k,k);ink(poly(ctx,[[-5,-9],[6,0],[-5,9]]),help?C.goodHi:C.hot,2);ctx.restore()}}}
/* the strip along the bottom: who you are about to pass on the high-score table */
function drawRival(){
  const r=rivalInfo();if(!r)return;
  ctx.fillStyle=C.panel;ctx.fillRect(0,270.5,W,H-270.5);
  if(r.passed){ctx.globalAlpha=Math.min(1,r.t)*.95;ctx.fillStyle=C.gold;ctx.fillRect(0,270.5,W,H-270.5);ctx.globalAlpha=1}
  say(r.head,4,275.6,5,r.passed?C.foeHat:C.gold,'left',{body:1});if(r.gap)say(r.gap,156,275.6,5,C.steel,'right',{body:1});
  if(!r.name)return;
  const w=textW(r.name,6.8,1),room=152;ctx.save();ctx.beginPath();ctx.rect(4,277,room,11);ctx.clip();
  const slide=w>room?(1-Math.cos(Math.min(1,Math.max(0,(T%9-1.5)/3))*Math.PI+(T%9>6?Math.min(1,(T%9-6)/3)*Math.PI:0)))/2*(w-room):0; // long names slide across and back
  say(r.name,4-slide,282.8,6.8,r.passed?C.ink:C.white,'left',{body:1});ctx.restore();
}
// How to play shrinks to fit above the buttons, whose height depends on the screen and the phone's text size. Measured a few times a second
let howK=1,howN=0;
function howFit(){if(howN++%15)return;const p=ui.className==='bottom'&&ui.querySelector('.pn');if(!p)return;
  const c=cv.getBoundingClientRect(),top=(p.firstElementChild.getBoundingClientRect().top-c.top)/c.height*H;howK=clamp((top-2.5-138)/71,.5,1)}
function titleArt(){
  const bobs=i=>Math.abs(Math.sin(T*7+i*1.9))*1.6;
  say('Force',80,39,38,C.gold,'center',{ol:C.ink,lw:8});say('Multiplier',80,70,31,C.squad,'center',{ol:C.ink,lw:8});
  // a small battle under the logo
  ctx.globalAlpha=.3;fill(ov(ctx,80,124,68,6),C.ink);ctx.globalAlpha=1;
  for(let i=0;i<9;i++)put(BLUE_FACE[(i+Math.floor(T*8))&1],10+(i%5)*9+(i>4?4:0),(i>4?112:104)-bobs(i));
  for(let i=0;i<9;i++)put(RED[i%3][(i+Math.floor(T*8))&1],98+(i%5)*9+(i>4?4:0),(i>4?112:104)-bobs(i+3));
  drawRig({type:'warlord',wp:T*5.5,wk:1},80,126,40);
  // how to play
  howFit();ctx.save();ctx.translate(80,138);ctx.scale(howK,howK);ctx.translate(-80,-138);
  pill(9,138,142,71,C.slate,6);pill(9.7,138.7,140.6,69.6,C.panel,5.4);
  for(let i=0;i<3;i++)put(BLUE[(i+Math.floor(T*6))&1],14+i*6,139.6+(i%2));
  ctx.drawImage(PLUS||(PLUS=plusArt()),18,154.4,14,12.6);put(GAT[Math.floor(T*20)&3],22,166.4,6.9,15);for(let i=0;i<2;i++)put(RED[i][Math.floor(T*6)&1],16+i*8,180);put(LOCK,20.4,194,11.4,12.7);
  ['Drag to move your squad','Catch the +1 banners','Grab Gatling guns','Mow down the red legion','Break locks for bonuses'].forEach((s,i)=>say(s,42,146.8+i*13.3,8,[C.white,C.squadHi,C.hot,C.foe,C.gold][i],'left',{body:1}));ctx.restore();
  say('20 stages to Neon City'+(bestScore?' · Your best '+num(bestScore):''),80,132.6,6,C.white,'center',{body:1,ol:C.ink});
}
