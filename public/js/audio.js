/* ---------- audio: sfx + original evolving trance soundtrack ---------- */
let AC=null,sfxG=null,musG=null,duck=null,dly=null,arpF=null,padF=null,bassF=null,leadG=null,NB=null,musOn=true,mstep=0,mnext=0,curTr=null;
try{musOn=localStorage.getItem('dr_mus')!=='0'}catch(e){}
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(AC.destination);
  const m=AC.createGain();m.gain.value=.9;m.connect(comp);
  sfxG=AC.createGain();sfxG.connect(m);musG=AC.createGain();musG.gain.value=musOn?1:0;musG.connect(m);
  duck=AC.createGain();duck.connect(musG);
  dly=AC.createDelay(1);dly.delayTime.value=.33;const fb=AC.createGain(),wet=AC.createGain();fb.gain.value=.4;wet.gain.value=.32;
  dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(duck);
  const lp=(f,q)=>{const n=AC.createBiquadFilter();n.type='lowpass';n.frequency.value=f;n.Q.value=q;n.connect(duck);return n};
  arpF=lp(1200,7);arpF.connect(dly);padF=lp(1500,.7);bassF=lp(480,4);
  leadG=AC.createGain();leadG.connect(duck);leadG.connect(dly);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  mnext=AC.currentTime+.1;setInterval(sched,25);
}
document.addEventListener('visibilitychange',()=>{if(!AC)return;try{document.hidden?AC.suspend():AC.resume()}catch(e){}});
function toggleMusic(){musOn=!musOn;if(musG)musG.gain.value=musOn?1:0;try{localStorage.setItem('dr_mus',musOn?'1':'0')}catch(e){}}
function beep(f,d=.06,type='square',vol=.04){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sfxG);o.start(t);o.stop(t+d+.02)}catch(e){}}
const mf=m=>440*Math.pow(2,(m-69)/12);
function voice(m,t,d,type,v,dest,det=0,att=.005){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=mf(m);o.detune.value=det;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,d*.6));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,f,typ,dest=musG){const s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=typ;fl.frequency.value=f;const g=AC.createGain();
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
function kick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(musG);o.start(t);o.stop(t+.24)}
// one round of the Gatling gun: a crack of noise over a low thump
function gatSound(){if(!AC)return;const t=AC.currentTime;noise(t,.05,.1,1500+Math.random()*500,'bandpass',sfxG);voice(40+Math.random()*3,t,.05,'square',.05,sfxG)}
// an axe hitting the road
function slamSound(big){if(!AC)return;const t=AC.currentTime;noise(t,big?.35:.2,big?.4:.22,big?320:520,'lowpass',sfxG);noise(t,.06,.14,3200,'bandpass',sfxG);voice(big?30:37,t,big?.4:.22,'sine',big?.4:.2,sfxG)}
// a heavy foot
function stepSound(s){if(!AC)return;const t=AC.currentTime;voice(26,t,.12,'sine',.05*s,sfxG);noise(t,.05,.03*s,240,'lowpass',sfxG)}
function riser(t,d){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);
  const g=AC.createGain();g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+d);g.gain.setValueAtTime(.0001,t+d+.01);s.connect(f);f.connect(g);g.connect(musG);s.start(t);s.stop(t+d+.05)}
const mapL=a=>{const L={};for(const[s,l,m]of a)L[s]=[l,m];return L};
const TRACKS=[
 {bpm:136,arp:[0,1,2,3,2,1,3,1],ch:[[45,[69,72,76]],[41,[65,69,72]],[48,[64,67,72]],[43,[67,71,74]]],
  A:mapL([[0,2,76],[2,2,79],[4,4,81],[8,2,79],[10,2,76],[12,4,74],[16,2,72],[18,2,74],[20,4,76],[24,2,77],[26,2,76],[28,4,72],[32,2,72],[34,2,76],[36,4,79],[40,2,84],[42,2,83],[44,4,79],[48,2,79],[50,2,81],[52,2,83],[54,2,79],[56,6,74]]),
  B:mapL([[0,4,84],[4,2,83],[6,2,81],[8,4,79],[12,4,76],[16,2,77],[18,2,76],[20,2,74],[22,2,72],[24,8,69],[32,2,72],[34,2,74],[36,2,76],[38,2,79],[40,4,84],[44,2,86],[46,2,84],[48,4,83],[52,4,79],[56,2,81],[58,2,83],[60,4,83]])},
 {bpm:132,arp:[0,2,1,3,0,2,3,2],ch:[[45,[69,72,76]],[43,[67,71,74]],[41,[65,69,72]],[40,[64,68,71]]],
  A:mapL([[0,2,76],[2,2,77],[4,2,76],[6,2,72],[8,4,69],[12,2,72],[14,2,76],[16,2,74],[18,2,76],[20,2,74],[22,2,71],[24,4,67],[28,2,71],[30,2,74],[32,2,72],[34,2,74],[36,2,72],[38,2,69],[40,4,65],[44,2,69],[46,2,72],[48,2,71],[50,2,72],[52,2,71],[54,2,68],[56,4,68],[60,4,71]]),
  B:mapL([[0,4,81],[4,2,79],[6,2,77],[8,4,76],[12,4,72],[16,4,79],[20,2,77],[22,2,76],[24,4,74],[28,4,71],[32,4,77],[36,2,76],[38,2,74],[40,4,72],[44,4,69],[48,2,68],[50,2,71],[52,2,76],[54,2,80],[56,8,76]])},
 {bpm:138,arp:[0,1,2,3,2,1,3,1],ch:[[41,[65,69,72]],[43,[67,71,74]],[40,[64,67,71]],[45,[69,72,76]]],
  A:mapL([[0,6,72],[6,2,76],[8,4,77],[12,4,76],[16,6,74],[22,2,76],[24,4,79],[28,4,74],[32,6,71],[38,2,74],[40,4,76],[44,4,79],[48,4,76],[52,4,72],[56,8,69]]),
  B:mapL([[0,2,81],[2,2,79],[4,2,77],[6,2,76],[8,4,77],[12,4,72],[16,2,83],[18,2,81],[20,2,79],[22,2,77],[24,4,79],[28,4,74],[32,2,79],[34,2,76],[36,2,79],[38,2,83],[40,8,84],[48,2,84],[50,2,83],[52,2,81],[54,2,79],[56,8,81]])},
 {bpm:128,arp:[3,2,1,0,3,2,1,2],ch:[[45,[69,72,76]],[40,[64,67,71]],[41,[65,69,72]],[43,[67,71,74]]],
  A:mapL([[0,3,76],[3,3,76],[6,2,79],[8,3,81],[11,3,79],[14,2,76],[16,3,74],[19,3,74],[22,2,76],[24,3,79],[27,3,76],[30,2,71],[32,3,72],[35,3,72],[38,2,76],[40,3,77],[43,3,76],[46,2,72],[48,3,74],[51,3,74],[54,2,79],[56,4,83],[60,4,79]]),
  B:mapL([[0,4,84],[4,4,81],[8,3,84],[11,3,88],[14,2,84],[16,4,83],[20,4,79],[24,3,83],[27,3,86],[30,2,83],[32,4,81],[36,4,77],[40,3,81],[43,3,84],[46,2,81],[48,4,79],[52,4,83],[56,8,86]])},
 {bpm:142,arp:[0,2,1,3,0,2,3,2],ch:[[45,[69,72,76]],[41,[65,69,72]],[38,[62,65,69]],[40,[64,68,71]]],
  A:mapL([[0,1,69],[1,1,69],[2,2,72],[4,1,69],[5,1,69],[6,2,76],[8,2,74],[10,2,72],[12,4,69],[16,1,69],[17,1,69],[18,2,72],[20,1,69],[21,1,69],[22,2,77],[24,2,76],[26,2,72],[28,4,69],[32,1,69],[33,1,69],[34,2,74],[36,1,69],[37,1,69],[38,2,77],[40,2,76],[42,2,74],[44,4,74],[48,2,76],[50,2,74],[52,2,71],[54,2,68],[56,8,71]]),
  B:mapL([[0,4,81],[4,4,84],[8,2,83],[10,2,81],[12,4,76],[16,4,81],[20,4,84],[24,2,86],[26,2,84],[28,4,81],[32,4,86],[36,4,89],[40,2,88],[42,2,86],[44,4,81],[48,2,80],[50,2,83],[52,2,88],[54,2,92],[56,8,88]])},
 {bpm:126,arp:[0,3,2,3,1,3,2,3],ch:[[45,[69,72,76]],[41,[65,69,72]],[43,[67,71,74]],[40,[64,67,71]]], // the neon city
  A:mapL([[0,3,76],[3,3,81],[6,4,79],[10,2,76],[12,4,72],[16,3,77],[19,3,81],[22,4,79],[26,2,77],[28,4,72],[32,3,74],[35,3,79],[38,4,83],[42,2,81],[44,4,79],[48,3,76],[51,3,79],[54,2,83],[56,8,76]]),
  B:mapL([[0,6,88],[6,2,86],[8,4,84],[12,4,81],[16,6,84],[22,2,81],[24,8,77],[32,6,86],[38,2,83],[40,4,79],[44,4,83],[48,4,88],[52,4,83],[56,8,79]])}];
const TR_BOSS={bpm:150,arp:[0,3,1,3,2,3,1,3],ch:[[38,[62,65,69]],[34,[58,62,65]],[36,[60,64,67]],[33,[57,61,64]]],
 A:mapL([[0,1,74],[1,1,74],[2,2,77],[4,1,74],[5,1,74],[6,2,81],[8,2,79],[10,2,77],[12,4,76],[16,1,74],[17,1,74],[18,2,77],[20,1,74],[21,1,74],[22,2,82],[24,2,81],[26,2,77],[28,4,74],[32,2,76],[34,2,79],[36,2,84],[38,2,79],[40,4,76],[44,4,72],[48,2,73],[50,2,76],[52,2,79],[54,2,81],[56,8,85]])};
TR_BOSS.B=TR_BOSS.A;
function sched(){
  if(!AC||AC.state!=='running')return;
  const inGame=st==='play'||st==='pause'||st==='win',boss=inGame&&st!=='win'&&foes.some(e=>e.k==='B'&&!e.dying);
  const tr=boss?TR_BOSS:TRACKS[inGame?TH.tr:SC?SC.tr:0],tp=boss||!inGame?0:TH.tp,p=clamp(lt/total,0,1);
  const I=!inGame?-1:boss?5:Math.min(5,Math.min(2,(lvl-1)>>1)+(p>.1)+(p>.3)+(p>.55));
  if(tr!==curTr){curTr=tr;mstep=0}
  const sp=60/(tr.bpm+(inGame?Math.min(8,Math.floor((lvl-1)/5)*2):-8))/4;
  dly.delayTime.value=sp*3;
  if(mnext<AC.currentTime)mnext=AC.currentTime+.02;
  while(mnext<AC.currentTime+.12){
    const s=mstep%64,bar8=(mstep>>4)%8,sec=I>=4||I<0?(mstep>>6)%2:0,bar=s>>4,i=s&15,c=tr.ch[bar],t=mnext,l=(sec?tr.B:tr.A)[s];
    const pad=v=>c[1].forEach(n=>{voice(n+tp,t,sp*16.5,'sawtooth',v,padF,-9,.25);voice(n+tp,t,sp*16.5,'sawtooth',v,padF,9,.25)});
    const arp=(k,d,v)=>{const a=tr.arp[k%8];voice(c[1][a%3]+tp+(a>2?12:0),t,d,'sawtooth',v,arpF)};
    if(I<0){
      if(i===0)pad(.016);
      if(i%2===0)arp(i>>1,sp*1.7,.03);
      if(l)voice(l[1]+tp,t,l[0]*sp*.95,'triangle',.05,leadG);
      if(i%4===2)noise(t,.04,.018,8000,'highpass');
    }else{
      const lift=I>=1&&bar8===7&&i>=8;
      if(i%4===0&&!lift){kick(t,.5);duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.35,t);duck.gain.linearRampToValueAtTime(1,t+sp*3)}
      if(I>=5?i%4!==0:i%4===2)voice(c[0]+tp,t,sp*(I>=5?.9:1.8),'sawtooth',.13,bassF);
      if(I>=1)arp(i,sp*.9,.034);
      if(I>=2&&i===0)pad(.012);
      if(I>=3&&l){const d=l[0]*sp*.95;voice(l[1]+tp,t,d,'sawtooth',.021,leadG,-10);voice(l[1]+tp,t,d,'sawtooth',.021,leadG,10);if(I>=5)voice(l[1]+tp+12,t,d,'square',.007,leadG)}
      if(i%4===2)noise(t,.07,.05,9000,'highpass');
      if(I>=2&&i%2===1)noise(t,.025,.024,10000,'highpass');
      if(I>=2&&i%8===4&&!lift)noise(t,.13,.11,1500,'bandpass');
      if(lift){noise(t,.06,.03+.012*(i-8),2200,'bandpass');if(i===8)riser(t,sp*8)}
      if(I>=1&&bar8===0&&i===0)noise(t,.9,.07,6000,'highpass');
    }
    arpF.frequency.setTargetAtTime(700+2600*(.5-.5*Math.cos(mstep/256*6.283)),t,.05);
    mnext+=sp;mstep++;
  }
}
