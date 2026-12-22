/* One party. Each room is a Durable Object: a small server of its own that Cloudflare starts near whoever makes the party.
   It plays the game 40 times a second, tells the browsers what changed 20 times a second, and keeps the party together between stages.
   A browser sends where its squad is heading (2 bytes), and these messages as JSON:
     hi { token, name }   first of all. The token is a random id, so a browser that drops out gets its own squad back
     go { from }          ready for the next stage, or start. from: 1 asks to start again from stage 1 after a defeat
     name { name, id }    the leader names the team for the party board (see teams.js)
     bot { n: 1 or -1 }   add or remove a computer friend
     away { on }          the screen is off: the computer plays    sync                 send everything again
     p { p }              for measuring the delay                  bye                  leaving for good
     pass { pass }        the password, to play on once the day's public share is used (see limits.js) */
import { DurableObject } from 'cloudflare:workers';
import { cleanName, nameOk, LAST } from './rules.js';
import { addTeam, better, hashOf, TEAM_MAX } from './teams.js';
import { forget, passOk, report, MSGS_PER_REQ, OPEN_SHARE } from './limits.js';
import theme from '../public/js/theme.js';
import core from '../public/js/core.js';
import sprites from '../public/js/sprites.js';
import scenery from '../public/js/scenery.js';
import stages from '../public/js/stages.js';
import game from '../public/js/game.js';
import party from '../public/js/party.js';
import sim from './sim.js';

// The game's files as one function. Calling it gives a fresh game of its own, so parties that share a machine never mix.
// There is no page here, so the canvas and the rest of the browser are stand-ins that accept anything and do nothing
const makeGame = new Function('document', 'innerWidth', 'innerHeight', 'addEventListener', 'setTimeout', 'navigator', 'localStorage', [theme, core, sprites, scenery, stages, game, party, sim].join('\n'));
const nothing = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' || k === 'height' ? 16 : nothing(), apply: () => nothing(), set: () => true });
const newGame = () => makeGame(nothing(), 400, 800, () => {}, () => {}, {}, nothing());

const MAX = 4, STEP = 25, WAIT = 20e3, NAMING = 60e3, KEEP = 10 * 60e3, HUMAN_MAX = 250, LONG = 3 * 3600e3; // ms a step; ms to wait for the slowest reader, and for the team to be named; ms a party is kept with nobody in it; messages in 10 seconds from one browser (it sends at most 160); ms a public party can last
const BOTS = ['Moss', 'Ember', 'Plum', 'Flint'];

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.members = []; this.phase = 'none'; this.lvl = 1; this.score = 0; this.game = null; this.timer = null; this.code = '';
    this.pass = false; this.spent = false; this.born = this.act = Date.now(); this.msgs = 0; this.beat = null; this.since = 0; this.tries = 0; this.joined = 0;
    // run: a run from stage 1 that can go on the board, { per: score per player so far, last: the party's score then }. It ends with a defeat, as a run alone does.
    // best: the best result of this party's runs, { lvl, per, people, crown }, and once it is on the board also { name, place }
    this.run = null; this.best = null;
    this.idle = (+env.PARTY_IDLE || 300) * 1000; // ms without anyone playing before the room closes; twice that in the lobby, where people wait for friends
    // Cloudflare puts a room with nobody in it to sleep within seconds, and it wakes up remembering only what it saved. So the party is saved as it is made and
    // at every stage: a host can leave the page to send the link, and a restart loses at most the stage being played
    ctx.blockConcurrencyWhile(async () => { const s = await ctx.storage.get('room');
      if (s) { Object.assign(this, { code: s.code, lvl: s.lvl, score: s.score, pass: !!s.pass, born: s.born, phase: s.phase, run: s.run || null, best: s.best || null }); this.members = s.members.map(m => ({ ...m, ws: null, ready: false })); this.joined = Math.max(0, ...s.members.map(m => m.joined || 0)) } });
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/create') {
      if (this.phase !== 'none') return new Response(null, { status: 409 });
      this.phase = 'lobby'; this.code = url.searchParams.get('code'); this.pass = url.searchParams.has('pass'); this.spent = false; this.tries = 0; this.born = Date.now(); this.msgs = MSGS_PER_REQ; this.emptySoon(KEEP); await this.save(); return new Response(null, { status: 204 });
    }
    const [mine, theirs] = Object.values(new WebSocketPair()); theirs.accept(); theirs.binaryType = 'arraybuffer';
    if (this.phase === 'none') { theirs.send('{"t":"no","why":"none"}'); theirs.close(1000, 'no party') }
    else this.listen(theirs);
    return new Response(null, { status: 101, webSocket: mine });
  }
  listen(ws) {
    let me = null, second = 0, n = 0; const late = setTimeout(() => { if (!me) ws.close(1000, 'no name') }, 10e3);
    ws.addEventListener('message', ({ data }) => {
      this.msgs++; const s = Math.floor(Date.now() / 10e3); if (s !== second) { second = s; n = 0 } if (++n > HUMAN_MAX) { if (n === HUMAN_MAX + 1) ws.close(1008, 'too many messages'); return }
      if (typeof data !== 'string') { if (me && me.ws === ws && data.byteLength === 2 && this.phase === 'play') { this.act = Date.now(); this.game.input(me.seat, new DataView(data).getInt16(0) / 50) } return }
      if (data.length > 600) return; let m; try { m = JSON.parse(data) } catch { return } if (!m || typeof m !== 'object') return;
      if (!me) { if (m.t === 'hi') { clearTimeout(late); me = this.join(ws, m) } return }
      if (me.ws !== ws) return;
      if (m.t === 'p') ws.send(JSON.stringify({ t: 'p', p: +m.p || 0, s: this.game ? this.game.clock : 0 }));
      else if (m.t === 'go') { this.act = Date.now(); me.from1 = m.from === 1; this.ready(me) }
      else if (m.t === 'name') this.nameTeam(me, m);
      else if (m.t === 'pass') this.unlock(me, m.pass);
      else if (m.t === 'bot') this.bots(m.n > 0 ? 1 : -1);
      else if (m.t === 'away') { me.away = !!m.on; if (this.phase === 'play') this.game.bot(me.seat, me.away); this.tell() }
      else if (m.t === 'sync') { if (this.phase === 'play' && Date.now() - (me.full || 0) > 400) { me.full = Date.now(); this.full(me) } }
      else if (m.t === 'bye') { me.token = ''; this.gone(me, ws, true) }
    });
    const out = () => { clearTimeout(late); if (me) this.gone(me, ws) }; ws.addEventListener('close', out); ws.addEventListener('error', out);
  }
  join(ws, { token, name }) {
    token = typeof token === 'string' && /^[\w-]{16,64}$/.test(token) ? token : crypto.randomUUID(); name = cleanName(typeof name === 'string' ? name : '').slice(0, 14).trim();
    let m = this.members.find(m => !m.bot && m.token === token);
    if (m) { if (m.ws) try { m.ws.send('{"t":"no","why":"moved"}'); m.ws.close(1000, 'opened somewhere else') } catch {} }
    else {
      // a free place, or a computer friend's, or that of someone who has gone
      const spare = this.phase === 'play' ? this.members.find(m => m.bot && m.seat >= 0) || this.members.find(m => !m.ws && !m.token) : this.members.length < MAX ? null : this.members.find(m => m.bot) || this.members.find(m => !m.ws);
      if (spare) m = spare; else if (this.members.length < MAX) this.members.push(m = { seat: -1 });
      else { ws.send('{"t":"no","why":"full"}'); ws.close(1000, 'full'); return null }
      Object.assign(m, { token, bot: false, ready: false, joined: ++this.joined }); // joined: their place in the order people came, and how screens tell them apart
    }
    if (!nameOk(name)) name = 'Player ' + (this.members.indexOf(m) + 1);
    Object.assign(m, { ws, name, away: false, left: 0 }); this.act = Date.now(); this.msgs += MSGS_PER_REQ; this.startBeat(); this.tell();
    if (this.phase === 'play' && m.seat >= 0) { this.game.bot(m.seat, false); ws.send(this.startMsg(m)); this.full(m) }
    return m;
  }
  gone(m, ws, bye) {
    if (m.ws !== ws) return; m.ws = null; m.ready = false; try { ws.close(1000) } catch {}
    if (this.phase === 'play' && m.seat >= 0) this.game.bot(m.seat, true); // the computer keeps their squad going until they are back, or the stage ends
    else if (!m.token || this.phase === 'lobby') this.members = this.members.filter(o => o !== m);
    this.tell(); if (!this.here().length) { this.stopBeat(); this.emptySoon(bye ? 0 : KEEP) } else this.check();
  }
  here() { return this.members.filter(m => m.ws) }
  // the clearing up is a stored alarm, so a restart can't leave a forgotten party behind. A sleeping room uses none of the day's allowance
  emptySoon(ms) { this.stop(); this.save(); this.ctx.storage.setAlarm(Date.now() + ms) }
  save() { const phase = this.phase === 'lobby' ? 'lobby' : 'between'; // a stage cut short is played again from its start
    return this.ctx.storage.put('room', { at: Date.now(), phase, code: this.code, lvl: this.lvl, score: this.score, pass: this.pass, born: this.born, run: this.run, best: this.best, members: phase === 'lobby' ? [] : this.members.filter(m => m.bot || m.token).map(({ token, name, bot, joined }) => ({ token, name, bot, joined, seat: -1 })) }) }
  async alarm() { if (this.here().length) { await this.ctx.storage.setAlarm(Date.now() + KEEP); return }
    this.stop(); this.phase = 'none'; this.members = []; this.game = null; this.lvl = 1; this.score = 0; this.run = this.best = null; const code = this.code; await this.ctx.storage.deleteAll(); await forget(this.env, code).catch(e => console.error(e)) }
  // once a minute while anyone is here: note what has been used, and close the room if nobody is really playing
  startBeat() { if (this.beat) return; this.since = Date.now(); this.beat = setInterval(() => this.tock(), Math.min(60e3, this.idle / 3)) }
  stopBeat() { clearInterval(this.beat); this.beat = null; this.count() }
  async count() { const now = Date.now(), secs = (now - this.since) / 1000, reqs = this.msgs / MSGS_PER_REQ; this.since = now; this.msgs = 0;
    try { this.spent = await report(this.env, this.code, secs, reqs) >= OPEN_SHARE } catch (e) { console.error(e) } }
  tock() { this.count(); const now = Date.now(), quiet = now - this.act;
    if (quiet > this.idle * (this.phase === 'lobby' ? 2 : 1)) this.close('idle'); else if (!this.pass && this.phase !== 'play' && now - this.born > LONG) this.close('long') }
  close(why) { this.all(JSON.stringify({ t: 'no', why })); this.stop(); for (const m of this.here()) { const ws = m.ws; m.ws = null; try { ws.close(1000, why) } catch {} } this.members = []; this.phase = 'none'; this.stopBeat(); this.ctx.storage.setAlarm(Date.now()) }
  async unlock(m, pass) { if (this.pass || !this.spent) return; if (++this.tries > 10) { this.close('spent'); return }
    if (!await passOk(this.env, pass)) { this.send(m, '{"t":"spent","wrong":1}'); return }
    this.pass = true; this.act = Date.now(); this.save(); this.begin() }
  send(m, msg) { try { m.ws?.send(msg) } catch {} }
  all(msg) { for (const m of this.members) if (m.ws) this.send(m, msg) }
  tell() { for (const m of this.here()) this.send(m, JSON.stringify({ t: 'party', code: this.code, phase: this.phase, lvl: this.lvl, score: this.score, you: this.members.indexOf(m), list: this.members.map(o => ({ id: o.joined || 0, name: o.name, bot: !!o.bot, ready: !!o.ready, from1: !!o.from1, here: !!o.ws || !!o.bot, auto: !o.bot && (!o.ws || !!o.away), left: !o.bot && !o.token })), lead: this.members.indexOf(this.leader()), best: this.best, run: !!this.run, go: this.waitT ? Math.max(0, this.waitAt - Date.now()) : 0 })) }
  // whoever has been here longest names the team, and does nothing else that the others can't
  leader() { return this.here().reduce((a, m) => !a || (m.joined || 0) < (a.joined || 0) ? m : a, null) }
  async nameTeam(m, { name, id }) {
    if (m !== this.leader() || !this.best || this.best.name || this.naming) return;
    name = cleanName(typeof name === 'string' ? name : '', TEAM_MAX); if (!nameOk(name)) { this.send(m, '{"t":"named","bad":"name"}'); return }
    const player = await hashOf(id), best = this.best; if (!player) { this.send(m, '{"t":"named","bad":"save"}'); return }
    this.act = Date.now(); this.naming = true;
    try { const place = await addTeam(this.env, player, name, best); Object.assign(best, { name, place }); this.save(); if (this.waitT && this.waitAt - Date.now() > WAIT) this.wait(WAIT); this.tell() }
    catch (e) { console.error(e); this.send(m, '{"t":"named","bad":"save"}') } finally { this.naming = false }
  }
  bots(n) {
    if (this.phase === 'play') return;
    if (n > 0 && this.members.length < MAX) this.members.push({ bot: true, seat: -1, token: '', name: BOTS.find(b => !this.members.some(m => m.name === b)) });
    else if (n < 0) { const i = this.members.findLastIndex(m => m.bot); if (i >= 0) this.members.splice(i, 1) }
    this.tell();
  }
  ready(m) { if (this.phase === 'play' || this.phase === 'lobby' && this.members.length < 2) return; m.ready = true; this.tell();
    if (this.phase === 'lobby') this.begin(); else this.check() }
  // between stages: on when everyone here is ready, or a while after the first is. Longer while there is a team to name
  check() { if (this.phase !== 'between' && this.phase !== 'over') return; const h = this.here(), r = h.filter(m => m.ready).length;
    if (r && r === h.length) this.begin(); else if (r && !this.waitT) { this.wait(this.best && !this.best.name && (this.phase === 'over' || this.lvl > LAST) && !this.leader().ready ? NAMING : WAIT); this.tell() } }
  wait(ms) { clearTimeout(this.waitT); this.waitAt = Date.now() + ms; this.waitT = setTimeout(() => { this.waitT = null; if (this.phase !== 'play' && this.here().length) this.begin() }, ms) }
  startMsg(m) { return JSON.stringify({ t: 'start', lvl: this.lvl, you: m.seat, names: this.seats.map(o => o.name), clock: this.game.clock }) }
  begin() {
    clearTimeout(this.waitT); this.waitT = null; if (this.phase === 'play') return;
    // the public share ran out while they played: the password lets them carry on from here
    if (!this.pass && this.spent && this.phase !== 'lobby') { for (const m of this.members) m.ready = false; this.all('{"t":"spent"}'); return }
    // after a defeat, back to stage 1 if more than half of those who are ready ask for it
    const said = this.here().filter(m => m.ready); if (this.phase === 'over' && said.filter(m => m.from1).length * 2 > said.length) this.lvl = 1;
    this.members = this.members.filter(m => m.ws || m.bot); // whoever has gone gives up their place, so the marches shrink to fit
    if (this.members.length < 2) this.members.push({ bot: true, token: '', name: BOTS[0] });
    this.seats = [...this.members]; this.seats.forEach((m, i) => { m.seat = i; m.ready = m.from1 = false }); this.phase = 'play';
    this.people = this.seats.filter(m => !m.bot).length; if (this.lvl === 1) this.run = { per: 0, last: 0 }; if (this.people < 2) this.run = null; // the board is for people playing together
    this.game ??= newGame(); this.game.begin(this.lvl, this.seats.length, this.seats.map(m => !!m.bot || !!m.away), this.score);
    for (const m of this.here()) this.send(m, this.startMsg(m)); this.tell();
    this.at = Date.now(); this.odd = 0; clearInterval(this.timer); this.timer = setInterval(() => this.tick(), STEP);
  }
  stop() { clearInterval(this.timer); this.timer = null; if (this.phase === 'play') { this.phase = 'between'; this.run = null; for (const m of this.members) m.seat = -1 } }
  // everything, after any news still waiting to go out, so it follows on from what they last heard
  full(m) { if (this.odd % 2) this.share(); const p = this.game.pack(true); this.send(m, JSON.stringify({ t: 'e', s: this.game.clock, all: 1, l: p.news })); this.send(m, p.data) }
  tick() {
    let n = Math.floor((Date.now() - this.at) / STEP); this.at += n * STEP; n = Math.min(n, 8);
    try { while (n-- > 0 && this.game.st === 'play') { this.game.step(STEP / 1000); if (++this.odd % 2 === 0) this.share() } } catch (e) { console.error(e); this.finish('over'); return }
    if (this.game.st !== 'play') { this.share(); this.finish(this.game.st === 'win' ? 'between' : 'over') }
  }
  share() { const p = this.game.pack(false); if (p.news.length) this.all(JSON.stringify({ t: 'e', s: this.game.clock, l: p.news })); this.all(p.data) }
  finish(phase) {
    clearInterval(this.timer); this.timer = null; this.phase = phase; this.count(); const won = phase === 'between', was = this.lvl; let score = this.game.score;
    this.all(JSON.stringify({ t: won ? 'win' : 'over', lvl: was, score })); if (won) { this.lvl++; this.score = score } else this.score = 0;
    if (this.run) {
      this.run.per += (score - this.run.last) / this.seats.length; this.run.last = score;
      const r = { lvl: was, per: Math.round(this.run.per), people: this.people, crown: won ? was >= LAST : was > LAST };
      if (!this.best || better(r, this.best)) this.best = r; if (!won) this.run = null;
    }
    for (const m of this.members) { m.seat = -1; m.ready = false } this.members = this.members.filter(m => m.ws || m.bot || m.token); this.tell();
    this.ctx.storage.setAlarm(Date.now() + KEEP); this.save();
  }
}
