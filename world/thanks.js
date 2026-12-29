// The names board: who won something, who made a ten out of ten, and who supports Kurt.
// The names, goals and amounts are NOT kept here. They are read from the home page (../index.html:
// FOLLOWERS, PAY_URL, GOALS, PACKS, WINNERS, SUPPORTERS), so a new name only has to be added there.
import {show, bar, paint, page, esc, hooks} from './shops.js';

export const NAME = 'Winners & Supporters', SPOT = [-15, 15, .35];
const LOOK = {bg: '#F4EFDD', tx: '#2F3E30', dp: '#3F5B45', pc: '#E9D9A4'}, HOME = '../', KOFI = 'https://ko-fi.com/ratedbykurt';

// ---------- the wooden board in town (W = world.js)
export function board(W) {
  const {G, at, box, cyl, sph, limb, text, lotus} = W, dk = '#8C5C3C', wd = '#C98F62', iv = '#FFFDF9', gold = '#E3B95F', pink = '#E9A9BC', g = G(box(3.7, .16, 1.1, '#E6DCCD', .06));
  for (const x of [-1.6, 1.6]) g.add(at(box(.2, 2.75, .2, dk, .05), x, .1, 0));
  g.add(at(box(3.3, 1.75, .14, wd, .06), 0, .75, 0));
  for (const q of [-1, 1]) { const r = box(2.15, .13, .95, dk, .05); r.rotation.z = -q * .2; g.add(at(r, q * .98, 2.83, 0)); }
  // two sheets, each with its sign and a few lines under it
  for (const [q, t] of [[-1, 'Winners'], [1, 'Supporters']]) {
    g.add(at(box(1.46, 1.5, .05, iv, .03), q * .79, .87, .07), at(text(t, 1.4, .42, '#3D4234', null, 98), q * .79, 2.03, .13));
    for (let i = 0; i < 3; i++) g.add(at(box([.95, .75, .85][i], .07, .02, q < 0 ? '#EBD9A8' : '#F0CBD6', .01), q * .79, 1.62 - i * .19, .115));
  }
  // a cup on the left, a heart on the right
  g.add(at(G(cyl(.17, .2, .08, dk), at(cyl(.05, .09, .2, gold), 0, .08, 0), at(cyl(.27, .12, .36, gold), 0, .26, 0), limb([-.24, .55, 0], [-.4, .5, 0], .035, gold), limb([-.4, .5, 0], [-.2, .32, 0], .035, gold), limb([.24, .55, 0], [.4, .5, 0], .035, gold), limb([.4, .5, 0], [.2, .32, 0], .035, gold)), -.8, 2.98, .12));
  g.add(at(G(limb([0, .1, 0], [-.17, .36, 0], .15, pink), limb([0, .1, 0], [.17, .36, 0], .15, pink)), .8, 3.06, .12));
  g.add(at(lotus(.4), -1.5, .16, .45), at(lotus(.4), 1.5, .16, .45));
  return at(g, SPOT[0], .02, SPOT[1], SPOT[2]);
}

// ---------- the lists, read from the home page's own code without running it
const json = s => JSON.parse(s.replace(/'((?:\\.|[^'\\])*)'|"(?:\\.|[^"\\])*"|\/\/[^\n]*|([A-Za-z_]\w*)\s*:/g, (m, str, key) => str != null ? '"' + str.replace(/\\'/g, "'").replace(/\\?"/g, '\\"') + '"' : key ? `"${key}":` : m[0] === '/' ? '' : m).replace(/,(\s*[\]}])/g, '$1'));
export function read(src) {
  const list = n => { const m = src.match(new RegExp(`const ${n}\\s*=\\s*(\\[[\\s\\S]*?\\]);`)); if (!m) throw new Error(n + ' not found'); return json(m[1]); };
  const packs = list('PACKS'), helpers = list('SUPPORTERS').map(x => ({n: x.n, eur: Math.round(x.usdCents / x.usdPerEuro) / 100, pack: packs[x.pack]}));
  for (const p of packs) p.sum = helpers.reduce((a, h) => h.pack === p ? a + h.eur : a, p.r || 0);
  return {packs, helpers, winners: list('WINNERS'), goals: list('GOALS'), fans: +(src.match(/const FOLLOWERS\s*=\s*(\d+)/) || [])[1] || 0, pay: (src.match(/const PAY_URL\s*=\s*'(https:[^']+)'/) || [])[1] || KOFI};
}
const tens = () => import('./db.js').then(m => m.on ? m.winners() : []).catch(() => []);
const load = () => Promise.all([page0(), tens()]).then(([d, t]) => ({...d, tens: t}));
const page0 = () => fetch(HOME, {cache: 'no-cache'}).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(read);

// ---------- the page: two buttons, two lists
const num = n => n.toLocaleString('en-US'), eur = n => '€' + (n % 1 ? n.toFixed(2) : num(n));
const row = (n, what, small) => `<li><b>${esc(n)}</b><span>${esc(what)}${small ? `<small>${esc(small)}</small>` : ''}</span></li>`;
const box = (h, rows, empty) => `<section><h2>${h}</h2>${rows.length ? `<ul>${rows.join('')}</ul>` : `<p>${empty}</p>`}</section>`;
const winners = d => { const by = k => d.winners.filter(w => (w.from === 'Kurt') === k);
  return box('Ten out of ten', (d.tens || []).map(n => row(n, 'A full moon', 'Every single thing in Kurt’s World, in one day')), 'Nobody yet. Put on the Moonlight Band in the Game House and be the first.')
    + box('Gifts from Kurt', by(true).map(w => row(w.n, w.g, w.why)), 'No winners yet. The first name goes here.')
    + box('Gifts from brands', by(false).map(w => row(w.n, w.g, 'From ' + w.from + (w.why ? ', ' + w.why : ''))), 'No winners yet. When a brand gives something away, the winner is listed here.')
    + `<section class="wide"><h2>What you can win next</h2><p>${num(d.fans)} followers so far, on all platforms together.</p><ol>${d.goals.map(g => `<li><b>${num(g.n)}</b><span>${esc(g.t)}<small>${esc(g.d)}</small></span><em>${g.w ? 'Winner: ' + esc(g.w) : d.fans >= g.n ? 'Winner announced soon' : num(g.n - d.fans) + ' to go'}</em></li>`).join('')}</ol></section>`; };
const supporters = d => box('Thank you', d.helpers.map(h => row(h.n, eur(h.eur), h.pack && 'For: ' + h.pack.t)), 'No supporters yet. Be the first name on this board.')
  + `<section class="give"><h2>Add your name</h2><p>Everything here is free. If you like it, you can help with any amount.</p><a class="btn" href="${esc(d.pay)}" target="_blank" rel="noopener">Donate on Ko-fi ↗</a><small>PayPal or card, no account needed. Write your name and your goal in the message.</small></section>`
  + `<section class="wide"><h2>What it helps to pay for</h2><ol class="goals">${d.packs.map(p => `<li><span>${esc(p.t)}<small>${esc(p.d)}</small></span><em>${eur(p.sum)} of ${eur(p.g)}</em><i role="progressbar" aria-label="${esc(p.t)}" aria-valuemin="0" aria-valuemax="${p.g}" aria-valuenow="${p.sum}"><u style="${p.sum ? '' : 'display:none;'}width:${Math.min(100, p.sum / p.g * 100)}%"></u></i></li>`).join('')}</ol></section>`;

let data = null, tab = 'winners';
function draw() {
  const out = page.querySelector('#thl'); if (!out) return;
  page.querySelectorAll('[data-thx]').forEach(b => b.setAttribute('aria-pressed', b.dataset.thx === tab));
  out.innerHTML = data ? (tab === 'winners' ? winners : supporters)(data) : data === null ? '<p class="wide">One moment…</p>'
    : `<section class="wide"><h2>The list can’t load right now</h2><p>You can still see it on the main site.</p><a class="btn" href="${HOME}#${tab}" target="_blank" rel="noopener">Open the list ↗</a></section>`;
}
export function openThanks(t = 'winners') {
  tab = t; paint(LOOK); hooks.count(NAME.replace('&', 'and'));
  show(`${bar()}<div class="thx"><h1>Thank you, by name.</h1><p>Everyone who won something here, and everyone who helps.</p><div class="tabs"><button data-thx="winners">Winners</button><button data-thx="supporters">Supporters</button></div><div id="thl" aria-live="polite"></div></div>`);
  if (!data) data = null; draw();
  load().then(d => { data = d; }, e => { console.warn('names not loaded:', e.message); data ||= false; }).then(draw);
}
page.addEventListener('click', e => { const b = e.target.closest('[data-thx]'); if (b) { tab = b.dataset.thx; draw(); } });
