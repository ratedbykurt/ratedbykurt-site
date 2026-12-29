import {town as townRequest} from './town-api.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as W from './world.js';
import {$, store, hooks, openShop, openBasket, addPrize, mail, shelf, closeCast, closeDialog, askWord, knows, openVote} from './shops.js';
import {makeSky} from './sky.js';
import {makeLook} from './fx.js';
import {makeTree} from './wish.js';
import {makePair, invited} from './pair.js';
import {CONFIG, SHOPS} from './data.js';
import * as A from './agency.js';
import * as Z from './suite.js';
import {spot} from './sleep.js';
import * as V from './recovery.js';
import * as M from './massage.js';
import * as H from './sauna.js';
import * as B from './library.js';
import * as N from './thanks.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const {G, at} = W, PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// ---------- start
await Promise.all(['600 40px "Playfair Display"', '600 40px Montserrat'].map(f => document.fonts.load(f, document.documentElement.lang === 'tr' ? 'aığşİ' : undefined).catch(() => {})));
W.detail(.5);
const r = new T.WebGLRenderer({antialias: true}); r.setPixelRatio(Math.min(devicePixelRatio, matchMedia("(pointer:coarse)").matches ? 1.5 : 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
document.body.prepend(r.domElement);
const sc = new T.Scene(); sc.background = new T.Color('#DDE6DF');
const cam = new T.PerspectiveCamera(30, 1, 1, 900);
const sun = new T.DirectionalLight('#FFEBD2', 2.35), sunDir = new T.Vector3(-.5, 1, .8).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .05; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, {left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120});
const hemi = new T.HemisphereLight('#EEF1FB', '#CDBFA8', 1.75); sc.add(sun, sun.target, hemi);

// ---------- everything that never moves becomes a few big meshes
function bake(root, into) {
  const bins = new Map(), gone = []; root.updateMatrixWorld(true);
  const walk = o => { if (o.userData.dyn) return; if (o.isMesh) {
      const c = new T.Vector3().setFromMatrixPosition(o.matrixWorld), k = [o.material.uuid, o.castShadow, Math.round(c.x / 16), Math.round(c.z / 16)].join();
      const g = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, o.geometry.attributes[a].clone());
      const n = g.attributes.position.count; g.setIndex(o.geometry.index ? o.geometry.index.clone() : [...Array(n).keys()]);
      g.applyMatrix4(o.matrixWorld); if (!bins.has(k)) bins.set(k, {m: o.material, s: o.castShadow, g: []}); bins.get(k).g.push(g); gone.push(o); }
    o.children.forEach(walk); };
  walk(root); gone.forEach(o => o.parent.remove(o));
  for (const b of bins.values()) { const m = new T.Mesh(mergeGeometries(b.g), b.m); m.castShadow = b.s; m.receiveShadow = true; into.add(m); }
}
const town = W.town(), {wheel, yoga, fall, couple, tree, secret} = town.userData;
const chimney = town.getObjectByName('puffs'); chimney.updateWorldMatrix(true, false); const puff = new T.Vector3().setFromMatrixPosition(chimney.matrixWorld); chimney.removeFromParent();
sc.add(town); bake(town, sc); const holds = new T.Group(); bake(N.board(W), holds); const names = [...holds.children]; sc.add(...names); // the names board, hidden on the first screen
const look3 = makeLook({r, sc, sun, hemi, sunDir, calm, low: matchMedia('(pointer:coarse)').matches}); look3.ground(sc.children.filter(o => o.isMesh));
const {disc, arm, bulbs, ptr} = wheel.userData, lit = new T.MeshBasicMaterial({color: '#FFF6D8'}), dim = new T.MeshBasicMaterial({color: '#D9A94E'});
bulbs.forEach((b, i) => b.material = i % 2 ? lit : dim);

// ---------- the visitor's own time of day, see sky.js
const turn = ([x, z, q], a, b) => [x + a * Math.cos(q) + b * Math.sin(q), z - a * Math.sin(q) + b * Math.cos(q)];
const LAMPS = [.35, 1.2, 1.95, 2.8, -.45, -1.05, -2.05, -2.7].map(a => [Math.cos(a) * 5.25, 1.75, Math.sin(a) * 5.25, 1.15]), WOOD = [[-1.6, 16.2], [1.6, 16.2], [-1.6, 11.6], [1.6, 11.6], [-1.6, 7.6], [1.6, 7.6]].map(([x, z]) => [x, .95, z, .95]);
look3.beams([...LAMPS, ...WOOD]); look3.steam([[puff.x, puff.y - .15, puff.z, .1, 2.6, .85, calm ? 7 : 14, .75], [W.FALL[0], .25, W.FALL[1] + 1.6, 1.5, 1.1, 1.3, calm ? 6 : 12, .4]]);
const sky = makeSky({sc, sun, hemi, sunDir, look: look3, mats: W.mats, calm, spots: [...[.35, 1.2, 1.95, 2.8, -.45, -1.05, -2.05, -2.7].map(a => [Math.cos(a) * 5.25, Math.sin(a) * 5.25, 2.5]), ...[[-1.6, 16.2], [1.6, 16.2], [-1.6, 11.6], [1.6, 11.6], [-1.6, 7.6], [1.6, 7.6]].map(p => [...p, 2.3]), ...Object.values(W.PLACES).map(p => [...turn(p, .3, 3.1), 2.9]), [...turn(W.DOOR, 1.4, 1.4), 2.4], [W.WHEEL[0], W.WHEEL[1] + 1.4, 3.4]]});
let pair = null, wish = null;

// ---------- people
const visitor = store.get('visitor', {name: '', man: false, robe: '#F4CFDC'}), ROBES = ['#F4CFDC', '#8A9578', '#EFE6DA', '#A9B2CF', '#F1D68F', '#D99A7C'], GOLD = '#E8B93A';
let me, rm = null;
const dress = () => { const p = me ? [me.position.clone(), me.rotation.y] : [new T.Vector3(0, .08, 9.6), .25]; const home = me?.parent || sc; if (me) home.remove(me); me = W.person(visitor.robe, visitor.man ? {man: 1, hair: '#33261f'} : {}); me.userData.full = me.scale.clone().multiplyScalar(1.3); me.scale.copy(me.userData.full); if (rm) me.scale.divideScalar(1.3); me.position.copy(p[0]); me.rotation.y = p[1]; home.add(me); store.set('visitor', visitor); pair?.hello(); };
dress();
const stride = (s, f = me) => { const c = f.children; c[0].position.z = s * .1; c[1].position.z = -s * .1; c[2].position.z = .05 + s * .18; c[3].position.z = .05 - s * .18; c[6].position.z = -s * .1; c[8].position.z = -s * .16; c[7].position.z = s * .1; c[9].position.z = s * .16; };
function yogi([top, o]) {           // same people as on the mats, with joints
  const sk = o.skin || '#D9A886', pt = '#FFFDF9', src = W.figure('tree', top, o), head = src.children.at(-1), g = G(W.limb([0, .95, 0], [0, 1.32, 0], .19, top)), legs = [], arms = [];
  head.position.set(0, 1.76, .03); g.add(head);
  for (const q of [-1, 1]) { const l = at(G(W.limb([0, 0, 0], [0, -.72, 0], .11, pt), at(W.sph(.095, sk, 1, .7, 1.5), 0, -.8, .05)), q * .12, .86, 0); legs.push(l);
    const a = at(G(W.limb([0, 0, 0], [q * .13, -.26, .16], .07, sk), W.limb([q * .13, -.26, .16], [-q * .13, -.04, .5], .065, sk), at(W.sph(.085, sk), -q * .14, -.02, .54)), q * .21, 1.38, 0); arms.push(a); g.add(l, a); }
  g.userData = {legs, arms}; g.scale.setScalar(1.15); g.visible = false; sc.add(g); return g; }
const others = (_, i) => i !== W.FREE, crew = W.LOOK.filter(others).map(yogi), home = W.CLASS.filter(others).map(([x, z]) => new T.Vector3(x, .12, z));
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
const FADE = 6, VOL = .55, deck = [0, 1].map(() => { const a = new Audio(); a.preload = 'none'; a.src = 'quiet-tide.mp3'; return a; }); let on = 0, playing = false, quiet = false;
const swap = () => { on = 1 - on; deck[on].currentTime = 0; deck[on].play().catch(() => {}); };
const startMusic = () => { if (playing) return; playing = true; deck[on].volume = 0; deck[on].play().catch(() => { playing = false; }); };
deck.forEach((a, i) => a.addEventListener('ended', () => { if (i === on) swap(); }));
hooks.quiet = q => { if (q === quiet) return; quiet = q; if (!playing) return; if (q) deck.forEach(d => d.pause()); else deck[on].play().catch(() => {}); };
function music(dt) { if (!playing || quiet) return; const a = deck[on], b = deck[1 - on]; if (a.duration && a.duration - a.currentTime < FADE) swap(); deck.forEach((d, i) => { d.muted = muted; const t = i === on ? VOL * (phase === 'won' && won >= 0 && won < 3 ? .5 : 1) : 0; d.volume = clamp(d.volume + Math.sign(t - d.volume) * Math.min(Math.abs(t - d.volume), dt * VOL / (i === on && !b.paused ? FADE : 2.5)), 0, 1); }); if (!b.paused && b.volume < .005) b.pause(); }
hooks.music = () => { audio(); if (!playing) startMusic(); else muted = !muted; deck.forEach(d => d.muted = muted); document.querySelectorAll('[data-music]').forEach(b => b.textContent = muted ? 'Music off' : 'Music on'); document.activeElement?.blur?.(); };

// ---------- walking
const keys = {}, KEY = {ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r'};
const xr = {on: false};   // true while a headset is on, see vr.js
let goal = null, near = null, mode = 'intro', step = 0, walked = 0, overview = false;
addEventListener('keydown', e => {
  if (!$('page').hidden || !$('veil').hidden || mode === 'intro') return;
  if (KEY[e.code] && mode === 'walk' && e.target.tagName !== 'INPUT') { keys[KEY[e.code]] = 1; goal = null; if (overview) setMap(false); e.preventDefault(); }
  if ((e.code === 'Space' || e.code === 'Enter') && near && mode === 'walk' && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); $('go').click(); }
  if (mode === 'stones' && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); letGo(); }
  if (e.code === 'Escape') { if (mode === 'wheel') closeWheel(); else if (mode === 'stones') endStones(); else if (mode === 'yoga') endYoga(); else if (mode === 'plunge') endDip(); else if (mode === 'bench') endWarm(); else if (mode === 'chat') endChat(); else if (mode === 'wish') wish.stop(); else if (rm) backToShop(); else if (overview) setMap(false); }
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
// a joystick for the thumb, on touch screens only; tapping the ground still works
const joy = {x: 0, z: 0, k: 0, id: null}, pad = $('joy') || Object.assign(document.createElement('div'), {id: 'joy', hidden: true, innerHTML: '<i></i>'}), knob = pad.firstElementChild; let touch = matchMedia('(pointer:coarse)').matches;
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch = true; }, true);
const joyOff = () => { joy.x = joy.z = joy.k = 0; joy.id = null; knob.style.transform = ''; pad.classList.remove('on'); };
const joyAt = e => { const b = pad.getBoundingClientRect(), R = b.width * .34; let x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px,${y}px)`; const k = Math.min(1, l / R); joy.k = k < .18 ? 0 : Math.max(.35, k); joy.x = l ? x / Math.hypot(x, y) : 0; joy.z = l ? y / Math.hypot(x, y) : 0; };
pad.addEventListener('touchstart', e => e.preventDefault(), {passive: false}); // no scroll or tap gestures from the stick
pad.addEventListener('pointerdown', e => { if (joy.id !== null || mode !== 'walk') return; e.preventDefault(); joy.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { } pad.classList.add('on'); goal = null; joyAt(e); });
pad.addEventListener('pointermove', e => { e.stopPropagation(); if (e.pointerId === joy.id) joyAt(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { e.stopPropagation(); if (e.pointerId === joy.id) joyOff(); });
addEventListener('blur', joyOff);
const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0); let down = false;
const aim = e => { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const p = new T.Vector3(); if (ray.ray.intersectPlane(ground, p)) goal = p; };
r.domElement.style.touchAction = 'none';
r.domElement.addEventListener('pointerdown', e => { if (e.button === 0 && mode === 'walk' && !overview) { down = true; aim(e); } }); addEventListener('pointermove', e => down && mode === 'walk' && aim(e)); addEventListener('pointerup', () => down = false); addEventListener('pointercancel', () => down = false);
// solids: [x, z, radius] or [x, z, half width, half depth]
const solid = [...Object.values(W.PLACES).map(([x, z]) => [x, z, 3.1]), [W.WHEEL[0], W.WHEEL[1], 2.1], ...[-1.2, 0, 1.2].map(a => [...turn(N.SPOT, a, 0), .95]), [W.PLOT[0], W.PLOT[1], 4.3], [0, 0, 3], [0, -19.5, 5.2], [-4, -18.6, 2.6], [4, -18.6, 2.6], [21.2, -12.6, 2.4], [-21, -12.6, 3], [8.1, -13.05, 1.25], ...home.map(h => [h.x, h.z, .7]), [0, -14.4, .9], [W.DOOR[0], W.DOOR[1], 1.9], [-1.75, 20.4, .6], [1.75, 20.4, .6], ...W.TALK.map(([x, z]) => [x, z, .95])];
const push = (list, x, z) => { for (const [a, b, q, h] of list) { const dx = x - a, dz = z - b; if (h) { const ox = q - Math.abs(dx), oz = h - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x = a + Math.sign(dx || 1) * q; else z = b + Math.sign(dz || 1) * h; } } else { const d = Math.hypot(dx, dz); if (d < q && d > 0) { x = a + dx / d * q; z = b + dz / d * q; } } } return [x, z]; };
// the planted beds between the paths: slide along their edge
const offBeds = (x, z) => { const r = Math.hypot(x, z); let a = Math.atan2(z, x); for (const [a1, a2, r1, r2] of W.BEDS) { let t = a; while (t < a1 - .2) t += 2 * PI; while (t > a2 + .2) t -= 2 * PI; if (r <= r1 - .3 || r >= r2 + .3 || t <= a1 || t >= a2) continue; const e = Math.asin(1.1 / r), l = (t - a1 - e) * r, m = (a2 - e - t) * r; if (l <= 0 || m <= 0) continue; const i = r - r1 + .3, o = r2 + .3 - r, k = Math.min(l, m, i, o); let R = r; if (k === i) R = r1 - .3; else if (k === o) R = r2 + .3; else t = k === l ? a1 + e : a2 - e; return [Math.cos(t) * R, Math.sin(t) * R]; } return [x, z]; };
const spun = () => store.get('spin1', false), MAT = W.CLASS[W.FREE], mid = new T.Vector3((W.TALK[0][0] + W.TALK[1][0]) / 2, 0, (W.TALK[0][1] + W.TALK[1][1]) / 2);
// at a door the camera comes down in front of the building
const TURN = {Massage: .12}; // from the side there, a crane stands in the way
const front = (x, z, q, wide = 6.6, y = 2.5, turn = .8) => (a, b) => { const tall = cam.aspect < 1, w = q * turn, d = Math.max(17, wide / (.536 * cam.aspect)); a.set(x + Math.sin(q) * 1.2, y - (tall ? d * .055 : 1.15), z + Math.cos(q) * 1.2); b.set(a.x + Math.sin(w) * d * .86, a.y + d * .5, a.z + Math.cos(w) * d * .86); };
const SPOTS = [...Object.entries(W.PLACES).map(([n, [x, z, q]]) => ({n, top: new T.Vector3(x, 6.6, z), low: n === 'Travel Agency' && new T.Vector3(x, 3.6, z), door: new T.Vector3(x + Math.sin(q) * 4.1, .08, z + Math.cos(q) * 4.1), d: 2.3, cam: front(x, z, q, 6.6, 2.5, TURN[n]), line: SHOPS[n].door, cta: 'Go inside', dp: SHOPS[n].dp, go: () => stepIn(n)})),
  {n: 'Lucky Lotus', g: 1, cam: front(W.WHEEL[0], W.WHEEL[1], W.WHEEL[2], 7.4, 2.8), top: loc(0, 5.6, 0), door: loc(.6, .08, 3.4), d: 2.6, get line() { return spun() ? 'You already had your spin. Your prize is safe.' : 'One free spin. Everyone wins something.'; }, get cta() { return spun() ? 'See my prize' : 'Try my luck'; }, go: () => { if (spun()) { mode = 'page'; near = null; $('near').hidden = true; openBasket(); } else openWheel(); }},
  {n: N.NAME, g: 1, cam: front(N.SPOT[0], N.SPOT[1], N.SPOT[2], 5.2, 2.2), top: new T.Vector3(N.SPOT[0], 4, N.SPOT[1]), low: new T.Vector3(N.SPOT[0] + 3.2, 0, N.SPOT[1] + 8.6), door: (([x, z]) => new T.Vector3(x, .08, z))(turn(N.SPOT, -.2, 2.1)), d: 1.9, line: 'See who won and who helps.', cta: 'See the names', dp: '#3F5B45', go: () => { mode = 'page'; near = null; $('near').hidden = $('hint').hidden = true; N.openThanks(); }},
  {n: 'Be a partner shop', g: 1, cam: front(W.PLOT[0], W.PLOT[1], W.PLOT[2], 8.6), top: new T.Vector3(W.PLOT[0], 5.6, W.PLOT[1]), door: new T.Vector3(W.PLOT[0] + 1.1, .08, W.PLOT[1] + 4.7), d: 1.9, line: 'This spot is open for one brand.', cta: 'See this spot', go: () => mail('partner')},
  {n: 'Free mat', g: 1, top: new T.Vector3(MAT[0], 1.5, MAT[1]), door: new T.Vector3(MAT[0], .08, MAT[1] + 1.7), c: new T.Vector3(MAT[0], 0, MAT[1]), d: 2.3, line: 'One mat is still free. Join the class.', cta: 'Do yoga', go: () => startYoga()},
  {n: 'Say hello', g: 1, top: mid.clone().setY(3.6), low: mid.clone().setZ(mid.z + 5).setY(0), door: new T.Vector3(-18.7, .08, 12.3), c: mid, d: 3.6, line: 'Two guests are talking about their massage.', cta: 'Join them', go: () => startChat()},
  {n: 'Wish tree', g: 1, auto: 1, top: new T.Vector3(0, 5.2, 2.6), door: new T.Vector3(-.2, .08, 4.3), c: new T.Vector3(0, 0, 4.1), d: 1.75, get line() { return wish.mine.length ? 'Your wishes hang up there.' : 'Every paper is for a wish. Hang yours.'; }, get cta() { return wish.mine.length ? 'Write another wish' : 'Write a wish'; }, go: () => { wrote = true; wish.start(); }},
  {n: 'Secret door', g: 1, cam: (a, b, t) => { a.set(W.DOOR[0] - 1, 1.2, W.DOOR[1] + .2); const k = Math.sqrt(t) * 1.02; b.set(W.DOOR[0] - 9 * k, 12.5 * k, W.DOOR[1] + 8.5 * k); }, top: new T.Vector3(W.DOOR[0], 4.6, W.DOOR[1]), door: (([x, z]) => new T.Vector3(x, .08, z))(turn(W.DOOR, 0, 2.7)), d: 2.3, get line() { return knows() ? 'You know the word. Come in.' : 'Locked. I say the word in my newest TikTok and Instagram Reel.'; }, get cta() { return knows() ? 'Go inside' : 'Say the word'; }, dp: '#6B4A63', go: () => knows() ? openDoor() : askWord(openDoor)}];
let wrote = false, dwell = 0, doorT = -1;
const leaf = secret.userData.leaf, openDoor = () => { still('door'); me.rotation.y = W.DOOR[2] + PI; doorT = 0; hooks.tell?.({t: 'door'}); [392, 494, 587, 784].forEach((f, i) => tone(f, i * .13, .9, .12)); };
// "Go inside": the door swings open, you walk in, then the shop page opens
const leaves = {}; town.traverse(o => { if (o.name === 'leaf') { const p = o.getWorldPosition(new T.Vector3()); leaves[Object.entries(W.PLACES).reduce((a, b) => Math.hypot(p.x - a[1][0], p.z - a[1][1]) < Math.hypot(p.x - b[1][0], p.z - b[1][1]) ? a : b)[0]] = o; } });
let inT = -1, inTo = null, inFrom = null;
// the season's decorations, see christmas.js; switched on and off in data.js
let season = null; { const S = CONFIG.season, q = new URLSearchParams(location.search).get('season'); if (S && q !== '0' && (q === '1' || new Date() < new Date(S.until + 'T23:59:59'))) await import('./' + S.file).then(m => season = m.deck({sc, solid, leaves, couple, calm})).catch(e => console.warn('no decorations:', e.message)); }
const stepIn = n => { if (calm || !leaves[n]) return enter(n); still('step'); inT = 0; inTo = n; inFrom = me.position.clone(); tone(392, 0, .5, .1); tone(523, .14, .6, .1); };
const stepOut = () => { const s = SPOTS.find(q => q.n === inTo); inT = -1; inTo = null; me.position.copy(s.door); me.rotation.y = W.PLACES[s.n][2]; me.scale.copy(me.userData.full); me.visible = true; stride(0); free(); return s.n; };
const inD = new T.Vector3();
function stepping(dt) { const n = inTo, [x, z, q] = W.PLACES[n], tall = cam.aspect < 1; inT += dt; leaves[n].parent.getWorldPosition(inD); const X = inD.x, Z = inD.z, ox = X + Math.sin(q) * 1.5, oz = Z + Math.cos(q) * 1.5;
  const k = clamp((inT - .1) / .65, 0, 1), m = clamp((inT - .75) / .7, 0, 1), px = me.position.x, pz = me.position.z;
  me.position.set(inFrom.x + (ox - inFrom.x) * k + (X - Math.sin(q) * 1.1 - ox) * m, .08 + m * (inD.y - .08), inFrom.z + (oz - inFrom.z) * k + (Z - Math.cos(q) * 1.1 - oz) * m); me.scale.copy(me.userData.full).multiplyScalar(1 - .3 * Math.max(k * .4, m));
  const dx = me.position.x - px, dz = me.position.z - pz; if (Math.hypot(dx, dz) > .004) { const e = (Math.atan2(dx, dz) - me.rotation.y + PI * 5) % (2 * PI) - PI; me.rotation.y += e * Math.min(1, dt * 12); stride(Math.sin(inT * 12)); }
  const d = tall ? 10.5 : 8.8, w = q * (TURN[n] ?? .9); tl.set(X, inD.y + (tall ? .6 : 1.05), Z); tp.set(X + Math.sin(w) * d * .87, tl.y + d * .5, Z + Math.cos(w) * d * .87);
  me.visible = m < .95; if (inT > 1.55) enter(stepOut()); }
SPOTS.forEach(s => { const e = s.e = document.createElement('button'); e.textContent = s.n; e.tabIndex = -1; if (s.g) e.className = 'g'; e.onclick = () => { me.position.copy(s.door); setMap(false); }; $('pins').append(e); });
// first look: the whole town from above, then down to your figure
let fly = -1; const HOLD = 1.7, DROP = 2.8;
const endFly = () => { if (mode !== 'fly') return; mode = 'walk'; fly = -1; $('me').hidden = false; $('hint').textContent = coarse ? 'Use the joystick, or tap where you want to go.' : 'Walk with the arrow keys, or click where you want to go.'; $('hint').hidden = false; walked = 0; };
const startFly = () => { if (calm) { mode = 'fly'; return endFly(); } mode = 'fly'; fly = 0; $('me').hidden = true; $('hint').textContent = `${season?.hello || sky.hello}${visitor.name ? ', ' + visitor.name : ''}. Welcome to Kurt’s World`; $('hint').hidden = false; };
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { if (mode === 'fly' && fly > .4) fly = Math.max(fly, HOLD + DROP * .75); });
const fromTop = (a, b) => { const t = Math.max(1, 1.5 / cam.aspect), tall = cam.aspect < 1; a.set(0, 0, 1); b.set(0, (tall ? 72 : 50) * t, (tall ? 26 : 58) * t); };
const setMap = on => { endFly(); overview = on; goal = null; $('map').setAttribute('aria-pressed', on); $('map').textContent = on ? 'Close map' : 'Map'; $('pins').className = on ? 'map' : ''; $('me').hidden = on; SPOTS.forEach(s => s.e.tabIndex = on ? 0 : -1); $('hint').hidden = !on; $('hint').textContent = 'Tap a name to go there.'; $('map').blur(); };
$('map').onclick = () => { if (mode !== 'step') setMap(!overview); };
function enter(n) { mode = 'page'; if (overview) setMap(false); $('hint').hidden = true; near = null; $('near').hidden = true; tone(660, 0, .5, .12); tone(880, .12, .7, .12); openShop(n); }
hooks.page = () => { if (mode === 'step') stepOut(); if (mode === 'seat') stand(); if (mode === 'yoga') endYoga(); if (mode === 'chat') endChat(); if (mode === 'wish') wish.stop(); outRoom(); if (mode === 'walk' || mode === 'desk') mode = 'page'; };
hooks.leave = () => { outRoom(); if (doorT >= 0) { doorT = -1; free(); me.visible = true; me.position.copy(SPOTS.at(-1).door); me.rotation.y = W.DOOR[2]; return; } if (mode === 'page' || mode === 'desk') { mode = 'walk'; near = null; } for (const k in keys) keys[k] = 0; joyOff(); };
hooks.count = n => { try { window.goatcounter?.count?.({path: '/world/' + n.toLowerCase().replace(/ /g, '-'), title: n}); } catch { } };
const v = new T.Vector3(), put = (e, p) => { v.copy(p).project(cam); const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; e.style.visibility = on ? '' : 'hidden'; let X = (v.x + 1) / 2 * innerWidth; if (e.classList.contains('bubble')) { const w = e.offsetWidth / 2 + 8; X = clamp(X, w, innerWidth - w); } if (on) e.style.transform = `translate(${X}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)`; };

// ---------- inside a room: same figure, own scene
const ROOM = {
  Sleep: {make: 'Sleep suite', bg: '#262D52', at: [1.5, 2.1], sun: ['#A9B8F2', .8], sky: ['#98A4E2', '#322D50', 1.35], hint: 'Walk around the room and get close to things.',
    solid: [[.15, -1.3, 1.72, 1.95], [.15, 1.0, 1.15, .5], [-2.0, -2.4, .75], [2.2, -2.4, .62], [-2.7, 1.55, .85], [...Z.SPEAKER, .42], [3.25, 1.55, .5], [3.05, -2.6, .95, .5]],
    spots: [[...Z.SPEAKER, 1.35, 'speaker'], [.35, 1.7, .95, 'cat'], [-3.3, -.4, 1.3, 'curtain'], [-1.75, -1.6, .95, 'clock'], [2.2, -.6, .8, 'pillow'], [2.2, -1.75, .75, 'temp'], [3.25, 1.5, 1.15, 'phone']].map(([x, z, d, k]) => ({c: new T.Vector3(x, 0, z), d, get n() { return spot(k, rm?.live)[0]; }, get line() { return spot(k, rm?.live)[1]; }, get cta() { return spot(k, rm?.live)[2]; }, get go() { const f = spot(k, rm?.live)[3]; return f && (() => { f(); near = null; }); }}))},
  Recovery: {make: 'Recovery', bg: '#FBEDE2', at: [.2, .35], sun: ['#FFE9CF', 2.0], sky: ['#FFF4E6', '#C99A78', 1.7], hint: 'Walk to the red light or to the cold plunge.', solid: V.SOLID,
    spots: V.SPOTS.map(([x, z, d, k]) => { const a = i => V.about(k, rm?.live)[i]; return {c: new T.Vector3(x, 0, z), d, get n() { return a(0); }, get line() { return a(1); }, get cta() { return a(2); }, get go() { const f = a(3); return () => { if (k === 'red') tone(rm.live.on ? 220 : 330, 0, .7, .1); f(); near = null; }; }}; })},
  Sauna: {make: 'Sauna', bg: '#F5E6D5', at: [-.9, .9], sun: ['#FFDDB4', 1.75], sky: ['#FFE9CF', '#8A5F42', 1.45], hint: 'Walk to the hot stones or to the warm bench.', solid: H.SOLID,
    spots: H.SPOTS.map(([x, z, d, k]) => { const [n, line, cta, go] = H.about(k); return {c: new T.Vector3(x, 0, z), d, n, line, cta, go}; })},
  Massage: {make: 'Massage', bg: '#E9EDDD', at: [1.25, 2.2], sun: ['#FFEBD0', 2.05], sky: ['#FFF8E8', '#A8A27C', 1.75], hint: 'Walk to the oil bar or to the warm stones.', solid: M.SOLID,
    spots: M.SPOTS.map(([x, z, d, k]) => { const a = i => M.about(k, rm?.live)[i]; return {c: new T.Vector3(x, 0, z), d, get n() { return a(0); }, get line() { return a(1); }, get cta() { return a(2); }, get go() { const f = a(3); return () => { if (f() === 'oil') [[330], [294, 440], [349, 523], [392, 587], [330, 494]][rm.live.air].forEach((q, i) => tone(q, i * .12, 1.6, .1)); near = null; }; }}; })},
  Library: {make: 'Library', bg: '#F8EFD3', at: [-.75, -.6], sun: ['#FFEBD2', 2.1], sky: ['#FFF6E4', '#C9A880', 1.75], hint: 'Walk to the books or to the fire.', solid: B.SOLID,
    spots: B.SPOTS.map(([x, z, d, k]) => { const a = i => B.about(k, rm?.live)[i]; return {c: new T.Vector3(x, 0, z), d, get n() { return a(0); }, get line() { return a(1); }, get cta() { return a(2); }, go: () => { if (k === 'phones') return sit('Podcasts'); if (k === 'chair') return sit('Videos'); if (k === 'books') { tone(520, 0, .4, .08); B.choose(rm.live, me); near = null; } else { rm.live.evening = !rm.live.evening; tone(rm.live.evening ? 262 : 392, 0, .8, .1); near = null; } }}; })},
  Travel: {make: 'Travel Agency', bg: '#0F3035', at: [.55, 1.05], sun: ['#FFE7C4', 2.1], sky: ['#FFF6E6', '#B79B74', 1.75], lamp: [.4, 3.1, -1.2, '#FFCB80', 9, 8], hint: 'Walk to the globe, the window seats or the passport.',
    solid: [[0, -.78, 1.95, .95], [A.GLOBE[0], A.GLOBE[2], .85], [-3.0, 1.1, .78, 1.3], [-2.05, 1.12, .4], [3.05, 1.1, .5], [1.55, -2.35, .8, .5]],
    spots: [[-.1, .55, 1.15, 'The front desk', 'Tell us what you are in the mood for.', 'Talk to the agent', 'home'], [A.GLOBE[0] - .2, A.GLOBE[2] + 1, 1.15, 'The globe', 'Close your eyes and give it a spin.', 'Spin the globe', 'globe'], [-1.95, 1.2, 1.2, 'Window seats', 'First class. Pull the shade and see where you land.', 'Take a seat', 'seat'], [3.05, 1.2, 1.15, 'Your passport', 'Every country you look at gives you a stamp.', 'Open my passport', 'passport']].map(([x, z, d, n, line, cta, to]) => ({c: new T.Vector3(x, 0, z), d, n, line, cta, go: () => hooks.agency(to)}))}};
for (const q of Object.values(ROOM)) q.spots.forEach(p => p.dp = '#3D4234');
const YAW = Math.atan2(9.5, 17), rooms = {};
function room3d(n) { if (rooms[n]) return rooms[n]; const R = ROOM[n], s = new T.Scene(); s.background = new T.Color(R.bg); const L = new T.DirectionalLight(...R.sun); L.position.set(5, 11, 8); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.normalBias = .03; L.shadow.radius = 5; Object.assign(L.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30});
  s.add(L, new T.HemisphereLight(...R.sky)); if (R.lamp) { const [x, y, z, c, k, d] = R.lamp, p = new T.PointLight(c, k, d, 1.7); p.position.set(x, y, z); s.add(p); }
  const g = n === 'Travel' ? A.agency() : n === 'Sleep' ? Z.suite() : n === 'Recovery' ? V.recovery() : n === 'Sauna' ? H.sauna() : n === 'Massage' ? M.massage() : n === 'Library' ? B.library() : W.rooms[R.make]({empty: 1}), live = g.userData.live; s.add(g); if (n === 'Recovery') V.setLights(live, s, L, s.children[1]); if (n === 'Massage') M.setLights(live, s, L, s.children[1]); if (n === 'Library') B.setLights(live, s, L, s.children[1]); g.updateMatrixWorld(true); const phones = g.getObjectByName('phones'); bake(g, s); let agent;
  if (n === 'Travel') { agent = at(W.person('#8C2F45', {hair: '#4a3022'}), 0, .1, -1.62); agent.add(at(W.tor(.17, .045, '#D9AE62'), 0, 1.2, .03), at(W.box(.3, .1, .2, '#1D5157', .04), .02, 1.76, .06, .15)); agent.children.at(-2).rotation.x = PI / 2; s.add(agent); }
  return rooms[n] = {n, s, R, phones, agent, live}; }
let was = null, shot = 'desk', desking = false;       // where you stood in town, and what the camera looks at in the agency
function intoRoom(n) { if (rm?.n === n) return; outRoom(); was = [me.position.clone(), me.rotation.y]; rm = room3d(n); goal = near = null; for (const k in keys) keys[k] = 0; rm.s.add(me); me.scale.copy(me.userData.full).divideScalar(1.3); me.position.set(rm.R.at[0], .05, rm.R.at[1]); me.rotation.y = PI * 1.1; snap = true; $('near').hidden = true; $('pins').hidden = true; $('map').hidden = $('mylook').hidden = true; $('hud').hidden = $('out').hidden = desking; $('out').textContent = n === 'Travel' ? '← Back to the desk' : '← Back to shop'; stride(0); }
function outRoom() { if (!rm) return; if (mode === 'stones') endStones(); if (mode === 'seat') stand(); if (mode === 'plunge') endDip(); if (mode === 'bench') endWarm(); if (rm.n === 'Sleep') hooks.hush(rm.live); sc.add(me); me.scale.copy(me.userData.full); me.position.copy(was[0]); me.rotation.y = was[1]; rm = null; near = goal = null; snap = true; $('near').hidden = $('out').hidden = $('hint').hidden = true; $('pins').hidden = $('map').hidden = $('mylook').hidden = false; $('me').hidden = $('hud').hidden = false; if (mode === 'desk') mode = 'page'; }
const backToShop = () => { if (rm.n === 'Travel') return hooks.agency('home'); const n = rm.n; outRoom(); mode = 'page'; openShop(n); };
$('out').onclick = backToShop;
// back swipe on the phone, see back.js: true when there was something to step out of
hooks.back = () => {
  if (mode === 'step' || mode === 'door' || mode === 'fly' || (mode === 'wheel' && phase === 'spin')) return true;
  const end = {wheel: closeWheel, stones: endStones, yoga: endYoga, plunge: endDip, bench: endWarm, chat: endChat, seat: stand, wish: () => wish.stop()}[mode];
  if (end) end(); else if (rm) backToShop(); else if (overview) setMap(false); else if (mode === 'intro' && entered) $('join').requestSubmit(); else return false;
  return true; };
// walking in town: a drag from the left edge of the screen walks, it does not swipe the page away
r.domElement.addEventListener('touchstart', e => { if (mode === 'walk' && !rm && !overview && e.touches[0].clientX < 28 && e.cancelable) e.preventDefault(); }, {passive: false});
hooks.room = n => { if (!ROOM[n]) return false; $('page').hidden = true; $('page').innerHTML = ''; mode = 'walk'; if (rm?.n === n) outRoom(); intoRoom(n); if (rm.live) rm.live.hold = 0; rm.live?.reset?.(); walked = 0; $('hint').textContent = rm.R.hint; $('hint').hidden = false; document.activeElement?.blur?.(); return true; };
hooks.desk = (to = 'desk') => { desking = true; intoRoom('Travel'); desking = false; mode = 'desk'; shot = to; near = goal = null; for (const k of ['me', 'near', 'hint', 'hud', 'out']) $(k).hidden = true; stride(0); me.position.set(.55, .05, 1.05); me.rotation.y = PI + .25; if (to === 'globe') { me.position.set(1.05, .05, -.35); me.rotation.y = PI * .75; } else rm.live.hold = 0; return true; };
hooks.spin = (c, done) => { tone(330, 0, .5, .08); A.spin(rm.live, c, cam.aspect < 1 ? .1 : .3, calm, x => { [523, 784, 1047].forEach((f, i) => tone(f, i * .1, .7, .13)); done(x); }); };
let nod = -1; hooks.speak = () => { nod = 0; tone(740, 0, .25, .07); };

// the cold plunge: get in, watch the clock, get out
const splash = () => { if (!ac || muted) return; const n = ac.sampleRate * .9 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * (.5 - .4 * i / n); d[i] = l * Math.min(1, i / n * 7) ** 2 * Math.exp(-i / n * 5); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = .25; s.connect(g).connect(out); s.start(); };
let dipLine = '';
hooks.dip = () => { still('plunge'); $('out').hidden = true; dipLine = V.dip(rm.live, me); splash(); talk('<p><span class="cold"><b id="cs">0:00</b><i id="cl"></i></span></p><button>Get out</button>', endDip); $('cl').textContent = dipLine; };
function endDip() { if (mode !== 'plunge') return; const t = V.dry(rm.live, me); mode = 'walk'; near = null; walked = 0; talk(''); splash(); $('me').hidden = $('out').hidden = false; $('hint').textContent = t; $('hint').hidden = false; dried = 5; }
let dried = 0;
// the sauna: pour water on the stones, sit down for a round
hooks.hiss = () => { if (!ac || muted) return; const n = ac.sampleRate * 3.2 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.min(1, t * 25) * (Math.exp(-t * 1.5) * .8 + Math.exp(-t * 7) * .5) * (1 + (Math.random() < .002 ? 2 : 0)); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 4200; f.Q.value = .5; g.gain.value = .3; s.connect(f).connect(g).connect(out); s.start(); };
hooks.pour = () => { if (H.pour(rm.live) && mode === 'walk') me.rotation.y = Math.atan2(1.45 - me.position.x, .4 - me.position.z); };
let warmLine = '';
hooks.warm = () => { still('bench'); $('out').hidden = true; warmLine = H.sit(rm.live, me, visitor.robe); talk('<p><span class="cold"><b id="cs">0:00</b><i id="cl"></i></span></p><button>Pour water</button><button>Stand up</button>', (b, i) => { audio(); b.blur(); i ? endWarm() : hooks.pour(); }); $('cl').textContent = warmLine; };
function endWarm() { if (mode !== 'bench') return; const t = H.up(rm.live, me); mode = 'walk'; near = null; walked = 0; talk(''); $('me').hidden = $('out').hidden = false; $('hint').textContent = t; $('hint').hidden = false; dried = 5; }
// stack the warm stones: tap anywhere, the button or the space bar lets the stone go
const clack = f => { tone(f, 0, .09, .3, 'triangle'); tone(f * 2.7, 0, .04, .1, 'square'); };
const stoneBar = () => { const s = rm.live.st; talk(`<p><span class="stk"><b id="sn">${s.n}</b><i id="sl"></i></span></p>${s.over ? '<button>Try again</button>' : '<button>Let go</button>'}<button>Step away</button>`, (b, i) => { b.blur(); i ? endStones() : s.over ? hooks.stones() : letGo(); }); $('sl').textContent = s.note; };
hooks.stones = () => { still('stones'); $('out').hidden = true; M.begin(rm.live, me); stoneBar(); };
const letGo = () => { const s = rm?.live.st; if (mode !== 'stones' || !s) return; if (s.over > .8) hooks.stones(); else M.let_go(rm.live); };
r.domElement.addEventListener('pointerdown', e => { if (e.button === 0 && mode === 'stones' && !rm.live.st.over) letGo(); });
function endStones() { if (mode !== 'stones') return; M.drop(rm.live, me); mode = 'walk'; near = null; walked = 0; talk(''); $('me').hidden = $('out').hidden = false; }
function stoneStep(dt) { const s = rm.live.st, ev = M.play(rm.live, dt, calm); if (!ev) return; const f = [262, 294, 330, 392, 440][s.n % 5] * (1 + Math.floor(s.n / 5) * .5); if (ev === 'land' || ev === 'good') { clack(520); tone(f, .03, .7, .12); if (ev === 'good') tone(f * 1.5, .1, .8, .1); $('sn').textContent = s.n; $('sl').textContent = s.note; } else { if (ev === 'over') [300, 240, 270, 190].forEach((q, i) => setTimeout(() => clack(q), i * 130)); else [523, 659, 784, 1047].forEach((q, i) => tone(q, i * .12, .9, .16)); stoneBar(); } }
// the fire in the Library: a real recording, 40 seconds, loops without a seam
let fire = null, fireBuf = null;
const hearth = on => {
  if (!ac || on === !!fire) return;
  if (!on) { const {s, g} = fire, n = ac.currentTime; fire = null; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .25); s.stop(n + 1.5); return; }
  if (!fireBuf) { fireBuf = 'wait'; fetch('fire.mp3').then(q => { if (!q.ok) throw 0; return q.arrayBuffer(); }).then(q => ac.decodeAudioData(q)).then(q => fireBuf = q).catch(() => { fireBuf = 'none'; }); }
  if (!fireBuf.duration) return;
  const s = ac.createBufferSource(), g = ac.createGain(), n = ac.currentTime; s.buffer = fireBuf; s.loop = true; s.loopStart = .2; s.loopEnd = 40.2; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(FIRE, n + 1.2); s.connect(g).connect(out); s.start(0, .2); fire = {s, g};
};
const FIRE = 1.8;
// sit in the armchair, with or without the headphones
let lap = null;
function sit(tab) { mode = 'seat'; near = null; $('near').hidden = true; $('hint').hidden = true; $('out').hidden = true; const [x, z, q] = W.CHAIR; me.position.set(x + Math.sin(q) * .05, .3, z + Math.cos(q) * .05); me.rotation.y = q; stride(0); for (let i = 0; i < 4; i++) me.children[i].visible = false; const sk = '#D9A886'; lap = G(at(W.sph(.33, visitor.robe, 1, .55, 1.25), 0, .5, .26)); for (const e of [-.13, .13]) lap.add(W.limb([e, .44, .5], [e, -.12, .68], .075, sk), at(W.box(.17, .1, .3, '#FFFDF9', .05), e, -.24, .75)); me.add(lap); if (tab === 'Podcasts') { const p = rm.phones; me.add(p); p.position.set(0, 1.45, -.02); p.scale.setScalar(1.28); } shelf(tab); }
function stand() { if (mode !== 'seat') return; mode = 'walk'; me.remove(lap); for (let i = 0; i < 4; i++) me.children[i].visible = true; const p = rm.phones; if (p.parent === me) { rm.s.add(p); p.position.set(W.HEAD[0], .62, W.HEAD[1]); p.scale.setScalar(1); } me.position.set(W.CHAIR[0] - 1.05, .05, W.CHAIR[1] - .5); closeCast(); $('out').hidden = false; }
hooks.stand = stand;

// ---------- small talk and yoga
const talk = (html, on) => { $('talk').innerHTML = html; $('talk').hidden = !html; if (on) [...$('talk').querySelectorAll('button')].forEach((b, i) => b.onclick = () => on(b, i)); };
let who = null, line = 0; const say = (t, p) => { who = p; $('bub').textContent = t || ''; $('bub').hidden = !t; if (t) tone(p ? p.f : 740, 0, .22, .07); };
const HIM = {p: new T.Vector3(W.TALK[0][0], 2.75, W.TALK[0][1]), f: 440}, HER = {p: new T.Vector3(W.TALK[1][0], 2.75, W.TALK[1][1]), f: 740};
const still = m => { mode = m; near = goal = null; for (const k in keys) keys[k] = 0; joyOff(); stride(0); me.position.y = .08; for (const k of ['near', 'hint', 'pins', 'me']) $(k).hidden = true; document.activeElement?.blur?.(); };
const free = () => { mode = 'walk'; talk(''); say(''); near = null; $('pins').hidden = $('me').hidden = false; };
function startChat() { still('chat'); me.position.set(-20.6, .08, 16.0); const n = ++line; me.rotation.y = Math.atan2(HER.p.x - me.position.x, HER.p.z - me.position.z); say(`Hey${visitor.name ? ' ' + visitor.name : ''}! Did you book a massage session already?`, HER);
  talk('<button>Yes, and I can’t wait.</button><button>Not yet, I’m about to.</button>', (b, i) => { talk(`<button aria-pressed="true">${b.textContent}</button>`); const [a, c] = i ? ['Do it! I always wait too long and then everything is full.', 'The massage house is right behind us. Go and have a look.'] : ['Lovely! Then we will see you in there.', 'Enjoy it. I’m a little jealous already.'];
    setTimeout(() => { if (mode !== 'chat' || n !== line) return; say(a, HER); setTimeout(() => { if (mode !== 'chat' || n !== line) return; say(c, HIM); talk('<button>See you around</button>', endChat); }, 3200); }, 700); }); }
function endChat() { line++; me.position.set(-18.7, .08, 12.3); free(); }
const POSES = [['Tree', 'tree'], ['Warrior', 'warrior'], ['Lotus', 'lotus']]; let sets = null, pose = null, mine = null, breath = 0;
const look2 = () => ({hair: visitor.man ? '#33261f' : '#5A4031', man: visitor.man});
function setPose(k) { pose = k; sets ??= Object.fromEntries(['warrior', 'lotus'].map(q => [q, [...yoga.userData.people.map((p, i) => { const [c, o] = W.LOOK.filter(others)[i]; return [p, W.figure(q, c, o)]; }), [yoga.userData.teacher, W.figure(q, '#FFFDF9', {hair: '#5A4031', pt: '#8A9578'})]].map(([p, f]) => { f.position.copy(p.position); f.rotation.copy(p.rotation); f.scale.copy(p.scale); f.visible = false; sc.add(f); return f; })]));
  const all = [...yoga.userData.people, yoga.userData.teacher]; all.forEach(p => p.visible = !k || k === 'tree'); for (const q in sets) sets[q].forEach(f => f.visible = q === k); if (mine) sc.remove(mine); mine = null; if (k) { mine = W.figure(k, visitor.robe, look2()); mine.position.set(MAT[0], .18, MAT[1] + .1); mine.rotation.y = PI; mine.scale.setScalar(1.2); sc.add(mine); } }
function startYoga() { still('yoga'); me.visible = false; breath = 0; const pick = k => { setPose(k); talk(`${POSES.map(([t, q]) => `<button aria-pressed="${q === k}">${t}</button>`).join('')}<button>Stand up</button>`, (b, i) => i < 3 ? pick(POSES[i][1]) : endYoga()); }; pick('tree'); tone(330, 0, 2.5, .16); tone(495, 0, 2.5, .08); }
function endYoga() { setPose(null); me.visible = true; me.position.set(MAT[0], .08, MAT[1] + 1.6); me.rotation.y = PI; free(); }

// ---------- wheel window
let phase = 'idle', clock = 0, from = 0, to = 0, prize = 0, spinT = 6.4, last = 0, run = -1, back = -1, pullT = -1, last10 = 0, won = -1;
const setCrew = on => { yoga.userData.people.forEach(p => p.visible = !on); crew.forEach(c => c.visible = on); };
function openWheel() { $('ttl').querySelector('p').textContent='One demo spin. No real prizes.'; mode = 'wheel'; goal = null; for (const k in keys) keys[k] = 0; phase = 'idle'; $('win').hidden = false; $('pull').hidden = false; $('ttl').hidden = false; $('card').hidden = true; for (const k of ['near', 'hint', 'pins', 'hud', 'me']) $(k).hidden = true; const p = loc(2.75, .08, 1.5); me.position.copy(p); me.rotation.y = W.WHEEL[2] + PI * 1.22; $('pull').focus({preventScroll: true}); }
function endShow() { show.visible = false; holder.clear(); $('card').hidden = true; won = -1; if (run >= 0 && back < 0) back = clock; }
function closeWheel() { if (phase === 'spin') return; endShow(); mode = 'walk'; near = null; $('win').hidden = true; for (const k of ['pins', 'hud', 'me']) $(k).hidden = false; me.position.copy(loc(.6, .08, 3.4)); document.activeElement?.blur?.(); }
async function pull() {
  if (phase !== 'idle' || spun()) return;
  audio();
  phase='pending';
  $('pull').disabled=true;
  try {
    const result=await townRequest({action:'spin'});
    if (mode!=='wheel' || phase!=='pending') return;
    if (!result.preview || !Number.isInteger(result.slot) || result.slot<0 || result.slot>=PRIZE.length) throw new Error();
    prize=result.slot;
  } catch {
    if (mode==='wheel' && phase==='pending') {
      phase='idle';
      $('ttl').querySelector('p').textContent='Please try again in a minute.';
    }
    return;
  } finally { $('pull').disabled=false; }
  endShow(); store.set('spin1', true); phase = 'spin'; $('pull').hidden = true; $('ttl').hidden = true; pullT = 0; clock = 0; run = back = -1; setCrew(false); 
  const d = 2 * PI, cur = ((disc.rotation.z % d) + d) % d; disc.rotation.z = from = cur; let end = prize * .4 * PI + (Math.random() - .5) * .28 * PI; end = end - d * (calm ? 2 : 8); to = end; last = 0; spinT = calm ? 2.5 : 6.6; $('win').focus?.(); }
function win() { phase = 'won'; won = 0; const P = PRIZE[prize]; holder.clear(); holder.add(P.o()); show.visible = true; $('pt').textContent = prize===2 ? 'Beef tallow cream' : P.t;
  $('pp').textContent = prize===1 ? P.p : 'This is a demo spin. There is no physical prize or discount to claim.';
  $('take').textContent = prize===1 ? P.b : 'Back to town';
  $('fine').textContent = 'Lucky Lotus · Preview only';
  if (prize===1) addPrize({t:P.t,n:P.n});
  $('card').hidden = false; $('take').focus({preventScroll: true}); burst(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .9, .2)); [262, 330, 392].forEach(f => tone(f, .45, 1.8, .12, 'triangle')); }
$('pull').onclick = pull; $('x').onclick = closeWheel;
$('take').onclick = () => { const k = prize; if (k === 1) { visitor.robe = GOLD; dress(); } closeWheel(); near = null; };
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
  music(dt); look3.step(dt);
  T0 += dt; fall.userData.tx.offset.y += dt * .55;
  yoga.userData.people.forEach((p, i) => p.rotation.z = Math.sin(T0 * 1.1 + i * .3) * .02); yoga.userData.teacher.rotation.z = Math.sin(T0 * 1.1) * .02;
  if (mode === 'walk') {
    const F = rm ? .05 : .08; let x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), z = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), pace = 1; if (!x && !z && joy.k) { x = joy.x; z = joy.z; pace = joy.k; goal = null; } let L = Math.hypot(x, z); if (L && rm) [x, z] = [x * Math.cos(YAW) + z * Math.sin(YAW), z * Math.cos(YAW) - x * Math.sin(YAW)];
    if (!L && goal) { x = goal.x - me.position.x; z = goal.z - me.position.z; L = Math.hypot(x, z); if (L < .15) { goal = null; L = 0; } }
    if (L) { const s = Math.min((rm ? 3.1 : 6.2) * pace * dt, goal ? L : 9), ox = me.position.x, oz = me.position.z; let nx = ox + x / L * s, nz = oz + z / L * s;
      if (rm) { nx = clamp(nx, -3.5, 3.65); nz = clamp(nz, -2.4, 2.75); [nx, nz] = push(rm.R.solid, nx, nz); nx = clamp(nx, -3.5, 3.65); nz = clamp(nz, -2.4, 2.75); }
      else { [nx, nz] = offBeds(nx, nz); [nx, nz] = push(solid, nx, nz); const e = Math.hypot(nx / 27.2, nz / 23.4); if (e > 1) { nx /= e; nz /= e; } }
      if (goal && Math.hypot(nx - ox, nz - oz) < s * .2) goal = null;
      me.position.x = nx; me.position.z = nz; const A = Math.atan2(x, z); let d = (A - me.rotation.y + PI * 3) % (2 * PI) - PI; if (d < -PI) d += 2 * PI; me.rotation.y += d * Math.min(1, dt * 12); step += dt * 11 * (.4 + .6 * pace); stride(Math.sin(step)); me.position.y = F + Math.abs(Math.cos(step)) * .06; walked += dt; if (walked > 1.2) $('hint').hidden = true; }
    else { stride(0); me.position.y = F; }
    let best = null, bd = 1; for (const q of rm ? rm.R.spots : SPOTS) { const c = q.c || q.door, d = Math.hypot(me.position.x - c.x, me.position.z - c.z) / q.d; if (d < bd) { best = q; bd = d; } } if (overview) best = null;
    if (dried > 0) { dried -= dt; if (L && dried > .6) dried = .6; best = null; if (dried <= 0) $('hint').hidden = true; } if (best !== near) { near = best; $('near').hidden = !near; if (near) { $('hint').hidden = true; $('nt').textContent = near.n; $('np').textContent = near.line; $('go').hidden = !near.go; $('go').textContent = near.cta || ''; $('near').classList.toggle('tip', !near.go); $('near').style.setProperty('--dp', near.dp || '#3D4234'); } }
    if (!near?.auto) { wrote = false; dwell = 0; } else if (!xr.on && !wrote && !L && !overview && $('veil').hidden) { dwell += dt; if (dwell > .45) near.go(); } else dwell = 0;
    const tall = Math.max(1, 1.25 / cam.aspect); tl.set(me.position.x * .9, .6, me.position.z - 1.5); tp.set(me.position.x * .9, 19 * tall, me.position.z + 21 * tall);
    if (near?.cam) near.cam(tl, tp, tall);
    if (rm) roomView();
    if (overview) fromTop(tl, tp);
  } else if (mode === 'fly') {
    const tall = Math.max(1, 1.25 / cam.aspect), a = new T.Vector3(me.position.x * .9, .6, me.position.z - 1.5), b = new T.Vector3(me.position.x * .9, 19 * tall, me.position.z + 21 * tall); fly += dt; const k = clamp((fly - HOLD) / DROP, 0, 1), e = k * k * (3 - 2 * k); fromTop(tl, tp); tp.multiplyScalar(1 - Math.min(fly, HOLD) * .02); tl.lerp(a, e); tp.lerp(b, e); snap = true; if (k === 1) endFly();
  } else if (mode === 'intro') {
    const w = cam.aspect > 1; tl.set(me.position.x + (w ? 1.55 * Math.min(1.5, cam.aspect / 1.4) : 0), w ? 1.5 : -.35, me.position.z); tp.set(tl.x + Math.sin(T0 * .25) * .35, w ? 3.4 : 2.2, me.position.z + (w ? 9.5 : 12.6)); me.rotation.y = .25 + Math.sin(T0 * .8) * .18;
  } else if (mode === 'wheel') {
    const tall = Math.max(1, .86 / cam.aspect), up = phase === 'won' ? 1 : 0; tl.copy(loc(.25 + up * .35, 2.45 - up * 1.35 * Math.sqrt(tall), 0)); tp.copy(loc(.25 + Math.sin(T0 * .3) * .3, 4.6, (up ? 16 : phase === 'spin' ? 13.2 : 14.6) * tall));
  }
  else if (mode === 'seat' || mode === 'desk') roomView();
  else if (mode === 'bench') { roomView(); const l = H.sitStep(rm.live, dt, me, calm), c = V.clock(rm.live.t); if ($('cs').textContent !== c) $('cs').textContent = c; if (l !== warmLine) { $('cl').textContent = warmLine = l; if (rm.live.t > 59 && rm.live.t < 62) [784, 988].forEach((f, i) => tone(f, i * .12, .4, .1)); } }
  else if (mode === 'plunge') { roomView(); const l = V.dipStep(rm.live, dt, me, calm), c = V.clock(rm.live.t); if ($('cs').textContent !== c) $('cs').textContent = c; if (l !== dipLine) { $('cl').textContent = dipLine = l; if (rm.live.t > 59 && rm.live.t < 62) [784, 988].forEach((f, i) => tone(f, i * .12, .4, .1)); } }
  else if (mode === 'stones') { stoneStep(dt); roomView(); }
  else if (mode === 'wish') { const w = cam.aspect > 1, t = Math.max(1, .8 / cam.aspect); tl.set(w ? 2.9 : 0, w ? 3.6 : 2.2, 0); tp.set(w ? 2.2 : 0, w ? 5.0 : 14 * t / 1.73, (w ? 16.5 : 19) * t); }
  else if (mode === 'door') { const [x, z] = W.DOOR, t = Math.max(1, 1 / cam.aspect); tl.set(x, 1.5, z); tp.set(x - 9.5 * t, 5.4 * t, z + 1.6 * t); doorT += dt; const k = clamp((doorT - .7) / 1.1, 0, 1), a = SPOTS.at(-1).door; me.position.set(a.x + (x - a.x) * k * .93, .08 + k * .1, a.z + (z - a.z) * k * .93); stride(k > 0 && k < 1 ? Math.sin(doorT * 11) : 0); if (doorT > 2) { me.visible = false; mode = 'page'; openVote(); } }
  else if (mode === 'step') stepping(dt);
  else if (mode === 'chat') { const t = Math.max(1, .95 / cam.aspect); tl.set(mid.x + .9, 1.5 - (cam.aspect < 1 ? .6 : .3), mid.z - .3); tp.set(tl.x + 1.5, 7.5 * t, mid.z + 12.5 * t); }
  else if (mode === 'yoga') { const t = Math.max(1, 1.15 / cam.aspect); tl.set(MAT[0] - .3, cam.aspect < 1 ? .4 : .9, MAT[1] - 2.6); tp.set(MAT[0] + 3.6, 7.4 * t, MAT[1] + 10.5 * t); breath += dt; const b = Math.sin(breath * PI / 4.5); if (mine) { mine.scale.set(1.2, 1.2 * (1 + b * .012), 1.2); } }
  hearth(rm?.n === 'Library' && rm.live.k > .5 && !muted && !quiet && !document.hidden);
  if (rm?.live) (rm.live.step || A.step.bind(null, rm.live))(dt, calm);
  if (nod >= 0 && rm?.agent) { nod += dt; rm.agent.rotation.y = calm ? 0 : Math.sin(nod * 5) * .12 * Math.max(0, 1 - nod / 2); rm.agent.position.y = .1 + (calm ? 0 : Math.abs(Math.sin(nod * 7)) * .06 * Math.max(0, 1 - nod / 1.4)); if (nod > 2) nod = -1; }
  if (snap) { look.copy(tl); cp.copy(tp); snap = false; } const K = 4.2; for (const a of ['x', 'y', 'z']) { look[a] = ease(look[a], tl[a], K, dt); cp[a] = ease(cp[a], tp[a], K, dt); } cam.position.copy(cp); cam.lookAt(look);
  for (const n in leaves) leaves[n].rotation.y = ease(leaves[n].rotation.y, inTo === n ? -1.9 : 0, 6, dt);
  leaf.rotation.y = ease(leaf.rotation.y, doorT >= 0 ? -1.95 : 0, 5, dt); { const p = me.position, back = !rm && mode === 'walk' && p.z < -1 && p.z > -9.4 && Math.abs(p.x) < 4.6; tree.userData.crown.visible = mode !== 'yoga'; wish.step(dt, sky.glow, back || mode === 'yoga'); } sky.step(dt, me.position, look); season?.step(dt, sky.glow); pair.step(dt, stride);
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
  const wide = overview || mode === 'fly' ? 40 : 24, sh = sun.shadow.camera; if (sh.right !== wide) { Object.assign(sh, {left: -wide, right: wide, top: wide, bottom: -wide}); sh.updateProjectionMatrix(); }
  const c = mode === 'wheel' ? loc(0, 0, 0) : overview ? loc(0, 0, 0).set(0, 0, 0) : me.position; sun.target.position.set(Math.round(c.x), 0, Math.round(c.z) - 3); sun.position.copy(sun.target.position).addScaledVector(sunDir, 55);
}
// the camera in a room: from the open corner, and it follows you on a phone
function roomView() { const p = cam.aspect < 1, S = Math.sin(YAW), C = Math.cos(YAW); let d = Math.max(19, 6.4 / (.536 * cam.aspect)), x = p ? me.position.x * .62 : 0, z = p ? me.position.z * .4 : -.1, y = p ? .2 : .35, h = .6;
  if (mode === 'desk' && shot === 'globe') { const [x, y, z] = A.GLOBE; d = p ? 11.5 : 7.4; tl.set(x - (p ? 0 : .5), y - (p ? .95 : .3), z); tp.set(tl.x + d * .1, tl.y + d * .3, z + d * .95); return; }
  if (mode === 'desk') { d = p ? 17 : 14; tl.set(.3, p ? .07 : .8, 0); tp.set(.3 + 1.2, tl.y + d * .46, d * .9); return; }
  if (mode === 'seat') { d = p ? 23 : 14; x = .7; z = -.6; if (p) y = -3.3; else { x += C * 2.3; z -= S * 2.3; } }
  if (mode === 'bench') { d = p ? 16.5 : 12; x = 1.0; z = -.7; y = p ? .3 : .85; h = .5; }
  if (mode === 'plunge') { d = p ? 16 : 11.5; x = 1.75; z = -1.1; y = p ? .1 : .75; h = .5; }
  if (mode === 'stones') { d = p ? 11.5 : 8.2; x = M.LOOK.x; z = M.LOOK.z; y = M.LOOK.y(rm.live) - (p ? .35 : .1); h = .3; }
  tl.set(x, y, z); tp.set(x + S * d * .8, y + d * h, z + C * d * .8); }
const badge = () => { names.forEach(m => m.visible = mode !== 'intro'); $('duo').hidden = mode !== 'walk' || overview; const j = !touch || mode !== 'walk' || overview; if (pad.hidden !== j) { pad.hidden = j; document.body.classList.toggle('joy', !j); if (j) joyOff(); } const t = pair.draw(mode !== 'intro' && mode !== 'wish' && mode !== 'wheel' && mode !== 'page' && mode !== 'desk' && !overview), n = KL(t) || visitor.name || KL('You'); if ($('me').textContent !== n) $('me').textContent = n; };
function draw() { badge(); look3.view(!rm, rm ? rm.s : sc); r.render(rm ? rm.s : sc, cam); if (!$('bub').hidden && who) put($('bub'), who.p); if (mode === 'desk' && $('lady')) { put($('lady'), shot === 'globe' ? v2.set(A.GLOBE[0], 2.5, A.GLOBE[2]) : v2.set(0, 2.2, -1.62)); return; } if (rm) { put($('me'), v2.copy(me.position).setY(mode === 'seat' ? 2.5 : 2.2)); return; } if (mode === 'walk' || mode === 'fly') { SPOTS.forEach(q => { put(q.e, (overview || mode === 'fly') && cam.aspect < 1 && q.low || q.top); if (near === q || near?.cam) q.e.style.visibility = 'hidden'; }); put($('me'), v2.copy(me.position).setY(2.95)); if (near?.cam) $('me').style.visibility = 'hidden'; } }
const v2 = new T.Vector3();
const size = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; look3.resized = size; size(); addEventListener('resize', size);
let id, live = true, pt = performance.now(), was0 = pt;
const loop = t => { if (!live) return; const dt = Math.min(.05, (t - pt) / 1000); pt = t; if (!$('tv').hidden) ; else if (mode === 'page') music(dt); else { look3.pace(t - was0); tick(dt); draw(); } was0 = t; id = requestAnimationFrame(loop); };
const coarse = matchMedia('(pointer:coarse)').matches;

// ---------- the wish tree and your partner
const project = p => { v.copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
wish = makeTree({sc, tree, calm, still, free, me: () => me, tone, project});
const ready2 = () => { if (mode === 'intro') return false; closeDialog(); if (mode === 'wheel') { if (phase === 'spin') return false; closeWheel(); } if (overview) setMap(false); endFly(); hooks.page(); return true; };
const goShop = (n, tab) => { if (!ready2()) return false; mode = 'page'; near = null; $('near').hidden = $('hint').hidden = true; me.position.copy(SPOTS.find(q => q.n === n).door); openShop(n, tab); return true; };
pair = makePair({sc, me: () => me, visitor, roomNow: () => rm?.n || '', shopDoor: n => SPOTS.find(q => q.n === n)?.door, tree: wish, tone, calm, goShop, goRoom: n => goShop(n) && hooks.room(n), mode: () => mode, put,
  goto: (x, z) => { if (!ready2()) return; if (!$('page').hidden) { $('page').hidden = true; $('page').innerHTML = ''; } mode = 'walk'; [x, z] = push(solid, ...offBeds(x, z)); me.position.set(x, .08, z); goal = near = null; }});

// ---------- the headset: vr.js is loaded only where there is one
const tidy = (x, z) => { if (rm) { x = clamp(x, -3.5, 3.65); z = clamp(z, -2.4, 2.75); [x, z] = push(rm.R.solid, x, z); return [clamp(x, -3.5, 3.65), clamp(z, -2.4, 2.75)]; } [x, z] = push(solid, ...offBeds(x, z)); const e = Math.hypot(x / 27.2, z / 23.4); return e > 1 ? [x / e, z / e] : [x, z]; };
const port = {r, sc, cam, xr, look3, SPOTS, PLACES: W.PLACES, joy, YAW, tone, loc, tick, tidy, outRoom, openWheel, spun, audio, get me() { return me; }, get rm() { return rm; }, get near() { return near; }, get mode() { return mode; }, get phase() { return phase; },
  begin() { if (mode === 'intro') $('join').requestSubmit(); if (!ready2()) return false; $('page').hidden = true; $('page').innerHTML = ''; mode = 'walk'; near = goal = null; xr.on = true; live = false; cancelAnimationFrame(id); return true; },
  end() { if (mode === 'wheel' && phase !== 'spin') closeWheel(); outRoom(); xr.on = false; me.visible = true; joyOff(); near = null; snap = true; size(); if (!live) { live = true; was0 = pt = performance.now(); id = requestAnimationFrame(loop); } },
  page(f) { mode = 'page'; near = null; $('near').hidden = $('hint').hidden = true; f(); }};
const headset = () => { if (!navigator.xr || (/Android/.test(navigator.userAgent) && !/Quest|Oculus|Pico|VR|XR/.test(navigator.userAgent))) return; navigator.xr.isSessionSupported('immersive-vr').then(ok => ok && import('./vr.js').then(m => m.setup(port))).catch(() => {}); };

// ---------- arrival
const drawRobes = () => { const all = store.get('prizes', []).some(p => p.t === PRIZE[1].t) ? [...ROBES, GOLD] : ROBES; $('robes').replaceChildren(...all.map(c => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', c === GOLD ? 'Gold robe' : ['Blush', 'Sage', 'Linen', 'Blue', 'Yellow', 'Clay'][ROBES.indexOf(c)] + ' robe'); b.setAttribute('aria-pressed', c === visitor.robe); b.onclick = () => { visitor.robe = c; dress(); drawRobes(); }; return b; })); };
const drawMan = () => document.querySelectorAll('[data-man]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.man === !!visitor.man));
document.querySelectorAll('[data-man]').forEach(b => b.onclick = () => { visitor.man = !!+b.dataset.man; dress(); drawMan(); });
let entered = false, from2 = null;
const enterTown = direct => { $('intro').hidden = true; $('hud').hidden = $('me').hidden = $('pins').hidden = false; $('me').textContent = visitor.name || KL('You'); me.rotation.y = PI; document.activeElement?.blur?.(); pair.hello(); if (entered) { mode = 'walk'; snap = true; if (from2) { me.position.copy(from2[0]); me.rotation.y = from2[1]; } return; } entered = true; if (invited) me.position.x = 1.9; pair.join(); if (direct) { mode = 'walk'; const s = SPOTS.find(q => q.n === direct); me.position.copy(s.door); enter(direct); } else startFly(); };
$('mylook').onclick = () => { if (mode !== 'walk' || rm) return; if (overview) setMap(false); from2 = [me.position.clone(), me.rotation.y]; me.position.set(0, .08, 9.6); snap = true; mode = 'intro'; goal = near = null; me.rotation.y = .25; for (const k of ['near', 'hint', 'pins', 'hud', 'me']) $(k).hidden = true; $('intro').hidden = false; $('start').textContent = 'Done'; $('start').nextElementSibling.hidden = true; drawRobes(); };
export function ready(direct) {
  if (invited) { const p = $('join').querySelectorAll('p')[1]; p.textContent = 'You are invited for a walk. Pick a name, pick a robe and meet your partner inside.'; $('join').classList.add('inv'); }
  drawRobes(); drawMan(); $('nick').value = visitor.name; $('start').disabled = false; $('start').textContent = direct ? `Go to ${direct}` : 'Start walking';
  $('join').onsubmit = e => { e.preventDefault(); visitor.name = $('nick').value.trim(); store.set('visitor', visitor); audio(); startMusic(); enterTown(direct); };
  tick(.016); draw(); id = requestAnimationFrame(loop); headset();
  if (['localhost','127.0.0.1'].includes(location.hostname) && /#test$|-test$/.test(location.hash)) window.KW = {step(s, n = 1) { for (let i = 0; i < n; i++) tick(s); if (mode !== 'page') draw(); }, stop() { live = false; cancelAnimationFrame(id); }, fly() { return fly; }, warp(n) { me.position.copy(SPOTS.find(q => q.n === n).door); }, put(x, z) { me.position.x = x; me.position.z = z; }, push(k, v) { keys[k] = v; }, skip(n) { if (fly >= 0) fly = n; }, solid: (x, z) => push(solid, ...offBeds(x, z)), sky, get wish() { return wish; }, get pair() { return pair; }, get at() { return {mode, room: rm?.n, info: r.info.render.calls, phase, stones: rm?.live?.st, near: near?.n, x: me.position.x, z: me.position.z, prize, music: deck.map(d => !d.paused)}; }};
}
