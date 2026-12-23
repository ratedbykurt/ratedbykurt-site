// Shop pages, product cards, basket. Works without the 3D town too.
import {CONFIG, SHOPS, POSITIONS, TIPS, TRIPS, COUNTRIES, HOTELS} from './data.js';
export const $ = id => document.getElementById(id);
const page = $('page'), dlg = $('dlg'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('kw.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('kw.' + k, JSON.stringify(v)); } catch { } }};
export const hooks = {leave() { }, music() { }, count() { }};
let basket = store.get('basket', []), scores = store.get('scores', {}), prizes = store.get('prizes', []), last = null;
const img = n => `img/${n}.webp`, sc = n => `<span class="sc">${String(n).replace('-', '−')}<small>/10</small></span>`, find = id => { for (const [s, S] of Object.entries(SHOPS)) for (const i of S.items || []) if (i.id === id) return {s, S, i}; };
const paint = S => ['bg', 'tx', 'dp', 'pc'].forEach(k => { page.style.setProperty('--' + k, S[k]); dlg.style.setProperty('--' + k, S[k]); });
const count = () => document.querySelectorAll('[data-count]').forEach(e => e.textContent = basket.length); count();
const bar = (back = '← Back to town') => `<div class="bar"><button class="pill" data-leave>${back}</button><span class="r"><button class="pill" data-music>${document.querySelector('[data-music]').textContent}</button><button class="pill" data-basket>Basket <b data-count>${basket.length}</b></button></span></div>`;
const show = html => { page.innerHTML = html; page.hidden = false; page.scrollTop = 0; page.focus({preventScroll: true}); };
export const addPrize = p => { prizes = [...prizes.filter(x => x.t !== p.t), p]; store.set('prizes', prizes); };

// ---------- one shop
const card = i => `<article class="card"><${i.url ? 'div' : 'button'} class="pic ${i.cover ? 'cv' : ''}" ${i.url ? '' : `data-open="${i.id}" aria-label="Open ${esc(i.name)}"`}>${i.spine ? `<h3 style="color:var(--dp);font-size:32px;padding:20px;text-align:center">${esc(i.name)}</h3>` : `<img src="${img(i.img)}" alt="" loading="lazy">`}</${i.url ? 'div' : 'button'}><div class="in"><div class="nm"><h3>${esc(i.name)}</h3>${i.badge ? `<span class="tst">${i.badge}</span>` : i.url ? '' : i.score == null ? '<span class="tst">Testing now</span>' : sc(i.score)}</div><p>${esc(i.why)}${i.sent ? ' Sent by the brand.' : ''}</p><div class="ft">${i.url ? `<span></span><a class="btn" href="${i.url}" target="_blank" rel="noopener">${i.cta} ↗</a>` : i.open ? `<span></span><button data-open="${i.id}">Open the card</button>` : `<button class="q" data-open="${i.id}">My score</button>${i.visit ? '' : `<button data-add="${i.id}">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}`}</div></div></article>`;
export function openShop(name, tab) {
  const S = SHOPS[name]; if (!S) return; last = name; paint(S); hooks.count(name); if (S.desk) return desk();
  tab ??= S.tabs?.[0]; const list = S.items.filter(i => !S.tabs || i.tab === tab);
  show(`${bar()}<div class="hero"><div><h1>${name}</h1><p>${S.line}</p>${S.tabs ? `<div class="tabs">${S.tabs.map(t => `<button data-tab="${t}" aria-pressed="${t === tab}">${t}</button>`).join('')}</div>` : ''}${S.look ? '<div class="tabs"><button data-look>Look around the room</button></div>' : ''}</div><img src="${img(S.room)}" alt="Inside the ${name} shop"></div><div class="row" id="row" tabindex="0" aria-label="${name} cards">${list.map(card).join('')}</div><div class="nav"><span>${name === 'Library' ? '' : 'Kurt’s own scores, not medical advice.'}</span><span><button data-go="-1" aria-label="Previous">←</button><button data-go="1" aria-label="Next">→</button></span></div>`);
}
const room = () => show(`${bar('← Back to products').replace('data-leave', 'data-shop="Sleep"')}<img class="big" src="${img('room-sleep')}" alt="A dark bedroom with one warm, low lamp"><div class="tips">${TIPS.map(([a, b]) => `<div><h3>${a}</h3>${b}</div>`).join('')}</div>`);

// ---------- travel desk
let trip = {};
function desk(step = 1) {
  const say = [, 'Hey, welcome! What kind of break are you looking for?', 'Lovely. Where would you like to go?', 'Here is what I have for you.'][step], hit = HOTELS.filter(h => (trip.k === 'Not sure yet' || h.type === trip.k) && (trip.c === 'Anywhere' || h.country === trip.c)), T = TRIPS.find(t => t[0] === trip.k);
  const body = step === 1 ? `<h2>What kind of break?</h2><div class="opts">${TRIPS.map(([a, b], n) => `<button data-kind="${a}" class="${n === 6 ? 'w' : ''}"><b>${a}</b>${b}</button>`).join('')}</div>` : step === 2 ? `<h2>Which country?</h2><form id="cf" class="two" style="grid-template-columns:1fr auto"><input id="ci" aria-label="Type a country" placeholder="Type a country" maxlength="40" autocomplete="off"><button>Go</button></form><div class="opts">${COUNTRIES.map(c => `<button data-country="${c}"><b>${c}</b></button>`).join('')}<button class="w" data-country="Anywhere"><b>Doesn’t matter</b>Surprise me</button></div>`
    : `<h2>${esc(trip.k === 'Not sure yet' ? 'Any kind of break' : trip.k)}, ${esc(trip.c === 'Anywhere' ? 'anywhere' : trip.c)}</h2>${hit.length ? hit.map(h => `<div class="it"><img src="${img(h.img || T[2])}" alt=""><div><h3>${esc(h.name)}</h3>${sc(h.score)}<p>${esc(h.why)}</p></div><a class="btn" href="${esc(h.url)}" target="_blank" rel="noopener">Book on the hotel’s site ↗</a></div>`).join('') : `<img src="${img(T[2])}" alt=""><p>I only send people to places I have stayed in and scored, and I have nothing to show you here yet.</p><p style="margin-top:12px">Know a place I should try? Tell me and it goes on my travel list.</p><div class="acts"><button data-mail="place">Suggest a place</button></div>`}<div class="acts"><button class="lt" data-again>Start again</button></div>`;
  show(`${bar()}<div class="desk"><div class="lady"><img src="${img('room-travel')}" alt="The travel desk"><div class="say">${say}</div></div><div class="ask">${body}</div></div>`);
  $('cf')?.addEventListener('submit', e => { e.preventDefault(); const v = $('ci').value.trim(); if (v) { trip.c = COUNTRIES.find(c => c.toLowerCase() === v.toLowerCase()) || v; desk(3); } });
}

// ---------- basket
const lines = () => basket.map(find).filter(Boolean).map(({s, i}) => `${i.name} (${s})${i.buy && i.score != null ? ' ' + i.buy : ''}`);
export function openBasket() {
  paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'});
  show(`${bar(last ? '← Keep shopping' : undefined)}<div class="bas"><header><h1>Your basket</h1><p>From every shop you walk through. Each brand sells and ships its own product.</p></header><div>${basket.map(find).filter(Boolean).map(({s, S, i}) => `<div class="it" style="--pc:${S.pc};--dp:${S.dp}"><img src="${img(i.img)}" alt=""><div><b>${s}</b><h3>${esc(i.name)}</h3><p>${i.score != null && i.buy ? `<a href="${esc(i.buy)}" target="_blank" rel="noopener sponsored">Buy from the brand ↗</a> Paid link, Kurt earns a small commission.` : 'Testing now. The buy link opens after my score.'}</p></div><button data-del="${i.id}">Remove</button></div>`).join('') || '<div class="sum"><h2>Nothing here yet</h2><p>Walk into a shop and tap “+ Basket” on anything you like.</p></div>'}</div><aside class="sum"><h2>Your prizes</h2>${prizes.length ? prizes.map(p => `<div class="pz"><b>${esc(p.t)}</b>${esc(p.n)}</div>`).join('') : '<p>Spin the Lucky Lotus in town. Everyone wins something.</p>'}${basket.length ? '<button data-mail="list">Send this list to me</button>' : ''}<p style="margin:12px 0 0">Saved on this device, no account.</p></aside></div>`);
}

// ---------- dialogs
let back = null;
export const closeDialog = () => { $('veil').hidden = true; dlg.innerHTML = ''; const b = back; back = null; hooks.dialog?.(false); b?.isConnected && b.focus({preventScroll: true}); };
const pop = (html, small) => { if ($('veil').hidden) back = document.activeElement; dlg.className = small ? 's' : ''; dlg.innerHTML = `<button class="close" data-close aria-label="Close">×</button>${html}`; $('veil').hidden = false; hooks.dialog?.(true); dlg.focus({preventScroll: true}); };
function detail(i, S, pos) {
  paint(S); const me = scores[i.id];
  pop(`<div class="det"><div class="pic"><img src="${img(i.img)}" alt=""></div><div><h2>${esc(i.name)}</h2><div class="vs"><div>Kurt${i.score == null ? '<em>Testing now</em>' : sc(i.score)}</div><div>You<span id="mine">${me == null ? '<em>Not yet</em>' : sc(me)}</span></div><div>Everyone<em>Coming soon</em></div></div><p>${esc(i.why)}</p>${i.sent ? '<p>The brand sends me this for free. My score is still my own.</p>' : ''}<div class="acts">${pos ? `<a class="btn" style="background:var(--dp)" href="${POSITIONS.video}" target="_blank" rel="noopener">Watch the video ↗</a><button class="lt" data-open="positions" style="background:#EFE6DA">All positions</button>` : i.visit ? '' : `<button data-add="${i.id}" style="background:var(--dp)">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}</div><div class="rate"><label for="rg">Your score <span class="sc" id="rv">${me ?? 5}<small>/10</small></span></label><input type="range" id="rg" min="-3" max="10" step="1" value="${me ?? 5}"><button data-save="${i.id}">Save my score</button></div></div></div>`);
  $('rg').oninput = e => $('rv').innerHTML = `${e.target.value.replace('-', '−')}<small>/10</small>`;
}
const positions = () => { paint(SHOPS.Sleep); pop(`<div class="pos"><h2>Sleeping positions</h2><p>Which one are you? Tap it and give your own score.</p><div>${POSITIONS.list.map(i => `<button class="p" data-pos="${i.id}"><img src="${img(i.img)}" alt=""><b>${i.name}</b>${sc(i.score)}</button>`).join('')}</div></div>`); };
const MAIL = {
  partner: ['Be a partner shop', 'This spot is open. Bring your brand to Kurt’s World with your own building, your own colors and your own products inside.', 'Partner shops are always marked as partners. The scores stay Kurt’s.', 'Partner shop in Kurt’s World', 'Hi Kurt, I would like to ask about the open spot in Kurt’s World.\n\nBrand:\nWebsite:\nWhat we make:'],
  place: ['Suggest a place', 'Send me the name and the link. If I stay there, it gets an honest score.', '', 'A place for the Travel Agency', 'Hi Kurt, you should try this place:\n\nName:\nLink:\nWhy:'],
  test: ['Pick my next test', 'You won this one. What should I try next?', '', 'My pick for your next test', 'Hi Kurt, I won “Pick my next test” at the Lucky Lotus.\n\nPlease test:'],
  cream: ['Your beef tallow cream', 'Write to me and I will answer about delivery.', '', 'I won the cream', 'Hi Kurt, I won the beef tallow cream at the Lucky Lotus.'],
  list: ['Send this list to me', 'Open it in your email app, or copy it.', '', 'My Kurt’s World list', '']};
export function mail(k) { const [h, a, b, sub, body0] = MAIL[k], body = k === 'list' ? 'My list from Kurt’s World\n\n' + lines().join('\n') : body0, to = k === 'list' ? '' : CONFIG.email;
  pop(`<h2>${h}</h2><p>${a}</p>${b ? `<p>${b}</p>` : ''}<textarea id="mt" rows="6" aria-label="Your message">${esc(body)}</textarea>${to ? `<p>Goes to <b>${to}</b></p>` : ''}<div class="acts"><a class="btn" id="ml">Open in email</a><button class="lt" style="background:#EFE6DA" data-copy>Copy text</button></div>`, 1);
  const up = () => $('ml').href = `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent($('mt').value)}`; up(); $('mt').oninput = up; }

const item = id => find(id) || (POSITIONS.list.some(x => x.id === id) && {S: SHOPS.Sleep, i: POSITIONS.list.find(x => x.id === id), pos: 1});
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target === $('veil')) closeDialog(); return; } const d = b.dataset;
  if ('leave' in d) { if (last && page.querySelector('.bas')) return openShop(last); leave(); }
  else if ('basket' in d) { hooks.page?.(); openBasket(); } else if ('music' in d) hooks.music();
  else if (d.shop) openShop(d.shop); else if (d.tab) openShop(last, d.tab); else if ('look' in d) room();
  else if (d.go) { const r = $('row'); r.scrollBy({left: d.go * (r.firstElementChild.offsetWidth + 20), behavior: 'smooth'}); }
  else if (d.open === 'positions') positions(); else if (d.open) { const f = item(d.open); detail(f.i, f.S); } else if (d.pos) { const f = item(d.pos); detail(f.i, f.S, 1); }
  else if (d.add) { if (!basket.includes(d.add)) { basket.push(d.add); store.set('basket', basket); } document.querySelectorAll(`[data-add="${d.add}"]`).forEach(x => x.textContent = 'In basket'); count(); }
  else if (d.del) { basket = basket.filter(x => x !== d.del); store.set('basket', basket); count(); openBasket(); }
  else if (d.save) { scores[d.save] = +$('rg').value; store.set('scores', scores); $('mine').innerHTML = sc(scores[d.save]); b.textContent = 'Saved'; }
  else if (d.kind) { trip = {k: d.kind}; desk(2); } else if (d.country) { trip.c = d.country; desk(3); } else if ('again' in d) desk(1);
  else if (d.mail) mail(d.mail); else if ('close' in d) closeDialog();
  else if ('copy' in d) { try { await navigator.clipboard.writeText($('mt').value); b.textContent = 'Copied'; } catch { $('mt').select(); b.textContent = 'Press Ctrl+C'; } }
});
function leave() { last = null; page.hidden = true; page.innerHTML = ''; hooks.leave(); }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('veil').hidden) { e.stopImmediatePropagation(); closeDialog(); } else if (!page.hidden) { e.stopImmediatePropagation(); leave(); } } });
export const simple = () => { paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'}); show(`<div class="list"><h1 style="font-size:44px">Kurt’s World</h1><p>The 3D town can’t open on this device. All the shops are still here.</p>${Object.keys(SHOPS).map(s => `<button data-shop="${s}">${s}</button>`).join('')}<button class="lt" data-mail="partner">Be a partner shop</button></div>`); };
