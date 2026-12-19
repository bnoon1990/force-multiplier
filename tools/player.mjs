// A simulated player: the game's real browser code with no screen, joined to a party over a real connection, playing by itself.
// Used by friends.mjs (company for you) and party-test.mjs (automatic checks)
import fs from 'node:fs';
const root = new URL('../public/', import.meta.url), html = fs.readFileSync(new URL('index.html', root), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => fs.readFileSync(new URL(m[1], root), 'utf8')).join('\n');
const make = new Function('document', 'innerWidth', 'innerHeight', 'addEventListener', 'requestAnimationFrame', 'matchMedia', 'localStorage', 'sessionStorage', 'navigator', 'location', 'history', 'setInterval',
  files.replace('/* ---------- loop ---------- */', () => `
return{NET,join(code,name,lag){myName=name;NET.lag=lag;netJoin(code)},leave:netLeave,ready:netReady,drop(){NET.sock&&NET.sock.close()},hide(on){document.hidden=on;netSend({t:'away',on});if(!on)netSend({t:'sync'})},raw(d){NET.sock.send(d)},sync(){netSend({t:'sync'})},
 // one step of play, choosing its next move the way the computer's squads do
 step(dt,auto=1){if(!net)return;if(st==='play'&&auto&&!me.down)botTick(me,dt);update(dt)},go(x){me.tx=x},
 get st(){return st},get net(){return net},get lvl(){return lvl},get score(){return score},get me(){return me},get squads(){return squads},get foes(){return foes},get recs(){return recs},get bars(){return bars}}
/* ---------- loop ---------- */`));
const nothing = () => new Proxy(function () {}, { get: (t, k) => k in t && k !== 'name' && k !== 'length' ? t[k] : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? undefined : k === 'width' || k === 'height' ? 16 : k === 'hidden' ? false : nothing(), apply: () => nothing(), set: (t, k, v) => { t[k] = v; return true } });
export function player(base) {
  const url = new URL(base), g = make(nothing(), 1280, 720, () => {}, () => {}, () => ({ matches: false, addEventListener() {} }), nothing(), { getItem: () => null, setItem() {}, removeItem() {} }, {}, { protocol: url.protocol, host: url.host, origin: url.origin, hash: '', pathname: '/' }, { replaceState() {} }, setInterval);
  let last = performance.now(); g.auto = true; g.stepErr = null;
  g.timer = setInterval(() => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; try { if (!g.frozen) g.step(dt, g.auto) } catch (e) { g.stepErr ??= e } }, 16);
  return g;
}
// the token is the one Cloudflare's test keys accept, so this only works against a local server
export const askParty = async (base, body = { ts: 'XXXX.DUMMY.TOKEN.XXXX' }) => (await fetch(base + '/api/party', { method: 'POST', body: JSON.stringify(body) })).json();
export const newCode = async base => (await askParty(base)).code;
