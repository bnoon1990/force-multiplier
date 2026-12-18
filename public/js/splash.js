/* ---------- the studio splash: Guzla Studios ----------
   A line-drawn golden retriever barks hello, gives a cheeky look, guzzles a funnel of water until he's round, gives a little burp and floats a love heart.
   It plays as soon as the page loads. Browsers often keep sound off until the first tap, and then he barks silently.
   A tap or a key skips it. Times are seconds: t0 from the start, t from the start of the guzzle (SH later). */
const STUDIO='Guzla Studios',SH=1.35,SPLASH_END=SH+5.35,BARKS=[.5,.9],BURP=SH+4;
let splashT=0,sounds=0;
const spSeg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),spEase=x=>x*x*(3-2*x);
const spBack=x=>{const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}; // overshoots a little, then settles
function startSplash(){st='splash';splashT=0;sounds=0;hideUI();initAudio()}
function endSplash(){if(st==='splash')showTitle()}
function splashTap(){if(splashT>.4)endSplash()}
function splashTick(dt){splashT+=dt;
  const due=[...BARKS,BURP];while(sounds<due.length&&splashT>=due[sounds]){if(sounds<BARKS.length)bark(sounds);else burp();sounds++}
  if(splashT>=SPLASH_END)endSplash()}
// a happy bark: a quick rise and fall in pitch through a mouth-shaped filter, with a puff of breath
function bark(i){if(!AC||AC.state!=='running')return;try{const t=AC.currentTime+.01,k=i?1.12:1,o=AC.createOscillator(),f=AC.createBiquadFilter(),l=AC.createBiquadFilter(),g=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(380*k,t);o.frequency.linearRampToValueAtTime(640*k,t+.035);o.frequency.exponentialRampToValueAtTime(250*k,t+.17);
  f.type='bandpass';f.frequency.value=900;f.Q.value=1.4;l.type='lowpass';l.frequency.value=2600;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.012);g.gain.setValueAtTime(.3,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
  o.connect(f).connect(l).connect(g).connect(sfxG);o.start(t);o.stop(t+.22);noise(t,.06,.12,1600,'bandpass',sfxG)}catch(e){}}
function burp(){if(!AC||AC.state!=='running')return;try{const t=AC.currentTime+.01,o=AC.createOscillator(),l=AC.createBiquadFilter(),g=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(82,t+.32);l.type='lowpass';l.frequency.value=650;l.Q.value=4;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.34);
  o.connect(l).connect(g).connect(sfxG);o.start(t);o.stop(t+.36);noise(t,.25,.08,400,'lowpass',sfxG)}catch(e){}}

const PAPER='#f6efe0',LINE=C.ink,FUR='#e3a857',FUR_DK='#b8742f',WATER='#3aa7f0';
function drawSplash(){
  const t0=splashT,t=t0-SH,g=ctx,now=performance.now()/1000;
  g.fillStyle=PAPER;g.fillRect(0,0,W,H);
  // where things are: the dog sits on a ground line, facing right
  const ox=74,oy=196;
  const bk=Math.max(...BARKS.map(b=>Math.sin(Math.PI*spSeg(t0,b,b+.28)))); // each bark: nose up a touch, mouth wide, eyes squeezed
  const sly=spSeg(t0,1.05,1.65),brow=sly>0&&sly<1?Math.abs(Math.sin(sly*Math.PI*2))*2.4:0; // the cheeky look: eyebrow up and down twice
  const smug=t0>1.05&&t<4.55; // eye half closed, pleased with himself
  const up=spEase(spSeg(t,.5,1.1))*(1-spEase(spSeg(t,3.55,3.95))); // head tipped back
  const gulp=[2.05,2.47,2.89].reduce((s,a)=>s+Math.sin(Math.PI*spSeg(t,a,a+.22)),0); // a nod with each glug
  const ang=-1.4*up-.3*bk-.07*gulp;
  const tongue=Math.max(1-spEase(spSeg(t,.3,.6)),spEase(spSeg(t,4.1,4.4))); // out and panting, except while he drinks
  const jaw=Math.max(.16*spEase(spSeg(t,.95,1.25))*(1-spEase(spSeg(t,3.45,3.75))),.6*bk,tongue*.12*(1+.3*Math.sin(now*9)),.35*Math.sin(Math.PI*spSeg(t0,BURP,BURP+.3)));
  const drop=spBack(spSeg(t,1.1,1.6)),lift=spEase(spSeg(t,3.35,3.75)); // the funnel comes down, then goes back up
  const pour=spSeg(t,1.55,3.35),fat=7*spEase(spSeg(t,2,3.4)); // he gets rounder as it goes in
  const wag=Math.sin(now*(bk>0?22:14));
  const P=[ox+8,oy-70]; // where the head turns, on top of the neck
  const head=(x,y)=>{const c=Math.cos(ang),s=Math.sin(ang);return[P[0]+x*c-y*s,P[1]+x*s+y*c]};
  const furFill=(a=.3)=>{g.fillStyle=PAPER;g.fill();g.fillStyle=FUR;g.globalAlpha=a;g.fill();g.globalAlpha=1};
  g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=LINE;
  const torso=(open)=>{g.beginPath();g.moveTo(ox-1,oy-70);g.bezierCurveTo(ox-14,oy-62,ox-32-fat,oy-46,ox-30-fat*.8,oy-24);g.bezierCurveTo(ox-30-fat*.6,oy-10,ox-27,oy-2,ox-20,oy-2);
    g.lineTo(ox+8,oy-2);g.lineTo(ox+12,oy-30);g.bezierCurveTo(ox+29+fat,oy-36,ox+29+fat*.6,oy-58,ox+17,oy-71);if(!open)g.closePath()};
  // tail, wagging along the ground behind
  g.save();g.translate(ox-27,oy-10);g.rotate(-.2+wag*.16);
  g.beginPath();g.moveTo(0,-3);g.bezierCurveTo(-10,-4,-22,-12,-32,-8);g.bezierCurveTo(-26,-1,-14,5,0,5);g.closePath();furFill(.45);g.lineWidth=1.6;g.stroke();
  g.lineWidth=.8;g.strokeStyle=FUR_DK;for(const k of[-9,-16,-23]){g.beginPath();g.moveTo(k,-3);g.lineTo(k-3,2.5);g.stroke()}g.restore();
  // the leg behind, the body, then the leg in front
  const leg=(x,a)=>{g.beginPath();g.roundRect(x,oy-34,8,33,3);furFill(a);g.lineWidth=1.7;g.stroke();g.beginPath();g.ellipse(x+5,oy-1.5,6,2.8,0,0,Math.PI*2);furFill(a);g.stroke()};
  leg(ox+16,.45);
  torso();furFill();torso(1);g.lineWidth=2;g.stroke(); // no line across the neck
  g.lineWidth=1.8;g.beginPath();g.ellipse(ox-15-fat*.4,oy-15,14,13,0,Math.PI*.9,Math.PI*2.2);g.stroke(); // haunch
  g.beginPath();g.ellipse(ox-1,oy-2,7,2.8,0,0,Math.PI*2);furFill();g.stroke(); // hind paw
  leg(ox+9,.3);
  g.lineWidth=.9;g.strokeStyle=FUR_DK;for(let i=0;i<4;i++){const y=oy-58+i*7,x=ox+21+fat*.7;g.beginPath();g.moveTo(x+i*.6,y);g.quadraticCurveTo(x+5,y+3,x+1+i*.6,y+6);g.stroke()} // chest feathering
  // the neck follows the head up
  const nb=head(-9,-3),nf=head(14,-2);g.strokeStyle=LINE;
  g.beginPath();g.moveTo(ox-1,oy-70);g.lineTo(nb[0],nb[1]);g.lineTo(nf[0],nf[1]);g.lineTo(ox+17,oy-71);g.closePath();furFill();
  g.lineWidth=2;g.beginPath();g.moveTo(ox-1,oy-70);g.lineTo(nb[0],nb[1]);g.moveTo(nf[0],nf[1]);g.lineTo(ox+17,oy-71);g.stroke();
  // the funnel, drawn before the head so the spout disappears into his mouth:, water pouring in from above and standing in it
  if(t>1.05&&lift<1){const m=head(29,-5),fy=m[1]-(1-drop)*150-lift*150,fx=m[0],top=fy-34;
    if(pour>0&&pour<1&&lift===0){g.lineWidth=3;g.strokeStyle=WATER;g.globalAlpha=.85;g.beginPath();for(let y=-4;y<=top+2;y+=4)g.lineTo(fx+Math.sin(y*.4+now*30)*.7,y);g.stroke();g.globalAlpha=1}
    const cone=()=>{g.beginPath();g.moveTo(fx-15,top);g.lineTo(fx-3,fy-12);g.lineTo(fx-2.2,fy+2);g.lineTo(fx+2.2,fy+2);g.lineTo(fx+3,fy-12);g.lineTo(fx+15,top);g.closePath()};
    if(pour>0&&lift===0){g.save();cone();g.clip();const lv=fy-12-Math.min(1,pour*4)*16*(1-Math.max(0,pour-.85)*6.6);g.fillStyle=WATER;g.globalAlpha=.6;g.fillRect(fx-16,lv,32,fy-lv+3);g.globalAlpha=1;g.restore()}
    cone();g.lineWidth=1.8;g.strokeStyle=LINE;g.stroke();g.beginPath();g.ellipse(fx,top,15,3.4,0,0,Math.PI*2);g.fillStyle=PAPER;g.globalAlpha=.6;g.fill();g.globalAlpha=1;g.stroke();
    g.lineWidth=.7;g.beginPath();g.moveTo(fx-9,top+5);g.lineTo(fx-3.5,fy-13);g.stroke()}
  // the head, in its own turned frame
  g.save();g.translate(P[0],P[1]);g.rotate(ang);
  if(jaw>.08){const c=Math.cos(jaw),s=Math.sin(jaw);g.beginPath();g.moveTo(13,-3.5);g.lineTo(33,-5);g.lineTo(13+19.5*c+.5*s,-3+19.5*s-.5*c);g.closePath();g.fillStyle='#6b2a38';g.fill()} // inside the open mouth
  g.save();g.translate(13,-3);g.rotate(jaw); // lower jaw, and the tongue over his lip
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(5,6,15,6,19.5,1);g.lineTo(19.5,-.5);g.lineTo(0,-.5);g.closePath();furFill();g.lineWidth=1.8;g.stroke();
  if(tongue>.02){const d=Math.sin(now*9)*.5*tongue,L=1+7*tongue;g.beginPath();g.moveTo(8,-.4);g.lineTo(8,L*.6);g.quadraticCurveTo(10.5,L+2+d,13,L*.6);g.lineTo(13,-.4);g.closePath();
    g.fillStyle='#ef8597';g.fill();g.lineWidth=1.3;g.stroke();g.lineWidth=.7;g.beginPath();g.moveTo(10.5,.4);g.lineTo(10.5,L*.7+d*.5);g.stroke()}
  g.restore();
  g.beginPath();g.moveTo(-13,-1);g.bezierCurveTo(-19,-15,-13,-31,3,-31);g.bezierCurveTo(11,-31,15,-27,16,-22);g.lineTo(18.5,-19.5);g.lineTo(31,-18.8);
  g.quadraticCurveTo(35,-18.5,35,-14.5);g.lineTo(35,-8);g.quadraticCurveTo(35,-4.2,31,-4.2);g.lineTo(14,-2.8);g.bezierCurveTo(5,1,-7,3,-13,-1);g.closePath();furFill();g.lineWidth=2;g.stroke();
  g.beginPath();g.ellipse(33,-14.5,3.6,2.8,0,0,Math.PI*2);g.fillStyle=LINE;g.fill();g.fillStyle='#fff';g.beginPath();g.arc(32,-15.6,.8,0,Math.PI*2);g.fill(); // nose
  // a big shiny eye: squeezed shut when he barks, half closed when he's being cheeky
  const ex=6.5,ey=-16;g.lineWidth=1.6;
  if(bk>.35){g.beginPath();g.moveTo(ex-3,ey+1);g.quadraticCurveTo(ex,ey-3.5,ex+3,ey+1);g.stroke()}
  else if(!smug&&(now%2.6)<.12){g.beginPath();g.moveTo(ex-3,ey);g.lineTo(ex+3,ey);g.stroke()}
  else{g.beginPath();g.ellipse(ex,ey,2.7,3.1,0,0,Math.PI*2);g.fillStyle=LINE;g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(ex+.9,ey-1.2,1,1.15,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(ex-.9,ey+1.4,.45,0,Math.PI*2);g.fill();
    if(smug){g.save();g.beginPath();g.ellipse(ex,ey,3.2,3.6,0,0,Math.PI*2);g.clip();g.beginPath();g.moveTo(ex-4,ey-4);g.lineTo(ex+4,ey-4);g.lineTo(ex+4,ey+.3);g.lineTo(ex-4,ey-.9);g.closePath();furFill();g.restore();
      g.beginPath();g.moveTo(ex-3,ey-.9);g.lineTo(ex+3,ey+.3);g.stroke()}}
  g.lineWidth=1.9;g.beginPath();g.moveTo(ex+4.2,ey-5.4-brow);g.quadraticCurveTo(ex+.4,ey-7.6-brow*1.2,ex-3.4,ey-5.6-brow*.7);g.stroke(); // a heavy brow
  g.lineWidth=1.3;g.beginPath();g.moveTo(16.5,-3.4);g.quadraticCurveTo(13.4,-5,15,-7.8);g.stroke(); // the corner of his mouth, curled up in a grin
  g.save();g.translate(-2,-22);g.rotate(-ang*.7+Math.sin(now*14)*.04+bk*.25);g.scale(1.25,1.25); // the ear hangs, whichever way the head points, and flaps when he barks
  g.beginPath();g.moveTo(2,-1);g.bezierCurveTo(-8,0,-13,12,-10,22);g.bezierCurveTo(-7,27,1,24,3,15);g.bezierCurveTo(5,8,6,3,2,-1);g.closePath();
  g.fillStyle=PAPER;g.fill();g.fillStyle=FUR;g.globalAlpha=.8;g.fill();g.globalAlpha=1;g.lineWidth=1.8;g.stroke();
  g.lineWidth=.8;g.strokeStyle=FUR_DK;for(const k of[0,4]){g.beginPath();g.moveTo(-5+k*.5,8+k);g.quadraticCurveTo(-7+k*.5,14+k,-4+k*.5,19+k);g.stroke()}g.restore();
  g.restore();
  // woof, woof, and the burp
  BARKS.forEach((b,i)=>{const k=spSeg(t0,b,b+.55);if(k>0&&k<1){const n=head(38,-24);g.globalAlpha=Math.sin(k*Math.PI);say('Woof!',Math.min(n[0]+6,138),n[1]-k*10-i*7,10+i*2,FUR_DK,'center',{ol:PAPER,lw:2.5});g.globalAlpha=1}});
  // then love hearts float up: one big one that pops in, and two little ones after it
  const heart=(x,y,r)=>{g.beginPath();g.moveTo(x,y+r*.35);g.bezierCurveTo(x,y-r*.15,x-r,y-r*.25,x-r,y+r*.3);g.bezierCurveTo(x-r,y+r*.8,x-r*.2,y+r*1.1,x,y+r*1.5);
    g.bezierCurveTo(x+r*.2,y+r*1.1,x+r,y+r*.8,x+r,y+r*.3);g.bezierCurveTo(x+r,y-r*.25,x,y-r*.15,x,y+r*.35);g.closePath();g.fillStyle='#ff5d7e';g.fill();g.lineWidth=1.3;g.strokeStyle=LINE;g.stroke();
    g.globalAlpha*=.7;g.beginPath();g.ellipse(x-r*.45,y+r*.25,r*.22,r*.14,-.6,0,Math.PI*2);g.fillStyle='#fff';g.fill()};
  [[0,7,0,0],[.25,3.6,-9,4],[.45,3,8,2]].forEach(([d,r,dx,dy])=>{const k=spSeg(t0,BURP+d,BURP+d+1.1);if(k<=0||k>=1)return;const n=head(30,-26);
    g.globalAlpha=Math.min(1,(1-k)*3.5);heart(Math.min(n[0]+6,148)+dx+Math.sin(k*9)*1.5,n[1]-6+dy-k*16,r*spBack(Math.min(1,k*3.5)));g.globalAlpha=1});
  // glug, glug
  for(let i=0;i<3;i++){const s=2.05+i*.42,k=spSeg(t,s,s+.5);if(k>0&&k<1){g.globalAlpha=Math.sin(k*Math.PI);say('glug',P[0]+30+i*6,P[1]+8-k*10-i*4,7+i,FUR_DK,'center',{ol:PAPER,lw:2.5});g.globalAlpha=1}}
  // the ground and the name
  g.lineWidth=1.2;g.strokeStyle=LINE;g.globalAlpha=.5;g.beginPath();g.moveTo(ox-56,oy+.5);g.lineTo(ox+58,oy+.5);g.stroke();g.globalAlpha=1;
  const nameIn=spEase(spSeg(t,2.3,2.9));
  if(nameIn>0){const[a,...b]=STUDIO.toUpperCase().split(' ');g.globalAlpha=nameIn;say(a,80,oy+30-(1-nameIn)*6,24,LINE,'center');say(b.join(' ').split('').join(' '),80,oy+48-(1-nameIn)*6,9,FUR_DK,'center',{body:1});g.globalAlpha=1}
  g.restore();
  // fade in from the page, fade out to the title
  const fade=Math.max(1-spSeg(t0,0,.45),spSeg(t0,SPLASH_END-.5,SPLASH_END));if(fade>0){g.globalAlpha=fade;g.fillStyle=C.ink;g.fillRect(0,0,W,H);g.globalAlpha=1}
}
