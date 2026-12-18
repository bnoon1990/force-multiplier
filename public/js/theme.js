/* ---------- theme: every colour and font in one place. An edition (lofi, cyberpunk...) starts by changing this file. ----------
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
const DISP="'Lilita One','Arial Rounded MT Bold',Impact,sans-serif",BODY="Rubik,'Avenir Next',system-ui,sans-serif";
for(const k in C)document.documentElement.style.setProperty('--'+k,C[k]);
