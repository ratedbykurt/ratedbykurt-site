// What you see on the left when a card opens: a product turning in 3D, or the video of a place.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// products with a turning film: img/3d/<id>.mp4 plus the first picture as <id>.jpg
const TURN = new Set('jadeset scalptt cupset stoneheat arnica relief neckm footm eyemask cling mina buds wblanket kneef coros panel750 neuroball showerred shakti steelset wald zitrus tiefen mouth nose smask curtain sunrise band weighted knee noise panel plunge boots gun mask blanket roller acumat plate iceroll barrel cabin tent hat towel boxers aufguss bucket sandtimer thermo whisk guasha scalp cups stoneset oilset pod oura icebarrel whoop garmin ladle sanctuary bjsauna'.split(' '));
export const stage = (i, src, esc) => TURN.has(i.id)
  ? `<video class="turn" src="img/3d/${i.id}.mp4" poster="img/3d/${i.id}.jpg" data-photo="${esc(src)}" ${calm ? '' : 'autoplay'} muted loop playsinline disablepictureinpicture preload="auto" aria-label="${esc(i.name)}, turning slowly"></video><span class="nop">${i.own ? '3D model' : '3D example'}, drag to turn</span>${i.pics ? `<div class="phs"><button data-ph="" aria-pressed="true" aria-label="3D model"><img src="img/3d/${i.id}.jpg" alt=""><b>3D</b></button>${Array.from({length: i.pics}, (_, k) => `<button data-ph="img/r/${i.id}-${k + 1}.webp" data-by="${esc(i.brand)}" aria-pressed="false" aria-label="Photo ${k + 1}"><img src="img/r/${i.id}-${k + 1}.webp" alt=""></button>`).join('')}</div>` : ''}`
  : `<img class="pan" src="${esc(src)}" alt="">${i.own || i.visit ? '' : '<span class="nop">Example photo</span>'}`;
// call this after the card is on the page
export function turn(box) { const v = box.querySelector('video.turn'); if (!v) return; const strip = box.querySelector('.phs'), cap = box.querySelector('.nop');
  if (strip) { const own = cap.textContent; let big = null; strip.onclick = e => { const b = e.target.closest('button'); if (!b) return; strip.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); big?.remove(); big = null;
    if (!b.dataset.ph) { cap.textContent = own; if (!calm) v.play()?.catch(() => {}); return; } v.pause(); big = Object.assign(new Image(), {className: 'phb', alt: '', src: b.dataset.ph}); strip.before(big); const n = document.createElement('span'); n.setAttribute('data-notr', ''); n.textContent = ' ' + b.dataset.by; cap.replaceChildren('Photo:', n); }; } let x0 = null, t0 = 0;
  v.muted = true; if (!calm) v.play()?.catch(() => {});
  v.onerror = () => { if (strip?.children[1]) { strip.children[0].remove(); strip.children[0].click(); return; } const p = v.parentElement, l = p?.querySelector('.nop'); if (!p) return; const m = new Image(); m.className = 'pan'; m.alt = ''; m.src = v.dataset.photo; v.replaceWith(m); if (l) l.textContent = 'Example photo'; };
  v.onpointerdown = e => { if (!v.duration) return; x0 = e.clientX; t0 = v.currentTime; v.pause(); try { v.setPointerCapture(e.pointerId); } catch { } };
  v.onpointermove = e => { if (x0 == null || v.seeking) return; const d = v.duration; v.currentTime = (((t0 + (e.clientX - x0) / v.clientWidth * d * .6) % d) + d) % d; };
  v.onpointerup = v.onpointercancel = () => { if (x0 == null) return; x0 = null; if (!calm) v.play()?.catch(() => {}); }; }

// ---------- places: YouTube id, who made the video. The places' own channels first, then tourist boards, then travellers.
const FILM = {
  cagaloglu: ['Ya9w8ljuGDw', 'Cagaloglu Hamami'], kilicali: ['alseqF3ppp8', 'Europa Nostra'], cleopatra: ['l-L46v3uV7U', 'Go Türkiye'], chivasom: ['CDCGrolMfnY', 'Chiva-Som'], kamalaya: ['c7TDsgqS_O8', 'PrivateUpgrades'], watpho: ['RY4tZoBXIog', 'VisitBangkok'],
  erding: ['PF0iKiWQMbI', 'Therme Erding'], friedrichsbad: ['EZGuXBmfVk4', 'Carasana Baden-Baden'], vabali: ['QI2FSpFTYOI', 'vabali spa'], thermae: ['CF50vdNXFyA', 'Thermae Bath Spa'], glenwood: ['lHoU78xXkWU', 'Glenwood Hot Springs Resort'], canyon: ['X1zbBEy2B9g', 'Canyon Ranch'],
  peninsula: ['vXcXnEeCYMg', 'Peninsula Hot Springs'], alba: ['KXvJwiuUZK4', 'Hayball Architecture'], aquadome: ['ZRiWXKuZFZE', 'Aqua Dome'], posthotel: ['9at6-ZoEOf0', 'Posthotel Achenkirch'], vals: ['oOaPRkdVyJk', 'The Luxury Channel'], bormio: ['g0YhuNEqkO0', 'QC Spa of Wonders'],
  saturnia: ['k1W99OzhUE4', 'SanDRONE'], tombolo: ['ht1L9qZ_8oA', 'Tombolo Talasso Resort'], szechenyi: ['JYmcBnyXJtU', 'Viator'], rudas: ['O_okIkeJ-z8', 'Budapest Spas'], bluelagoon: ['zwZugBUmGxw', 'Blue Lagoon Iceland'], loyly: ['Ck_zGcAWwtA', 'Löyly Helsinki'],
  dogo: ['eIlTL9-sL6s', 'The Traveling Dutchman'], hakone: ['Q3lkQYOMD8Y', 'Odakyu Resorts'], karsa: ['XhXSWiH93Oc', 'Karsa Spa'], sha: ['9XpS3auolFw', 'Healing Holidays'], hurrem: ['wjh7fNN8NQo', 'Hürrem Sultan Hamamı'], cemberlitas: ['2n21ueoZkrc', 'Mystical Places Turkey'],
  banyan: ['yfNIAuvRcpE', 'Banyan Tree Phuket'], mandarin: ['PlyjOOmzho8', 'Mandarin Oriental'], caracalla: ['pT6JO3EH5Tg', 'Carasana Baden-Baden'], carolus: ['vI9xB3ctiVE', 'Carolus Thermen'], blumau: ['TxQEDqeWfD4', 'Rogner Bad Blumau'], leukerbad: ['0hOA9G8qzxI', 'My Leukerbad'],
  tamina: ['gDURi57t2sI', 'Tamina Therme'], heviz: ['fflMwe30m78', 'Visit Hungary'], miskolc: ['NXPiepmxZ1E', 'Visit Hungary'], skylagoon: ['y8YvWltvc64', 'Sky Lagoon'], myvatn: ['fN79-8R9g1A', 'Earth Lagoon Mývatn'], allas: ['FTNg-vpDSxg', 'Allas Sea Pool'],
  kusatsu: ['39PJgPaBhp8', 'Japan Unravelled'], tsurunoyu: ['Zhp8XNlyBtI', 'Nyuto Onsenkyo'], takaragawa: ['IIaRt67uvvM', 'Beneath The Surface Film'], chena: ['FPjhwDI9yfk', 'Alaskan Ram Travel Adventures'], broadmoor: ['57Cxq2tjg8c', 'The Broadmoor'], greenbrier: ['XundistYpyw', 'The Greenbrier'],
  buckstaff: ['wpn6VdLdqqQ', 'Visit Hot Springs'], banff: ['-eAGFyUIlEE', 'Parks Canada'], karlsbad: ['LPv64bUD5kY', 'Feel Karlovy Vary'], loipersdorf: ['LY5Z94eTIcg', 'Thermenresort Loipersdorf'], caldea: ['xh1XOJfUqzE', 'Caldea'], tropical: ['TNTF8Te9QYg', 'Tropical Islands'],
  andalus: ['Nn0ecbYPAhM', 'Hammam Al Ándalus'], bucharest: ['OjvIo3UWkZg', 'Therme București'], tolantongo: ['Inw02qvZVMw', 'Leo Peñaloza'], vouliagmeni: ['AtkXZWk8GjU', 'Drone Views'], tabacon: ['eQ9DhgdwrIs', 'Pacific Trade Winds']};
// no video found: photos that fade into each other (after the place's own picture)
const SLIDES = {thewell: ['p-panel', 'p-plunge', 'p-cabin'], adriane: ['p-brazil', 'p-aroma', 'p-oilset']};
export const credit = id => FILM[id] ? `<p class="crd">Video: <a href="https://www.youtube.com/watch?v=${FILM[id][0]}" target="_blank" rel="noopener">${FILM[id][1]}</a> on YouTube.</p>` : '';
export function film(id, top, quiet) { const f = FILM[id], photo = top.querySelector('img');
  if (!f) { photo.classList.add('pan'); const l = SLIDES[id]; if (!l || calm) return; const all = [photo, ...l.map(n => { const m = new Image(); m.alt = ''; m.className = 'sl pan'; m.src = `img/${n}.webp`; photo.after(m); return m; })]; let k = 0; const t = setInterval(() => { if (!top.isConnected) return clearInterval(t); k = (k + 1) % all.length; all.forEach((m, i) => i && m.classList.toggle('on', i === k)); }, 4200); return; }
  top.classList.add('vd'); top.style.setProperty('--ph', `url("${photo.src}")`); photo.classList.add('pan');
  const fr = document.createElement('iframe'), org = 'https://www.youtube-nocookie.com', btn = Object.assign(document.createElement('button'), {className: 'pv', textContent: 'Play the video', hidden: true}); let ok = false, loud = false;
  fr.title = 'Video of this place'; fr.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; fr.referrerPolicy = 'strict-origin-when-cross-origin'; fr.allowFullscreen = true;
  fr.src = `${org}/embed/${f[0]}?autoplay=${calm ? 0 : 1}&mute=1&loop=1&playlist=${f[0]}&playsinline=1&rel=0&hl=en&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  const say = m => fr.contentWindow?.postMessage(JSON.stringify(m), org), open = () => { ok = true; btn.hidden = true; top.classList.add('on'); }, gone = () => { fr.remove(); btn.remove(); top.classList.remove('vd', 'on'); };
  fr.onload = () => { say({event: 'listening', id: 1}); say({event: 'command', func: 'addEventListener', args: ['onError']}); };
  const hear = e => { if (e.source !== fr.contentWindow || e.origin !== org) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.event === 'onError') return gone(); const i = d.info; if (!i || typeof i !== 'object') return; if (i.playerState === 1) open();
    if ('muted' in i) { const l = !i.muted && i.playerState !== 2; if (l !== loud) { loud = l; quiet?.(l); } } };
  addEventListener('message', hear); btn.onclick = () => { open(); say({event: 'command', func: 'playVideo', args: []}); };
  const w = new MutationObserver(() => { if (top.isConnected) return; w.disconnect(); removeEventListener('message', hear); if (loud) quiet?.(false); }); w.observe(document.getElementById('dlg'), {childList: true});
  top.append(fr, btn); setTimeout(() => { if (!ok) btn.hidden = false; }, calm ? 0 : 5000); }
