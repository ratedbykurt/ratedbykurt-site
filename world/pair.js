// Walk with your partner: two browsers connected directly to each other (WebRTC, PeerJS). Nothing is stored on a server.
import * as T from 'three';
import * as W from './world.js';
import {$, store, hooks, pop, closeDialog, openShop, find, shared, where} from './shops.js';
import {SHOPS} from './data.js';
const PI = Math.PI, link = location.hash.match(/^#with-([a-z0-9]{8,24})/)?.[1], uid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
export const invited = !!link;
const lib = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
export function makePair({sc, me, visitor, roomNow, shopDoor, tree, tone, calm, goShop, goRoom, goto, put, mode}) {
  let peer = null, con = null, host = null, pal = null, fig = null, at = null, seen = 0, tries = 0, timer = 0, state = 'off', their = {}, stepT = 0, bub = '', bubT = 0, bye = false;
  const who = () => pal?.name || KL('Your partner'), send = m => { if (con?.open) try { con.send(m); } catch { } };
  hooks.say = t => toast(t); hooks.tell = send; hooks.pal = () => con?.open && pal ? {name: who(), scores: their} : null;
  const status = t => { const e = $('pst'); if (e) e.textContent = t; };
  // ---------- a small message, with one thing to do
  let tt = 0; const toast = (text, cta, go) => { clearTimeout(tt); const b = $('toast'); b.replaceChildren(Object.assign(document.createElement('span'), {textContent: text})); if (cta) { const c = document.createElement('button'); c.textContent = cta; c.onclick = e => { e.stopPropagation(); b.hidden = true; go(); }; b.append(c); } b.hidden = false; tt = setTimeout(() => b.hidden = true, cta ? 9000 : 4500); };
  const face = () => ({name: visitor.name, robe: visitor.robe, man: !!visitor.man});
  function hello() { send({t: 'hi', v: face(), g: store.get('guest', ''), basket: shared.list(), scores: store.get('scores', {}), wishes: tree.mine}); }
  function dressPal() { if (fig) fig.parent?.remove(fig); fig = W.person(pal.robe, pal.man ? {man: 1, hair: '#33261f'} : {}); fig.userData.full = fig.scale.clone().multiplyScalar(1.3); fig.scale.copy(fig.userData.full); fig.visible = false; sc.add(fig); }
  const known = id => typeof id === 'string' && !!find(id);
  function on(m) { if (!m || typeof m !== 'object') return; seen = performance.now(); const s = String(m.s ?? '');
    if (m.t === 'hi') { const first = !pal; pal = {name: String(m.v?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16), robe: /^#[0-9a-f]{6}$/i.test(m.v?.robe) ? m.v.robe : '#8A9578', man: !!m.v?.man}; dressPal(); label();
      if (Array.isArray(m.basket)) m.basket.slice(0, 80).filter(known).forEach(id => shared.add(id)); their = {}; for (const k in m.scores || {}) rate(k, m.scores[k]); tree.theirs(m.wishes);
      if (first) { state = 'on'; hooks.count('Together'); if ($('pst')) closeDialog(); toast(`${who()} is here. You share one basket now.`); [523, 659, 784].forEach((f, i) => tone(f, i * .12, .9, .12)); } }
    else if (m.t === 'full') { bye = true; toast('This link is already in use by two people.'); drop(); }
    else if (!pal) return;
    else if (m.t === 'p' && [m.x, m.z, m.r].every(Number.isFinite)) at = {x: Math.max(-30, Math.min(30, m.x)), z: Math.max(-30, Math.min(30, m.z)), r: m.r, m: String(m.m || 'town').slice(0, 40)};
    else if (m.t === 'shop' && SHOPS[s] && where() !== s && roomNow() !== s) toast(`${who()} went into ${s}`, 'Come in', () => goShop(s));
    else if (m.t === 'room' && SHOPS[s] && roomNow() !== s) toast(`${who()} is in the ${s === 'Sleep' ? 'bedroom' : s === 'Recovery' ? 'recovery room' : s === 'Sauna' ? 'sauna' : s === 'Massage' ? 'massage room' : 'reading room'}`, 'Come in', () => goRoom(s));
    else if (m.t === 'door') toast(`${who()} knows the secret word.`);
    else if (m.t === 'look' && known(m.id)) { const f = find(m.id); toast(`${who()} is looking at ${f.i.name}`, 'Look too', () => { if (where() !== f.s) goShop(f.s, f.i.tab); hooks.detail(m.id); }); }
    else if (m.t === 'add' && known(m.id)) { shared.add(m.id); toast(`${who()} put ${find(m.id).i.name} in your basket`); }
    else if (m.t === 'del' && known(m.id)) { shared.del(m.id); toast(`${who()} took ${find(m.id).i.name} out of your basket`); }
    else if (m.t === 'rate') { rate(m.id, m.v); const a = store.get('scores', {})[m.id], n = find(m.id)?.i.name || {back: 'Back', side: 'Side', fetal: 'Tight fetal', twisted: 'Twisted', stomach: 'Stomach'}[m.id]; if (n && their[m.id] != null) toast(a == null ? `${who()} gave ${n} a ${their[m.id]}` : Math.abs(a - their[m.id]) < 2 ? `You two agree on ${n}` : `${n}: you say ${a}, ${who()} says ${their[m.id]}`); }
    else if (m.t === 'wish') { tree.add(m.w); toast(`${who()} hung a wish on the tree`); }
    else if (m.t === 'wave') { bub = 'Hi!'; bubT = 3; tone(880, 0, .3, .1); tone(1175, .12, .4, .1); } else if (m.t === 'heart') { bub = '♥'; bubT = 3; tone(659, 0, .5, .1); tone(988, .14, .7, .1); }
    else if (m.t === 'here') { bub = 'Come here!'; bubT = 5; tone(784, 0, .3, .1); toast(`${who()} wants you to come over`, 'Go', () => { if (at?.m.startsWith('shop:')) goShop(at.m.slice(5)); else if (at?.m.startsWith('room:')) goRoom(at.m.slice(5)); else if (at) goto(at.x + 1.3, at.z + .4); }); }
    else if (m.t === 'bye') drop(1); }
  const rate = (k, v) => { if (typeof k === 'string' && k.length < 20 && Number.isInteger(v) && v >= -3 && v <= 10) their[k] = v; };
  function drop(say) { const n = who(), had = !!pal; if (fig) fig.parent?.remove(fig); fig = at = pal = null; their = {}; const c = con; con = null; try { c?.close(); } catch { } tree.theirs([]); state = !bye && (host || link) ? 'wait' : 'off'; label(); if (had && say) toast(`${n} left the town.`); if (link && !bye) again(); }
  const wire = c => { con = c; c.on('data', on); c.on('open', () => { tries = 0; seen = performance.now(); hello(); }); const end = () => { if (con === c) drop(1); }; c.on('close', end); c.on('error', end); if (c.open) hello(); };
  const again = () => { clearTimeout(timer); if (tries++ < 90) timer = setTimeout(join, tries < 4 ? 1500 : 4000); };
  const opts = () => window.KWPEER || {debug: 0};
  async function open(id) { try { await lib(); } catch { status('This browser blocked the connection. Try another browser.'); return null; } if (peer && !peer.destroyed) { if (peer.disconnected) peer.reconnect(); return peer; } peer = id ? new Peer(id, opts()) : new Peer(opts());
    peer.on('disconnected', () => { const p = peer; setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) try { p.reconnect(); } catch { } }, 1500); });
    peer.on('error', e => { if (e.type === 'peer-unavailable') { state = 'wait'; if (tries === 1) toast('Your partner is not in town yet. I keep trying.'); again(); } else if (e.type === 'unavailable-id') { peer.destroy(); setTimeout(() => open(id), 3000); } else if (e.type === 'browser-incompatible') status('This browser can’t connect two people. Try Chrome or Safari.'); else if (link && !pal) { if (peer.destroyed) peer = null; again(); } else if (!pal) { status('No connection right now. I keep trying.'); if (peer.destroyed) { peer = null; setTimeout(() => open(id), 4000); } } });
    return peer; }
  async function join() { if (pal || bye) return; const p = await open(); if (!p) return; const go = () => { if (con && !con.open) try { con.close(); } catch { } if (!pal) wire(p.connect('kw-' + link, {reliable: true, serialization: 'json', metadata: {g: store.get('guest', '')}})); }; p.open ? go() : p.once('open', go); clearTimeout(timer); timer = setTimeout(() => { if (!pal) again(); }, 9000); }
  async function invite() {
    if (con?.open && pal) return pop(`<h2></h2><p>You walk the same town and share one basket. Go into a shop and your partner can come in with one tap.</p><div class="acts"><button data-close>Keep walking</button><button class="lt" style="background:#EFE6DA" id="pend">Walk alone</button></div>`, 1), $('dlg').querySelector('h2').textContent = `You are here with ${who()}`, $('pend').onclick = () => { bye = true; send({t: 'bye'}); const h = host; host = null; closeDialog(); setTimeout(() => { drop(); if (h) { sessionStorage.removeItem('kw.host'); peer?.destroy(); peer = null; } state = 'off'; label(); }, 200); };
    if (link && !bye) return pop('<h2>Looking for your partner</h2><p id="pst" aria-live="polite">You came with an invitation. I keep trying until your partner is in town.</p><div class="acts"><button data-close>Walk around</button></div>', 1);
    bye = false; try { host = sessionStorage.getItem('kw.host'); } catch { } host ||= uid(12); try { sessionStorage.setItem('kw.host', host); } catch { }
    const url = `${location.origin}${location.pathname.replace(/index\.html$/, '')}#with-${host}`;
    pop(`<h2>Invite your partner</h2><p>Send this link. You meet in the same town, walk into shops together and share one basket.</p><input id="plk" readonly aria-label="Your invitation link"><div class="acts">${navigator.share ? '<button id="psh">Send the link</button>' : ''}<button id="pcp" ${navigator.share ? 'class="lt" style="background:#EFE6DA"' : ''}>Copy the link</button></div><p id="pst" aria-live="polite">Keep this page open. I tell you when your partner is here.</p>`, 1);
    $('plk').value = url; $('plk').onclick = () => $('plk').select(); if ($('psh')) $('psh').onclick = () => navigator.share({title: 'Kurt’s World', text: KL('Come and walk with me in Kurt’s World.'), url}).catch(() => {}); $('pcp').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(url); b.textContent = 'Copied'; } catch { $('plk').select(); b.textContent = 'Press Ctrl+C'; } };
    state = 'wait'; label(); listen(); }
  async function listen() { const p = await open('kw-' + host); if (!p || p.kw) return; p.kw = 1; p.on('connection', c => { const g = String(c.metadata?.g || ''); if (con?.open && pal && con.metadata?.g !== g && performance.now() - seen < 12000) { c.on('open', () => { c.send({t: 'full'}); setTimeout(() => c.close(), 500); }); return; } const old = con; con = null; try { old?.close(); } catch { } if (old) { if (fig) fig.parent?.remove(fig); fig = pal = at = null; } wire(c); }); }
  const label = () => { $('inv').textContent = pal ? `With ${pal.name || 'your partner'}` : state === 'wait' ? 'Waiting for partner…' : 'Invite partner'; $('inv').setAttribute('aria-pressed', !!pal); $('ges').hidden = !pal; };
  $('inv').onclick = () => { $('inv').blur(); invite(); };
  $('ges').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (!g) return; e.target.blur(); send({t: g}); mine = {wave: 'Hi!', heart: '♥', here: 'Come here!'}[g]; mineT = 2.4; tone(880, 0, .3, .08); }; let mine = '', mineT = 0;
  if (!store.get('guest', '')) store.set('guest', uid(10));
  const place = () => { const r = roomNow(), w = where(); return w === 'door' ? 'door' : w ? 'shop:' + w : r ? 'room:' + r : 'town'; };
  setInterval(() => { if (!con?.open) return; const p = me().position; send({t: 'p', x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: +me().rotation.y.toFixed(2), m: place()}); if (pal && performance.now() - seen > 25000) drop(1); }, 110);
  document.addEventListener('visibilitychange', () => { seen = performance.now(); if (!document.hidden && peer && !peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch { } });
  addEventListener('pagehide', () => send({t: 'bye'}));
  try { if (!link && sessionStorage.getItem('kw.host')) { host = sessionStorage.getItem('kw.host'); state = 'wait'; setTimeout(listen, 500); } } catch { } label();
  return {join: () => { if (link) { state = 'wait'; label(); join(); } }, hello, get name() { return pal && who(); }, get on() { return !!pal; }, get at() { return at && {...at, vis: fig?.visible}; },
    step(dt, stride) { mineT -= dt; bubT -= dt; if (!fig || !at) return; const here = roomNow(), [k, n] = at.m.split(':'); let x = at.x, z = at.z, r = at.r, show = true;
      if (k === 'room') { show = here === n; } else { show = !here; if (k === 'shop' && shopDoor(n)) { const d = shopDoor(n); x = d.x + .9; z = d.z + .3; r = 0; } if (k === 'door') show = false; }
      const home = here ? me().parent : sc; if (fig.parent !== home) { home.add(fig); fig.position.set(x, .08, z); } fig.scale.copy(fig.userData.full); if (here) fig.scale.divideScalar(1.3); if (!fig.visible && show) fig.position.set(x, .08, z); fig.visible = show; if (!show) return;
      const p = fig.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > 7) p.set(x, .08, z); else { const s = Math.min(1, dt * 9); p.x += dx * s; p.z += dz * s; }
      const F = here ? .05 : .08; if (d > .06) { stepT += dt * 11; stride(Math.sin(stepT), fig); p.y = F + (calm ? 0 : Math.abs(Math.cos(stepT)) * .06); } else { stride(0, fig); p.y = F; } let a = (r - fig.rotation.y) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; fig.rotation.y += a * Math.min(1, dt * 10); },
    draw(on) { const e = $('pal'), v = new T.Vector3(), up = roomNow() ? 2.2 : 2.95; e.hidden = !(on && fig?.visible); if (!e.hidden) { const [k, n] = at.m.split(':'); e.textContent = bubT > 0 ? KL(bub) : k === 'shop' ? KL(`${who()}, in ${n === 'Basket' ? 'the basket' : n}`) : who(); e.classList.toggle('hi', bubT > 0); put(e, v.copy(fig.position).setY(up)); } return mineT > 0 ? mine : ''; }};
}
