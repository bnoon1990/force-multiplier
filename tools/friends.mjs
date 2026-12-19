// Simulated friends to play with when you're on your own. Start the game with `npm run dev`, then in another terminal:
//   npm run friends -- 482913              three friends join your party
//   npm run friends -- 482913 2 150        two friends, each with about 150 ms of delay
//   npm run friends                        they start the party, and print a link for you to join
// They play through the same connection and the same code as a real phone. Stop them with Ctrl+C
import { player, newCode } from './player.mjs';
const args = process.argv.slice(2), base = process.env.GAME || 'http://localhost:8787', given = /^\d{6}$/.test(args[0] || '') ? args.shift() : '', n = Math.min(3, Math.max(1, +args[0] || 3)), lag = +args[1] || 0;
let code = given; try { code ||= await newCode(base) } catch { console.log('Can’t reach the game at ' + base + '. Is `npm run dev` running?'); process.exit(1) }
const names = ['Ada', 'Rex', 'Juno'], all = names.slice(0, n).map((name, i) => { const p = player(base); setTimeout(() => p.join(code, name, lag), i * 400); return p });
if (!given) console.log('\nJoin them at  ' + base + '/#' + code + '\n');
let said = ''; setInterval(() => {
  for (const p of all) { const P = p.NET.party; if (P && (P.phase === 'between' || P.phase === 'over') && p.NET.screen !== 'wait' && P.list[P.you] && !P.list[P.you].ready) p.ready(); if (p.stepErr) { console.error(p.stepErr); process.exit(1) } }
  const P = all[0].NET.party, now = !all.some(p => p.NET.want) ? 'gone' : !P ? 'joining' : P.phase === 'lobby' ? 'lobby, press Start when you’re ready (' + P.list.length + ' in the party)' : P.phase === 'play' ? 'playing stage ' + P.lvl : P.phase === 'between' ? 'won! Ready for stage ' + P.lvl : 'lost, ready to try stage ' + P.lvl + ' again';
  if (now !== said) { console.log('Party ' + code + ': ' + (now === 'gone' ? 'the friends couldn’t join. Is the code right, and is there room?' : now)); said = now } if (now === 'gone') process.exit(1) }, 500);
process.on('SIGINT', () => { for (const p of all) p.leave(); setTimeout(() => process.exit(), 200) });
