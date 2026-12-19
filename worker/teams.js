// The party board. Only a party's own room adds to it (room.js), with the score the server itself played, so there is nothing for a browser to make up
const PER = 1e7, TOP = 20;
export const TEAM_MAX = 24;
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
// a browser's random id is only ever stored as this
export async function hashOf(id) {
  if (typeof id !== 'string' || !uuid.test(id)) return null;
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const dayOf = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(t); // 2026-12-17
const placeOf = r => Math.min(r.lvl, 500) * PER + Math.min(PER - 1, Math.max(0, Math.round(r.per)));
export const better = (a, b) => placeOf(a) > placeOf(b);

// r: { lvl, per, people, crown }. A team's row keeps its best run. Returns where this run comes today
export async function addTeam(env, player, name, r) {
  const now = Date.now(), day = dayOf(now), key = name.toLowerCase(), place = placeOf(r), crown = r.crown ? 1 : 0;
  const keep = `DO UPDATE SET name = excluded.name, crown = MAX(crown, excluded.crown), people = CASE WHEN excluded.place > place THEN excluded.people ELSE people END,
    at = CASE WHEN excluded.place > place THEN excluded.at ELSE at END, place = MAX(place, excluded.place)`;
  const jobs = [env.DB.prepare('INSERT INTO teams (player, key, name, place, people, crown, at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (player, key) ' + keep).bind(player, key, name, place, r.people, crown, now),
    env.DB.prepare('INSERT INTO teams_today (day, player, key, name, place, people, crown, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (day, player, key) ' + keep).bind(day, player, key, name, place, r.people, crown, now),
    env.DB.prepare('SELECT COUNT(*) AS n FROM teams_today WHERE day = ? AND place > ?').bind(day, place)];
  if (Math.random() < .05) jobs.push(env.DB.prepare('DELETE FROM teams_today WHERE day < ?').bind(dayOf(now - 7 * 864e5)));
  return (await env.DB.batch(jobs))[2].results[0].n + 1;
}
export async function teamBoard(env, player, when) {
  const q = when === 'today' ? env.DB.prepare('SELECT * FROM teams_today WHERE day = ? ORDER BY place DESC, at LIMIT ?').bind(dayOf(Date.now()), TOP) : env.DB.prepare('SELECT * FROM teams ORDER BY place DESC, at LIMIT ?').bind(TOP);
  return (await q.all()).results.map(r => ({ name: r.name, score: r.place % PER, level: Math.floor(r.place / PER), people: r.people, crown: !!r.crown, me: r.player === player }));
}
