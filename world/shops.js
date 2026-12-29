import {town} from './town-api.js';
// Shop pages, product cards, basket. Works without the 3D town too.
import {CONFIG, SHOPS, POSITIONS, TIPS, EPISODES, WORDS, VOTE} from './data.js';
import {stage, turn} from './show.js';
export const $ = id => document.getElementById(id);
export const page = $('page'), dlg = $('dlg'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('kw.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('kw.' + k, JSON.stringify(v)); } catch { } }};
export const hooks = {leave() { }, music() { }, count() { }};
let basket = store.get('basket', []), scores = store.get('scores', {}), prizes = store.get('prizes', []), last = null;
const img = n => `img/${n}.webp`;
export const sc = n => `<span class="sc">${String(n).replace('-', '−')}<small>/10</small></span>`;
const find = id => { for (const [s, S] of Object.entries(SHOPS)) for (const i of S.items || []) if (i.id === id) return {s, S, i}; };
export {find};
// what everybody else thinks: filled in after the card opens
let db = null; import('./db.js').then(m => { if (m.on) db = m; }).catch(() => {});
const com = id => `<span data-com="${id}"><em>${db ? '…' : 'No scores yet'}</em></span>`, crowd = async id => { let h = '<em>No scores yet</em>'; if (db) try { const {n, a} = await db.average(id); if (n) h = `${sc((Math.round(a * 10) / 10 || 0))}<small class="cn">${n === 1 ? '1 score' : n + ' scores'}</small>`; } catch { h = '<em>Can’t load it right now</em>'; } document.querySelectorAll(`[data-com="${id}"]`).forEach(e => e.innerHTML = h); };
const posting = new Map();
const share = (id,v) => {
  if (!db || !find(id) || !Number.isInteger(v) || v < -3 || v > 10) return;
  const last = posting.get(id);
  if (last?.v===v && Date.now()-last.time < 10000) return;
  const current={v,time:Date.now()};
  posting.set(id,current);
  db.rate(id,v).then(()=>crowd(id)).catch(()=>{
    if (posting.get(id)===current) posting.delete(id);
    hooks.say?.('Your score is saved here, but it could not be shared. Try again later.');
  });
};
// the picture of a card: product photo, podcast or book cover, or video still
const art = i => i.art ? `img/${i.art}.webp` : i.v ? `img/yt-${i.v}.webp` : i.photo || img(i.img);
export const paint = S => ['bg', 'tx', 'dp', 'pc'].forEach(k => { page.style.setProperty('--' + k, S[k]); dlg.style.setProperty('--' + k, S[k]); });
// your partner shares the basket (pair.js)
export const where = () => page.hidden ? '' : page.querySelector('.vote') ? 'door' : page.querySelector('.bas') ? 'Basket' : last || '';
export const shared = {list: () => [...basket], add(id) { if (basket.includes(id)) return; basket.push(id); shared.seen(id); }, del(id) { if (!basket.includes(id)) return; basket = basket.filter(x => x !== id); shared.seen(id); },
  seen(id) { store.set('basket', basket); count(); document.querySelectorAll(`[data-add="${id}"]`).forEach(x => x.textContent = basket.includes(id) ? 'In basket' : '+ Basket'); if (page.querySelector('.bas')) { const y = page.scrollTop; openBasket(); page.scrollTop = y; } }};
const count = () => document.querySelectorAll('[data-count]').forEach(e => e.textContent = basket.length); count();
export const bar = (back = '← Back to town') => `<div class="bar"><button class="pill" data-leave>${back}</button><span class="r"><button class="pill" data-music>${document.querySelector('[data-music]').textContent}</button><button class="pill" data-basket>Basket <b data-count>${basket.length}</b></button></span></div>`;
export const show = html => { page.classList.remove('see'); closeCast(); page.innerHTML = html; page.hidden = false; page.scrollTop = 0; page.focus({preventScroll: true}); };
export const addPrize = p => { prizes = [...prizes.filter(x => x.t !== p.t), p]; store.set('prizes', prizes); };

// the same scores and pictures inside the headset, see vr.js
export const vr = {art, mine: id => scores[id], average: async id => db ? db.average(id) : null, rate(id, v) { scores[id] = v; store.set('scores', scores); hooks.tell?.({t: 'rate', id, v}); share(id, v); }};

// ---------- one shop
const act = i => i.v ? `data-play="${i.v}"` : i.cast ? `data-cast="${i.id}"` : '';
const card = i => `<article class="card"><${i.url ? 'div' : 'button'} class="pic ${i.art ? 'art' : 'cv'}${i.v ? ' vid' : ''}" ${i.url ? '' : `${act(i) || `data-open="${i.id}"`} aria-label="${i.cta || 'Open'} ${esc(i.name)}"`}><img src="${art(i)}" alt="${i.art ? 'Cover of ' + esc(i.name) : ''}" loading="lazy"></${i.url ? 'div' : 'button'}><div class="in"><div class="nm"><h3>${esc(i.name)}</h3>${i.badge ? `<span class="tst">${i.badge}</span>` : i.cta ? '' : i.score == null ? '<span class="tst">Testing now</span>' : sc(i.score)}</div><p>${esc(i.why)}${i.sent ? ' Sent by the brand.' : ''}</p><div class="ft">${i.url ? `<span></span><a class="btn" href="${i.url}" target="_blank" rel="noopener">${i.cta} ↗</a>` : act(i) ? `<span></span><button ${act(i)}>${i.cta}</button>` : i.open ? `<span></span><button data-open="${i.id}">Open the card</button>` : `<button class="q" data-open="${i.id}">Details</button>${i.visit ? '' : `<button data-add="${i.id}">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}`}</div></div></article>`;
// where you were in a shop, so the basket and the room bring you back to the same card
let spot = null, here = {}; hooks.mark = step => { here = {step}; last = 'Travel Agency'; };
const keep = () => { const r = $('row'); if (r) spot = {s: last, tab: here.tab, x: r.scrollLeft, y: page.scrollTop}; else if (last === 'Travel Agency') spot = {s: last, step: here.step}; };
export function openShop(name, tab) {
  const S = SHOPS[name], was = spot?.s === name && tab == null ? spot : null; if (!S) return; spot = null; last = name; paint(S); hooks.count(name); if (!was && tab == null) hooks.tell?.({t: 'shop', s: name}); if (S.desk) return hooks.agency(was?.step || 'home');
  tab ??= was?.tab ?? S.tabs?.[0]; here = {tab}; const list = S.items.filter(i => !S.tabs || i.tab === tab);
  show(`${bar()}<div class="hero"><div><h1>${name}</h1>${S.line ? `<p>${S.line}</p>` : ''}${S.tabs ? `<div class="tabs">${S.tabs.map(t => `<button data-tab="${t}" aria-pressed="${t === tab}">${t}</button>`).join('')}</div>` : ''}${S.look && (hooks.room || name === 'Library' || name === 'Sleep') ? `<div class="tabs"><button data-look class="go3">${S.look}</button></div>` : ''}</div><img src="${img(S.room)}" alt="Inside the ${name} shop"></div><div class="row" id="row" tabindex="0" aria-label="${name} cards">${list.map(card).join('')}</div><div class="nav"><span></span><span><button data-go="-1" aria-label="Previous">←</button><button data-go="1" aria-label="Next">→</button></span></div>`); if (was) { page.scrollTop = was.y; $('row').scrollLeft = was.x; }
}
const room = () => { hooks.tell?.({t: 'room', s: last}); return ROOMIN(); }, ROOMIN = () => hooks.room?.(last) || (last === 'Sleep' ? still() : openShop('Library', 'Podcasts'));
const still = () => show(`${bar('← Back to products').replace('data-leave', 'data-shop="Sleep"')}<img class="big" src="${img('room-sleep')}" alt="A dark bedroom with one warm, low lamp"><div class="tips">${Object.values(TIPS).map(([a, b]) => `<div><h3>${a}</h3>${b}</div>`).join('')}</div>`);

// ---------- basket
const lines = () => basket.map(find).filter(Boolean).map(({s, i}) => `${KL(i.name)} (${KL(s)})${i.buy && i.score != null ? ' ' + i.buy : ''}`);
export function openBasket() {
  paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'});
  show(`${bar(last ? '← Keep shopping' : undefined)}<div class="bas"><header><h1>${hooks.pal?.() ? 'Your basket together' : 'Your basket'}</h1><p>${hooks.pal?.() ? `You and ${esc(hooks.pal().name)} both add to it.` : 'From every shop you walk through.'} Each brand sells and ships its own product.</p></header><div>${basket.map(find).filter(Boolean).map(({s, S, i}) => `<div class="it" style="--pc:${S.pc};--dp:${S.dp}"><img src="${art(i)}" alt=""><div><b>${s}</b><h3>${esc(i.name)}</h3><p>${i.score != null && i.buy ? `<a href="${esc(i.buy)}" target="_blank" rel="noopener sponsored">Buy from the brand ↗</a> Paid link, Kurt earns a small commission.` : 'Testing now. The buy link opens after my score.'}</p></div><button data-del="${i.id}">Remove</button></div>`).join('') || '<div class="sum"><h2>Nothing here yet</h2><p>Walk into a shop and tap “+ Basket” on anything you like.</p></div>'}</div><aside class="sum"><h2>Your prizes</h2><p>Preview only. No discounts or physical prizes can be claimed.</p>${prizes.length ? prizes.map(p => `<div class="pz"><b>${esc(p.t)}</b>${esc(p.n)}</div>`).join('') : '<p>Spin the Lucky Lotus in town. Everyone wins something.</p>'}${basket.length ? '<button data-mail="list">Send this list to me</button>' : ''}<p style="margin:12px 0 0">Saved on this device, no account.</p><p style="margin:8px 0 0">Scores are Kurt’s own, not medical advice.</p></aside></div>`);
}

// ---------- dialogs
let back = null;
export const closeDialog = () => { $('veil').hidden = true; dlg.innerHTML = ''; const b = back; back = null; hooks.dialog?.(false); b?.isConnected && b.focus({preventScroll: true}); };
export const pop = (html, small) => { if ($('veil').hidden) back = document.activeElement; dlg.className = small ? 's' : ''; dlg.innerHTML = `<button class="close" data-close aria-label="Close">×</button>${html}`; $('veil').hidden = false; hooks.dialog?.(true); dlg.focus({preventScroll: true}); };
hooks.detail = id => { const f = find(id); if (f) detail(f.i, f.S); };
function detail(i, S) {
  paint(S); const me = scores[i.id], pal = hooks.pal?.(), ps = pal?.scores[i.id];
  const row = (k, v) => `<dt>${k}</dt><dd>${v ? esc(v) : '<span aria-label="not filled in yet">–</span>'}</dd>`;
  pop(`<div class="det"><div class="pic">${stage(i, art(i), esc)}</div><div><h2>${esc(i.name)}</h2><p>${esc(i.why)}</p>${i.visit ? '' : `<dl class="spec">${row('Brand', i.brand)}${row('Model', i.model)}${row('Price', i.price)}</dl>`}<div class="vs"><div>Kurt’s Score${i.score == null ? '<em>Testing now</em>' : sc(i.score)}</div><div>Community Score${com(i.id)}</div><div>Your score<span id="mine">${me == null ? '<em>Not yet</em>' : sc(me)}</span></div></div>${ps == null ? '' : `<p class="duo">${me != null && Math.abs(me - ps) < 2 ? 'You two agree. ' : ''}${esc(pal.name)} gave it ${sc(ps)}</p>`}${i.sent ? '<p>The brand sends me this for free. My score is still my own.</p>' : ''}<div class="rate"><label for="rg">Move to score it <span class="sc" id="rv">${String(me ?? 5).replace('-', '−')}<small>/10</small></span></label><input type="range" id="rg" min="-3" max="10" step="1" value="${me ?? 5}"><div class="acts"><button data-save="${i.id}">${me == null ? 'Save my score' : 'Saved'}</button>${i.visit ? '' : `<button data-add="${i.id}" style="background:var(--dp)">${basket.includes(i.id) ? 'In basket' : '+ Basket'}</button>`}</div></div></div></div>`);
  turn(dlg); crowd(i.id); $('rg').oninput = e => { $('rv').innerHTML = `${e.target.value.replace('-', '−')}<small>/10</small>`; const b = dlg.querySelector('[data-save]'), same = scores[i.id] === +e.target.value; b.textContent = same ? 'Saved' : scores[i.id] == null ? 'Save my score' : 'Save new score'; };
}
const positions = () => { paint(SHOPS.Sleep); pop(`<div class="pos"><h2>Sleeping positions</h2><div class="acts"><button data-play="${POSITIONS.video}" style="background:var(--dp)">Watch the video</button></div><div class="ps">${POSITIONS.list.map(i => { const m = scores[i.id]; return `<section class="p"><img src="${img(i.img)}" alt=""><div><h3>${i.name}</h3><dl><dt>Kurt</dt><dd>${sc(i.score)}</dd><dt>You</dt><dd data-mine="${i.id}">${m == null ? 'Not yet' : sc(m)}</dd><dt>Community</dt><dd>${com(i.id)}</dd></dl><input type="range" min="-3" max="10" value="${m ?? 5}" data-rate="${i.id}" aria-label="Your score for ${i.name}"></div></section>`; }).join('')}</div><p class="hintp">Move a slider to give your own score.</p></div>`); POSITIONS.list.forEach(i => crowd(i.id)); };
const told = {}; document.addEventListener('input', e => { const id = e.target.dataset?.rate; if (!id) return; scores[id] = +e.target.value; store.set('scores', scores); clearTimeout(told[id]); told[id] = setTimeout(() => { hooks.tell?.({t: 'rate', id, v: scores[id]}); share(id, scores[id]); }, 700); dlg.querySelector(`[data-mine="${id}"]`).innerHTML = sc(scores[id]); });

// ---------- video on the full screen, podcasts in a side panel
let wasFull = false;
export function play(v) { $('tv').hidden = false; $('tvf').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0&playsinline=1" title="Kurt’s video" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`; hooks.quiet?.(true); wasFull = false; try { $('tv').requestFullscreen?.({navigationUI: 'hide'})?.then(() => wasFull = true, () => {}); } catch { } }
export function stopTv() { if ($('tv').hidden) return; $('tv').hidden = true; $('tvf').innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if ($('cast').hidden || !$('cast').querySelector('iframe')) hooks.quiet?.(false); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && wasFull) { wasFull = false; stopTv(); } });
export function shelf(tab) { const L = SHOPS.Library.items.filter(i => i.tab === tab); $('cast').hidden = false; $('cast').innerHTML = `<button class="close" data-castx aria-label="Close">×</button><h2>${tab === 'Videos' ? 'What do we watch?' : 'What do we listen to?'}</h2><div class="cl">${L.map(i => `<button ${act(i)} class="wa${i.v ? ' wv' : ''}"><img src="${art(i)}" alt=""><span><b>${esc(i.name)}</b>${esc(i.why)}</span></button>`).join('')}</div><div id="cf"></div>`; }
const mk = (tag, set, text = '') => { const e = document.createElement(tag); for (const k in set) e.setAttribute(k, set[k]); e.textContent = text; return e; };
function cast(id) { shelf('Podcasts'); hooks.quiet?.(false); const cl = $('cast').querySelector('.cl'); $('cast').querySelector('h2').textContent = find(id).i.name; cl.before($('cf')); cl.replaceChildren(...EPISODES[id.slice(2)].map(([e, t, g, m]) => { const b = mk('button', {'data-ep': id + '|' + e}); b.append(mk('b', {}, t), (g ? g + ', ' : '') + m + ' min'); return b; })); cl.after(mk('button', {class: 'lt', 'data-shows': ''}, '← Other podcasts')); }
function episode(x) { const [id, e] = x.split('|'); $('cast').querySelectorAll('[data-ep]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ep === x)); $('cf').replaceChildren(mk('iframe', {src: find(id).i.cast + '?i=' + e, title: 'Podcast player', allow: 'autoplay *; encrypted-media *; fullscreen *; clipboard-write', sandbox: 'allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'})); $('cast').scrollTo({top: 0, behavior: 'smooth'}); hooks.quiet?.(true); }
export function closeCast() { if ($('cast').hidden) return; $('cast').hidden = true; $('cast').innerHTML = ''; hooks.quiet?.(false); hooks.stand?.(); }
const MAIL = {
  partner: ['Be a partner shop', 'This spot is open. Bring your brand to Kurt’s World with your own building, your own colors and your own products inside.', 'Partner shops are always marked as partners. The scores stay Kurt’s.', 'Partner shop in Kurt’s World', 'Hi Kurt, I would like to ask about the open spot in Kurt’s World.\n\nBrand:\nWebsite:\nWhat we make:'],
  hotel: ['Put your offer on the board', 'A coupon, a gift or a free extra for people who come from Kurt’s World. Tell me what you can give.', 'Offers never change a score.', 'An offer for the Travel Agency', 'Hi Kurt, we would like to offer your visitors something.\n\nPlace:\nWebsite:\nOur offer:\nValid until:'],
  trip: ['Send my trip to me', 'Open it in your email app, or copy it.', '', 'My spa trip', ''],
  pack: ['The spa packing list', 'Open it in your email app, or copy it.', '', 'My spa packing list', ''],
  place: ['Suggest a place', 'Send me the name and the link. If I stay there, it gets an honest score.', '', 'A place for the Travel Agency', 'Hi Kurt, you should try this place:\n\nName:\nLink:\nWhy:'],
  test: ['Pick my next test', 'You won this one. What should I try next?', '', 'My pick for your next test', 'Hi Kurt, I won “Pick my next test” at the Lucky Lotus.\n\nPlease test:'],
  cream: ['Your beef tallow cream', 'Write to me and I will answer about delivery.', '', 'I won the cream', 'Hi Kurt, I won the beef tallow cream at the Lucky Lotus.'],
  list: ['Send this list to me', 'Open it in your email app, or copy it.', '', 'My Kurt’s World list', '']};
export function mail(k) { if (k === "cream" || k === "test") return; const [h, a, b, sub, body0] = MAIL[k], body = k === 'list' ? KL('My list from Kurt’s World') + '\n\n' + lines().join('\n') : k === 'trip' || k === 'pack' ? hooks.tripText(k) : KL(body0), to = ['list', 'trip', 'pack'].includes(k) ? '' : CONFIG.email;
  pop(`<h2>${h}</h2><p>${a}</p>${b ? `<p>${b}</p>` : ''}<textarea id="mt" rows="6" aria-label="Your message">${esc(body)}</textarea>${to ? `<p>Goes to <b>${to}</b></p>` : ''}<div class="acts"><a class="btn" id="ml">Open in email</a><button class="lt" style="background:#EFE6DA" data-copy>Copy text</button></div>`, 1);
  const up = () => $('ml').href = `mailto:${to}?subject=${encodeURIComponent(KL(sub))}&body=${encodeURIComponent($('mt').value)}`; up(); $('mt').oninput = up; }

// ---------- the secret door: the word, then the vote
const print = async w => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kw:' + w.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, ''))))].map(b => b.toString(16).padStart(2, '0')).join('');
export const knows = () => WORDS.includes(store.get('word', ''));
export function askWord(open) { pop(`<form id="wf" autocomplete="off"><h2>What’s the word?</h2><p>I say it out loud in my newest TikTok and Instagram Reel. Behind this door you get a vote.</p><input id="ww" aria-label="The secret word" maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="The secret word"><p id="wm" aria-live="polite"></p><div class="acts"><button>Open the door</button></div><p class="vid2">Watch it on <a href="https://www.tiktok.com/@ratedbykurt" target="_blank" rel="noopener">TikTok</a> or <a href="https://www.instagram.com/ratedbykurt" target="_blank" rel="noopener">Instagram</a>.</p></form>`, 1);
  $('ww').focus({preventScroll: true}); $('wf').onsubmit = async e => { e.preventDefault(); const h = await print($('ww').value).catch(() => ''); if (WORDS.includes(h)) { store.set('word', h); closeDialog(); open(); } else { $('wm').textContent = $('ww').value.trim() ? 'Not that one. Listen to the video again.' : 'Type the word first.'; $('ww').classList.remove('no'); void $('ww').offsetWidth; $('ww').classList.add('no'); $('ww').select(); } }; }
let tally = VOTE.list.map(() => 0), casting = false, totalsReady = false;
async function refreshPoll() {
  try {
    const data = await town();
    if (data.poll !== VOTE.id || data.counts.length !== VOTE.list.length || !data.counts.every(Number.isSafeInteger)) throw new Error();
    tally = data.counts;
    totalsReady = true;
    if (page.querySelector('.vote')) board();
  } catch {
    if ($('vn')) $('vn').textContent = store.get('vote'+VOTE.id,'') ? 'Vote saved. Totals are unavailable.' : 'Totals are unavailable right now.';
  }
}
const board = () => { const mine = store.get('vote' + VOTE.id, ''), n = tally.map((x, i) => mine === VOTE.list[i].id ? Math.max(1, x) : x), all = n.reduce((a, b) => a + b, 0); page.querySelectorAll('[data-vote]').forEach((b, i) => { const p = all ? Math.round(n[i] / all * 100) : 0; b.disabled = !!mine || casting; b.setAttribute('aria-pressed', b.dataset.vote === mine); b.querySelector('.vb').hidden = !mine || !totalsReady; b.querySelector('.vb i').style.width = p + '%'; b.querySelector('.vb b').textContent = p + '%'; b.querySelector('.vc').textContent = b.dataset.vote === mine ? 'Your vote' : mine ? '' : 'Vote for this'; }); if (mine) $('vn').textContent = !totalsReady ? 'Your vote is in.' : `Your vote is in. ${all} ${all === 1 ? 'vote' : 'votes'} so far. The winner gets tested on video.`; };
export function openVote() { last = null; paint({bg: '#4B3346', tx: '#FFF7EC', dp: '#4B3346', pc: '#EADCE6'}); hooks.count('Secret door');
  show(`${bar()}<div class="vote"><h1>You know the word.</h1><p>So you get a vote. ${esc(VOTE.q)}</p><div class="vs4">${VOTE.list.map(v => `<button data-vote="${v.id}"><img src="${img(v.img)}" alt=""><span><strong>${esc(v.name)}</strong>${esc(v.why)}<span class="vb" hidden><i></i><b></b></span><em class="vc"></em></span></button>`).join('')}</div><p id="vn" aria-live="polite">One vote per browser. You can’t change it later.</p></div>`); board();
  refreshPoll();
}
async function vote(id) {
  if (casting || !VOTE.list.some(v=>v.id===id) || store.get('vote'+VOTE.id,'')) return;
  casting=true;
  board();
  try {
    const result=await town({action:'vote',poll:VOTE.id,choice:id});
    if (result.poll!==VOTE.id || !VOTE.list.some(v=>v.id===result.choice)) throw new Error();
    store.set('vote'+VOTE.id,result.choice);
    totalsReady=false;
    await refreshPoll();
  } catch {
    if ($('vn')) $('vn').textContent='Vote not confirmed. Please try again in a minute.';
  } finally { casting=false; if (page.querySelector('.vote')) board(); }
}
// ---------- the wishes on the tree: yours first, then everybody's
hooks.wishes = (l, del, all = []) => { paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'}); const draw = l => { if (!l.length && !all.length) return closeDialog(); pop(`<h2>${all.length ? 'Wishes on the tree' : 'My wishes'}</h2>${l.length && all.length ? '<h3>Yours</h3>' : ''}<div class="mw">${l.map((w, i) => `<div><span>${esc(w.t)}</span><button class="lt" data-w="${i}">Take down</button></div>`).reverse().join('')}${all.length ? `${l.length ? '<h3>From everyone</h3>' : ''}${all.map(w => `<div><span>${esc(w.t)}</span></div>`).join('')}` : ''}</div>`, 1); dlg.querySelectorAll('[data-w]').forEach(b => b.onclick = () => draw(del(+b.dataset.w))); }; draw(l); };

document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target === $('veil')) closeDialog(); return; } const d = b.dataset;
  if ('leave' in d) { if (last && page.querySelector('.bas')) return openShop(last); leave(); }
  else if ('basket' in d) { keep(); hooks.page?.(); openBasket(); } else if ('music' in d) hooks.music();
  else if (d.shop) openShop(d.shop); else if (d.tab) openShop(last, d.tab); else if ('look' in d) { keep(); room(); }
  else if (d.go) { const r = $('row'); r.scrollBy({left: d.go * (r.firstElementChild.offsetWidth + 20), behavior: 'smooth'}); }
  else if (d.open === 'positions') positions(); else if (d.open) { const f = find(d.open); detail(f.i, f.S); hooks.tell?.({t: 'look', id: d.open}); }
  else if (d.add) { if (!basket.includes(d.add)) { basket.push(d.add); store.set('basket', basket); hooks.tell?.({t: 'add', id: d.add}); } document.querySelectorAll(`[data-add="${d.add}"]`).forEach(x => x.textContent = 'In basket'); count(); }
  else if (d.del) { basket = basket.filter(x => x !== d.del); store.set('basket', basket); hooks.tell?.({t: 'del', id: d.del}); count(); const y = page.scrollTop; openBasket(); page.scrollTop = y; }
  else if (d.vote) vote(d.vote); else if (d.save) { scores[d.save] = +$('rg').value; store.set('scores', scores); hooks.tell?.({t: 'rate', id: d.save, v: scores[d.save]}); share(d.save, scores[d.save]); $('mine').innerHTML = sc(scores[d.save]); b.textContent = 'Saved'; }
  else if (d.play) play(d.play); else if (d.cast) cast(d.cast); else if (d.ep) episode(d.ep); else if ('shows' in d) { shelf('Podcasts'); hooks.quiet?.(false); } else if ('tvx' in d) stopTv(); else if ('castx' in d) closeCast();
  else if (d.mail) mail(d.mail); else if ('close' in d) closeDialog();
  else if ('copy' in d) { try { await navigator.clipboard.writeText($('mt').value); b.textContent = 'Copied'; } catch { $('mt').select(); b.textContent = 'Press Ctrl+C'; } }
});
function leave() { last = spot = null; page.hidden = true; page.innerHTML = ''; hooks.leave(); }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('tv').hidden) { e.stopImmediatePropagation(); stopTv(); } else if (!$('cast').hidden) { e.stopImmediatePropagation(); closeCast(); } else if (!$('veil').hidden) { e.stopImmediatePropagation(); closeDialog(); } else if (!page.hidden) { e.stopImmediatePropagation(); leave(); } } });
export const simple = () => { paint({bg: '#FAF7F2', tx: '#3D4234', dp: '#3D4234', pc: '#EFE6DA'}); show(`<div class="list"><h1 style="font-size:44px">Kurt’s World</h1><p>The 3D town can’t open on this device. All the shops are still here.</p>${Object.keys(SHOPS).map(s => `<button data-shop="${s}">${s}</button>`).join('')}<button class="lt" data-mail="partner">Be a partner shop</button></div>`); };

