/* ---------- the road: 20 places from the village to the Warlord's tower, in order ----------
   k: key, also used by the story backgrounds. n: name. a: area (see AREAS). boss: who is at the end (see BOSSES in sprites.js).
   g/s1/s2: ground and its two tones. re/rd/rs/da: road edge, road, road marks, lane dashes (da: 0 for none). hz: haze at the top of the road.
   deco: roadside scenery. tr: music track. tp: its key change. fx: weather and lights (see drawFx in draw.js). cars: flying traffic. wires: colours of the lights strung over the road.
   hard: built ground, no grass or blobs. straight: straight road edge. city: the enemy wear lit visors.
   paint: extra ground detail. road: extra road detail. Both are drawn once into the repeating tile. */
const TILE=128,AREAS=['The countryside','The wilds','The edge of the city','Neon City'];
const verge=fn=>{for(const x of[0,138])fn(x)};
const cable=g=>{const p=[];for(let y=-2;y<=TILE+2;y+=4)p.push([20.4+Math.sin(y/TILE*Math.PI*2)*1.1,y]);line(g,p,C.ink,2);line(g,p,C.foe,1.1);line(g,p.map(([x,y])=>[x-.3,y]),'#ff9aa6',.3)}; // red cables run from the fields to the city
const slabs=(g,x0,x1,w,h,c,a=.5)=>{g.globalAlpha=a;for(let y=0;y<TILE;y+=h)line(g,[[x0,y],[x1,y]],c,.5);for(let y=0,r=0;y<TILE;y+=h,r++)for(let x=x0+(r%2?w/2:0);x<=x1;x+=w)line(g,[[x,y],[x,y+h]],c,.5);g.globalAlpha=1};
const ripples=(g,R,c,n=26)=>{g.globalAlpha=.5;for(let i=0;i<n;i++){const x=(i%2?138:0)+R()*17,y=R()*TILE;line(g,[[x,y],[x+1.6,y-.7],[x+3.2,y],[x+4.8,y-.7]],c,.55)}g.globalAlpha=1};
const neonEdge=(g,c)=>{for(const x of[24.6,135.4])for(const[w,a]of[[10,.1],[5,.2],[2.4,.35]]){g.globalAlpha=a;g.fillStyle=c;g.fillRect(x-w/2,0,w,TILE)}g.globalAlpha=1};
const wet=(g,R,cols,n=16)=>{for(let i=0;i<n;i++){const x=28+R()*104,y=R()*(TILE-44),h=16+R()*26,c=cols[i%cols.length],q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c+'00');q.addColorStop(.5,c);q.addColorStop(1,c+'00');g.globalAlpha=.2;g.fillStyle=q;g.fillRect(x,y,1.6+R()*4,h)}g.globalAlpha=1}; // neon mirrored in the wet road
const streetsBelow=(g,R,cols)=>verge(x0=>{for(let i=0;i<9;i++){const y=i*14.2+R()*3;g.globalAlpha=.3;line(g,[[x0,y],[x0+22,y]],cols[i%cols.length],.7)}for(let i=0;i<46;i++){g.globalAlpha=.3+R()*.6;fill(ov(g,x0+R()*22,R()*TILE,.35+R()*.35),cols[R()*cols.length|0])}g.globalAlpha=1});
const THEMES=[
 {k:'meadow',n:'Haybridge Meadows',a:0,boss:'bull',tr:0,tp:0,g:'#38b764',s1:'#2fa35a',s2:'#63cf6c',re:'#8f563b',rd:'#dca873',rs:'#c48a55',da:'#f7d9ae',hz:'#bff3ff',deco:[TREE,COTTAGE,BUSH,FLOW,TREE,FENCE,FLOW,TREE,BUSH],
  paint(g,R,wrap){for(let k=0;k<26;k++){const x=R()<.5?R()*22:138+R()*22,y=R()*TILE;wrap(x,y,.75,.75,[C.white,C.gold,C.foe][k%3])}}},
 {k:'fields',n:'Harvest Fields',a:0,boss:'scarecrow',tr:0,tp:2,g:'#dfae45',s1:'#c9962f',s2:'#f2d26c',re:'#8f563b',rd:'#b98257',rs:'#a06c45',da:'#f7d9ae',hz:'#fff0b8',fx:'leaf',deco:[WHEAT,HAY,WHEAT,BARN,WHEAT,PUMPKIN,FENCE,WHEAT,HAY],
  paint(g,R){g.globalAlpha=.8;verge(x0=>{for(let y=2;y<TILE;y+=4)for(let x=1;x<22;x+=2.2)line(g,[[x0+x,y+R()],[x0+x+.5,y-2]],R()<.5?'#f7dc84':'#b98428',.7)});g.globalAlpha=1;cable(g)}},
 {k:'forest',n:'Whisper Wood',a:0,boss:'treant',tr:2,tp:-4,g:'#1f6b4a',s1:'#195a40',s2:'#2b8257',re:'#4d3626',rd:'#8d6c4c',rs:'#785a3e',da:'#c9ac80',hz:'#8fe0b0',fx:'fireflies',deco:[BIGTREE,MUSH,BIGTREE,FERN,BIGTREE,STUMP,FERN],
  paint(g,R,wrap){for(let k=0;k<30;k++){const x=R()<.5?R()*22:138+R()*22;wrap(x,R()*TILE,1.1,.6,['#c9793c','#2fa35a','#8a5a34'][k%3])}cable(g)}},
 {k:'town',n:'Market Town',a:0,boss:'warlord',tr:0,tp:4,hard:1,straight:1,g:'#a89a86',s1:'#94866f',s2:'#beb19a',re:'#6f6254',rd:'#b9aea0',rs:'#a2968a',da:'#efe6d4',hz:'#ffd9a0',deco:[HOUSE1,STALL,HOUSE2,BARREL,HOUSE1,FLOW,HOUSE2,STALL],
  paint(g){verge(x=>slabs(g,x,x+22,5,4,'#7d705e',.55));cable(g)},road(g,R){for(let y=0,r=0;y<TILE;y+=4,r++)for(let x=27+(r%2)*2.6;x<133;x+=5.2){g.globalAlpha=.2+R()*.3;fill(rr(g,x,y+.4,4.6,3.2,1.2),R()<.5?'#8d8276':'#d6ccbe')}g.globalAlpha=1}},
 {k:'snow',n:'Lantern Pass',a:1,boss:'yeti',tr:2,tp:-2,fx:'snow',g:'#eaf2fa',s1:'#cfe0ee',s2:'#ffffff',re:'#6d8aa8',rd:'#9fb8cd',rs:'#86a1b9',da:'#ffffff',hz:'#ffffff',deco:[PINE,PINE,ICE,PINE,SNOWMAN,ROCK],
  paint(g,R,wrap){for(let k=0;k<16;k++)wrap(R()<.5?R()*20:140+R()*20,R()*TILE,5+R()*4,1.1,'#bcd3e6');g.globalAlpha=.5;for(let k=0;k<7;k++){const x=36+R()*80,y=4+R()*(TILE-12);line(g,[[x,y],[x+5,y+3],[x+8,y+2],[x+13,y+6]],C.white,.5)}g.globalAlpha=1}},
 {k:'volcano',n:'Mount Ember',a:1,boss:'golem',tr:4,tp:-4,fx:'embers',g:'#3d2233',s1:'#55283f',s2:'#6d2f45',re:'#ff8552',rd:'#5b6a86',rs:'#4b5872',da:'#ffcd75',hz:'#ff8552',deco:[LROCK,VENT,LROCK,ROCK],
  paint(g,R){for(const x0 of[2,9,15,141,148,155]){const p=[];for(let y=0;y<=TILE;y+=8)p.push([x0+Math.sin(y/TILE*Math.PI*4+x0)*2.6+(y%TILE?(R()-.5)*2.4:0),y]);const seg=p.slice(0,17);
      g.globalAlpha=.25;line(g,seg,C.hot,2.6);g.globalAlpha=.9;line(g,seg,C.hot,.9);line(g,seg,C.gold,.3);g.globalAlpha=1}}},
 {k:'desert',n:'The Singing Sands',a:1,boss:'worm',tr:1,tp:2,fx:'dust',g:'#f0cd80',s1:'#e2b264',s2:'#fbe4ac',re:'#9c5f3c',rd:'#c08a5a',rs:'#a5714a',da:'#f9e6b4',hz:'#ffd9a0',deco:[CACTUS,MESA,CACTUS,ROCK,BONES],
  paint(g,R){g.globalAlpha=.7;for(let y=6;y<TILE;y+=10.6)for(const x0 of[0,138]){g.beginPath();for(let x=0;x<=22;x+=1)g.lineTo(x0+x,y+Math.sin(x*.42+y)*1.2);g.lineWidth=.7;g.strokeStyle=this.s1;g.stroke()}g.globalAlpha=1}},
 {k:'scrap',n:'Scrapyard Highway',a:1,boss:'crusher',tr:1,tp:-3,fx:'dust',straight:1,g:'#9c6448',s1:'#84523c',s2:'#b5785a',re:'#54403c',rd:'#55505f',rs:'#494452',da:'#ffcd75',hz:'#e8708a',deco:[WRECK,TYRES,BILL,SCRAP,PYLON,TYRES,WRECK,SCRAP],
  paint(g){cable(g)},road(g,R){for(let i=0;i<9;i++){let x=32+R()*96,y=4+R()*(TILE-20);const p=[[x,y]];for(let k=0;k<5;k++)p.push([x+=(R()-.5)*7,y+=2+R()*2]);line(g,p,'#332f3c',.8)}g.globalAlpha=.4;for(let i=0;i<5;i++)fill(ov(g,36+R()*88,10+R()*108,5+R()*5,2+R()*2),C.ink);g.globalAlpha=1}},
 {k:'tin',n:'Tin Town',a:2,boss:'hound',tr:3,tp:-2,fx:'smoke',wires:[C.gold,C.gold,C.hot],g:'#584a56',s1:'#4a3d49',s2:'#6a5a66',re:'#3a2f3c',rd:'#7b6c70',rs:'#695b60',da:'#c9b48c',hz:'#a860a8',deco:[SHACK1,DISH,SHACK2,TANK,SHACK1,BARREL,SHACK2,SCRAP],
  paint(g,R,wrap){for(let k=0;k<12;k++)wrap(R()<.5?R()*20:140+R()*20,R()*TILE,3+R()*3,1.2,'#8a7fa8');cable(g)},road(g,R){g.globalAlpha=.5;for(let i=0;i<7;i++)fill(ov(g,36+R()*88,8+R()*112,5+R()*6,1.8+R()*2),'#8f7fb0');g.globalAlpha=1}},
 {k:'docks',n:'Iron Docks',a:2,boss:'crab',tr:1,tp:3,hard:1,straight:1,g:'#1d4a6b',s1:'#17405e',s2:'#2b6488',re:'#4b5670',rd:'#8791a0',rs:'#768090',da:'#ffcd75',hz:'#5a9cc8',fx:'ripples',deco:[CONT1,BUOY,CRANE,CONT2,BARREL,CONT1,BUOY],
  paint(g,R){ripples(g,R,'#5fa8cf',34)},road(g){for(let y=0;y<TILE;y+=32)line(g,[[26,y],[134,y]],'#5c6678',.8);for(const x of[28,132])for(let y=0;y<TILE;y+=8)fill(poly(g,[[x-1.6,y],[x+1.6,y+2],[x+1.6,y+5],[x-1.6,y+3]]),C.gold)}},
 {k:'factory',n:'The Helmet Works',a:2,boss:'foreman',tr:4,tp:-2,fx:'embers',hard:1,straight:1,g:'#2a1f2e',s1:'#241a28',s2:'#3a2a3c',re:'#e0a030',rd:'#5f5866',rs:'#524b59',da:'#ff8552',hz:'#ff8552',deco:[FURN,PIPES,HELMBOX,CHIM,FURN,HELMBOX,PIPES],
  paint(g){verge(x=>slabs(g,x,x+22,11,16,'#4a3448',.9));neonEdge(g,C.hot)},road(g){slabs(g,27,133,21.2,16,C.ink,.4);for(let y=2;y<TILE;y+=16)for(let x=29;x<133;x+=21.2)fill(ov(g,x,y,.5),C.ink);for(const x of[26.4,133.6])for(let y=0;y<TILE;y+=8)fill(poly(g,[[x-1.6,y],[x+1.6,y+2.4],[x+1.6,y+6],[x-1.6,y+3.6]]),C.ink)}},
 {k:'wall',n:'The City Wall',a:2,boss:'gatekeeper',tr:4,tp:1,fx:'search',hard:1,straight:1,g:'#343c54',s1:'#2c334a',s2:'#414a66',re:'#d8465a',rd:'#68738c',rs:'#5a657d',da:'#f8f8ff',hz:'#8a5ac0',deco:[WTOWER,BARR,FLOOD,WTOWER,BARR,FLOOD],
  paint(g){verge(x=>slabs(g,x,x+22,11,8,'#222840',.9));neonEdge(g,C.foe)},road(g){slabs(g,27,133,26.5,32,'#414b62',.8);g.globalAlpha=.35;for(const y of[20,84])for(let i=0;i<3;i++){const x=44+i*36;line(g,[[x-6,y+6],[x,y],[x+6,y+6]],C.white,2)}g.globalAlpha=1}},
 {k:'market',n:'Neon Night Market',a:3,boss:'dragon',tr:5,tp:0,fx:'rain',wires:[C.foe,C.hot,C.neon],cars:1,city:1,hard:1,straight:1,g:'#1a1436',s1:'#151030',s2:'#2a2050',re:'#ff4fd8',rd:'#302c50',rs:'#272344',da:'#ffcd75',hz:'#c23f9c',deco:[NSTALL,NSIGN1,LANT,NSTALL,NSIGN2,VEND,LANT,NSIGN3],
  paint(g){verge(x=>slabs(g,x,x+22,5.5,5.5,'#3a2c6a',.9));neonEdge(g,C.neon)},road(g,R){wet(g,R,[C.neon,C.squadHi,C.gold,C.violet],22)}},
 {k:'roofs',n:'The Rooftops',a:3,boss:'drone',tr:3,tp:3,fx:'stars',cars:1,city:1,hard:1,straight:1,g:'#0f1230',s1:'#0c0f28',s2:'#1a1f48',re:'#73eff7',rd:'#4a5378',rs:'#3f476a',da:'#8f9cc8',hz:'#4a3fa0',deco:[ACU,ANT,NBILL,TANK,ACU,NSIGN2,ANT],
  paint(g,R){streetsBelow(g,R,[C.gold,C.neon,C.squadHi]);neonEdge(g,C.squadHi)},road(g,R){for(let y=0;y<TILE;y+=64){line(g,[[26,y],[134,y]],C.ink,3);line(g,[[26,y+1.8],[134,y+1.8]],C.steel,.7)}for(let i=0;i<6;i++){const x=38+R()*80,y=10+i*20;ink(rr(g,x,y,6,5,.6),C.slate,.6);for(let k=1;k<4;k++)line(g,[[x+.8,y+k*1.3],[x+5.2,y+k*1.3]],C.ink,.4)}}},
 {k:'subway',n:'The Dead Line',a:3,boss:'train',tr:5,tp:-3,city:1,hard:1,straight:1,g:'#9fb0bd',s1:'#8b9dab',s2:'#b6c5d0',re:'#ffcd75',rd:'#3d3a4c',rs:'#332f40',da:0,hz:'#1a1c2c',deco:[PILLAR,BENCH,VEND,PILLAR,NSIGN3,BENCH],
  paint(g){verge(x=>slabs(g,x,x+22,5.5,5.5,C.white,.8));g.fillStyle=C.squadDk;g.globalAlpha=.5;for(const x of[0,158])g.fillRect(x,0,2,TILE);g.globalAlpha=1},
  road(g,R){g.globalAlpha=.6;for(let i=0;i<150;i++)fill(ov(g,28+R()*104,R()*TILE,.7+R(),.5+R()*.5),R()<.5?'#2a2736':'#57526a');g.globalAlpha=1;for(const c of LX){for(let y=2;y<TILE;y+=8){fill(rr(g,c-14,y,28,3.4,.5),C.ink);fill(rr(g,c-13.5,y+.3,27,2.4,.4),'#6b5148')}for(const x of[c-9,c+9]){line(g,[[x,-2],[x,TILE+2]],C.ink,2.6);line(g,[[x,-2],[x,TILE+2]],C.steel,1.5);line(g,[[x-.3,-2],[x-.3,TILE+2]],C.white,.4)}}}},
 {k:'under',n:'Drowned District',a:3,boss:'gator',tr:2,tp:-5,fx:'drips',wires:[C.jade,C.neon],city:1,hard:1,straight:1,g:'#0f4a50',s1:'#0c3d44',s2:'#1b6a68',re:'#3fe0a0',rd:'#48686c',rs:'#3d5a5f',da:'#7fb0a8',hz:'#2fae8c',deco:[UPIPE,MOSS,DEADSIGN,MOSS,UPIPE,TYRES],
  paint(g,R){ripples(g,R,C.jade,30);neonEdge(g,C.jade)},road(g,R){slabs(g,27,133,17.7,16,'#2c464c',.8);for(let i=0;i<9;i++){const x=34+R()*92,y=8+R()*110;g.globalAlpha=.5;fill(ov(g,x,y,6+R()*7,2.2+R()*2),'#1b6a68');g.globalAlpha=.6;fill(ov(g,x-2,y-.7,2.4,.6),C.jade)}g.globalAlpha=1}},
 {k:'glass',n:'The Glass Quarter',a:3,boss:'chairman',tr:3,tp:5,cars:1,city:1,hard:1,straight:1,g:'#c4d6ec',s1:'#b0c6e0',s2:'#dfeaf7',re:'#ffcd75',rd:'#8798bc',rs:'#788ab0',da:'#f8f8ff',hz:'#ffc4e4',deco:[GLASS1,POT,HOLO,GLASS2,POT,GLASS1,HOLO],
  paint(g){verge(x=>slabs(g,x,x+22,7.4,7.4,C.white,.9));neonEdge(g,C.gold)},road(g,R){slabs(g,27,133,35.3,21.4,'#a9b8d8',.9);wet(g,R,['#ffffff','#ffc4e4','#bff3ff'],14)}},
 {k:'data',n:'The Data Core',a:3,boss:'mech',tr:5,tp:2,fx:'data',city:1,hard:1,straight:1,g:'#07241f',s1:'#051b18',s2:'#0d3a30',re:'#b6ff5c',rd:'#1c3f46',rs:'#17353c',da:'#3fe0a0',hz:'#1fae7c',deco:[RACK,RACK,NODE,RACK,NODE],
  paint(g){neonEdge(g,C.acid)},road(g,R){g.globalAlpha=.55;for(let i=0;i<22;i++){let x=30+Math.round(R()*20)*5,y=Math.round(R()*20)*5;const p=[[x,y]];for(let k=0;k<3;k++){if(R()<.5)y+=10;else{const d=(R()<.5?-1:1)*5;x=Math.max(30,Math.min(130,x+d));y+=5}p.push([x,y])}if(y<TILE-2){line(g,p,C.jade,.6);fill(ov(g,x,y,1.1),C.jade);fill(ov(g,p[0][0],p[0][1],1.1),C.jade)}}g.globalAlpha=1}},
 {k:'rail',n:'The Sky Rail',a:3,boss:'rook',tr:4,tp:3,fx:'stars',cars:2,city:1,hard:1,straight:1,g:'#2a2468',s1:'#221d56',s2:'#3d3488',re:'#ff4fd8',rd:'#525a88',rs:'#464d78',da:0,hz:'#ff8ac0',deco:[CLOUD,RPYL,CLOUD,CLOUD,RPYL],
  paint(g,R){streetsBelow(g,R,[C.gold,C.neon,C.squadHi,C.violet]);neonEdge(g,C.neon)},road(g){for(let y=0;y<TILE;y+=16)line(g,[[26,y],[134,y]],'#3a4070',.9);for(const x of LX){g.globalAlpha=.3;line(g,[[x,0],[x,TILE]],C.squadHi,6);g.globalAlpha=1;line(g,[[x,0],[x,TILE]],C.squadHi,1.6);line(g,[[x,0],[x,TILE]],C.white,.5)}for(const x of[62,98])line(g,[[x,0],[x,TILE]],C.ink,1.4)}},
 {k:'tower',n:'The Horned Tower',a:3,boss:'king',tr:5,tp:5,fx:'embers',city:1,hard:1,straight:1,g:'#17111f',s1:'#120d19',s2:'#241a30',re:'#ffcd75',rd:'#4c2036',rs:'#421a2e',da:0,hz:'#d8465a',deco:[STATUE,REDCOL,FLAG,STATUE,REDCOL,FLAG],
  paint(g){verge(x=>slabs(g,x,x+22,11,11,'#3a2a48',.9));neonEdge(g,C.foe)},road(g){for(let y=0;y<TILE;y+=32)for(const x of LX){g.globalAlpha=.4;line(g,[[x,y+4],[x+9,y+16],[x,y+28],[x-9,y+16],[x,y+4]],C.gold,.8);fill(ov(g,x,y+16,1.6),C.gold);g.globalAlpha=1}for(const x of[29,131])line(g,[[x,0],[x,TILE]],C.goldDk,.9)}}];
const placeOf=L=>L<=THEMES.length?L-1:12+(L-THEMES.length-1)%8; // bonus stages stay in Neon City
const clamp01=v=>Math.max(0,Math.min(1,v));
let TH=THEMES[0],GT=null,DECO=[],DECO_LEN=1400,LIGHT=null,HAZE=null;
/* lo-fi: the ground and the scenery at dusk. The same pictures, washed with violet. The brighter a place is, the more it is dimmed; the neon city is dark already */
const lumOf=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255},DUSKED=new Map();
function dusk(s,k,road){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;c.w=s.w;c.h=s.h;c.gl=s.gl;const g=c.getContext('2d'),u=s.width/s.w;g.drawImage(s,0,0);
  g.globalCompositeOperation='color';g.globalAlpha=.22*k;g.fillStyle='#6a58b8';g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='multiply';g.globalAlpha=k;g.fillStyle='#9c8bd6';g.fillRect(0,0,c.width,c.height);
  if(road){g.globalAlpha=road;g.fillStyle='#8478c4';g.fillRect(25.6*u,0,108.8*u,c.height)} // the road darker still
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(s,0,0);return c}
const duskOf=(s,k)=>{const key=k.toFixed(2);let m=DUSKED.get(s);if(!m)DUSKED.set(s,m={});return m[key]||=dusk(s,k)};
const HAZE_A=LOFI?'40':'78',HAZE_TO=84; // how thick the haze is at the top of the road (hex alpha), and how far down it reaches
function setTheme(i){TH=THEMES[i%THEMES.length];const R=rng(42+i);
  GT=art(W,TILE,g=>{ // ground and road, repeating vertically
    g.fillStyle=TH.g;g.fillRect(0,0,W,TILE);
    const wrap=(x,y,rx,ry,c)=>{for(const o of[-TILE,0,TILE])fill(ov(g,x,y+o,rx,ry),c)};
    if(!TH.hard){g.globalAlpha=.55;for(let k=0;k<46;k++)wrap(R()*W,R()*TILE,3+R()*7,2+R()*4,R()<.6?TH.s1:TH.s2);
    g.globalAlpha=.9;for(let k=0;k<110;k++){const x=R()*W,y=2+R()*(TILE-4);line(g,[[x,y],[x+.5,y-1.5]],R()<.5?TH.s1:TH.s2,.5)}}
    g.globalAlpha=1;TH.paint(g,R,wrap);
    const wob=TH.straight?0:.7,road=(m,c)=>{g.beginPath();for(let y=-2;y<=TILE+2;y+=2)g.lineTo(24+m+Math.sin(y/TILE*Math.PI*6)*wob,y);for(let y=TILE+2;y>=-2;y-=2)g.lineTo(136-m+Math.sin(y/TILE*Math.PI*4+1)*wob,y);g.closePath();fill(g,c)};
    g.globalAlpha=.25;road(-1.6,C.ink);g.globalAlpha=1;road(0,TH.re);road(1.6,TH.rd);
    const q=g.createLinearGradient(25,0,135,0);q.addColorStop(0,C.ink+'55');q.addColorStop(.1,C.ink+'00');q.addColorStop(.9,C.ink+'00');q.addColorStop(1,C.ink+'55');road(1.6,q);
    if(!TH.hard){g.globalAlpha=.4;for(let k=0;k<22;k++)wrap(36+R()*88,R()*TILE,4+R()*9,2+R()*4,TH.rs);
    g.globalAlpha=.85;for(let k=0;k<60;k++)wrap(30+R()*100,R()*TILE,.3+R()*.6,.3+R()*.35,TH.rs)}
    g.globalAlpha=1;if(TH.road){g.save();g.beginPath();g.rect(25.6,0,108.8,TILE);g.clip();TH.road(g,R);g.restore()}
    if(TH.da){g.globalAlpha=.8;for(let y=2;y<TILE;y+=16)for(const x of[62,98])fill(rr(g,x-.9,y,1.8,8,.7),TH.da)}g.globalAlpha=1;
  });
  const dim=LOFI?clamp01(lumOf(TH.g)*1.5):0;if(LOFI)GT=dusk(GT,dim,clamp01(lumOf(TH.rd)*1.7-.2));
  // haze far up the road, drawn over the ground and scenery but under everyone on it, so the road fades into the distance
  // while the soldiers, boxes and bosses stay clear. Then darker corners, over everything
  HAZE=art(W,96,g=>{const q=g.createLinearGradient(0,19,0,HAZE_TO);q.addColorStop(0,TH.hz+HAZE_A);q.addColorStop(.45,TH.hz+'30');q.addColorStop(1,TH.hz+'00');g.fillStyle=q;g.fillRect(0,0,W,96)},2);
  LIGHT=art(W,H,g=>{const q=g.createRadialGradient(80,150,95,80,150,205);q.addColorStop(0,C.ink+'00');q.addColorStop(1,C.ink+'90');g.fillStyle=q;g.fillRect(0,0,W,H)},2);
  // scenery: one tidy row on each side, spaced so nothing overlaps
  DECO=[];const D=rng(7+i);for(const side of[0,1])for(let y=side*9,k=side*2;y<DECO_LEN-46;k++){const s=TH.deco[k%TH.deco.length];y+=s.h*.86+2+D()*9;
    const room=Math.max(0,22.5-s.w);DECO.push({s:LOFI?duskOf(s,Math.max(.45,dim)):s,x:side?137.5+D()*room:D()*room,y})}
  DECO.sort((a,b)=>a.y-b.y);
  document.documentElement.style.setProperty('--ground',TH.g)}
setTheme(0);

/* where each visible soldier stands around the middle of the squad */
const MAXS=60,OFF=[];for(let i=0;i<MAXS;i++){const r=2.95*Math.sqrt(i),a=i*2.39996;OFF.push([r*Math.cos(a),r*Math.sin(a)*.56])}
