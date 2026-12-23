import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as W from './world.js';
import {$, store, hooks, openShop, openBasket, addPrize, mail} from './shops.js';
import {CONFIG, SHOPS} from './data.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const {G, at} = W, PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// ---------- start
await Promise.all(['600 40px "Playfair Display"', '600 40px Montserrat'].map(f => document.fonts.load(f).catch(() => {})));
W.detail(.5);
const r = new T.WebGLRenderer({antialias: true}); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
document.body.prepend(r.domElement);
const sc = new T.Scene(); sc.background = new T.Color('#DDE6DF');
const cam = new T.PerspectiveCamera(30, 1, 1, 260);
const sun = new T.DirectionalLight('#FFEBD2', 2.35), sunDir = new T.Vector3(-.5, 1, .8).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .05; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, {left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120});
sc.add(sun, sun.target, new T.HemisphereLight('#EEF1FB', '#CDBFA8', 1.75));

// ---------- town: everything that never moves becomes a few big meshes
const town = W.town(), {wheel, yoga, fall} = town.userData;
sc.add(town); town.updateMatrixWorld(true);
{
  const bins = new Map(), gone = [];
  const walk = o => { if (o.userData.dyn) return; if (o.isMesh) {
      const c = new T.Vector3().setFromMatrixPosition(o.matrixWorld), k = [o.material.uuid, o.castShadow, Math.round(c.x / 16), Math.round(c.z / 16)].join();
      const g = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, o.geometry.attributes[a].clone());
      const n = g.attributes.position.count; g.setIndex(o.geometry.index ? o.geometry.index.clone() : [...Array(n).keys()]);
      g.applyMatrix4(o.matrixWorld); if (!bins.has(k)) bins.set(k, {m: o.material, s: o.castShadow, g: []}); bins.get(k).g.push(g); gone.push(o); }
    o.children.forEach(walk); };
  walk(town); gone.forEach(o => o.parent.remove(o));
  for (const b of bins.values()) { const m = new T.Mesh(mergeGeometries(b.g), b.m); m.castShadow = b.s; m.receiveShadow = true; sc.add(m); }
}
const {disc, arm, bulbs, ptr} = wheel.userData, lit = new T.MeshBasicMaterial({color: '#FFF6D8'}), dim = new T.MeshBasicMaterial({color: '#D9A94E'});
bulbs.forEach((b, i) => b.material = i % 2 ? lit : dim);

// ---------- people
const visitor = store.get('visitor', {name: '', man: false, robe: '#F4CFDC'}), ROBES = ['#F4CFDC', '#8A9578', '#EFE6DA', '#A9B2CF', '#F1D68F', '#D99A7C'], GOLD = '#E8B93A';
let me;
const dress = () => { const p = me ? [me.position.clone(), me.rotation.y] : [new T.Vector3(0, .08, 9.6), .25]; if (me) sc.remove(me); me = W.person(visitor.robe, visitor.man ? {man: 1, hair: '#33261f'} : {}); me.scale.multiplyScalar(1.3); me.position.copy(p[0]); me.rotation.y = p[1]; sc.add(me); store.set('visitor', visitor); };
dress();
const stride = (s) => { const c = me.children; c[0].position.z = s * .1; c[1].position.z = -s * .1; c[2].position.z = .05 + s * .18; c[3].position.z = .05 - s * .18; c[6].position.z = -s * .1; c[8].position.z = -s * .16; c[7].position.z = s * .1; c[9].position.z = s * .16; };
function yogi([top, o]) {           // same people as on the mats, with joints
  const sk = o.skin || '#D9A886', pt = '#FFFDF9', src = W.figure('tree', top, o), head = src.children.at(-1), g = G(W.limb([0, .95, 0], [0, 1.32, 0], .19, top)), legs = [], arms = [];
  head.position.set(0, 1.76, .03); g.add(head);
  for (const q of [-1, 1]) { const l = at(G(W.limb([0, 0, 0], [0, -.72, 0], .11, pt), at(W.sph(.095, sk, 1, .7, 1.5), 0, -.8, .05)), q * .12, .86, 0); legs.push(l);
    const a = at(G(W.limb([0, 0, 0], [q * .13, -.26, .16], .07, sk), W.limb([q * .13, -.26, .16], [-q * .13, -.04, .5], .065, sk), at(W.sph(.085, sk), -q * .14, -.02, .54)), q * .21, 1.38, 0); arms.push(a); g.add(l, a); }
  g.userData = {legs, arms}; g.scale.setScalar(1.15); g.visible = false; sc.add(g); return g; }
const crew = W.LOOK.map(yogi), home = W.CLASS.map(([x, z]) => new T.Vector3(x, .12, z));
const wm = new T.Matrix4().makeRotationY(W.WHEEL[2]).setPosition(W.WHEEL[0], 0, W.WHEEL[1]), loc = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(wm);
const spots = [[-3.4, 1.2], [-2.5, 1.9], [-4.4, 1.9], [-5.3, 1.2], [3.9, 1.2], [4.9, 1.9], [5.8, 1.2], [6.6, 1.9]].map(([x, z]) => loc(x, .02, z));

// ---------- show pieces
const show = new T.Group(); show.applyMatrix4(wm); sc.add(show); show.visible = false;
const rays = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), g = x.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, '#FFF6D2FF'); g.addColorStop(.55, '#FFE59BCC'); g.addColorStop(1, '#FFE59B00'); x.fillStyle = g; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(512, 512); x.arc(512, 512, 512, i * PI / 8, i * PI / 8 + PI / 16); x.fill(); } x.beginPath(); x.arc(512, 512, 200, 0, 7); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false})); m.position.set(0, 3, .95); return m; })();
const holder = at(G(), 0, 3, 2.1); show.add(rays, holder);
const ticket = (t, c, fg, sz = 78) => { const g = G(at(W.box(2.9, 1.5, .12, c, .1), 0, -.75, 0)); for (const z of [.07, -.07]) { const f = at(W.text(t, 2.7, 1.35, fg, null, sz), 0, 0, z); if (z < 0) f.rotation.y = PI; g.add(f); } for (const q of [-1, 1]) { const n = W.cyl(.2, .2, .16, '#E8C15A'); n.rotation.x = PI / 2; n.position.set(q * 1.45, 0, -.08); g.add(n); } return g; };
const PRIZE = [
  {t: '10% off in Sleep', s: 'Sleep', p: 'A better night just got cheaper. Your prize is waiting in your basket.', b: 'See it in my basket', o: () => ticket('10% off\nSleep', '#3D4672', '#FFFDF9')},
  {t: 'A golden robe!', n: 'Wear it all over town.', p: 'Only winners walk around in gold. Wear it all over town.', b: 'Put on my robe', o: () => { const g = at(W.person('#E8B93A'), 0, -1.15, 0); g.scale.setScalar(1.25); return G(g); }},
  {t: 'You won the cream!', n: 'Write to Kurt to claim it.', p: 'Beef tallow cream, the rarest prize in town, sent by Kurt.', b: 'Claim my cream', o: () => { const g = at(W.products.cream(), -.2, -.75, 0); g.scale.setScalar(1.15); return G(g); }},
  {t: 'You pick my next test', n: 'Tell Kurt what to try next.', p: 'Tell Kurt what to try next. It gets tested and scored.', b: 'Choose the test', o: () => ticket('You pick\nmy next test', '#6E7C5B', '#FFFDF9', 66)},
  {t: '10% off in Recovery', s: 'Recovery', p: 'Your muscles say thank you. Your prize is waiting in your basket.', b: 'See it in my basket', o: () => ticket('10% off\nRecovery', '#C7603F', '#FFFDF9')}];
const NC = calm ? 0 : 320, conf = new T.InstancedMesh(new T.PlaneGeometry(.16, .24), new T.MeshBasicMaterial({side: T.DoubleSide}), Math.max(1, NC)), bits = [], dummy = new T.Object3D(); conf.frustumCulled = false; conf.visible = false; sc.add(conf);
for (let i = 0; i < NC; i++) { conf.setColorAt(i, new T.Color(['#F4CFDC', '#E8C15A', '#FFFDF9', '#8FC4C0', '#D9695F', '#A98BC4'][i % 6])); bits.push({p: new T.Vector3(), v: new T.Vector3(), a: Math.random() * 6, s: 2 + Math.random() * 6}); }
const burst = () => { conf.visible = NC > 0; bits.forEach((b, i) => { const q = i % 2 ? 1 : -1; b.p.copy(loc(q * 3.6, .6, 1.2)); const d = loc(q * 3.6 - q * (1 + Math.random() * 4.5), .6 + 7 + Math.random() * 5, 1.2 + (Math.random() - .3) * 3).sub(b.p); b.v.copy(d).multiplyScalar(1.05); }); };

// ---------- sound, made in the browser
let ac, muted = false, out;
const audio = () => { if (!ac) try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); } catch { } ac?.resume?.().catch(() => {}); };
const tone = (f, t = 0, d = .5, v = .2, type = 'sine') => { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .01); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(out); o.start(n); o.stop(n + d); };
let nb; const clap = () => { if (!ac || muted) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * .09, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 7); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 900; f.Q.value = .8; g.gain.value = .28 + Math.random() * .2; s.connect(f).connect(g).connect(out); s.start(ac.currentTime + Math.random() * .05); };
// Kurt's own track: two players take turns, so the loop has no gap
const FADE = 6, VOL = .55, deck = [0, 1].map(() => { const a = new Audio(); a.preload = 'none'; a.src = 'quiet-tide.mp3'; return a; }); let on = 0, playing = false;
const swap = () => { on = 1 - on; deck[on].currentTime = 0; deck[on].play().catch(() => {}); };
const startMusic = () => { if (playing) return; playing = true; deck[on].volume = 0; deck[on].play().catch(() => { playing = false; }); };
deck.forEach((a, i) => a.addEventListener('ended', () => { if (i === on) swap(); }));
function music(dt) { if (!playing) return; const a = deck[on], b = deck[1 - on]; if (a.duration && a.duration - a.currentTime < FADE) swap(); deck.forEach((d, i) => { d.muted = muted; const t = i === on ? VOL * (phase === 'won' && won >= 0 && won < 3 ? .5 : 1) : 0; d.volume = clamp(d.volume + Math.sign(t - d.volume) * Math.min(Math.abs(t - d.volume), dt * VOL / (i === on && !b.paused ? FADE : 2.5)), 0, 1); }); if (!b.paused && b.volume < .005) b.pause(); }
hooks.music = () => { audio(); if (!playing) startMusic(); else muted = !muted; deck.forEach(d => d.muted = muted); document.querySelectorAll('[data-music]').forEach(b => b.textContent = muted ? 'Music off' : 'Music on'); document.activeElement?.blur?.(); };

// ---------- walking
const keys = {}, KEY = {ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r'};
let goal = null, near = null, mode = 'intro', step = 0, walked = 0, overview = false;
addEventListener('keydown', e => {
  if (!$('page').hidden || !$('veil').hidden || mode === 'intro') return;
  if (KEY[e.code] && mode === 'walk') { keys[KEY[e.code]] = 1; goal = null; if (overview) setMap(false); e.preventDefault(); }
  if ((e.code === 'Space' || e.code === 'Enter') && near && mode === 'walk' && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); $('go').click(); }
  if (e.code === 'Escape') { if (mode === 'wheel') closeWheel(); else if (overview) setMap(false); }
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0); let down = false;
const aim = e => { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const p = new T.Vector3(); if (ray.ray.intersectPlane(ground, p)) goal = p; };
r.domElement.addEventListener('pointerdown', e => { if (mode === 'walk' && !overview) { down = true; aim(e); } }); addEventListener('pointermove', e => down && mode === 'walk' && aim(e)); addEventListener('pointerup', () => down = false); addEventListener('pointercancel', () => down = false);
const solid = [...Object.values(W.PLACES).map(([x, z]) => [x, z, 3.1]), [W.WHEEL[0], W.WHEEL[1], 2.1], [W.PLOT[0], W.PLOT[1], 2.9], [0, 0, 3], [0, -19.5, 5.2], [-4, -18.6, 2.6], [4, -18.6, 2.6], [21.2, -12.6, 2.4], [-21, -12.6, 3], ...home.map(h => [h.x, h.z, .7]), [0, -14.4, .9], [-1.75, 20.4, .6], [1.75, 20.4, .6]];
const SPOTS = [...Object.entries(W.PLACES).map(([n, [x, z, q]]) => ({n, top: new T.Vector3(x, 6.6, z), door: new T.Vector3(x + Math.sin(q) * 4.1, .08, z + Math.cos(q) * 4.1), d: 2.3, line: SHOPS[n].door, cta: 'Go inside', dp: SHOPS[n].dp, go: () => enter(n)})),
  {n: 'Lucky Lotus', g: 1, top: loc(0, 5.6, 0), door: loc(.6, .08, 3.4), d: 2.6, line: 'One free spin a day. Everyone wins something.', cta: 'Try my luck', dp: '#3D4234', go: () => openWheel()},
  {n: 'Be a partner shop', g: 1, top: new T.Vector3(W.PLOT[0], 3.6, W.PLOT[1]), door: new T.Vector3(W.PLOT[0] + .5, .08, W.PLOT[1] + 3.5), d: 2.6, line: 'This spot is open for one brand.', cta: 'See this spot', dp: '#3D4234', go: () => mail('partner')}];
SPOTS.forEach(s => { const e = s.e = document.createElement('button'); e.textContent = s.n; e.tabIndex = -1; if (s.g) e.className = 'g'; e.onclick = () => { me.position.copy(s.door); setMap(false); }; $('pins').append(e); });
const setMap = on => { overview = on; goal = null; $('map').setAttribute('aria-pressed', on); $('map').textContent = on ? 'Close map' : 'Map'; $('pins').className = on ? 'map' : ''; SPOTS.forEach(s => s.e.tabIndex = on ? 0 : -1); $('hint').hidden = !on; $('hint').textContent = 'Tap a name to go there.'; $('map').blur(); };
$('map').onclick = () => setMap(!overview);
function enter(n) { mode = 'page'; near = null; $('near').hidden = true; tone(660, 0, .5, .12); tone(880, .12, .7, .12); openShop(n); }
hooks.page = () => { if (mode === 'walk') mode = 'page'; };
hooks.leave = () => { if (mode === 'page') { mode = 'walk'; near = null; } for (const k in keys) keys[k] = 0; };
hooks.count = n => { try { window.goatcounter?.count?.({path: '/world/' + n.toLowerCase().replace(/ /g, '-'), title: n}); } catch { } };
const v = new T.Vector3(), put = (e, p) => { v.copy(p).project(cam); const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; e.style.visibility = on ? '' : 'hidden'; if (on) e.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)`; };

// ---------- wheel window
let force = -1, phase = 'idle', clock = 0, from = 0, to = 0, prize = 0, spinT = 6.4, last = 0, run = -1, back = -1, pullT = -1, last10 = 0, won = -1;
const setCrew = on => { yoga.userData.people.forEach(p => p.visible = !on); crew.forEach(c => c.visible = on); };
function openWheel() { mode = 'wheel'; goal = null; for (const k in keys) keys[k] = 0; phase = 'idle'; $('win').hidden = false; $('pull').hidden = false; $('ttl').hidden = false; $('card').hidden = true; for (const k of ['near', 'hint', 'pins', 'hud', 'me']) $(k).hidden = true; if (!CONFIG.preview && store.get('spun') === new Date().toDateString()) { $('pull').disabled = true; $('pull').textContent = 'Come back tomorrow'; } const p = loc(2.75, .08, 1.5); me.position.copy(p); me.rotation.y = W.WHEEL[2] + PI * 1.22; $('pull').focus({preventScroll: true}); }
function endShow() { show.visible = false; holder.clear(); $('card').hidden = true; won = -1; if (run >= 0 && back < 0) back = clock; }
function closeWheel() { if (phase === 'spin') return; endShow(); mode = 'walk'; near = null; $('win').hidden = true; for (const k of ['pins', 'hud', 'me']) $(k).hidden = false; me.position.copy(loc(.6, .08, 3.4)); document.activeElement?.blur?.(); }
function pull() { if (phase === 'spin') return; audio(); endShow(); store.set('spun', new Date().toDateString()); phase = 'spin'; $('pull').hidden = true; $('ttl').hidden = true; pullT = 0; clock = 0; run = back = -1; setCrew(false); prize = Math.floor(Math.random() * 5); if (force >= 0) prize = force;
  const d = 2 * PI, cur = ((disc.rotation.z % d) + d) % d; disc.rotation.z = from = cur; let end = prize * .4 * PI + (Math.random() - .5) * .28 * PI; end = end - d * (calm ? 2 : 8); to = end; last = 0; spinT = calm ? 2.5 : 6.6; $('win').focus?.(); }
function win() { phase = 'won'; won = 0; const P = PRIZE[prize]; holder.clear(); holder.add(P.o()); show.visible = true; $('pt').textContent = P.t; $('pp').textContent = P.p; $('take').textContent = P.b; $('again').hidden = !CONFIG.preview; $('fine').textContent = CONFIG.preview ? 'Preview. Prizes are examples until the discount codes are in.' : '';
  const code = CONFIG.codes[P.s]; addPrize({t: P.t, n: P.s ? (code ? `Your code: ${code}` : 'Your code opens with the first brand in this shop.') : P.n}); $('card').hidden = false; $('take').focus({preventScroll: true}); burst(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .9, .2)); [262, 330, 392].forEach(f => tone(f, .45, 1.8, .12, 'triangle')); }
$('pull').onclick = pull; $('again').onclick = pull; $('x').onclick = closeWheel;
$('take').onclick = () => { const k = prize; if (k === 1) { visitor.robe = GOLD; dress(); } closeWheel(); if (k === 0 || k === 4) { mode = 'page'; openBasket(); } else if (k === 2) mail('cream'); else if (k === 3) mail('test'); };
$('go').onclick = () => { audio(); $('go').blur(); near?.go(); };

function crewStep(t) {
  if (run < 0) return;
  let left = 0; const D = calm ? .01 : 2.7;
  crew.forEach((c, i) => { const {legs, arms} = c.userData, a = home[i], b = spots[i], dl = i * .07; let k, dir = 1; if (back < 0) k = clamp((t - run - dl) / D, 0, 1); else { k = 1 - clamp((t - back - dl) / D, 0, 1); dir = -1; }
    const moving = k > 0 && k < 1, mid = new T.Vector3(11, .05, -1), u = 1 - k; const pos = q => new T.Vector3().addScaledVector(a, (1 - q) ** 2).addScaledVector(mid, 2 * q * (1 - q)).addScaledVector(b, q * q);
    const p = pos(k); if (moving) { const n = pos(clamp(k + .02 * dir, 0, 1)); c.rotation.y = Math.atan2(n.x - p.x, n.z - p.z); const s = Math.sin(t * 19 + i); legs[0].rotation.x = s * .95; legs[1].rotation.x = -s * .95; arms[0].rotation.set(-s * .7, 0, 0); arms[1].rotation.set(s * .7, 0, 0); p.y += Math.abs(Math.cos(t * 19 + i)) * .16; left++; }
    else if (k === 1) { const f = W.WHEEL[2] + (b.x > W.WHEEL[0] ? -.45 : .45); c.rotation.y = f; const s = Math.abs(Math.sin(t * 9 + i * .55)); arms[0].rotation.set(-.25, -s * .75, 0); arms[1].rotation.set(-.25, s * .75, 0); const h = calm ? 0 : Math.max(0, Math.sin(t * 7.5 + i * .8)); p.y += h * .28; legs[0].rotation.x = legs[1].rotation.x = 0; if (back < 0) left++; }
    c.position.copy(p); });
  if (back >= 0 && !left && t - back > D + 1) { run = back = -1; setCrew(false); }
}

const look = new T.Vector3(0, 0, 11), cp = new T.Vector3(0, 40, 40), tl = new T.Vector3(), tp = new T.Vector3(); let snap = true, T0 = 0, shadowTick = 0;
function tick(dt) {
  music(dt);
  T0 += dt; fall.userData.tx.offset.y += dt * .55;
  yoga.userData.people.forEach((p, i) => p.rotation.z = Math.sin(T0 * 1.1 + i * .3) * .02); yoga.userData.teacher.rotation.z = Math.sin(T0 * 1.1) * .02;
  if (mode === 'walk') {
    let x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), z = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), L = Math.hypot(x, z);
    if (!L && goal) { x = goal.x - me.position.x; z = goal.z - me.position.z; L = Math.hypot(x, z); if (L < .15) { goal = null; L = 0; } }
    if (L) { const s = Math.min(6.2 * dt, goal ? L : 9), ox = me.position.x, oz = me.position.z; let nx = ox + x / L * s, nz = oz + z / L * s;
      for (const [a, b, q] of solid) { const dx = nx - a, dz = nz - b, d = Math.hypot(dx, dz); if (d < q && d > 0) { nx = a + dx / d * q; nz = b + dz / d * q; } }
      const e = Math.hypot(nx / 27.2, nz / 23.4); if (e > 1) { nx /= e; nz /= e; }
      if (goal && Math.hypot(nx - ox, nz - oz) < s * .2) goal = null;
      me.position.x = nx; me.position.z = nz; const A = Math.atan2(x, z); let d = (A - me.rotation.y + PI * 3) % (2 * PI) - PI; if (d < -PI) d += 2 * PI; me.rotation.y += d * Math.min(1, dt * 12); step += dt * 11; stride(Math.sin(step)); me.position.y = .08 + Math.abs(Math.cos(step)) * .06; walked += dt; if (walked > 1.2) $('hint').hidden = true; }
    else { stride(0); me.position.y = .08; }
    let best = null, bd = 9; for (const q of SPOTS) { const d = Math.hypot(me.position.x - q.door.x, me.position.z - q.door.z); if (d < q.d && d < bd) { best = q; bd = d; } } if (overview) best = null;
    if (best !== near) { near = best; $('near').hidden = !near; if (near) { $('hint').hidden = true; $('nt').textContent = near.n; $('np').textContent = near.line; $('go').textContent = near.cta; $('near').style.setProperty('--dp', near.dp); } }
    const tall = Math.max(1, 1.25 / cam.aspect); tl.set(me.position.x * .9, .6, me.position.z - 1.5); tp.set(me.position.x * .9, 19 * tall, me.position.z + 21 * tall);
    if (overview) { const t = Math.max(1, 1.5 / cam.aspect), tall = cam.aspect < 1; tl.set(0, 0, 1); tp.set(0, (tall ? 72 : 50) * t, (tall ? 26 : 58) * t); }
  } else if (mode === 'intro') {
    const w = cam.aspect > 1; tl.set(me.position.x + (w ? 1.55 * Math.min(1.5, cam.aspect / 1.4) : 0), w ? 1.5 : -.35, me.position.z); tp.set(tl.x + Math.sin(T0 * .25) * .35, w ? 3.4 : 2.2, me.position.z + (w ? 9.5 : 12.6)); me.rotation.y = .25 + Math.sin(T0 * .8) * .18;
  } else if (mode === 'wheel') {
    const tall = Math.max(1, .86 / cam.aspect), up = phase === 'won' ? 1 : 0; tl.copy(loc(.25 + up * .35, 2.45 - up * 1.35 * Math.sqrt(tall), 0)); tp.copy(loc(.25 + Math.sin(T0 * .3) * .3, 4.6, (up ? 16 : phase === 'spin' ? 13.2 : 14.6) * tall));
  }
  if (snap) { look.copy(tl); cp.copy(tp); snap = false; } const K = 4.2; for (const a of ['x', 'y', 'z']) { look[a] = ease(look[a], tl[a], K, dt); cp[a] = ease(cp[a], tp[a], K, dt); } cam.position.copy(cp); cam.lookAt(look);
  // wheel
  clock += dt;
  if (pullT >= 0) { pullT += dt; const k = pullT < .35 ? pullT / .35 : Math.max(0, 1 - (pullT - .35) / .7); arm.rotation.x = k * 1.25; me.rotation.z = -k * .12; if (pullT > 1.1) { pullT = -1; me.rotation.z = 0; } }
  if (phase === 'spin') { const k = clamp((clock - .3) / spinT, 0, 1), e = 1 - (1 - k) ** 3.6; disc.rotation.z = from + (to - from) * e; const n = Math.floor(-disc.rotation.z / (PI / 5)); if (n !== last) { last = n; ptr.rotation.z = -.35; tone(1150, 0, .05, .11, 'triangle'); }
    if (run < 0 && clock > spinT - 2.2) { run = clock; setCrew(true); } if (k === 1) win(); }
  ptr.rotation.z = ease(ptr.rotation.z, 0, 14, dt);
  const fast = phase === 'spin' ? 12 : phase === 'won' ? 7 : 1.6; bulbs.forEach((b, i) => b.material = (i + Math.floor(T0 * fast)) % 2 ? lit : dim);
  crewStep(clock);
  if (run >= 0 && back < 0 && phase === 'won' && clock - last10 > .07) { last10 = clock; if (won < 7) clap(); }
  if (won >= 0) { won += dt; const k = Math.min(1, won / .7), b = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; holder.scale.setScalar(Math.max(.001, b)); holder.rotation.y = calm ? 0 : Math.sin(won * 1.6) * .5 + (1 - k) * 6; holder.position.y = 3 + Math.sin(won * 2) * .08; rays.rotation.z += dt * .35; rays.scale.setScalar(Math.min(1, won * 2.5)); me.rotation.y = ease(me.rotation.y, W.WHEEL[2] - .25 + 2 * PI, 6, dt); me.position.y = .08 + (calm ? 0 : Math.abs(Math.sin(won * 6)) * .4 * Math.max(0, 1 - won / 6)); if (won > 8 && back < 0 && run >= 0) back = clock; }
  if (conf.visible) { let alive = 0; bits.forEach((b, i) => { b.v.y -= 7.5 * dt; b.v.multiplyScalar(1 - .9 * dt); if (b.v.y < -1.6) b.v.y = -1.6; b.p.addScaledVector(b.v, dt); b.a += b.s * dt; if (b.p.y > 0) alive++; dummy.position.copy(b.p); dummy.position.x += Math.sin(b.a * .7) * .15; dummy.rotation.set(b.a, b.a * .7, i); dummy.updateMatrix(); conf.setMatrixAt(i, dummy.matrix); }); conf.instanceMatrix.needsUpdate = true; if (!alive) conf.visible = false; }
  const wide = overview ? 40 : 24, sh = sun.shadow.camera; if (sh.right !== wide) { Object.assign(sh, {left: -wide, right: wide, top: wide, bottom: -wide}); sh.updateProjectionMatrix(); }
  const c = mode === 'wheel' ? loc(0, 0, 0) : overview ? loc(0, 0, 0).set(0, 0, 0) : me.position; sun.target.position.set(Math.round(c.x), 0, Math.round(c.z) - 3); sun.position.copy(sun.target.position).addScaledVector(sunDir, 55);
}
function draw() { r.render(sc, cam); if (mode === 'walk') { SPOTS.forEach(q => { put(q.e, q.top); if (near === q) q.e.style.visibility = 'hidden'; }); put($('me'), v2.copy(me.position).setY(2.95)); } }
const v2 = new T.Vector3();
const size = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
let id, live = true, pt = performance.now();
const loop = t => { if (!live) return; const dt = Math.min(.05, (t - pt) / 1000); pt = t; if (mode === 'page') music(dt); else { tick(dt); draw(); } id = requestAnimationFrame(loop); };
const coarse = matchMedia('(pointer:coarse)').matches;

// ---------- arrival
const drawRobes = () => { const all = store.get('prizes', []).some(p => p.t === PRIZE[1].t) ? [...ROBES, GOLD] : ROBES; $('robes').replaceChildren(...all.map(c => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', c === GOLD ? 'Gold robe' : ['Blush', 'Sage', 'Linen', 'Blue', 'Yellow', 'Clay'][ROBES.indexOf(c)] + ' robe'); b.setAttribute('aria-pressed', c === visitor.robe); b.onclick = () => { visitor.robe = c; dress(); drawRobes(); }; return b; })); };
const drawMan = () => document.querySelectorAll('[data-man]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.man === !!visitor.man));
document.querySelectorAll('[data-man]').forEach(b => b.onclick = () => { visitor.man = !!+b.dataset.man; dress(); drawMan(); });
export function ready(direct) {
  drawRobes(); drawMan(); $('nick').value = visitor.name; $('start').disabled = false; $('start').textContent = direct ? `Go to ${direct}` : 'Start walking';
  $('join').onsubmit = e => { e.preventDefault(); visitor.name = $('nick').value.trim(); store.set('visitor', visitor); $('me').textContent = visitor.name || 'You'; audio(); startMusic(); $('intro').remove(); $('hud').hidden = $('me').hidden = $('pins').hidden = false; mode = 'walk'; me.rotation.y = PI; document.activeElement?.blur?.();
    $('hint').textContent = coarse ? 'Tap where you want to go.' : 'Walk with the arrow keys, or click where you want to go.'; $('hint').hidden = false; if (direct) { const s = SPOTS.find(q => q.n === direct); me.position.copy(s.door); enter(direct); } };
  tick(.016); draw(); id = requestAnimationFrame(loop);
  if (location.hash === '#test') window.KW = {step(s, n = 1) { for (let i = 0; i < n; i++) tick(s); if (mode !== 'page') draw(); }, stop() { live = false; cancelAnimationFrame(id); }, force(n) { force = n; }, warp(n) { me.position.copy(SPOTS.find(q => q.n === n).door); }, get at() { return {mode, phase, near: near?.n, x: me.position.x, z: me.position.z, prize, music: deck.map(d => !d.paused)}; }};
}
