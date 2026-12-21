/* ---------- sprites: smooth shapes drawn once in code ---------- */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// The same sprite washed with a colour. lit: white, a hit flash. dead: in shadow, so the fallen don't look like the living but keep some of their colour
function wash(s,col,a){const c=copyOf(s),g=c.getContext('2d');g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
const lit=s=>wash(s,C.white,.8),dead=s=>wash(s,C.ink,.5);
const eyes=(g,x,y,d,r,c=C.ink)=>{fill(ov(g,x-d,y,r,r*1.25),c);fill(ov(g,x+d,y,r,r*1.25),c)};
const cross=(g,x,y,r,lw)=>{line(g,[[x-r,y-r],[x+r,y+r]],C.ink,lw);line(g,[[x+r,y-r],[x-r,y+r]],C.ink,lw)};

/* soldiers, 12x14, feet at (6,13). pose: '' faces us, 'back' faces up the road, 'gun' is the same with a small Gatling gun, 'ko' is the face of the fallen */
function soldier(foot,p,pose=''){return art(12,14,g=>{
  const a=foot?.5:-.5,folk=pose==='folk',gun=pose==='gun',back=gun||pose==='back',ko=pose==='ko';
  ink(rr(g,3.7,10.6+Math.max(0,-a),1.8,2.3,.6),p.leg,.9);ink(rr(g,6.5,10.6+Math.max(0,a),1.8,2.3,.6),p.leg,.9);
  ink(rr(g,3,7.6,6,4.4,1.6),p.body,1);fill(rr(g,3,10.5,6,1.5,[0,0,1.6,1.6]),p.shade);fill(rr(g,3,9.9,6,.7,0),C.ink);
  if(back){ink(rr(g,4.1,7.8,3.8,2.8,.8),p.shade,.6);if(gun){line(g,[[9.5,10.2],[9.5,2.4]],C.ink,2.8);for(const x of[8.8,9.5,10.2])line(g,[[x,9.4],[x,2.4]],x===9.5?C.white:C.steel,.45);line(g,[[8.7,4],[10.3,4]],C.hot,.6);line(g,[[8.8,8.8],[10.2,8.8]],C.gold,1.2)}
    else{line(g,[[9.4,10.4],[9.4,2.2]],C.ink,1.8);line(g,[[9.4,10],[9.4,2.4]],C.steel,.8);line(g,[[9.4,9.6],[9.4,7.4]],C.woodDk,1)}}
  else if(!ko&&!folk){line(g,[[3,10.8],[9.4,8.6]],C.ink,1.9);line(g,[[3.2,10.7],[9.2,8.7]],C.steel,.8)}
  ink(ov(g,2.9,9.5+a*.5,1,1.1),p.skin,.8);ink(ov(g,9.1,9.5-a*.5,1,1.1),p.skin,.8);
  ink(ov(g,6,5.5,3.7,3.5),p.skin,1);
  if(p.bell)bell(g,6,back?6.4:5.3);else{
  g.save();ov(g,6,5.5,3.7,3.5).clip();const brim=back?7:5;
  g.fillStyle=p.hat;g.fillRect(1,0,10,brim);g.fillStyle=p.band;g.fillRect(1,brim-.9,10,1.1);
  g.globalAlpha=.55;fill(ov(g,4.6,3,1.5,.8,-.4),C.white);g.restore()}
  if(p.spike)ink(poly(g,[[5,2.2],[6,.3],[7,2.2]]),p.band,.6);
  if(ko){cross(g,4.5,6.5,.7,.5);cross(g,7.5,6.5,.7,.5);fill(ov(g,6,8.1,.7,.5),C.ink)}
  else if(!back&&p.visor){g.globalAlpha=.4;fill(rr(g,2.6,5,6.8,3.2,1.4),p.visor);g.globalAlpha=1;fill(rr(g,3.2,5.6,5.6,1.9,.8),C.ink);fill(rr(g,3.7,6,4.6,1,.5),p.visor);fill(rr(g,4,6.1,1.4,.4,.2),C.white)}
  else if(!back){eyes(g,6,6.7,1.35,.45);if(p.angry){line(g,[[3.7,5.4],[5.2,6.1]],C.ink,.6);line(g,[[8.3,5.4],[6.8,6.1]],C.ink,.6)}}},10)}
const team=(p,pose)=>[soldier(0,p,pose),soldier(1,p,pose)];
// the fat load's helmet: a tall purple dome on a flared rim. Cheeky, not rude
const PURPLE='#9a4fd0',PURPLE_DK='#5f2a8a',PURPLE_HI='#d38cff';
function bell(g,x,y){ // a rounded tip, plump sides and a rolled rim just wider than the dome
  g.beginPath();g.moveTo(x-3.3,y);g.bezierCurveTo(x-4.4,y-2.3,x-2.7,y-5.3,x,y-5.3);g.bezierCurveTo(x+2.7,y-5.3,x+4.4,y-2.3,x+3.3,y);g.closePath();ink(g,PURPLE,.9);
  line(g,[[x,y-5.2],[x,y-4.3]],C.ink,.45);g.globalAlpha=.5;fill(ov(g,x-1.6,y-3.4,1,.75,-.5),C.white);g.globalAlpha=1;
  ink(rr(g,x-4,y-.75,8,1.7,.85),PURPLE,.8);fill(rr(g,x-3.6,y+.25,7.2,.45,.2),PURPLE_DK)}
const helmet=p=>p.bell?art(10,7,g=>bell(g,5,5.6)):art(9,6,g=>{g.beginPath();g.ellipse(4.5,4.6,3.7,3.9,0,Math.PI,0);g.closePath();ink(g,p.hat,1);fill(rr(g,.9,3.8,7.2,1.1,.3),p.band);g.globalAlpha=.55;fill(ov(g,3,2.2,1.3,.7,-.4),C.white);g.globalAlpha=1});
const P_SQUAD={hat:C.squadDk,band:C.squadHi,body:C.squad,shade:C.squadDk,skin:C.skin,leg:C.squadDeep};
const UNI=3,P_FOES=[ // UNI uniforms to a set, so a crowd never looks copied and pasted
  {hat:C.foe,band:C.foeHat,body:C.foe,shade:C.foeDk,skin:C.skin,leg:C.foeHat,angry:1},
  {hat:C.foeDk,band:C.gold,body:C.foeDk,shade:C.foeHat,skin:'#f0b98a',leg:C.ink,angry:1,spike:1},
  {hat:C.foeHat,band:C.foe,body:C.foe,shade:C.foeHat,skin:'#c98a66',leg:C.foeHat,angry:1},
  // the same three in the city, with lit visors
  {hat:C.foe,band:C.squadHi,body:C.coal,shade:C.foeDk,skin:C.skin,leg:C.ink,visor:C.squadHi},
  {hat:C.foeDk,band:C.neon,body:C.foeDk,shade:C.ink,skin:'#f0b98a',leg:C.ink,visor:C.neon,spike:1},
  {hat:'#7a3f8c',band:C.gold,body:C.foe,shade:C.coal,skin:'#c98a66',leg:C.ink,visor:C.gold},
  // the fat load: everyone in the surge wears the purple helmet
  {hat:PURPLE,band:PURPLE_DK,body:C.foe,shade:C.foeDk,skin:C.skin,leg:C.foeHat,angry:1,bell:1}];
const LOAD=UNI*2;
const BLUE=team(P_SQUAD,'back'),BLUE_GUN=team(P_SQUAD,'gun'),BLUE_FACE=team(P_SQUAD),BLUE_KO=soldier(0,P_SQUAD,'ko'),BLUE_HELM=helmet(P_SQUAD);
// each squad of a party in its own colours: yours is blue. Drawn the first time a party needs them
const TEAM_C=[[C.squad,C.squadDk,C.squadHi,C.squadDeep],[C.good,'#23744a',C.goodHi,C.goodDk],['#f2a93b','#b0692a','#ffe9b0','#693c2b'],['#b36bf0','#6a3fb8','#e7c4ff','#3d2a78']];
const TEAM_ART=[{back:BLUE,gun:BLUE_GUN,face:BLUE_FACE,ko:BLUE_KO,helm:BLUE_HELM}];
const teamArt=i=>TEAM_ART[i]||=(([body,shade,band,leg])=>{const p={...P_SQUAD,hat:shade,band,body,shade,leg};return{back:team(p,'back'),gun:team(p,'gun'),face:team(p),ko:soldier(0,p,'ko'),helm:helmet(p)}})(TEAM_C[i]);
const RED=P_FOES.map(p=>team(p)),W_RED=RED.map(t=>t.map(lit)),RED_KO=P_FOES.map(p=>soldier(0,p,'ko')),W_KO=RED_KO.map(lit),D_KO=RED_KO.map(dead),RED_HELM=P_FOES.map(helmet),D_HELM=RED_HELM.map(dead);

/* brute, 24x26, feet at (12,25) */
const P_BRUTE=[{limb:C.foeHi,plate:C.foeHat,face:C.foe,horn:C.white,eye:C.gold,strap:C.wood},{limb:C.slate,plate:C.coal,face:C.foeDk,horn:C.neon,eye:C.squadHi,strap:C.neon}]; // country, city
/* Moving parts. An art function wraps each piece that moves in part(); rigOf() then draws every piece on its own, so drawRig() in draw.js can walk it about.
   leg0, leg1: feet. armL, armR: arms, hanging; armR holds the weapon. head, mouth (opens downwards), seg0...: coils that sway. The rest is the body. */
let RIG=null;const part=(g,k,fn)=>{if(RIG)(RIG[k]??=[]).push([fn,g.getTransform()]);else fn(g)};
const bruteShape=(g,ko,p=P_BRUTE[0])=>{
  for(const i of[0,1])part(g,'leg'+i,g=>{ink(rr(g,i?13.3:6.5,19.5,4.2,5.2,1.6),C.ink,1);fill(rr(g,i?14.2:7.4,23,2.4,.8,.4),p.limb)});
  for(const i of[0,1])part(g,i?'armR':'armL',g=>{ink(rr(g,i?17.4:1.4,11,5.2,9.5,2.5),p.limb,1.1);fill(rr(g,i?17.6:1.6,16.4,4.8,1.6,.4),C.gold);ink(ov(g,i?20:4,20.3,2.5),C.skin,1)});
  ink(rr(g,4.5,9.5,15,12.8,5),p.plate,1.2);fill(ov(g,12,17,4.8,4.2),p.limb);line(g,[[6,12],[17.6,20]],C.ink,1.4);line(g,[[6,12],[17.6,20]],p.strap,.8);
  part(g,'head',g=>{ink(ov(g,12,7,5.9,5.4),p.face,1.2);g.globalAlpha=.35;fill(ov(g,9.8,3.9,2.2,1,-.4),C.white);g.globalAlpha=1;
  ink(poly(g,[[6.8,4.4],[4.6,.9],[9,2.3]]),p.horn,1);ink(poly(g,[[17.2,4.4],[19.4,.9],[15,2.3]]),p.horn,1);
  if(ko){cross(g,9.6,6.8,1.1,.9);cross(g,14.4,6.8,1.1,.9);fill(ov(g,12,10.2,1.5,.9),C.ink);return}
  fill(ov(g,9.7,7,1.4,1.1),p.eye);fill(ov(g,14.3,7,1.4,1.1),p.eye);eyes(g,12,7.1,2.2,.6);line(g,[[8.1,4.9],[10.8,6.2]],C.ink,1);line(g,[[15.9,4.9],[13.2,6.2]],C.ink,1);
  line(g,[[9.4,10],[14.6,10]],C.ink,.8);fill(poly(g,[[9.8,10],[11,10],[10.4,8.4]]),C.white);fill(poly(g,[[13,10],[14.2,10],[13.6,8.4]]),C.white)})};
const BRUTE_KO=P_BRUTE.map(p=>art(24,26,g=>bruteShape(g,1,p),8)),BRUTE_DEAD=BRUTE_KO.map(dead);

/* bosses, 18x18, drawn large so they stay crisp at any size */
const boss=fn=>art(18,18,fn,24);
const warlord=p=>boss(g=>{const L=.5;
  ink(poly(g,[[4,9],[14,9],[16,15.2],[2,15.2]]),p.cape,L);
  for(const i of[0,1])part(g,'leg'+i,g=>{ink(rr(g,i?9.9:5.2,12.8,2.9,4.7,.8),p.mail,L);ink(rr(g,i?9.6:4.7,16,3.6,1.5,.6),p.mailHi,.4)});
  ink(rr(g,4.6,9,8.8,5.8,2.2),p.mail,L);fill(rr(g,5.6,10,6.8,3.6,1.6),p.mailHi);ink(ov(g,9,11.8,1.2),p.gem,.35);fill(ov(g,8.6,11.4,.35),C.white);
  ink(ov(g,3.4,10.4,2,1.7),p.mail,L);ink(ov(g,14.6,10.4,2,1.7),p.mail,L);for(const x of[3.4,14.6])fill(poly(g,[[x-.7,9.2],[x,7.4],[x+.7,9.2]]),C.white);
  for(const k of[-1,1])part(g,k>0?'armR':'armL',g=>{line(g,[[9+k*5.5,10.6],[9+k*6.2,13.2]],C.ink,2.9);line(g,[[9+k*5.5,10.6],[9+k*6.2,13.2]],p.mailHi,1.9);ink(ov(g,9+k*6.2,13.6,1.3),p.face,L);ink(ov(g,9+k*5.5,10.2,1.9,1.6),p.mail,L)});
  part(g,'head',g=>{
  g.beginPath();g.moveTo(5,5);g.quadraticCurveTo(1.6,4.6,1.7,.9);g.quadraticCurveTo(3.4,2.9,6.4,2.8);g.closePath();ink(g,p.horn,L);
  g.beginPath();g.moveTo(13,5);g.quadraticCurveTo(16.4,4.6,16.3,.9);g.quadraticCurveTo(14.6,2.9,11.6,2.8);g.closePath();ink(g,p.horn,L);
  ink(ov(g,9,5.9,4.4,3.9),p.face,L);
  g.save();ov(g,9,5.9,4.4,3.9).clip();g.fillStyle=p.helm;g.fillRect(4,1,10,3.6);g.fillStyle=p.trim;g.fillRect(4,4.2,10,.7);g.globalAlpha=.4;fill(ov(g,7.4,3,1.6,.7,-.3),C.white);g.restore();
  fill(ov(g,7.2,6.2,1,.75),C.gold);fill(ov(g,10.8,6.2,1,.75),C.gold);eyes(g,9,6.3,1.75,.38);
  line(g,[[5.9,5],[8.1,5.8]],C.ink,.55);line(g,[[12.1,5],[9.9,5.8]],C.ink,.55);
  fill(rr(g,7,7.9,4,1.1,.5),C.ink);for(const x of[7.5,8.9,10.1])fill(rr(g,x,7.9,.6,.6,.1),C.white)})});
const WARLORD=()=>warlord({cape:C.foeDk,mail:C.coal,mailHi:C.slate,gem:C.squadHi,face:C.foe,helm:C.foeHat,trim:C.foeHi,horn:C.white});
const KING=()=>warlord({cape:C.foeHat,mail:C.foeHat,mailHi:C.foeHi,gem:C.white,face:C.gold,helm:C.hot,trim:C.white,horn:C.squadHi});
const wormArt=calm=>boss(g=>{const L=.5;
  [[15.2,6.4,C.foeDk],[12.6,7,C.foe]].forEach(([y,r,c],i)=>part(g,'seg'+i,g=>ink(ov(g,9,y,r,2.6),c,L)));
  part(g,'head',g=>{ink(ov(g,9,7.6,8,6.9),C.hot,L);g.globalAlpha=.45;fill(ov(g,6.6,3.2,3,1.3,-.3),C.white);g.globalAlpha=1;
  for(const[x,y]of[[2.8,7],[15.2,7],[9,2.2],[12.4,2.9]])fill(ov(g,x,y,.8,.6),C.foe);
  if(calm){for(const x of[4.8,13.2]){g.beginPath();g.arc(x,5.4,1.4,Math.PI,0);g.lineWidth=.6;g.strokeStyle=C.ink;g.stroke()}g.beginPath();g.arc(9,7.6,4.2,.35,2.79);g.lineWidth=.7;g.stroke();for(const x of[3.4,14.6]){g.globalAlpha=.4;fill(ov(g,x,8.2,1.4,.9),C.foe);g.globalAlpha=1}return}
  for(const x of[4.8,13.2]){ink(ov(g,x,4.9,1.5,1.4),C.gold,.4);fill(ov(g,x+(x<9?.35:-.35),5.2,.65,.75),C.ink)}
  });if(calm)return;part(g,'mouth',g=>{ink(ov(g,9,10,5.2,3.3),C.foeHat,L);fill(ov(g,9,10.4,3.6,2),C.ink);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=9+Math.cos(a)*4.7,y=10+Math.sin(a)*2.9;fill(poly(g,[[x-.6,y],[x+.6,y],[9+Math.cos(a)*3.2,10+Math.sin(a)*1.7]]),C.white)}})});
const yetiArt=calm=>boss(g=>{const L=.5,fur='#f4f8ff',sh='#b9cfe0';
  for(const i of[0,1])part(g,'leg'+i,g=>{ink(rr(g,i?10.2:5,13,2.8,4,1.2),sh,L);ink(ov(g,i?11.6:6.4,16.4,2.1,1.1),C.squadDk,L)});
  for(const i of[0,1])part(g,i?'armR':'armL',g=>{ink(rr(g,i?13.1:.9,7.4,4,8,2),sh,L);for(const x of i?[13.7,15,16.3]:[1.3,2.6,3.9])fill(poly(g,[[x-.4,14.9],[x+.5,14.9],[x,16.4]]),C.ink)});
  g.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=1+(i%2)*.06;g.lineTo(9+Math.cos(a)*6.1*r,9.2+Math.sin(a)*7.4*r)}g.closePath();ink(g,fur,L);
  part(g,'head',g=>{ink(rr(g,5,3.6,8,6,2.8),C.squadDk,.4);if(calm){for(const x of[7.2,10.8]){g.beginPath();g.arc(x,6.5,.85,Math.PI,0);g.lineWidth=.45;g.strokeStyle=C.squadHi;g.stroke()}g.beginPath();g.arc(9,7.2,1.3,.3,2.84);g.lineWidth=.4;g.strokeStyle=C.squadHi;g.stroke()}
  else{fill(ov(g,7.2,6,1,1),C.squadHi);fill(ov(g,10.8,6,1,1),C.squadHi);eyes(g,9,6.2,1.75,.4);
  line(g,[[5.8,4.3],[8.2,5.3]],C.ink,.6);line(g,[[12.2,4.3],[9.8,5.3]],C.ink,.6);fill(rr(g,6.8,7.7,4.4,1.4,.5),C.ink);for(const x of[7.5,10.5])fill(poly(g,[[x-.5,7.7],[x+.5,7.7],[x,9]]),C.white)}});
  for(const[x,y]of[[6.8,11.5],[9,12.4],[11.2,11.5],[8,14],[10.2,14],[5.6,13]])line(g,[[x-.5,y],[x,y+.6],[x+.5,y]],sh,.4)});
const mechArt=calm=>boss(g=>{const L=.5;
  for(const i of[0,1])part(g,'leg'+i,g=>{ink(rr(g,i?10.2:5,12.6,2.8,4.9,.5),C.slate,L);ink(rr(g,i?9.8:4.4,16.2,3.8,1.4,.4),C.coal,.4)});
  for(const x of[2.2,15.8])part(g,x>9?'armR':'armL',g=>{ink(rr(g,x-1.6,8,3.2,6.4,.9),C.slate,L);ink(rr(g,x-1.1,13.6,2.2,2.6,.3),C.coal,.4);glow(g,x,16,1.6,C.squadHi,.9);fill(ov(g,x,16,.6,.4),C.squadHi)});
  ink(rr(g,3.8,8,10.4,6.6,1),C.steel,L);fill(rr(g,4.3,12.6,9.4,1.5,.4),C.slate);glow(g,9,11,3.4,C.squadHi,.8);ink(ov(g,9,11,1.7),C.squadHi,.4);fill(ov(g,9,11,.9),C.white);
  for(const x of[5,12.2])for(let i=0;i<3;i++)line(g,[[x,9.4+i],[x+.9,9.4+i]],C.ink,.3);
  part(g,'head',g=>{line(g,[[5.4,3],[5.4,.7]],C.ink,.6);line(g,[[12.6,3],[12.6,.7]],C.ink,.6);ink(ov(g,5.4,.9,.6),C.squadHi,.3);ink(ov(g,12.6,.9,.6),C.squadHi,.3);
  ink(rr(g,3.6,2.4,10.8,5.8,1.2),C.steel,L);fill(rr(g,4.2,2.8,9.6,.9,.4),C.white);ink(rr(g,4.6,4.1,8.8,2.8,.8),C.ink,.3);
  if(calm){for(const x of[6.9,11.1]){glow(g,x,5.6,1.8,C.squadHi,.8);g.beginPath();g.arc(x,6,.95,Math.PI,0);g.lineWidth=.5;g.strokeStyle=C.squadHi;g.stroke()}return}
  glow(g,6.9,5.5,2,C.hot,.8);glow(g,11.1,5.5,2,C.hot,.8);fill(poly(g,[[5.6,4.7],[8.2,5.5],[8,6.4],[5.8,6.2]]),C.hot);fill(poly(g,[[12.4,4.7],[9.8,5.5],[10,6.4],[12.2,6.2]]),C.hot)})});
const golemArt=calm=>boss(g=>{const L=.5,r='#4b5670',hi='#6d7c98',vein=(g,p)=>{line(g,p,C.hot,.9);line(g,p,C.gold,.35)};
  for(const i of[0,1])part(g,'leg'+i,g=>ink(rr(g,i?10:4.6,12.4,3.4,5,1.1),r,L));
  for(const i of[0,1])part(g,i?'armR':'armL',g=>{ink(poly(g,[[1,8],[4.2,7],[4.6,12],[3.8,15.8],[.8,15.2]].map(([x,y])=>[i?18-x:x,y])),r,L);vein(g,i?[[15.6,9.4],[15,11],[15.8,12.6]]:[[2.4,9.4],[3,11],[2.2,12.6]])});
  ink(poly(g,[[3.6,7.4],[14.4,7.4],[13.4,14.6],[4.6,14.6]]),r,L);part(g,'head',g=>{ink(poly(g,[[4.6,2],[8,.8],[12.6,1.3],[14.2,5],[12.8,8.6],[5.4,8.8],[3.8,5.4]]),hi,L);
  for(const x of[7,11]){glow(g,x,4.9,2,C.hot,.9);if(calm){g.beginPath();g.arc(x,5.4,1,Math.PI,0);g.lineWidth=.6;g.strokeStyle=C.gold;g.stroke()}else fill(poly(g,[[x-1.2,4.2],[x+1.2,4.4],[x+.8,5.7],[x-.9,5.6]]),C.gold)}line(g,[[6.8,7.2],[8,6.8],[9.2,7.3],[11.2,7]],C.hot,.6)});
  for(const p of[[[9,9.2],[8.2,10.8],[9.6,11.6],[8.8,13.6]],[[6,9.6],[6.6,11],[5.8,12.2]],[[12,9.4],[11.6,11.2],[12.3,12.4]]])vein(g,p)});
const CAPTAIN=()=>boss(g=>{g.translate(.7,0);g.scale(.69,.69);bruteShape(g); // a brute in a steel breastplate and a crested helmet, halfway through each stage
  ink(rr(g,6,11,12,9,3),C.steel,1);fill(rr(g,7,11.8,10,2,1),C.white);ink(poly(g,[[12,13.4],[14,15.6],[12,18.4],[10,15.6]]),C.foe,.6);
  part(g,'head',g=>ink(poly(g,[[9.6,3],[10.4,.2],[12,1.6],[13.6,.2],[14.4,3]]),C.gold,.8))});
const maw=(g,x0,x1,y,h,n,c=C.white)=>{for(let i=0;i<n;i++){const w=(x1-x0)/n,x=x0+i*w;fill(poly(g,[[x+w*.08,y],[x+w*.92,y],[x+w/2,y+h]]),c)}};
const glare=(g,x,y,d,c,s=1)=>{for(const k of[-1,1]){glow(g,x+k*d,y,2.2*s,c,.8);fill(poly(g,[[x+k*(d+1.4*s),y-1*s],[x+k*(d-1.3*s),y],[x+k*(d-1*s),y+.8*s],[x+k*(d+1.2*s),y+.7*s]]),c);fill(ov(g,x+k*d,y,.34*s),C.white)}};
const BULL=()=>boss(g=>{const L=.5,h='#6b4030',d='#4d2c26';
  for(const i of[0,1])part(g,'leg'+i,g=>{const x=i?10.8:4.4;ink(rr(g,x,12,2.8,5.2,.8),d,L);fill(rr(g,x+.2,15.9,2.4,1.2,.4),C.ink)});ink(ov(g,9,10,7.2,5.2),h,L);ink(rr(g,3,7,12,4.6,2),C.foeDk,L);for(const x of[4.4,13.6])ink(poly(g,[[x-.8,7.4],[x,5],[x+.8,7.4]]),C.steel,.4);
  part(g,'head',g=>{for(const k of[-1,1]){g.beginPath();g.moveTo(9+k*3,6);g.quadraticCurveTo(9+k*8,6.4,9+k*7.6,.8);g.quadraticCurveTo(9+k*5.6,3.6,9+k*2.6,3.2);g.closePath();ink(g,C.white,L);ink(ov(g,9+k*4.6,7.4,1.6,.9,k*.4),h,.4)}
  ink(poly(g,[[5.2,4.2],[12.8,4.2],[12,10.4],[10.6,13.4],[7.4,13.4],[6,10.4]]),h,L);fill(poly(g,[[5.7,4.6],[12.3,4.6],[10.6,7],[7.4,7]]),C.foe);ink(rr(g,6.6,10.6,4.8,3.2,1.4),'#d99a7c',.4);for(const x of[7.9,10.1])fill(ov(g,x,12,.5,.4),C.ink);
  g.beginPath();g.arc(9,13.7,1,0,Math.PI);g.lineWidth=.55;g.strokeStyle=C.gold;g.stroke();glare(g,9,8.2,1.9,C.gold,.8)})});
const SCARECROW=()=>boss(g=>{const L=.5,st='#f2d26c';
  for(const i of[0,1])part(g,'leg'+i,g=>ink(rr(g,i?10.2:6.4,12.4,1.6,5.1,.4),C.wood,.4));for(const k of[-1,1])part(g,k>0?'armR':'armL',g=>{for(let i=-2;i<3;i++)line(g,[[9+k*6.6,9.6],[9+k*8.6,9.6+i*.8]],st,.5);ink(poly(g,[[9+k*3,7.6],[9+k*7.2,8.4],[9+k*7,11],[9+k*3.4,11.2]]),C.goodDk,L)});
  ink(poly(g,[[5,7.6],[13,7.6],[14,15.4],[12.2,14.4],[10.8,16],[9,14.6],[7.2,16],[5.8,14.4],[4,15.4]]),C.goodDk,L);ink(rr(g,9.4,10.4,2.6,2.6,.2),C.hot,.3);ink(rr(g,6,12,2,2,.2),C.gold,.3);for(let i=-3;i<4;i++)line(g,[[9+i,7.4],[9+i*1.3,8.8]],st,.5);
  part(g,'head',g=>{ink(ov(g,9,5.2,3.5,3.3),'#d8b483',L);glare(g,9,5,1.5,C.hot,.75);line(g,[[6.9,7],[11.1,7]],C.ink,.45);for(let i=0;i<5;i++)line(g,[[7.2+i*.9,6.5],[7.2+i*.9,7.5]],C.ink,.3);
  ink(ov(g,9,2.9,6.4,1.1),'#c9962f',L);ink(poly(g,[[5.8,2.8],[7.6,.5],[10,.4],[12.2,2.8]]),'#e0b64a',L);fill(poly(g,[[6,2.7],[6.6,1.9],[11.6,1.9],[12,2.7]]),C.foe)})});
const TREANT=()=>boss(g=>{const L=.5,w='#7a5136',d='#573826';
  for(const i of[0,1])part(g,'leg'+i,g=>ink(poly(g,[[8.8,12.6],[8.6,17.2],[5.6,16.8],[4,17.5],[1.8,17.4],[4,15.6],[5,12.6]].map(([x,y])=>[i?18-x:x,y])),d,L));
  for(const k of[-1,1])part(g,k>0?'armR':'armL',g=>{line(g,[[9+k*4,9.4],[9+k*7,10.6],[9+k*7.4,13.6]],C.ink,2.6);line(g,[[9+k*4,9.4],[9+k*7,10.6],[9+k*7.4,13.6]],w,1.6);ink(ov(g,9+k*7.4,13.8,1.3),w,.4)});
  ink(poly(g,[[5,5.6],[13,5.6],[13.8,11],[12.8,15.4],[5.2,15.4],[4.2,11]]),w,L);for(const x of[5.6,12.4])line(g,[[x,8],[x+.3,12],[x-.2,14.6]],d,.5);
  for(const[x,y,r]of[[4,4.6,2.9],[14,4.6,2.9],[9,3.4,3.3],[6.4,3,2.6],[11.6,3,2.6]])ink(ov(g,x,y,r,r*.86),C.goodDk,.45);for(const[x,y,r]of[[4,4,2],[14,4,2],[9,2.7,2.4],[6.4,2.4,1.8],[11.6,2.4,1.8]])fill(ov(g,x,y,r,r*.7),C.good);
  glare(g,9,8.9,2.1,C.acid);part(g,'mouth',g=>{ink(poly(g,[[6.2,11.4],[11.8,11.4],[11,13.8],[9,13.2],[7,13.8]]),C.ink,.2);maw(g,6.5,11.5,11.4,1,4)});line(g,[[4.4,13],[13.6,10]],C.ink,.9);line(g,[[4.4,13],[13.6,10]],C.foe,.5)});
const CRUSHER=()=>boss(g=>{const L=.5;
  for(const i of[0,1])part(g,'leg'+i,g=>ink(rr(g,i?12.8:1.2,7.6,4,9.8,1.2),C.coal,L));part(g,'tread',g=>{for(const x of[1.2,12.8])for(let y=8.8;y<17;y+=1.5)line(g,[[x+.4,y],[x+3.6,y]],C.ink,.5)});for(const x of[4.4,12.6]){ink(rr(g,x,.8,1,4.4,.3),C.slate,.4);fill(ov(g,x+.5,.8,.7,.4),C.ink)}
  ink(rr(g,4,3,10,10,1.4),'#e0a030',L);ink(rr(g,5,3.8,8,3.4,.8),C.ink,.3);glare(g,9,5.6,2,C.hot,.95);fill(rr(g,4.6,7.8,8.8,1,.3),C.white);for(let i=0;i<5;i++)line(g,[[5.4+i*1.6,9.2],[5.4+i*1.6,11]],C.ink,.6);
  part(g,'head',g=>{ink(poly(g,[[1,11.4],[17,11.4],[16.4,16.4],[1.6,16.4]]),C.steel,L);for(let i=0;i<6;i++)fill(poly(g,[[2+i*2.5,11.7],[3.2+i*2.5,11.7],[2+i*2.5,13.6],[.9+i*2.5+.4,13.6]]),i%2?C.ink:C.gold);maw(g,1.6,16.4,15,2.6,7)})});
const HOUND=()=>boss(g=>{const L=.5;
  for(const x of[3.6,11.2])part(g,x>9?'leg1':'leg0',g=>{ink(rr(g,x,10.4,3.2,6.6,1),C.slate,L);ink(rr(g,x-.4,15.8,4,1.7,.6),C.coal,.4);fill(ov(g,x+1.6,12.4,.7),C.squadHi)});ink(rr(g,4,7.6,10,6,2.6),C.coal,L);
  line(g,[[4.6,13.2],[13.4,13.2]],C.neon,.7);part(g,'head',g=>{for(const k of[-1,1])ink(poly(g,[[9+k*2.4,4],[9+k*5.6,.5],[9+k*5.8,5.4]]),C.foeDk,L);ink(poly(g,[[4,3.6],[9,2.4],[14,3.6],[14.2,7.6],[12,10.4],[6,10.4],[3.8,7.6]]),C.steel,L);fill(poly(g,[[5,4],[9,3],[13,4],[11,5],[7,5]]),C.white);
  glare(g,9,6.2,2.5,C.foe);ink(rr(g,5.8,8,6.4,5,1.2),C.coal,L);ink(ov(g,9,8.5,1.1,.7),C.ink,.2)});part(g,'mouth',g=>{fill(rr(g,6.4,9.8,5.2,2.6,.5),C.ink);maw(g,6.5,11.5,9.8,1.3,5);maw(g,6.5,11.5,12.4,-1.1,5);})});
const CRAB=()=>boss(g=>{const L=.5;
  for(const k of[-1,1])for(let i=0;i<3;i++)part(g,'leg'+((i+(k>0))%2),g=>{const p=[[9+k*5,11+i],[9+k*(7.6-i*.6),12+i*1.2],[9+k*(8-i),15.6+i*.7]];line(g,p,C.ink,1.7);line(g,p,C.foeDk,.9)});
  for(const k of[-1,1])part(g,k>0?'armR':'armL',g=>{line(g,[[9+k*5,9],[9+k*6.6,6.6]],C.ink,2);line(g,[[9+k*5,9],[9+k*6.6,6.6]],C.foe,1.2);g.beginPath();g.arc(9+k*6,4,2.7,k>0?-.9:Math.PI+.9-5,k>0?4.1:Math.PI+.9);g.lineTo(9+k*5.6,4.4);g.closePath();ink(g,C.foe,L);line(g,[[9+k*7,5.8],[9+k*7.9,4.4]],C.hot,.5)});
  for(const x of[7.2,10.8]){line(g,[[x,8],[x,5]],C.ink,1.3);line(g,[[x,8],[x,5]],C.steel,.6);ink(ov(g,x,4.6,1.3),C.gold,.4);fill(ov(g,x+(x<9?.3:-.3),4.8,.6),C.ink)}
  ink(ov(g,9,11.6,6.6,4.4),C.foe,L);g.globalAlpha=.4;fill(ov(g,7,9.2,3,1,-.2),C.white);g.globalAlpha=1;for(const x of[4,6.5,11.5,14])fill(ov(g,x,10.6,.4),C.ink);part(g,'mouth',g=>{ink(rr(g,6,12.4,6,2,.9),C.ink,.2);maw(g,6.2,11.8,12.4,1.1,5)});line(g,[[3.4,8.6],[14.6,8.6]],C.steel,.6)});
const FOREMAN=()=>boss(g=>{const L=.5;
  for(const i of[0,1])part(g,'leg'+i,g=>ink(rr(g,i?10.2:4.6,13,3.2,4.4,.6),C.coal,L));ink(rr(g,12.4,2,2.2,6,.4),C.coal,L);glow(g,13.5,1.8,2,C.hot,.9);for(const x of[.8,14.2])part(g,x>9?'armR':'armL',g=>{ink(rr(g,x,7.8,3,6,1.2),C.slate,L);ink(ov(g,x+1.5,14.2,1.5),C.coal,.4)});
  ink(rr(g,3.6,6.8,10.8,8.2,2),C.slate,L);for(const[x,y]of[[4.6,7.9],[13.4,7.9],[4.6,14],[13.4,14]])fill(ov(g,x,y,.35),C.ink);glow(g,9,11.4,4.4,C.hot,.9);ink(rr(g,5.8,8.8,6.4,5.2,2.2),C.hot,.5);fill(poly(g,[[6.6,13.6],[7.4,11],[8.4,12.4],[9.2,9.8],[10.2,12.2],[11,11.2],[11.4,13.6]]),C.gold);for(const x of[7.4,9,10.6])line(g,[[x,8.8],[x,14]],C.ink,.45);
  part(g,'head',g=>{ink(rr(g,5.4,1.6,7.2,6,2.2),C.coal,L);ink(rr(g,6.2,3.4,5.6,2,.6),C.ink,.2);glare(g,9,4.4,1.3,C.hot,.7);ink(rr(g,4.8,.8,8.4,1.8,.9),C.gold,.4);for(const x of[7.4,9,10.6])line(g,[[x,6],[x,7]],C.steel,.4)})});
const GATEKEEPER=()=>boss(g=>{const L=.5;
  for(const i of[0,1])part(g,'leg'+i,g=>ink(rr(g,i?10:5,12.4,3,5,.7),C.coal,L));ink(rr(g,4,6.6,10,8,1.6),C.slate,L);for(const x of[2.4,12.6])ink(ov(g,x+1.5,7.6,2.3,1.9),C.steel,L);
  part(g,'head',g=>{ink(rr(g,5.4,1.2,7.2,6.4,1.4),C.steel,L);fill(rr(g,6,1.7,6,.9,.3),C.white);fill(rr(g,6,3.8,6,1.5,.4),C.ink);glare(g,9,4.5,1.6,C.foe,.75);for(const x of[7.6,9,10.4])line(g,[[x,5.9],[x,7]],C.ink,.4);ink(poly(g,[[8.2,1.4],[9,-.2],[9.8,1.4]]),C.foe,.35)});
  part(g,'armL',g=>{ink(rr(g,.6,6.6,7.6,10,1),C.coal,L);ink(rr(g,1.4,7.4,6,8.4,.6),C.slate,.3);for(let i=0;i<4;i++)fill(poly(g,[[1.6+i*1.5,14.2],[2.5+i*1.5,14.2],[1.9+i*1.5,15.6],[1.6+i*1.5-.2,15.6]]),C.gold);ink(poly(g,[[4.4,8.2],[6.2,9.6],[4.4,12.8],[2.6,9.6]]),C.foe,.4);});
  part(g,'armR',g=>{line(g,[[14.2,8.2],[14.8,12.8]],C.ink,2.9);line(g,[[14.2,8.2],[14.8,12.8]],C.slate,1.9);ink(ov(g,14.8,13.2,1.4),C.steel,.4);ink(ov(g,14.1,7.6,2.2,1.8),C.steel,L)})});
const DRAGON=()=>boss(g=>{const L=.5;
  for(let i=4;i>=0;i--)part(g,'seg'+(4-i),g=>{const y=9+i*1.9,x=9+Math.sin(i*1.5)*1.6;ink(ov(g,x,y,5.4-i*.5,2.2),i%2?C.violet:C.neon,L);fill(ov(g,x,y+.5,2.6,.8),C.gold)});
  part(g,'head',g=>{for(let i=0;i<11;i++){const a=Math.PI*(.95+i/10*1.1);ink(poly(g,[[9+Math.cos(a-.14)*5,7+Math.sin(a-.14)*4.2],[9+Math.cos(a)*8.6,7+Math.sin(a)*6.8],[9+Math.cos(a+.14)*5,7+Math.sin(a+.14)*4.2]]),i%2?C.gold:C.hot,.35)}
  for(const k of[-1,1]){const p=[[9+k*2.6,3.6],[9+k*3.8,1.2],[9+k*5.6,.6]];line(g,p,C.ink,1.5);line(g,p,C.squadHi,.8);const q=[[9+k*3.6,10],[9+k*7,9],[9+k*8.2,12]];line(g,q,C.ink,.8);line(g,q,C.acid,.4)}
  ink(poly(g,[[4,5],[9,3],[14,5],[14,9],[12.4,12.6],[5.6,12.6],[4,9]]),C.neon,L);fill(poly(g,[[5.4,5.4],[9,4],[12.6,5.4],[9,7]]),'#ffa0ec');for(const k of[-1,1]){ink(ov(g,9+k*2.6,7,1.5,1.3),C.gold,.4);fill(ov(g,9+k*2.3,7.2,.5,.9),C.ink);line(g,[[9+k*4.4,5.2],[9+k*1.4,6.1]],C.ink,.7)}for(const x of[7.8,10.2])fill(ov(g,x,8.7,.45,.3),C.ink)});
  part(g,'mouth',g=>{ink(rr(g,5.4,9.4,7.2,3.8,1.2),C.ink,.3);maw(g,5.7,12.3,9.5,1.4,6);maw(g,5.7,12.3,13.1,-1.2,6)})});
const DRONE=()=>boss(g=>{const L=.5;
  for(const k of[-1,1])for(const y of[4.4,10.8]){line(g,[[9,7.8],[9+k*6,y]],C.ink,1.7);line(g,[[9,7.8],[9+k*6,y]],C.slate,.9);part(g,'rotor',g=>{g.globalAlpha=.4;fill(ov(g,9+k*6,y-.8,2.9,1),C.squadHi);g.globalAlpha=1;line(g,[[9+k*6-2.6,y-.8],[9+k*6+2.6,y-.8]],C.white,.35)});ink(ov(g,9+k*6,y,.9),C.foe,.4)}
  ink(poly(g,[[7.6,12],[10.4,12],[9,17.2]]),C.gold,L);ink(ov(g,9,8.4,5,4.8),C.coal,L);for(const y of[11,12.2])line(g,[[5.8,y],[12.2,y]],C.gold,.7);ink(ov(g,9,7.6,3.2),C.ink,.3);glow(g,9,7.6,3.4,C.foe,1);fill(ov(g,9,7.6,1.9),C.foe);fill(ov(g,9,7.6,.8),C.white);line(g,[[5,4.8],[8.4,6]],C.ink,.8);line(g,[[13,4.8],[9.6,6]],C.ink,.8);g.globalAlpha=.5;fill(ov(g,7.2,4.8,1.6,.5,-.4),C.white);g.globalAlpha=1});
const TRAIN=()=>boss(g=>{const L=.5;
  ink(rr(g,2,.8,14,15.4,3.2),C.steel,L);fill(rr(g,2.5,10.2,13,1.8,0),C.foe);fill(rr(g,3.6,1.3,10.8,.8,.4),C.white);ink(rr(g,5.6,1.8,6.8,1.7,.4),C.ink,.2);for(let i=0;i<5;i++)fill(rr(g,6.3+i*1.15,2.2,.7,.9,.1),C.hot);
  ink(rr(g,3.4,4.2,11.2,4.8,1),C.ink,.3);fill(poly(g,[[4,4.6],[7,4.6],[5,8.6],[4,8.6]]),'#3b4580');glare(g,9,6.8,2.6,C.squadHi,1.15);
  for(const x of[4.2,13.8]){glow(g,x,11.1,2.6,C.gold,.9);ink(ov(g,x,11.1,1.2),C.white,.4)}part(g,'mouth',g=>{ink(rr(g,1.4,13,15.2,3.4,.8),C.coal,L);maw(g,2,16,13.2,2.2,8)});for(const x of[3,12.6])ink(rr(g,x,16.2,2.4,1.3,.4),C.ink,.2)});
const GATOR=()=>boss(g=>{const L=.5,c='#3f9a5a',d='#2a6b48';
  for(const x of[2.6,12])part(g,x>9?'leg1':'leg0',g=>{ink(rr(g,x,11.6,3.4,5.4,1.2),d,L);for(let i=0;i<3;i++)fill(poly(g,[[x+.3+i,16.6],[x+1+i,16.6],[x+.6+i,17.7]]),C.white)});ink(ov(g,9,10.4,7,5.6),d,L);fill(ov(g,9,12.6,4.2,3),'#b9d88a');
  ink(rr(g,4,7.6,10,1.8,.8),C.ink,.3);for(let i=0;i<5;i++)fill(ov(g,5+i*2,8.5,.5),i%2?C.neon:C.squadHi);part(g,'head',g=>{ink(poly(g,[[3.8,2.8],[14.2,2.8],[13.6,7],[12.8,12.6],[5.2,12.6],[4.4,7]]),c,L);for(const[x,y]of[[7,6],[11,6],[8,8],[10.2,8.2],[9,5]])fill(ov(g,x,y,.5),d);
  for(const x of[5.8,12.2]){ink(ov(g,x,2.5,1.8),c,.45);ink(ov(g,x,2.4,1.1),C.gold,.3);fill(ov(g,x,2.5,.3,.9),C.ink)}for(const x of[7.8,10.2])fill(ov(g,x,9.6,.5,.4),C.ink)});
  part(g,'mouth',g=>{ink(rr(g,4.8,10.8,8.4,3.2,1.2),C.ink,.3);maw(g,5,13,10.9,1.4,7);maw(g,5,13,13.9,-1.2,7)})});
const CHAIRMAN=()=>boss(g=>{const L=.5;
  for(const i of[0,1])part(g,'leg'+i,g=>{ink(rr(g,i?9.6:5.4,12.6,3,4.8,.6),C.ink,L);fill(rr(g,i?10.1:5.9,16.2,2,.5,.2),C.slate)});for(const x of[1.4,13.6])part(g,x>9?'armR':'armL',g=>{ink(rr(g,x,7.4,3,6.6,1.4),C.coal,L);ink(ov(g,x+1.5,14.2,1.3),x<9?C.skin:C.steel,.4)});
  ink(poly(g,[[3.4,7],[14.6,7],[13.6,15],[4.4,15]]),C.coal,L);ink(poly(g,[[6.8,7],[11.2,7],[9,12]]),C.white,.35);ink(poly(g,[[8.4,7.4],[9.6,7.4],[10,11],[9,12.4],[8,11]]),C.foe,.3);for(const x of[4.6,12.4])line(g,[[x,8],[x+.3,14]],C.slate,.35);
  part(g,'head',g=>{ink(rr(g,5,1,8,6.8,2.8),C.skin,L);g.save();rr(g,5,1,8,6.8,2.8).clip();g.fillStyle=C.steel;g.fillRect(9.2,0,5,9);g.fillStyle='#e8ecf4';g.fillRect(4,0,10,2.6);g.restore();line(g,[[9.2,2.6],[9.2,7.6]],C.ink,.3);
  fill(ov(g,7.2,4.6,.9,.7),C.white);fill(ov(g,7.3,4.7,.4),C.ink);glow(g,11.1,4.6,2.2,C.foe,1);fill(ov(g,11.1,4.6,.8),C.foe);line(g,[[5.8,3.2],[8.2,4]],C.ink,.5);line(g,[[12.4,3.2],[10,4]],C.ink,.5);ink(rr(g,7,6,4,.9,.3),C.white,.25);for(const x of[8,9,10])line(g,[[x,6],[x,6.9]],C.ink,.2)})});

/* weapons, 22x34, gripped at (11,27), head at the top */
const tool=(grip,fn)=>art(22,34,g=>{line(g,[[11,32],[11,3]],C.ink,3.4);line(g,[[11,31.6],[11,3.4]],grip,1.7);for(const y of[24,26,28])line(g,[[10,y],[12,y+.8]],C.ink,.6);fn(g)},10);
const axe=(blade,edge,grip,shine)=>tool(grip,g=>{if(shine)glow(g,11,9,11,edge,.7);
  for(const d of[-1,1]){g.beginPath();g.moveTo(11+d*1.2,6);g.quadraticCurveTo(11+d*5,5,11+d*8.6,1.4);g.quadraticCurveTo(11+d*11,9,11+d*8.6,16.6);g.quadraticCurveTo(11+d*5,13,11+d*1.2,12);g.closePath();ink(g,blade,1.2);
    g.beginPath();g.moveTo(11+d*8.4,2.6);g.quadraticCurveTo(11+d*10.4,9,11+d*8.4,15.4);g.quadraticCurveTo(11+d*8.2,9,11+d*8.4,2.6);fill(g,edge)}
  ink(rr(g,9.4,5,3.2,8,1),C.coal,.8)});
const AXE=axe(C.steel,C.white,C.wood),NEONAXE=axe(C.coal,C.neon,C.slate,1);
const SCYTHE=tool(C.wood,g=>{g.beginPath();g.moveTo(12,3);g.quadraticCurveTo(0,-1,.8,15);g.quadraticCurveTo(4,6,12,7.4);g.closePath();ink(g,C.steel,1.2);line(g,[[11,4],[4,4.6],[1.6,11]],C.white,.7)});
const LOG=tool(C.woodDk,g=>{ink(rr(g,6,1.4,10,17,3.4),'#7a5136',1.2);fill(ov(g,11,3.6,3.6,1.6),'#d8b483');for(const x of[8.4,13.4])line(g,[[x,7],[x+.3,16]],C.woodDk,.8);ink(ov(g,6.4,11,2,1.3),C.good,.6)});
const HAMMER=tool(C.wood,g=>{glow(g,11,8,11,C.hot,.5);ink(rr(g,1.6,2.6,18.8,11,1.6),C.slate,1.2);fill(rr(g,2.6,3.6,16.8,2,.8),C.steel);for(const x of[1.6,17])ink(rr(g,x,2.2,3.4,11.8,1),C.hot,.8)});
const MACE=tool(C.slate,g=>{for(let i=0;i<8;i++){const a=i/8*6.283;ink(poly(g,[[11+Math.cos(a-.3)*5,8.4+Math.sin(a-.3)*5],[11+Math.cos(a)*9,8.4+Math.sin(a)*8],[11+Math.cos(a+.3)*5,8.4+Math.sin(a+.3)*5]]),C.white,.8)}ink(ov(g,11,8.4,6),C.steel,1.2);fill(ov(g,9,6.2,2,1.2,-.5),C.white)});

/* every boss. n: name. art: how it is drawn (art(1): set free). arm: weapon; without one it rams or bites. crack: colour of its cracks.
   off: pieces [x,y,r] that break off, when a third and then two thirds of its health is gone.
   sh, hd: shoulder and hand of the weapon arm. mo: top of the mouth. mv: moves without legs (tread, roll, fly, coil).
   w: seconds to wind up a blow. c: share of the squad a blow takes. b: blows in a row */
const BOSSES={
  captain:{n:'Red Captain',sh:[14.5,8.6],hd:[14.5,14],art:CAPTAIN,arm:AXE,crack:C.hot,off:[[4,1,1.4],[12.6,.8,1.5]],w:.8,c:.22,b:1},
  bull:{n:'Iron Bull',art:BULL,crack:C.hot,off:[[1.6,1.4,1.6],[15.6,9,1.5]],w:.85,c:.24,b:1},
  scarecrow:{n:'The Scarecrow',sh:[12,9],hd:[16.6,9.7],art:SCARECROW,arm:SCYTHE,crack:C.gold,off:[[2.6,3,1.6],[14,14.8,1.7]],w:.8,c:.26,b:1},
  treant:{n:'Old Oak',sh:[13,9.4],hd:[16.4,13.8],mo:[9,11.4],art:TREANT,arm:LOG,crack:C.acid,off:[[2.6,3.6,2],[14.8,5.2,1.9]],w:.95,c:.3,b:1},
  warlord:{n:'The Warlord',sh:[14.6,10.2],hd:[15.2,13.7],art:WARLORD,arm:AXE,crack:C.hot,off:[[1.7,1.5,1.9],[14.8,8.4,1.5]],w:.85,c:.3,b:1},
  yeti:{n:'Yeti',sh:[15,8.6],hd:[15.2,14.8],art:yetiArt,arm:axe(C.squad,C.squadHi,C.steel,1),crack:C.foe,off:[[1,8.4,1.3],[17,13.4,1.4]],w:.8,c:.24,b:2},
  golem:{n:'Golem',sh:[15.4,8.4],hd:[15.6,15],art:golemArt,arm:axe(C.coal,C.hot,C.woodDk,1),crack:C.gold,off:[[4.4,1.8,1.7],[16.9,8.4,1.6]],w:1.05,c:.4,b:1},
  worm:{n:'Sand Worm',mo:[9,6.8],mv:'coil',art:wormArt,crack:C.foe,off:[[1,6.6,1.6],[16.6,10.6,1.9]],w:.7,c:.28,b:1},
  crusher:{n:'The Crusher',mv:'tread',art:CRUSHER,crack:C.hot,off:[[4.6,1,1.4],[16.6,12,1.8]],w:.95,c:.36,b:1},
  hound:{n:'Guard Dog',mo:[9,9.6],art:HOUND,crack:C.squadHi,off:[[3.6,1.2,1.6],[14.4,9,1.5]],w:.6,c:.2,b:2},
  crab:{n:'Dock Crab',sh:[14,9],hd:[15,4],mo:[9,12.4],art:CRAB,crack:C.squadHi,off:[[1.4,3,1.8],[15,11.4,1.6]],w:.7,c:.22,b:2},
  foreman:{n:'The Foreman',sh:[15.7,8.8],hd:[15.7,14.2],art:FOREMAN,arm:HAMMER,crack:C.gold,off:[[13.6,2,1.8],[2.4,9,1.6]],w:1,c:.38,b:1},
  gatekeeper:{n:'The Gatekeeper',sh:[14.2,8],hd:[14.8,13.2],art:GATEKEEPER,arm:MACE,crack:C.hot,off:[[1.4,15.4,1.8],[13,2,1.6]],w:.9,c:.34,b:1},
  dragon:{n:'Parade Dragon',mo:[9,9.4],mv:'coil',art:DRAGON,crack:C.squadHi,off:[[3,2,1.8],[15.4,6,1.7]],w:.7,c:.3,b:1},
  drone:{n:'The Eye',mv:'fly',art:DRONE,crack:C.squadHi,off:[[3,3.6,1.8],[15,10.6,1.8]],w:.55,c:.2,b:2},
  train:{n:'The Last Train',mo:[9,13],mv:'roll',art:TRAIN,crack:C.gold,off:[[2.8,2,1.8],[15.4,13.6,1.8]],w:1,c:.42,b:1},
  gator:{n:'Sewer King',mo:[9,10.8],art:GATOR,crack:C.acid,off:[[4.6,1.4,1.4],[14.6,12,1.8]],w:.65,c:.26,b:2},
  chairman:{n:'The Chairman',sh:[15.1,8.4],hd:[15.1,14.2],art:CHAIRMAN,arm:axe(C.gold,C.white,C.ink,1),crack:C.squadHi,off:[[12.4,1.6,1.7],[2.6,9.4,1.5]],w:.75,c:.32,b:1},
  mech:{n:'The Machine',sh:[15.8,9],hd:[15.8,15],art:mechArt,arm:axe(C.slate,C.squadHi,C.coal,1),crack:C.squadHi,holes:1,off:[[5.4,.8,1.3],[14.4,3,1.7]],w:.62,c:.26,b:1},
  rook:{n:'Rook',sh:[14.6,10.2],hd:[15.2,13.7],art:()=>warlord({cape:C.violet,mail:C.ink,mailHi:C.coal,gem:C.neon,face:C.foeDk,helm:C.ink,trim:C.neon,horn:C.neon}),arm:NEONAXE,crack:C.neon,off:[[1.7,1.5,1.9],[14.8,8.4,1.5]],w:.75,c:.32,b:2},
  king:{n:'The Crown',sh:[14.6,10.2],hd:[15.2,13.7],art:KING,arm:axe(C.gold,C.white,C.foeHat,1),crack:C.squadHi,off:[[16.4,1.5,1.9],[3.2,8.6,1.5]],w:.75,c:.3,b:2}};
const DRAWN=new Map(),bossArt=(type,calm)=>{const id=type+(calm?'+':'');let c=DRAWN.get(id);if(!c)DRAWN.set(id,c=BOSSES[type].art(calm));return c}; // drawn when first needed
const LIT=new Map(),litOf=s=>{let w=LIT.get(s);if(!w)LIT.set(s,w=lit(s));return w}; // hit flashes, made when first needed

/* damage: a battered copy of a sprite. bites: [x,y,r] pieces knocked off the outline, in sprite units */
function battered(s,n,bites,seed,crack,glowing){const c=copyOf(s),g=c.getContext('2d'),k=s.width/s.w,R=rng(seed),W0=s.w;g.scale(k,k);g.lineCap=g.lineJoin='round';
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<n*3;i++){g.globalAlpha=.3;fill(ov(g,W0*(.12+R()*.76),s.h*(.12+R()*.76),W0*(.04+R()*.06),W0*(.03+R()*.04),R()*3),C.ink)}g.globalAlpha=1; // scorch marks
  for(let i=0;i<n*3;i++){let x=W0*(.15+R()*.7),y=s.h*(.15+R()*.7),a=R()*6.28;const p=[[x,y]];for(let j=0;j<3+n;j++){a+=(R()-.5)*1.7;x+=Math.cos(a)*W0*.055;y+=Math.sin(a)*W0*.055;p.push([x,y])}
    line(g,p,C.ink,W0*.026);line(g,p,crack,W0*.011)}
  for(let i=0;i<n*2;i++){const x=W0*(.15+R()*.7),y=s.h*(.2+R()*.6);fill(ov(g,x,y,W0*.022),C.ink);if(glowing)fill(ov(g,x,y,W0*.011),C.hot)} // bullet holes
  for(const[x,y,r]of bites){const jag=m=>{g.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283,q=r*m*(i%2?1.18:.84);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
    g.globalCompositeOperation='source-atop';jag(1.22);fill(g,C.ink);g.globalCompositeOperation='destination-out';jag(1);g.fill()}
  return c}
const HURT=new Map(),hurtLevel=(hp,mh)=>hp>mh*.67?0:hp>mh*.34?1:2;
const wreck=(c,type,n)=>typeof type==='number'?battered(c,n,n>1?[[5,1,2]]:[],31,type?C.squadHi:C.hot):battered(c,n,BOSSES[type].off.slice(0,n),11+type.length*3,BOSSES[type].crack,BOSSES[type].holes);
/* the moving parts of a boss, or of a brute (type 0 country, 1 city), as battered as its level n says. The same marks land on every part, so they line up */
function rigOf(type,n=0,calm){const id=type+(calm?'+':'')+':'+n;let r=HURT.get(id);if(r)return r;
  if(n){r={};const o=rigOf(type,0,calm);for(const k in o)r[k]=wreck(o[k],type,n)}
  else{const b=typeof type==='number';RIG={};r={body:b?art(24,26,g=>bruteShape(g,0,P_BRUTE[type]),8):BOSSES[type].art(calm)};const parts=RIG;RIG=null;
    for(const k in parts)r[k]=art(b?24:18,b?26:18,g=>{for(const[fn,m]of parts[k]){g.setTransform(m);fn(g)}},b?8:24)}
  HURT.set(id,r);return r}
const BRUTE_RIG={sh:[20,12.4],hd:[20,20.4],crack:C.hot};
const crackOf=e=>e.k==='B'?BOSSES[e.type].crack:C.hot;

/* the Gatling gun on the pickup and the title screen, 12x26; four frames make the barrels spin */
const GAT=[0,1,2,3].map(f=>art(12,26,g=>{
  ink(rr(g,1.4,16,9.2,8.6,2),C.slate,1);fill(rr(g,2.2,16.8,7.6,1.6,.7),C.steel);ink(rr(g,9,18.4,2.6,4.6,.6),C.goldDk,.7);ink(rr(g,.6,19,1.8,3.4,.6),C.coal,.7);
  fill(rr(g,2.6,1.2,6.8,15.6,1),C.ink);for(let i=0;i<4;i++){const u=((i+f/4)/4)*Math.PI,x=6-Math.cos(u)*2.7,w=.5+Math.sin(u)*.75;fill(rr(g,x-w/2,1.6,w,14.8,.3),Math.sin(u)>.7?C.white:C.steel)}
  ink(rr(g,2,3.4,8,1.7,.5),C.coal,.6);ink(rr(g,2,9.6,8,1.7,.5),C.coal,.6);ink(rr(g,1.8,14.4,8.4,2.4,.6),C.gold,.7)}));

/* bullets: pre-drawn so hundreds on screen stay cheap */
const tracer=(w,h,core,halo)=>art(w,h,g=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,halo);q.addColorStop(1,halo+'00');fill(rr(g,0,0,w,h,w/2),q);fill(rr(g,w*.28,h*.03,w*.44,h*.45,w*.22),core)});
const SHOT=tracer(2.4,8,C.white,C.gold),GSHOT=tracer(3.4,15,'#fff3c4',C.hot);
const FLASH=[7,8].map((n,i)=>art(16,16,g=>{glow(g,8,8,8,C.hot,.75);const s=(r,c)=>{g.beginPath();for(let k=0;k<n*2;k++){const a=k/n*Math.PI+i*.3,q=k%2?r*.42:r*(k%4?.8:1);g.lineTo(8+Math.cos(a)*q,8+Math.sin(a)*q)}g.closePath();fill(g,c)};s(6.4,C.gold);s(3.8,C.white)}));

/* pickups and icons */
const LOCK=art(18,20,g=>{g.beginPath();g.arc(9,7.5,4.4,Math.PI,0);g.lineTo(13.4,11);g.moveTo(4.6,7.5);g.lineTo(4.6,11);g.lineWidth=3.4;g.strokeStyle=C.ink;g.stroke();g.lineWidth=1.8;g.strokeStyle=C.steel;g.stroke();
  ink(rr(g,2,9,14,10,2.2),C.gold,1.2);fill(rr(g,3.2,10,11.6,1.4,.6),C.white);fill(rr(g,2.6,16.6,12.8,1.8,.8),C.goldDk);fill(ov(g,9,13.2,1.5),C.ink);fill(rr(g,8.3,13.4,1.4,3.2,.6),C.ink)});
const noteArt=c=>art(14,14,g=>{line(g,[[5.2,11],[5.2,2.8],[11.4,1.6],[11.4,9.6]],c,1.5);fill(ov(g,3.7,11,2,1.5,-.3),c);fill(ov(g,9.9,9.7,2,1.5,-.3),c)});
const NOTE_ON=noteArt(C.white),NOTE_OFF=noteArt(C.slate);
const GUNBOX=art(30,30,g=>{glow(g,15,15,15,C.gold,.8);ink(ov(g,15,15,10.5),C.hot,1.4);g.lineWidth=1.6;g.strokeStyle=C.gold;ov(g,15,15,8.9).stroke();g.globalAlpha=.35;fill(ov(g,12,9.6,4.6,2,-.4),C.white);g.globalAlpha=1;
  g.save();g.translate(15,15);g.rotate(.7);g.drawImage(copyOf(GAT[0]),-3.7,-8,7.4,16);g.restore()});
let PLUS=null; // drawn on first use so it picks up the web font
const plusArt=()=>art(19,17,g=>{ink(rr(g,1.3,1.3,16.4,14.2,2.6),C.squadDk,1.2);fill(rr(g,2.2,2.2,14.6,12.4,2),C.squad);fill(rr(g,2.2,8.6,14.6,6,[0,0,2,2]),C.squadDk);fill(rr(g,2.8,2.6,13.4,1.5,.7),C.squadHi);say('+1',9.4,9,10.5,C.white,'center',{g,ol:C.ink,lw:1.8})});

/* stage scenery; soft contact shadows, anchored at the bottom */
const shade=(g,x,y,rx)=>{g.globalAlpha=.28;fill(ov(g,x,y,rx,rx*.28),C.ink);g.globalAlpha=1};
const TREE=art(20,26,g=>{shade(g,10,24,7.5);ink(rr(g,8.5,14,3,9.6,1),C.wood,.8);for(const[x,y,r]of[[5.8,12.4,4.8],[14.2,12.4,4.8],[10,7.4,6]])ink(ov(g,x,y,r),C.goodDk,.9);
  for(const[x,y,r]of[[5.8,11.6,4],[14.2,11.6,4],[10,6.8,5.3],[10,11.5,4]])fill(ov(g,x,y,r),C.good);for(const[x,y,r]of[[8,4.4,2.2],[4.6,10,1.4],[13.2,9.8,1.6]])fill(ov(g,x,y,r,r*.7,-.4),C.goodHi)});
const BUSH=art(12,8,g=>{shade(g,6,6.9,5);for(const[x,r]of[[3.4,2.4],[8.6,2.4],[6,3.1]])ink(ov(g,x,4.6,r),C.goodDk,.8);for(const[x,r]of[[3.4,1.9],[8.6,1.9],[6,2.6]])fill(ov(g,x,4.2,r),C.good);fill(ov(g,5.2,2.8,1.4,.8),C.goodHi);for(const[x,y]of[[3.2,5],[7.4,4.4],[8.8,5.4]])fill(ov(g,x,y,.6),C.foe)});
const ROCK=art(9,7,g=>{shade(g,4.5,6,4);ink(poly(g,[[1.2,5.8],[2,2.8],[4.4,1.2],[7,2.4],[7.9,5.8]]),C.slate,.8);fill(poly(g,[[2.4,3],[4.4,1.6],[5.6,2.2],[3.6,3.8]]),C.steel)});
const FLOW=art(7,9,g=>{line(g,[[3.5,8.4],[3.5,4]],C.goodDk,.7);for(let i=0;i<5;i++){const a=i/5*6.283-1.57;fill(ov(g,3.5+Math.cos(a)*1.5,3.2+Math.sin(a)*1.5,1.05),C.white)}fill(ov(g,3.5,3.2,.9),C.gold)});
const CACTUS=art(14,18,g=>{shade(g,7,16.5,5);for(const[c,w]of[[C.ink,4.6],[C.goodDk,3.2]]){line(g,[[7,15.6],[7,3.6]],c,w);line(g,[[7,10.6],[2.8,9.6],[2.8,6.4]],c,w*.75);line(g,[[7,8.8],[11.2,7.8],[11.2,4.8]],c,w*.75)}
  line(g,[[6.4,14.4],[6.4,3.6]],C.good,1.3);line(g,[[2.5,8.6],[2.5,6.6]],C.good,.9);line(g,[[10.9,7],[10.9,5]],C.good,.9);line(g,[[6,9],[6,4]],C.goodHi,.5);fill(ov(g,7,1.9,1.3),C.foe);for(const y of[5,8,11,13.6])line(g,[[7.9,y],[8.2,y]],C.white,.35)});
const BONES=art(12,7,g=>{shade(g,6,6,4.5);ink(ov(g,6,3.6,2.6,2.2),C.white,.7);ink(rr(g,4.9,4.6,2.2,1.6,.4),C.white,.6);eyes(g,6,3.6,1,.55);line(g,[[3.6,2.6],[1,1.2]],C.ink,1.5);line(g,[[8.4,2.6],[11,1.2]],C.ink,1.5);line(g,[[3.6,2.6],[1,1.2]],C.white,.8);line(g,[[8.4,2.6],[11,1.2]],C.white,.8)});
const MESA=art(21,22,g=>{shade(g,10.5,20,9);ink(poly(g,[[1.6,20],[4,8],[6,3],[15,2.4],[17.4,8.6],[19.4,20]]),'#c4703f',.9);fill(poly(g,[[6.2,3.4],[14.8,2.9],[16,6],[5,6.4]]),'#e89a5c');for(const y of[9,13,16.6])line(g,[[4.4-(y-9)*.2,y],[10,y+.6],[16.8+(y-9)*.2,y-.2]],'#9c5230',.9)});
const PINE=art(18,26,g=>{shade(g,9,24,6);ink(rr(g,7.9,19,2.2,5,.8),C.woodDk,.8);for(const[y,w]of[[13,7.6],[8,6.2],[3.2,4.6]]){ink(poly(g,[[9,y-2],[9+w,y+7],[9-w,y+7]]),C.goodDk,.9);fill(poly(g,[[9,y-1.4],[9+w*.6,y+3.2],[9+w*.2,y+2.2],[9-w*.15,y+3.6],[9-w*.6,y+3]]),C.white)}});
const SNOWMAN=art(12,15,g=>{shade(g,6,13.8,4.5);ink(ov(g,6,10.4,3.9,3.5),C.white,.8);ink(ov(g,6,5,2.8,2.7),C.white,.8);eyes(g,6,4.6,1,.35);fill(poly(g,[[6,5.2],[8.6,5.9],[6,6.1]]),C.hot);ink(rr(g,3.4,6.8,5.2,1.4,.6),C.foe,.5);ink(rr(g,4,.9,4,2,.5),C.coal,.6);fill(ov(g,6,10,.4),C.ink);fill(ov(g,6,11.6,.4),C.ink)});
const ICE=art(13,17,g=>{shade(g,6.5,15.4,5);for(const[p,c]of[[[[2,15],[1.4,9],[4,5.6],[5.6,15]],C.squad],[[[4,15],[4.8,4],[7,.9],[9.4,5],[9.2,15]],C.squadHi],[[[8,15],[9.4,8],[11.4,10],[11.2,15]],C.squad]])ink(poly(g,p),c,.8);fill(poly(g,[[5.6,13],[6,4.4],[7,2.4],[7.2,12]]),C.white)});
const LAMP=art(18,30,g=>{glow(g,9,7,9,C.squadHi,.7);line(g,[[9,28],[9,9]],C.ink,2);line(g,[[9,28],[9,9]],C.slate,.9);line(g,[[6.6,28.4],[11.4,28.4]],C.ink,1.9);ink(rr(g,5.8,4,6.4,4.6,1.6),C.squadHi,.8);fill(rr(g,6.8,4.8,4.4,1.5,.7),C.white)});
function bldg(seed,h,c,trim){const R=rng(seed);return art(20,h,g=>{ink(rr(g,1,2.4,18,h-3,.8),c,1);fill(rr(g,1.5,2.8,17,1.6,.4),trim);g.globalAlpha=.35;fill(rr(g,14.6,4.4,3.9,h-5.6,.3),C.ink);g.globalAlpha=1;
  line(g,[[5,2],[5,.6]],C.ink,.8);for(let y=7;y<h-5;y+=4.2)for(let x=3;x<16;x+=4){const on=R()<.66;fill(rr(g,x,y,2.6,2.6,.3),on?(R()<.6?C.gold:trim):'#151728')}})}
const BLD1=bldg(3,36,C.squadDeep,C.squadHi),BLD2=bldg(9,44,C.foeHat,C.foeHi),BLD3=bldg(14,28,C.coal,C.hot);
const LROCK=art(13,10,g=>{shade(g,6.5,8.8,5.5);ink(poly(g,[[1.2,8.6],[2.4,4],[5.6,1.4],[9.6,2.6],[11.8,8.6]]),C.coal,.9);fill(poly(g,[[2.8,4.4],[5.6,2],[7,2.4],[4.6,5]]),C.slate);line(g,[[6.6,2.6],[7.2,4.6],[6.2,6.2],[7.2,8]],C.hot,1);line(g,[[6.6,2.6],[7.2,4.6],[6.2,6.2],[7.2,8]],C.gold,.4)});
const VENT=art(21,21,g=>{shade(g,10.5,19,9);glow(g,10.5,5,8,C.hot,.8);ink(poly(g,[[1.6,19],[6.4,6],[14.6,6],[19.4,19]]),'#4a2c3e',.9);ink(ov(g,10.5,6,4.2,1.5),C.gold,.7);
  fill(poly(g,[[8,6.6],[10.4,6.8],[10,13],[8.6,15.6],[7.8,12]]),C.hot);fill(poly(g,[[11.6,6.8],[13.4,6.6],[14.6,11],[13.4,12.6]]),C.hot);line(g,[[9.2,7],[9,12.6]],C.gold,.6)});
// a small robot: it goes beside the name of any squad the computer is playing
const ROBOT=art(8,8,g=>{line(g,[[4,2.4],[4,1]],C.ink,1.1);fill(ov(g,4,1,.85),C.gold);fill(rr(g,.2,3.6,7.6,2.4,.8),C.ink);ink(rr(g,1.1,2.4,5.8,5,1.3),C.steel,.8);
  fill(rr(g,1.8,3.5,4.4,1.9,.8),C.ink);fill(ov(g,2.9,4.45,.6),C.goodHi);fill(ov(g,5.1,4.45,.6),C.goodHi);line(g,[[2.9,6.4],[5.1,6.4]],C.ink,.5)},12);
