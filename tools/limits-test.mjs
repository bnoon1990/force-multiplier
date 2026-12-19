// Checks what keeps online parties inside the free daily allowance (worker/limits.js), on a throwaway local server with short waits. Usage: npm run test:limits   (about a minute)
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { player, askParty } from './player.mjs';
import { closed, passOk } from '../worker/limits.js';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'limits-')), port = 8797, base = `http://127.0.0.1:${port}`, log = fs.openSync(path.join(dir, 'log'), 'w'), conf = ['-c', 'dev/wrangler.jsonc', '--persist-to', dir];
const d1 = (...a) => execFileSync('npx', ['wrangler', 'd1', ...a, ...conf], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CI: '1' } }).toString(), sql = q => JSON.parse(d1('execute', 'DB', '--local', '--json', '--command', q))[0].results;
d1('migrations', 'apply', 'DB', '--local');
const server = spawn('npx', ['wrangler', 'dev', ...conf, '--port', port, '--inspector-port', port + 1000, '--var', 'PARTY_IDLE:6', '--var', 'PARTY_EACH:3', '--var', 'PARTY_PASS:short,Open Sesame Please'], { stdio: ['ignore', log, log], detached: true });
let failed = 0; const check = (what, ok, more = '') => { if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (more !== '' ? '  (' + more + ')' : '')) };
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(40) } return false };
const state = async () => (await (await fetch(base + '/api/party')).json()).state, ask = async (body = { ts: 'XXXX.DUMMY.TOKEN.XXXX' }) => { const r = await askParty(base, body); return r.error || 'made ' + r.code };
const join = async code => { const all = ['Ada', 'Rex'].map(() => player(base)); for (const p of all) { p.join(code, 'Ada'); await until(() => p.NET.party) } return all };
try {
  for (let i = 0; ; i++) { try { await fetch(base); break } catch (e) { if (i > 60) { console.log(fs.readFileSync(path.join(dir, 'log'), 'utf8').slice(-1500)); throw e } await wait(500) } }
  check('switched off: no parties', await closed({ PARTIES: 'off' }, '') === 'off');
  check('password: too short a one never works', !await passOk({ PARTY_PASS: 'short, ' }, 'short') && !await passOk({ PARTY_PASS: '' }, '') && !await passOk({}, 'anything'));
  check('a new day is open', await state() === ''); check('no human check, no party', await ask({}) === 'human');
  const one = (await ask()).slice(5), two = (await ask()).slice(5); check('anyone can start a party', /^\d{6}$/.test(one) && /^\d{6}$/.test(two));
  const still = await join(one), play = await join(two); play.forEach(p => p.auto = false); play[0].ready(); check('it plays', await until(() => play.every(p => p.st === 'play')));
  let n = 0; const fidget = setInterval(() => play.forEach(p => p.go(n++ % 4 < 2 ? 30 : 33)), 400); // at the edge of the road, so they lose soon
  await ask(); check('one address can only have so many open', await ask() === 'yours'); check('a wrong password is refused', await ask({ pass: 'open sesame' }) === 'pass');
  check('the password gets past that, whatever the capitals', /^made/.test(await ask({ pass: ' open  sesame PLEASE ' })));
  check('a party nobody plays is closed', await until(() => still.every(p => !p.NET.want), 20000)); await wait(1500); const back = player(base); back.join(one, 'Ada'); check('and its code stops working', await until(() => !back.NET.want)); check('a party being played is not', play.every(p => p.net && p.st === 'play'));
  const [u] = sql('SELECT secs, reqs FROM party_use'); check('the time used is written down', u.secs > 18 && u.secs < 70 && u.reqs > 4, Math.round(u.secs) + ' seconds, ' + u.reqs.toFixed(1) + ' requests');
  check('closed parties are forgotten', !sql('SELECT code FROM parties').some(r => r.code === one)); check('no address is stored', sql('SELECT who FROM parties').every(r => /^[0-9a-f]{64}$/.test(r.who)));
  sql('UPDATE party_use SET secs = 62500'); check('after 60% of the day, the public are told so', await state() === 'spent' && await ask() === 'spent'); check('with the password a party starts', /^made/.test(await ask({ pass: 'open sesame please' })));
  await wait(2500); check('a public party already playing is left alone', play.every(p => p.st === 'play') || play[0].NET.party.phase === 'over');
  check('its stage ends', await until(() => play[0].NET.party.phase !== 'play', 100e3), play[0].NET.party.phase); await wait(500); play.forEach(p => p.ready()); check('then it needs the password', await until(() => play.every(p => p.NET.screen === 'spent')));
  play[0].raw('{"t":"pass","pass":"wrong wrong"}'); await wait(400); check('a wrong one doesn’t do', play[0].NET.party.phase !== 'play'); play[0].raw('{"t":"pass","pass":"open sesame please"}'); check('the right one carries the same party on', await until(() => play.every(p => p.st === 'play')));
  clearInterval(fidget); sql('UPDATE party_use SET secs = 0, reqs = 60001'); check('requests count as well as time', await state() === 'spent');
  sql("UPDATE party_use SET day = '2020-01-01'"); check('it starts afresh the next day', await state() === '');
  const said = fs.readFileSync(path.join(dir, 'log'), 'utf8').split('\n').filter(l => /error|exception/i.test(l)); check('the server logged no errors', !said.length, said.slice(0, 3).join(' | ').slice(0, 400));
} catch (e) { check('the test ran', false, e.stack) } finally { try { process.kill(-server.pid) } catch {} fs.rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? failed + ' failed' : 'All passed'); process.exit(failed ? 1 : 0);
