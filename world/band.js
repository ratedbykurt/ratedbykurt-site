// The Moonlight Band: a cord with a small moon that counts the good things you do in one day. A game score, it measures nothing.
import {T, PI, box, sph, tor, G, at, dyn, flat, W} from './gparts.js';
import {$, store, hooks, pop, closeDialog, esc, shared} from './shops.js';
import {BAND} from './data.js';
const N = BAND.need, blank = () => ({t0: 0, cold: 0, red: 0, heat: 0, ladle: 0, oil: [], sleep: 0, video: 0, pod: 0, yoga: {}, stones: 0, sand: 0, lymph: 0, water: [], rate: [], wish: 0, globe: 0, chat: 0});
let S = {on: false, p: blank(), full: 0, sent: null, ...store.get('band', {})}; S.p = {...blank(), ...S.p};
let api = null, dirty = 0, shown = '', ask = 0, db = null; import('./db.js').then(m => { if (m.on) db = m; }).catch(() => {});
const save = () => { dirty = 0; store.set('band', S); }, part = (v, n) => Math.min(1, v / n), avg = a => a.reduce((x, y) => x + y, 0) / a.length, mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
// the ten moons: name, what to do, how far
const MOONS = [
  ['The cold plunge', () => `${mmss(Math.min(S.p.cold, N.cold))} of ${mmss(N.cold)} in the cold water`, () => part(S.p.cold, N.cold)],
  ['The red light', () => `${mmss(Math.min(S.p.red, N.red))} of ${mmss(N.red)} in front of it, switched on`, () => part(S.p.red, N.red)],
  ['The sauna', () => `${mmss(Math.min(S.p.heat, N.heat))} of ${mmss(N.heat)} on the bench, ${Math.min(S.p.ladle, N.ladle)} of ${N.ladle} ladles of water`, () => avg([part(S.p.heat, N.heat), part(S.p.ladle, N.ladle)])],
  ['The oil bar', () => `${S.p.oil.length} of 4 oils opened in the Massage room`, () => part(S.p.oil.length, 4)],
  ['A perfect night', () => S.p.sleep >= 10 ? 'Ten out of ten. Sleep well.' : S.p.sleep ? `Your best night: ${S.p.sleep} out of 10. It has to be a 10.` : 'Curtain, lamp and sound have to be right. Then go to sleep.', () => S.p.sleep >= 10 ? 1 : S.p.sleep / 12],
  ['Watch a video', () => `${mmss(Math.min(S.p.video, N.video))} of ${mmss(N.video)} in the Library`, () => part(S.p.video, N.video)],
  ['Listen to a podcast', () => `${mmss(Math.min(S.p.pod, N.podcast))} of ${mmss(N.podcast)} in the Library`, () => part(S.p.pod, N.podcast)],
  ['The yoga class', () => `${['tree', 'warrior', 'lotus'].filter(k => (S.p.yoga[k] || 0) >= N.pose).length} of 3 poses, ${N.pose} seconds each`, () => avg(['tree', 'warrior', 'lotus'].map(k => part(S.p.yoga[k] || 0, N.pose)))],
  ['All four games', () => games().map(([n, k]) => (k >= 1 ? '✓ ' : '') + KL(n)).join(' · '), () => avg(games().map(q => q[1]))],
  ['Life in town', () => town().map(([n, k]) => (k >= 1 ? '✓ ' : '') + KL(n)).join(' · '), () => avg(town().map(q => q[1]))]];
const games = () => [[`${N.stones} stones high`, part(S.p.stones, N.stones)], ['Sand: three tools and one thing', S.p.sand ? 1 : 0], ['Puff is empty', S.p.lymph ? 1 : 0], [`${N.water} water levels`, part(S.p.water.length, N.water)]];
const town = () => [['A product in the basket', shared.list().length ? 1 : 0], [`${N.scores} products scored`, part(S.p.rate.length, N.scores)], ['A wish on the tree', S.p.wish ? 1 : 0], ['The globe', S.p.globe ? 1 : 0], ['A chat with the guests', S.p.chat ? 1 : 0]];
const parts = () => MOONS.map(m => m[2]()), done = () => parts().filter(k => k >= 1).length;
export const score = () => { const p = parts(); return p.every(k => k >= 1) ? 10 : Math.min(9.9, Math.floor(p.reduce((a, b) => a + b, 0) * 10) / 10); };
export const worn = () => S.on, raw = () => S.p;
const left = () => S.p.t0 ? Math.max(0, S.p.t0 + BAND.hours * 36e5 - Date.now()) : BAND.hours * 36e5;
const roll = () => { if (S.p.t0 && !left()) { S.p = blank(); save(); } };

// everything in town reports here: a key, and seconds, a number or a name
hooks.did = (k, v = 1, dt) => { if (!S.on) return; roll(); const p = S.p, was = parts(); if (!p.t0) p.t0 = Date.now();
  if (['cold', 'red', 'heat', 'video', 'pod'].includes(k)) p[k] += v; else if (k === 'yoga') p.yoga[v] = (p.yoga[v] || 0) + dt; else if (['oil', 'water', 'rate'].includes(k)) { if ((k !== 'oil' || v) && !p[k].includes(v)) p[k].push(v); } else if (['stones', 'sleep'].includes(k)) p[k] = Math.max(p[k], v); else if (k === 'ladle') p.ladle++; else if (k in p) p[k] = 1;
  dirty ||= 1; const now = parts(); now.forEach((x, i) => { if (x >= 1 && was[i] < 1) { save(); const n = now.filter(q => q >= 1).length; if (n < 10) hooks.say?.(`${KL(MOONS[i][0])}: ${n} ${KL(n === 1 ? 'moon of ten' : 'moons of ten')}`); [659, 880, 1175].forEach((f, j) => api?.tone(f, j * .09, .8, .1)); } });
  if (!S.full && now.every(x => x >= 1)) { S.full = Date.now(); ask = 1.2; save(); } };

// ---------- how it looks
export function model(s = 1) { const crescent = new T.Shape(); crescent.absarc(0, 0, .06, .85, 5.43, false); crescent.quadraticCurveTo(-.03, 0, .0396, .045); const m = W.ext(crescent, .014, '#FFF1D6', {b: .006, e: .35}); m.rotation.z = -.5; const g = G(flat(tor(.102, .017, '#EFE0CF')), flat(tor(.105, .006, '#B08BB8')), at(sph(.05, '#6B4A63', 1.2, 1.2, .4), 0, 0, .112), at(m, 0, 0, .13), at(sph(.016, '#FFFDF9'), .035, .012, .137)); g.scale.setScalar(s); return g; }
export const wear = me => { if (!S.on) return; const hand = me.children[9]; hand.add(at(dyn(model(.92)), 0, .075, 0)); };
// a moon that fills up, 0 to 1
export const moon = (k, r = 15) => { const c = r + 1, x = Math.abs(1 - 2 * k) * r; return `<svg viewBox="0 0 ${2 * c} ${2 * c}" width="${2 * c}" height="${2 * c}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="#6B4A63"/>${k <= .01 ? '' : k >= .99 ? `<circle cx="${c}" cy="${c}" r="${r}" fill="#F7D98C"/>` : `<path d="M${c} ${c - r}A${r} ${r} 0 0 1 ${c} ${c + r}A${x} ${r} 0 0 ${k > .5 ? 1 : 0} ${c} ${c - r}" fill="#F7D98C"/>`}</svg>`; };
const pill = () => { const s = score(), t = String(s); if (shown !== t) { shown = t; $('moonb').innerHTML = `${moon(s / 10, 11)}<b>${t}</b>`; $('moonb').setAttribute('aria-label', 'Moonlight Band'); } };

export function open() {
  roll(); const s = score(), p = parts(), h = left(), H = Math.floor(h / 36e5), M = Math.floor(h % 36e5 / 6e4);
  pop(`<div class="moons"><h2>Moonlight Band</h2><p class="top3">${moon(s / 10, 30)}<b>${s}</b><span>out of 10</span></p><p>${s === 10 ? 'Full moon. You did every single thing.' : S.p.t0 ? `The moon goes down in ${H} h ${M} min. Then a new night starts at zero.` : `You have ${BAND.hours} hours from your first moon. A 10 needs all ten.`}</p>
  ${S.full && !S.sent ? '<div class="acts"><button data-claim>Put my name on the board</button></div>' : S.sent ? `<p class="fine">${KL('Your name is with Kurt:')} <span data-notr>${esc(S.sent.n)}</span></p><div class="acts"><button class="lt" data-unclaim>Take my name down</button></div>` : '<p class="fine">Ten out of ten: your name goes on the Winners board, and Kurt follows you.</p>'}
  <ol>${MOONS.map(([n, w], i) => `<li class="${p[i] >= 1 ? 'y' : ''}">${moon(p[i], 13)}<div><b>${n}</b><span>${w()}</span></div></li>`).join('')}</ol>
  <p class="fine">A game score, not a measurement of your body.</p><div class="acts"><button data-close>Keep going</button><button class="lt" data-off>Take the band off</button></div></div>`, 1);
}
const KINDS = ['Instagram', 'TikTok', 'YouTube'], tidy = s => String(s).replace(/[★\s]+/g, ' ').trim();
function claim() {
  let kind = KINDS[0]; const name = store.get('visitor', {}).name || '';
  pop(`<form id="claim" autocomplete="off"><h2>Full moon. 10 out of 10.</h2><p>Very few people get here. Your name goes on the Winners board, and Kurt follows you.</p>
  <label for="cn">The name for the board</label><input id="cn" maxlength="24" value="${esc(name)}" required>
  <label>Where should Kurt follow you?</label><div class="chips">${KINDS.map((k, i) => `<button type="button" data-kind="${k}" aria-pressed="${!i}" data-notr>${k}</button>`).join('')}</div>
  <label for="ch">Your account name</label><input id="ch" maxlength="60" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="@" required>
  <p class="fine">Everyone can see the name on the board. Only Kurt sees the account. He checks it first, so it can take a few days. Under 16? Please ask your parents first.</p><p id="cm" role="status"></p><div class="acts"><button>Send it to Kurt</button><button type="button" class="lt" data-close>Later</button></div></form>`, 1);
  const f = $('claim'); f.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; f.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  f.onsubmit = async e => { e.preventDefault(); const n = tidy($('cn').value).slice(0, 24), h = $('ch').value.trim().replace(/^.*\/@?/, '').replace(/^@/, ''), m = t => { $('cm').textContent = t; }; if (n.length < 2 || /https?:|www\.|@|\.[a-z]{2,}(\s|$)/i.test(n)) return m('Please type a name or nickname, without links.'); if (!/^[A-Za-z0-9._-]{2,30}$/.test(h)) return m('That account name does not look right.');
    const b = f.querySelector('.acts button'); b.disabled = true; m('One moment…'); try { if (!db) throw 0; const id = await db.claim(n, kind, h); S.sent = {n, id}; save(); pop(`<div class="moons"><h2>It is on its way.</h2><p>Kurt looks at it first. Then your name is on the Winners board and he follows you.</p><div class="acts"><button data-close>Back to town</button></div></div>`, 1); hooks.count?.('Full moon'); } catch { b.disabled = false; m('That did not work. Your 10 is saved here, so you can try again later.'); } };
}
document.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'moonb') { b.blur(); open(); } else if ('claim' in b.dataset) claim(); else if ('off' in b.dataset) { S.on = false; save(); closeDialog(); api?.dress(); }
  else if ('unclaim' in b.dataset) { b.disabled = true; try { await db.unclaim(S.sent.id, S.sent.n); S.sent = null; save(); open(); hooks.say?.('Your name comes down.'); } catch { b.disabled = false; hooks.say?.('That did not work. Try again.'); } } });
export const about = () => S.on ? ['Moonlight Band', `Your moon today: ${score()} out of 10.`, 'See my moons', open] : ['The Moonlight Band', 'It counts the good things you do today. All of them together make a 10.', 'Put it on', () => { S.on = true; save(); api.dress(); [523, 659, 988].forEach((f, i) => api.tone(f, i * .14, 1.4, .1)); open(); }];

// ---------- the clock for videos and podcasts. YouTube tells us when it really plays; without an answer the open window counts
let yt = null, beat = 0; addEventListener('message', e => { if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; try { const d = JSON.parse(e.data), s = d.info?.playerState ?? (d.event === 'onStateChange' ? d.info : null); if (Number.isInteger(s)) yt = s; } catch { } });
setInterval(() => { if (!S.on) return; const tv = !$('tv').hidden && $('tvf').querySelector('iframe'); if (tv) { beat++; if (yt === null) tv.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*'); if (!document.hidden && (yt === 1 || (yt === null && beat > 5))) hooks.did('video', 1); } else { yt = null; beat = 0; } if ($('cf')?.querySelector('iframe')) hooks.did('pod', 1); }, 1000);
export const start = a => { api = a; roll(); pill(); };
export function step(dt, mode) { if (dirty && (dirty += dt) > 3) save(); const on = S.on && ['walk', 'plunge', 'bench', 'yoga', 'game'].includes(mode) && $('veil').hidden; if ($('moonb').hidden === on) $('moonb').hidden = !on; if (on) pill();
  if (ask > 0 && mode === 'walk' && $('veil').hidden && (ask -= dt) <= 0) { ask = 0; api.burst(); [523, 659, 784, 1047, 1319].forEach((f, i) => api.tone(f, i * .1, 1.2, .16)); for (let i = 0; i < 40; i++) setTimeout(api.clap, i * 70); claim(); } }
addEventListener('pagehide', () => dirty && save());
