// Runs the real party server locally and fills it with simulated players over real connections. Usage: npm run test:party [-- good|poor|drop|rules]   (about a minute and a half)
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { player, newCode } from './player.mjs';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'party-')), port = 8798, base = `http://127.0.0.1:${port}`, log = fs.openSync(path.join(dir, 'log'), 'w');
execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local', '-c', 'dev/wrangler.jsonc', '--persist-to', dir], { stdio: 'pipe', env: { ...process.env, CI: '1' } });
const server = spawn('npx', ['wrangler', 'dev', '-c', 'dev/wrangler.jsonc', '--port', port, '--inspector-port', port + 1000, '--persist-to', dir], { stdio: ['ignore', log, log], detached: true });
let failed = 0; const check = (what, ok, more = '') => { if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (more !== '' ? '  (' + more + ')' : '')) };
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(40) } return false };
const join = async (code, names, lag = 0) => { const all = names.map(() => player(base)); for (let i = 0; i < all.length; i++) { all[i].join(code, names[i], lag); await until(() => all[i].NET.party) } return all };
const bye = all => all.forEach(p => { p.leave(); clearInterval(p.timer) });
const raw = code => new Promise((ok, no) => { const w = new WebSocket(`ws://127.0.0.1:${port}/api/party/${code}`); w.binaryType = 'arraybuffer'; w.got = []; w.onmessage = e => w.got.push(e.data); w.onclose = e => w.shut = e.code; w.onopen = () => ok(w); w.onerror = no });
const errors = all => all.map(p => p.stepErr).filter(Boolean).map(e => e.stack.split('\n').slice(0, 3).join(' ')).join('; ');

// four players from the lobby to the end of stage 1 and into stage 2. Every few seconds each compares its screen with the server's truth
async function wholeStage(label, lag) {
  const all = await join(await newCode(base), ['Ada', 'Rex', 'Juno', 'Kit'], lag), seen = [];
  check(label + ': four in the lobby', all.every(p => p.NET.party.list.length === 4)); all[0].ready();
  check(label + ': everyone starts', await until(() => all.every(p => p.st === 'play' && p.squads.length === 4)));
  const t0 = performance.now(); for (const p of all) p.NET.inB = p.NET.outN = 0; await wait(10000);
  // the server's answer about this moment arrives one delay later. On a poor signal about one in five differs, and anything from 10% to 40% in a sample this small: two squads can reach for the same one
  const saw = all.map(p => p.NET.caught); await wait(all[0].NET.rtt * 1000 + 50); const off = all.map((p, i) => saw[i] - (p.NET.served - 10 + p.NET.lost)), caught = saw.reduce((a, b) => a + b), bad = off.reduce((n, v) => n + Math.abs(v), 0);
  check(label + ': +1s you see yourself catch are the ones you get', bad <= Math.max(4, caught * (lag ? .6 : .06)), caught + ' caught on screen, ' + bad + ' different on the server');
  let k = 0; while (all[0].st === 'play' && performance.now() - t0 < 130e3) { const p = all[k++ % 4]; p.NET.audit = null; p.sync(); await wait(1200); if (p.NET.audit) seen.push(p.NET.audit) }
  const secs = (performance.now() - t0) / 1000, n = seen.reduce((a, s) => a + s.n, 0), mean = seen.reduce((a, s) => a + s.mean * s.n, 0) / n, lost = seen.reduce((a, s) => a + s.lost, 0), ghosts = seen.reduce((a, s) => a + s.ghosts, 0);
  check(label + ': enemies are where the server says', n > 500 && mean < 3, n + ' checked, ' + mean.toFixed(1) + ' units out on average, worst ' + Math.max(...seen.map(s => s.worst)).toFixed(0) + '; a soldier is 12 wide');
  check(label + ': no enemy missing or left behind', lost + ghosts <= n * .002, lost + ' missing and ' + ghosts + ' left behind of ' + n);
  check(label + ': traffic', all.every(p => p.NET.inB / secs < 12e3), (all[0].NET.inB / secs / 1024).toFixed(1) + ' KB a second to each, ' + (all[0].NET.outN / secs).toFixed(1) + ' messages a second back, delay ' + Math.round(all[0].NET.rtt * 1000) + ' ms');
  await until(() => all.every(p => p.NET.party.phase !== 'play')); await wait(400 + lag); const end = all.map(p => [p.st, p.score, p.squads.map(q => q.count).join('/')].join(' '));
  check(label + ': everyone sees the same ending', new Set(all.map(p => p.st + p.score)).size === 1, end[0]);
  if (all[0].NET.party.phase === 'between') { for (const p of all.slice(1)) p.ready(); await wait(500 + lag); check(label + ': waits for the slowest reader', all[1].NET.party.phase === 'between'); all[0].ready(); check(label + ': stage 2 when all are ready', await until(() => all.every(p => p.st === 'play' && p.lvl === 2))) }
  check(label + ': no errors', !errors(all), errors(all)); bye(all);
}
async function dropouts() {
  const all = await join(await newCode(base), ['Ada', 'Rex']), [a, b] = all; a.ready(); await until(() => b.st === 'play'); await wait(2500);
  const code = a.NET.code, count = () => a.squads[1].count; b.drop(); await wait(60); check('drop: a lost connection gets its own squad back', await until(() => b.NET.sock?.readyState === 1 && b.st === 'play' && b.squads.indexOf(b.me) === 1, 4000), count() + ' soldiers');
  const quiet = b.NET.sock; quiet.onmessage = () => {}; check('drop: a connection that goes silent is replaced', await until(() => b.NET.sock && b.NET.sock !== quiet && b.NET.sock.readyState === 1, 8000)); await wait(300);
  b.hide(true); b.frozen = true; b.auto = false; await wait(200); const x = a.squads[1].x; await until(() => Math.abs(a.squads[1].x - x) > 15, 9000); check('drop: the computer plays for a locked phone', Math.abs(a.squads[1].x - x) > 15); b.frozen = false; b.hide(false); await wait(700);
  b.go(40); await wait(1500); check('drop: and hands it back', Math.abs(a.squads[1].x - 40) < 3, 'at ' + a.squads[1].x.toFixed(0));
  const [c] = await join(code, ['Juno']); check('late: a newcomer waits for the next stage', c.NET.party.phase === 'play' && c.st !== 'play' && c.NET.party.list.length === 3);
  bye([b]); await wait(300); check('drop: someone leaving doesn’t stop the game', a.st === 'play' && a.NET.party.phase === 'play'); check('drop: no errors', !errors([a, b, c]), errors([a, b, c])); bye([a, c]);
}
async function rules() {
  const none = await raw('000000'); await until(() => none.shut); check('codes: a made-up code is refused', none.got[0] === '{"t":"no","why":"none"}');
  const code = await newCode(base), all = await join(code, ['Ada', 'fuck you', 'Rex<b>', 'Kit']); check('names: rude ones are replaced', all[0].NET.party.list[1].name === 'Player 2', all[0].NET.party.list.map(m => m.name).join(', '));
  const five = await raw(code); five.send('{"t":"hi","token":"' + 'z'.repeat(20) + '","name":"Five"}'); await until(() => five.shut); check('full: a fifth player is turned away', five.got.some(m => m.includes?.('"full"')));
  bye(all.slice(2)); await wait(300); all[0].NET.sock.send('{"t":"bot","n":1}'); await until(() => all[0].NET.party.list.length === 3); check('computer friends fill a place', all[0].NET.party.list[2].bot);
  all[0].ready(); await until(() => all[1].st === 'play'); const [late] = await join(code, ['Zed']); check('late: a newcomer takes over a computer friend at once', await until(() => late.st === 'play' && late.squads.indexOf(late.me) === 2, 4000));
  // mischief from one browser must not hurt the others
  const s = all[1]; s.auto = false; s.frozen = true; const i16 = v => { const b = new DataView(new ArrayBuffer(2)); b.setInt16(0, v); return b.buffer };
  s.raw(i16(-32768)); await wait(60); const x0 = all[0].squads[1].x; s.raw(i16(32767)); await wait(250); const moved = all[0].squads[1].x - x0; await wait(1500);
  check('cheating: nobody moves faster than the game allows', moved < 190 && all[0].squads[1].x <= 304 - 29, Math.round(moved) + ' units in about half a second, then stops at ' + Math.round(all[0].squads[1].x));
  for (const junk of ['{', 'null', '[]', '{"t":"go"}', '{"t":"hi"}', '{"t":"bot","n":9}', '{"t":"p","p":"x"}', 'x'.repeat(5000), new ArrayBuffer(0), new ArrayBuffer(9999)]) s.raw(junk); await wait(300);
  check('mischief: junk messages do nothing', all[0].st === 'play' && all[0].NET.party.list.length === 3); s.NET.want = false; for (let i = 0; i < 400; i++) s.raw('{"t":"p"}'); check('mischief: a flood is cut off', await until(() => !s.NET.sock, 4000)); await wait(200); check('mischief: the others play on', all[0].st === 'play' && late.st === 'play');
  const r = await fetch(base + '/api/party', { method: 'POST', headers: { origin: 'https://example.com' } }); check('another website can’t make parties', r.status === 403); check('rules: no errors', !errors([all[0], late]), errors([all[0], late])); bye([all[0], late]);
}
try {
  for (let i = 0; ; i++) { try { await fetch(base); break } catch (e) { if (i > 60) { console.log(fs.readFileSync(path.join(dir, 'log'), 'utf8').slice(-1500)); throw e } await wait(500) } }
  const only = process.argv[2], tests = { good: () => wholeStage('good signal', 0), poor: () => wholeStage('poor signal, 200 ms', 200), drop: dropouts, rules };
  await Promise.all(Object.keys(tests).filter(k => !only || k === only).map(k => tests[k]()).map(p => p.catch(e => { check('a test stopped', false, e.stack) })));
  const said = fs.readFileSync(path.join(dir, 'log'), 'utf8').split('\n').filter(l => /error|exception/i.test(l)); check('the server logged no errors', !said.length, said.slice(0, 3).join(' | ').slice(0, 400));
} finally { try { process.kill(-server.pid) } catch {} fs.rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? failed + ' failed' : 'All passed'); process.exit(failed ? 1 : 0);
