/* High scores and parties. Everything else is a static file from public/.
   GET  /api/party   may a party start? Returns { state, key }: state is '' for yes, or why not (see limits.js)
   POST /api/party   { ts, pass } makes a party, returns { code }, six digits to share, or { error }. pass is only needed once the day's public share is used
   GET  /api/party/123456   a WebSocket to that party's room (see room.js)
   POST /api/run     opens a run when a game starts, returns { run, key }: key is the public Turnstile site key
   POST /api/stage   { run, level, score } after each stage won, returns { ok } or { error }: the server follows the game as it goes
   GET  /api/scores  the top 20 of all time; /api/scores?when=today the top 20 today (by the date in London)
   GET  /api/teams   the party board, the same way (see teams.js). Parties add to it from their rooms
   POST /api/scores  { run, name, score, level, crown, ts }, returns { ok } or { error }. ts is a Turnstile token: no score is saved without one
   The X-Player header is a random id made by the browser. Only its hash is stored. */
import { cleanName, nameOk, scoreOk, gainOk, STAGE_MIN, LAST } from './rules.js';
import { dayOf, hashOf, teamBoard } from './teams.js';
import { closed, isOpen, note, passOk, whoIs } from './limits.js';
export { Room } from './room.js';

const TOP = 20, RUN_LIFE = 24 * 3600e3;
// Turnstile: Cloudflare's check that a person, not a script, is posting. Fails closed: no secret, no answer or no pass means no score
async function human(env, token, ip) {
  if (!env.TURNSTILE_SECRET || typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(ip ? { remoteip: ip } : {}) }) });
    return (await r.json()).success === true;
  } catch { return false }
}
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const playerOf = req => hashOf(req.headers.get('x-player'));

async function board(env, player, when) {
  const q = when === 'today'
    ? env.DB.prepare('SELECT player, name, score, crown FROM today WHERE day = ? ORDER BY score DESC, at LIMIT ?').bind(dayOf(Date.now()), TOP)
    : env.DB.prepare('SELECT player, name, score, crown FROM scores ORDER BY score DESC, at LIMIT ?').bind(TOP);
  const { results } = await q.all();
  return json({ rows: results.map(r => ({ name: r.name, score: r.score, crown: !!r.crown, me: r.player === player })) });
}
async function openRun(env) {
  const run = crypto.randomUUID(), now = Date.now();
  const jobs = [env.DB.prepare('INSERT INTO runs (id, started) VALUES (?, ?)').bind(run, now)];
  if (Math.random() < .02) jobs.push(env.DB.prepare('DELETE FROM runs WHERE started < ?').bind(now - RUN_LIFE)); // abandoned games
  await env.DB.batch(jobs);
  return json({ run, key: env.TURNSTILE_KEY });
}
// a stage won: accepted only if enough time has passed for the stages since the last check-in, and the score fits them
async function stage(req, env) {
  let b; try { b = await req.json() } catch { return json({ error: 'json' }, 400) }
  if (!b || typeof b.run !== 'string' || !uuid.test(b.run)) return json({ error: 'run' }, 400);
  const now = Date.now(), row = await env.DB.prepare('SELECT started, level, score, at FROM runs WHERE id = ? AND started > ?').bind(b.run, now - RUN_LIFE).first();
  if (!row) return json({ error: 'run' }, 400);
  if (!gainOk(row.level, row.score, b.level, b.score) || b.level === row.level) return json({ error: 'score' }, 400);
  if (now - (row.at ?? row.started) < (b.level - row.level) * STAGE_MIN * 1000) return json({ error: 'time' }, 400);
  await env.DB.prepare('UPDATE runs SET level = ?, score = ?, at = ? WHERE id = ? AND level = ?').bind(b.level, b.score, now, b.run, row.level).run();
  return json({ ok: true });
}
async function post(req, env, player) {
  if (!player) return json({ error: 'player' }, 400);
  if (+req.headers.get('content-length') > 4000) return json({ error: 'size' }, 413);
  let b; try { b = await req.json() } catch { return json({ error: 'json' }, 400) }
  if (!b || typeof b.run !== 'string' || !uuid.test(b.run)) return json({ error: 'run' }, 400);
  const name = cleanName(b.name ?? ''), { score, level } = b;
  if (!nameOk(name)) return json({ error: 'name' }, 400); // before the run and the Turnstile token are used up, so the player can try another
  if (!await human(env, b.ts, req.headers.get('cf-connecting-ip'))) return json({ error: 'human' }, 403);
  const now = Date.now(), row = await env.DB.prepare('DELETE FROM runs WHERE id = ? AND started > ? RETURNING started, level, score').bind(b.run, now - RUN_LIFE).first();
  if (!row) return json({ error: 'run' }, 400);
  if (!scoreOk(score, level, (now - row.started) / 1000) || !gainOk(row.level, row.score, level, score)) return json({ error: 'score' }, 400);
  // a new name always counts; the score only if it is better. Today's table works the same way, one row per player per day
  const crown = b.crown === true && level >= LAST ? 1 : 0, day = dayOf(now);
  const jobs = [env.DB.prepare(`INSERT INTO scores (player, name, score, level, crown, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
    ON CONFLICT (player) DO UPDATE SET name = ?2, crown = MAX(crown, ?5),
      level = CASE WHEN ?3 > score THEN ?4 ELSE level END, at = CASE WHEN ?3 > score THEN ?6 ELSE at END, score = MAX(score, ?3)`)
    .bind(player, name, score, level, crown, now),
    env.DB.prepare(`INSERT INTO today (day, player, name, score, crown, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
    ON CONFLICT (day, player) DO UPDATE SET name = ?3, crown = MAX(crown, ?5),
      at = CASE WHEN ?4 > score THEN ?6 ELSE at END, score = MAX(score, ?4)`)
    .bind(day, player, name, score, crown, now)];
  if (Math.random() < .05) jobs.push(env.DB.prepare('DELETE FROM today WHERE day < ?').bind(dayOf(now - 7 * 864e5)));
  await env.DB.batch(jobs);
  return json({ ok: true });
}

async function newParty(req, env) {
  let b; try { b = await req.json() } catch { return json({ error: 'json' }, 400) }
  const ip = req.headers.get('cf-connecting-ip'), who = await whoIs(env, ip), pass = !!b?.pass && await passOk(env, b.pass);
  if (env.PARTIES === 'off') return json({ error: 'off' }, 503);
  if (b?.pass && !pass) return json({ error: 'pass' }, 403);
  if (!pass) { const no = await closed(env, who); if (no) return json({ error: no }, 503); if (!await human(env, b?.ts, ip)) return json({ error: 'human' }, 403) }
  for (let i = 0; i < 8; i++) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    const r = await env.ROOM.get(env.ROOM.idFromName(code)).fetch('https://room/create?code=' + code + (pass ? '&pass=1' : ''), { method: 'POST' });
    if (r.status === 204) { await note(env, code, who, pass); return json({ code }) }
  }
  return json({ error: 'busy' }, 503);
}

// A code nobody is using is answered here, so guessing codes never wakes a room
async function joinParty(req, env, code) {
  if (await isOpen(env, code)) return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
  const [mine, theirs] = Object.values(new WebSocketPair()); theirs.accept(); theirs.send('{"t":"no","why":"none"}'); theirs.close(1000, 'no party');
  return new Response(null, { status: 101, webSocket: mine });
}

export default {
  async fetch(req, env) {
    const { pathname, origin } = new URL(req.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      const from = req.headers.get('origin');
      if (from && from !== origin) return json({ error: 'origin' }, 403);
      const { success } = await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') || 'local' });
      if (!success) return json({ error: 'busy' }, 429);
      if (pathname === '/api/scores' && req.method === 'GET') return await board(env, await playerOf(req), new URL(req.url).searchParams.get('when'));
      if (pathname === '/api/teams' && req.method === 'GET') return json({ rows: await teamBoard(env, await playerOf(req), new URL(req.url).searchParams.get('when')) });
      if (pathname === '/api/scores' && req.method === 'POST') return await post(req, env, await playerOf(req));
      if (pathname === '/api/run' && req.method === 'POST') return await openRun(env);
      if (pathname === '/api/stage' && req.method === 'POST') return await stage(req, env);
      if (pathname === '/api/party' && req.method === 'GET') return json({ state: await closed(env, await whoIs(env, req.headers.get('cf-connecting-ip'))), key: env.TURNSTILE_KEY });
      if (pathname === '/api/party' && req.method === 'POST') return await newParty(req, env);
      const code = /^\/api\/party\/(\d{6})$/.exec(pathname)?.[1];
      if (code && req.headers.get('upgrade') === 'websocket') return await joinParty(req, env, code);
      return json({ error: 'not found' }, 404);
    } catch (e) { console.error(e); return json({ error: 'server' }, 500) }
  }
};
