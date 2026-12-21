/* ---------- canvas setup: the game thinks in 160x288 units, the canvas renders them at screen resolution ---------- */
const W=160,H=288,PY=236,LX=[44,80,116];
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),ui=document.getElementById('ui');
let SS=4,roomy=false; // roomy: a wide window in the lo-fi look, where the game is an arcade machine in a room (see lofi.js)
/* party: how many squads share the road, 0 when playing alone. lanes: the middle of each lane. RW: how wide the road picture is, verges included.
   VW: how much of it the canvas shows. Alone, both are W. In a party a wide screen shows all of it and scenery beyond; a phone shows W, and camX follows your squad */
// net: 1 when this browser is following a party's server (see net.js). It then moves and draws everything itself, but the server decides who is hit, hurt and paid
let net=0;
let party=0,lanes=LX,RW=W,VW=W,camX=0,wide=false;
const LANE=36,VW_MAX=620;
function setParty(n){party=n;const k=n?2*n+1:3;lanes=Array.from({length:k},(_,i)=>LX[0]+i*LANE);RW=W+(k-3)*LANE}
function setView(on){wide=!!on;camX=0;fit();document.body.classList.toggle('party',wide)}
function fit(){
  VW=wide?Math.max(W,Math.min(VW_MAX,Math.round(H*innerWidth/innerHeight))):W;
  roomy=LOFI&&!wide&&innerWidth>innerHeight*1.25&&innerHeight>480;document.body.classList.toggle('room',roomy);
  const s=roomy?innerHeight*.84/H:Math.min(innerWidth/VW,innerHeight/H),dpr=globalThis.devicePixelRatio||1;
  cv.width=Math.round(VW*Math.max(2,Math.min(6,s*dpr)));SS=cv.width/VW;cv.height=Math.round(H*SS);
  cv.style.width=VW*s+'px';cv.style.height=H*s+'px';
  document.documentElement.style.setProperty('--cw',W*s+'px');document.documentElement.style.setProperty('--ch',H*s+'px')}
addEventListener('resize',fit);fit();

/* ---------- drawing helpers ---------- */
// art() draws a sprite once, at high resolution, into its own canvas. w and h are in game units.
function art(w,h,fn,res=6){const c=document.createElement('canvas');c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);
  const g=c.getContext('2d');g.scale(res,res);g.lineJoin=g.lineCap='round';fn(g);c.w=w;c.h=h;return c}
// Always use this to draw a finished sprite into another canvas, never g.drawImage(sprite). In Safari and every iPhone browser (seen in iOS 26), a canvas
// that has been drawn into another one takes about 80 times as long to draw to the screen from then on. Reading its pixels has no such cost
const copyOf=s=>{const c=document.createElement('canvas');c.width=s.width;c.height=s.height;c.w=s.w;c.h=s.h;c.getContext('2d').putImageData(s.getContext('2d').getImageData(0,0,s.width,s.height),0,0);return c};
const put=(s,x,y,w=s.w,h=s.h)=>ctx.drawImage(s,x,y,w,h);
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);return g};
const ov=(g,x,y,rx,ry=rx,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);return g};
const poly=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();return g};
const fill=(g,c)=>{g.fillStyle=c;g.fill();return g};
const ink=(g,c,lw=1)=>{g.lineWidth=lw;g.strokeStyle=C.ink;g.stroke();return fill(g,c)}; // outlined fill
const line=(g,p,c,lw)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=lw;g.stroke();return g};
const glow=(g,x,y,r,c,a=.5)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}; // c must be #rrggbb

/* ---------- text ---------- */
const font=(size,body)=>(body?'700 ':'400 ')+size+'px '+(body?BODY:DISP);
function say(s,x,y,size,col,al='left',{body,ol,lw,g=ctx}={}){g.font=font(size,body);g.textAlign=al;g.textBaseline='middle';
  if(ol){g.lineJoin='round';g.lineWidth=lw||size*.28;g.strokeStyle=ol;g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y)}
const textW=(s,size,body)=>{ctx.font=font(size,body);return ctx.measureText(s).width};
const num=n=>Math.round(n).toLocaleString('en-US');
