// The town through a headset. game.js loads this file only when the browser has one, so nobody else downloads it.
// Pages can't be shown inside a headset, so the shops, the cards and the basket are drawn here on panels that float in the room.
// Scores and basket are the same ones as on the page (shops.js), nothing is stored twice.
import * as T from 'three';
import {$, store, hooks, shared, vr as shop, openBasket, openShop, play, find} from './shops.js';
import {SHOPS, POSITIONS} from './data.js';
import {stage} from './show.js';
import {PLACES, LANDS, KINDS} from './travel-data.js';

const PI = Math.PI, P = 900, INK = '#3D4234', IVORY = '#FAF7F2', LINEN = '#EFE6DA', WHITE = '#FFFDF9', SAGE = '#5F6B4E', ROSE = '#E8679F';
const SERIF = '"Playfair Display",Georgia,serif', SANS = 'Montserrat,sans-serif', TRAVEL = 'Travel Agency';
const LUX = {bg: '#F6F0E4', tx: '#1D3B3E', dp: '#1D5157', pc: '#E9DDC6'}, SCALE = {town: 1.36, room: 1.12}, FLOOR = {town: .08, room: .05};
const minus = n => String(n).replace('-', '−'), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
// these need a keyboard, a video or the figure on the page
const NOTE = {'Be a partner shop': 'This spot is open for one brand. Write to team@ratedbykurt.com.', 'Wish tree': 'Every paper is a wish. You can hang yours without the headset.', 'Secret door': 'Locked. You can say the word without the headset.', 'Free mat': 'The class is on. You can join it without the headset.', 'Say hello': 'Two guests are talking about their massage.'};
const REST = new Set(['The cold plunge', 'The warm bench', 'The warm stones', 'The headphones', 'The armchair', 'The bookshelf', 'Window seats', 'Your passport']);

// ---------- pictures: loaded once, the panel draws itself again when one arrives
const pics = new Map();
const pic = (src, again) => { let p = pics.get(src); if (!p) { p = {i: new Image(), ok: 0, w: new Set()}; pics.set(src, p); p.i.onload = () => { p.ok = 1; p.w.forEach(f => f()); p.w.clear(); }; p.i.src = src; } if (!p.ok) p.w.add(again); return p.ok ? p.i : null; };

// ---------- a panel: a drawing on a sheet, with places you can press
function sheet(w, h, order) {
  const el = document.createElement('canvas'); el.width = Math.round(w * P); el.height = Math.round(h * P); const c = el.getContext('2d'), tx = new T.CanvasTexture(el);
  tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  const flat = o => new T.MeshBasicMaterial({transparent: true, depthTest: false, depthWrite: false, toneMapped: false, ...o});
  const m = new T.Mesh(new T.PlaneGeometry(w, h), flat({map: tx})), glow = new T.Mesh(new T.BufferGeometry(), flat({color: '#8A9578', opacity: .3}));
  m.renderOrder = order; glow.renderOrder = order + 2; glow.position.z = .002; glow.visible = m.visible = false; m.add(glow); m.frustumCulled = glow.frustumCulled = false;
  const W = el.width, H = el.height, q = {m, c, W, H, w, h, hits: [], view: null, dirty: false, over: null,
    open(v) { q.view = v; q.dirty = true; m.visible = true; }, close() { q.view = null; m.visible = false; q.hits = []; q.hover(null); }, again: () => { q.dirty = true; },
    paint() { if (!q.dirty || !q.view) return; q.dirty = false; q.hits = []; q.hover(null); c.clearRect(0, 0, W, H); q.view(q); tx.needsUpdate = true; },
    hover(k) { if (q.over === k) return false; q.over = k; glow.visible = !!k; if (k) { const w = k.w / P, h = k.h / P, r = Math.min(k.r ?? 28, k.w / 2, k.h / 2) / P, f = new T.Shape(); f.moveTo(r, 0); f.lineTo(w - r, 0); f.absarc(w - r, r, r, -PI / 2, 0); f.lineTo(w, h - r); f.absarc(w - r, h - r, r, 0, PI / 2); f.lineTo(r, h); f.absarc(r, h - r, r, PI / 2, PI); f.lineTo(0, r); f.absarc(r, r, r, PI, PI * 1.5); glow.geometry.dispose(); glow.geometry = new T.ShapeGeometry(f, 10); glow.position.set((k.x - W / 2) / P, (H / 2 - k.y - k.h) / P, .002); } return true; },
    at(uv) { const X = uv.x * W, Y = (1 - uv.y) * H; return q.hits.findLast(k => X >= k.x && X <= k.x + k.w && Y >= k.y && Y <= k.y + k.h) || null; },
    // drawing
    box(x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); },
    say(t, x, y, size, color, o = {}) { t = KL(t); c.font = `${o.weight || 600} ${size}px ${o.serif ? SERIF : SANS}`; c.fillStyle = color; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y, o.max); return c.measureText(t).width; },
    para(t, x, y, w, size, color, o = {}) { t = KL(t); c.font = `${o.weight || 500} ${size}px ${o.serif ? SERIF : SANS}`; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const L = []; let l = ''; for (const k of String(t).split(' ')) { const n = l ? l + ' ' + k : k; if (l && c.measureText(n).width > w) { L.push(l); l = k; } else l = n; } if (l) L.push(l); const most = o.lines || 9, cut = L.slice(0, most); if (L.length > most) cut[most - 1] = cut[most - 1].replace(/[\s,.]*\S*$/, '…'); const lh = size * (o.lh || 1.35); cut.forEach((s, i) => c.fillText(s, x, y + i * lh)); return y + cut.length * lh; },
    btn(t, x, y, w, h, fn, o = {}) { const off = o.off; t = KL(t); q.box(x, y, w, h, o.r ?? h / 2, off ? '#D9D5CA' : o.bg || SAGE); c.font = `600 ${o.size || 28}px ${SANS}`; c.fillStyle = off ? '#77786C' : o.fg || WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x + w / 2, y + h / 2 + 2, w - 20); if (fn && !off) q.hits.push({x, y, w, h, fn, r: o.r ?? h / 2}); },
    img(src, x, y, w, h, r = 0, fit = false) { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.fillStyle = '#D9D0C3'; c.fillRect(x, y, w, h); const i = src && pic(src, q.again); if (i) { const k = Math[fit ? 'min' : 'max'](w / i.naturalWidth, h / i.naturalHeight), a = i.naturalWidth * k, b = i.naturalHeight * k; c.drawImage(i, x + (w - a) / 2, y + (h - b) / 2, a, b); } c.restore(); },
    score(n, x, y, size, color = ROSE, of = 10) { const w = q.say(minus(n), x, y, size, color, {serif: 1}); q.say('/' + of, x + w + 3, y, size * .55, color, {serif: 1}); }};
  return q;
}

export function setup(g) {
  const {r, sc, cam, xr, look3, joy, tone} = g; let session = null, asking = false;

  // ---------- the button on the page
  const ask = document.createElement('button'); ask.className = 'pill'; ask.type = 'button'; ask.id = 'vr'; ask.textContent = 'Enter VR'; $('hud').querySelector('.r').prepend(ask);
  const first = ask.cloneNode(true); first.id = 'vr1'; $('start').after(first);
  ask.onclick = first.onclick = () => { if (session || asking) return; asking = true; g.audio();
    navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor', 'hand-tracking', 'layers']}).then(start).catch(e => { console.warn('no headset:', e.message); ask.textContent = first.textContent = 'VR did not start. Try again'; }).finally(() => { asking = false; }); };

  // ---------- what the visitor stands on, holds and sees
  const rig = new T.Group(), ui = new T.Group(), up = new T.Vector3(0, 1, 0), ray = new T.Raycaster(), Q = new T.Quaternion(), A = new T.Vector3(), B = new T.Vector3();
  const main = sheet(1.7, 1.1, 40), tip = sheet(.78, .4, 36), belt = sheet(.94, .125, 50); ui.add(main.m, tip.m); rig.add(belt.m);
  const film = document.createElement('video'); Object.assign(film, {muted: true, loop: true, playsInline: true, preload: 'auto'}); let screen = null;
  const veilM = new T.Mesh(new T.SphereGeometry(.6, 12, 8), new T.MeshBasicMaterial({color: '#1E211A', side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false})); veilM.renderOrder = 90; veilM.frustumCulled = false;
  // walking with the stick narrows the view a little, that keeps the stomach calm
  const edge = (() => { const e = document.createElement('canvas'); e.width = e.height = 256; const x = e.getContext('2d'), k = x.createRadialGradient(128, 128, 46, 128, 128, 104); k.addColorStop(0, '#1E211A00'); k.addColorStop(1, '#1E211AFF'); x.fillStyle = k; x.fillRect(0, 0, 256, 256); const m = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({map: new T.CanvasTexture(e), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false})); m.position.z = -.7; m.renderOrder = 34; m.frustumCulled = false; return m; })();
  const ring = [0, 1].map(() => { const m = new T.Mesh(new T.RingGeometry(.2, .27, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({color: ROSE, transparent: true, opacity: .9, depthTest: false, depthWrite: false, toneMapped: false})); m.renderOrder = 30; m.visible = false; ui.add(m); return m; });
  const hands = [0, 1].map(i => { const o = r.xr.getController(i), beam = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, -.06), new T.Vector3(0, 0, -1)]), new T.LineBasicMaterial({color: WHITE, transparent: true, opacity: .75, depthTest: false, depthWrite: false, toneMapped: false})), dot = new T.Mesh(new T.SphereGeometry(.009, 12, 8), new T.MeshBasicMaterial({color: ROSE, depthTest: false, transparent: true, toneMapped: false})), body = new T.Mesh(new T.CapsuleGeometry(.017, .09, 4, 12).rotateX(PI / 2), new T.MeshBasicMaterial({color: LINEN, toneMapped: false}));
    beam.renderOrder = 60; dot.renderOrder = 61; beam.frustumCulled = dot.frustumCulled = false; body.position.z = .02; o.add(beam, dot, body); beam.visible = dot.visible = body.visible = false; rig.add(o); const h = {o, beam, dot, body, src: null, press: false, turned: false, was: [], hit: null};
    o.addEventListener('connected', e => { h.src = e.data; h.was = []; h.press = false; }); o.addEventListener('disconnected', () => { h.src = null; }); o.addEventListener('selectstart', () => { h.press = true; }); return h; });

  // ---------- names above the houses
  const signs = new T.Group(); for (const s of g.SPOTS) { const e = document.createElement('canvas'), x = e.getContext('2d'), f = `600 60px ${SERIF}`; x.font = f; e.width = x.measureText(KL(s.n)).width + 80; e.height = 104; x.font = f; x.beginPath(); x.roundRect(2, 2, e.width - 4, 100, 50); x.fillStyle = s.g ? '#E8C15A' : WHITE; x.fill(); x.fillStyle = INK; x.textBaseline = 'middle'; x.fillText(KL(s.n), 40, 54); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(e.width / 104 * .5, .5), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})); m.position.copy(s.top).setY(s.n === 'Wish tree' ? 8.3 : s.top.y + .3); signs.add(m); }

  // ---------- where you are. The figure of the page walks along unseen, so walls, doors and your partner work as always
  const hp = new T.Vector3(0, 1.6, 0), hq = new T.Quaternion(), headW = new T.Vector3(), prev = new T.Vector2(), off = new T.Vector2(); let yaw = 0, lift = null, fresh = true, wheelAt = null, here = null, S = 1.36, pt = 0, n = 0, late = null;
  const place = () => g.rm ? 'room' : 'town', stand = () => wheelAt || g.me.position, scene = () => g.rm ? g.rm.s : sc;
  const headYaw = () => { A.set(0, 0, -1).applyQuaternion(hq); if (Math.hypot(A.x, A.z) < .2) A.set(0, 1, 0).applyQuaternion(hq); return Math.atan2(-A.x, -A.z); };
  const face = (x, z) => { yaw = Math.atan2(-x, -z) - headYaw(); fresh = true; };
  const offset = () => { A.copy(hp).applyAxisAngle(up, yaw).multiplyScalar(S); off.set(A.x, A.z); };
  const settle = () => { const p = stand(); rig.scale.setScalar(S); rig.rotation.y = yaw; rig.position.set(p.x - off.x, FLOOR[place()] + (lift || 0) * S, p.z - off.y); headW.set(p.x, rig.position.y + hp.y * S, p.z); rig.updateMatrixWorld(true); };
  const move = () => { const s = scene(); if (here === s) return; here = s; s.add(rig, ui); if (s === sc) sc.add(signs); else s.add(wallsOf(g.rm.n)); S = SCALE[place()]; fresh = true; };
  // a panel in front of you, at eye level
  const hang = (q, dist, side = 0, down = .1) => { const a = yaw + headYaw() - side; q.m.position.set(headW.x - Math.sin(a) * dist * S, headW.y - down * S, headW.z - Math.cos(a) * dist * S); q.m.rotation.set(0, Math.atan2(headW.x - q.m.position.x, headW.z - q.m.position.z), 0); q.m.scale.setScalar(S); };
  let sunAt = ''; let fade = null; const blink = fn => { if (fade) return; fade = {t: 0, fn}; };

  // ---------- the page looks into a room through its open corner. Here you can turn round, so it gets the missing walls, a ceiling and the door you came in by
  const WALL = {Sleep: ['#1F2756', '#171D44', '#8A5A35', '#1A2149'], Recovery: ['#C9643F', '#EAD3B4', '#F3DFC2', '#F6E6D2'], Sauna: ['#5B3520', '#43261A', '#A9683A', '#6E4227'], Massage: ['#CFD0A8', '#3F5231', '#E4D9BB', '#EFEAD3'], Library: ['#1D4034', '#5A2E1A', '#A9683A', '#E9D9AE'], Travel: ['#154644', '#5A3420', '#C79243', '#123A3A']}, walls = {};
  const wallsOf = n => { if (walls[n]) return walls[n]; const [a, b, t, top] = WALL[n], G = new T.Group(), H = 3.5, flat = o => new T.MeshBasicMaterial(o);
    const paint = (w, door) => { const e = document.createElement('canvas'), k = 150; e.width = w * k; e.height = H * k; const x = e.getContext('2d'), Y = h => (H - h) * k; const gr = x.createLinearGradient(0, 0, 0, e.height); gr.addColorStop(0, '#0000001F'); gr.addColorStop(.35, '#00000000'); gr.addColorStop(1, '#00000026'); x.fillStyle = a; x.fillRect(0, 0, e.width, e.height); x.fillStyle = b; x.fillRect(0, Y(1.05), e.width, 1.05 * k); x.fillStyle = '#00000022'; for (let i = 0; i < w * 6; i++) x.fillRect(i * k / 6, Y(.98), 3, .84 * k); x.fillStyle = t; x.fillRect(0, Y(1.09), e.width, 9); x.fillRect(0, Y(.14), e.width, .14 * k); x.fillRect(0, 0, e.width, .1 * k);
      if (door) { const c = e.width / 2, W2 = .62 * k; x.fillStyle = t; x.beginPath(); x.roundRect(c - W2 - 15, Y(2.5) - 15, W2 * 2 + 30, 2.6 * k, [W2, W2, 0, 0]); x.fill(); x.fillStyle = '#FFF3D6'; x.beginPath(); x.roundRect(c - W2, Y(2.5), W2 * 2, 2.5 * k, [W2, W2, 0, 0]); x.fill(); x.fillStyle = b; x.fillRect(c - W2, Y(1.0), W2 * 2, k); x.fillRect(c - 4, Y(2.5), 8, 2.5 * k); x.fillRect(c - W2, Y(1.75), W2 * 2, 8); x.fillStyle = t; x.beginPath(); x.arc(c + W2 - 18, Y(1.08), 8, 0, 7); x.fill(); }
      x.fillStyle = gr; x.fillRect(0, 0, e.width, e.height); const m = new T.CanvasTexture(e); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; return flat({map: m}); };
    const right = new T.Mesh(new T.PlaneGeometry(6.4, H), paint(6.4)), front = new T.Mesh(new T.PlaneGeometry(8.4, H), paint(8.4, true)), roof = new T.Mesh(new T.PlaneGeometry(8.6, 6.6), flat({color: top})); right.position.set(4.16, H / 2, 0); right.rotation.y = -PI / 2; front.position.set(0, H / 2, 3.16); front.rotation.y = PI; roof.position.set(0, H + .02, 0); roof.rotation.x = PI / 2; G.add(right, front, roof); return walls[n] = G; };

  // ---------- going places
  const key = n => n === TRAVEL ? 'Travel' : n, st = {shop: null, tab: null, page: 0, sub: null, note: ''};
  const goIn = n => blink(() => { shut(); hooks.count(n); hooks.tell?.({t: 'room', s: n}); if (!hooks.room(key(n))) return; if (g.rm.live) g.rm.live.hold = 0; move(); face(-.31, -.95); offset(); settle(); browse(n); });
  const goOut = () => blink(() => { const n = st.shop; shut(); g.outRoom(); st.shop = null; move(); const s = g.SPOTS.find(q => q.n === n), p = g.PLACES[n]; if (s) g.me.position.copy(s.door); p ? face(Math.sin(p[2]), Math.cos(p[2])) : face(0, -1); });
  const stepBack = () => { if (g.mode !== 'wheel') return true; if (g.phase === 'spin' || g.phase === 'pending') return false; $(g.phase === 'won' ? 'take' : 'x').click(); wheelAt = null; wheelLine = seen = ''; fresh = true; tip.close(); return true; };
  const goTo = s => stepBack() && blink(() => { shut(); if (g.rm) { g.outRoom(); st.shop = null; move(); } g.me.position.copy(s.door); const c = s.c || s.top; face(c.x - s.door.x || 0, c.z - s.door.z || -1); });
  const shut = () => { main.close(); reel(null); };
  const leave = then => { late = then || null; session?.end().catch(() => {}); };

  // ---------- the turning product on the card
  const reel = (src, x, y, w, h, fail) => { if (screen) { main.m.remove(screen); screen.material.map.dispose(); screen.material.dispose(); screen.geometry.dispose(); screen = null; film.pause(); } if (!src) return;
    const t = new T.VideoTexture(film); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w / P, h / P), new T.MeshBasicMaterial({map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false})); m.renderOrder = 41; m.visible = false; m.frustumCulled = false; m.position.set((x + w / 2 - main.W / 2) / P, (main.H / 2 - y - h / 2) / P, .001); main.m.add(m); screen = m;
    film.onloadeddata = () => { if (screen !== m) return; const k = (film.videoWidth / film.videoHeight) / (w / h); t.center.set(.5, .5); k > 1 ? t.repeat.set(1 / k, 1) : t.repeat.set(1, k); m.visible = true; }; film.onerror = () => { if (screen === m) { reel(null); fail(); } }; film.src = src; film.play().catch(() => {}); };

  // ---------- one kind of card for everything on the shelves
  const trip = () => store.get('trip', []), poke = (k, v) => { const b = document.createElement('button'); b.dataset[k] = v; b.hidden = true; document.body.append(b); b.click(); b.remove(); };
  const product = i => { const html = stage(i, shop.art(i), x => x); return {i, id: i.id, name: i.name, why: i.why, img: shop.art(i), film: /src="([^"]+\.mp4)"/.exec(html)?.[1], label: (/class="nop">([^<]+)</.exec(html)?.[1] || '').replace(', drag to turn', ''), kind: i.open ? 'set' : i.url || i.v || i.cast ? 'media' : i.visit ? 'visit' : 'product'}; };
  const spa = p => ({p, id: p.id, name: p.name, why: p.why, img: `img/t-${p.id}.webp`, big: `img/tl-${p.id}.webp`, label: p.real ? '' : 'Photo of the area or a similar place', kind: 'place'});
  const list = () => { const s = SHOPS[st.shop]; if (st.sub === 'positions') return POSITIONS.list.map(i => ({...product(i), kind: 'visit', label: '', img: `img/${i.img}.webp`, fit: true}));
    if (st.shop === TRAVEL) { const keep = trip(); return PLACES.filter(p => st.tab === 'All' || (st.tab === 'My trip' ? keep.includes(p.id) : st.tab.startsWith('@') ? p.c === st.tab.slice(1) : p.kinds.includes(st.tab))).sort((a, b) => (b.desk?.[0] ?? 0) - (a.desk?.[0] ?? 0)).map(spa); }
    return s.items.filter(i => !s.tabs || i.tab === st.tab).map(product); };
  const tabs = () => st.sub ? null : st.shop === TRAVEL ? ['All', ...KINDS.map(k => k[0]), 'My trip'] : SHOPS[st.shop].tabs;
  const skin = () => st.shop === TRAVEL ? LUX : SHOPS[st.shop];

  function browse(n, tab) { if (st.shop !== n || tab) Object.assign(st, {shop: n, tab: tab || (n === TRAVEL ? 'All' : SHOPS[n].tabs?.[0] || null), page: 0, sub: null}); reel(null); hang(main, 1.4); main.open(shelf); }
  function head(q, title, back) { const C = skin(); q.box(0, 0, q.W, q.H, 44, C.bg); let x = 56; if (back) { q.btn('←', 44, 38, 76, 76, back, {bg: WHITE, fg: INK, size: 38}); x = 150; } q.say(title, x, 96, 58, C.tx, {serif: 1, max: 700});
    q.btn(`Basket ${shared.list().length}`, q.W - 482, 42, 226, 68, basket, {bg: WHITE, fg: INK, size: 26}); q.btn('Look around', q.W - 240, 42, 196, 68, shut, {bg: C.pc, fg: INK, size: 24}); }
  function shelf(q) { const C = skin(), all = list(), T9 = tabs(), top = T9 ? 214 : 146, ch = T9 ? 334 : 368, cw = 456, pages = Math.max(1, Math.ceil(all.length / 6)); st.page = clamp(st.page, 0, pages - 1);
    head(q, st.sub ? 'Sleeping positions' : st.tab?.startsWith('@') ? LANDS[st.tab.slice(1)][0] : st.shop, st.sub ? () => { st.sub = null; st.page = 0; q.again(); } : null);
    if (T9) { let x = 56; const w = (q.W - 112 - (T9.length - 1) * 10) / T9.length; for (const t of T9) { q.btn(t === 'My trip' ? `My trip ${trip().length}` : t, x, 136, Math.min(w, 260), 56, () => { st.tab = t; st.page = 0; q.again(); }, {bg: t === st.tab ? C.dp : WHITE, fg: t === st.tab ? WHITE : INK, size: T9.length > 4 ? 19 : 25}); x += Math.min(w, 260) + 10; } }
    if (!all.length) q.para(st.tab === 'My trip' ? 'Open a place and tap “Add to my trip”.' : 'Nothing here yet.', 56, 330, 900, 32, C.tx);
    all.slice(st.page * 6, st.page * 6 + 6).forEach((e, k) => { const x = 56 + k % 3 * (cw + 25), y = top + (k > 2 ? ch + 20 : 0), ih = ch - 142; q.box(x, y, cw, ch, 28, WHITE); q.img(e.img, x + 10, y + 10, cw - 20, ih, 20, e.fit); const b = y + ih + 50; q.say(e.name, x + 22, b, 29, INK, {serif: 1, max: cw - 44});
      if (e.kind === 'place') { q.say(`${e.p.town}, ${LANDS[e.p.c][0]}`, x + 22, b + 32, 20, '#5b6052', {weight: 500, max: cw - 44}); q.say(e.p.guest ? 'Guests' : 'No score yet', x + 22, b + 70, 20, INK); if (e.p.guest) q.score(e.p.guest[0], x + 106, b + 71, 28, '#7A5A14', e.p.guest[1]); }
      else { const m = shop.mine(e.id); if (e.i.badge) q.say(e.i.badge, x + 22, b + 52, 22, INK); else if (e.kind === 'media') q.para(e.why, x + 22, b + 34, cw - 44, 19, '#5b6052', {lines: 2}); else if (e.i.score == null) q.say('Testing now', x + 22, b + 52, 22, INK); else { q.say('Kurt', x + 22, b + 52, 22, INK); q.score(e.i.score, x + 82, b + 54, 34); } if (m != null) { q.say('You', x + 250, b + 52, 22, INK); q.score(m, x + 304, b + 54, 34); } if (shared.list().includes(e.id)) { q.box(x + cw - 158, y + 24, 134, 42, 21, C.dp); q.say('In basket', x + cw - 91, y + 52, 20, WHITE, {align: 'center'}); } }
      q.hits.push({x, y, w: cw, h: ch, fn: () => { if (e.kind === 'set') { st.sub = 'positions'; st.page = 0; q.again(); } else card(e); }}); });
    if (pages > 1) { const y = q.H - 82; q.btn('←', q.W / 2 - 190, y, 110, 62, () => { st.page--; q.again(); }, {bg: C.dp, size: 34, off: !st.page}); q.say(`${st.page + 1} of ${pages}`, q.W / 2, y + 41, 26, C.tx, {align: 'center'}); q.btn('→', q.W / 2 + 80, y, 110, 62, () => { st.page++; q.again(); }, {bg: C.dp, size: 34, off: st.page >= pages - 1}); } }

  // ---------- one card: picture, the scores, your own score, the basket
  function card(e, back = () => { reel(null); main.open(shelf); }) { const isP = e.kind === 'place', saved = () => isP ? store.get('tscores', {})[e.id] : shop.mine(e.id); let pick = saved(), all = isP || e.kind === 'media' ? null : '…', picture = e.film ? `img/3d/${e.id}.jpg` : e.big || e.img, label = e.kind === 'media' ? '' : e.label; if (e.kind === 'product' || e.kind === 'visit') hooks.tell?.({t: 'look', id: e.id});
    const crowd = () => { if (all == null) return; shop.average(e.id).then(a => { all = a?.n ? a : 0; }).catch(() => { all = 'Can’t load it'; }).finally(() => { if (main.view === view) main.again(); }); };
    const X = 736, R = 1530 - 56, w = R - X;
    const view = q => { const C = skin(); head(q, st.shop, back); q.img(picture, 56, 150, 640, q.H - 206, 30, e.fit || e.kind === 'media'); if (label) { q.c.font = `600 21px ${SANS}`; const lw = q.c.measureText(KL(label)).width + 36; q.box(56, q.H - 98, lw, 42, 12, IVORY); q.say(label, 74, q.H - 70, 21, INK); }
      let y = q.para(e.name, X, 204, w, 50, C.tx, {serif: 1, weight: 600, lines: 2, lh: 1.12}) - 6; if (isP) { q.say(`${e.p.town}, ${LANDS[e.p.c][0]}`, X, y, 23, C.tx, {weight: 500, max: w}); y += 40; } y = q.para(e.why, X, y, w, 25, C.tx, {lines: 3}) + 6;
      if (e.kind === 'media') { q.para('Videos, podcasts and books open on the normal page.', X, y + 20, w, 25, C.tx); q.btn(e.i.v ? 'Leave VR and watch' : e.i.cast ? 'Leave VR and listen' : 'Leave VR and read more', X, q.H - 150, 460, 84, () => leave(() => { const {shop: n, tab} = st; g.page(() => openShop(n, tab)); if (e.i.v) play(e.i.v); }), {bg: C.dp}); return; }
      if (isP && y < 420) { for (const t of e.p.hi.slice(0, 3)) { q.say('·  ' + t, X, y, 23, C.tx, {weight: 500, max: w}); y += 34; } y += 4; }
      // three scores next to each other
      const bw = (w - 32) / 3, by = Math.max(y, isP ? 440 : 400), three = isP ? [['Kurt', e.p.score, 10, 'No score yet'], ['Guests', e.p.guest?.[0], e.p.guest?.[1], 'No score yet'], ['Our desk', e.p.desk?.[0], 10, 'No score yet']] : [['Kurt’s score', e.i.score, 10, 'Testing now'], ['Community', all?.n ? Math.round(all.a * 10) / 10 : null, 10, typeof all === 'string' ? all : 'No scores yet'], ['Your score', saved(), 10, 'Not yet']];
      three.forEach(([a, b, of, none], k) => { const x = X + k * (bw + 16); q.box(x, by, bw, 128, 22, WHITE); q.say(a, x + 20, by + 40, 21, INK, {max: bw - 40}); b == null ? q.say(none, x + 20, by + 92, 23, '#5b6052', {weight: 500, max: bw - 40}) : q.score(b, x + 20, by + 100, 50, a === 'Our desk' || a === 'Guests' ? '#7A5A14' : ROSE, of); });
      // your own score: fourteen buttons are easier to hit than a slider
      const ry = by + 178, cw = (w - 6 * 10) / 7; q.say(isP ? 'Been there? Tap your score' : 'Tap your score', X, ry, 24, C.tx); if (isP && saved() != null) { q.say('Your score', R - 96, ry, 22, C.tx, {align: 'right'}); q.score(saved(), R - 86, ry + 2, 34); }
      for (let k = 0; k < 14; k++) { const v = k - 3, on = v === pick; q.btn(minus(v), X + k % 7 * (cw + 10), ry + 20 + (k > 6 ? 74 : 0), cw, 64, () => { pick = v; tone(420 + v * 26, 0, .18, .08); q.again(); }, {bg: on ? ROSE : WHITE, fg: on ? WHITE : INK, size: 30, r: 18}); }
      const ay = q.H - 134, same = pick != null && saved() === pick, half = (w - 16) / 2; q.btn(same ? 'Saved' : saved() == null ? 'Save my score' : 'Save new score', X, ay, half, 78, () => { if (isP) { const t = store.get('tscores', {}); t[e.id] = pick; store.set('tscores', t); } else { shop.rate(e.id, pick); setTimeout(crowd, 1500); } tone(660, 0, .4, .12); tone(880, .1, .5, .12); q.again(); }, {bg: C.dp, off: pick == null || same});
      if (isP) { const on = trip().includes(e.id); q.btn(on ? 'In my trip' : 'Add to my trip', X + half + 16, ay, half, 78, () => { poke('keep', e.id); tone(on ? 392 : 740, 0, .3, .1); q.again(); }, {bg: on ? C.pc : SAGE, fg: on ? INK : WHITE}); }
      else if (e.kind === 'product') { const on = shared.list().includes(e.id); q.btn(on ? 'In basket' : '+ Basket', X + half + 16, ay, half, 78, () => { if (on) return basket(); shared.add(e.id); hooks.tell?.({t: 'add', id: e.id}); tone(740, 0, .3, .1); belt.again(); q.again(); }, {bg: on ? C.pc : SAGE, fg: on ? INK : WHITE}); } };
    main.open(view); crowd(); if (e.film) reel(e.film, 56, 150, 640, main.H - 206 - (label ? 54 : 0), () => { picture = e.img; label = 'Example photo'; main.again(); }); else reel(null); }
  const cardOf = id => { const f = find(id); if (!f) return; if (st.shop !== f.s) Object.assign(st, {shop: f.s, tab: f.S.tabs ? f.i.tab : null, page: 0, sub: null}); hang(main, 1.4); card(product(f.i)); };

  // ---------- basket and map
  let bpage = 0;
  function basket() { reel(null); const inside = !!g.rm, old = main.m.visible; if (!old) hang(main, 1.4); main.open(q => { q.box(0, 0, q.W, q.H, 44, IVORY); q.say('Your basket', 56, 100, 60, INK, {serif: 1}); q.btn(inside ? 'Back to the shop' : 'Close', q.W - 336, 42, 280, 68, () => inside && st.shop ? browse(st.shop) : shut(), {bg: LINEN, fg: INK, size: 25}); const L = shared.list().map(find).filter(Boolean), pages = Math.max(1, Math.ceil(L.length / 4)); bpage = clamp(bpage, 0, pages - 1);
      if (!L.length) { q.say('Nothing here yet', 56, 260, 42, INK, {serif: 1}); q.para('Walk into a shop, open a card and tap “+ Basket” on anything you like.', 56, 316, 900, 28, INK); return; }
      L.slice(bpage * 4, bpage * 4 + 4).forEach(({s, S: C, i}, k) => { const y = 150 + k * 166; q.box(56, y, q.W - 112, 152, 26, C.pc); q.img(shop.art(i), 68, y + 12, 170, 128, 18); q.say(s, 264, y + 42, 21, C.dp); q.say(i.name, 264, y + 82, 34, INK, {serif: 1, max: 760}); q.say(i.score != null && i.buy ? 'You can buy it from the brand.' : 'Testing now. The buy link opens after my score.', 264, y + 120, 22, INK, {weight: 500, max: 800}); q.btn('Remove', q.W - 270, y + 42, 190, 68, () => { shared.del(i.id); hooks.tell?.({t: 'del', id: i.id}); belt.again(); q.again(); }, {bg: WHITE, fg: INK, size: 25}); });
      const y = q.H - 158; if (pages > 1) { q.btn('←', 56, y, 100, 62, () => { bpage--; q.again(); }, {size: 32, off: !bpage}); q.say(`${bpage + 1} of ${pages}`, 220, y + 41, 24, INK, {align: 'center'}); q.btn('→', 284, y, 100, 62, () => { bpage++; q.again(); }, {size: 32, off: bpage >= pages - 1}); }
      q.para('Each brand sells and ships its own product. Buying happens on the normal page, your basket waits for you there.', 420, y + 14, 590, 22, INK); q.btn('Leave VR and open my basket', q.W - 496, y - 14, 440, 84, () => leave(() => g.page(openBasket)), {size: 25}); }); }
  const map = () => { if (main.view === plan) return shut(); reel(null); hang(main, 1.4); main.open(plan); };
  function plan(q) { q.box(0, 0, q.W, q.H, 44, IVORY); q.say('Where do you want to go?', 56, 100, 60, INK, {serif: 1}); q.btn('Close', q.W - 256, 42, 200, 68, shut, {bg: LINEN, fg: INK, size: 25}); const big = g.SPOTS.filter(s => SHOPS[s.n]), small = g.SPOTS.filter(s => !SHOPS[s.n]);
    big.forEach((s, k) => { const C = SHOPS[s.n], x = 56 + k % 3 * 481, y = 150 + (k > 2 ? 306 : 0); q.box(x, y, 456, 286, 28, C.pc); q.img(`img/${C.room}.webp`, x + 10, y + 10, 436, 200, 20); q.say(s.n, x + 24, y + 258, 34, C.dp, {serif: 1, max: 410}); q.hits.push({x, y, w: 456, h: 286, fn: () => goTo(s)}); });
    small.forEach((s, k) => q.btn(s.n, 56 + k % 4 * 358, 776 + (k > 3 ? 84 : 0), 344, 70, () => goTo(s), {bg: '#E8C15A', fg: INK, size: 25})); }

  // ---------- what stands next to you: a small sign with one button
  let seen = '', wheelLine = '';
  function near() { if (g.mode === 'wheel') return lotus(); const s = g.near, inside = !!g.rm; if (!s || main.m.visible || fade) { if (tip.m.visible) { tip.close(); } seen = ''; return; }
    const shopHere = !inside && SHOPS[s.n], line = NOTE[s.n] || s.line, can = shopHere || (s.n === 'Lucky Lotus' ? !g.spun() : inside && s.go && !REST.has(s.n)), cta = can ? s.cta : '', k = [s.n, line, cta].join('|');
    const d = Math.hypot(tip.m.position.x - headW.x, tip.m.position.z - headW.z) / S; if (k === seen && d < 2.3 && d > .7) return; if (!seen.startsWith(s.n + '|') || d >= 2.3 || d <= .7) { const c = s.c || s.top, a = Math.atan2(-(c.x - headW.x), -(c.z - headW.z)); hang(tip, 1.3, clamp(wrap(yaw + headYaw() - a), -.42, .42), .22); } seen = k;
    sign(s.n, line, cta, () => { if (shopHere) return goIn(s.n); if (s.n === 'Lucky Lotus') return blink(() => { wheelAt = g.loc(.3, .08, 8.2); g.openWheel(); const w = g.loc(0, 0, 0); face(w.x - wheelAt.x, w.z - wheelAt.z); offset(); settle(); }); s.go(); seen = ''; }, s.dp || SHOPS[s.n]?.dp); }
  const sign = (t, line, cta, fn, dp = SAGE) => tip.open(q => { q.box(0, 0, q.W, q.H, 38, IVORY); q.say(t, 44, 78, 46, INK, {serif: 1, max: q.W - 88}); q.para(line, 44, 126, q.W - 88, 26, INK, {lines: 3}); if (cta) q.btn(cta, 44, q.H - 118, q.W - 88, 82, fn, {bg: dp, size: 30}); });
  // the wheel runs exactly as on the page, the sign only presses its buttons
  function lotus() { const p = g.phase, k = p + $('pt').textContent + $('ttl').textContent; if (k === wheelLine) return; wheelLine = k; hang(tip, 1.35, -.42, .3); if (p === 'spin') return tip.close(); if (p === 'won') return sign($('pt').textContent, $('pp').textContent, $('take').textContent, stepBack);
    const idle = p === 'idle'; sign('Lucky Lotus', $('ttl').querySelector('p').textContent, idle ? 'Pull the lever' : 'One moment…', () => { if (g.phase === 'idle') $('pull').click(); }); }

  // ---------- the bar below your eyes
  const strip = q => { const inside = !!g.rm, L = [inside ? ['Products', () => main.m.visible ? shut() : browse(st.shop)] : g.mode === 'wheel' ? ['Step away', stepBack] : ['Map', map], [`Basket ${shared.list().length}`, basket], ...(inside ? [['Back to town', goOut]] : []), ['Exit VR', () => leave()]]; q.box(0, 0, q.W, q.H, q.H / 2, '#FFFDF9E8'); const w = (q.W - 24 - (L.length - 1) * 8) / L.length; L.forEach(([t, f], i) => q.btn(t, 12 + i * (w + 8), 12, w, q.H - 24, f, {bg: i === L.length - 1 ? LINEN : SAGE, fg: i === L.length - 1 ? INK : WHITE, size: 25})); };
  let by = 0, bk = ''; const buckle = dt => { const k = place() + shared.list().length + (g.mode === 'wheel'); if (k !== bk) { bk = k; belt.open(strip); } const a = headYaw(), d = wrap(a - by); if (Math.abs(d) > .7) by += d * (1 - Math.exp(-5 * dt)); belt.m.position.set(hp.x - Math.sin(by) * .78, hp.y - .56, hp.z - Math.cos(by) * .78); belt.m.rotation.set(-.62, by, 0, 'YXZ'); };

  // ---------- hands: point and press, sticks walk and turn
  const buzz = (h, k, ms) => { try { h.src?.gamepad?.hapticActuators?.[0]?.pulse(k, ms); } catch { } };
  const over = q => q.m.visible && q.m.parent;
  function point(h, i) { const src = h.src, mode = src?.targetRayMode, held = mode === 'tracked-pointer'; ring[i].visible = h.beam.visible = h.dot.visible = false; h.body.visible = held && !src.hand; if (!src && !h.press) return; const press = h.press; h.press = false; if (fade) return;
    A.setFromMatrixPosition(h.o.matrixWorld); B.set(0, 0, -1).applyQuaternion(h.o.getWorldQuaternion(Q)); ray.set(A, B); let best = null; for (const q of [main, tip, belt]) if (over(q)) { const k = ray.intersectObject(q.m, false)[0]; if (k && (!best || k.distance < best.d)) best = {q, d: k.distance, uv: k.uv}; }
    let len = 2.2 * S; if (best) { const k = best.q.at(best.uv); len = best.d; h.hit = {q: best.q, k}; if (press && k) { buzz(h, .5, 25); tone(620, 0, .08, .05); k.fn(); } }
    else { h.hit = null; if (ray.ray.direction.y < -.06 && g.mode === 'walk') { const F = FLOOR[place()], t = (F - A.y) / B.y, x = A.x + B.x * t, z = A.z + B.z * t; if (t > 0 && t < (g.rm ? 9 : 15) * S) { const [X, Z] = g.tidy(x, z), fits = Math.hypot(X - x, Z - z) < 1.6; if (fits) { ring[i].position.set(X, F + .1, Z); ring[i].scale.setScalar(S); ring[i].visible = true; len = t; if (press) { buzz(h, .3, 20); blink(() => { g.me.position.x = X; g.me.position.z = Z; fresh = true; }); } } } } }
    if (held) { h.beam.visible = true; h.beam.scale.z = len / S; h.dot.visible = !!best; h.dot.position.z = -len / S; } }
  function sticks() { joy.k = 0; let left = null; for (const h of hands) { const p = h.src?.gamepad; if (!p || p.mapping !== 'xr-standard') continue; const x = p.axes[2] ?? 0, y = p.axes[3] ?? 0, side = h.src.handedness;
      if (side === 'right') { if (Math.abs(x) > .7 && !h.turned) { h.turned = true; yaw -= Math.sign(x) * PI / 6; fresh = true; } else if (Math.abs(x) < .3) h.turned = false; } else if (Math.hypot(x, y) > .18) left = [x, y];
      const now = [p.buttons[4]?.pressed, p.buttons[5]?.pressed]; if (now[0] && !h.was[0] && !fade) g.rm ? (main.m.visible ? shut() : browse(st.shop)) : g.mode === 'walk' && map(); if (now[1] && !h.was[1] && !fade) main.m.visible ? shut() : g.rm && goOut(); h.was = now; }
    if (left && !fade && g.mode === 'walk') { const a = yaw + headYaw(), l = Math.min(1, Math.hypot(...left)), c = Math.cos(a), s = Math.sin(a); let x = left[0] * c + left[1] * s, z = left[1] * c - left[0] * s; if (g.rm) { const C = Math.cos(g.YAW), Z = Math.sin(g.YAW); [x, z] = [x * C - z * Z, z * C + x * Z]; } const L = Math.hypot(x, z); joy.x = x / L; joy.z = z / L; joy.k = l * (g.rm ? .5 : .44); } }

  // ---------- every picture the headset asks for
  function frame(t, f) { if (!f || !session) return; const dt = Math.min(.05, Math.max(0, (t - pt) / 1000)); pt = t; n++;
    const pose = f.getViewerPose(r.xr.getReferenceSpace()); if (pose) { const {position: p, orientation: o} = pose.transform; hp.set(p.x, p.y, p.z); hq.set(o.x, o.y, o.z, o.w); if (lift == null) { lift = Math.max(0, 1.55 - hp.y); face(0, -1); by = headYaw(); } }
    move(); offset(); const p = stand(); if (fresh) fresh = false; else { p.x += off.x - prev.x; p.z += off.y - prev.y; } // steps in your own room count too
    sticks(); offset(); prev.copy(off); fresh = false; const X = p.x, Z = p.z, walking = joy.k > 0; g.tick(dt); g.me.visible = false; settle(); buckle(dt); rig.updateMatrixWorld(true);
    if (main.m.visible) { if (Math.hypot(main.m.position.x - headW.x, main.m.position.z - headW.z) > 3.4 * S) shut(); } near(); for (const q of [main, tip, belt]) q.paint(); ui.updateMatrixWorld(true);
    hands.forEach(point); for (const q of [main, tip, belt]) q.hover(hands.find(h => h.hit?.q === q && h.hit.k && h.src)?.hit.k || null);
    if (walking && Math.hypot(p.x - X, p.z - Z) > .002) edge.material.opacity += (.8 - edge.material.opacity) * Math.min(1, dt * 6); else edge.material.opacity *= Math.exp(-6 * dt); edge.visible = edge.material.opacity > .02;
    if (fade) { fade.t += dt; if (fade.fn && fade.t > .16) { const go = fade.fn; fade.fn = null; try { go(); } catch (e) { console.warn(e); } move(); offset(); prev.copy(off); settle(); n = 0; } veilM.material.opacity = fade.fn ? fade.t / .16 : clamp(1 - (fade.t - .22) / .22, 0, 1); if (!fade.fn && fade.t > .44) fade = null; } veilM.visible = !!fade;
    if (!g.rm) signs.children.forEach(m => { const x = headW.x - m.position.x, z = headW.z - m.position.z, d = Math.hypot(x, z); m.rotation.y = Math.atan2(x, z); m.scale.setScalar(clamp(d / 9, .8, 2.6)); m.visible = d > 5.5; });
    ui.updateMatrixWorld(true); const s = scene(); look3.view(!g.rm, s); const sx = Math.round(p.x) + '|' + Math.round(p.z); r.shadowMap.needsUpdate = n < 2 || (g.rm ? n % 4 === 0 : sx !== sunAt || n % 36 === 0); sunAt = sx; if (dome) dome.visible = !g.rm; r.render(s, cam); }

  // ---------- on and off
  const dome = sc.children.find(o => o.userData.paint), swap = {}, mine = {detail: cardOf, dip() { }, warm() { }, stones() { }, agency(to) { if (to === 'globe') { const l = Object.keys(LANDS).filter(c => PLACES.some(p => p.c === c)); hooks.spin(l[Math.random() * l.length | 0], c => { if (session && g.rm?.n === 'Travel') browse(TRAVEL, '@' + c); }); } else browse(TRAVEL); }}; let lens = null;
  async function start(s) { session = s; if (!g.begin()) { session = null; await s.end(); return; }
    s.addEventListener('end', stop); lens = [cam.fov, cam.near, cam.far]; cam.near = .1; cam.far = 400; cam.updateProjectionMatrix(); for (const k in mine) { swap[k] = hooks[k]; hooks[k] = mine[k]; } hooks.count('VR');
    rig.add(cam); cam.add(veilM, edge); veilM.visible = edge.visible = false; Object.assign(st, {shop: null, tab: null, page: 0, sub: null}); lift = here = wheelAt = fade = late = null; seen = wheelLine = bk = ''; pt = performance.now(); fresh = true;
    r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor'); r.xr.setFoveation(1); r.setAnimationLoop(frame); try { await r.xr.setSession(s); } catch (e) { console.warn(e); s.end().catch(() => {}); } }
  function stop() { if (!session) return; session = null; r.setAnimationLoop(null); r.xr.enabled = false; shut(); tip.close(); belt.close(); joy.k = 0; for (const k in swap) hooks[k] = swap[k]; cam.remove(veilM, edge); rig.remove(cam); rig.removeFromParent(); ui.removeFromParent(); signs.removeFromParent(); Object.values(walls).forEach(w => w.removeFromParent()); if (dome) dome.visible = false;
    [cam.fov, cam.near, cam.far] = lens; cam.zoom = 1; cam.scale.setScalar(1); cam.updateProjectionMatrix(); const f = late; late = null; ask.textContent = first.textContent = 'Enter VR'; setTimeout(() => { g.end(); f?.(); }, 0); }
  if (['localhost', '127.0.0.1'].includes(location.hostname) && /#test$|-test$/.test(location.hash)) window.KWVR = {main, tip, belt, hands, st, rig, headW, look: (x, z) => face(x, z), press: (q, t) => q, get yaw() { return yaw; }, get fade() { return fade; }, get wheel() { return wheelAt; }, g, S: () => S, cardOf, browse, goIn, goTo, map, basket};
}
