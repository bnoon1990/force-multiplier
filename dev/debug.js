/* Debug menu. Only `npm run dev` adds this to the page (see dev/worker.js); it is not in public/, so it never reaches the live site.
   Open it with the DEV button or the ` key. It runs after the game's own scripts and can use anything in them. */
{
  let god = false, speed = 1;
  const realHurt = hurt, realUpdate = update;
  hurt = (...a) => { if (!god) realHurt(...a) };
  update = dt => { for (let i = 0; i < (st === 'play' ? speed : 1); i++) realUpdate(dt) };
  const css = document.createElement('style');
  css.textContent = `#dbg{position:fixed;left:8px;bottom:64px;z-index:9;width:min(330px,calc(100vw - 16px));font:13px/1.3 system-ui;color:#fff;max-height:86vh;overflow:auto;touch-action:pan-y}
    #dbg button{all:unset;box-sizing:border-box;cursor:pointer;background:#333c57;border-radius:6px;padding:7px 9px;text-align:center;font:600 12px/1.25 system-ui;color:#fff}
    #dbg button:hover{background:#3b5dc9}#dbg button:focus-visible{outline:2px solid #ffcd75}#dbg button.on{background:#23944c}
    #dbg .tab{background:#d8465a}#dbg .box{background:#12141fee;border:1px solid #566c86;border-radius:10px;padding:10px;margin-bottom:6px}#dbg .box[hidden]{display:none}
    #dbg .g{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0 10px}#dbg .s button{text-align:left;font-weight:500}#dbg .t{grid-template-columns:repeat(3,1fr)}`;
  document.head.append(css);
  let from = 'start';
  const b = (text, on, cls = '') => { const e = document.createElement('button'); e.textContent = text; e.className = cls; e.onclick = () => { initAudio(); on(e); e.blur() }; return e };
  const grid = (cls, ...kids) => { const d = document.createElement('div'); d.className = 'g ' + cls; d.append(...kids); return d };
  const label = t => { const d = document.createElement('div'); d.textContent = t; return d };
  // go straight to a boss, with about the army you would have by then
  const toBoss = fin => { const e = events.find(e => e.ty === 'boss' && !!e.fin === fin); if (!e) return; while (ev < events.length && events[ev] !== e) ev++; lt = e.t - .5; stageT = 0; { const n = Math.round(e.hp / (fin ? 20 : 13) / (party ? party * BOSS : 1)); for (const q of squads) q.count = n } };
  const go = L => {
    SC = null; newRun();
    if (from === 'story' && L <= LAST) { lvl = L - 1; playScene(L, 'Stage ' + L + ': ' + landName(L), () => start(L), L > 1 ? L - 1 : undefined) }
    else { start(L); if (from === 'captain') toBoss(false); if (from === 'boss') toBoss(true) }
    box.hidden = true };
  const starts = [['start', 'Start'], ['captain', 'Mid boss'], ['boss', 'Final boss'], ['story', 'Story screen']].map(([k, t]) => b(t, () => { from = k; starts.forEach((s, i) => s.className = ['start', 'captain', 'boss', 'story'][i] === k ? 'on' : '') }, k === from ? 'on' : ''));
  const toggle = (t, f) => b(t, e => e.classList.toggle('on', f()));
  const box = document.createElement('div'); box.className = 'box'; box.hidden = true;
  box.append(label('Begin at'), grid('', ...starts),
    label('Squads on the road'), grid('t', ...[0, 2, 3, 4].map(n => b(n ? n + ' squads' : 'Just you', e => { if (n) makeParty(n); else leaveParty(); for (const k of e.parentNode.children) k.classList.toggle('on', k === e) }))),
    label('Stage'), grid('s', ...Array.from({ length: LAST + 1 }, (_, i) => b(i < LAST ? i + 1 + '. ' + landName(i + 1) : 'Bonus stage 1', () => go(i + 1)))),
    label('While playing'), grid('t', b('+100 army', () => { me.count = Math.min(9999, me.count + 100) }), b('Gatling', () => { me.gunT = GUN_MAX }), b('Win stage', () => { if (st === 'play') win() }),
      b('Lag 0 ms', e => { NET.lag = NET.lag >= 400 ? 0 : NET.lag ? NET.lag * 2 : 100; e.textContent = 'Lag ' + NET.lag + ' ms' }),
      toggle('Can’t be hurt', () => god = !god), b('Speed ×1', e => { speed = speed === 4 ? 1 : speed * 2; e.textContent = 'Speed ×' + speed }), b('Ending', () => { SC = null; newRun(); lvl = LAST; crowned = 1; st = 'win'; playScene('end', 'Go home', showEnding, LAST); box.hidden = true })));
  const root = document.createElement('div'); root.id = 'dbg'; root.append(box, b('DEV', () => { box.hidden = !box.hidden }, 'tab'));
  document.body.append(root);
  addEventListener('keydown', e => { if (e.key === '`' && e.target.tagName !== 'INPUT') box.hidden = !box.hidden });
}
