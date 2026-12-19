/* ---------- the game inside a party's room ----------
   This file is added to the end of the game's own files (see room.js), so it can use everything in them. It plays the stage and describes
   it to the browsers, sending only what they can't work out themselves: who appeared, who fell, who was pushed out of place, and how the squads
   and bosses are doing. The browsers move everything else by the same rules. public/js/net.js reads what is written here */
const beep=()=>{},gatSound=beep,slamSound=beep,stepSound=beep,hideUI=beep,showOver=beep,showWin=beep,stageDone=beep,netInput=beep,openRun=beep,scoutRivals=beep;
let RUN=null,rivals=null;
let clock=0,nextId=1,told=[],known=new Map(),beat=0; // clock: ms of play. told: what has happened since the last message. known: the foot soldiers the browsers have been told about
{const was=hurt;hurt=(q,n,x,y,big)=>{was(q,n,x,y,big);told.push(['h',q.team,n,Math.round(x),Math.round(y),big?1:0])}}
{const was=fatLoad;fatLoad=e=>{was(e);told.push(['load'])}}
const Q=50,r1=v=>Math.round(v*10)/10;
function idOf(e){if(e.id===undefined){e.id=nextId;nextId=nextId%65535+1}return e.id}
const bigOf=e=>['b',idOf(e),{k:e.k,s:e.s,type:e.type,c:e.c,fin:e.fin,mh:Math.ceil(e.mh),hp:Math.ceil(e.hp),x:r1(e.x),y:r1(e.y),lv:e.lv||0}];
const boxOf=r=>['v',idOf(r),{x:r.x,y:r1(r.y),hp:Math.ceil(r.hp),mh:Math.ceil(r.mh),open:r.open,seed:r.seed,lv:r.lv,items:r.items.map(i=>[i.op,i.v,i.dy,i.done?1:0])}];
const simBegin=(L,n,bots,was)=>{makeParty(n);squads.forEach((q,i)=>{q.bot=bots[i];q.mode=''});score=was;start(L);told=[];known=new Map();nextId=1};
const simInput=(i,x)=>{const q=squads[i];if(q&&!q.bot)q.tx=clamp(x,30,RW-30)};
const simBot=(i,on)=>{if(squads[i])squads[i].bot=on};
function simStep(dt){clock+=dt*1000;const v=38+dif(lvl);for(const e of known.values())if(e.cy<PY-3)e.cy+=v*e.v*dt;update(dt)}
// all: everything, for a browser that has just joined or come back. Otherwise what is new since the last message
function simPack(all){
  const born=[],dead=[],moved=[],news=all?[]:told;if(!all){told=[];beat++}
  for(const e of foes){
    if(e.k!=='g'){if(all===(e.id!==undefined))news.push(bigOf(e));continue}
    if(all){if(known.has(e.id))born.push(e);continue}
    if(e.id===undefined){idOf(e);e.v=Math.round(e.v*150)/150;e.cy=e.y;known.set(e.id,e);born.push(e)}
    else if(Math.abs(e.cy-e.y)>2.5||e.y>PY-46&&(e.id+beat)%12===0){e.cy=e.y;moved.push(e)}}
  if(!all)for(const[id,e]of known)if(e.dead){known.delete(id);dead.push(e)}
  for(const r of recs)if(all===!!r.told){r.told=1;news.push(['r',r1(r.x),r1(r.y)])}
  for(const g of guns)if(all===!!g.told){g.told=1;news.push(['g',r1(g.x),r1(g.y)])}
  for(const r of bars)if(all===(r.id!==undefined))news.push(boxOf(r));const boxes=bars.filter(r=>r.id!==undefined);
  const big=foes.filter(e=>e.k!=='g'&&!e.dead&&e.id!==undefined);
  const b=new DataView(new ArrayBuffer(26+squads.length*11+born.length*8+dead.length*3+moved.length*6+big.length*18+boxes.length*7));let o=0;
  const u8=v=>{b.setUint8(o,clamp(Math.round(v),0,255));o++},u16=v=>{b.setUint16(o,clamp(Math.round(v),0,65535));o+=2},i16=v=>{b.setInt16(o,clamp(Math.round(v*Q),-32768,32767));o+=2},u32=v=>{b.setUint32(o,Math.min(4294967295,Math.max(0,Math.ceil(v))));o+=4};
  u8(all?2:1);u32(clock);u32(score);u32(lt*1000);u32(total*1000);u8(squads.length);
  for(const q of squads){i16(q.x);i16(q.tx);u16(Math.max(0,q.count));u16(Math.max(0,q.gunT)*1000);u16(q.help*1000);u8((q.down?1:0)|(q.bot?2:0))}
  u16(born.length);for(const e of born){u16(e.id);i16(e.x);i16(e.y);u8(e.c);u8(e.v*150)}
  u16(dead.length);for(const e of dead){u16(e.id);u8(0)}
  u16(moved.length);for(const e of moved){u16(e.id);i16(e.x);i16(e.y)}
  u8(big.length);for(const e of big){u16(idOf(e));i16(e.x);i16(e.y);u32(e.hp);u8(['','go','wind','hit','back'].indexOf(e.m||''));u16(Math.max(0,e.mt||0)*1000);u8((e.wd||0)*100);u8(Math.max(0,e.reel||0)*100);u8(Math.max(0,e.dying||0)*100);u8((e.lv||0)*16+(e.n||0))}
  u8(boxes.length);for(const r of boxes){u16(idOf(r));u32(r.hp);u8(r.open?1:0)}
  return{news,data:b.buffer.slice(0,o)}}
return{begin:simBegin,input:simInput,bot:simBot,step:simStep,pack:simPack,get st(){return st},get score(){return score},get clock(){return clock},get lvl(){return lvl},get foes(){return foes.length},last:LAST};
