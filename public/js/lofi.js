/* ---------- the lo-fi look: a room, a window and a beat tape ----------
   Only fetched when the look is on (see LOOK in theme.js and the end of ui.js). It swaps the game's sounds for softer ones, and on a wide
   window it paints a Japanese room around the game, which becomes the screen of an arcade machine. The window shows the place you are in. */
{
/* ---------- for each place: sky (top, middle, horizon), what stands against it, the weather, and the name of the tune on the tape ---------- */
const SKY={
  meadow:['#4b3f8f','#e8758a','#ffd08a','hills','','Golden hour'],fields:['#5a3f8a','#f08a6a','#ffd88a','hills','leaf','Harvest, windows down'],
  forest:['#1c3358','#3f7480','#a8cfa0','hills','fireflies','Fireflies'],town:['#3a3478','#b0607f','#ffb56b','roofs','','Closing time'],
  snow:['#26336f','#6f74bd','#d9c4e6','fuji','snow','First snow, radio on'],volcano:['#2a1446','#a8324f','#ff9a4d','fuji','embers','Embers'],
  desert:['#3c2a6e','#c8627a','#ffc27a','fuji','','Slow dunes'],scrap:['#2f2a5e','#8a4a78','#f08a70','roofs','','Long way home'],
  tin:['#251f52','#5f3f86','#c86a90','roofs','rain','Rain on tin'],docks:['#16295a','#3a6a96','#8fc0c8','roofs','','Harbour lights'],
  factory:['#23173f','#7a3350','#f07f45','roofs','embers','Night shift'],wall:['#17194a','#4a3a86','#a0588f','roofs','','The long wall'],
  market:['#140f3c','#4c2a80','#d0509a','city','rain','Night market'],roofs:['#0e1240','#2c2f7c','#6a58b8','city','stars','Rooftops, 2 a.m.'],
  subway:['#0f1030','#23264f','#4a5a9a','city','rain','Last train'],under:['#0b2038','#14505c','#2f9a88','city','rain','Under the rain'],
  glass:['#1e2560','#7a5aa8','#ffb0c8','city','','Glass and sky'],data:['#071a2c','#0f4a4c','#3fae88','city','','Sleep mode'],
  rail:['#17144a','#53379a','#ff8ac0','city','stars','Above the clouds'],tower:['#1a0b26','#6a1c3c','#e0455a','city','embers','Almost home']};
const skyOf=()=>SKY[TH.k]||SKY.meadow;

/* ---------- sound: soft effects and an original beat tape, all made in code ---------- */
let drumG=null,epG=null,bass3=null,tapeF=null,rev=null,meter=null;
const CALM=.6; // how loud the effects are next to the music
initAudio=()=>{
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const G=v=>{const g=AC.createGain();g.gain.value=v;return g},lp=(f,q=.5)=>{const n=AC.createBiquadFilter();n.type='lowpass';n.frequency.value=f;n.Q.value=q;return n};
  const lfo=(f,amt,param)=>{const o=AC.createOscillator(),g=G(amt);o.frequency.value=f;o.connect(g).connect(param);o.start()};
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.01;comp.release.value=.25;comp.connect(AC.destination);
  meter=AC.createAnalyser();meter.fftSize=64;meter.smoothingTimeConstant=.82;
  const m=G(.95);m.connect(comp);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // the room's echo, from a short burst of noise
  rev=AC.createConvolver();const len=AC.sampleRate*1.8|0,ir=AC.createBuffer(2,len,AC.sampleRate);
  for(let c=0;c<2;c++){const b=ir.getChannelData(c);let y=0;for(let i=0;i<len;i++){y+=((Math.random()*2-1)-y)*.35;b[i]=y*Math.pow(1-i/len,3)}}rev.buffer=ir;
  // the music goes to tape: slow wow, faster flutter, gentle saturation, rolled-off highs
  musG=G(musOn?1:0);const wow=AC.createDelay(.1);wow.delayTime.value=.02;lfo(.55,.0011,wow.delayTime);lfo(5.3,.00009,wow.delayTime);
  const sat=AC.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++)cu[i]=Math.tanh((i/511.5-1)*1.5)/Math.tanh(1.5);sat.curve=cu;
  tapeF=lp(4800);const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=34;
  wow.connect(sat).connect(tapeF).connect(hp).connect(musG).connect(m);musG.connect(meter);
  duck=G(1);duck.connect(wow);drumG=lp(7000);drumG.connect(wow);
  const rw=G(.55);rev.connect(rw).connect(wow);
  epG=G(.8);lfo(3.4,.1,epG.gain);const ef=lp(2300);epG.connect(ef).connect(duck);const es=G(.4);ef.connect(es).connect(rev);
  bass3=lp(420,.8);bass3.connect(duck);
  // effects share the room but skip the tape
  sfxG=G(CALM);const sl=lp(3200);sfxG.connect(sl).connect(m);const ss=G(.35),sr=AC.createConvolver();sr.buffer=ir;sl.connect(ss).connect(sr).connect(m);
  // vinyl: hiss with sparse crackle, looped
  const vl=AC.sampleRate*7|0,vb=AC.createBuffer(1,vl,AC.sampleRate),v=vb.getChannelData(0);for(let i=0;i<vl;i++)v[i]=(Math.random()*2-1)*.0035;
  for(let k=0;k<75;k++){const at=Math.random()*(vl-300)|0,a=(.02+Math.random()**4*.14)*(Math.random()<.5?-1:1);for(let i=0;i<60;i++)v[at+i]+=a*Math.exp(-i/9)*Math.cos(i*.9)}
  const vs=AC.createBufferSource();vs.buffer=vb;vs.loop=true;vs.connect(musG);vs.start();
  mnext=AC.currentTime+.15;setInterval(()=>sched(),25);
};
// the game asks for raw pitches; they are moved to the nearest note of the stage's five-note scale, so effects sit inside the music
const tune=f=>{const m=69+12*Math.log2(f/440)-TH.tp,o=Math.floor(m/12),r=m-o*12;return o*12+[0,2,4,7,9,12].reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a)+TH.tp};
beep=(f,d=.06,type='square',vol=.04)=>{if(!AC)return;if(vol<=.02&&type==='square'&&Math.random()<.7)return; // a falling foot soldier: only now and then
  try{const t=AC.currentTime,low=f<230||type==='sawtooth',o=AC.createOscillator(),g=AC.createGain();
  if(low){o.type='sine';o.frequency.setValueAtTime(Math.max(90,Math.min(f,210)),t);o.frequency.exponentialRampToValueAtTime(48,t+.16);d=Math.max(d,.2);vol*=2.2}
  else{const n=tune(f);o.type='triangle';o.frequency.value=mf(n>86?n-12:n);d=d+.28;vol*=1.2}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sfxG);o.start(t);o.stop(t+d+.02)}catch(e){}};
let brr=0;gatSound=()=>{if(AC&&++brr%2)hit(AC.currentTime,.04,.035,700,'bandpass',sfxG)}; // the Gatling gun purrs
slamSound=big=>{if(!AC)return;const t=AC.currentTime;hit(t,big?.3:.18,big?.2:.12,260,'lowpass',sfxG);beep(95,.25,'sawtooth',big?.08:.04)};
stepSound=()=>{};

/* instruments */
const env=(t,d,v,att,dest)=>{const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(v*.35,t+Math.max(att+.01,d*.55));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(dest);return g};
const keys=(m,t,d,v)=>{ // electric piano
  const f=mf(m),o=AC.createOscillator(),k=AC.createOscillator(),kg=AC.createGain();o.frequency.value=f;k.frequency.value=f;o.detune.value=Math.random()*8-4;
  kg.gain.setValueAtTime(f*1.3,t);kg.gain.exponentialRampToValueAtTime(f*.12,t+.6);k.connect(kg).connect(o.frequency);o.connect(env(t,d,v,.008,epG));o.start(t);k.start(t);o.stop(t+d+.02);k.stop(t+d+.02)};
const pluck=(m,t,d,v)=>{const o=AC.createOscillator(),h=AC.createOscillator(),hg=AC.createGain(),f=mf(m);o.type='triangle';o.frequency.value=f;h.frequency.value=f*2;hg.gain.value=.25;
  const g=env(t,d+.35,v,.012,duck);const s=AC.createGain();s.gain.value=.7;g.connect(s).connect(rev);o.connect(g);h.connect(hg).connect(g);for(const n of[o,h]){n.start(t);n.stop(t+d+.4)}};
const low=(m,t,d,v)=>{const o=AC.createOscillator();o.type='triangle';o.frequency.value=mf(m);o.connect(env(t,d,v,.015,bass3));o.start(t);o.stop(t+d+.02)};
const hit=(t,d,v,f,typ,dest=drumG)=>{const s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=typ;fl.frequency.value=f;const g=AC.createGain();
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(dest);s.start(t,Math.random()*.5);s.stop(t+d+.02)};
const thump=(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g).connect(drumG);o.start(t);o.stop(t+.3);
  duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.72,t);duck.gain.linearRampToValueAtTime(1,t+.28)};
const snare=(t,v)=>{hit(t,.16,v,1700,'bandpass');hit(t,.07,v*.5,3800,'highpass');const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=185;g.gain.setValueAtTime(v*.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(drumG);o.start(t);o.stop(t+.1)};

/* the tape, one tune for each of the game's own (TH.tr). ch: bass note and chord for each bar. A and B: melodies as [step, length, note] over four bars of sixteenths */
const TAPE=[
 {bpm:78,ch:[[41,[60,64,67,69]],[40,[59,62,67,71]],[38,[60,64,65,69]],[36,[59,62,64,67]]],
  A:mapL([[2,2,76],[4,3,79],[8,4,76],[14,2,74],[18,2,74],[20,4,71],[26,5,67],[34,2,69],[36,3,72],[40,4,77],[46,2,76],[50,3,74],[54,6,67]]),
  B:mapL([[0,3,84],[4,2,81],[6,5,79],[14,2,76],[16,4,79],[22,2,74],[24,6,71],[32,3,81],[36,2,79],[38,5,76],[46,2,74],[48,8,76]])},
 {bpm:74,ch:[[33,[60,64,67,71]],[38,[60,64,66,69]],[43,[59,62,66,69]],[36,[59,64,67,71]]],
  A:mapL([[0,4,76],[6,2,79],[8,6,76],[18,2,74],[20,4,76],[28,3,69],[32,4,74],[38,2,71],[40,6,69],[50,2,67],[52,3,71],[56,6,74]]),
  B:mapL([[2,2,81],[4,4,79],[10,5,76],[18,3,78],[22,6,76],[34,2,79],[36,3,78],[40,6,74],[50,2,76],[52,2,79],[54,8,76]])},
 {bpm:70,ch:[[36,[59,62,64,67]],[33,[60,64,67,71]],[41,[60,64,67,69]],[41,[60,62,65,68]]],
  A:mapL([[4,4,79],[10,5,76],[20,4,79],[26,5,72],[34,2,72],[36,4,76],[42,5,81],[52,3,80],[56,7,77]]),
  B:mapL([[0,6,83],[8,6,79],[18,2,76],[20,3,79],[24,7,84],[34,3,81],[38,2,79],[40,7,76],[50,3,74],[54,3,77],[58,5,72]])},
 {bpm:84,ch:[[38,[60,64,65,69]],[43,[59,64,65,69]],[36,[59,62,64,67]],[33,[58,61,64,67]]],
  A:mapL([[0,2,77],[3,2,76],[6,4,72],[12,3,74],[16,2,76],[19,2,74],[22,6,71],[32,2,74],[35,2,76],[38,5,79],[46,2,76],[48,3,73],[52,3,76],[56,6,70]]),
  B:mapL([[2,2,81],[4,2,84],[6,5,81],[14,2,77],[18,2,79],[20,2,81],[22,6,76],[34,2,74],[36,2,76],[38,2,79],[40,6,83],[50,2,82],[52,3,79],[56,6,76]])},
 {bpm:76,ch:[[33,[60,64,67,71]],[41,[60,64,67,69]],[38,[57,60,65,69]],[40,[56,59,62,67]]],
  A:mapL([[0,3,69],[4,2,72],[6,5,76],[18,3,74],[22,6,72],[32,3,69],[36,2,72],[38,5,77],[48,3,74],[52,3,71],[56,6,68]]),
  B:mapL([[2,2,76],[4,3,79],[8,6,84],[18,2,83],[20,3,81],[24,6,76],[34,2,77],[36,3,81],[40,6,74],[50,2,76],[52,3,74],[56,6,71]])},
 {bpm:80,ch:[[41,[57,60,64,67]],[43,[59,62,64,69]],[40,[55,59,62,67]],[33,[55,60,64,71]]], // Neon City: the four chords of a thousand Japanese pop songs, and a five-note tune
  A:mapL([[0,3,76],[4,2,79],[6,5,81],[14,2,79],[16,4,76],[22,2,74],[24,6,76],[34,2,79],[36,3,76],[40,5,74],[46,2,72],[48,4,74],[54,2,72],[56,6,69]]),
  B:mapL([[0,2,84],[2,2,86],[4,6,88],[14,2,86],[16,4,84],[22,2,81],[24,6,79],[34,2,81],[36,2,84],[38,6,83],[48,3,79],[52,3,76],[56,7,81]])}];
const TAPE_BOSS={bpm:88,ch:[[38,[60,64,65,69]],[34,[57,60,62,65]],[43,[58,62,65,69]],[33,[58,61,64,67]]],
 A:mapL([[0,2,74],[3,2,77],[6,4,81],[12,3,79],[16,2,77],[19,2,74],[22,6,72],[32,2,74],[35,2,77],[38,4,82],[44,3,81],[48,3,79],[52,3,76],[56,6,73]])};
TAPE_BOSS.B=TAPE_BOSS.A;
const KICKS=[[0,7,10],[0,10],[0,7,10],[0,3,10,14]];
sched=()=>{
  if(!AC||AC.state!=='running')return;
  const inGame=st==='play'||st==='pause'||st==='win',boss=inGame&&st!=='win'&&foes.some(e=>e.k==='B'&&!e.dying);
  const tr=boss?TAPE_BOSS:TAPE[inGame?TH.tr:SC?SC.tr:0],tp=boss||!inGame?0:TH.tp,p=clamp(lt/total,0,1);
  // the beat fills in as a stage goes on: 0 menu, 1 keys and bass, 2 full drums, 3 melody, 4 second tune
  const I=!inGame?0:boss?4:Math.min(4,1+(lvl>2)+(p>.06)+(p>.25)+(p>.55));
  if(tr!==curTr){curTr=tr;mstep=0;tapeF.frequency.setTargetAtTime(boss?3000:4800,AC.currentTime,.4)}
  const sp=60/tr.bpm/4;
  if(mnext<AC.currentTime)mnext=AC.currentTime+.02;
  while(mnext<AC.currentTime+.14){
    const s=mstep%64,bar=s>>4,i=s&15,phrase=(mstep>>4)%8,c=tr.ch[bar],sec=I===4||!I?(mstep>>6)%2:0,l=(sec?tr.B:tr.A)[s];
    const t=mnext+(i%2?sp*.3:0),hum=()=>Math.random()*.012,rest=phrase===7&&i>=12; // swung, with slightly loose hands
    if(i===0)c[1].forEach((n,k)=>keys(n+tp,t+k*.014+hum(),sp*11,.062));
    if(i===10||(i===6&&bar%2))c[1].slice(1).forEach((n,k)=>keys(n+tp,t+k*.01+hum(),sp*5,.034));
    if(l&&(I>=3||!I))pluck(l[1]+tp,t+hum(),l[0]*sp,I?.06:.045);
    if(I>=1){
      if(i===0)low(c[0]+tp,t,sp*6,.34);if(i===7)low(c[0]+tp,t,sp*2.4,.22);if(i===10)low(c[0]+tp+(bar%2?7:12),t,sp*3.6,.24);
      if(!rest&&(I>=2?KICKS[bar].includes(i):i===0||i===10))thump(t,i?.4:.5);
      if(I>=2&&(i===4||i===12)&&!(rest&&i===12))snare(t+.016,.2);
      if(i%2===0&&!rest)hit(t+hum(),i%4===2?.07:.035,i%4===2?.05:.032,7200,'highpass');
      if(I>=3&&i%2&&Math.random()<.3)hit(t,.03,.02,7600,'highpass');
      if(phrase===7&&i===14&&I>=2)snare(t,.11);
    }
    mnext+=sp;mstep++;
  }
};

/* ---------- the room ----------
   Drawn in units where the window is 1080 tall. x=0 is the middle, where the arcade machine stands. Everything that never moves is painted once;
   each frame adds what does: the view outside, the steam, the reels, the dog's breathing. Left group: window and chest. Right group: table and dog. */
const bg=Object.assign(document.createElement('canvas'),{id:'room'}),bx=bg.getContext('2d');bg.setAttribute('aria-hidden','true');document.body.prepend(bg);
const still=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
let RS=1,RWD=1920,GX=0,GK=1,key='',base=null,views=new Map(),shownSky=null,wasSky=null,skyAt=-9,at=0; // GX: how far each group is from the middle. GK: its scale. skyAt: when the view last changed
const FLOOR=872,WX=-226,WY=96,WW=452,WH=452; // the floor line, and the window in the left group
const group=(g,x,fn)=>{g.save();g.translate(x,1080);g.scale(GK,GK);g.translate(0,-1080);fn(g);g.restore()};
const lamp=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const out=(g,c,lw=5)=>{g.lineWidth=lw;g.strokeStyle='#1b1230';g.stroke();return fill(g,c)},box=(g,x,y,w,h,r,c,lw)=>out(rr(g,x,y,w,h,r),c,lw);
function layout(){
  const dpr=Math.min(globalThis.devicePixelRatio||1,1.5);bg.width=Math.round(innerWidth*dpr);bg.height=Math.round(innerHeight*dpr);
  RS=bg.height/1080;RWD=bg.width/RS;const side=RWD/2-318;GX=318+side/2;GK=Math.min(1.12,side/540);views=new Map();
  // the coffee joke's button sits over the mug on the chest
  const b=document.getElementById('coffee'),u=innerHeight/1080,x=innerWidth/2+(-GX+34*GK)*u,y=innerHeight+(606-1080)*GK*u;Object.assign(b.style,{left:x+'px',top:y+'px',width:96*GK*u+'px',height:98*GK*u+'px'})}

/* the view: painted once for each place */
function viewOf(k){
  let c=views.get(k);if(c)return c;const[top,mid,hor,kind]=SKY[k],sc=RS*GK,R=rng(k.charCodeAt(0)*31+k.length);
  c=document.createElement('canvas');c.width=Math.ceil(WW*sc);c.height=Math.ceil(WH*sc);views.set(k,c);const g=c.getContext('2d');g.scale(sc,sc);g.lineJoin=g.lineCap='round';
  const q=g.createLinearGradient(0,0,0,WH*.86);q.addColorStop(0,top);q.addColorStop(.55,mid);q.addColorStop(1,hor);g.fillStyle=q;g.fillRect(0,0,WW,WH);
  const moon=kind==='city'||k==='snow'||k==='forest',mx=moon?338:130,my=moon?92:262;
  if(moon||kind==='roofs')for(let i=0;i<46;i++){g.globalAlpha=.25+R()*.6;fill(ov(g,R()*WW,R()*190,.7+R()*1.1),'#fff4dc')}g.globalAlpha=1;
  lamp(g,mx,my,moon?120:190,moon?'214,220,255':'255,232,170',moon?.4:.6);fill(ov(g,mx,my,moon?25:38),moon?'#f4efff':'#fff0c4');if(moon)fill(ov(g,mx+10,my-6,21),top+'55');
  for(let i=0;i<5;i++){const x=R()*WW,y=70+R()*170,s=.7+R()*.9;g.globalAlpha=.2+R()*.16;for(const[a,b,r]of[[-34,4,22],[0,-4,32],[32,4,24],[0,8,48]])fill(rr(g,x+a*s-r*s*1.2,y+b*s-r*s*.3,r*s*2.4,r*s*.6,r*s*.3),i%2?hor:'#ffffff')}g.globalAlpha=1;
  const mix2=(a,b,p)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),m=s=>Math.round((A>>s&255)*(1-p)+(B>>s&255)*p);return'#'+(m(16)<<16|m(8)<<8|m(0)).toString(16).padStart(6,'0')};
  const far=mix2(mid,'#1b1230',.28),near2=mix2(mid,'#1b1230',.58),dark=mix2(top,'#140c28',.62),lit='#ffd68a';
  const hill=(y,amp,f,s,col)=>{g.beginPath();g.moveTo(0,WH);for(let x=0;x<=WW;x+=6)g.lineTo(x,y-Math.sin(x*f+s)*amp-Math.sin(x*f*2.3+s*2)*amp*.35);g.lineTo(WW,WH);g.closePath();fill(g,col)};
  const win=(x,y,w,h,a=.9,col=lit)=>{g.globalAlpha=a;g.fillStyle=col;g.fillRect(x,y,w,h);g.globalAlpha=1};
  // a roof with upturned eaves, and the house under it
  const house=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x+w*.1,y-h,w*.8,h);g.beginPath();g.moveTo(x-6,y-h+3);g.quadraticCurveTo(x+w*.16,y-h-4,x+w*.26,y-h-w*.24);g.lineTo(x+w*.74,y-h-w*.24);g.quadraticCurveTo(x+w*.84,y-h-4,x+w+6,y-h+3);g.closePath();fill(g,col);for(let i=0;i<3;i++)if(R()<.75)win(x+w*(.2+i*.22),y-h*.72,w*.13,h*.34,.6+R()*.4)};
  const pole=(x,y,h)=>{line(g,[[x,y],[x,y-h]],dark,5);for(const d of[8,24])line(g,[[x-19,y-h+d],[x+19,y-h+d]],dark,3.4);for(const d of[-15,15])fill(rr(g,x+d-2,y-h+2,4,6,1),dark);fill(rr(g,x+4,y-h+36,11,20,2),dark)};
  const wire=(x0,y0,x1,y1,sag)=>{g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag,x1,y1);g.lineWidth=1.5;g.strokeStyle=dark;g.stroke()};
  const pine=(x,y,s,col)=>{for(let i=0;i<3;i++)fill(poly(g,[[x-(13-i*3)*s,y-i*11*s],[x,y-(21+i*11)*s],[x+(13-i*3)*s,y-i*11*s]]),col)};
  if(kind==='hills'){hill(300,26,.012,1,mix2(hor,mid,.55));hill(336,20,.017,3,far);for(let i=0;i<14;i++)pine(R()*WW,356+R()*10,.7+R()*.5,near2);hill(368,9,.02,5,near2);house(60,398,120,40,dark);house(250,392,84,30,dark);
    for(let i=0;i<6;i++){g.globalAlpha=.28;fill(poly(g,[[i*80-20,410+i%2*12],[i*80+52,406+i%2*12],[i*80+66,424+i%2*12],[i*80-28,428+i%2*12]]),hor)}g.globalAlpha=1;hill(438,5,.03,2,dark)}
  if(kind==='fuji'){g.beginPath();g.moveTo(-20,372);g.quadraticCurveTo(150,322,206,186);g.lineTo(258,186);g.quadraticCurveTo(314,322,480,372);g.closePath();fill(g,far);
    g.beginPath();g.moveTo(184,236);g.quadraticCurveTo(198,208,206,186);g.lineTo(258,186);g.quadraticCurveTo(266,208,280,236);g.lineTo(264,226);g.lineTo(252,244);g.lineTo(238,228);g.lineTo(222,246);g.lineTo(206,226);g.closePath();fill(g,k==='volcano'?'#ff9a5c':'#fff4f4');
    hill(378,10,.02,2,near2);for(let i=0;i<20;i++)pine(R()*WW,404+R()*16,.8+R()*.6,i%2?near2:dark);
    const tx=330,ty=424,tc='#c8485a';for(const d of[-30,30])line(g,[[tx+d,ty],[tx+d*.88,ty-62]],tc,6);line(g,[[tx-38,ty-48],[tx+38,ty-48]],tc,4.5);g.beginPath();g.moveTo(tx-49,ty-72);g.quadraticCurveTo(tx,ty-60,tx+49,ty-72);g.lineWidth=8;g.strokeStyle=tc;g.stroke();hill(440,6,.03,2,dark)}
  if(kind==='roofs'){hill(330,16,.014,2,far);for(let i=0;i<7;i++)house(i*68-20+R()*14,372+R()*8,74,28+R()*22,near2);for(let i=0;i<5;i++)house(i*104-34+R()*16,432+R()*8,112,40+R()*20,dark);
    pole(96,WH,190);pole(392,WH,170);for(const[d,s]of[[8,34],[24,38]])for(const e of[-16,16]){wire(-20,WH-200+d,96+e,WH-190+d,16);wire(96+e,WH-190+d,392+e,WH-170+d,s);wire(392+e,WH-170+d,WW+20,WH-186+d,10)}}
  if(kind==='city'){for(const[y,col,n,hh]of[[392,mix2(hor,mid,.7),11,150],[420,near2,9,190]])for(let i=0;i<n;i++){const w=WW/n+4,x=i*WW/n-2,h=hh*(.35+R()*.65);g.fillStyle=col;g.fillRect(x,y-h,w,WH);if(R()<.4)line(g,[[x+w/2,y-h],[x+w/2,y-h-18]],col,2);
      for(let yy=y-h+10;yy<y;yy+=12)for(let xx=x+6;xx<x+w-6;xx+=9)if(R()<.34)win(xx,yy,4,5.5,.35+R()*.55,R()<.8?lit:'#8ff2d8')}
    for(const[x,y,w,h,c1]of[[40,250,15,74,'#ff7cc4'],[196,216,15,92,'#8ff2d8'],[300,276,14,66,'#ffc95c'],[404,232,15,82,'#ff9a5c']]){lamp(g,x+w/2,y+h/2,64,c1==='#8ff2d8'?'143,242,216':'255,124,170',.32);fill(rr(g,x-2,y-2,w+4,h+4,3),dark);fill(rr(g,x,y,w,h,2),c1);g.globalAlpha=.65;for(let i=0;i<h/17-1;i++)fill(rr(g,x+3.5,y+6+i*16,w-7,9,2),dark);g.globalAlpha=1}
    g.fillStyle=dark;g.fillRect(0,406,WW,8);for(let x=14;x<WW;x+=74)g.fillRect(x,412,11,60)} // the raised railway
  return c}
const DROPS=Array.from({length:58},(_,i)=>({x:hash(i)*WW,y:hash(i+60)*WH,v:.6+hash(i+120)*.8}));
function weather(g,f,t){
  for(const d of DROPS){if(f==='rain'){const y=(d.y+t*d.v*430)%(WH+20)-10;g.globalAlpha=.3;line(g,[[d.x,y],[d.x-3,y+17]],'#dcd8ff',1.5)}
    else if(f==='snow'){const y=(d.y+t*d.v*38)%(WH+8)-4;g.globalAlpha=.85;fill(ov(g,d.x+Math.sin(t*.8+d.y)*10,y,2.4*d.v),'#fff8f0')}
    else if(f==='embers'){const y=WH-(d.y+t*d.v*24)%(WH+8);g.globalAlpha=.6;if(d.v>.95)fill(ov(g,d.x+Math.sin(t+d.y)*12,y,1.9),'#ffc95c')}
    else if(f==='leaf'){if(d.v<1)continue;const y=(d.y+t*d.v*26)%(WH+8)-4;g.globalAlpha=.8;fill(ov(g,(d.x+t*14+Math.sin(t+d.y)*16)%WW,y,3.4,1.7,t*1.2+d.y),'#ffb56b')}
    else if(f==='fireflies'){if(d.v<.85)continue;g.globalAlpha=Math.max(0,Math.sin(t*1.2+d.y));const x=d.x+Math.sin(t*.4+d.y)*16,y=260+d.y*.38+Math.cos(t*.5+d.x)*9;lamp(g,x,y,11,'210,255,150',.7);fill(ov(g,x,y,1.7),'#f4ffc8')}
    else if(f==='stars'){g.globalAlpha=.4+.5*Math.sin(t*1.4+d.y);fill(ov(g,d.x,d.y*.4,1.5*d.v),'#fff4dc')}}
  g.globalAlpha=1}
// a lit train goes by now and then, wherever there is a railway
function train(g,t){const p=(t%34)/9;if(p>1)return;const L=330,x=-L+p*(WW+L*1.2);g.save();g.translate(x,406);for(let c=0;c<3;c++){fill(rr(g,c*110,-25,106,25,4),'#2c2250');g.fillStyle='#ffdf9c';for(let i=0;i<6;i++)g.fillRect(c*110+8+i*16,-20,11,9);g.fillStyle='#ff7cc4';g.fillRect(c*110,-8,106,2.4)}g.restore()}

/* everything that never moves */
function paintRoom(){
  const c=document.createElement('canvas');c.width=bg.width;c.height=bg.height;const g=c.getContext('2d'),R=rng(11),E=RWD/2;g.scale(RS,RS);g.translate(E,0);g.lineJoin=g.lineCap='round';
  const wall=g.createLinearGradient(0,0,0,FLOOR);wall.addColorStop(0,'#8a6a64');wall.addColorStop(1,'#b48f78');g.fillStyle=wall;g.fillRect(-E,0,E*2,FLOOR);
  g.globalAlpha=.1;for(let i=0;i<900;i++)fill(ov(g,R()*E*2-E,R()*FLOOR,1+R()*2.4),R()<.5?'#fff0d8':'#3a2432');g.globalAlpha=1; // sand plaster
  // posts and beams
  const beam='#5b3a34',beamHi='#8b5f4c';
  const post=(x,w)=>{g.fillStyle='#1b1230';g.fillRect(x-3,0,w+6,FLOOR);g.fillStyle=beam;g.fillRect(x,0,w,FLOOR);g.fillStyle=beamHi;g.fillRect(x+4,0,4,FLOOR)};
  g.fillStyle='#1b1230';g.fillRect(-E,35,E*2,30);g.fillStyle=beam;g.fillRect(-E,38,E*2,24);g.fillStyle=beamHi;g.fillRect(-E,41,E*2,4);
  for(const s of[-1,1])post(s*(GX+(E-GX)*.95)-(s>0?0:26),26);g.fillStyle='#1b1230';g.fillRect(-E,FLOOR-24,E*2,24);g.fillStyle=beam;g.fillRect(-E,FLOOR-21,E*2,18);
  // tatami
  const ta=g.createLinearGradient(0,FLOOR,0,1080);ta.addColorStop(0,'#a3a070');ta.addColorStop(1,'#c9c48c');g.fillStyle=ta;g.fillRect(-E,FLOOR,E*2,208);
  g.globalAlpha=.16;for(let y=FLOOR+3;y<1080;y+=5)line(g,[[-E,y],[E,y]],'#5b5634',1.4);g.globalAlpha=1;
  for(const x of[-1.55,-.75,.75,1.55])fill(poly(g,[[x*620-9,FLOOR],[x*620+9,FLOOR],[x*760+12,1080],[x*760-12,1080]]),'#3f4a52');g.fillStyle='#3f4a52';g.fillRect(-E,968,E*2,11);
  group(g,-GX,g=>{
    // the window: a deep frame, a hole for the view, thin bars
    box(g,WX-26,WY-24,WW+52,WH+50,8,'#6b443a',6);box(g,WX-10,WY-9,WW+20,WH+18,4,'#8b5f4c',4);
    g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fillRect(WX,WY,WW,WH);g.restore();
    const bar=(p,w)=>{line(g,p,'#1b1230',w+5);line(g,p,'#7a5042',w)};bar([[0,WY],[0,WY+WH]],11);bar([[WX,WY+118],[-WX,WY+118]],7);for(const x of[-113,113])bar([[x,WY],[x,WY+116]],4);
    box(g,WX-42,WY+WH+20,WW+84,24,5,'#a0705a',5);fill(rr(g,WX-38,WY+WH+23,WW+76,5,2),'#c8957a');
    // the chest: drawers with iron fittings
    box(g,-214,704,428,186,8,'#7c4c3c',6);fill(rr(g,-208,709,416,9,4),'#b07a5c');for(const[x,y,w,h]of[[-200,730,192,64],[8,730,192,64],[-200,806,400,70]]){box(g,x,y,w,h,5,'#94604a',4);g.globalAlpha=.25;for(let i=0;i<4;i++)line(g,[[x+14,y+14+i*13],[x+w-14,y+12+i*13+R()*5]],'#4a2a2c',2);g.globalAlpha=1;
      const m=x+w/2;g.beginPath();g.arc(m,y+h/2-4,14,.2,Math.PI-.2);g.lineWidth=6;g.strokeStyle='#1b1230';g.stroke();g.lineWidth=2.6;g.strokeStyle='#b0a6d0';g.stroke();for(const d of[-14,14])fill(ov(g,m+d,y+h/2-3,4.5),'#2c2240')}
    // the little television, its screen left dark (the picture is drawn live)
    box(g,-196,574,178,130,14,'#d2bfa4',6);fill(rr(g,-190,684,166,14,6),'#a8917c');box(g,-182,588,122,96,18,'#251c3e',5);for(const y of[604,634])box(g,-44-4,y-8,17,17,9,'#6a5668',3.5);for(let i=0;i<4;i++)line(g,[[-47,658+i*7],[-32,658+i*7]],'#6a5668',3);
    line(g,[[-120,574],[-152,516]],'#1b1230',6);line(g,[[-120,574],[-76,522]],'#1b1230',6);line(g,[[-120,574],[-152,516]],'#b0a6d0',2.4);line(g,[[-120,574],[-76,522]],'#b0a6d0',2.4);
    // the mug, and comics in a pile
    g.beginPath();g.arc(114,660,20,-1.45,1.45);g.lineWidth=17;g.strokeStyle='#1b1230';g.stroke();g.lineWidth=8;g.strokeStyle='#f4e6cf';g.stroke();box(g,50,626,64,76,[5,5,16,16],'#f4e6cf',6);fill(rr(g,53,652,58,12,0),'#f4556a');out(ov(g,82,628,31,8),'#6b3f2a',5);
    [[134,682,74,20,'#1fb8c4'],[138,662,68,20,'#ffc95c'],[132,642,72,20,'#b583e6'],[140,622,64,20,'#f4556a']].forEach(([x,y,w,h,c])=>{box(g,x,y,w,h,3,c,4.5);fill(rr(g,x+w-13,y+4,10,h-8,1),'#fff4dc')})});
  group(g,GX,g=>{
    // a hanging scroll with one brushed word: chikara, strength
    line(g,[[148,72],[148,104]],'#1b1230',3);box(g,78,104,140,15,6,'#5b3a34',4);box(g,86,118,124,296,2,'#7b8a98',4);fill(rr(g,95,150,106,226,1),'#fbf0da');box(g,78,410,140,16,7,'#5b3a34',4);
    g.save();g.translate(148,262);g.fillStyle='#241a30';g.beginPath();g.moveTo(-36,-31);g.quadraticCurveTo(0,-32,36,-38);g.quadraticCurveTo(45,-38,41,-27);g.quadraticCurveTo(36,16,22,48);g.quadraticCurveTo(15,56,-2,36);g.quadraticCurveTo(13,42,17,31);g.quadraticCurveTo(26,2,28,-27);g.quadraticCurveTo(0,-23,-31,-21);g.quadraticCurveTo(-41,-25,-36,-31);g.fill();
    g.beginPath();g.moveTo(-9,-63);g.quadraticCurveTo(5,-66,5,-52);g.quadraticCurveTo(3,12,-38,54);g.quadraticCurveTo(-45,58,-41,50);g.quadraticCurveTo(-9,10,-9,-63);g.fill();g.restore();fill(rr(g,170,344,17,19,2),'#d8465a');
    // the shelf: records, a plant, a waving cat
    box(g,-230,396,272,18,4,'#a0705a',5);for(const x of[-196,4])out(poly(g,[[x-9,414],[x+9,414],[x,440]]),'#7c4c3c',4);
    let x=-220;for(const[w,h,c]of[[19,108,'#f4556a'],[15,108,'#fff4dc'],[21,108,'#174a68'],[16,108,'#ffc95c'],[19,108,'#8f74ee'],[14,108,'#64dcb8']]){box(g,x,395-h,w,h,2,c,4.5);g.globalAlpha=.5;fill(rr(g,x+w/2-1.5,395-h+12,3,h-24,1),'#1b1230');g.globalAlpha=1;x+=w+2}
    box(g,-86,356,44,39,[4,4,12,12],'#e8dcc8',4.5);for(const[a,l]of[[-2.5,44],[-2,56],[-1.57,64],[-1.1,56],[-.6,44]]){const ex=-64+Math.cos(a)*l,ey=356+Math.sin(a)*l;g.beginPath();g.moveTo(-70,356);g.quadraticCurveTo(-64+Math.cos(a)*l*.3-6,356+Math.sin(a)*l*.8,ex,ey);g.quadraticCurveTo(-64+Math.cos(a)*l*.5+9,356+Math.sin(a)*l*.5,-58,356);g.closePath();out(g,'#3f9a72',4)}
    out(ov(g,0,372,25,23),'#fffaf0',4.5);out(poly(g,[[-19,338],[-17,317],[-5,328]]),'#fffaf0',4);out(poly(g,[[19,338],[17,317],[5,328]]),'#fffaf0',4);out(ov(g,0,342,22,18),'#fffaf0',4.5);fill(ov(g,0,342,20,16),'#fffaf0');for(const d of[-8,8]){g.beginPath();g.arc(d,342,4,Math.PI,0);g.lineWidth=2.6;g.strokeStyle='#1b1230';g.stroke()}fill(ov(g,0,348,2,1.5),'#f4556a');fill(rr(g,-15,357,30,6,3),'#f4556a');fill(ov(g,0,364,5),'#ffc95c');box(g,-9,372,18,15,4,'#ffc95c',3);
    // the low table and the tape player
    box(g,-228,738,338,23,8,'#94604a',6);fill(rr(g,-222,742,326,6,3),'#c8957a');for(const a of[-206,70])box(g,a,760,20,124,4,'#7c4c3c',5);
    box(g,-206,594,292,144,15,'#8a82b0',6);fill(rr(g,-198,602,276,32,8),'#a69fc8');box(g,-188,606,186,26,6,'#1b1230',3);line(g,[[-170,594],[-170,570],[50,570],[50,594]],'#1b1230',11);line(g,[[-170,594],[-170,570],[50,570],[50,594]],'#b0a6d0',5);
    for(const d of[-160,40]){out(ov(g,d,687,36),'#453a66',5);ov(g,d,687,26);g.strokeStyle='#6a5e90';g.lineWidth=3;g.stroke();fill(ov(g,d,687,10),'#1b1230')}box(g,-114,648,108,74,8,'#1b1230',4);fill(rr(g,-107,655,94,60,5),'#f0dcb4');fill(rr(g,-107,700,94,15,[0,0,5,5]),'#f4556a');box(g,-92,668,64,26,13,'#1b1230',1);[['#f4556a',12],['#ffc95c',32],['#64dcb8',52]].forEach(([c,d])=>out(ov(g,d,619,7),c,3.5));
    // the cushion
    g.beginPath();g.moveTo(-196,1018);g.quadraticCurveTo(-200,980,-160,978);g.lineTo(132,978);g.quadraticCurveTo(176,980,170,1018);g.quadraticCurveTo(172,1050,132,1050);g.lineTo(-158,1050);g.quadraticCurveTo(-198,1050,-196,1018);out(g,'#8a3f6a',6);g.globalAlpha=.35;for(let i=0;i<7;i++)fill(ov(g,-150+i*47,1034,7),'#ffc9a8');g.globalAlpha=1;
    // the paper lantern's frame; its light is drawn live
    box(g,140,640,90,236,6,'#fbe2b0',6);for(const y of[700,760,820])line(g,[[142,y],[228,y]],'#5b3a34',4);line(g,[[185,642],[185,874]],'#5b3a34',4);box(g,132,628,106,14,4,'#5b3a34',4);box(g,132,868,106,16,4,'#5b3a34',4)});
  // night: the whole room down to violet, darkest at the edges, then warm pools from the lantern and cool light from the window. The view itself stays bright
  const hole=()=>{const a=1080+(WY-1080)*GK;g.beginPath();g.rect(-E,0,E*2,1080);g.rect(-GX+WX*GK,a,WW*GK,WH*GK);g.clip('evenodd')};
  g.save();hole();g.globalCompositeOperation='multiply';const v=g.createRadialGradient(0,560,E*.25,0,560,E*1.1);v.addColorStop(0,'#7a6cb8');v.addColorStop(1,'#41367c');g.fillStyle=v;g.fillRect(-E,0,E*2,1080);
  g.globalCompositeOperation='lighter';group(g,GX,g=>{lamp(g,185,760,470,'255,140,70',.34);lamp(g,185,760,150,'255,190,110',.34)});group(g,-GX,g=>lamp(g,0,330,420,'120,130,255',.1));g.restore();
  // the arcade machine: lit from its own screen, so it skips the dimming
  g.save();g.shadowColor='rgba(8,4,20,.85)';g.shadowBlur=70*RS;fill(rr(g,-308,-20,616,1110,18),'#171028');g.restore();
  const sideP=g.createLinearGradient(-308,0,308,0);sideP.addColorStop(0,'#3a2c66');sideP.addColorStop(.06,'#5a468f');sideP.addColorStop(.1,'#251a44');sideP.addColorStop(.9,'#251a44');sideP.addColorStop(.94,'#5a468f');sideP.addColorStop(1,'#3a2c66');out(rr(g,-304,-20,608,1106,16),sideP,6);
  fill(rr(g,-270,78,540,924,18),'#0d0820');
  const ma=g.createLinearGradient(0,10,0,70);ma.addColorStop(0,'#ff9a5c');ma.addColorStop(1,'#f4556a');box(g,-272,9,544,60,12,ma,6);g.globalAlpha=.3;fill(rr(g,-264,14,528,16,8),'#fff4dc');g.globalAlpha=1;say('FORCE MULTIPLIER',0,41,40,'#fff4dc','center',{ol:'#1b1230',lw:9,g});
  box(g,-286,1006,572,90,14,'#4a3a7c',6);fill(rr(g,-278,1011,556,9,4),'#7a66b4');out(ov(g,-176,1062,32,11),'#1b1230',3);line(g,[[-176,1060],[-170,1034]],'#b0a6d0',8);out(ov(g,-169,1030,17),'#f4556a',5);fill(ov(g,-174,1024,5,3.4,-.5),'#ffd0d0');
  [['#ffc95c',22,1052],['#1fb8c4',72,1040],['#64dcb8',122,1040],['#ff7cc4',172,1046]].forEach(([c,x,y])=>{out(ov(g,x,y+5,20,14),'#1b1230',4);out(ov(g,x,y,18,12),c,3.5);g.globalAlpha=.5;fill(ov(g,x-5,y-4,6,3),'#ffffff');g.globalAlpha=1});
  base=c}

/* the Guzla Studios dog, asleep on the cushion: nose to the left, one ear over his face */
function dog(g,t){
  const b=Math.sin(t*1.35)*3.2,fur='#d99a55',lt='#f0c084',dk='#a8683a',I='#1b1230',o=(c,w=6)=>out(g,c,w);
  const wag=Math.max(0,Math.sin(t*.5)-.8)*5*Math.sin(t*8); // now and then he dreams of something nice
  g.beginPath();g.moveTo(118,996);g.bezierCurveTo(170,990,186,1012+wag*3,170,1034+wag*4);g.bezierCurveTo(154,1050+wag*3,126,1040,96,1028);g.closePath();o(lt);for(const k of[0,1,2])line(g,[[138+k*9,1014+k*5+wag*2],[150+k*7,1026+k*3+wag*3]],dk,2.6);
  g.beginPath();g.moveTo(-92,1030);g.bezierCurveTo(-96,960-b,-30,926-b,40,930-b);g.bezierCurveTo(112,932-b,146,976,132,1034);g.closePath();o(fur); // back
  g.beginPath();g.ellipse(84,1000,44,36,-.1,Math.PI*.86,Math.PI*2.1);g.lineWidth=4;g.strokeStyle=dk;g.stroke();
  g.beginPath();g.ellipse(64,1034,36,11,0,0,7);o(lt,5); // hind paw
  for(const[x,y]of[[-20,962],[6,954],[32,956]])line(g,[[x,y-b],[x+9,y+10-b]],dk,2.6);
  g.beginPath();g.ellipse(-112,1036,46,11,.03,0,7);o(lt,5); // front paw, under his chin
  // head: muzzle, skull, ear
  const hb=b*.35;g.beginPath();g.moveTo(-66,964-hb);g.bezierCurveTo(-92,944-hb,-122,956-hb,-130,978-hb);g.bezierCurveTo(-150,982-hb,-178,988-hb,-180,1006-hb);g.bezierCurveTo(-180,1022-hb,-156,1026,-130,1026);g.bezierCurveTo(-92,1032,-56,1024,-50,998-hb);g.closePath();o(fur);
  g.beginPath();g.moveTo(-132,990-hb);g.bezierCurveTo(-150,990-hb,-172,994-hb,-174,1006-hb);g.bezierCurveTo(-174,1019-hb,-150,1022,-130,1021);g.closePath();fill(g,lt);
  fill(ov(g,-175,995-hb,10,8),I);fill(ov(g,-178,992-hb,3,2),'#fff4dc');g.beginPath();g.moveTo(-166,1010-hb);g.quadraticCurveTo(-146,1016-hb,-128,1006-hb);g.lineWidth=3.4;g.strokeStyle=I;g.stroke();
  g.beginPath();g.arc(-122,982-hb,9,.25,Math.PI-.35);g.lineWidth=4.2;g.strokeStyle=I;g.stroke();line(g,[[-128,966-hb],[-116,963-hb]],dk,3);
  g.beginPath();g.moveTo(-88,956-hb);g.bezierCurveTo(-64,954-hb,-50,976-hb,-58,1008-hb);g.bezierCurveTo(-64,1026-hb,-90,1024-hb,-96,1004-hb);g.bezierCurveTo(-100,984-hb,-104,968-hb,-88,956-hb);g.closePath();o(dk,5);
  // a love heart, or a snore
  for(let i=0;i<3;i++){const p=(t*.14+i/3)%1,x=-190-p*18+Math.sin(p*7+i)*8,y=966-p*86,r=7+p*6;g.globalAlpha=Math.sin(p*Math.PI)*.85;
    if(i){say('z',x,y,17+p*14,'#fff4dc','center',{ol:I,lw:5,g});continue}g.beginPath();g.moveTo(x,y+r*.35);g.bezierCurveTo(x,y-r*.2,x-r,y-r*.3,x-r,y+r*.3);g.bezierCurveTo(x-r,y+r*.8,x-r*.2,y+r*1.1,x,y+r*1.5);g.bezierCurveTo(x+r*.2,y+r*1.1,x+r,y+r*.8,x+r,y+r*.3);g.bezierCurveTo(x+r,y-r*.3,x,y-r*.2,x,y+r*.35);o('#ff7c96',3.5)}g.globalAlpha=1}

const levels=new Uint8Array(32);
function drawRoom(now){
  if(!roomy||now-at<30&&now>=at)return;at=now;const t=still?3:now/1000,k=innerWidth+'x'+innerHeight+'x'+(globalThis.devicePixelRatio||1)+document.fonts?.status;
  if(k!==key){key=k;layout();paintRoom()}
  const place=SC?(SKY[SC.bg]?SC.bg:TH.k):TH.k;if(place!==shownSky){wasSky=shownSky;shownSky=place;skyAt=t}
  const g=bx,E=RWD/2,fade=still?1:clamp((t-skyAt)/3.5,0,1),S=SKY[shownSky];g.setTransform(RS,0,0,RS,E*RS,0);g.lineJoin=g.lineCap='round';
  const on=musOn&&AC;if(meter&&on)meter.getByteFrequencyData(levels);else levels.fill(0);
  // the view, one place melting into the next
  group(g,-GX,g=>{g.save();g.beginPath();g.rect(WX-2,WY-2,WW+4,WH+4);g.clip();g.translate(WX,WY);
    const see=(p,a)=>{if(a<=0)return;g.globalAlpha=a;g.drawImage(viewOf(p),0,0,WW,WH);g.globalAlpha=1};if(fade<1&&wasSky)see(wasSky,1);see(shownSky,wasSky?fade:1);if(S[3]==='city'&&fade===1)train(g,t);weather(g,S[4],t);
    g.globalAlpha=.07;fill(poly(g,[[40,0],[120,0],[20,WH],[-60,WH]]),'#ffffff');fill(poly(g,[[300,0],[330,0],[230,WH],[200,WH]]),'#ffffff');g.globalAlpha=1;g.restore()});
  g.drawImage(base,-E,0,RWD,1080);
  group(g,-GX,g=>{
    // the wind chime
    const a=Math.sin(t*.9)*.05+Math.sin(t*2.3)*.03;g.save();g.translate(168,WY+4);line(g,[[0,-4],[0,28]],'#b0a6d0',2);g.translate(0,28);g.rotate(a);g.beginPath();g.arc(0,22,22,Math.PI*.86,Math.PI*2.14);g.closePath();g.globalAlpha=.6;fill(g,'#a8e0ec');g.globalAlpha=1;g.lineWidth=3;g.strokeStyle='#e8f8ff';g.stroke();fill(ov(g,-6,16,4),'#f4556a');fill(ov(g,7,20,4),'#f4556a');
    line(g,[[0,24],[0,56]],'#e8f8ff',1.6);g.translate(0,56);g.rotate(a*2.4);box(g,-9,0,18,52,2,'#f0dcb4',3);fill(rr(g,-4,9,8,32,1),'#8f74ee');g.restore();
    // the television dances to the tape
    g.save();rr(g,-179,591,116,90,15).clip();g.fillStyle='#16304a';g.fillRect(-182,588,122,96);for(let i=0;i<9;i++){const v=on?(levels[i+1]||0)/255*62+3:4+Math.sin(t+i)*1.5;g.fillStyle=i%3?'#64dcb8':'#8ff2d8';g.fillRect(-171+i*11.6,672-v,8,v)}g.globalAlpha=.14;g.fillStyle='#000';for(let y=590;y<684;y+=5)g.fillRect(-182,y,122,2);g.globalAlpha=.12;fill(poly(g,[[-172,590],[-130,590],[-160,684],[-190,684]]),'#ffffff');g.restore();g.globalAlpha=1;
    for(let k=0;k<3;k++){const u=(t*.2+k/3)%1;g.globalAlpha=.34*Math.sin(u*Math.PI);g.beginPath();for(let i=0;i<=8;i++)g.lineTo(70+k*12+Math.sin(i*.7+t*1.3+k)*7,614-u*48-i*6);g.lineWidth=6;g.strokeStyle='#fff4dc';g.stroke()}g.globalAlpha=1});
  group(g,GX,g=>{
    const f=.94+.04*Math.sin(t*1.7)+.02*Math.sin(t*5.1);g.globalAlpha=.42*f;fill(rr(g,144,645,82,222,3),'#ffcf80');g.globalAlpha=1;g.globalCompositeOperation='lighter';lamp(g,185,756,190,'255,170,90',.26*f);g.globalCompositeOperation='source-over';
    for(const x of[-78,-42])for(let i=0;i<6;i++){const a=(on?t*1.4:0)+i*Math.PI/3;if(!i)fill(ov(g,x,681,9),'#e0d4ee');line(g,[[x+Math.cos(a)*4,681+Math.sin(a)*4],[x+Math.cos(a)*7.5,681+Math.sin(a)*7.5]],'#1b1230',2.2)}
    for(const x of[-160,40]){ov(g,x,687,19+(levels[1]||0)/255*5);g.strokeStyle='rgba(255,201,92,.55)';g.lineWidth=3;g.stroke()}
    g.save();g.beginPath();g.rect(-184,608,178,22);g.clip();const s=(musOn?'♪  '+S[5]:'Tape paused')+'      ';g.font=font(16,1);const w=g.measureText(s).width,o=musOn?t*20%w:0;for(let i=0;i<(musOn?4:1);i++)say(s,-180+i*w-o,620,16,'#ffc95c','left',{body:1,g});g.restore();
    dog(g,t)});
  // the screen lights the machine in the colour of the sky outside
  const rgb=h=>{const n=parseInt(h.slice(1),16);return(n>>16)+','+(n>>8&255)+','+(n&255)};g.globalCompositeOperation='lighter';g.lineWidth=7;g.strokeStyle='rgba('+rgb(S[2])+',.75)';rr(g,-262,76,524,928,16).stroke();g.globalCompositeOperation='source-over';
}
// the room is painted with each frame of the game
{const was=draw;draw=()=>{was();drawRoom(performance.now())}}
fit();
}
