/* ---------- the look: one game, more than one style ----------
   ?look=lofi in the address picks one, and so does the button on the title screen. The choice is remembered on this device.
   A look may change colours, pictures and sound, never the rules, so every look shares the same high scores. To add one: its name here,
   its colours below, and a file js/<name>.js for anything bigger, which is only fetched when that look is on (see the end of ui.js). */
const LOOKS=['classic','lofi'],LOOK=(()=>{try{const q=new URLSearchParams(location.search).get('look'),ok=k=>LOOKS.includes(k);
  if(ok(q))try{localStorage.setItem('dr_look',q)}catch(e){}if(ok(q))return q;const k=localStorage.getItem('dr_look');return ok(k)?k:'classic'}catch(e){return'classic'}})();
const LOFI=LOOK==='lofi';

/* ---------- theme: every colour and font in one place. An edition of your own starts by changing this file. ----------
   Names say what a colour is for, not its exact shade. They are also available in css/style.css as var(--name). */
const C={
  ink:'#1a1c2c',white:'#f8f8ff',panel:'rgba(26,28,44,.92)',    // outlines, highlights, HUD and menus
  squad:'#41a6f6',squadDk:'#3b5dc9',squadDeep:'#29366f',squadHi:'#73eff7', // your side and the +1 banners
  foe:'#d8465a',foeDk:'#9c2f4b',foeHat:'#5d275d',foeHi:'#a05ca0',          // the red legion
  gold:'#ffcd75',hot:'#ff8552',goldDk:'#d18a3c',                // rewards, fire, warnings
  good:'#38b764',goodHi:'#a7f070',goodDk:'#257179',             // plants, progress, the Play button
  steel:'#94b0c2',slate:'#566c86',coal:'#333c57',               // metal and stone
  neon:'#ff4fd8',violet:'#8a5cff',acid:'#b6ff5c',jade:'#3fe0a0',  // city lights
  skin:'#ffd9a3',wood:'#8f563b',woodDk:'#693c2b'};
// lo-fi: dusk. The ground and scenery are dimmed to match (see dusk() in stages.js), so whatever matters in play stays the brightest thing on the road
if(LOFI)Object.assign(C,{ink:'#1b1230',white:'#fff4dc',panel:'rgba(27,18,48,.9)',squad:'#1fb8c4',squadDk:'#157a94',squadDeep:'#174a68',squadHi:'#8ff2d8',
  foe:'#f4556a',foeDk:'#b03a5c',foeHat:'#5a2a6c',foeHi:'#b583e6',gold:'#ffc95c',hot:'#ff9a5c',goldDk:'#cf8f48',good:'#4cc08a',goodHi:'#bdee8c',goodDk:'#1f7a70',
  steel:'#b0a6d0',slate:'#6f629a',coal:'#3a2f5e',neon:'#ff7cc4',violet:'#8f74ee',acid:'#d4f08a',jade:'#64dcb8',skin:'#ffd2a6',wood:'#9a5f4a',woodDk:'#6b403c'});
const DISP="'Lilita One','Arial Rounded MT Bold',Impact,sans-serif",BODY="Rubik,'Avenir Next',system-ui,sans-serif";
for(const k in C)document.documentElement.style.setProperty('--'+k,C[k]);
