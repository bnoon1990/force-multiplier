// Runs the real score server locally with an empty throwaway database and checks what it accepts. Usage: npm test
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scores-')), port = 8799, base = `http://127.0.0.1:${port}`;
execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local', '--persist-to', dir], { stdio: 'pipe', env: { ...process.env, CI: '1' } });
// Cloudflare's public Turnstile test keys stand in for the real ones: the check passes for any token
const server = spawn('npx', ['wrangler', 'dev', '--port', port, '--inspector-port', port + 1000, '--persist-to', dir, '--var', 'TURNSTILE_KEY:1x00000000000000000000AA', '--var', 'TURNSTILE_SECRET:1x0000000000000000000000000000000AA'], { stdio: 'ignore', detached: true });
let failed = 0;
const check = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log((ok ? 'ok    ' : 'FAIL  ') + what + (ok ? '' : `: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`)) };
// the stage-by-stage rules on their own
const { gainOk, scoreMax } = await import('../worker/rules.js');
check('stage rules: a fair stage', gainOk(3, 40000, 4, 60000), true);
check('stage rules: more than the stages in between can give', gainOk(3, 40000, 4, 40001 + scoreMax(4) - scoreMax(3)), false);
check('stage rules: the score can’t drop', gainOk(3, 40000, 4, 39000), false);
check('stage rules: the stage can’t go back', gainOk(3, 40000, 2, 50000), false);
check('stage rules: a final score on the stage you won adds nothing', [gainOk(5, 90000, 5, 90000), gainOk(5, 90000, 5, 90001)], [true, false]);
try {
  for (let i = 0; ; i++) { try { await fetch(base); break } catch (e) { if (i > 60) throw e; await new Promise(r => setTimeout(r, 500)) } }
  const A = crypto.randomUUID(), B = crypto.randomUUID();
  const call = async (p, body, player = A, extra = {}) => (await fetch(base + '/api/' + p, { method: body ? 'POST' : 'GET', headers: { 'x-player': player, ...extra }, body: body && JSON.stringify(body) })).json();
  const run = async () => (await call('run', {})).run, post = async (o, player) => call('scores', { run: o.run ?? await run(), name: 'Ben', score: 4000, level: 1, ts: 'XXXX.DUMMY.TOKEN.XXXX', ...o }, player);
  check('starts empty', await call('scores'), { rows: [] });
  const first = await call('run', {});
  check('a game gets the Turnstile key', first.key, '1x00000000000000000000AA');
  check('no Turnstile check, no score', await post({ run: first.run, ts: undefined }), { error: 'human' });
  check('a fair score is saved, on the same run', await post({ run: first.run }), { ok: true });
  check('a lower score keeps the best, with the new name', [await post({ score: 10, name: '  Ben   🎉 ' }), await call('scores')], [{ ok: true }, { rows: [{ name: 'Ben 🎉', score: 4000, crown: false, me: true }] }]);
  check('a better player goes on top', [await post({ score: 9000, name: 'Zoë' }, B), (await call('scores')).rows.map(r => [r.name, r.me])], [{ ok: true }, [['Zoë', false], ['Ben 🎉', true]]]);
  check('today’s table has the same players, best first', (await call('scores?when=today')).rows.map(r => [r.name, r.score]), [['Zoë', 9000], ['Ben 🎉', 4000]]);
  check('too many points for the stage', await post({ score: 9e6 }), { error: 'score' });
  check('too far in too little time', await post({ level: 20 }), { error: 'score' });
  check('not a number', await post({ score: '4000' }), { error: 'score' });
  check('rude name', await post({ name: 'fuck you' }), { error: 'name' });
  check('link in a name', await post({ name: 'visit spam.com' }), { error: 'name' });
  const fresh = await run();
  check('a stage claimed seconds after starting is refused', await call('stage', { run: fresh, level: 1, score: 3000 }), { error: 'time' });
  check('made-up run', await post({ run: crypto.randomUUID() }), { error: 'run' });
  const once = await run(); await post({ run: once }); check('a run counts once', await post({ run: once }), { error: 'run' });
  check('another website', await call('run', {}, A, { origin: 'https://example.com' }), { error: 'origin' });
  check('unfinished game cannot claim the crown', [await post({ crown: true }), (await call('scores')).rows.some(r => r.crown)], [{ ok: true }, false]);
  for (const f of ['README.md', 'wrangler.jsonc', 'package.json', 'worker/index.js', '.git/config', 'tools/score-test.mjs', 'debug.js', 'dev/debug.js']) check('not on the site: ' + f, (await fetch(base + '/' + f)).status, 404);
  check('the game is on the site', [(await fetch(base + '/')).status, (await fetch(base + '/js/game.js')).status], [200, 200]);
  check('no debug menu on the live page', (await (await fetch(base + '/')).text()).includes('debug'), false);
  const listed = [...(await (await fetch(base + '/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), own = [];
  for (const u of listed) { const r = await fetch(base + new URL(u).pathname, { redirect: 'manual' }); own.push(r.status === 200 && (await r.text()).match(/rel="canonical" href="(.*?)"/)?.[1]) }
  check('every page in the sitemap is there, and gives that as its address', own, listed);
  check('every page is in the sitemap', fs.readdirSync('public').filter(f => f.endsWith('.html')).map(f => f.replace(/(index)?\.html$/, '')).sort(), listed.map(u => new URL(u).pathname.slice(1)).sort());
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8')), news = fs.readFileSync('CHANGELOG.md', 'utf8').match(/^## (\d+\.\d+(\.\d+)?)/m)[1];
  check('the About page, the changelog and package.json give the same version', [(await (await fetch(base + '/privacy')).text()).match(/Version ([\d.]+)/)?.[1], news.split('.').length < 3 ? news + '.0' : news], [version, version]);
  let busy = 0; for (let i = 0; i < 40; i++) if ((await call('scores')).error === 'busy') busy++;
  check('too many calls are turned away', busy > 0, true);
} finally { try { process.kill(-server.pid) } catch {} fs.rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? failed + ' failed' : 'All passed'); process.exit(failed ? 1 : 0);
