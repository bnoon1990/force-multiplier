/* ---------- playing with friends online ----------
   The party's room on the server plays the game (worker/room.js and worker/sim.js). This browser runs the same rules to move everything smoothly, and
   the server's messages put it right. To hide the delay, everything that comes down the road is drawn where it will be when your next move
   reaches the server. So your squad moves at once, and what you see yourself catch is what the server sees you catch.
   Only send(), connect() and the message handler know that this is a WebSocket, so another kind of connection could take its place */
const SEND_MS=66,PING_MS=1000,RETRY=30;        // ms between moves sent; ms between delay checks; seconds to keep trying to get back in
const NET={sock:null,code:'',token:'',want:false,party:null,byId:new Map(),rtt:.05,rtts:[],base:[],sentX:null,sentAt:0,tries:0,lag:0,inB:0,outN:0,fixes:0,caught:0,lost:0,served:0,audit:null,old:null,whole:null,cut:false,goAt:0,asked:'',clock:0,screen:''};
const netNow=()=>performance.now();
// NET.lag: pretend delay for testing, in ms there and back, with some unevenness
// each way keeps its messages in order, as a real connection does
const lagged=[[],[]];
function netLater(fn,way){const l=lagged[way];if(!NET.lag&&!l.length){fn();return}const at=Math.max(l.length?l[l.length-1].at:0,netNow()+NET.lag/2*(1+Math.random()*.4));l.push({at,fn});
  setTimeout(()=>{while(l.length&&l[0].at<=netNow()+1)l.shift().fn()},at-netNow()+1)}
function netSend(m){const s=NET.sock;if(!s||s.readyState!==1)return;NET.outN++;const d=m instanceof ArrayBuffer?m:JSON.stringify(m);netLater(()=>{if(s.readyState===1)s.send(d)},0)}
function connect(){
  const s=NET.sock=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/party/'+NET.code);s.binaryType='arraybuffer';
  // no answer in 5 seconds, or 4 seconds of silence (a phone moving from wifi to mobile data, say), counts as a lost connection
  const born=netNow();let heard=0,tick=born;const ping=setInterval(()=>{const t=netNow();if(NET.sock!==s){clearInterval(ping);return}
    if(t-tick>PING_MS*2.5)heard=heard&&t;tick=t; // this page was asleep, so the silence means nothing
    if(heard?t-heard>4000+NET.lag:t-born>5000){lost();return}netSend({t:'p',p:t})},PING_MS);
  s.onopen=()=>{NET.tries=0;heard=netNow();netSend({t:'hi',token:NET.token,name:myName});for(let i=0;i<3;i++)setTimeout(()=>netSend({t:'p',p:netNow()}),i*120)};
  s.onmessage=({data})=>{heard=netNow();NET.inB+=data.byteLength??data.length;netLater(()=>{if(NET.sock===s){if(typeof data==='string')netSaid(JSON.parse(data));else if(net)netState(new DataView(data))}},1)};
  s.onclose=s.onerror=lost;
  function lost(){if(NET.sock!==s)return;NET.sock=null;clearInterval(ping);try{s.close()}catch(e){}if(!NET.want)return;
    if(NET.tries++>=RETRY){netLeave();showParty('Couldn’t reach the party. It may have ended.');return}
    if(NET.tries>1){NET.cut=true;netPanel('Connection lost','Trying to get back in. The computer is keeping your squad going.')}setTimeout(()=>{if(NET.want&&!NET.sock)connect()},NET.tries===1?100:1000)}}

const wasIn=code=>{try{const k=JSON.parse(sessionStorage.getItem('dr_party')||'{}');return code&&k.code===code?k.token:''}catch(e){return''}};
function netJoin(code){NET.clock=NET.clock||startClock();
  NET.code=code;NET.want=true;NET.tries=0;NET.party=null;NET.seen=new Map();NET.token='';
  // the token is kept for this tab, so reloading the page gives you your own squad back
  NET.token=wasIn(code)||newId();try{sessionStorage.setItem('dr_party',JSON.stringify({code,token:NET.token}))}catch(e){}
  try{history.replaceState(null,'','#'+code)}catch(e){}
  NET.screen='lobby';netPanel('Joining...','Party '+code);connect()}
function netLeave(){netSend({t:'bye'});NET.want=false;const s=NET.sock;NET.sock=null;net=0;NET.screen='';NET.party=null;if(s)setTimeout(()=>s.close(),NET.lag+50);
  try{history.replaceState(null,'',location.pathname);sessionStorage.removeItem('dr_party')}catch(e){}if(party||wide)leaveParty()}

/* ---------- what the server says ---------- */
function netSaid(m){
  if(m.t==='p'){NET.rtts.push((netNow()-m.p)/1000);if(NET.rtts.length>12)NET.rtts.shift();const r=[...NET.rtts].sort((a,b)=>a-b);
    NET.rtt=Math.min(.6,(r[0]+r[r.length>>1])/2)} // the quickest there and back, plus the usual hold-up one way
  else if(m.t==='party'){const was=NET.party;NET.party=m;NET.goAt=m.go?netNow()+m.go:0;if(net)netWho(m);netNews(was,m);if(NET.cut){NET.cut=false;if(m.phase!=='play'&&NET.screen!=='leaving')NET.screen='wait'}refreshTeam();if(NET.screen==='lobby'||NET.screen==='wait')showLobby()}
  else if(m.t==='start'){if(NET.screen!=='leaving')netStart(m)}
  else if(m.t==='named')teamSays(m.bad==='name'?'That name can’t go on the board. Try another.':'Couldn’t save it. Try again.');
  else if(m.t==='no'){NET.want=false;netLeave();showParty(({full:'That party is full.',idle:'The party closed because nobody was playing.',long:'The party closed after three hours. Start another to keep going.',spent:WHY.spent,moved:'You’re playing this party in another tab.'})[m.why]||'No party has that code. Check it, or start your own.')}
  else if(m.t==='spent')showSpent(m.wrong)
  else if(m.t==='win'&&net){score=m.score;st='win';lvl=m.lvl;foes=foes.filter(e=>e.k!=='B');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*110));setTimeout(()=>netBetween(m),1500)}
  else if(m.t==='over'&&net){score=m.score;st='over';shake=.3;beep(196,.25,'sawtooth',.05);setTimeout(()=>beep(131,.4,'sawtooth',.05),200);setTimeout(()=>netOver(m),900)}
  else if(m.t==='e'&&net){if(m.all){NET.whole=m;return}const adv=netAhead(m.s); // a full copy is shown once its second half is here too
    for(const e of m.l)netEvent(e,adv)}}
// how far ahead of the server's clock this screen runs, in seconds, for a message written at server time s:
// its journey here, plus the journey of your next move back
function netAhead(s){const d=s/1000-netNow()/1000;NET.base.push(d);if(NET.base.length>60)NET.base.shift();return clamp(NET.rtt+Math.max(...NET.base)-d,0,.6)}
function netStart(m){
  SC=null;NET.screen='play';NET.base=[];NET.byId=new Map();NET.sentX=null;NET.whole=null;NET.caught=NET.lost=0;RUN=rivals=null;
  makeParty(m.names.length);net=1;squads.forEach((q,i)=>{q.name=m.names[i];q.bot=false});me=squads[m.you];
  crowned=0;start(m.lvl);events=[];initAudio()}
// who is playing each squad. If someone leaves or drops out, the computer plays theirs until the stage ends, with a robot beside the name
const byRobot=p=>p.bot||p.auto;
function netWho(m){if(m.phase!=='play')return;squads.forEach((q,i)=>{const p=m.list[i];if(p){q.name=p.name;q.auto=byRobot(p)}})}
// tell everyone when somebody joins, leaves, drops out or is back, whatever is on the screen. Dropping out is only worth saying once it has lasted 2 seconds
const AWAY_MS=2000,whereIs=id=>{const p=NET.party?.list.find(p=>p.id===id&&!p.bot);return!p||p.left?'left':p.auto&&NET.party.phase!=='lobby'?'away':'here'};
function netNews(was,m){const mine=m.list[m.you]?.id,seen=NET.seen;
  for(const p of m.list)if(!p.bot&&p.id&&p.id!==mine&&!p.left&&!seen.has(p.id)){seen.set(p.id,{name:p.name,at:'here'});if(was)tellOf(p.name,'joined')}
  for(const[id,s]of seen){const at=whereIs(id);if(at===s.at)continue;
    if(at==='left'){seen.delete(id);if(s.at!=='left')tellOf(s.name,'left')}
    else if(at==='here'){s.at=at;tellOf(s.name,'is back')}
    else if(!s.wait)s.wait=setTimeout(()=>{s.wait=0;if(NET.seen===seen&&seen.has(id)&&s.at==='here'&&whereIs(id)==='away'){s.at='away';tellOf(s.name,'is away')}},AWAY_MS)}}
function tellOf(name,what){const gone=what==='left'||what==='is away';toast(name+' '+what,gone&&NET.party.phase==='play'?'The computer is playing their squad':'',!gone,gone&&NET.party.phase==='play'?ROBOT:null);
  beep(gone?440:523,.09,'triangle',.05);setTimeout(()=>beep(gone?330:659,.12,'triangle',.05),90)}
// between stages: the next one starts when everyone is ready, or when this runs out. It shows on the story's button, and on the waiting screen
const startClock=()=>setInterval(()=>{if(!NET.goAt||!NET.want)return;const s=Math.max(0,Math.ceil((NET.goAt-netNow())/1000)),b=document.querySelector(NET.screen==='story'||NET.screen==='over'?'#ui .go':'#ui .soon');
  if(!b)return;if(b.className==='soon')b.textContent='Starting in '+s;else{b.dataset.say=b.dataset.say||b.textContent;b.textContent=b.dataset.say+' ('+s+')'}},250);
function netEvent([k,a,b,c,d,e],adv){
  if(k==='r')recs.push({x:a,y:b+60*adv});
  else if(k==='g')guns.push({x:a,y:b+62*adv});
  else if(k==='h'){if(squads[a]===me)NET.lost+=b;if(squads[a])hurt(squads[a],b,c,d,e,1)}
  else if(k==='load'){loadT=2.2;beep(160,.4,'sawtooth',.05)}
  else if(k==='b'){const f={...b,id:a,hf:0,mt:0,m:b.k==='b'?'go':undefined};NET.byId.set(a,f);foes.push(f)}
  else if(k==='v'){const r={...b,y:b.y+30*adv,id:a,hf:0,items:b.items.map(([op,v,dy,done])=>({op,v,dy,done}))};NET.byId.set('v'+a,r);bars.push(r)}}
const STEPS=[undefined,'go','wind','hit','back'];
function netState(b){
  let o=0;const u8=()=>b.getUint8(o++),u16=()=>{o+=2;return b.getUint16(o-2)},i16=()=>{o+=2;return b.getInt16(o-2)/50},u32=()=>{o+=4;return b.getUint32(o-4)};
  const all=u8()===2,s=u32(),adv=netAhead(s);
  if(all&&NET.whole){NET.old=NET.byId;NET.byId=new Map();foes=[];recs=[];guns=[];bars=[];for(const e of NET.whole.l)netEvent(e,adv);NET.whole=null}
  const v=38+dif(lvl),ids=NET.byId,hold=NET.rtt+.15;
  score=u32();const l=u32()/1000,boss=foes.some(e=>e.k==='B');total=u32()/1000||total;lt=boss?l:l+adv;
  let change=0;const n=u8();
  for(let i=0;i<n;i++){const x=i16(),tx=i16(),cnt=u16(),gt=u16()/1000,help=u16()/1000,fl=u8(),q=squads[i];if(!q)continue;
    // where it is by now, going to where it was heading
    const now=x+clamp((tx-x)*(1-Math.exp(-16*adv)),-MOVE_V*adv,MOVE_V*adv);
    if(all){q.x=now;q.tx=tx}else if(q!==me){q.tx=tx;q.x+=(now-q.x)*.2}else if(Math.abs(me.tx-tx)<.7)q.x+=(now-q.x)*.2;
    q.pend=q.pend.filter(t=>T-t<hold);q.count=cnt+(fl&1?0:q.pend.length); // +1s you have just caught, that the server has yet to count
    if(gt>0||T-q.gunAt>hold)q.gunT=gt;q.help=help;
    const down=fl&1;if(down!==(q.down?1:0)){change=1;q.down=down;if(!all){pops.push({x:q.x,y:PY-32,s:down?(q===me?'You’re down!':q.name+' is down!'):(q===me?'You’re back!':q.name+' is back!'),l:1.6,c:down?C.hot:C.goodHi,z:13});
      if(down){beep(140,.35,'sawtooth',.05);if(q===me){shake=.3;buzz(60)}}else[523,784].forEach((f,i)=>setTimeout(()=>beep(f,.1),i*80))}}
    if(q===me)NET.served=cnt;if(q===me&&fl&2&&!document.hidden)netSend({t:'away',on:false})}
  if(change||all)alive=squads.filter(q=>!q.down);
  for(let i=u16();i-->0;){const id=u16(),x=i16(),y=i16(),c=u8(),sp=u8()/150,e={k:'g',id,c,x,y:y<PY-3?Math.min(PY-3,y+v*sp*adv):y,hp:1e9,mh:1e9,hf:0,v:sp,ex:0,ey:0};ids.set(id,e);foes.push(e)}
  for(let i=u16();i-->0;){const id=u16();u8();const e=ids.get(id);if(e){ids.delete(id);if(!e.dead)slay(e,alive.length&&near(e.x).gunT>0)}}
  for(let i=u16();i-->0;){const id=u16(),x=i16(),y=i16(),e=ids.get(id);NET.fixes++;if(e){e.ey=(y<PY-3?Math.min(PY-3,y+v*e.v*adv):y)-e.y;e.ex=x-e.x}}
  const big=new Set();
  for(let i=u8();i-->0;){const id=u16(),x=i16(),y=i16(),hp=u32(),sm=STEPS[u8()];let mt=u16()/1000-adv;const wd=u8()/100,reel=u8()/100,dying=u8()/100,ln=u8(),e=ids.get(id);if(!e)continue;big.add(id);
    const far=Math.abs(x-e.x)>30||Math.abs(y-e.y)>30,k=far?1:.3;e.x+=(x-e.x)*k;e.y+=(y-e.y)*k;e.hp=Math.max(1,hp);const lv=ln>>4;if(lv>(e.lv||0))breakOff(e,lv);e.reel=Math.max(0,reel-adv);
    if(dying&&!e.dying){e.dying=dying;shake=.3}
    let m=sm;if(m==='wind'&&mt<=0){m='hit';mt+=HIT}
    if(m==='hit'&&e.m==='wind'){e.n=ln&15;strike(e,fightOf(e))}else if(!(m==='wind'&&e.m==='hit'&&e.mt>HIT-.3)){if(m==='wind'&&e.m!=='wind')beep(e.k==='B'?150:210,.22,'sawtooth',.04);e.m=m;e.mt=Math.max(m==='wind'?.01:0,mt);e.wd=wd||e.wd;e.n=ln&15}}
  for(const e of foes)if(e.k!=='g'&&!big.has(e.id)&&!e.dying&&!e.dead){ids.delete(e.id);if(e.k==='b')slay(e);else e.dead=1}
  for(let i=u8();i-->0;){const id=u16(),hp=u32(),open=u8(),r=ids.get('v'+id);if(r){r.hp=Math.max(1,hp);if(open&&!r.open)burstBox(r)}}
  foes=foes.filter(e=>!e.dead);
  if(all&&NET.old){let n=0,sum=0,worst=0,ghosts=0,lost=0;for(const[id,e]of ids){if(e.k!=='g')continue;const p=NET.old.get(id);if(!p){lost++;continue}const d=Math.hypot(p.x-e.x,p.y-e.y);n++;sum+=d;worst=Math.max(worst,d)}
    for(const[id,e]of NET.old)if(e.k==='g'&&!ids.has(id))ghosts++;NET.audit={n,mean:n?sum/n:0,worst,ghosts,lost};NET.old=null}} // how true the screen was, for tests
// every step of play: send your move if it has changed, and ease corrections in
function netInput(){const t=netNow();
  if(NET.sentX===null||Math.abs(me.tx-NET.sentX)>.05&&t-NET.sentAt>=SEND_MS){const b=new DataView(new ArrayBuffer(2));b.setInt16(0,Math.round(clamp(me.tx,30,RW-30)*50));netSend(b.buffer);NET.sentX=me.tx;NET.sentAt=t}
  for(const e of foes)if(e.ex||e.ey){const x=e.ex*.2,y=e.ey*.2;e.x+=x;e.y+=y;e.ex-=x;e.ey-=y;if(Math.abs(e.ex)+Math.abs(e.ey)<.05)e.ex=e.ey=0}}

/* ---------- the screens ---------- */
const netPanel=(h,p,...kids)=>showUI(el('div',{class:'pn'},[el('h2',{text:h}),p?el('p',{class:'dim',text:p}):null,...kids,el('button',{class:'alt',text:'Leave',on:()=>{netLeave();showTitle()}})]));
const partyLink=()=>location.origin+'/#'+NET.code;
function nameBox(){const i=el('input',{id:'nm',placeholder:'Your name',maxlength:'14',autocomplete:'off',spellcheck:'false',enterkeyhint:'done'});i.value=cleanName(myName).slice(0,14);return i}
const keepName=i=>{myName=cleanName(i.value).trim();try{localStorage.setItem('dr_name',myName)}catch(e){}};
// why a party can't start. The free allowance is Cloudflare's: see worker/limits.js
const WHY={spent:'Today’s free parties are used up. They’re back after midnight (UTC), or use the password.',pass:'That’s not the password.',off:'Parties are switched off at the moment. You can still practise offline.',busy:'Every party room is in use. Try again in a few minutes.',
  yours:'You already have parties open. Close one first, or wait a few minutes.',human:'The check that you’re a person didn’t pass. Try again.'};
const passBox=go=>{const i=el('input',{id:'pw',placeholder:'Password',type:'text',maxlength:'100',autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':'Password'});i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)go()});return i};
// the day's share ran out between stages: the password carries the party on from here
function showSpent(wrong){NET.screen='spent';const go=()=>netSend({t:'pass',pass:pw.value}),pw=passBox(go);
  netPanel(wrong?'Not quite':'That’s today’s free play',wrong?WHY.pass:'Today’s free parties are used up. They’re back after midnight (UTC). Have the password? Carry on from here.',pw,el('button',{class:'go',text:'Carry on',on:go}))}
// invite: the code from a link someone sent
function showParty(note,invite){
  const name=nameBox(),code=el('input',{placeholder:'6-digit code',inputmode:'numeric',maxlength:'7',autocomplete:'off','aria-label':'Party code'}),say=el('p',{class:'dim',role:'status',text:note||''}),ts=el('div',{class:'ts'}),pw=passBox(()=>start.click());pw.hidden=true;
  // what the server says about starting a party, asked as this screen opens
  let asked=null;const show=why=>{if(why==='spent'||why==='pass')pw.hidden=false;say.textContent=WHY[why]||'Couldn’t start a party. Check your connection and try again.'};
  code.addEventListener('input',()=>{code.value=code.value.replace(/\D/g,'').slice(0,6)});
  const join=()=>{const c=invite||code.value;if(!/^\d{6}$/.test(c)){say.textContent='The code has six digits.';return}keepName(name);initAudio();netJoin(c)};
  const host=async e=>{const b=e.currentTarget;b.disabled=true;keepName(name);initAudio();say.textContent='Starting a party...';await asked;let r={};try{r=await api('party',pw.value?{pass:pw.value}:pw.hidden?{ts:await humanToken()}:{})}catch(x){}if(!b.isConnected)return;if(r.code)netJoin(r.code);else{b.disabled=false;if(tsId!==null)try{turnstile.reset(tsId)}catch(x){}show(r.error)}};
  const start=el('button',{class:'go',text:'Start a party',on:host});
  for(const i of[name,code])i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&(i===code||invite))join()});
  showUI(el('div',{class:'pn'},[el('h2',{text:invite?'Join the party':'Play with friends'}),
    el('div',{class:'lab'},[el('label',{for:'nm',text:'Your name'})]),name,
    ...(invite?[el('button',{class:'go',text:'Join party '+invite,on:join})]:[pw,start,ts,el('div',{class:'row join'},[code,el('button',{text:'Join',on:join})])]),say,
    el('div',{class:'row'},[invite?null:el('button',{class:'alt',text:'Practise offline',on:showPractice}),el('button',{class:'alt',text:'Back',on:()=>{try{history.replaceState(null,'',location.pathname)}catch(e){}showTitle()}})])]));
  if(!invite)asked=api('party').then(r=>{if(!start.isConnected)return;TS_KEY=r.key||TS_KEY;if(r.state)show(r.state);else humanCheck(ts,'party')},()=>{})}
async function shareParty(e){const b=e.currentTarget,url=partyLink();
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Force Multiplier',text:'Join my party',url});else{await navigator.clipboard.writeText(url);b.textContent='Link copied'}}catch(x){if(x.name!=='AbortError')b.textContent=url}}
/* the party board. The leader, whoever has been in the party longest, names the team once there is a result to save; everyone else sees who is doing it */
const isLead=()=>{const p=NET.party;return!!p&&p.lead===p.you},unsaved=()=>{const b=NET.party?.best;return b&&!b.name?b.lvl+'/'+b.per:''};
let teamName='';try{teamName=cleanName(localStorage.getItem('dr_team')||'',TEAM_MAX)}catch(e){}
function teamSays(t){const s=document.querySelector('.team .say');if(s)s.textContent=t;const b=document.querySelector('.team button');if(b)b.disabled=false}
function teamBox(){const d=el('div',{class:'team'});d.was=null;fillTeam(d);return d}
function fillTeam(d){const p=NET.party,b=p?.best,key=!b?'':b.name?'saved':isLead()?'lead':'other'+p.lead;if(key===d.was)return;d.was=key; // only when it changes, so a name being typed is left alone
  if(!b){d.replaceChildren();return}
  if(b.name){d.replaceChildren(el('p',{class:'land',text:b.name+' is on the board: #'+b.place+' today'}));return}
  const got=el('p',{class:'dim',text:'Your team’s best: '+(b.crown?'story complete':'stage '+b.lvl)+', '+num(b.per)+' points each'});
  if(!isLead()){d.replaceChildren(got,el('p',{class:'dim',text:(p.list[p.lead]?.name||'Someone')+' is naming the team...'}));return}
  NET.asked=unsaved();const{inp,left}=nameInput(teamName,TEAM_MAX,{id:'tm',placeholder:'Team name'}),add=el('button',{text:'Add to high scores'}),say=el('p',{class:'dim say',role:'status',text:''});
  const send=()=>{const n=cleanName(inp.value,TEAM_MAX).trim();if(add.disabled)return;if(!n){inp.focus();say.textContent='Give the team a name first';return}teamName=n;try{localStorage.setItem('dr_team',n)}catch(e){}
    add.disabled=true;say.textContent='Saving...';netSend({t:'name',name:n,id:PID});setTimeout(()=>{if(add.isConnected&&add.disabled)teamSays('Couldn’t save it. Try again.')},6000)};
  add.addEventListener('click',send);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)send()});
  d.replaceChildren(got,el('div',{class:'lab'},[el('label',{for:'tm',text:'Team name for the high scores'}),left]),inp,add,say)}
function refreshTeam(){const d=document.querySelector('#ui .team');if(d)fillTeam(d)}
// leaving with a result the leader hasn't been asked about yet: the last chance to put it on the board
function quitParty(){if(NET.sock&&isLead()&&unsaved()&&unsaved()!==NET.asked){const playing=net;NET.screen='leaving';net=0;st='over';if(playing)netSend({t:'away',on:true});
    showUI(el('div',{class:'pn'},[el('h2',{text:'Before you go'}),teamBox(),el('button',{class:'alt',text:'Leave',on:()=>{netLeave();showTitle()}})]));return}
  netLeave();showTitle()}
// the party before the first stage, and while waiting for friends between stages
function showLobby(){const p=NET.party;if(!p)return;const lobby=p.phase==='lobby',you=p.list[p.you]||{},free=p.list.length<4,bots=p.list.some(m=>m.bot);
  const go=()=>{NET.screen='wait';netSend({t:'go'})};
  showUI(el('div',{class:'pn lobby'},[el('h2',{text:lobby?'Your party':stageName(p.lvl)}),
    el('p',{class:'code',text:p.code.slice(0,3)+' '+p.code.slice(3)}),
    el('ul',{class:'who4'},p.list.map((m,i)=>{const li=el('li',{},[el('i',{class:'dot',style:'background:'+TEAM_C[i][0]}),el('b',{text:m.name+(i===p.you?' (you)':'')},[byRobot(m)?el('img',{class:'bot',src:ROBOT.toDataURL(),alt:' (computer)'}):null]),el('span',{class:'dim',text:m.bot?'computer':!m.here?'gone':m.ready?m.from1?'from stage 1':'ready':''})]);return li})),
    p.phase==='play'?el('p',{class:'dim',text:'They’re in the middle of a stage. You’ll join them at the next one.'})
      :lobby?el('button',{class:'go',text:p.list.length<2?'Waiting for friends...':'Start',...(p.list.length<2?{disabled:''}:{}),on:go})
      :you.ready?el('p',{class:'dim',text:'Waiting for '+(p.list.filter(m=>!m.ready&&!m.bot&&m.here).map(m=>m.name).join(', ').replace(/, ([^,]*)$/,' and $1')||'the others')+'...'},[el('br'),el('b',{class:'soon'})])
      :el('button',{class:'go',text:'Ready',on:go}),
    free&&p.phase!=='play'?el('button',{text:'Share link',on:shareParty}):null,
    p.phase==='play'?null:el('div',{class:'row'},[free?el('button',{class:'alt',text:'+ Computer',on:()=>netSend({t:'bot',n:1})}):null,bots?el('button',{class:'alt',text:'− Computer',on:()=>netSend({t:'bot',n:-1})}):null]),
    el('button',{class:'alt',text:'Leave',on:quitParty})]))}
const netReady=from=>{NET.screen='wait';netSend(from===1?{t:'go',from:1}:{t:'go'});showLobby()};
function netBetween(m){if(!net||st!=='win'||NET.screen!=='play')return;const nx=m.lvl+1;NET.screen='story';
  if(SCENES[m.lvl===LAST?'end':nx]&&m.lvl<=LAST)playScene(m.lvl===LAST?'end':nx,m.lvl===LAST?'Home at last':'Ready for stage '+nx,m.lvl===LAST?netEnding:()=>netReady(),m.lvl);
  else{NET.screen='wait';showLobby()}}
// the whole story done: name the team, and play on if you like
function netEnding(){NET.screen='over';netPanel('The city is free','All 20 stages cleared together',el('p',{class:'big',text:num(score)}),teamBox(),el('button',{class:'go',text:'Play on: bonus stages',on:()=>netReady()}))}
function netOver(m){if(!net||st!=='over'||NET.screen!=='play')return;NET.screen='over';
  netPanel('Defeated','Every squad was overrun',el('p',{class:'big',text:num(m.score)}),el('p',{class:'dim',text:stageName(m.lvl)+' · '+num(runKills)+' helmets knocked off together'}),teamBox(),el('button',{class:'go',text:'Try stage '+m.lvl+' again',on:()=>netReady()}),
    m.lvl>1?el('button',{text:'Start again from stage 1',on:()=>netReady(1)}):null,m.lvl>1?el('p',{class:'dim',text:'High-score runs start from stage 1'}):null)}
// the game can't stop for one player, so this only covers the middle of the screen
function netMenu(){if(!ui.hidden){hideUI();return}
  showUI(el('div',{class:'pn'},[el('h2',{text:'Party '+NET.code.slice(0,3)+' '+NET.code.slice(3)}),el('p',{class:'dim',text:'The game carries on while this is open. Delay to the server: '+Math.round(NET.rtt*1000)+' ms'}),el('button',{class:'go',text:'Back to the game',on:hideUI}),
    el('button',{text:'Music: '+(musOn?'on':'off'),on:e=>{toggleMusic();e.target.textContent='Music: '+(musOn?'on':'off')}}),el('button',{text:'Share link',on:shareParty}),el('button',{class:'alt',text:'Leave party',on:quitParty})]))}
// a locked phone or another tab: the computer plays until you are back, then everything is fetched afresh
document.addEventListener('visibilitychange',()=>{if(!net)return;netSend({t:'away',on:document.hidden});if(!document.hidden&&st==='play')netSend({t:'sync'})});
const inviteOf=()=>/^#(\d{6})$/.exec(location.hash)?.[1]||'';
addEventListener('hashchange',()=>{const c=inviteOf();if(c&&c!==NET.code&&!net&&(st==='title'||st==='splash')){if(st==='splash')return;showParty('',c)}});
