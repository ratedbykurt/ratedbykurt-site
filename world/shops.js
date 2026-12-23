// Shop pages, product cards, basket. Works without the 3D town too.
import {CONFIG, SHOPS, POSITIONS, TIPS, TRIPS, COUNTRIES, HOTELS, EPISODES} from './data.js';
export const $ = id => document.getElementById(id);
const page = $('page'), dlg = $('dlg'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('kw.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('kw.' + k, JSON.stringify(v)); } catch { } }};
export const hooks = {leave() { }, music() { }, count() { }};
let basket = store.get('basket', []), scores = store.get('scores', {}), prizes = store.get('prizes', []), last = null;
const img = n => `img/${n}.webp`, sc = n => `<span class="sc">${String(n).replace('-', '−')}<small>/10</small></span>`, find = id => { for (const [s, S] of Object.entries(SHOPS)) for (const i of S.items || []) if (i.id === id) return {s, S, i}; };
const paint = S => ['bg', 'tx', 'dp', 'pc'].forEach(k => { page.style.setProperty('--' + k, S[k]); dlg.style.setProperty('--' + k, S[k]); });
const count = () => document.querySelectorAll('[data-count]').forEach(e => e.textContent = basket.length); count();
const bar = (back = '← Back to town') => `<div class="bar"><button class="pill" data-leave>${back}</button><span class="r"><button class="pill" data-music>${document.querySelector('[data-music]').textContent}</button><button class="pill" data-basket>Basket <b data-count>${basket.length}</b></button></span></div>`;
const show = html => { page.classList.remove('see'); closeCast(); page.innerHTML = html; page.hidden = false; page.scrollTop = 0; page.focus({preventScroll: true}); };
export const addPrize = p => { prizes = [...prizes.filter(x => x.t !== p.t), p]; store.set('prizes', prizes); };

// ---------- one shop
const act = i => i.v ? `data-play="${i.v}"` : i.cast ? `data-cast="${i.id}"` : '';
const card = i => `<article class="card"><${i.url ? 'div' : 'button'} class="pic ${i.cover ? 'cv' : ''}" ${i.url ? '' : `${act(i) || `data-open="${i.id}"`} aria-label="${i.cta || 'Open'} ${esc(i.name)}"`}>${i.spine ? `<h3 style="color:var(--dp);font-size:32px;padding:20px;text-align:center">${esc(i.name)}</h3>` : `<img src="${i.v ? `https://i.ytimg.com/vi/${i.v}/hqdefault.jpg` : img(i.img)}" alt="" loading="lazy" ${i.v ? `onerror="this.onerror=null;this.src='${img(i.img)}'"` : ''}>`}</${i.url ? 'div' : 'button'}><div class="in"><div class="nm"><h3>${esc(i.name)}</h3>${i.badge ? `<span class="tst">${i.badge}</span>` : i.cta ? '' : i.score == null ? '<span class="tst">Testing now</span>' : sc(i.score)}</div><p>${esc(i.why)}${i.sent ? ' Sent by the brand.' : ''}</p><div class="ft">${i.url ? `<span></span><a class="btn" href="${i.url}" target="_blank" rel="noopener">${i.cta} ↗</a>` : act(i) ? `<span></span><button ${act(i)}>${i.cta}</button>` : i.open ? `<span></span><button data-open="${i.id}">Open the card</button>` : `<button class="q" data-open="${i.id}">My score</button>${i.visit ? '' : `<button data-add="${i.id}">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}`}</div></div></article>`;
export function openShop(name, tab) {
  const S = SHOPS[name]; if (!S) return; last = name; paint(S); hooks.count(name); if (S.desk) return desk();
  tab ??= S.tabs?.[0]; const list = S.items.filter(i => !S.tabs || i.tab === tab);
  show(`${bar()}<div class="hero"><div><h1>${name}</h1>${S.line ? `<p>${S.line}</p>` : ''}${S.tabs ? `<div class="tabs">${S.tabs.map(t => `<button data-tab="${t}" aria-pressed="${t === tab}">${t}</button>`).join('')}</div>` : ''}${S.look ? `<div class="tabs"><button data-look class="go3">${S.look}</button></div>` : ''}</div><img src="${img(S.room)}" alt="Inside the ${name} shop"></div><div class="row" id="row" tabindex="0" aria-label="${name} cards">${list.map(card).join('')}</div><div class="nav"><span></span><span><button data-go="-1" aria-label="Previous">←</button><button data-go="1" aria-label="Next">→</button></span></div>`);
}
const room = () => hooks.room?.(last) || (last === 'Sleep' ? still() : openShop('Library', 'Podcasts'));
const still = () => show(`${bar('← Back to products').replace('data-leave', 'data-shop="Sleep"')}<img class="big" src="${img('room-sleep')}" alt="A dark bedroom with one warm, low lamp"><div class="tips">${Object.values(TIPS).map(([a, b]) => `<div><h3>${a}</h3>${b}</div>`).join('')}</div>`);

// ---------- travel desk
let trip = {}, busy = 0;
const answer = (b, next) => { if (busy) return; busy = 1; b.setAttribute('aria-pressed', 'true'); b.closest('.opts')?.classList.add('done'); setTimeout(() => { busy = 0; if (page.querySelector('.chat')) next(); }, 750); };
function desk(step = 1, more) {
  const live = hooks.desk?.(), name = store.get('visitor', {}).name, A = trip.k === 'Not sure yet', W = trip.c === 'Anywhere', kind = h => A || h.type.includes(trip.k), land = h => W || h.country === trip.c;
  const hit = HOTELS.filter(h => kind(h) && land(h)), other = [...HOTELS.filter(h => kind(h) && !land(h)), ...HOTELS.filter(h => !kind(h) && land(h))], list = step === 3 ? [...hit, ...other].slice(0, Math.max(hit.length, 4)) : [], low = A ? 'break' : trip.k?.replace(/^(?!Brazilian|German)./, c => c.toLowerCase());
  const say = step === 1 ? (more ? 'Of course. What else are you in the mood for?' : `Hey${name ? ' ' + esc(name) : ''}, welcome! What are you looking for?`) : step === 2 ? `${esc(trip.k === 'German style' ? 'German style. All naked, very relaxed.' : A ? 'No problem, we will find something.' : 'Good choice.')} Which country?`
    : hit.length ? (hit.length > 1 ? 'I found these for you.' : 'I found one for you.') + (other.length && hit.length < 3 ? ' And a few more you may like.' : '') : `I have nothing for “${esc(low)}” in ${esc(trip.c)} yet. But have a look at these.`;
  const pic = h => `<article class="pc"><img src="${img(h.img)}" alt=""><div><h3>${esc(h.name)}</h3><p class="tw">${esc(h.town)}, ${esc(h.country)}</p><p>${esc(h.why)}</p><div class="ft">${h.score == null ? '<span class="tst">No score yet</span>' : sc(h.score)}<a class="btn" href="${esc(h.url)}" target="_blank" rel="noopener">See it ↗</a></div></div></article>`;
  const body = step === 1 ? `<div class="opts">${TRIPS.map(([a, b]) => `<button data-kind="${a}"><b>${a}</b>${b}</button>`).join('')}</div>` : step === 2 ? `<div class="opts sm">${COUNTRIES.map(c => `<button data-country="${c}"><b>${c}</b></button>`).join('')}<button data-country="Anywhere"><b>Doesn’t matter</b></button></div>`
    : `<div class="pcs">${list.map(pic).join('')}</div><div class="opts sm"><button data-again><b>Show me something else</b></button><button data-mail="place"><b>I know a good place</b></button></div>`;
  show(`${bar()}<div class="chat"><div id="lady" class="bubble" aria-live="polite">${say}</div>${body}</div>`); page.classList.toggle('see', !!live); if (!live) page.querySelector('.chat').style.backgroundImage = `url(${img('room-travel')})`; hooks.speak?.();
}

// ---------- basket
const lines = () => basket.map(find).filter(Boolean).map(({s, i}) => `${i.name} (${s})${i.buy && i.score != null ? ' ' + i.buy : ''}`);
export function openBasket() {
  paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'});
  show(`${bar(last ? '← Keep shopping' : undefined)}<div class="bas"><header><h1>Your basket</h1><p>From every shop you walk through. Each brand sells and ships its own product.</p></header><div>${basket.map(find).filter(Boolean).map(({s, S, i}) => `<div class="it" style="--pc:${S.pc};--dp:${S.dp}"><img src="${img(i.img)}" alt=""><div><b>${s}</b><h3>${esc(i.name)}</h3><p>${i.score != null && i.buy ? `<a href="${esc(i.buy)}" target="_blank" rel="noopener sponsored">Buy from the brand ↗</a> Paid link, Kurt earns a small commission.` : 'Testing now. The buy link opens after my score.'}</p></div><button data-del="${i.id}">Remove</button></div>`).join('') || '<div class="sum"><h2>Nothing here yet</h2><p>Walk into a shop and tap “+ Basket” on anything you like.</p></div>'}</div><aside class="sum"><h2>Your prizes</h2>${prizes.length ? prizes.map(p => `<div class="pz"><b>${esc(p.t)}</b>${esc(p.n)}</div>`).join('') : '<p>Spin the Lucky Lotus in town. Everyone wins something.</p>'}${basket.length ? '<button data-mail="list">Send this list to me</button>' : ''}<p style="margin:12px 0 0">Saved on this device, no account.</p><p style="margin:8px 0 0">Scores are Kurt’s own, not medical advice.</p></aside></div>`);
}

// ---------- dialogs
let back = null;
export const closeDialog = () => { $('veil').hidden = true; dlg.innerHTML = ''; const b = back; back = null; hooks.dialog?.(false); b?.isConnected && b.focus({preventScroll: true}); };
const pop = (html, small) => { if ($('veil').hidden) back = document.activeElement; dlg.className = small ? 's' : ''; dlg.innerHTML = `<button class="close" data-close aria-label="Close">×</button>${html}`; $('veil').hidden = false; hooks.dialog?.(true); dlg.focus({preventScroll: true}); };
function detail(i, S) {
  paint(S); const me = scores[i.id];
  pop(`<div class="det"><div class="pic"><img src="${img(i.img)}" alt=""></div><div><h2>${esc(i.name)}</h2><div class="vs"><div>Kurt${i.score == null ? '<em>Testing now</em>' : sc(i.score)}</div><div>You<span id="mine">${me == null ? '<em>Not yet</em>' : sc(me)}</span></div><div>Everyone<em>Coming soon</em></div></div><p>${esc(i.why)}</p>${i.sent ? '<p>The brand sends me this for free. My score is still my own.</p>' : ''}<div class="acts">${i.visit ? '' : `<button data-add="${i.id}" style="background:var(--dp)">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}</div><div class="rate"><label for="rg">Your score <span class="sc" id="rv">${me ?? 5}<small>/10</small></span></label><input type="range" id="rg" min="-3" max="10" step="1" value="${me ?? 5}"><button data-save="${i.id}">Save my score</button></div></div></div>`);
  $('rg').oninput = e => $('rv').innerHTML = `${e.target.value.replace('-', '−')}<small>/10</small>`;
}
const positions = () => { paint(SHOPS.Sleep); pop(`<div class="pos"><h2>Sleeping positions</h2><div class="acts"><button data-play="${POSITIONS.video}" style="background:var(--dp)">Watch the video</button></div><div class="ps">${POSITIONS.list.map(i => { const m = scores[i.id]; return `<section class="p"><img src="${img(i.img)}" alt=""><div><h3>${i.name}</h3><dl><dt>Kurt</dt><dd>${sc(i.score)}</dd><dt>You</dt><dd data-mine="${i.id}">${m == null ? 'Not yet' : sc(m)}</dd><dt>Everyone</dt><dd>Coming soon</dd></dl><input type="range" min="-3" max="10" value="${m ?? 5}" data-rate="${i.id}" aria-label="Your score for ${i.name}"></div></section>`; }).join('')}</div><p class="hintp">Move a slider to give your own score.</p></div>`); };
document.addEventListener('input', e => { const id = e.target.dataset?.rate; if (!id) return; scores[id] = +e.target.value; store.set('scores', scores); dlg.querySelector(`[data-mine="${id}"]`).innerHTML = sc(scores[id]); });

// ---------- video on the full screen, podcasts in a side panel
let wasFull = false;
export function play(v) { $('tv').hidden = false; $('tvf').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0&playsinline=1" title="Kurt’s video" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`; hooks.quiet?.(true); wasFull = false; try { $('tv').requestFullscreen?.({navigationUI: 'hide'})?.then(() => wasFull = true, () => {}); } catch { } }
export function stopTv() { if ($('tv').hidden) return; $('tv').hidden = true; $('tvf').innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if ($('cast').hidden || !$('cast').querySelector('iframe')) hooks.quiet?.(false); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && wasFull) { wasFull = false; stopTv(); } });
export function shelf(tab) { const L = SHOPS.Library.items.filter(i => i.tab === tab); $('cast').hidden = false; $('cast').innerHTML = `<button class="close" data-castx aria-label="Close">×</button><h2>${tab === 'Videos' ? 'What do we watch?' : 'What do we listen to?'}</h2><div class="cl">${L.map(i => `<button ${act(i)}><b>${esc(i.name)}</b>${esc(i.why)}</button>`).join('')}</div><div id="cf"></div>`; }
const mk = (tag, set, text = '') => { const e = document.createElement(tag); for (const k in set) e.setAttribute(k, set[k]); e.textContent = text; return e; };
function cast(id) { shelf('Podcasts'); hooks.quiet?.(false); const cl = $('cast').querySelector('.cl'); $('cast').querySelector('h2').textContent = find(id).i.name; cl.before($('cf')); cl.replaceChildren(...EPISODES[id.slice(2)].map(([e, t, g, m]) => { const b = mk('button', {'data-ep': id + '|' + e}); b.append(mk('b', {}, t), (g ? g + ', ' : '') + m + ' min'); return b; })); cl.after(mk('button', {class: 'lt', 'data-shows': ''}, '← Other podcasts')); }
function episode(x) { const [id, e] = x.split('|'); $('cast').querySelectorAll('[data-ep]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ep === x)); $('cf').replaceChildren(mk('iframe', {src: find(id).i.cast + '?i=' + e, title: 'Podcast player', allow: 'autoplay *; encrypted-media *; fullscreen *; clipboard-write', sandbox: 'allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'})); $('cast').scrollTo({top: 0, behavior: 'smooth'}); hooks.quiet?.(true); }
export function closeCast() { if ($('cast').hidden) return; $('cast').hidden = true; $('cast').innerHTML = ''; hooks.quiet?.(false); hooks.stand?.(); }
const MAIL = {
  partner: ['Be a partner shop', 'This spot is open. Bring your brand to Kurt’s World with your own building, your own colors and your own products inside.', 'Partner shops are always marked as partners. The scores stay Kurt’s.', 'Partner shop in Kurt’s World', 'Hi Kurt, I would like to ask about the open spot in Kurt’s World.\n\nBrand:\nWebsite:\nWhat we make:'],
  place: ['Suggest a place', 'Send me the name and the link. If I stay there, it gets an honest score.', '', 'A place for the Travel Agency', 'Hi Kurt, you should try this place:\n\nName:\nLink:\nWhy:'],
  test: ['Pick my next test', 'You won this one. What should I try next?', '', 'My pick for your next test', 'Hi Kurt, I won “Pick my next test” at the Lucky Lotus.\n\nPlease test:'],
  cream: ['Your beef tallow cream', 'Write to me and I will answer about delivery.', '', 'I won the cream', 'Hi Kurt, I won the beef tallow cream at the Lucky Lotus.'],
  list: ['Send this list to me', 'Open it in your email app, or copy it.', '', 'My Kurt’s World list', '']};
export function mail(k) { const [h, a, b, sub, body0] = MAIL[k], body = k === 'list' ? 'My list from Kurt’s World\n\n' + lines().join('\n') : body0, to = k === 'list' ? '' : CONFIG.email;
  pop(`<h2>${h}</h2><p>${a}</p>${b ? `<p>${b}</p>` : ''}<textarea id="mt" rows="6" aria-label="Your message">${esc(body)}</textarea>${to ? `<p>Goes to <b>${to}</b></p>` : ''}<div class="acts"><a class="btn" id="ml">Open in email</a><button class="lt" style="background:#EFE6DA" data-copy>Copy text</button></div>`, 1);
  const up = () => $('ml').href = `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent($('mt').value)}`; up(); $('mt').oninput = up; }

document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target === $('veil')) closeDialog(); return; } const d = b.dataset;
  if ('leave' in d) { if (last && page.querySelector('.bas')) return openShop(last); leave(); }
  else if ('basket' in d) { hooks.page?.(); openBasket(); } else if ('music' in d) hooks.music();
  else if (d.shop) openShop(d.shop); else if (d.tab) openShop(last, d.tab); else if ('look' in d) room();
  else if (d.go) { const r = $('row'); r.scrollBy({left: d.go * (r.firstElementChild.offsetWidth + 20), behavior: 'smooth'}); }
  else if (d.open === 'positions') positions(); else if (d.open) { const f = find(d.open); detail(f.i, f.S); }
  else if (d.add) { if (!basket.includes(d.add)) { basket.push(d.add); store.set('basket', basket); } document.querySelectorAll(`[data-add="${d.add}"]`).forEach(x => x.textContent = 'In basket'); count(); }
  else if (d.del) { basket = basket.filter(x => x !== d.del); store.set('basket', basket); count(); openBasket(); }
  else if (d.save) { scores[d.save] = +$('rg').value; store.set('scores', scores); $('mine').innerHTML = sc(scores[d.save]); b.textContent = 'Saved'; }
  else if (d.kind) answer(b, () => { trip = {k: d.kind}; desk(2); }); else if (d.country) answer(b, () => { trip.c = d.country; desk(3); }); else if ('again' in d) answer(b, () => desk(1, 1));
  else if (d.play) play(d.play); else if (d.cast) cast(d.cast); else if (d.ep) episode(d.ep); else if ('shows' in d) { shelf('Podcasts'); hooks.quiet?.(false); } else if ('tvx' in d) stopTv(); else if ('castx' in d) closeCast();
  else if (d.mail) mail(d.mail); else if ('close' in d) closeDialog();
  else if ('copy' in d) { try { await navigator.clipboard.writeText($('mt').value); b.textContent = 'Copied'; } catch { $('mt').select(); b.textContent = 'Press Ctrl+C'; } }
});
function leave() { last = null; page.hidden = true; page.innerHTML = ''; hooks.leave(); }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('tv').hidden) { e.stopImmediatePropagation(); stopTv(); } else if (!$('cast').hidden) { e.stopImmediatePropagation(); closeCast(); } else if (!$('veil').hidden) { e.stopImmediatePropagation(); closeDialog(); } else if (!page.hidden) { e.stopImmediatePropagation(); leave(); } } });
export const simple = () => { paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'}); show(`<div class="list"><h1 style="font-size:44px">Kurt’s World</h1><p>The 3D town can’t open on this device. All the shops are still here.</p>${Object.keys(SHOPS).map(s => `<button data-shop="${s}">${s}</button>`).join('')}<button class="lt" data-mail="partner">Be a partner shop</button></div>`); };
