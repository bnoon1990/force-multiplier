/* ---------- menus (HTML over the canvas) ---------- */
const el=(tag,props={},kids=[])=>{const e=document.createElement(tag);for(const k in props){if(k==='text')e.textContent=props[k];else if(k==='on')e.addEventListener('click',props[k]);else e.setAttribute(k,props[k])}kids.forEach(c=>c&&e.appendChild(c));return e};
const dropCheck=()=>{if(tsId!==null&&globalThis.turnstile)try{turnstile.remove(tsId)}catch(e){}tsId=null}; // the Turnstile box goes with the screen it was on
function showUI(node,bottom){dropCheck();ui.replaceChildren(node);ui.className=bottom?'bottom':'';ui.hidden=false;const b=node.querySelector('button,input');if(b&&!bottom)setTimeout(()=>b.focus({preventScroll:true}),50)}
// a short notice at the top of the screen, gone after 4 seconds. At most three at once
function toast(text,small,ok,icon){const box=document.getElementById('toasts'),t=el('div',{class:'toast'+(ok?' ok':'')},[icon?el('img',{src:icon.toDataURL(),alt:''}):null,el('div',{text},[small?el('small',{text:small}):null])]);
  box.append(t);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>t.remove(),4000)}
function hideUI(){dropCheck();ui.hidden=true;ui.replaceChildren()}
// the title screen tours the places, in fades
const TOUR=[0,12,4,16,2,13,6,18];let tour=0,tourT=0;
function touring(dt){const a=tourT;tourT+=dt;if(a<7&&tourT>=7){tour=(tour+1)%TOUR.length;setTheme(TOUR[tour])}if(tourT>7.4)tourT=.4}
function showTitle(){if(NET.want)netLeave();if(party||wide)leaveParty();st='title';tour=tourT=0;setTheme(0);sideBoard();showUI(el('div',{class:'pn'},[
  el('button',{class:'go',text:'Play',on:()=>{initAudio();beginRun()}}),
  el('div',{class:'row'},[el('button',{text:'Play with friends',on:()=>{initAudio();showParty()}}),
    el('button',{class:'alt',text:'High scores',on:()=>{initAudio();showBoard(null)}})]),tipLink(),
  el('div',{class:'looks'},[el('button',{class:'fine',text:LOFI?'Switch to the classic look':'Try the lo-fi look',on:()=>switchLook(LOFI?'classic':'lofi')}),el('a',{class:'fine',href:'how-to-play',text:'How to play'}),el('a',{class:'fine',href:'privacy',text:'About and privacy'})]),
  el('div',{class:'looks'},[el('a',{class:'fine other',href:'https://dogs.guzlastudios.com/?from=force',target:'_blank',rel:'noopener',text:'Got people round? Play Horrible Dog Show'})])]),true);
  const c=inviteOf();if(c)showParty('',c)} // arrived from a friend's link
// the pictures are drawn once, in the colours of the look, so changing it loads the page again. The address says which look it is, so it can be shared
function switchLook(k){try{localStorage.setItem('dr_look',k);sessionStorage.setItem('dr_seen','1')}catch(e){}const u=new URL(location.href);u.searchParams.delete('look');if(k!=='classic')u.searchParams.set('look',k);
  if(u.href===location.href)location.reload();else location.href=u.href}
// the wide road without a connection: the friends are all played by the computer
function showPractice(){showUI(el('div',{class:'pn'},[el('h2',{text:'Practise offline'}),
  el('p',{class:'dim',text:'The wide road for two to four squads, with the computer playing your friends.'}),
  ...[2,3,4].map(n=>el('button',{class:n===4?'go':'',text:n+' squads',on:()=>{makeParty(n);beginRun()}})),
  el('button',{class:'alt',text:'Back',on:()=>showParty()})]))}
// the end of a party: nothing is added to the high scores
function showPartyOver(quit){showUI(el('div',{class:'pn'},[el('h2',{class:quit?'':'bad',text:quit?'Run ended':'Defeated'}),quit?null:el('p',{class:'dim',text:msg}),
  el('p',{class:'big',text:num(score)}),el('p',{class:'dim',text:stageName(lvl)+' · '+num(runKills)+' helmets knocked off by '+party+' squads'}),
  el('button',{class:'go',text:'Try stage '+lvl+' again',on:()=>{score=0;shown=0;runKills=0;start(lvl)}}),
  el('div',{class:'row'},[el('button',{class:'alt',text:'Stage 1',on:newRun}),el('button',{class:'alt',text:'Menu',on:showTitle})])]))}
function pauseGame(){if(st!=='play')return;if(net){netMenu();return}st='pause';showUI(el('div',{class:'pn'},[
  el('h2',{text:'Paused'}),el('p',{class:'dim',text:'Score '+num(score)+' · '+stageName(lvl)}),
  el('button',{class:'go',text:'Resume',on:()=>{st='play';hideUI();last=performance.now()}}),
  el('button',{text:'Music: '+(musOn?'on':'off'),on:e=>{toggleMusic();e.target.textContent='Music: '+(musOn?'on':'off')}}),
  el('button',{class:'alt',text:'End run',on:()=>{st='over';showOver(true)}})]))}

/* ---------- names for the high scores: up to 20 characters, any language, punctuation and emoji ---------- */
const NAME_MAX=20,TEAM_MAX=24;
// Drops control, invisible and text-direction characters, and stacks of accents that would spill over other rows
const cleanName=(v,max=NAME_MAX)=>Array.from(String(v).replace(/\s/g,' ').replace(/[^\p{L}\p{M}\p{N}\p{P}\p{S} ]/gu,'').replace(/(\p{M}{2})\p{M}+/gu,'$1').replace(/ {2,}/g,' ').trimStart()).slice(0,max).join('');
// a box for a name that tidies as you type, with a count of the characters used
function nameInput(value,max,props){const inp=el('input',{autocomplete:'off',spellcheck:'false',enterkeyhint:'done',...props}),left=el('span',{class:'dim'}),tally=()=>{left.textContent=Array.from(inp.value).length+'/'+max};
  const tidy=()=>{const v=cleanName(inp.value,max);if(v!==inp.value){const p=cleanName(inp.value.slice(0,inp.selectionStart),max).length;inp.value=v;try{inp.setSelectionRange(p,p)}catch(e){}}tally()};
  inp.value=value;tally();inp.addEventListener('input',e=>{if(!e.isComposing)tidy()});inp.addEventListener('compositionend',tidy);return{inp,left}}
let myName='';try{myName=cleanName(localStorage.getItem('dr_name')||'')}catch(e){}
function showOver(quit){if(party){showPartyOver(quit);return}
  if(score>bestScore){bestScore=score;try{localStorage.setItem('dr_bestscore',score)}catch(e){}}
  const{inp,left}=nameInput(myName,NAME_MAX,{id:'nm',placeholder:'Your name'});
  const status=el('p',{class:'dim',role:'status',text:''}),ts=el('div',{class:'ts'});let closed=false; // closed: nothing more can be done to save this score
  const sub=el('button',{class:'go',text:'Add to high scores'});
  const send=async()=>{if(sub.disabled)return;const n=cleanName(inp.value).trim();if(!n){inp.focus();status.textContent='Type a name or message first';return}
    myName=n;try{localStorage.setItem('dr_name',n)}catch(e){}sub.disabled=true;status.textContent='Saving...';
    const bad=await submitScore(n,score,lvl);
    if(bad==='name'){sub.disabled=false;inp.focus();status.textContent='That name can’t go on the table. Try another.';return}
    if(bad==='human'){sub.disabled=false;status.textContent='Couldn’t check you’re not a bot. Tap the button to try again.';return}
    if(bad==='again'){sub.disabled=false;sub.textContent='Try again';status.textContent='Couldn’t reach the high scores. Your score is safe on this device.';return}
    if(bad==='refused'||bad==='local'&&(await loadRows()).online){closed=true;sub.textContent='Saved on this device only';status.textContent=bad==='local'?'This game began without a connection, so it can’t go on the shared table.':'The shared table didn’t accept this score.';return}
    showBoard({name:n,score},'today');sideBoard(true)};
  sub.addEventListener('click',send);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)send()});
  // where this score would land on each table
  const rank=rows=>rows?rows.filter(r=>!r.me&&r.score>=score).length+1:0,dayR=rank(rivalsToday),allR=rank(rivals);
  const where=dayR&&dayR<=20?(allR<=20?'That’s #'+dayR+' today and #'+allR+' of all time':'That’s #'+dayR+' today'):'';
  // Retry and Menu drop the score, so from stage 3 on they ask first. The panel is only hidden, so the name and the Turnstile check are still there to go back to
  const leave=go=>()=>{if(closed||!(score>0)||lvl<3)return go();
    const back=el('button',{class:'go',text:'Go back and save it',on:()=>{ask.remove();pn.hidden=false;inp.focus()}});
    const ask=el('div',{class:'pn',role:'alertdialog','aria-label':'Leave without saving?'},[el('h2',{text:'Leave without saving?'}),el('p',{class:'big',text:num(score)}),
      el('p',{class:'dim',text:'This score isn’t on the high scores yet.'}),back,el('button',{class:'alt',text:'Leave without saving',on:go})]);
    pn.hidden=true;ui.append(ask);back.focus({preventScroll:true})};
  const pn=el('div',{class:'pn'},[
    el('h2',{class:quit?'':'bad',text:crowned&&quit?'Story complete':quit?'Run ended':'Defeated'}),
    quit?null:el('p',{class:'dim',text:msg}),
    el('p',{class:'big',text:num(score)}),
    el('p',{class:'dim',text:stageName(lvl)+' · '+num(runKills)+' helmets knocked off'}),
    score>0&&where?el('p',{class:'land',text:where+'. Put your name on it!'}):null,
    score>0?el('div',{class:'lab'},[el('label',{for:'nm',text:'Your name on the high scores'}),left]):null,
    score>0?inp:null,score>0?sub:null,score>0?ts:null,status,
    el('div',{class:'row'},[el('button',{class:'alt',text:'Retry',on:leave(newRun)}),el('button',{class:'alt',text:'Menu',on:leave(showTitle)})]),tipLink()]);
  showUI(pn);if(score>0)humanCheck(ts)}

/* ---------- campaign: the scenes are in story.js ---------- */
const stageName=L=>L>LAST?'Bonus stage '+(L-LAST):'Stage '+L+' of '+LAST,landName=L=>THEMES[placeOf(L)].n;
function beginRun(){playScene(1,'Stage 1: '+landName(1),newRun)}
// one screen between stages: the score, the road so far, a line of story and a button
function showWin(){if(st!=='win')return;const nx=lvl+1;
  if(lvl<LAST){playScene(nx,'Stage '+nx+': '+landName(nx),()=>start(nx),lvl);return}
  if(lvl===LAST){playScene('end','Go home',showEnding,lvl);return}
  showUI(el('div',{class:'pn'},[el('h2',{text:'Bonus stage clear'}),el('p',{class:'dim',text:stageName(lvl)}),el('p',{text:'Score '+num(score)+' · Army '+num(army())}),
    el('button',{class:'go',text:stageName(nx)+': '+landName(nx),on:()=>start(nx)}),
    el('button',{class:'alt',text:party?'End run':'End run and add to high scores',on:()=>{st='over';showOver(true)}})]))}
function showEnding(){st='win';showUI(el('div',{class:'pn'},[el('h2',{text:'The city is free'}),
    el('p',{class:'story',text:'All 20 stages cleared, and '+num(army())+' of you made it home.'}),
    el('p',{class:'big',text:num(score)}),el('p',{class:'dim',text:'Includes 5,000 for finishing the story'}),
    el('button',{class:'go',text:party?'Finish':'Add your name to the high scores',on:()=>{st='over';showOver(true)}}),
    el('button',{class:'alt',text:'Play on: bonus stages',on:()=>start(LAST+1)})]))}

/* ---------- shared high-score table ---------- */
// served by worker/index.js. Without it (no signal, or the page opened as a file) scores are kept on this device
// a random id for this browser. Plain http (a phone on the local network) has no crypto.randomUUID, so build one from random bytes
const newId=()=>{if(crypto.randomUUID)return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)};
let PID='',RUN=null,TS_KEY='',kept=false,unsure=false; // kept: this game's score is on this device. unsure: it was sent, and no answer came back
try{PID=localStorage.getItem('dr_id')||'';if(!PID)localStorage.setItem('dr_id',PID=newId())}catch(e){}
async function api(path,body){
  const c=new AbortController(),stop=setTimeout(()=>c.abort(),8000);
  try{const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'x-player':PID,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:c.signal});return await r.json()}finally{clearTimeout(stop)}}
// after each stage won: the server follows the game stage by stage, and only takes a final score that carries on from the last one
function stageDone(){if(RUN)api('stage',{run:RUN,level:lvl,score}).catch(()=>{})}
async function openRun(){RUN=null;kept=unsure=false;try{const r=await api('run',{});RUN=r.run||null;TS_KEY=r.key||TS_KEY}catch(e){}}
/* Turnstile: Cloudflare's check that a person is posting the score. Its script loads only on the game-over screen, only when the
   score server is there. It is invisible unless Cloudflare is unsure, then it shows a box to tick. */
let tsLoad=null,tsId=null,tsWait=null;
// action: what it is for, 'score' or 'party'
function humanCheck(box,action='score'){tsId=null;if(action==='score'&&!RUN||!TS_KEY)return;
  tsLoad=tsLoad||new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=ok;s.onerror=()=>{tsLoad=null;no()};document.head.append(s)});
  tsLoad.then(()=>{if(!box.isConnected)return;tsId=turnstile.render(box,{sitekey:TS_KEY,action,appearance:'interaction-only',theme:'dark',size:'flexible',
    callback:()=>{if(tsWait){tsWait();tsWait=null}}})},()=>{})}
// the token, waiting up to 20 seconds for the check to finish
async function humanToken(){if(tsLoad)try{await tsLoad}catch(e){}if(tsId===null||!globalThis.turnstile)return'';
  let t=turnstile.getResponse(tsId);if(t)return t;
  await new Promise(r=>{tsWait=r;setTimeout(r,20000)});return turnstile.getResponse(tsId)||''}
function localScores(){try{return JSON.parse(localStorage.getItem('dr_scores')||'[]')}catch(e){return[]}}
// returns what went wrong: 'name' if the name was refused, 'human' if the Turnstile check failed, 'again' if the server couldn't be reached or was busy,
// 'refused' if it didn't accept the score, 'local' if the game never had a run on the server, '' if all is well
function keepScore(name,sc,level){if(kept)return;kept=true;const ls=localScores();ls.push({name,score:sc,level,crown:!!crowned,at:Date.now()});ls.sort((a,b)=>b.score-a.score);try{localStorage.setItem('dr_scores',JSON.stringify(ls.slice(0,50)))}catch(e){}}
async function submitScore(name,sc,level){
  if(!RUN){keepScore(name,sc,level);return'local'}
  let r=null;const ts=await humanToken();try{r=await api('scores',{run:RUN,name,score:sc,level,crown:!!crowned,ts})}catch(e){}
  if(r?.error==='name')return'name';
  if((!r||r.error)&&tsId!==null)try{turnstile.reset(tsId)}catch(e){} // a check can only be used once
  if(r?.error==='human')return'human';
  keepScore(name,sc,level);
  if(!r||r.error==='busy'||r.error==='server'){unsure=unsure||!r;return'again'}
  RUN=null;return!r.error||r.error==='run'&&unsure?'':'refused'} // a run counts once: if an unanswered try used it up, the score is on the table
// when: 'all' for all time, 'today' for today's
const isToday=t=>new Date(t).toDateString()===new Date().toDateString();
async function loadRows(when='all'){
  try{const{rows}=await api('scores'+(when==='today'?'?when=today':''));if(Array.isArray(rows))return{online:true,rows:rows.map(v=>({name:cleanName(v.name||'?')||'?',score:+v.score||0,crown:!!v.crown,me:!!v.me}))}}catch(e){}
  return{online:false,rows:localScores().filter(r=>when!=='today'||r.at&&isToday(r.at)).slice(0,20).map(r=>({...r,name:cleanName(r.name)||'?'}))}}
// the party board: each team's furthest stage, then the score per player. It lives on the server only
async function loadTeams(when){
  try{const{rows}=await api('teams'+(when==='today'?'?when=today':''));if(Array.isArray(rows))return{online:true,rows:rows.map(v=>({name:cleanName(v.name||'?',TEAM_MAX)||'?',score:+v.score||0,crown:!!v.crown,me:!!v.me,sub:(+v.people||2)+' players · '+(v.level>LAST?'bonus stage '+(v.level-LAST):'stage '+(+v.level||1))}))}}catch(e){}
  return{online:false,rows:[]}}
const scoreRow=(r,i,me)=>el('li',{class:(me?'me':'')+(i<3?' top':'')},[el('span',{class:'n',text:String(i+1)}),
  el('span',{class:'who',text:r.name},[r.crown?el('i',{class:'cr',role:'img','aria-label':'campaign cleared'}):null,r.sub?el('small',{text:r.sub}):null]),el('span',{class:'s',text:num(r.score)})]);
// solo or parties, and for each today's and all time; mine is the score just posted, so it can be picked out on a table kept on this device
async function showBoard(mine,when='today',kind='solo'){const solo=kind==='solo';
  const list=el('ol'),note=el('p',{class:'dim',text:'Loading...'});
  const tab=(k,t,on,go)=>el('button',{class:'tab'+(on?' on':''),role:'tab','aria-selected':String(on),text:t,on:()=>{if(!on)go()}}),by=(k,t)=>tab(k,t,k===when,()=>showBoard(mine,k,kind)),of=(k,t)=>tab(k,t,k===kind,()=>showBoard(mine,when,k));
  showUI(el('div',{class:'pn'},[el('h2',{text:'High scores'}),el('div',{class:'tabs',role:'tablist','aria-label':'Who'},[of('solo','Solo'),of('party','Parties')]),el('div',{class:'tabs small',role:'tablist','aria-label':'When'},[by('today','Today'),by('all','All time')]),note,list,
    el('div',{class:'row'},[el('button',{class:'go',text:solo?'Play':'Play with friends',on:()=>solo?newRun():showParty()}),el('button',{class:'alt',text:'Menu',on:showTitle})])]));
  const{rows,online}=await(solo?loadRows(when):loadTeams(when));if(!list.isConnected)return;let found=online;
  note.textContent=(when==='today'?'Best scores today':'Best scores ever')+(solo?online?'':' · saved on this device only':online?': furthest stage, then score per player':'. No connection, so they can’t be shown');
  list.replaceChildren(...(rows.length?rows.map((r,i)=>{const me=online?r.me:!found&&mine&&r.name===mine.name&&r.score===mine.score;if(me)found=true;return scoreRow(r,i,me)})
    :[el('li',{class:'none',text:!solo?online?'No teams yet'+(when==='today'?' today':'')+'. Be the first!':'':when==='today'?'No scores yet today. Be the first!':'No scores yet. Be the first!'})]));
  const m=list.querySelector('.me');if(m)m.scrollIntoView({block:'center'})}

/* ---------- next to pass: the live strip along the bottom of the game ---------- */
let rivals=null,rivalsToday=null,ri=-1,passed=null;
async function scoutRivals(){rivals=rivalsToday=passed=null;loadRows('today').then(r=>rivalsToday=r.rows);const{rows}=await loadRows();rivals=rows.filter(r=>!r.me);ri=rivals.length-1;while(ri>=0&&score>rivals[ri].score)ri--}
function rivalTick(){if(!rivals||st!=='play')return;let p=null;while(ri>=0&&score>rivals[ri].score)p=rivals[ri--];
  if(p){passed={name:p.name,rank:ri+2,until:T+3};[659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*90))}}
function rivalInfo(){if(!rivals)return null;
  if(passed&&T<passed.until)return{head:'You passed',gap:'',name:passed.name,passed:1,t:passed.until-T};
  if(ri>=0)return{head:'Next to pass: #'+(ri+1),gap:num(rivals[ri].score-score+1)+' to go',name:rivals[ri].name};
  return rivals.length?{head:'Top of the board',gap:'',name:'Everyone is chasing you now'}:{head:'High scores',gap:'',name:'Nobody yet. Set the first score.'}}

/* ---------- big screens: today's top ten beside the game, fetched at most once a minute unless a score was just added ---------- */
const WIDE=matchMedia('(min-width:1000px) and (min-aspect-ratio:5/4) and (hover:hover) and (pointer:fine)');let sideAt=0;
async function sideBoard(force){if(!WIDE.matches||!force&&Date.now()-sideAt<60000)return;sideAt=Date.now();const{rows,online}=await loadRows('today');
  document.getElementById('sideList').replaceChildren(...(rows.length?rows.slice(0,10).map((r,i)=>scoreRow(r,i,r.me)):[el('li',{class:'none',text:'No scores yet today. Be the first!'})]));
  document.getElementById('sideNote').textContent=online?'':'Saved on this device only'}
WIDE.addEventListener?.('change',()=>sideBoard(true));

/* ---------- tips: TIP_URL is the tip page (Ko-fi or GitHub Sponsors). While it's empty, no tip link shows anywhere ----------
   Phones and tablets get a small link on the title and game-over screens; big screens have the coffee cup instead */
const TIP_URL='https://ko-fi.com/guzlastudios';
// phones and tablets: the same joke as the big coffee cup on desktop, as one small line
const tipLink=()=>TIP_URL?el('a',{class:'tip',href:TIP_URL,target:'_blank',rel:'noopener'},[document.createTextNode('☕ Buy me '),el('b',{text:'0.0000001%'}),document.createTextNode(' of a cup of coffee')]):null;
{const a=document.getElementById('jokeTip');if(TIP_URL){a.href=TIP_URL;a.hidden=false}}

/* ---------- the coffee joke, on big screens only (see #coffee in index.html). The debug menu swaps in a ruder answer ---------- */
const COFFEE_SAYS='Payment received! That’s about one molecule of coffee. Thank you ☕';
const joke=document.getElementById('joke');
document.getElementById('coffee').addEventListener('click',e=>{initAudio();if(st==='play')pauseGame();
  const p=joke.firstElementChild;p.textContent=COFFEE_SAYS;joke.hidden=false;e.currentTarget.blur();[784,988,1319].forEach((f,i)=>setTimeout(()=>beep(f,.1),i*80))});
joke.addEventListener('click',()=>joke.hidden=true);

/* ---------- input ---------- */
let down=false,grab=0;
// the steering keys that are down, oldest first. The newest one steers, and letting it go gives way to one still held
const heldKeys=new Map(),wayOf=e=>({ArrowLeft:-1,a:-1,ArrowRight:1,d:1})[e.key.length===1?e.key.toLowerCase():e.key];
function hold(e,on){const way=wayOf(e);if(!way||on&&e.repeat&&heldKeys.has(e.code))return;heldKeys.delete(e.code);if(on)heldKeys.set(e.code,way);keyDir=[...heldKeys.values()].pop()||0}
// where a finger or the mouse sends the squad. When the view follows the squad, dragging moves it by the distance dragged: going to the finger would set it running
function steer(x,first){if(party&&VW<RW){if(!first)me.tx=clamp(me.tx+(x-grab)*1.5,30,RW-30);grab=x}else me.tx=x+camX}
function toXY(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*H]}
cv.addEventListener('pointerdown',e=>{const[x,y]=toXY(e);initAudio();e.preventDefault();
  if(st==='splash'){splashTap();return}
  if(st==='scene'){tapScene();return}
  if(y<20&&x>VW-22){toggleMusic();return}
  if(y<20&&x>VW-44&&x<=VW-22&&st==='play'){pauseGame();return}
  if(st==='play'){down=true;steer(x,1)}},{passive:false});
addEventListener('pointermove',e=>{if(down&&st==='play')steer(toXY(e)[0])});
addEventListener('pointerup',()=>down=false);addEventListener('pointercancel',()=>down=false);
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(st==='splash'){splashTap();return}
  if(!joke.hidden){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){joke.hidden=true;e.preventDefault()}return}
  if(e.key==='m'||e.key==='M'){initAudio();toggleMusic();return}
  if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(st==='play')pauseGame();else if(st==='pause'){st='play';hideUI()}else if(st==='scene'&&e.key==='Escape')endScene();return}
  if(st==='scene'&&(e.key==='ArrowRight'||e.key===' '&&e.target===document.body)){tapScene();return}
  if(wayOf(e)&&!e.metaKey&&!e.ctrlKey)hold(e,true);
});
addEventListener('keyup',e=>hold(e,false));
addEventListener('blur',()=>{heldKeys.clear();keyDir=0}); // a key let go in another window is never heard about
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='play'&&!net)pauseGame()});

/* ---------- offline play: sw.js keeps a copy of the game's files (Chrome, Safari, Firefox and Edge; needs https or localhost) ---------- */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* ---------- loop ---------- */
// reloading the page in a party goes straight back to it. Changing the look doesn't play the splash again
function begin(){let seen=0;try{seen=sessionStorage.getItem('dr_seen');sessionStorage.removeItem('dr_seen')}catch(e){}
  if(wasIn(inviteOf())){showTitle();netJoin(inviteOf())}else if(seen)showTitle();else startSplash();requestAnimationFrame(loop)}
// sprites with lettering are redrawn once the web font arrives
try{Promise.all([document.fonts.load('10px "Lilita One"'),document.fonts.load('700 10px Rubik')]).then(()=>{PLUS=null},()=>{})}catch(e){}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(st==='title'){scroll+=12*dt;touring(dt)}if(st==='splash')splashTick(dt);update(dt);rivalTick();draw();requestAnimationFrame(loop)}
// a look with a file of its own waits for it. If it can't be had, the game starts without it
if(LOOK==='classic')begin();else document.head.append(Object.assign(document.createElement('script'),{src:'js/'+LOOK+'.js',onload:begin,onerror:begin}));
