// Plays parties through to the party board on a throwaway local server (worker/teams.js). Usage: npm run test:teams   (about two minutes: one party wins a stage first)
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { player, newCode } from './player.mjs';
import { better } from '../worker/teams.js';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'teams-')), port = 8793, base = `http://127.0.0.1:${port}`, log = fs.openSync(path.join(dir, 'log'), 'w'), conf = ['-c', 'dev/wrangler.jsonc', '--persist-to', dir];
execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local', ...conf], { stdio: 'pipe', env: { ...process.env, CI: '1' } });
const server = spawn('npx', ['wrangler', 'dev', ...conf, '--port', port, '--inspector-port', port + 1000], { stdio: ['ignore', log, log], detached: true });
let failed = 0; const check = (what, ok, more = '') => { if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (more !== '' ? '  (' + more + ')' : '')) };
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(40) } return false };
const board = async (id = '', when = '') => (await (await fetch(base + '/api/teams' + when, { headers: { 'x-player': id } })).json()).rows;
const party = async names => { const code = await newCode(base), all = []; for (const n of names) { const p = player(base); p.id = crypto.randomUUID(); p.join(code, n); await until(() => p.NET.party); all.push(p) } return all };
const name = (p, n, id = p.id) => p.raw(JSON.stringify({ t: 'name', name: n, id })), best = p => p.NET.party.best, phase = p => p.NET.party.phase;
// stand at the edge of the road, so the stage is lost
const lose = async all => { all.forEach(p => p.auto = false); let n = 0; const t = setInterval(() => all.forEach(p => p.go(n++ % 4 < 2 ? 30 : 33)), 400); const ok = await until(() => phase(all[0]) === 'over', 110e3); clearInterval(t); await wait(200); return ok };

async function lost() {
  const [a, b] = await party(['Ada', 'Rex']); a.ready(); await until(() => a.st === 'play'); check('no board until there is a result', !best(a)); check('a defeat ends the run', await lose([a, b]));
  const r = { ...best(a) }; check('its result is ready to name', r.lvl === 1 && r.people === 2 && !r.name && Math.abs(r.per - a.score / 2) <= 1, r.per + ' each of ' + a.score); check('the first to arrive is the leader', a.NET.party.lead === 0 && b.NET.party.lead === 0);
  name(b, 'Not the leader'); name(a, 'fuck you'); name(a, 'visit spam.com'); name(a, 'No id', 'x'); await wait(500); check('only the leader, a clean name and a real id will do', !(await board()).length);
  name(a, '  The   Gatling Grannies and everyone  '); check('everyone sees the team go on the board', await until(() => best(b).name), best(b).name + ', #' + best(b).place + ' today'); check('names stop at 24 characters', best(b).name === 'The Gatling Grannies and'); name(a, 'Second try'); await wait(400);
  const [row] = await board(a.id), all = await board(b.id, '?when=today'); check('one row, with the server’s own score', (await board()).length === 1 && row.score === r.per && row.level === 1 && row.people === 2 && row.me === true); check('today’s board has it, and only the leader’s is marked', all.length === 1 && all[0].me === false);
  a.ready(); b.ready(); await until(() => phase(a) === 'play'); await lose([a, b]); const again = best(a); if (!again.name) { name(a, 'the gatling grannies AND'); await until(() => best(a).name) } const rows = await board(a.id); check('the same team keeps one row, at its best', rows.length === 1 && rows[0].score === Math.max(r.per, again.per), rows.map(x => x.name + ' ' + x.score).join());
  a.leave(); b.leave();
}
async function won() {
  const [a, b, c] = await party(['Juno', 'Kit', 'Zed']); a.ready(); check('a stage won', await until(() => phase(a) === 'between', 110e3)); await wait(200); const r = { ...best(a) }; check('counts too, shared between the squads', r.lvl === 1 && r.people === 3 && Math.abs(r.per - a.NET.party.score / 3) <= 1, r.per + ' each');
  a.leave(); await until(() => b.NET.party.list.length === 2 || b.NET.party.lead !== 0); check('when the leader leaves, the next can name the team', b.NET.party.lead === b.NET.party.you); name(b, 'Bed Time'); check('and a run that just stops goes on the board', await until(() => best(c).name === 'Bed Time'));
  b.ready(); c.ready(); await until(() => phase(b) === 'play'); await lose([b, c]); const s = best(b); check('a further stage in the same run is a better result', s.lvl === 2 && !s.name && s.per > r.per && s.people === 2, 'stage ' + s.lvl + ', ' + s.per + ' each');
  b.ready(); await wait(300); check('there is longer to name the team after a defeat', c.NET.party.go > 18e3); c.raw('{"t":"go","from":1}'); check('one of two asking for stage 1 is not enough', await until(() => phase(b) === 'play') && b.lvl === 2, 'stage ' + b.lvl); check('and a run from stage 2 doesn’t count', !b.NET.party.run);
  await lose([b, c]); check('so it changes nothing', best(b).per === s.per); b.raw('{"t":"go","from":1}'); c.raw('{"t":"go","from":1}'); check('both asking does it, and it counts', await until(() => phase(b) === 'play' && b.lvl === 1) && b.NET.party.run); b.leave(); c.leave();
}
async function alone() {
  const [a] = await party(['Solo']); a.raw('{"t":"bot","n":1}'); await until(() => a.NET.party.list.length === 2); a.ready(); await until(() => a.st === 'play'); check('one person and the computer is not a team', !a.NET.party.run); a.leave();
  check('further beats richer, then the score counts', better({ lvl: 3, per: 5 }, { lvl: 2, per: 9e6 }) && better({ lvl: 3, per: 6 }, { lvl: 3, per: 5 }) && !better({ lvl: 3, per: 5 }, { lvl: 3, per: 5 }));
}
try {
  for (let i = 0; ; i++) { try { await fetch(base); break } catch (e) { if (i > 60) throw e; await wait(500) } }
  await Promise.all([lost(), won(), alone()].map(p => p.catch(e => check('a test stopped', false, e.stack))));
  const rows = await board(); check('the board is in order', rows.every((r, i) => !i || rows[i - 1].level > r.level || rows[i - 1].level === r.level && rows[i - 1].score >= r.score), rows.map(r => r.name + ' ' + r.level + '/' + r.score).join(', '));
  const said = fs.readFileSync(path.join(dir, 'log'), 'utf8').split('\n').filter(l => /error|exception/i.test(l)); check('the server logged no errors', !said.length, said.slice(0, 3).join(' | ').slice(0, 400));
} catch (e) { check('the test ran', false, e.stack) } finally { try { process.kill(-server.pid) } catch {} fs.rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? failed + ' failed' : 'All passed'); process.exit(failed ? 1 : 0);
