// Keeps online parties inside Cloudflare's free daily allowance. The first part of each day is for everyone; the rest is kept for people with the password.
// Single player and the high scores have allowances of their own, so they carry on whatever happens here.
const DAY_SECS = 13000 / .125, DAY_REQS = 100000; // free each day: 13,000 GB-s of rooms that count as 128 MB each, and 100,000 requests
export const MSGS_PER_REQ = 20; // Cloudflare bills 20 messages as one request. Not yet proven for the free daily limit: if a test says otherwise, make this 1
export const OPEN_SHARE = .6;   // the share of the day anyone can use
const OPEN_MAX = 12, EACH = 3;  // public parties open at once: in all, and from one address (a household or a school can share one)
const STALE = 12 * 60e3;        // a party not heard from for this long is gone

const utcDay = () => new Date().toISOString().slice(0, 10);
const shareOf = r => r ? Math.max(r.secs / DAY_SECS, r.reqs / DAY_REQS) : 0;
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

export const used = async env => shareOf(await env.DB.prepare('SELECT secs, reqs FROM party_use WHERE day = ?').bind(utcDay()).first());
// a room reports what it has used since last time, and hears how much of the day has gone
export async function report(env, code, secs, reqs) {
  const [r] = await env.DB.batch([
    env.DB.prepare('INSERT INTO party_use (day, secs, reqs) VALUES (?1, ?2, ?3) ON CONFLICT (day) DO UPDATE SET secs = secs + ?2, reqs = reqs + ?3 RETURNING secs, reqs').bind(utcDay(), secs, reqs),
    env.DB.prepare('UPDATE parties SET seen = ? WHERE code = ?').bind(Date.now(), code)]);
  return shareOf(r.results[0]);
}
export const forget = (env, code) => env.DB.prepare('DELETE FROM parties WHERE code = ?').bind(code).run();
export const isOpen = async (env, code) => !!await env.DB.prepare('SELECT 1 FROM parties WHERE code = ? AND seen > ?').bind(code, Date.now() - STALE).first();

// PARTY_PASS is a secret: one password, or several with commas between. Capitals and extra spaces don't matter. Under 8 characters is ignored as too easy to guess
const tidy = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
export async function passOk(env, given) {
  if (typeof given !== 'string' || !given || given.length > 100) return false;
  const want = (env.PARTY_PASS || '').split(',').map(tidy).filter(p => p.length >= 8), h = await hash(tidy(given)); let ok = false;
  for (const p of want) if (await hash(p) === h) ok = true;
  return ok;
}
// Who is asking, scrambled with a secret and the date so it can't be turned back into an address. The whole of a home's IPv6 range counts as one
export const whoIs = (env, ip) => hash([env.TURNSTILE_SECRET, utcDay(), ip?.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip || 'local'].join('|'));

// may a public party start? 'off', 'spent', 'busy', 'yours', or '' for yes
export async function closed(env, who) {
  if (env.PARTIES === 'off') return 'off';
  if (await used(env) >= OPEN_SHARE) return 'spent';
  const r = await env.DB.prepare('SELECT COUNT(*) AS n, SUM(who = ?) AS mine FROM parties WHERE pass = 0 AND seen > ?').bind(who, Date.now() - STALE).first();
  return r.mine >= (+env.PARTY_EACH || EACH) ? 'yours' : r.n >= (+env.PARTY_MAX || OPEN_MAX) ? 'busy' : '';
}
export const note = (env, code, who, pass) => env.DB.batch([env.DB.prepare('DELETE FROM parties WHERE seen < ?').bind(Date.now() - STALE),
  env.DB.prepare('INSERT OR REPLACE INTO parties (code, who, pass, seen) VALUES (?, ?, ?, ?)').bind(code, who, pass ? 1 : 0, Date.now()),
  env.DB.prepare('DELETE FROM party_use WHERE day < ?').bind(new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10))]);
